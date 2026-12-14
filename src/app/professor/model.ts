import { toYouTubeEmbed } from "@/lib/youtube";
export const labels = {
  aula: "Aulas",
  exercicio: "Exercícios",
  simulado: "Simulados",
  dino: "Dinossauros",
  aluno: "Alunos",
};
export type Kind = keyof typeof labels;
export type Question = {
  prompt: string;
  options: string[];
  correct: number;
  feedback: string;
};
export type Item = {
  id: string;
  changed: string;
  kind: Kind;
  title: string;
  state: "draft" | "live" | "archive";
  body: {
    lesson?: Lesson;
    text: string;
    extra: string;
    email: string;
    questions: Question[];
  };
};
export const question = (): Question => ({
  prompt: "",
  options: ["", "", ""],
  correct: 0,
  feedback: "",
});
export function empty(kind: Kind): Item {
  return {
    id: "",
    changed: "",
    kind,
    title: "",
    state: "draft",
    body: {
      text: "",
      extra: "",
      email: "",
      questions:
        kind === "simulado"
          ? [question(), question()]
          : kind === "exercicio"
            ? [question()]
            : [],
    },
  };
}
const str = (v: unknown, max: number) =>
  typeof v === "string" && v.length <= max;
export function validate(d: Item) {
  if (
    !d ||
    !Object.hasOwn(labels, d.kind) ||
    !["draft", "live", "archive"].includes(d.state) ||
    !str(d.title, 140) ||
    !d.title.trim() ||
    !d.body
  )
    return "Informe o título ou nome.";
  const { text, extra, email, questions } = d.body;
  if (
    !str(text, 12000) ||
    !str(extra, 500) ||
    !str(email, 254) ||
    !Array.isArray(questions) ||
    questions.length > 40
  )
    return "Revise os campos. Cada simulado aceita até 40 questões.";
  if (d.kind === "aluno") {
    if (d.state === "live" || !/^\S+@\S+\.\S+$/.test(email.trim()))
      return "Informe um e-mail válido para o cadastro privado.";
  } else if (email) return "Remova o e-mail do material.";
  if (d.kind === "aula" && extra && !toYouTubeEmbed(extra))
    return "Use um link de vídeo válido do YouTube.";
  if (d.kind === "dino" && extra && !/^https:\/\/[^\s]+$/i.test(extra))
    return "Use uma fonte com endereço HTTPS.";
  const live = d.state === "live";
  const l = d.body.lesson;
  if (l !== undefined) {
    if (
      d.kind !== "aula" ||
      !l ||
      !tracks.includes(l.track) ||
      !str(l.unit, 100) ||
      !str(l.goal, 500) ||
      !str(l.bncc, 200) ||
      !str(l.pdf, 700) ||
      !["", "Domo"].includes(l.reward) ||
      !Number.isInteger(l.order) ||
      l.order < 1 ||
      l.order > 999 ||
      !Number.isInteger(l.minutes) ||
      l.minutes < 0 ||
      l.minutes > 30 ||
      !Number.isSafeInteger(l.release) ||
      l.release < 0 ||
      l.release > 8640000000000000 ||
      !Number.isInteger(l.xp) ||
      l.xp < 0 ||
      l.xp > 500
    )
      return "Revise a ordem (1 a 999), a duração (até 30 minutos) e os pontos (0 a 500).";
    if (
      l.pdf &&
      l.pdf !== "/aulas/escala.pdf" &&
      (!l.pdf.startsWith("https://") || !URL.canParse(l.pdf))
    )
      return "Use um endereço HTTPS para o material.";
    if (live && l.unit.trim() && !questions.length)
      return "Inclua uma questão para acompanhar a conclusão do núcleo.";
    if (live && l.reward && !l.unit.trim())
      return "Informe o núcleo para liberar a conquista.";
  }
  if (live && (d.kind === "aula" || d.kind === "dino") && !text.trim())
    return "Inclua o texto antes de publicar.";
  if (live && d.kind === "dino" && !extra.trim())
    return "Inclua a fonte científica.";
  if (
    (d.kind === "exercicio" && questions.length !== 1) ||
    (d.kind === "simulado" && questions.length < 2)
  )
    return "Revise o número de questões.";
  for (const q of questions) {
    if (
      !q ||
      !str(q.prompt, 3000) ||
      !str(q.feedback, 2000) ||
      !Array.isArray(q.options) ||
      q.options.length < 3 ||
      q.options.length > 5 ||
      q.options.some((o) => !str(o, 600)) ||
      !Number.isInteger(q.correct) ||
      q.correct < 0 ||
      q.correct >= q.options.length
    )
      return "Revise as alternativas.";
    if (
      live &&
      (!q.prompt.trim() ||
        !q.feedback.trim() ||
        q.options.some((o) => !o.trim()) ||
        new Set(q.options.map((o) => o.trim().toLowerCase())).size !==
          q.options.length)
    )
      return "Complete enunciado, alternativas distintas e comentário de cada questão.";
  }
  return "";
}
export const tracks = [
  "1ª série",
  "2ª série",
  "3ª série",
  "Vestibulares",
  "Todas as turmas",
];
export const defaults = {
  track: tracks[4],
  unit: "",
  order: 1,
  goal: "",
  bncc: "",
  minutes: 0,
  pdf: "",
  xp: 100,
  release: 0,
  reward: "",
};
export type Lesson = typeof defaults;
export function visible(i: Item) {
  return i.state === "live" && (i.body.lesson?.release || 0) <= Date.now();
}
