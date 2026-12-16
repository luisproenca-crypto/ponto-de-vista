"use client";
import { useState } from "react";
import { defaults, empty, tracks, type Item } from "./model";
import { unitName } from "@/lib/rewards";
import type syllabus from "./bimestre.json";

export type Syllabus = typeof syllabus;
type Entry = Syllabus["plan"][number];

export function template(p: Entry) {
  const item = empty("aula");
  item.title = p.title;
  item.body.text = p.text;
  if (p.code === "1.1.1" || p.code === "1.1.2" || p.code === "1.1.3") item.body.map = p.code;
  item.body.questions = structuredClone(p.questions);
  item.body.lesson = {
    ...defaults, track: p.track, unit: p.unit, order: p.order,
    bncc: p.bncc, goal: p.goal, minutes: 22,
    pdf: p.code === "1.1.1" ? "/aulas/escala.pdf" : "",
    reward: p.guide === "Domo" ? "Domo" : "",
  };
  return item;
}

export function matches(item: Item, p: Entry) {
  const l = item.body.lesson;
  return item.kind === "aula" && l && l.track === p.track &&
    unitName(l) === p.unit && l.order === p.order;
}

export function Planner({ data, rows, open }: {
  data: Syllabus; rows: Item[]; open: (item: Item) => void;
}) {
  const [track, setTrack] = useState(tracks[0]);
  const reuse = track === "Vestibulares";
  const slots = reuse ? data.vest : data.plan.filter(p => p.track === track);
  return (
    <details className="my-4 rounded-2xl bg-[#f6f5fe] p-4">
      <summary className="cursor-pointer font-bold text-roxo">Matriz 2027 · 1º bimestre</summary>
      <label>Trilha do planejamento
        <select value={track} onChange={e => setTrack(e.target.value)}>
          {tracks.slice(0, 4).map(t => <option key={t}>{t}</option>)}
        </select>
      </label>
      <p className="text-sm">{reuse
        ? "Curadoria do professor. Cada referência abre a aula da série original. A atividade de Vestibulares fica neste planejamento."
        : "Os modelos incluem texto e cinco questões. Revise a duração prevista e inclua o vídeo antes de publicar. Abrir um modelo não salva alterações."}</p>
      {slots.map(slot => {
        const p = data.plan.find(a => a.code === slot.code)!;
        const found = rows.filter(r => matches(r, p));
        const active = found.filter(r => r.state !== "archive");
        return (
          <div key={slot.code} className="my-3 rounded-xl bg-white p-4">
            <p className="text-sm font-bold text-verde-escuro">Semana {slot.week} · {slot.unit} · {slot.bncc}</p>
            <h3 className="my-1 font-bold">{p.code} · {p.title}</h3>
            <p>{"task" in slot ? slot.task : slot.goal}</p>
            <details className="my-2">
              <summary className="cursor-pointer text-roxo">Orientação para o professor</summary>
              <p>{slot.key}</p>
              {!reuse && p.finalTask && <p>Fechamento · {p.finalTask}</p>}
              <p>Guia previsto · {slot.guide}. O selo automático está disponível apenas para Domo.</p>
            </details>
            {active.length > 1 && <p>Há mais de uma aula nesta posição. Confira os registros antes de publicar.</p>}
            {active.map(item => (
              <button type="button" key={item.id} onClick={() => open(item)}>
                {item.state === "draft" ? "Editar rascunho" :
                  (item.body.lesson?.release || 0) > Date.now() ? "Editar agendamento" : "Editar publicação"} · {item.title}
              </button>
            ))}
            {!active.length && (found.length
              ? <p>Há uma aula arquivada nesta posição. Consulte Arquivados para restaurá-la.</p>
              : <button type="button" onClick={() => open(template(p))}>
                  {reuse ? "Preparar original da " + p.track : "Usar modelo"}
                </button>)}
          </div>
        );
      })}
      <p><b>Semana 7</b> · Simulado com oito itens e uma resposta curta.</p>
      <p><b>Semana 8</b> · Retome a questão com maior índice de erro e peça uma nova justificativa.</p>
    </details>
  );
}
