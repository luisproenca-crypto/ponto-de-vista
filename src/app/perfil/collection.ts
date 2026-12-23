const museum = (slug:string) => "https://www.nhm.ac.uk/discover/dino-directory/"+slug+".html";
const late = "Cretáceo Superior";
const west = "Oeste da América do Norte";
export const facts = [
  { taxon:"Tyrannosaurus rex", period:late, place:west, diet:"Carnívoro", source:museum("Tyrannosaurus") },
  { taxon:"Triceratops", period:late, place:west, diet:"Herbívoro", source:museum("triceratops") },
  { taxon:"Brachiosaurus", period:"Jurássico Superior", place:"Oeste dos Estados Unidos", diet:"Herbívoro", source:museum("brachiosaurus") },
  { taxon:"Stegosaurus", period:"Jurássico Superior", place:"América do Norte e Portugal", diet:"Herbívoro", source:museum("Stegosaurus") },
  { taxon:"Pachycephalosaurus", period:late, place:"América do Norte", diet:"Provavelmente herbívoro", source:museum("pachycephalosaurus") },
  { taxon:"Staurikosaurus pricei", period:"Triássico Superior", place:"Santa Maria, RS, Brasil", diet:"Carnívoro", source:museum("staurikosaurus") },
  { taxon:"Irritator challengeri", period:"Cretáceo Inferior", place:"Bacia do Araripe, Brasil", diet:"Carnívoro, possivelmente com peixes na dieta", source:"https://palaeo-electronica.org/content/current-in-press-articles/3821-the-osteology-of-irritator" },
  { taxon:"Uberabatitan ribeiroi", period:late, place:"Uberaba, MG, Brasil", diet:"Herbívoro", source:"https://acervomuseu.igeo.ufrj.br/acervo-em-exposicao/uberabatitan-ribeiroi/" },
  { taxon:"Austroraptor cabazai", period:late, place:"Patagônia argentina", diet:"Carnívoro", source:"https://www.phoenixzoo.org/ditd-educational-resources/dino-factsheets/austroraptor/" },
];

export const tiers = [
  { name:"Comum", color:"#106047", backgroundColor:"#dcf6e9", rule:"Paco acompanha você desde o início." },
  { name:"Incomum", color:"#174b91", backgroundColor:"#e2efff", rule:"Conclua a missão do dinossauro." },
  { name:"Raro", color:"#57259f", backgroundColor:"#f0e7ff", rule:"Complete uma região para elevar suas cartas ou ganhe o selo de Domo, Suri ou Iri." },
  { name:"Épico", color:"#923600", backgroundColor:"#ffe8d7", rule:"Combine o selo de Domo, Suri ou Iri com a missão dele no Vale." },
  { name:"Lendário", color:"#694900", backgroundColor:"#ffedaa", rule:"Complete as oito missões e conquiste os selos de Domo e Suri para elevar Paco." },
];

export function tierFor(id:number, wins:number[], seals:number[]) {
  const island = [0,1,2].every(i=>wins.includes(i));
  const valley = [3,4,5,6,7].every(i=>wins.includes(i));
  if (id===0) return island && valley && seals.includes(4) && seals.includes(5) ? 4 : 0;
  if (seals.includes(id)) return wins.includes(id-1) ? 3 : 2;
  return (id<=3 ? island : valley) ? 2 : 1;
}
