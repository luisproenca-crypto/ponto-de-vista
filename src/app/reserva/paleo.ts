export const paleoPlaces = [
  { name: "Escavação", x: 12, y: 14 },
  { name: "Arco de pedra", x: 48, y: 11 },
  { name: "Margem do rio", x: 12, y: 60 },
  { name: "Paredão", x: 83, y: 16 },
  { name: "Lagoa", x: 85, y: 65 },
];

export const paleoAnimals = [
  {
    name: "Paco",
    species: "Tiranossauro",
    x: 43,
    y: 70,
    info: "Sou o guia do Vale dos Fósseis. Comece na escavação e descubra o que as rochas revelam sobre paisagens antigas.",
  },
  {
    name: "Domo",
    species: "Paquicefalossauro",
    x: 22,
    y: 29,
    info: "Pachycephalosaurus viveu na América do Norte no fim do Cretáceo. O topo do crânio formava uma cúpula de osso espesso. O uso dessa estrutura em disputas é uma hipótese que os cientistas investigam.",
    source:
      "https://www.nhm.ac.uk/discover/dino-directory/pachycephalosaurus.html",
  },
  {
    name: "Suri",
    species: "Staurikosaurus",
    x: 51,
    y: 31,
    info: "Staurikosaurus pricei viveu no fim do Triássico. Seu fóssil foi encontrado em Santa Maria, no Rio Grande do Sul. Naquela época, a região fazia parte da Pangeia.",
    source: "https://www.ufsm.br/midias/arco/o-caminho-das-descobertas",
  },
  {
    name: "Iri",
    species: "Irritator",
    x: 24,
    y: 72,
    info: "O crânio de Irritator challengeri, um espinossaurídeo de focinho alongado, veio da Formação Romualdo, na Bacia do Araripe, no Brasil. Essas rochas datam do Cretáceo Inferior.",
    source:
      "https://palaeo-electronica.org/content/current-in-press-articles/3821-the-osteology-of-irritator",
  },
  {
    name: "Uba",
    species: "Uberabatitan",
    x: 81,
    y: 37,
    info: "Uberabatitan ribeiroi era um titanossauro. Seus fósseis foram encontrados na região de Uberaba, em Minas Gerais, em rochas do Cretáceo Superior. O nome do gênero homenageia a cidade.",
    source: "https://pubmed.ncbi.nlm.nih.gov/31715707/",
  },
  {
    name: "Ari",
    species: "Austroraptor",
    x: 71,
    y: 71,
    info: "Austroraptor cabazai viveu no fim do Cretáceo na atual Patagônia argentina. Tinha focinho alongado e braços relativamente curtos. A paisagem de hoje não é uma fotografia daquele período.",
    source: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2679073/",
  },
];

export const paleoMissions = [
  {
    title: "O mistério da cúpula",
    note: "Paco encontrou a réplica de um crânio de paquicefalossauro. O osso do topo é espesso e arredondado. Um visitante sugere que o animal usava a cabeça para disputar território.",
    question:
      "O que a equipe pode registrar como observação direta da réplica?",
    choices: [
      "A frequência das disputas.",
      "A forma arredondada do topo do crânio.",
      "O tamanho do território defendido.",
    ],
    correct: 1,
    feedback: [
      "A frequência de um comportamento não fica registrada na forma do crânio.",
      "O formato pode ser observado. Para investigar sua função, é preciso reunir outras evidências.",
      "O tamanho da área ocupada exigiria outros dados além da anatomia.",
    ],
  },
  {
    title: "Continentes em movimento",
    note: "Em rochas de idades semelhantes, pesquisadores encontram fósseis da mesma espécie terrestre de baixa capacidade de dispersão em áreas hoje separadas pelo Atlântico Sul.",
    question:
      "Qual dado adicional reforçaria a hipótese de uma ligação continental antiga?",
    choices: [
      "A coincidência de fronteiras políticas atuais.",
      "A presença de portos nos dois litorais.",
      "A continuidade de faixas de rochas da mesma idade quando os continentes são reaproximados.",
    ],
    correct: 2,
    feedback: [
      "Fronteiras nacionais surgiram muito depois da separação continental.",
      "Portos registram atividades humanas recentes.",
      "A correspondência geológica soma uma evidência independente à distribuição dos fósseis.",
    ],
  },
  {
    title: "Um mar no interior?",
    note: "Imagine um afloramento no interior do Nordeste com várias camadas de sedimentos finos e fósseis de organismos exclusivamente marinhos preservados em posição de vida.",
    question: "Qual interpretação explica melhor esse conjunto de pistas?",
    choices: [
      "O mar ocupou a área durante a formação dessas camadas.",
      "O clima atual é idêntico ao da época dos fósseis.",
      "A área sempre esteve na altitude atual.",
    ],
    correct: 0,
    feedback: [
      "Os fósseis em posição de vida indicam um antigo ambiente marinho. A linha de costa mudou com o tempo.",
      "O ambiente de deposição antigo não determina o clima atual.",
      "A altitude pode mudar por movimentos da crosta e erosão.",
    ],
  },
  {
    title: "O tempo nas camadas",
    note: "No paredão, as camadas sedimentares estão na posição original, sem inversão. Um osso foi soterrado na camada inferior e uma folha na superior. Nenhum deles foi removido de outra camada.",
    question: "O que o princípio da superposição permite concluir?",
    choices: [
      "Os dois fósseis têm a mesma idade.",
      "O osso foi soterrado antes da folha.",
      "O intervalo entre os soterramentos foi de um milhão de anos.",
    ],
    correct: 1,
    feedback: [
      "Estar no mesmo paredão não significa ter sido soterrado no mesmo momento.",
      "Em uma sequência não invertida, os sedimentos inferiores foram depositados primeiro.",
      "A posição relativa indica a ordem. Para estimar o intervalo, precisamos de dados de datação.",
    ],
  },
  {
    title: "A paisagem da Patagônia",
    note: "Um vale hoje seco apresenta antigos canais preenchidos por cascalhos arredondados, intercalados com camadas de lama e restos de plantas.",
    question:
      "Qual reconstrução de paleoambiente é mais consistente com esses depósitos?",
    choices: [
      "Uma planície fluvial com canais e áreas de inundação.",
      "Uma superfície sempre seca, sem circulação de água.",
      "Um único episódio de queda de cinzas vulcânicas.",
    ],
    correct: 0,
    feedback: [
      "As correntes transportam cascalho nos canais. A lama pode se depositar fora deles, em águas mais calmas.",
      "Os antigos canais e os cascalhos arredondados indicam transporte por água.",
      "Camadas alternadas e canais preenchidos apontam para processos repetidos de sedimentação.",
    ],
  },
];
