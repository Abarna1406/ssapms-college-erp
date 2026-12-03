import axiosClient from "@/api/axiosClient";
import type { PaginatedResponse, QueryParams } from "@/types/common";
import type { Faculty, FacultyPayload } from "@/types/faculty";

export const facultyService = {
  list: (params: QueryParams) => axiosClient.get<PaginatedResponse<Faculty>>("/faculty", { params }).then((r) => r.data),
  get: (id: string) => axiosClient.get<Faculty>(`/faculty/${id}`).then((r) => r.data),
  create: (payload: FacultyPayload) => axiosClient.post<Faculty>("/faculty", payload).then((r) => r.data),
  update: (id: string, payload: FacultyPayload) => axiosClient.put<Faculty>(`/faculty/${id}`, payload).then((r) => r.data),
  remove: (id: string) => axiosClient.delete(`/faculty/${id}`).then((r) => r.data),
};
