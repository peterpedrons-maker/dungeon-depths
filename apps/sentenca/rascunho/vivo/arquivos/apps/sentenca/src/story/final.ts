// O QUE VEM DEPOIS DO ÚLTIMO PLANO DE UM FINAL (docs/cap7/textos.md §5.6): o cartão com a palavra dele, os créditos por cima de um mural a giz e o último glifo (ui/final/FinalScreen.tsx).
import { createStore } from './store';
import type { FimId } from './c7textos';

export const finalStore = createStore<null | { id: FimId; marca: string[]; som?: (k: string, v?: number) => void }>(null);
