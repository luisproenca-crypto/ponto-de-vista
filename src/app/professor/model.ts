import { companionFor } from "@/lib/rewards";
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
    solution?: string;
    map?: MapCode;
    media?: Record<string, Picture>;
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
      (l.pdfName !== undefined && !str(l.pdfName,120)) ||
      !(l.reward === "" || companionFor(l.reward)) ||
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
      !isMaterial(l.pdf, true) &&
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
  if (d.body.solution !== undefined && (d.kind !== "aula" || !str(d.body.solution,3000)))
    return "Use até 3.000 caracteres na resolução comentada.";
  const { map, media } = d.body;
  if (map !== undefined && (typeof map !== "string" || d.kind !== "aula" || !Object.hasOwn(maps, map)))
    return "Escolha um mapa da lista.";
  if (media !== undefined) {
    if (!media || typeof media !== "object" || Array.isArray(media) || d.kind === "aluno")
      return "Revise as imagens.";
    const slots = new Set(["intro"]);
    questions.forEach((q,i) => {
      slots.add("q" + i);
      q.options.forEach((_,j) => slots.add("q" + i + "o" + j));
    });
    for (const [key, pic] of Object.entries(media)) {
      if (!slots.has(key) || !pic || !str(pic.url, 1500) || !validAttachment(pic.url) ||
          (pic.name !== undefined && !str(pic.name,120)) || !str(pic.alt, 600) || !str(pic.caption, 400))
        return "Confira os anexos. Use um arquivo enviado pelo painel ou um link HTTPS válido.";
    }
    if (new TextEncoder().encode(JSON.stringify(d.body)).length > 114000)
      return "Material muito extenso. Encurte os textos ou divida as questões.";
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
export type Lesson = typeof defaults & { pdfName?: string };
export function visible(i: Item) {
  return i.state === "live" && (i.body.lesson?.release || 0) <= Date.now();
}

export type Picture = { name?: string; url: string; alt: string; caption: string };
export const maps = {
  "1.3.1":"Do alto da encosta ao sopé",
  "1.3.2":"O que a chuva levou?",
  "1.3.3":"O relevo em perfil",
  "1.2.1":"As pistas nas camadas",
  "1.2.2":"Margens do Atlântico Sul",
  "1.2.3":"Danos em dois bairros",
  none: "Sem atividade interativa",
  "1.1.1": "Escala e distância",
  "1.1.2": "Coordenadas e orientação",
  "1.1.3": "Curvas de nível e declividade",
};
export type MapCode = keyof typeof maps;
export function mapFor(item: Item): MapCode {
  if (item.kind !== "aula") return "none";
  return item.body.map ?? (item.body.lesson?.pdf === "/aulas/escala.pdf" ? "1.1.1" : "none");
}
export function validImage(url: string) {
  if (isMaterial(url, false)) return true;
  if (!/^https:\/\/[^\s]+$/i.test(url) || !URL.canParse(url)) return false;
  const u = new URL(url);
  return !u.username && !u.password && u.protocol === "https:";
}
export function validAttachment(url: string) {
  return isMaterial(url, true) || validImage(url);
}
export function pdfAttachment(url: string) {
  return isMaterial(url,true) || (validImage(url) && /^https:/i.test(url) && /[.]pdf$/i.test(new URL(url).pathname));
}
export function removeQuestion(item: Item, index: number) {
  const { media, questions } = item.body;
  questions.splice(index, 1);
  if (!media) return;
  const moved: Record<string, Picture> = {};
  for (const [key, pic] of Object.entries(media)) {
    const m = /^q(\d+)(.*)$/.exec(key);
    if (m && Number(m[1]) === index) continue;
    moved[m && Number(m[1]) > index ? "q" + (Number(m[1])-1) + m[2] : key] = pic;
  }
  item.body.media = moved;
}

export const bucket = "pontogeo-materiais";
export function isMaterial(path: string, pdf: boolean) {
  return /^\/api\/materiais\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(jpg|png|webp|pdf)$/.test(path)
    && path.endsWith(".pdf") === pdf;
}

export const formats = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "application/pdf": "pdf",
} as const;
export async function checkFile(file: Blob, pdf: boolean) {
  if (!Object.hasOwn(formats, file.type) || pdf !== (file.type === "application/pdf"))
    throw new Error(pdf ? "Selecione um PDF." : "Selecione uma imagem JPG, PNG ou WebP.");
  const limit = pdf ? 20 : 5;
  if (file.size > limit * 1024 * 1024) throw new Error("O arquivo ultrapassa " + limit + " MB.");
  const bytes = new Uint8Array(await file.slice(0,12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  const ext = formats[file.type as keyof typeof formats];
  const valid = {
    pdf: header.startsWith("%PDF-"),
    png: header.startsWith("\x89PNG\r\n\x1a\n"),
    jpg: header.startsWith("\xff\xd8\xff"),
    webp: header.startsWith("RIFF") && header.slice(8) === "WEBP",
  };
  if (!valid[ext]) throw new Error("O conteúdo do arquivo não corresponde ao formato selecionado.");
  return ext;
}

export function fieldTask(item: Item) {
  const text = item.body.text;
  const marker = item.kind === "aula" ? /^Caderno de campo[ \t]*\r?$/im.exec(text) : null;
  const cut = marker?.index ?? (mapFor(item) === "1.1.1" ? text.search(/^Abra a ficha de campo/m) : -1);
  const task = cut < 0 ? "" : text.slice(cut + (marker?.[0].length ?? 0)).trim();
  const legacy = item.body.lesson?.pdf === "/aulas/escala.pdf" && task.startsWith("Abra a ficha de campo");
  return {
    text: cut < 0 ? text : text.slice(0,cut).trimEnd(),
    task,
    solution: item.body.solution ?? (legacy ?
      "O caminho pela ponte soma quatro lados para leste e dois para norte. Cada lado mede 250 m, então a caminhada é de 1.500 m. A diagonal mede cerca de 1.118 m. Ela atravessa o rio fora da ponte e subestima a caminhada em cerca de 382 m." : ""),
  };
}
