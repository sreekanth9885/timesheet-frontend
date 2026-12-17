// src/types/incidentTypes.ts
export type IncidentSeverity = "low" | "medium" | "high" | "critical";
export type IncidentPriority = "low" | "medium" | "high" | "critical";
export type IncidentStatus =
  | "open"
  | "in_progress"
  | "on_hold"
  | "resolved"
  | "closed";

export type IncidentStatusGroup = "active" | "pending_review" | "resolved";

export interface IncidentItem {
  id: number;
  incident_number: string;
  title: string;
  description?: string | null;
  root_cause?: string | null;
  resolution_action?: string | null;
  severity: IncidentSeverity;
  priority: IncidentPriority;
  status: IncidentStatus;
  target_resolution?: string | null;
  estimated_hours?: number | null;
  resolved_at?: string | null;
  project_id: number | null;
  project_code?: string | null;
  project_name?: string | null;
  department_id: number | null;
  department_name?: string | null;
  assigned_to: number | null;
  assigned_to_name?: string | null;
  created_by: number | null;
  created_by_name?: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface IncidentsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status_group?: IncidentStatusGroup | "";
  status?: IncidentStatus | "";
  severity?: IncidentSeverity | "";
  priority?: IncidentPriority | "";
  filter_type?: "" | "project" | "department";
  filter_id?: string | number;
  assigned_to?: string | number;
}

export interface IncidentsResponse {
  success: boolean;
  data: IncidentItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface IncidentStats {
  critical_count: number;
  critical_title: string | null;
  active_count: number;
  active_major: number;
  active_moderate: number;
  active_minor: number;
  active_tab_count: number;
  pending_review_count: number;
  resolved_count: number;
  avg_resolution_hours: number;
  avg_resolution_change_pct: number;
  on_time_rate_pct: number;
  on_time_met: number;
  on_time_total: number;
}

export interface IncidentStatsResponse {
  success: boolean;
  data: IncidentStats;
}

export interface CreateIncidentPayload {
  title: string;
  description?: string | null;
  severity?: IncidentSeverity;
  priority?: IncidentPriority;
  status?: IncidentStatus;
  project_id?: number | null;
  department_id?: number | null;
  target_resolution?: string | null;
  estimated_hours?: number | null;
  assigned_to?: number | null;
  root_cause?: string | null;
  resolution_action?: string | null;
}