import { gente, braseiroCheio, molduraCheia, chaoCheio } from '@/scene/muralgente';
import { muralCanvas, type MItem } from '@/scene/muralgiz';
const o = document.getElementById('o') as HTMLCanvasElement; o.width = 1640; o.height = 1180; const g = o.getContext('2d')!; g.imageSmoothingEnabled = false;
const mk = (det: number): MItem[] => [
  molduraCheia(136, 48), chaoCheio(4, 132, 41.8),
  gente(18, 42, 32.5, { le: [-7, -3], ld: [7, 2], be: [-10, 14], bd: [0, 0], inc: 3 }, { det, rosto: 1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.72, pegaD: [31.5, 19.5, -1], pegaE: [29.5, 24, -1] }),
  gente(43, 42, 34.5, { le: [-13, -8], ld: [17, 1], be: [-16, 12], bd: [0, 0], inc: 8 }, { det, rosto: 1, saia: 0.09, listras: 1, cabelo: 'curto', cheio: 0.42, pegaD: [56.5, 16.5, -1] }),
  braseiroCheio(68, 42, 18, 14.5),
  gente(93, 42, 34, { le: [-15, 0], ld: [12, 6], be: [0, 0], bd: [128, 168], inc: -6 }, { det, rosto: -1, saia: 0.11, listras: 2, cabelo: 'curto', barba: true, cheio: 0.74, pegaE: [79.5, 16.5, 1] }),
  gente(118.5, 42, 32, { le: [-7, -2], ld: [6, 3], be: [0, 0], bd: [22, -30], inc: -3 }, { det, rosto: -1, saia: 0.27, listras: 2, cabelo: 'tranca', cheio: 0.46, pegaE: [105, 19.5, 1] }),
];
(window as any).VAI = 0; let y = 0; for (const det of [38, 38]) { const t0 = performance.now(); const c = muralCanvas(mk(det), { w: 136, h: 48, seed: 5, fundo: 'laje', sulco: true, tone: 0.74, traco: 3, pedra: [60, 56, 58] }); console.log(det, (performance.now() - t0).toFixed(1)); g.drawImage(c, 0, y, c.width * 4, c.height * 4); y += 590; }
