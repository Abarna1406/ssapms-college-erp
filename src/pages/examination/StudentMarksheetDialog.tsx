import { Award, Pencil, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { MarkEntry, StudentRankSummary } from "@/types/marks";

interface StudentMarksheetDialogProps {
  student: StudentRankSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canEdit: boolean;
  onEditEntry: (entry: MarkEntry) => void;
}

export function StudentMarksheetDialog({
  student,
  open,
  onOpenChange,
  canEdit,
  onEditEntry,
}: StudentMarksheetDialogProps) {
  if (!student) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>{student.studentName}</DialogTitle>
            <Badge variant="default" className="font-mono">{student.registerNumber}</Badge>
            <Badge variant="success">Rank #{student.rank}</Badge>
          </div>
          <DialogDescription>
            {student.department} · Semester {student.semester} · Total: {student.totalObtained}/{student.totalMax} ({student.percentage}%) · CGPA {student.cgpa}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 rounded-xl border border-border bg-muted/40 p-3.5 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Class Rank</p>
            <p className="mt-0.5 flex items-center justify-center gap-1 font-display text-lg font-bold text-primary-600">
              <Award className="h-4 w-4" /> #{student.rank}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Marks</p>
            <p className="mt-0.5 font-mono text-lg font-bold">
              {student.totalObtained} <span className="text-xs font-normal text-muted-foreground">/ {student.totalMax}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Overall Grade</p>
            <p className="mt-0.5 font-display text-lg font-bold text-emerald-600">
              {student.grade} ({student.percentage}%)
            </p>
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-muted/80 backdrop-blur text-xs uppercase text-muted-foreground">
              <tr>
                <th scope="col" className="px-3.5 py-2.5">Subject</th>
                <th scope="col" className="px-3.5 py-2.5">Assessment</th>
                <th scope="col" className="px-3.5 py-2.5 text-right">Marks</th>
                <th scope="col" className="px-3.5 py-2.5 text-center">Grade</th>
                <th scope="col" className="px-3.5 py-2.5">Source</th>
                {canEdit && <th scope="col" className="px-3.5 py-2.5 text-right">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {student.subjectMarks.map((m) => (
                <tr key={m.id} className="hover:bg-muted/30">
                  <td className="px-3.5 py-2.5">
                    <p className="font-medium">{m.subjectName}</p>
                    <p className="font-mono text-xs text-muted-foreground">{m.subjectCode}</p>
                  </td>
                  <td className="px-3.5 py-2.5 text-xs text-muted-foreground">{m.examType}</td>
                  <td className="px-3.5 py-2.5 text-right font-mono font-semibold">
                    {m.marks} / {m.maxMarks}
                  </td>
                  <td className="px-3.5 py-2.5 text-center">
                    <Badge variant={m.grade === "RA" ? "danger" : "success"}>{m.grade}</Badge>
                  </td>
                  <td className="px-3.5 py-2.5">
                    {m.source === "EVAL_PORTAL" ? (
                      <Badge variant="info" className="gap-1">
                        <Sparkles className="h-3 w-3" /> EvalPortal
                      </Badge>
                    ) : (
                      <Badge variant="secondary">ERP</Badge>
                    )}
                  </td>
                  {canEdit && (
                    <td className="px-3.5 py-2.5 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Edit ${m.subjectCode} marks`}
                        onClick={() => {
                          onOpenChange(false);
                          onEditEntry(m);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
