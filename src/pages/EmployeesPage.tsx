// src/pages/EmployeesPage.tsx
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { useEmployeeFilters } from "../hooks/useEmployeeFilters";
import {
  useGetEmployeeDirectoryQuery,
  useTerminateEmployeeMutation,
} from "../services/employeesApi";
import type { Employee } from "../types/employeeTypes";
import { EmployeeFilters } from "../components/employees/EmployeeFilters";
import { EmployeeTable } from "../components/employees/EmployeeTable";
import { EmployeeModal } from "../components/employees/EmployeeModal";
import { useGetDepartmentsQuery } from "../services/departmentsApi";
import { UNASSIGNED_DEPT } from "../components/employees/constant";

/**
 * True only when department_id is a real, positive ID.
 * Returns false for null / undefined / 0 / "" / "0" / NaN — all forms of
 * "unassigned" that older data or FK defaults may have produced.
 */
const hasAssignedDepartment = (e: Employee): boolean => {
  const n = Number(e.department_id);
  return Number.isFinite(n) && n > 0;
};

export default function EmployeesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const { filters, update } = useEmployeeFilters(() => setPage(1));

  // ── Translate the UI sentinel → API-safe params ─────────────────────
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
    // NOTE: backend must use the same rule as hasAssignedDepartment()
    // (department_id IS NULL OR = 0 OR = '') before re-enabling this flag.
    unassigned: isUnassigned || undefined,
    status: filters.status || undefined,
  });

  // Client-side safety net — robust to 0 / "" / null / undefined.
  const employees = useMemo(() => {
    if (!isUnassigned) return rawEmployees;
    return rawEmployees.filter((e) => !hasAssignedDepartment(e));
  }, [rawEmployees, isUnassigned]);

  const { data: departments = [] } = useGetDepartmentsQuery();
  const [terminateEmployee] = useTerminateEmployeeMutation();

  const handleAdd = () => {
    setEditingEmployee(null);
    setModalOpen(true);
  };

  const handleEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setModalOpen(true);
  };

  const handleTerminate = async (emp: Employee) => {
    if (!confirm("Are you sure you want to terminate this employee?")) return;
    try {
      await terminateEmployee(emp.id).unwrap();
      toast.success("Employee terminated successfully");
    } catch (err) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ??
        "Failed to terminate employee";
      toast.error(msg);
    }
  };

  const changePageSize = (s: number) => {
    setPageSize(s);
    setPage(1);
  };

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

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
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
            onTerminate={handleTerminate}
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
    </div>
  );
}
