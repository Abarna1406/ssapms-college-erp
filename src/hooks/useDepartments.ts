import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { departmentService } from "@/services/departmentService";
import type { QueryParams } from "@/types/common";
import type { DepartmentPayload } from "@/types/department";

export function useDepartments(params: QueryParams) {
  return useQuery({
    queryKey: ["departments", params],
    queryFn: () => departmentService.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: DepartmentPayload) => departmentService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department created successfully.");
    },
    onError: () => toast.error("Could not create department. Please try again."),
  });
}

export function useUpdateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DepartmentPayload }) => departmentService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department updated successfully.");
    },
    onError: () => toast.error("Could not update department. Please try again."),
  });
}

export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => departmentService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department deleted.");
    },
    onError: () => toast.error("Could not delete department."),
  });
}
