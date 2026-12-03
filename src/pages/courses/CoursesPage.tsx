import { BookOpen } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function CoursesPage() {
  return (
    <ModuleComingSoon
      icon={BookOpen}
      title="Course Management"
      description="Manage semester-wise courses, credits and course types across departments."
      features={["Course code & credit mapping", "Department-wise course catalog", "Course type classification", "Active / inactive status control"]}
    />
  );
}
