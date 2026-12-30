// src/components/incidents/ViewIncidentDrawer.tsx
import { useState, type ReactNode } from "react";
import {
  X,
  Play,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Pause,
} from "lucide-react";
import toast from "react-hot-toast";
import { SeverityBadge, StatusBadge } from "./IncidentBadges";
import {
  formatReportedAt,
  formatTargetBy,
  targetColorClass,
} from "../../utils/incidentUtils";
import { useUpdateIncidentStatusMutation } from "../../services/incidentsApi";
import type { IncidentItem } from "../../types/incidentTypes";

interface Props {
  incident: IncidentItem;
  canAct: boolean;
  onClose: () => void;
}

export default function ViewIncidentDrawer({
  incident,
  canAct,
  onClose,
}: Props) {
  const [updateStatus, { isLoading }] = useUpdateIncidentStatusMutation();

  const [showResolveForm, setShowResolveForm] = useState(false);
  const [rootCause, setRootCause] = useState(incident.root_cause || "");
  const [resolutionAction, setResolutionAction] = useState(
    incident.resolution_action || "",
  );
  const [formError, setFormError] = useState("");

  const isOpen = incident.status === "open";
  const isInProgress = incident.status === "in_progress";
  const isOnHold = incident.status === "on_hold";
  const isResolved = incident.status === "resolved";
  const isClosed = incident.status === "closed";

  const canStart = canAct && isOpen;
  const canResolve = canAct && (isOpen || isInProgress || isOnHold);
  const canPutOnHold = canAct && (isOpen || isInProgress);

  const target = formatTargetBy(incident.target_resolution, incident.status);

  const handleStatusOnly = async (next: "in_progress" | "on_hold") => {
    try {
      await updateStatus({ id: incident.id, status: next }).unwrap();
      toast.success(
        next === "in_progress"
          ? `${incident.incident_number} marked as In Progress`
          : `${incident.incident_number} marked as On Hold`,
      );
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || "Failed to update status");
    }
  };

  const handleResolve = async () => {
    setFormError("");
    if (!rootCause.trim() || !resolutionAction.trim()) {
      setFormError(
        "Root Cause and Resolution are both required before marking as Resolved.",
      );
      return;
    }
    try {
      await updateStatus({
        id: incident.id,
        status: "resolved",
        root_cause: rootCause,
        resolution_action: resolutionAction,
      }).unwrap();
      toast.success(`${incident.incident_number} marked as Resolved`);
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setFormError(apiErr?.data?.message || "Failed to resolve incident");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 p-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500">
                {incident.incident_number}
              </span>
              <StatusBadge status={incident.status} />
            </div>
            <h2 className="mt-1 text-lg font-bold text-gray-900">
              {incident.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex flex-wrap gap-2">
            <SeverityBadge severity={incident.severity} />
            <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-bold tracking-wide text-gray-700">
              {String(incident.priority).toUpperCase()} PRIORITY
            </span>
          </div>

          <Section label="Description & Details">
            {incident.description || "—"}
          </Section>

          <Section label="Reason / Root Cause">
            {incident.root_cause || "—"}
          </Section>

          <Section label="Resolution / Corrective Action">
            {incident.resolution_action || "—"}
          </Section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Section label="Project / Department">
              {incident.project_name
                ? `${incident.project_code ? incident.project_code + " " : ""}${incident.project_name}`
                : incident.department_name || "—"}
            </Section>
            <Section label="Estimated Hours">
              {incident.estimated_hours
                ? `${Number(incident.estimated_hours).toFixed(2)} hrs`
                : "—"}
            </Section>
            <Section label="Assigned By">
              {incident.created_by_name || "—"}
            </Section>
            <Section label="Assigned To">
              {incident.assigned_to_name || "—"}
            </Section>
            <Section label="Reported At">
              {formatReportedAt(incident.created_at)}
            </Section>
            <Section label="Target Resolution / Due By">
              <span className={targetColorClass[target.color]}>
                {target.label}
              </span>
            </Section>
            <Section label="Resolved At">
              {incident.resolved_at
                ? formatReportedAt(incident.resolved_at)
                : "—"}
            </Section>
            <Section label="Current Status">
              <StatusBadge status={incident.status} />
            </Section>
          </div>

          {isResolved && (
            <InfoBanner tone="emerald">
              This incident has been resolved.
              {incident.resolved_at
                ? ` Resolved at ${formatReportedAt(incident.resolved_at)}.`
                : ""}
            </InfoBanner>
          )}
          {isClosed && (
            <InfoBanner tone="gray">
              This incident is closed. No further changes are permitted.
            </InfoBanner>
          )}

          {/* ── Resolve form (assignee or admin) ── */}
          {showResolveForm && (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
              <h3 className="text-sm font-bold text-gray-900">
                Mark as Resolved
              </h3>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Reason / Root Cause <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                  placeholder="What caused this incident?"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Resolution / Corrective Action{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={resolutionAction}
                  onChange={(e) => setResolutionAction(e.target.value)}
                  placeholder="What was done to fix it?"
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              {formError && (
                <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {formError}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowResolveForm(false);
                    setFormError("");
                  }}
                  disabled={isLoading}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResolve}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  Confirm Resolve
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer with status actions */}
        {canAct && !isResolved && !isClosed && !showResolveForm && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 bg-gray-50/50 p-5">
            {canStart && (
              <button
                type="button"
                onClick={() => handleStatusOnly("in_progress")}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Play size={15} />
                )}
                Start Working
              </button>
            )}
            {canPutOnHold && (
              <button
                type="button"
                onClick={() => handleStatusOnly("on_hold")}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 disabled:opacity-50"
              >
                <Pause size={15} />
                Put On Hold
              </button>
            )}
            {canResolve && (
              <button
                type="button"
                onClick={() => setShowResolveForm(true)}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 size={15} />
                Mark as Resolved
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-gray-500">{label}</div>
      <div className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-900">
        {children}
      </div>
    </div>
  );
}

function InfoBanner({
  children,
  tone = "gray",
}: {
  children: ReactNode;
  tone?: "gray" | "emerald";
}) {
  const cls =
    tone === "emerald"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-gray-200 bg-gray-50 text-gray-700";
  return (
    <div
      className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${cls}`}
    >
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
