import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useCreateChangeMutation } from "../../services/changesApi";
import type { LookupOption} from "../../services/lookupsApi";

interface RequestChangeModalProps {
  onClose: () => void;
  projects: LookupOption[];
  departments: LookupOption[];
  users: LookupOption[];
  currentUser?: LookupOption | null;
}

const toMySQLDateTime = (value: string): string | null => {
  if (!value) return null;
  const withSpace = value.replace("T", " ");
  return withSpace.length === 16 ? `${withSpace}:00` : withSpace;
};

export default function RequestChangeModal({
  onClose,
  projects,
  departments,
  users,
  currentUser,
}: RequestChangeModalProps) {
  const [createChange, { isLoading }] = useCreateChangeMutation();
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    target: "",
    change_type: "NORMAL",
    title: "",
    priority: "MEDIUM",
    risk_level: "MEDIUM",
    approver_id: "",
    assigned_by_id: currentUser?.id ? String(currentUser.id) : "",
    assigned_to: "",
    scheduled_start: "",
    scheduled_end: "",
    estimated_hours: "4.00",
    business_justification: "",
    action_plan: "",
    contingency_plan: "",
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const [targetType, targetId] = form.target.split(":");

    try {
      await createChange({
        title: form.title,
        description: form.business_justification || null,
        project_id:
          targetType === "project" && targetId ? Number(targetId) : null,
        department_id:
          targetType === "department" && targetId ? Number(targetId) : null,
        environment: "STAGING",
        linked_task_id: null,
        approval_status: "PENDING CAB",
        deployment_window: toMySQLDateTime(form.scheduled_start),
        change_type: form.change_type as any,
        priority: form.priority as any,
        risk_level: form.risk_level as any,
        approver_id: form.approver_id ? Number(form.approver_id) : null,
        assigned_by_id: form.assigned_by_id
          ? Number(form.assigned_by_id)
          : currentUser?.id ?? null,
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
        scheduled_start: toMySQLDateTime(form.scheduled_start),
        scheduled_end: toMySQLDateTime(form.scheduled_end),
        estimated_hours: form.estimated_hours
          ? Number(form.estimated_hours)
          : null,
        business_justification: form.business_justification || null,
        action_plan: form.action_plan || null,
        contingency_plan: form.contingency_plan || null,
      }).unwrap();

      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setError(apiErr?.data?.message || "Failed to create change request.");
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Request Change (CHG)
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Plan and submit an operational, policy, or system modification for
              approval.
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
                Project <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.target}
                onChange={(e) => set("target", e.target.value)}
                className={inputClass}
              >
                <option value="">Select project</option>
                  {projects.map((p) => (
                    <option key={`project:${p.id}`} value={`project:${p.id}`}>
                      {p.code ? `${p.code} - ` : ""}
                      {p.name}
                    </option>
                  ))}
                {/* <optgroup label="Departments">
                  {departments.map((d) => (
                    <option
                      key={`department:${d.id}`}
                      value={`department:${d.id}`}
                    >
                      {d.name}
                    </option>
                  ))}
                </optgroup> */}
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
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Assigned By <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.assigned_by_id}
                onChange={(e) => set("assigned_by_id", e.target.value)}
                className={inputClass}
              >
                <option value="">Auto-filled from login</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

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
                value={form.scheduled_start}
                onChange={(e) => set("scheduled_start", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block font-medium text-gray-700">
                Scheduled End <span className="text-rose-500">*</span>
              </label>
              <input
                required
                type="datetime-local"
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
              className="rounded-lg border border-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? "Submitting…" : "Submit Change Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}