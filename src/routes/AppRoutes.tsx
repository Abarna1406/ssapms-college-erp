import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicOnlyRoute } from "./PublicOnlyRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

import LoginPage from "@/pages/auth/LoginPage";
import OtpVerificationPage from "@/pages/auth/OtpVerificationPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";

import DashboardPage from "@/pages/dashboard/DashboardPage";
import DepartmentsPage from "@/pages/departments/DepartmentsPage";
import StudentsPage from "@/pages/students/StudentsPage";
import StudentProfilePage from "@/pages/students/StudentProfilePage";
import FacultyPage from "@/pages/faculty/FacultyPage";
import CoursesPage from "@/pages/courses/CoursesPage";
import SubjectsPage from "@/pages/subjects/SubjectsPage";
import AttendancePage from "@/pages/attendance/AttendancePage";
import TimetablePage from "@/pages/timetable/TimetablePage";
import ExaminationPage from "@/pages/examination/ExaminationPage";
import ReportsPage from "@/pages/reports/ReportsPage";
import RolesPage from "@/pages/admin/RolesPage";
import AuditLogsPage from "@/pages/admin/AuditLogsPage";
import SettingsPage from "@/pages/settings/SettingsPage";
import ProfilePage from "@/pages/profile/ProfilePage";
import NotFoundPage from "@/pages/NotFoundPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-otp" element={<OtpVerificationPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/students/:id" element={<StudentProfilePage />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/timetable" element={<TimetablePage />} />
          <Route path="/examination" element={<ExaminationPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/admin/roles" element={<RolesPage />} />
          <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
