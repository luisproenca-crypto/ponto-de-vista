import type { Lesson } from "@/app/professor/model";
export const companions = [
  { name: "Domo", species: "Paquicefalossauro", id: 1, position: "50% top" },
  { name: "Suri", species: "Staurikosaurus", id: 2, position: "100% top" },
  { name: "Iri", species: "Irritator", id: 3, position: "0% bottom" },
] as const;
export const companionFor = (name?: string) => companions.find(c => c.name === name);
export function hasSeal(study: Study, id: number) {
  return study.units?.some(u => u.won && companionFor(u.reward)?.id === id);
}
export type Milestone = {
  key: string; name: string; count: number; total: number; xp: number;
  won: boolean; reward?: string; domo: boolean; next?: { id: string; title: string };
};
export type Study = { units: Milestone[]; xp: number; domo: boolean; completed: string[] };
export const initialStudy: Study = { units: [], xp: 0, domo: false, completed: [] };
// The syllabus is independent of the subset of lessons visible to the student.
const firstTerm = [
  {
    "track": "1ª série",
    "unit": "Cartografia e orientação"
  },
  {
    "track": "1ª série",
    "unit": "Terra e tempo geológico"
  },
  {track:"1ª série", unit:"Geomorfologia e dinâmica do relevo"},
  {
    "track": "2ª série",
    "unit": "População e indicadores"
  },
  {
    "track": "2ª série",
    "unit": "Migrações e pertencimento"
  },
  {
    "track": "3ª série",
    "unit": "Globalização e comércio"
  },
  {
    "track": "3ª série",
    "unit": "Geopolítica e fronteiras"
  }
];

type Unit = Pick<Lesson, "track" | "unit">;
function plannedUnit(l: Unit) {
  const name = l.unit.trim().toLocaleLowerCase("pt-BR");
  const canonical = name === "cartografia" ? "cartografia e orientação" : name;
  return firstTerm.find((p) => p.track === l.track &&
    p.unit.toLocaleLowerCase("pt-BR") === canonical);
}

export function requiredOrders(l: Unit): number[] {
  return plannedUnit(l) ? [1, 2, 3] : [];
}

export function unitName(l: Lesson) {
  return plannedUnit(l)?.unit ?? l.unit.trim();
}

export function unitRank(l?: Lesson) {
  const plan = l && plannedUnit(l);
  return plan ? firstTerm.indexOf(plan) : firstTerm.length;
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
  const reward = lessons.map(l => companionFor(l.reward)).find(Boolean)?.name;
  return {
    reward, total,
    missing,
    won: total > 0 && passedCount === total && missing === 0,
    domo: reward === "Domo",
  };
}

export function studyRewards(
  rows: { id: string; title?: string; lesson: Lesson | null }[],
  results: { lesson: string; best: number; total: number }[],
  now = Date.now(),
): Study {
  const passed = new Set(
    results
      .filter((r) => r.total > 0 && r.best * 5 >= r.total * 4)
      .map((r) => r.lesson),
  );
  type Row = {id:string; title?:string; lesson:Lesson};
  const groups = new Map<string, Row[]>();
  const seen = new Set<string>();
  const completed = new Set<string>();
  let xp = 0;
  for (const { id, title, lesson } of rows) {
    if (!lesson || lesson.release > now || seen.has(id)) continue;
    seen.add(id);
    if (passed.has(id)) {
      xp += lesson.xp;
      completed.add(id);
    }
    if (!lesson.unit.trim()) continue;
    const key = unitKey(lesson);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({id,title,lesson});
  }
  const ordered = [...groups.values()].sort((a,b) =>
    unitRank(a[0].lesson)-unitRank(b[0].lesson) ||
    unitKey(a[0].lesson).localeCompare(unitKey(b[0].lesson),"pt-BR"));
  for (const group of ordered) group.sort((a,b)=>a.lesson.order-b.lesson.order);
  const units = ordered.map((group,index) => {
    const first = group[0].lesson;
    const done = group.filter(row=>completed.has(row.id));
    const progress = unitProgress(group.map(row=>row.lesson),done.length);
    const next = group.find(row=>!completed.has(row.id)) ??
      ordered.slice(index+1).flat().find(row=>row.lesson.track===first.track && !completed.has(row.id));
    return {
      key:unitKey(first), name:unitName(first), count:done.length, total:progress.total,
      xp:done.reduce((sum,row)=>sum+row.lesson.xp,0),
      won:progress.won, reward:progress.won ? progress.reward : undefined, domo:progress.won && progress.domo,
      next:next && {id:next.id,title:next.title || unitName(next.lesson)},
    };
  });
  return {xp,completed:[...completed],units,domo:units.some(unit=>unit.domo)};
}
export function levelFor(xp: number) {
  const limits = [0, 60, 150, 240, 360, 480, 600];
  if (xp >= 600) {
    const steps = Math.floor((xp - 600) / 150);
    return {level: 7 + steps, floor: 600 + steps * 150, next: 750 + steps * 150};
  }
  const level = limits.filter((n) => xp >= n).length;
  return { level, floor: limits[level-1], next: limits[level] };
}
