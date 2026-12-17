// src/utils/incidentUtils.ts
import type { IncidentStatus } from "../types/incidentTypes";

export const formatReportedAt = (dt: string): string => {
  if (!dt) return "—";
  const d = new Date(dt.includes("T") ? dt : dt.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return dt;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  const timeStr = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (diffDays === 0) return `Today, ${timeStr}`;
  if (diffDays === -1) return `Yesterday, ${timeStr}`;

  const dateStr = d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
  return `${dateStr}, ${timeStr}`;
};

export type TargetColor = "normal" | "warn" | "danger" | "muted";

export const formatTargetBy = (
  targetResolution: string | null | undefined,
  status: IncidentStatus,
): { label: string; color: TargetColor } => {
  if (status === "resolved") return { label: "Resolved", color: "normal" };
  if (status === "closed") return { label: "Closed", color: "muted" };

  if (!targetResolution) return { label: "—", color: "muted" };

  const target = new Date(
    targetResolution.includes("T")
      ? targetResolution
      : targetResolution.replace(" ", "T"),
  );
  if (Number.isNaN(target.getTime())) return { label: "—", color: "muted" };

  const diffMs = target.getTime() - Date.now();

  if (diffMs < 0) {
    const overdue = Math.abs(diffMs);
    const h = Math.floor(overdue / (1000 * 60 * 60));
    const m = Math.floor((overdue / (1000 * 60)) % 60);
    if (h > 0) return { label: `${h}h ${m}m overdue`, color: "danger" };
    return { label: `${m}m overdue`, color: "danger" };
  }

  const h = Math.floor(diffMs / (1000 * 60 * 60));
  const m = Math.floor((diffMs / (1000 * 60)) % 60);

  if (h >= 24) return { label: "Within Target", color: "normal" };
  if (h === 0 && m < 30) return { label: `${m}m remaining`, color: "danger" };
  if (h === 0) return { label: `${m}m remaining`, color: "warn" };
  return { label: `${h}h ${m}m remaining`, color: "normal" };
};

export const targetColorClass: Record<TargetColor, string> = {
  normal: "text-gray-700",
  warn: "text-amber-600",
  danger: "text-rose-600 font-medium",
  muted: "text-gray-400",
};

/* DB severity → display label */
export const severityDisplay: Record<
  "low" | "medium" | "high" | "critical",
  string
> = {
  critical: "SEV 1 - CRITICAL",
  high: "SEV 2 - MAJOR",
  medium: "SEV 3 - MODERATE",
  low: "SEV 4 - MINOR",
};

/* Modal option labels */
export const severityOptions = [
  { value: "critical", label: "Sev 1 - Critical" },
  { value: "high", label: "Sev 2 - Major" },
  { value: "medium", label: "Sev 3 - Moderate" },
  { value: "low", label: "Sev 4 - Minor" },
] as const;

export const statusDisplay: Record<IncidentStatus, string> = {
  open: "OPEN",
  in_progress: "IN PROGRESS",
  on_hold: "ON HOLD",
  resolved: "RESOLVED",
  closed: "CLOSED",
};