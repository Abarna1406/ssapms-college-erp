import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService";

export function useDashboardStats() {
  return useQuery({ queryKey: ["dashboard", "stats"], queryFn: dashboardService.stats });
}
export function useAttendanceTrend() {
  return useQuery({ queryKey: ["dashboard", "attendance-trend"], queryFn: dashboardService.attendanceTrend });
}
export function useDepartmentDistribution() {
  return useQuery({ queryKey: ["dashboard", "department-distribution"], queryFn: dashboardService.departmentDistribution });
}
export function useRecentActivities() {
  return useQuery({ queryKey: ["dashboard", "recent-activities"], queryFn: dashboardService.recentActivities });
}
export function useUpcomingEvents() {
  return useQuery({ queryKey: ["dashboard", "upcoming-events"], queryFn: dashboardService.upcomingEvents });
}
