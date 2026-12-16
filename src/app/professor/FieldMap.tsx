"use client";
import { Fragment, useState } from "react";
import { maps, type MapCode } from "./model";

const button = "rounded-xl bg-white px-3 py-2 font-bold text-roxo border border-purple-200 min-h-11 aria-pressed:bg-roxo aria-pressed:text-white";
export function locate(stage: number, lat: number, lon: number) {
  const ok = stage === 0 ? lat === 22 && lon === 48 : lat === 21 && lon === 46;
  return ok ? stage + 1 : stage;
}
function Coordinates() {
  const [stage, move] = useState(0);
  const [attempt, note] = useState("");
  return <>
    <p>{["Marque a base em 22° S, 48° O.", "Agora marque a torre em 21° S, 46° O.", "Em que direção fica a base vista da torre?"][stage]}</p>
    <div className="mx-auto grid max-w-md grid-cols-4 items-center gap-1 text-center text-sm">
      <b>↑ N</b>
      {[48,47,46].map(lon => <b key={lon}>{lon}° O</b>)}
      {[20,21,22].map(lat => <Fragment key={lat}>
        <b>{lat}° S</b>
        {[48,47,46].map(lon => {
          const mark = stage >= 1 && lat === 22 && lon === 48 ? "Base" :
            stage === 2 && lat === 21 && lon === 46 ? "Torre" : "";
          const point = lat + "° S, " + lon + "° O";
          return <button type="button" className={button + " px-1"} key={lon}
            aria-label={point + " " + mark} aria-pressed={!!mark} disabled={stage === 2}
            onClick={() => {
              const next = locate(stage,lat,lon);
              move(next);
              note(next === stage ? "Você marcou " + point + ". Confira a linha da latitude e a coluna da longitude." :
                next === 1 ? "Base localizada! Marque a torre em 21° S, 46° O." :
                "Torre localizada! Pense no caminho de volta antes de abrir a dica.");
            }}>{mark || "＋"}</button>;
        })}
      </Fragment>)}
    </div>
    <p role="status">{attempt}</p>
    <details><summary className="cursor-pointer font-bold text-roxo">Dica do Paco</summary>
      {stage === 2 ? "Da torre para a base, siga para sul e oeste. A base fica a sudoeste." :
      "No hemisfério sul, a latitude aumenta para baixo nesta grade. As longitudes a oeste aumentam para a esquerda."}
    </details>
    <button type="button" className={button} onClick={() => { move(0); note(""); }}>Limpar grade</button>
  </>;
}

function Comparison({ slope }: { slope: boolean }) {
  const [choice, select] = useState(-1);
  const labels = slope ? ["Oeste", "Leste"] : ["Pela ponte", "Em linha reta"];
  const result = slope ? ["40 ÷ 400 × 100 = 10%. A subida oeste é mais suave.", "40 ÷ 100 × 100 = 40%. A subida leste é mais íngreme."] :
    ["Seis lados de 250 m totalizam 1.500 m.", "A diagonal mede cerca de 1.118 m. Ela encurta o trajeto em cerca de 382 m, mas não passa pela ponte."];
  return <>
    <p>{slope ? "Compare as duas subidas de 100 a 140 m. Qual é menos íngreme?" : "Compare o caminho pela ponte com a distância direta até o mirante."}</p>
    <svg viewBox="0 0 420 215" className="mx-auto w-full max-w-lg rounded-xl bg-white" role="img"
      aria-label={slope ? "Curvas de 100, 120 e 140 metros. Entre a primeira e a última há 400 metros a oeste e 100 metros a leste." : "Da base até a ponte são quatro quadrículas a leste. Da ponte ao mirante são duas ao norte. Cada lado mede 250 metros."}
      fontSize="16" fill="#153c36" textAnchor="middle">
      <text x="24" y="24">↑ N</text>
      {slope ? <>
        {[0,1,2].map(i => <ellipse key={i} cx={210+i*30} cy="100" rx={190-i*50} ry={90-i*22} fill="#daf1e5" stroke="#146456" strokeWidth="2"/>)}
        {[100,120,140].map((h,i) => <text key={h} x={210+i*30} y={27+i*22}>{h} m</text>)}
        <path d="M20 100H180" stroke={choice === 0 ? "#542fb0" : "#475569"} strokeWidth={choice === 0 ? 7 : 3}/>
        <path d="M400 100H360" stroke={choice === 1 ? "#542fb0" : "#475569"} strokeWidth={choice === 1 ? 7 : 3}/>
        <text x="98" y="207">Oeste · 400 m</text><text x="344" y="207">Leste · 100 m</text>
      </> : <>
        {[90,150,210,270,330].map(x => <path key={x} d={`M${x} 34v120`} stroke="#9aafaa"/>)}
        {[34,94,154].map(y => <path key={y} d={`M90 ${y}h240`} stroke="#9aafaa"/>)}
        <path d="M90 154H330V34" fill="none" stroke="#146456" strokeWidth={choice===0 ? 8 : 4}/>
        <path d="M90 154L330 34" stroke="#5936b4" strokeWidth={choice===1 ? 6 : 3} strokeDasharray="8 5"/>
        <text x="56" y="159">Base</text><text x="330" y="24">Mirante</text><text x="368" y="159">Ponte</text>
        <path d="M90 185v8h120v-8" stroke="currentColor" fill="none" strokeWidth="3"/><text x="249" y="196">500 m</text>
      </>}
    </svg>
    <div className="flex flex-wrap gap-2">{labels.map((label,i) =>
      <button type="button" key={i} className={button} aria-pressed={choice===i} onClick={() => select(i)}>{label}</button>)}</div>
    <p role="status">{result[choice]}</p>
  </>;
}

export function FieldMap({ code }: { code: Exclude<MapCode,"none"> }) {
  return <section className="mx-auto max-w-[68ch] space-y-3 rounded-2xl bg-verde-suave p-4">
    <h3 className="font-bold text-verde-escuro">Explore com o Paco · {maps[code]}</h3>
    {code === "1.1.2" ? <Coordinates/> : <Comparison slope={code === "1.1.3"}/>}
  </section>;
}
