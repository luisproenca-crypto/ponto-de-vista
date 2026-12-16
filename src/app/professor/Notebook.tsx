"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import s from "./field.module.css";

type Entry = {id:string; task:string; answer:string; created_at:string};
type Props = { lesson:string; task:string; solution:string; record:boolean };
const columns = "id,task,answer,created_at";

export function Notebook(props: Props) {
  const [open, setOpen] = useState(false);
  if (!open) return <div className={s.notes}>
    <button type="button" onClick={()=>setOpen(true)}>Escrever ou consultar respostas</button>
    <small>{props.record ? "Caderno privado · sem XP" : "Prévia · sem gravação na conta"}</small>
  </div>;
  return <Editor {...props}/>;
}

function Editor({lesson, task, solution, record}: Props) {
  const [owner, identify] = useState("");
  const [history, entries] = useState<Entry[]>([]);
  const [text, write] = useState("");
  const [message, tell] = useState("");
  const [busy, wait] = useState(false);
  const [loading, load] = useState(record);
  const [retry, restart] = useState(0);
  const [more, paginate] = useState(false);
  const latest = history.find(row=>row.task===task);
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
        identify(user.id);
        entries(data.slice(0,10)); paginate(data.length>10);
        write(data.find(row=>row.task===task)?.answer ?? "");
      } catch {
        if (active) tell("Não foi possível abrir o caderno. Confira sua conexão e sua conta.");
      } finally { if (active) load(false); }
    }
    void start();
    return ()=>{ active=false; subscription.unsubscribe(); };
  },[lesson,task,record,retry]);

  useEffect(()=>{
    if (!dirty || !record) return;
    function warn(e:BeforeUnloadEvent) {e.preventDefault(); e.returnValue=true;}
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty,record]);

  async function save() {
    if (busy || !dirty) return;
    wait(true); tell("");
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
      entries([entry,...history]); write(answer);
      tell(record ? "Versão salva na sua conta." : "Simulação concluída. Nada foi enviado.");
    } catch { tell("Não foi possível salvar. O texto continua aqui. Confira a conexão e tente novamente."); }
    finally {wait(false);}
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
      <textarea value={text} maxLength={5000} disabled={busy} rows={5}
        placeholder="O que você observou? Use dados, exemplos ou cálculos para justificar."
        onChange={e=>{write(e.target.value);tell("");}}/>
    </label>
    <div className={s.noteActions}>
      <button type="button" disabled={busy || !dirty} onClick={save}>
        {record ? (latest ? "Salvar nova versão" : "Salvar resposta") : "Simular registro"}
      </button>
      <small>{text.length} / 5.000</small>
    </div>
    <span role="status">{busy ? "Aguarde…" : message || (dirty ? "Alterações ainda não salvas." : "")}</span>
    {latest && solution.trim() && <details>
      <summary>Comparar com a resolução comentada</summary>
      <strong>Última resposta registrada</strong>
      <div>{latest.answer}</div>
      <strong>Resolução comentada</strong>
      <div>{solution}</div>
      <small>Que evidência você acrescentaria? Revise seu texto acima e registre outra versão.</small>
    </details>}
    {history.length>0 && <details>
      <summary>Histórico desta aula</summary>
      {history.map(row=><article key={row.id}>
        <time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString("pt-BR")}</time>
        {row.task!==task && <div><b>Enunciado anterior</b><br/>{row.task}</div>}
        <div>{row.answer}</div>
      </article>)}
      {more && <button type="button" disabled={busy} onClick={older}>Ver versões anteriores</button>}
    </details>}
  </div>;
}
