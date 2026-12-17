// src/services/lookupsApi.ts
// Adapter for the Changes feature: wraps existing /projects, /departments,
// /employees endpoints and normalizes them into LookupOption[].

import { useSelector } from "react-redux";
import { api } from "./api";
import { selectUser } from "../features/auth/authSlice";
import type { ApiResponse } from "../types/taskTypes";
import type { Project } from "../types/projectTypes";
import type { Department } from "../types/departmentTypes";
import type { Employee } from "../types/employeeTypes";

export interface LookupOption {
  id: number;
  name: string;
  code?: string | null;
}

export interface LookupResponse {
  success: boolean;
  data: LookupOption[];
}

export const lookupsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Projects → { id, name, code: project_code }
    getChangeProjects: builder.query<LookupResponse, void>({
      query: () => "/projects",
      transformResponse: (res: ApiResponse<Project[]>) => ({
        success: true,
        data: (res?.data ?? []).map((p) => {
          const row = p as unknown as Record<string, unknown>;
          return {
            id: p.id,
            name: p.name,
            code: (row.project_code as string | undefined) ?? null,
          };
        }),
      }),
      // Matches projectsApi's tag → auto-refreshes dropdown after create/update
      providesTags: ["Projects", "Dashboard"],
    }),

    // Departments → { id, name }
    getChangeDepartments: builder.query<LookupResponse, void>({
      query: () => "/departments",
      transformResponse: (res: ApiResponse<Department[]>) => ({
        success: true,
        data: (res?.data ?? []).map((d) => ({
          id: d.id,
          name: d.name,
        })),
      }),
      providesTags: ["Departments"],
    }),

    // Users / Employees → { id, name: "First Last" | email }
    getChangeUsers: builder.query<LookupResponse, void>({
      query: () => ({ url: "/employees", params: { limit: 1000 } }),
      transformResponse: (res: ApiResponse<Employee[]>) => ({
        success: true,
        data: (res?.data ?? []).map((e) => {
          const row = e as unknown as Record<string, unknown>;
          const fullName = [row.first_name, row.last_name]
            .filter(Boolean)
            .join(" ")
            .trim();
          return {
            id: e.id,
            name: fullName || String(row.email ?? `Employee ${e.id}`),
          };
        }),
      }),
      providesTags: ["Employees", "Dashboard"],
    }),
  }),
});

/**
 * Aliased exports so the Changes components can keep importing
 * `useGetProjectsQuery` / `useGetDepartmentsQuery` / `useGetUsersQuery`
 * from `lookupsApi` without colliding with the raw hooks in their
 * respective api files (they're only used inside the Changes feature).
 */
export const {
  useGetChangeProjectsQuery: useGetProjectsQuery,
  useGetChangeDepartmentsQuery: useGetDepartmentsQuery,
  useGetChangeUsersQuery: useGetUsersQuery,
} = lookupsApi;

/**
 * "Assigned By (Auto-filled)" — reads the logged-in user from Redux.
 * Falls back to email / id if first/last name are missing.
 */
export function useCurrentUserLookup(): LookupOption | null {
  const user = useSelector(selectUser) as unknown as
    | Record<string, unknown>
    | null;

  if (!user) return null;

  const fullName = [user.first_name, user.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    id: Number(user.id),
    name: fullName || String(user.email ?? `User ${user.id}`),
  };
}