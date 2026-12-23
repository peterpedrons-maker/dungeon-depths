// AS HISTÓRIAS DO CONTADOR (cap. 4; docs/cap4/historias_contador.md): o combinado entre o motor, a praça e a TELA DO FILME (ui/conto/FilmeScreen.tsx),
// como o do prólogo (story/prologo.ts). A praça pede (`ctx.conto`), o jogador fica parado, o mundo cala e para de ser desenhado enquanto o filme cobre
// a tela, e a sala segue quando ele acaba (ou é pulado). O marco de cada uma (`conto1`, `conto2`) e a página das «Conversas» do caderno são daqui.
import type { ProSom } from './prologo';
import { diary } from './diary';
import { progress, type Flag } from './progress';
import { createStore } from './store';

export type ContoN = 1 | 2;
export type FilmeN = ContoN | 3; // (a 3ª, do cap. 5, ainda só se vê em `?vitrine=conto&h=3`: não tem marco nem folhas no caderno)
export interface ContoPedido {
  n: FilmeN;
  done: () => void;
  som?: ProSom; // as portas do motor de som (as mesmas do prólogo); sem ele, mudo
}
export const contoStore = createStore<ContoPedido | null>(null);

export const CONTO_FLAG: Record<ContoN, Flag> = { 1: 'conto1', 2: 'conto2' };
// o que faz o sino chamar para cada uma: a porta do fim da rua (s11) e a face nova no altar (s17)
const CHAMA: Record<ContoN, Flag> = { 1: 'portas', 2: 'deslizar' };
export const CONTO_PARTS: Record<ContoN, string[]> = { 1: ['a', 'b', 'c', 'd', 'e'].map((k) => `conto1-${k}`), 2: ['a', 'b', 'c', 'd', 'e'].map((k) => `conto2-${k}`) };

let cobre = false; // o filme cobre a tela inteira: o mundo não precisa ser desenhado

export const conto = {
  // a história que o Contador tem para contar agora (uma de cada vez, na ordem), ou null
  pendente(): ContoN | null {
    for (const n of [1, 2] as const) if (progress.has(CHAMA[n]) && !progress.has(CONTO_FLAG[n])) return n;
    return null;
  },
  play(n: ContoN, done: () => void, som?: ProSom) {
    if (contoStore.get()) return;
    contoStore.set({ n, done, som });
  },
  som: (): ProSom | null => contoStore.get()?.som ?? null,
  cobre: (v: boolean) => void (cobre = v),
  tapado: () => cobre && contoStore.get() !== null,
  end() {
    const c = contoStore.get();
    if (!c) return;
    cobre = false;
    contoStore.set(null);
    if (c.n === 3) return c.done(); // (ainda fora do jogo)
    progress.set(CONTO_FLAG[c.n]);
    diary.hearParts(CONTO_PARTS[c.n]);
    c.done();
  },
};
