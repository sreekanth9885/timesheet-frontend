// src/utils/date.ts
export const getTodayISO = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
};

export const toLocalISO = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

/** Normalize any API date → YYYY-MM-DD using local getters. */
export const toDateKey = (value: string | null | undefined): string => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  return isNaN(d.getTime()) ? "" : toLocalISO(d);
};

export const getWeekStartISO = (iso: string = getTodayISO()): string => {
  const [y, m, d] = iso.split("-").map(Number);
  const anchor = new Date(y, m - 1, d);
  const dow = anchor.getDay();
  const offset = dow === 0 ? -6 : 1 - dow;
  anchor.setDate(anchor.getDate() + offset);
  return toLocalISO(anchor);
};

export const getMonthStartISO = (iso: string = getTodayISO()): string => {
  const [y, m] = iso.split("-").map(Number);
  return `${y}-${String(m).padStart(2, "0")}-01`;
};

export const addDaysISO = (iso: string, days: number): string => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return toLocalISO(dt);
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const getWeekDays = (anchorISO: string = getTodayISO()) => {
  const [y, m, d] = anchorISO.split("-").map(Number);
  const anchor = new Date(y, m - 1, d);
  const dow = anchor.getDay();
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(y, m - 1, d + mondayOffset);
  const todayISO = getTodayISO();

  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const iso = toLocalISO(day);
    return {
      iso,
      label: DAY_LABELS[i],
      dateLabel: day.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      isToday: iso === todayISO,
      isFuture: iso > todayISO,
      isWeekend: DAY_LABELS[i] === "Sat" || DAY_LABELS[i] === "Sun",
    };
  });
};

export const formatDisplayDate = (iso: string): string => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
