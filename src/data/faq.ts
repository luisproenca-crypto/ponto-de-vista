import { site } from "@/data/site";

/**
 * Perguntas frequentes da página /ajuda.
 *
 * As respostas descrevem o funcionamento real do portal. Sinta-se à vontade
 * para reescrevê-las com a sua voz — elas não afetam nenhum componente.
 */
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faq: FaqItem[] = [
  {
    id: "trilha",
    question: "Como utilizar a Trilha de Estudos?",
    answer:
      "Em Trilhas, escolha a sua série ou Vestibulares. As aulas são agrupadas por núcleo. No Início você encontra a próxima aula com revisão disponível. O Intensivo 2026 tem uma área separada, organizada em semanas.",
  },
  {
    id: "ordem",
    question: "Preciso assistir às aulas em ordem?",
    answer:
      "A trilha foi pensada como um caminho: cada aula prepara a seguinte, e a ordem sugerida é a da própria trilha. Mesmo assim, nada fica bloqueado — você pode abrir qualquer aula já publicada quando quiser, e errar uma questão nunca impede você de avançar.",
  },
  {
    id: "checkpoints",
    question: "Como funcionam os Checkpoints?",
    answer:
      "No Intensivo 2026, cada checkpoint fecha uma semana de estudo. Marque a atividade como concluída para acompanhar seu progresso. Nas trilhas de 2027, acerte pelo menos 80% da revisão para concluir a aula.",
  },
  {
    id: "materiais",
    question: "Onde encontro os materiais?",
    answer:
      "Abra Materiais para filtrar videoaulas, textos, PDFs, exercícios e simulados. Use o link Materiais do Intensivo 2026 para consultar o acervo anterior.",
  },
  {
    id: "progresso-sumiu",
    question: "Meu progresso desapareceu. O que aconteceu?",
    answer:
      "Confira a sincronização no Perfil e use a mesma conta nos seus dispositivos. Para recuperar marcações antigas do Intensivo 2026, abra o Intensivo no navegador original e importe apenas as suas marcações.",
  },
  {
    id: "acesso",
    question: "Até quando tenho acesso ao Intensivo 2026?",
    answer: `Até ${site.accessUntil}.`,
  },
];
