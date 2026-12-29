// src/services/approvalsApi.ts
import { api } from "./api";
import type {
  ApiResponse,
  ApprovalDecision,
  PendingApprovals,
} from "../types/approvalTypes";

const EMPTY: PendingApprovals = {
  timesheets: [],
  tasks: [],
  overtime: [],
  changes: [],
};

export const approvalsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPendingApprovals: builder.query<PendingApprovals, void>({
      query: () => "/approvals",
      transformResponse: (res: ApiResponse<PendingApprovals>) =>
        res?.success && res.data ? res.data : EMPTY,
      providesTags: ["Approvals"],
    }),

    approveRequest: builder.mutation<void, ApprovalDecision>({
      query: (body) => ({
        url: "/approvals/approve",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "Approvals",
        "Dashboard",
        "Timesheets",
        "Tasks",
        "Overtime",
        "Changes",
        "Employees",
      ],
    }),

    rejectRequest: builder.mutation<void, ApprovalDecision>({
      query: (body) => ({
        url: "/approvals/reject",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "Approvals",
        "Dashboard",
        "Timesheets",
        "Tasks",
        "Overtime",
        "Changes",
        "Employees",
      ],
    }),
  }),
});

export const {
  useGetPendingApprovalsQuery,
  useApproveRequestMutation,
  useRejectRequestMutation,
} = approvalsApi;
