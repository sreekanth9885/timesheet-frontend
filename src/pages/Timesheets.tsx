import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Send,
  Lock,
  PencilLine,
  XCircle,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import {
  calculateDailyTotals,
  calculateOvertime,
  createEmptyRow,
  getMonday,
} from "../utils/timesheetHelpers";
import type { OvertimeState } from "../types/timesheet.types";
import { useTimesheetData } from "../components/timesheets/hooks/useTimesheetData";
import { useTimesheetSave } from "../components/timesheets/hooks/useTimesheetSave";
import TimesheetSummary from "../components/timesheets/TimesheetSummary";
import TimesheetGrid from "../components/timesheets/TimesheetGrid";
import TimesheetDayView from "../components/timesheets/TimesheetDayView";
import OvertimeEditor from "../components/timesheets/OvertimeEditor";
import TimesheetCalendar from "../components/timesheets/TimesheetCalendar";
import { SubmittedTimesheetsList } from "../components/timesheets/SubmittedTimesheetsList";
const WEEKLY_TARGET_HOURS = 40;
type ViewMode = "week" | "day";

type DisplayStatus =
  | "draft"
  | "submitted"
  | "approved"
  | "rejected"
  | "partial";

const STATUS_META: Record<
  DisplayStatus,
  {
    label: string;
    bgClass: string;
    textClass: string;
    Icon: typeof Lock;
    footerText: string;
    footerIconClass: string;
  }
> = {
  draft: {
    label: "Draft",
    bgClass: "bg-green-100",
    textClass: "text-green-700",
    Icon: PencilLine,
    footerText: "All hours logged and ready to submit.",
    footerIconClass: "text-green-600",
  },
  submitted: {
    /* BUG_TMS_008 — communicate clearly that submitted is still editable */
    label: "Submitted · Editable",
    bgClass: "bg-blue-100",
    textClass: "text-blue-700",
    Icon: Send,
    footerText:
      "Submitted — you can still edit until your manager approves or rejects it.",
    footerIconClass: "text-blue-600",
  },
  approved: {
    label: "Approved",
    bgClass: "bg-emerald-100",
    textClass: "text-emerald-800",
    Icon: ShieldCheck,
    footerText: "This timesheet has been approved and locked.",
    footerIconClass: "text-emerald-600",
  },
  rejected: {
    label: "Rejected",
    bgClass: "bg-red-100",
    textClass: "text-red-700",
    Icon: XCircle,
    footerText:
      "This timesheet was rejected and locked. Contact your manager to reopen it.",
    footerIconClass: "text-red-600",
  },
  partial: {
    label: "Partially Submitted",
    bgClass: "bg-amber-100",
    textClass: "text-amber-800",
    Icon: AlertCircle,
    footerText: "Some entries are locked; others are still editable.",
    footerIconClass: "text-amber-600",
  },
};

const Timesheets = () => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    getMonday(new Date()),
  );

  const [viewMode, setViewMode] = useState<ViewMode>("week");

  const [selectedDay, setSelectedDay] = useState(() => {
    const today = new Date();
    const monday = getMonday(today);
    const diff = Math.floor(
      (today.getTime() - monday.getTime()) / (1000 * 60 * 60 * 24),
    );
    return diff >= 0 && diff <= 6 ? diff : 0;
  });

  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(currentWeekStart),
  );

  const [pendingDeleteIds, setPendingDeleteIds] = useState<number[]>([]);

  const [activeOvertime, setActiveOvertime] = useState<OvertimeState | null>(
    null,
  );

  const [otDescription, setOtDescription] = useState("");

  const {
    weekEntries,
    weekDates,
    weekDateStr,
    weekStatus,
    projects,
    tasks,
    gridData,
    setGridData,
    notes,
    setNotes,
    overtimeDescriptions,
    setOvertimeDescriptions,
    isLoading,
    refetch,
  } = useTimesheetData(currentWeekStart);

  useEffect(() => {
    setCalendarMonth(new Date(currentWeekStart));
  }, [currentWeekStart]);

  /* ────────────────────────────────────────────────────────────────
     🐛 BUG_TMS_008 FIX — submitted is editable.
     Lock only on approved or rejected (at either week- or entry-level).
     ──────────────────────────────────────────────────────────────── */
  const isLocked = useMemo(() => {
    // Week-level terminal state
    if (weekStatus === "approved" || weekStatus === "rejected") return true;

    // Entry-level terminal state
    const statuses = weekEntries.map((e: any) => e.status || "draft");
    return statuses.some((s) => s === "approved" || s === "rejected");
  }, [weekEntries, weekStatus]);

  /* ────────────────────────────────────────────────────────────────
     Dynamic badge — priority: rejected > approved > submitted > partial > draft
     ──────────────────────────────────────────────────────────────── */
  const displayStatus: DisplayStatus = useMemo(() => {
    const statuses: string[] = weekEntries.map((e: any) => e.status || "draft");

    if (weekStatus === "rejected" || statuses.includes("rejected")) {
      return "rejected";
    }
    if (
      weekStatus === "approved" ||
      (statuses.length > 0 && statuses.every((s) => s === "approved"))
    ) {
      return "approved";
    }
    if (
      weekStatus === "submitted" ||
      (statuses.length > 0 && statuses.every((s) => s !== "draft"))
    ) {
      return "submitted";
    }
    if (statuses.some((s) => s !== "draft")) {
      return "partial";
    }
    return "draft";
  }, [weekEntries, weekStatus]);

  const statusMeta = STATUS_META[displayStatus];
  const isSubmitted = displayStatus === "submitted";

  const dailyTotals = useMemo(() => calculateDailyTotals(gridData), [gridData]);

  const { totalHours, regularHours, overtimeHours } = useMemo(
    () => calculateOvertime(dailyTotals),
    [dailyTotals],
  );
  // 🐛 BUG_TMS_009 — weekly target gate
  const remainingHours = Math.max(0, WEEKLY_TARGET_HOURS - totalHours);
  const meetsWeeklyTarget = totalHours >= WEEKLY_TARGET_HOURS;
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(offset).fill(null),
      ...Array.from({ length: totalDays }, (_, index) => index + 1),
    ];
  }, [calendarMonth]);

  const formatWeekRange = () => {
    const start = weekDates[0];
    const end = weekDates[6];

    return `${start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })} – ${end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  };

  const isSelectedWeekDate = (day: number) =>
    weekDates.some(
      (date) =>
        date.getDate() === day &&
        date.getMonth() === calendarMonth.getMonth() &&
        date.getFullYear() === calendarMonth.getFullYear(),
    );

  const handlePrevWeek = () => {
    const date = new Date(currentWeekStart);
    date.setDate(date.getDate() - 7);
    setCurrentWeekStart(date);
  };

  const handleNextWeek = () => {
    const date = new Date(currentWeekStart);
    date.setDate(date.getDate() + 7);
    setCurrentWeekStart(date);
  };

  const handlePrevDay = () => {
    if (selectedDay > 0) {
      setSelectedDay(selectedDay - 1);
    } else {
      const prevWeek = new Date(currentWeekStart);
      prevWeek.setDate(prevWeek.getDate() - 7);
      setCurrentWeekStart(prevWeek);
      setSelectedDay(6);
    }
  };

  const handleNextDay = () => {
    if (selectedDay < 6) {
      setSelectedDay(selectedDay + 1);
    } else {
      const nextWeek = new Date(currentWeekStart);
      nextWeek.setDate(nextWeek.getDate() + 7);
      setCurrentWeekStart(nextWeek);
      setSelectedDay(0);
    }
  };

  const handleGoToday = () => {
    const today = new Date();
    const monday = getMonday(today);
    const diff = Math.floor(
      (today.getTime() - monday.getTime()) / (1000 * 60 * 60 * 24),
    );
    setCurrentWeekStart(monday);
    setSelectedDay(diff >= 0 && diff <= 6 ? diff : 0);
  };

  const handleCalendarDateClick = (day: number) => {
    const selectedDate = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day,
    );
    const monday = getMonday(selectedDate);
    setCurrentWeekStart(monday);

    const dayIndex = Math.floor(
      (selectedDate.getTime() - monday.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (dayIndex >= 0 && dayIndex <= 6) {
      setSelectedDay(dayIndex);
    }
  };

  const changeCalendarMonth = (direction: number) => {
    setCalendarMonth(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + direction, 1),
    );
  };

  const handleAddRow = () => {
    setGridData((previous) => [...previous, createEmptyRow("Billable")]);
  };

  const handleRemoveRow = (index: number) => {
    const row = gridData[index];
    if (!row || row.isDefault) return;

    const existingIds = row.entryIds.filter((id): id is number => id !== null);

    setPendingDeleteIds((previous) => [
      ...new Set([...previous, ...existingIds]),
    ]);

    setGridData((previous) =>
      previous.filter((_, rowIndex) => rowIndex !== index),
    );

    toast.success("Project removed from timesheet");
  };

  const handleProjectChange = (index: number, projectId: number | null) => {
    setGridData((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, projectId, taskId: null } : row,
      ),
    );
  };

  const handleTaskChange = (index: number, taskId: number | null) => {
    setGridData((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, taskId } : row,
      ),
    );
  };

  const handleHoursChange = (
    rowIndex: number,
    colIndex: number,
    value: string,
  ) => {
    const hours = value === "" ? 0 : Number(value);

    if (
      !Number.isFinite(hours) ||
      hours < 0 ||
      hours > 24 ||
      !Number.isInteger(hours * 4)
    ) {
      return;
    }

    const newDailyTotal = gridData.reduce(
      (sum, row, index) =>
        sum + (index === rowIndex ? hours : Number(row.hours[colIndex]) || 0),
      0,
    );

    setGridData((previous) =>
      previous.map((row, index) => {
        if (index !== rowIndex) return row;
        const updatedHours = [...row.hours];
        updatedHours[colIndex] = hours;
        return { ...row, hours: updatedHours };
      }),
    );

    if (newDailyTotal > 8) {
      setActiveOvertime({ row: rowIndex, col: colIndex });
      setOtDescription(overtimeDescriptions[colIndex] || "");
    } else {
      setActiveOvertime((previous) =>
        previous?.col === colIndex ? null : previous,
      );
    }
  };

  const handleEditOvertime = (dayIndex: number) => {
    setActiveOvertime({ row: 0, col: dayIndex });
    setOtDescription(overtimeDescriptions[dayIndex] || "");
  };

  const handleSaveOtDescription = () => {
    if (!activeOvertime || !otDescription.trim()) {
      toast.error("Overtime description is required");
      return;
    }
    const { col } = activeOvertime;
    setOvertimeDescriptions((previous) => {
      const updated = [...previous];
      updated[col] = otDescription.trim();
      return updated;
    });
    setActiveOvertime(null);
    toast.success(
      isSubmitted
        ? "Overtime description saved — hit “Update Submission” to persist"
        : "Overtime description saved — hit Save Draft to persist",
    );
  };

  const handleCancelOtDescription = () => {
    setActiveOvertime(null);
    setOtDescription("");
  };

  const handleSaved = () => {
    setPendingDeleteIds([]);
    refetch();
  };

  const { save, isProcessing } = useTimesheetSave({
    rows: gridData,
    weekDates,
    weekStart: weekDateStr,
    pendingDeleteIds,
    dailyTotals,
    overtimeDescriptions,
    notes,
    refetch,
    onSaved: handleSaved,
  });

  if (isLoading) {
    return (
      <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-4 pb-8">
        <p className="text-sm text-gray-500">Loading timesheets...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-3 sm:px-4 pb-8">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#14176E]/10 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-[#14176E]" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-[#14176E]">
                Weekly Timesheet
              </h1>

              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full ${statusMeta.bgClass} ${statusMeta.textClass}`}
              >
                <statusMeta.Icon size={10} />
                {statusMeta.label}
              </span>
            </div>
            <p className="text-sm text-gray-500">
              Log your work hours by project for the week
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-white border border-[#dedbe9] rounded-lg shadow-sm">
            <button
              onClick={handlePrevWeek}
              className="px-3 py-2.5 border-r border-gray-200 hover:bg-gray-50 rounded-l-lg"
            >
              <ChevronLeft size={18} />
            </button>

            <div className="flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-gray-800 whitespace-nowrap">
              <Calendar size={16} className="text-gray-500" />
              <div>
                <div>{formatWeekRange()}</div>
                <div className="text-[10px] text-gray-400 text-center font-normal">
                  Week{" "}
                  {Math.ceil(
                    (currentWeekStart.getDate() +
                      new Date(
                        currentWeekStart.getFullYear(),
                        currentWeekStart.getMonth(),
                        1,
                      ).getDay() +
                      6) /
                      7,
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleNextWeek}
              className="px-3 py-2.5 border-l border-gray-200 hover:bg-gray-50 rounded-r-lg"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <button
            onClick={handleGoToday}
            className="px-3 py-2 text-xs sm:text-sm font-semibold text-[#14176E] bg-white border border-[#14176E]/20 rounded-lg hover:bg-[#14176E]/5"
          >
            Today
          </button>

          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode("day")}
              className={`px-4 py-2 text-xs sm:text-sm rounded-md transition-colors ${
                viewMode === "day"
                  ? "text-white bg-[#14176E] font-semibold shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`px-4 py-2 text-xs sm:text-sm rounded-md transition-colors ${
                viewMode === "week"
                  ? "text-white bg-[#14176E] font-semibold shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Week
            </button>
          </div>
        </div>
      </header>

      <TimesheetSummary
        totalHours={totalHours}
        regularHours={regularHours}
        overtimeHours={overtimeHours}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_205px] gap-4 items-start">
        <div>
          {viewMode === "week" ? (
            <TimesheetGrid
              rows={gridData}
              weekDates={weekDates}
              projects={projects}
              tasks={tasks}
              dailyTotals={dailyTotals}
              isLocked={isLocked}
              overtimeDescriptions={overtimeDescriptions}
              onEditOvertime={handleEditOvertime}
              onAddRow={handleAddRow}
              onRemoveRow={handleRemoveRow}
              onProjectChange={handleProjectChange}
              onTaskChange={handleTaskChange}
              onHoursChange={handleHoursChange}
            />
          ) : (
            <TimesheetDayView
              dayIndex={selectedDay}
              weekDates={weekDates}
              rows={gridData}
              projects={projects}
              tasks={tasks}
              isLocked={isLocked}
              overtimeDescriptions={overtimeDescriptions}
              onEditOvertime={handleEditOvertime}
              onSelectDay={setSelectedDay}
              onPrevDay={handlePrevDay}
              onNextDay={handleNextDay}
              onAddRow={handleAddRow}
              onRemoveRow={handleRemoveRow}
              onProjectChange={handleProjectChange}
              onTaskChange={handleTaskChange}
              onHoursChange={handleHoursChange}
            />
          )}

          {activeOvertime && (
            <OvertimeEditor
              date={weekDates[activeOvertime.col]}
              overtimeHours={Math.max(0, dailyTotals[activeOvertime.col] - 8)}
              description={otDescription}
              onDescriptionChange={setOtDescription}
              onSave={handleSaveOtDescription}
              onCancel={handleCancelOtDescription}
            />
          )}
        </div>

        <TimesheetCalendar
          calendarMonth={calendarMonth}
          calendarDays={calendarDays}
          isSelectedWeekDate={isSelectedWeekDate}
          onChangeMonth={changeCalendarMonth}
          onSelectDate={handleCalendarDateClick}
          totalHours={totalHours}
        />
      </div>

      <section className="bg-white border border-[#e3dff1] rounded-xl shadow-sm mt-4 p-3">
        <label className="block text-xs font-semibold text-gray-800 mb-2">
          Notes (Optional)
        </label>

        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={500}
          rows={3}
          disabled={isLocked}
          placeholder="Add notes, key work completed, or any comments for this week..."
          className="w-full border border-gray-200 rounded-lg p-3 text-xs outline-none focus:ring-2 focus:ring-[#14176E]/30 resize-y disabled:bg-gray-100"
        />

        <div className="text-right text-[10px] text-gray-400 mt-1">
          {notes.length} / 500
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 mt-4">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          {isLocked ? (
            <>
              <statusMeta.Icon
                size={17}
                className={statusMeta.footerIconClass}
              />
              {statusMeta.footerText}
            </>
          ) : !meetsWeeklyTarget ? (
            <>
              <AlertCircle size={17} className="text-amber-600" />
              <span>
                <strong className="text-amber-700">
                  {remainingHours.toFixed(2)}h
                </strong>{" "}
                remaining to reach the {WEEKLY_TARGET_HOURS}h weekly target (
                {totalHours.toFixed(2)} / {WEEKLY_TARGET_HOURS}h).
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 size={17} className="text-green-600" />
              All {totalHours.toFixed(2)}h logged and ready to submit.
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => save(false)}
            disabled={isLocked || isProcessing}
            className="px-5 py-2.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {isProcessing
              ? "Saving..."
              : isSubmitted
                ? "Save Changes"
                : "Save Draft"}
          </button>

          <button
            onClick={() => save(true)}
            disabled={
              isLocked || isProcessing || !meetsWeeklyTarget || totalHours === 0
            }
            title={
              !isLocked && !meetsWeeklyTarget
                ? `Add ${remainingHours.toFixed(2)}h more to enable submission`
                : undefined
            }
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#14176E] hover:bg-[#0F1254] rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={14} />
            {isProcessing
              ? isSubmitted
                ? "Updating..."
                : "Submitting..."
              : !isLocked && !meetsWeeklyTarget
                ? `Need ${remainingHours.toFixed(2)}h More`
                : isSubmitted
                  ? "Update Submission"
                  : "Submit Timesheet"}
          </button>
        </div>
      </footer>
      <SubmittedTimesheetsList />
    </div>
  );
};

export default Timesheets;
