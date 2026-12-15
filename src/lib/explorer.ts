// Only cosmetic fields and self-reported game milestones. Never use for permissions or grading.
export type Explorer = {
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
  return {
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
  return normalize({ ...(a.edited > b.edited ? a : b), wins });
}
