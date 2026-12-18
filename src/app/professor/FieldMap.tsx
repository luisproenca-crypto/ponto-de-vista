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

function Layers() {
  const beds = [
    ["C · Topo", "C recobre a cinza de 100 milhões de anos. É a camada sedimentar mais recente da coluna.", "#f7dda6"],
    ["Cinza superior", "A erupção ocorreu há 100 milhões de anos. A pegada já existia quando as cinzas caíram.", "#d6dde3"],
    ["B · Pegada", "A marca registra atividade de um organismo. Procure as duas cinzas para descobrir os limites da idade da pegada.", "#f3b888"],
    ["Cinza inferior", "A erupção ocorreu há 110 milhões de anos. A pegada só se formou depois desse depósito.", "#d6dde3"],
    ["A · Base", "A já existia quando a primeira cinza caiu. É a mais antiga das três camadas sedimentares.", "#dbad79"],
  ];
  const [bed, select] = useState(-1);
  return <>
    <b>Toque nas camadas. Quais depósitos permitem estimar a idade da pegada?</b>
    <div className="grid overflow-hidden rounded-xl border border-amber-900">
      {beds.map(([name,,color],i)=><button type="button" key={name} aria-pressed={i===bed}
        onClick={()=>select(i)} className="min-h-12 border-b border-amber-900/30 font-bold focus-visible:z-10"
        style={{background:i===bed?"#5432a2":color,color:i===bed?"white":"#382419"}}>
        {i===bed?"✓ ":""}{name}
      </button>)}
    </div>
    <p role="status">{beds[bed]?.[1] ?? "Comece pela base e leia a sequência de baixo para cima."}</p>
  </>;
}

function Drift() {
  const [joined,join] = useState(false);
  const [rocks,show] = useState(false);
  const gap = joined ? 0 : 48;
  return <>
    <b>Que pistas se alinham quando aproximamos as margens?</b>
    <svg viewBox="0 0 400 208" role="img" aria-label={"Margens esquemáticas "+(joined?"unidas":"separadas")+" com "+(rocks?"faixas de rochas correlatas":"ocorrências de Mesosaurus")+" nos dois lados."} className="w-full rounded-xl bg-cyan-100">
      <g transform={`translate(${-gap} 0)`}>
        <path fill="#90cca4" stroke="#136451" d="M65 24H185L212 76 192 116 208 148 177 193H118L137 113 65 85Z"/>
        <text x="128" y="49" textAnchor="middle" fontSize="15">América</text><text x="128" y="66" textAnchor="middle" fontSize="15">do Sul</text>
        {rocks?<path d="M133 133L192 116" stroke="#94471c" strokeWidth="12"/>:<g fill="#5623b1"><circle cx="157" cy="96" r="6"/><circle cx="184" cy="92" r="6"/></g>}
      </g>
      <g transform={`translate(${gap} 0)`}>
        <path fill="#f1d78a" stroke="#805623" d="M185 24H314L339 83 280 114 244 193H177L208 148 192 116 212 76Z"/>
        <text x="261" y="57" textAnchor="middle" fontSize="16">África</text>
        {rocks?<path d="M192 116L281 90" stroke="#94471c" strokeWidth="12"/>:<g fill="#5623b1"><circle cx="225" cy="86" r="6"/><circle cx="254" cy="82" r="6"/></g>}
      </g>
    </svg>
    <small>Esquema sem escala ou posições reais. {rocks?"Faixas marrons · rochas de idade e composição compatíveis.":"Pontos roxos · fósseis de Mesosaurus."}</small>
    <div className={s.actions}>
      <button type="button" onClick={()=>join(!joined)}>{joined?"Separar margens":"Aproximar margens"}</button>
      <button type="button" onClick={()=>show(!rocks)}>{rocks?"Mostrar fósseis":"Mostrar rochas"}</button>
    </div>
    <p role="status">{joined ? rocks ? "As faixas formam uma sequência contínua. Compare essa pista geológica com a distribuição dos fósseis." : "As ocorrências ficam próximas. Investigue se as rochas também sustentam a hipótese de conexão." : "O Atlântico Sul separa hoje as duas margens. Teste uma configuração anterior à abertura do oceano."}</p>
  </>;
}

function Damage() {
  const [percent,set] = useState(false);
  return <>
    <b>Como o total de edifícios muda a leitura dos danos?</b>
    <div className={s.actions}>{["Edifícios danificados","Porcentagem"].map((label,i)=>
      <button key={label} type="button" aria-pressed={percent===Boolean(i)} onClick={()=>set(Boolean(i))}>{label}</button>)}</div>
    <div className="grid gap-3 rounded-xl bg-white p-4">
      {([["Alto",15,300],["Baixo",20,100]] as const).map(([name,n,total])=>{
        const value=percent ? n*100/total : n;
        return <div key={name}><b>{name} · {n} de {total}{percent?" · "+value+"%":""}</b>
          <div aria-hidden className="my-1 rounded-full bg-slate-100"><div className="h-5 rounded-full" style={{width:value*4+"%",background:name==="Alto"?"#07594b":"#5623b1"}}/></div>
        </div>;
      })}
      <small>Escala das barras · 0 a {percent?"25%":"25 edifícios"}</small>
    </div>
    <p role="status">{percent?"A proporção no Baixo é quatro vezes a do Alto. Que dados sobre o solo ou as construções ajudariam a explicar isso?":"O Baixo teve cinco edifícios danificados a mais. Compare os bairros a cada 100 edifícios."}</p>
  </>;
}

export function FieldMap({ code }: { code: Exclude<MapCode,"none"> }) {
  const hints = {
    "1.3.1":"O que muda quando a água desloca grãos para outro lugar?",
    "1.3.2":"Divida a diferença pela massa da parcela sem palhada.",
    "1.3.3":"Compare B com A e com a borda de 550 m. Em C, procure sinais de deposição.",
    "1.2.1":"Quanto maior o número de milhões de anos atrás, mais antigo é o evento.",
    "1.2.2":"Uma costa pode mudar com o nível do mar. Busque evidências independentes do formato das margens.",
    "1.2.3":"Divida o número de edifícios danificados pelo total do próprio bairro e multiplique por 100.",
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
      {code === "1.3.1" || code === "1.3.2" || code === "1.3.3" ? <Relief code={code}/> :
       code === "1.2.1" ? <Layers/> : code === "1.2.2" ? <Drift/> : code === "1.2.3" ? <Damage/> :
       code === "1.1.2" ? <Coordinates/> : <Comparison slope={code === "1.1.3"}/>}
      <details className={s.hint}><summary>Dica do Paco</summary><p>{hints[code]}</p></details>
    </div>
  </section>;
}

function Relief({code}:{code:"1.3.1"|"1.3.2"|"1.3.3"}) {
  const [index,choose]=useState(0);
  const soil=code==="1.3.1";
  const rain=code==="1.3.2";
  const labels=soil?["Trecho íngreme","Sopé"]:rain?["Massa coletada","Porcentagem restante"]:["Setor A","Setor B","Setor C"];
  const insights=soil?[
    "Trecho íngreme · 20 cm. Os sulcos mostram onde a enxurrada removeu material. A rocha alterada aparece logo abaixo do solo.",
    "Sopé · 60 cm. A faixa de sedimentos recentes sugere acúmulo. Como testar se ele continua após cada chuva?"
  ]:rain?[
    "As duas parcelas têm 10 m². Quanto sedimento deixou cada metro quadrado?",
    "Com palhada restou 25% da massa de referência. A redução foi de 75%. O que ainda precisamos medir para estimar quanto chegou ao lago?"
  ]:[
    "A · 800 m. Os vales cortam o topo de rochas sedimentares. O desgaste predominante indica planalto.",
    "B · 350 m. Entre A e a borda de 550 m, o terreno forma uma depressão relativa.",
    "C · 120 m. As cheias deixam sedimentos sobre a planície fluvial."
  ];
  return <>
    <strong>{soil?"Onde o solo é mais espesso?":rain?"Quanto mudou com a palhada?":"Que processos explicam cada setor?"}</strong>
    <div className="rounded-2xl border border-[#bfdacd] bg-white p-3">
      {rain ? ["Solo exposto","Com palhada"].map((name,i)=><div className="mb-3" key={name}>
        <b>{name} · {index?(i?"25%":"100%"):(i?"200 g":"800 g")}</b>
        <div className="mt-1 h-6 overflow-hidden rounded-md bg-[#e8f0ec]"><div className="h-full" style={{width:i?"25%":"100%",background:i?"#10604d":"#aa5426"}}/></div>
      </div>) : soil ? <>
        <div className="grid grid-cols-2 gap-3 text-center text-sm">
          {["Trecho íngreme","Sopé"].map((name,i)=><div key={name}>
            <b>{name}</b>
            <div className="mt-2 overflow-hidden rounded-xl border-t-4 border-[#529450]" style={{outline:i===index?"3px solid #5e34b3":"none"}}>
              <div className="grid place-items-center bg-[#854821] font-bold text-white" style={{height:i?132:44}}>{i?60:20} cm</div>
              <div className="grid place-items-center bg-[#f0ce92]" style={{height:i?52:140}}>Rocha alterada</div>
            </div>
          </div>)}
        </div>
        <small>Perfis alinhados pela superfície do solo · mesma escala vertical</small>
      </> : <svg viewBox="0 0 420 192" className="w-full" role="img" aria-label="A a 800 m desce até B a 350 m, sobe até a borda de 550 m e desce até a planície C a 120 m.">
        <rect width="420" height="192" rx="12" fill="#eaf8fa"/>
        <path d="M0 44H80L97 67 109 53 150 116H200L248 84 322 152.8H420V172H0Z" fill="#f2cc89" stroke="#905226" strokeWidth="2"/>
        <path d="M364 153h26q-13 24-26 0" fill="#228dac"/>
        {[[44,44,"A · 800 m"],[175,116,"B · 350 m"],[364,152.8,"C · 120 m"]].map(([x,y,label],i)=><g key={label}>
          <circle cx={x} cy={y} r={i===index?8:4} fill={i===index?"#582cac":"#114f42"}/>
          <text x={x} y={Number(y)-16} fontSize="16" fontWeight="bold" textAnchor="middle" fill="#133b34">{label}</text>
        </g>)}
        <text x="248" y="65" textAnchor="middle" fontSize="15">Borda · 550 m</text>
        <text x="12" y="188" fontSize="14">0 m · nível do mar</text>
      </svg>}
      <small className="block mt-2">Dados simulados{!rain && !soil && " · distâncias horizontais sem escala"}</small>
    </div>
    <div className={s.actions}>{labels.map((label,i)=><button type="button" key={label} aria-pressed={index===i} onClick={()=>choose(i)}>{label}</button>)}</div>
    <p role="status">{insights[index]}</p>
  </>;
}
