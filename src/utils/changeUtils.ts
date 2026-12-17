// src/utils/changeUtils.ts

const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });

const fmtTime = (d: Date) =>
  d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

/**
 * Formats a scheduled window as:
 *   "Dec 19, 09:00 AM – 05:00 PM"            (same day)
 *   "Dec 19, 09:00 AM – Dec 20, 05:00 PM"    (multi-day)
 *   "Dec 19, 09:00 AM"                        (no end)
 */
export function fmtScheduledWindow(
  start?: string | null,
  end?: string | null,
): string {
  if (!start) return "—";

  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return start;

  const e = end ? new Date(end) : null;
  if (!e || Number.isNaN(e.getTime())) {
    return `${fmtDate(s)}, ${fmtTime(s)}`;
  }

  const sameDay = s.toDateString() === e.toDateString();
  return sameDay
    ? `${fmtDate(s)}, ${fmtTime(s)} – ${fmtTime(e)}`
    : `${fmtDate(s)}, ${fmtTime(s)} – ${fmtDate(e)}, ${fmtTime(e)}`;
}