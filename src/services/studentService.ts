import axiosClient from "@/api/axiosClient";
import type { PaginatedResponse, QueryParams } from "@/types/common";
import type { Student, StudentPayload } from "@/types/student";

export const studentService = {
  list: (params: QueryParams) => axiosClient.get<PaginatedResponse<Student>>("/students", { params }).then((r) => r.data),
  get: (id: string) => axiosClient.get<Student>(`/students/${id}`).then((r) => r.data),
  create: (payload: StudentPayload) => axiosClient.post<Student>("/students", payload).then((r) => r.data),
  update: (id: string, payload: StudentPayload) => axiosClient.put<Student>(`/students/${id}`, payload).then((r) => r.data),
  remove: (id: string) => axiosClient.delete(`/students/${id}`).then((r) => r.data),
  bulkDelete: (ids: string[]) => axiosClient.post("/students/bulk-delete", { ids }).then((r) => r.data),
};
