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
  "1.3.1":{
    prompt:"Em uma pedreira, um bloco se fragmentou no local. Um mês depois, a chuva levou os grãos até uma vala. Que sequência ocorreu?",
    answers:["Intemperismo físico e depois remoção pela enxurrada","Sedimentação e depois alteração química","Transporte e depois fraturamento"],
    reasons:["Toda chuva dissolve os grãos.","A fragmentação ocorreu antes do deslocamento.","Os grãos nasceram no fundo da vala."],
    correct:[0,1],hints:["Onde estavam os fragmentos no primeiro mês?","Em que momento houve deslocamento?"],
    explanation:"A fragmentação local veio primeiro. Só depois a enxurrada removeu e transportou os grãos."
  },
  "1.3.2":{
    prompt:"Em duas parcelas iguais, o coletor registrou 500 g sem cobertura e 150 g com cobertura. Quanto a massa diminuiu em relação à parcela exposta?",
    answers:["30%","70%","350%"],reasons:["Dividi 150 por 500.","Usei 150 como referência.","Dividi a diferença de 350 g por 500 g."],
    correct:[1,2],hints:["Calcule a diferença antes da porcentagem.","Qual é a massa de referência?"],
    explanation:"A queda de 350 g corresponde a 70% dos 500 g iniciais. Os 30% representam a fração restante."
  },
  "1.3.3":{
    prompt:"Um setor a 620 m, desgastado pela erosão, está entre duas serras de 900 m e 1.050 m. Que forma os dados sugerem?",
    answers:["Depressão absoluta","Planície de acumulação","Depressão relativa"],
    reasons:["O setor está acima do mar e abaixo do entorno.","Toda área acima de 600 m é planalto.","A presença das serras comprova deposição."],
    correct:[2,0],hints:["Compare as três altitudes.","Escolha uma referência para o rebaixamento."],
    explanation:"O setor de 620 m é rebaixado em relação às serras. Uma depressão absoluta ficaria abaixo do nível do mar."
  },
  "1.2.1": {
    prompt:"Uma toca fóssil se formou entre duas erupções, há 82 e 76 milhões de anos. Qual conclusão os dados sustentam?",
    answers:["A toca tem exatamente 79 milhões de anos.","A toca é mais antiga que as duas erupções.","A toca tem entre 76 e 82 milhões de anos."],
    reasons:["A média das datas revela a idade exata.","As erupções delimitam o intervalo de formação da toca.","A profundidade indica quantos anos se passaram."],
    correct:[2,1],
    hints:["Qual evento ocorreu primeiro?","Uma data intermediária possível é uma data comprovada?"],
    explanation:"A toca se formou depois da erupção de 82 milhões de anos e antes da de 76 milhões. Não sabemos em que momento desse intervalo."
  },
  "1.2.2": {
    prompt:"Duas margens têm formas parecidas e rochas de aspecto semelhante. Uma faixa tem 300 milhões de anos e a outra, 80 milhões. O que fazer com a hipótese de que vieram de um mesmo depósito instantâneo?",
    answers:["Rejeitar essa correlação específica.","Confirmar a correlação pelo formato da costa.","Descartar qualquer conexão passada entre os continentes."],
    reasons:["O litoral manteve a forma original.","Rochas de mesma cor sempre têm a mesma origem.","As idades são incompatíveis com um único episódio de deposição."],
    correct:[0,2],
    hints:["Separe o teste de um depósito do teste da história continental.","Compare as datas antes de usar a semelhança visual."],
    explanation:"A diferença de 220 milhões de anos exclui um único episódio. Outras rochas e fósseis ainda podem indicar uma conexão continental."
  },
  "1.2.3": {
    prompt:"Após um tremor, houve danos em 24 de 600 prédios no Centro e 12 de 150 na Vila. Onde a proporção de danos foi maior?",
    answers:["Centro","Vila","Foi igual"],
    reasons:["A Vila teve 8% e o Centro, 4%.","Houve mais danos em números absolutos no Centro.","A Vila teve o dobro da magnitude."],
    correct:[1,0],
    hints:["Calcule a fração de prédios afetados em cada bairro.","Use o total de prédios de cada bairro como denominador."],
    explanation:"A Vila teve 8% de danos, o dobro dos 4% do Centro. Ainda faltam dados sobre as condições locais para explicar o contraste."
  },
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
