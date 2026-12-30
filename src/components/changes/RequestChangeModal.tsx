// src/components/changes/RequestChangeModal.tsx
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  useCreateChangeMutation,
  useUpdateChangeMutation,
} from "../../services/changesApi";
import { useGetEmployeeDirectoryQuery } from "../../services/employeesApi";
import type { LookupOption } from "../../services/lookupsApi";
import type { ChangeItem } from "../../types/changeTypes";
import type { Employee } from "../../types/employeeTypes";

interface RequestChangeModalProps {
  onClose: () => void;
  projects: LookupOption[];
  departments: LookupOption[];
  users: LookupOption[];
  currentUser?: LookupOption | null;
  mode?: "create" | "edit";
  initialData?: ChangeItem;
}

const toMySQLDateTime = (value: string): string | null => {
  if (!value) return null;
  const withSpace = value.replace("T", " ");
  return withSpace.length === 16 ? `${withSpace}:00` : withSpace;
};

const toDatetimeLocal = (dt?: string | null): string => {
  if (!dt) return "";
  if (dt.includes("T")) return dt.slice(0, 16);
  const [datePart, timePart] = dt.split(" ");
  if (!datePart || !timePart) return "";
  return `${datePart}T${timePart.slice(0, 5)}`;
};

/* Roles allowed to approve a Change */
const APPROVER_ROLE_IDS = new Set([1, 2]); // 1 = SUPER_ADMIN, 2 = ADMIN

const nowLocalMinute = (): string => {
  const now = new Date();
  const shifted = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
};

const isPast = (localDateTime: string): boolean => {
  if (!localDateTime) return false;
  const dt = new Date(localDateTime);
  return dt.getTime() < Date.now();
};

export default function RequestChangeModal({
  onClose,
  projects,
  departments,
  users,
  currentUser,
  mode = "create",
  initialData,
}: RequestChangeModalProps) {
  const isEdit = mode === "edit" && !!initialData;

  const [createChange, { isLoading: creating }] = useCreateChangeMutation();
  const [updateChange, { isLoading: updating }] = useUpdateChangeMutation();
  const isLoading = creating || updating;

  const [error, setError] = useState("");

  /* ── Fetch the full employee directory so we have role_id ── */
  const { data: employeeDirectory = [] } = useGetEmployeeDirectoryQuery({
    limit: 1000,
  });

  /* ── Approver candidates: Admin or Super Admin only ── */
  const approverUsers = employeeDirectory
    .filter((e: Employee) => APPROVER_ROLE_IDS.has(Number(e.role_id)))
    .map((e: Employee) => ({
      id: e.id,
      name:
        `${e.first_name ?? ""} ${e.last_name ?? ""}`.trim() ||
        e.email ||
        `User ${e.id}`,
    }));

  const initialScheduledStart = toDatetimeLocal(
    initialData?.scheduled_start || initialData?.deployment_window,
  );

  const [form, setForm] = useState({
    target: initialData?.project_id
      ? `project:${initialData.project_id}`
      : initialData?.department_id
        ? `department:${initialData.department_id}`
        : "",
    change_type: initialData?.change_type || "NORMAL",
    title: initialData?.title || "",
    priority: initialData?.priority || "MEDIUM",
    risk_level: initialData?.risk_level || "MEDIUM",
    approver_id: initialData?.approver_id
      ? String(initialData.approver_id)
      : "",
    assigned_by_id: initialData?.assigned_by_id
      ? String(initialData.assigned_by_id)
      : currentUser?.id
        ? String(currentUser.id)
        : "",
    assigned_to: initialData?.assigned_to
      ? String(initialData.assigned_to)
      : "",
    scheduled_start: initialScheduledStart,
    scheduled_end: toDatetimeLocal(initialData?.scheduled_end),
    estimated_hours: initialData?.estimated_hours
      ? String(initialData.estimated_hours)
      : "4.00",
    business_justification: initialData?.business_justification || "",
    action_plan: initialData?.action_plan || "",
    contingency_plan: initialData?.contingency_plan || "",
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const assignedByDisplay =
    isEdit && initialData?.assigned_by_name
      ? initialData.assigned_by_name
      : currentUser?.name || "—";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.scheduled_start) {
      const changedFromInitial = form.scheduled_start !== initialScheduledStart;
      if (isPast(form.scheduled_start) && (!isEdit || changedFromInitial)) {
        setError(
          "Scheduled Start cannot be in the past. Please pick a future date/time.",
        );
        return;
      }
    }

    if (form.scheduled_end && form.scheduled_start) {
      if (new Date(form.scheduled_end) <= new Date(form.scheduled_start)) {
        setError("Scheduled End must be after Scheduled Start.");
        return;
      }
    }

    const [targetType, targetId] = form.target.split(":");

    const payload = {
      title: form.title,
      description: form.business_justification || null,
      project_id:
        targetType === "project" && targetId ? Number(targetId) : null,
      department_id:
        targetType === "department" && targetId ? Number(targetId) : null,
      environment: "STAGING" as const,
      linked_task_id: null,
      change_type: form.change_type as "STANDARD" | "NORMAL" | "EMERGENCY",
      priority: form.priority as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      risk_level: form.risk_level as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      approver_id: form.approver_id ? Number(form.approver_id) : null,
      assigned_by_id: form.assigned_by_id
        ? Number(form.assigned_by_id)
        : (currentUser?.id ?? null),
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      scheduled_start: toMySQLDateTime(form.scheduled_start),
      scheduled_end: toMySQLDateTime(form.scheduled_end),
      deployment_window: toMySQLDateTime(form.scheduled_start),
      estimated_hours: form.estimated_hours
        ? Number(form.estimated_hours)
        : null,
      business_justification: form.business_justification || null,
      action_plan: form.action_plan || null,
      contingency_plan: form.contingency_plan || null,
    };

    try {
      if (isEdit && initialData) {
        await updateChange({ id: initialData.id, body: payload }).unwrap();
      } else {
        await createChange({
          ...payload,
          approval_status: "PENDING CAB",
        }).unwrap();
      }
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setError(
        apiErr?.data?.message ||
          `Failed to ${isEdit ? "update" : "create"} change request.`,
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEdit
                ? `Edit Change (${initialData?.change_number})`
                : "Request Change (CHG)"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {isEdit
                ? "Update the details of this change request. Status transitions are handled from the View drawer."
                : "Plan and submit an operational, policy, or system modification for approval."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Project / Department <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.target}
                onChange={(e) => set("target", e.target.value)}
                className={inputClass}
              >
                <option value="">Select project or department</option>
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
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Change Type <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.change_type}
                onChange={(e) => set("change_type", e.target.value)}
                className={inputClass}
              >
                <option value="NORMAL">Normal / Planned</option>
                <option value="STANDARD">Standard</option>
                <option value="EMERGENCY">Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-gray-700">
              Title / Summary <span className="text-rose-500">*</span>
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Revise Q1 Shift Roster & Hybrid Policy"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Priority <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.priority}
                onChange={(e) => set("priority", e.target.value)}
                className={inputClass}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Risk Level <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.risk_level}
                onChange={(e) => set("risk_level", e.target.value)}
                className={inputClass}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            {/* ◀ Approver: Admin + Super Admin only */}
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Approver <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.approver_id}
                onChange={(e) => set("approver_id", e.target.value)}
                className={inputClass}
              >
                <option value="">Select approver</option>
                {approverUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              {approverUsers.length === 0 && (
                <p className="mt-1 text-xs text-rose-600">
                  No admin users available in this organization.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Assigned By <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={assignedByDisplay}
                disabled
                readOnly
                className={inputClass}
              />
              <input type="hidden" value={form.assigned_by_id} />
              <p className="mt-1 text-xs text-gray-500">
                Auto-filled with the logged-in user and cannot be changed.
              </p>
            </div>

            {/* Assigned To: still uses `users` (everyone is assignable) */}
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Assigned To <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.assigned_to}
                onChange={(e) => set("assigned_to", e.target.value)}
                className={inputClass}
              >
                <option value="">Select assignee</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Scheduled Start <span className="text-rose-500">*</span>
              </label>
              <input
                required
                type="datetime-local"
                min={isEdit ? undefined : nowLocalMinute()}
                value={form.scheduled_start}
                onChange={(e) => set("scheduled_start", e.target.value)}
                className={inputClass}
              />
              {!isEdit && (
                <p className="mt-1 text-xs text-gray-500">
                  Past dates are disabled.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Scheduled End <span className="text-rose-500">*</span>
              </label>
              <input
                required
                type="datetime-local"
                min={form.scheduled_start || undefined}
                value={form.scheduled_end}
                onChange={(e) => set("scheduled_end", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Estimated Hours
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={form.estimated_hours}
                onChange={(e) => set("estimated_hours", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-gray-700">
              Business Justification <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={form.business_justification}
              onChange={(e) => set("business_justification", e.target.value)}
              placeholder="Updated attendance and hybrid shift rules across operations and engineering teams."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-gray-700">
              Action / Execution Plan
            </label>
            <textarea
              rows={2}
              value={form.action_plan}
              onChange={(e) => set("action_plan", e.target.value)}
              placeholder="1. Publish updated roster 2. Notify department leads 3. Update attendance tracking rules"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-gray-700">
              Contingency / Reversal Plan (Optional for Low/Medium Risk)
            </label>
            <textarea
              rows={2}
              value={form.contingency_plan}
              onChange={(e) => set("contingency_plan", e.target.value)}
              placeholder="Revert to Q4 shift schedule if coverage drops below threshold."
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-lg border border-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading
                ? isEdit
                  ? "Saving…"
                  : "Submitting…"
                : isEdit
                  ? "Save Changes"
                  : "Submit Change Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
