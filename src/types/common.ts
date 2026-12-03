export type UUID = string;

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface QueryParams {
  page?: number;
  size?: number;
  search?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  [key: string]: unknown;
}

export type Role = "ADMIN" | "HOD" | "FACULTY" | "STUDENT";

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string>;
}

export interface AuditLog {
  id: UUID;
  actor: string;
  action: string;
  module: string;
  target: string;
  timestamp: string;
  ipAddress: string;
}

export interface Notification {
  id: UUID;
  title: string;
  message: string;
  read: boolean;
  type: "info" | "success" | "warning" | "danger";
  createdAt: string;
}
