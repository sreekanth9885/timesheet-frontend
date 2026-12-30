// src/components/incidents/LogIncidentModal.tsx
import { useState, type FormEvent } from "react";
import { X, Lock } from "lucide-react";
import {
  useCreateIncidentMutation,
  useUpdateIncidentMutation,
} from "../../services/incidentsApi";
import type { LookupOption } from "../../services/lookupsApi";
import type { IncidentItem, IncidentStatus } from "../../types/incidentTypes";
import { severityOptions, statusDisplay } from "../../utils/incidentUtils";

interface LogIncidentModalProps {
  onClose: () => void;
  projects: LookupOption[];
  departments: LookupOption[];
  users: LookupOption[];
  currentUser?: LookupOption | null;
  mode?: "create" | "edit";
  initialData?: IncidentItem;
}

const toMySQLDateTime = (value: string): string | null => {
  if (!value) return null;
  const withSpace = value.replace("T", " ");
  return withSpace.length === 16 ? `${withSpace}:00` : withSpace;
};

const toDatetimeLocal = (dt?: string | null): string => {
  if (!dt) return "";
  const iso = dt.includes("T") ? dt : dt.replace(" ", "T");
  if (iso.length >= 16) return iso.slice(0, 16);
  return "";
};
const nowLocalMinute = (): string => {
  const now = new Date();
  const shifted = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
};

const isPast = (localDateTime: string): boolean => {
  if (!localDateTime) return false;
  return new Date(localDateTime).getTime() < Date.now();
};
export default function LogIncidentModal({
  onClose,
  projects,
  departments,
  users,
  currentUser,
  mode = "create",
  initialData,
}: LogIncidentModalProps) {
  const isEdit = mode === "edit" && !!initialData;

  const [createIncident, { isLoading: creating }] = useCreateIncidentMutation();
  const [updateIncident, { isLoading: updating }] = useUpdateIncidentMutation();
  const isLoading = creating || updating;

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    target: initialData?.project_id
      ? `project:${initialData.project_id}`
      : initialData?.department_id
        ? `department:${initialData.department_id}`
        : "",
    severity: initialData?.severity || "critical",
    title: initialData?.title || "",
    priority: initialData?.priority || "critical",
    target_resolution: toDatetimeLocal(initialData?.target_resolution),
    estimated_hours: initialData?.estimated_hours
      ? String(initialData.estimated_hours)
      : "2.00",
    assigned_to: initialData?.assigned_to
      ? String(initialData.assigned_to)
      : "",
    description: initialData?.description || "",
    root_cause: initialData?.root_cause || "",
    resolution_action: initialData?.resolution_action || "",
    status: (initialData?.status || "open") as IncidentStatus,
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const assigneeName = initialData?.created_by_name || currentUser?.name || "—";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.target_resolution) {
      const initialTarget = toDatetimeLocal(initialData?.target_resolution);
      const changedFromInitial = form.target_resolution !== initialTarget;
      if (isPast(form.target_resolution) && (!isEdit || changedFromInitial)) {
        setError(
          "Target Resolution cannot be in the past. Please pick a future date/time.",
        );
        return;
      }
    }
    const [targetType, targetId] = form.target.split(":");
    const willBeResolved =
      isEdit && ["resolved", "closed"].includes(form.status);

    if (
      willBeResolved &&
      (!form.root_cause.trim() || !form.resolution_action.trim())
    ) {
      setError(
        "Root cause and resolution action are required when resolving or closing.",
      );
      return;
    }

    const payload = {
      title: form.title,
      description: form.description || null,
      severity: form.severity as any,
      priority: form.priority as any,
      project_id:
        targetType === "project" && targetId ? Number(targetId) : null,
      department_id:
        targetType === "department" && targetId ? Number(targetId) : null,
      target_resolution: toMySQLDateTime(form.target_resolution),
      estimated_hours: form.estimated_hours
        ? Number(form.estimated_hours)
        : null,
      assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      root_cause: form.root_cause || null,
      resolution_action: form.resolution_action || null,
    };

    try {
      if (isEdit && initialData) {
        await updateIncident({
          id: initialData.id,
          body: { ...payload, status: form.status },
        }).unwrap();
      } else {
        await createIncident(payload).unwrap();
      }
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setError(
        apiErr?.data?.message ||
          `Failed to ${isEdit ? "update" : "log"} incident.`,
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-600";

  const descLen = form.description.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {isEdit
                ? `Edit Incident (${initialData?.incident_number})`
                : "Log Incident (INC)"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Report and assign an operational disruption, workplace issue, or
              service outage.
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

        <form onSubmit={submit} className="space-y-3 text-sm">
          {/* Row 1: Project/Department + Severity */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-gray-700">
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
              <label className="mb-1 block font-medium text-gray-700">
                Severity <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.severity}
                onChange={(e) => set("severity", e.target.value)}
                className={inputClass}
              >
                {severityOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Incident Title */}
          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Incident Title <span className="text-rose-500">*</span>
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Payroll portal access blocked — Salary disbursement approval stalled"
              className={inputClass}
            />
          </div>

          {/* Row 3: Priority / Target Resolution / Estimated Hours */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1 block font-medium text-gray-700">
                Priority <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.priority}
                onChange={(e) => set("priority", e.target.value)}
                className={inputClass}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-gray-700">
                Target Resolution / Due By{" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                required
                type="datetime-local"
                min={isEdit ? undefined : nowLocalMinute()}
                value={form.target_resolution}
                onChange={(e) => set("target_resolution", e.target.value)}
                className={inputClass}
              />
              {!isEdit && (
                <p className="mt-1 text-xs text-gray-500">
                  Past dates are disabled.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block font-medium text-gray-700">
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

          {/* Row 4: Assigned By + Assigned To */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-gray-700">
                Assigned By <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  disabled
                  value={`${assigneeName} (Auto-filled)`}
                  className={inputClass}
                />
                <Lock
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-medium text-gray-700">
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

          {/* Row 4b: Status (edit mode only) */}
          {isEdit && (
            <div>
              <label className="mb-1 block font-medium text-gray-700">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
                className={inputClass}
              >
                {(Object.keys(statusDisplay) as IncidentStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {statusDisplay[s]}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Row 5: Description */}
          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Description & Details <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              maxLength={400}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Approvers are unable to access the payroll verification screen during monthly cycle cut-off."
              className={inputClass}
            />
            <div className="mt-1 text-right text-xs text-gray-400">
              {descLen}/400
            </div>
          </div>

          {/* Row 6: Root Cause */}
          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Reason / Root Cause (Required when Resolved)
            </label>
            <input
              value={form.root_cause}
              onChange={(e) => set("root_cause", e.target.value)}
              placeholder="Enter underlying cause during investigation..."
              className={inputClass}
            />
          </div>

          {/* Row 7: Resolution */}
          <div>
            <label className="mb-1 block font-medium text-gray-700">
              Resolution / Corrective Action (Required when Resolved)
            </label>
            <input
              value={form.resolution_action}
              onChange={(e) => set("resolution_action", e.target.value)}
              placeholder="Enter fix or corrective action taken..."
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
              className="rounded-lg bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {isLoading
                ? isEdit
                  ? "Saving…"
                  : "Logging…"
                : isEdit
                  ? "Save Changes"
                  : "Log Incident"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
