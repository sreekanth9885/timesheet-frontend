// src/components/common/DateRangeFilter.tsx
import {
  getTodayISO,
  getWeekStartISO,
  getMonthStartISO,
} from "../../utils/date";

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
  maxDate?: string;
  showPresets?: boolean;
}

const DateRangeFilter = ({
  startDate,
  endDate,
  onChange,
  maxDate = getTodayISO(),
  showPresets = true,
}: DateRangeFilterProps) => {
  const today = getTodayISO();

  const presets = [
    { label: "Today", start: today, end: today },
    { label: "This Week", start: getWeekStartISO(), end: today },
    { label: "This Month", start: getMonthStartISO(), end: today },
    { label: "Last 7 Days", start: addDays(today, -6), end: today },
    { label: "Last 30 Days", start: addDays(today, -29), end: today },
  ];

  const isActive = (s: string, e: string) => s === startDate && e === endDate;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {showPresets && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(p.start, p.end)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                isActive(p.start, p.end)
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 ml-auto">
        <input
          type="date"
          value={startDate}
          max={endDate || maxDate}
          onChange={(e) => {
            const s = e.target.value;
            if (!s) return;
            onChange(s, s > endDate ? s : endDate);
          }}
          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
        <span className="text-xs text-gray-500">to</span>
        <input
          type="date"
          value={endDate}
          min={startDate}
          max={maxDate}
          onChange={(e) => {
            const en = e.target.value;
            if (!en) return;
            onChange(startDate, en < startDate ? startDate : en);
          }}
          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
      </div>
    </div>
  );
};

/** Local helper to avoid extra import */
const addDays = (iso: string, days: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate(),
  ).padStart(2, "0")}`;
};

export default DateRangeFilter;
