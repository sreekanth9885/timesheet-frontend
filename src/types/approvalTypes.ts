// src/types/approvalTypes.ts

export type ApprovalTab = "timesheets" | "tasks" | "overtime" | "changes";

// ◀ FIX — "change" added so TABS.changes.entity_type is assignable
export type ApprovalEntityType = "timesheet" | "task" | "overtime" | "change";

export interface PendingTimesheetEntry {
  id: number;
  employee_id: number;
  date: string;
  project_id: number;
  project_name: string;
  total_hours: string;
  regular_hours: string;
  overtime_hours: string;
  is_overtime: number;
  description: string;
  work_summary: string;
  first_name: string;
  last_name?: string;
}

export interface GroupedTimesheet {
  id: string;
  employee_id: number;
  first_name: string;
  last_name?: string;
  weekNumber: string;
  weekRange: string;
  total_hours: number;
  regular_hours: number;
  overtime_hours: number;
  projects: string[];
  entries: PendingTimesheetEntry[];
}

export interface PendingTask {
  id: number;
  employee_id: number;
  first_name: string;
  last_name?: string;
  name: string;
  project_name?: string;
  estimated_hours?: number;
}

export interface PendingOvertime {
  id: number;
  employee_id: number;
  first_name: string;
  last_name?: string;
  date?: string;
  extra_hours: string;
  reason?: string;
}

// ◀ NEW — shape matches the SELECT in approvalsController.getPending
export interface PendingChange {
  id: number;
  change_number: string;
  title: string;
  description?: string | null;
  change_type: "STANDARD" | "NORMAL" | "EMERGENCY";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  risk_level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  approval_status:
    | "DRAFT"
    | "PENDING CAB"
    | "APPROVED"
    | "DEPLOYED"
    | "REJECTED";
  scheduled_start: string | null;
  scheduled_end: string | null;
  deployment_window: string;
  business_justification?: string | null;
  estimated_hours?: number | string | null;
  approver_id?: number | null;
  project_id?: number | null;
  project_code?: string | null;
  project_name?: string | null;
  assigned_to?: number | null;
  assigned_to_name?: string | null;
  assigned_by_id?: number | null;
  assigned_by_name?: string | null;
  created_by?: number | null;
}

export interface PendingApprovals {
  timesheets: PendingTimesheetEntry[];
  tasks: PendingTask[];
  overtime: PendingOvertime[];
  changes: PendingChange[];
}

export interface ApprovalDecision {
  entity_type: ApprovalEntityType;
  entity_id: number;
  comments: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}