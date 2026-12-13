import { format, parseISO, startOfWeek, addDays } from "date-fns";
import type { GroupedTimesheet } from "../../types/approvalTypes";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: GroupedTimesheet | null;
  onApprove: (ids: number[]) => void;
  onReject: (id: number) => void;
}

export function TimesheetDetailsModal({
  isOpen,
  onClose,
  data,
  onApprove,
  onReject,
}: Props) {
  if (!isOpen || !data) return null;

  // Calculate days of the week based on the first entry
  const firstDate = parseISO(data.entries[0].date);
  const weekStart = startOfWeek(firstDate, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  // Group entries by project
  const projects = Array.from(new Set(data.entries.map((e) => e.project_name)));

  const getHoursForDay = (projectName: string, day: Date) => {
    const entry = data.entries.find(
      (e) =>
        e.project_name === projectName &&
        format(parseISO(e.date), "yyyy-MM-dd") === format(day, "yyyy-MM-dd"),
    );
    return entry
      ? {
          hours: entry.total_hours,
          ot: entry.overtime_hours,
          isOT: entry.is_overtime,
        }
      : null;
  };

  const allIds = data.entries.map((e) => e.id);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Weekly Timesheet Details — {data.first_name} ({data.weekNumber})
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Period: {data.weekRange} • Submitted:{" "}
              {format(new Date(), "MMM d, yyyy")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary Cards */}
          <div className="flex items-center gap-6 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm">
            <div>
              Total Hours for Week:{" "}
              <span className="font-bold text-purple-700">
                {data.total_hours.toFixed(2)} hrs
              </span>
            </div>
            <div className="w-px h-4 bg-gray-300"></div>
            <div>
              Regular Hours:{" "}
              <span className="font-bold text-gray-900">
                {data.regular_hours.toFixed(2)} hrs
              </span>
            </div>
            <div className="w-px h-4 bg-gray-300"></div>
            <div>
              Overtime Hours:{" "}
              <span className="font-bold text-amber-600">
                {data.overtime_hours.toFixed(2)} hrs
              </span>
            </div>
          </div>

          {/* Matrix Table */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="text-left px-4 py-3 font-medium border-b border-gray-200">
                    Project / Task
                  </th>
                  {days.map((day) => (
                    <th
                      key={day.toString()}
                      className="px-2 py-3 text-center font-medium border-b border-gray-200 border-l w-24"
                    >
                      <div className="text-xs text-gray-500">
                        {format(day, "EEE")}
                      </div>
                      <div className="text-gray-900">
                        {format(day, "MMM d")}
                      </div>
                    </th>
                  ))}
                  <th className="text-center px-4 py-3 font-medium border-b border-gray-200 border-l">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {projects.map((project) => {
                  const projectTotal = data.entries
                    .filter((e) => e.project_name === project)
                    .reduce((sum, e) => sum + Number(e.total_hours), 0);

                  return (
                    <tr key={project}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">
                          {project}
                        </div>
                        <div className="text-xs text-gray-500">
                          Project Development • Billable
                        </div>
                      </td>
                      {days.map((day) => {
                        const dayData = getHoursForDay(project, day);
                        return (
                          <td
                            key={day.toString()}
                            className="px-2 py-3 text-center border-l border-gray-100"
                          >
                            {dayData ? (
                              <div className="inline-block px-2 py-1 border border-gray-200 rounded text-gray-900 bg-white">
                                {Number(dayData.hours).toFixed(2)}
                                {dayData.isOT === 1 && (
                                  <div className="text-[10px] text-amber-600 font-medium mt-0.5">
                                    +{Number(dayData.ot).toFixed(2)} OT
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-center border-l border-gray-100 font-medium text-gray-900">
                        {projectTotal.toFixed(2)} hrs
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Notes & Justification */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Overtime Description ({data.overtime_hours.toFixed(2)} hrs OT)
              </h4>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 h-24 overflow-y-auto text-gray-600">
                {data.entries
                  .filter((e) => e.is_overtime === 1)
                  .map((e) => (
                    <div key={e.id} className="mb-2">
                      <span className="font-medium text-gray-800">
                        {format(parseISO(e.date), "EEE, MMM d")}:
                      </span>{" "}
                      {e.description}
                    </div>
                  ))}
                {data.overtime_hours === 0 && (
                  <span className="text-gray-400">
                    No overtime claimed this week.
                  </span>
                )}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Notes (Optional)
              </h4>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 h-24 overflow-y-auto text-gray-600">
                {data.entries[0]?.work_summary ||
                  "Completed API integration, QA regression testing, and weekly sprint documentation."}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50 rounded-b-xl">
          <div className="text-sm">
            Approval Status:{" "}
            <span className="bg-amber-100 text-amber-700 font-medium px-2 py-1 rounded text-xs ml-1">
              Pending Review
            </span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-100 text-gray-700"
            >
              Close
            </button>
            <button
              onClick={() => onReject(data.entries[0].id)}
              className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Reject
            </button>
            <button
              onClick={() => {
                onApprove(allIds);
                onClose();
              }}
              className="px-4 py-2 text-sm font-medium bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Accept Weekly Timesheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
