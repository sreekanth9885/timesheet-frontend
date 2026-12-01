// src/utils/timesheet.ts
export const MAX_DAILY_HOURS = 8;

export const timeToMinutes = (t: string): number => {
  if (!t) return 0;
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export const calcHours = (
  start: string,
  end: string,
  breakMins = 0,
): number => {
  if (!start || !end) return 0;
  let mins = timeToMinutes(end) - timeToMinutes(start);
  if (mins < 0) mins += 1440; // cross-midnight
  return Math.max(0, (mins - breakMins) / 60);
};

/** Float-safe "exceeds" check — 8.0000001 shouldn't trip it. */
export const exceedsMaxHours = (
  hours: number,
  max = MAX_DAILY_HOURS,
): boolean => hours > max + 1e-6;

/** Entry hours helper (uses total_hours when present, else start/end). */
export const entryHours = (e: {
  total_hours?: number | null;
  start_time?: string | null;
  end_time?: string | null;
  break_minutes?: number | null;
}): number => {
  if (e.total_hours != null) return Number(e.total_hours) || 0;
  if (e.start_time && e.end_time) {
    return calcHours(e.start_time, e.end_time, Number(e.break_minutes || 0));
  }
  return 0;
};
