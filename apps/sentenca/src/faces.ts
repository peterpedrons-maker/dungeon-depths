import { T, type Tx } from './i18n';
export interface Face {
  n: number;
  name: Tx; // (os três idiomas)
  desc: Tx;
  color: string;
  unlocked: boolean;
}

// A liberação das faces vem dos marcos da história (src/story/progress.ts).
// Nomes e descrições guardados (a tela não os mostra desde DESIGN.md §147). As descrições seguem a mecânica decidida de cada face (DESIGN.md
// §7c): 4 troca o estado de duas coisas, 5 a ordem (A dispara B), 6 nega. Narrador, 02/12.
export const FACES: Face[] = [
  // (o Eco, cap. 3: o dado deixa um eco que continua fazendo o que ele fazia; DESIGN.md §7c, ROTEIRO.md. Antes era o Ricochete)
  { n: 1, name: T('Eco', 'Echo', 'Eco'), desc: T('Repete.', 'Repeats.', 'Repite.'), color: '#5be7ff', unlocked: false },
  // (o Peso em FERRO, cinza-claro: o bronze de antes se confundia com o laranja do Fogo; Pedro, 27/12, DESIGN.md §318)
  { n: 2, name: T('Peso', 'Weight', 'Peso'), desc: T('Pesa.', 'Weighs.', 'Pesa.'), color: '#c8c3ba', unlocked: false },
  { n: 3, name: T('Fogo', 'Fire', 'Fuego'), desc: T('Queima.', 'Burns.', 'Quema.'), color: '#ff8a3d', unlocked: true },
  { n: 4, name: T('Troca', 'Swap', 'Cambio'), desc: T('Troca.', 'Swaps.', 'Cambia.'), color: '#b18cff', unlocked: false },
  { n: 5, name: T('Deslizar', 'Slide', 'Deslizar'), desc: T('Segue.', 'Follows.', 'Sigue.'), color: '#7fffb0', unlocked: false },
  { n: 6, name: T('Atravessar', 'Pass through', 'Atravesar'), desc: T('Nega.', 'Denies.', 'Niega.'), color: '#ff7fb0', unlocked: false },
];
