"use client";
import { useState } from "react";
import { VideoLesson } from "@/components/aula/VideoLesson";
import { LessonReview } from "./LessonReview";
import { FileText } from "lucide-react";
import type { Item } from "./model";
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
        {text}
      </p>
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
            <fieldset key={i} disabled={sent}>
              <legend className="mb-2 font-semibold">
                {i + 1}. {q.prompt}
              </legend>
              {q.options.map((o, j) => (
                <label
                  key={j}
                  className="mb-2 flex gap-3 rounded-xl border p-3"
                >
                  <input
                    type="radio"
                    checked={answers[i] === j}
                    onChange={() => answer({ ...answers, [i]: j })}
                  />
                  {o}
                </label>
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
