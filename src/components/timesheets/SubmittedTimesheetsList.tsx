import { useState, useMemo } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import {
  format,
  parseISO,
  startOfWeek,
  endOfWeek,
  getWeek,
  subMonths,
} from "date-fns";
import { useGetMyEntriesQuery } from "../../services/timesheetApi";

// ── Types ─────────────────────────────────────────────────────────────
interface GroupedRecord {
  id: string;
  weekRange: string;
  weekNumber: number;
  projects: string[];
  regularHrs: number;
  overtimeHrs: number;
  totalHrs: number;
  regularStatus: "approved" | "pending" | "rejected" | "draft";
  overtimeStatus?: "approved" | "pending" | "rejected" | "draft" | null;
  submittedDate: string;
}

// ── Badge Helper ──────────────────────────────────────────────────────
const StatusBadge = ({ type, status }: { type: string; status: string }) => {
  const isApproved = status === "approved";
  const isPending = status === "pending" || status === "submitted";
  const isRejected = status === "rejected";

  const label = isPending ? "Pending" : status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border ${
        isApproved
          ? "bg-green-50 text-green-700 border-green-200"
          : isPending
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : isRejected
              ? "bg-red-50 text-red-700 border-red-200"
              : "bg-gray-50 text-gray-600 border-gray-200"
      }`}
    >
      <span>{type}:</span>
      <span className="capitalize">{label}</span>
    </span>
  );
};

// ── Component ─────────────────────────────────────────────────────────
export function SubmittedTimesheetsList() {
  const [statusFilter, setStatusFilter] = useState("All Statuses");

  const { data: entries, isLoading } = useGetMyEntriesQuery({
    start_date: format(subMonths(new Date(), 6), "yyyy-MM-dd"),
    end_date: format(new Date(), "yyyy-MM-dd"),
  });

  // Group flat daily entries into Weekly aggregated records
  const groupedData = useMemo(() => {
    if (!entries || entries.length === 0) return [];

    const groups: Record<string, any> = {};

    entries.forEach((entry) => {
      if (!entry.date) return;

      const date = parseISO(entry.date);
      const start = startOfWeek(date, { weekStartsOn: 1 });
      const weekKey = format(start, "yyyy-MM-dd");

      if (!groups[weekKey]) {
        const end = endOfWeek(date, { weekStartsOn: 1 });
        groups[weekKey] = {
          id: weekKey,
          weekStart: start,
          weekEnd: end,
          weekNumber: getWeek(date),
          projects: new Set<string>(),
          regularHrs: 0,
          overtimeHrs: 0,
          totalHrs: 0,
          statuses: [] as string[],
          otStatuses: [] as string[],
          latestUpdateTimestamp: 0, // Use for Submitted Date
        };
      }

      const group = groups[weekKey];

      const pName =
        (entry as any).project_name || `Project ${entry.project_id}`;
      group.projects.add(pName);

      group.regularHrs += Number(entry.regular_hours || 0);
      group.overtimeHrs += Number(entry.overtime_hours || 0);
      group.totalHrs += Number(entry.total_hours || 0);
      group.statuses.push(entry.status || "draft");

      if (Number(entry.overtime_hours) > 0) {
        group.otStatuses.push(entry.status || "draft");
      }

      // 🔥 FIX: Use the actual updated_at timestamp from the database
      // SQL dates usually come as "2026-12-13 19:40:22", we replace space with T for valid ISO parsing
      if ((entry as any).updated_at) {
        const updateTime = new Date(
          (entry as any).updated_at.replace(" ", "T"),
        ).getTime();
        if (updateTime > group.latestUpdateTimestamp) {
          group.latestUpdateTimestamp = updateTime;
        }
      }
    });

    return Object.values(groups)
      .map((g: any): GroupedRecord => {
        let regStatus: GroupedRecord["regularStatus"] = "draft";
        if (g.statuses.every((s: string) => s === "approved"))
          regStatus = "approved";
        else if (g.statuses.some((s: string) => s === "rejected"))
          regStatus = "rejected";
        else if (
          g.statuses.some((s: string) => s === "submitted" || s === "pending")
        )
          regStatus = "pending";

        let otStatus: GroupedRecord["overtimeStatus"] = null;
        if (g.otStatuses.length > 0) {
          if (g.otStatuses.every((s: string) => s === "approved"))
            otStatus = "approved";
          else if (g.otStatuses.some((s: string) => s === "rejected"))
            otStatus = "rejected";
          else if (
            g.otStatuses.some(
              (s: string) => s === "submitted" || s === "pending",
            )
          )
            otStatus = "pending";
          else otStatus = "draft";
        }

        return {
          id: g.id,
          weekRange: `${format(g.weekStart, "MMM d")} – ${format(g.weekEnd, "MMM d, yyyy")}`,
          weekNumber: g.weekNumber,
          projects: Array.from(g.projects),
          regularHrs: g.regularHrs,
          overtimeHrs: g.overtimeHrs,
          totalHrs: g.totalHrs,
          regularStatus: regStatus,
          overtimeStatus: otStatus,
          // Format the actual submitted/updated date
          submittedDate: g.latestUpdateTimestamp
            ? format(new Date(g.latestUpdateTimestamp), "MMM d, yyyy")
            : "N/A",
        };
      })
      .sort((a, b) => b.id.localeCompare(a.id)); // Sort newest first
  }, [entries]);

  // Apply UI Status Filter
  const filteredData = useMemo(() => {
    return groupedData.filter((record) => {
      if (statusFilter === "All Statuses") return true;
      if (statusFilter === "Approved")
        return record.regularStatus === "approved";
      if (statusFilter === "Pending") return record.regularStatus === "pending";
      if (statusFilter === "Rejected")
        return record.regularStatus === "rejected";
      if (statusFilter === "Draft") return record.regularStatus === "draft";
      return true;
    });
  }, [groupedData, statusFilter]);

  if (isLoading) {
    return (
      <div className="mt-8 flex justify-center items-center py-12 bg-white border border-gray-200 rounded-xl shadow-sm">
        <Loader2 className="w-5 h-5 text-blue-600 animate-spin mr-2" />
        <span className="text-gray-500 text-sm">
          Loading timesheet history...
        </span>
      </div>
    );
  }

  return (
    <section className="mt-8 bg-white border border-[#e3dff1] rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Submitted Timesheets
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Sorted by latest week first
          </p>
        </div>

        {/* Filter Dropdown */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none bg-white border border-gray-300 text-gray-700 py-2 pl-4 pr-10 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#14176E]/20 focus:border-[#14176E] cursor-pointer"
          >
            <option>All Statuses</option>
            <option>Approved</option>
            <option>Pending</option>
            <option>Rejected</option>
            <option>Draft</option>
          </select>
          <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Week Period
              </th>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Projects Logged
              </th>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Regular Hrs
              </th>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Overtime Hrs
              </th>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Total Hrs
              </th>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Approval Status
              </th>
              <th className="text-left px-6 py-3 whitespace-nowrap">
                Submitted Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredData.map((record) => (
              <tr
                key={record.id}
                className="hover:bg-gray-50/50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-medium text-gray-900">
                    {record.weekRange}
                  </span>
                  <span className="text-gray-500 ml-1">
                    (Week {record.weekNumber})
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-700 whitespace-nowrap">
                  {record.projects.join(", ")}
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {record.regularHrs.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {record.overtimeHrs.toFixed(2)}
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">
                  {record.totalHrs.toFixed(2)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge type="Regular" status={record.regularStatus} />
                    {record.overtimeStatus && (
                      <StatusBadge type="OT" status={record.overtimeStatus} />
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                  {record.submittedDate}
                </td>
              </tr>
            ))}
            {filteredData.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  No timesheets found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
