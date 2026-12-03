import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { studentService } from "@/services/studentService";
import type { QueryParams } from "@/types/common";
import type { StudentPayload } from "@/types/student";

export function useStudents(params: QueryParams) {
  return useQuery({
    queryKey: ["students", params],
    queryFn: () => studentService.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useStudent(id?: string) {
  return useQuery({
    queryKey: ["student", id],
    queryFn: () => studentService.get(id as string),
    enabled: !!id,
  });
}

export function useCreateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: StudentPayload) => studentService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student added successfully.");
    },
    onError: () => toast.error("Could not add student. Please check the form."),
  });
}

export function useUpdateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: StudentPayload }) => studentService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student updated successfully.");
    },
    onError: () => toast.error("Could not update student."),
  });
}

export function useDeleteStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => studentService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student removed.");
    },
    onError: () => toast.error("Could not delete student."),
  });
}

export function useBulkDeleteStudents() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => studentService.bulkDelete(ids),
    onSuccess: (_data, ids) => {
      qc.invalidateQueries({ queryKey: ["students"] });
      toast.success(`${ids.length} student(s) removed.`);
    },
    onError: () => toast.error("Bulk delete failed."),
  });
}
