import { useState } from "react";
import { Link } from "react-router-dom";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Search, Bell, Sun, Moon, LogOut, User, Settings, ChevronDown, Command as CommandIcon, HelpCircle } from "lucide-react";
import { useSidebar } from "@/context/SidebarContext";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import { Breadcrumb } from "./Breadcrumb";
import { Input } from "@/components/ui/Input";
import { formatDate } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { axiosClient } from "@/api/axiosClient";
import type { Notification } from "@/types/common";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";

export function Header() {
  const { toggle, setMobileOpen } = useSidebar();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => axiosClient.get<Notification[]>("/notifications").then((r) => r.data),
  });
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-6">
        <button onClick={() => { toggle(); setMobileOpen(true); }} className="rounded-lg p-2 hover:bg-muted lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <button onClick={toggle} className="hidden rounded-lg p-2 hover:bg-muted lg:flex">
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden md:block">
          <Breadcrumb />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="relative hidden md:block">
            <Input
              icon={<Search className="h-4 w-4" />}
              placeholder="Search anything…"
              className="w-64 bg-muted/60 border-transparent"
              readOnly
              onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground flex items-center gap-0.5">
              <CommandIcon className="h-2.5 w-2.5" />K
            </kbd>
          </div>

          <button onClick={toggleTheme} className="rounded-lg p-2.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="block"
              >
                {theme === "light" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
              </motion.span>
            </AnimatePresence>
          </button>

          <DropdownMenu.Root open={notifOpen} onOpenChange={setNotifOpen}>
            <DropdownMenu.Trigger asChild>
              <button className="relative rounded-lg p-2.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <Bell className="h-[18px] w-[18px]" />
                {unread > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-background">
                    {unread}
                  </span>
                )}
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={10} className="z-50 w-80 rounded-xl border border-border bg-popover shadow-2xl animate-fade-in">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="font-semibold text-sm">Notifications</p>
                  <span className="text-xs text-primary-600 font-medium">{unread} new</span>
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-thin">
                  {notifications.map((n) => (
                    <div key={n.id} className="flex gap-3 border-b border-border/60 px-4 py-3 last:border-0 hover:bg-muted/50">
                      <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary-500"}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-tight">{n.title}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{n.message}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground/70">{formatDate(n.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/notifications" className="block px-4 py-2.5 text-center text-xs font-medium text-primary-600 hover:bg-muted/50">
                  View all notifications
                </Link>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <button className="hidden rounded-lg p-2.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors sm:flex">
            <HelpCircle className="h-[18px] w-[18px]" />
          </button>

          <div className="mx-1 h-6 w-px bg-border" />

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-muted transition-colors">
                <Avatar src={user?.avatarUrl} name={user?.name || "User"} size={32} />
                <div className="hidden text-left lg:block">
                  <p className="text-xs font-semibold leading-tight">{user?.name}</p>
                  <p className="text-[11px] text-muted-foreground">{user?.role}</p>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground lg:block" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={10} className="z-50 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-2xl animate-fade-in">
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenu.Separator className="my-1 h-px bg-border" />
                <DropdownMenu.Item asChild>
                  <Link to="/profile" className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm outline-none hover:bg-muted">
                    <User className="h-4 w-4" /> My Profile
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild>
                  <Link to="/settings" className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm outline-none hover:bg-muted">
                    <Settings className="h-4 w-4" /> Settings
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="my-1 h-px bg-border" />
                <DropdownMenu.Item
                  onSelect={() => setLogoutOpen(true)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive outline-none hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>
      <LogoutConfirmDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </>
  );
}
