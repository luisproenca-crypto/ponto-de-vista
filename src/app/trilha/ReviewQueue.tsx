import Link from "next/link";

export type Schedule = {
  lesson: string;
  missed: number[] | null;
  stage: number;
  due: string | null;
  today: string;
  doneToday?: boolean | null;
};

type Lesson = {id:string; title:string; questionCount?:number};
const dateLabel = (iso:string) => iso.split("-").reverse().join("/");

export function reviewPlan(agenda:Schedule[], lessons:Lesson[]) {
  const names = new Map(lessons.map(l=>[l.id,l.title]));
  return agenda.flatMap(r=>{
    const title = names.get(r.lesson);
    if (!title || (!r.due && !r.missed?.length)) return [];
    const ready = !!r.due && r.due<=r.today;
    const priority = ready ? 0 : r.missed?.length ? 1 : 2;
    return [{...r,title,ready,priority}];
  }).sort((a,b)=>a.priority-b.priority ||
    (a.due??"").localeCompare(b.due??"") ||
    (b.missed?.length??0)-(a.missed?.length??0) ||
    a.title.localeCompare(b.title,"pt-BR"));
}

export function ReviewQueue({agenda,lessons}:{agenda:Schedule[]|null;lessons:Lesson[]}) {
  if (!lessons.length) return null;
  if (!agenda) return <p role="alert">Agenda indisponível. Recarregue a página para tentar novamente.</p>;
  const plan=reviewPlan(agenda,lessons);
  const counts=new Map(lessons.map(l=>[l.id,l.questionCount]));
  const visible=agenda.filter(r=>counts.has(r.lesson));
  const completed=visible.filter(r=>r.doneToday).length;
  const known=visible.every(r=>r.doneToday!==null);
  if (!plan.length && !completed) return null;
  const due=plan.filter(r=>r.ready).length;
  const upcoming=plan.flatMap(r=>r.due ? [r.due] : []).sort()[0];
  const errors=plan.reduce((n,r)=>n+(r.missed?.length??0),0);
  const total=completed+due;
  function entry(r:typeof plan[number]) {
    const n=counts.get(r.lesson);
    return <li key={r.lesson} className="flex flex-wrap items-center justify-between gap-x-3 border-t border-[#c1ded5] py-2">
      <div className="min-w-0 flex-1 basis-48">
        <b className="block break-words text-sm">{r.title}</b>
        <p className="text-sm">{r.due && <>Etapa {r.stage+1}/3 · {r.due===r.today ? "Hoje" :
          (r.ready?"Desde ":"Em ")+dateLabel(r.due)}</>}
          {r.due && !!n && " · ≈ "+n+" min"}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {r.ready && <Link prefetch={false} href={"/trilha/"+r.lesson+"#revisao"} aria-label={"Revisar agora · "+r.title}
          className="rounded-xl bg-[#105448] px-3 py-3 text-sm font-bold text-white">Revisar agora</Link>}
        {!!r.missed?.length && <a href={"/trilha/"+r.lesson+"?treino=erros"}
          className="py-3 text-sm font-bold text-roxo underline">Treinar erros · {r.missed.length}</a>}
      </div>
    </li>;
  }
  return <section className="mb-5 rounded-2xl border border-[#c1ded5] bg-[#f2faf6] p-4 text-[#123d34]">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h3 className="text-lg font-bold">Agenda do Paco</h3>
      {known && total>0 && <strong className="text-sm">Hoje · {completed} de {total} {total===1?"concluída":"concluídas"}</strong>}
    </div>
    {known && total>0 && <div role="progressbar" aria-label="Revisões de hoje" aria-valuenow={completed}
      aria-valuemax={total} className="my-2 h-2 overflow-hidden rounded-full bg-[#cce6db]">
      <div className="h-full rounded-full bg-[#087057]" style={{width:100*completed/total+"%"}}/>
    </div>}
    <p className="mb-2 text-sm">{due ? (due===1 ? "1 revisão pendente" : due+" revisões pendentes") :
      upcoming ? "Próxima revisão em "+dateLabel(upcoming) : completed ? "Revisões do dia concluídas" : "Treino disponível"}
      {errors>0 && " · "+errors+(errors===1?" erro para treinar":" erros para treinar")}</p>
    <ul>{plan.slice(0,3).map(entry)}</ul>
    {plan.length>3 && <details><summary className="cursor-pointer py-2 font-bold text-roxo">Ver todas · mais {plan.length-3}</summary>
      <ul>{plan.slice(3).map(entry)}</ul></details>}
    <details><summary className="cursor-pointer py-2 text-sm font-bold text-roxo">Como funciona?</summary>
      <p className="text-sm">Revise 1, 7 e 30 dias após a aprovação. A partir da data prevista, acerte pelo menos 80% na revisão completa para avançar uma etapa por aula por dia. O total de hoje inclui atrasadas. Treinar erros não altera a nota nem vale XP. Estimativa de um minuto por questão.</p>
    </details>
  </section>;
}
