import { useState } from "react";
import toast from "react-hot-toast";

import { useSaveWeekMutation } from "../../../services/timesheetApi";
import type { GridRow } from "../../../types/timesheet.types";
import type { SaveWeekEntry } from "../../../types/timesheet";
import { formatDateKey } from "../../../utils/timesheetHelpers";

interface Props {
  rows: GridRow[];
  weekDates: Date[];
  weekStart: string; // YYYY-MM-DD (Monday)
  pendingDeleteIds: number[];
  dailyTotals: number[];
  overtimeDescriptions: string[];
  notes: string;
  refetch: () => Promise<any>;
  onSaved: () => void;
}

export const useTimesheetSave = ({
  rows,
  weekDates,
  weekStart,
  pendingDeleteIds,
  dailyTotals,
  overtimeDescriptions,
  notes,
  onSaved,
}: Props) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [saveWeek] = useSaveWeekMutation();

  const save = async (submit = false) => {
    if (isProcessing) return;

    const totalHours = dailyTotals.reduce((sum, value) => sum + value, 0);

    if (submit && totalHours === 0) {
      toast.error("Please enter your working hours");
      return;
    }

    if (submit) {
      const missingOvertime = dailyTotals.some(
        (hours, index) => hours > 8 && !overtimeDescriptions[index]?.trim(),
      );
      if (missingOvertime) {
        toast.error(
          "Please provide overtime descriptions for all days exceeding 8 hours",
        );
        return;
      }
    }

    const invalidRows = rows.filter(
      (row) =>
        row.hours.some((hours) => hours > 0) &&
        (!row.projectId || row.projectId <= 0),
    );
    if (invalidRows.length > 0) {
      toast.error(
        "Please select a valid project for every row containing hours",
      );
      return;
    }

    /* ── build the bulk payload ── */
    const entries: SaveWeekEntry[] = [];
    const clearedIds: number[] = [];

    for (const row of rows) {
      for (let day = 0; day < 7; day++) {
        const hours = Number(row.hours[day]) || 0;
        const existingId = row.entryIds[day];

        if (hours === 0) {
          if (existingId) clearedIds.push(existingId);
          continue;
        }

        const date = formatDateKey(weekDates[day]);
        const description =
          (dailyTotals[day] > 8 && overtimeDescriptions[day].trim()) ||
          row.description[day] ||
          "Timesheet entry";

        entries.push({
          id: existingId ?? undefined,
          date,
          project_id: row.projectId!,
          task_id: row.taskId,
          type: row.type,
          hours,
          description,
        });
      }
    }

    try {
      setIsProcessing(true);

      await saveWeek({
        week_start: weekStart,
        entries,
        delete_ids: [...new Set([...pendingDeleteIds, ...clearedIds])],
        notes,
        submit,
      }).unwrap();

      toast.success(
        submit
          ? "Timesheet submitted successfully!"
          : "Draft saved successfully!",
      );

      onSaved();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save timesheet");
    } finally {
      setIsProcessing(false);
    }
  };

  return { save, isProcessing };
};
