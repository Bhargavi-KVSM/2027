import type { DayMeta, DayTagType, JournalEntry, Task, TimeLog } from '../types';
import { getAllDatesInRange, toLocalDateKey } from './dateUtils';

export type DayConsistencyStatus =
  | 'consistent'
  | 'partial'
  | 'missed'
  | 'excluded_special'
  | 'excluded_rest'
  | 'future'
  | 'empty_today';

export interface DaySummaryStatus {
  date: string;
  tag: DayTagType;
  isPlannedRestDay: boolean;
  totalTasks: number;
  completedTasks: number;
  loggedMinutes: number;
  hasJournal: boolean;
  completionRatio: number; // 0..1
  status: DayConsistencyStatus;
  level: 0 | 1 | 2 | 3 | 4; // heatmap intensity
}

export interface ConsistencyStats {
  totalTrackedDays: number; // normal non-rest days up to cutoff
  consistentDays: number;
  missedDays: number;
  excludedSpecialDays: number;
  excludedRestDays: number;
  specialBreakdown: {
    travelling: number;
    exam: number;
    college_heavy: number;
  };
  consistencyPercent: number;
  currentStreak: number;
  bestStreak: number;
  dayStatuses: Map<string, DaySummaryStatus>;
}

export const DAY_TAG_LABELS: Record<DayTagType, string> = {
  normal: 'Normal',
  travelling: 'Travelling',
  exam: 'Exam Day',
  college_heavy: 'College-Heavy',
};

export function isSpecialTag(tag: DayTagType): boolean {
  return tag === 'travelling' || tag === 'exam' || tag === 'college_heavy';
}

/**
 * Transparent consistency rules:
 * 1. Travelling, Exam Day, and College-Heavy days are EXCLUDED from missed-day calculations and never break streaks.
 * 2. Planned Rest Days are EXCLUDED from missed-day calculations and never break streaks.
 * 3. A Normal day counts as CONSISTENT when meaningful planned progress is recorded:
 *    - At least 1 completed task (or >= 50% if tasks exist — wait: let's keep it realistic and motivating:
 *      completed >= 1 AND either >= 50% of tasks completed OR >= 2 completed tasks OR >= 20 minutes logged).
 *    - If no tasks exist, logging >= 20 minutes counts as meaningful progress.
 *    - Empty Normal days NEVER automatically count as successful.
 * 4. Today (if still in progress and empty) is shown as 'empty_today' so it doesn't unfairly count as missed mid-day.
 */
export function computeConsistency(params: {
  tasks: Task[];
  timeLogs: TimeLog[];
  dayMetaList: DayMeta[];
  journals: JournalEntry[];
  dateSubset?: string[]; // optional for monthly summary
  referenceToday?: string;
}): ConsistencyStats {
  const {
    tasks,
    timeLogs,
    dayMetaList,
    journals,
    dateSubset,
    referenceToday = toLocalDateKey(new Date()),
  } = params;

  const metaMap = new Map<string, DayMeta>();
  for (const m of dayMetaList) metaMap.set(m.date, m);

  const tasksByDate = new Map<string, Task[]>();
  for (const t of tasks) {
    const arr = tasksByDate.get(t.date) ?? [];
    arr.push(t);
    tasksByDate.set(t.date, arr);
  }

  const minutesByDate = new Map<string, number>();
  for (const l of timeLogs) {
    minutesByDate.set(l.date, (minutesByDate.get(l.date) ?? 0) + l.minutes);
  }

  const journalDates = new Set<string>();
  for (const j of journals) {
    if (j.content.trim().length > 0) journalDates.add(j.date);
  }

  const dates = dateSubset ?? getAllDatesInRange();
  const dayStatuses = new Map<string, DaySummaryStatus>();

  let consistentDays = 0;
  let missedDays = 0;
  let excludedSpecialDays = 0;
  let excludedRestDays = 0;
  const specialBreakdown = { travelling: 0, exam: 0, college_heavy: 0 };

  let runningStreak = 0;
  let bestStreak = 0;

  for (const date of dates) {
    const meta = metaMap.get(date);
    const tag: DayTagType = meta?.tag ?? 'normal';
    const isPlannedRestDay = Boolean(meta?.isPlannedRestDay);
    const dayTasks = tasksByDate.get(date) ?? [];
    const totalTasks = dayTasks.length;
    const completedTasks = dayTasks.filter((t) => t.completed).length;
    const loggedMinutes = Math.round(minutesByDate.get(date) ?? 0);
    const hasJournal = journalDates.has(date);
    const completionRatio = totalTasks > 0 ? completedTasks / totalTasks : 0;

    const hasMeaningfulProgress =
      (totalTasks > 0 &&
        (completionRatio >= 0.5 || completedTasks >= 2 || (completedTasks >= 1 && loggedMinutes >= 20))) ||
      (totalTasks === 0 && loggedMinutes >= 20);

    const hasAnyActivity = completedTasks > 0 || loggedMinutes > 0;

    const isFuture = date > referenceToday;
    const isToday = date === referenceToday;

    let status: DayConsistencyStatus;
    let level: 0 | 1 | 2 | 3 | 4 = 0;

    if (isSpecialTag(tag)) {
      status = 'excluded_special';
      level = 1; // special amber marker handled in UI
      if (!isFuture) {
        excludedSpecialDays++;
        specialBreakdown[tag as 'travelling' | 'exam' | 'college_heavy']++;
      }
      // Special days never break streak
    } else if (isPlannedRestDay) {
      status = 'excluded_rest';
      level = hasAnyActivity ? 2 : 0;
      if (!isFuture) excludedRestDays++;
      // Planned rest days never break streak
    } else if (isFuture) {
      status = 'future';
      level = 0;
      if (hasMeaningfulProgress) {
        level = completionRatio >= 0.85 || loggedMinutes >= 120 ? 4 : 3;
      } else if (hasAnyActivity) {
        level = 2;
      }
    } else if (hasMeaningfulProgress) {
      status = 'consistent';
      consistentDays++;
      runningStreak++;
      if (runningStreak > bestStreak) bestStreak = runningStreak;
      if (completionRatio >= 0.9 || loggedMinutes >= 180) level = 4;
      else if (completionRatio >= 0.7 || loggedMinutes >= 90) level = 3;
      else level = 2;
    } else if (isToday) {
      status = hasAnyActivity ? 'partial' : 'empty_today';
      level = hasAnyActivity ? 1 : 0;
      // Don't break streak mid-day today
    } else {
      status = hasAnyActivity ? 'partial' : 'missed';
      missedDays++;
      level = hasAnyActivity ? 1 : 0;
      runningStreak = 0;
    }

    dayStatuses.set(date, {
      date,
      tag,
      isPlannedRestDay,
      totalTasks,
      completedTasks,
      loggedMinutes,
      hasJournal,
      completionRatio,
      status,
      level,
    });
  }

  // Compute current streak ending at the most recent applicable day <= referenceToday
  let currentStreak = 0;
  const pastAndToday = dates.filter((d) => d <= referenceToday).reverse();
  for (const d of pastAndToday) {
    const info = dayStatuses.get(d);
    if (!info) continue;
    if (info.status === 'consistent') {
      currentStreak++;
    } else if (
      info.status === 'excluded_special' ||
      info.status === 'excluded_rest' ||
      info.status === 'empty_today' ||
      (d === referenceToday && info.status === 'partial')
    ) {
      // Streak-safe / in progress today: skip without breaking
      continue;
    } else {
      break;
    }
  }

  const totalTrackedDays = consistentDays + missedDays;
  const consistencyPercent =
    totalTrackedDays > 0 ? Math.round((consistentDays / totalTrackedDays) * 100) : 0;

  return {
    totalTrackedDays,
    consistentDays,
    missedDays,
    excludedSpecialDays,
    excludedRestDays,
    specialBreakdown,
    consistencyPercent,
    currentStreak,
    bestStreak,
    dayStatuses,
  };
}
