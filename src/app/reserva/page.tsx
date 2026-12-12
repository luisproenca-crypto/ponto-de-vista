"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import {questionLink} from "@/data/site";
const missions = [
  {
    "title": "Orientação no mapa",
    "note": "O norte está no alto do mapa. Nesse caso, o leste fica à direita, o oeste à esquerda e o sul embaixo. Combine duas direções para localizar um ponto na diagonal.",
    "question": "A torre fica acima e à direita da base. Em que direção Paco precisa seguir da base até a torre?",
    "choices": [
      "Noroeste",
      "Nordeste",
      "Sudeste"
    ],
    "correct": 1,
    "feedback": [
      "Você acertou o norte. Oeste fica à esquerda da base.",
      "Acima indica norte e à direita indica leste. Juntos, formam o nordeste.",
      "Você acertou o leste. Sul fica abaixo da base."
    ]
  },
  {
    "title": "Escala e distância",
    "note": "A escala 1:50.000 indica que cada centímetro no mapa equivale a 50.000 cm no terreno. Como 100.000 cm equivalem a 1 km, cada centímetro representa 0,5 km.",
    "question": "No mapa original, a distância em linha reta da base ao rio mede 4 cm. Qual é a distância real em linha reta?",
    "choices": [
      "200 m",
      "20 km",
      "2 km"
    ],
    "correct": 2,
    "feedback": [
      "4 × 50.000 resulta em 200.000 cm. Divida por 100 para obter metros.",
      "Um quilômetro tem 100.000 cm. Verifique a quantidade de zeros.",
      "4 × 0,5 km = 2 km. O trajeto por uma trilha sinuosa pode ser maior."
    ]
  },
  {
    "title": "Curvas de nível",
    "note": "Cada curva une pontos de mesma altitude. Em um mapa com intervalo vertical constante, curvas próximas indicam maior declividade. Em uma distância horizontal curta, a altitude varia muito.",
    "question": "As curvas variam de 100 em 100 metros e ficam mais próximas no lado B. Qual encosta tem maior declividade?",
    "choices": [
      "Encosta B",
      "Encosta A",
      "As duas são iguais"
    ],
    "correct": 0,
    "feedback": [
      "Na encosta B, o mesmo desnível ocorre em uma distância horizontal menor.",
      "Na encosta A, as curvas estão mais afastadas. A subida é mais gradual.",
      "O desnível é o mesmo, mas a distância horizontal muda entre as encostas."
    ]
  }
];
const key = "pdv-cartografia-v1";
export default function Reserva() {
  const [done,setDone] = useState<number[]>([]);
  const [index,setIndex] = useState(0);
  const [answer,setAnswer] = useState<number|null>(null);
  useEffect(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(key) || "[]");
      if(Array.isArray(saved)) {
        setDone(missions.map((_,i)=>i).filter(i=>saved.includes(i)));
        setIndex(Math.max(0,missions.findIndex((_,i)=>!saved.includes(i))));
      }
    } catch { /* O jogo continua mesmo sem armazenamento. */ }
  },[]);
  const m=missions[index];
  const ok=answer===m.correct;
  function choose(i:number){
    setAnswer(i);
    if(i===m.correct && !done.includes(index)){
      const updated=[...done,index];
      setDone(updated);
      try {localStorage.setItem(key,JSON.stringify(updated));} catch {}
    }
  }
  function open(i:number){setIndex(i);setAnswer(null)}
  return <div className="bg-creme px-4 py-10">
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between text-sm font-bold text-roxo"><span>Reserva Geográfica</span><span>{done.length} de 3 · {done.length*30} XP</span></div>
      <h1 className="my-3 text-3xl font-bold">Cartografia</h1>
      <div className="mb-5 flex flex-wrap gap-2">{missions.map((item,i)=><button key={i} aria-pressed={i===index} onClick={()=>open(i)} className={'rounded-xl px-4 py-3 text-sm font-semibold '+(i===index?'bg-roxo text-white':'bg-white text-roxo')}>{item.title}{done.includes(i)?' ✓':''}</button>)}</div>
      {done.length===3 && <div role="status" className="mb-5 rounded-card bg-verde-suave p-5"><strong>🦜 Luma chegou à reserva!</strong><p>A arara-canindé tem asas azuis e peito amarelo. Na natureza, ela procura cavidades nas árvores para fazer o ninho.</p></div>}
      <section className="pdv-card p-5 sm:p-8">
        <h2 className="mb-2 text-xl font-bold">{m.title}</h2>
        <p>{m.note}</p>
        <Image src={'/assets/paco/mapa'+index+'.svg'} unoptimized alt={['Norte para cima. A torre fica acima e à direita da base.','Barra com quatro intervalos iguais de meio quilômetro.','As curvas estão mais próximas em B.'][index]} width={360} height={165} className="mx-auto my-5 w-full max-w-md rounded-2xl bg-verde-suave"/>
        <p className="mb-3 font-semibold">{m.question}</p>
        {m.choices.map((c,i)=><button key={i} disabled={answer!==null} className={'mb-2 block w-full rounded-xl border p-3 text-left enabled:hover:border-roxo '+(answer===i?ok?'bg-verde-suave':'bg-laranja-suave':'bg-white')} onClick={()=>choose(i)}>{c}</button>)}
        <div aria-live="polite">{answer!==null && <div className="mt-4">
          <strong>{ok?'Resposta correta!':'Vamos rever?'}</strong> {m.feedback[answer]}
          <button className="mt-4 block rounded-xl bg-roxo px-5 py-3 font-semibold text-white" onClick={()=>open(ok?Math.max(0,missions.findIndex((_,i)=>!done.includes(i))):index)}>{ok?done.length===3?'Revisar missões':'Próxima missão':'Tentar novamente'}</button>
        </div>}</div>
      </section>
      <p className="my-4 text-sm">O progresso do jogo fica neste navegador, separado da trilha do curso.</p>
      <a className="font-semibold text-roxo" href={questionLink(m.title)}>Tirar dúvida por e-mail</a>
    </div>
  </div>
}
