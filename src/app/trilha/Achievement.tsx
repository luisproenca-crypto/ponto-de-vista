"use client";
import Link from "next/link";
import { companionFor, type Milestone } from "@/lib/rewards";
import { Discovery, useMotion } from "../reserva/LivingMap";
import s from "../professor/review.module.css";
import living from "../reserva/living.module.css";

export function Achievement({unit}:{unit:Milestone}) {
  const {moving}=useMotion();
  if (!unit.won) return null;
  const friend = companionFor(unit.reward ?? (unit.domo ? "Domo" : ""));
  return <section aria-label="Conquista do núcleo" className={moving ? living.live : undefined}>
    <div className={s.arrival} style={friend ? undefined : {background:"#103e37"}}>
      <div style={friend ? undefined : {maxWidth:"100%"}}>
        <small>✓ Núcleo concluído</small>
        <b>{unit.name}</b>
        <span>{unit.count} de {unit.total} aulas · {unit.xp} XP de estudo</span>
        {friend && <>
          <p className="mt-3">{friend.name} ({friend.species}) está no seu álbum.</p>
          <Link href={"/reserva/paleogeografia#"+friend.name.toLowerCase()}>Ver {friend.name} no Vale dos Fósseis →</Link>
        </>}
      </div>
      {friend && <div aria-hidden className={s.domo} style={{backgroundPosition:friend.position}}>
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
