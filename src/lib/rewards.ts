import type { Lesson } from "@/app/professor/model";
export type Study = { xp: number; domo: boolean; completed: string[] };
export const initialStudy: Study = { xp: 0, domo: false, completed: [] };
export function studyRewards(
  rows: { id: string; lesson: Lesson | null }[],
  results: { lesson: string; best: number; total: number }[],
  now = Date.now(),
): Study {
  const passed = new Set(
    results
      .filter((r) => r.total > 0 && r.best * 5 >= r.total * 4)
      .map((r) => r.lesson),
  );
  const groups = new Map<string, { done: boolean; domo: boolean }>();
  let xp = 0;
  const completed = new Set<string>();
  for (const { id, lesson: l } of rows) {
    if (!l || l.release > now) continue;
    if (passed.has(id) && !completed.has(id)) {
      xp += l.xp;
      completed.add(id);
    }
    if (!l.unit.trim()) continue;
    const key = l.track + " · " + l.unit.trim();
    const g = groups.get(key) || { done: true, domo: false };
    groups.set(key, {
      done: g.done && passed.has(id),
      domo: g.domo || l.reward === "Domo",
    });
  }
  return {
    xp,
    completed: [...completed],
    domo: [...groups.values()].some((g) => g.done && g.domo),
  };
}
export function levelFor(xp: number) {
  const limits = [0, 60, 150, 240];
  const level = limits.filter((n) => xp >= n).length;
  return { level, next: limits[level] };
}
