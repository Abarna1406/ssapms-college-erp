import { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon,
  trend,
  suffix,
  accent = "primary",
}: {
  label: string;
  value: string;
  icon: ReactNode;
  trend?: number;
  suffix?: string;
  accent?: "primary" | "accent" | "amber" | "violet";
}) {
  const accents: Record<string, string> = {
    primary: "from-primary-500 to-primary-600",
    accent: "from-accent-500 to-accent-600",
    amber: "from-amber-400 to-amber-500",
    violet: "from-violet-500 to-violet-600",
  };

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
      <Card className="relative overflow-hidden p-5">
        <div className={cn("absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-[0.08]", accents[accent])} />
        <div className="flex items-start justify-between">
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-soft", accents[accent])}>
            {icon}
          </div>
          {trend !== undefined && (
            <span className={cn("flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium", trend >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600")}>
              {trend >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
        <p className="mt-4 text-2xl font-bold font-display tracking-tight">
          {value}
          {suffix && <span className="ml-0.5 text-base font-medium text-muted-foreground">{suffix}</span>}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{label}</p>
      </Card>
    </motion.div>
  );
}
