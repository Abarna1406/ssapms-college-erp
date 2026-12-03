import { Layers } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function SubjectsPage() {
  return (
    <ModuleComingSoon
      icon={Layers}
      title="Subject Management"
      description="Map subjects to faculty and departments with credit allocation."
      features={["Subject code & credit setup", "Faculty-subject mapping", "Department mapping", "Semester-wise subject grouping"]}
    />
  );
}
