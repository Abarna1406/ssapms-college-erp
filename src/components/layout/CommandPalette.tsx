import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command } from "cmdk";
import { Search, LayoutDashboard, Building2, GraduationCap, Users, Settings, LogOut, FileSpreadsheet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (e.key === "/" && (e.target as HTMLElement)?.tagName === "INPUT") return;
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh]" onClick={() => setOpen(false)}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />
      <Command
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl animate-fade-in"
      >
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Command.Input
            autoFocus
            placeholder="Search students, faculty, departments…"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <Command.List className="max-h-80 overflow-y-auto scrollbar-thin p-2">
          <Command.Empty className="py-8 text-center text-sm text-muted-foreground">No results found.</Command.Empty>
          <Command.Group heading="Navigate" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
            <Command.Item onSelect={() => go("/dashboard")} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-muted">
              <LayoutDashboard className="h-4 w-4 text-primary-600" /> Dashboard
            </Command.Item>
            <Command.Item onSelect={() => go("/departments")} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-muted">
              <Building2 className="h-4 w-4 text-primary-600" /> Departments
            </Command.Item>
            <Command.Item onSelect={() => go("/students")} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-muted">
              <GraduationCap className="h-4 w-4 text-primary-600" /> Students
            </Command.Item>
            <Command.Item onSelect={() => go("/faculty")} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-muted">
              <Users className="h-4 w-4 text-primary-600" /> Faculty
            </Command.Item>
            <Command.Item onSelect={() => go("/examination")} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-muted">
              <FileSpreadsheet className="h-4 w-4 text-primary-600" /> Marks & Results
            </Command.Item>
            <Command.Item onSelect={() => go("/settings")} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-muted">
              <Settings className="h-4 w-4 text-primary-600" /> Settings
            </Command.Item>
          </Command.Group>
          <Command.Group heading="Account" className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
            <Command.Item onSelect={logout} className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm cursor-pointer text-destructive aria-selected:bg-red-50">
              <LogOut className="h-4 w-4" /> Log out
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
