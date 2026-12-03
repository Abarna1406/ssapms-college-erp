import {
  LayoutDashboard, Building2, GraduationCap, Users, BookOpen, Layers,
  CalendarCheck, CalendarClock, FileSpreadsheet, BarChart3, ShieldCheck,
  Settings, ScrollText,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  roles?: Array<"ADMIN" | "HOD" | "FACULTY" | "STUDENT">;
  badge?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Academics",
    items: [
      { label: "Departments", path: "/departments", icon: Building2, roles: ["ADMIN", "HOD"] },
      { label: "Students", path: "/students", icon: GraduationCap },
      { label: "Faculty", path: "/faculty", icon: Users, roles: ["ADMIN", "HOD"] },
      { label: "Courses", path: "/courses", icon: BookOpen },
      { label: "Subjects", path: "/subjects", icon: Layers },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Attendance", path: "/attendance", icon: CalendarCheck },
      { label: "Timetable", path: "/timetable", icon: CalendarClock },
      { label: "Marks & Results", path: "/examination", icon: FileSpreadsheet, badge: "Live" },
      { label: "Reports", path: "/reports", icon: BarChart3 },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Roles & Permissions", path: "/admin/roles", icon: ShieldCheck, roles: ["ADMIN"] },
      { label: "Audit Logs", path: "/admin/audit-logs", icon: ScrollText, roles: ["ADMIN"] },
      { label: "Settings", path: "/settings", icon: Settings },
    ],
  },
];
