import { useEffect, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./living.module.css";

const preference = "pontogeo-reserva-pausada";

export function useMotion() {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    try {
      setPaused(localStorage.getItem(preference) === "1");
    } catch { /* A pausa também funciona sem armazenamento. */ }
    return () => media.removeEventListener("change", sync);
  }, []);

  const moving = !paused && !reduced;
  function toggle() {
    setPaused(!paused);
    try {
      localStorage.setItem(preference, paused ? "0" : "1");
    } catch { /* Preferência válida somente nesta tela. */ }
  }
  const control = (
    <button type="button" onClick={toggle} disabled={reduced}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-grafite hover:bg-roxo-suave disabled:bg-transparent">
      {moving ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      {reduced ? "Movimento reduzido no dispositivo" : moving ? "Pausar animações" : "Ativar animações"}
    </button>
  );
  return {moving, control};
}

// Posições em porcentagem no enquadramento 3:2 de cada paisagem.
const lagoon = [[49,84],[72,37],[54,50],[18,91],[89,85]];
const canyon = [[34,52],[52,54],[82,89],[35,83],[94,73]];

export function Water({paleo}:{paleo:boolean}) {
  const [ripple, setRipple] = useState<{i:number;seq:number}|null>(null);
  return <div className="pointer-events-none absolute inset-0" aria-hidden>
    {(paleo ? canyon : lagoon).map(([x,y],i)=>
      <span key={i} className={styles.water}
        style={{left:x+"%",top:y+"%",animationDelay: -i*1.7+"s"}}
        onPointerDown={()=>setRipple(prev=>({i,seq:(prev?.seq ?? 0)+1}))}>
        {ripple?.i===i && <i key={ripple.seq} className={styles.splash}/>}
      </span>
    )}
  </div>;
}

export function Discovery(){
  return <span aria-hidden className={styles.burst}>
    {Array.from({length:12},(_,i)=>
      <i key={i} style={{"--angle":i*30+"deg","--radius":(i%2?105:88)+"px"} as CSSProperties}/>
    )}
  </span>;
}
