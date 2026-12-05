// src/pages/Timesheets.tsx
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import DateRangeFilter from "../components/common/DateRangeFilter";
import TimesheetStats from "../components/timesheets/TimesheetStats";
import WeeklySummary from "../components/timesheets/WeeklySummary";
import TimesheetEntriesTable from "../components/timesheets/TimesheetEntriesTable";
import TimesheetEntryModal from "../components/timesheets/TimesheetEntryModal";

import type { TimesheetEntry } from "../types/timesheet";
import {
  useDeleteTimesheetMutation,
  useGetMyEntriesQuery,
  useGetMyWeekTimesheetsQuery,
  useSubmitTimesheetMutation,
} from "../services/timesheetApi";
import {
  formatDisplayDate,
  getTodayISO,
  getWeekStartISO,
  toDateKey,
} from "../utils/date";
import { useGetSettingsQuery } from "../services/settingsApi";
const Timesheets = () => {
  const today = getTodayISO();

  // ---- Date range & selection state ----
  const [rangeStart, setRangeStart] = useState(getWeekStartISO(today));
  const [rangeEnd, setRangeEnd] = useState(today);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // ---- Pagination + modal ----
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimesheetEntry | null>(null);

  // ---- Queries ----
  const { data: rangeEntries = [], isLoading } = useGetMyEntriesQuery({
    start_date: rangeStart,
    end_date: rangeEnd,
  });

  // Anchor the weekly panel to the selected day (or range start)
  const weekAnchor = selectedDate || rangeStart;
  const { data: weekEntries = [] } = useGetMyWeekTimesheetsQuery({
    date: weekAnchor,
  });

  // ---- Mutations ----
  const [deleteTimesheet] = useDeleteTimesheetMutation();
  const [submitTimesheet] = useSubmitTimesheetMutation();

  // ---- Derived rows (filter by selected day if any) ----
  const displayEntries = useMemo(() => {
    if (!selectedDate) return rangeEntries;
    return rangeEntries.filter((e) => toDateKey(e.date) === selectedDate);
  }, [rangeEntries, selectedDate]);

  const totalHours = useMemo(
    () => displayEntries.reduce((a, b) => a + Number(b.total_hours || 0), 0),
    [displayEntries],
  );

  const draftEntries = useMemo(
    () => displayEntries.filter((e) => e.status === "draft"),
    [displayEntries],
  );
  const { data: settings } = useGetSettingsQuery();

  // Fall back to 8 only if settings haven't loaded yet or the key is missing.
  const targetHours = useMemo(() => {
    const raw = settings?.working_hours_per_day;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 8;
  }, [settings]);
  // ---- Handlers ----
  const handleRangeChange = (start: string, end: string) => {
    setSelectedDate(null);
    setRangeStart(start);
    setRangeEnd(end);
    setPage(1);
  };

  const handleDayClick = (iso: string) => {
    if (selectedDate === iso) {
      // Toggle off → revert to default week view
      setSelectedDate(null);
      setRangeStart(getWeekStartISO(today));
      setRangeEnd(today);
    } else {
      setSelectedDate(iso);
      setRangeStart(iso);
      setRangeEnd(iso);
    }
    setPage(1);
  };

  const handleAdd = () => {
    setEditingEntry(null);
    setModalOpen(true);
  };

  const handleEdit = (entry: TimesheetEntry) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this draft time entry?")) return;
    try {
      await deleteTimesheet(id).unwrap();
      toast.success("Draft entry removed");
    } catch (err: any) {
      toast.error(err?.data?.message || "Deletion failed");
    }
  };

  const handleSubmitForApproval = async () => {
    if (!draftEntries.length) return;
    try {
      await Promise.all(
        draftEntries.map((entry) => submitTimesheet(entry.id).unwrap()),
      );
      toast.success("Timesheet submitted for manager approval!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit timesheets");
    }
  };

  // ---- Header subtitle ----
  const subtitle = selectedDate
    ? `Showing: ${formatDisplayDate(selectedDate)}`
    : `Range: ${formatDisplayDate(rangeStart)} → ${formatDisplayDate(rangeEnd)}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Timesheets & Time Tracking
          </h1>
          <p className="text-sm font-semibold text-gray-600 mt-1">{subtitle}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSubmitForApproval}
            disabled={!draftEntries.length}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Submit for Approval ({draftEntries.length})
          </button>
          <button
            onClick={handleAdd}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" /> Log Time
          </button>
        </div>
      </div>

      {/* Date range filter */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <DateRangeFilter
          startDate={rangeStart}
          endDate={rangeEnd}
          onChange={handleRangeChange}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-6">
        <div className="space-y-6">
          <TimesheetStats
            totalHours={totalHours}
            target={targetHours}
            label={selectedDate ? "Selected Day Hours" : "Total Logged Hours"}
            dateLabel={
              selectedDate ? formatDisplayDate(selectedDate) : undefined
            }
          />

          <TimesheetEntriesTable
            entries={displayEntries}
            isLoading={isLoading}
            page={page}
            pageSize={pageSize}
            onPageChange={(p, size) => {
              setPage(p);
              if (size) setPageSize(size);
            }}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>

        <div>
          <WeeklySummary
            weekEntries={weekEntries}
            selectedDate={selectedDate}
            onDayClick={handleDayClick}
          />
        </div>
      </div>

      <TimesheetEntryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        entry={editingEntry}
      />
    </div>
  );
};

export default Timesheets;
