// src/services/incidentsApi.ts
import { api } from "./api";
import type {
  CreateIncidentPayload,
  IncidentStatsResponse,
  IncidentStatus,
  IncidentsQueryParams,
  IncidentsResponse,
} from "../types/incidentTypes";

export const incidentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getIncidents: builder.query<IncidentsResponse, IncidentsQueryParams | void>(
      {
        query: (params) => ({ url: "/incidents", params: params ?? {} }),
        providesTags: ["Incidents"],
      },
    ),

    getIncidentStats: builder.query<IncidentStatsResponse, void>({
      query: () => "/incidents/stats",
      providesTags: ["Incidents"],
    }),

    createIncident: builder.mutation<
      { success: boolean; data: { id: number; incident_number: string } },
      CreateIncidentPayload
    >({
      query: (body) => ({ url: "/incidents", method: "POST", body }),
      invalidatesTags: ["Incidents", "Dashboard"],
    }),

    updateIncident: builder.mutation<
      { success: boolean; message: string },
      { id: number; body: Partial<CreateIncidentPayload> }
    >({
      query: ({ id, body }) => ({
        url: `/incidents/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Incidents", "Dashboard"],
    }),

    deleteIncident: builder.mutation<
      { success: boolean; message: string },
      number
    >({
      query: (id) => ({ url: `/incidents/${id}`, method: "DELETE" }),
      invalidatesTags: ["Incidents", "Dashboard"],
    }),

    // ◀ NEW — status transition for assignee / admin
    updateIncidentStatus: builder.mutation<
      { success: boolean; message: string },
      {
        id: number;
        status: IncidentStatus;
        root_cause?: string;
        resolution_action?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/incidents/${id}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Incidents", "Dashboard"],
    }),
  }),
});

export const {
  useGetIncidentsQuery,
  useGetIncidentStatsQuery,
  useCreateIncidentMutation,
  useUpdateIncidentMutation,
  useDeleteIncidentMutation,
  useUpdateIncidentStatusMutation, // ◀ NEW
} = incidentsApi;
