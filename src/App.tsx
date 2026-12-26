import React, { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Feather } from 'lucide-react';
import { db, initializeDatabase } from './db/database';
import { applyThemeToDocument } from './data/themes';
import type { NavTab } from './types';
import { clampDateToRange, getInitialSelectedDate, toLocalDateKey } from './utils/dateUtils';
import { ToastProvider } from './components/ui/Toast';
import { TimerProvider } from './context/TimerContext';
import { AppShell } from './components/layout/AppShell';
import { TodayView } from './components/today/TodayView';
import { CalendarView } from './components/calendar/CalendarView';
import { VisionView } from './components/vision/VisionView';
import { GalleryView } from './components/gallery/GalleryView';
import { MonthlySummaryView } from './components/summary/MonthlySummaryView';
import { SettingsView } from './components/settings/SettingsView';

function Dear2027App() {
  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => getInitialSelectedDate());
  const lastRealTodayRef = useRef<string>(toLocalDateKey(new Date()));
  const settings = useLiveQuery(() => db.settings.get('app'), [], undefined);

  // Keep document theme synced with persisted IndexedDB setting
  useEffect(() => {
    applyThemeToDocument(settings?.themeId);
  }, [settings?.themeId]);

  // Automatically advance to the new date after 12:00 AM if the user was viewing today
  useEffect(() => {
    const checkRollover = () => {
      const currentRealToday = toLocalDateKey(new Date());
      if (currentRealToday !== lastRealTodayRef.current) {
        const previousRealToday = lastRealTodayRef.current;
        lastRealTodayRef.current = currentRealToday;
        setSelectedDate((prev) =>
          prev === previousRealToday ? clampDateToRange(currentRealToday) : prev,
        );
      }
    };
    const intervalId = window.setInterval(checkRollover, 30_000);
    document.addEventListener('visibilitychange', checkRollover);
    window.addEventListener('focus', checkRollover);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', checkRollover);
      window.removeEventListener('focus', checkRollover);
    };
  }, []);

  useEffect(() => {
    initializeDatabase()
      .then(() => {
        setReady(true);
        // Ask browser/Android to mark IndexedDB as persistent so it is not evicted
        if (navigator.storage && typeof navigator.storage.persist === 'function') {
          navigator.storage.persist().catch(() => {});
        }
      })
      .catch((err) => {
        console.error('Database init error:', err);
        setInitError(
          err instanceof Error
            ? err.message
            : 'Could not open local IndexedDB storage on this browser.',
        );
      });
  }, []);

  if (initError) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 bg-[#FAF6F0] text-[#3B2F2F]">
        <div className="max-w-sm rounded-3xl bg-[#F3ECE1] border border-[#E8DEC8] p-6 text-center shadow-warm-md">
          <h1 className="font-serif text-xl font-semibold text-[#A64032]">Storage Unavailable</h1>
          <p className="text-sm text-[#6E5D5D] mt-2 leading-relaxed">{initError}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3 bg-[#FAF6F0] text-[#3B2F2F]">
        <div className="w-14 h-14 rounded-2xl bg-[#C86D3B] text-[#FAF6F0] flex items-center justify-center shadow-warm animate-pulse">
          <Feather className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-2xl font-semibold">Dear 2027</h1>
        <p className="text-xs text-[#6E5D5D]">Plan a little. Grow a little. Live a lot.</p>
      </div>
    );
  }

  const openDateOnToday = (date: string) => {
    setSelectedDate(date);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'today' && (
        <TodayView
          selectedDate={selectedDate}
          onChangeDate={setSelectedDate}
          onOpenCalendar={() => setActiveTab('calendar')}
          onOpenGallery={() => setActiveTab('gallery')}
          onOpenSummary={() => setActiveTab('summary')}
          onOpenSettings={() => setActiveTab('settings')}
        />
      )}
      {activeTab === 'calendar' && (
        <CalendarView selectedDate={selectedDate} onSelectDate={openDateOnToday} />
      )}
      {activeTab === 'vision' && <VisionView selectedDate={selectedDate} />}
      {activeTab === 'gallery' && (
        <GalleryView selectedDate={selectedDate} onOpenDate={openDateOnToday} />
      )}
      {activeTab === 'summary' && <MonthlySummaryView selectedDate={selectedDate} />}
      {activeTab === 'settings' && <SettingsView />}
    </AppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <TimerProvider>
        <Dear2027App />
      </TimerProvider>
    </ToastProvider>
  );
}
