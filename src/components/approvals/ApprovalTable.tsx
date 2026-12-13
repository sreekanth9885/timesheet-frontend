import { useState } from "react";
import { Pagination } from "../tasks/Pagination";
import type { ColumnDef } from "../../config/approvalTabs";
import type {
  ApprovalEntityType,
  GroupedTimesheet,
} from "../../types/approvalTypes";

interface Props {
  activeTab: string;
  data: any[]; // Can be GroupedTimesheet[] OR PendingTask[]/PendingOvertime[]
  columns?: ColumnDef[]; // Required for Tasks/Overtime
  entity_type?: ApprovalEntityType;
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onView?: (data: GroupedTimesheet) => void;
  onApprove: (ids: number[]) => void; // Changed to array to handle weekly approvals
  onReject: (id: number) => void;
}

export function ApprovalTable({
  activeTab,
  data,
  columns = [],
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onView,
  onApprove,
  onReject,
}: Props) {
  const [viewMode, setViewMode] = useState<"week" | "day">("week");

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No pending items in this tab. 🎉
      </div>
    );
  }

  const start = (page - 1) * pageSize;
  const pageRows = data.slice(start, start + pageSize);

  // ── RENDER: WEEKLY TIMESHEETS (Custom UI) ──────────────────────────
  if (activeTab === "timesheets") {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center px-6 py-2">
          <h2 className="text-xl font-bold text-gray-900 capitalize">
            Timesheets
          </h2>
          <div className="flex bg-gray-100 p-1 rounded-md">
            <button
              onClick={() => setViewMode("week")}
              className={`px-4 py-1.5 text-sm font-medium rounded ${viewMode === "week" ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
            >
              Week Wise
            </button>
            <button
              onClick={() => setViewMode("day")}
              className={`px-4 py-1.5 text-sm font-medium rounded ${viewMode === "day" ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
            >
              Day Wise
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white border-y border-gray-100 text-gray-500">
              <tr>
                <th className="text-left px-6 py-3 font-medium">Employee</th>
                <th className="text-left px-6 py-3 font-medium">
                  Submission Type
                </th>
                <th className="text-left px-6 py-3 font-medium">
                  Week / Date Period
                </th>
                <th className="text-left px-6 py-3 font-medium">Projects</th>
                <th className="text-left px-6 py-3 font-medium">Total Hours</th>
                <th className="text-left px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {pageRows.map((row: GroupedTimesheet) => (
                <tr key={row.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 align-middle">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold uppercase text-xs">
                        {row.first_name[0]}
                        {row.last_name?.[0]}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {row.first_name} {row.last_name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {row.first_name.toLowerCase()}@gmail.com
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 align-middle">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                      Weekly Timesheet
                    </span>
                  </td>
                  <td className="px-6 py-4 align-middle">
                    <div className="font-medium text-gray-900">
                      {row.weekNumber}
                    </div>
                    <div className="text-xs text-gray-500">
                      ({row.weekRange})
                    </div>
                  </td>
                  <td className="px-6 py-4 align-middle text-gray-700">
                    {/* Safe fallback just in case */}
                    {(row.projects || []).join(", ")}
                  </td>
                  <td className="px-6 py-4 align-middle">
                    <div className="font-medium text-gray-900">
                      {row.total_hours.toFixed(2)} hrs
                    </div>
                    <div className="text-xs text-gray-500">
                      ({row.regular_hours.toFixed(2)} Reg{" "}
                      {row.overtime_hours > 0 &&
                        `+ ${row.overtime_hours.toFixed(2)} OT`}
                      )
                    </div>
                  </td>
                  <td className="px-6 py-4 align-middle">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onView?.(row)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        👁️ View
                      </button>
                      <button
                        onClick={() => onApprove(row.entries.map((e) => e.id))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-green-600 text-white hover:bg-green-700"
                      >
                        ✓ Accept
                      </button>
                      <button
                        onClick={() => onReject(row.entries[0].id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700"
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          pageSize={pageSize}
          total={data.length}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
    );
  }

  // ── RENDER: TASKS & OVERTIME (Original Dynamic UI) ──────────────────
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="text-left px-4 py-3 font-medium whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
              <th className="text-left px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageRows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 align-middle">
                    {col.render(row)}
                  </td>
                ))}
                <td className="px-4 py-3 align-middle">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onApprove([row.id])} // Wrap in array to match new signature
                      className="px-3 py-1 text-xs font-medium rounded-md bg-green-600 text-white hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => onReject(row.id)}
                      className="px-3 py-1 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={data.length}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={[10, 25, 50, 100]}
      />
    </>
  );
}
