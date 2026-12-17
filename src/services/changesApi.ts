import { api } from "./api";
import type {
  ChangeStatsResponse,
  ChangesQueryParams,
  ChangesResponse,
  CreateChangePayload,
} from "../types/changeTypes";

export const changesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getChanges: builder.query<ChangesResponse, ChangesQueryParams | void>({
      query: (params) => ({
        url: "/changes",
        params: params ?? {},
      }),
      providesTags: ["Changes"],
    }),
    getChangeStats: builder.query<ChangeStatsResponse, void>({
      query: () => "/changes/stats",
      providesTags: ["Changes"],
    }),
    createChange: builder.mutation<
      { success: boolean; data: { id: number; change_number: string } },
      CreateChangePayload
    >({
      query: (body) => ({
        url: "/changes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Changes"],
    }),
  }),
});

export const {
  useGetChangesQuery,
  useGetChangeStatsQuery,
  useCreateChangeMutation,
} = changesApi;
