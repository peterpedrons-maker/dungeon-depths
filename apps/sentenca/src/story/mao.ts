import { createStore } from './store';
import { progress } from './progress';

// O QUE CADA BOTÃO DO MOUSE FAZ (DESIGN.md §340, pedido do Pedro, 29/12: «o jogo não ensina em momento algum sobre botão esquerdo do mouse pra
// arremessar e direito pra posicionar»). Um passo de cada vez, logo que ele ganha o dado, e cada um só some quando o jogador o FAZ. Ensina a mão
// (os controles), nunca o puzzle: não diz onde nem para quê. No controle, os gatilhos; no toque não aparece (os botões da tela já têm nome).
export type Passo = 'arremessa' | 'recolhe' | 'posiciona';
const ORDEM: Passo[] = ['arremessa', 'recolhe', 'posiciona'];
export const maoStore = createStore<Passo | null>(null);

export const mao = {
  // ganhou o dado (ou continuou um jogo em que ainda não tinha aprendido): quem já acendeu o primeiro fogo sabe
  comeca: () => {
    if (maoStore.get() === null && !progress.has('mouse') && !progress.has('fogo')) maoStore.set(ORDEM[0]);
  },
  fez: (p: Passo) => {
    if (maoStore.get() !== p) return;
    const prox = ORDEM[ORDEM.indexOf(p) + 1] ?? null;
    maoStore.set(prox);
    if (!prox) progress.set('mouse');
  },
};
