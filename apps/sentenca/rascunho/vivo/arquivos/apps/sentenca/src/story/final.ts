// O QUE VEM DEPOIS DO ÚLTIMO PLANO DE UM FINAL (docs/cap7/textos.md §5.6): o cartão com a palavra dele, os créditos por cima de um mural a giz e o último glifo (ui/final/FinalScreen.tsx).
import { createStore } from './store';
import type { FimId } from './c7textos';

export const finalStore = createStore<null | { id: FimId; marca: string[]; som?: (k: string, v?: number) => void }>(null);

// OS CRÉDITOS (Pedro, 26/12: «tem muita escrita, às vezes embaralha; mais orgânicos»): poucas páginas, uma de cada vez, ao lado do mural. A lista inteira está em Créditos, na tela inicial.
// Segundos. A música (audio.ts, `veredito` e `rolo`) dura o que isto somar
export const PRETO_S = 1; // entre o último plano e o cartão
export const PAGINA_VEM = 1.1; // a página risca-se, da esquerda para a direita
export const PAGINA_VAI = 0.8;
export const PAUSA_S = 0.7; // entre páginas: só o desenho
export const MURAL_S = 6; // o fim: só o desenho, já inteiro
