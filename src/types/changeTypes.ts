export type ChangeEnvironment = "PRODUCTION" | "STAGING" | "DEVELOPMENT" | "QA";

export type ChangeApprovalStatus =
  | "DRAFT"
  | "PENDING CAB"
  | "APPROVED"
  | "DEPLOYED"
  | "REJECTED";

export interface ChangeItem {
  id: number;
  change_number: string;
  title: string;
  description?: string | null;
  environment: ChangeEnvironment;
  approval_status: ChangeApprovalStatus;
  deployment_window: string;
  project_id: number | null;
  project_code?: string | null;
  project_name?: string | null;
  department_id: number | null;
  department_name?: string | null;
  linked_task_id: number | null;
  linked_task_code?: string | null;
  linked_task_name?: string | null;
}

export interface ChangesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  filter_type?: "" | "project" | "department";
  filter_id?: string | number;
  environment?: string;
  status?: string;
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
