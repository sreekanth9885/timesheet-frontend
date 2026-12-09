export type TimesheetType = "Billable" | "Non-Billable";

export interface GridRow {
  id: string;
  projectId: number | null;
  taskId: number | null;
  type: TimesheetType;
  hours: number[];
  entryIds: (number | null)[];
  description: string[];
  isDefault?: boolean;
}

export interface OvertimeState {
  row: number;
  col: number;
}

export interface TimesheetProject {
  id: number;
  name: string;
  description?: string;
}

export interface TimesheetTask {
  id: number;
  name: string;
  project_id: number;
}
