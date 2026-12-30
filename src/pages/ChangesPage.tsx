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
  ClipboardCheck,
  CalendarClock,
  Zap,
  CheckCircle2,
  Eye,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  useGetChangesQuery,
  useGetChangeStatsQuery,
  useDeleteChangeMutation,
} from "../services/changesApi";
import {
  useGetDepartmentsQuery,
  useGetProjectsQuery,
  useGetUsersQuery,
  useCurrentUserLookup,
} from "../services/lookupsApi";
import {
  ChangeTypeBadge,
  RiskBadge,
  StatusBadge,
} from "../components/changes/ChangeBadges";
import { SummaryCard } from "../components/changes/SummaryCard";
import RequestChangeModal from "../components/changes/RequestChangeModal";
import { selectUser } from "../features/auth/authSlice";
import { fmtScheduledWindow } from "../utils/changeUtils";
import type { ChangeItem } from "../types/changeTypes";
import ViewChangeDrawer from "../components/changes/ViewChangeDrawer";
type TabKey = "all" | "pending" | "scheduled" | "implemented" | "rejected";

export default function ChangesPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [filterTarget, setFilterTarget] = useState("");
  const [changeType, setChangeType] = useState("");
  const [riskLevel, setRiskLevel] = useState("");
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<ChangeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ChangeItem | null>(null);
  const [viewTarget, setViewTarget] = useState<ChangeItem | null>(null);
  const [filterType, filterId] = filterTarget
    ? filterTarget.split(":")
    : ["", ""];
  const {
    data: res,
    isLoading,
    isFetching,
  } = useGetChangesQuery({
    page,
    limit: 10,
    search,
    filter_type: (filterType || "") as "" | "project" | "department",
    filter_id: filterId,
    status_group: activeTab === "all" ? "" : activeTab,
    change_type: changeType,
    risk_level: riskLevel,
  });
  const { data: statsRes } = useGetChangeStatsQuery();
  const { data: projectsRes } = useGetProjectsQuery();
  const { data: departmentsRes } = useGetDepartmentsQuery();
  const { data: usersRes } = useGetUsersQuery();
  const currentUser = useCurrentUserLookup();
  const [deleteChange, { isLoading: deleting }] = useDeleteChangeMutation();
  const authUser = useSelector(selectUser) as Record<string, unknown> | null;
  const roleId = Number(authUser?.role_id ?? 0);
  const isAdmin = roleId === 1 || roleId === 2;
  const stats = statsRes?.data;
  const projects = projectsRes?.data ?? [];
  const departments = departmentsRes?.data ?? [];
  const users = usersRes?.data ?? [];
  const changes = res?.data ?? [];
  const pagination = res?.pagination;
  const currentPage = pagination?.page ?? 1;
  const total = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const limit = pagination?.limit ?? 10;
  const startIdx = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endIdx = Math.min(currentPage * limit, total);
  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: "all", label: "All Changes", count: stats?.total ?? 0 },
    { key: "pending", label: "Pending Approval", count: stats?.pending ?? 0 },
    { key: "scheduled", label: "Scheduled", count: stats?.scheduled ?? 0 },
    {
      key: "implemented",
      label: "Implemented",
      count: stats?.implemented ?? 0,
    },
    {
      key: "rejected",
      label: "Rejected / Rolled Back",
      count: stats?.rejected ?? 0,
    },
  ];
  const completed = (stats?.implemented ?? 0) + (stats?.rejected ?? 0);
  const canModify = (c: ChangeItem) => {
    if (isAdmin) return true;
    if (!authUser) return false;
    return (
      Number(c.created_by) === Number(authUser.id) &&
      ["DRAFT", "PENDING CAB"].includes(c.approval_status)
    );
  };
  const canActOnChange = (c: ChangeItem) => {
    if (!authUser) return false;
    if (isAdmin) return true;
    return Number(c.assigned_to) === Number(authUser.id);
  };
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteChange(deleteTarget.id).unwrap();
      toast.success(`Deleted ${deleteTarget.change_number}`);
      setDeleteTarget(null);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || "Delete failed");
    }
  };
  return (
    <div className="min-h-screen bg-[#f8f9fc] p-6">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Changes</h1>
            <p className="mt-1 text-sm text-gray-500">
              Plan, schedule, and approve controlled operational, policy, and
              system modifications.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={16} /> Request Change
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Pending Approval"
            value={`${stats?.pending ?? 0} Pending`}
            subtitle="Awaiting Manager / Admin review"
            icon={ClipboardCheck}
            iconClass="bg-amber-50 text-amber-500"
          />
          <SummaryCard
            title="Scheduled Changes"
            value={`${stats?.scheduled ?? 0} Scheduled`}
            subtitle="This week: Dec 17 – Dec 20"
            icon={CalendarClock}
            iconClass="bg-sky-50 text-sky-600"
          />
          <SummaryCard
            title="Urgent / Emergency"
            value={`${stats?.urgent_active ?? 0} Active`}
            subtitle="Urgent vendor & compliance update"
            icon={Zap}
            iconClass="bg-rose-50 text-rose-500"
          />
          <SummaryCard
            title="Completion Success Rate"
            value={`${(stats?.completion_success_rate ?? 0).toFixed(1)}%`}
            subtitle={`${stats?.implemented ?? 0} of ${completed} completed without reversal`}
            icon={CheckCircle2}
            iconClass="bg-emerald-50 text-emerald-600"
          />
        </div>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap gap-6 border-b border-gray-100 px-5 pt-4">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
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
                placeholder="Search by CHG ID, title, or system..."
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
              value={changeType}
              onChange={(e) => {
                setChangeType(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Change Type: All</option>
              <option value="NORMAL">Normal</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="STANDARD">Standard</option>
            </select>
            <select
              value={riskLevel}
              onChange={(e) => {
                setRiskLevel(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Risk Level: All</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
              <Loader2 className="animate-spin" size={16} /> Loading changes…
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50/70 text-gray-600">
                  <tr>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Change ID
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">Type</th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Title & Justification
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Risk Level
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Assigned By
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Assigned To
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Scheduled Window
                    </th>
                    <th className="px-5 py-3.5 text-left font-medium">
                      Approver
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
                  {changes.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="py-12 text-center text-gray-500"
                      >
                        No changes found.
                      </td>
                    </tr>
                  ) : (
                    changes.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50/50">
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                          {c.change_number}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <ChangeTypeBadge type={c.change_type} />
                        </td>
                        <td className="max-w-[320px] px-5 py-4">
                          <div className="font-medium text-gray-900">
                            {c.title}
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                            {c.business_justification || c.description || "—"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <RiskBadge risk={c.risk_level} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                          {c.assigned_by_name || "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                          {c.assigned_to_name || "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                          {fmtScheduledWindow(
                            c.scheduled_start || c.deployment_window,
                            c.scheduled_end,
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                          {c.approver_name || "System Auto"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex items-center gap-2 text-gray-400">
                            {/* ◀ View — visible to everyone */}
                            <button
                              type="button"
                              onClick={() => setViewTarget(c)}
                              className="rounded p-1 hover:bg-gray-100 hover:text-gray-700"
                              title="View change details"
                            >
                              <Eye size={15} />
                            </button>

                            {canModify(c) && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditTarget(c)}
                                  className="rounded p-1 hover:bg-gray-100 hover:text-gray-700"
                                  title="Edit change"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(c)}
                                  className="rounded p-1 hover:bg-rose-50 hover:text-rose-600"
                                  title="Delete change"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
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
      {(showCreate || editTarget) && (
        <RequestChangeModal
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
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-gray-900">Delete change?</h2>
            <p className="mt-2 text-sm text-gray-600">
              This will permanently delete{" "}
              <span className="font-semibold text-gray-900">
                {deleteTarget.change_number}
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
                {deleting ? "Deleting…" : "Delete Change"}
              </button>
            </div>
          </div>
        </div>
      )}
      {viewTarget && (
        <ViewChangeDrawer
          change={viewTarget}
          canAct={canActOnChange(viewTarget)}
          onClose={() => setViewTarget(null)}
        />
      )}
    </div>
  );
}
