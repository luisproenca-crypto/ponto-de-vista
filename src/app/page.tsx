"use client";

import Link from "next/link";
import { BookOpen, Compass, Flag, Layers, Map, Play, Trees } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { getContinueHref, getCurrentWeek, getOverallProgress, getWeekProgress, isLessonCompleted, isCheckpointCompleted } from "@/lib/progress";
import { lessonHref } from "@/data/course";
import { site } from "@/data/site";

export default function HomePage() {
  const { progress } = useProgress();
  const week = getCurrentWeek(progress);
  const current = getWeekProgress(week, progress);
  const total = getOverallProgress(progress);
  const tasks = week.lessons.map(l => ({
    title: l.title, href: lessonHref(l), label: "Aula " + l.number,
    done: isLessonCompleted(progress,l.id)
  }));
  if (week.checkpoint) tasks.push({
    title: week.checkpoint.title, href: week.checkpoint.href ?? "/central/checkpoints",
    label: "Checkpoint", done: isCheckpointCompleted(progress,week.checkpoint.id)
  });

  return <div className="bg-creme">
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <section className="vale">
        <p className="flex items-center gap-2 text-sm font-semibold"><Compass size={19}/> {site.edition}</p>
        <h1 className="my-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Geografia que<br />faz sentido.</h1>
        <p className="max-w-md">Estude Geografia com o Prof. Luis e explore os desafios de cada semana com o Paco.</p>
        <Link href={getContinueHref(progress)} className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-[#ffb343] px-6 py-3 font-bold text-grafite hover:bg-[#ffc969]"><Play size={18} fill="currentColor"/>{total.done===total.total?"Revisar trilha":total.done?"Continuar estudando":"Começar a estudar"}</Link>
      </section>
      <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1.75fr_1fr]">
        <section>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-tight">Semana {String(week.number).padStart(2,"0")}</h2>
            <Link className="text-sm font-semibold text-roxo" href="/trilha">Ver trilha completa</Link>
          </div>
          <p className="mb-4 mt-1 text-cinza-texto">{week.title}</p>
          {tasks.map(({title,label,done,href},i)=>{
            const Icon=[Map,Layers,BookOpen,Flag][i] ?? Flag;
            return <Link key={href} href={href} className="pdv-card mb-3 flex items-center gap-4 p-4 hover:border-roxo">
              <span className={'rounded-2xl p-3 '+['bg-roxo-suave text-roxo','bg-verde-suave text-verde-escuro','bg-laranja-suave text-laranja-escuro','bg-creme text-roxo'][i]}><Icon/></span>
              <span><small className="block text-cinza-texto">{label}{done?' · Concluído':''}</small><strong className="block text-base leading-snug">{title}</strong></span>
            </Link>;
          })}
        </section>
        <aside className="space-y-5">
          <section className="pdv-card p-6">
            <h2 className="text-xl font-bold">Seu progresso</h2>
            <div className="mb-2 mt-4 flex justify-between text-sm"><span>{current.done} de {current.total} nesta semana</span><b>{current.percent}%</b></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-roxo-suave"><div className="h-full bg-roxo" style={{width:current.percent+'%'}}/></div>
            <p className="mt-3 text-sm text-cinza-texto">{total.done} de {total.total} atividades do curso</p>
          </section>
          <Link href="/reserva/paleogeografia" className="block rounded-card bg-[#103e39] p-6 text-white hover:bg-[#155149]">
            <span className="flex items-center gap-2 text-sm font-semibold text-[#aeefd6]"><Trees size={20}/> Reserva Geográfica</span>
            <strong className="mb-1 mt-2 block text-2xl">Vale dos Fósseis</strong>
            <span className="text-base">Investigue um crânio com o Paco e desbloqueie Domo, o paquicefalossauro.</span>
            <span className="mt-4 block font-bold text-[#ffbe60]">Jogar agora</span>
          </Link>
          <Link href="/perfil" className="block text-center text-base font-bold text-roxo">Meu álbum e aplicativo</Link>
          <Link href="/comece-aqui" className="block text-center text-base font-semibold text-roxo">Conheça o Método do Ponto</Link>
        </aside>
      </div>
    </div>
  </div>;
}
