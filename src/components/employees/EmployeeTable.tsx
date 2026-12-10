// src/components/employees/EmployeeTable.tsx
import type { Employee, EmployeeStatus } from "../../types/employeeTypes";
import { getInitials } from "../../utils/employeeHelpers";
import { Pagination } from "../tasks/Pagination";
import { EmployeeStatusMenu } from "./EmployeeStatusMenu";

interface Props {
  employees: Employee[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onEdit: (emp: Employee) => void;
  /** User picked a target status from the pill dropdown. */
  onStatusChange: (emp: Employee, nextStatus: EmployeeStatus) => void;
  /** Is *this* row's status currently being saved? */
  isStatusPending: (id: number) => boolean;
  /** Any row mid-update — used to disable all menus to avoid concurrency. */
  isAnyStatusUpdating: boolean;
  /** Rows that must not be toggled (e.g. the current logged-in user). */
  disableStatusFor: (id: number) => boolean;
}

export function EmployeeTable({
  employees,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onStatusChange,
  isStatusPending,
  isAnyStatusUpdating,
  disableStatusFor,
}: Props) {
  if (total === 0) {
    return (
      <div className="text-center py-12 text-gray-500">No employees found.</div>
    );
  }

  const start = (page - 1) * pageSize;
  const pageRows = employees.slice(start, start + pageSize);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Emp ID</th>
              <th className="text-left px-4 py-3 font-medium">Employee Name</th>
              <th className="text-left px-4 py-3 font-medium">Department</th>
              <th className="text-left px-4 py-3 font-medium">
                Designation / Role
              </th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-right px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageRows.map((emp) => {
              const isRowPending = isStatusPending(emp.id);
              const isRowDisabled = disableStatusFor(emp.id);

              return (
                <tr
                  key={emp.id}
                  className={`hover:bg-gray-50 ${
                    isRowPending ? "opacity-70" : ""
                  }`}
                >
                  <td className="px-4 py-3 font-mono font-semibold text-gray-700">
                    {emp.employee_id}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold shrink-0">
                        {getInitials(emp.first_name, emp.last_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-800 truncate">
                          {emp.first_name} {emp.last_name ?? ""}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {emp.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-gray-700">
                    {emp.department_name ?? (
                      <span className="text-gray-400">Unassigned</span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="text-gray-800">
                      {emp.designation || "—"}
                    </div>
                    {emp.role_name && (
                      <div className="text-[11px] text-gray-500">
                        {emp.role_name}
                      </div>
                    )}
                  </td>

                  {/* ── Status pill with lifecycle-aware dropdown ── */}
                  <td className="px-4 py-3">
                    <EmployeeStatusMenu
                      employee={emp}
                      isPending={isRowPending}
                      disabled={isRowDisabled || isAnyStatusUpdating}
                      onChange={(next) => onStatusChange(emp, next)}
                    />
                    {isRowDisabled && (
                      <div className="text-[10px] text-gray-400 mt-1">
                        (you)
                      </div>
                    )}
                  </td>

                  {/* ── Actions ── */}
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => onEdit(emp)}
                        disabled={isRowPending}
                        title="Edit Employee"
                        className="p-1.5 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg
                          width={15}
                          height={15}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          viewBox="0 0 24 24"
                        >
                          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>

                      {/* Quick "terminate" shortcut for active rows.
                          Uses the same confirm flow through onStatusChange. */}
                      {emp.status === "active" && !isRowDisabled && (
                        <button
                          type="button"
                          onClick={() => onStatusChange(emp, "terminated")}
                          disabled={isRowPending || isAnyStatusUpdating}
                          title="Terminate Employee"
                          className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <svg
                            width={15}
                            height={15}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            viewBox="0 0 24 24"
                          >
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={[10, 25, 50, 100]}
      />
    </>
  );
}
