import { Badge } from "@/components/ui/Badge";

const map: Record<string, { variant: "success" | "danger" | "warning" | "secondary" | "info"; label?: string }> = {
  ACTIVE: { variant: "success" },
  INACTIVE: { variant: "secondary" },
  GRADUATED: { variant: "info" },
  SUSPENDED: { variant: "danger" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = map[status] || { variant: "secondary" as const };
  return (
    <Badge variant={config.variant} dot>
      {config.label || status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}
