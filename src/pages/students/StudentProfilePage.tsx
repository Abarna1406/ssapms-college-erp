import { useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import * as Tabs from "@radix-ui/react-tabs";
import { ArrowLeft, Mail, Phone, MapPin, Droplet, Cake, Users, Pencil, Download, CalendarCheck, TrendingUp, Trophy } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip as RTooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { useStudent } from "@/hooks/useStudents";
import { useMarks } from "@/hooks/useMarks";
import { formatDate, cn } from "@/lib/utils";

const attendanceHistory = [
  { month: "Feb", pct: 88 }, { month: "Mar", pct: 91 }, { month: "Apr", pct: 79 },
  { month: "May", pct: 94 }, { month: "Jun", pct: 90 }, { month: "Jul", pct: 92 },
];
const marksHistory = [
  { subject: "DSA", internal: 42, external: 78 }, { subject: "DBMS", internal: 38, external: 71 },
  { subject: "OS", internal: 45, external: 82 }, { subject: "CN", internal: 36, external: 68 },
];

export default function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: student, isLoading } = useStudent(id);
  const { studentRanks } = useMarks();

  const liveSummary = useMemo(() => {
    if (!student) return null;
    return studentRanks.find((r) => r.registerNumber === student.registerNumber.toUpperCase()) || null;
  }, [student, studentRanks]);

  const effectiveCgpa = liveSummary ? liveSummary.cgpa : student?.cgpa ?? 0;

  if (isLoading || !student) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <button onClick={() => navigate("/students")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to Students
      </button>

      {/* Header card */}
      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary-600 to-accent-600" />
        <CardContent className="relative -mt-12 pb-5">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar src={student.profileImageUrl} name={student.name} size={88} className="ring-4 ring-card" />
              <div className="pb-1">
                <h1 className="font-display text-xl font-bold">{student.name}</h1>
                <p className="text-sm text-muted-foreground">{student.registerNumber} · {student.department}</p>
                <div className="mt-1.5"><StatusBadge status={student.status} /></div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm"><Download className="h-4 w-4" /> Export PDF</Button>
              <Button size="sm"><Pencil className="h-4 w-4" /> Edit Profile</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={student.email} />
              <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={student.phone} />
              <InfoRow icon={<MapPin className="h-4 w-4" />} label="Address" value={student.address} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Personal Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <InfoRow icon={<Cake className="h-4 w-4" />} label="Date of Birth" value={formatDate(student.dob)} />
              <InfoRow icon={<Droplet className="h-4 w-4" />} label="Blood Group" value={student.bloodGroup} />
              <InfoRow icon={<Users className="h-4 w-4" />} label="Gender" value={student.gender.charAt(0) + student.gender.slice(1).toLowerCase()} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Guardian Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <InfoRow icon={<Users className="h-4 w-4" />} label="Name" value={student.guardianName} />
              <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={student.guardianPhone} />
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4 lg:col-span-2">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Overall Attendance</p>
                <CalendarCheck className="h-4 w-4 text-primary-600" />
              </div>
              <p className="mt-2 text-2xl font-bold">{student.attendancePercentage}%</p>
              <Progress value={student.attendancePercentage} className="mt-3" />
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{liveSummary ? `CGPA · Rank #${liveSummary.rank}` : "Current CGPA"}</p>
                <TrendingUp className="h-4 w-4 text-accent-600" />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {effectiveCgpa.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">/ 10</span>
              </p>
              <Progress value={effectiveCgpa * 10} className="mt-3" indicatorClassName="from-accent-500 to-accent-600" />
            </Card>
          </div>

          <Card>
            <Tabs.Root defaultValue="attendance">
              <Tabs.List className="flex gap-1 border-b border-border px-5 pt-4">
                {[{ v: "attendance", l: "Attendance" }, { v: "marks", l: "Performance" }, { v: "timeline", l: "Activity Timeline" }].map((t) => (
                  <Tabs.Trigger
                    key={t.v}
                    value={t.v}
                    className={cn("rounded-t-lg px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:text-primary-600 data-[state=active]:border-b-2 data-[state=active]:border-primary-600")}
                  >
                    {t.l}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <Tabs.Content value="attendance" className="p-5">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={attendanceHistory} margin={{ left: -20, top: 10 }}>
                      <defs>
                        <linearGradient id="studentAttendance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 8" vertical={false} className="stroke-border" />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} domain={[60, 100]} />
                      <RTooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--popover))", fontSize: 13 }} />
                      <Area type="monotone" dataKey="pct" stroke="#14B8A6" strokeWidth={2.5} fill="url(#studentAttendance)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Tabs.Content>
              <Tabs.Content value="marks" className="space-y-4 p-5">
                {liveSummary ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3.5">
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <Badge variant="default" className="gap-1"><Trophy className="h-3.5 w-3.5" /> Rank #{liveSummary.rank}</Badge>
                        <span>Total: <strong className="font-mono">{liveSummary.totalObtained} / {liveSummary.totalMax}</strong></span>
                        <span>Percentage: <strong className="font-mono">{liveSummary.percentage}%</strong></span>
                        <Badge variant="success">Grade {liveSummary.grade}</Badge>
                      </div>
                      <Link to="/examination" className="text-xs font-medium text-primary-600 hover:underline">
                        Open Marks & Results →
                      </Link>
                    </div>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={liveSummary.subjectMarks} margin={{ left: -20, top: 10 }}>
                          <CartesianGrid strokeDasharray="4 8" vertical={false} className="stroke-border" />
                          <XAxis dataKey="subjectCode" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                          <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                          <RTooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--popover))", fontSize: 13 }} formatter={(v: number) => [`${v}%`, "Percentage"]} />
                          <Bar dataKey="percentage" fill="#2563EB" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={marksHistory} margin={{ left: -20, top: 10 }}>
                        <CartesianGrid strokeDasharray="4 8" vertical={false} className="stroke-border" />
                        <XAxis dataKey="subject" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                        <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                        <RTooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", background: "hsl(var(--popover))", fontSize: 13 }} />
                        <Bar dataKey="internal" fill="#2563EB" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="external" fill="#14B8A6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Tabs.Content>
              <Tabs.Content value="timeline" className="space-y-4 p-5">
                {["Marked present — Data Structures Lab", "Internal Assessment I submitted — DBMS", "Profile details updated by Admin"].map((t, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary-500" />
                    <div>
                      <p className="text-sm">{t}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(new Date(Date.now() - i * 86400000 * 2))}</p>
                    </div>
                  </div>
                ))}
              </Tabs.Content>
            </Tabs.Root>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{value}</p>
      </div>
    </div>
  );
}
