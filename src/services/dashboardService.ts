import axiosClient from "@/api/axiosClient";
import type { DashboardStats, AttendanceTrendPoint, DepartmentDistribution, RecentActivity, UpcomingEvent } from "@/types/dashboard";

export const dashboardService = {
  stats: () => axiosClient.get<DashboardStats>("/dashboard/stats").then((r) => r.data),
  attendanceTrend: () => axiosClient.get<AttendanceTrendPoint[]>("/dashboard/attendance-trend").then((r) => r.data),
  departmentDistribution: () => axiosClient.get<DepartmentDistribution[]>("/dashboard/department-distribution").then((r) => r.data),
  recentActivities: () => axiosClient.get<RecentActivity[]>("/dashboard/recent-activities").then((r) => r.data),
  upcomingEvents: () => axiosClient.get<UpcomingEvent[]>("/dashboard/upcoming-events").then((r) => r.data),
};
