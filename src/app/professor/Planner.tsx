"use client";
import { useState } from "react";
import { maps, defaults, empty, tracks, type Item } from "./model";
import { companionFor, unitName } from "@/lib/rewards";
import type syllabus from "./bimestre.json";

export type Syllabus = typeof syllabus;
type Entry = Syllabus["plan"][number];

const guidance: Record<string,string> = {
  "1.1.1":"Conte seis lados de 250 m no percurso. Para a reta, use os catetos de 1.000 m e 500 m. A diferença de cerca de 382 m corresponde ao desvio para cruzar o rio.",
  "1.1.2":"A base está em 22° S, 48° O. Os dois valores aumentam na volta, afastando Paco do Equador e de Greenwich. Por isso, a base fica a sudoeste da torre.",
  "1.1.3":"O desnível é de 40 m nas duas rotas. Divida 40 por 400 a oeste e por 100 a leste e multiplique por 100. No croqui, mantenha a mesma escala para os dois trechos.",
  "1.2.1":"Na coluna A–B–C, a pegada está acima das cinzas mais antigas e abaixo das mais recentes. As duas camadas delimitam o intervalo em que a marca se formou.",
  "1.2.2":"Compare a distribuição do Mesosaurus nas duas margens e o alinhamento das formações rochosas. O nível do mar pode deslocar a linha de costa sem mover um continente.",
  "1.2.3":"Divida 15 por 300 e 20 por 100. A proporção de edifícios danificados no Baixo é quatro vezes a do Alto. Compare construções semelhantes nos dois bairros para investigar a influência do terreno.",
  "1.3.1":"Para testar a hipótese, monitore coletores de sedimentos e réguas de referência no alto e no sopé antes e depois de várias chuvas. Registre remoção no alto e deposição no sopé e compare cobertura, declividade, drenagem e perfis. A ocorrência conjunta dos processos reforça a hipótese, sem excluir outros fatores pedogenéticos.",
  "1.3.2":"Para investigar a origem, compare a carga de sedimentos (concentração e vazão) a montante e a jusante da entrada da trilha em várias chuvas; registre tributários e erosão das margens. Uma diferença recorrente compatível com a contribuição da trilha reforça a hipótese, sem provar exclusividade. Parte do sedimento pode ficar retida antes de chegar ao lago.",
  "1.3.3":"A Chapada do Araripe exemplifica a distinção entre estrutura e forma: arenitos da bacia podem sustentar um topo elevado, enquanto a erosão entalha o entorno. Altitude isolada não define a classe geomorfológica. Aceite um croqui coerente sem escala horizontal, pois o enunciado não fornece distâncias e não permite calcular declividades.",
  "2.1.1":"Em Aurora, divida 120.000 por 600. Em Cedro, divida 90.000 por 150. O maior círculo fica em Aurora e a cor de maior densidade em Cedro, onde a área é bem menor.",
  "2.1.2":"Subtraia 700 mortes de 1.600 nascimentos e 450 saídas de 250 entradas. A migração reduziu o crescimento. A população final é de 100.700 pessoas.",
  "2.1.3":"Multiplique 50.000 por 0,20 e 120.000 por 0,12. Mesmo com percentual menor, B tem mais pessoas nessa faixa. Verifique quantas vagas já existem em cada município.",
  "2.2.1":"A seta de entrada representa 800 pessoas e a de saída, 500. Use outra cor para as 300 pessoas que voltam diariamente à própria residência.",
  "2.2.2":"Marque a troca de cidade e, depois, a travessia da fronteira. O pedido de proteção ocorre na segunda etapa. Seria preciso consultar a decisão para conhecer seu resultado.",
  "2.2.3":"Trace a seta do interior à capital. A seca pode reduzir a oferta de trabalho. Como 60 das 100 pessoas recorreram a parentes, uma ação possível é divulgar serviços de moradia também por redes familiares.",
  "3.1.1":"Desenhe o algodão saindo de A para a costura em B. A marca sediada em C pode contratar outra fábrica, reduzindo encomendas em B. A sede da marca não determina o destino físico da camiseta.",
  "3.1.2":"As barras mostram 20, 50 − 20 e 100 − 50 reais. A soma é R$ 100. Parte do valor adicionado remunera o trabalho, o que impede tratá-lo todo como lucro.",
  "3.1.3":"Some o frete em cada opção. Em B, a tarifa acrescenta R$ 18 aos R$ 90 da oferta. Ao retirá-la, B passa de R$ 5 mais cara a R$ 13 mais barata que A.",
  "3.2.1":"Use uma linha para o limite entre os Estados e uma cor para a comunidade que ocupa ilhas dos dois lados. A eleição altera quem dirige um Estado durante o mandato.",
  "3.2.2":"Marque o leito de 1990 e o de 2020 e destaque as lavouras entre ambos. Para avaliar a disputa, verifique se o acordo fixa o traçado antigo ou acompanha mudanças no rio.",
  "3.2.3":"Compare o aumento de 300 caminhões com os 400 iniciais e a queda de 800 pedestres com os 2.000 iniciais. Investigue os horários e a demanda antes de explicar a diferença.",
};

export function template(p: Entry) {
  const item = empty("aula");
  item.title = p.title;
  item.body.text = p.text;
  item.body.solution = [p.key, guidance[p.code]].filter(Boolean).join("\n\n");
  if (Object.hasOwn(maps,p.code)) item.body.map = p.code as keyof typeof maps;
  item.body.questions = structuredClone(p.questions);
  item.body.lesson = {
    ...defaults, track: p.track, unit: p.unit, order: p.order,
    bncc: p.bncc, goal: p.goal, minutes: 22,
    pdf: p.code === "1.1.1" ? "/aulas/escala.pdf" : "",
    reward: p.guide === "Suri" && !p.code.startsWith("1.2.") ? "" : companionFor(p.guide)?.name ?? "",
  };
  return item;
}

export function matches(item: Item, p: Entry) {
  const l = item.body.lesson;
  return item.kind === "aula" && l && l.track === p.track &&
    unitName(l) === p.unit && l.order === p.order;
}

export function Planner({ data, rows, open }: {
  data: Syllabus; rows: Item[]; open: (item: Item) => void;
}) {
  const [track, setTrack] = useState(tracks[0]);
  const reuse = track === "Vestibulares";
  const slots = reuse ? data.vest : data.plan.filter(p => p.track === track);
  return (
    <details className="my-4 rounded-2xl bg-[#f6f5fe] p-4">
      <summary className="cursor-pointer font-bold text-roxo">Matriz 2027 · 1º bimestre</summary>
      <label>Trilha do planejamento
        <select value={track} onChange={e => setTrack(e.target.value)}>
          {tracks.slice(0, 4).map(t => <option key={t}>{t}</option>)}
        </select>
      </label>
      <p className="text-sm">{reuse
        ? "Curadoria do professor. Cada referência abre a aula da série original. A atividade de Vestibulares fica neste planejamento."
        : "Os modelos incluem texto e cinco questões. Revise a duração prevista e inclua o vídeo antes de publicar. Abrir um modelo não salva alterações."}</p>
      {slots.map(slot => {
        const p = data.plan.find(a => a.code === slot.code)!;
        const found = rows.filter(r => matches(r, p));
        const active = found.filter(r => r.state !== "archive");
        return (
          <div key={slot.code} className="my-3 rounded-xl bg-white p-4">
            <p className="text-sm font-bold text-verde-escuro">Semana {slot.week} · {slot.unit} · {slot.bncc}</p>
            <h3 className="my-1 font-bold">{p.code} · {p.title}</h3>
            <p>{"task" in slot ? slot.task : slot.goal}</p>
            <details className="my-2">
              <summary className="cursor-pointer text-roxo">Orientação para o professor</summary>
              <p>{slot.key}</p>
              {!reuse && p.finalTask && <p>Fechamento · {p.finalTask}</p>}
              <p>Guia previsto · {slot.guide}. O selo automático está disponível para Domo, Suri e Iri.</p>
            </details>
            {active.length > 1 && <p>Há mais de uma aula nesta posição. Confira os registros antes de publicar.</p>}
            {active.map(item => (
              <button type="button" key={item.id} onClick={() => open(item)}>
                {item.state === "draft" ? "Editar rascunho" :
                  (item.body.lesson?.release || 0) > Date.now() ? "Editar agendamento" : "Editar publicação"} · {item.title}
              </button>
            ))}
            {!active.length && (found.length
              ? <p>Há uma aula arquivada nesta posição. Consulte Arquivados para restaurá-la.</p>
              : <button type="button" onClick={() => open(template(p))}>
                  {reuse ? "Preparar original da " + p.track : "Usar modelo"}
                </button>)}
          </div>
        );
      })}
      <p><b>Semana 7</b> · Simulado com oito itens e uma resposta curta.</p>
      <p><b>Semana 8</b> · Retome a questão com maior índice de erro e peça uma nova justificativa.</p>
    </details>
  );
}
