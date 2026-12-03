export type MarkSource = "EVAL_PORTAL" | "ERP_MANUAL";

export interface EvalPortalRecord {
  id: string;
  date: string;
  status: "Approved" | "Pending" | "Flagged" | string;
  student: string;
  reg: string;
  subject: string;
  subjectCode?: string;
  examType?: string;
  marks: number;
  total: number;
  diagramType?: string;
  confidence?: number;
  aiFeedback?: string;
  facultyFeedback?: string;
  updatedAt?: string;
}

export interface MarkEntry {
  id: string;
  registerNumber: string;
  studentName: string;
  department: string;
  semester: number;
  subjectCode: string;
  subjectName: string;
  examType: string;
  marks: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  gradePoints: number;
  date: string;
  source: MarkSource;
  evalStatus: "Approved" | "Pending" | "Flagged";
  facultyFeedback?: string;
  updatedAt?: string;
}

export interface MarkEntryPayload {
  registerNumber: string;
  studentName: string;
  department?: string;
  semester?: number;
  subjectCode: string;
  subjectName: string;
  examType: string;
  marks: number;
  maxMarks: number;
  facultyFeedback?: string;
}

export interface StudentRankSummary {
  rank: number;
  registerNumber: string;
  studentName: string;
  department: string;
  semester: number;
  subjectsCount: number;
  totalObtained: number;
  totalMax: number;
  percentage: number;
  cgpa: number;
  grade: string;
  resultStatus: "DISTINCTION" | "PASS" | "REAPPEAR";
  subjectMarks: MarkEntry[];
  latestSource: MarkSource;
  lastUpdated: string;
}
