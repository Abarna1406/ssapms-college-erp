import { ReactNode } from "react";
import { motion } from "framer-motion";
import { GraduationCap, ShieldCheck, BarChart3, Users } from "lucide-react";

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left — brand panel */}
      <div className="relative hidden overflow-hidden bg-secondary-950 lg:flex lg:flex-col lg:justify-between p-12 bg-mesh">
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.07) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 shadow-glow">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-white">SSAPMS</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 max-w-md">
          <h1 className="font-display text-3xl font-bold leading-tight text-white xl:text-4xl">
            One platform for attendance, performance & everything academic.
          </h1>
          <p className="mt-4 text-secondary-300">
            Trusted by departments across engineering colleges to track 5,000+ students, automate reports and simplify compliance.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { icon: Users, label: "5,200+ Students" },
              { icon: BarChart3, label: "312 Courses" },
              { icon: ShieldCheck, label: "NAAC Ready" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                <s.icon className="h-4 w-4 text-accent-400" />
                <p className="mt-2 text-xs font-medium text-secondary-200">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="relative z-10 text-xs text-secondary-500">© {new Date().getFullYear()} SSAPMS. All rights reserved.</p>
      </div>

      {/* Right — form panel */}
      <div className="flex items-center justify-center bg-surface p-6 dark:bg-background sm:p-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold">SSAPMS</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground">{title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
