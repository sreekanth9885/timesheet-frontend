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
      invalidatesTags: ["Changes", "Approvals"],
    }),

    updateChange: builder.mutation<
      { success: boolean; message: string },
      { id: number; body: Partial<CreateChangePayload> }
    >({
      query: ({ id, body }) => ({
        url: `/changes/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Changes", "Approvals"],
    }),

    deleteChange: builder.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({
        url: `/changes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Changes", "Approvals"],
    }),
    updateChangeStatus: builder.mutation<
      { success: boolean; message: string },
      { id: number; status: "IN_PROGRESS" | "IMPLEMENTED" }
    >({
      query: ({ id, status }) => ({
        url: `/changes/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Changes", "Approvals"],
    }),
  }),
});

export const {
  useGetChangesQuery,
  useGetChangeStatsQuery,
  useCreateChangeMutation,
  useUpdateChangeMutation,
  useDeleteChangeMutation,
  useUpdateChangeStatusMutation,
} = changesApi;
