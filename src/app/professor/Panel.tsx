"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  NotebookPen,
  Footprints,
} from "lucide-react";
import {
  empty,
  question,
  labels,
  validate,
  type Item,
  type Kind,
} from "./model";
import { Reader } from "./Reader";
import s from "./panel.module.css";
const icons = {
  aula: BookOpen,
  exercicio: NotebookPen,
  simulado: ClipboardList,
  dino: Footprints,
  aluno: GraduationCap,
};
const names = {
  aula: "aula",
  exercicio: "exercício",
  simulado: "simulado",
  dino: "dinossauro",
  aluno: "aluno",
};
export default function Panel({
  initial,
  demo,
}: {
  initial: Item[];
  demo: boolean;
}) {
  const [rows, setRows] = useState(initial);
  const [kind, tab] = useState<Kind>("aula");
  const [draft, edit] = useState<Item | null>(null);
  const [preview, show] = useState(false);
  const [msg, tell] = useState("");
  const [query, search] = useState("");
  const [busy, wait] = useState(false);
  const [archive, toggle] = useState(false);
  const student = kind === "aluno";
  const body = draft?.body;
  const available = rows.filter(
    (r) =>
      r.kind === kind &&
      (r.state === "archive") === archive &&
      [r.title, r.body.email, r.body.extra]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    if (!draft) return;
    const protect = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [draft]);
  function open(d: Item | null) {
    edit(d);
    show(false);
    tell("");
    window.scrollTo(0, 0);
  }
  function modify(change: (copy: Item) => void) {
    if (!draft) return;
    const copy = structuredClone(draft);
    change(copy);
    edit(copy);
    tell("");
  }
  async function save(item: Item) {
    const error = validate(item);
    if (error) {
      tell(error);
      return;
    }
    wait(true);
    try {
      let saved: Item;
      if (demo) {
        if (
          student &&
          item.state !== "archive" &&
          rows.some(
            (r) =>
              r.kind === "aluno" &&
              r.id !== item.id &&
              r.state !== "archive" &&
              r.body.email.trim().toLowerCase() ===
                item.body.email.trim().toLowerCase(),
          )
        )
          throw Error("Este e-mail já está cadastrado.");
        saved = {
          ...item,
          id: item.id || crypto.randomUUID(),
          changed: new Date().toISOString(),
        };
      } else {
        const response = await fetch("/api/professor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-PontoGeo": "professor",
          },
          body: JSON.stringify(item),
        });
        const result = await response.json();
        if (!response.ok)
          throw Error(result.error || "Não foi possível salvar.");
        saved = result;
      }
      setRows((old) => [saved, ...old.filter((r) => r.id !== saved.id)]);
      open(null);
      toggle(saved.state === "archive");
      search("");
      tell(
        (demo ? "Simulação · " : "") +
          (saved.state === "archive"
            ? "Registro arquivado."
            : student
              ? "Cadastro privado salvo."
              : saved.state === "live"
                ? "Material publicado."
                : "Rascunho salvo."),
      );
    } catch (e) {
      tell(
        e instanceof Error ? e.message : "Falha ao salvar. Tente novamente.",
      );
    } finally {
      wait(false);
    }
  }
  function review() {
    if (!draft) return;
    const error = validate({ ...draft, state: "live" });
    if (error) {
      tell(error);
      return;
    }
    show(true);
    tell("");
    window.scrollTo(0, 0);
  }
  return (
    <div className="bg-creme">
      <div className={s.panel}>
        <header className={s.banner}>
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-200">
            PontoGeo · {demo ? "Demonstração" : "Professor"}
          </p>
          <h1 className="my-2 text-3xl font-extrabold">Painel do professor</h1>
          {demo ? (
            <p>
              Use apenas exemplos fictícios. As alterações desta demonstração
              desaparecem ao recarregar e ficam fora do curso.
            </p>
          ) : (
            <p>
              Organize os complementos do curso.{" "}
              <Link href="/central/publicacoes">
                Ver publicações na Central
              </Link>
            </p>
          )}
        </header>
        {!draft && (
          <nav aria-label="Gestão" className={s.row}>
            {(Object.keys(labels) as Kind[]).map((k) => {
              const Icon = icons[k];
              return (
                <button
                  key={k}
                  aria-pressed={k === kind}
                  onClick={() => {
                    tab(k);
                    toggle(false);
                    search("");
                    tell("");
                  }}
                >
                  <Icon size={18} className="mr-2 inline" aria-hidden />
                  {labels[k]} ·{" "}
                  {
                    rows.filter((r) => r.kind === k && r.state !== "archive")
                      .length
                  }
                </button>
              );
            })}
          </nav>
        )}
        {student && (
          <p className={s.note}>
            Esta lista é privada. O cadastro organiza as turmas. A autorização
            de login e o envio de convites são feitos separadamente.
          </p>
        )}
        {kind === "dino" && (
          <p className={s.note}>
            As fichas aparecem na Central de Estudos. A inclusão de um
            personagem jogável na reserva exige ilustração e missão próprias.
          </p>
        )}
        {!draft ? (
          <section className={s.box}>
            <div className={s.row}>
              <h2 className="mr-auto text-2xl font-bold">{labels[kind]}</h2>
              <button onClick={() => toggle(!archive)}>
                {archive ? "Voltar aos ativos" : "Arquivados"}
              </button>
              <button className={s.primary} onClick={() => open(empty(kind))}>
                Cadastrar {names[kind]}
              </button>
            </div>
            <label>
              Buscar
              <input
                type="search"
                value={query}
                placeholder={student ? "Nome, e-mail ou turma" : "Título"}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <p role="status" className="font-semibold text-verde-escuro">
              {msg}
            </p>
            {available.length === 0 && (
              <p className="my-6">Nenhum registro nesta seleção.</p>
            )}
            {available.map((r) => (
              <article
                key={r.id}
                className="flex flex-wrap items-center gap-2 border-t py-4"
              >
                <div className="mr-auto min-w-0">
                  <p className="text-sm font-semibold text-verde-escuro">
                    {archive
                      ? "Arquivado"
                      : student
                        ? "Privado"
                        : r.state === "live"
                          ? "Publicado"
                          : "Rascunho"}
                    {r.changed
                      ? " · " + new Date(r.changed).toLocaleDateString("pt-BR")
                      : ""}
                  </p>
                  <h3 className="font-bold">{r.title}</h3>
                  {student && (
                    <p>
                      {r.body.extra} · {r.body.email}
                    </p>
                  )}
                </div>
                {!archive && (
                  <button disabled={busy} onClick={() => open(r)}>
                    Editar
                  </button>
                )}
                <button
                  disabled={busy}
                  onClick={() => {
                    if (
                      archive ||
                      confirm(
                        "Arquivar este registro? Você poderá restaurá-lo depois.",
                      )
                    )
                      save({ ...r, state: archive ? "draft" : "archive" });
                  }}
                >
                  {archive ? "Restaurar" : "Arquivar"}
                </button>
              </article>
            ))}
          </section>
        ) : (
          body && (
            <section className={s.box}>
              <div className={s.row}>
                <h2 className="mr-auto text-xl font-bold">
                  {preview
                    ? "Visão do aluno"
                    : (draft.id ? "Editar " : "Cadastrar ") + names[kind]}
                </h2>
                <button
                  disabled={busy}
                  onClick={() => {
                    if (preview) show(false);
                    else if (confirm("Sair sem salvar as alterações?"))
                      open(null);
                  }}
                >
                  {preview ? "Voltar à edição" : "Cancelar"}
                </button>
              </div>
              {preview ? (
                <div className="my-5">
                  <Reader item={draft} />
                </div>
              ) : (
                <>
                  <label>
                    {student
                      ? "Nome do aluno"
                      : kind === "dino"
                        ? "Nome e espécie"
                        : "Título"}
                    <input
                      maxLength={140}
                      value={draft.title}
                      onChange={(e) =>
                        modify((d) => (d.title = e.target.value))
                      }
                    />
                  </label>
                  {student ? (
                    <label>
                      E-mail
                      <input
                        type="email"
                        maxLength={254}
                        value={body.email}
                        onChange={(e) =>
                          modify((d) => (d.body.email = e.target.value))
                        }
                      />
                    </label>
                  ) : (
                    <label>
                      {kind === "dino"
                        ? "Ficha científica"
                        : kind === "aula"
                          ? "Conteúdo da aula"
                          : "Instruções"}
                      <textarea
                        rows={5}
                        maxLength={12000}
                        value={body.text}
                        onChange={(e) =>
                          modify((d) => (d.body.text = e.target.value))
                        }
                      />
                    </label>
                  )}
                  {(student || kind === "aula" || kind === "dino") && (
                    <label>
                      {student
                        ? "Turma"
                        : kind === "dino"
                          ? "Fonte científica (HTTPS)"
                          : "Link do YouTube (opcional)"}
                      <input
                        maxLength={500}
                        value={body.extra}
                        onChange={(e) =>
                          modify((d) => (d.body.extra = e.target.value))
                        }
                      />
                    </label>
                  )}
                  {body.questions.map((q, i) => (
                    <fieldset key={i}>
                      <legend>Questão {i + 1}</legend>
                      <label>
                        Enunciado
                        <textarea
                          maxLength={3000}
                          value={q.prompt}
                          onChange={(e) =>
                            modify(
                              (d) =>
                                (d.body.questions[i].prompt = e.target.value),
                            )
                          }
                        />
                      </label>
                      {q.options.map((o, j) => (
                        <label key={j}>
                          Alternativa {"ABCDE"[j]}
                          <input
                            maxLength={600}
                            value={o}
                            onChange={(e) =>
                              modify(
                                (d) =>
                                  (d.body.questions[i].options[j] =
                                    e.target.value),
                              )
                            }
                          />
                        </label>
                      ))}
                      <div className={s.row}>
                        {q.options.length < 5 && (
                          <button
                            onClick={() =>
                              modify((d) =>
                                d.body.questions[i].options.push(""),
                              )
                            }
                          >
                            Adicionar alternativa
                          </button>
                        )}
                        {q.options.length > 3 && (
                          <button
                            onClick={() =>
                              modify((d) => {
                                const a = d.body.questions[i];
                                a.options.pop();
                                if (a.correct === a.options.length)
                                  a.correct = 0;
                              })
                            }
                          >
                            Remover última alternativa
                          </button>
                        )}
                      </div>
                      <label>
                        Resposta correta
                        <select
                          value={q.correct}
                          onChange={(e) =>
                            modify(
                              (d) =>
                                (d.body.questions[i].correct = Number(
                                  e.target.value,
                                )),
                            )
                          }
                        >
                          {q.options.map((_, j) => (
                            <option key={j} value={j}>
                              {"ABCDE"[j]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Gabarito comentado
                        <textarea
                          maxLength={2000}
                          value={q.feedback}
                          onChange={(e) =>
                            modify(
                              (d) =>
                                (d.body.questions[i].feedback = e.target.value),
                            )
                          }
                        />
                      </label>
                      {body.questions.length > 2 && (
                        <button
                          onClick={() =>
                            modify((d) => d.body.questions.splice(i, 1))
                          }
                        >
                          Remover questão
                        </button>
                      )}
                    </fieldset>
                  ))}
                  {kind === "simulado" && body.questions.length < 40 && (
                    <button
                      onClick={() =>
                        modify((d) => d.body.questions.push(question()))
                      }
                    >
                      Adicionar questão
                    </button>
                  )}
                </>
              )}
              {draft.state === "live" && !preview && (
                <p className={s.note}>
                  Salvar como rascunho retira o material da Central. Para
                  atualizar a publicação, confira a prévia e publique.
                </p>
              )}
              <p role="alert" className="my-3 font-bold text-red-800">
                {msg}
              </p>
              <div className={s.row}>
                {!preview && (
                  <button
                    disabled={busy}
                    onClick={() => save({ ...draft, state: "draft" })}
                  >
                    {student ? "Salvar cadastro" : "Salvar como rascunho"}
                  </button>
                )}
                {!student && (
                  <button
                    className={s.primary}
                    disabled={busy}
                    onClick={() =>
                      preview ? save({ ...draft, state: "live" }) : review()
                    }
                  >
                    {preview
                      ? demo
                        ? "Simular publicação"
                        : "Publicar na Central"
                      : "Visualizar como aluno"}
                  </button>
                )}
              </div>
            </section>
          )
        )}
      </div>
    </div>
  );
}
