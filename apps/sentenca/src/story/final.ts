// O QUE VEM DEPOIS DO ÚLTIMO PLANO DE UM FINAL (docs/cap7/textos.md §5.6): o cartão com a palavra dele, os créditos escritos num mural a giz e o último glifo (ui/final/FinalScreen.tsx).
import { createStore } from './store';
import type { FimId } from './c7textos';

export const finalStore = createStore<null | { id: FimId; marca: string[]; som?: (k: string, v?: number) => void }>(null);

// OS CRÉDITOS (Pedro, 26/12: «tem muita escrita, às vezes embaralha; mais orgânicos»; 27/12: «melhorar os créditos»): poucos nomes de cada vez, a giz, no próprio desenho. A lista inteira está em
// Créditos, na tela inicial. Segundos. A música (audio.ts, `veredito` e `rolo`) dura o que isto somar
export const PRETO_S = 1; // entre o último plano e o cartão
export const ABRE_S = 1.3; // o desenho nasce, antes do primeiro nome
export const PAUSA_S = 0.3; // entre uma página apagada e a seguinte
export const MURAL_S = 4.6; // o fim: só o desenho, com todos lá
