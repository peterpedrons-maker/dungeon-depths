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
}
export const dieFaceStore = createStore<DieFaceHud>({ face: 3, out: 0, flash: 0, kind: 'base' });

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
  flash(kind: FaceKind) {
    dieFaceStore.set((s) => ({ ...s, flash: s.flash + 1, kind }));
  },
};
