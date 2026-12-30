// src/pages/IncidentsPage.tsx
import { useState } from "react";
import { useSelector } from "react-redux";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Trash2,
  AlertTriangle,
  Timer,
  Eye,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useGetIncidentsQuery,
  useGetIncidentStatsQuery,
  useDeleteIncidentMutation,
} from "../services/incidentsApi";
import {
  useGetProjectsQuery,
  useGetDepartmentsQuery,
  useGetUsersQuery,
  useCurrentUserLookup,
} from "../services/lookupsApi";
import {
  SeverityBadge,
  StatusBadge,
} from "../components/incidents/IncidentBadges";
import { SummaryCard } from "../components/changes/SummaryCard";
import LogIncidentModal from "../components/incidents/LogIncidentModal";
import { selectUser } from "../features/auth/authSlice";
import {
  formatReportedAt,
  formatTargetBy,
  targetColorClass,
} from "../utils/incidentUtils";
import type { IncidentItem, IncidentStatusGroup } from "../types/incidentTypes";
import ViewIncidentDrawer from "../components/incidents/ViewIncidentDrawer";
type TabKey = IncidentStatusGroup;

export default function IncidentsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("active");
  const [search, setSearch] = useState("");
  const [filterTarget, setFilterTarget] = useState("");
  const [severity, setSeverity] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [assignedFilter, setAssignedFilter] = useState("");
  const [page, setPage] = useState(1);

  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<IncidentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IncidentItem | null>(null);
  const [viewTarget, setViewTarget] = useState<IncidentItem | null>(null);
  const [filterType, filterId] = filterTarget
    ? filterTarget.split(":")
    : ["", ""];

  const {
    data: res,
    isLoading,
    isFetching,
  } = useGetIncidentsQuery({
    page,
    limit: 10,
    search,
    status_group: activeTab,
    status: statusFilter as any,
    severity: severity as any,
    filter_type: (filterType || "") as "" | "project" | "department",
    filter_id: filterId,
    assigned_to: assignedFilter,
  });

  const { data: statsRes } = useGetIncidentStatsQuery();
  const { data: projectsRes } = useGetProjectsQuery();
  const { data: departmentsRes } = useGetDepartmentsQuery();
  const { data: usersRes } = useGetUsersQuery();
  const currentUser = useCurrentUserLookup();

  const [deleteIncident, { isLoading: deleting }] = useDeleteIncidentMutation();

  const authUser = useSelector(selectUser) as Record<string, unknown> | null;
  const roleId = Number(authUser?.role_id ?? 0);
  const isAdmin = roleId === 1 || roleId === 2;

  const stats = statsRes?.data;
  const projects = projectsRes?.data ?? [];
  const departments = departmentsRes?.data ?? [];
  const users = usersRes?.data ?? [];

  const incidents = res?.data ?? [];
  const pagination = res?.pagination;
  const currentPage = pagination?.page ?? 1;
  const total = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const limit = pagination?.limit ?? 10;

  const startIdx = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endIdx = Math.min(currentPage * limit, total);

  const tabs: { key: TabKey; label: string; count: number }[] = [
    {
      key: "active",
      label: "Active Incidents",
      count: stats?.active_tab_count ?? 0,
    },
    {
      key: "pending_review",
      label: "Pending Review",
      count: stats?.pending_review_count ?? 0,
    },
    {
      key: "resolved",
      label: "Resolved & Closed",
      count: stats?.resolved_count ?? 0,
    },
  ];

  /* Contextual status options per tab */
  const statusOptions: { value: string; label: string }[] =
    activeTab === "active"
      ? [
          { value: "", label: "Status: Open / In Progress" },
          { value: "open", label: "Status: Open" },
          { value: "in_progress", label: "Status: In Progress" },
        ]
      : activeTab === "pending_review"
        ? [{ value: "", label: "Status: On Hold" }]
        : [
            { value: "", label: "Status: Resolved / Closed" },
            { value: "resolved", label: "Status: Resolved" },
            { value: "closed", label: "Status: Closed" },
          ];

  const canModify = (i: IncidentItem) => {
    if (isAdmin) return true;
    if (!authUser) return false;
    const uid = Number(authUser.id);
    const owns = Number(i.created_by) === uid || Number(i.assigned_to) === uid;
    const closed = i.status === "closed";
    return owns && !closed;
  };

  const canDelete = (i: IncidentItem) => {
    if (isAdmin) return true;
    if (!authUser) return false;
    return (
      Number(i.created_by) === Number(authUser.id) && i.status !== "closed"
    );
  };
  /* ◀ NEW — can this user transition the incident status? */
  const canActOnIncident = (i: IncidentItem) => {
    if (!authUser) return false;
    if (isAdmin) return true;
    const uid = Number(authUser.id);
    return Number(i.assigned_to) === uid || Number(i.created_by) === uid;
  };
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteIncident(deleteTarget.id).unwrap();
      toast.success(`Deleted ${deleteTarget.incident_number}`);
      setDeleteTarget(null);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || "Delete failed");
    }
  };

  const activeSubtitle = (() => {
    const parts: string[] = [];
    if ((stats?.active_major ?? 0) > 0)
      parts.push(`${stats?.active_major} Major`);
    if ((stats?.active_moderate ?? 0) > 0)
      parts.push(`${stats?.active_moderate} Moderate`);
    if ((stats?.active_minor ?? 0) > 0)
      parts.push(`${stats?.active_minor} Minor`);
    return parts.join(" • ") || "No active incidents";
  })();

  const avgChangeSign = (stats?.avg_resolution_change_pct ?? 0) > 0 ? "+" : "";

  return (
    <div className="min-h-screen bg-[#f8f9fc] p-6">
      <div className="mx-auto max-w-[1400px] space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Incidents</h1>
            <p className="mt-1 text-sm text-gray-500">
              Report, triage, and resolve operational disruptions, workplace
              issues, and service outages.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-rose-700"
          >
            <Plus size={16} /> Log Incident
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Critical Issues (Sev 1)"
            value={`${stats?.critical_count ?? 0} Critical`}
            subtitle={stats?.critical_title || "No critical issues"}
            icon={AlertTriangle}
            iconClass="bg-rose-50 text-rose-500"
          />
          <SummaryCard
            title="Active Incidents"
            value={`${stats?.active_count ?? 0} Active`}
            subtitle={activeSubtitle}
            icon={AlertTriangle}
            iconClass="bg-amber-50 text-amber-500"
          />
          <SummaryCard
            title="Avg. Resolution Time"
            value={`${(stats?.avg_resolution_hours ?? 0).toFixed(1)} Hours`}
            subtitle={`${avgChangeSign}${stats?.avg_resolution_change_pct ?? 0}% from previous week`}
            icon={Timer}
            iconClass="bg-slate-50 text-slate-600"
          />
          <SummaryCard
            title="On-Time Resolution Rate"
            value={`${(stats?.on_time_rate_pct ?? 0).toFixed(1)}%`}
            subtitle={`${stats?.on_time_met ?? 0} of ${stats?.on_time_total ?? 0} targets met`}
            icon={ShieldCheck}
            iconClass="bg-emerald-50 text-emerald-600"
          />
        </div>

        {/* Main card */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* Tabs */}
          <div className="flex flex-wrap gap-6 border-b border-gray-100 px-5 pt-4">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  setStatusFilter("");
                  setPage(1);
                }}
                className={`border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab.key
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
            <div className="relative min-w-[240px] flex-1 max-w-md">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by ID, description, or service..."
                className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <select
              value={filterTarget}
              onChange={(e) => {
                setFilterTarget(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">All Projects</option>
              <optgroup label="Projects">
                {projects.map((p) => (
                  <option key={`project:${p.id}`} value={`project:${p.id}`}>
                    {p.code ? `${p.code} - ` : ""}
                    {p.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Departments">
                {departments.map((d) => (
                  <option
                    key={`department:${d.id}`}
                    value={`department:${d.id}`}
                  >
                    {d.name}
                  </option>
                ))}
              </optgroup>
            </select>

            <select
              value={severity}
              onChange={(e) => {
                setSeverity(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Severity: All</option>
              <option value="critical">Sev 1 - Critical</option>
              <option value="high">Sev 2 - Major</option>
              <option value="medium">Sev 3 - Moderate</option>
              <option value="low">Sev 4 - Minor</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              value={assignedFilter}
              onChange={(e) => {
                setAssignedFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Assigned To: All</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
              <Loader2 className="animate-spin" size={16} /> Loading incidents…
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50/70 text-gray-600">
                  <tr>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Incident ID
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Severity
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Title & Description
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Assigned By
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Assigned To
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Reported At
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Target By
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {incidents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-12 text-center text-gray-500"
                      >
                        No incidents found.
                      </td>
                    </tr>
                  ) : (
                    incidents.map((i) => {
                      const target = formatTargetBy(
                        i.target_resolution,
                        i.status,
                      );
                      return (
                        <tr key={i.id} className="hover:bg-gray-50/50">
                          <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                            {i.incident_number}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <SeverityBadge severity={i.severity} />
                          </td>
                          <td className="max-w-[320px] px-5 py-4">
                            <div className="font-medium text-gray-900">
                              {i.title}
                            </div>
                            <div className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                              {i.description || "—"}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                            {i.created_by_name || "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                            {i.assigned_to_name || "—"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                            {formatReportedAt(i.created_at)}
                          </td>
                          <td
                            className={`whitespace-nowrap px-5 py-4 text-xs ${targetColorClass[target.color]}`}
                          >
                            {target.label}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <StatusBadge status={i.status} />
                          </td>
                          <td className="whitespace-nowrap px-5 py-4">
                            <div className="flex items-center gap-2 text-gray-400">
                              {/* ◀ View — visible to everyone */}
                              <button
                                type="button"
                                onClick={() => setViewTarget(i)}
                                className="rounded p-1 hover:bg-gray-100 hover:text-gray-700"
                                title="View incident details"
                              >
                                <Eye size={15} />
                              </button>

                              {canModify(i) && (
                                <button
                                  type="button"
                                  onClick={() => setEditTarget(i)}
                                  className="rounded p-1 hover:bg-gray-100 hover:text-gray-700"
                                  title="Edit incident"
                                >
                                  <Pencil size={15} />
                                </button>
                              )}
                              {canDelete(i) && (
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(i)}
                                  className="rounded p-1 hover:bg-rose-50 hover:text-rose-600"
                                  title="Delete incident"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
            <div className="flex items-center gap-3">
              <span>Rows per page:</span>
              <select
                value={limit}
                disabled
                className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-gray-700"
              >
                <option value={10}>10</option>
              </select>
              <span>
                {startIdx}–{endIdx} of {total}
                {isFetching && !isLoading ? " (updating…)" : ""}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 font-medium text-gray-800">
                Page {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit modal */}
      {(showCreate || editTarget) && (
        <LogIncidentModal
          key={editTarget?.id ?? "create"}
          mode={editTarget ? "edit" : "create"}
          initialData={editTarget ?? undefined}
          onClose={() => {
            setShowCreate(false);
            setEditTarget(null);
          }}
          projects={projects}
          departments={departments}
          users={users}
          currentUser={currentUser}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900">
              Delete incident?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              This will permanently delete{" "}
              <span className="font-semibold text-gray-900">
                {deleteTarget.incident_number}
              </span>{" "}
              —{" "}
              <span className="font-semibold text-gray-900">
                {deleteTarget.title}
              </span>
              . This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete Incident"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ◀ View drawer */}
      {viewTarget && (
        <ViewIncidentDrawer
          incident={viewTarget}
          canAct={canActOnIncident(viewTarget)}
          onClose={() => setViewTarget(null)}
        />
      )}
    </div>
  );
}
