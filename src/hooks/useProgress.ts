"use client";
import { useCallback } from "react";
import { useExplorer } from "@/components/ExplorerProvider";
import { allActivityIds, allLessons, allCheckpoints } from "@/data/course";
import { emptyProgress } from "@/lib/progress";

// O histórico antigo sem identificação só entra na conta por importação explícita.
export function useProgress() {
  const { id, profile, save, ready } = useExplorer();
  const hydrated = ready && !!id;
  const marks = profile.marks || {};
  const completed = ({ id }: { id: string }) => marks[id] > 0;
  const progress = {
    ...emptyProgress,
    completedLessons: allLessons.filter(completed).map((l) => l.id),
    completedCheckpoints: allCheckpoints.filter(completed).map((c) => c.id),
  };
  function mark(ids: string[], done: boolean) {
    if (!hydrated) return;
    const next = { ...marks };
    for (const key of ids)
      if (allActivityIds.includes(key))
        next[key] =
          (done ? 1 : -1) * Math.max(Date.now(), Math.abs(next[key] || 0) + 1);
    save({ ...profile, marks: next });
  }
  const complete = (key: string, done: boolean) => mark([key], done);
  const registerVisit = useCallback(
    (key: string) => {
      if (id)
        try {
          localStorage.setItem("pg:ultima:" + id, key);
        } catch {}
    },
    [id],
  );
  return {
    progress,
    hydrated,
    registerVisit,
    completeLesson: complete,
    completeCheckpoint: complete,
    reset: () => mark(allActivityIds, false),
    importMarks: (keys: string[]) => mark(keys, true),
  };
}
