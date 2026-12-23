// Only cosmetic fields and self-reported game milestones. Never use for permissions or grading.
export type Explorer = {
  track?: number;
  chosenAt?: number;
  marks?: Record<string, number>;
  name: string;
  avatar: number;
  edited: number;
  wins: Record<string, number>;
};
export const blank: Explorer = {
  name: "Explorador",
  avatar: 0,
  edited: 0,
  wins: {},
};
export function normalize(input: unknown): Explorer {
  const obj = (
    input && typeof input === "object" ? input : {}
  ) as Partial<Explorer>;
  const wins: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj.wins || {})) {
    if (/^[0-7]$/.test(k) && Number.isSafeInteger(v) && v >= 0) wins[k] = v;
  }
  // Sinal positivo marca conclusão. O negativo registra uma desmarcação.
  const marks: Record<string, number> = {};
  for (const [id, time] of Object.entries(obj.marks || {})) {
    if (
      /^s(0[1-9]|10)-(a(0[1-9]|[12]\d|30)|cp)$/.test(id) &&
      Number.isSafeInteger(time) &&
      Math.abs(time) <= Date.now() + 86400000
    )
      marks[id] = time;
  }
  return {
    marks,
    track:
      Number.isInteger(obj.track) && obj.track! >= 0 && obj.track! < 4
        ? obj.track
        : 0,
    chosenAt: Number.isSafeInteger(obj.chosenAt) ? obj.chosenAt : 0,
    wins,
    name:
      typeof obj.name === "string"
        ? obj.name.trim().slice(0, 24) || blank.name
        : blank.name,
    avatar:
      typeof obj.avatar === "number" &&
      Number.isInteger(obj.avatar) &&
      obj.avatar > 0 &&
      (obj.avatar === 4 || wins[obj.avatar - 1] !== undefined)
        ? obj.avatar
        : 0,
    edited:
      typeof obj.edited === "number" && Number.isSafeInteger(obj.edited)
        ? obj.edited
        : 0,
  };
}
export function merge(a: Explorer, b: Explorer): Explorer {
  const wins = { ...a.wins };
  for (const [k, v] of Object.entries(b.wins))
    wins[k] = Math.min(wins[k] ?? v, v);
  const choice = (a.chosenAt || 0) > (b.chosenAt || 0) ? a : b;
  const marks = { ...a.marks };
  for (const [id, time] of Object.entries(b.marks || {})) {
    if (Math.abs(time) >= Math.abs(marks[id] || 0)) marks[id] = time;
  }
  return normalize({
    ...(a.edited > b.edited ? a : b),
    wins,
    marks,
    track: choice.track,
    chosenAt: choice.chosenAt,
  });
}
