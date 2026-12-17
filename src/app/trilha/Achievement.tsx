"use client";
import Link from "next/link";
import type { Milestone } from "@/lib/rewards";
import { Discovery, useMotion } from "../reserva/LivingMap";
import s from "../professor/review.module.css";
import living from "../reserva/living.module.css";

export function Achievement({unit}:{unit:Milestone}) {
  const {moving}=useMotion();
  if (!unit.won) return null;
  return <section aria-label="Conquista do núcleo" className={moving ? living.live : undefined}>
    <div className={s.arrival} style={unit.domo ? undefined : {background:"#103e37"}}>
      <div style={unit.domo ? undefined : {maxWidth:"100%"}}>
        <small>✓ Núcleo concluído</small>
        <b>{unit.name}</b>
        <span>{unit.count} de {unit.total} aulas · {unit.xp} XP de estudo</span>
        {unit.domo && <>
          <p className="mt-3">Domo, o paquicefalossauro, está no seu álbum.</p>
          <Link href="/reserva/paleogeografia#domo">Ver Domo no Vale dos Fósseis →</Link>
        </>}
      </div>
      {unit.domo && <div aria-hidden className={s.domo}>
        {moving && <Discovery/>}
      </div>}
    </div>
    <div className="mb-4 pb-3 text-sm text-grafite">
      {unit.next ? <Link className="font-bold text-roxo underline" href={"/trilha/"+unit.next.id}>
        Próxima aula · {unit.next.title} →
      </Link> : <Link className="font-bold text-roxo underline" href="/reserva">
        Explorar missões da Reserva →
      </Link>}
      <p className="mt-1">Refazer uma revisão pode melhorar sua nota. Cada aula rende XP uma única vez.</p>
    </div>
  </section>;
}
