import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { ActiveTimerState, Task } from '../types';
import { generateId } from '../utils/dateUtils';
import { useToast } from '../components/ui/Toast';

interface TimerContextValue {
  activeTimer: ActiveTimerState | null;
  elapsedSeconds: number;
  startTimerForTask: (task: Task) => Promise<void>;
  pauseTimer: () => Promise<void>;
  resumeTimer: () => Promise<void>;
  stopAndSaveTimer: () => Promise<void>;
  discardTimer: () => Promise<void>;
}

const TimerContext = createContext<TimerContextValue | null>(null);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const activeTimer = settings?.activeTimer ?? null;
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const saveTimerState = useCallback(async (next: ActiveTimerState | null) => {
    const existing = await db.settings.get('app');
    if (!existing) return;
    await db.settings.put({
      ...existing,
      activeTimer: next,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  // Tick every second while running; uses real timestamps so backgrounding/screen lock stays exact
  useEffect(() => {
    if (!activeTimer?.isRunning) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    const onVisibility = () => setNowMs(Date.now());
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onVisibility);

    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onVisibility);
    };
  }, [activeTimer?.isRunning, activeTimer?.startedAtMs]);

  const elapsedMs = activeTimer
    ? activeTimer.accumulatedMs +
      (activeTimer.isRunning && activeTimer.startedAtMs
        ? Math.max(0, nowMs - activeTimer.startedAtMs)
        : 0)
    : 0;
  const elapsedSeconds = Math.floor(elapsedMs / 1000);

  const startTimerForTask = useCallback(
    async (task: Task) => {
      if (activeTimer && activeTimer.taskId !== task.id) {
        showToast('Please stop the current focus timer before starting another.', 'info');
        return;
      }
      if (activeTimer && activeTimer.taskId === task.id) {
        if (!activeTimer.isRunning) {
          await saveTimerState({
            ...activeTimer,
            isRunning: true,
            startedAtMs: Date.now(),
          });
        }
        return;
      }
      const next: ActiveTimerState = {
        sessionKey: generateId('session'),
        taskId: task.id,
        taskTitle: task.title,
        categoryId: task.categoryId,
        date: task.date,
        startedAtMs: Date.now(),
        accumulatedMs: 0,
        isRunning: true,
      };
      setNowMs(Date.now());
      await saveTimerState(next);
      showToast(`Focus timer started for "${task.title}"`, 'info');
    },
    [activeTimer, saveTimerState, showToast],
  );

  const pauseTimer = useCallback(async () => {
    if (!activeTimer || !activeTimer.isRunning) return;
    const now = Date.now();
    const extra = activeTimer.startedAtMs ? Math.max(0, now - activeTimer.startedAtMs) : 0;
    await saveTimerState({
      ...activeTimer,
      isRunning: false,
      startedAtMs: null,
      accumulatedMs: activeTimer.accumulatedMs + extra,
    });
  }, [activeTimer, saveTimerState]);

  const resumeTimer = useCallback(async () => {
    if (!activeTimer || activeTimer.isRunning) return;
    setNowMs(Date.now());
    await saveTimerState({
      ...activeTimer,
      isRunning: true,
      startedAtMs: Date.now(),
    });
  }, [activeTimer, saveTimerState]);

  const stopAndSaveTimer = useCallback(async () => {
    if (!activeTimer) return;
    const now = Date.now();
    const totalMs =
      activeTimer.accumulatedMs +
      (activeTimer.isRunning && activeTimer.startedAtMs
        ? Math.max(0, now - activeTimer.startedAtMs)
        : 0);
    const totalSeconds = Math.floor(totalMs / 1000);

    // Clear timer state first to prevent rapid double-click duplicate logging
    const snapshot = { ...activeTimer };
    await saveTimerState(null);

    if (totalSeconds < 5) {
      showToast('Timer was under 5 seconds and was not logged.', 'info');
      return;
    }

    // Duplicate prevention via sessionKey
    const duplicate = await db.timeLogs.where('sessionKey').equals(snapshot.sessionKey).first();
    if (duplicate) {
      showToast('This focus session was already saved.', 'info');
      return;
    }

    const minutes = Math.max(0.1, Math.round((totalSeconds / 60) * 100) / 100);
    await db.timeLogs.put({
      id: generateId('tl'),
      taskId: snapshot.taskId,
      date: snapshot.date,
      categoryId: snapshot.categoryId,
      minutes,
      seconds: totalSeconds,
      source: 'timer',
      sessionKey: snapshot.sessionKey,
      note: 'Focus timer session',
      createdAt: new Date().toISOString(),
    });

    const displayMins = Math.floor(totalSeconds / 60);
    const displaySecs = totalSeconds % 60;
    showToast(
      `Saved ${displayMins > 0 ? `${displayMins}m ` : ''}${displaySecs}s to "${snapshot.taskTitle}"`,
      'success',
    );
  }, [activeTimer, saveTimerState, showToast]);

  const discardTimer = useCallback(async () => {
    await saveTimerState(null);
    showToast('Focus timer discarded.', 'info');
  }, [saveTimerState, showToast]);

  return (
    <TimerContext.Provider
      value={{
        activeTimer,
        elapsedSeconds,
        startTimerForTask,
        pauseTimer,
        resumeTimer,
        stopAndSaveTimer,
        discardTimer,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimer must be used within TimerProvider');
  return ctx;
}
