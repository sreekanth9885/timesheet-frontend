// src/components/timesheets/TimesheetEntriesTable.tsx
import { Pencil, Trash2, Lock } from "lucide-react";
import Table, { type Column } from "../Table";
import StatusBadge from "./StatusBadge";
import type { TimesheetEntry } from "../../types/timesheet";

interface Props {
  entries: TimesheetEntry[];
  isLoading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number, size?: number) => void;
  onEdit: (entry: TimesheetEntry) => void;
  onDelete: (id: number) => void;
}

const TimesheetEntriesTable = ({
  entries,
  isLoading,
  page,
  pageSize,
  onPageChange,
  onEdit,
  onDelete,
}: Props) => {
  const columns: Column<TimesheetEntry>[] = [
    {
      key: "date",
      label: "Date",
      render: (_, row) => (
        <span className="text-sm font-medium text-gray-800">
          {row.date
            ? new Date(row.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "-"}
        </span>
      ),
    },
    {
      key: "project_id",
      label: "Project / Task",
      render: (_, row) => (
        <div>
          <div className="font-semibold text-gray-800">
            Project #{row.project_id}
          </div>
          <div className="text-xs text-gray-500">
            {row.task_id ? `Task #${row.task_id}` : "General Development"}
          </div>
        </div>
      ),
    },
    {
      key: "start_time",
      label: "Time Window",
      render: (_, row) => (
        <div>
          <div className="font-medium text-gray-800">
            {row.start_time || "-"} - {row.end_time || "-"}
          </div>
          <div className="text-xs text-gray-500">
            Break: {row.break_minutes || 0} mins
          </div>
        </div>
      ),
    },
    {
      key: "total_hours",
      label: "Total Hours",
      render: (val) => (
        <span className="font-semibold text-[15px]">
          {Number(val).toFixed(1)}h
        </span>
      ),
    },
    {
      key: "description",
      label: "Work Summary",
      render: (val) => (
        <div className="max-w-[200px] text-xs text-gray-500 truncate">
          {val || "-"}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <StatusBadge status={val} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) =>
        row.status === "approved" ? (
          <span className="text-xs font-semibold text-green-600 flex items-center gap-1">
            <Lock className="w-3 h-3" /> Locked
          </span>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(row)}
              title="Edit Entry"
              className="p-1.5 rounded-md text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
            {row.status === "draft" && (
              <button
                onClick={() => onDelete(row.id)}
                title="Delete Draft"
                className="p-1.5 rounded-md text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ),
    },
  ];

  return (
    <Table
      columns={columns}
      data={entries}
      isLoading={isLoading}
      page={page}
      pageSize={pageSize}
      total={entries.length}
      onPageChange={onPageChange}
    />
  );
};

export default TimesheetEntriesTable;
