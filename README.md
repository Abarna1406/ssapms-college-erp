# SSAPMS — Smart Student Attendance & Performance Management System

An enterprise-grade frontend for a university ERP, built with React 19, TypeScript, Tailwind CSS and Vite.

## ✨ What's included

- **Authentication** — Login, OTP verification, Forgot/Reset Password, Remember Me, session-timeout modal, logout confirmation
- **Dashboard** — Live stat cards, attendance trend chart, department distribution donut, recent activity feed, upcoming events, quick actions
- **Departments** — Full CRUD (create/update/delete), search, CSV export, pagination, status badges, details drawer
- **Students** — Full CRUD, advanced filters (department/status), search, bulk delete, CSV export, dedicated profile page with tabs (attendance, performance, activity timeline)
- **Faculty** — Full CRUD, card-grid directory, search & department filter
- **Courses / Subjects / Attendance / Timetable / Examination / Reports / Roles & Permissions / Audit Logs** — routed, styled placeholder screens (their API layer is already wired — see `src/services`)
- **Settings** — College profile, academic year, notifications, email (SMTP), theme, language
- **Profile** — Edit profile, change password, avatar upload (drag & drop), activity timeline
- **Shell** — Collapsible animated sidebar, command palette (⌘K), notification center, breadcrumbs, floating help button, dark/light theme, fully responsive

## 🧱 Tech stack

React 19 · Vite · TypeScript · Tailwind CSS · React Router DOM · React Hook Form + Zod · TanStack Query · Axios ·
Framer Motion · Recharts · Sonner · Lucide Icons · Radix UI primitives · react-dropzone

## 📁 Folder architecture

```
src/
  api/          axios client + interceptors, in-memory mock server
  components/
    ui/         low-level primitives (Button, Card, Input, Dialog, Drawer, Select…)
    layout/     Sidebar, Header, Breadcrumb, CommandPalette, DashboardLayout
    shared/     StatCard, Pagination, EmptyState, ConfirmDialog, StatusBadge…
  context/      AuthContext, ThemeContext, SidebarContext
  hooks/        React Query hooks per module (useStudents, useDepartments…)
  pages/        one folder per module/route
  routes/       ProtectedRoute, PublicOnlyRoute, AppRoutes
  services/     one file per REST resource (axios calls only, no UI logic)
  types/        TypeScript interfaces matching the REST contract
  lib/          cn() + small utilities (csv export, formatting…)
```

## 🚀 Getting started

```bash
npm install
npm run dev
```

The app runs on **http://localhost:5173** and works immediately — no backend required.

### Demo login
Any email containing `admin`, `hod`, or `faculty` · password: any 4+ characters · OTP: `123456`

## 🔌 Connecting to your real Spring Boot backend

This frontend ships with a built-in **mock server** (`src/api/mockServer.ts`) that intercepts every Axios call with realistic, paginated, stateful data — so you can demo the whole app with zero backend setup.

To connect a real backend:

1. Copy `.env.example` to `.env` if you haven't already.
2. Set `VITE_API_BASE_URL` to your Spring Boot base URL, e.g. `http://localhost:8080/api`.
3. Set `VITE_USE_MOCK=false`.
4. Implement the REST contract below (already called by every hook/service in this project):

```
GET    /api/departments?page=&size=&search=
POST   /api/departments
PUT    /api/departments/{id}
DELETE /api/departments/{id}

GET    /api/students?page=&size=&search=&departmentId=&status=
GET    /api/students/{id}
POST   /api/students
PUT    /api/students/{id}
DELETE /api/students/{id}
POST   /api/students/bulk-delete   { ids: string[] }

GET    /api/faculty?page=&size=&search=&departmentId=
POST   /api/faculty
PUT    /api/faculty/{id}
DELETE /api/faculty/{id}

POST   /api/auth/login
POST   /api/auth/verify-otp
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/logout

GET    /api/dashboard/stats
GET    /api/dashboard/attendance-trend
GET    /api/dashboard/department-distribution
GET    /api/dashboard/recent-activities
GET    /api/dashboard/upcoming-events
GET    /api/notifications
```

All list endpoints are expected to return:
```json
{ "content": [...], "totalElements": 0, "totalPages": 0, "page": 0, "size": 10 }
```

Auth expects JWT `token` / `refreshToken` in the response; the token is attached automatically to every request via the Axios interceptor in `src/api/axiosClient.ts`, and a `401` response triggers an automatic session-expired redirect.

## 🎨 Design tokens

| Token       | Value      |
|-------------|------------|
| Primary     | `#2563EB`  |
| Secondary   | `#0F172A`  |
| Accent      | `#14B8A6`  |
| Background  | `#F8FAFC`  |

Fonts: **Lexend** (display/headings), **Plus Jakarta Sans** (body), **JetBrains Mono** (data/code).

## 📦 Build

```bash
npm run build   # type-checks and outputs to /dist
npm run preview # preview the production build locally
```

## 🗺️ Roadmap / next steps

The scaffolding, types, services and hooks for **every** module in the original brief are already in place. The modules marked "In active development" in the sidebar (Courses, Subjects, Attendance, Timetable, Examination, Reports, Roles & Permissions, Audit Logs) are the natural next screens to flesh out using the same patterns as Departments/Students/Faculty — copy `DepartmentsPage.tsx` as a template for any new CRUD screen.
