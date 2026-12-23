const trees = [[14,119,1.2],[37,144,1],[70,101,.8],[74,26,1],[105,43,.7],[125,19,.85],
  [154,37,1],[16,262,1.3],[47,280,1],[74,257,.9],[428,106,.9],[461,89,1.4],[456,145,.8],
  [323,250,.9],[344,278,1.3],[296,282,1],[396,291,.8],[203,98,.65],[233,181,.8],[257,191,.55]];
export function Terrain({hill = false}: {hill?: boolean}) {
  const river = "M195 -12 C190 60 300 53 285 107 S350 163 380 210 S472 219 488 271";
  return <>
    <rect width="480" height="300" fill="#faf3d6"/>
    <path fill="#c9e7b9" d="M0 230Q85 222 84 152T190 81Q266 24 292 6L489 3V310H0Z"/>
    <path fill="#a8d7aa" d="M0 0H139Q186 45 92 62T68 141Q59 167 0 180ZM480 35Q411 41 411 101T480 184ZM190 300Q328 186 358 242T480 267V300Z"/>
    {!hill && <>
      <path d={river} fill="none" stroke="#fffbdf" strokeWidth="34"/>
      <path d={river} fill="none" stroke="#64c4d2" strokeWidth="26"/>
      <path d={river} fill="none" stroke="#bef4ee" strokeWidth="3" strokeDasharray="16 12"/>
    </>}
    {trees.map(([x,y,k],i) => <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse rx="15" ry="6" fill="#387357" opacity=".2"/>
      <path stroke="#755735" strokeWidth="4" d="M0 0V-12"/>
      <path fill="#24765a" d="M-12 -14Q-11 -32 0 -32T13 -14Q11 -4 0 -5T-12 -14"/>
      <ellipse cx="-3" cy="-21" rx="8" ry="10" fill={i%2 ? "#69b550" : "#81c96a"}/>
    </g>)}
  </>;
}

export function Diagram({slope, choice}: {slope:boolean; choice:number}) {
  const colors = ["#07594b","#5623b1"];
  const weight = (i:number) => choice === i ? 9 : 5;
  const dim = (i:number) => choice === 1-i ? .4 : 1;
  return <svg viewBox="0 0 480 300" width="100%" role="img"
    aria-label={slope ? "Curvas de 100, 120 e 140 m. Entre os extremos há 400 m horizontais a oeste e 100 m a leste." :
    "Da base, quatro lados de quadrícula a leste até a ponte e dois ao norte até o mirante. Cada lado mede 250 m. A reta tracejada evita a ponte."}
    fontSize="21" fontWeight="bold" fontFamily="sans-serif" fill="#143d36" textAnchor="middle">
    <Terrain hill={slope}/>
    <g transform="translate(34 41)">
      <circle r="28" fill="white"/><text y="-4" fontSize="17">N</text>
      <path d="M0 -2L-9 19L0 14L9 19Z"/><path d="M0 -2V14L9 19Z" fill="#f5a433"/>
    </g>
    {slope ? <>
      {[0,1,2].map(i => <ellipse key={i} cx={240+i*30} cy="140" rx={200-i*50} ry={117-i*30}
        fill={["#f5e6af","#ecc379","#e6a15a"][i]} stroke="#844520" strokeWidth="2.5"/>)}
      {[100,120,140].map((h,i) => <g key={h} transform={`translate(${240+i*30} ${24+i*30})`}>
        <rect x="-38" y="-13" width="76" height="26" rx="8" fill="#fffbec"/>
        <text y="7" fontSize="19">{h} m</text></g>)}
      {["M40 140H200","M440 140H400"].map((d,i) =>
        <path key={d} d={d} stroke={colors[i]} strokeWidth={weight(i)} opacity={dim(i)}/>)}
      <path d="M82 148V187" stroke="#07594b" strokeWidth="2"/>
      <rect x="40" y="183" width="156" height="33" rx="10" fill="#fffbec"/>
      <text x="118" y="206" fontSize="19">Oeste · 400 m</text>
      <path d="M420 148V199H372" stroke="#5623b1" strokeWidth="2" fill="none"/>
      <rect x="262" y="183" width="148" height="33" rx="10" fill="#fffbec"/>
      <text x="336" y="206" fontSize="19">Leste · 100 m</text>
      <path d="M272 158L302 112L316 133L326 124L350 158Z" fill="#91522e"/>
      <path d="M289 132L302 112L315 132L304 128L299 135Z" fill="#fff8e2"/>
    </> : <>
      <g stroke="#16433d" opacity=".43" strokeWidth="1.5">
        {[100,170,240,310,380].map(x => <path key={x} d={`M${x} 70v140`}/>)}
        {[70,140,210].map(y => <path key={y} d={`M100 ${y}h280`}/>)}
      </g>
      <path d="M349 210H380V179" stroke="#754525" strokeWidth="25" fill="none"/>
      <path d="M349 210H380V179" stroke="#f3bf6f" strokeWidth="20" strokeDasharray="7 2" fill="none"/>
      {["M100 210H380V70","M100 210L380 70"].map((d,i) => <g key={d} opacity={dim(i)}>
        <path d={d} fill="none" stroke="#fff9df" strokeWidth={weight(i)+3} strokeDasharray={i?"11 7":undefined}/>
        <path d={d} fill="none" stroke={colors[i]} strokeWidth={weight(i)} strokeDasharray={i?"11 7":undefined}/>
      </g>)}
      <path d="M55 204L75 165L97 204Z" fill="#f7a32c" stroke="#93451e" strokeWidth="2"/>
      <path d="M65 204L75 184L83 204Z" fill="#653d22"/>
      <path d="M370 66L375 39H385L390 66M367 40H393" stroke="#704021" strokeWidth="5" fill="none"/>
      <path d="M362 37L380 22L398 37Z" fill="#c4562b"/>
      {[[100,210],[380,210],[380,70]].map(([x,y]) => <circle key={x+y} cx={x} cy={y} r="7" fill="#ffb334" stroke="#163934" strokeWidth="3"/>)}
      {["Base","Ponte","Mirante"].map((name,i) => <g key={name} transform={`translate(${[95,391,303][i]} ${[236,236,43][i]})`}>
        <rect x="-49" y="-15" width="98" height="30" rx="9" fill="#fffdf4"/>
        <text y="7">{name}</text></g>)}
    </>}
    <rect x="111" y="262" width="258" height="34" rx="12" fill="#fffdf4"/>
    <path d={slope?"M150 272v10h80v-10":"M125 272v10h140v-10"} stroke="#142e30" strokeWidth="4" fill="none"/>
    <text x="312" y="287" fontSize="20">{slope?"200 m":"500 m"}</text>
  </svg>;
}
