"use client";
import { useState, useEffect } from "react";
import { requiredOrders } from "@/lib/rewards";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  NotebookPen,
  Footprints,
} from "lucide-react";
import {
  defaults, maps, mapFor, removeQuestion, fieldTask,
  tracks,
  type Lesson,
  empty,
  question,
  labels,
  validate,
  type Item,
  type Kind,
} from "./model";
import { Planner, type Syllabus } from "./Planner";
import { Upload } from "./Upload";
import { isMaterial } from "./model";
import { EditPicture } from "./Media";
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
  syllabus,
  demo,
}: {
  initial: Item[];
  syllabus?: Syllabus;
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
  const l: Lesson = body?.lesson || defaults;
  function update(patch: Partial<Lesson>) {
    modify((d) => {
      if (patch.pdf !== undefined && d.body.map === undefined && l.pdf === "/aulas/escala.pdf")
        d.body.map = mapFor(d);
      d.body.lesson = { ...l, ...patch };
      if (patch.pdf !== undefined && patch.pdf !== l.pdf) delete d.body.lesson.pdfName;
    });
  }
  const lesson = kind === "aula";
  const fields = (
    keys: ("unit" | "order" | "minutes" | "pdf" | "goal" | "bncc" | "xp")[],
  ) =>
    keys.map((k) => (
      <label key={k}>
        {
          {
            unit: "Núcleo temático",
            order: "Ordem no núcleo",
            minutes: "Duração em minutos (0 se desconhecida)",
            pdf: "Link do PDF ou material de apoio",
            goal: "Objetivo de aprendizagem",
            bncc: "Habilidades da BNCC",
            xp: "XP por aula concluída",
          }[k]
        }
        <input
          type={typeof l[k] === "number" ? "number" : "text"}
          value={l[k] || ""}
          onChange={(e) =>
            update({
              [k]:
                typeof l[k] === "number"
                  ? Number(e.target.value)
                  : e.target.value,
            })
          }
        />
      </label>
    ));
  const date = new Date(l.release);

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
                ? (saved.body.lesson?.release || 0) > Date.now()
                  ? "Publicação agendada."
                  : "Material publicado."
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
  const titleField = draft && body && (
    <>
      {" "}
      <label>
        {student
          ? "Nome do aluno"
          : kind === "dino"
            ? "Nome e espécie"
            : "Título"}
        <input
          maxLength={140}
          value={draft.title}
          onChange={(e) => modify((d) => (d.title = e.target.value))}
        />
      </label>
    </>
  );
  const picture = (key: string, label: string) => (
    <EditPicture lock={demo ? undefined : wait} pic={body?.media?.[key]} label={label} change={pic => modify(d => {
      const media = d.body.media ??= {};
      if (pic) media[key] = pic;
      else delete media[key];
    })}/>
  );
  const contentFields = draft && body && (
    <>
      {" "}
      {student ? (
        <label>
          E-mail
          <input
            type="email"
            maxLength={254}
            value={body.email}
            onChange={(e) => modify((d) => (d.body.email = e.target.value))}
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
            onChange={(e) => modify((d) => (d.body.text = e.target.value))}
          />
        </label>
      )}
      {!student && picture("intro", "Material")}
      {lesson && <label>Atividade interativa
        <select value={mapFor(draft)} onChange={e => modify(d => {
          d.body.map = e.target.value as keyof typeof maps;
        })}>
          {Object.entries(maps).map(([code, title]) => <option key={code} value={code}>{title}</option>)}
        </select>
        <small>O mapa usa dados fixos. Confira se correspondem ao texto da aula.</small>
      </label>}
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
            onChange={(e) => modify((d) => (d.body.extra = e.target.value))}
          />
        </label>
      )}
    </>
  );
  const questionFields = draft && body && (
    <>
      {" "}
      {body.questions.map((q, i) => (
        <fieldset key={i}>
          <legend>Questão {i + 1}</legend>
          <label>
            Enunciado
            <textarea
              maxLength={3000}
              value={q.prompt}
              onChange={(e) =>
                modify((d) => (d.body.questions[i].prompt = e.target.value))
              }
            />
          </label>
          {picture("q" + i, "Enunciado")}
          {q.options.map((o, j) => (
            <div key={j}>
            <label>
              Alternativa {"ABCDE"[j]}
              <input
                maxLength={600}
                value={o}
                onChange={(e) =>
                  modify(
                    (d) => (d.body.questions[i].options[j] = e.target.value),
                  )
                }
              />
            </label>
            {picture("q" + i + "o" + j, "Alternativa " + "ABCDE"[j])}
            </div>
          ))}
          <div className={s.row}>
            {q.options.length < 5 && (
              <button
                onClick={() =>
                  modify((d) => d.body.questions[i].options.push(""))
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
                    delete d.body.media?.["q" + i + "o" + a.options.length];
                    if (a.correct === a.options.length) a.correct = 0;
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
                  (d) => (d.body.questions[i].correct = Number(e.target.value)),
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
                modify((d) => (d.body.questions[i].feedback = e.target.value))
              }
            />
          </label>
          {(lesson || body.questions.length > 2) && (
            <button
              onClick={() => modify((d) => removeQuestion(d, i))}
            >
              Remover questão
            </button>
          )}
        </fieldset>
      ))}
      {(lesson || kind === "simulado") && body.questions.length < 40 && (
        <button
          onClick={() => modify((d) => d.body.questions.push(question()))}
        >
          Adicionar questão
        </button>
      )}
    </>
  );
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
            {lesson && !archive && syllabus && (
              <Planner data={syllabus} rows={rows} open={open} />
            )}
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
                          ? (r.body.lesson?.release || 0) > Date.now()
                            ? "Agendado"
                            : "Publicado"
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
                  <p className="mb-5 text-sm text-cinza-texto">
                    Prévia do professor · As respostas aqui não alteram o
                    progresso de alunos.
                  </p>
                  <Reader item={draft} />
                </div>
              ) : (
                <fieldset disabled={busy} className="!m-0 !border-0 !p-0 min-w-0">
                  {lesson ? (
                    <>
                      <details open>
                        <summary>1. Identificação</summary>
                        {titleField}
                        <label>
                          Trilha
                          <select
                            value={l.track}
                            onChange={(e) => update({ track: e.target.value })}
                          >
                            {tracks.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </label>
                        <div className="grid gap-x-5 sm:grid-cols-2">
                          {fields(["unit", "order"])}
                        </div>
                        {requiredOrders(l).length > 0 && (
                          <p className="text-sm">
                            Use as ordens {requiredOrders(l).join(", ")} neste
                            núcleo. Mantenha a recompensa indicada no modelo.
                            O aluno precisa atingir 80% em cada aula do núcleo.
                          </p>
                        )}
                        <label>
                          Liberar a partir de (horário local, opcional)
                          <input
                            type="datetime-local"
                            value={
                              l.release
                                ? new Date(
                                    l.release -
                                      date.getTimezoneOffset() * 60000,
                                  )
                                    .toISOString()
                                    .slice(0, 16)
                                : ""
                            }
                            onChange={(e) =>
                              update({
                                release: Date.parse(e.target.value) || 0,
                              })
                            }
                          />
                        </label>
                      </details>
                      <details open>
                        <summary>2. Conteúdo</summary>
                        {contentFields}
                        <details>
                          <summary>Caderno de campo · resposta discursiva</summary>
                          {fieldTask(draft).task ? <>
                            <p className="whitespace-pre-line">{fieldTask(draft).task}</p>
                            <label>Resolução comentada para o aluno (opcional)
                              <textarea rows={5} maxLength={3000} value={fieldTask(draft).solution}
                                onChange={e => modify(d => { d.body.solution = e.target.value; })}/>
                            </label>
                            <small>A comparação aparece após o registro da resposta. Revise a resolução se mudar a tarefa. As anotações são privadas e não valem XP.</small>
                          </> : <>
                            <p>Escreva a atividade no fim do conteúdo, abaixo de uma linha com o título “Caderno de campo”.</p>
                            <button type="button" onClick={() => modify(d => {
                              if (!/^Caderno de campo[ \t]*\r?$/im.test(d.body.text)) d.body.text += "\n\nCaderno de campo";
                              d.body.text += "\nExplique sua conclusão e cite uma evidência da aula.";
                            })}>Adicionar tarefa ao conteúdo</button>
                          </>}
                        </details>
                        {fields(["minutes"])}
                        <p className="mt-4 font-bold">Material de apoio</p>
                        {!demo && <Upload pdf lock={wait} attach={pdf => update({pdf})}/>}
                        {isMaterial(l.pdf,true) ? (
                          <div className={s.row}>
                            <a href={l.pdf} target="_blank" rel="noreferrer" className="text-roxo underline">Conferir PDF anexado</a>
                            <button type="button" onClick={() => update({pdf:""})}>Desvincular PDF</button>
                            <small>Salve as alterações para manter o vínculo com a aula.</small>
                          </div>
                        ) : fields(["pdf"])}
                        {l.pdf && <label>Nome do material de apoio
                          <input maxLength={120} value={l.pdfName ?? ""}
                            placeholder={l.pdf === "/aulas/escala.pdf" ? "Ficha de campo · Escala e distância" : "Material de apoio"}
                            onChange={e => update({pdfName:e.target.value})}/>
                        </label>}
                      </details>
                      <details>
                        <summary>
                          3. Aprendizagem · {body.questions.length} questões
                        </summary>
                        {fields(["goal", "bncc"])}
                        {questionFields}
                      </details>
                      <details>
                        <summary>4. Gamificação</summary>
                        {fields(["xp"])}
                        <label>
                          Conquista do núcleo
                          <select
                            value={l.reward}
                            onChange={(e) => update({ reward: e.target.value })}
                          >
                            <option value="">Sem conquista especial</option>
                            <option>Domo</option><option>Suri</option><option>Iri</option>
                          </select>
                        </label>
                        <p>
                          Com 80% de acertos, a aula soma XP uma vez. Conclua
                          todas as aulas disponíveis do núcleo para ganhar o
                          selo.
                        </p>
                      </details>
                    </>
                  ) : (
                    <>
                      {titleField}
                      {contentFields} {questionFields}
                    </>
                  )}
                </fieldset>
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
              {preview && (
                <div className="mt-10 border-t pt-6 mb-3">
                  <h3 className="font-bold">Área do professor</h3>
                  <p className="text-sm">
                    Fim da prévia.{" "}
                    {demo
                      ? "A publicação será apenas simulada."
                      : lesson && l.release > Date.now()
                        ? "A aula será liberada em " +
                          new Date(l.release).toLocaleString("pt-BR") +
                          "."
                        : "Ao publicar, o material ficará disponível aos alunos com acesso à Central."}
                  </p>
                </div>
              )}
              <div className={s.row}>
                {preview && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      show(false);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Revisar edição
                  </button>
                )}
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
                      preview
                        ? (demo ||
                            confirm(
                              lesson && l.release > Date.now()
                                ? "Confirmar o agendamento desta aula?"
                                : "Publicar este material para os alunos agora?",
                            )) &&
                          save({ ...draft, state: "live" })
                        : review()
                    }
                  >
                    {preview
                      ? demo
                        ? "Simular publicação"
                        : lesson && l.release > Date.now()
                          ? "Agendar publicação"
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
