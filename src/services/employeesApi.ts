// src/services/employeesApi.ts
import { api } from "../services/api";
import type {
  ApiResponse,
  Employee,
  EmployeeFormData,
  EmployeeProfileResponse,
  EmployeeQueryParams,
  EmployeeStatus,
  UpdateEmployeeStatusResponse,
} from "../types/employeeTypes";

export const employeesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getEmployeeDirectory: builder.query<Employee[], EmployeeQueryParams | void>(
      {
        query: (params) => ({
          url: "/employees",
          params: { limit: 1000, ...(params ?? {}) },
        }),
        transformResponse: (res: ApiResponse<Employee[]>) =>
          res?.success && res.data ? res.data : [],
        providesTags: ["Employees", "Dashboard"],
      },
    ),

    // 🔥 Fixed: prefixed unused args with _ to bypass ESLint
    getEmployeeById: builder.query<Employee, number>({
      query: (id) => `/employees/${id}`,
      transformResponse: (res: ApiResponse<Employee>) => res.data,
      providesTags: (_result, _error, id) => [{ type: "Employees", id }],
    }),
    getEmployeeProfile: builder.query<EmployeeProfileResponse, number>({
      query: (id) => `/employees/${id}/profile`,
      providesTags: (_result, _error, id) => [{ type: "Employees", id }],
    }),
    createEmployee: builder.mutation<Employee, EmployeeFormData>({
      query: (body) => ({ url: "/employees", method: "POST", body }),
      invalidatesTags: ["Employees", "Dashboard"],
    }),

    updateEmployee: builder.mutation<
      Employee,
      { id: number; body: Partial<EmployeeFormData> }
    >({
      query: ({ id, body }) => ({
        url: `/employees/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Employees", "Dashboard"],
    }),

    updateEmployeeStatus: builder.mutation<
      UpdateEmployeeStatusResponse,
      { id: number; status: EmployeeStatus }
    >({
      query: ({ id, status }) => ({
        url: `/employees/${id}/status`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: ["Employees", "Dashboard"],
    }),

    terminateEmployee: builder.mutation<void, number>({
      query: (id) => ({ url: `/employees/${id}`, method: "DELETE" }),
      invalidatesTags: ["Employees", "Dashboard"],
    }),
  }),
});

export const {
  useGetEmployeeDirectoryQuery,
  useGetEmployeeByIdQuery,
  useGetEmployeeProfileQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useTerminateEmployeeMutation,
  useUpdateEmployeeStatusMutation,
} = employeesApi;
