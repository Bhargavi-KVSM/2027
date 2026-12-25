import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronLeft, ChevronRight, Flame, Award, ShieldCheck, Info } from 'lucide-react';
import { db } from '../../db/database';
import {
  getAllDatesInRange,
  getMonthKey,
  getSupportedMonths,
  parseDateKey,
  toLocalDateKey,
  formatShortDate,
} from '../../utils/dateUtils';
import { computeConsistency, DAY_TAG_LABELS, isSpecialTag } from '../../utils/consistency';

interface CalendarViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({ selectedDate, onSelectDate }: CalendarViewProps) {
  const months = useMemo(() => getSupportedMonths(), []);
  const [monthIdx, setMonthIdx] = useState(() => {
    const key = getMonthKey(selectedDate);
    const idx = months.findIndex((m) => m.key === key);
    return idx >= 0 ? idx : 0;
  });
  const [showRules, setShowRules] = useState(false);

  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const timeLogs = useLiveQuery(() => db.timeLogs.toArray(), []) ?? [];
  const dayMetaList = useLiveQuery(() => db.dayMeta.toArray(), []) ?? [];
  const journals = useLiveQuery(() => db.journals.toArray(), []) ?? [];

  const consistency = useMemo(
    () =>
      computeConsistency({
        tasks,
        timeLogs,
        dayMetaList,
        journals,
      }),
    [tasks, timeLogs, dayMetaList, journals],
  );

  const realToday = toLocalDateKey(new Date());
  const currentMonth = months[monthIdx];

  // Build month grid cells
  const calendarCells = useMemo(() => {
    const [y, m] = currentMonth.key.split('-').map(Number);
    const firstDay = new Date(y, m - 1, 1, 12, 0, 0).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const cells: Array<string | null> = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return cells;
  }, [currentMonth.key]);

  // Build GitHub-style yearly heatmap columns (weeks starting Sunday)
  const heatmapWeeks = useMemo(() => {
    const allDates = getAllDatesInRange();
    const weeks: Array<Array<string | null>> = [];
    let currentWeek: Array<string | null> = [];
    const firstWeekday = parseDateKey(allDates[0]).getDay();
    for (let i = 0; i < firstWeekday; i++) currentWeek.push(null);

    for (const d of allDates) {
      currentWeek.push(d);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }
    return weeks;
  }, []);

  const getHeatmapColor = (date: string) => {
    const info = consistency.dayStatuses.get(date);
    if (!info) return '#F3ECE1';
    if (info.status === 'excluded_special') return '#E6A23C';
    if (info.status === 'excluded_rest') return '#DCE7DD';
    if (info.level === 4) return '#567359';
    if (info.level === 3) return '#6F8F72';
    if (info.level === 2) return '#C86D3B';
    if (info.level === 1) return '#EBC28B';
    return '#F3ECE1';
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <section>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2F2F]">
          Calendar & Consistency
        </h1>
        <p className="text-xs sm:text-sm text-[#6E5D5D] mt-1">
          Dec 25, 2026 — Dec 31, 2027 • Tap any date to open its daily dashboard.
        </p>
      </section>

      {/* Streak & Consistency Stat Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm">
          <div className="flex items-center gap-1.5 text-[#C86D3B] mb-1">
            <Flame className="w-4 h-4" />
            <span className="text-[11px] font-semibold uppercase tracking-wide">Streak</span>
          </div>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F]">
            {consistency.currentStreak}d
          </p>
          <p className="text-[11px] text-[#6E5D5D]">Current streak</p>
        </div>

        <div className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm">
          <div className="flex items-center gap-1.5 text-[#6F8F72] mb-1">
            <Award className="w-4 h-4" />
            <span className="text-[11px] font-semibold uppercase tracking-wide">Best</span>
          </div>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F]">
            {consistency.bestStreak}d
          </p>
          <p className="text-[11px] text-[#6E5D5D]">Best streak</p>
        </div>

        <div className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm">
          <div className="flex items-center gap-1.5 text-[#6F8F72] mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide">Consistent</span>
          </div>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F]">
            {consistency.consistentDays}
          </p>
          <p className="text-[11px] text-[#6E5D5D]">
            {consistency.totalTrackedDays > 0
              ? `${consistency.consistencyPercent}% of normal days`
              : 'No tracked days yet'}
          </p>
        </div>

        <div className="rounded-3xl bg-[#FBF2E0] border border-[#E6A23C]/40 p-4 shadow-warm">
          <div className="flex items-center gap-1.5 text-[#B57B1C] mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[11px] font-semibold uppercase tracking-wide">Excluded</span>
          </div>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F]">
            {consistency.excludedSpecialDays + consistency.excludedRestDays}
          </p>
          <p className="text-[11px] text-[#6E5D5D]">
            {consistency.excludedSpecialDays} special • {consistency.excludedRestDays} rest
          </p>
        </div>
      </section>

      {/* Transparent Consistency Rule Toggle */}
      <section className="rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8] p-3.5">
        <button
          type="button"
          onClick={() => setShowRules((v) => !v)}
          className="w-full flex items-center justify-between text-left gap-2"
        >
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#3B2F2F]">
            <Info className="w-4 h-4 text-[#C86D3B]" />
            How is my consistency calculated?
          </span>
          <span className="text-xs text-[#C86D3B] font-medium">{showRules ? 'Hide' : 'Show'}</span>
        </button>
        {showRules && (
          <div className="mt-2.5 pt-2.5 border-t border-[#E8DEC8] text-xs text-[#6E5D5D] space-y-1.5 leading-relaxed">
            <p>
              • <strong>Travelling, Exam Day, and College-Heavy</strong> days are excluded from
              missed-day counts and never break your streak.
            </p>
            <p>
              • <strong>Planned Rest Days</strong> are also excluded and streak-safe.
            </p>
            <p>
              • A <strong>Normal day</strong> counts as consistent when meaningful progress is
              recorded (at least 50% of tasks completed, 2+ tasks completed, or 1 task + 20+
              minutes logged, or 20+ minutes logged directly).
            </p>
            <p>
              • Empty normal days never automatically count as successful. Formula:{' '}
              <span className="font-mono text-[#3B2F2F]">
                Consistent ÷ (Consistent + Missed) × 100
              </span>
            </p>
            <p>
              • Special day breakdown so far: {consistency.specialBreakdown.travelling} Travelling,{' '}
              {consistency.specialBreakdown.exam} Exam Day,{' '}
              {consistency.specialBreakdown.college_heavy} College-Heavy.
            </p>
          </div>
        )}
      </section>

      {/* Monthly Calendar Grid */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={monthIdx <= 0}
            onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
            className="p-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] hover:bg-[#E8DEC8] disabled:opacity-35 transition"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">
            {currentMonth.label}
          </h2>
          <button
            type="button"
            disabled={monthIdx >= months.length - 1}
            onClick={() => setMonthIdx((i) => Math.min(months.length - 1, i + 1))}
            className="p-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] hover:bg-[#E8DEC8] disabled:opacity-35 transition"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="text-[11px] font-medium text-[#6E5D5D] py-1">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((dateKey, idx) => {
            if (!dateKey) return <div key={`empty-${idx}`} className="h-12 sm:h-14" />;
            const inRange = consistency.dayStatuses.has(dateKey);
            const info = consistency.dayStatuses.get(dateKey);
            const dayNum = Number(dateKey.slice(8, 10));
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === realToday;
            const special = info && isSpecialTag(info.tag);

            if (!inRange) {
              return (
                <div
                  key={dateKey}
                  className="h-12 sm:h-14 rounded-2xl flex items-center justify-center text-xs text-[#6E5D5D]/35"
                >
                  {dayNum}
                </div>
              );
            }

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onSelectDate(dateKey)}
                className={`relative h-12 sm:h-14 rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition ${
                  isSelected
                    ? 'bg-[#3B2F2F] text-[#FAF6F0] border-[#3B2F2F] shadow-warm'
                    : isToday
                      ? 'bg-[#FAECE3] text-[#C86D3B] border-[#C86D3B] font-semibold'
                      : special
                        ? 'bg-[#FBF2E0] text-[#3B2F2F] border-[#E6A23C]/60'
                        : info?.status === 'consistent'
                          ? 'bg-[#EBF2EC] text-[#3B2F2F] border-[#6F8F72]/40'
                          : 'bg-[#F3ECE1]/60 text-[#3B2F2F] border-transparent hover:border-[#E8DEC8]'
                }`}
                title={`${formatShortDate(dateKey)}${
                  info ? ` — ${DAY_TAG_LABELS[info.tag]}` : ''
                }`}
              >
                <span className="text-xs sm:text-sm font-medium leading-none">{dayNum}</span>
                <div className="flex items-center gap-0.5 h-2">
                  {special && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E6A23C]" />
                  )}
                  {info && info.completedTasks > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-[#9DC3A0]' : 'bg-[#6F8F72]'
                      }`}
                    />
                  )}
                  {info && info.hasJournal && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-[#F3C5A8]' : 'bg-[#C86D3B]'
                      }`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-[#E8DEC8] text-[11px] text-[#6E5D5D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#6F8F72]" /> Completed tasks
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#E6A23C]" /> Special day (streak-safe)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#C86D3B]" /> Journal note
          </span>
        </div>
      </section>

      {/* Yearly Consistency Heatmap */}
      <section className="w-full min-w-0 rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-3 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">
              Yearly Consistency Heatmap
            </h2>
            <p className="text-xs text-[#6E5D5D]">Dec 25, 2026 to Dec 31, 2027 (372 days)</p>
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar pb-2">
          <div className="inline-flex gap-[3px]">
            {heatmapWeeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-[3px]">
                {week.map((dateKey, dIdx) => {
                  if (!dateKey) {
                    return <div key={`pad-${wIdx}-${dIdx}`} className="w-3 h-3" />;
                  }
                  const info = consistency.dayStatuses.get(dateKey);
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => onSelectDate(dateKey)}
                      className={`w-3 h-3 rounded-[3px] transition hover:scale-125 ${
                        dateKey === selectedDate ? 'ring-2 ring-[#3B2F2F] ring-offset-1' : ''
                      }`}
                      style={{ backgroundColor: getHeatmapColor(dateKey) }}
                      title={`${dateKey}: ${info?.completedTasks ?? 0}/${info?.totalTasks ?? 0} tasks, ${
                        info?.loggedMinutes ?? 0
                      }m (${info ? DAY_TAG_LABELS[info.tag] : 'Normal'})`}
                      aria-label={`Open ${dateKey}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E5D5D]">
          <span>Tap any square to jump to that day.</span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#F3ECE1] border border-[#E8DEC8]" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#EBC28B]" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#C86D3B]" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#6F8F72]" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#567359]" />
            <span>More</span>
            <span className="ml-2 inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#E6A23C]" /> Special
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
