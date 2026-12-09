import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  calendarMonth: Date;
  calendarDays: (number | null)[];
  isSelectedWeekDate: (day: number) => boolean;
  onChangeMonth: (direction: number) => void;
  onSelectDate: (day: number) => void;
  totalHours: number;
}

export default function TimesheetCalendar({
  calendarMonth,
  calendarDays,
  isSelectedWeekDate,
  onChangeMonth,
  onSelectDate,
  totalHours,
}: Props) {
  return (
    <aside className="w-full bg-white border border-[#e3dff1] rounded-xl shadow-sm p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm text-[#14176E]">
          {calendarMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onChangeMonth(-1)}
            className="p-1 rounded hover:bg-[#14176E]/5 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft size={16} className="text-[#14176E]" />
          </button>

          <button
            onClick={() => onChangeMonth(1)}
            className="p-1 rounded hover:bg-[#14176E]/5 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight size={16} className="text-[#14176E]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
          <div
            key={index}
            className="text-[10px] text-gray-400 font-semibold py-1"
          >
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} />;

          const selected = isSelectedWeekDate(day);

          return (
            <button
              key={`${day}-${index}`}
              onClick={() => onSelectDate(day)}
              className={`h-8 w-full rounded-md text-xs transition-colors ${
                selected
                  ? "bg-[#14176E] text-white font-bold shadow-sm"
                  : "text-gray-700 hover:bg-[#14176E]/5"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="border-t border-gray-100 mt-3 pt-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#14176E]" />
          <span className="text-[10px] text-gray-600">Current Week</span>
        </div>

        <p className="text-[10px] text-gray-500 mt-1">
          Selected:{" "}
          <strong className="text-[#14176E]">{totalHours.toFixed(2)}</strong>{" "}
          hrs logged
        </p>
      </div>
    </aside>
  );
}
