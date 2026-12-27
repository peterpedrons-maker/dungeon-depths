// AS HISTÓRIAS DO CONTADOR (cap. 4: docs/cap4/historias_contador.md; a 3ª, do cap. 5: docs/cap5/historia_estrela.md; a 4ª e a 5ª, do cap. 6: docs/cap6/historia4.md e historia5.md): o combinado entre o motor, a praça e a TELA DO FILME (ui/conto/FilmeScreen.tsx),
// como o do prólogo (story/prologo.ts). A praça pede (`ctx.conto`), o jogador fica parado, o mundo cala e para de ser desenhado enquanto o filme cobre
// a tela, e a sala segue quando ele acaba (ou é pulado). O marco de cada uma (`conto1` a `conto4`) e a página das «Conversas» do caderno são daqui.
import type { ProSom } from './prologo';
import { conquistas } from './conquistas';
import { CAP6 } from '../scene/plan';
import { diary } from './diary';
import { progress, type Flag } from './progress';
import { createStore } from './store';

export type ContoN = 1 | 2 | 3 | 4 | 5;
export interface ContoPedido {
  n: ContoN;
  done: () => void;
  prova?: true; // (a vitrine: só para ver; nada fica marcado nem vai para o caderno)
  som?: ProSom; // as portas do motor de som (as mesmas do prólogo); sem ele, mudo
}
export const contoStore = createStore<ContoPedido | null>(null);

export const CONTO_FLAG: Record<ContoN, Flag> = { 1: 'conto1', 2: 'conto2', 3: 'conto3', 4: 'conto4', 5: 'conto5' };
// o que faz o sino chamar para cada uma: a porta do fim da rua (s11) a face nova no altar (s17), no cap. 5, a beira do abismo (s4) e, no cap. 6, o elevador
// da cidade (s5)
const CHAMA: Record<ContoN, Flag> = { 1: 'portas', 2: 'deslizar', 3: 'sino5', 4: 'cidade6', 5: 'visita6' };
export const CONTO_PARTS: Record<ContoN, string[]> = { 1: ['a', 'b', 'c', 'd', 'e'].map((k) => `conto1-${k}`), 2: ['a', 'b', 'c', 'd', 'e'].map((k) => `conto2-${k}`), 3: ['a', 'b', 'c', 'd'].map((k) => `conto3-${k}`), 4: ['a', 'b', 'c', 'd', 'e'].map((k) => `conto4-${k}`), 5: ['a', 'b', 'c', 'd'].map((k) => `conto5-${k}`) };
// as que este jogo tem: a 4ª, só com a chave do capítulo 6 (um jogo salvo com o marco dela e aberto sem a chave não a chama)
const HA: readonly ContoN[] = CAP6 ? [1, 2, 3, 4, 5] : [1, 2, 3];
// a 5ª nunca vem colada à 4ª (docs/cap6/historia5.md §11): espera que ele tenha saído da cidade depois de a ver. (Num jogo recarregado, já saiu.)
let espera5 = false;

let pulada = false; // (pulou a história que está tocando: não conta para as conquistas)
let cobre = false; // o filme cobre a tela inteira: o mundo não precisa ser desenhado

export const conto = {
  // a história que o Contador tem para contar agora (uma de cada vez, na ordem), ou null
  pendente(): ContoN | null {
    for (const n of HA) if (progress.has(CHAMA[n]) && !progress.has(CONTO_FLAG[n])) return n === 5 && (espera5 || !progress.has('conto4')) ? null : n;
    return null;
  },
  play(n: ContoN, done: () => void, som?: ProSom) {
    if (contoStore.get()) return;
    pulada = false;
    contoStore.set({ n, done, som });
  },
  // a praça avisa: o jogador já não está na cidade
  pulou: () => void (pulada = true),
  saiuDaCidade: () => void (espera5 = false),
  som: (): ProSom | null => contoStore.get()?.som ?? null,
  cobre: (v: boolean) => void (cobre = v),
  tapado: () => cobre && contoStore.get() !== null,
  end() {
    const c = contoStore.get();
    if (!c) return;
    cobre = false;
    contoStore.set(null);
    if (!c.prova) {
      if (c.n === 4) espera5 = true;
      if (!pulada) conquistas.ouviu(c.n);
      progress.set(CONTO_FLAG[c.n]);
      diary.hearParts(CONTO_PARTS[c.n]);
    }
    c.done();
  },
};
