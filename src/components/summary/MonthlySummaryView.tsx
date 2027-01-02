import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronLeft, ChevronRight, Save, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { db } from '../../db/database';
import {
  addDays,
  formatDuration,
  formatShortDate,
  getDatesInMonthInRange,
  getMonthKey,
  getSupportedMonths,
} from '../../utils/dateUtils';
import { computeConsistency } from '../../utils/consistency';
import { PhotoLightbox } from '../ui/PhotoLightbox';
import { useToast } from '../ui/Toast';

export function MonthlySummaryView({ selectedDate }: { selectedDate: string }) {
  const { showToast } = useToast();
  const months = useMemo(() => getSupportedMonths(), []);
  const [monthIdx, setMonthIdx] = useState(() => {
    const key = getMonthKey(selectedDate);
    const idx = months.findIndex((m) => m.key === key);
    return idx >= 0 ? idx : 0;
  });

  const currentMonth = months[monthIdx];
  const monthKey = currentMonth.key;

  const categories = useLiveQuery(() => db.categories.orderBy('sortOrder').toArray(), []) ?? [];
  const allTasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const allTimeLogs = useLiveQuery(() => db.timeLogs.toArray(), []) ?? [];
  const allDayMeta = useLiveQuery(() => db.dayMeta.toArray(), []) ?? [];
  const allJournals = useLiveQuery(() => db.journals.toArray(), []) ?? [];
  const allMoods = useLiveQuery(() => db.moods.toArray(), []) ?? [];
  const allPhotos = useLiveQuery(() => db.photos.toArray(), []) ?? [];
  const allStudyLogs = useLiveQuery(() => db.studyLogs.toArray(), []) ?? [];
  const reflectionRecord = useLiveQuery(
    () => db.monthlyReflections.get(monthKey),
    [monthKey],
  );

  const weeklyStats = useMemo(() => {
    const weekStart = addDays(selectedDate, -6);
    const wTasks = allTasks.filter((t) => t.date >= weekStart && t.date <= selectedDate);
    const wLogs = allTimeLogs.filter((l) => l.date >= weekStart && l.date <= selectedDate);
    const wMocks = allStudyLogs
      .filter((s) => s.date >= weekStart && s.date <= selectedDate && s.mockScore)
      .sort((a, b) => b.date.localeCompare(a.date));

    const loggedTaskIds = new Set(wLogs.map((l) => l.taskId));
    const catMinutes = new Map<string, number>();
    for (const l of wLogs) {
      catMinutes.set(l.categoryId, (catMinutes.get(l.categoryId) ?? 0) + l.minutes);
    }
    // Count plannedMinutes for completed tasks that don't have explicit timer/manual logs
    for (const t of wTasks) {
      if (t.completed && !loggedTaskIds.has(t.id) && t.plannedMinutes > 0) {
        catMinutes.set(t.categoryId, (catMinutes.get(t.categoryId) ?? 0) + t.plannedMinutes);
      }
    }

    return {
      weekStart,
      doneTasks: wTasks.filter((t) => t.completed).length,
      totalTasks: wTasks.length,
      sscMins: Math.round(catMinutes.get('ssc_cgl') ?? 0),
      swMins: Math.round(catMinutes.get('software') ?? 0),
      healthMins: Math.round(catMinutes.get('health') ?? 0),
      latestMock: wMocks[0]?.mockScore ?? null,
    };
  }, [selectedDate, allTasks, allTimeLogs, allStudyLogs]);

  // Reflection form state
  const [wentWell, setWentWell] = useState('');
  const [couldImprove, setCouldImprove] = useState('');
  const [learned, setLearned] = useState('');
  const [favouriteMemory, setFavouriteMemory] = useState('');
  const [nextMonthGoals, setNextMonthGoals] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setWentWell(reflectionRecord?.wentWell ?? '');
    setCouldImprove(reflectionRecord?.couldImprove ?? '');
    setLearned(reflectionRecord?.learned ?? '');
    setFavouriteMemory(reflectionRecord?.favouriteMemory ?? '');
    setNextMonthGoals(reflectionRecord?.nextMonthGoals ?? '');
  }, [monthKey, reflectionRecord]);

  const monthDates = useMemo(() => getDatesInMonthInRange(monthKey), [monthKey]);
  const monthTasks = useMemo(
    () => allTasks.filter((t) => getMonthKey(t.date) === monthKey),
    [allTasks, monthKey],
  );
  const monthTimeLogs = useMemo(
    () => allTimeLogs.filter((l) => getMonthKey(l.date) === monthKey),
    [allTimeLogs, monthKey],
  );
  const monthMoods = useMemo(
    () => allMoods.filter((m) => getMonthKey(m.date) === monthKey),
    [allMoods, monthKey],
  );
  const monthPhotos = useMemo(
    () => allPhotos.filter((p) => getMonthKey(p.date) === monthKey),
    [allPhotos, monthKey],
  );

  const consistency = useMemo(
    () =>
      computeConsistency({
        tasks: allTasks,
        timeLogs: allTimeLogs,
        dayMetaList: allDayMeta,
        journals: allJournals,
        dateSubset: monthDates,
      }),
    [allTasks, allTimeLogs, allDayMeta, allJournals, monthDates],
  );

  const totalCreated = monthTasks.length;
  const totalCompleted = monthTasks.filter((t) => t.completed).length;
  const completionPct =
    totalCreated > 0 ? Math.round((totalCompleted / totalCreated) * 100) : 0;

  const categoryTimeData = useMemo(() => {
    const minsMap = new Map<string, number>();
    const loggedTaskIds = new Set(monthTimeLogs.map((l) => l.taskId));
    for (const l of monthTimeLogs) {
      minsMap.set(l.categoryId, (minsMap.get(l.categoryId) ?? 0) + l.minutes);
    }
    // Count plannedMinutes for completed tasks that don't have explicit timer/manual logs
    for (const t of monthTasks) {
      if (t.completed && !loggedTaskIds.has(t.id) && t.plannedMinutes > 0) {
        minsMap.set(t.categoryId, (minsMap.get(t.categoryId) ?? 0) + t.plannedMinutes);
      }
    }
    return categories.map((c) => ({
      id: c.id,
      name: c.shortName,
      minutes: Math.round(minsMap.get(c.id) ?? 0),
      color: c.color,
    }));
  }, [categories, monthTimeLogs, monthTasks]);

  const moodChartData = useMemo(() => {
    const counts = { energized: 0, calm: 0, tired: 0, low: 0 };
    for (const m of monthMoods) counts[m.mood]++;
    return [
      { name: 'Energized', count: counts.energized, color: '#C86D3B' },
      { name: 'Calm', count: counts.calm, color: '#6F8F72' },
      { name: 'Tired', count: counts.tired, color: '#E6A23C' },
      { name: 'Low', count: counts.low, color: '#7D7B91' },
    ];
  }, [monthMoods]);

  const totalMonthMinutes = categoryTimeData.reduce((s, d) => s + d.minutes, 0);

  const hydrationStats = useMemo(() => {
    const daysWithWater = allDayMeta.filter(
      (d) => getMonthKey(d.date) === monthKey && (d.waterIntakeMl ?? 0) > 0,
    );
    if (daysWithWater.length === 0) return null;
    const totalMl = daysWithWater.reduce((s, d) => s + (d.waterIntakeMl ?? 0), 0);
    return {
      days: daysWithWater.length,
      avgLitres: (totalMl / daysWithWater.length / 1000).toFixed(2),
    };
  }, [allDayMeta, monthKey]);

  const handleSaveReflection = async () => {
    await db.monthlyReflections.put({
      monthKey,
      wentWell: wentWell.trim(),
      couldImprove: couldImprove.trim(),
      learned: learned.trim(),
      favouriteMemory: favouriteMemory.trim(),
      nextMonthGoals: nextMonthGoals.trim(),
      updatedAt: new Date().toISOString(),
    });
    showToast(`Saved ${currentMonth.label} reflection.`);
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2F2F]">
            Monthly Summary
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5D5D] mt-0.5">
            Honest statistics built strictly from your saved records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={monthIdx <= 0}
            onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
            className="p-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] disabled:opacity-35"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-serif font-semibold text-sm sm:text-base min-w-[130px] text-center">
            {currentMonth.label}
          </span>
          <button
            type="button"
            disabled={monthIdx >= months.length - 1}
            onClick={() => setMonthIdx((i) => Math.min(months.length - 1, i + 1))}
            className="p-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] disabled:opacity-35"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Weekly Review Snapshot */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#C86D3B]" />
            <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">Weekly Review</h2>
          </div>
          <span className="text-[11px] text-[#6E5D5D]">
            {formatShortDate(weeklyStats.weekStart)} — {formatShortDate(selectedDate)}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-[#F3ECE1]">
            <p className="text-[#6E5D5D]">Tasks Done</p>
            <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
              {weeklyStats.doneTasks}/{weeklyStats.totalTasks}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#FAECE3]">
            <p className="text-[#C86D3B]">SSC CGL</p>
            <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
              {formatDuration(weeklyStats.sscMins)}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#EAF0F2]">
            <p className="text-[#4F6D7A]">Software</p>
            <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
              {formatDuration(weeklyStats.swMins)}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#EBF2EC]">
            <p className="text-[#6F8F72]">Health</p>
            <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
              {formatDuration(weeklyStats.healthMins)}
            </p>
          </div>
        </div>
        {weeklyStats.latestMock && (
          <p className="text-xs text-[#6E5D5D]">
            Latest mock score this week:{' '}
            <strong className="text-[#567359]">{weeklyStats.latestMock}</strong>
          </p>
        )}
      </section>

      {/* Top Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm">
          <p className="text-[11px] font-medium text-[#6E5D5D]">Tasks Done</p>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F] mt-0.5">
            {totalCompleted} / {totalCreated}
          </p>
          <p className="text-[11px] text-[#6F8F72] font-medium">{completionPct}% complete</p>
        </div>

        <div className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm">
          <p className="text-[11px] font-medium text-[#6E5D5D]">Consistency</p>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F] mt-0.5">
            {consistency.totalTrackedDays > 0 ? `${consistency.consistencyPercent}%` : '—'}
          </p>
          <p className="text-[11px] text-[#6E5D5D]">
            {consistency.consistentDays} hit • {consistency.missedDays} missed
          </p>
        </div>

        <div className="rounded-3xl bg-[#FBF2E0] border border-[#E6A23C]/40 p-4 shadow-warm">
          <p className="text-[11px] font-medium text-[#B57B1C]">Excluded Days</p>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F] mt-0.5">
            {consistency.excludedSpecialDays + consistency.excludedRestDays}
          </p>
          <p className="text-[11px] text-[#6E5D5D]">
            {consistency.excludedSpecialDays} special • {consistency.excludedRestDays} rest
          </p>
        </div>

        <div className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 shadow-warm">
          <p className="text-[11px] font-medium text-[#6E5D5D]">Best Streak</p>
          <p className="font-serif text-2xl font-semibold text-[#3B2F2F] mt-0.5">
            {consistency.bestStreak}d
          </p>
          <p className="text-[11px] text-[#C86D3B] font-medium">
            {formatDuration(totalMonthMinutes)} logged
            {hydrationStats ? ` • ${hydrationStats.avgLitres}L avg` : ''}
          </p>
        </div>
      </section>

      {/* Time by Category */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-3">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">Time by Category</h2>
          <p className="text-[11px] text-[#6E5D5D]">
            Includes logged timer/manual sessions + completed task durations.
          </p>
        </div>
        <div className="space-y-2.5">
          {categoryTimeData.map((row) => {
            const pct = totalMonthMinutes > 0 ? Math.round((row.minutes / totalMonthMinutes) * 100) : 0;
            return (
              <div key={row.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#3B2F2F]">{row.name}</span>
                  <span className="text-[#6E5D5D]">
                    {formatDuration(row.minutes)} {totalMonthMinutes > 0 ? `(${pct}%)` : ''}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#F3ECE1] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: row.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mood Overview Chart */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">Mood Overview</h2>
          <span className="text-xs text-[#6E5D5D]">{monthMoods.length} days recorded</span>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={moodChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: '#6E5D5D', fontSize: 12 }}
                axisLine={{ stroke: '#E8DEC8' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#6E5D5D', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(243, 236, 225, 0.6)' }}
                contentStyle={{
                  backgroundColor: '#FAF6F0',
                  borderColor: '#E8DEC8',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" radius={[10, 10, 0, 0]} maxBarSize={56}>
                {moodChartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Monthly Memories Mini Gallery */}
      <section className="rounded-3xl bg-[#F3ECE1]/80 border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-3">
        <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">
          Monthly Memories ({monthPhotos.length} photos)
        </h2>
        {monthPhotos.length === 0 ? (
          <p className="text-xs text-[#6E5D5D] italic">
            No hobby photographs saved for {currentMonth.label} yet.
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {monthPhotos.slice(0, 10).map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="aspect-square rounded-2xl overflow-hidden border border-[#E8DEC8] cursor-zoom-in"
                aria-label="Open photo full screen"
              >
                <img src={p.dataUrl} alt={p.category} className="w-full h-full object-cover hover:scale-[1.03] transition" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Monthly Reflection */}
      <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">
              Monthly Reflection
            </h2>
            <p className="text-xs text-[#6E5D5D]">
              Pause, look back gently, and set your intention ahead.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveReflection}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition shadow-warm shrink-0"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
        </div>

        {(
          [
            ['What went well?', wentWell, setWentWell, 'Celebrate small and big wins...'],
            ['What could be improved?', couldImprove, setCouldImprove, 'Gentle adjustments for next month...'],
            ['What did I learn?', learned, setLearned, 'Lessons from studies, work, or life...'],
            ['Favourite memory of the month', favouriteMemory, setFavouriteMemory, 'A warm moment you want to keep...'],
            ['Goals for next month', nextMonthGoals, setNextMonthGoals, '2–3 calm, focused priorities...'],
          ] as const
        ).map(([label, val, setter, placeholder]) => (
          <div key={label}>
            <label className="block text-xs font-semibold text-[#3B2F2F] mb-1.5">{label}</label>
            <textarea
              value={val}
              onChange={(e) => setter(e.target.value)}
              rows={2}
              placeholder={placeholder}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F3ECE1]/60 border border-[#E8DEC8] text-sm text-[#3B2F2F] placeholder:text-[#6E5D5D]/60 focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/35 resize-y"
            />
          </div>
        ))}
      </section>

      <PhotoLightbox
        photos={monthPhotos.map((p) => ({
          id: p.id,
          dataUrl: p.dataUrl,
          category: p.category,
          date: p.date,
        }))}
        index={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}
