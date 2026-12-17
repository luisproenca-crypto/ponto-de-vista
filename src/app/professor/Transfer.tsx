import { useId, useState } from "react";
import type { MapCode } from "./model";
import s from "./field.module.css";

type Topic = Exclude<MapCode,"none">;
type Case = {
  prompt:string;
  answers:string[];
  reasons:string[];
  correct:[number,number];
  hints:[string,string];
  explanation:string;
};

const cases:Record<Topic,Case> = {
  "1.1.1": {
    prompt:"Em outro mapa, a barra de 600 m cobre dois lados da quadrícula. Paco anda quatro lados para leste e dois para norte até chegar ao mirante pela única ponte. A distância direta é de 1.342 m. Quantos metros a mais ele anda?",
    answers:["158 m","458 m","1.800 m"],
    reasons:["A reta atravessa o rio onde não há ponte. É preciso somar os dois trechos e descontar a distância direta.",
      "A distância extra é o comprimento inteiro da caminhada.",
      "Cada lado da quadrícula continua valendo 250 m, mesmo com a nova barra."],
    correct:[1,0],
    hints:["Quantos metros vale metade da barra? Multiplique por seis antes de comparar.","Em que ponto Paco pode cruzar o rio?"],
    explanation:"Cada lado vale 600 ÷ 2 = 300 m. A caminhada pela ponte mede 6 × 300 = 1.800 m. A reta cruza o rio fora da ponte. O desvio acrescenta 1.800 − 1.342 = 458 m."
  },
  "1.1.2": {
    prompt:"Paco está na torre a 19° S, 44° O. A nova base fica a 20° S, 43° O. Com o norte no alto, em qual direção ele deve seguir para voltar à base?",
    answers:["Nordeste","Sudoeste","Sudeste"],
    reasons:["O valor da longitude diminui, então ele se afasta de Greenwich para oeste.",
      "Ele se afasta do Equador para sul e se aproxima de Greenwich para leste.",
      "A latitude aumenta em graus, então ele segue para norte."],
    correct:[2,1],
    hints:["Parta da torre. Localize primeiro a linha de 20° S e depois a coluna de 43° O.","No hemisfério sul, em que sentido os valores se afastam de zero? E a oeste de Greenwich?"],
    explanation:"De 19° S para 20° S, Paco segue para sul. De 44° O para 43° O, segue para leste. A base está a sudeste da torre."
  },
  "1.1.3": {
    prompt:"Duas trilhas sobem de 180 m a 240 m de altitude. A distância horizontal é de 500 m na trilha da mata e 750 m na trilha do lago. Qual tem a menor declividade média e quanto ela mede?",
    answers:["Lago, 8%","Mata, 12%","Lago, 32%"],
    reasons:["A altitude final deve ser dividida pela distância horizontal.",
      "A trilha mais curta sempre exige uma subida mais suave.",
      "O mesmo ganho de altitude se distribui por uma distância horizontal maior."],
    correct:[0,2],
    hints:["Subtraia as altitudes e divida o resultado pela distância horizontal de cada trilha. Multiplique por 100.","Imagine duas rampas de mesma altura. Qual precisa de maior inclinação para vencer o desnível?"],
    explanation:"O desnível é de 60 m. Na mata, 60 ÷ 500 × 100 = 12%. No lago, 60 ÷ 750 × 100 = 8%. A subida do lago é mais suave em média, embora possa ter trechos íngremes."
  }
};

export function Transfer({map,disabled}:{map:Topic;disabled:boolean}) {
  const id=useId();
  const [answer,choose]=useState(-1);
  const [reason,justify]=useState(-1);
  const [checked,check]=useState(false);
  const item=cases[map];
  const [a,b]=item.correct;
  const right=answer===a && reason===b;
  function options(values:string[],group:string,value:number,set:(index:number)=>void) {
    return values.map((line,index)=><label key={line}>
      <input type="radio" name={id+group} checked={value===index}
        style={{flex:"none",width:19,height:19,accentColor:"#5937ab"}}
        onChange={()=>{set(index);check(false);}}/>
      {line}
    </label>);
  }
  return <fieldset className={s.reflect} disabled={disabled}>
    <legend>Desafio do Paco · Outra situação</legend>
    <small>Opcional · sem XP · suas escolhas ficam só nesta tela.</small>
    <strong>{item.prompt}</strong>
    {options(item.answers,"answer",answer,choose)}
    <strong>Qual é a justificativa?</strong>
    {options(item.reasons,"reason",reason,justify)}
    <button type="button" disabled={answer<0 || reason<0 || checked}
      data-saved={checked && right} onClick={()=>check(true)}>
      {checked ? (right ? "✓ Desafio concluído" : "Altere sua escolha para tentar de novo") : "Conferir resposta e justificativa"}
    </button>
    <div role="status">{checked && (right ? item.explanation :
      answer!==a ? item.hints[0] : "Resultado correto. Revise a justificativa. "+item.hints[1])}</div>
  </fieldset>;
}
