import { Plus, X, Layers, ClipboardList } from "lucide-react";
import type {
  GridRow,
  TimesheetProject,
  TimesheetTask,
} from "../../types/timesheet.types";
import { calculateRowTotal } from "../../utils/timesheetHelpers";

interface Props {
  rows: GridRow[];
  weekDates: Date[];
  projects: TimesheetProject[];
  tasks: TimesheetTask[];
  dailyTotals: number[];
  isLocked: boolean;
  overtimeDescriptions: string[];
  onEditOvertime: (dayIndex: number) => void;

  onAddRow: () => void;
  onRemoveRow: (index: number) => void;
  onProjectChange: (index: number, value: number | null) => void;
  onTaskChange: (index: number, value: number | null) => void;
  onHoursChange: (rowIndex: number, colIndex: number, value: string) => void;
}

export default function TimesheetGrid({
  rows,
  weekDates,
  projects,
  tasks,
  dailyTotals,
  isLocked,
  overtimeDescriptions,
  onEditOvertime,
  onAddRow,
  onRemoveRow,
  onProjectChange,
  onTaskChange,
  onHoursChange,
}: Props) {
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <section className="min-w-0 bg-white border border-[#e3dff1] rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] border-collapse text-center text-xs">
          <thead className="bg-[#EEF0FA]">
            <tr>
              <th className="w-[215px] min-w-[215px] p-3 text-left font-semibold text-gray-700 border-b border-r border-[#e6e2ef]">
                Project / Task
              </th>

              {weekDates.map((date, index) => (
                <th
                  key={index}
                  className="p-2 min-w-[57px] border-b border-r border-[#e6e2ef]"
                >
                  <div className="text-xs font-semibold text-[#14176E]">
                    {dayNames[index]}
                  </div>

                  <div className="text-[10px] text-gray-500 font-normal">
                    {date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </th>
              ))}

              <th className="p-2 min-w-[58px] border-b border-[#e6e2ef]">
                Total
              </th>

              <th className="w-10 border-b border-[#e6e2ef]" />
            </tr>
          </thead>

          <tbody>
            {rows.map((row, rowIndex) => {
              const rowTotal = calculateRowTotal(row);

              const project = projects.find(
                (item) => Number(item.id) === Number(row.projectId),
              );

              const projectTasks = tasks.filter(
                (task) => Number(task.project_id) === Number(row.projectId),
              );

              return (
                <tr key={row.id} className="hover:bg-[#14176E]/[0.02]">
                  <td className="p-2 border-b border-r border-[#e6e2ef] text-left">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-[#14176E]/10 flex items-center justify-center">
                        {row.type === "Non-Billable" ? (
                          <ClipboardList size={17} className="text-[#14176E]" />
                        ) : (
                          <Layers size={17} className="text-[#14176E]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <select
                          value={row.projectId ?? ""}
                          disabled={isLocked}
                          onChange={(event) =>
                            onProjectChange(
                              rowIndex,
                              event.target.value
                                ? Number(event.target.value)
                                : null,
                            )
                          }
                          className="w-full bg-transparent font-semibold text-gray-800 outline-none text-xs cursor-pointer disabled:opacity-60"
                        >
                          <option value="">Select Project</option>

                          {projects.map((projectItem) => (
                            <option key={projectItem.id} value={projectItem.id}>
                              {projectItem.name}
                            </option>
                          ))}
                        </select>

                        <select
                          value={row.taskId ?? ""}
                          disabled={isLocked || !row.projectId}
                          onChange={(event) =>
                            onTaskChange(
                              rowIndex,
                              event.target.value
                                ? Number(event.target.value)
                                : null,
                            )
                          }
                          className="w-full bg-transparent text-[10px] text-gray-500 outline-none mt-1 disabled:opacity-60"
                        >
                          <option value="">Select Task (Optional)</option>

                          {projectTasks.map((task) => (
                            <option key={task.id} value={task.id}>
                              {task.name}
                            </option>
                          ))}
                        </select>

                        <p className="text-[10px] text-gray-500 truncate mt-0.5">
                          {project?.description ||
                            (row.type === "Non-Billable"
                              ? "General Admin / Non-Billable"
                              : "Project Development")}
                        </p>

                        <span className="text-[9px] text-[#14176E] font-semibold">
                          {row.type}
                        </span>
                      </div>
                    </div>
                  </td>

                  {row.hours.map((hours, colIndex) => (
                    <td
                      key={colIndex}
                      className="p-1 border-b border-r border-[#e6e2ef]"
                    >
                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="0.25"
                        value={hours || ""}
                        disabled={isLocked}
                        onChange={(event) =>
                          onHoursChange(rowIndex, colIndex, event.target.value)
                        }
                        className={`w-[43px] sm:w-[48px] h-[29px] text-center rounded-md border text-xs font-medium outline-none focus:ring-2 focus:ring-[#14176E]/30 disabled:bg-gray-100 ${
                          hours > 8
                            ? "border-amber-400 bg-amber-50 text-amber-900"
                            : "border-gray-200 bg-white text-gray-800"
                        }`}
                      />

                      {hours > 8 && (
                        <div className="text-[9px] text-amber-600 mt-0.5 font-semibold">
                          +{(hours - 8).toFixed(2)} OT
                        </div>
                      )}
                    </td>
                  ))}

                  <td className="p-2 border-b border-[#e6e2ef] font-bold text-gray-800">
                    {rowTotal.toFixed(2)}
                  </td>

                  <td className="p-1 border-b border-[#e6e2ef]">
                    <button
                      type="button"
                      onClick={() => onRemoveRow(rowIndex)}
                      disabled={isLocked || Boolean(row.isDefault)}
                      title={
                        row.isDefault
                          ? "Default non-billable row"
                          : "Remove project"
                      }
                      className="inline-flex items-center justify-center w-7 h-7 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot className="bg-[#EEF0FA]">
            <tr>
              <td className="p-3 text-right font-bold text-[#14176E] border-t border-[#e6e2ef]">
                Total Hours
              </td>

              {dailyTotals.map((hours, index) => (
                <td
                  key={index}
                  className="p-2 border-t border-[#e6e2ef] align-top"
                >
                  <div className="font-bold text-[#14176E]">
                    {hours.toFixed(2)}
                  </div>

                  {hours > 8 && (
                    <>
                      <div className="text-[9px] text-amber-600 font-normal">
                        +{(hours - 8).toFixed(2)} OT
                      </div>
                      <button
                        type="button"
                        onClick={() => onEditOvertime(index)}
                        disabled={isLocked}
                        title={
                          overtimeDescriptions[index]
                            ? `OT: ${overtimeDescriptions[index]}`
                            : "Add overtime description"
                        }
                        className={`mt-1 max-w-[58px] mx-auto block text-[8px] truncate rounded px-1 py-0.5 transition-colors disabled:opacity-50 ${
                          overtimeDescriptions[index]
                            ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                            : "bg-red-100 text-red-600 hover:bg-red-200 font-semibold"
                        }`}
                      >
                        {overtimeDescriptions[index] || "⚠ Add OT"}
                      </button>
                    </>
                  )}
                </td>
              ))}

              <td className="p-2 font-bold text-[#14176E] border-t border-[#e6e2ef]">
                {dailyTotals.reduce((sum, value) => sum + value, 0).toFixed(2)}
              </td>

              <td className="border-t border-[#e6e2ef]" />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="px-3 py-2 border-t border-gray-100">
        <button
          onClick={onAddRow}
          disabled={isLocked}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 border border-[#14176E]/30 rounded-md text-xs font-semibold text-[#14176E] hover:bg-[#14176E]/5 disabled:opacity-50 transition-colors"
        >
          <Plus size={14} />
          Add Project / Task
        </button>
      </div>
    </section>
  );
}
