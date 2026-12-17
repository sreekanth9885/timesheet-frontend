// src/components/incidents/IncidentBadges.tsx
import type {
  IncidentSeverity,
  IncidentStatus,
} from "../../types/incidentTypes";
import { severityDisplay, statusDisplay } from "../../utils/incidentUtils";

const severityStyles: Record<IncidentSeverity, string> = {
  critical: "border-rose-300 bg-rose-50 text-rose-700",
  high: "border-orange-300 bg-orange-50 text-orange-700",
  medium: "border-amber-300 bg-amber-50 text-amber-700",
  low: "border-gray-300 bg-gray-50 text-gray-600",
};

const statusStyles: Record<IncidentStatus, string> = {
  open: "border-rose-300 bg-rose-50 text-rose-700",
  in_progress: "border-blue-300 bg-blue-50 text-blue-700",
  on_hold: "border-amber-300 bg-amber-50 text-amber-700",
  resolved: "border-emerald-300 bg-emerald-50 text-emerald-700",
  closed: "border-gray-300 bg-gray-50 text-gray-600",
};

export function SeverityBadge({ severity }: { severity: IncidentSeverity }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap ${severityStyles[severity]}`}
    >
      {severityDisplay[severity]}
    </span>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap ${statusStyles[status]}`}
    >
      {statusDisplay[status]}
    </span>
  );
}