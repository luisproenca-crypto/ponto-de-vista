"use client";
import { Fragment, useRef, useState } from "react";
import Image from "next/image";
import { maps, type MapCode } from "./model";
import { Terrain, Diagram } from "./Terrain";
import s from "./field.module.css";

export function locate(stage: number, lat: number, lon: number) {
  const ok = stage === 0 ? lat === 22 && lon === 48 : stage === 1 && lat === 21 && lon === 46;
  return ok ? stage + 1 : stage;
}

function Coordinates() {
  const [stage, move] = useState(0);
  const [attempt, note] = useState("");
  const [direction, choose] = useState("");
  return <>
    <p className="font-semibold">{["Marque a base em 22° S, 48° O.", "Marque a torre em 21° S, 46° O.", "Da torre, em que direção você voltaria à base?"][stage]}</p>
    <div className={s.grid}>
      <svg aria-hidden="true" viewBox="0 0 480 300" preserveAspectRatio="none">
        <Terrain/>
        <path d="M80 0V300M240 0V300M400 0V300M0 50H480M0 150H480M0 250H480" stroke="#174841" strokeWidth="2" strokeDasharray="6 4"/>
        {stage === 2 && <path d="M400 150L80 250" stroke="#512b95" strokeWidth="6"/>}
      </svg>
      <b>↑ N</b>
      {[48,47,46].map(lon => <b key={lon}>{lon}° O</b>)}
      {[20,21,22].map(lat => <Fragment key={lat}>
        <b>{lat}° S</b>
        {[48,47,46].map(lon => {
          const mark = stage >= 1 && lat === 22 && lon === 48 ? "Base" :
            stage === 2 && lat === 21 && lon === 46 ? "Torre" : "";
          const point = lat + "° S, " + lon + "° O";
          return <button type="button" key={lon}
            aria-label={point + " " + mark} aria-pressed={!!mark} disabled={stage === 2}
            onClick={() => {
              const next = locate(stage,lat,lon);
              move(next);
              note(next === stage ? "Você marcou " + point + ". Confira a linha da latitude e a coluna da longitude." :
                next === 1 ? "Base localizada! Agora procure a torre." : "Torre localizada! Trace mentalmente a volta.");
            }}>{mark || "＋"}</button>;
        })}
      </Fragment>)}
    </div>
    <small>Grade esquemática, sem escala. A paisagem é ilustrativa.</small>
    {stage === 2 && <div className={s.actions}>{["Noroeste","Sudeste","Sudoeste"].map(d =>
      <button type="button" key={d} aria-pressed={direction===d} onClick={()=>{
        choose(d);
        note(d==="Sudoeste" ? "Isso! De 21° S para 22° S você vai para sul. De 46° O para 48° O, para oeste." : "Parta da torre. A base está abaixo e à esquerda. Tente outra direção.");
      }}>{d}</button>)}</div>}
    <p role="status">{attempt}</p>
    <button type="button" className={s.reset} onClick={() => { move(0); note(""); choose(""); }}>Limpar grade</button>
  </>;
}

function Comparison({ slope }: { slope: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, select] = useState(-1);
  const labels = slope ? ["Oeste", "Leste"] : ["Pela ponte", "Em linha reta"];
  const result = slope ? ["Oeste · 40 ÷ 400 × 100 = 10%. É a subida mais suave.", "Leste · 40 ÷ 100 × 100 = 40%. O mesmo desnível em menos espaço torna a subida mais íngreme."] :
    ["Pela ponte · 6 × 250 m = 1.500 m. São quatro lados para leste e dois para norte.", "Em linha reta · √(1.000² + 500²) ≈ 1.118 m. A reta corta o rio e subestima a caminhada em cerca de 382 m."];
  return <>
    <p className="font-semibold">{slope ? "Qual subida é mais suave entre as curvas de 100 e 140 m?" : "Quanto a caminhada pela ponte acrescenta à distância direta?"}</p>
    <div className={s.diagram}><Diagram slope={slope} choice={choice}/></div>
    <button type="button" className={s.reset} onClick={()=>dialog.current?.showModal()}>Ampliar mapa</button>
    <dialog className={s.zoom} ref={dialog} aria-label="Mapa ampliado">
      <button type="button" className={s.reset} onClick={()=>dialog.current?.close()}>Fechar</button>
      <div tabIndex={0}><Diagram slope={slope} choice={choice}/></div>
    </dialog>
    <div className={s.actions}>{labels.map((label,i) =>
      <button type="button" key={i} aria-pressed={choice===i} onClick={() => select(i)}>
        <span aria-hidden className={s.line} style={{borderStyle:i && !slope?"dashed":"solid"}}/>{label}
      </button>)}</div>
    <p role="status">{result[choice] ?? "Selecione cada opção para destacar o trecho e conferir o cálculo."}</p>
  </>;
}

export function FieldMap({ code }: { code: Exclude<MapCode,"none"> }) {
  const hints = {
    "1.1.1":"A barra de 500 m cobre dois quadrados. Conte quantos lados você percorre antes e depois da ponte.",
    "1.1.2":"Cruze a linha da latitude com a coluna da longitude. Aqui os graus aumentam para sul e para oeste.",
    "1.1.3":"As curvas têm intervalo de 20 m. Compare o espaço horizontal necessário para subir os mesmos 40 m.",
  };
  return <section className={s.lab}>
    <div className={s.banner}>
      <div><small>Explore com o Paco</small><h3>{maps[code]}</h3></div>
      <Image src="/assets/paco/paco-trilha.png" alt="" width={88} height={92}/>
    </div>
    <div className={s.body}>
      {code === "1.1.2" ? <Coordinates/> : <Comparison slope={code === "1.1.3"}/>}
      <details className={s.hint}><summary>Dica do Paco</summary><p>{hints[code]}</p></details>
    </div>
  </section>;
}
