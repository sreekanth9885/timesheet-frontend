import { format, startOfWeek, endOfWeek, getWeek, parseISO } from "date-fns";
import type {
  GroupedTimesheet,
  PendingTimesheetEntry,
} from "../types/approvalTypes";

export function groupTimesheetsByWeek(
  entries: PendingTimesheetEntry[],
): GroupedTimesheet[] {
  const groups: Record<string, GroupedTimesheet> = {};

  entries.forEach((entry) => {
    const entryDate = parseISO(entry.date);
    const weekNum = getWeek(entryDate);
    const year = format(entryDate, "yyyy");
    const key = `${entry.employee_id}-${year}-W${weekNum}`;

    if (!groups[key]) {
      const start = startOfWeek(entryDate, { weekStartsOn: 1 });
      const end = endOfWeek(entryDate, { weekStartsOn: 1 });

      groups[key] = {
        id: key,
        employee_id: entry.employee_id,
        first_name: entry.first_name,
        last_name: entry.last_name,
        weekNumber: `Week ${weekNum}`,
        weekRange: `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`,
        total_hours: 0,
        regular_hours: 0,
        overtime_hours: 0,
        projects: [],
        entries: [],
      };
    }

    const group = groups[key];
    group.total_hours += Number(entry.total_hours);
    group.regular_hours += Number(entry.regular_hours);
    group.overtime_hours += Number(entry.overtime_hours);

    if (!group.projects.includes(entry.project_name)) {
      group.projects.push(entry.project_name);
    }
    group.entries.push(entry);
  });

  return Object.values(groups).sort((a, b) =>
    b.weekNumber.localeCompare(a.weekNumber),
  );
}
