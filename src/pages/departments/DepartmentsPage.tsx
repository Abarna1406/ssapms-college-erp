import { useMemo, useState } from "react";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Plus, Search, Download, Pencil, Trash2, Eye, Users, GraduationCap, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from "@/components/ui/Drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { useDebounce } from "@/hooks/useDebounce";
import { useDepartments, useCreateDepartment, useUpdateDepartment, useDeleteDepartment } from "@/hooks/useDepartments";
import type { Department, DepartmentPayload } from "@/types/department";
import { arrayToCsv, downloadBlob, formatDate, getInitials } from "@/lib/utils";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "Department name is required"),
  code: z.string().min(2, "Code is required").max(10, "Keep the code short").toUpperCase(),
  hod: z.string().min(2, "HOD name is required"),
  establishedYear: z.coerce.number().min(1950).max(new Date().getFullYear()),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
type FormValues = z.infer<typeof schema>;

export default function DepartmentsPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [viewDept, setViewDept] = useState<Department | null>(null);
  const [editDept, setEditDept] = useState<Department | null>(null);
  const [deleteDept, setDeleteDept] = useState<Department | null>(null);

  const params = useMemo(() => ({ page, size: 8, search: debouncedSearch }), [page, debouncedSearch]);
  const { data, isLoading, isFetching } = useDepartments(params);
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const deleteMutation = useDeleteDepartment();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { status: "ACTIVE" } });

  const openCreate = () => {
    setEditDept(null);
    reset({ name: "", code: "", hod: "", establishedYear: new Date().getFullYear(), status: "ACTIVE" });
    setFormOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditDept(dept);
    reset({ name: dept.name, code: dept.code, hod: dept.hod, establishedYear: dept.establishedYear, status: dept.status });
    setFormOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    const payload: DepartmentPayload = { ...values, code: values.code.toUpperCase() };
    if (editDept) {
      await updateMutation.mutateAsync({ id: editDept.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setFormOpen(false);
  };

  const handleExport = () => {
    if (!data?.content.length) return toast.error("No data to export.");
    const csv = arrayToCsv(data.content.map((d) => ({ Name: d.name, Code: d.code, HOD: d.hod, Established: d.establishedYear, Students: d.studentsCount, Faculty: d.facultyCount, Status: d.status })));
    downloadBlob(new Blob([csv], { type: "text/csv" }), "departments.csv");
    toast.success("Departments exported to CSV.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Department Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage academic departments, HOD assignments and headcounts.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}><Download className="h-4 w-4" /> Export CSV</Button>
          <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Department</Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <Input icon={<Search className="h-4 w-4" />} placeholder="Search by name, code or HOD…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          </div>
          <p className="text-sm text-muted-foreground">{data?.totalElements ?? 0} departments total</p>
        </div>

        {isLoading ? (
          <div className="p-5"><TableSkeleton rows={6} cols={6} /></div>
        ) : !data?.content.length ? (
          <EmptyState
            icon={<Building2 className="h-7 w-7" />}
            title="No departments found"
            description={debouncedSearch ? "Try adjusting your search terms." : "Get started by adding your first academic department."}
            action={!debouncedSearch ? { label: "Add Department", onClick: openCreate } : undefined}
          />
        ) : (
          <div className={`overflow-x-auto transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">HOD</th>
                  <th className="px-5 py-3 font-medium">Established</th>
                  <th className="px-5 py-3 font-medium">Students</th>
                  <th className="px-5 py-3 font-medium">Faculty</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((dept) => (
                  <tr key={dept.id} className="border-b border-border/70 last:border-0 hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-xs font-bold text-primary-700">{dept.code}</div>
                        <div>
                          <p className="font-medium">{dept.name}</p>
                          <p className="text-xs text-muted-foreground">{dept.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Avatar name={dept.hod} size={26} />
                        <span>{dept.hod}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{dept.establishedYear}</td>
                    <td className="px-5 py-3.5">{dept.studentsCount.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3.5">{dept.facultyCount}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={dept.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewDept(dept)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(dept)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteDept(dept)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!!data?.content.length && (
          <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={8} onPageChange={setPage} />
        )}
      </Card>

      {/* Create / Edit Drawer */}
      <Drawer open={formOpen} onOpenChange={setFormOpen}>
        <DrawerContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
            <DrawerHeader>
              <DrawerTitle>{editDept ? "Edit Department" : "Add New Department"}</DrawerTitle>
              <DrawerDescription>{editDept ? "Update department details below." : "Fill in the details to create a new department."}</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="space-y-4">
              <div>
                <Label htmlFor="name">Department Name</Label>
                <Input id="name" placeholder="e.g. Computer Science & Engineering" error={errors.name?.message} {...register("name")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="code">Department Code</Label>
                  <Input id="code" placeholder="CSE" error={errors.code?.message} {...register("code")} />
                </div>
                <div>
                  <Label htmlFor="establishedYear">Established Year</Label>
                  <Input id="establishedYear" type="number" error={errors.establishedYear?.message} {...register("establishedYear")} />
                </div>
              </div>
              <div>
                <Label htmlFor="hod">Head of Department</Label>
                <Input id="hod" placeholder="Dr. Full Name" error={errors.hod?.message} {...register("hod")} />
              </div>
              <div>
                <Label>Status</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </DrawerBody>
            <DrawerFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>{editDept ? "Save Changes" : "Create Department"}</Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      {/* View Details Drawer */}
      <Drawer open={!!viewDept} onOpenChange={(v) => !v && setViewDept(null)}>
        <DrawerContent>
          {viewDept && (
            <>
              <DrawerHeader>
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 font-bold text-primary-700">{viewDept.code}</div>
                  <div>
                    <DrawerTitle>{viewDept.name}</DrawerTitle>
                    <StatusBadge status={viewDept.status} />
                  </div>
                </div>
              </DrawerHeader>
              <DrawerBody className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border p-3.5">
                    <GraduationCap className="h-4 w-4 text-primary-600" />
                    <p className="mt-2 text-lg font-bold">{viewDept.studentsCount.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-muted-foreground">Students enrolled</p>
                  </div>
                  <div className="rounded-xl border border-border p-3.5">
                    <Users className="h-4 w-4 text-accent-600" />
                    <p className="mt-2 text-lg font-bold">{viewDept.facultyCount}</p>
                    <p className="text-xs text-muted-foreground">Faculty members</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="text-muted-foreground">Head of Department</span>
                    <span className="font-medium">{viewDept.hod}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="text-muted-foreground">Established</span>
                    <span className="font-medium flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{viewDept.establishedYear}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Created on</span>
                    <span className="font-medium">{formatDate(viewDept.createdAt)}</span>
                  </div>
                </div>
              </DrawerBody>
              <DrawerFooter>
                <Button variant="outline" onClick={() => { setViewDept(null); openEdit(viewDept); }}><Pencil className="h-4 w-4" /> Edit</Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={!!deleteDept}
        onOpenChange={(v) => !v && setDeleteDept(null)}
        title={`Delete ${deleteDept?.name}?`}
        description="This will permanently remove the department and unlink its students and faculty. This action cannot be undone."
        loading={deleteMutation.isPending}
        onConfirm={() => deleteDept && deleteMutation.mutateAsync(deleteDept.id).then(() => setDeleteDept(null))}
      />
    </div>
  );
}
