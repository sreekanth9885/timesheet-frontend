// src/services/timesheetApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";
import type {
  TimesheetEntry,
  CreateTimesheetDto,
  ApiResponse,
} from "../types/timesheet";
import type { Task } from "../types/taskTypes";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const timesheetApi = createApi({
  reducerPath: "timesheetApi",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      // Inject token from Redux state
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
    // ---- Metadata ----
    getTasks: builder.query<Task[], void>({
      query: () => "/tasks",
      transformResponse: (res: ApiResponse<Task[]>) => res.data || [],
      providesTags: ["Tasks"],
    }),

    // ---- Timesheet Queries ----
    getMyTodayTimesheets: builder.query<TimesheetEntry[], void>({
      query: () => "/timesheets/my/today",
      transformResponse: (res: ApiResponse<TimesheetEntry[]>) => res.data || [],
      providesTags: ["Timesheets"],
    }),
    getMyWeekTimesheets: builder.query<
      TimesheetEntry[],
      { date?: string } | void
    >({
      query: (args) => {
        const date =
          args && typeof args === "object" && "date" in args
            ? args.date
            : undefined;
        return {
          url: "/timesheets/my/week",
          params: date ? { date } : undefined,
        };
      },
      transformResponse: (res: ApiResponse<TimesheetEntry[]>) => res.data || [],
      providesTags: ["Timesheets"],
    }),
    // ---- Date-range query (reuses existing backend /my/history) ----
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
    // ---- Timesheet Mutations ----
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
  useCreateTimesheetMutation,
  useUpdateTimesheetMutation,
  useDeleteTimesheetMutation,
  useSubmitTimesheetMutation,
} = timesheetApi;
