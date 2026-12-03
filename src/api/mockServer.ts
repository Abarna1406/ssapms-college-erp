/**
 * Built-in demo backend.
 * Intercepts axios requests with realistic, stateful, paginated data so the
 * app is fully explorable without a live Spring Boot backend.
 * Disable by setting VITE_USE_MOCK=false and pointing VITE_API_BASE_URL
 * at a real backend implementing the same REST contract.
 */
import MockAdapter from "axios-mock-adapter";
import { faker } from "@faker-js/faker";
import axiosClient from "./axiosClient";
import type { Department } from "@/types/department";
import type { Student } from "@/types/student";
import type { Faculty } from "@/types/faculty";

faker.seed(42);

const DEPARTMENT_NAMES = [
  ["Computer Science & Engineering", "CSE"],
  ["Electronics & Communication", "ECE"],
  ["Mechanical Engineering", "MECH"],
  ["Electrical & Electronics", "EEE"],
  ["Civil Engineering", "CIVIL"],
  ["Information Technology", "IT"],
  ["Artificial Intelligence & Data Science", "AIDS"],
  ["Biotechnology", "BIOTECH"],
];

let departments: Department[] = DEPARTMENT_NAMES.map(([name, code], i) => ({
  id: faker.string.uuid(),
  name,
  code,
  hod: `Dr. ${faker.person.fullName()}`,
  establishedYear: 1998 + i,
  studentsCount: faker.number.int({ min: 180, max: 620 }),
  facultyCount: faker.number.int({ min: 12, max: 45 }),
  status: i === 6 ? "INACTIVE" : "ACTIVE",
  createdAt: faker.date.past({ years: 5 }).toISOString(),
}));

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const genders: Student["gender"][] = ["MALE", "FEMALE", "OTHER"];

const cseDept = departments[0];

const CORE_EVAL_STUDENTS: Student[] = [
  {
    id: "stu-21cs041",
    registerNumber: "21CS041",
    name: "Aravind Krishnan",
    email: "aravind.k21@college.edu",
    phone: "98401 21041",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "MALE",
    dob: "2004-05-14T00:00:00.000Z",
    bloodGroup: "O+",
    address: "14 Anna Nagar East, Chennai, TN",
    guardianName: "Krishnan V",
    guardianPhone: "98401 11041",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 93.4,
    cgpa: 8.85,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-21cs017",
    registerNumber: "21CS017",
    name: "Meena Sundaram",
    email: "meena.s21@college.edu",
    phone: "98402 21017",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "FEMALE",
    dob: "2004-08-22T00:00:00.000Z",
    bloodGroup: "A+",
    address: "28 Adyar 2nd Main Rd, Chennai, TN",
    guardianName: "Sundaram R",
    guardianPhone: "98402 11017",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 90.2,
    cgpa: 8.2,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-21cs063",
    registerNumber: "21CS063",
    name: "Rahul Varma",
    email: "rahul.v21@college.edu",
    phone: "98403 21063",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "MALE",
    dob: "2004-02-19T00:00:00.000Z",
    bloodGroup: "B+",
    address: "7 Velachery Bypass Rd, Chennai, TN",
    guardianName: "Varma S",
    guardianPhone: "98403 11063",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 95.1,
    cgpa: 9.1,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-21cs029",
    registerNumber: "21CS029",
    name: "Priya Ramesh",
    email: "priya.r21@college.edu",
    phone: "98404 21029",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "FEMALE",
    dob: "2004-11-05T00:00:00.000Z",
    bloodGroup: "AB+",
    address: "42 T. Nagar North Usman Rd, Chennai, TN",
    guardianName: "Ramesh K",
    guardianPhone: "98404 11029",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 86.5,
    cgpa: 7.6,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-23urcs003",
    registerNumber: "23URCS003",
    name: "Abarna",
    email: "abarna.23@college.edu",
    phone: "98405 23003",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "FEMALE",
    dob: "2005-06-14T00:00:00.000Z",
    bloodGroup: "O+",
    address: "Virudhunagar, Tamil Nadu",
    guardianName: "Parent",
    guardianPhone: "98405 13003",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 92.0,
    cgpa: 8.6,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-23urcs025",
    registerNumber: "23URCS025",
    name: "Dhanamalini",
    email: "dhanamalini.23@college.edu",
    phone: "98406 23025",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "FEMALE",
    dob: "2005-04-10T00:00:00.000Z",
    bloodGroup: "A+",
    address: "Madurai, Tamil Nadu",
    guardianName: "Parent",
    guardianPhone: "98406 13025",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 91.5,
    cgpa: 8.4,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-23urcs006",
    registerNumber: "23URCS006",
    name: "Afreen",
    email: "afreen.23@college.edu",
    phone: "98407 23006",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "FEMALE",
    dob: "2005-03-18T00:00:00.000Z",
    bloodGroup: "B+",
    address: "Sivakasi, Tamil Nadu",
    guardianName: "Parent",
    guardianPhone: "98407 13006",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 90.0,
    cgpa: 8.2,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
  {
    id: "stu-21cs057",
    registerNumber: "21CS057",
    name: "Lakshmi",
    email: "lakshmi.21@college.edu",
    phone: "98408 21057",
    department: cseDept.name,
    departmentId: cseDept.id,
    semester: 5,
    gender: "FEMALE",
    dob: "2004-09-12T00:00:00.000Z",
    bloodGroup: "O+",
    address: "Chennai, Tamil Nadu",
    guardianName: "Parent",
    guardianPhone: "98408 11057",
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: 89.0,
    cgpa: 7.9,
    status: "ACTIVE",
    createdAt: "2024-07-01T00:00:00.000Z",
  },
];

let students: Student[] = [
  ...CORE_EVAL_STUDENTS,
  ...Array.from({ length: 130 }).map((_, i) => {
  const dept = faker.helpers.arrayElement(departments);
  const gender = faker.helpers.weightedArrayElement([
    { value: genders[0], weight: 5 },
    { value: genders[1], weight: 5 },
    { value: genders[2], weight: 1 },
  ]);
  const name = faker.person.fullName({ sex: gender === "MALE" ? "male" : gender === "FEMALE" ? "female" : undefined });
  return {
    id: faker.string.uuid(),
    registerNumber: `${dept.code}${2022 + (i % 4)}${String(i + 100).padStart(3, "0")}`,
    name,
    email: faker.internet.email({ firstName: name.split(" ")[0] }).toLowerCase(),
    phone: faker.phone.number({ style: "national" }),
    department: dept.name,
    departmentId: dept.id,
    semester: faker.number.int({ min: 1, max: 8 }),
    gender,
    dob: faker.date.birthdate({ min: 18, max: 23, mode: "age" }).toISOString(),
    bloodGroup: faker.helpers.arrayElement(bloodGroups),
    address: faker.location.streetAddress({ useFullAddress: true }),
    guardianName: faker.person.fullName(),
    guardianPhone: faker.phone.number({ style: "national" }),
    profileImageUrl: faker.image.avatarGitHub(),
    attendancePercentage: faker.number.float({ min: 58, max: 99, fractionDigits: 1 }),
    cgpa: faker.number.float({ min: 5.5, max: 9.8, fractionDigits: 2 }),
    status: faker.helpers.weightedArrayElement([
      { value: "ACTIVE" as const, weight: 8 },
      { value: "GRADUATED" as const, weight: 1 },
      { value: "SUSPENDED" as const, weight: 1 },
    ]),
    createdAt: faker.date.past({ years: 3 }).toISOString(),
  };
  })];

const designations = ["Assistant Professor", "Associate Professor", "Professor", "HOD", "Lab Instructor"];
const qualifications = ["Ph.D", "M.Tech", "M.E.", "M.Sc, Ph.D", "Post Doc"];

let faculty: Faculty[] = Array.from({ length: 58 }).map(() => {
  const dept = faker.helpers.arrayElement(departments);
  const name = `${faker.person.fullName()}`;
  return {
    id: faker.string.uuid(),
    employeeId: `EMP${faker.number.int({ min: 1000, max: 9999 })}`,
    name,
    email: faker.internet.email({ firstName: name.split(" ")[0] }).toLowerCase(),
    phone: faker.phone.number({ style: "national" }),
    department: dept.name,
    departmentId: dept.id,
    designation: faker.helpers.arrayElement(designations),
    qualification: faker.helpers.arrayElement(qualifications),
    experienceYears: faker.number.int({ min: 1, max: 28 }),
    photoUrl: faker.image.avatarGitHub(),
    subjectsCount: faker.number.int({ min: 1, max: 6 }),
    status: faker.helpers.weightedArrayElement([{ value: "ACTIVE" as const, weight: 9 }, { value: "INACTIVE" as const, weight: 1 }]),
    createdAt: faker.date.past({ years: 4 }).toISOString(),
  };
});

function paginate<T>(items: T[], page = 0, size = 10) {
  const start = page * size;
  return {
    content: items.slice(start, start + size),
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / size)),
    page,
    size,
  };
}

function filterSearch<T extends Record<string, any>>(items: T[], search: string | undefined, fields: string[]) {
  if (!search) return items;
  const q = search.toLowerCase();
  return items.filter((item) => fields.some((f) => String(item[f] ?? "").toLowerCase().includes(q)));
}

export function setupMockServer() {
  const mock = new MockAdapter(axiosClient, { delayResponse: 420 });

  // ---- AUTH ----
  mock.onPost("/auth/login").reply((config) => {
    const body = JSON.parse(config.data);
    if (body.password?.length < 4) return [401, { message: "Invalid email or password." }];
    const emailLower = String(body.email || "").toLowerCase();
    const regInEmail = emailLower.match(/(\d{2}[a-z]{2,4}\d{3})/i)?.[1]?.toUpperCase();
    const matchedStudent = CORE_EVAL_STUDENTS.find(
      (s) =>
        (regInEmail && s.registerNumber.toUpperCase() === regInEmail) ||
        emailLower.includes(s.registerNumber.toLowerCase()) ||
        emailLower.includes(s.name.split(" ")[0].toLowerCase())
    );
    const isStudent = emailLower.includes("student") || Boolean(regInEmail) || Boolean(matchedStudent);
    const role = emailLower.includes("admin")
      ? "ADMIN"
      : emailLower.includes("hod")
        ? "HOD"
        : isStudent
          ? "STUDENT"
          : "FACULTY";

    const studentProfile = matchedStudent || CORE_EVAL_STUDENTS[0];

    return [
      200,
      {
        requiresOtp: true,
        token: "",
        refreshToken: "",
        user:
          role === "STUDENT"
            ? {
                id: studentProfile.id,
                name: matchedStudent ? studentProfile.name : regInEmail ? `Student (${regInEmail})` : studentProfile.name,
                email: body.email,
                role: "STUDENT",
                department: studentProfile.department,
                registerNumber: regInEmail || studentProfile.registerNumber,
                semester: studentProfile.semester,
                designation: `B.E. CSE · ${regInEmail || studentProfile.registerNumber}`,
                avatarUrl: studentProfile.profileImageUrl,
              }
            : {
                id: faker.string.uuid(),
                name:
                  role === "ADMIN"
                    ? "Rita Fernandez"
                    : role === "HOD"
                      ? "Dr. Meenakshi Sundaram"
                      : "Dr. S. Meenakshi",
                email: body.email,
                role,
                department: "Computer Science & Engineering",
                designation:
                  role === "ADMIN"
                    ? "Controller of Examinations"
                    : role === "HOD"
                      ? "Head of Department"
                      : "Associate Professor",
                avatarUrl: faker.image.avatarGitHub(),
              },
      },
    ];
  });

  mock.onPost("/auth/verify-otp").reply(200, {
    token: `demo.${faker.string.alphanumeric(24)}.token`,
    refreshToken: `demo.${faker.string.alphanumeric(24)}.refresh`,
  });

  mock.onPost("/auth/forgot-password").reply(200, { message: "OTP sent to your registered email." });
  mock.onPost("/auth/reset-password").reply(200, { message: "Password reset successful." });
  mock.onPost("/auth/logout").reply(200, { message: "Logged out." });

  // ---- DASHBOARD ----
  mock.onGet("/dashboard/stats").reply(200, {
    totalStudents: students.length + 5122,
    totalFaculty: faculty.length + 210,
    totalDepartments: departments.length,
    totalCourses: 312,
    overallAttendancePercentage: 87.4,
    todayAttendancePercentage: 91.2,
    studentsGrowth: 4.8,
    facultyGrowth: 2.1,
  });

  mock.onGet("/dashboard/attendance-trend").reply(200, [
    { month: "Feb", attendance: 84, target: 85 },
    { month: "Mar", attendance: 86, target: 85 },
    { month: "Apr", attendance: 81, target: 85 },
    { month: "May", attendance: 88, target: 85 },
    { month: "Jun", attendance: 90, target: 85 },
    { month: "Jul", attendance: 91, target: 85 },
  ]);

  mock.onGet("/dashboard/department-distribution").reply(200,
    departments.slice(0, 6).map((d, i) => ({
      department: d.code,
      students: d.studentsCount,
      color: ["#2563EB", "#14B8A6", "#F59E0B", "#8B5CF6", "#EC4899", "#0EA5E9"][i % 6],
    }))
  );

  mock.onGet("/dashboard/recent-activities").reply(200,
    Array.from({ length: 8 }).map(() => ({
      id: faker.string.uuid(),
      actor: faker.person.fullName(),
      action: faker.helpers.arrayElement(["marked attendance for", "updated marks for", "added a new record to", "approved leave for", "published results for"]),
      target: faker.helpers.arrayElement(["CSE - III Sem", "ECE - V Sem", "Mechanical Workshop", "AI & DS Batch B", "Data Structures Lab"]),
      timestamp: faker.date.recent({ days: 3 }).toISOString(),
      avatarUrl: faker.image.avatarGitHub(),
    }))
  );

  mock.onGet("/dashboard/upcoming-events").reply(200, [
    { id: "1", title: "Internal Assessment II Begins", date: faker.date.soon({ days: 4 }).toISOString(), type: "exam" },
    { id: "2", title: "Founders Day Holiday", date: faker.date.soon({ days: 9 }).toISOString(), type: "holiday" },
    { id: "3", title: "Fee Payment Deadline", date: faker.date.soon({ days: 12 }).toISOString(), type: "deadline" },
    { id: "4", title: "Tech Symposium — Innovate 2026", date: faker.date.soon({ days: 20 }).toISOString(), type: "event" },
  ]);

  // ---- DEPARTMENTS ----
  mock.onGet("/departments").reply((config) => {
    const { page = 0, size = 10, search } = config.params || {};
    const filtered = filterSearch(departments, search, ["name", "code", "hod"]);
    return [200, paginate(filtered, Number(page), Number(size))];
  });

  mock.onPost("/departments").reply((config) => {
    const body = JSON.parse(config.data);
    const created: Department = {
      id: faker.string.uuid(),
      studentsCount: 0,
      facultyCount: 0,
      createdAt: new Date().toISOString(),
      ...body,
    };
    departments = [created, ...departments];
    return [201, created];
  });

  mock.onPut(/\/departments\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    const body = JSON.parse(config.data);
    departments = departments.map((d) => (d.id === id ? { ...d, ...body } : d));
    return [200, departments.find((d) => d.id === id)];
  });

  mock.onDelete(/\/departments\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    departments = departments.filter((d) => d.id !== id);
    return [204];
  });

  // ---- STUDENTS ----
  mock.onGet("/students").reply((config) => {
    const { page = 0, size = 10, search, departmentId, status } = config.params || {};
    let filtered = filterSearch(students, search, ["name", "registerNumber", "email"]);
    if (departmentId) filtered = filtered.filter((s) => s.departmentId === departmentId);
    if (status) filtered = filtered.filter((s) => s.status === status);
    return [200, paginate(filtered, Number(page), Number(size))];
  });

  mock.onGet(/\/students\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    const found = students.find((s) => s.id === id);
    return found ? [200, found] : [404, { message: "Student not found" }];
  });

  mock.onPost("/students").reply((config) => {
    const body = JSON.parse(config.data);
    const dept = departments.find((d) => d.id === body.departmentId);
    const created: Student = {
      id: faker.string.uuid(),
      department: dept?.name || "Unassigned",
      profileImageUrl: faker.image.avatarGitHub(),
      attendancePercentage: 100,
      cgpa: 0,
      createdAt: new Date().toISOString(),
      ...body,
    };
    students = [created, ...students];
    return [201, created];
  });

  mock.onPut(/\/students\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    const body = JSON.parse(config.data);
    const dept = departments.find((d) => d.id === body.departmentId);
    students = students.map((s) => (s.id === id ? { ...s, ...body, department: dept?.name || s.department } : s));
    return [200, students.find((s) => s.id === id)];
  });

  mock.onDelete(/\/students\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    students = students.filter((s) => s.id !== id);
    return [204];
  });

  mock.onPost("/students/bulk-delete").reply((config) => {
    const { ids } = JSON.parse(config.data);
    students = students.filter((s) => !ids.includes(s.id));
    return [200, { deleted: ids.length }];
  });

  // ---- FACULTY ----
  mock.onGet("/faculty").reply((config) => {
    const { page = 0, size = 10, search, departmentId } = config.params || {};
    let filtered = filterSearch(faculty, search, ["name", "employeeId", "email"]);
    if (departmentId) filtered = filtered.filter((f) => f.departmentId === departmentId);
    return [200, paginate(filtered, Number(page), Number(size))];
  });

  mock.onPost("/faculty").reply((config) => {
    const body = JSON.parse(config.data);
    const dept = departments.find((d) => d.id === body.departmentId);
    const created: Faculty = {
      id: faker.string.uuid(),
      department: dept?.name || "Unassigned",
      photoUrl: faker.image.avatarGitHub(),
      subjectsCount: 0,
      createdAt: new Date().toISOString(),
      ...body,
    };
    faculty = [created, ...faculty];
    return [201, created];
  });

  mock.onPut(/\/faculty\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    const body = JSON.parse(config.data);
    faculty = faculty.map((f) => (f.id === id ? { ...f, ...body } : f));
    return [200, faculty.find((f) => f.id === id)];
  });

  mock.onDelete(/\/faculty\/.+/).reply((config) => {
    const id = config.url!.split("/").pop();
    faculty = faculty.filter((f) => f.id !== id);
    return [204];
  });

  // ---- NOTIFICATIONS ----
  mock.onGet("/notifications").reply(200,
    Array.from({ length: 6 }).map((_, i) => ({
      id: faker.string.uuid(),
      title: faker.helpers.arrayElement(["Attendance below threshold", "New result published", "Leave request pending", "Timetable updated", "Fee reminder"]),
      message: faker.lorem.sentence({ min: 6, max: 12 }),
      read: i > 2,
      type: faker.helpers.arrayElement(["info", "success", "warning", "danger"]),
      createdAt: faker.date.recent({ days: 5 }).toISOString(),
    }))
  );

  mock.onAny().passThrough();
}
