import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Download, Upload, Pencil, Trash2, SlidersHorizontal, GraduationCap, X } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import { useStudents, useDeleteStudent, useBulkDeleteStudents } from "@/hooks/useStudents";
import { useDepartments } from "@/hooks/useDepartments";
import { useMarks } from "@/hooks/useMarks";
import type { Student } from "@/types/student";
import { arrayToCsv, downloadBlob } from "@/lib/utils";
import { StudentFormDrawer } from "./StudentFormDrawer";

export default function StudentsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [departmentId, setDepartmentId] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [deleteStudent, setDeleteStudent] = useState<Student | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const { data: deptData } = useDepartments({ page: 0, size: 50 });
  const params = useMemo(
    () => ({ page, size: 8, search: debouncedSearch, departmentId: departmentId || undefined, status: status || undefined }),
    [page, debouncedSearch, departmentId, status]
  );
  const { data, isLoading, isFetching } = useStudents(params);
  const { studentRanks } = useMarks();
  const rankByReg = useMemo(() => {
    const map = new Map<string, (typeof studentRanks)[number]>();
    for (const r of studentRanks) map.set(r.registerNumber.toUpperCase(), r);
    return map;
  }, [studentRanks]);
  const deleteMutation = useDeleteStudent();
  const bulkDeleteMutation = useBulkDeleteStudents();

  const activeFilterCount = [departmentId, status].filter(Boolean).length;

  const toggleAll = () => {
    if (!data) return;
    if (selected.size === data.content.length) setSelected(new Set());
    else setSelected(new Set(data.content.map((s) => s.id)));
  };
  const toggleOne = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const handleExport = () => {
    if (!data?.content.length) return toast.error("No data to export.");
    const csv = arrayToCsv(
      data.content.map((s) => ({
        RegisterNumber: s.registerNumber, Name: s.name, Department: s.department, Semester: s.semester,
        Email: s.email, Phone: s.phone, Attendance: `${s.attendancePercentage}%`, CGPA: s.cgpa, Status: s.status,
      }))
    );
    downloadBlob(new Blob([csv], { type: "text/csv" }), "students.csv");
    toast.success("Students exported to CSV.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Student Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">{data?.totalElements.toLocaleString("en-IN") ?? "—"} students across all departments.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.info("Upload an .xlsx file to bulk-import students.")}><Upload className="h-4 w-4" /> Import Excel</Button>
          <Button variant="outline" onClick={handleExport}><Download className="h-4 w-4" /> Export Excel</Button>
          <Button onClick={() => { setEditStudent(null); setFormOpen(true); }}><Plus className="h-4 w-4" /> Add Student</Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="w-full sm:w-72">
              <Input icon={<Search className="h-4 w-4" />} placeholder="Search name, register no. or email…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
            </div>
            <Button variant="outline" onClick={() => setFiltersOpen((o) => !o)} className="relative shrink-0">
              <SlidersHorizontal className="h-4 w-4" /> Filters
              {activeFilterCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">{activeFilterCount}</span>}
            </Button>
          </div>
          {selected.size > 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-1.5 text-sm text-primary-700">
              <span className="font-medium">{selected.size} selected</span>
              <Button size="sm" variant="destructive" onClick={() => setBulkDeleteOpen(true)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
              <button onClick={() => setSelected(new Set())}><X className="h-4 w-4" /></button>
            </div>
          )}
        </div>

        {filtersOpen && (
          <div className="grid grid-cols-1 gap-3 border-b border-border bg-muted/30 p-4 sm:grid-cols-3">
            <Select value={departmentId} onValueChange={(v) => { setDepartmentId(v); setPage(0); }}>
              <SelectTrigger><SelectValue placeholder="All Departments" /></SelectTrigger>
              <SelectContent>
                {deptData?.content.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
              <SelectTrigger><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
                <SelectItem value="GRADUATED">Graduated</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>
            {activeFilterCount > 0 && (
              <Button variant="ghost" onClick={() => { setDepartmentId(""); setStatus(""); }} className="justify-self-start">
                Clear filters
              </Button>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="p-5"><TableSkeleton rows={8} cols={7} /></div>
        ) : !data?.content.length ? (
          <EmptyState icon={<GraduationCap className="h-7 w-7" />} title="No students found" description="Try adjusting your search or filters, or add a new student." action={{ label: "Add Student", onClick: () => setFormOpen(true) }} />
        ) : (
          <div className={`overflow-x-auto transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="w-10 px-5 py-3"><Checkbox checked={data.content.length > 0 && selected.size === data.content.length} onCheckedChange={toggleAll} /></th>
                  <th className="px-2 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Department</th>
                  <th className="px-5 py-3 font-medium">Semester</th>
                  <th className="px-5 py-3 font-medium">Attendance</th>
                  <th className="px-5 py-3 font-medium">CGPA</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((s) => {
                  const liveRank = rankByReg.get(s.registerNumber.toUpperCase());
                  const displayCgpa = liveRank ? liveRank.cgpa : s.cgpa;
                  return (
                  <tr key={s.id} className="border-b border-border/70 last:border-0 hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-3.5"><Checkbox checked={selected.has(s.id)} onCheckedChange={() => toggleOne(s.id)} /></td>
                    <td className="cursor-pointer px-2 py-3.5" onClick={() => navigate(`/students/${s.id}`)}>
                      <div className="flex items-center gap-3">
                        <Avatar src={s.profileImageUrl} name={s.name} size={34} />
                        <div className="min-w-0">
                          <p className="truncate font-medium hover:text-primary-600">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.registerNumber}{liveRank ? ` · Rank #${liveRank.rank}` : ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{s.department}</td>
                    <td className="px-5 py-3.5">Sem {s.semester}</td>
                    <td className="px-5 py-3.5">
                      <span className={s.attendancePercentage < 75 ? "font-medium text-red-600" : "font-medium text-emerald-600"}>{s.attendancePercentage}%</span>
                    </td>
                    <td className="px-5 py-3.5 font-medium">{displayCgpa.toFixed(2)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditStudent(s); setFormOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => setDeleteStudent(s)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!!data?.content.length && <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={8} onPageChange={setPage} />}
      </Card>

      <StudentFormDrawer open={formOpen} onOpenChange={setFormOpen} student={editStudent} />

      <ConfirmDialog
        open={!!deleteStudent}
        onOpenChange={(v) => !v && setDeleteStudent(null)}
        title={`Remove ${deleteStudent?.name}?`}
        description="This will permanently delete the student's record, including attendance and marks history."
        loading={deleteMutation.isPending}
        onConfirm={() => deleteStudent && deleteMutation.mutateAsync(deleteStudent.id).then(() => setDeleteStudent(null))}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title={`Delete ${selected.size} students?`}
        description="This will permanently remove all selected student records. This action cannot be undone."
        loading={bulkDeleteMutation.isPending}
        onConfirm={() => bulkDeleteMutation.mutateAsync(Array.from(selected)).then(() => { setSelected(new Set()); setBulkDeleteOpen(false); })}
      />
    </div>
  );
}
