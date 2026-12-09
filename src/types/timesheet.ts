// src/types/timesheet.ts
export type TimesheetStatus = "draft" | "submitted" | "approved" | "rejected";

export interface TimesheetEntry {
  id: number;
  project_id: number;
  task_id: number | null;
  date: string;
  start_time: string;
  end_time: string;
  break_minutes: number;
  total_hours: number;
  regular_hours?: number;
  overtime_hours?: number;
  description: string;
  work_summary?: string;
  type?: "Billable" | "Non-Billable";
  status: TimesheetStatus;
}

export interface Project {
  id: number;
  name: string;
  project_code: string;
}

export interface CreateTimesheetDto {
  date: string;
  project_id: number;
  task_id: number | null;
  start_time: string;
  end_time: string;
  break_minutes: number;
  description: string;
  work_summary: string;
  type?: "Billable" | "Non-Billable";
}

/* ── New: bulk save payload used by the UI ── */
export interface SaveWeekEntry {
  id?: number;
  date: string; // YYYY-MM-DD
  project_id: number;
  task_id?: number | null;
  type: "Billable" | "Non-Billable";
  hours: number;
  description?: string;
}

export interface SaveWeekPayload {
  week_start: string; // Monday, YYYY-MM-DD
  entries: SaveWeekEntry[];
  delete_ids?: number[];
  notes?: string;
  submit?: boolean;
}

export interface WeekMeta {
  week_start: string;
  week_end: string;
  notes: string;
  week_status: TimesheetStatus;
  submitted_at: string | null;
}

/* Generic API wrapper matching your backend response shape */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: any;
}
