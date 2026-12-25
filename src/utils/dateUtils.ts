import { CALENDAR_END_DATE, CALENDAR_START_DATE } from '../data/seeds';

/**
 * Formats a Date object as YYYY-MM-DD in LOCAL time (never UTC shift).
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses YYYY-MM-DD into a local Date at noon (avoids DST midnight glitches).
 */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function isDateInRange(dateKey: string): boolean {
  return dateKey >= CALENDAR_START_DATE && dateKey <= CALENDAR_END_DATE;
}

export function clampDateToRange(dateKey: string): string {
  if (dateKey < CALENDAR_START_DATE) return CALENDAR_START_DATE;
  if (dateKey > CALENDAR_END_DATE) return CALENDAR_END_DATE;
  return dateKey;
}

export function getInitialSelectedDate(): string {
  const today = toLocalDateKey(new Date());
  return clampDateToRange(today);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return toLocalDateKey(d);
}

export function getAllDatesInRange(): string[] {
  const result: string[] = [];
  let cursor = CALENDAR_START_DATE;
  while (cursor <= CALENDAR_END_DATE) {
    result.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return result;
}

export function getSupportedMonths(): Array<{ key: string; label: string; shortLabel: string }> {
  const months: Array<{ key: string; label: string; shortLabel: string }> = [
    { key: '2026-12', label: 'December 2026', shortLabel: 'Dec 26' },
  ];
  for (let m = 1; m <= 12; m++) {
    const key = `2027-${String(m).padStart(2, '0')}`;
    const d = new Date(2027, m - 1, 15);
    months.push({
      key,
      label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      shortLabel: d.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return months;
}

export function getMonthKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function getDatesInMonthInRange(monthKey: string): string[] {
  const [y, m] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const out: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (isDateInRange(key)) {
      out.push(key);
    }
  }
  return out;
}

export function formatReadableDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatWeekdayShort(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatWeekdayLong(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatMonthYear(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  return new Date(y, m - 1, 15).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatDuration(totalMinutes: number): string {
  const rounded = Math.round(totalMinutes);
  if (rounded <= 0) return '0m';
  const hrs = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatSecondsClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getExerciseForDate(dateKey: string): string {
  const day = parseDateKey(dateKey).getDay(); // 0 Sun .. 6 Sat
  switch (day) {
    case 1:
      return 'HIIT, 15–20 minutes';
    case 2:
      return 'Body strength & posture, 25–30 minutes';
    case 3:
      return 'HIIT, 15–20 minutes';
    case 4:
      return 'Body strength & posture, 25–30 minutes';
    case 5:
      return 'HIIT, 15–20 minutes';
    case 6:
      return 'Light mobility';
    default:
      return 'Rest & recovery';
  }
}
