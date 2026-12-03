import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function ModuleComingSoon({ icon: Icon, title, description, features }: { icon: LucideIcon; title: string; description: string; features: string[] }) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <Card className="relative overflow-hidden p-10">
        <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gradient-to-br from-primary-500/10 to-accent-500/10" />
        <div className="relative z-10 mx-auto max-w-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-glow">
            <Icon className="h-7 w-7" />
          </div>
          <Badge className="mt-5">In active development</Badge>
          <h2 className="mt-3 font-display text-xl font-bold">{title} module</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This module's data layer and API contracts are already wired up. The full interface is next in our build queue for this sprint.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-2 text-left sm:grid-cols-2">
            {features.map((f) => (
              <div key={f} className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-sm">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" /> {f}
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
