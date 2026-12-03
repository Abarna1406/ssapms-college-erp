import { ShieldCheck } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function RolesPage() {
  return (
    <ModuleComingSoon
      icon={ShieldCheck}
      title="Roles & Permissions"
      description="Fine-grained, role-based access control for Admin, HOD, Faculty and Student roles."
      features={["Role-based UI visibility", "Module-level permission grid", "Custom role creation", "Permission audit trail"]}
    />
  );
}
