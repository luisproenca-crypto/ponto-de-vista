"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {NotebookPen,Printer} from "lucide-react";
import {createClient} from "@/lib/supabase/client";
import {useExplorer} from "@/components/ExplorerProvider";
import {criteria} from "../../professor/criteria";
import {fieldTask,visible,type Item} from "../../professor/model";
import {organize,type Note,type Topic,type Activity} from "./portfolio";
import s from "./portfolio.module.css";

async function readBook(owner:string){
  const db=createClient();
  const notes:Note[]=[];
  for(let start=0;;start+=100){
    const {data,error}=await db.from("pggeo_notes").select("id,lesson_id,task,answer,created_at,reflection")
      .eq("owner_id",owner).order("created_at").order("id").range(start,start+99);
    if(error) throw error;
    notes.push(...data);
    if(data.length<100) break;
  }
  const ids=[...new Set(notes.map(row=>row.lesson_id))];
  const topics=new Map<string,Topic>();
  for(let i=0;i<ids.length;i+=30){
    const {data,error}=await db.from("pggeo_items").select("id,title,kind,state,body")
      .eq("kind","aula").eq("state","live").in("id",ids.slice(i,i+30));
    if(error) throw error;
    for(const item of data as Item[]){
      if(!visible(item)) continue;
      const l=item.body.lesson;
      topics.set(item.id,{title:item.title,track:l?.track??"",unit:l?.unit??"",order:l?.order??0,task:fieldTask(item).task});
    }
  }
  return organize(notes,topics);
}

function Version({note,label}:{note:Note;label:string}){
  const mask=note.reflection;
  return <section className={s.version}>
    <h4>{label}</h4>
    <time dateTime={note.created_at}>{new Date(note.created_at).toLocaleString("pt-BR")}</time>
    <p>{note.answer}</p>
    {mask==null?<strong>Autoavaliação ainda não concluída</strong>:<>
      <strong>Minha autoavaliação</strong>
      <ul>{criteria(note.task).map((text,i)=><li key={text}>
        {mask & (1<<i)?<b>Marquei</b>:<em>Em aberto</em>} · {text}
      </li>)}</ul>
    </>}
  </section>;
}

function Card({entry}:{entry:Activity}){
  const {versions,task,title,id,current}=entry;
  const last=versions.at(-1)!;
  return <article className={s.card}>
    <h3>{title}</h3>
    <small>{versions.length===1?"1 versão":versions.length+" versões"} · {last.reflection==null?"Reflexão pendente":"Reflexão concluída"}</small>
    <p className={s.task}>{task}</p>
    <div className={s.screen}>
      <details>
        <summary>{versions.length===1?"Ver resposta e reflexão":"Comparar primeira e última versão"}</summary>
        <div className={s.compare}>
          <Version note={versions[0]} label={versions.length===1?"Minha resposta":"Primeira versão"}/>
          {versions.length>1 && <Version note={last} label="Última versão"/>}
        </div>
        {versions.length>2 && <details><summary>Ver versões intermediárias</summary>
          {versions.slice(1,-1).map((row,i)=><Version note={row} key={row.id} label={"Versão "+(i+2)}/>)}
        </details>}
      </details>
      {current?<a className={s.resume} href={"/trilha/"+id+"#caderno"}>Continuar escrevendo →</a>:
        <small>Registro para consulta. A atividade mudou ou saiu da trilha.</small>}
    </div>
    <div className={s.paper}>{versions.map((row,i)=><Version note={row} key={row.id} label={"Versão "+(i+1)}/>)}</div>
  </article>;
}

function Book({owner,name}:{owner:string;name:string}){
  const [all,set]=useState<Activity[]>([]);
  const [stage,show]=useState("loading");
  const [retry,again]=useState(0);
  const [track,choose]=useState("");
  const [unit,filter]=useState("");
  useEffect(()=>{
    let active=true;
    const db=createClient();
    const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_OUT" || (session && session.user.id!==owner)){
        active=false; set([]); show("changed");
      }
    });
    readBook(owner).then(rows=>{if(active){set(rows);show("ready");}})
      .catch(()=>{if(active)show("error");});
    return ()=>{active=false;subscription.unsubscribe();};
  },[owner,retry]);
  if(stage==="loading") return <p role="status">Abrindo o caderno…</p>;
  if(stage==="changed") return <a href="/perfil">A conta mudou. Voltar ao perfil</a>;
  if(stage==="error") return <div role="alert">Não foi possível abrir o caderno. <button onClick={()=>{show("loading");again(retry+1);}}>Tentar novamente</button></div>;
  if(!all.length) return <section className={s.card}><h2>Seu primeiro registro</h2>
    <p>Abra uma aula com Caderno de Campo e salve uma resposta. Ela aparecerá aqui. Simulações do professor ficam fora do portfólio.</p>
    <Link className={s.resume} href="/trilha">Explorar trilhas →</Link></section>;
  const byTrack=all.filter(a=>!track||a.track===track);
  const rows=byTrack.filter(a=>!unit||a.unit===unit);
  return <>
    <div className={s.paper}>PontoGeo · {name} · {new Date().toLocaleDateString("pt-BR")}</div>
    <p>Os critérios mostram sua percepção sobre a escrita. Eles não geram nota nem XP.</p>
    <div className={s.screen}>
      <div className={s.filters}>
        <label>Trilha<select value={track} onChange={e=>{choose(e.target.value);filter("");}}>
          <option value="">Todas as trilhas</option>{[...new Set(all.map(a=>a.track))].map(t=><option key={t}>{t}</option>)}
        </select></label>
        <label>Núcleo<select value={unit} onChange={e=>filter(e.target.value)}>
          <option value="">Todos os núcleos</option>{[...new Set(byTrack.map(a=>a.unit))].map(t=><option key={t}>{t}</option>)}
        </select></label>
        <button onClick={()=>window.print()}><Printer size={18} aria-hidden/>Exportar em PDF</button>
      </div>
      <small>Para exportar todas as versões das atividades filtradas, escolha “Salvar como PDF” na janela de impressão.</small>
    </div>
    {rows.map((entry,i)=><div key={entry.versions[0].id}>
      {(rows[i-1]?.track!==entry.track || rows[i-1]?.unit!==entry.unit) && <h2>{entry.track} · {entry.unit}</h2>}
      <Card entry={entry}/>
    </div>)}
  </>;
}

export default function Portfolio(){
  const {ready,id,profile}=useExplorer();
  return <div className={s.book}>
    <Link className={s.screen} href="/perfil">← Voltar ao perfil</Link>
    <h1><NotebookPen aria-hidden/> Meu Caderno de Campo</h1>
    {!ready?<p role="status">Consultando a conta…</p>:id?<Book key={id} owner={id} name={profile.name}/>:
      <Link href="/login?next=/perfil/caderno">Entre para consultar suas respostas →</Link>}
  </div>;
}
