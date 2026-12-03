import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { facultyService } from "@/services/facultyService";
import type { QueryParams } from "@/types/common";
import type { FacultyPayload } from "@/types/faculty";

export function useFacultyList(params: QueryParams) {
  return useQuery({
    queryKey: ["faculty", params],
    queryFn: () => facultyService.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateFaculty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: FacultyPayload) => facultyService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["faculty"] });
      toast.success("Faculty member added.");
    },
    onError: () => toast.error("Could not add faculty member."),
  });
}

export function useUpdateFaculty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: FacultyPayload }) => facultyService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["faculty"] });
      toast.success("Faculty details updated.");
    },
    onError: () => toast.error("Could not update faculty."),
  });
}

export function useDeleteFaculty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => facultyService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["faculty"] });
      toast.success("Faculty member removed.");
    },
    onError: () => toast.error("Could not delete faculty member."),
  });
}
