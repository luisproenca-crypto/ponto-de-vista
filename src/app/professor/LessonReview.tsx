"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Item } from "./model";
import { useExplorer } from "@/components/ExplorerProvider";
import s from "./review.module.css";

export function LessonReview({
  item,
  record,
}: {
  item: Item;
  record: boolean;
}) {
  const { questions, lesson } = item.body;
  const { study, xp, refresh, profile } = useExplorer();
  const total = questions.length;
  const target = Math.ceil(total * 0.8);
  const [answers, setAnswers] = useState<number[]>([]);
  const [step, move] = useState(0);
  const [checked, lock] = useState(false);
  const [busy, wait] = useState(false);
  const [error, report] = useState(false);
  const [score, result] = useState<number | null>(null);
  const router = useRouter();
  const name = useId();
  const top = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const q = questions[step];
  const chosen = answers[step];
  const right = chosen === q.correct;
  function focus(el: typeof top.current) {
    requestAnimationFrame(() => {
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "start" });
    });
  }
  function go(i: number) {
    move(i);
    lock(false);
    report(false);
    requestAnimationFrame(() => focus(top.current));
  }
  async function advance() {
    if (busy || chosen === undefined) return;
    if (!checked) {
      lock(true);
      requestAnimationFrame(() => {
        feedback.current?.focus({ preventScroll: true });
        feedback.current?.scrollIntoView({ block: "nearest" });
      });
      return;
    }
    if (step + 1 < total) {
      go(step + 1);
      return;
    }
    wait(true);
    report(false);
    try {
      let points = questions.filter((v, i) => answers[i] === v.correct).length;
      if (record) {
        const { data, error } = await createClient().rpc("pggeo_review", {
          target: item.id,
          version: item.changed,
          answers,
        });
        if (error || typeof data !== "number") throw Error();
        points = data;
        refresh();
        router.refresh();
      }
      result(points);
      requestAnimationFrame(() => focus(top.current));
    } catch {
      report(true);
    } finally {
      wait(false);
    }
  }
  return (
    <section className={s.review} aria-label="Revisão da aula">
      <header>
        <div>
          <h3 ref={top} tabIndex={-1}>
            {score === null
              ? "Revisão com o Paco"
              : score >= target
                ? "Meta alcançada!"
                : "Vamos revisar?"}
          </h3>
          <p>
            {score === null
              ? "Questão " +
                (step + 1) +
                " de " +
                total +
                " · Meta de " +
                target +
                (target === 1 ? " acerto" : " acertos")
              : score +
                " de " +
                total +
                " · " +
                Math.round((score / total) * 100) +
                "% de acertos"}
          </p>
        </div>
        <Image
          src="/assets/paco/paco-checkpoint.png"
          alt=""
          width={78}
          height={78}
          unoptimized
        />
      </header>
      {score === null ? (
        <progress
          max={total}
          value={step + Number(checked)}
          aria-label="Questões conferidas"
        />
      ) : (
        <div className={s.marks} aria-hidden>
          {questions.map((v, i) => (
            <span key={i} data-right={answers[i] === v.correct}>
              {answers[i] === v.correct ? "✓" : "×"}
            </span>
          ))}
        </div>
      )}
      {score === null ? (
        <>
          <div role="radiogroup" aria-labelledby={name}>
            <h4 id={name}>{q.prompt}</h4>
            {q.options.map((option, j) => (
              <label
                key={step + "-" + j}
                data-state={
                  checked && j === q.correct
                    ? "right"
                    : chosen === j
                      ? checked
                        ? "wrong"
                        : "chosen"
                      : ""
                }
              >
                <input
                  type="radio"
                  name={name}
                  checked={chosen === j}
                  disabled={checked || busy}
                  onChange={() => setAnswers([...answers.slice(0, step), j])}
                />
                <span aria-hidden>{"ABCDE"[j]}</span>
                {option}
              </label>
            ))}
          </div>
          {checked && (
            <div className={s.note} ref={feedback} tabIndex={-1}>
              <strong>
                {right
                  ? "Acertou!"
                  : "Resposta correta · " + q.options[q.correct]}
              </strong>
              <p>{q.feedback}</p>
            </div>
          )}
          {error && (
            <p role="alert">
              Não foi possível salvar. Tente novamente. Se a aula mudou,
              recarregue a página.
            </p>
          )}
          <button
            type="button"
            disabled={chosen === undefined || busy}
            onClick={advance}
          >
            {busy
              ? "Salvando…"
              : error
                ? "Tentar salvar novamente"
                : !checked
                  ? "Conferir resposta"
                  : step + 1 === total
                    ? "Ver resultado"
                    : "Próxima questão"}
          </button>
        </>
      ) : (
        <>
          <div className={s.outcome} role="status" data-pass={score >= target}>
            <div>
              <strong>
                {score >= target
                  ? "Você atingiu a meta de " + target + " de " + total + "."
                  : target - score === 1
                    ? "Faltou um acerto para a meta."
                    : "Faltaram " + (target - score) + " acertos para a meta."}
              </strong>
              {score < target && (
                <p>
                  Revise{" "}
                  {questions.length - score === 1 ? "a questão" : "as questões"}{" "}
                  {questions
                    .flatMap((v, i) =>
                      answers[i] === v.correct ? [] : [i + 1],
                    )
                    .join(", ")}{" "}
                  e tente outra vez.
                </p>
              )}
              {record ? (
                <>
                  <p>Tentativa salva. A melhor nota vale para o progresso.</p>
                  {study.completed.includes(item.id) && lesson && (
                    <p>
                      <b>{lesson.xp} XP desta aula</b> · {xp} XP no total
                    </p>
                  )}
                  {lesson?.reward === "Domo" && study.domo && (
                    <Link
                      className="font-bold underline"
                      href="/reserva/paleogeografia"
                    >
                      Encontrar Domo no Vale dos Fósseis
                    </Link>
                  )}
                  {lesson?.reward === "Domo" &&
                    !study.domo &&
                    profile.wins[3] === undefined && (
                      <p>Conclua o núcleo para liberar Domo na Reserva.</p>
                    )}
                </>
              ) : (
                <p>
                  Prévia do professor · Nenhum XP registrado.
                  {score >= target && lesson
                    ? " A aula vale " + lesson.xp + " XP uma única vez."
                    : ""}
                </p>
              )}
            </div>
            {lesson?.reward === "Domo" &&
              score >= target &&
              (!record || study.domo) && (
                <div
                  className={s.domo}
                  role="img"
                  aria-label="Domo, o Paquicefalossauro"
                />
              )}
          </div>
          {questions.map((v, i) => (
            <details key={i} open={answers[i] !== v.correct}>
              <summary>
                {i + 1}. {answers[i] === v.correct ? "Acerto" : "Revisar"} ·{" "}
                {v.prompt}
              </summary>
              <p>Sua resposta foi {v.options[answers[i]]}.</p>
              {answers[i] !== v.correct && (
                <p>Resposta correta · {v.options[v.correct]}</p>
              )}
              <p>{v.feedback}</p>
            </details>
          ))}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                result(null);
                setAnswers([]);
                go(0);
              }}
            >
              Refazer revisão
            </button>
            {record && (
              <Link className="text-roxo underline" href="/reserva">
                Ver Reserva
              </Link>
            )}
          </div>
        </>
      )}
    </section>
  );
}
