import React, { useEffect, useState } from 'react';
import { Trash2, Clock } from 'lucide-react';
import type { Task, TimeLog } from '../../types';
import { Modal } from '../ui/Modal';
import { formatDuration } from '../../utils/dateUtils';

interface TimeLogModalProps {
  open: boolean;
  onClose: () => void;
  task: Task | null;
  existingLogs: TimeLog[];
  onAddManual: (hours: number, minutes: number, note: string) => Promise<void>;
  onDeleteLog: (logId: string) => Promise<void>;
}

export function TimeLogModal({
  open,
  onClose,
  task,
  existingLogs,
  onAddManual,
  onDeleteLog,
}: TimeLogModalProps) {
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('25');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setHours('0');
    setMinutes('25');
    setNote('');
    setError('');
  }, [open, task?.id]);

  if (!task) return null;

  const totalMinutes = existingLogs.reduce((acc, l) => acc + l.minutes, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = Number(hours) || 0;
    const m = Number(minutes) || 0;
    if (h < 0 || m < 0 || h > 24 || m > 599) {
      setError('Please enter valid hours and minutes.');
      return;
    }
    if (h * 60 + m <= 0) {
      setError('Duration must be greater than 0 minutes.');
      return;
    }
    setSaving(true);
    try {
      await onAddManual(Math.floor(h), Math.floor(m), note.trim());
      setHours('0');
      setMinutes('25');
      setNote('');
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log time.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Time"
      subtitle={`${task.title} • Total logged: ${formatDuration(totalMinutes)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">Hours</label>
            <input
              type="number"
              min={0}
              max={24}
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">Minutes</label>
            <input
              type="number"
              min={0}
              max={599}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[15, 25, 45, 60, 90].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setHours(String(Math.floor(preset / 60)));
                setMinutes(String(preset % 60));
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F3ECE1] hover:bg-[#E8DEC8] text-[#3B2F2F] transition"
            >
              +{formatDuration(preset)}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E5D5D] mb-1.5">
            Note (optional)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Completed 20 percentage problems"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3ECE1] border border-[#E8DEC8] text-sm text-[#3B2F2F] focus:outline-none focus:ring-2 focus:ring-[#C86D3B]/40"
          />
        </div>

        {error && (
          <p className="text-xs text-[#A64032] bg-[#A64032]/10 px-3 py-2 rounded-xl">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-[#C86D3B] text-[#FAF6F0] hover:bg-[#A9572B] transition disabled:opacity-50"
        >
          {saving ? 'Logging...' : 'Add Time Entry'}
        </button>
      </form>

      {/* Existing entries */}
      <div className="mt-5 pt-4 border-t border-[#E8DEC8]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E5D5D] mb-2.5">
          Recorded Entries ({existingLogs.length})
        </h3>
        {existingLogs.length === 0 ? (
          <p className="text-xs text-[#6E5D5D] italic">No time logged for this task yet.</p>
        ) : (
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {existingLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F3ECE1] text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Clock className="w-3.5 h-3.5 text-[#C86D3B] shrink-0" />
                  <span className="font-semibold text-[#3B2F2F]">
                    {formatDuration(log.minutes)}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#FAF6F0] text-[10px] text-[#6E5D5D] capitalize">
                    {log.source}
                  </span>
                  {log.note && (
                    <span className="text-[#6E5D5D] truncate">{log.note}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteLog(log.id)}
                  className="p-1 rounded-lg text-[#6E5D5D] hover:text-[#A64032] hover:bg-[#FAF6F0] transition shrink-0"
                  aria-label="Delete time log"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
