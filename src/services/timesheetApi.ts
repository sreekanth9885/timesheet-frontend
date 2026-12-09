// src/services/timesheetApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";
import type {
  TimesheetEntry,
  CreateTimesheetDto,
  ApiResponse,
  SaveWeekPayload,
  WeekMeta,
} from "../types/timesheet";
import type { Task } from "../types/taskTypes";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const timesheetApi = createApi({
  reducerPath: "timesheetApi",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["Timesheets", "Projects", "Tasks"],
  endpoints: (builder) => ({
    /* ── Metadata ── */
    getTasks: builder.query<Task[], void>({
      query: () => "/tasks",
      transformResponse: (res: ApiResponse<Task[]>) => res.data || [],
      providesTags: ["Tasks"],
    }),

    /* ── Timesheet queries ── */
    getMyTodayTimesheets: builder.query<TimesheetEntry[], void>({
      query: () => "/timesheets/my/today",
      transformResponse: (res: ApiResponse<TimesheetEntry[]>) => res.data || [],
      providesTags: ["Timesheets"],
    }),

    getMyWeekTimesheets: builder.query<
      { entries: TimesheetEntry[]; meta: WeekMeta },
      { date: string }
    >({
      query: ({ date }) => ({
        url: "/timesheets/my/week",
        params: { date },
      }),
      transformResponse: (res: ApiResponse<TimesheetEntry[]>) => ({
        entries: res.data || [],
        meta: (res.meta as WeekMeta) || {
          week_start: "",
          week_end: "",
          notes: "",
          week_status: "draft",
          submitted_at: null,
        },
      }),
      providesTags: ["Timesheets"],
    }),

    getMyEntries: builder.query<
      TimesheetEntry[],
      { start_date: string; end_date: string }
    >({
      query: ({ start_date, end_date }) => ({
        url: "/timesheets/my/history",
        params: { start_date, end_date },
      }),
      transformResponse: (res: ApiResponse<TimesheetEntry[]>) => res.data || [],
      providesTags: ["Timesheets"],
    }),

    /* ── Bulk save / submit ── */
    saveWeek: builder.mutation<{ success: boolean }, SaveWeekPayload>({
      query: (body) => ({
        url: "/timesheets/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Timesheets"],
    }),

    submitWeek: builder.mutation<{ success: boolean }, { week_start: string }>({
      query: (body) => ({
        url: "/timesheets/submit-week",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Timesheets"],
    }),

    /* ── Single-entry mutations (kept for back-compat) ── */
    createTimesheet: builder.mutation<TimesheetEntry, CreateTimesheetDto>({
      query: (body) => ({
        url: "/timesheets",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Timesheets"],
    }),

    updateTimesheet: builder.mutation<
      TimesheetEntry,
      { id: number; data: Partial<CreateTimesheetDto> }
    >({
      query: ({ id, data }) => ({
        url: `/timesheets/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Timesheets"],
    }),

    deleteTimesheet: builder.mutation<void, number>({
      query: (id) => ({
        url: `/timesheets/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Timesheets"],
    }),

    submitTimesheet: builder.mutation<void, number>({
      query: (id) => ({
        url: `/timesheets/${id}/submit`,
        method: "POST",
      }),
      invalidatesTags: ["Timesheets"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetMyTodayTimesheetsQuery,
  useGetMyWeekTimesheetsQuery,
  useGetMyEntriesQuery,
  useSaveWeekMutation,
  useSubmitWeekMutation,
  useCreateTimesheetMutation,
  useUpdateTimesheetMutation,
  useDeleteTimesheetMutation,
  useSubmitTimesheetMutation,
} = timesheetApi;
