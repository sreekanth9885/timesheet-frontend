// src/pages/EmployeeProfilePage.tsx
import { useState } from "react";
import { ChevronLeft, Plus, Loader2 } from "lucide-react";
import type { Employee } from "../types/employeeTypes";
import { getInitials } from "../utils/employeeHelpers";
import { useGetEmployeeProfileQuery } from "../services/employeesApi";

interface Props {
  employee: Employee;
  onBack: () => void;
  onEdit: (emp: Employee) => void;
}

const TABS = [
  "Overview & Projects",
  "Timesheets History",
  "Assigned Tickets (TSK / CHG / INC)",
  "Overtime & Approvals",
] as const;
type Tab = (typeof TABS)[number];

const toNum = (v: unknown): number => {
  if (v === null || v === undefined || v === "") return 0;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isNaN(n) ? 0 : n;
};

const fmtDate = (d: string | null | undefined): string => {
  if (!d) return "—";
  const dt = new Date(d.includes("T") ? d : `${d}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const fmtWeek = (start: string, end: string, weekNo: number): string => {
  const s = new Date(`${start}T00:00:00`);
  const e = new Date(`${end}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return `Week ${weekNo}`;
  }
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `Week ${weekNo} (${s.toLocaleDateString("en-US", opts)} – ${e.toLocaleDateString("en-US", opts)}, ${e.getFullYear()})`;
};

const weekStatusBadge = (status: string): { label: string; cls: string } => {
  switch (status) {
    case "approved":
      return { label: "Approved", cls: "bg-emerald-100 text-emerald-700" };
    case "submitted":
    case "pending":
    case "PENDING CAB":
      return {
        label: status === "PENDING CAB" ? "Pending CAB" : "Pending Review",
        cls: "bg-amber-100 text-amber-700",
      };
    case "rejected":
      return { label: "Rejected", cls: "bg-rose-100 text-rose-700" };
    case "DEPLOYED":
      return { label: "Deployed", cls: "bg-blue-100 text-blue-700" };
    case "draft":
    default:
      return { label: "Draft", cls: "bg-gray-100 text-gray-600" };
  }
};

const empStatusBadge = (status: string): string => {
  switch (status) {
    case "active":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "inactive":
      return "bg-gray-100 text-gray-600 border-gray-200";
    case "terminated":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};

const empStatusDot = (status: string): string => {
  switch (status) {
    case "active":
      return "bg-emerald-500";
    case "terminated":
      return "bg-rose-500";
    default:
      return "bg-gray-400";
  }
};

const typeBadge: Record<string, string> = {
  TSK: "bg-sky-100 text-sky-700",
  CHG: "bg-indigo-100 text-indigo-700",
  INC: "bg-rose-100 text-rose-700",
};

const EmptyState = ({ message }: { message: string }) => (
  <div className="py-10 text-center text-sm text-gray-500">{message}</div>
);

export default function EmployeeProfilePage({
  employee,
  onBack,
  onEdit,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview & Projects");

  const {
    data: profileRes,
    isLoading,
    isError,
  } = useGetEmployeeProfileQuery(employee.id, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-24 text-gray-500 gap-2">
          <Loader2 className="animate-spin" size={18} /> Loading profile…
        </div>
      </div>
    );
  }

  if (isError || !profileRes?.data) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <p className="text-gray-600 mb-4">Failed to load employee profile.</p>
          <button
            onClick={onBack}
            className="text-blue-600 hover:underline text-sm"
          >
            Back to Directory
          </button>
        </div>
      </div>
    );
  }

  const profile = profileRes.data;
  const emp = profile.employee;
  const summary = profile.summary;
  const projects = profile.projects;
  const recent = profile.recent_activity;
  const { timesheet_history, assigned_tickets, overtime_approvals } =
    profile.tabs;

  const projectNames = summary.assigned_projects_names.length
    ? summary.assigned_projects_names.join(", ")
    : "None";

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-gray-50/30 min-h-screen">
      {/* Breadcrumbs & Header */}
      <div>
        <div className="flex items-center text-sm text-gray-500 mb-4">
          <button
            onClick={onBack}
            className="hover:text-gray-900 flex items-center gap-1"
          >
            Employees
          </button>
          <span className="mx-2">/</span>
          <span className="font-medium text-gray-900">
            {emp.employee_id} — {emp.first_name} {emp.last_name}
          </span>
          <button
            onClick={onBack}
            className="ml-4 flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            <ChevronLeft size={16} /> Back to Directory
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Profile
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              View personnel details, timesheet summary, and active project
              allocations.
            </p>
          </div>
          <button
            onClick={() => onEdit(employee)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 shadow-sm"
          >
            <Plus size={16} /> Edit Profile
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold ring-1 ring-blue-100">
            {getInitials(emp.first_name, emp.last_name)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {emp.first_name} {emp.last_name}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${empStatusBadge(
                  emp.status,
                )}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${empStatusDot(emp.status)}`}
                />
                {emp.status.charAt(0).toUpperCase() + emp.status.slice(1)}
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                {emp.employee_id}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {emp.designation_department || "—"}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Email</p>
              <p className="font-medium text-gray-900 truncate max-w-[150px]">
                {emp.email}
              </p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Reporting Manager</p>
              <p className="font-medium text-gray-900">
                {emp.reporting_manager_display || "—"}
              </p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Joining Date</p>
              <p className="font-medium text-gray-900">
                {fmtDate(emp.joining_date)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">System Role</p>
              <p className="font-medium text-gray-900 capitalize">
                {emp.role_name || "Employee"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">This Month Hours</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {toNum(summary.this_month_hours).toFixed(2)} hrs
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Regular: {toNum(summary.regular_hours).toFixed(2)} hrs
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">Overtime Logged</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {toNum(summary.overtime_logged).toFixed(2)} hrs
          </p>
          <p className="text-xs text-gray-500 mt-1">
            ({toNum(summary.pending_overtime_hours).toFixed(2)} hrs Pending
            Approval)
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">Assigned Projects</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {summary.assigned_projects_count} Active
          </p>
          <p className="text-xs text-gray-500 mt-1">({projectNames})</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">Active Tickets</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {summary.active_tickets_total} Total
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {summary.active_tasks_count} Tasks • {summary.active_changes_count}{" "}
            Changes • {summary.active_incidents_count} Incidents
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-6 -mb-px overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab 1: Overview & Projects */}
      {activeTab === "Overview & Projects" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">
              Assigned Projects & Allocation
            </h3>
            {projects.length === 0 ? (
              <EmptyState message="No project allocations yet." />
            ) : (
              <div className="space-y-4">
                {projects.map((proj) => {
                  const alloc = toNum(proj.allocation_percentage);
                  const budget = toNum(proj.budget_hours);
                  const role = emp.designation || "Team Member";
                  const isActive = proj.status === "active";
                  return (
                    <div
                      key={proj.id}
                      className="flex items-start justify-between p-3 border border-gray-100 rounded-lg bg-gray-50/50"
                    >
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {proj.project_code} {proj.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {alloc > 0 ? `${alloc}% Allocation` : "Allocated"} •
                          Role: {role}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {toNum(proj.timesheet_entries)} entries •{" "}
                          {toNum(proj.total_hours).toFixed(2)} hrs logged
                        </p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-full mb-1 ${
                            isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {proj.status.charAt(0).toUpperCase() +
                            proj.status.slice(1)}
                        </span>
                        <p className="text-xs text-gray-500">
                          Budget:{" "}
                          {budget > 0 ? `${budget.toFixed(2)} hrs` : "—"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">
              Recent Timesheet & Overtime Activity
            </h3>
            {recent.length === 0 ? (
              <EmptyState message="No recent timesheet activity." />
            ) : (
              <div className="space-y-4">
                {recent.slice(0, 2).map((act) => {
                  const badge = weekStatusBadge(act.status);
                  const ot = toNum(act.overtime_hours);
                  return (
                    <div
                      key={act.week_start}
                      className="pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {fmtWeek(
                              act.week_start,
                              act.week_end,
                              act.week_number,
                            )}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {toNum(act.total_hours).toFixed(2)} hrs logged
                            {ot > 0 ? ` | ${ot.toFixed(2)} OT` : ""}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <button
              onClick={() => setActiveTab("Timesheets History")}
              className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View Full Timesheet History{" "}
              <span className="text-lg leading-none">→</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Timesheets History */}
      {activeTab === "Timesheets History" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-base font-bold text-gray-900">
              Timesheets History
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Weekly timesheet submissions for this employee.
            </p>
          </div>
          {timesheet_history.length === 0 ? (
            <EmptyState message="No timesheet history yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="text-left font-medium px-6 py-3">Week</th>
                    <th className="text-right font-medium px-6 py-3">Total</th>
                    <th className="text-right font-medium px-6 py-3">
                      Regular
                    </th>
                    <th className="text-right font-medium px-6 py-3">
                      Overtime
                    </th>
                    <th className="text-left font-medium px-6 py-3">Status</th>
                    <th className="text-left font-medium px-6 py-3">
                      Submitted
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {timesheet_history.map((w) => {
                    const badge = weekStatusBadge(w.status);
                    return (
                      <tr key={w.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-3 font-medium text-gray-900">
                          {fmtWeek(w.week_start, w.week_end, w.week_number)}
                        </td>
                        <td className="px-6 py-3 text-right">
                          {toNum(w.total_hours).toFixed(2)} hrs
                        </td>
                        <td className="px-6 py-3 text-right">
                          {toNum(w.regular_hours).toFixed(2)} hrs
                        </td>
                        <td className="px-6 py-3 text-right">
                          {toNum(w.overtime_hours).toFixed(2)} hrs
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-gray-500">
                          {fmtDate(w.submitted_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Assigned Tickets (TSK / CHG / INC) */}
      {activeTab === "Assigned Tickets (TSK / CHG / INC)" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                ["TSK", assigned_tickets.breakdown.TSK, "Tasks"],
                ["CHG", assigned_tickets.breakdown.CHG, "Changes"],
                ["INC", assigned_tickets.breakdown.INC, "Incidents"],
              ] as const
            ).map(([key, count, label]) => (
              <div
                key={key}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
              >
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {key}
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{count}</p>
                <p className="text-xs text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">
                Assigned Tickets
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {assigned_tickets.active} active • {assigned_tickets.completed}{" "}
                completed • {assigned_tickets.total} total
              </p>
            </div>
            {assigned_tickets.tickets.length === 0 ? (
              <EmptyState message="No tickets assigned yet." />
            ) : (
              <div className="p-4 space-y-3">
                {assigned_tickets.tickets.map((t) => {
                  const badge = weekStatusBadge(t.status);
                  const tb =
                    typeBadge[t.ticket_type] ?? "bg-gray-100 text-gray-700";
                  return (
                    <div
                      key={`${t.ticket_type}-${t.id}`}
                      className="p-4 border border-gray-100 rounded-lg bg-gray-50/50"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${tb}`}
                            >
                              {t.ticket_type}
                            </span>
                            <span className="text-xs font-semibold text-gray-500">
                              {t.ticket_code}
                            </span>
                            <span className="font-semibold text-gray-900 text-sm">
                              {t.name}
                            </span>
                            <span className="text-xs text-gray-500 capitalize">
                              • Priority: {t.priority || "medium"}
                            </span>
                          </div>
                          {/* Complete description visible */}
                          <p className="text-xs text-gray-600 mt-1.5 whitespace-pre-wrap">
                            {t.description || "No description provided."}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-1">
                            {t.project_code
                              ? `${t.project_code} ${t.project_name}`
                              : "No project"}{" "}
                            • Due: {fmtDate(t.due_date)}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Overtime & Approvals */}
      {activeTab === "Overtime & Approvals" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-base font-bold text-gray-900">
              Overtime Requests
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Overtime submissions and approval history.
            </p>
          </div>
          {overtime_approvals.overtime_requests.length === 0 ? (
            <EmptyState message="No overtime requests." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="text-left font-medium px-6 py-3">Date</th>
                    <th className="text-right font-medium px-6 py-3">
                      Extra Hours
                    </th>
                    <th className="text-left font-medium px-6 py-3">Reason</th>
                    <th className="text-left font-medium px-6 py-3">Status</th>
                    <th className="text-left font-medium px-6 py-3">
                      Reviewed By
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {overtime_approvals.overtime_requests.map((ot) => {
                    const badge = weekStatusBadge(ot.status);
                    return (
                      <tr key={ot.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-3 font-medium text-gray-900">
                          {fmtDate(ot.date)}
                        </td>
                        <td className="px-6 py-3 text-right">
                          {toNum(ot.extra_hours).toFixed(2)} hrs
                        </td>
                        <td className="px-6 py-3 text-gray-600">
                          {ot.reason || "—"}
                          {ot.timesheet_summary
                            ? ` • ${ot.timesheet_summary}`
                            : ""}
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-gray-500">
                          {ot.reviewed_by_name || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
