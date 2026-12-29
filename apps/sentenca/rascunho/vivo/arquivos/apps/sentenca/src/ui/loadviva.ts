import type { DaTela, ParaTela } from './loadtrab';

// A ponta de cá da tela de carregamento que anda sozinha (ui/loadtrab.ts; DESIGN.md §341): o canvas dela por cima do jogo e os recados para lá e para cá. Onde não dá (um navegador
// sem isto, o celular), `criaTelaViva` devolve null e o motor pinta a tela como sempre pintou.
export interface TelaViva {
  readonly boa: () => boolean; // já desenha
  readonly acesa: () => boolean; // a frase inteira acesa há um instante
  tam(w: number, h: number): void;
  mostra(sim: boolean, volta?: boolean): void;
  p(p: number, brilho: number): void;
  paleta(lut: Uint8Array<ArrayBuffer>): void;
  vai(): void;
  fim(): void;
  aoSimbolo: ((i: number, n: number) => void) | null;
}
export function criaTelaViva(jogo: HTMLCanvasElement, lut: Uint8Array<ArrayBuffer>, n: number): TelaViva | null {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || !HTMLCanvasElement.prototype.transferControlToOffscreen) return null;
  let w: Worker;
  const c = document.createElement('canvas');
  c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;image-rendering:pixelated';
  try {
    w = new Worker(new URL('./loadtrab.ts', import.meta.url), { type: 'module', name: 'carregamento' }); // i18n-ok
    const fora = c.transferControlToOffscreen();
    const copia = new Uint8Array(lut);
    w.postMessage({ k: 'abre', canvas: fora, lut: copia, n } satisfies ParaTela, [fora, copia.buffer]);
  } catch {
    return null;
  }
  jogo.insertAdjacentElement('afterend', c);
  let morta = false as boolean;
  let viva = false;
  let acesa = false;
  let vista = false;
  let [tw, th] = [0, 0];
  let ultimo = '';
  let cores = lut;
  const diz = (m: ParaTela) => !morta && w.postMessage(m);
  const t: TelaViva = {
    boa: () => !morta,
    acesa: () => acesa,
    tam(a, b) {
      if (a === tw && b === th) return;
      [tw, th] = [a, b];
      diz({ k: 'tam', w: a, h: b });
    },
    mostra(sim, volta) {
      if (volta) acesa = false;
      if (volta || sim !== vista) diz({ k: 'mostra', sim, volta });
      vista = sim;
      c.style.display = sim && !morta ? 'block' : 'none';
    },
    p(v, brilho) {
      const k = v.toFixed(4) + brilho;
      if (k === ultimo) return;
      ultimo = k;
      diz({ k: 'p', p: v, brilho });
    },
    paleta(l) {
      if (l === cores) return;
      cores = l;
      diz({ k: 'lut', lut: l });
    },
    vai: () => void diz({ k: 'vai' }),
    fim() {
      morta = true;
      w.terminate();
      c.remove();
    },
    aoSimbolo: null,
  };
  w.onmessage = ({ data: m }: MessageEvent<DaTela>) => {
    if (m.k === 'viva') viva = true;
    else if (m.k === 'simbolo') t.aoSimbolo?.(m.i, m.n);
    else if (m.k === 'acesa') acesa = true;
  };
  // (não abriu, ou caiu: o motor volta a pintar a tela)
  w.onerror = (e) => {
    if (import.meta.env.DEV) console.warn('[tela viva] caiu:', e.message); // i18n-ok
    morta = true;
    c.style.display = 'none';
    w.terminate();
  };
  window.setTimeout(() => !viva && !morta && w.onerror?.(new ErrorEvent('error', { message: 'não respondeu' })), 20000); // i18n-ok
  return t;
}
