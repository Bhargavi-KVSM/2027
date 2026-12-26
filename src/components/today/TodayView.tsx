import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Layers,
  Check,
  Play,
  Clock,
  Pencil,
  Trash2,
  Zap,
  Leaf,
  Moon,
  CloudRain,
  Sparkles,
  Camera,
  Dumbbell,
  BookOpen,
  RotateCcw,
  Droplets,
  Minus,
  ArrowRightCircle,
  CalendarClock,
  TrendingUp,
  ShieldAlert,
  X,
  Shuffle,
  ChevronRight as ChevronRightSm,
} from 'lucide-react';
import { db } from '../../db/database';
import type {
  DayTagType,
  MoodType,
  Task,
  TaskPriority,
  TaskTemplate,
} from '../../types';
import {
  CALENDAR_END_DATE,
  CALENDAR_START_DATE,
} from '../../data/seeds';
import { DAILY_QUOTES, getQuoteForDate, JOURNAL_PROMPTS } from '../../data/quotes';
import { getThemeById } from '../../data/themes';
import {
  addDays,
  formatDuration,
  formatReadableDate,
  formatShortDate,
  generateId,
  getExerciseForDate,
  isDateInRange,
  parseDateKey,
  toLocalDateKey,
} from '../../utils/dateUtils';
import { DAY_TAG_LABELS, isSpecialTag } from '../../utils/consistency';
import { useTimer } from '../../context/TimerContext';
import { useToast } from '../ui/Toast';
import { CategoryIcon } from '../ui/CategoryIcon';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { TaskModal } from './TaskModal';
import { TimeLogModal } from './TimeLogModal';
import { TemplateManagerModal } from './TemplateManagerModal';

interface TodayViewProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
  onOpenCalendar: () => void;
  onOpenGallery: () => void;
  onOpenSummary: () => void;
  onOpenSettings: () => void;
}

const MOOD_OPTIONS: Array<{
  value: MoodType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
}> = [
  { value: 'energized', label: 'Energized', icon: Zap, color: '#C86D3B', bg: '#FAECE3' },
  { value: 'calm', label: 'Calm', icon: Leaf, color: '#6F8F72', bg: '#EBF2EC' },
  { value: 'tired', label: 'Tired', icon: Moon, color: '#B5893D', bg: '#FBF2E0' },
  { value: 'low', label: 'Low', icon: CloudRain, color: '#6E6E85', bg: '#EFEFF5' },
];

export function TodayView({
  selectedDate,
  onChangeDate,
  onOpenCalendar,
  onOpenGallery,
  onOpenSummary,
  onOpenSettings,
}: TodayViewProps) {
  const { showToast } = useToast();
  const { activeTimer, startTimerForTask, pauseTimer, resumeTimer } = useTimer();

  const categories = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []) ?? [];
  const tasks =
    useLiveQuery(() => db.tasks.where('date').equals(selectedDate).toArray(), [selectedDate]) ?? [];
  const timeLogs =
    useLiveQuery(() => db.timeLogs.where('date').equals(selectedDate).toArray(), [selectedDate]) ??
    [];
  const templates = useLiveQuery(() => db.templates.toArray(), []) ?? [];
  const dayMeta = useLiveQuery(() => db.dayMeta.get(selectedDate), [selectedDate]);
  const journalRecord = useLiveQuery(() => db.journals.get(selectedDate), [selectedDate]);
  const moodRecord = useLiveQuery(() => db.moods.get(selectedDate), [selectedDate]);
  const hobbyEntries =
    useLiveQuery(
      () => db.hobbyEntries.where('date').equals(selectedDate).toArray(),
      [selectedDate],
    ) ?? [];
  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const allTasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const allHobbyEntries = useLiveQuery(() => db.hobbyEntries.toArray(), []) ?? [];
  const allStudyLogs = useLiveQuery(() => db.studyLogs.toArray(), []) ?? [];
  const [backupBannerDismissed, setBackupBannerDismissed] = useState(false);
  const [quoteOffset, setQuoteOffset] = useState(0);

  // UI state
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [timeLogTask, setTimeLogTask] = useState<Task | null>(null);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState<Task | null>(null);

  // Auto-saving journal state
  const [journalDraft, setJournalDraft] = useState('');
  const [journalPrompt, setJournalPrompt] = useState<string>('');
  const [journalStatus, setJournalStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const saveTimeoutRef = useRef<number | null>(null);
  const lastLoadedDateRef = useRef<string>('');

  useEffect(() => {
    if (lastLoadedDateRef.current !== selectedDate) {
      lastLoadedDateRef.current = selectedDate;
      setJournalDraft(journalRecord?.content ?? '');
      setJournalPrompt(journalRecord?.promptUsed ?? '');
      setJournalStatus(journalRecord?.content ? 'saved' : 'idle');
    } else if (journalRecord && journalStatus === 'idle' && !journalDraft) {
      setJournalDraft(journalRecord.content);
      setJournalPrompt(journalRecord.promptUsed ?? '');
    }
  }, [selectedDate, journalRecord, journalStatus, journalDraft]);

  // Also sync when switching dates and Dexie resolves slightly later
  useEffect(() => {
    setJournalDraft(journalRecord?.content ?? '');
    setJournalPrompt(journalRecord?.promptUsed ?? '');
    setJournalStatus(journalRecord?.content ? 'saved' : 'idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  useEffect(() => {
    if (journalRecord !== undefined && journalDraft === '' && journalRecord.content && journalStatus === 'idle') {
      setJournalDraft(journalRecord.content);
      setJournalPrompt(journalRecord.promptUsed ?? '');
      setJournalStatus('saved');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journalRecord]);

  const handleJournalChange = (val: string) => {
    setJournalDraft(val);
    setJournalStatus('saving');
    if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    const targetDate = selectedDate;
    saveTimeoutRef.current = window.setTimeout(async () => {
      await db.journals.put({
        date: targetDate,
        content: val,
        promptUsed: journalPrompt || undefined,
        updatedAt: new Date().toISOString(),
      });
      setJournalStatus('saved');
    }, 450);
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  const baseQuote = getQuoteForDate(selectedDate);
  const quote = useMemo(() => {
    if (quoteOffset === 0) return baseQuote;
    const baseIdx = DAILY_QUOTES.findIndex((q) => q.text === baseQuote.text);
    const nextIdx = (Math.max(0, baseIdx) + quoteOffset) % DAILY_QUOTES.length;
    return DAILY_QUOTES[nextIdx];
  }, [baseQuote, quoteOffset]);

  const activeTheme = getThemeById(settings?.themeId);
  const heroImageUrl =
    settings?.customThemeBanners?.[activeTheme.id] || activeTheme.bannerImage;

  useEffect(() => {
    setQuoteOffset(0);
  }, [selectedDate]);
  const currentTag: DayTagType = dayMeta?.tag ?? 'normal';
  const isRestDay = Boolean(dayMeta?.isPlannedRestDay);
  const isTodayReal = selectedDate === toLocalDateKey(new Date());

  const prevDate = addDays(selectedDate, -1);
  const nextDate = addDays(selectedDate, 1);
  const canGoPrev = isDateInRange(prevDate);
  const canGoNext = isDateInRange(nextDate);

  // Derived metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const taskMinutesMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of timeLogs) {
      map.set(l.taskId, (map.get(l.taskId) ?? 0) + l.minutes);
    }
    return map;
  }, [timeLogs]);

  const categoryMinutesMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of timeLogs) {
      map.set(l.categoryId, (map.get(l.categoryId) ?? 0) + l.minutes);
    }
    return map;
  }, [timeLogs]);

  const totalLoggedMinutes = useMemo(
    () => timeLogs.reduce((acc, l) => acc + l.minutes, 0),
    [timeLogs],
  );

  const filteredTasks = useMemo(() => {
    if (taskFilter === 'pending') return tasks.filter((t) => !t.completed);
    if (taskFilter === 'completed') return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, taskFilter]);

  // Water tracking
  const waterGoalMl = Math.round((settings?.dailyWaterGoalLitres ?? 2.75) * 1000);
  const waterMl = dayMeta?.waterIntakeMl ?? 0;
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(250, waterGoalMl)) * 100));

  // Carry-forward unfinished tasks from previous day
  const yesterdayPendingTasks = useMemo(() => {
    if (!canGoPrev) return [];
    const currentTitles = new Set(tasks.map((t) => t.title.trim().toLowerCase()));
    return allTasks.filter(
      (t) =>
        t.date === prevDate &&
        !t.completed &&
        !currentTitles.has(t.title.trim().toLowerCase()),
    );
  }, [canGoPrev, prevDate, allTasks, tasks]);

  // Upcoming exam milestones
  const upcomingMilestones = useMemo(() => {
    const list = settings?.examMilestones ?? [];
    const baseTime = parseDateKey(selectedDate).getTime();
    return list
      .map((m) => {
        const diffDays = Math.round((parseDateKey(m.date).getTime() - baseTime) / 86400000);
        return { ...m, diffDays };
      })
      .filter((m) => m.diffDays >= 0)
      .sort((a, b) => a.diffDays - b.diffDays)
      .slice(0, 3);
  }, [settings?.examMilestones, selectedDate]);

  // Backup reminder check (shows softly if 14+ days since backup & user has meaningful data)
  const showBackupReminder = useMemo(() => {
    if (backupBannerDismissed) return false;
    const totalRecords = allTasks.length + allHobbyEntries.length + allStudyLogs.length;
    if (totalRecords < 10) return false;
    if (!settings?.lastBackupAt) return true;
    const daysSince =
      (Date.now() - new Date(settings.lastBackupAt).getTime()) / 86400000;
    return daysSince >= 14;
  }, [backupBannerDismissed, allTasks.length, allHobbyEntries.length, allStudyLogs.length, settings?.lastBackupAt]);

  const handleAdjustWater = async (deltaMl: number) => {
    const nextMl = Math.max(0, Math.min(6000, waterMl + deltaMl));
    await db.dayMeta.put({
      date: selectedDate,
      tag: currentTag,
      isPlannedRestDay: isRestDay,
      waterIntakeMl: nextMl,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCarryForward = async () => {
    if (yesterdayPendingTasks.length === 0) return;
    const now = new Date().toISOString();
    const copies: Task[] = yesterdayPendingTasks.map((t) => ({
      ...t,
      id: generateId('task'),
      date: selectedDate,
      completed: false,
      completedAt: undefined,
      sourceTemplateId: undefined,
      sourceTemplateItemKey: undefined,
      createdAt: now,
      updatedAt: now,
    }));
    await db.tasks.bulkPut(copies);
    showToast(
      `Carried forward ${copies.length} unfinished task${copies.length > 1 ? 's' : ''} from yesterday.`,
    );
  };

  // Actions
  const handleSetDayTag = async (tag: DayTagType) => {
    await db.dayMeta.put({
      date: selectedDate,
      tag,
      isPlannedRestDay: tag === 'normal' ? isRestDay : false,
      waterIntakeMl: waterMl,
      updatedAt: new Date().toISOString(),
    });
    showToast(
      isSpecialTag(tag)
        ? `Marked as ${DAY_TAG_LABELS[tag]} — streak protected.`
        : 'Day tag set to Normal.',
      'info',
    );
  };

  const handleToggleRestDay = async () => {
    const next = !isRestDay;
    await db.dayMeta.put({
      date: selectedDate,
      tag: 'normal',
      isPlannedRestDay: next,
      waterIntakeMl: waterMl,
      updatedAt: new Date().toISOString(),
    });
    showToast(
      next ? 'Marked as a planned rest day (streak-safe).' : 'Rest day flag removed.',
      'info',
    );
  };

  const handleSaveTask = async (data: {
    id?: string;
    title: string;
    description: string;
    categoryId: string;
    priority: TaskPriority;
    plannedMinutes: number;
    isRestDayTask: boolean;
  }) => {
    const now = new Date().toISOString();
    if (data.id) {
      const existing = await db.tasks.get(data.id);
      if (existing) {
        await db.tasks.put({
          ...existing,
          title: data.title,
          description: data.description,
          categoryId: data.categoryId,
          priority: data.priority,
          plannedMinutes: data.plannedMinutes,
          isRestDayTask: data.isRestDayTask,
          updatedAt: now,
        });
        showToast('Task updated.');
        return;
      }
    }
    await db.tasks.put({
      id: generateId('task'),
      date: selectedDate,
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      priority: data.priority,
      plannedMinutes: data.plannedMinutes,
      completed: false,
      isRestDayTask: data.isRestDayTask,
      createdAt: now,
      updatedAt: now,
    });
    showToast('Task added to your day.');
  };

  const handleToggleTask = async (task: Task) => {
    const nextCompleted = !task.completed;
    await db.tasks.put({
      ...task,
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleConfirmDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    await db.transaction('rw', [db.tasks, db.timeLogs], async () => {
      await db.tasks.delete(deleteTaskTarget.id);
      await db.timeLogs.where('taskId').equals(deleteTaskTarget.id).delete();
    });
    showToast('Task deleted.', 'info');
    setDeleteTaskTarget(null);
  };

  const handleAddManualTime = async (hours: number, minutes: number, note: string) => {
    if (!timeLogTask) return;
    const totalMins = hours * 60 + minutes;
    await db.timeLogs.put({
      id: generateId('tl'),
      taskId: timeLogTask.id,
      date: timeLogTask.date,
      categoryId: timeLogTask.categoryId,
      minutes: totalMins,
      seconds: totalMins * 60,
      source: 'manual',
      note: note || 'Manual entry',
      createdAt: new Date().toISOString(),
    });
    showToast(`Logged ${formatDuration(totalMins)} to "${timeLogTask.title}".`);
  };

  const handleDeleteTimeLog = async (logId: string) => {
    await db.timeLogs.delete(logId);
    showToast('Time entry removed.', 'info');
  };

  const handleApplyTemplate = async (template: TaskTemplate) => {
    const existingKeys = new Set(
      tasks
        .filter((t) => t.sourceTemplateId === template.id && t.sourceTemplateItemKey)
        .map((t) => t.sourceTemplateItemKey as string),
    );
    const existingTitles = new Set(tasks.map((t) => t.title.trim().toLowerCase()));
    const now = new Date().toISOString();

    const toInsert: Task[] = [];
    for (const item of template.items) {
      if (existingKeys.has(item.key) || existingTitles.has(item.title.trim().toLowerCase())) {
        continue;
      }
      toInsert.push({
        id: generateId('task'),
        date: selectedDate,
        title: item.title,
        description: item.description,
        categoryId: item.categoryId,
        priority: item.priority,
        plannedMinutes: item.plannedMinutes,
        completed: false,
        isRestDayTask: item.isRestDayTask,
        sourceTemplateId: template.id,
        sourceTemplateItemKey: item.key,
        createdAt: now,
        updatedAt: now,
      });
    }

    if (toInsert.length === 0) {
      showToast(`All tasks from "${template.name}" are already on this day.`, 'info');
      return;
    }

    await db.tasks.bulkPut(toInsert);
    showToast(
      `Applied "${template.name}" — added ${toInsert.length} task${toInsert.length > 1 ? 's' : ''}.`,
    );
  };

  const handleSaveTemplate = async (template: TaskTemplate) => {
    await db.templates.put(template);
    showToast(`Saved template "${template.name}".`);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    await db.templates.delete(templateId);
    showToast('Template deleted.', 'info');
  };

  const handleSelectMood = async (mood: MoodType) => {
    await db.moods.put({
      date: selectedDate,
      mood,
      updatedAt: new Date().toISOString(),
    });
  };

  const cyclePrompt = () => {
    const idx = JOURNAL_PROMPTS.indexOf(journalPrompt);
    const next = JOURNAL_PROMPTS[(idx + 1) % JOURNAL_PROMPTS.length];
    setJournalPrompt(next);
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Date Header & Navigator */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() => onChangeDate(prevDate)}
              className="p-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-[#3B2F2F] hover:bg-[#E8DEC8] disabled:opacity-35 transition"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => onChangeDate(nextDate)}
              className="p-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-[#3B2F2F] hover:bg-[#E8DEC8] disabled:opacity-35 transition"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {!isTodayReal && (
              <button
                type="button"
                onClick={() => {
                  const realToday = toLocalDateKey(new Date());
                  if (realToday < CALENDAR_START_DATE) onChangeDate(CALENDAR_START_DATE);
                  else if (realToday > CALENDAR_END_DATE) onChangeDate(CALENDAR_END_DATE);
                  else onChangeDate(realToday);
                }}
                className="ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[#FAECE3] text-[#C86D3B] hover:bg-[#C86D3B] hover:text-[#FAF6F0] transition"
              >
                <RotateCcw className="w-3 h-3" /> Today
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCalendar}
            className="text-xs font-medium text-[#C86D3B] hover:underline"
          >
            View Calendar
          </button>
        </div>

        {/* Cinematic Theme Scene Hero Card */}
        <div
          className={`relative rounded-3xl overflow-hidden border border-[#E8DEC8] shadow-warm-md ${
            heroImageUrl ? 'min-h-[220px] sm:min-h-[250px] flex flex-col justify-end' : 'bg-[#F3ECE1] p-5'
          }`}
        >
          {heroImageUrl && (
            <>
              <img
                src={heroImageUrl}
                alt={activeTheme.name}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(18,14,14,0.88) 0%, rgba(18,14,14,0.52) 52%, rgba(18,14,14,0.18) 100%)',
                }}
              />
            </>
          )}

          <div className={`relative z-10 p-5 sm:p-6 flex flex-col gap-3 ${heroImageUrl ? 'text-[#FAF6F0]' : 'text-[#3B2F2F]'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium mb-2 ${
                    heroImageUrl
                      ? 'bg-black/35 text-[#FAF6F0] backdrop-blur-sm border border-white/15'
                      : 'bg-[#FAF6F0] text-[#6E5D5D] border border-[#E8DEC8]'
                  }`}
                >
                  {activeTheme.emoji} {activeTheme.name}
                </span>
                <h1
                  className={`font-serif text-2xl sm:text-3xl font-semibold tracking-tight leading-tight ${
                    heroImageUrl ? 'text-white drop-shadow-sm' : 'text-[#3B2F2F]'
                  }`}
                >
                  {formatReadableDate(selectedDate)}
                </h1>
                <p
                  className={`mt-1 text-xs inline-flex items-center gap-1 ${
                    heroImageUrl ? 'text-white/85' : 'text-[#6E5D5D]'
                  }`}
                >
                  <Dumbbell className="w-3.5 h-3.5" />
                  Indoor: {getExerciseForDate(selectedDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteOffset((prev) => prev + 1)}
                className={`p-2 rounded-xl transition shrink-0 ${
                  heroImageUrl
                    ? 'bg-black/30 hover:bg-black/50 text-white border border-white/15 backdrop-blur-sm'
                    : 'text-[#6E5D5D] hover:text-[#C86D3B] hover:bg-[#FAF6F0]'
                }`}
                title="Another quote"
                aria-label="Show another quote"
              >
                <Shuffle className="w-4 h-4" />
              </button>
            </div>

            {upcomingMilestones.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {upcomingMilestones.map((m) => (
                  <span
                    key={m.id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                      heroImageUrl
                        ? 'bg-white/15 text-white border border-white/20 backdrop-blur-sm'
                        : 'bg-[#FAECE3] text-[#C86D3B] border border-[#C86D3B]/20'
                    }`}
                  >
                    <CalendarClock className="w-3 h-3" />
                    <span>{m.title}:</span>
                    <strong>{m.diffDays === 0 ? 'Today!' : `${m.diffDays}d left`}</strong>
                  </span>
                ))}
              </div>
            )}

            <div className={`pt-2 border-t ${heroImageUrl ? 'border-white/20' : 'border-[#E8DEC8]'}`}>
              <p
                className={`font-serif italic text-sm sm:text-[15px] leading-relaxed ${
                  heroImageUrl ? 'text-white/95' : 'text-[#3B2F2F]'
                }`}
              >
                “{quote.text}”
              </p>
              <p
                className={`text-[10px] font-medium mt-1 tracking-wide uppercase ${
                  heroImageUrl ? 'text-amber-200' : 'text-[#C86D3B]'
                }`}
              >
                — {quote.author}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Day Tag & Progress Overview */}
      <section className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Progress card */}
        <div className="sm:col-span-5 rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 shadow-warm flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#E8DEC8"
                strokeWidth="3.2"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={progressPct >= 50 ? '#6F8F72' : '#C86D3B'}
                strokeWidth="3.2"
                strokeDasharray={`${progressPct}, 100`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-[#3B2F2F]">{progressPct}%</span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#6E5D5D]">Daily Progress</p>
            <p className="text-lg font-serif font-semibold text-[#3B2F2F]">
              {completedTasks} / {totalTasks} tasks
            </p>
            <p className="text-xs text-[#6E5D5D] mt-0.5 inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#C86D3B]" />
              {formatDuration(totalLoggedMinutes)} logged
            </p>
          </div>
        </div>

        {/* Day Tags */}
        <div className="sm:col-span-7 rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 shadow-warm">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E5D5D]">
              Day Tag
            </span>
            {(isSpecialTag(currentTag) || isRestDay) && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#FBF2E0] text-[#B57B1C]">
                Streak-safe
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['normal', 'travelling', 'exam', 'college_heavy'] as DayTagType[]).map((tag) => {
              const selected = currentTag === tag;
              const special = isSpecialTag(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleSetDayTag(tag)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                    selected
                      ? special
                        ? 'bg-[#E6A23C] text-[#3B2F2F] border-[#E6A23C] shadow-warm'
                        : 'bg-[#3B2F2F] text-[#FAF6F0] border-[#3B2F2F]'
                      : 'bg-[#F3ECE1] text-[#6E5D5D] border-[#E8DEC8] hover:text-[#3B2F2F]'
                  }`}
                >
                  {DAY_TAG_LABELS[tag]}
                </button>
              );
            })}
            {currentTag === 'normal' && (
              <button
                type="button"
                onClick={handleToggleRestDay}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                  isRestDay
                    ? 'bg-[#6F8F72] text-[#FAF6F0] border-[#6F8F72]'
                    : 'bg-[#FAF6F0] text-[#6E5D5D] border-dashed border-[#6F8F72]/50 hover:bg-[#EBF2EC]'
                }`}
              >
                {isRestDay ? '✓ Planned Rest Day' : '+ Rest Day'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Quick Hydration Tracker */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] px-4 py-3.5 shadow-warm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-2xl bg-[#EBF2EC] text-[#6F8F72] flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#3B2F2F]">Hydration</span>
              <span className="text-[#6E5D5D] tabular-nums">
                {(waterMl / 1000).toFixed(2)}L / {(waterGoalMl / 1000).toFixed(2)}L
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#F3ECE1] overflow-hidden mt-1.5">
              <div
                className="h-full rounded-full bg-[#6F8F72] transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleAdjustWater(-250)}
            disabled={waterMl <= 0}
            className="p-2 rounded-xl bg-[#F3ECE1] text-[#3B2F2F] hover:bg-[#E8DEC8] disabled:opacity-35 transition"
            aria-label="Remove 250ml water"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleAdjustWater(250)}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-[#6F8F72] text-[#FAF6F0] hover:bg-[#567359] transition"
          >
            +250ml
          </button>
        </div>
      </section>

      {/* Time Breakdown Pill Strip */}
      {totalLoggedMinutes > 0 && (
        <section className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const mins = categoryMinutesMap.get(cat.id) ?? 0;
            if (mins <= 0) return null;
            return (
              <div
                key={cat.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#E8DEC8]"
                style={{ backgroundColor: cat.softBg, color: cat.color }}
              >
                <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                <span>{cat.shortName}:</span>
                <span className="font-semibold">{formatDuration(mins)}</span>
              </div>
            );
          })}
        </section>
      )}

      {/* Daily Tasks Section */}
      <section className="rounded-3xl bg-[#F3ECE1]/70 border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">Today’s Tasks</h2>
            <p className="text-xs text-[#6E5D5D]">
              Track what matters across health, study, software & joy.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {yesterdayPendingTasks.length > 0 && (
              <button
                type="button"
                onClick={handleCarryForward}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium bg-[#FBF2E0] text-[#B57B1C] border border-[#E6A23C]/40 hover:bg-[#E6A23C]/20 transition"
                title="Carry unfinished tasks from yesterday"
              >
                <ArrowRightCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Carry</span> ({yesterdayPendingTasks.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setTemplateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[#FAF6F0] text-[#3B2F2F] border border-[#E8DEC8] hover:bg-[#E8DEC8]/60 transition"
            >
              <Layers className="w-3.5 h-3.5 text-[#C86D3B]" /> Templates
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition shadow-warm"
            >
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        {tasks.length > 0 && (
          <div className="flex items-center gap-1.5">
            {(
              [
                ['all', `All (${totalTasks})`],
                ['pending', `Pending (${totalTasks - completedTasks})`],
                ['completed', `Done (${completedTasks})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTaskFilter(key)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  taskFilter === key
                    ? 'bg-[#3B2F2F] text-[#FAF6F0]'
                    : 'bg-[#FAF6F0] text-[#6E5D5D] hover:text-[#3B2F2F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Grouped tasks by category */}
        {tasks.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl bg-[#FAF6F0]/80 border border-dashed border-[#E8DEC8]">
            <BookOpen className="w-8 h-8 text-[#C86D3B]/60 mx-auto mb-2" />
            <p className="font-serif text-base text-[#3B2F2F]">A quiet, open page</p>
            <p className="text-xs text-[#6E5D5D] mt-1 max-w-xs mx-auto">
              Add a task or apply your “Standard Study Day”, “Sunday Reset & Mock”, or “Light Exam / Recovery Day” template.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setTemplateModalOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#3B2F2F] text-[#FAF6F0] hover:bg-[#524343] transition"
              >
                Apply a Template
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition"
              >
                + New Task
              </button>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <p className="text-xs text-[#6E5D5D] italic text-center py-6">
            No {taskFilter} tasks right now.
          </p>
        ) : (
          <div className="space-y-4">
            {categories.map((cat) => {
              const catTasks = filteredTasks.filter((t) => t.categoryId === cat.id);
              if (catTasks.length === 0) return null;
              const catDone = catTasks.filter((t) => t.completed).length;
              return (
                <div key={cat.id} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: cat.softBg, color: cat.color }}
                      >
                        <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-semibold text-[#3B2F2F]">{cat.name}</span>
                    </div>
                    <span className="text-[11px] text-[#6E5D5D]">
                      {catDone}/{catTasks.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {catTasks.map((task) => {
                      const loggedMins = taskMinutesMap.get(task.id) ?? 0;
                      const isThisTimer = activeTimer?.taskId === task.id;
                      return (
                        <div
                          key={task.id}
                          className={`rounded-2xl border p-3 sm:p-3.5 transition-all bg-[#FAF6F0] ${
                            task.completed
                              ? 'border-[#6F8F72]/35 opacity-85'
                              : isThisTimer
                                ? 'border-[#C86D3B] shadow-warm'
                                : 'border-[#E8DEC8] hover:border-[#C86D3B]/40'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task)}
                              className={`mt-0.5 w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                                task.completed
                                  ? 'bg-[#6F8F72] border-[#6F8F72] text-[#FAF6F0]'
                                  : 'border-[#C86D3B]/50 hover:border-[#C86D3B] bg-[#FAF6F0]'
                              }`}
                              aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                            >
                              {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p
                                  className={`text-sm font-medium leading-snug ${
                                    task.completed
                                      ? 'line-through text-[#6E5D5D]'
                                      : 'text-[#3B2F2F]'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                {task.priority === 'high' && !task.completed && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#FAECE3] text-[#C86D3B]">
                                    High
                                  </span>
                                )}
                              </div>
                              {task.description && (
                                <p className="text-xs text-[#6E5D5D] mt-0.5 leading-relaxed">
                                  {task.description}
                                </p>
                              )}

                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                {task.plannedMinutes > 0 && (
                                  <span className="text-[11px] text-[#6E5D5D]">
                                    Plan: {formatDuration(task.plannedMinutes)}
                                  </span>
                                )}
                                {loggedMins > 0 && (
                                  <span className="text-[11px] font-medium text-[#6F8F72]">
                                    Logged: {formatDuration(loggedMins)}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isThisTimer) {
                                    if (activeTimer?.isRunning) pauseTimer();
                                    else resumeTimer();
                                  } else {
                                    startTimerForTask(task);
                                  }
                                }}
                                className={`p-1.5 rounded-lg transition ${
                                  isThisTimer
                                    ? 'bg-[#C86D3B] text-[#FAF6F0]'
                                    : 'text-[#C86D3B] hover:bg-[#FAECE3]'
                                }`}
                                title={
                                  isThisTimer
                                    ? activeTimer?.isRunning
                                      ? 'Pause timer'
                                      : 'Resume timer'
                                    : 'Start focus timer'
                                }
                                aria-label="Focus timer"
                              >
                                <Play className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setTimeLogTask(task)}
                                className="p-1.5 rounded-lg text-[#6E5D5D] hover:bg-[#F3ECE1] hover:text-[#3B2F2F] transition"
                                title="Log manual time"
                                aria-label="Log time"
                              >
                                <Clock className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTask(task);
                                  setTaskModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-[#6E5D5D] hover:bg-[#F3ECE1] hover:text-[#3B2F2F] transition"
                                title="Edit task"
                                aria-label="Edit task"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTaskTarget(task)}
                                className="p-1.5 rounded-lg text-[#6E5D5D] hover:bg-[#A64032]/10 hover:text-[#A64032] transition"
                                title="Delete task"
                                aria-label="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Mood & Energy Selector */}
      <section className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">Mood & Energy</h2>
          {moodRecord && (
            <span className="text-xs text-[#6E5D5D] capitalize">
              Selected: <strong className="text-[#3B2F2F]">{moodRecord.mood}</strong>
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {MOOD_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = moodRecord?.mood === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectMood(opt.value)}
                className={`flex flex-col items-center gap-1.5 py-3.5 px-3 rounded-2xl border transition-all ${
                  selected
                    ? 'border-[#3B2F2F]/30 shadow-warm scale-[1.02]'
                    : 'border-[#E8DEC8] bg-[#FAF6F0] hover:bg-[#FAF6F0]/80'
                }`}
                style={selected ? { backgroundColor: opt.bg, color: opt.color } : undefined}
              >
                <Icon
                  className={`w-5 h-5 ${selected ? '' : 'text-[#6E5D5D]'}`}
                />
                <span
                  className={`text-xs font-medium ${selected ? 'font-semibold' : 'text-[#3B2F2F]'}`}
                >
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Journal */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">Daily Journal</h2>
            <p className="text-xs text-[#6E5D5D]">
              {journalStatus === 'saving'
                ? 'Saving...'
                : journalStatus === 'saved'
                  ? 'Saved automatically'
                  : 'A quiet, distraction-free space for your thoughts.'}
            </p>
          </div>
          <button
            type="button"
            onClick={cyclePrompt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F3ECE1] text-[#C86D3B] hover:bg-[#E8DEC8] transition shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" /> Prompt
          </button>
        </div>

        {journalPrompt && (
          <p className="font-serif italic text-xs text-[#6E5D5D] bg-[#F3ECE1]/80 px-3.5 py-2 rounded-xl border border-[#E8DEC8]">
            {journalPrompt}
          </p>
        )}

        <textarea
          value={journalDraft}
          onChange={(e) => handleJournalChange(e.target.value)}
          rows={6}
          placeholder="Write about your day, a tiny victory, something you read, or what feels heavy..."
          className="w-full px-4 py-3.5 rounded-2xl bg-[#F3ECE1]/50 border border-[#E8DEC8] text-sm text-[#3B2F2F] placeholder:text-[#6E5D5D]/60 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/35 resize-y"
        />
      </section>

      {/* Quick Shortcuts to Gallery & Weekly Review */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenGallery}
          className="rounded-3xl bg-[#FBF2E0]/75 border border-[#E6A23C]/40 p-4 shadow-warm hover:border-[#E6A23C] transition flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#E6A23C] text-[#3B2F2F] flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-serif text-base font-semibold text-[#3B2F2F]">
                Hobbies & Memories
              </p>
              <p className="text-xs text-[#6E5D5D] truncate">
                {hobbyEntries.length > 0
                  ? `${hobbyEntries.length} saved today • Open Gallery`
                  : 'Add photos & notes in Gallery'}
              </p>
            </div>
          </div>
          <ChevronRightSm className="w-4 h-4 text-[#B57B1C] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenSummary}
          className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm hover:border-[#C86D3B]/50 transition flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#FAECE3] text-[#C86D3B] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-serif text-base font-semibold text-[#3B2F2F]">
                Weekly Review
              </p>
              <p className="text-xs text-[#6E5D5D] truncate">
                View 7-day & monthly stats
              </p>
            </div>
          </div>
          <ChevronRightSm className="w-4 h-4 text-[#C86D3B] shrink-0" />
        </button>
      </section>

      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        categories={categories}
        editingTask={editingTask}
      />

      <TimeLogModal
        open={Boolean(timeLogTask)}
        onClose={() => setTimeLogTask(null)}
        task={timeLogTask}
        existingLogs={timeLogs.filter((l) => l.taskId === timeLogTask?.id)}
        onAddManual={handleAddManualTime}
        onDeleteLog={handleDeleteTimeLog}
      />

      <TemplateManagerModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        templates={templates}
        categories={categories}
        selectedDate={selectedDate}
        onApplyTemplate={handleApplyTemplate}
        onSaveTemplate={handleSaveTemplate}
        onDeleteTemplate={handleDeleteTemplate}
      />

      <ConfirmDialog
        open={Boolean(deleteTaskTarget)}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleConfirmDeleteTask}
        title="Delete Task"
        message={`Remove "${deleteTaskTarget?.title ?? ''}" and any time logs attached to it?`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
