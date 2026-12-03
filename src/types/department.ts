import { UUID } from "./common";

export type DepartmentStatus = "ACTIVE" | "INACTIVE";

export interface Department {
  id: UUID;
  name: string;
  code: string;
  hod: string;
  establishedYear: number;
  studentsCount: number;
  facultyCount: number;
  status: DepartmentStatus;
  createdAt: string;
}

export interface DepartmentPayload {
  name: string;
  code: string;
  hod: string;
  establishedYear: number;
  status: DepartmentStatus;
}
