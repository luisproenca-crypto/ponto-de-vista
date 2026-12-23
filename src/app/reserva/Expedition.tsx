"use client";
import { hasSeal, companions } from "@/lib/rewards";
import { Water, Discovery, useMotion } from "./LivingMap";
import styles from "./living.module.css";
import type { CSSProperties } from "react";
import {useExplorer} from "@/components/ExplorerProvider";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { paleoPlaces, paleoAnimals, paleoMissions } from "./paleo";
import Image from "next/image";
import { questionLink } from "@/data/site";
const observations = {
  island: [
    "Localize a barraca e a cachoeira. Com o norte no alto do mapa, a cachoeira fica a nordeste do acampamento.",
    "Trace uma linha reta da barraca até a margem oposta. Quanto o trajeto muda se a travessia só puder ser feita pela ponte?",
    "Siga a água da queda até o mar. O que a direção do escoamento revela sobre a diferença de altitude entre esses pontos?",
  ],
  valley: [
    "Imagine dois fósseis encontrados na mesma escavação. Por que registrar a camada de cada um ajuda a reconstruir a história do lugar?",
    "Observe a abertura sob a rocha. Que evidências você procuraria para investigar a ação da água e do vento na formação do arco?",
    "Acompanhe as curvas do rio. Em qual margem de uma curva você procuraria sinais de desgaste causado pela correnteza?",
    "Compare as faixas de cor no paredão. O que você precisaria investigar para saber se elas registram mudanças no ambiente?",
    "Compare o contorno da lagoa com o curso do rio. Onde você procuraria marcas de uma antiga margem durante uma seca?",
  ],
};
const cartography = [
  {
    title: "Orientação no mapa",
    note: "O norte está no alto do mapa. Nesse caso, o leste fica à direita, o oeste à esquerda e o sul embaixo. Combine duas direções para localizar um ponto na diagonal.",
    question:
      "A torre fica acima e à direita da base. Em que direção Paco precisa seguir da base até a torre?",
    choices: ["Noroeste", "Nordeste", "Sudeste"],
    correct: 1,
    feedback: [
      "Você acertou o norte. Oeste fica à esquerda da base.",
      "Acima indica norte e à direita indica leste. Juntos, formam o nordeste.",
      "Você acertou o leste. Sul fica abaixo da base.",
    ],
  },
  {
    title: "Escala e distância",
    note: "A escala 1:50.000 indica que cada centímetro no mapa equivale a 50.000 cm no terreno. Como 100.000 cm equivalem a 1 km, cada centímetro representa 0,5 km.",
    question:
      "No mapa original, a distância em linha reta da base ao rio mede 4 cm. Qual é a distância real em linha reta?",
    choices: ["200 m", "20 km", "2 km"],
    correct: 2,
    feedback: [
      "4 × 50.000 resulta em 200.000 cm. Divida por 100 para obter metros.",
      "Um quilômetro tem 100.000 cm. Verifique a quantidade de zeros.",
      "4 × 0,5 km = 2 km. O trajeto por uma trilha sinuosa pode ser maior.",
    ],
  },
  {
    title: "Curvas de nível",
    note: "Cada curva une pontos de mesma altitude. Em um mapa com intervalo vertical constante, curvas próximas indicam maior declividade. Em uma distância horizontal curta, a altitude varia muito.",
    question:
      "As curvas variam de 100 em 100 metros e ficam mais próximas no lado B. Qual encosta tem maior declividade?",
    choices: ["Encosta B", "Encosta A", "As duas são iguais"],
    correct: 0,
    feedback: [
      "Na encosta B, o mesmo desnível ocorre em uma distância horizontal menor.",
      "Na encosta A, as curvas estão mais afastadas. A subida é mais gradual.",
      "O desnível é o mesmo, mas a distância horizontal muda entre as encostas.",
    ],
  },
];

const island = [
  { name: "Acampamento", x: 21, y: 31 },
  { name: "Ponte do rio", x: 50, y: 65 },
  { name: "Cachoeira", x: 74, y: 20 },
];

export const original = [
  {
    name: "Paco",
    species: "Tiranossauro",
    x: 29,
    y: 55,
    info: "Sou o guia da ilha! Escolha um ponto numerado no mapa para encontrar outro dinossauro. No fim do Cretáceo, o Tyrannosaurus rex habitava o oeste da América do Norte.",
  },
  {
    name: "Jaci",
    species: "Tricerátops",
    x: 12,
    y: 56,
    info: "Conte os chifres de Jaci. Dois ficam acima dos olhos e um sobre o nariz. Esse herbívoro viveu no oeste da América do Norte no fim do Cretáceo, na mesma época do tiranossauro.",
  },
  {
    name: "Nilo",
    species: "Braquiossauro",
    x: 64,
    y: 62,
    info: "Observe o pescoço de Nilo. Ele permitia alcançar folhas no alto das árvores. Fósseis de braquiossauro foram encontrados em rochas do Jurássico Superior no oeste dos atuais Estados Unidos.",
  },
  {
    name: "Luma",
    species: "Estegossauro",
    x: 87,
    y: 34,
    info: "Veja as placas ósseas nas costas de Luma e os espinhos na ponta da cauda. O estegossauro viveu no Jurássico Superior, milhões de anos antes do tiranossauro.",
  },
];

export function Animal({ id, paleo }: { id: number; paleo: boolean }) {
  if (paleo)
    return (
      <span
        aria-hidden
        className="block aspect-square w-full"
        style={{
          backgroundImage: "url(/assets/paco/paleo.webp)",
          backgroundSize: "300% 200%",
          backgroundPosition:
            (id % 3) * 50 + "% " + (id > 2 ? "bottom" : "top"),
        }}
      />
    );

  return (
    <span
      aria-hidden
      className="block aspect-square w-full"
      style={{
        backgroundImage: "url(/assets/paco/dinos.webp)",
        backgroundSize: "200% 200%",
        backgroundPosition:
          (id % 2 ? "right" : "left") + " " + (id > 1 ? "bottom" : "top"),
      }}
    />
  );
}

export default function Expedition({ paleo }: { paleo: boolean }) {
  const {moving,control} = useMotion();
  const [celebrate,setCelebrate] = useState(false);
  const missions = paleo ? paleoMissions : cartography;
  const places = paleo ? paleoPlaces : island;
  const animals = paleo ? paleoAnimals : original;
  const {profile, study,xp, save, ready, status} = useExplorer();
  const offset = paleo ? 3 : 0;
  const done = missions.map((_,i)=>i).filter(i=>profile.wins[i+offset] !== undefined);
  const visibleAnimal=(i:number)=>i===0||done.includes(i-1)||(paleo&&hasSeal(study,i))
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [animal, setAnimal] = useState(0);
  const [fresh, setFresh] = useState(false);

  const quiz = useRef<HTMLDialogElement>(null);
  const entry = useRef<HTMLDialogElement>(null);
  const [spot, observe] = useState<number | null>(null);
  const album = animals.map((_,i)=>i).filter(visibleAnimal);
  const opened = useRef(false);
  const [arrival,arrive] = useState(0);
  const available = paleo ? album.join(",") : "";
  useEffect(() => {
    const target = companions.find(c => location.hash === "#"+c.name.toLowerCase());
    if (!ready || !target || opened.current || !available.split(",").includes(String(target.id))) return;
    opened.current = true;
    const frame = requestAnimationFrame(() => {
      arrive(1);
      setAnimal(target.id);
      entry.current?.showModal();
    });
    return () => { cancelAnimationFrame(frame); opened.current = false; };
  }, [ready, available]);
  const m = missions[index];
  const ok = answer === m.correct;
  const next = missions.findIndex((_, i) => !done.includes(i));
  const animalData = animals[animal];

  function choose(i: number) {
    setAnswer(i);
    if (i === m.correct && !done.includes(index)) {
      setFresh(true);
      save({...profile,wins:{...profile.wins,[index+offset]:Date.now()}});
    }
  }
  function openMission(i: number) {
    setIndex(i);
    setAnswer(null);
    setFresh(false);
    quiz.current?.showModal();
    quiz.current?.scrollTo(0, 0);
  }
  function inspect(id: number) {
    setCelebrate(fresh && !!quiz.current?.open && id === index + 1);
    quiz.current?.close();
    setAnimal(id);
    entry.current?.showModal();
    entry.current?.scrollTo(0,0);
  }
  function closeButton(target: typeof quiz) {
    return (
      <button
        className="rounded-full bg-creme px-4 py-2 text-sm font-bold"
        onClick={() => target.current?.close()}
      >
        Fechar
      </button>
    );
  }
  const dialogClass =
    "m-auto max-h-[90dvh] w-[94%] max-w-xl overflow-y-auto overscroll-contain rounded-3xl bg-white p-5 text-grafite shadow-xl backdrop:bg-[#102139]/70 sm:p-7";
  return (
    <div className={`min-h-[80vh] bg-creme px-4 py-7 sm:py-10 ${moving ? styles.live : ""}`}>
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-roxo">
              Reserva Geográfica
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {paleo ? "Vale dos Fósseis" : "Ilha da Cartografia"}
            </h1>
          </div>
          <div
            aria-live="polite"
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-cinza bg-white px-5 py-2 text-base font-bold"
          >
            <span>
              {done.length} de {missions.length} missões
            </span>
            <span className="border-l border-cinza pl-4 text-roxo">
              {xp} XP no total
            </span>
          </div>
        </div>
        <nav aria-label="Expedições" className="mb-5 flex flex-wrap gap-2">
          {["Cartografia", "Paleogeografia"].map((name, i) => (
            <Link
              key={name}
              href={i ? "/reserva/paleogeografia" : "/reserva"}
              aria-current={Boolean(i) === paleo ? "page" : undefined}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-roxo aria-[current=page]:bg-roxo aria-[current=page]:text-white"
            >
              {name}
            </Link>
          ))}
          <button className="rounded-full bg-white px-4 py-2 text-sm font-bold text-verde-escuro aria-pressed:bg-verde-escuro aria-pressed:text-white"
            aria-pressed={spot !== null} onClick={()=>observe(spot === null ? 0 : null)}>
            Explorar paisagem
          </button>
          {control}
        </nav>
        <div className="grid items-start gap-5 lg:grid-cols-[1.85fr_1fr]">
          <div>
          <section
            aria-label="Mapa interativo da reserva"
            className={`relative isolate aspect-[3/2] overflow-hidden rounded-3xl bg-verde-suave shadow-suave ${styles.scene}`}
          >
            <Image
              src={
                paleo
                  ? "/assets/paco/vale-fossil.webp"
                  : "/assets/paco/ilha.webp"
              }
              alt={
                paleo
                  ? "Vale com escavação, arco de pedra, rio, paredão e lagoa."
                  : "Ilha com acampamento a oeste, ponte ao sul e cachoeira a nordeste."
              }
              fill
              priority
              unoptimized
            />
            {moving && <span aria-hidden className={styles.light} />}
            {moving && <Water paleo={paleo} />}
            {places.map((p, i) => (
              <button
                key={p.name}
                onClick={() => spot === null ? openMission(i) : observe(i)}
                aria-pressed={spot === null ? undefined : spot === i}
                aria-label={spot !== null ? "Observar " + p.name :
                  p.name +
                  " — " +
                  missions[i].title +
                  (done.includes(i) ? ", concluída" : "")
                }
                style={{ left: p.x + "%", top: p.y + "%" }}
                className={
                  "absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white text-xl font-extrabold shadow-lg hover:scale-110 focus-visible:z-30 " +
                  (spot !== null ? spot === i ? "bg-[#ffb341] text-grafite" : "bg-[#123b34] text-white" : done.includes(i)
                    ? "bg-verde-escuro text-white"
                    : i === next
                      ? "bg-[#ffb341] text-grafite"
                      : "bg-roxo text-white")
                }
              >
                {spot !== null ? i+1 : done.includes(i) ? "✓" : i + 1}
              </button>
            ))}
            {animals.map((a, i) =>
              visibleAnimal(i) ? (
                <button
                  key={a.name}
                  aria-label={"Conhecer " + a.name}
                  style={{ left: a.x + "%", top: a.y + "%" }}
                  className="absolute w-[15%] min-w-11 -translate-x-1/2 -translate-y-1/2 rounded-full drop-shadow-[0_4px_3px_rgba(0,0,0,0.35)]"
                  onClick={() => inspect(i)}
                >
                  <span className={styles.actor} style={{
                    "--tempo": (9 + i * 1.3) + "s",
                    "--phase": (-1.8 - i * 3.17) + "s",
                    "--step": (paleo ? [8,-7,8,7,-6,-8] : [7,6,-7,-6])[i] + "%",
                    "--height": (paleo ? [-8,-9,-8,-6,-3,-9] : [-8,-4,-3,-4])[i] + "%",
                  } as CSSProperties}>
                    <Animal paleo={paleo} id={i} />
                  </span>
                </button>
              ) : null,
            )}
          </section>
          {spot !== null && (
            <aside className="mt-3 rounded-2xl bg-white p-5" aria-live="polite">
              <h2 className="font-bold text-verde-escuro">{spot+1} · {places[spot].name}</h2>
              <p className="my-2">{(paleo ? observations.valley : observations.island)[spot]}</p>
              <button className="py-2 font-bold text-roxo underline" onClick={()=>observe(null)}>Voltar às missões no mapa</button>
            </aside>
          )}
          </div>
          <section className="pdv-card p-5 sm:p-6">
            <h2 className="text-xl font-bold">
              {next === -1 ? "Expedição concluída!" : "Missões da expedição"}
            </h2>
            <p className="mb-4 mt-1 text-base text-cinza-texto">
              {next === -1
                ? "Todos os dinossauros chegaram! Toque em cada um para abrir sua ficha."
                : "Escolha um lugar no mapa ou na lista. Cada missão concluída traz um dinossauro para a reserva."}
            </p>
            {places.map((p, i) => (
              <button
                key={p.name}
                onClick={() => openMission(i)}
                className={
                  "mb-2 flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left hover:border-roxo " +
                  (i === next ? "border-roxo/40 bg-roxo-suave" : "border-cinza")
                }
              >
                <span
                  className={
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full font-bold " +
                    (done.includes(i)
                      ? "bg-verde-escuro text-white"
                      : i === next
                        ? "bg-[#ffb341]"
                        : "bg-roxo text-white")
                  }
                >
                  {done.includes(i) ? "✓" : i + 1}
                </span>
                <span>
                  <strong className="block text-base">{p.name}</strong>
                  <span className="block text-sm text-cinza-texto">
                    {missions[i].title}
                  </span>
                </span>
              </button>
            ))}
            <h3 className="mb-2 mt-5 text-base font-semibold">
              Dinossauros · {animals.filter((_,i)=>visibleAnimal(i)).length}/{animals.length}
            </h3>
            <div
              className={
                paleo ? "grid grid-cols-3 gap-2" : "grid grid-cols-4 gap-2"
              }
            >
              {animals.map((a, i) => {
                const found = visibleAnimal(i);
                return (
                  <button
                    key={i}
                    onClick={() => (found ? inspect(i) : openMission(i - 1))}
                    aria-label={found ? a.name : "Desbloquear na missão " + i}
                    className="text-sm font-semibold"
                  >
                    <span className="mb-1 mx-auto block max-w-16 rounded-2xl bg-creme p-1 hover:bg-roxo-suave">
                      {found ? (
                        <Animal paleo={paleo} id={i} />
                      ) : (
                        <span className="grid aspect-square place-items-center text-2xl text-cinza-texto">
                          ?
                        </span>
                      )}
                    </span>
                    {found ? a.name : "Nº " + i}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
        <p className="mt-5 text-sm text-cinza-texto">
          {status} · <Link className="font-bold text-roxo" href="/perfil">Ver perfil e álbum</Link>
        </p>
        <dialog
          ref={quiz}
          aria-labelledby="mission-title"
          className={dialogClass}
        >
          <div className="flex items-center justify-between gap-2">
            <b className="text-base text-roxo">{places[index].name}</b>
            {closeButton(quiz)}
          </div>
          <h2 id="mission-title" className="my-2 text-2xl font-bold">
            {m.title}
          </h2>
          <p className="text-base">{m.note}</p>
          {!paleo && (
            <Image
              src={"/assets/paco/mapa" + index + ".svg"}
              unoptimized
              alt={
                [
                  "Norte para cima. A torre fica acima e à direita da base.",
                  "Barra com quatro intervalos iguais de meio quilômetro.",
                  "As curvas estão mais próximas em B.",
                ][index]
              }
              width={360}
              height={165}
              className="mx-auto my-4 w-full max-w-xs rounded-2xl bg-verde-suave"
            />
          )}
          <p className="mb-3 font-semibold">{m.question}</p>
          {m.choices.map((c, i) => (
            <button
              key={i}
              disabled={!ready || answer !== null}
              className={
                "mb-2 block w-full rounded-xl border px-4 py-2 text-left enabled:hover:border-roxo " +
                (answer === i
                  ? ok
                    ? "bg-verde-suave"
                    : "bg-laranja-suave"
                  : "bg-white")
              }
              onClick={() => choose(i)}
            >
              {c}
            </button>
          ))}
          <div aria-live="polite">
            {answer !== null && (
              <div
                ref={(el) => {
                  if (el) el.scrollIntoView({ block: "nearest" });
                }}
                className="my-3 rounded-xl bg-creme p-4"
              >
                <strong>
                  {ok
                    ? fresh
                      ? paleo && hasSeal(study,index+1) ? "+30 XP pela missão de "+animals[index+1].name+"!" : "+30 XP! " +
                        animals[index + 1].name +
                        " chegou à reserva."
                      : "Resposta correta!"
                    : "Vamos rever?"}
                </strong>{" "}
                {m.feedback[answer]}
                <button
                  className="mt-3 block rounded-xl bg-roxo px-5 py-3 font-bold text-white"
                  onClick={() => (ok ? inspect(index + 1) : openMission(index))}
                >
                  {ok
                    ? "Conhecer " + animals[index + 1].name
                    : "Tentar novamente"}
                </button>
              </div>
            )}
          </div>
          <a
            className="text-sm font-semibold text-roxo"
            href={questionLink(m.title)}
          >
            Tirar dúvida por e-mail
          </a>
        </dialog>
        <dialog
          ref={entry}
          onClose={() => {setCelebrate(false);arrive(0);}}
          aria-labelledby="animal-title"
          className={dialogClass}
        >
          <div className="flex items-center justify-between">
            <b className="text-verde-escuro">Caderno de campo · {album.indexOf(animal)+1}/{album.length}</b>
            {closeButton(entry)}
          </div>
          {celebrate && <p role="status" className="mt-3 text-center font-bold text-verde-escuro">Missão concluída · +30 XP</p>}
          <div className={styles.habitat} data-valley={paleo}>
          <div key={animal+"-"+arrival} className={"relative mx-auto w-40 " + (moving && (celebrate || (arrival>0 && paleo && (animal===1 || animal===2 || animal===3))) ? styles.enter : "")}>
            {(celebrate || (arrival>0 && paleo && (animal===1 || animal===2 || animal===3))) && moving && <Discovery />}
            <Animal paleo={paleo} id={animal} />
          </div>
          </div>
          <h2 aria-live="polite" id="animal-title" className="my-3 text-center text-2xl font-bold">
            {animalData.name} · {animalData.species}
          </h2>
          {paleo && (animal===1 || animal===2 || animal===3) ? <>
            <p className="mb-3 text-center text-sm font-bold text-verde-escuro">
              {hasSeal(study,animal) ? "Selo de estudo · "+animalData.name : "Missão · "+places[animal-1].name}
              {moving && <button type="button" className="block mx-auto min-h-11 font-bold text-roxo underline" onClick={()=>arrive(n=>n+1)}>Rever chegada</button>}
            </p>
            {animal===3 ? <>
              <p><b>Espécie</b> · <i>Irritator challengeri</i></p>
              <p><b>Época</b> · Cretáceo Inferior</p>
              <p className="my-2"><b>Evidência fóssil.</b> O crânio de focinho alongado foi encontrado em rochas da Formação Romualdo, na Bacia do Araripe, no Brasil.</p>
              <p className="my-2"><b>Pergunta de campo.</b> Se o sedimento que envolveu o fóssil se depositou há milhões de anos, o que pode ter mudado no relevo desde então?</p>
            </> : animal===2 ? <>
              <p><b>Espécie</b> · <i>Staurikosaurus pricei</i></p>
              <p><b>Época</b> · Triássico Superior</p>
              <p><b>Local do achado</b> · Santa Maria, Rio Grande do Sul</p>
              <p className="my-2"><b>Evidência fóssil.</b> O esqueleto parcial documenta a presença desse dinossauro na região que hoje corresponde ao sul do Brasil.</p>
              <p className="my-2"><b>Reconstrução.</b> Na época, a região integrava a Pangeia. Para reconstruir a posição dos continentes, precisamos comparar rochas e fósseis de vários lugares.</p>
            </> : <><dl className="mb-3 grid grid-cols-1 gap-2 rounded-xl bg-creme p-4 text-sm sm:grid-cols-2">
              <div><dt className="font-bold">Gênero</dt><dd><i>Pachycephalosaurus</i></dd></div>
              <div><dt className="font-bold">Período</dt><dd>Cretáceo Superior</dd></div>
              <div><dt className="font-bold">Fósseis encontrados em</dt><dd>América do Norte</dd></div>
              <div><dt className="font-bold">Locomoção</dt><dd>Bípede</dd></div>
            </dl>
            <p><b>Evidência fóssil.</b> O crânio tem uma cúpula óssea espessa, cercada por saliências.</p>
            <p className="my-2"><b>Hipótese.</b> A cúpula pode ter sido usada em disputas. O formato do osso, sozinho, não revela o comportamento do animal.</p></>}
          </> : <p>{animalData.info}</p>}
          {"source" in animalData && typeof animalData.source === "string" && (
            <a
              href={animalData.source}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-bold text-roxo underline"
            >
              Consultar fonte científica
            </a>
          )}
          <p className="mt-3 text-sm text-cinza-texto">
            A reserva reúne dinossauros de épocas e lugares diferentes. As cores
            são ilustrativas.
          </p>
          {album.length > 1 && (
            <nav aria-label="Fichas desbloqueadas" className="mt-4 flex justify-between gap-2">
              {[-1,1].map(direction => {
                const id = album[(album.indexOf(animal)+direction+album.length)%album.length];
                return <button key={direction} onClick={()=>inspect(id)} className="rounded-xl bg-roxo-suave px-3 py-3 text-sm font-bold text-roxo">
                  {direction < 0 ? "← Anterior" : "Próxima →"}
                </button>;
              })}
            </nav>
          )}
          <button
            className="mt-5 rounded-xl bg-roxo px-5 py-3 font-bold text-white"
            onClick={() => entry.current?.close()}
          >
            Voltar ao mapa
          </button>
        </dialog>
      </div>
    </div>
  );
}
