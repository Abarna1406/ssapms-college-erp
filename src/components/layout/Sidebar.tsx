import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronsLeft, GraduationCap, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/context/SidebarContext";
import { useAuth } from "@/context/AuthContext";
import { navSections } from "./navConfig";
import { Avatar } from "@/components/ui/Avatar";
import { Tooltip } from "@/components/ui/Tooltip";

export function Sidebar() {
  const { collapsed, toggle, mobileOpen, setMobileOpen } = useSidebar();
  const { user } = useAuth();

  const content = (
    <div className="flex h-full flex-col bg-secondary-900 text-secondary-100">
      {/* Brand */}
      <div className={cn("flex items-center gap-3 px-5 py-5", collapsed && "justify-center px-2")}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 shadow-glow">
          <GraduationCap className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-white">SSAPMS</p>
            <p className="truncate text-[11px] text-secondary-400">Attendance & Performance</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto scrollbar-thin px-3 pb-4">
        {navSections.map((section) => {
          const items = section.items.filter((it) => !it.roles || !user || it.roles.includes(user.role));
          if (!items.length) return null;
          return (
            <div key={section.title}>
              {!collapsed && (
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-secondary-500">{section.title}</p>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const linkEl = (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                          collapsed && "justify-center px-2",
                          isActive
                            ? "bg-primary-600/15 text-white"
                            : "text-secondary-300 hover:bg-white/5 hover:text-white"
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="active-nav-pill"
                              className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary-400 to-accent-400"
                            />
                          )}
                          <item.icon className={cn("h-[18px] w-[18px] shrink-0", isActive ? "text-primary-400" : "text-secondary-400 group-hover:text-secondary-200")} />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  );
                  return collapsed ? (
                    <Tooltip key={item.path} content={item.label}>
                      {linkEl}
                    </Tooltip>
                  ) : (
                    linkEl
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Upgrade / info card */}
      {!collapsed && (
        <div className="mx-3 mb-3 rounded-xl bg-gradient-to-br from-primary-600/20 to-accent-600/20 border border-white/10 p-3.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-accent-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="text-[11px] font-semibold uppercase tracking-wide">NAAC Ready</span>
          </div>
          <p className="text-xs leading-relaxed text-secondary-300">Compliance reports auto-generated for accreditation cycles.</p>
        </div>
      )}

      {/* Profile card */}
      <div className={cn("flex items-center gap-3 border-t border-white/10 px-4 py-3.5", collapsed && "justify-center px-2")}>
        <Avatar src={user?.avatarUrl} name={user?.name || "User"} size={34} />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-secondary-400">{user?.designation || user?.role}</p>
          </div>
        )}
      </div>

      <button
        onClick={toggle}
        className="hidden lg:flex items-center justify-center gap-2 border-t border-white/10 py-2.5 text-xs font-medium text-secondary-400 hover:bg-white/5 hover:text-white transition-colors"
      >
        <ChevronsLeft className={cn("h-3.5 w-3.5 transition-transform duration-300", collapsed && "rotate-180")} />
        {!collapsed && "Collapse"}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 264 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-0 hidden h-screen shrink-0 lg:block"
      >
        {content}
      </motion.aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-0 h-full w-[264px]"
          >
            {content}
          </motion.div>
        </div>
      )}
    </>
  );
}
