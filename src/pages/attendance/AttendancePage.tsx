import { CalendarCheck } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function AttendancePage() {
  return (
    <ModuleComingSoon
      icon={CalendarCheck}
      title="Attendance"
      description="Daily, monthly, subject-wise and faculty-wise attendance tracking."
      features={["Calendar view attendance grid", "Late entry & absent reason logging", "Subject / faculty / student-wise reports", "Export attendance to PDF"]}
    />
  );
}
