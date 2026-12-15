// src/pages/ChangesPage.tsx
import { useState, type FormEvent } from "react";
import { Plus, Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import {
  useGetChangesQuery,
  useCreateChangeMutation,
} from "../services/changesApi";
import type {
  ChangeApprovalStatus,
  ChangeEnvironment,
} from "../types/changeTypes";

const envBadge: Record<ChangeEnvironment, string> = {
  PRODUCTION: "bg-indigo-600 text-white",
  STAGING: "bg-amber-500 text-white",
  DEVELOPMENT: "bg-sky-500 text-white",
  QA: "bg-teal-500 text-white",
};

const statusBadge: Record<ChangeApprovalStatus, string> = {
  APPROVED: "bg-emerald-500 text-white",
  "PENDING CAB": "bg-amber-400 text-amber-950",
  DEPLOYED: "bg-blue-500 text-white",
  REJECTED: "bg-rose-500 text-white",
  DRAFT: "bg-gray-200 text-gray-700",
};

const fmtWindow = (dt: string): string => {
  if (!dt) return "—";
  const d = new Date(dt.includes("T") ? dt : dt.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return dt;
  const datePart = d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
};

export default function ChangesPage() {
  const [search, setSearch] = useState("");
  const [env, setEnv] = useState("");
  const [status, setStatus] = useState("");
  const [filterType, setFilterType] = useState<"" | "project" | "department">(
    "",
  );
  const [filterId, setFilterId] = useState("");
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);

  const {
    data: res,
    isLoading,
    isFetching,
  } = useGetChangesQuery({
    page,
    limit: 10,
    search,
    environment: env,
    status,
    filter_type: filterType,
    filter_id: filterId,
  });

  const changes = res?.data ?? [];

  // Safely normalize pagination even if API omits `limit`
  const rawPagination = res?.pagination;
  const currentPage = rawPagination?.page ?? 1;
  const total = rawPagination?.total ?? 0;
  const totalPages = rawPagination?.totalPages ?? 1;
  const limit =
    rawPagination &&
    "limit" in rawPagination &&
    typeof rawPagination.limit === "number"
      ? rawPagination.limit
      : 10;

  const startIdx = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endIdx = Math.min(currentPage * limit, total);

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6 bg-[#f8f9fc] min-h-screen">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Changes</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage production deployments, releases, and infrastructure updates
            linked to projects or departments.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 shadow-sm"
        >
          <Plus size={16} /> Create Change
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 flex flex-wrap items-center gap-3 border-b border-gray-100">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search changes by ID, title..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <select
            value={filterType && filterId ? `${filterType}:${filterId}` : ""}
            onChange={(e) => {
              const v = e.target.value;
              if (!v) {
                setFilterType("");
                setFilterId("");
              } else {
                const [t, id] = v.split(":");
                setFilterType(t as "project" | "department");
                setFilterId(id);
              }
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">Project / Department: All</option>
            {/* Populate from your projects/departments queries if available */}
          </select>

          <select
            value={env}
            onChange={(e) => {
              setEnv(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">Environment: All</option>
            <option value="PRODUCTION">Production</option>
            <option value="STAGING">Staging</option>
            <option value="DEVELOPMENT">Development</option>
            <option value="QA">QA</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING CAB">Pending CAB</option>
            <option value="DEPLOYED">Deployed</option>
            <option value="REJECTED">Rejected</option>
            <option value="DRAFT">Draft</option>
          </select>

          {/* <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <Plus size={14} /> Filter
          </button> */}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="py-16 flex items-center justify-center text-gray-500 gap-2 text-sm">
            <Loader2 className="animate-spin" size={16} /> Loading changes…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/70 text-gray-600 border-b border-gray-100">
                <tr>
                  <th className="text-left font-medium px-5 py-3.5">
                    Change Number
                  </th>
                  <th className="text-left font-medium px-5 py-3.5">
                    Linked Project / Dept
                  </th>
                  <th className="text-left font-medium px-5 py-3.5">
                    Change Summary
                  </th>
                  <th className="text-left font-medium px-5 py-3.5">
                    Environment
                  </th>
                  <th className="text-left font-medium px-5 py-3.5">
                    Linked Task
                  </th>
                  <th className="text-left font-medium px-5 py-3.5">
                    Approval Status
                  </th>
                  <th className="text-left font-medium px-5 py-3.5">
                    Deployment Window
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {changes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-500">
                      No changes found.
                    </td>
                  </tr>
                ) : (
                  changes.map((c) => {
                    const linked = c.project_id
                      ? `Project: ${c.project_name} (${c.project_code})`
                      : c.department_id
                        ? `Department: ${c.department_name}`
                        : "—";

                    return (
                      <tr key={c.id} className="hover:bg-gray-50/50">
                        <td className="px-5 py-4 font-semibold text-gray-900 whitespace-nowrap">
                          {c.change_number}
                        </td>
                        <td className="px-5 py-4 text-gray-700 max-w-[190px]">
                          {linked}
                        </td>
                        <td className="px-5 py-4 text-gray-800 max-w-[280px]">
                          {c.title}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide ${
                              envBadge[c.environment] ??
                              "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {c.environment}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-700 whitespace-nowrap">
                          {c.linked_task_code ||
                            (c.linked_task_id
                              ? `TSK-${c.linked_task_id}`
                              : "—")}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide ${
                              statusBadge[c.approval_status] ??
                              "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {c.approval_status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-700 whitespace-nowrap">
                          {fmtWindow(c.deployment_window)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer / Pagination */}
        <div className="px-5 py-4 flex items-center justify-between border-t border-gray-100 text-sm text-gray-500">
          <div>
            Showing {startIdx}-{endIdx} of {total} Changes
            {isFetching && !isLoading ? " (updating…)" : ""}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-700 disabled:opacity-40 hover:bg-gray-50"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span className="px-3 py-1.5 border border-gray-200 rounded-lg bg-gray-50 font-medium text-gray-800">
              {currentPage}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-700 disabled:opacity-40 hover:bg-gray-50"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Simple Create Modal */}
      {showCreate && <CreateChangeModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

function CreateChangeModal({ onClose }: { onClose: () => void }) {
  const [createChange, { isLoading }] = useCreateChangeMutation();
  const [form, setForm] = useState({
    title: "",
    description: "",
    project_id: "",
    department_id: "",
    environment: "STAGING",
    linked_task_id: "",
    approval_status: "PENDING CAB",
    deployment_window: "",
  });
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createChange({
        title: form.title,
        description: form.description || null,
        project_id: form.project_id ? Number(form.project_id) : null,
        department_id: form.department_id ? Number(form.department_id) : null,
        environment: form.environment,
        linked_task_id: form.linked_task_id
          ? Number(form.linked_task_id)
          : null,
        approval_status: form.approval_status,
        deployment_window: form.deployment_window.replace("T", " ") + ":00",
      }).unwrap();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setError(apiErr?.data?.message || "Failed to create change.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Create Change</h2>
        {error && (
          <div className="mb-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        <form onSubmit={submit} className="space-y-3 text-sm">
          <input
            required
            placeholder="Change summary / title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg"
          />
          <textarea
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg"
            rows={2}
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.environment}
              onChange={(e) =>
                setForm({ ...form, environment: e.target.value })
              }
              className="px-3 py-2 border border-gray-200 rounded-lg bg-white"
            >
              <option value="PRODUCTION">Production</option>
              <option value="STAGING">Staging</option>
              <option value="DEVELOPMENT">Development</option>
              <option value="QA">QA</option>
            </select>
            <select
              value={form.approval_status}
              onChange={(e) =>
                setForm({ ...form, approval_status: e.target.value })
              }
              className="px-3 py-2 border border-gray-200 rounded-lg bg-white"
            >
              <option value="PENDING CAB">Pending CAB</option>
              <option value="APPROVED">Approved</option>
              <option value="DEPLOYED">Deployed</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <input
            required
            type="datetime-local"
            value={form.deployment_window}
            onChange={(e) =>
              setForm({ ...form, deployment_window: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-200 rounded-lg"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Project ID (optional)"
              value={form.project_id}
              onChange={(e) => setForm({ ...form, project_id: e.target.value })}
              className="px-3 py-2 border border-gray-200 rounded-lg"
            />
            <input
              placeholder="Department ID (optional)"
              value={form.department_id}
              onChange={(e) =>
                setForm({ ...form, department_id: e.target.value })
              }
              className="px-3 py-2 border border-gray-200 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? "Creating…" : "Create Change"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
