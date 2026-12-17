import {test} from "node:test";
import assert from "node:assert/strict";
import {organize} from "../src/app/perfil/caderno/portfolio.ts";

const topics=new Map([["a",{title:"Escala",track:"1ª série",unit:"Cartografia",task:"Compare",order:1}]]);
const note=(id,task="Compare",lesson_id="a",reflection=null)=>({
  id,task,lesson_id,reflection,answer:"Resposta "+id,created_at:"2026-12-16T12:00:0"+id+"Z"
});

test("Compara somente versões do mesmo enunciado e da mesma aula",()=>{
  const groups=organize([note("3"),note("2","Anterior"),note("1"),note("4","Compare","b")],topics);
  assert.equal(groups.length,3);
  assert.deepEqual(groups.find(g=>g.current).versions.map(v=>v.id),["1","3"]);
  assert.equal(groups.filter(g=>g.current).length,1);
  assert.equal(groups.find(g=>g.id==="b").versions[0].answer,"Resposta 4");
});
test("Distingue reflexão sem marcações de reflexão pendente",()=>{
  const [{versions}]=organize([note("1","Compare","a",0),note("2")],topics);
  assert.deepEqual(versions.map(v=>v.reflection),[0,null]);
});
test("Preserva primeira, intermediárias e última após dez versões",()=>{
  const rows=Array.from({length:23},(_,i)=>({...note("1"),id:String(i).padStart(2,"0")}));
  const [{versions}]=organize(rows.reverse(),topics);
  assert.equal(versions.length,23);
  assert.equal(versions[0].id,"00");
  assert.equal(versions.at(-1).id,"22");
  assert.deepEqual(organize([],topics),[]);
});
