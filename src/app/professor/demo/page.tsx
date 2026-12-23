import Panel from "../Panel";
import { empty } from "../model";
export const metadata = {
  title: "Demonstração do painel",
  robots: { index: false, follow: false },
};
export default function Demo() {
  const initial = (
    ["aula", "exercicio", "simulado", "dino", "aluno"] as const
  ).map((kind, i) => {
    const d = empty(kind);
    d.id = "demo-" + i;
    d.title = [
      "Por que a cidade alaga?",
      "Leitura de escala",
      "Água e cidade",
      "Domo · Paquicefalossauro",
      "Estudante de exemplo",
    ][i];
    d.body.text = [
      "Ao substituir o solo por asfalto, reduzimos a infiltração. Durante uma chuva intensa, mais água chega rapidamente aos canais. Compare duas ruas do seu bairro. Onde a água encontra espaço para infiltrar?",
      "Converta as unidades antes de responder.",
      "Observe os processos que ligam a superfície urbana aos rios.",
      "O topo do crânio formava uma cúpula óssea. Esse dinossauro viveu na América do Norte no Cretáceo Superior.",
      "",
    ][i];
    if (i === 0) d.state = "live";
    if (i === 1)
      d.body.questions = [
        {
          prompt:
            "Em um mapa na escala 1:100.000, 3 cm representam quanto no terreno?",
          options: ["300 m", "3 km", "30 km"],
          correct: 1,
          feedback: "Cada centímetro representa 100.000 cm, ou 1 km.",
        },
      ];
    if (i === 2)
      d.body.questions = [
        {
          prompt: "O que aumenta com a impermeabilização do solo?",
          options: [
            "A infiltração",
            "O escoamento superficial",
            "A recarga do aquífero",
          ],
          correct: 1,
          feedback: "A água encontra menos espaços para penetrar no solo.",
        },
        {
          prompt: "Qual medida ajuda a reter a chuva no bairro?",
          options: [
            "Construir jardins de chuva",
            "Asfaltar quintais",
            "Canalizar todos os córregos",
          ],
          correct: 0,
          feedback:
            "Jardins de chuva armazenam água e favorecem a infiltração.",
        },
      ];
    if (i === 3)
      d.body.extra =
        "https://www.nhm.ac.uk/discover/dino-directory/pachycephalosaurus.html";
    if (i === 4) {
      d.body.email = "aluno@example.org";
      d.body.extra = "Turma de demonstração";
    }
    return d;
  });
  return <Panel initial={initial} demo />;
}
