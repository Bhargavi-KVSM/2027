import React from 'react';
import { Pause, Play, Square, Timer, Trash2 } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';
import { formatSecondsClock } from '../../utils/dateUtils';

export function ActiveTimerBar() {
  const {
    activeTimer,
    elapsedSeconds,
    pauseTimer,
    resumeTimer,
    stopAndSaveTimer,
    discardTimer,
  } = useTimer();

  if (!activeTimer) return null;

  return (
    <div className="fixed bottom-[4.5rem] md:bottom-4 left-3 right-3 md:left-auto md:right-6 md:w-96 z-40 animate-fade-in-up">
      <div className="bg-[#3B2F2F] text-[#FAF6F0] rounded-2xl px-4 py-3 shadow-warm-lg border border-[#E6A23C]/30 flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            activeTimer.isRunning ? 'bg-[#C86D3B] text-[#FAF6F0]' : 'bg-[#6E5D5D]/50 text-[#FAF6F0]'
          }`}
        >
          <Timer className={`w-4 h-4 ${activeTimer.isRunning ? 'animate-pulse' : ''}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-wider text-[#E6A23C] font-medium">
            {activeTimer.isRunning ? 'Focusing' : 'Paused'}
          </p>
          <p className="text-sm font-medium truncate">{activeTimer.taskTitle}</p>
        </div>
        <div className="font-mono text-base font-semibold tabular-nums text-[#FAF6F0] shrink-0">
          {formatSecondsClock(elapsedSeconds)}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {activeTimer.isRunning ? (
            <button
              type="button"
              onClick={pauseTimer}
              className="p-2 rounded-xl bg-[#FAF6F0]/12 hover:bg-[#FAF6F0]/22 transition"
              title="Pause timer"
              aria-label="Pause timer"
            >
              <Pause className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={resumeTimer}
              className="p-2 rounded-xl bg-[#6F8F72] hover:bg-[#567359] transition"
              title="Resume timer"
              aria-label="Resume timer"
            >
              <Play className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={stopAndSaveTimer}
            className="p-2 rounded-xl bg-[#C86D3B] hover:bg-[#A9572B] transition"
            title="Stop and save session"
            aria-label="Stop and save session"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
          <button
            type="button"
            onClick={discardTimer}
            className="p-2 rounded-xl bg-[#FAF6F0]/10 hover:bg-[#A64032] transition text-[#FAF6F0]/80 hover:text-[#FAF6F0]"
            title="Discard timer"
            aria-label="Discard timer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
