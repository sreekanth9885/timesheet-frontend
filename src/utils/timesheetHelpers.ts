import type { GridRow, TimesheetType } from "../types/timesheet.types";

/**
 * Format a Date as YYYY-MM-DD using the LOCAL calendar date.
 * The backend treats `date` as an opaque string and never converts it,
 * so local→string is the right boundary.
 */
export const formatDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/** Return the Monday of the week containing `date` (local time). */
export const getMonday = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun … 6 = Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Create an empty grid row. `isDefault` marks the mandatory Non-Billable row. */
export const createEmptyRow = (
  type: TimesheetType,
  isDefault = false,
): GridRow => ({
  id:
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `row-${Math.random().toString(36).slice(2)}-${Date.now()}`,
  projectId: null,
  taskId: null,
  type,
  hours: Array(7).fill(0),
  entryIds: Array(7).fill(null),
  description: Array(7).fill(""),
  isDefault,
});

/** Column totals (per day) across all rows. */
export const calculateDailyTotals = (rows: GridRow[]): number[] => {
  const totals = Array(7).fill(0);
  for (const row of rows) {
    for (let i = 0; i < 7; i++) {
      totals[i] += Number(row.hours[i]) || 0;
    }
  }
  return totals;
};

/** Sum of hours in a single row across the whole week. */
export const calculateRowTotal = (row: GridRow): number =>
  row.hours.reduce((sum, h) => sum + (Number(h) || 0), 0);

/** Split weekly hours into regular vs overtime using the 8h/day threshold. */
export const calculateOvertime = (
  dailyTotals: number[],
  threshold = 8,
): { totalHours: number; regularHours: number; overtimeHours: number } => {
  let regularHours = 0;
  let overtimeHours = 0;
  for (const h of dailyTotals) {
    const hours = Number(h) || 0;
    regularHours += Math.min(hours, threshold);
    overtimeHours += Math.max(0, hours - threshold);
  }
  return {
    totalHours: regularHours + overtimeHours,
    regularHours,
    overtimeHours,
  };
};

/** Convert total minutes → "HH:MM". */
export const minutesToTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

/** Convert "HH:MM" → total minutes. */
export const timeToMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
};
