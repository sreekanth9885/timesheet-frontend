// src/config/approvalTabs.ts
import type { ReactNode } from "react";
import type {
  ApprovalEntityType,
  ApprovalTab,
} from "../types/approvalTypes";
import {
  ChangeTypeBadge,
  RiskBadge,
} from "../components/changes/ChangeBadges";
import { fmtScheduledWindow } from "../utils/changeUtils";

export interface ColumnDef {
  key: string;
  label: string;
  render: (row: any) => ReactNode;
}

interface TabConfig {
  label: string;
  entity_type: ApprovalEntityType;
  columns: ColumnDef[];
}

export const TABS: Record<ApprovalTab, TabConfig> = {
  timesheets: {
    label: "Timesheets",
    entity_type: "timesheet",
    columns: [], // custom UI in ApprovalTable — unused
  },

  tasks: {
    label: "Tasks",
    entity_type: "task",
    columns: [
      {
        key: "employee",
        label: "Employee",
        render: (r) => (
          <span className="font-medium text-gray-900">
            {r.first_name} {r.last_name ?? ""}
          </span>
        ),
      },
      {
        key: "name",
        label: "Task",
        render: (r) => (
          <div>
            <div className="font-medium text-gray-900">{r.name}</div>
            {r.project_name && (
              <div className="text-xs text-gray-500">{r.project_name}</div>
            )}
          </div>
        ),
      },
      {
        key: "estimated_hours",
        label: "Estimated Hours",
        render: (r) => (
          <span className="text-gray-700">
            {r.estimated_hours != null ? `${r.estimated_hours} hrs` : "—"}
          </span>
        ),
      },
    ],
  },

  overtime: {
    label: "Overtime",
    entity_type: "overtime",
    columns: [
      {
        key: "employee",
        label: "Employee",
        render: (r) => (
          <span className="font-medium text-gray-900">
            {r.first_name} {r.last_name ?? ""}
          </span>
        ),
      },
      {
        key: "date",
        label: "Date",
        render: (r) => <span className="text-gray-700">{r.date ?? "—"}</span>,
      },
      {
        key: "extra_hours",
        label: "Extra Hours",
        render: (r) => (
          <span className="text-gray-700">{r.extra_hours ?? "—"} hrs</span>
        ),
      },
      {
        key: "reason",
        label: "Reason",
        render: (r) => (
          <span className="text-gray-700 line-clamp-2">{r.reason ?? "—"}</span>
        ),
      },
    ],
  },

  changes: {
    label: "Changes",
    entity_type: "change",
    columns: [
      {
        key: "change_number",
        label: "Change ID",
        render: (r) => (
          <span className="font-semibold text-gray-900 whitespace-nowrap">
            {r.change_number}
          </span>
        ),
      },
      {
        key: "type",
        label: "Type",
        render: (r) => <ChangeTypeBadge type={r.change_type} />,
      },
      {
        key: "title",
        label: "Title & Justification",
        render: (r) => (
          <div className="max-w-xs">
            <div className="font-medium text-gray-900 line-clamp-1">
              {r.title}
            </div>
            <div className="text-xs text-gray-500 line-clamp-1">
              {r.business_justification || r.description || "—"}
            </div>
          </div>
        ),
      },
      {
        key: "risk",
        label: "Risk",
        render: (r) => <RiskBadge risk={r.risk_level} />,
      },
      {
        key: "project",
        label: "Project",
        render: (r) => (
          <span className="text-gray-700">
            {r.project_code ? `${r.project_code} - ` : ""}
            {r.project_name || "—"}
          </span>
        ),
      },
      {
        key: "assigned_by",
        label: "Assigned By",
        render: (r) => (
          <span className="text-gray-700 whitespace-nowrap">
            {r.assigned_by_name || "—"}
          </span>
        ),
      },
      {
        key: "assigned_to",
        label: "Assigned To",
        render: (r) => (
          <span className="text-gray-700 whitespace-nowrap">
            {r.assigned_to_name || "—"}
          </span>
        ),
      },
      {
        key: "scheduled",
        label: "Scheduled Window",
        render: (r) => (
          <span className="text-gray-700 whitespace-nowrap">
            {fmtScheduledWindow(
              r.scheduled_start || r.deployment_window,
              r.scheduled_end,
            )}
          </span>
        ),
      },
    ],
  },
};