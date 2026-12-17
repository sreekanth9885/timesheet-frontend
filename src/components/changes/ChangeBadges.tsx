import type {
  ChangeDisplayStatus,
  ChangeRisk,
  ChangeType,
} from "../../types/changeTypes";

const typeStyles: Record<ChangeType, string> = {
  NORMAL: "bg-violet-50 text-violet-700 border-violet-200",
  EMERGENCY: "bg-rose-50 text-rose-700 border-rose-200",
  STANDARD: "bg-teal-50 text-teal-700 border-teal-200",
};

const riskStyles: Record<ChangeRisk, string> = {
  LOW: "bg-emerald-50 text-emerald-700 border-emerald-200",
  MEDIUM: "bg-sky-50 text-sky-700 border-sky-200",
  HIGH: "bg-orange-50 text-orange-700 border-orange-200",
  CRITICAL: "bg-rose-50 text-rose-700 border-rose-200",
};

const statusStyles: Record<ChangeDisplayStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700 border-gray-200",
  PENDING_APPROVAL: "bg-amber-50 text-amber-700 border-amber-200",
  SCHEDULED: "bg-violet-50 text-violet-700 border-violet-200",
  IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-200",
  IMPLEMENTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

const statusLabels: Record<ChangeDisplayStatus, string> = {
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING APPROVAL",
  SCHEDULED: "SCHEDULED",
  IN_PROGRESS: "IN PROGRESS",
  IMPLEMENTED: "IMPLEMENTED",
  REJECTED: "REJECTED",
};

export function ChangeTypeBadge({ type }: { type: ChangeType }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${typeStyles[type]}`}
    >
      {type}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: ChangeRisk }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${riskStyles[risk]}`}
    >
      {risk} RISK
    </span>
  );
}

export function StatusBadge({ status }: { status: ChangeDisplayStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide ${statusStyles[status]}`}
    >
      {statusLabels[status] ?? status}
    </span>
  );
}