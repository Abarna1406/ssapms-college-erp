import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { CommandPalette } from "./CommandPalette";
import { SidebarProvider } from "@/context/SidebarContext";
import { FloatingHelpButton } from "@/components/shared/FloatingHelpButton";
import { SessionTimeoutWatcher } from "@/components/shared/SessionTimeoutWatcher";

export function DashboardLayout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-surface dark:bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="flex-1 px-4 py-6 lg:px-6 animate-fade-in">
            <Outlet />
          </main>
          <footer className="border-t border-border px-6 py-4 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} SSAPMS — Smart Student Attendance & Performance Management System. Built for modern institutions.
          </footer>
        </div>
      </div>
      <CommandPalette />
      <FloatingHelpButton />
      <SessionTimeoutWatcher />
    </SidebarProvider>
  );
}
