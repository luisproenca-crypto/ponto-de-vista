import { companionFor } from "@/lib/rewards";
import { unitKey, unitProgress } from "@/lib/rewards";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Animal } from "../reserva/Expedition";
import { visible, type Item } from "./model";
import { Reader } from "./Reader";
type Result = { lesson: string; best: number; total: number; attempts: number };
export async function Units({ reserve = false }: { reserve?: boolean }) {
  const db = await createClient();
  if (!(await db.auth.getUser()).data.user) return null;
  const [items, progress] = await Promise.all([
    db.from("pggeo_items").select("*").eq("state", "live").eq("kind", "aula"),
    db.rpc("pggeo_results"),
  ]);
  if (items.error || progress.error)
    return (
      <p className="mx-auto max-w-4xl p-5" role="status">
        Não foi possível carregar o progresso dos núcleos.
      </p>
    );
  const results = new Map<string, Result>(
    (progress.data || []).map((p: Result) => [p.lesson, p]),
  );
  const groups = new Map<string, Item[]>();
  for (const i of (items.data as Item[]).filter(visible)) {
    const l = i.body.lesson;
    if (!l?.unit.trim()) continue;
    const key = unitKey(l);
    groups.set(key, [...(groups.get(key) || []), i]);
  }
  if (!groups.size) return null;
  return (
    <section
      className="mx-auto my-6 max-w-4xl space-y-4 px-4"
      aria-label="Núcleos de estudo"
    >
      {Array.from(groups, ([name, list]) => {
        const done = list.filter((i) => {
          const r = results.get(i.id);
          return r && r.total > 0 && r.best * 5 >= r.total * 4;
        });
        const { won, reward, total, missing } = unitProgress(
          list.map((i) => i.body.lesson!),
          done.length,
        );
        const xp = done.reduce((a, i) => a + (i.body.lesson?.xp || 0), 0);
        return (
          <article
            key={name}
            className="rounded-3xl border border-cinza bg-white p-5 sm:p-7"
          >
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <p className="font-bold text-verde-escuro">
                  {done.length}/{total} aulas · {xp} XP de estudo
                </p>
                <h2 className="my-2 text-xl font-bold">{name}</h2>
                <progress
                  aria-label={name}
                  className="w-full accent-roxo"
                  value={done.length}
                  max={total}
                />
                {missing > 0 && (
                  <p className="mt-2 text-sm">
                    {list.length} de {total} aulas disponíveis. O núcleo continua
                    quando as próximas aulas forem liberadas.
                  </p>
                )}
                {reward && (
                  <p className="mt-2 text-sm">
                    {won
                      ? `${reward} está no Vale dos Fósseis!`
                      : `Conclua o núcleo para ganhar o selo de ${reward}.`}
                  </p>
                )}
              </div>
              {reward && (
                <div
                  className={
                    "w-20 rounded-full bg-creme " +
                    (won ? "" : "grayscale opacity-60")
                  }
                >
                  <Animal id={companionFor(reward)!.id} paleo />
                </div>
              )}
            </div>
            {reserve ? (
              <Link
                href={won&&reward?"/reserva/paleogeografia#"+reward.toLowerCase():"/trilha"}
                className="mt-4 inline-block font-bold text-roxo underline"
              >
                {won&&reward?`Encontrar ${reward} no Vale`:"Ver aulas na trilha"}
              </Link>
            ) : (
              list
                .sort((a, b) => a.body.lesson!.order - b.body.lesson!.order)
                .map((i) => {
                  const r = results.get(i.id);
                  return (
                    <details key={i.id} className="mt-4 border-t pt-4">
                      <summary className="cursor-pointer font-bold text-roxo">
                        {i.body.lesson!.order}. {i.title}{" "}
                        {done.includes(i) && "✓"}{" "}
                        {r && (
                          <span className="block text-sm font-normal text-grafite">
                            Melhor resultado · {r.best}/{r.total} · Tentativas ·{" "}
                            {r.attempts}
                          </span>
                        )}
                      </summary>
                      <div className="mt-5">
                        <Reader record item={i} />
                      </div>
                    </details>
                  );
                })
            )}
          </article>
        );
      })}
    </section>
  );
}
