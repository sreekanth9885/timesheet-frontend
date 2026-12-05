import { api } from "../services/api";
import type {
  ApiResponse,
  SettingRow,
  SettingsPayload,
} from "../types/settingsTypes";

export const settingsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<Record<string, string>, void>({
      query: () => "/settings",
      transformResponse: (res: ApiResponse<SettingRow[]>) => {
        if (!res?.success || !Array.isArray(res.data)) return {};
        return res.data.reduce<Record<string, string>>((acc, row) => {
          acc[row.setting_key] = row.setting_value;
          return acc;
        }, {});
      },
      providesTags: ["Settings"],
    }),

    /**
     * Fan-out: one client mutation → N parallel PUTs.
     * Fails on the first error encountered (matches the original Promise.all).
     * invalidatesTags auto-refetches getSettings after success.
     */
    saveSettings: builder.mutation<void, SettingsPayload>({
      query: (payload) => ({
        url: "/settings", // PUT /api/settings  (bulk)
        method: "PUT",
        body: payload,
      }),
      // "TimesheetStats" is the tag your timesheets "today" query uses —
      // confirm the exact name below and match it on both sides.
      invalidatesTags: ["Settings", "Timesheets"],
    }),
  }),
});

export const { useGetSettingsQuery, useSaveSettingsMutation } = settingsApi;
