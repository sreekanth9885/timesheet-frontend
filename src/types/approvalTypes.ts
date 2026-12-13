// src/types/approvalTypes.ts
export type ApprovalTab = "timesheets" | "tasks" | "overtime";
export type ApprovalEntityType = "timesheet" | "task" | "overtime";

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
  id: string; // composite key e.g., "12-2026-W50"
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

// 🔥 ADDED: PendingTask interface
export interface PendingTask {
  id: number;
  employee_id: number;
  first_name: string;
  last_name?: string;
  name: string; // Task title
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

export interface PendingApprovals {
  timesheets: PendingTimesheetEntry[]; // Raw data from API
  tasks: PendingTask[]; // 🔥 Updated from any[] to PendingTask[]
  overtime: PendingOvertime[];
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
