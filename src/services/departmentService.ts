import axiosClient from "@/api/axiosClient";
import type { PaginatedResponse, QueryParams } from "@/types/common";
import type { Department, DepartmentPayload } from "@/types/department";

export const departmentService = {
  list: (params: QueryParams) => axiosClient.get<PaginatedResponse<Department>>("/departments", { params }).then((r) => r.data),
  get: (id: string) => axiosClient.get<Department>(`/departments/${id}`).then((r) => r.data),
  create: (payload: DepartmentPayload) => axiosClient.post<Department>("/departments", payload).then((r) => r.data),
  update: (id: string, payload: DepartmentPayload) => axiosClient.put<Department>(`/departments/${id}`, payload).then((r) => r.data),
  remove: (id: string) => axiosClient.delete(`/departments/${id}`).then((r) => r.data),
};
