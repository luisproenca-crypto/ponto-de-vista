"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { criteria } from "./criteria";
import { Transfer } from "./Transfer";
import type { MapCode } from "./model";
import s from "./field.module.css";

type Entry = {reflection?:number|null; id:string; task:string; answer:string; created_at:string};
type Props = { map:MapCode; lesson:string; task:string; solution:string; record:boolean };
const columns = "id,task,answer,created_at,reflection";

export function Notebook(props: Props) {
  const [open, setOpen] = useState(false);
  useEffect(()=>{
    if (props.record && window.location.hash==="#caderno") {
      setOpen(true);
      document.getElementById("caderno")?.scrollIntoView({block:"start"});
    }
  },[props.record]);
  if (!open) return <div className={s.notes}>
    <button type="button" onClick={()=>setOpen(true)}>Escrever ou consultar respostas</button>
    <small>{props.record ? "Caderno privado · sem XP" : "Prévia · sem gravação na conta"}</small>
  </div>;
  return <Editor {...props}/>;
}

function Editor({map, lesson, task, solution, record}: Props) {
  const [owner, identify] = useState("");
  const [history, entries] = useState<Entry[]>([]);
  const [text, write] = useState("");
  const [message, tell] = useState("");
  const [busy, wait] = useState(false);
  const [loading, load] = useState(record);
  const [retry, restart] = useState(0);
  const [more, paginate] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const [receipt, confirm] = useState("");
  const [saving, submitting] = useState(false);
  const latest = history.find(row=>row.task===task);
  const success = record ? "Versão salva na sua conta." : "Simulação concluída. Sua resposta aparece abaixo e só existe nesta prévia.";
  const dirty = !!text.trim() && text.trim() !== latest?.answer;

  useEffect(()=>{
    if (!record) return;
    let active = true;
    const db = createClient();
    let userId = "";
    const {data:{subscription}} = db.auth.onAuthStateChange((event, session)=>{
      if (event==="SIGNED_OUT" || (userId && userId!==session?.user.id)) {
        active=false;
        entries([]); write(""); identify(""); load(false); paginate(false);
        tell("A sessão mudou. Abra o caderno novamente.");
      }
    });
    async function start() {
      try {
        const {data:{user}} = await db.auth.getUser();
        if (!user) throw Error();
        userId = user.id;
        const {data,error} = await db.from("pggeo_notes").select(columns)
          .eq("lesson_id",lesson).eq("owner_id",user.id)
          .order("created_at",{ascending:false}).order("id",{ascending:false}).range(0,10);
        if (error) throw error;
        if (!active) return;
        // Keep long prompts out of request URLs when an older task returns.
        let extra=data.length===11;
        while (extra && data.slice(0,-1).filter(row=>row.task===task).length < (map==="none" ? 1 : 2)) {
          const start=data.length-1;
          const result=await db.from("pggeo_notes").select(columns).eq("lesson_id",lesson)
            .eq("owner_id",user.id).order("created_at",{ascending:false})
            .order("id",{ascending:false}).range(start,start+10);
          if (result.error) throw result.error;
          if (!active) return;
          data.splice(start,1,...result.data);
          extra=result.data.length===11;
        }
        identify(user.id);
        if (extra) data.pop();
        entries(data); paginate(extra);
        write(data.find(row=>row.task===task)?.answer ?? "");
      } catch {
        if (active) tell("Não foi possível abrir o caderno. Confira sua conexão e sua conta.");
      } finally { if (active) load(false); }
    }
    void start();
    return ()=>{ active=false; subscription.unsubscribe(); };
  },[lesson,task,record,retry,map]);

  useEffect(()=>{
    if (!dirty || !record) return;
    function warn(e:BeforeUnloadEvent) {e.preventDefault(); e.returnValue=true;}
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty,record]);

  async function save() {
    if (busy || !dirty) return;
    wait(true); submitting(true); tell(""); confirm("");
    const answer=text.trim();
    try {
      let entry:Entry;
      if (record) {
        const {data,error}=await createClient().from("pggeo_notes")
          .insert({owner_id:owner,lesson_id:lesson,task,answer}).select(columns).single();
        if (error || !data) throw Error();
        entry=data;
      } else {
        entry={id:String(history.length),task,answer,created_at:new Date().toISOString()};
      }
      entries([entry,...history]); write(answer); confirm(entry.id);
      tell(success);
    } catch { tell("Não foi possível salvar. O texto continua aqui. Confira a conexão e tente novamente."); }
    finally {wait(false); submitting(false);}
  }

  async function older() {
    wait(true);
    try {
      const {data,error}=await createClient().from("pggeo_notes").select(columns)
        .eq("lesson_id",lesson).eq("owner_id",owner)
        .order("created_at",{ascending:false}).order("id",{ascending:false})
        .range(history.length,history.length+10);
      if (error) throw error;
      entries([...history,...data.slice(0,10).filter(row=>!history.some(v=>v.id===row.id))]);
      paginate(data.length>10); tell("");
    } catch {tell("Não foi possível carregar outros registros. Tente novamente.");}
    finally {wait(false);}
  }

  if (loading) return <span role="status">Abrindo o caderno…</span>;
  if (record && !owner) return <div className={s.notes}><span role="alert">{message}</span>
    <button type="button" onClick={()=>{tell(""); load(true); restart(retry+1);}}>Tentar novamente</button></div>;
  return <div className={s.notes}>
    <small>{record ? "Só você vê suas anotações. Salve antes de sair. Cada alteração salva cria uma versão." :
      "Prévia do professor. Os registros desaparecem ao sair desta simulação."}</small>
    <label>Minha resposta
      <textarea ref={input} value={text} maxLength={5000} disabled={busy} rows={5}
        placeholder="O que você observou? Use dados, exemplos ou cálculos para justificar."
        onChange={e=>{write(e.target.value);tell("");confirm("");}}/>
    </label>
    <div className={s.noteActions}>
      <button type="button" aria-busy={saving} data-saved={!!receipt} disabled={busy || !dirty} onClick={save}>
        {saving ? "Salvando…" : receipt ? (record ? "✓ Resposta salva" : "✓ Registro simulado") :
          record ? (latest ? "Salvar nova versão" : "Salvar resposta") : "Simular registro"}
      </button>
      <small>{text.length} / 5.000</small>
    </div>
    <span role="status" className={receipt && message===success ? s.receipt : undefined}>{busy ? "Aguarde…" : message || (dirty ? "Alterações ainda não salvas." : "")}</span>
    {latest && solution.trim() && <details key={"solution-"+latest.id} open={receipt===latest.id}>
      <summary>Comparar com a resolução comentada</summary>
      <strong>Última resposta registrada</strong>
      <div>{latest.answer}</div>
      <strong>Resolução comentada</strong>
      <div>{solution}</div>

    </details>}
    {latest && <Reflection key={"reflection-"+latest.id} entry={latest} record={record} owner={owner}
      disabled={busy || text.trim()!==latest.answer}
      revise={()=>{input.current?.focus();input.current?.scrollIntoView({block:"center"});}}
      completed={reflection=>entries(old=>old.map(row=>row.id===latest.id?{...row,reflection}:row))}/>}
    {map && map!=="none" && latest && history.some(row=>row.task===task && row.id!==latest.id) &&
      <Transfer key={"transfer-"+map+latest.id} map={map} disabled={busy || text.trim()!==latest.answer}/>}
    {history.length>0 && <details>
      <summary>Histórico desta aula</summary>
      {history.map(row=><article key={row.id}>
        <time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString("pt-BR")}</time>
        {row.task!==task && <div><b>Enunciado anterior</b><br/>{row.task}</div>}
        <div>{row.answer}</div>
        {row.reflection!=null && <small>Reflexão concluída · {criteria(row.task).filter((_,i)=>Number(row.reflection)&(1<<i)).length} de 4 critérios marcados</small>}
      </article>)}
      {more && <button type="button" disabled={busy} onClick={older}>Ver versões anteriores</button>}
    </details>}
  </div>;
}

function Reflection({entry,record,owner,disabled,revise,completed}:{
  entry:Entry;record:boolean;owner:string;disabled:boolean;revise:()=>void;completed:(mask:number)=>void;
}) {
  const [mask,mark]=useState(entry.reflection??0);
  const [saving,wait]=useState(false);
  const [error,warn]=useState(false);
  const done=entry.reflection===mask;
  const items=criteria(entry.task);
  async function finish(){
    wait(true); warn(false);
    try {
      if(record){
        const {error}=await createClient().from("pggeo_notes").update({reflection:mask})
          .eq("id",entry.id).eq("owner_id",owner).select("id").single();
        if(error) throw error;
      }
      completed(mask);
    } catch {warn(true);}
    finally {wait(false);}
  }
  return <fieldset className={s.reflect} disabled={disabled || saving}>
    <legend>Revise sua resposta com o Paco</legend>
    <small>Marque apenas o que conseguiu demonstrar nesta versão. Você pode concluir com itens em aberto.</small>
    {items.map((item,i)=><label key={item}>
      <input type="checkbox" checked={!!(mask & (1<<i))} onChange={()=>{mark(mask^(1<<i));warn(false);}}/>
      {item}
    </label>)}
    <div className={s.noteActions}>
      <button type="button" onClick={revise}>Reescrever minha resposta</button>
      <button type="button" onClick={finish} disabled={done} data-saved={done}>
        {saving?"Salvando…":done?"✓ Reflexão concluída":"Concluir reflexão"}
      </button>
    </div>
    <small role="status">{error?"Não foi possível concluir. Tente novamente.":disabled?"Registre a nova versão para avaliá-la.":done?
      (record?"Reflexão salva nesta versão.":"Reflexão simulada. Nada foi enviado.")+" "+(mask===15?"Você marcou todos os critérios.":"Na reescrita, retome os itens em aberto."):
      "Esta autoavaliação não vale nota nem XP."}</small>
  </fieldset>;
}
