import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Layers,
  ClipboardList,
  Clock,
  AlertCircle,
} from "lucide-react";
import type {
  GridRow,
  TimesheetProject,
  TimesheetTask,
} from "../../types/timesheet.types";
import { calculateRowTotal } from "../../utils/timesheetHelpers";

interface Props {
  dayIndex: number;
  weekDates: Date[];
  rows: GridRow[];
  projects: TimesheetProject[];
  tasks: TimesheetTask[];
  isLocked: boolean;
  overtimeDescriptions: string[];
  onEditOvertime: (dayIndex: number) => void;
  onSelectDay: (day: number) => void;
  onPrevDay: () => void;
  onNextDay: () => void;
  onAddRow: () => void;
  onRemoveRow: (index: number) => void;
  onProjectChange: (index: number, value: number | null) => void;
  onTaskChange: (index: number, value: number | null) => void;
  onHoursChange: (rowIndex: number, colIndex: number, value: string) => void;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function TimesheetDayView({
  dayIndex,
  weekDates,
  rows,
  projects,
  tasks,
  isLocked,
  overtimeDescriptions,
  onEditOvertime,
  onSelectDay,
  onPrevDay,
  onNextDay,
  onAddRow,
  onRemoveRow,
  onProjectChange,
  onTaskChange,
  onHoursChange,
}: Props) {
  const selectedDate = weekDates[dayIndex];

  const dayTotal = rows.reduce(
    (sum, row) => sum + (Number(row.hours[dayIndex]) || 0),
    0,
  );

  const regular = Math.min(dayTotal, 8);
  const overtime = Math.max(0, dayTotal - 8);
  const otDescription = overtimeDescriptions[dayIndex] || "";

  return (
    <section className="min-w-0 bg-white border border-[#e3dff1] rounded-xl shadow-sm overflow-hidden">
      {/* ── Day header ── */}
      <div className="px-3 py-3 border-b border-[#e6e2ef] bg-[#EEF0FA]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <button
            onClick={onPrevDay}
            className="p-1.5 hover:bg-white rounded-md transition-colors"
            title="Previous day"
          >
            <ChevronLeft size={18} className="text-[#14176E]" />
          </button>

          <div className="text-center">
            <div className="text-sm font-bold text-[#14176E]">
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">
              {dayTotal.toFixed(2)}h total ·{" "}
              {overtime > 0 ? (
                <span className="text-amber-600 font-semibold">
                  {overtime.toFixed(2)}h overtime
                </span>
              ) : (
                <span className="text-green-600 font-semibold">
                  No overtime
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onNextDay}
            className="p-1.5 hover:bg-white rounded-md transition-colors"
            title="Next day"
          >
            <ChevronRight size={18} className="text-[#14176E]" />
          </button>
        </div>

        {/* Day tabs */}
        <div className="grid grid-cols-7 gap-1">
          {weekDates.map((date, index) => {
            const isActive = index === dayIndex;
            const dayHours = rows.reduce(
              (sum, row) => sum + (Number(row.hours[index]) || 0),
              0,
            );
            return (
              <button
                key={index}
                onClick={() => onSelectDay(index)}
                className={`flex flex-col items-center py-1.5 rounded-md text-[10px] transition-colors ${
                  isActive
                    ? "bg-[#14176E] text-white font-semibold shadow-sm"
                    : "text-gray-700 hover:bg-white"
                }`}
              >
                <span className="font-semibold">{DAY_LABELS[index]}</span>
                <span className={isActive ? "text-white/80" : "text-gray-500"}>
                  {date.getDate()}
                </span>
                {dayHours > 0 && (
                  <span
                    className={`text-[9px] mt-0.5 ${
                      isActive
                        ? "text-white/90"
                        : dayHours > 8
                          ? "text-amber-600 font-semibold"
                          : "text-[#14176E] font-semibold"
                    }`}
                  >
                    {dayHours.toFixed(1)}h
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Overtime description banner (always visible when OT) ── */}
      {overtime > 0 && (
        <div
          className={`px-3 py-2 border-b ${
            otDescription
              ? "bg-amber-50 border-amber-200"
              : "bg-red-50 border-red-200"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div
                className={`text-[10px] font-semibold flex items-center gap-1 ${
                  otDescription ? "text-amber-700" : "text-red-600"
                }`}
              >
                {!otDescription && <AlertCircle size={11} />}
                Overtime — {overtime.toFixed(2)}h
              </div>
              {otDescription ? (
                <p className="text-[11px] text-amber-900 mt-0.5 break-words">
                  {otDescription}
                </p>
              ) : (
                <p className="text-[11px] text-red-600 mt-0.5 italic">
                  Description required before submitting
                </p>
              )}
            </div>
            <button
              onClick={() => onEditOvertime(dayIndex)}
              disabled={isLocked}
              className={`text-[10px] px-2 py-1 bg-white border rounded font-semibold shrink-0 disabled:opacity-50 ${
                otDescription
                  ? "border-amber-300 text-amber-700 hover:bg-amber-100"
                  : "border-red-300 text-red-600 hover:bg-red-50"
              }`}
            >
              {otDescription ? "Edit" : "Add"}
            </button>
          </div>
        </div>
      )}

      {/* ── Rows ── */}
      <div className="divide-y divide-[#EEF0FA]">
        {rows.length === 0 && (
          <div className="px-4 py-8 text-center text-xs text-gray-400">
            No projects yet. Click "Add Project / Task" to start.
          </div>
        )}

        {rows.map((row, rowIndex) => {
          const projectTasks = tasks.filter(
            (t) => Number(t.project_id) === Number(row.projectId),
          );
          const weekTotal = calculateRowTotal(row);
          const hoursForDay = Number(row.hours[dayIndex]) || 0;
          const otForDay = hoursForDay > 8 ? hoursForDay - 8 : 0;

          return (
            <div
              key={row.id}
              className="px-3 py-3 flex items-start gap-3 hover:bg-[#14176E]/[0.02] transition-colors"
            >
              <div className="w-9 h-9 shrink-0 rounded-lg bg-[#14176E]/10 flex items-center justify-center">
                {row.type === "Non-Billable" ? (
                  <ClipboardList size={17} className="text-[#14176E]" />
                ) : (
                  <Layers size={17} className="text-[#14176E]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <select
                  value={row.projectId ?? ""}
                  disabled={isLocked}
                  onChange={(e) =>
                    onProjectChange(
                      rowIndex,
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                  className="w-full bg-transparent font-semibold text-gray-800 outline-none text-sm cursor-pointer disabled:opacity-60"
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <select
                  value={row.taskId ?? ""}
                  disabled={isLocked || !row.projectId}
                  onChange={(e) =>
                    onTaskChange(
                      rowIndex,
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                  className="w-full bg-transparent text-[11px] text-gray-500 outline-none mt-1 disabled:opacity-60"
                >
                  <option value="">Select Task (Optional)</option>
                  {projectTasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-[#14176E] font-semibold">
                    {row.type}
                  </span>
                  {weekTotal > 0 && (
                    <span className="text-[10px] text-gray-400">
                      · {weekTotal.toFixed(2)}h this week
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center shrink-0">
                <label className="text-[9px] text-gray-500 font-semibold mb-1">
                  Hours
                </label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.25"
                  value={hoursForDay || ""}
                  disabled={isLocked}
                  onChange={(e) =>
                    onHoursChange(rowIndex, dayIndex, e.target.value)
                  }
                  placeholder="0"
                  className={`w-16 h-9 text-center rounded-md border text-sm font-semibold outline-none focus:ring-2 focus:ring-[#14176E]/30 disabled:bg-gray-100 ${
                    otForDay > 0
                      ? "border-amber-400 bg-amber-50 text-amber-800"
                      : hoursForDay > 0
                        ? "border-[#14176E]/40 bg-[#14176E]/5 text-[#14176E]"
                        : "border-gray-200 bg-white text-gray-700"
                  }`}
                />
                {otForDay > 0 && (
                  <span className="text-[9px] text-amber-600 font-semibold mt-0.5">
                    +{otForDay.toFixed(2)} OT
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onRemoveRow(rowIndex)}
                disabled={isLocked || Boolean(row.isDefault)}
                title={
                  row.isDefault ? "Default non-billable row" : "Remove project"
                }
                className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors shrink-0 mt-5"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="px-3 py-2 border-t border-gray-100">
        <button
          onClick={onAddRow}
          disabled={isLocked}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#14176E]/30 rounded-md text-xs font-semibold text-[#14176E] hover:bg-[#14176E]/5 disabled:opacity-50 transition-colors"
        >
          <Plus size={14} />
          Add Project / Task
        </button>
      </div>

      {/* ── Day summary ── */}
      <div className="px-3 py-2 border-t border-[#e6e2ef] bg-[#EEF0FA]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-[#14176E] font-semibold">
            <Clock size={13} />
            Day Total
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-gray-700">
              <strong className="text-[#14176E]">{dayTotal.toFixed(2)}</strong>h
            </span>
            <span className="text-gray-500">
              Regular{" "}
              <strong className="text-gray-800">{regular.toFixed(2)}</strong>h
            </span>
            <span className={overtime > 0 ? "text-amber-700" : "text-gray-500"}>
              Overtime{" "}
              <strong
                className={overtime > 0 ? "text-amber-700" : "text-gray-800"}
              >
                {overtime.toFixed(2)}
              </strong>
              h
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
