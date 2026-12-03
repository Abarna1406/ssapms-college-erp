import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

const labelMap: Record<string, string> = {
  dashboard: "Dashboard",
  departments: "Departments",
  students: "Students",
  faculty: "Faculty",
  courses: "Courses",
  subjects: "Subjects",
  attendance: "Attendance",
  timetable: "Timetable",
  examination: "Examination",
  reports: "Reports",
  settings: "Settings",
  profile: "Profile",
  admin: "Administration",
  roles: "Roles & Permissions",
  "audit-logs": "Audit Logs",
};

export function Breadcrumb() {
  const location = useLocation();
  const parts = location.pathname.split("/").filter(Boolean);

  if (!parts.length) return null;

  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link to="/dashboard" className="flex items-center hover:text-foreground transition-colors">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {parts.map((part, i) => {
        const path = "/" + parts.slice(0, i + 1).join("/");
        const isLast = i === parts.length - 1;
        const isId = /^[0-9a-f-]{6,}$/i.test(part);
        return (
          <span key={path} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-border" />
            {isLast || isId ? (
              <span className={isLast ? "font-medium text-foreground" : ""}>{isId ? "Details" : labelMap[part] || part}</span>
            ) : (
              <Link to={path} className="hover:text-foreground transition-colors">
                {labelMap[part] || part}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
