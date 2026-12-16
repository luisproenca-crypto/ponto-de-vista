import type { Lesson } from "@/app/professor/model";
export type Study = { xp: number; domo: boolean; completed: string[] };
export const initialStudy: Study = { xp: 0, domo: false, completed: [] };
// The syllabus is independent of the subset of lessons visible to the student.
export function requiredOrders(l: Pick<Lesson, "track" | "unit">): number[] {
  const unit = l.unit.trim().toLocaleLowerCase("pt-BR");
  return l.track === "1ª série" &&
    ["cartografia", "cartografia e orientação"].includes(unit)
    ? [1, 2, 3]
    : [];
}

export function unitName(l: Lesson) {
  return requiredOrders(l).length ? "Cartografia e orientação" : l.unit.trim();
}

export function unitKey(l: Lesson) {
  return l.track + " · " + unitName(l);
}

export function unitProgress(lessons: Lesson[], passedCount: number) {
  const orders = new Set(lessons.map((l) => l.order));
  const missing = lessons.length
    ? requiredOrders(lessons[0]).filter((order) => !orders.has(order)).length
    : 0;
  const total = lessons.length + missing;
  return {
    total,
    missing,
    won: total > 0 && passedCount === total && missing === 0,
    domo: lessons.some((l) => l.reward === "Domo"),
  };
}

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
  const groups = new Map<string, { lessons: Lesson[]; passed: number }>();
  let xp = 0;
  const completed = new Set<string>();
  for (const { id, lesson: l } of rows) {
    if (!l || l.release > now) continue;
    if (passed.has(id) && !completed.has(id)) {
      xp += l.xp;
      completed.add(id);
    }
    if (!l.unit.trim()) continue;
    const key = unitKey(l);
    const g = groups.get(key) || { lessons: [], passed: 0 };
    g.lessons.push(l);
    if (passed.has(id)) g.passed++;
    groups.set(key, g);
  }
  return {
    xp,
    completed: [...completed],
    domo: [...groups.values()].some((g) => {
      const progress = unitProgress(g.lessons, g.passed);
      return progress.won && progress.domo;
    }),
  };
}
export function levelFor(xp: number) {
  const limits = [0, 60, 150, 240];
  const level = limits.filter((n) => xp >= n).length;
  return { level, next: limits[level] };
}
