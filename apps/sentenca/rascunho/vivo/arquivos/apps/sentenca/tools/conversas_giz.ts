// As gravuras do caderno que não saem do jogo nem dos filmes do Contador, desenhadas a giz com as mesmas peças (ui/conto/). Unidades: os pixels da gravura (100 × 50). Quem as pinta e
// lhes dá a tinta: conversas_giz.mjs.
import { hash } from '../src/scene/chalkdraw';
import { frase, onde } from '../src/ui/conto/perguntar';
import { dado, gx, gy, junta } from '../src/ui/conto/pecasvivas';
import { costas } from '../src/ui/conto/gente';
import { pintaVivo, roda, type VGrupo, type VItem } from '../src/ui/conto/vivo';
import { C6_PASSOS } from '../src/story/c6textos';
import { C7_LINHAS, C7_PAREDE } from '../src/story/c7textos';
export { criaMural } from '../src/ui/final/mural';
export { pintaVivo };

const cheia = (f: number[][], k: number, t: number, e = 0.5, tb = 2): VItem[] => [{ f, k: 0 }, { f, k, t }, { p: [...f, f[0]], e, t: tb }];
const pedras = (y0: number, y1: number, H: number, k: (x: number, y: number) => number): VItem[] => {
  const o: VItem[] = [];
  for (let r = 0, y = y0; y < y1; r++, y += H)
    for (let n = -1; n < 9; n++) { const x = n * 13 + (r % 2) * 6.5 + 2 * hash(n, r); const w = 13 + 2 * (hash(n + 1, r) - hash(n, r)); const f = [[x + 0.3, y + 0.3], [x + w - 0.3, y + 0.3], [x + w - 0.3, y + H - 0.3], [x + 0.3, y + H - 0.3]]; o.push({ f, k: k(x + w / 2, y + H / 2), t: 5 }, { p: [f[0], f[1]], fino: true, t: 0 }); }
  return o;
};
// a linha no meio de (cx, y), com `w` de largura
const linha = (ws: string[], cx: number, y: number, w: number): VGrupo => { const u = w / onde(ws, 1).w; const L = onde(ws, u).w; return { i: [], pix: frase({ ws, x: cx - L / 2, y, u }) }; };

// ── o último altar (cap. 6, s15), antes: o dado em cima do bloco, na luz de cima; atrás, o nicho ──
const altar = (): VGrupo[] => {
  const N = [[30, 38], [30, 16], ...Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (1 - k / 10); return [50 + 20 * Math.cos(a), 16 - 15 * Math.sin(a)]; }), [70, 16], [70, 38]];
  return [
    { i: pedras(-2, 40, 7, (x, y) => 0.75 - 0.011 * Math.abs(x - 50) - 0.004 * (40 - y)) },
    { i: [...cheia(N, 0.12, 5, 0.9), { p: N.map(([x, y]) => [50 + (x - 50) * 1.12, 38 + (y - 38) * 1.07]), e: 0.5, t: 1 }, { f: [[43, -2], [57, -2], [66, 31], [34, 31]], k: 0.4, t: 0, v: true }] },
    { i: [{ f: [[-2, 40], [102, 40], [102, 52], [-2, 52]], k: 0 }, { f: [[-2, 40], [102, 40], [102, 52], [-2, 52]], k: 0.4, t: 5 }, { p: [[-2, 40], [102, 40]], e: 0.5, t: 1 }, { f: roda(50, 47.5, 30, 24, 3), k: 0.7, x: true }] },
    { i: [...cheia([[33, 31], [67, 31], [67, 47], [33, 47]], 0.62, 5), ...cheia([[30, 27.5], [70, 27.5], [72, 31.6], [28, 31.6]], 1, 2), ...cheia([[28, 31.6], [72, 31.6], [72, 34], [28, 34]], 0.9, 0), ...[41, 50, 59].map((x): VItem => ({ p: [[x, 35.5], [x, 46]], fino: true, t: 4 }))] },
    { i: [{ f: roda(52, 29.6, 8, 18, 1.5), k: 0.9, x: true }, { f: roda(50, 23.6, 8, 16), k: 0 }, ...dado(50, 23.6, 5.2, junta(gx(24), gy(-30)), { e: 0.6 }).map((q): VItem => ('f' in q && q.k ? { ...q, t: 3 } : q))] },
  ];
};
// ── depois: o tampo, de perto, com a linha a giz; e o dado, calado, ao canto ──
const tampo = (): VGrupo[] => [
  { i: pedras(-3, 9, 6, () => 0.25) },
  { i: [...cheia([[8, 8], [92, 8], [106, 44], [-6, 44]], 0.4, 5, 0.7), ...cheia([[-6, 44], [106, 44], [106, 54], [-6, 54]], 0.75, 0, 0.7), ...Array.from({ length: 22 }, (_, k): VItem => { const [x, y] = [6 + 86 * hash(k, 1), 11 + 30 * hash(k, 2)]; return { p: [[x, y], [x + 3 * hash(k, 3) + 1, y - 0.6]], fino: true, t: 0 }; })] },
  linha(C6_PASSOS.linha, 50, 30, 88),
  { i: [{ f: roda(83, 18.6, 7, 18, 1.4), k: 0.9, x: true }, { f: roda(81, 13, 6.6, 16), k: 0 }, ...dado(81, 13, 4.3, junta(gx(26), gy(28)), { e: 0.5 })] },
];
// ── a cadeira do Juiz (cap. 7, s2), vazia, com a primeira linha a passar por diante; em baixo, quem espera, de costas ──
const cadeira = (): VGrupo[] => {
  const S = (l: number) => [[50 + l * 14, 41], [50 + l * 13.2, 20], [50 + l * 26, 27.5], [50 + l * 30, 41]];
  return [
    { i: Array.from({ length: 7 }, (_, k): VItem => ({ p: Array.from({ length: 21 }, (_, j) => { const a = Math.PI * (j / 20); return [50 - (34 + k * 5) * Math.cos(a), 41 - (30 + k * 5) * Math.sin(a)]; }), fino: k > 0, e: 0.4, t: k ? 4 : 5 })) },
    { i: [{ f: [[-2, 41], [102, 41], [102, 52], [-2, 52]], k: 0.5, t: 5 }, { p: [[-2, 41], [102, 41]], e: 0.4, t: 0 }] },
    { i: [...cheia([[31, 41], [33, -4], [67, -4], [69, 41]], 0.3, 5, 0.5, 0), ...cheia([[36.4, 41], [38, -4], [62, -4], [63.6, 41]], 0.75, 5, 0.7), { f: [[41, 24], [42, -4], [58, -4], [59, 24]], k: 0.5, t: 0, v: true }] },
    { i: [...cheia(S(-1), 0.8, 0, 0.7), ...cheia(S(1), 0.55, 5, 0.7), ...cheia([[38, 41], [38, 27.5], [62, 27.5], [62, 41]], 0.12, 5, 0.6), ...cheia([[36.6, 24.6], [63.4, 24.6], [63.4, 27.8], [36.6, 27.8]], 1, 2, 0.6)] },
    { i: [...cheia([[16, 41.4], [84, 41.4], [87, 45], [13, 45]], 0.85, 0, 0.6), ...cheia([[13, 45], [87, 45], [87, 47], [13, 47]], 0.4, 5, 0.5)] },
    { i: [{ f: [[6, 6.6], [94, 6.6], [94, 18.4], [6, 18.4]], k: 0.86, x: true }] },
    linha(C7_LINHAS[0], 50, 12.5, 82),
    { i: [...costas(9.5, 42, 2.5, { cab: -8, cabelo: 'curto', bordado: 1, vento: 0, t: 0, cheio: 0.7 }), ...costas(91, 43, 2.5, { cab: 6, cabelo: 'coque', bordado: 1, vento: 0, t: 0, cheio: 0.4 })] },
  ];
};
// ── a parede lisa (cap. 7, s3): a sentença, e a casa vazia; a luz vem das costas ──
const parede = (): VGrupo[] => {
  const f = [[-2, -2], [102, -2], [102, 40], [-2, 40]];
  const q = [[74.5, 11], [91.5, 11], [91.5, 28], [74.5, 28]];
  return [
    { i: [{ f, k: 0.3, t: 5 }, { f: roda(52, 21, 58, 30, 21), k: 0.35, t: 5, v: true }, { f: [[-2, 40], [102, 40], [102, 52], [-2, 52]], k: 0 }, { f: [[-2, 40], [102, 40], [102, 52], [-2, 52]], k: 0.35, t: 5 }, { f: [[24, 52], [36, 40], [66, 40], [78, 52]], k: 0.9, t: 2, v: true }, { p: [[-2, 40], [102, 40]], e: 0.6, t: 2 }] },
    { i: [{ f: q, k: 0 }, { f: q, k: 0.08, t: 5 }, { p: [...q, q[0]], e: 0.7, t: 2 }] },
    linha(C7_PAREDE.frase, 38, 19.5, 58),
  ];
};
export const GIZ: Record<string, () => VGrupo[]> = { 'silencio-a': altar, 'silencio-b': tampo, 'veredito-a': cadeira, 'veredito-b': parede };
