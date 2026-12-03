import { BarChart3 } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function ReportsPage() {
  return (
    <ModuleComingSoon
      icon={BarChart3}
      title="Reports"
      description="Generate attendance, performance and department-wide analytical reports."
      features={["Attendance & performance reports", "Department comparison charts", "Downloadable PDF / Excel exports", "Scheduled report generation"]}
    />
  );
}
