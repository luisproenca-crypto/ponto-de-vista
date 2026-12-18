import Link from "next/link";

export type Schedule = {
  lesson: string;
  missed: number[] | null;
  stage: number;
  due: string | null;
  today: string;
};

type Lesson = {id:string; title:string};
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
  if (!plan.length) return null;
  const due=plan.filter(r=>r.ready).length;
  const upcoming=plan.flatMap(r=>r.due ? [r.due] : []).sort()[0];
  const errors=plan.reduce((n,r)=>n+(r.missed?.length??0),0);
  return <section className="mb-5 rounded-2xl border border-[#c1ded5] bg-[#f2faf6] p-4 text-[#123d34]">
    <h3 className="text-lg font-bold">Agenda do Paco</h3>
    <p className="mb-2 text-sm">{due ? (due===1 ? "1 revisão pendente" : due+" revisões pendentes") :
      "Próxima revisão"+(upcoming ? " em "+dateLabel(upcoming) : " após a aprovação")}
      {errors>0 && " · "+errors+(errors===1?" erro para treinar":" erros para treinar")}</p>
    <details open={!!due || !!errors}>
      <summary className="cursor-pointer py-2 font-bold text-roxo">Revisões e treinos</summary>
      <p className="pb-3 text-sm">Revise 1, 7 e 30 dias após a aprovação. A partir da data prevista, acerte pelo menos 80% na revisão completa para avançar. O limite é uma etapa por aula por dia. Treinar erros não altera a nota nem vale XP.</p>
      <ul>
        {plan.map(r=><li key={r.lesson} className="border-t border-[#c1ded5] py-3">
          <b className="block break-words">{r.title}</b>
          {r.due && <p className="text-sm">Etapa {r.stage+1} de 3 · {r.due===r.today ? "Hoje" :
            (r.ready?"Pendente desde ":"Prevista para ")+dateLabel(r.due)}</p>}
          <div className="flex flex-wrap items-center gap-x-4">
            {r.ready && <Link prefetch={false} href={"/trilha/"+r.lesson+"#revisao"}
              className="my-1 rounded-xl bg-[#105448] px-4 py-3 text-sm font-bold text-white">Revisar agora</Link>}
            {!!r.missed?.length && <a href={"/trilha/"+r.lesson+"?treino=erros"}
              className="py-3 text-sm font-bold text-roxo underline">Treinar erros · {r.missed.length}</a>}
          </div>
        </li>)}
      </ul>
    </details>
  </section>;
}
