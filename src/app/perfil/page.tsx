"use client";
import { hasSeal } from "@/lib/rewards";
import { useState } from "react";
import Link from "next/link";
import { Award, Check, Cloud, Download, NotebookPen } from "lucide-react";
import { Animal, original } from "../reserva/Expedition";
import { paleoAnimals, paleoMissions } from "../reserva/paleo";
import { useExplorer } from "@/components/ExplorerProvider";
import { levelFor } from "@/lib/rewards";
const dinos = [...original, ...paleoAnimals.slice(1)];
const skills = [
  "Orientação",
  "Escala",
  "Relevo",
  ...paleoMissions.map((m) => m.title),
];
const ranks = [
  "Explorador iniciante",
  "Cartógrafo",
  "Pesquisador de campo",
  "Guardião da reserva",
];
function Portrait({ id }: { id: number }) {
  return <Animal paleo={id > 3} id={id > 3 ? id - 3 : id} />;
}

export default function Profile() {
  const {
    profile,
    xp,
    study,
    id,
    save,
    ready,
    status,
    refresh,
    canImport,
    importGuest,
  } = useExplorer();
  const [editing, edit] = useState(false);
  const [draft, setDraft] = useState({ name: "", avatar: 0 });
  const [chosen, select] = useState(0);
  const history = Object.entries(profile.wins).sort((a, b) => b[1] - a[1]);
  const count = history.length;
  const { level, next } = levelFor(xp);
  const floor = [0,60,150,240][level-1];
  const unlocked = (i: number) =>
    i === 0 || (i > 3 && hasSeal(study,i-3)) || profile.wins[i - 1] !== undefined;
  const avatar = unlocked(profile.avatar) ? profile.avatar : 0;
  const selected = unlocked(chosen) ? chosen : 0;
  const person = dinos[selected];
  if (!ready)
    return (
      <p className="mx-auto max-w-4xl p-8" role="status">
        {status}
      </p>
    );
  return (
    <div className="bg-creme">
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Perfil do explorador
          </h1>
          <a
            href="#instalar"
            onClick={() =>
              document
                .querySelector("#instalar details")
                ?.setAttribute("open", "")
            }
            className="inline-flex items-center gap-2 text-sm font-bold text-roxo"
          >
            <Download size={17} />
            Aplicativo
          </a>
        </div>
        <section className="rounded-3xl bg-[#382470] p-5 text-white sm:p-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-24 rounded-full bg-[#efebff] p-2">
              <Portrait id={avatar} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#fbd175]">
                Nível {level} · {xp} XP
              </p>
              <h2 className="break-words text-2xl font-bold">{profile.name}</h2>
              <p>{ranks[level - 1]}</p>
            </div>
            <button
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-roxo"
              onClick={() => {
                setDraft({ name: profile.name, avatar });
                edit(!editing);
              }}
            >
              {editing ? "Cancelar" : "Editar perfil"}
            </button>
          </div>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-label="Progresso no nível" aria-valuemin={floor} aria-valuemax={next || xp} aria-valuenow={xp}>
            <div className="h-full rounded-full bg-[#ffbd53]" style={{width: next ? (xp-floor)*100/(next-floor)+"%" : "100%"}}/>
          </div>
          <p className="mt-2 text-sm">
            {count} de 8 missões · {count * 30} XP de expedições · {study.xp} XP
            de estudo.{" "}
            {next
              ? "Faltam " + (next - xp) + " XP para o próximo nível."
              : "Nível máximo alcançado!"}
          </p>
          {editing && (
            <form
              className="mt-5 border-t border-white/30 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.name.trim()) return;
                save({ ...profile, ...draft, edited: Date.now() });
                edit(false);
              }}
            >
              <label className="font-semibold">
                Apelido
                <input
                  value={draft.name}
                  required
                  maxLength={24}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="my-2 block w-full rounded-xl p-3 text-grafite"
                />
              </label>
              <p>Escolha um dinossauro do seu álbum</p>
              <div className="my-4 flex flex-wrap gap-3">
                {dinos.map(
                  (a, i) =>
                    unlocked(i) && (
                      <button
                        type="button"
                        key={a.name}
                        aria-label={a.name}
                        aria-pressed={draft.avatar === i}
                        onClick={() => setDraft({ ...draft, avatar: i })}
                        className="w-16 rounded-full bg-white p-1 aria-pressed:ring-4 aria-pressed:ring-[#ffb341]"
                      >
                        <Portrait id={i} />
                      </button>
                    ),
                )}
              </div>
              <button
                disabled={!draft.name.trim()}
                className="rounded-full bg-[#ffb341] px-5 py-3 font-bold text-grafite"
              >
                Salvar perfil
              </button>
            </form>
          )}
        </section>
        <section className="pdv-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-base font-semibold">
              <Cloud className="mr-2 inline text-roxo" size={19} />
              {status}
            </p>
            <div className="flex flex-wrap gap-4 text-base font-bold text-roxo">
              <button onClick={refresh}>Atualizar</button>
              {id ? (
                <form method="post" action="/auth/logout">
                  <button>Sair</button>
                </form>
              ) : (
                <Link href="/login">Entrar</Link>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-cinza-texto">
            Entre com a mesma conta para recuperar sua trilha, revisões de aulas, conquistas e marcações do Intensivo 2026.
          </p>
          {canImport && (
            <details className="mt-3 text-base">
              <summary className="cursor-pointer font-bold text-roxo">
                Importar progresso de visitante
              </summary>
              <p className="my-3">
                Confirme que as conquistas deste navegador são suas. O perfil
                editado mais recentemente prevalece. A cópia de visitante
                continuará neste aparelho.
              </p>
              <button
                className="rounded-xl bg-roxo p-3 text-white"
                onClick={importGuest}
              >
                Adicionar à minha conta
              </button>
            </details>
          )}
        </section>
        <Link href={id ? "/perfil/caderno" : "/login?next=/perfil/caderno"} className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-[#503a18]">
          <NotebookPen aria-hidden className="shrink-0"/>
          <span className="grow"><strong className="block text-lg">Meu Caderno de Campo</strong>
          {id ? "Releia suas respostas, compare versões e retome a escrita." : "Entre na sua conta para consultar suas respostas."}</span>
          <span aria-hidden className="text-xl">→</span>
        </Link>
        <section className="pdv-card p-5">
          <h2 className="text-xl font-bold">
            Álbum de dinossauros · {dinos.filter((_, i) => unlocked(i)).length}
            /9
          </h2>
          <div className="my-4 grid grid-cols-3 gap-3 md:grid-cols-9">
            {dinos.map((a, i) =>
              unlocked(i) ? (
                <button
                  aria-pressed={selected === i}
                  onClick={() => select(i)}
                  key={i}
                  className="rounded-xl bg-creme p-2 text-sm font-semibold aria-pressed:bg-roxo-suave aria-pressed:ring-2 aria-pressed:ring-roxo"
                >
                  <Portrait id={i} />
                  {a.name}
                </button>
              ) : (
                <Link
                  className="rounded-xl bg-creme p-2 text-center text-sm font-semibold"
                  key={i}
                  aria-label={"Desbloquear em " + skills[i - 1]}
                  href={i > 3 ? "/reserva/paleogeografia" : "/reserva"}
                >
                  <span className="grid aspect-square place-items-center text-2xl text-roxo">
                    ?
                  </span>
                  Missão {i > 3 ? i - 3 : i}
                </Link>
              ),
            )}
          </div>
          <div className="rounded-2xl bg-verde-suave p-4 text-base">
            <b>
              {person.name} · {person.species}
            </b>
            <p>{person.info}</p>
            <Link
              className="mt-3 inline-block font-bold text-verde-escuro underline"
              href={selected > 3 ? "/reserva/paleogeografia" : "/reserva"}
            >
              Visitar{" "}
              {selected > 3 ? "o Vale dos Fósseis" : "a Ilha da Cartografia"}
            </Link>
          </div>
        </section>
        <div className="grid gap-5 sm:grid-cols-2">
          <section className="pdv-card p-5">
            <h2 className="text-xl font-bold">Medalhas</h2>
            {["Leitura de mapas", "Tempo geológico", "Exploração completa"].map(
              (name, i) => {
                const amount = history.filter(
                  ([k]) =>
                    i === 2 || (i === 0 ? Number(k) < 3 : Number(k) >= 3),
                ).length;
                const total = [3, 5, 8][i];
                return (
                  <p
                    key={name}
                    className="mt-4 flex items-center gap-2 text-base"
                  >
                    <Award
                      className={
                        amount === total
                          ? "text-laranja-escuro"
                          : "text-cinza-texto"
                      }
                    />
                    {name}
                    <span className="ml-auto">
                      {amount}/{total}
                    </span>
                    {amount === total && (
                      <Check
                        aria-label="Conquistada"
                        className="text-verde-escuro"
                      />
                    )}
                  </p>
                );
              },
            )}
          </section>
          <section className="pdv-card p-5">
            <h2 className="text-xl font-bold">Histórico da reserva</h2>
            {!count && (
              <Link href="/reserva" className="mt-4 block font-bold text-roxo">
                Iniciar a primeira missão
              </Link>
            )}
            {history.map(([k, date]) => (
              <p
                key={k}
                className="mt-3 flex items-center justify-between gap-2 text-base"
              >
                {skills[Number(k)]}
                <span className="shrink-0 text-sm text-cinza-texto">
                  {date && date < 8640000000000000
                    ? new Date(date).toLocaleDateString("pt-BR")
                    : "Sem data"}
                </span>
              </p>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
