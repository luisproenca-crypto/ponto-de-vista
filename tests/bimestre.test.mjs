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

test("21 modelos editáveis e 105 questões completas", () => {
  assert.equal(new Set(data.plan.map(p => p.code)).size, 21);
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
  assert.equal(html.match(/Usar modelo/g).length, 8);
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

mocks["./field.module.css"] = {default:{}};
mocks["next/image"] = {default:()=>null};
mocks["./Terrain"] = load("app/professor/Terrain.tsx");
const field = mocks["./FieldMap"] = load("app/professor/FieldMap.tsx");
mocks["./Upload"] = { Upload: () => null };
mocks["./Media"] = load("app/professor/Media.tsx");
mocks["./LessonReview"] = { LessonReview: () => null };
mocks["@/components/aula/VideoLesson"] = { VideoLesson: () => null };
mocks["@/lib/supabase/client"] = {createClient:()=>{throw Error("unexpected database call")}};
mocks["./criteria"] = load("app/professor/criteria.ts");
mocks["./Transfer"] = load("app/professor/Transfer.tsx");
mocks["./Notebook"] = load("app/professor/Notebook.tsx");
const { Reader } = load("app/professor/Reader.tsx");

test("atividades dos nove modelos ficam antes da tarefa e podem ser desligados", () => {
  for (const entry of data.plan.slice(0,9)) {
    const item = template(entry);
    assert.equal(model.mapFor(item), entry.code);
    const html = renderToStaticMarkup(createElement(Reader, {item}));
    assert.ok(html.includes("Explore com o Paco"));
    assert.ok(html.indexOf("Explore com o Paco") < html.indexOf("Caderno de campo"));
    if (entry.code === "1.1.2") assert.equal(html.match(/aria-pressed=/g).length,9);
    delete item.body.map;
    assert.equal(model.mapFor(item), entry.code === "1.1.1" ? "1.1.1" : "none");
    item.body.map = "none";
    assert.doesNotMatch(renderToStaticMarkup(createElement(Reader, {item})), /Explore com o Paco/);
    item.body.map = "invalid";
    assert.ok(model.validate(item));
  }
});

test("a grade exige base e torre na ordem correta", () => {
  assert.equal(field.locate(0,21,46),0);
  assert.equal(field.locate(0,22,48),1);
  assert.equal(field.locate(1,21,48),1);
  assert.equal(field.locate(1,21,46),2);
});

test("imagens acessíveis, HTTPS e vínculos após excluir questões", () => {
  const item = template(data.plan[0]);
  const pic = { url: "https://example.org/a.png", alt: "Mapa do rio", caption: "Acervo" };
  item.body.media = {intro: pic, q0: {...pic, alt:"Antiga"}, q1: pic, q1o2: pic};
  model.removeQuestion(item,0);
  assert.deepEqual(item.body.media, {intro:pic,q0:pic,q0o2:pic});
  assert.equal(model.validate(item),"");
  const html = renderToStaticMarkup(createElement(Reader, {item}));
  assert.match(html,/alt="Mapa do rio"/);
  assert.match(html,/Ampliar imagem/);
  assert.match(html,/<dialog/);
  for (const url of ["http://example.org","javascript:alert(1)","https://a:b@example.org"]) {
    item.body.media.intro = {...pic,url};
    assert.ok(model.validate(item));
  }
  item.body.media.intro = {...pic,alt:" "};
  assert.equal(model.validate(item), "");
});

test("anexos privados aceitam referências estáveis e rejeitam caminhos trocados", () => {
  const root = "/api/materiais/01234567-89ab-4cde-8fab-0123456789ab";
  const item = template(data.plan[1]);
  item.body.lesson.pdf = root + ".pdf";
  item.body.media = {q0o0:{url:root+".jpg",alt:"Vista aérea",caption:""}};
  assert.equal(model.validate({...item,state:"live"}),"");
  assert.equal(model.validImage(root+".pdf"),false);
  assert.equal(model.validImage(root+".jpg?token=abc"),false);
  assert.equal(model.validImage("/api/materiais/../x.png"),false);
  item.body.lesson.pdf = root + ".webp";
  assert.ok(model.validate(item));
});

test("envio confere tipo, tamanho e assinatura antes do armazenamento", async () => {
  const pdf = new Blob(["%PDF-1.7"], {type:"application/pdf"});
  assert.equal(await model.checkFile(pdf,true),"pdf");
  assert.equal(await model.checkFile(new Blob(["RIFF0000WEBP"],{type:"image/webp"}), false),"webp");
  await assert.rejects(model.checkFile(pdf,false));
  await assert.rejects(model.checkFile(new Blob(["<html>"],{type:"image/png"}),false));
  await assert.rejects(model.checkFile(new Blob([new Uint8Array(5242881)],{type:"image/jpeg"}),false),/5 MB/);
});

test("anexos sem descrição funcionam na prévia e preservam o PDF de apoio", () => {
  const item = template(data.plan[0]);
  const path = "/api/materiais/01234567-89ab-4cde-8fab-0123456789ab";
  for (const ext of [".png",".pdf"]) {
    const pic = {url:path + ext,alt:"",caption:""};
    item.body.media = {intro:pic,q0:pic,q0o1:pic};
    assert.equal(model.validate(item),"");
    assert.equal(model.validate({...item,state:"live"}),"");
    const html = renderToStaticMarkup(createElement(Reader,{item}));
    assert.match(html,/href="\/aulas\/escala.pdf"/);
    if (ext === ".pdf") {
      assert.match(html,/PDF da aula/);
      assert.doesNotMatch(html,/<img/);
    } else assert.match(html,/Ampliar imagem/);
  }
  assert.ok(model.pdfAttachment("https://example.org/a.PDF?download=1"));
  assert.ok(!model.validAttachment("javascript:alert(1).pdf"));
});

test("arquivos nomeados juntos, sem duplicar a mesma URL ou perder a tarefa antiga", () => {
  const item = template(data.plan[0]);
  item.body.text = "Escala.\n\nAbra a ficha de campo e trace o caminho.";
  item.body.lesson.pdfName = "Guia de escala";
  item.body.media = {intro:{url:"https://example.org/mapa.pdf",name:"Mapa fluvial",caption:"Fonte local",alt:""}};
  const render = () => renderToStaticMarkup(createElement(Reader,{item}));
  const html = render();
  assert.ok(html.indexOf("Materiais da aula") < html.indexOf("Mapa fluvial"));
  assert.ok(html.indexOf("Guia de escala") < html.indexOf("Explore com o Paco"));
  assert.match(html,/Caderno de campo.*Abra a ficha de campo/);
  assert.equal(html.match(/Abra a ficha de campo/g).length,1);
  item.body.lesson.pdf = item.body.media.intro.url;
  assert.equal(render().match(/href="https:\/\/example.org\/mapa.pdf"/g).length,1);
  item.body.lesson.pdfName = "x".repeat(121);
  assert.ok(model.validate(item));
});

test("a escala gráfica corresponde às quadrículas e aos dois trechos de subida", () => {
  const render = slope => renderToStaticMarkup(createElement(mocks["./Terrain"].Diagram,{slope,choice:0}));
  assert.match(render(false), /M100 210H380V70/);
  assert.match(render(false), /M125 272v10h140v-10/);
  assert.match(render(true), /M40 140H200/);
  assert.match(render(true), /M440 140H400/);
  assert.match(render(true), /M150 272v10h80v-10/);
});

test("caderno dos 21 modelos permite comparar depois do registro e não revela a solução ao abrir", () => {
  for (const p of data.plan) {
    const item = template(p);
    const {task,solution} = model.fieldTask(item);
    assert.ok(task.length > 10);
    assert.ok(solution.startsWith(p.key) && solution.length > p.key.length);
    for (const record of [false,true]) {
      const html = renderToStaticMarkup(createElement(Reader,{item,record}));
      assert.match(html,/Escrever ou consultar respostas/);
      assert.match(html,record ? /Caderno privado/ : /sem gravação na conta/);
      assert.ok(!html.includes(solution));
    }
    item.body.solution = "x".repeat(3001);
    assert.ok(model.validate(item));
  }
});

test("rascunho original, resolução editável e aulas sem tarefa", () => {
  const item=template(data.plan[0]);
  delete item.body.solution;
  item.body.text="Introdução.\n\nAbra a ficha de campo e compare.";
  assert.match(model.fieldTask(item).solution,/382 m/);
  item.body.solution="";
  assert.equal(model.fieldTask(item).solution,"");
  item.body.text="Outro assunto.";
  assert.equal(model.fieldTask(item).task,"");
  item.body.text+="\r\nCaderno de campo\r\nAnote aqui.";
  assert.equal(model.fieldTask(item).task,"Anote aqui.");
});

test("Cada tarefa tem quatro critérios próprios, com alternativa para aulas autorais",()=>{
  const {criteria}=mocks["./criteria"];
  const lists=data.plan.map(p=>criteria(model.fieldTask(template(p)).task));
  assert.equal(new Set([...lists.flat(),...criteria("Outra atividade")]).size,4*(data.plan.length+1));
  for(const list of lists) assert.equal(list.length,4);
  assert.deepEqual(criteria("Abra a ficha de campo e trace o caminho pela ponte."),lists[0]);
});

test("Reescrever mantém uma comparação e chaves distintas para a reflexão", async () => {
  const state = [];
  let cursor = 0;
  mocks.react = {
    useEffect() {},
    useRef: () => ({current:null}),
    useState(initial) {
      const at = cursor++;
      if (!(at in state)) state[at] = initial;
      return [state[at], value => {state[at] = value;}];
    },
  };
  const {Notebook} = load("app/professor/Notebook.tsx");
  delete mocks.react;
  const props = {map:"1.1.1",record:false,lesson:"",task:"Compare",solution:"Comentário"};
  Notebook(props).props.children[0].props.onClick();
  cursor = 0;
  const editor = Notebook(props);
  function render() {
    cursor = 1;
    return editor.type(props).props.children.filter(Boolean);
  }
  for (const value of ["Primeira", "Segunda", "Terceira"]) {
    const children = render();
    children.find(c=>c.type==="label").props.children[1].props.onChange({target:{value}});
    await render().find(c=>c.type==="div").props.children[0].props.onClick();
    const keyed = render().filter(c=>c.key!=null);
    assert.equal(new Set(keyed.map(c=>c.key)).size,keyed.length);
    assert.equal(keyed.filter(c=>c.type===mocks["./Transfer"].Transfer).length,value==="Primeira"?0:1);
    assert.ok(render().every(c=>c.type!==mocks["./Transfer"].Transfer || c.props.disabled===false));
    cursor=1;
    assert.ok(!editor.type({...props,map:"none"}).props.children.some(c=>c?.type===mocks["./Transfer"].Transfer));
    const comparison = keyed.filter(c=>c.type==="details");
    assert.equal(comparison.length,1);
    assert.equal(comparison[0].props.open,true);
    assert.equal(comparison[0].props.children[2].props.children,value);
  }
});

test("Aplicação exige resultado e justificativa e permite corrigir a tentativa sem acessar a conta",()=>{
  for (const [map,a,b,expected] of [["1.1.1",1,0,"458 m"],["1.1.2",2,1,"sudeste"],["1.1.3",0,2,"8%"],["1.2.1",2,1,"82 milhões"],["1.2.2",0,2,"220 milhões"],["1.2.3",1,0,"8%"],["1.3.1",0,1,"fragmentação local"],["1.3.2",1,2,"70%"],["1.3.3",2,0,"620 m"]]) {
    const state=[];
    let cursor=0;
    mocks.react={useId:()=>"item",useState(initial){
      const i=cursor++;
      return [state[i]??initial,v=>{state[i]=v;}];
    }};
    const {Transfer}=load("app/professor/Transfer.tsx");
    delete mocks.react;
    function view(){
      cursor=0;
      const nodes=Transfer({map,disabled:false}).props.children.flat();
      return {choices:nodes.filter(n=>n.type==="label").map(n=>n.props.children[0].props),
        button:nodes.find(n=>n.type==="button").props,status:nodes.at(-1).props.children};
    }
    assert.ok(view().button.disabled);
    view().choices[a].onChange();
    assert.ok(view().button.disabled);
    view().choices[3+(b+1)%3].onChange();
    view().button.onClick();
    assert.match(view().status,/Revise a justificativa/);
    view().choices[3+b].onChange();
    assert.equal(view().button.disabled,false);
    view().button.onClick();
    assert.ok(view().status.includes(expected));
    assert.ok(view().button["data-saved"]);
  }
});

test("Cartografia piloto reúne a aula original e os dois modelos e libera Domo aos 300 XP",()=>{
  const rows=data.plan.slice(0,3).map((p,index)=>{
    const item=template(p);
    assert.equal(item.body.questions.length,5);
    const lesson={...item.body.lesson};
    if(index===0) lesson.unit="Cartografia";
    return {id:p.code,lesson};
  });
  const results=rows.map(({id})=>({lesson:id,best:4,total:5}));
  for(const index of [0,1,2]){
    const partial=results.map((r,i)=>i===index?{...r,best:3}:r);
    assert.equal(rewards.studyRewards(rows,partial).domo,false);
    assert.equal(rewards.studyRewards(rows,partial).xp,200);
  }
  const full=rewards.studyRewards(rows,[...results,results[2]]);
  assert.equal(full.xp,300);
  assert.equal(full.domo,true);
});

test("Cartão de conquista respeita o selo, a pausa e as aulas disponíveis",()=>{
  let moving=false;
  const saved={...mocks};
  try {
    mocks["../reserva/LivingMap"]={useMotion:()=>({moving}),Discovery:()=>"animação"};
    mocks["../professor/review.module.css"]={default:{}};
    mocks["../reserva/living.module.css"]={default:{}};
    mocks["next/link"]={default:"a"};
    const {Achievement}=load("app/trilha/Achievement.tsx");
    const unit={name:"Cartografia",count:3,total:3,xp:300,domo:true,won:true};
    const render=patch=>renderToStaticMarkup(createElement(Achievement,{unit:{...unit,...patch}}));
    assert.equal(render({won:false}),"");
    assert.match(render({}),/3 de 3 aulas · 300 XP/);
    assert.match(render({}),/paleogeografia#domo/);
    assert.match(render({domo:false,reward:"Suri"}),/paleogeografia#suri/);
    assert.doesNotMatch(render({}),/animação/);
    moving=true;
    assert.match(render({}),/animação/);
    const other=render({domo:false,next:{id:"aula",title:"Fósseis"}});
    assert.doesNotMatch(other,/Domo|animação/);
    assert.match(other,/trilha\/aula/);
  } finally {
    for(const key of Object.keys(mocks)) if(!(key in saved)) delete mocks[key];
    Object.assign(mocks,saved);
  }
});

test("Suri exige as três aulas de Terra e não duplica XP nem substitui Domo",()=>{
  const rows=data.plan.slice(0,6).map(p=>({id:p.code,title:p.title,lesson:template(p).body.lesson}));
  const results=rows.map(r=>({lesson:r.id,best:4,total:5}));
  const cart=rewards.studyRewards(rows,results.slice(0,3));
  assert.equal(cart.units[0].next.id,"1.2.1");
  for (const r of results.slice(3)) {
    const partial=rewards.studyRewards(rows,results.map(x=>x===r?{...x,best:3}:x));
    assert.ok(rewards.hasSeal(partial,1));
    assert.ok(!rewards.hasSeal(partial,2));
    assert.ok(!rewards.hasSeal(rewards.studyRewards(rows.filter(row=>row.id!==r.lesson),results),2));
  }
  const full=rewards.studyRewards([...rows,...rows],[...results,...results]);
  assert.equal(full.xp,600);
  assert.deepEqual(full.units.map(u=>u.reward),["Domo","Suri"]);
  assert.ok(rewards.hasSeal(full,2));
});

test("Iri exige as três aulas de relevo e não substitui selos nem duplica pontos",()=>{
  const rows=data.plan.slice(0,9).map(p=>({id:p.code,title:p.title,lesson:template(p).body.lesson}));
  const results=rows.map(r=>({lesson:r.id,best:4,total:5}));
  for(const result of results.slice(6)){
    assert.ok(!rewards.hasSeal(rewards.studyRewards(rows,results.map(r=>r===result?{...r,best:3}:r)),3));
  }
  const study=rewards.studyRewards(rows,[...results,...results]);
  assert.equal(study.xp,900);
  assert.deepEqual(study.units.map(u=>u.reward),["Domo","Suri","Iri"]);
  assert.ok(rewards.hasSeal(study,3));
});
