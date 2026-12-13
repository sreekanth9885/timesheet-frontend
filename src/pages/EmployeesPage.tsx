// src/pages/EmployeesPage.tsx
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import { useEmployeeFilters } from "../hooks/useEmployeeFilters";
import {
  useGetEmployeeDirectoryQuery,
  useUpdateEmployeeStatusMutation,
} from "../services/employeesApi";
import type { Employee, EmployeeStatus } from "../types/employeeTypes";
import { EmployeeFilters } from "../components/employees/EmployeeFilters";
import { EmployeeTable } from "../components/employees/EmployeeTable";
import { EmployeeModal } from "../components/employees/EmployeeModal";
import { useGetDepartmentsQuery } from "../services/departmentsApi";
import { UNASSIGNED_DEPT } from "../components/employees/constant";
import type { RootState } from "../store";
import { ConfirmDialog } from "../components/employees/ConfirmDialog";
import EmployeeProfilePage from "./EmployeeProfilePage"; // 🔥 Import the new page

const hasAssignedDepartment = (e: Employee): boolean => {
  const n = Number(e.department_id);
  return Number.isFinite(n) && n > 0;
};

type PendingChange = { employee: Employee; nextStatus: EmployeeStatus } | null;

const buildConfirmCopy = (emp: Employee, next: EmployeeStatus) => {
  const name = [emp.first_name, emp.last_name].filter(Boolean).join(" ");
  switch (next) {
    case "active":
      return {
        title:
          emp.status === "terminated"
            ? "Reactivate employee?"
            : "Activate employee?",
        message: `${name} will be able to log in and use the system again.`,
        confirmLabel: emp.status === "terminated" ? "Reactivate" : "Activate",
        variant: "primary" as const,
      };
    case "inactive":
      return {
        title: "Deactivate employee?",
        message: `${name} will be signed out and blocked from logging in until reactivated.`,
        confirmLabel: "Deactivate",
        variant: "danger" as const,
      };
    case "terminated":
      return {
        title: "Terminate employee?",
        message: `${name} will lose access immediately. This is a soft delete — you can reactivate them later if needed.`,
        confirmLabel: "Terminate",
        variant: "danger" as const,
      };
  }
};

const getErrorMessage = (err: unknown): string => {
  const e = err as {
    data?: {
      message?: string;
      dependencies?: { timesheets: number; tasks: number };
    };
    error?: string;
  };
  if (e?.data?.dependencies) {
    const { timesheets, tasks } = e.data.dependencies;
    const parts: string[] = [];
    if (timesheets)
      parts.push(
        `${timesheets} timesheet entr${timesheets === 1 ? "y" : "ies"}`,
      );
    if (tasks) parts.push(`${tasks} active task${tasks === 1 ? "" : "s"}`);
    if (parts.length)
      return `Cannot terminate: employee has ${parts.join(" and ")}.`;
  }
  return e?.data?.message ?? e?.error ?? "Operation failed";
};

export default function EmployeesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [pendingChange, setPendingChange] = useState<PendingChange>(null);

  // 🔥 ADDED: State to track which employee's profile is being viewed
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);

  const currentUser = useSelector((s: RootState) => s.auth.user);

  const { filters, update } = useEmployeeFilters(() => setPage(1));

  const isUnassigned = filters.department_id === UNASSIGNED_DEPT;
  const numericDeptId =
    !isUnassigned && filters.department_id
      ? Number(filters.department_id) || undefined
      : undefined;

  const {
    data: rawEmployees = [],
    isLoading,
    isError,
  } = useGetEmployeeDirectoryQuery({
    search: filters.search || undefined,
    department_id: numericDeptId,
    unassigned: isUnassigned || undefined,
    status: filters.status || undefined,
  });

  const employees = useMemo(() => {
    if (!isUnassigned) return rawEmployees;
    return rawEmployees.filter((e) => !hasAssignedDepartment(e));
  }, [rawEmployees, isUnassigned]);

  const { data: departments = [] } = useGetDepartmentsQuery();

  const [
    updateStatus,
    { isLoading: isUpdatingStatus, originalArgs: statusArgs },
  ] = useUpdateEmployeeStatusMutation();

  const pendingStatusId = isUpdatingStatus ? (statusArgs?.id ?? null) : null;

  const handleAdd = () => {
    setEditingEmployee(null);
    setModalOpen(true);
  };

  const handleEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setModalOpen(true);
  };

  const requestStatusChange = (emp: Employee, nextStatus: EmployeeStatus) => {
    setPendingChange({ employee: emp, nextStatus });
  };

  const confirmStatusChange = async () => {
    if (!pendingChange) return;
    const { employee, nextStatus } = pendingChange;
    const toastId = toast.loading("Updating status...");

    try {
      const res = await updateStatus({
        id: employee.id,
        status: nextStatus,
      }).unwrap();
      toast.success(res.message || "Status updated.", { id: toastId });
    } catch (err) {
      toast.error(getErrorMessage(err), { id: toastId });
    } finally {
      setPendingChange(null);
    }
  };

  const changePageSize = (s: number) => {
    setPageSize(s);
    setPage(1);
  };

  const confirmCopy = pendingChange
    ? buildConfirmCopy(pendingChange.employee, pendingChange.nextStatus)
    : null;

  // 🔥 If viewing a profile, render the new Profile Page component instead of the table
  if (viewingEmployee) {
    return (
      <>
        <EmployeeProfilePage
          employee={viewingEmployee}
          onBack={() => setViewingEmployee(null)}
          onEdit={handleEdit}
        />
        {/* We still mount the modal so the user can edit directly from the profile page if they click "Edit Profile" */}
        <EmployeeModal
          open={modalOpen}
          employee={editingEmployee}
          departments={departments}
          onClose={() => {
            setModalOpen(false);
            setEditingEmployee(null);
            // If they edited from the profile page, refresh the profile view state
            if (
              editingEmployee &&
              viewingEmployee &&
              editingEmployee.id === viewingEmployee.id
            ) {
              // The `EmployeeModal` doesn't update `viewingEmployee` automatically, so we'd ideally refetch here.
              // For now, to keep it simple, they'd go back and click again.
            }
          }}
        />
      </>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Employees Directory
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage company personnel, system roles, and department allocations.
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
        >
          <svg
            width={18}
            height={18}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="M12 4v16m8-8H4" />
          </svg>
          Add Employee
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-visible">
        <EmployeeFilters
          filters={filters}
          departments={departments}
          onChange={update}
        />

        {isLoading ? (
          <div className="text-center py-12 text-gray-500">
            Loading employees...
          </div>
        ) : isError ? (
          <div className="text-center py-12 text-red-500">
            Failed to load employees from server.
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No employees match the current filters.
          </div>
        ) : (
          <EmployeeTable
            employees={employees}
            page={page}
            pageSize={pageSize}
            total={employees.length}
            onPageChange={setPage}
            onPageSizeChange={changePageSize}
            onEdit={handleEdit}
            onStatusChange={requestStatusChange}
            isStatusPending={(id) => pendingStatusId === id}
            isAnyStatusUpdating={isUpdatingStatus}
            disableStatusFor={(id) => id === currentUser?.id}
            onViewProfile={setViewingEmployee} // 🔥 Pass the setter down
          />
        )}
      </div>

      <EmployeeModal
        open={modalOpen}
        employee={editingEmployee}
        departments={departments}
        onClose={() => {
          setModalOpen(false);
          setEditingEmployee(null);
        }}
      />

      {confirmCopy && (
        <ConfirmDialog
          open
          title={confirmCopy.title}
          message={confirmCopy.message}
          confirmLabel={confirmCopy.confirmLabel}
          variant={confirmCopy.variant}
          loading={isUpdatingStatus}
          onConfirm={confirmStatusChange}
          onCancel={() => setPendingChange(null)}
        />
      )}
    </div>
  );
}
