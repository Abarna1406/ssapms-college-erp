import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Users, Mail, Phone, BookMarked } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import { useFacultyList, useDeleteFaculty } from "@/hooks/useFaculty";
import { useDepartments } from "@/hooks/useDepartments";
import type { Faculty } from "@/types/faculty";
import { FacultyFormDrawer } from "./FacultyFormDrawer";

export default function FacultyPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [departmentId, setDepartmentId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editFaculty, setEditFaculty] = useState<Faculty | null>(null);
  const [deleteFacultyItem, setDeleteFacultyItem] = useState<Faculty | null>(null);

  const { data: deptData } = useDepartments({ page: 0, size: 50 });
  const params = useMemo(() => ({ page, size: 9, search: debouncedSearch, departmentId: departmentId || undefined }), [page, debouncedSearch, departmentId]);
  const { data, isLoading, isFetching } = useFacultyList(params);
  const deleteMutation = useDeleteFaculty();

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Faculty Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">{data?.totalElements ?? "—"} faculty members across departments.</p>
        </div>
        <Button onClick={() => { setEditFaculty(null); setFormOpen(true); }}><Plus className="h-4 w-4" /> Add Faculty</Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input icon={<Search className="h-4 w-4" />} placeholder="Search by name, ID or email…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="sm:w-72" />
          <Select value={departmentId} onValueChange={(v) => { setDepartmentId(v); setPage(0); }}>
            <SelectTrigger className="sm:w-56"><SelectValue placeholder="All Departments" /></SelectTrigger>
            <SelectContent>{deptData?.content.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 w-full rounded-xl" />)}
        </div>
      ) : !data?.content.length ? (
        <Card><EmptyState icon={<Users className="h-7 w-7" />} title="No faculty found" description="Try adjusting your search or add a new faculty member." action={{ label: "Add Faculty", onClick: () => setFormOpen(true) }} /></Card>
      ) : (
        <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          {data.content.map((f) => (
            <Card key={f.id} className="p-5 transition-shadow hover:shadow-glow">
              <div className="flex items-start justify-between">
                <Avatar src={f.photoUrl} name={f.name} size={52} />
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditFaculty(f); setFormOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteFacultyItem(f)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              <p className="mt-3 font-semibold">{f.name}</p>
              <p className="text-xs text-muted-foreground">{f.designation} · {f.employeeId}</p>
              <Badge variant="default" className="mt-2">{f.department}</Badge>
              <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <p className="flex items-center gap-2 truncate"><Mail className="h-3.5 w-3.5 shrink-0" /> {f.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 shrink-0" /> {f.phone}</p>
                <p className="flex items-center gap-2"><BookMarked className="h-3.5 w-3.5 shrink-0" /> {f.subjectsCount} subjects · {f.experienceYears} yrs exp.</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!!data?.content.length && (
        <Card>
          <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={9} onPageChange={setPage} />
        </Card>
      )}

      <FacultyFormDrawer open={formOpen} onOpenChange={setFormOpen} faculty={editFaculty} />
      <ConfirmDialog
        open={!!deleteFacultyItem}
        onOpenChange={(v) => !v && setDeleteFacultyItem(null)}
        title={`Remove ${deleteFacultyItem?.name}?`}
        description="This will permanently remove the faculty member and unassign their subjects."
        loading={deleteMutation.isPending}
        onConfirm={() => deleteFacultyItem && deleteMutation.mutateAsync(deleteFacultyItem.id).then(() => setDeleteFacultyItem(null))}
      />
    </div>
  );
}
