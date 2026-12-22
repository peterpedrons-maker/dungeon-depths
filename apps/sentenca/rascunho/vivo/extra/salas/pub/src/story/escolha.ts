// A ESCOLHA NA PEDRA (docs/ROTEIRO_CENAS_4-7.md 8.1): duas teclas de pedra grandes, as mesmas da pergunta do dado (§221), sem tempo e sem certo nem
// errado. Uma cena abre com `escolha.abre(opções, então)` e recebe o número da escolhida. O jogo para enquanto ela está na tela (story/ui.ts).
import type { Tx } from '../i18n';
import { createStore } from './store';

export interface Escolha {
  opcoes: Tx[];
  feita: number; // -1 = ainda não
}
export const escolhaStore = createStore<Escolha | null>(null);
let entao: ((i: number) => void) | null = null;

export const escolha = {
  active: () => escolhaStore.get() !== null,
  abre(opcoes: Tx[], f: (i: number) => void) {
    entao = f;
    escolhaStore.set({ opcoes, feita: -1 });
  },
  faz(i: number) {
    const e = escolhaStore.get();
    if (!e || e.feita >= 0 || i < 0 || i >= e.opcoes.length) return;
    escolhaStore.set({ ...e, feita: i });
    // (a tecla escolhida fica acesa um instante, como na pergunta do dado)
    window.setTimeout(() => {
      if (escolhaStore.get()?.feita !== i) return;
      const f = entao;
      escolha.fecha();
      f?.(i);
    }, 450);
  },
  fecha() {
    entao = null;
    escolhaStore.set(null);
  },
};
