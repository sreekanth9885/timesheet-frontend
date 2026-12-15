import { api } from "../services/api";
import type { ChangesQueryParams, ChangesResponse } from "../types/changeTypes";

export const changesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getChanges: builder.query<ChangesResponse, ChangesQueryParams | void>({
      query: (params) => ({
        url: "/changes",
        params: params ?? {},
      }),
      providesTags: ["Changes"],
    }),
    createChange: builder.mutation<any, Record<string, any>>({
      query: (body) => ({
        url: "/changes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Changes"],
    }),
  }),
});

export const { useGetChangesQuery, useCreateChangeMutation } = changesApi;
