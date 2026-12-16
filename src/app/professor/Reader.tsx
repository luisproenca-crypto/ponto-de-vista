"use client";
import { useState } from "react";
import { VideoLesson } from "@/components/aula/VideoLesson";
import { LessonReview } from "./LessonReview";
import { FileText } from "lucide-react";
import { Figure } from "./Media";
import { FieldMap } from "./FieldMap";
import { mapFor, type Item } from "./model";
export function Reader({
  item,
  record = false,
}: {
  item: Item;
  record?: boolean;
}) {
  const l = item.body.lesson;
  const [answers, answer] = useState<Record<number, number>>({});
  const [sent, finish] = useState(false);
  const {
    kind,
    title,
    body: { text, extra, questions },
  } = item;
  if (kind === "aluno") return null;
  const map = mapFor(item);
  const cut = map === "none" ? -1 : text.search(/^Caderno de campo\s*$/m);
  const media = item.body.media;
  return (
    <article className="space-y-4 break-words">
      {l && (
        <p className="text-sm font-bold text-roxo">
          {[
            l.track,
            l.unit,
            l.minutes ? l.minutes + " min" : "",
            questions.length ? l.xp + " XP" : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      <h2 className="text-xl font-bold">{title}</h2>
      {l?.goal && <p className="rounded-xl bg-creme p-4">{l.goal}</p>}
      {kind === "aula" && extra && <VideoLesson url={extra} title={title} />}
      <p className="mx-auto max-w-[68ch] whitespace-pre-line leading-relaxed">
        {cut < 0 ? text : text.slice(0,cut).trimEnd()}
      </p>
      <Figure pic={media?.intro} label="Material"/>
      {map !== "none" && <FieldMap key={item.id + map} code={map}/>}
      {cut >= 0 && <p className="mx-auto max-w-[68ch] whitespace-pre-line leading-relaxed">{text.slice(cut)}</p>}
      {kind === "dino" && extra && (
        <a
          href={extra}
          target="_blank"
          rel="noreferrer"
          className="text-roxo underline"
        >
          Fonte científica
        </a>
      )}
      {l?.pdf && (
        <a
          className="mx-auto flex max-w-[68ch] items-center gap-3 rounded-2xl bg-verde-suave p-4 font-bold text-verde-escuro underline"
          href={l.pdf}
          target="_blank"
          rel="noreferrer"
        >
          <FileText size={22} aria-hidden /> Abrir material de apoio
        </a>
      )}
      {kind === "aula" ? (
        questions.length > 0 && <LessonReview item={item} record={record} />
      ) : (
        <>
          {questions.map((q, i) => (
            <fieldset key={i}>
              <legend className="mb-2 font-semibold">
                {i + 1}. {q.prompt}
              </legend>
              <Figure pic={media?.["q"+i]} label="Enunciado"/>
              {q.options.map((o, j) => (
                <div key={j}>
                <label
                  className="mb-2 flex gap-3 rounded-xl border p-3"
                >
                  <input
                    disabled={sent}
                    type="radio"
                    checked={answers[i] === j}
                    onChange={() => answer({ ...answers, [i]: j })}
                  />
                  {o}
                </label>
                <Figure pic={media?.["q"+i+"o"+j]} label={"Alternativa " + (j+1) + " · " + o}/>
                </div>
              ))}
              {sent && (
                <p className="rounded-xl bg-creme p-4">
                  <b>
                    {answers[i] === q.correct
                      ? "Acertou!"
                      : "Resposta correta — " + q.options[q.correct] + ". "}
                  </b>{" "}
                  {q.feedback}
                </p>
              )}
            </fieldset>
          ))}
          {questions.length > 0 &&
            (sent ? (
              <div role="status">
                <p>
                  {questions.filter((q, i) => answers[i] === q.correct).length}{" "}
                  de {questions.length} acertos
                </p>
                <button
                  className="font-bold text-roxo"
                  onClick={() => {
                    answer({});

                    finish(false);
                  }}
                >
                  Refazer
                </button>
              </div>
            ) : (
              <button
                className="rounded-xl bg-roxo px-5 py-3 text-white disabled:opacity-50"
                disabled={Object.keys(answers).length !== questions.length}
                onClick={() => finish(true)}
              >
                Conferir respostas
              </button>
            ))}
        </>
      )}
    </article>
  );
}
