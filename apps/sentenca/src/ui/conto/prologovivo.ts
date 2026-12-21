// O PRÓLOGO VIVO (teste, 22/12, fora do jogo): a cidade de antes (cidadeviva.ts) e a noite da estrela (estrelaviva.ts), na mesma moldura
import { aMesa, bateNaCidade, doAlto, naPraca } from './cidadeviva';
import { MOLDURA, plano2, plano3, plano4, plano6 } from './estrelaviva';
import type { CFrame } from './historia1';
import type { VCena } from './vivo';

export const PLANOS_VIVOS: [number, (t: number, p: number) => VCena][] = [[8.2, doAlto], [5.2, naPraca], [3.6, aMesa], [2.9, plano2], [1.7, plano3], [1.85, plano4], [3.8, bateNaCidade], [3.6, plano6]];
export const PROLOGO_VIVO: CFrame[] = [
  {
    items: MOLDURA,
    line: ['todos', 'ver', 'casa', 'mem'],
    draw: PLANOS_VIVOS.reduce((a, p) => a + p[0], 0),
    vivo: (t, passo) => {
      let k = 0;
      let u = t;
      while (k < PLANOS_VIVOS.length - 1 && u >= PLANOS_VIVOS[k][0]) u -= PLANOS_VIVOS[k++][0];
      return PLANOS_VIVOS[k][1](u, passo);
    },
  },
];
