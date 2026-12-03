import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import type { MarkEntry, MarkEntryPayload } from "@/types/marks";

interface MarkEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEntry: MarkEntry | null;
  onCreate: (payload: MarkEntryPayload) => void;
  onUpdate: (
    entry: MarkEntry,
    patch: {
      marks: number;
      maxMarks: number;
      facultyFeedback?: string;
      subjectName?: string;
      subjectCode?: string;
      examType?: string;
    }
  ) => Promise<void>;
}

export function MarkEntryDialog({ open, onOpenChange, editingEntry, onCreate, onUpdate }: MarkEntryDialogProps) {
  const [registerNumber, setRegisterNumber] = useState("");
  const [studentName, setStudentName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [examType, setExamType] = useState("Unit Test 3");
  const [marks, setMarks] = useState("");
  const [maxMarks, setMaxMarks] = useState("50");
  const [facultyFeedback, setFacultyFeedback] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editingEntry) {
      setRegisterNumber(editingEntry.registerNumber);
      setStudentName(editingEntry.studentName);
      setSubjectCode(editingEntry.subjectCode);
      setSubjectName(editingEntry.subjectName);
      setExamType(editingEntry.examType);
      setMarks(String(editingEntry.marks));
      setMaxMarks(String(editingEntry.maxMarks));
      setFacultyFeedback(editingEntry.facultyFeedback || "");
    } else {
      setRegisterNumber("");
      setStudentName("");
      setSubjectCode("CS301");
      setSubjectName("Data Structures & Algorithms");
      setExamType("Unit Test 3");
      setMarks("");
      setMaxMarks("50");
      setFacultyFeedback("");
    }
  }, [open, editingEntry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numMarks = Number(marks);
    const numMax = Number(maxMarks);
    if (!registerNumber.trim() || !studentName.trim() || !subjectCode.trim() || !subjectName.trim()) {
      setError("Register number, student name, subject code, and subject name are required.");
      return;
    }
    if (Number.isNaN(numMarks) || Number.isNaN(numMax) || numMax <= 0 || numMarks < 0 || numMarks > numMax) {
      setError(`Marks must be between 0 and ${numMax > 0 ? numMax : "max marks"}.`);
      return;
    }

    setSaving(true);
    try {
      if (editingEntry) {
        await onUpdate(editingEntry, {
          marks: numMarks,
          maxMarks: numMax,
          facultyFeedback: facultyFeedback.trim() || undefined,
          subjectCode: editingEntry.source === "ERP_MANUAL" ? subjectCode.trim().toUpperCase() : undefined,
          subjectName: editingEntry.source === "ERP_MANUAL" ? subjectName.trim() : undefined,
          examType: editingEntry.source === "ERP_MANUAL" ? examType.trim() : undefined,
        });
      } else {
        onCreate({
          registerNumber: registerNumber.trim().toUpperCase(),
          studentName: studentName.trim(),
          subjectCode: subjectCode.trim().toUpperCase(),
          subjectName: subjectName.trim(),
          examType: examType.trim() || "Internal Assessment",
          marks: numMarks,
          maxMarks: numMax,
          facultyFeedback: facultyFeedback.trim() || undefined,
        });
      }
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingEntry ? "Update Student Mark" : "Enter Student Mark"}</DialogTitle>
          <DialogDescription>
            {editingEntry?.source === "EVAL_PORTAL"
              ? `Editing synced Evaluation Portal entry (${editingEntry.id}). Changes update ERP totals & ranks and sync back to EvalSuite.`
              : "Add or modify subject marks in the College ERP. Totals, grades, and class ranks recalculate automatically."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="mark-reg">Register Number</Label>
              <Input
                id="mark-reg"
                placeholder="e.g. 21CS041"
                value={registerNumber}
                disabled={Boolean(editingEntry)}
                onChange={(e) => setRegisterNumber(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="mark-student">Student Name</Label>
              <Input
                id="mark-student"
                placeholder="e.g. Aravind Krishnan"
                value={studentName}
                disabled={Boolean(editingEntry)}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="mark-code">Subject Code</Label>
              <Input
                id="mark-code"
                placeholder="CS301"
                value={subjectCode}
                disabled={editingEntry?.source === "EVAL_PORTAL"}
                onChange={(e) => setSubjectCode(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="mark-subject">Subject Name</Label>
              <Input
                id="mark-subject"
                placeholder="Data Structures & Algorithms"
                value={subjectName}
                disabled={editingEntry?.source === "EVAL_PORTAL"}
                onChange={(e) => setSubjectName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="mark-exam">Exam / Type</Label>
              <Input
                id="mark-exam"
                placeholder="Unit Test 3"
                value={examType}
                disabled={editingEntry?.source === "EVAL_PORTAL"}
                onChange={(e) => setExamType(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="mark-obtained">Marks Obtained</Label>
              <Input
                id="mark-obtained"
                type="number"
                step="0.1"
                min="0"
                placeholder="43"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="mark-max">Max Marks</Label>
              <Input
                id="mark-max"
                type="number"
                step="1"
                min="1"
                placeholder="50"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="mark-feedback">Faculty Remarks (optional)</Label>
            <Textarea
              id="mark-feedback"
              placeholder="Enter evaluation comments or moderation notes..."
              value={facultyFeedback}
              onChange={(e) => setFacultyFeedback(e.target.value)}
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingEntry ? "Save Updated Mark" : "Save Mark Entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
