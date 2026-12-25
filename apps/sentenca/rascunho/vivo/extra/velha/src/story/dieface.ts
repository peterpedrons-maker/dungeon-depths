// A FACE NA MÃO, para a interface (DESIGN.md §218): o motor escreve aqui a face escolhida, a face do dado que está lá fora (0 = o dado está na
// mão) e cada troca (um contador, com a assinatura da face), e a plaquinha da face (`ui/FaceChip.tsx`) lê. Nada de número nem nome na tela (§147):
// a plaquinha mostra o glifo da face, como ele está pintado no dado.
import { createStore } from './store';
import { faceWord } from './faceglyph';
import { diaryStore } from './diary';
import { LEX } from './lexicon';

export type FaceKind = 'fire' | 'weight' | 'echo' | 'base' | 'nope';
export interface DieFaceHud {
  face: number; // a face escolhida (a de cima do dado da mão)
  out: number; // a face do dado que está no mundo (arremessado, posicionado, parado); 0 = na mão (ou voltando para ela)
  flash: number; // conta as trocas (a plaquinha recomeça o destaque a cada uma)
  kind: FaceKind; // a assinatura da última troca ('nope' = a face selada: nada muda)
  // (DESIGN.md §219) o dado está PARADO lá fora numa sala que ecoa: com o DE NOVO na mão, recolher agora deixa o eco (o rótulo do recolher diz isso)
  ecoRest: boolean;
  // (§219) o TUTORIAL GUIADO do Eco (a Vertigem, só até o 1º eco): o passo de agora. 'a' = pôr o dado de Peso numa placa; 'b' = girar até o
  // DE NOVO; 'c' = recolher; null = nada a mostrar (fora da sala, já feito, sem o dado)
  tut: EcoTut;
}
export type EcoTut = 'a' | 'b' | 'c' | null;
export const dieFaceStore = createStore<DieFaceHud>({ face: 3, out: 0, flash: 0, kind: 'base', ecoRest: false, tut: null });

// a assinatura da face (a mesma regra do brilho do dado, `diehud.ts` flashFace): só com a palavra da face já vista
export function faceKindOf(n: number): FaceKind {
  const w = faceWord(n, diaryStore.get());
  if (!w || !LEX[w]?.g) return 'base';
  return n === 3 ? 'fire' : n === 2 ? 'weight' : n === 1 ? 'echo' : 'base';
}

export const dieFaceHud = {
  face(n: number) {
    if (dieFaceStore.get().face !== n) dieFaceStore.set((s) => ({ ...s, face: n }));
  },
  out(n: number) {
    if (dieFaceStore.get().out !== n) dieFaceStore.set((s) => ({ ...s, out: n }));
  },
  ecoRest(on: boolean) {
    if (dieFaceStore.get().ecoRest !== on) dieFaceStore.set((s) => ({ ...s, ecoRest: on }));
  },
  tut(t: EcoTut) {
    if (dieFaceStore.get().tut !== t) dieFaceStore.set((s) => ({ ...s, tut: t }));
  },
  flash(kind: FaceKind) {
    dieFaceStore.set((s) => ({ ...s, flash: s.flash + 1, kind }));
  },
};
