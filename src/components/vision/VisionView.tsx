import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Plus,
  Trash2,
  BookOpen,
  Code2,
  Heart,
  Sparkles,
  Sun,
  Pencil,
  CalendarClock,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { db } from '../../db/database';
import type { ExamMilestone, HobbyEntry, SoftwareItem, StudyLog, VisionCard } from '../../types';
import { DEFAULT_HOBBY_CATEGORIES } from '../../data/seeds';
import { formatDuration, formatShortDate, generateId, toLocalDateKey } from '../../utils/dateUtils';
import { useToast } from '../ui/Toast';
import { Modal } from '../ui/Modal';

const SSC_SUBJECTS: StudyLog['subject'][] = [
  'Quantitative Aptitude',
  'Reasoning',
  'English',
  'General Studies',
  'Vocabulary',
  'Current Affairs',
  'Bharat Breakdown',
  'Mock Test',
];

export function VisionView({ selectedDate }: { selectedDate: string }) {
  const { showToast } = useToast();
  const [sectionTab, setSectionTab] = useState<'health' | 'hygiene' | 'ssc_cgl' | 'software' | 'hobbies'>('ssc_cgl');

  const visionCards = useLiveQuery(() => db.visionCards.orderBy('sortOrder').toArray(), []) ?? [];
  const studyLogs = useLiveQuery(() => db.studyLogs.reverse().toArray(), []) ?? [];
  const softwareItems = useLiveQuery(() => db.softwareItems.toArray(), []) ?? [];
  const hobbyEntries = useLiveQuery(() => db.hobbyEntries.reverse().toArray(), []) ?? [];
  const settings = useLiveQuery(() => db.settings.get('app'), []);

  const hobbyCategories = settings?.customHobbyCategories?.length
    ? settings.customHobbyCategories
    : DEFAULT_HOBBY_CATEGORIES;

  // Add item to vision card
  const [newItemTextByCard, setNewItemTextByCard] = useState<Record<string, string>>({});

  // Study Log Modal
  const [studyModalOpen, setStudyModalOpen] = useState(false);
  const [studySubject, setStudySubject] = useState<StudyLog['subject']>('Quantitative Aptitude');
  const [studyDuration, setStudyDuration] = useState('45');
  const [studyChapters, setStudyChapters] = useState('');
  const [studyQuestions, setStudyQuestions] = useState('0');
  const [studyMockScore, setStudyMockScore] = useState('');
  const [studyMistakes, setStudyMistakes] = useState('');

  // Software Item Modal
  const [swModalOpen, setSwModalOpen] = useState(false);
  const [editingSw, setEditingSw] = useState<SoftwareItem | null>(null);
  const [swTitle, setSwTitle] = useState('');
  const [swArea, setSwArea] = useState('Java');
  const [swStatus, setSwStatus] = useState<SoftwareItem['status']>('active');
  const [swNote, setSwNote] = useState('');

  // New hobby category
  const [newHobbyCat, setNewHobbyCat] = useState('');

  // Exam Milestones
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');

  const visibleCards = useMemo(
    () => visionCards.filter((c) => c.categoryId === sectionTab),
    [visionCards, sectionTab],
  );

  const studySummary = useMemo(() => {
    const totalMins = studyLogs.reduce((s, l) => s + l.durationMinutes, 0);
    const totalQuestions = studyLogs.reduce((s, l) => s + l.questionsPracticed, 0);
    const mocks = studyLogs.filter((l) => l.subject === 'Mock Test' || l.mockScore).length;
    return { totalMins, totalQuestions, mocks };
  }, [studyLogs]);

  const mockTrendData = useMemo(() => {
    return studyLogs
      .filter((l) => Boolean(l.mockScore))
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((l) => {
        const match = String(l.mockScore ?? '').match(/\d+(\.\d+)?/);
        const score = match ? Number(match[0]) : NaN;
        return {
          date: l.date.slice(5),
          rawDate: l.date,
          score,
          label: l.mockScore ?? '',
        };
      })
      .filter((d) => Number.isFinite(d.score));
  }, [studyLogs]);

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = msTitle.trim();
    if (!title || !msDate) {
      showToast('Enter both milestone name and target date.', 'error');
      return;
    }
    const existing = await db.settings.get('app');
    if (!existing) return;
    const next: ExamMilestone[] = [
      ...(existing.examMilestones ?? []),
      { id: generateId('ms'), title, date: msDate },
    ].sort((a, b) => a.date.localeCompare(b.date));
    await db.settings.put({
      ...existing,
      examMilestones: next,
      updatedAt: new Date().toISOString(),
    });
    setMsTitle('');
    setMsDate('');
    showToast('Added exam milestone countdown.');
  };

  const handleDeleteMilestone = async (id: string) => {
    const existing = await db.settings.get('app');
    if (!existing) return;
    await db.settings.put({
      ...existing,
      examMilestones: (existing.examMilestones ?? []).filter((m) => m.id !== id),
      updatedAt: new Date().toISOString(),
    });
    showToast('Milestone removed.', 'info');
  };

  const addVisionItem = async (card: VisionCard) => {
    const text = (newItemTextByCard[card.id] ?? '').trim();
    if (!text) return;
    await db.visionCards.put({
      ...card,
      items: [...card.items, { id: generateId('vi'), text, done: false }],
      updatedAt: new Date().toISOString(),
    });
    setNewItemTextByCard((prev) => ({ ...prev, [card.id]: '' }));
    showToast('Added goal item.');
  };

  const deleteVisionItem = async (card: VisionCard, itemId: string) => {
    await db.visionCards.put({
      ...card,
      items: card.items.filter((i) => i.id !== itemId),
      updatedAt: new Date().toISOString(),
    });
  };

  const saveStudyLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(0, Math.round(Number(studyDuration) || 0));
    if (mins <= 0) {
      showToast('Enter a valid study duration.', 'error');
      return;
    }
    await db.studyLogs.put({
      id: generateId('study'),
      date: selectedDate || toLocalDateKey(new Date()),
      subject: studySubject,
      durationMinutes: mins,
      chaptersCompleted: studyChapters.trim(),
      questionsPracticed: Math.max(0, Math.round(Number(studyQuestions) || 0)),
      mockScore: studyMockScore.trim() || undefined,
      mistakes: studyMistakes.trim(),
      createdAt: new Date().toISOString(),
    });
    setStudyChapters('');
    setStudyQuestions('0');
    setStudyMockScore('');
    setStudyMistakes('');
    setStudyModalOpen(false);
    showToast('Study session logged.');
  };

  const openSwModal = (item: SoftwareItem | null) => {
    if (item) {
      setEditingSw(item);
      setSwTitle(item.title);
      setSwArea(item.area);
      setSwStatus(item.status);
      setSwNote(item.progressNote);
    } else {
      setEditingSw(null);
      setSwTitle('');
      setSwArea('Java');
      setSwStatus('active');
      setSwNote('');
    }
    setSwModalOpen(true);
  };

  const saveSwItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!swTitle.trim()) {
      showToast('Title is required.', 'error');
      return;
    }
    await db.softwareItems.put({
      id: editingSw?.id ?? generateId('sw'),
      title: swTitle.trim(),
      area: swArea.trim() || 'Skill',
      status: swStatus,
      progressNote: swNote.trim(),
      updatedAt: new Date().toISOString(),
    });
    setSwModalOpen(false);
    showToast(editingSw ? 'Updated software item.' : 'Added software item.');
  };

  const addHobbyCategory = async () => {
    const trimmed = newHobbyCat.trim();
    if (!trimmed) return;
    if (hobbyCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      showToast('That category already exists.', 'info');
      return;
    }
    const existing = await db.settings.get('app');
    if (existing) {
      await db.settings.put({
        ...existing,
        customHobbyCategories: [...hobbyCategories, trimmed],
        updatedAt: new Date().toISOString(),
      });
    }
    setNewHobbyCat('');
    showToast(`Added hobby category "${trimmed}".`);
  };

  const deleteHobbyCategory = async (catName: string) => {
    if (hobbyCategories.length <= 1) {
      showToast('Keep at least one hobby category.', 'info');
      return;
    }
    const existing = await db.settings.get('app');
    if (!existing) return;
    await db.settings.put({
      ...existing,
      customHobbyCategories: hobbyCategories.filter((c) => c !== catName),
      updatedAt: new Date().toISOString(),
    });
    showToast(`Deleted category "${catName}".`, 'info');
  };

  const deleteHobbyEntry = async (entry: HobbyEntry) => {
    await db.transaction('rw', [db.hobbyEntries, db.photos], async () => {
      await db.photos.where('hobbyEntryId').equals(entry.id).delete();
      await db.hobbyEntries.delete(entry.id);
    });
    showToast(`Deleted "${entry.title}".`, 'info');
  };

  const doingHobbies = hobbyEntries.filter((h: HobbyEntry) => h.status === 'doing');
  const doneHobbies = hobbyEntries.filter((h: HobbyEntry) => h.status === 'done');

  const TABS = [
    { id: 'ssc_cgl', label: 'SSC CGL', icon: BookOpen, color: '#C86D3B' },
    { id: 'health', label: 'Health', icon: Heart, color: '#6F8F72' },
    { id: 'hygiene', label: 'Hygiene', icon: Sparkles, color: '#B57B5A' },
    { id: 'software', label: 'Software', icon: Code2, color: '#4F6D7A' },
    { id: 'hobbies', label: 'Hobbies', icon: Sun, color: '#D4922A' },
  ] as const;

  return (
    <div className="space-y-5 animate-fade-in-up">
      <section>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B2F2F]">
          2027 Vision & Plan
        </h1>
        <p className="text-xs sm:text-sm text-[#6E5D5D] mt-1">
          Your editable blueprint for health, grooming, SSC CGL mastery, software safety net, and joy.
        </p>
      </section>

      {/* Section Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = sectionTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSectionTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-medium whitespace-nowrap border transition shrink-0 ${
                active
                  ? 'bg-[#3B2F2F] text-[#FAF6F0] border-[#3B2F2F] shadow-warm'
                  : 'bg-[#F3ECE1] text-[#6E5D5D] border-[#E8DEC8] hover:text-[#3B2F2F]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* SSC CGL Dedicated Study Tracker */}
      {sectionTab === 'ssc_cgl' && (
        <section className="rounded-3xl bg-[#FAECE3]/70 border border-[#C86D3B]/25 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#C86D3B] text-[#FAF6F0] mb-1">
                Primary Goal
              </span>
              <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">
                SSC CGL Study & Mock Tracker
              </h2>
              <p className="text-xs text-[#6E5D5D]">
                Record chapters, questions, Bharat Breakdown audio notes, mock scores & mistakes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudyModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition shadow-warm"
            >
              <Plus className="w-3.5 h-3.5" /> Log Study Session
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#FAF6F0] p-3 border border-[#E8DEC8]">
              <p className="text-[11px] text-[#6E5D5D]">Study Time</p>
              <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
                {formatDuration(studySummary.totalMins)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF6F0] p-3 border border-[#E8DEC8]">
              <p className="text-[11px] text-[#6E5D5D]">Questions</p>
              <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
                {studySummary.totalQuestions}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF6F0] p-3 border border-[#E8DEC8]">
              <p className="text-[11px] text-[#6E5D5D]">Mocks</p>
              <p className="font-serif text-lg font-semibold text-[#3B2F2F]">
                {studySummary.mocks}
              </p>
            </div>
          </div>

          {/* Mock Score Trend Chart */}
          {mockTrendData.length >= 2 && (
            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8] p-3.5 space-y-2">
              <h3 className="text-xs font-semibold text-[#3B2F2F]">Mock Score Trend</h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockTrendData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8DEC8" />
                    <XAxis dataKey="date" tick={{ fill: '#6E5D5D', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#6E5D5D', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF6F0',
                        borderColor: '#E8DEC8',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#C86D3B"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#C86D3B' }}
                      activeDot={{ r: 6, fill: '#6F8F72' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Exam Countdowns & Milestones */}
          <div className="rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8] p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3B2F2F]">
              <CalendarClock className="w-4 h-4 text-[#C86D3B]" />
              <span>Exam Countdowns & Milestones</span>
            </div>
            {(settings?.examMilestones ?? []).length > 0 && (
              <div className="space-y-1.5">
                {(settings?.examMilestones ?? []).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F3ECE1] text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[#3B2F2F]">{m.title}</span>
                      <span className="text-[#6E5D5D] ml-2">{formatShortDate(m.date)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMilestone(m.id)}
                      className="p-1 text-[#6E5D5D] hover:text-[#A64032]"
                      aria-label="Delete milestone"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleAddMilestone} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="e.g., SSC CGL Tier 1"
                className="sm:col-span-6 px-3 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              />
              <input
                type="date"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                className="sm:col-span-4 px-3 py-2 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              />
              <button
                type="submit"
                className="sm:col-span-2 px-3 py-2 rounded-xl text-xs font-medium bg-[#3B2F2F] text-[#FAF6F0] hover:bg-[#524343] transition"
              >
                Add
              </button>
            </form>
          </div>

          {studyLogs.length === 0 ? (
            <p className="text-xs text-[#6E5D5D] italic text-center py-4">
              No study logs yet. Log your first session or Sunday mock test!
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {studyLogs.slice(0, 20).map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8] p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#3B2F2F]">{log.subject}</span>
                      <span className="text-[11px] text-[#C86D3B] font-medium">
                        {formatDuration(log.durationMinutes)}
                      </span>
                      {log.mockScore && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EBF2EC] text-[#567359]">
                          Score: {log.mockScore}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6E5D5D]">
                      {formatShortDate(log.date)}
                      {log.questionsPracticed > 0 ? ` • ${log.questionsPracticed} questions` : ''}
                      {log.chaptersCompleted ? ` • ${log.chaptersCompleted}` : ''}
                    </p>
                    {log.mistakes && (
                      <p className="text-[11px] text-[#A9572B] bg-[#FAECE3] px-2 py-1 rounded-lg mt-1">
                        Error note: {log.mistakes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => db.studyLogs.delete(log.id)}
                    className="p-1.5 rounded-lg text-[#6E5D5D] hover:text-[#A64032] shrink-0"
                    aria-label="Delete study log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Software Side Backup Tracker */}
      {sectionTab === 'software' && (
        <section className="rounded-3xl bg-[#EAF0F2]/80 border border-[#4F6D7A]/25 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#4F6D7A] text-[#FAF6F0] mb-1">
                Daily Target: 45–60 min
              </span>
              <h2 className="font-serif text-xl font-semibold text-[#3B2F2F]">
                Skills, Resume & Portfolio Projects
              </h2>
              <p className="text-xs text-[#6E5D5D]">
                Keep your career safety net warm alongside SSC CGL preparation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSwModal(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#4F6D7A] text-[#FAF6F0] hover:bg-[#3F5965] transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Item
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {softwareItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#FAF6F0] border border-[#E8DEC8] p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EAF0F2] text-[#4F6D7A]">
                        {item.area}
                      </span>
                      <span className="text-[10px] capitalize text-[#6E5D5D]">
                        • {item.status}
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-semibold text-[#3B2F2F] mt-1">
                      {item.title}
                    </h3>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openSwModal(item)}
                      className="p-1.5 rounded-lg text-[#6E5D5D] hover:bg-[#F3ECE1]"
                      aria-label="Edit item"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => db.softwareItems.delete(item.id)}
                      className="p-1.5 rounded-lg text-[#6E5D5D] hover:text-[#A64032]"
                      aria-label="Delete item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {item.progressNote && (
                  <p className="text-xs text-[#6E5D5D] leading-relaxed">{item.progressNote}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Personal Hobbies & Joy Section */}
      {sectionTab === 'hobbies' && (
        <div className="space-y-4">
          <section className="rounded-3xl bg-[#FBF2E0]/75 border border-[#E6A23C]/35 p-4 sm:p-5 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">
              Hobby Categories
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {hobbyCategories.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs font-medium bg-[#FAF6F0] border border-[#E8DEC8] text-[#3B2F2F]"
                >
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() => deleteHobbyCategory(c)}
                    className="p-0.5 rounded-full text-[#6E5D5D] hover:text-[#A64032] hover:bg-[#A64032]/10 transition"
                    aria-label={`Delete hobby category ${c}`}
                    title={`Delete ${c}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={newHobbyCat}
                onChange={(e) => setNewHobbyCat(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addHobbyCategory();
                  }
                }}
                placeholder="Add new hobby category (e.g., Journaling, Baking)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8DEC8] text-xs text-[#3B2F2F] focus:outline-none"
              />
              <button
                type="button"
                onClick={addHobbyCategory}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#E6A23C] text-[#3B2F2F] hover:bg-[#D4922A] transition shrink-0"
              >
                Add
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 space-y-2.5">
              <h3 className="font-serif text-lg font-semibold text-[#3B2F2F]">
                What I’m Doing ({doingHobbies.length})
              </h3>
              {doingHobbies.length === 0 ? (
                <p className="text-xs text-[#6E5D5D] italic">
                  Add an in-progress hobby entry from any daily dashboard.
                </p>
              ) : (
                doingHobbies.map((h) => (
                  <div key={h.id} className="p-3 rounded-2xl bg-[#F3ECE1] flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[10px] font-medium text-[#B57B1C]">
                        {h.category} • {formatShortDate(h.date)}
                      </p>
                      <p className="text-sm font-medium text-[#3B2F2F]">{h.title}</p>
                      {h.notes && <p className="text-xs text-[#6E5D5D] line-clamp-2">{h.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteHobbyEntry(h)}
                      className="p-1.5 rounded-lg text-[#6E5D5D] hover:text-[#A64032] hover:bg-[#FAF6F0] transition shrink-0"
                      aria-label={`Delete ${h.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </section>

            <section className="rounded-3xl bg-[#FAF6F0] border border-[#E8DEC8] p-4 space-y-2.5">
              <h3 className="font-serif text-lg font-semibold text-[#3B2F2F]">
                What I’ve Done ({doneHobbies.length})
              </h3>
              {doneHobbies.length === 0 ? (
                <p className="text-xs text-[#6E5D5D] italic">
                  Completed movies, recipes, books, and memories appear here.
                </p>
              ) : (
                doneHobbies.map((h) => (
                  <div key={h.id} className="p-3 rounded-2xl bg-[#F3ECE1] flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[10px] font-medium text-[#6F8F72]">
                        {h.category} • {formatShortDate(h.date)}
                      </p>
                      <p className="text-sm font-medium text-[#3B2F2F]">{h.title}</p>
                      {h.notes && <p className="text-xs text-[#6E5D5D] line-clamp-2">{h.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteHobbyEntry(h)}
                      className="p-1.5 rounded-lg text-[#6E5D5D] hover:text-[#A64032] hover:bg-[#FAF6F0] transition shrink-0"
                      aria-label={`Delete ${h.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      )}

      {/* Vision Cards (all reference-only blueprint lists without checkmarks) */}
      {visibleCards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleCards.map((card) => {
            const dotColor =
              card.categoryId === 'health'
                ? '#6F8F72'
                : card.categoryId === 'hygiene'
                  ? '#B57B5A'
                  : card.categoryId === 'ssc_cgl'
                    ? '#C86D3B'
                    : card.categoryId === 'software'
                      ? '#4F6D7A'
                      : '#D4922A';
            return (
              <section
                key={card.id}
                className="rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-4 sm:p-5 shadow-warm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[#3B2F2F]">
                      {card.sectionTitle}
                    </h2>
                    {card.subtitle && (
                      <p className="text-xs text-[#6E5D5D] mt-0.5">{card.subtitle}</p>
                    )}
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FAF6F0] border border-[#E8DEC8] text-[#6E5D5D] shrink-0">
                    Reference
                  </span>
                </div>

                <div className="space-y-2 flex-1">
                  {card.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#FAF6F0] border border-[#E8DEC8]/80 group"
                    >
                      <span
                        className="mt-1.5 w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                      <span className="flex-1 text-xs sm:text-[13px] leading-snug text-[#3B2F2F]">
                        {item.text}
                      </span>
                      {item.scheduleNote && (
                        <span className="px-1.5 py-0.5 rounded bg-[#F3ECE1] text-[10px] text-[#6E5D5D] shrink-0">
                          {item.scheduleNote}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteVisionItem(card, item.id)}
                        className="opacity-60 group-hover:opacity-100 p-0.5 text-[#6E5D5D] hover:text-[#A64032] transition shrink-0"
                        aria-label="Delete goal item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newItemTextByCard[card.id] ?? ''}
                    onChange={(e) =>
                      setNewItemTextByCard((prev) => ({ ...prev, [card.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addVisionItem(card);
                      }
                    }}
                    placeholder="Add custom item..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8DEC8] text-xs text-[#3B2F2F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addVisionItem(card)}
                    className="px-3 py-2 rounded-xl text-xs font-medium bg-[#3B2F2F] text-[#FAF6F0] hover:bg-[#524343] transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Study Log Modal */}
      <Modal
        open={studyModalOpen}
        onClose={() => setStudyModalOpen(false)}
        title="Log SSC CGL Study Session"
        subtitle={`Recording for ${selectedDate}`}
      >
        <form onSubmit={saveStudyLog} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6E5D5D] mb-1">Subject</label>
              <select
                value={studySubject}
                onChange={(e) => setStudySubject(e.target.value as StudyLog['subject'])}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              >
                {SSC_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
                Duration (min)
              </label>
              <input
                type="number"
                min={1}
                max={600}
                value={studyDuration}
                onChange={(e) => setStudyDuration(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
                Questions Practiced
              </label>
              <input
                type="number"
                min={0}
                value={studyQuestions}
                onChange={(e) => setStudyQuestions(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
                Mock Score (optional)
              </label>
              <input
                type="text"
                value={studyMockScore}
                onChange={(e) => setStudyMockScore(e.target.value)}
                placeholder="e.g., 142 / 200"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
              Chapters / Topics Completed
            </label>
            <input
              type="text"
              value={studyChapters}
              onChange={(e) => setStudyChapters(e.target.value)}
              placeholder="e.g., Profit & Loss, Polity Articles 12–35"
              className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1">
              Mistakes / Error-Log Notes
            </label>
            <textarea
              value={studyMistakes}
              onChange={(e) => setStudyMistakes(e.target.value)}
              rows={2}
              placeholder="Concepts to revisit, silly calculation errors..."
              className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStudyModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#F3ECE1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#C86D3B] text-[#FAF6F0]"
            >
              Save Study Log
            </button>
          </div>
        </form>
      </Modal>

      {/* Software Item Modal */}
      <Modal
        open={swModalOpen}
        onClose={() => setSwModalOpen(false)}
        title={editingSw ? 'Edit Software Item' : 'Add Software Goal / Project'}
      >
        <form onSubmit={saveSwItem} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1">Title *</label>
            <input
              type="text"
              value={swTitle}
              onChange={(e) => setSwTitle(e.target.value)}
              placeholder="e.g., Indoor Navigation Project"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#6E5D5D] mb-1">Area</label>
              <input
                type="text"
                value={swArea}
                onChange={(e) => setSwArea(e.target.value)}
                placeholder="Java, SQL, DSA, Portfolio..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6E5D5D] mb-1">Status</label>
              <select
                value={swStatus}
                onChange={(e) => setSwStatus(e.target.value as SoftwareItem['status'])}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F]"
              >
                <option value="active">Active</option>
                <option value="planned">Planned</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1">Progress Note</label>
            <textarea
              value={swNote}
              onChange={(e) => setSwNote(e.target.value)}
              rows={3}
              placeholder="Current milestone, next small task, or learning notes..."
              className="w-full px-3 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-xs text-[#3B2F2F] resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSwModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#F3ECE1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-medium bg-[#4F6D7A] text-[#FAF6F0]"
            >
              Save Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
