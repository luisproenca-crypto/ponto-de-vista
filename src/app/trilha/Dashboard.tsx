"use client";
import { ReviewQueue, type Schedule } from "./ReviewQueue";
import { Achievement } from "./Achievement";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  BookOpen,
  MapPinned,
  PlayCircle,
} from "lucide-react";
import { useExplorer } from "@/components/ExplorerProvider";
import { tracks, labels, type Item, type Lesson } from "../professor/model";
import { levelFor, unitRank, unitName, unitProgress } from "@/lib/rewards";
export type Mode = "inicio" | "trilhas" | "materiais";
type Card = Pick<Item, "id" | "title" | "kind"> & {
  lesson?: Lesson;
  video: boolean;
  questionCount: number;
  review: boolean;
};
const themes = [
  ["Cartografia e orientação", "Dinâmica do relevo", "Clima, águas e biomas"],
  ["População e migrações", "Urbanização e redes", "Produção e espaço agrário"],
  ["Globalização e comércio", "Geopolítica e fronteiras", "Energia e ambiente"],
  [
    "Leitura de mapas e gráficos",
    "Geografia do Brasil",
    "Questões ambientais e geopolíticas",
  ],
];
const filters = [
  "Tudo",
  "Videoaulas",
  "Textos e PDFs",
  "Exercícios",
  "Simulados",
  "Dinossauros",
];
const chip =
  "min-h-11 rounded-full border border-cinza bg-white px-4 py-2 text-sm font-bold text-roxo aria-pressed:border-roxo aria-pressed:bg-roxo aria-pressed:text-white";
export function Dashboard({
  mode,
  items,
  failed, agenda,
}: {
  mode: Mode;
  items: Card[];
  failed: boolean;
  agenda: Schedule[] | null;
}) {
  const { profile, save, ready, id, study, xp, status } = useExplorer();
  const [filter, setFilter] = useState(0);
  if (!ready)
    return (
      <p className="p-8" role="status">
        Carregando sua trilha…
      </p>
    );
  if (!id)
    return (
      <div className="p-8">
        {status}{" "}
        <Link className="underline" href="/login">
          Entrar novamente
        </Link>
      </div>
    );
  const rank = levelFor(xp);
  const track = profile.track ?? 0;
  const home = mode === "inicio",
    library = mode === "materiais";
  const lessons = items
    .filter(
      (i) =>
        i.kind === "aula" &&
        (!i.lesson || [tracks[track], tracks[4]].includes(i.lesson.track)),
    )
    .sort((a, b) => unitRank(a.lesson) - unitRank(b.lesson) || (a.lesson?.order ?? 999) - (b.lesson?.order ?? 999));
  const unit = (i: Card) => (i.lesson && unitName(i.lesson)) || "Aulas complementares";
  const groups = Array.from(new Set(lessons.map(unit)));
  const passed = (i: Card) => study.completed.includes(i.id);
  const assessed = lessons.filter((i) => i.review && i.lesson);
  const done = assessed.filter(passed).length;
  const next = groups
    .flatMap((g) => assessed.filter((i) => unit(i) === g))
    .find((i) => !passed(i));
  function availability(group: string) {
    const planned = assessed.filter(
      (i) => i.lesson?.track === tracks[track] && unit(i) === group,
    );
    const progress = unitProgress(
      planned.map((i) => i.lesson!),
      planned.filter(passed).length,
    );
    const award = study.units?.find(u=>u.key===tracks[track]+" · "+group && u.won);
    if (award) return (
      <details className="mb-3 rounded-xl bg-[#e6f7ee] px-4 text-verde-escuro">
        <summary className="cursor-pointer py-3 font-bold">
          ✓ Núcleo concluído · {award.xp} XP · Ver conquista
        </summary>
        <Achievement unit={award} />
      </details>
    );
    return progress.missing > 0 ? (
      <p className="mb-3 text-sm">
        {planned.length} de {progress.total} aulas disponíveis.
        As demais serão liberadas ao longo da trilha.
      </p>
    ) : null;
  }
  const wins = Object.keys(profile.wins).length;
  const materials = items.filter(
    (i) =>
      [
        true,
        i.video,
        !!i.lesson?.pdf || (i.kind === "aula" && !i.video),
        i.kind === "exercicio",
        i.kind === "simulado",
        i.kind === "dino",
      ][filter],
  );
  function row(i: Card) {
    const Icon = passed(i) ? CheckCircle2 : i.video ? PlayCircle : BookOpen;
    return (
      <Link
        key={i.id}
        href={"/trilha/" + i.id}
        className="flex items-center gap-3 border-t border-cinza py-4 hover:text-roxo"
      >
        <Icon aria-hidden className="shrink-0 text-verde-escuro" />
        <div className="min-w-0 flex-1 break-words">
          <strong>{i.title}</strong>
          <p className="mt-1 text-sm text-cinza-texto">
            {[
              library && i.lesson?.track,
              i.video
                ? "Videoaula"
                : i.kind === "aula"
                  ? "Aula"
                  : labels[i.kind],
              i.lesson?.minutes ? i.lesson.minutes + " min" : "",
              i.lesson?.pdf && "PDF",
              passed(i)
                ? "Concluída"
                : i.review && i.lesson && i.lesson.xp + " XP",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <ArrowRight size={18} aria-hidden />
      </Link>
    );
  }
  const empty = (
    <p className="py-4 text-cinza-texto" role="status">
      {failed
        ? "Não foi possível consultar as publicações. Recarregue a página."
        : library
          ? "Nenhum material publicado nesta categoria."
          : "As aulas desta trilha ainda não foram publicadas."}
    </p>
  );
  return (
    <div className="min-h-[75vh] bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8">
        {home ? (
          <section className="vale">
            <p className="flex items-center gap-2 text-sm font-bold">
              <Compass size={18} /> PontoGeo · 2027
            </p>
            <h1 className="my-3 max-w-md break-words text-4xl font-extrabold tracking-tight">
              Olá, {profile.name}!
            </h1>
            <p className="max-w-sm text-lg">
              {next
                ? "Próxima aula · " + next.title
                : lessons.length
                  ? "Retome os conteúdos da sua trilha."
                  : "Escolha sua trilha e explore a Reserva com o Paco."}
            </p>
            <Link
              href={
                next
                  ? "/trilha/" + next.id
                  : lessons.length
                    ? "/trilha"
                    : "/reserva"
              }
              className="mt-5 inline-flex items-center gap-3 rounded-xl bg-[#ffbd53] px-5 py-3 font-bold text-grafite"
            >
              {next
                ? done
                  ? "Continuar estudando"
                  : "Começar aula"
                : lessons.length
                  ? "Ver trilha"
                  : "Explorar a Reserva"}
              <ArrowRight size={18} />
            </Link>
          </section>
        ) : (
          <>
            <p className="pdv-eyebrow text-roxo">PontoGeo · 2027</p>
            <h1 className="my-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {library ? "Materiais" : "Trilhas de estudo"}
            </h1>
          </>
        )}
        {library ? (
          <>
            <div className="my-5 flex flex-wrap gap-2">
              {filters.map((label, n) => (
                <button
                  className={chip}
                  key={label}
                  aria-pressed={filter === n}
                  onClick={() => setFilter(n)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="pdv-card p-5">
              {materials.length ? materials.map(row) : empty}
            </div>
          </>
        ) : (
          <div className="mt-6 grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
            <section className="pdv-card min-w-0 p-5 sm:p-7">
              <h2 className="text-xl font-bold">Minha trilha</h2>
              <div
                className="my-4 flex flex-wrap gap-2"
                role="group"
                aria-label="Escolha sua trilha"
              >
                {tracks.slice(0, 4).map((t, n) => (
                  <button
                    key={t}
                    className={chip}
                    aria-pressed={track === n}
                    onClick={() =>
                      save({ ...profile, track: n, chosenAt: Date.now() })
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
              <ReviewQueue key={track} agenda={agenda} lessons={assessed}/>
              <div aria-live="polite">
                {assessed.length > 0 && (
                  <p className="text-sm font-bold text-verde-escuro">
                    Aulas concluídas · {done} de {assessed.length} disponíveis
                  </p>
                )}
                {lessons.length ? (
                  groups.map((g) => (
                    <div key={g}>
                      <h3 className="mb-2 mt-6 break-words text-lg font-bold">
                        {g}
                      </h3>
                      {availability(g)}
                      {lessons.filter((i) => unit(i) === g).map(row)}
                    </div>
                  ))
                ) : (
                  <>
                    {empty}
                    {!failed && (
                      <>
                        <h3 className="mb-2 font-bold">Temas previstos</h3>
                        {themes[track].map((t, i) => (
                          <p
                            className="flex items-center gap-3 border-t border-cinza py-3"
                            key={t}
                          >
                            <span className="font-mono text-sm font-bold text-roxo">
                              0{i + 1}
                            </span>
                            {t}
                          </p>
                        ))}
                      </>
                    )}
                  </>
                )}
              </div>
            </section>
            <aside className="space-y-4">
              <section className="rounded-3xl bg-[#342369] p-6 text-white">
                <p className="text-sm font-bold text-[#ffcc75]">
                  Nível {rank.level}
                </p>
                <h2 className="my-1 text-3xl font-bold">{xp} XP</h2>
                <div className="my-2 h-2 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-label="Progresso no nível"
                  aria-valuenow={xp} aria-valuemin={rank.floor} aria-valuemax={rank.next}>
                  <div className="h-full rounded-full bg-[#ffcc75]" style={{width:100*(xp-rank.floor)/(rank.next-rank.floor)+"%"}}/>
                </div>
                <p className="mb-3 text-sm font-bold text-[#ffcc75]">Faltam {rank.next-xp} XP para o nível {rank.level+1}</p>
                <p>
                  {study.xp} de estudo · {wins * 30} de expedições
                </p>
                <Link
                  className="mt-4 inline-block font-semibold underline"
                  href="/perfil"
                >
                  Ver perfil e álbum
                </Link>
              </section>
              <Link
                href="/reserva"
                className="block rounded-3xl bg-[#123e35] p-6 text-white"
              >
                <MapPinned aria-hidden className="mb-3 text-[#a3efd2]" />
                <strong>Reserva Geográfica →</strong>
                <p className="mt-1">{wins} de 8 missões concluídas</p>
              </Link>
              <p className="px-2 text-sm text-cinza-texto" role="status">
                {status}
              </p>
            </aside>
          </div>
        )}
        <Link
          className="mt-6 inline-flex items-center gap-2 py-3 font-bold text-roxo"
          href={library ? "/intensivo/materiais" : "/intensivo"}
        >
          {library ? "Materiais do Intensivo 2026" : "Acessar Intensivo 2026"}{" "}
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
