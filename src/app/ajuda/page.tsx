import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Accordion, AccordionItem } from "@/components/ui/Accordion";
import { RedefinirProgresso } from "@/components/progress/RedefinirProgresso";
import { faq } from "@/data/faq";
import { supportEmail, questionLink } from "@/data/site";

export const metadata: Metadata = {
  title: "Ajuda",
  description:
    "Perguntas frequentes sobre a trilha, os checkpoints, os materiais e o progresso no Ponto de Vista.",
};

export default function AjudaPage() {
  return (
    <>
      <PageHeader
        eyebrow="Suporte"
        title="AJUDA"
        description="As dúvidas mais comuns sobre como usar o portal."
      />

      <Container width="normal" className="space-y-14 py-14 sm:py-16">

        <section className="pdv-card p-6" id="contato">
          <h2 className="flex items-center gap-3 text-xl font-bold"><Mail aria-hidden /> Dúvidas por e-mail</h2>
          <p className="my-3">O Prof. Luis responde exclusivamente por e-mail. Informe a aula, a questão e em qual etapa você teve dificuldade.</p>
          <a className="break-all font-semibold text-roxo underline" href={questionLink("Dúvida de Geografia")}>{supportEmail}</a>
        </section>
        <section aria-labelledby="perguntas-frequentes">
          <h2
            id="perguntas-frequentes"
            className="font-display text-2xl leading-tight text-grafite sm:text-3xl"
          >
            Perguntas frequentes
          </h2>

          <Accordion className="mt-8">
            {faq.map((item, i) => (
              <AccordionItem
                key={item.id}
                title={item.question}
                defaultOpen={i === 0}
              >
                <p className="max-w-leitura text-[15px] leading-relaxed text-grafite">
                  {item.answer}
                </p>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <RedefinirProgresso />

      </Container>
    </>
  );
}
