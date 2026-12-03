import { Users, GraduationCap, Building2, BookOpen, CalendarCheck, ArrowRight, Megaphone, Plus, UserPlus, CalendarPlus, Trophy, FileSpreadsheet } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { StatCard } from "@/components/shared/StatCard";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { useAttendanceTrend, useDashboardStats, useDepartmentDistribution, useRecentActivities, useUpcomingEvents } from "@/hooks/useDashboard";
import { useMarks } from "@/hooks/useMarks";
import { formatDate } from "@/lib/utils";

const eventBadge: Record<string, "info" | "warning" | "default" | "success"> = {
  exam: "warning",
  holiday: "success",
  event: "info",
  deadline: "default",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: trend } = useAttendanceTrend();
  const { data: distribution } = useDepartmentDistribution();
  const { data: activities } = useRecentActivities();
  const { data: events } = useUpcomingEvents();
  const { evalConnected, evalApproved, studentRanks, allApprovedMarks } = useMarks();

  const myRank = user?.role === "STUDENT"
    ? studentRanks.find((s) => (user.registerNumber ? s.registerNumber === user.registerNumber.toUpperCase() : s.studentName === user.name)) || studentRanks[0]
    : null;

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-secondary-900 via-secondary-900 to-primary-900 p-6 text-white sm:p-8">
        <div className="absolute inset-0 bg-mesh opacity-60" />
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-secondary-300">{formatDate(new Date(), { weekday: "long" })}</p>
            <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Welcome back, {user?.name?.split(" ")[0] || "there"} 👋</h1>
            <p className="mt-2 max-w-lg text-sm text-secondary-300">
              Here's what's happening across your institution today. Attendance is trending up 3.2% this month.
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/examination">
              <Button variant="accent" size="sm"><Trophy className="h-4 w-4" /> Marks & Ranks</Button>
            </Link>
            <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
              View calendar
            </Button>
          </div>
        </div>
      </div>

      {myRank && (
        <Card className="border-primary-200/70 bg-primary-50/40 dark:border-primary-900/40 dark:bg-primary-950/20">
          <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  Your ERP Academic Standing · Rank #{myRank.rank} of {studentRanks.length}
                </p>
                <p className="text-xs text-muted-foreground">
                  Total: {myRank.totalObtained}/{myRank.totalMax} ({myRank.percentage}%) · CGPA {myRank.cgpa} · Grade {myRank.grade}
                </p>
              </div>
            </div>
            <Link to="/examination">
              <Button size="sm" variant="outline">View Subject Marks <ArrowRight className="h-3.5 w-3.5" /></Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {!myRank && evalConnected && evalApproved.length > 0 && (
        <Card className="border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success" dot>EvalPortal Live Sync</Badge>
                <span className="text-sm font-semibold">
                  {evalApproved.length} Approved Mark Entries Synced
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {evalApproved.slice(0, 4).map((m) => (
                  <span key={m.id} className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5">
                    <strong className="text-foreground">{m.studentName}</strong> ({m.registerNumber}):{" "}
                    <span className="font-mono font-semibold text-primary-600">{m.marks}/{m.maxMarks}</span>
                  </span>
                ))}
              </div>
            </div>
            <Link to="/examination" className="shrink-0">
              <Button size="sm" variant="default">View Marks &amp; Ranks <ArrowRight className="h-3.5 w-3.5" /></Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsLoading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Students" value={stats.totalStudents.toLocaleString("en-IN")} icon={<GraduationCap className="h-5 w-5" />} trend={stats.studentsGrowth} accent="primary" />
            <StatCard label="Total Faculty" value={stats.totalFaculty.toLocaleString("en-IN")} icon={<Users className="h-5 w-5" />} trend={stats.facultyGrowth} accent="accent" />
            <StatCard label="Departments" value={String(stats.totalDepartments)} icon={<Building2 className="h-5 w-5" />} accent="violet" />
            <StatCard label="Active Courses" value={String(stats.totalCourses)} icon={<BookOpen className="h-5 w-5" />} accent="amber" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Attendance chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Attendance Trend</CardTitle>
              <CardDescription>Monthly average vs. institutional target</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary-600" /> Actual</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-secondary-300" /> Target</span>
            </div>
          </CardHeader>
          <CardContent className="h-72 pt-2">
            {trend ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ left: -20, right: 10, top: 10 }}>
                  <defs>
                    <linearGradient id="attendanceFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 8" vertical={false} className="stroke-border" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "currentColor" }} className="text-muted-foreground" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "currentColor" }} className="text-muted-foreground" domain={[70, 100]} />
                  <RTooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--popover))", fontSize: 13 }}
                    formatter={(v: number) => [`${v}%`, "Attendance"]}
                  />
                  <Area type="monotone" dataKey="target" stroke="#94A3B8" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="attendance" stroke="#2563EB" strokeWidth={2.5} fill="url(#attendanceFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </CardContent>
        </Card>

        {/* Department distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
            <CardDescription>Students by department</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={distribution} dataKey="students" nameKey="department" innerRadius={55} outerRadius={80} paddingAngle={3} cornerRadius={6}>
                    {distribution.map((d, i) => (
                      <Cell key={i} fill={d.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <RTooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--popover))", fontSize: 13 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest actions across your institution</CardDescription>
            </div>
            <Button variant="ghost" size="sm">View all <ArrowRight className="h-3.5 w-3.5" /></Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {activities ? (
              activities.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/60 transition-colors">
                  <Avatar name={a.actor} src={a.avatarUrl} size={34} />
                  <p className="min-w-0 flex-1 truncate text-sm">
                    <span className="font-medium">{a.actor}</span> <span className="text-muted-foreground">{a.action}</span>{" "}
                    <span className="font-medium">{a.target}</span>
                  </p>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(a.timestamp, { month: "short", day: "numeric" })}</span>
                </div>
              ))
            ) : (
              Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
            )}
          </CardContent>
        </Card>

        {/* Upcoming events + quick actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CalendarCheck className="h-4 w-4 text-primary-600" /> Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {events ? (
                events.map((e) => (
                  <div key={e.id} className="flex items-start gap-3">
                    <div className="flex h-9 w-9 flex-col items-center justify-center rounded-lg bg-muted text-[10px] font-semibold leading-none">
                      <span>{formatDate(e.date, { month: "short" }).slice(0, 3)}</span>
                      <span className="text-sm">{new Date(e.date).getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{e.title}</p>
                      <Badge variant={eventBadge[e.type]} className="mt-1">{e.type}</Badge>
                    </div>
                  </div>
                ))
              ) : (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Megaphone className="h-4 w-4 text-accent-600" /> Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {[
                { label: "Marks & Ranks", icon: FileSpreadsheet, to: "/examination" },
                { label: "Add Student", icon: UserPlus, to: "/students" },
                { label: "Mark Attendance", icon: CalendarPlus, to: "/attendance" },
                { label: "New Department", icon: Plus, to: "/departments" },
              ].map((a) => (
                <Link key={a.label} to={a.to} className="flex flex-col items-center gap-1.5 rounded-xl border border-border p-3 text-center transition-colors hover:border-primary-300 hover:bg-primary-50/50">
                  <a.icon className="h-4 w-4 text-primary-600" />
                  <span className="text-xs font-medium">{a.label}</span>
                </Link>
              ))}
            </CardContent>
            {evalConnected && (
              <div className="border-t border-border px-6 py-3 space-y-2">
                <p className="text-xs text-muted-foreground">
                  EvalPortal Live: <strong className="text-emerald-600">{evalApproved.length} approved</strong> mark entries synced
                </p>
                {allApprovedMarks.slice(0, 3).map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium">{m.id} · {m.studentName}</span>
                    <span className="shrink-0 font-mono text-primary-600">{m.marks}/{m.maxMarks}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
