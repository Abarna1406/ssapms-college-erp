import type { EvalPortalRecord, MarkEntry, MarkEntryPayload, StudentRankSummary } from "@/types/marks";

const MANUAL_MARKS_KEY = "ssapms_erp_manual_marks_v1";
const OVERRIDES_KEY = "ssapms_erp_overrides_v1";
const EVAL_CACHE_KEY = "ssapms_eval_synced_cache_v1";

const EVAL_ENDPOINTS = [
  ...(import.meta.env.VITE_EVAL_API_URL ? [`${String(import.meta.env.VITE_EVAL_API_URL).replace(/\/$/, "")}/evaluations`] : []),
  "/eval-api/evaluations",
  "http://localhost:5000/api/evaluations",
];

export const EVAL_STREAM_ENDPOINTS = EVAL_ENDPOINTS.map((u) => `${u}/stream`);

export function calculateGrade(percentage: number): { grade: string; gradePoints: number } {
  if (percentage >= 90) return { grade: "O", gradePoints: 10 };
  if (percentage >= 80) return { grade: "A+", gradePoints: 9 };
  if (percentage >= 70) return { grade: "A", gradePoints: 8 };
  if (percentage >= 60) return { grade: "B+", gradePoints: 7 };
  if (percentage >= 50) return { grade: "B", gradePoints: 6 };
  if (percentage >= 45) return { grade: "C", gradePoints: 5 };
  return { grade: "RA", gradePoints: 0 };
}

export function parseSubject(rawSubject: string, explicitCode?: string): { subjectCode: string; subjectName: string } {
  const cleaned = (rawSubject || "General Subject").trim();
  if (explicitCode) {
    const stripped = cleaned.replace(/\s*[—\-–]\s*[A-Z]{2,4}\d{3}$/i, "").replace(/\s*\([A-Z]{2,4}\d{3}\)$/i, "").trim();
    return { subjectCode: explicitCode.trim().toUpperCase(), subjectName: stripped || cleaned };
  }
  const dashMatch = cleaned.match(/^(.*?)\s*[—\-–]\s*([A-Z]{2,4}\d{3})$/i);
  if (dashMatch) {
    return { subjectName: dashMatch[1].trim(), subjectCode: dashMatch[2].trim().toUpperCase() };
  }
  const parenMatch = cleaned.match(/^(.*?)\s*\(([A-Z]{2,4}\d{3})\)$/i);
  if (parenMatch) {
    return { subjectName: parenMatch[1].trim(), subjectCode: parenMatch[2].trim().toUpperCase() };
  }
  const codeFallback = cleaned
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 4);
  return { subjectCode: codeFallback || "SUB", subjectName: cleaned };
}

function buildEntry(partial: Omit<MarkEntry, "percentage" | "grade" | "gradePoints">): MarkEntry {
  const safeMax = partial.maxMarks > 0 ? partial.maxMarks : 100;
  const pct = Math.min(100, Math.max(0, (partial.marks / safeMax) * 100));
  const { grade, gradePoints } = calculateGrade(pct);
  return {
    ...partial,
    maxMarks: safeMax,
    percentage: Number(pct.toFixed(1)),
    grade,
    gradePoints,
  };
}

export const INITIAL_ERP_MARKS: MarkEntry[] = [
  buildEntry({
    id: "ERP-1001",
    registerNumber: "21CS041",
    studentName: "Aravind Krishnan",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS304",
    subjectName: "Database Management Systems",
    examType: "Unit Test 3",
    marks: 44,
    maxMarks: 50,
    date: "2026-10-16",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
    facultyFeedback: "Strong ER modeling and normalization queries.",
  }),
  buildEntry({
    id: "ERP-1002",
    registerNumber: "21CS041",
    studentName: "Aravind Krishnan",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS305",
    subjectName: "Operating Systems",
    examType: "Mid Semester",
    marks: 41,
    maxMarks: 50,
    date: "2026-10-17",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
    facultyFeedback: "Clear CPU scheduling and deadlock states.",
  }),
  buildEntry({
    id: "ERP-1003",
    registerNumber: "21CS041",
    studentName: "Aravind Krishnan",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS402",
    subjectName: "Computer Networks",
    examType: "Unit Test 3",
    marks: 43,
    maxMarks: 50,
    date: "2026-10-15",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
    facultyFeedback: "Accurate TCP congestion control trace.",
  }),
  buildEntry({
    id: "ERP-1004",
    registerNumber: "21CS017",
    studentName: "Meena Sundaram",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS301",
    subjectName: "Data Structures & Algorithms",
    examType: "Unit Test 3",
    marks: 40,
    maxMarks: 50,
    date: "2026-10-18",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
    facultyFeedback: "Good recursion explanation.",
  }),
  buildEntry({
    id: "ERP-1005",
    registerNumber: "21CS017",
    studentName: "Meena Sundaram",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS304",
    subjectName: "Database Management Systems",
    examType: "Unit Test 3",
    marks: 42,
    maxMarks: 50,
    date: "2026-10-16",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1006",
    registerNumber: "21CS063",
    studentName: "Rahul Varma",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS301",
    subjectName: "Data Structures & Algorithms",
    examType: "Unit Test 3",
    marks: 46,
    maxMarks: 50,
    date: "2026-10-18",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1007",
    registerNumber: "21CS063",
    studentName: "Rahul Varma",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS305",
    subjectName: "Operating Systems",
    examType: "Mid Semester",
    marks: 44,
    maxMarks: 50,
    date: "2026-10-17",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1008",
    registerNumber: "21CS029",
    studentName: "Priya Ramesh",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS301",
    subjectName: "Data Structures & Algorithms",
    examType: "Unit Test 3",
    marks: 36,
    maxMarks: 50,
    date: "2026-10-18",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1009",
    registerNumber: "21CS029",
    studentName: "Priya Ramesh",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS304",
    subjectName: "Database Management Systems",
    examType: "Unit Test 3",
    marks: 38,
    maxMarks: 50,
    date: "2026-10-16",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1010",
    registerNumber: "21CS008",
    studentName: "Kavya Nair",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS301",
    subjectName: "Data Structures & Algorithms",
    examType: "Unit Test 3",
    marks: 47,
    maxMarks: 50,
    date: "2026-10-18",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1011",
    registerNumber: "21CS008",
    studentName: "Kavya Nair",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS304",
    subjectName: "Database Management Systems",
    examType: "Unit Test 3",
    marks: 46,
    maxMarks: 50,
    date: "2026-10-16",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1012",
    registerNumber: "21CS014",
    studentName: "Karthik Raja",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS301",
    subjectName: "Data Structures & Algorithms",
    examType: "Unit Test 3",
    marks: 34,
    maxMarks: 50,
    date: "2026-10-18",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
  buildEntry({
    id: "ERP-1013",
    registerNumber: "21CS014",
    studentName: "Karthik Raja",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode: "CS304",
    subjectName: "Database Management Systems",
    examType: "Unit Test 3",
    marks: 33,
    maxMarks: 50,
    date: "2026-10-16",
    source: "ERP_MANUAL",
    evalStatus: "Approved",
  }),
];

export function loadManualMarks(): MarkEntry[] {
  try {
    const raw = localStorage.getItem(MANUAL_MARKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MarkEntry[];
      return parsed.map((m) => buildEntry(m));
    }
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(MANUAL_MARKS_KEY, JSON.stringify(INITIAL_ERP_MARKS));
  return INITIAL_ERP_MARKS;
}

export function saveManualMarks(entries: MarkEntry[]) {
  try {
    localStorage.setItem(MANUAL_MARKS_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

export function loadMarkOverrides(): Record<string, Partial<MarkEntry>> {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Partial<MarkEntry>>) : {};
  } catch {
    return {};
  }
}

export function saveMarkOverride(id: string, patch: Partial<MarkEntry>) {
  const current = loadMarkOverrides();
  current[id] = { ...current[id], ...patch, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(current));
  } catch {
    // ignore
  }
}

export function loadCachedEvalRecords(): EvalPortalRecord[] {
  try {
    const raw = localStorage.getItem(EVAL_CACHE_KEY);
    return raw ? (JSON.parse(raw) as EvalPortalRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedEvalRecords(records: EvalPortalRecord[]) {
  try {
    localStorage.setItem(EVAL_CACHE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage errors
  }
}

export async function fetchEvalPortalEvaluations(): Promise<{ connected: boolean; records: EvalPortalRecord[] }> {
  const bust = `_t=${Date.now()}`;
  for (const url of EVAL_ENDPOINTS) {
    try {
      const sep = url.includes("?") ? "&" : "?";
      const res = await fetch(`${url}${sep}${bust}`, { cache: "no-store" });
      if (!res.ok) continue;
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) continue;
      const json = (await res.json()) as { success?: boolean; evaluations?: EvalPortalRecord[] };
      if (Array.isArray(json.evaluations)) {
        saveCachedEvalRecords(json.evaluations);
        return { connected: true, records: json.evaluations };
      }
    } catch {
      // try next endpoint
    }
  }
  return { connected: false, records: loadCachedEvalRecords() };
}

export async function pushEvalPortalUpdate(
  id: string,
  payload: { marks: number; total: number; facultyFeedback?: string }
): Promise<boolean> {
  for (const base of EVAL_ENDPOINTS) {
    try {
      const res = await fetch(`${base}/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return true;
    } catch {
      // try next endpoint
    }
  }
  return false;
}

export function mapEvalRecordToMarkEntry(rec: EvalPortalRecord, override?: Partial<MarkEntry>): MarkEntry {
  const { subjectCode, subjectName } = parseSubject(rec.subject, rec.subjectCode);
  const examType = rec.examType || (rec.diagramType ? `${rec.diagramType} Evaluation` : "Answer Sheet Evaluation");
  const normalizedStatus =
    rec.status?.toLowerCase() === "approved"
      ? "Approved"
      : rec.status?.toLowerCase() === "flagged"
        ? "Flagged"
        : "Pending";

  return buildEntry({
    id: rec.id,
    registerNumber: (rec.reg || "UNKNOWN").trim().toUpperCase(),
    studentName: rec.student || "Unknown Student",
    department: "Computer Science & Engineering",
    semester: 5,
    subjectCode,
    subjectName,
    examType,
    marks: override?.marks ?? Number(rec.marks ?? 0),
    maxMarks: override?.maxMarks ?? Number(rec.total ?? 100),
    date: override?.date ?? rec.date ?? new Date().toISOString().split("T")[0],
    source: "EVAL_PORTAL",
    evalStatus: normalizedStatus,
    facultyFeedback: override?.facultyFeedback ?? rec.facultyFeedback ?? rec.aiFeedback,
    updatedAt: override?.updatedAt ?? rec.updatedAt,
  });
}

export function createManualMarkEntry(payload: MarkEntryPayload): MarkEntry {
  return buildEntry({
    id: `ERP-${Date.now().toString().slice(-5)}`,
    registerNumber: payload.registerNumber.trim().toUpperCase(),
    studentName: payload.studentName.trim(),
    department: payload.department?.trim() || "Computer Science & Engineering",
    semester: payload.semester || 5,
    subjectCode: payload.subjectCode.trim().toUpperCase(),
    subjectName: payload.subjectName.trim(),
    examType: payload.examType.trim() || "Internal Assessment",
    marks: Number(payload.marks),
    maxMarks: Number(payload.maxMarks) || 50,
    date: new Date().toISOString().split("T")[0],
    source: "ERP_MANUAL",
    evalStatus: "Approved",
    facultyFeedback: payload.facultyFeedback?.trim(),
    updatedAt: new Date().toISOString(),
  });
}

export function computeStudentRanks(approvedEntries: MarkEntry[]): StudentRankSummary[] {
  const byReg = new Map<string, MarkEntry[]>();

  for (const entry of approvedEntries) {
    if (entry.evalStatus !== "Approved") continue;
    const key = entry.registerNumber.trim().toUpperCase();
    const list = byReg.get(key) || [];
    list.push(entry);
    byReg.set(key, list);
  }

  const summaries: Omit<StudentRankSummary, "rank">[] = [];

  for (const [reg, entries] of byReg.entries()) {
    // Keep latest approved mark per subject + examType slot so duplicate test submissions don't inflate total
    const slotMap = new Map<string, MarkEntry>();
    const sorted = [...entries].sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.date).getTime();
      const timeB = new Date(b.updatedAt || b.date).getTime();
      if (timeB !== timeA) return timeB - timeA;
      return b.id.localeCompare(a.id);
    });

    for (const item of sorted) {
      const slotKey = `${item.subjectCode.toUpperCase()}::${item.examType.toLowerCase()}`;
      if (!slotMap.has(slotKey)) {
        slotMap.set(slotKey, item);
      }
    }

    const subjectMarks = Array.from(slotMap.values());
    const totalObtained = Number(subjectMarks.reduce((acc, m) => acc + m.marks, 0).toFixed(1));
    const totalMax = Number(subjectMarks.reduce((acc, m) => acc + m.maxMarks, 0).toFixed(1));
    const percentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(1)) : 0;
    const cgpa = Number(
      (subjectMarks.reduce((acc, m) => acc + m.gradePoints, 0) / Math.max(1, subjectMarks.length)).toFixed(2)
    );
    const { grade } = calculateGrade(percentage);
    const hasReappear = subjectMarks.some((m) => m.grade === "RA");
    const resultStatus: StudentRankSummary["resultStatus"] = hasReappear
      ? "REAPPEAR"
      : percentage >= 75
        ? "DISTINCTION"
        : "PASS";

    const latest = sorted[0];
    summaries.push({
      registerNumber: reg,
      studentName: latest.studentName,
      department: latest.department,
      semester: latest.semester,
      subjectsCount: subjectMarks.length,
      totalObtained,
      totalMax,
      percentage,
      cgpa,
      grade,
      resultStatus,
      subjectMarks,
      latestSource: latest.source,
      lastUpdated: latest.updatedAt || latest.date,
    });
  }

  summaries.sort((a, b) => {
    if (b.percentage !== a.percentage) return b.percentage - a.percentage;
    if (b.totalObtained !== a.totalObtained) return b.totalObtained - a.totalObtained;
    return a.registerNumber.localeCompare(b.registerNumber);
  });

  let currentRank = 1;
  return summaries.map((s, idx) => {
    if (idx > 0 && summaries[idx - 1].percentage !== s.percentage) {
      currentRank = idx + 1;
    }
    return { ...s, rank: currentRank };
  });
}
