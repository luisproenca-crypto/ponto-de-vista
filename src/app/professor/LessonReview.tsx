"use client";
import { companionFor, hasSeal } from "@/lib/rewards";
import { unitKey } from "@/lib/rewards";
import { Achievement } from "../trilha/Achievement";
import { Figure } from "./Media";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Item } from "./model";
import { useExplorer } from "@/components/ExplorerProvider";
import { useMotion, Discovery } from "../reserva/LivingMap";
import living from "../reserva/living.module.css";
import s from "./review.module.css";

export function LessonReview({
  item,
  record, subset,
}: {
  item: Item;
  record: boolean;
  subset?: number[];
}) {
  const { questions: all, lesson } = item.body;
  const questions = subset ? subset.map(index=>all[index]) : all;
  const original = (i:number) => subset?.[i] ?? i;
  const { study, xp, refresh, profile } = useExplorer();
  const total = questions.length;
  const target = subset ? total : Math.ceil(total * 0.8);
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
  const { moving } = useMotion();
  const pose =
    score !== null
      ? score >= target
        ? "checkpoint"
        : "estudando"
      : checked
        ? right
          ? "explorador"
          : "lupa"
        : "trilha";
  const friend = companionFor(lesson?.reward);
  const unit = record && lesson ? study.units?.find(u=>u.key===unitKey(lesson)) : undefined;
  const passed = record && study.completed.includes(item.id);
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
        const { data, error } = await createClient().rpc("pggeo_review_v2", {
          subset: subset ?? null,
          target: item.id,
          version: item.changed,
          answers,
        });
        if (error || typeof data !== "number") throw Error();
        points = data;
        if (!subset) { refresh(); router.refresh(); }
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
    <section
      className={moving ? s.review + " " + living.live : s.review}
      id="revisao" style={{scrollMarginTop:"8rem"}}
      aria-label={subset ? "Treino de erros" : "Revisão da aula"}
    >
      <header>
        <div>
          <h3 ref={top} tabIndex={-1}>
            {score === null
              ? (subset ? "Treino de erros" : "Revisão com o Paco")
              : subset ? "Treino concluído" : score >= target
                ? score === total
                  ? "Expedição perfeita!"
                  : "Missão cumprida!"
                : "A expedição continua!"}
          </h3>
          {subset && <p>Sem XP · sua melhor nota fica preservada.</p>}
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
          key={pose}
          src={"/assets/paco/paco-" + pose + ".png"}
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
            <Figure pic={item.body.media?.["q"+original(step)]} label="Enunciado"/>
            {q.options.map((option, j) => (
              <div key={step + "-" + j}>
              <label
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
              <Figure pic={item.body.media?.["q"+original(step)+"o"+j]} label={"Alternativa " + "ABCDE"[j]}/>
              </div>
            ))}
          </div>
          {checked && (
            <div className={s.note} ref={feedback} tabIndex={-1}>
              <strong>
                {right
                  ? "Acertou! Vamos em frente."
                  : "Vamos conferir? A resposta é " + q.options[q.correct]}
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
          {subset ? <div className={s.outcome} data-pass={score===total} role="status">
            <strong>{score===total ? "Você corrigiu todos os erros deste treino." : "Treine novamente as questões que ainda faltam."}</strong>
            <p>Para avançar na agenda, faça a revisão completa na data prevista.</p>
          </div> : <>
          {score >= target && passed && unit?.won && <Achievement unit={unit} />}
          {score >= target && !record && friend && (
            <div className={s.arrival}>
              <div>
                <small>
                  Prévia da conquista
                </small>
                <b>{friend.name}</b>
                <span>{friend.species}</span>
                <p>O aluno pode encontrar {friend.name} ao concluir o núcleo.</p>
              </div>
              <div className={s.domo} style={{backgroundPosition:friend.position}} aria-hidden>
                {moving && <Discovery />}
              </div>
            </div>
          )}
          <div className={s.outcome} role="status" data-pass={score >= target}>
            <div>
              <strong>
                {score >= target
                  ? score === total
                    ? "Você acertou todas as questões!"
                    : "Você alcançou a meta de " + target + " acertos."
                  : target - score === 1
                    ? "Faltou um acerto para a meta."
                    : "Faltaram " + (target - score) + " acertos para a meta."}
              </strong>
              {score < total && (
                <p>
                  Revise{" "}
                  {questions.length - score === 1 ? "a questão" : "as questões"}{" "}
                  {questions
                    .flatMap((v, i) =>
                      answers[i] === v.correct ? [] : [i + 1],
                    )
                    .join(", ")}
                  {score < target ? " e tente outra vez." : "."}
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
                  {passed && unit && !unit.won && (
                    <p>{unit.count} de {unit.total} aulas concluídas.{" "}
                      {unit.next ? <Link className="font-bold underline" href={"/trilha/"+unit.next.id}>
                        Continuar · {unit.next.title} →
                      </Link> : "Aguarde a próxima aula."}
                    </p>
                  )}
                  {friend &&
                    !hasSeal(study,friend.id) &&
                    profile.wins[friend.id+2] === undefined && (
                      <p>Conclua o núcleo para liberar {friend.name} na Reserva.</p>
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
          </div>
          </>}
          {record && score<total && <a className="my-4 inline-block font-bold text-roxo underline"
            href={"/trilha/"+item.id+"?treino=erros"}>Treinar só os erros · {total-score}</a>}
          {questions.map((v, i) => (
            <details key={i} open={answers[i] !== v.correct}>
              <summary>
                {original(i) + 1}. {answers[i] === v.correct ? "Acerto" : "Revisar"} ·{" "}
                {v.prompt}
              </summary>
              <Figure pic={item.body.media?.["q"+original(i)]} label="Enunciado"/>
              <Figure pic={item.body.media?.["q"+original(i)+"o"+answers[i]]} label="Sua resposta"/>
              {answers[i] !== v.correct && <Figure pic={item.body.media?.["q"+original(i)+"o"+v.correct]} label="Resposta correta"/>}
              <p>Sua resposta foi {v.options[answers[i]]}.</p>
              {answers[i] !== v.correct && (
                <p>Resposta correta · {v.options[v.correct]}</p>
              )}
              <p>{v.feedback}</p>
            </details>
          ))}
          <div className="flex flex-wrap items-center gap-4">
            {!subset && <button
              type="button"
              onClick={() => {
                result(null);
                setAnswers([]);
                go(0);
              }}
            >
              Refazer revisão
            </button>}
            {record && <Link prefetch={false} href="/trilha" className="font-bold text-roxo underline">Ver minha agenda</Link>}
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
