export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  totalDepartments: number;
  totalCourses: number;
  overallAttendancePercentage: number;
  todayAttendancePercentage: number;
  studentsGrowth: number;
  facultyGrowth: number;
}

export interface AttendanceTrendPoint {
  month: string;
  attendance: number;
  target: number;
}

export interface DepartmentDistribution {
  department: string;
  students: number;
  color: string;
}

export interface RecentActivity {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  avatarUrl?: string;
}

export interface UpcomingEvent {
  id: string;
  title: string;
  date: string;
  type: "exam" | "holiday" | "event" | "deadline";
}
