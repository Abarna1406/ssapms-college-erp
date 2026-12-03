import { UUID } from "./common";

export type Gender = "MALE" | "FEMALE" | "OTHER";
export type StudentStatus = "ACTIVE" | "INACTIVE" | "GRADUATED" | "SUSPENDED";

export interface Student {
  id: UUID;
  registerNumber: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  departmentId: string;
  semester: number;
  gender: Gender;
  dob: string;
  bloodGroup: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  profileImageUrl?: string;
  attendancePercentage: number;
  cgpa: number;
  status: StudentStatus;
  createdAt: string;
}

export interface StudentPayload {
  registerNumber: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  semester: number;
  gender: Gender;
  dob: string;
  bloodGroup: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  status: StudentStatus;
}
