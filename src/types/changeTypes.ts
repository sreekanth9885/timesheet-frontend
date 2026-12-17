export type ChangeEnvironment = "PRODUCTION" | "STAGING" | "DEVELOPMENT" | "QA";

export type ChangeApprovalStatus =
  | "DRAFT"
  | "PENDING CAB"
  | "APPROVED"
  | "DEPLOYED"
  | "REJECTED";

export type ChangeType = "STANDARD" | "NORMAL" | "EMERGENCY";
export type ChangePriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ChangeRisk = ChangePriority;

export type ChangeDisplayStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "IMPLEMENTED"
  | "REJECTED";

export interface ChangeItem {
  id: number;
  change_number: string;
  title: string;
  description?: string | null;
  change_type: ChangeType;
  priority: ChangePriority;
  risk_level: ChangeRisk;
  environment: ChangeEnvironment;
  approval_status: ChangeApprovalStatus;
  status: ChangeDisplayStatus;
  deployment_window: string;
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  estimated_hours?: number | null;
  business_justification?: string | null;
  action_plan?: string | null;
  contingency_plan?: string | null;
  project_id: number | null;
  project_code?: string | null;
  project_name?: string | null;
  department_id: number | null;
  department_name?: string | null;
  linked_task_id: number | null;
  linked_task_code?: string | null;
  linked_task_name?: string | null;
  assigned_to?: number | null;
  assigned_to_name?: string | null;
  assigned_by_id?: number | null;
  assigned_by_name?: string | null;
  approver_id?: number | null;
  approver_name?: string | null;
  created_by?: number | null;
}

export interface ChangesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  filter_type?: "" | "project" | "department";
  filter_id?: string | number;
  environment?: string;
  status?: string;
  status_group?: "" | "pending" | "scheduled" | "implemented" | "rejected";
  change_type?: string;
  risk_level?: string;
  priority?: string;
}

export interface ChangesResponse {
  success: boolean;
  data: ChangeItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ChangeStats {
  total: number;
  pending: number;
  scheduled: number;
  implemented: number;
  rejected: number;
  urgent_active: number;
  completion_success_rate: number;
}

export interface ChangeStatsResponse {
  success: boolean;
  data: ChangeStats;
}

export interface CreateChangePayload {
  title: string;
  description?: string | null;
  project_id?: number | null;
  department_id?: number | null;
  environment?: ChangeEnvironment;
  linked_task_id?: number | null;
  approval_status?: ChangeApprovalStatus;
  deployment_window?: string | null;
  change_type: ChangeType;
  priority: ChangePriority;
  risk_level: ChangeRisk;
  approver_id?: number | null;
  assigned_by_id?: number | null;
  assigned_to?: number | null;
  scheduled_start?: string | null;
  scheduled_end?: string | null;
  estimated_hours?: number | null;
  business_justification?: string | null;
  action_plan?: string | null;
  contingency_plan?: string | null;
}