import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  EVAL_STREAM_ENDPOINTS,
  computeStudentRanks,
  createManualMarkEntry,
  fetchEvalPortalEvaluations,
  loadManualMarks,
  loadMarkOverrides,
  mapEvalRecordToMarkEntry,
  pushEvalPortalUpdate,
  saveManualMarks,
  saveMarkOverride,
} from "@/services/marksService";
import type { MarkEntry, MarkEntryPayload } from "@/types/marks";

let globalSeenApprovedIds: Set<string> | null = null;

export function useMarks() {
  const queryClient = useQueryClient();
  const [manualMarks, setManualMarks] = useState<MarkEntry[]>(() => loadManualMarks());
  const [overrides, setOverrides] = useState<Record<string, Partial<MarkEntry>>>(() => loadMarkOverrides());
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const { data: evalData, isFetching, refetch } = useQuery({
    queryKey: ["eval-portal-evaluations"],
    queryFn: async () => {
      const result = await fetchEvalPortalEvaluations();
      if (result.connected) {
        setLastSyncedAt(new Date().toISOString());
      }
      return result;
    },
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 2000,
    refetchIntervalInBackground: true,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    retry: false,
  });

  // Push-refresh immediately when EvalSuite approves/updates marks or when tab gains focus
  useEffect(() => {
    const triggerImmediateSync = () => {
      refetch();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        triggerImmediateSync();
      }
    };
    window.addEventListener("focus", triggerImmediateSync);
    document.addEventListener("visibilitychange", onVisibilityChange);

    let activeSource: EventSource | null = null;
    if (typeof EventSource !== "undefined" && EVAL_STREAM_ENDPOINTS.length > 0) {
      let idx = 0;
      const connectStream = () => {
        if (idx >= EVAL_STREAM_ENDPOINTS.length) return;
        const es = new EventSource(EVAL_STREAM_ENDPOINTS[idx]);
        activeSource = es;
        es.addEventListener("evaluation-updated", () => {
          queryClient.invalidateQueries({ queryKey: ["eval-portal-evaluations"] });
          refetch();
        });
        es.onerror = () => {
          es.close();
          if (idx + 1 < EVAL_STREAM_ENDPOINTS.length) {
            idx += 1;
            connectStream();
          }
        };
      };
      connectStream();
    }

    return () => {
      window.removeEventListener("focus", triggerImmediateSync);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      activeSource?.close();
    };
  }, [queryClient, refetch]);

  const evalConnected = evalData?.connected ?? false;

  const evalMappedAll = useMemo(() => {
    if (!evalData?.records) return [];
    return evalData.records.map((rec) => mapEvalRecordToMarkEntry(rec, overrides[rec.id]));
  }, [evalData?.records, overrides]);

  const evalApproved = useMemo(
    () => evalMappedAll.filter((m) => m.evalStatus === "Approved"),
    [evalMappedAll]
  );

  const evalPending = useMemo(
    () => evalMappedAll.filter((m) => m.evalStatus !== "Approved"),
    [evalMappedAll]
  );

  // Toast immediately when a newly approved mark enters from localhost:5173
  useEffect(() => {
    if (!evalData?.connected) return;
    const approvedIds = new Set(evalApproved.map((e) => e.id));
    if (globalSeenApprovedIds === null) {
      globalSeenApprovedIds = approvedIds;
      return;
    }
    const newlyApproved = evalApproved.filter((e) => !globalSeenApprovedIds!.has(e.id));
    if (newlyApproved.length > 0) {
      const latest = newlyApproved[0];
      toast.success(
        newlyApproved.length === 1
          ? `Approved mark synced to ERP: ${latest.studentName} (${latest.subjectCode}) — ${latest.marks}/${latest.maxMarks}`
          : `${newlyApproved.length} newly approved marks synced from Evaluation Portal`
      );
      globalSeenApprovedIds = approvedIds;
    }
  }, [evalApproved, evalData?.connected]);

  // Combine live EvalPortal Approved entries + ERP manual marks
  const allApprovedMarks = useMemo(() => {
    const merged = [...evalApproved, ...manualMarks];
    return merged.sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.date).getTime();
      const timeB = new Date(b.updatedAt || b.date).getTime();
      if (timeB !== timeA) return timeB - timeA;
      return b.id.localeCompare(a.id);
    });
  }, [evalApproved, manualMarks]);

  const studentRanks = useMemo(() => computeStudentRanks(allApprovedMarks), [allApprovedMarks]);

  const addMark = useCallback((payload: MarkEntryPayload) => {
    const created = createManualMarkEntry(payload);
    setManualMarks((prev) => {
      const next = [created, ...prev];
      saveManualMarks(next);
      return next;
    });
    toast.success(`Mark entered for ${created.studentName} (${created.subjectCode}).`);
    return created;
  }, []);

  const updateMark = useCallback(
    async (entry: MarkEntry, patch: { marks: number; maxMarks: number; facultyFeedback?: string; subjectName?: string; subjectCode?: string; examType?: string }) => {
      if (entry.source === "EVAL_PORTAL") {
        saveMarkOverride(entry.id, patch);
        setOverrides(loadMarkOverrides());
        await pushEvalPortalUpdate(entry.id, {
          marks: patch.marks,
          total: patch.maxMarks,
          facultyFeedback: patch.facultyFeedback,
        });
        queryClient.invalidateQueries({ queryKey: ["eval-portal-evaluations"] });
      } else {
        setManualMarks((prev) => {
          const next = prev.map((m) => {
            if (m.id !== entry.id) return m;
            const maxMarks = patch.maxMarks > 0 ? patch.maxMarks : m.maxMarks;
            const pct = Math.min(100, Math.max(0, (patch.marks / maxMarks) * 100));
            const grade =
              pct >= 90 ? "O" : pct >= 80 ? "A+" : pct >= 70 ? "A" : pct >= 60 ? "B+" : pct >= 50 ? "B" : pct >= 45 ? "C" : "RA";
            const gradePoints =
              pct >= 90 ? 10 : pct >= 80 ? 9 : pct >= 70 ? 8 : pct >= 60 ? 7 : pct >= 50 ? 6 : pct >= 45 ? 5 : 0;
            return {
              ...m,
              ...patch,
              maxMarks,
              percentage: Number(pct.toFixed(1)),
              grade,
              gradePoints,
              updatedAt: new Date().toISOString(),
            };
          });
          saveManualMarks(next);
          return next;
        });
      }
      toast.success(`Updated marks for ${entry.studentName} (${entry.subjectCode}).`);
    },
    [queryClient]
  );

  const deleteManualMark = useCallback((id: string) => {
    setManualMarks((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveManualMarks(next);
      return next;
    });
    toast.success("Mark entry removed from ERP.");
  }, []);

  const syncNow = useCallback(async () => {
    const res = await refetch();
    if (res.data?.connected) {
      toast.success(`Synced ${res.data.records.filter((r) => r.status?.toLowerCase() === "approved").length} approved entries from Evaluation Portal.`);
    } else {
      toast.error("Evaluation Portal server (localhost:5000) is not reachable right now.");
    }
  }, [refetch]);

  return {
    evalConnected,
    isSyncing: isFetching,
    lastSyncedAt,
    allApprovedMarks,
    evalApproved,
    evalPending,
    studentRanks,
    addMark,
    updateMark,
    deleteManualMark,
    syncNow,
  };
}
