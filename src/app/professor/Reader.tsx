"use client";
import { useState } from "react";
import { VideoLesson } from "@/components/aula/VideoLesson";
import { LessonReview } from "./LessonReview";
import s from "./field.module.css";
import { FileText, NotebookPen, Paperclip, ExternalLink } from "lucide-react";
import { Figure } from "./Media";
import { FieldMap } from "./FieldMap";
import { mapFor, pdfAttachment, type Item } from "./model";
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
  const marker = kind === "aula" ? /^Caderno de campo[ \t]*\r?$/im.exec(text) : null;
  const cut = marker?.index ?? (map === "1.1.1" ? text.search(/^Abra a ficha de campo/m) : -1);
  const task = cut < 0 ? "" : text.slice(cut + (marker?.[0].length ?? 0)).trim();
  const media = item.body.media;
  const intro = kind === "aula" && media?.intro && pdfAttachment(media.intro.url) ? media.intro : undefined;
  const files = [];
  if (intro) files.push({url:intro.url, name:intro.name?.trim() || "PDF da aula", caption:intro.caption});
  if (l?.pdf && l.pdf !== intro?.url) files.push({
    url:l.pdf, name:l.pdfName?.trim() || (l.pdf === "/aulas/escala.pdf" ? "Ficha de campo · Escala e distância" : "Material de apoio"),
    caption:""
  });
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
      {!intro && <Figure pic={media?.intro} label="Material"/>}
      {files.length > 0 && <section className={s.files}>
        <h3><Paperclip size={20} aria-hidden/>Materiais da aula</h3>
        {files.map(f => <div key={f.url}>
          <a href={f.url} target="_blank" rel="noreferrer">
            <FileText size={20} aria-hidden/>{f.name}<span className="sr-only"> (nova aba)</span><ExternalLink size={16} aria-hidden/>
          </a>
          {f.caption && <small>{f.caption}</small>}
        </div>)}
      </section>}
      {map !== "none" && <FieldMap key={item.id + map} code={map}/>}
      {task && <section className={s.book}>
        <h3><NotebookPen size={22} aria-hidden/>Caderno de campo</h3>
        <p>{task}</p>
      </section>}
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
