import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { createRequire } from "node:module";
import * as rewards from "../src/lib/rewards.ts";

const require = createRequire(import.meta.url);
const data = require("../src/app/professor/bimestre.json");
const mocks = { "@/lib/rewards": rewards };
function load(path) {
  const js = ts.transpileModule(readFileSync(new URL("../src/" + path, import.meta.url), "utf8"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const out = {};
  new Function("require", "exports", js)((key) => mocks[key] ?? require(key), out);
  return out;
}
mocks["@/lib/youtube"] = load("lib/youtube.ts");
const model = mocks["./model"] = load("app/professor/model.ts");
const { Planner, template, matches } = load("app/professor/Planner.tsx");

test("18 modelos editáveis e 90 questões completas", () => {
  assert.equal(new Set(data.plan.map(p => p.code)).size, 18);
  for (const p of data.plan) {
    const item = template(p);
    assert.equal(item.state, "draft");
    assert.equal(item.body.questions.length, 5);
    assert.equal(model.validate({ ...item, state: "live" }), "");
    assert.equal(data.plan.filter(other => matches(item, other)).length, 1);
    item.body.questions[0].prompt = "";
    assert.ok(p.questions[0].prompt);
  }
});

test("Cartografia existente abre para edição e não cria outra aula", () => {
  const old = template(data.plan[0]);
  old.id = "existing";
  old.body.lesson.unit = "Cartografia";
  old.title = "Título do professor";
  const html = renderToStaticMarkup(createElement(Planner, { data, rows: [old] }));
  assert.match(html, /Editar rascunho · Título do professor/);
  assert.equal(html.match(/Usar modelo/g).length, 5);
  assert.doesNotMatch(html, /População e indicadores/);
});

test("as seis referências não antecipam aulas nem criam cópias", () => {
  assert.equal(data.vest.length, 6);
  for (const v of data.vest) assert.ok(data.plan.find(p => p.code === v.code).week <= v.week);
});

test("progresso independente por núcleo e série", () => {
  for (const p of data.plan.filter(x => x.order === 1)) {
    const lessons = data.plan.filter(x => x.track === p.track && x.unit === p.unit)
      .map(x => template(x).body.lesson);
    assert.equal(lessons.length, 3);
    assert.equal(rewards.unitProgress(lessons.slice(0, 2), 2).won, false);
    assert.equal(rewards.unitProgress(lessons, 3).won, true);
  }
});
