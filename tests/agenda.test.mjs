import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import ts from "typescript";
import {levelFor} from "../src/lib/rewards.ts";

const require=createRequire(import.meta.url);
const source=readFileSync(new URL("../src/app/trilha/ReviewQueue.tsx",import.meta.url),"utf8");
const js=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const mod={};
new Function("require","exports",js)(require,mod);
const lessons=["a","b","c","d"].map(id=>({id,title:"Aula "+id}));
const row=(lesson,due,missed=null)=>({lesson,missed,due,today:"2026-12-18",stage:0});
const render=agenda=>renderToStaticMarkup(createElement(mod.ReviewQueue,{lessons,agenda}));

test("Níveis mantêm os marcos anteriores e continuam após 600 XP",()=>{
  for(const [i,xp] of [0,60,150,240,360,480,600,750,900].entries()){
    assert.equal(levelFor(xp).level,i+1);
    if(i) assert.equal(levelFor(xp-1).next,xp);
  }
  assert.deepEqual(levelFor(630),{level:7,floor:600,next:750});
  for(let xp=0;xp<20000;xp+=10){
    const {floor,next}=levelFor(xp);
    assert.ok(floor<=xp && xp<next);
  }
});
test("Agenda prioriza pendências e erros, respeita a trilha e omite ciclos encerrados",()=>{
  const agenda=[row("d","2027-01-01"),row("c",null,[1]),row("b","2026-12-18"),row("a","2026-12-17"),row("outra","2026-12-12")];
  assert.deepEqual(mod.reviewPlan(agenda,lessons).map(r=>r.lesson),["a","b","c","d"]);
  assert.equal(render([row("a",null,[])]),"");
  assert.match(render(null),/indisponível/);
  const html=render(agenda);
  assert.match(html,/2 revisões pendentes/);
  assert.match(html,/17\/12\/2026/);
  assert.match(html,/b#revisao/);
  assert.match(html,/c\?treino=erros/);
  assert.doesNotMatch(html,/d#revisao|outra/);
});
test("Histórico sem detalhe gera data sem presumir erros",()=>{
  const html=render([row("a","2027-01-16")]);
  assert.match(html,/16\/01\/2027/);
  assert.doesNotMatch(html,/Treinar erros ·|Revisar agora/);
});

import {facts,tierFor} from "../src/app/perfil/collection.ts";
test("Agenda compacta e progresso diário incluem o último dia do ciclo",()=>{
  const pending=lessons.map(l=>row(l.id,"2026-12-18"));
  const html=render(pending);
  assert.equal(html.split("<details>")[0].match(/#revisao/g).length,3);
  assert.match(html,/Ver todas · mais 1/);
  const done={...row("d",null),stage:3,doneToday:true};
  assert.match(render([...pending.slice(0,3),done]),/Hoje · 1 de 4 concluídas/);
  assert.match(render([done]),/Hoje · 1 de 1 concluída/);
  assert.doesNotMatch(render([{...pending[0],doneToday:null}]),/progressbar/);
});
test("Cartas distinguem missões, regiões, selos e a coleção completa",()=>{
  assert.equal(facts.length,9);
  assert.ok(facts.every(f=>f.place && f.period && f.diet && f.source.startsWith("https://")));
  const all=[0,1,2,3,4,5,6,7];
  assert.equal(tierFor(0,all,[4]),0);
  assert.equal(tierFor(1,[0],[]),1);
  assert.equal(tierFor(1,[0,1,2],[]),2);
  assert.equal(tierFor(5,[3],[5]),2);
  assert.equal(tierFor(5,[4],[5]),3);
  assert.equal(tierFor(0,all,[4,5]),4);
});
