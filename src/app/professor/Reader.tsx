"use client";
import { useState } from "react";
import { VideoLesson } from "@/components/aula/VideoLesson";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Item } from "./model";
export function Reader({
  item,
  record = false,
}: {
  item: Item;
  record?: boolean;
}) {
  const l = item.body.lesson;
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function check() {
    if (!record || item.kind !== "aula") {
      finish(true);
      return;
    }
    setBusy(true);
    try {
      const { error, data } = await createClient().rpc("pggeo_review", {
        target: item.id,
        version: item.changed,
        answers: item.body.questions.map((_, i) => answers[i]),
      });
      if (error || typeof data !== "number") throw Error();
      setMessage(
        data * 5 >= item.body.questions.length * 4
          ? "Aula concluída. Confira seu progresso na Reserva."
          : "Tentativa salva. Revise os comentários e tente alcançar 80%.",
      );
      finish(true);
      router.refresh();
    } catch {
      setMessage(
        "Não foi possível salvar. Tente novamente ou recarregue se a aula mudou.",
      );
    } finally {
      setBusy(false);
    }
  }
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
      <p className="whitespace-pre-wrap">{text}</p>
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
          className="block font-bold text-roxo underline"
          href={l.pdf}
          target="_blank"
          rel="noreferrer"
        >
          Abrir material de apoio
        </a>
      )}
      {questions.length > 0 && kind === "aula" && (
        <h3 className="pt-4 font-bold">Revisão · acerte 80% para concluir</h3>
      )}
      {questions.map((q, i) => (
        <fieldset key={i} disabled={sent || busy}>
          <legend className="mb-2 font-semibold">
            {i + 1}. {q.prompt}
          </legend>
          {q.options.map((o, j) => (
            <label key={j} className="mb-2 flex gap-3 rounded-xl border p-3">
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
      {message && (
        <p role="status">
          {message}{" "}
          {sent && (
            <Link className="text-roxo underline" href="/reserva">
              Ver Reserva
            </Link>
          )}
        </p>
      )}
      {questions.length > 0 &&
        (sent ? (
          <div role="status">
            <p>
              {questions.filter((q, i) => answers[i] === q.correct).length} de{" "}
              {questions.length} acertos
            </p>
            <button
              className="font-bold text-roxo"
              onClick={() => {
                answer({});
                setMessage("");
                finish(false);
              }}
            >
              Refazer
            </button>
          </div>
        ) : (
          <button
            className="rounded-xl bg-roxo px-5 py-3 text-white disabled:opacity-50"
            disabled={busy || Object.keys(answers).length !== questions.length}
            onClick={check}
          >
            {busy ? "Salvando…" : "Conferir respostas"}
          </button>
        ))}
    </article>
  );
}
