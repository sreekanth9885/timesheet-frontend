import { type ReactNode } from "react";
import { X, Play, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { ChangeTypeBadge, RiskBadge, StatusBadge } from "./ChangeBadges";
import { fmtScheduledWindow } from "../../utils/changeUtils";
import { useUpdateChangeStatusMutation } from "../../services/changesApi";
import type { ChangeItem } from "../../types/changeTypes";

interface Props {
  change: ChangeItem;
  canAct: boolean;
  onClose: () => void;
}

export default function ViewChangeDrawer({ change, canAct, onClose }: Props) {
  const [updateStatus, { isLoading }] = useUpdateChangeStatusMutation();

  const handleTransition = async (status: "IN_PROGRESS" | "IMPLEMENTED") => {
    try {
      await updateStatus({ id: change.id, status }).unwrap();
      toast.success(
        status === "IN_PROGRESS"
          ? `${change.change_number} marked as In Progress`
          : `${change.change_number} marked as Completed`,
      );
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || "Failed to update status");
    }
  };

  const isDraft = change.status === "DRAFT";
  const isPending = change.status === "PENDING_APPROVAL";
  const isScheduled = change.status === "SCHEDULED";
  const isInProgress = change.status === "IN_PROGRESS";
  const isImplemented = change.status === "IMPLEMENTED";
  const isRejected = change.status === "REJECTED";

  const canStart = canAct && isScheduled;
  const canComplete = canAct && isInProgress;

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
                {change.change_number}
              </span>
              <StatusBadge status={change.status} />
            </div>
            <h2 className="mt-1 text-lg font-bold text-gray-900">
              {change.title}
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
          {/* Badges row */}
          <div className="flex flex-wrap gap-2">
            <ChangeTypeBadge type={change.change_type} />
            <RiskBadge risk={change.risk_level} />
            <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-bold tracking-wide text-gray-700">
              {change.priority} PRIORITY
            </span>
            <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-bold tracking-wide text-gray-700">
              {change.environment}
            </span>
          </div>

          <Section label="Business Justification">
            {change.business_justification || "—"}
          </Section>

          <Section label="Action / Execution Plan">
            {change.action_plan || "—"}
          </Section>

          <Section label="Contingency / Reversal Plan">
            {change.contingency_plan || "—"}
          </Section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Section label="Project / Department">
              {change.project_name
                ? `${change.project_code ? change.project_code + " " : ""}${change.project_name}`
                : change.department_name || "—"}
            </Section>
            <Section label="Estimated Hours">
              {change.estimated_hours
                ? `${Number(change.estimated_hours).toFixed(2)} hrs`
                : "—"}
            </Section>
            <Section label="Scheduled Start">
              {fmtScheduledWindow(change.scheduled_start, null) || "—"}
            </Section>
            <Section label="Scheduled End">
              {fmtScheduledWindow(change.scheduled_end, null) || "—"}
            </Section>
            <Section label="Assigned By">
              {change.assigned_by_name || "—"}
            </Section>
            <Section label="Assigned To">
              {change.assigned_to_name || "—"}
            </Section>
            <Section label="Approver">
              {change.approver_name || "System Auto"}
            </Section>
            <Section label="Current Status">
              <StatusBadge status={change.status} />
            </Section>
          </div>

          {isDraft && (
            <InfoBanner>
              This change is still in <strong>DRAFT</strong>. Submit it for CAB
              approval from the edit modal.
            </InfoBanner>
          )}
          {isPending && (
            <InfoBanner>
              Awaiting CAB approval. No action is required from the assignee
              yet.
            </InfoBanner>
          )}
          {isRejected && (
            <InfoBanner tone="rose">
              This change was rejected. Contact the approver if you want to
              re-submit.
            </InfoBanner>
          )}
          {isImplemented && (
            <InfoBanner tone="emerald">
              Implementation complete. No further action required.
            </InfoBanner>
          )}
        </div>

        {/* Footer with status actions */}
        {(canStart || canComplete) && (
          <div className="flex justify-end gap-2 border-t border-gray-200 bg-gray-50/50 p-5">
            {canStart && (
              <button
                type="button"
                onClick={() => handleTransition("IN_PROGRESS")}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Play size={15} />
                )}
                Start Implementation
              </button>
            )}
            {canComplete && (
              <button
                type="button"
                onClick={() => handleTransition("IMPLEMENTED")}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={15} />
                )}
                Mark as Completed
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
  tone?: "gray" | "emerald" | "rose";
}) {
  const cls =
    tone === "emerald"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : tone === "rose"
        ? "border-rose-200 bg-rose-50 text-rose-700"
        : "border-amber-200 bg-amber-50 text-amber-700";
  return (
    <div
      className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${cls}`}
    >
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
