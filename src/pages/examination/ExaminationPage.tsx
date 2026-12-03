import { useMemo, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  TrendingUp,
  Wifi,
  WifiOff,
  ArrowUpDown,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { StatCard } from "@/components/shared/StatCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useMarks } from "@/hooks/useMarks";
import { arrayToCsv, cn, downloadBlob, formatDate } from "@/lib/utils";
import type { MarkEntry, StudentRankSummary } from "@/types/marks";
import { MarkEntryDialog } from "./MarkEntryDialog";
import { StudentMarksheetDialog } from "./StudentMarksheetDialog";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

type RankSortKey = "rank" | "name" | "total" | "percentage";

export default function ExaminationPage() {
  const { user } = useAuth();
  const isStudent = user?.role === "STUDENT";
  const canEdit = user?.role === "ADMIN" || user?.role === "HOD" || user?.role === "FACULTY";

  const {
    evalConnected,
    isSyncing,
    lastSyncedAt,
    allApprovedMarks,
    evalApproved,
    evalPending,
    studentRanks,
    addMark,
    updateMark,
    deleteManualMark,
    syncNow,
  } = useMarks();

  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | "EVAL_PORTAL" | "ERP_MANUAL">("ALL");
  const [rankSort, setRankSort] = useState<{ key: RankSortKey; dir: "asc" | "desc" }>({ key: "rank", dir: "asc" });
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MarkEntry | null>(null);
  const [marksheetStudent, setMarksheetStudent] = useState<StudentRankSummary | null>(null);

  const myStudentSummary = useMemo(() => {
    if (!isStudent) return null;
    const reg = user?.registerNumber?.toUpperCase();
    return (
      studentRanks.find((s) => (reg ? s.registerNumber === reg : s.studentName.toLowerCase() === user?.name?.toLowerCase())) ||
      studentRanks[0] ||
      null
    );
  }, [isStudent, studentRanks, user]);

  const myMarksEntries = useMemo(() => {
    if (!myStudentSummary) return [];
    return allApprovedMarks.filter((m) => m.registerNumber === myStudentSummary.registerNumber);
  }, [allApprovedMarks, myStudentSummary]);

  const filteredRanks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? studentRanks.filter(
          (s) => s.studentName.toLowerCase().includes(q) || s.registerNumber.toLowerCase().includes(q)
        )
      : [...studentRanks];

    const factor = rankSort.dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      if (rankSort.key === "rank") return factor * (a.rank - b.rank);
      if (rankSort.key === "total") return factor * (a.totalObtained - b.totalObtained);
      if (rankSort.key === "percentage") return factor * (a.percentage - b.percentage);
      return factor * collator.compare(a.studentName, b.studentName);
    });
    return list;
  }, [studentRanks, search, rankSort]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allApprovedMarks.filter((m) => {
      if (sourceFilter !== "ALL" && m.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        m.studentName.toLowerCase().includes(q) ||
        m.registerNumber.toLowerCase().includes(q) ||
        m.subjectName.toLowerCase().includes(q) ||
        m.subjectCode.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [allApprovedMarks, search, sourceFilter]);

  const classAverage = useMemo(() => {
    if (!studentRanks.length) return 0;
    return Number((studentRanks.reduce((sum, s) => sum + s.percentage, 0) / studentRanks.length).toFixed(1));
  }, [studentRanks]);

  const topper = studentRanks[0] || null;

  const toggleSort = (key: RankSortKey) => {
    setRankSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "rank" || key === "name" ? "asc" : "desc" }
    );
  };

  const handleExportMarks = () => {
    if (!studentRanks.length) {
      toast.error("No marks available to export.");
      return;
    }
    const csv = arrayToCsv(
      studentRanks.map((s) => ({
        Rank: s.rank,
        RegisterNumber: s.registerNumber,
        StudentName: s.studentName,
        Department: s.department,
        Subjects: s.subjectsCount,
        TotalObtained: s.totalObtained,
        TotalMax: s.totalMax,
        Percentage: `${s.percentage}%`,
        CGPA: s.cgpa,
        Grade: s.grade,
        Result: s.resultStatus,
      }))
    );
    downloadBlob(new Blob([csv], { type: "text/csv" }), "erp-marks-rank-sheet.csv");
    toast.success("Marks & Rank sheet exported to CSV.");
  };

  const openEditDialog = (entry: MarkEntry) => {
    setEditingEntry(entry);
    setEntryDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingEntry(null);
    setEntryDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Marks, Ranks & Evaluation Integration</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isStudent
              ? "View your approved subject marks, total score, grade, and live class rank."
              : "College ERP marks ledger automatically synced with the Answer Sheet Evaluation Portal."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={syncNow} loading={isSyncing}>
            <RefreshCw className={cn("h-4 w-4", isSyncing && "animate-spin")} /> Sync EvalPortal
          </Button>
          {!isStudent && (
            <>
              <Button variant="outline" size="sm" onClick={handleExportMarks}>
                <Download className="h-4 w-4" /> Export Rank Sheet
              </Button>
              {canEdit && (
                <Button size="sm" onClick={openAddDialog}>
                  <Plus className="h-4 w-4" /> Enter Mark
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Live EvalSuite Connection Strip */}
      <Card className="border-primary-200/70 bg-gradient-to-r from-primary-50/70 via-background to-accent-50/60 dark:border-primary-900/50 dark:from-primary-950/30 dark:to-accent-950/20">
        <CardContent className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:items-center">
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                evalConnected ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-700"
              )}
            >
              {evalConnected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">
                  {evalConnected ? "Evaluation Portal Live Sync Active" : "Evaluation Portal Offline (Showing ERP Records)"}
                </span>
                <Badge variant={evalConnected ? "success" : "warning"} dot>
                  {evalConnected ? `${evalApproved.length} Approved Synced` : "localhost:5000 unreachable"}
                </Badge>
                {evalPending.length > 0 && (
                  <Badge variant="info">{evalPending.length} Pending Approval on Portal</Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {!evalConnected && typeof window !== "undefined" && window.location.protocol === "https:" && !import.meta.env.VITE_EVAL_API_URL
                  ? "HTTPS sites (like GitHub Pages) cannot read local http://localhost:5000 directly due to browser security. Use http://localhost:5174/ for live local sync with http://localhost:5173/."
                  : `Marks approved by faculty on the Answer Sheet Evaluation site automatically enter this ERP and update Totals & Ranks${lastSyncedAt ? ` · Last synced ${new Date(lastSyncedAt).toLocaleTimeString()}` : ""}.`}
              </p>
            </div>
          </div>

          <a
            href="http://localhost:5173/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            Open Eval Portal <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </CardContent>
      </Card>

      {/* Role-Based KPI Stat Cards */}
      {isStudent && myStudentSummary ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label={`Class Rank (of ${studentRanks.length})`}
            value={`#${myStudentSummary.rank}`}
            icon={<Trophy className="h-5 w-5" />}
            accent="amber"
          />
          <StatCard
            label="Total Marks"
            value={`${myStudentSummary.totalObtained}`}
            suffix={`/ ${myStudentSummary.totalMax}`}
            icon={<FileSpreadsheet className="h-5 w-5" />}
            accent="primary"
          />
          <StatCard
            label="Overall Percentage"
            value={`${myStudentSummary.percentage}%`}
            icon={<TrendingUp className="h-5 w-5" />}
            accent="accent"
          />
          <StatCard
            label={`Result · CGPA ${myStudentSummary.cgpa}`}
            value={myStudentSummary.grade}
            suffix={`(${myStudentSummary.resultStatus})`}
            icon={<Award className="h-5 w-5" />}
            accent="violet"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Students Ranked"
            value={String(studentRanks.length)}
            icon={<Award className="h-5 w-5" />}
            accent="primary"
          />
          <StatCard
            label="Class Average"
            value={`${classAverage}%`}
            icon={<TrendingUp className="h-5 w-5" />}
            accent="accent"
          />
          <StatCard
            label={topper ? `Rank #1 · ${topper.registerNumber}` : "Top Performer"}
            value={topper ? `${topper.percentage}%` : "—"}
            icon={<Trophy className="h-5 w-5" />}
            accent="amber"
          />
          <StatCard
            label="Approved Mark Entries"
            value={String(allApprovedMarks.length)}
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="violet"
          />
        </div>
      )}

      {/* Main Content Tabs */}
      {isStudent ? (
        <Tabs.Root defaultValue="my-marks" className="space-y-4">
          <Tabs.List className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-muted/40 p-1">
            <Tabs.Trigger
              value="my-marks"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              My Subject Marks ({myMarksEntries.length})
            </Tabs.Trigger>
            <Tabs.Trigger
              value="class-ranks"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Class Rank & Totals ({studentRanks.length})
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="my-marks" className="space-y-4">
            {myStudentSummary && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Approved Subject Marks — {myStudentSummary.studentName} ({myStudentSummary.registerNumber})</CardTitle>
                    <CardDescription>
                      Includes marks approved by faculty in the Evaluation Portal and internal ERP records.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div tabIndex={0} role="region" aria-label="Student subject marks" className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-y border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                          <tr>
                            <th scope="col" className="px-4 py-3">Subject</th>
                            <th scope="col" className="px-4 py-3">Assessment</th>
                            <th scope="col" className="px-4 py-3 text-right">Marks</th>
                            <th scope="col" className="px-4 py-3 text-center">% / Grade</th>
                            <th scope="col" className="px-4 py-3">Source</th>
                            <th scope="col" className="px-4 py-3">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {myMarksEntries.map((m) => (
                            <tr key={m.id} className="hover:bg-muted/30">
                              <td className="px-4 py-3">
                                <p className="font-medium">{m.subjectName}</p>
                                <p className="font-mono text-xs text-muted-foreground">{m.subjectCode} · {m.id}</p>
                              </td>
                              <td className="px-4 py-3 text-muted-foreground">{m.examType}</td>
                              <td className="px-4 py-3 text-right font-mono font-bold">
                                {m.marks} <span className="font-normal text-muted-foreground">/ {m.maxMarks}</span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="mr-1.5 font-mono text-xs">{m.percentage}%</span>
                                <Badge variant={m.grade === "RA" ? "danger" : "success"}>{m.grade}</Badge>
                              </td>
                              <td className="px-4 py-3">
                                {m.source === "EVAL_PORTAL" ? (
                                  <Badge variant="info"><Sparkles className="h-3 w-3" /> EvalPortal</Badge>
                                ) : (
                                  <Badge variant="secondary">ERP</Badge>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(m.date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Subject Score Breakdown</CardTitle>
                    <CardDescription>Percentage per subject slot</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={myStudentSummary.subjectMarks} margin={{ left: -20, top: 10 }}>
                        <CartesianGrid strokeDasharray="4 8" vertical={false} className="stroke-border" />
                        <XAxis dataKey="subjectCode" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                        <RTooltip
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid hsl(var(--border))",
                            background: "hsl(var(--popover))",
                            fontSize: 13,
                          }}
                          formatter={(val: number) => [`${val}%`, "Score"]}
                        />
                        <Bar dataKey="percentage" fill="#2563EB" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}
          </Tabs.Content>

          <Tabs.Content value="class-ranks">
            <RankLeaderboardTable
              rows={filteredRanks}
              search={search}
              onSearch={setSearch}
              rankSort={rankSort}
              onToggleSort={toggleSort}
              highlightReg={myStudentSummary?.registerNumber}
              onSelectStudent={setMarksheetStudent}
            />
          </Tabs.Content>
        </Tabs.Root>
      ) : (
        <Tabs.Root defaultValue="mark-entries" className="space-y-4">
          <Tabs.List className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-muted/40 p-1">
            <Tabs.Trigger
              value="mark-entries"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              All Mark Entries ({allApprovedMarks.length})
            </Tabs.Trigger>
            <Tabs.Trigger
              value="rank-sheet"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Rank & Total Sheet ({studentRanks.length})
            </Tabs.Trigger>
            <Tabs.Trigger
              value="eval-feed"
              className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              EvalPortal Live Feed ({evalApproved.length + evalPending.length})
            </Tabs.Trigger>
          </Tabs.List>

          {/* Tab 1: Rank & Total Sheet */}
          <Tabs.Content value="rank-sheet">
            <RankLeaderboardTable
              rows={filteredRanks}
              search={search}
              onSearch={setSearch}
              rankSort={rankSort}
              onToggleSort={toggleSort}
              onSelectStudent={setMarksheetStudent}
            />
          </Tabs.Content>

          {/* Tab 2: Editable Mark Entries */}
          <Tabs.Content value="mark-entries">
            <Card>
              <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="w-full sm:w-72">
                    <Input
                      icon={<Search className="h-4 w-4" />}
                      placeholder="Search student, reg no., subject, EV ID…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <div className="w-full sm:w-52">
                    <Select value={sourceFilter} onValueChange={(v) => setSourceFilter(v as typeof sourceFilter)}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Sources" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All Sources</SelectItem>
                        <SelectItem value="EVAL_PORTAL">Evaluation Portal Only</SelectItem>
                        <SelectItem value="ERP_MANUAL">ERP Manual Entries</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {canEdit && (
                  <Button size="sm" onClick={openAddDialog}>
                    <Plus className="h-4 w-4" /> Add Manual Mark
                  </Button>
                )}
              </div>

              {filteredEntries.length === 0 ? (
                <EmptyState
                  icon={<FileSpreadsheet className="h-7 w-7" />}
                  title="No matching mark entries"
                  description="Try adjusting your search or sync approved marks from the Evaluation Portal."
                />
              ) : (
                <div tabIndex={0} role="region" aria-label="Approved mark entries" className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-4 py-3">Ref ID</th>
                        <th scope="col" className="px-4 py-3">Student</th>
                        <th scope="col" className="px-4 py-3">Subject</th>
                        <th scope="col" className="px-4 py-3">Assessment</th>
                        <th scope="col" className="px-4 py-3 text-right">Marks</th>
                        <th scope="col" className="px-4 py-3 text-center">Grade</th>
                        <th scope="col" className="px-4 py-3">Source</th>
                        <th scope="col" className="px-4 py-3">Date</th>
                        {canEdit && <th scope="col" className="px-4 py-3 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredEntries.map((m) => (
                        <tr key={m.id} className="hover:bg-muted/30">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-primary-600">{m.id}</td>
                          <td className="px-4 py-3">
                            <p className="font-medium">{m.studentName}</p>
                            <p className="font-mono text-xs text-muted-foreground">{m.registerNumber}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium">{m.subjectName}</p>
                            <p className="font-mono text-xs text-muted-foreground">{m.subjectCode}</p>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">{m.examType}</td>
                          <td className="px-4 py-3 text-right font-mono font-bold">
                            {m.marks} <span className="font-normal text-muted-foreground">/ {m.maxMarks}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="mr-1.5 font-mono text-xs">{m.percentage}%</span>
                            <Badge variant={m.grade === "RA" ? "danger" : "success"}>{m.grade}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            {m.source === "EVAL_PORTAL" ? (
                              <Badge variant="info"><Sparkles className="h-3 w-3" /> EvalPortal</Badge>
                            ) : (
                              <Badge variant="secondary">ERP Manual</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(m.date)}</td>
                          {canEdit && (
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  aria-label={`Edit ${m.id}`}
                                  onClick={() => openEditDialog(m)}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                {m.source === "ERP_MANUAL" && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    aria-label={`Delete ${m.id}`}
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => deleteManualMark(m.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </Tabs.Content>

          {/* Tab 3: Live Evaluation Portal Feed */}
          <Tabs.Content value="eval-feed" className="space-y-4">
            <Card>
              <CardHeader className="flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Answer Sheet Evaluation Portal Feed (http://localhost:5173/)</CardTitle>
                  <CardDescription>
                    Approved evaluations enter the ERP automatically. Pending or Flagged evaluations appear once faculty clicks Approve on the Evaluation Portal.
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={syncNow} loading={isSyncing}>
                  <RefreshCw className="h-4 w-4" /> Refresh Feed
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {!evalConnected ? (
                  <EmptyState
                    icon={<WifiOff className="h-7 w-7" />}
                    title="Evaluation Portal server offline"
                    description="Start evalsuite-erp (port 5000) to stream live answer sheet approvals into the ERP."
                  />
                ) : (
                  <div tabIndex={0} role="region" aria-label="Evaluation portal records" className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-y border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                        <tr>
                          <th scope="col" className="px-4 py-3">Eval ID</th>
                          <th scope="col" className="px-4 py-3">Student</th>
                          <th scope="col" className="px-4 py-3">Subject</th>
                          <th scope="col" className="px-4 py-3 text-right">Score</th>
                          <th scope="col" className="px-4 py-3">Portal Status</th>
                          <th scope="col" className="px-4 py-3">ERP Entry Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {[...evalPending, ...evalApproved].map((item) => (
                          <tr key={item.id} className="hover:bg-muted/30">
                            <td className="px-4 py-3 font-mono text-xs font-semibold">{item.id}</td>
                            <td className="px-4 py-3">
                              <p className="font-medium">{item.studentName}</p>
                              <p className="font-mono text-xs text-muted-foreground">{item.registerNumber}</p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium">{item.subjectName}</p>
                              <p className="font-mono text-xs text-muted-foreground">{item.subjectCode} · {item.examType}</p>
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-semibold">
                              {item.marks} / {item.maxMarks}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  item.evalStatus === "Approved"
                                    ? "success"
                                    : item.evalStatus === "Flagged"
                                      ? "danger"
                                      : "warning"
                                }
                                dot
                              >
                                {item.evalStatus}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">
                              {item.evalStatus === "Approved" ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Entered in ERP Ranks
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs text-amber-600">
                                  <Clock className="h-3.5 w-3.5" /> Waiting for Approve on 5173
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </Tabs.Content>
        </Tabs.Root>
      )}

      {/* Add / Edit Marks Dialog */}
      <MarkEntryDialog
        open={entryDialogOpen}
        onOpenChange={setEntryDialogOpen}
        editingEntry={editingEntry}
        onCreate={addMark}
        onUpdate={updateMark}
      />

      {/* Student Full Marksheet Modal */}
      <StudentMarksheetDialog
        student={marksheetStudent}
        open={Boolean(marksheetStudent)}
        onOpenChange={(open) => {
          if (!open) setMarksheetStudent(null);
        }}
        canEdit={canEdit}
        onEditEntry={openEditDialog}
      />
    </div>
  );
}

function RankLeaderboardTable({
  rows,
  search,
  onSearch,
  rankSort,
  onToggleSort,
  highlightReg,
  onSelectStudent,
}: {
  rows: StudentRankSummary[];
  search: string;
  onSearch: (val: string) => void;
  rankSort: { key: RankSortKey; dir: "asc" | "desc" };
  onToggleSort: (key: RankSortKey) => void;
  highlightReg?: string;
  onSelectStudent: (s: StudentRankSummary) => void;
}) {
  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-72">
          <Input
            icon={<Search className="h-4 w-4" />}
            placeholder="Search register no. or student name…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Totals aggregate latest approved score per subject & assessment slot. Click a row to view full marksheet.
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-7 w-7" />}
          title="No student marks found"
          description="Approve answer sheets on the Evaluation Portal or add marks manually to generate ranks."
        />
      ) : (
        <div tabIndex={0} role="region" aria-label="Student rank and total marks table" className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3"
                  aria-sort={rankSort.key === "rank" ? (rankSort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => onToggleSort("rank")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                  >
                    Rank <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3">Reg. No</th>
                <th
                  scope="col"
                  className="px-4 py-3"
                  aria-sort={rankSort.key === "name" ? (rankSort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => onToggleSort("name")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                  >
                    Student <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-center">Subjects</th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right"
                  aria-sort={rankSort.key === "total" ? (rankSort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => onToggleSort("total")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                  >
                    Total <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right"
                  aria-sort={rankSort.key === "percentage" ? (rankSort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  <button
                    type="button"
                    aria-description="Sortable"
                    onClick={() => onToggleSort("percentage")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                  >
                    % / CGPA <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-center">Grade</th>
                <th scope="col" className="px-4 py-3">Result</th>
                <th scope="col" className="px-4 py-3 text-right">Marksheet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((s) => {
                const isSelf = highlightReg && s.registerNumber === highlightReg;
                return (
                  <tr
                    key={s.registerNumber}
                    onClick={() => onSelectStudent(s)}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-muted/40",
                      isSelf && "bg-primary-50/70 dark:bg-primary-950/30"
                    )}
                  >
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex h-7 min-w-[28px] items-center justify-center rounded-full px-2 font-mono text-xs font-bold",
                          s.rank === 1
                            ? "bg-amber-100 text-amber-800"
                            : s.rank === 2
                              ? "bg-slate-200 text-slate-800"
                              : s.rank === 3
                                ? "bg-orange-100 text-orange-800"
                                : "bg-muted text-muted-foreground"
                        )}
                      >
                        #{s.rank}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{s.registerNumber}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{s.studentName}</span>
                        {isSelf && <Badge variant="default">You</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{s.department}</p>
                    </td>
                    <td className="px-4 py-3 text-center font-mono">{s.subjectsCount}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold">
                      {s.totalObtained} <span className="font-normal text-muted-foreground">/ {s.totalMax}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono font-semibold">{s.percentage}%</span>
                      <span className="ml-1.5 text-xs text-muted-foreground">({s.cgpa})</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={s.grade === "RA" ? "danger" : "success"}>{s.grade}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={s.resultStatus === "REAPPEAR" ? "danger" : s.resultStatus === "DISTINCTION" ? "info" : "success"}>
                        {s.resultStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStudent(s);
                        }}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
