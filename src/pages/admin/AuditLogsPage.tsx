import { ScrollText } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function AuditLogsPage() {
  return (
    <ModuleComingSoon
      icon={ScrollText}
      title="Audit Logs"
      description="Full traceability of every create, update and delete action across the system."
      features={["Actor, action & target tracking", "IP address logging", "Module-level filtering", "Exportable compliance trail"]}
    />
  );
}
