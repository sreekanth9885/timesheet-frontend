// src/types/employeeTypes.ts
export type EmployeeStatus = "active" | "inactive" | "terminated";

export interface Employee {
  id: number;
  employee_id: string;
  first_name: string;
  last_name?: string;
  email: string;
  mobile?: string;
  department_id?: number | null;
  department_name?: string | null;
  designation?: string;
  role_id: number;
  role_name?: string;
  status: EmployeeStatus;
  reporting_manager_id?: number | null;
  joining_date?: string | null;
}

export interface EmployeeFormData {
  employee_id?: string;
  email?: string;
  password?: string;
  first_name: string;
  last_name: string;
  mobile: string;
  department_id: number | null;
  designation: string;
  role_id: number;
  reporting_manager_id?: number | null;
  joining_date?: string | null;
}

export interface EmployeeQueryParams {
  search?: string;
  department_id?: string | number;
  status?: string;
  limit?: number;
  unassigned?: boolean;
}

export interface EmployeeFilters {
  search: string;
  department_id: string;
  status: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface UpdateEmployeeStatusResponse {
  success: boolean;
  message: string;
  data: { id: number; status: EmployeeStatus };
}

/* ── Employee Profile response types ─────────────────── */

export interface EmployeeProfileEmployee {
  id: number;
  employee_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  mobile?: string | null;
  status: EmployeeStatus;
  designation: string | null;
  department_id: number | null;
  role_id: number;
  joining_date: string | null;
  profile_photo: string | null;
  reporting_manager_id: number | null;
  department_name: string | null;
  role_name: string | null;
  reporting_manager_name: string | null;
  reporting_manager_employee_id: string | null;
  reporting_manager_display: string | null;
  designation_department: string;
}

export interface EmployeeProfileSummary {
  this_month_hours: number;
  regular_hours: number;
  overtime_logged: number;
  pending_overtime_hours: number;
  assigned_projects_count: number;
  assigned_projects_names: string[];
  active_tickets_total: number;
  active_tasks_count: number;
  active_changes_count: number;
  active_incidents_count: number;
}

export interface EmployeeProject {
  id: number;
  project_code: string;
  name: string;
  status: string;
  budget_hours: number | string | null;
  allocation_percentage: number | string;
  start_date: string | null;
  end_date: string | null;
  timesheet_entries: number;
  total_hours: number | string;
}

export interface EmployeeWeeklyActivity {
  week_start: string;
  week_end: string;
  week_number: number;
  total_hours: number | string;
  overtime_hours: number | string;
  status: "draft" | "submitted" | "approved" | "rejected";
}

export interface TimesheetHistoryWeek {
  id: number;
  week_start: string;
  week_end: string;
  week_number: number;
  status: "draft" | "submitted" | "approved" | "rejected";
  notes: string | null;
  submitted_at: string | null;
  total_hours: number | string;
  regular_hours: number | string;
  overtime_hours: number | string;
}

export interface AssignedTicket {
  id: number;
  ticket_type: "TSK" | "CHG" | "INC";
  ticket_code: string;
  name: string;
  description?: string | null;
  project_id?: number | null;
  project_code?: string | null;
  project_name?: string | null;
  priority?: string | null;
  status: string;
  due_date?: string | null;
  estimated_hours?: number | string | null;
  actual_hours?: number | string | null;
  environment?: string | null;
  created_at?: string;
}

export interface AssignedTicketsData {
  total: number;
  active: number;
  completed: number;
  breakdown: { TSK: number; CHG: number; INC: number };
  tickets: AssignedTicket[];
}

export interface OvertimeRequest {
  id: number;
  date: string;
  extra_hours: number | string;
  reason: string | null;
  proof_file: string | null;
  status: "pending" | "approved" | "rejected";
  remarks: string | null;
  reviewed_at: string | null;
  created_at: string;
  reviewed_by_name: string | null;
  timesheet_summary: string | null;
}

export interface ApprovalItem {
  id: number;
  entity_type: string;
  entity_id: number;
  status: string;
  comments: string | null;
  created_at: string;
  updated_at: string;
  approver_name: string | null;
}

export interface OvertimeApprovalsData {
  overtime_requests: OvertimeRequest[];
  approvals: ApprovalItem[];
}

export interface EmployeeProfile {
  employee: EmployeeProfileEmployee;
  summary: EmployeeProfileSummary;
  projects: EmployeeProject[];
  recent_activity: EmployeeWeeklyActivity[];
  tabs: {
    overview_projects: {
      projects: EmployeeProject[];
      recent_activity: EmployeeWeeklyActivity[];
    };
    timesheet_history: TimesheetHistoryWeek[];
    assigned_tickets: AssignedTicketsData;
    overtime_approvals: OvertimeApprovalsData;
  };
}

export interface EmployeeProfileResponse {
  success: boolean;
  data: EmployeeProfile;
}
