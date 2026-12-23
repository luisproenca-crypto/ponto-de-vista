import { ImportLegacy } from "./ImportLegacy";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { WeeklyTrail } from "@/components/trilha/WeeklyTrail";
import { CourseProgress } from "@/components/progress/CourseProgress";
import { PacoImage } from "@/components/ui/PacoImage";
import { TOTAL_WEEKS } from "@/data/course";

export const metadata: Metadata = {
  title: "Intensivo 2026",
  description:
    "Seu caminho pelo PontoGeo, uma semana de cada vez: aulas, checkpoints e progresso.",
};

export default function TrilhaPage() {
  return (
    <>
      <header className="border-b border-cinza bg-creme bg-topografia">
        <Container width="largo" className="py-14 sm:py-20">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="pdv-eyebrow text-roxo">
                {TOTAL_WEEKS} semanas · Acervo
              </p>
              <h1 className="mt-4 font-display text-[2.4rem] font-semibold leading-[1.05] tracking-tight text-grafite sm:text-6xl">
                INTENSIVO 2026
              </h1>
              <p className="mt-5 max-w-leitura font-display text-lg text-cinza-texto sm:text-xl">
                “Seu caminho pelo PontoGeo, uma semana de cada vez.”
              </p>
              <p className="mt-5 max-w-leitura text-[17px] leading-relaxed text-grafite">
                “Você não precisa decidir o que estudar. Eu organizei o caminho.
                Você só precisa continuar.”
              </p>
            </div>

            <div className="w-28 md:w-40">
              <PacoImage variant="trilha" ratio="1 / 1" />
            </div>
          </div>
        </Container>
      </header>

      <Container width="largo" className="py-12 sm:py-16">
        <Link
          href="/intensivo/materiais"
          className="font-bold text-roxo underline"
        >
          Materiais do Intensivo 2026
        </Link>
        <ImportLegacy />
        <CourseProgress compacto />

        <div className="mt-12">
          <h2 className="sr-only">Semanas da trilha</h2>
          <WeeklyTrail />
        </div>
      </Container>
    </>
  );
}
