// O GLIFO DE CADA FACE DO DADO (DESIGN.md §27 e §147): a palavra do efeito dela na língua dos Contáveis. 3 Fogo = ACENDER, 2 Peso = IGUAL/PESAR,
// 1 Eco = DE NOVO (Pedro, 02/12: a palavra da linha 3 da acusação e dos finais). A face 6 ainda não tem palavra (fica com a marca apagada). O glifo só aparece quando a face está liberada E o
// jogador já viu a palavra (diário); antes disso, a marca apagada (no dado) ou a interrogação (no caderno). Usado pelo dado (as marcas das
// faces), pelo efeito da troca de face (engine/faceflash.ts) e pela página das faces do caderno (book/pages.ts).
import { FACES } from '../faces';
import type { DiaryState } from './diary';

export const FACE_WORD: Record<number, string> = { 3: 'acender', 2: 'igual', 1: 'denovo', 4: 'trocar', 5: 'seguir' }; // i18n-ok (ids do léxico) (o Deslizar, ENTÃO / SEGUIR: o glifo do altar do fim do capítulo 4; a Troca, EM VEZ DE: o glifo talhado no altar do fim do capítulo 3, DESIGN.md §217)

// a palavra (id do léxico) que a face n mostra agora, ou null (face selada, sem palavra, ou palavra ainda não vista)
export function faceWord(n: number, d: DiaryState): string | null {
  const w = FACE_WORD[n];
  return w && FACES[n - 1]?.unlocked && d.seen[w] ? w : null;
}
