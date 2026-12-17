import { test } from "node:test";
import assert from "node:assert/strict";
import { studyRewards, unitProgress } from "../src/lib/rewards.ts";

const rows = [1, 2, 3].map((order) => ({
  id: String(order),
  lesson: {
    track: "1ª série", unit: "Cartografia", order, xp: 100,
    release: 0, reward: order === 1 ? "Domo" : "",
  },
}));
const results = rows.map(({ id }) => ({ lesson: id, best: 4, total: 5 }));
const evaluate = (items, scores = results) => studyRewards(items, scores, 100);

test("liberação gradual preserva XP e mantém o denominador do núcleo", () => {
  for (const n of [1, 2, 3]) {
    const live = rows.slice(0, n);
    const study = evaluate(live);
    const card = unitProgress(live.map((row) => row.lesson), n);
    assert.equal(card.total, 3);
    assert.equal(card.won, n === 3);
    assert.equal(study.domo, card.won);
    assert.equal(study.xp, n * 100);
  }
});

test("uma aula futura, de outra série ou com ordem repetida não preenche a vaga", () => {
  for (const patch of [{ release: 101 }, { track: "2ª série" }, { order: 2 }]) {
    const changed = rows.map((r) => r.id === "3"
      ? { ...r, lesson: { ...r.lesson, ...patch } } : r);
    assert.equal(evaluate(changed).domo, false);
  }
});

test("80% por aula e XP único mesmo com novas tentativas", () => {
  const failed = [...results.slice(0, 2), { lesson: "3", best: 3, total: 5 }];
  assert.equal(evaluate(rows, failed).domo, false);
  assert.equal(evaluate(rows, failed).xp, 200);
  assert.equal(evaluate(rows, [...results, ...results]).xp, 300);
  assert.equal(evaluate(rows, []).domo, false);
});

test("selo depende da recompensa configurada e respeita outros núcleos", () => {
  const replace = (patch) => rows.map((r) => ({
    ...r, lesson: { ...r.lesson, ...patch },
  }));
  assert.equal(evaluate(replace({ reward: "" })).domo, false);
  assert.equal(evaluate(replace({ unit: " cartografia " }).slice(0, 1)).domo, false);
  assert.equal(evaluate(replace({ unit: "Relevo" }).slice(0, 1)).domo, true);
});

test("título da trilha e nome do rascunho compartilham o mesmo núcleo", () => {
  const items = structuredClone(rows);
  items[1].lesson.unit = "Cartografia e orientação";
  assert.equal(evaluate(items, [results[0], results[2]]).domo, false);
  assert.equal(evaluate(items).domo, true);
});

test("Selo por núcleo, sem XP repetido e sem sugerir aulas restritas por data ou série",()=>{
  const lesson=rows[0].lesson;
  const items=[...rows,rows[0],
    {id:"futura",lesson:{...lesson,unit:"Terra e tempo geológico",release:101}},
    {id:"outra",lesson:{...lesson,track:"2ª série",unit:"População e indicadores"}},
    {id:"terra",title:"Tempo geológico",lesson:{...lesson,unit:"Terra e tempo geológico",reward:""}}];
  const study=evaluate(items,[...results,...results]);
  assert.equal(study.xp,300);
  assert.equal(study.units[0].domo,true);
  assert.equal(study.units[0].count,3);
  assert.deepEqual(study.units[0].next,{id:"terra",title:"Tempo geológico"});
  assert.equal(study.units[1].won,false);
  assert.equal(study.units[1].domo,false);
  assert.equal(evaluate(rows).units[0].next,undefined);
});

test("A próxima aula respeita a ordem e o melhor resultado, mesmo com entradas fora de ordem",()=>{
  const [unit]=evaluate([...rows].reverse(),[results[0],results[2]]).units;
  assert.equal(unit.next.id,"2");
  assert.equal(unit.won,false);
  assert.equal(unit.xp,200);
  assert.equal(unit.total,3);
});
