import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";

import {
  useApproveRequestMutation,
  useGetPendingApprovalsQuery,
} from "../services/approvalsApi";
import type { ApprovalTab, GroupedTimesheet } from "../types/approvalTypes";
import { TABS } from "../config/approvalTabs";
import { ApprovalTabs } from "../components/approvals/ApprovalTabs";
import { ApprovalTable } from "../components/approvals/ApprovalTable";
import { RejectModal } from "../components/approvals/RejectModal";
import { TimesheetDetailsModal } from "../components/approvals/TimesheetDetailsModal";
import { groupTimesheetsByWeek } from "../utils/approvalUtils";

export default function ApprovalsPage() {
  const [activeTab, setActiveTab] = useState<ApprovalTab>("timesheets");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [bulkApproving, setBulkApproving] = useState(false);

  // Modal states
  const [viewTarget, setViewTarget] = useState<GroupedTimesheet | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: number } | null>(null);

  const { data: pending, isLoading, isError } = useGetPendingApprovalsQuery();
  const [approveRequest] = useApproveRequestMutation();

  // Group raw timesheets into weekly groups
  const groupedTimesheets = useMemo(() => {
    if (!pending?.timesheets) return [];
    return groupTimesheetsByWeek(pending.timesheets);
  }, [pending?.timesheets]);

  // Determine current data based on active tab
  const currentData =
    activeTab === "timesheets"
      ? groupedTimesheets
      : (pending?.[activeTab] ?? []);
  const hasPending = currentData.length > 0;
  const currentTabConfig = TABS[activeTab];

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  const handleApprove = async (ids: number[]) => {
    try {
      // Loop through all IDs in the group (e.g., all days in a week) and approve them
      await Promise.all(
        ids.map((id) =>
          approveRequest({
            entity_type: currentTabConfig.entity_type,
            entity_id: id,
            comments: "Approved by manager",
          }).unwrap(),
        ),
      );
      toast.success("Request(s) approved successfully!");
    } catch (err) {
      toast.error((err as any)?.data?.message ?? "Approval failed");
    }
  };

  const handleBulkApprove = async () => {
    if (!hasPending || bulkApproving) return;
    setBulkApproving(true);
    try {
      // Flatten all IDs from all visible groups
      const allIds =
        activeTab === "timesheets"
          ? (currentData as GroupedTimesheet[]).flatMap((g) =>
              g.entries.map((e) => e.id),
            )
          : (currentData as any[]).map((item) => item.id);

      await Promise.all(
        allIds.map((id) =>
          approveRequest({
            entity_type: currentTabConfig.entity_type,
            entity_id: id,
            comments: "Bulk approved",
          }).unwrap(),
        ),
      );
      toast.success(`Bulk approved all pending ${activeTab}!`);
    } catch (err) {
      toast.error((err as any)?.data?.message ?? "Bulk approval failed");
    } finally {
      setBulkApproving(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Approvals Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review and process submitted employee timesheets, self-created
            tasks, and overtime claims.
          </p>
        </div>

        <button
          onClick={handleBulkApprove}
          disabled={!hasPending || bulkApproving}
          className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-40"
        >
          {bulkApproving ? "Approving…" : "Approve All in Tab"}
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <ApprovalTabs
          activeTab={activeTab}
          counts={{
            timesheets: groupedTimesheets as any,
            tasks: pending?.tasks || [],
            overtime: pending?.overtime || [],
          }}
          onChange={setActiveTab}
        />

        <div className="pt-2">
          {isLoading ? (
            <div className="text-center py-12 text-gray-500">
              Loading pending approvals...
            </div>
          ) : isError ? (
            <div className="text-center py-12 text-red-500">
              Failed to load pending approvals.
            </div>
          ) : (
            <ApprovalTable
              activeTab={activeTab}
              data={currentData}
              columns={currentTabConfig.columns} // Pass columns for Tasks/Overtime
              entity_type={currentTabConfig.entity_type}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(s) => {
                setPageSize(s);
                setPage(1);
              }}
              onView={(data) => setViewTarget(data)}
              onApprove={handleApprove}
              onReject={(id) => setRejectTarget({ id })}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <TimesheetDetailsModal
        isOpen={viewTarget !== null}
        onClose={() => setViewTarget(null)}
        data={viewTarget}
        onApprove={handleApprove}
        onReject={(id) => {
          setViewTarget(null);
          setRejectTarget({ id });
        }}
      />

      <RejectModal
        open={rejectTarget !== null}
        entity_type={currentTabConfig.entity_type}
        entity_id={rejectTarget?.id ?? null}
        onClose={() => setRejectTarget(null)}
      />
    </div>
  );
}
