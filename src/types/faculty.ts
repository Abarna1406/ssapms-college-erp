import { UUID } from "./common";

export interface Faculty {
  id: UUID;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  departmentId: string;
  designation: string;
  qualification: string;
  experienceYears: number;
  photoUrl?: string;
  subjectsCount: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
}

export interface FacultyPayload {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  designation: string;
  qualification: string;
  experienceYears: number;
  status: "ACTIVE" | "INACTIVE";
}
