import { useEffect, useMemo, useState } from "react";

import { useGetMyWeekTimesheetsQuery } from "../../../services/timesheetApi";
import { useGetProjectsQuery } from "../../../services/projectsApi";
import { useGetTasksQuery } from "../../../services/tasksApi";
import { createEmptyRow, formatDateKey } from "../../../utils/timesheetHelpers";
import type {
  GridRow,
  TimesheetProject,
  TimesheetTask,
} from "../../../types/timesheet.types";

export const useTimesheetData = (currentWeekStart: Date) => {
  const weekDateStr = formatDateKey(currentWeekStart);

  const { data, isLoading, refetch } = useGetMyWeekTimesheetsQuery({
    date: weekDateStr,
  });

  const weekEntries = data?.entries ?? [];
  const meta = data?.meta;

  const { data: projects = [] } = useGetProjectsQuery();
  const { data: tasks = [] } = useGetTasksQuery({ limit: 1000 });

  const weekDates = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date(currentWeekStart);
        date.setDate(date.getDate() + index);
        return date;
      }),
    [currentWeekStart],
  );

  const [gridData, setGridData] = useState<GridRow[]>([
    createEmptyRow("Billable"),
    createEmptyRow("Non-Billable", true),
  ]);

  const [notes, setNotes] = useState("");

  // ── Overtime descriptions (indexed by day 0..6) — now persisted ──
  const [overtimeDescriptions, setOvertimeDescriptions] = useState<string[]>(
    Array(7).fill(""),
  );

  useEffect(() => {
    if (isLoading) return;

    if (weekEntries.length === 0) {
      setGridData([
        createEmptyRow("Billable"),
        createEmptyRow("Non-Billable", true),
      ]);
      setNotes(meta?.notes ?? "");
      setOvertimeDescriptions(Array(7).fill(""));
      return;
    }

    const grouped = new Map<string, GridRow>();

    // Derive OT descriptions from saved entries (first non-default
    // description found per day). This is what makes OT descriptions
    // survive a page refresh.
    const derivedOT: string[] = Array(7).fill("");

    weekEntries.forEach((entry: any) => {
      const dateKey = String(entry.date).split("T")[0];
      const dayIndex = weekDates.findIndex((d) => formatDateKey(d) === dateKey);
      if (dayIndex === -1) return;

      if (
        entry.description &&
        entry.description !== "Timesheet entry" &&
        !derivedOT[dayIndex]
      ) {
        derivedOT[dayIndex] = entry.description;
      }

      const projectId = Number(entry.project_id);
      const taskId = entry.task_id ? Number(entry.task_id) : null;
      const type = entry.type === "Non-Billable" ? "Non-Billable" : "Billable";

      const key = `${projectId}-${taskId ?? "none"}-${type}`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          id:
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `row-${Math.random().toString(36).slice(2)}-${Date.now()}`,
          projectId,
          taskId,
          type,
          hours: Array(7).fill(0),
          entryIds: Array(7).fill(null),
          description: Array(7).fill(""),
        });
      }

      const row = grouped.get(key)!;
      row.hours[dayIndex] =
        Number(row.hours[dayIndex] || 0) + (Number(entry.total_hours) || 0);
      row.entryIds[dayIndex] = entry.id;
      row.description[dayIndex] = entry.description || "";
    });

    const loadedRows = Array.from(grouped.values());

    if (!loadedRows.some((row) => row.type === "Non-Billable")) {
      loadedRows.push(createEmptyRow("Non-Billable", true));
    } else {
      const nonBillable = loadedRows.find((row) => row.type === "Non-Billable");
      if (nonBillable) nonBillable.isDefault = true;
    }

    setGridData(loadedRows);
    setNotes(meta?.notes ?? "");
    setOvertimeDescriptions(derivedOT);
  }, [weekEntries, weekDates, isLoading, meta?.notes]);

  const typedProjects = projects as TimesheetProject[];
  const typedTasks = tasks as TimesheetTask[];

  return {
    weekEntries,
    weekDates,
    weekDateStr,
    weekStatus: (meta?.week_status ?? "draft") as
      | "draft"
      | "submitted"
      | "approved"
      | "rejected",
    projects: typedProjects,
    tasks: typedTasks,
    gridData,
    setGridData,
    notes,
    setNotes,
    overtimeDescriptions,
    setOvertimeDescriptions,
    isLoading,
    refetch,
  };
};
