// OS MURAIS DOS CRÉDITOS (docs/cap7/textos.md §5.6) · CUMPRIR: duas pessoas e um fogo; vêm outras, uma a uma, sentar-se; ninguém está de capuz. · ABSOLVER: uma estrada, de dia, e alguém que
// anda por ela com um caderno debaixo do braço; as casas do fundo têm gente. O motor: mural.ts. As pessoas são as dos filmes do Contador (ui/conto/gente.ts), sem ninguém que já tenha nome lá.
import { hash } from '../../scene/chalkdraw';
import { espelha, passaro } from '../conto/baldes';
import { chapa, costas, figura, type Corpo } from '../conto/gente';
import { bloco, capuzCaido, pedacos } from '../conto/manto';
import { lajes, pedra } from '../conto/tamanho';
import { comNosBracos, braseiro } from '../conto/escrivaes';
import { passada } from '../conto/tamanho4';
import { cl, de, mix, roda, suave, type P2, type Pose, type Roupa, type VGrupo, type VItem } from '../conto/vivo';
import type { Desenho, Movel, Peca } from './mural';

export const sombra = (x: number, y: number, h: number, k = 0.55): VItem => ({ f: roda(x, y + 0.3, 0.2 * h, 14, 0.032 * h), k, x: true });
export const passo = (t: number, por = 12, fase = 0) => Math.floor(t * por + fase);

// ══ SENTAR-SE ══ numa pedra com o alto em `tampo`, os pés em `gy`, virado para a direita (`d` −1: ao espelho). `u` = de pé 0, sentado 1; as mãos vão para `ma` (medido como se olhasse para a direita)
const senta = (x: number, gy: number, tampo: number, h: number, r: Roupa, t: number, u: number, ma: P2, f: number, fala = 0): Corpo => {
  const p: Pose = { le: [mix(-4, 94, u), mix(-3, 5, u)], ld: [mix(5, 86, u), mix(3, -2, u)], be: [0, 0], bd: [0, 0], inc: mix(4, 9, u) + 16 * Math.sin(Math.PI * u) + 1.2 * Math.sin(t * 1.3 + f), cab: mix(4, -2, u) + 3 * Math.sin(t * 0.7 + f) + 5 * fala * Math.sin(t * 4.3 + f) };
  const R: Roupa = { ...r, rosto: 1, yaw: 90, ombros: 0.7, serio: false };
  const c0 = pedacos(x, 0, h, p, { ...R, pegaE: [x + 6, -20, -1], pegaD: [x + 7, -20, -1] });
  const y = mix(gy, tampo - 0.05 * h - c0.pE[0][1], u);
  const o: P2 = [c0.oE[0], c0.oE[1] + y];
  const v = Math.hypot(ma[0] - o[0], ma[1] - o[1]) || 1;
  const l = Math.min(1, (0.285 * h) / v);
  const e = 0.012 * h * Math.sin(t * 1.8 + f);
  const m = [o[0] + (ma[0] - o[0]) * l, o[1] + (ma[1] - o[1]) * l + e];
  return pedacos(x, y, h, p, { ...R, ri: fala, pegaE: [m[0], m[1], -1], pegaD: [m[0] + 0.03 * h, m[1] - 0.03 * h - 1.6 * e, -1] });
};
const assento = (x: number, gy: number, w: number, h: number, s: number): VItem[] => {
  const f = [[x - w, gy], [x - w * 1.04, gy - h * 0.6], [x - w * 0.86, gy - h], [x + w * 0.8, gy - h * 1.03], [x + w * 1.05, gy - h * 0.66], [x + w, gy]];
  const T = [f[1], f[2], f[3], f[4], [x + w * 0.7, gy - h * 0.72], [x - w * 0.7, gy - h * 0.68]];
  return [{ f: roda(x, gy + 0.2, w * 1.3, 14, w * 0.22), k: 0.55, x: true }, { f, k: 0 }, { f, k: 0.3, t: 5 }, { f: T, k: 0.4, t: 0 }, { p: [...f, f[0]], e: 0.34, t: 1 }, { p: [f[1], [x - w * 0.7, gy - h * 0.68], [x + w * 0.7, gy - h * 0.72], f[4]], fino: true, t: 1 }, ...[0, 1, 2].map((k): VItem => ({ p: [[x + w * (hash(k, s) - 0.5), gy - h * 0.5], [x + w * (hash(k, s) - 0.35), gy - h * 0.2]], apaga: true, fino: true }))];
};

// ══ CUMPRIR ══
const FOGO = { x: 88, y: 34.5 };
// um fogo de giz: línguas que sobem, cada uma no seu tempo, da brasa ao branco; e as fagulhas
const labaredas = (t: number, a: number): VItem[] => {
  const o: VItem[] = [];
  const { x, y } = FOGO;
  const lingua = (cx: number, w: number, h: number, f: number, k: number, tom: number): VItem => {
    const b = Math.sin(t * 5.1 + f) * 0.5 + Math.sin(t * 8.7 + f * 2.3) * 0.3;
    const H = h * a * (0.82 + 0.18 * Math.sin(t * 6.3 + f * 1.7) + 0.08 * Math.sin(t * 13 + f));
    const E: number[][] = [];
    const Dd: number[][] = [];
    for (let i = 0; i <= 7; i++) { const u = i / 7; const r = w * (Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.2)) ** 0.8) * (1 - u ** 2.6); const c = cx + b * w * u * u * 1.3 + 0.3 * w * Math.sin(u * 5 - t * 7 + f) * u; E.push([c - r, y - H * u]); Dd.unshift([c + r, y - H * u]); }
    return { f: [...E, ...Dd], k, t: tom };
  };
  const L: [number, number, number, number][] = [[-3.9, 1.7, 8, 1], [3.7, 1.8, 9, 4], [-1.6, 2.4, 13.5, 2.2], [1.7, 2.3, 12, 3.1], [0.1, 2.6, 16, 0.4]];
  for (const [dx, w, h, f] of L) o.push({ ...lingua(x + dx, w * 1.16, h * 1.06, f, 0, 8), k: 0 } as VItem, lingua(x + dx, w * 1.12, h * 1.04, f, 0.9, 8));
  for (const [dx, w, h, f] of L) o.push(lingua(x + dx * 0.92, w * 0.74, h * 0.74, f, 0.95, 6));
  for (const [dx, w, h, f] of L.slice(2)) o.push(lingua(x + dx * 0.8, w * 0.4, h * 0.42, f, 1, 3));
  for (let k = 0; k < 11; k++) { const v = (hash(k, 3) + t * (0.24 + 0.2 * hash(k, 4))) % 1; if (v < a) o.push({ dot: [x + 7 * (hash(k, 5) - 0.5) + 3 * Math.sin(v * 7 + k) * v, y - 8 - 27 * v, 0.24 * (1.25 - v)], t: v < 0.5 ? 6 : 8 }); }
  return o;
};
interface Vem { k: number; x: number; gy: number; h: number; d: 1 | -1; r: Roupa; de: number; leva?: 'trouxa' | 'pao' }
// quem vem: ninguém dos filmes. O último traz pão
const VEM: Vem[] = [
  { k: 0.38, x: 66.5, gy: 39.5, h: 26, d: 1, r: { saia: 0.25, listras: 2, cabelo: 'solto', cheio: 0.5 }, de: 42 },
  { k: 0.47, x: 108.5, gy: 38.6, h: 27, d: -1, r: { saia: 0.11, listras: 3, cabelo: 'curto', barba: true, cheio: 0.4 }, de: 128, leva: 'trouxa' },
  { k: 0.56, x: 75.5, gy: 35.6, h: 24.5, d: 1, r: { saia: 0.1, listras: 1, cabelo: 'curto', cheio: 0.62 }, de: 42 },
  { k: 0.65, x: 100.4, gy: 35.6, h: 24, d: -1, r: { saia: 0.26, listras: 1, cabelo: 'pano', cheio: 0.42 }, de: 128 },
  { k: 0.74, x: 113.5, gy: 47.5, h: 27, d: -1, r: { saia: 0.22, listras: 2, cabelo: 'coque', cheio: 0.55 }, de: 128, leva: 'pao' },
];
const VAI = 12; // (o passo deles, em unidades por segundo: anda-se pelo relógio, e não pelos créditos, que podem durar 40 s ou 2 min)
const levam = (v: Vem) => Math.abs(v.x - v.de) / VAI;
// `q` = há quantos segundos entrou
const chega = (v: Vem, t: number, q: number): VGrupo[] => {
  const ka = cl(q / levam(v));
  const u = suave((q - levam(v)) / 0.9);
  const f = v.k * 40;
  const dist = Math.abs(v.x - v.de);
  const s = dist * ka;
  const x = v.x - v.d * (dist - s);
  const g: VItem[] = [];
  const fala = u >= 1 ? Math.max(0, Math.sin(t * 0.31 + f)) ** 6 : 0;
  let i: VItem[];
  if (u <= 0) {
    const ps = passada(s, v.h, 1);
    const R: Roupa = { ...v.r, rosto: 1, yaw: 90 };
    const m: P2 = [v.x + 0.15 * v.h, v.gy - 0.44 * v.h];
    i = v.leva ? comNosBracos(pedacos(v.x, v.gy, v.h, ps, { ...R, cotovelo: true, pegaE: [m[0], m[1], -1], pegaD: [m[0] + 0.05 * v.h, m[1] - 0.02 * v.h, -1] }), v.h, coisa(v.leva, m[0] + 0.02 * v.h, m[1] - 0.01 * v.h, v.h)) : figura(v.x, v.gy, v.h, ps, R);
    g.push(sombra(v.x, v.gy, v.h));
  } else {
    const c = senta(v.x, v.gy, v.gy - 0.25 * v.h, v.h, v.r, t, u, v.leva === 'pao' ? [v.x + 0.16 * v.h, v.gy - 0.42 * v.h] : [v.x + 0.6 * v.h, v.gy - 0.5 * v.h - 0.03 * v.h * Math.sin(t * 0.9 + f)], f, fala);
    i = v.leva === 'pao' ? comNosBracos(c, v.h, coisa('pao', c.bE[2][0] + 0.03 * v.h, c.bE[2][1] - 0.02 * v.h, v.h)) : bloco(c.ps, v.h);
    if (v.leva === 'trouxa') g.push(...coisa('trouxa', v.x - 0.2 * v.h, v.gy - 0.02 * v.h, v.h));
  }
  const tudo = [...g, ...(v.d < 0 ? espelha(i, v.x) : i)];
  return [{ i: tudo, dx: x - v.x, ferve: 0, treme: 0.1 }, ];
};
export const coisa = (q: 'trouxa' | 'pao', x: number, y: number, h: number): VItem[] => {
  const s = 0.09 * h;
  if (q === 'pao') { const f = chapa([[x - s, y + 0.1 * s], [x - 0.6 * s, y - 0.55 * s], [x + 0.6 * s, y - 0.6 * s], [x + 1.05 * s, y + 0.05 * s], [x + 0.6 * s, y + 0.5 * s], [x - 0.6 * s, y + 0.5 * s]], 2); return [{ f: f(0.32), k: 0 }, { f: f(0), k: 0.9, t: 1 }, ...[-0.4, 0.05, 0.5].map((k): VItem => ({ p: [[x + (k - 0.12) * s, y - 0.42 * s], [x + (k + 0.12) * s, y + 0.1 * s]], apaga: true, e: 0.14 * s }))]; }
  const f = chapa([[x - 1.1 * s, y], [x - 0.95 * s, y - 0.85 * s], [x - 0.1 * s, y - 1.3 * s], [x + 0.9 * s, y - 0.9 * s], [x + 1.1 * s, y]], 2);
  return [{ f: f(0.32), k: 0 }, { f: f(0), k: 0.5, t: 0 }, { p: [...f(0), f(0)[0]], e: 0.3, t: 2 }, { p: [[x - 0.1 * s, y - 1.25 * s], [x - 0.5 * s, y - 1.75 * s], [x - 0.05 * s, y - 1.5 * s], [x + 0.4 * s, y - 1.8 * s], [x + 0.05 * s, y - 1.25 * s]], e: 0.3, t: 2 }];
};
// os dois primeiros, de costas para nós, ombro a ombro com o fogo no meio. Ela tem o manto, com o capuz caído; ele, uma túnica
const deCostas = (ela: boolean, t: number): VItem[] => {
  const x = ela ? 101.5 : 74.5;
  const y = 42.6 + 0.12 * Math.sin(t * 1.4 + (ela ? 2 : 0));
  const R = 3.05;
  const vira = 4 * Math.sin(t * 0.37 + (ela ? 1.2 : 0)) * (ela ? -1 : 1);
  const c = costas(x, y, R, { cab: vira, cabelo: ela ? 'coque' : 'curto', bordado: 1, vento: 0, t: 0, cheio: ela ? 0.26 : 0.56 });
  if (!ela) return c;
  // o capuz, caído nas costas: um saco largo de pano, no meio dos ombros
  const cp = capuzCaido(x, y + 1.72 * R, 1.28 * R, 0);
  const saco = chapa([[x - 1.25 * R, y + 1.55 * R], [x, y + 2.0 * R], [x + 1.25 * R, y + 1.55 * R], [x + 1.3 * R, y + 2.5 * R], [x + 0.75 * R, y + 3.6 * R], [x, y + 4.15 * R], [x - 0.75 * R, y + 3.6 * R], [x - 1.3 * R, y + 2.5 * R]], 2);
  return [...c, { f: saco(0.4), k: 0 }, { f: saco(0.1), k: 0.97 }, { f: saco(-0.3), k: 0.2, t: 4 }, { p: [[x - 0.9 * R, y + 1.95 * R], [x - 0.35 * R, y + 2.5 * R], [x + 0.35 * R, y + 2.5 * R], [x + 0.9 * R, y + 1.95 * R]], c: true, e: 0.09 * R, t: 0 }, { p: [[x - 0.8 * R, y + 2.7 * R], [x - 0.1 * R, y + 3.35 * R], [x + 0.6 * R, y + 2.85 * R]], c: true, fino: true, t: 5 }, ...cp.frente.fs.map((f): VItem => ({ p: [...f(0), f(0)[0]], fino: true, t: 1 }))];
};
// há quantos segundos os créditos passaram por `de` (aberto no meio: a conta de uns 45 s de créditos)
const relogio = () => { const q = new Map<number, number>(); return (de: number, t: number, k: number) => { if (k < de) return -1; let a = q.get(de); if (a === undefined) q.set(de, (a = t - (k - de) * 45)); return t - a; }; };
export const cumprir = (): Desenho => {
  const desde = relogio();
  const luzP = (x: number, y: number) => cl(0.1 + 0.6 * Math.exp(-((x - FOGO.x) ** 2) / 900 - (y - 20) ** 2 / 420) - 0.004 * Math.abs(x - 88));
  const luzC = (x: number, y: number) => cl(0.1 + 0.56 * Math.exp(-((x - FOGO.x) ** 2) / 800 - (y - 40) ** 2 / 190));
  const pecas: Peca[] = [
    { de: 0, ate: 0.09, area: true, g: () => [{ i: pedra(36, 128, -12, 30, 7, 23, luzP), ferve: 0 }] },
    { de: 0.05, ate: 0.13, area: true, g: () => [{ i: lajes(36, 128, 30, 64, 88, luzC), ferve: 0 }] },
    { de: 0.12, ate: 0.165, g: () => [{ i: braseiro(FOGO.x, FOGO.y, 12, 6.6), ferve: 0 }] },
    ...VEM.map((v): Peca => ({ de: v.k - 0.03, ate: v.k, g: () => [{ i: assento(v.x - 0.02 * v.h * v.d, v.gy + 0.2, 0.15 * v.h, 0.25 * v.h, v.k * 100), ferve: 0 }] })),
  ];
  const acende = (k: number) => de(k, 0.165, 0.2);
  return {
    cor: {
      papel: [0, 0, 0], ceu: [[7, 8, 17], [24, 24, 46]], somem: [44, 60],
      tons: { [-1]: [138, 138, 158], 0: [150, 148, 172], 1: [176, 174, 192], 2: [204, 201, 208], 3: [236, 233, 228], 4: [52, 56, 88], 5: [88, 92, 130], 6: [255, 186, 92], 7: [140, 220, 232], 8: [226, 92, 34], 9: [255, 255, 255] },
      quente: { [-1]: [176, 140, 118], 0: [204, 164, 128], 1: [230, 190, 146], 2: [248, 214, 168], 3: [255, 238, 202], 4: [92, 62, 62], 5: [146, 104, 88], 6: [255, 192, 96], 7: [255, 220, 160], 8: [236, 96, 32], 9: [255, 255, 255] },
    },
    fogo: { x: FOGO.x, y: 34, r: 35, forca: (t, k) => acende(k) * (1.12 + 0.03 * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 11.7 + 1)) },
    pecas,
    quadro: (t, k) => {
      const m: Movel[] = [];
      const poe = (v: Vem) => {
        if (k < v.k) return;
        const q = desde(v.k, t, k);
        const anda = q < levam(v) + 0.95;
        const ka = cl(q / levam(v));
        const dist = Math.abs(v.x - v.de);
        const x = -v.d * dist * (1 - ka); // (a folha vai com ele)
        m.push({ id: `v${v.k}`, n: anda ? passo(t) : 1e6 + passo(t, 4, v.k * 7), c: [v.x - 17, v.gy - 31, v.x + 17, v.gy + 3], dx: x, g: () => chega(v, t, q).map((g) => ({ ...g, dx: 0 })) });
      };
      VEM.filter((v) => v.gy < 41).forEach(poe);
      if (k > 0.165) m.push({ id: 'fogo', n: passo(t), c: [FOGO.x - 12, -4, FOGO.x + 12, FOGO.y + 0.6], g: () => [{ i: labaredas(t, acende(k)), ferve: 0 }] });
      VEM.filter((v) => v.gy >= 41).forEach(poe);
      for (const ela of [false, true]) m.push({ id: ela ? 'ela' : 'ele', n: passo(t, 3, ela ? 0.5 : 0), u: cl((k - (ela ? 0.3 : 0.2)) / 0.09), c: ela ? [90, 37, 114, 60] : [63, 37, 87, 60], g: () => [{ i: deCostas(ela, t), ferve: 0, treme: 0.08 }] });
      return m;
    },
  };
};

// ══ ABSOLVER ══ de dia. Quem anda fica sempre no mesmo lugar do quadro: o que passa é o mundo, o que está perto mais depressa
const ESTRADA = 52.6;
const PASSO = 17; // (o que ele anda, por segundo)
export interface CasaL { x: number; w: number; h: number; y: number; gente: number; s: number }
const CASAS: CasaL[] = Array.from({ length: 24 }, (_, n) => ({ x: 84 + n * 37 + 9 * hash(n, 2), w: 15 + 5 * hash(n, 3), h: 9 + 3.4 * hash(n, 4), y: 30.4 + 1.9 * hash(n, 5), gente: n % 5, s: n }));
export const casaL = (c: CasaL, t: number): VItem[] => {
  const { w, h, s } = c;
  const o: VItem[] = [];
  const P = [[0, 0], [0, -h], [w, -h], [w, 0]];
  const tel = [[-1.2, -h + 0.3], [w * 0.2, -h - h * 0.62], [w * 0.8, -h - h * 0.62], [w + 1.2, -h + 0.3]];
  // a chaminé e o fumo
  const cx = w * (0.3 + 0.35 * hash(s, 6));
  if (s % 3 !== 1) {
    for (let k = 0; k < 7; k++) { const v = (k / 7 + t * 0.09) % 1; o.push({ f: roda(cx + 5.5 * v * v + 0.8 * Math.sin(v * 6 + s), -h * 1.72 - 9.5 * v, 0.7 + 1.5 * v, 10, 0.6 + 1.1 * v), k: 0.5 * (1 - v), t: 2, v: true }); }
    o.push({ f: [[cx - 0.8, -h * 1.4], [cx - 0.8, -h * 1.75], [cx + 0.8, -h * 1.75], [cx + 0.8, -h * 1.4]], k: 0.6, t: 5 }, { p: [[cx - 0.8, -h * 1.4], [cx - 0.8, -h * 1.75], [cx + 0.8, -h * 1.75], [cx + 0.8, -h * 1.4]], fino: true, t: 2 });
  }
  o.push({ f: P, k: 0 }, { f: P, k: 0.62, t: 5 }, { p: [P[0], P[1], P[2], P[3]], e: 0.24, t: 2 }, { f: tel, k: 0 }, { f: tel, k: 0.72, t: 4 }, { p: [...tel, tel[0]], e: 0.26, t: 2 });
  for (let r = 1; r < 4; r++) { const v = r / 4; const a = mix(tel[1][0], tel[0][0], v); const b = mix(tel[2][0], tel[3][0], v); const y = mix(tel[1][1], tel[0][1], v); o.push({ p: Array.from({ length: 9 }, (_, i) => [mix(a, b, i / 8), y + (i % 2 ? 0.3 : -0.1)]), fino: true, t: 0 }); }
  for (let k = 0; k < 9; k++) { const a = 1 + (w - 4) * hash(k, s + 9); const b = -0.8 - (h - 2) * hash(k, s + 19); o.push({ p: [[a, b], [a + 1.5, b]], fino: true, t: 4 }); }
  // a porta e a janela, abertas
  const px = w * 0.24;
  const jx = w * 0.7;
  o.push({ f: [[px - 1.6, 0], [px - 1.6, -5.4], [px + 1.6, -5.4], [px + 1.6, 0]], k: 0 }, { p: [[px - 1.6, 0], [px - 1.6, -5.4], [px + 1.6, -5.4], [px + 1.6, 0]], e: 0.24, t: 2 }, { f: [[jx - 1.8, -3.2], [jx - 1.8, -6.6], [jx + 1.8, -6.6], [jx + 1.8, -3.2]], k: 0 }, { p: [...[[jx - 1.8, -3.2], [jx - 1.8, -6.6], [jx + 1.8, -6.6], [jx + 1.8, -3.2], [jx - 1.8, -3.2]]], e: 0.24, t: 2 });
  // a gente da casa
  const R: Roupa[] = [{ saia: 0.24, listras: 1, cabelo: 'coque' }, { saia: 0.1, cabelo: 'curto' }, { saia: 0.25, cabelo: 'pano' }];
  const Q = R[s % 3];
  const ac = Math.sin(t * 5 + s);
  if (c.gente === 0) o.push(...figura(px + 3.4, 0.6, 7.6, { le: [-5, -3], ld: [6, 3], be: [-14, -8], bd: [148 + 16 * ac, 164 + 24 * ac] }, Q)); // (acena)
  else if (c.gente === 1) { // (estende a roupa)
    const [a, b] = [w + 1.4, w + 13];
    o.push({ p: [[a, 0], [a, -6.8]], e: 0.26, t: 1 }, { p: [[b, 0], [b, -6.8]], e: 0.26, t: 1 }, { p: [[a, -6.6], [(a + b) / 2, -5.9], [b, -6.6]], c: true, fino: true, t: 2 });
    for (let k = 0; k < 3; k++) { const q = a + 1.6 + k * 2.5; const v = 0.35 * Math.sin(t * 2.4 + k); const f = [[q, -6.1], [q + 1.9, -6], [q + 2 + v, -3], [q + 0.1 + v, -3.1]]; o.push({ f, k: 0 }, { f, k: 0.9, t: 2 }); }
    o.push(...figura(b - 2.2, 0.8, 7.6, { le: [-5, -3], ld: [6, 3], be: [-152, -168], bd: [-120 + 8 * ac, -160], inc: -4 }, Q));
  } else if (c.gente === 2) for (let k = 0; k < 2; k++) { const v = t * 0.55 + k * 0.42; const a = (v % 2) < 1 ? v % 1 : 1 - (v % 1); const d = (v % 2) < 1 ? 1 : -1; const f = figura(0, 0, 5.4, passada(a * 15 + 40, 5.4, 1, k), { crianca: true, saia: 0.1, cabelo: 'curto' }); o.push(...(d < 0 ? espelha(f, 0) : f).map((i) => anda(i, w * 0.1 + a * 15, 1.4 + k * 0.7))); } // (dois miúdos a correr)
  else if (c.gente === 3) { // (na janela, com os braços no parapeito; outro à porta, sentado no degrau)
    o.push({ f: roda(jx + 0.25 * ac * 0.4, -5.1, 0.74, 10, 0.86), k: 1, t: 2 }, { f: [[jx - 1.1, -3.2], [jx - 0.8, -4.2], [jx + 0.8, -4.2], [jx + 1.1, -3.2]], k: 0.9, t: 0 });
    o.push(...figura(px + 2.8, 0.5, 7.8, { le: [-5, -3], ld: [6, 3], be: [-20, 30], bd: [20, -30], cab: 6 * Math.sin(t * 0.9 + s) }, Q));
  } else if (c.gente === 4) { // (no telhado, a pôr uma telha)
    const sobe = Math.max(0, Math.sin(t * 3.4 + s));
    o.push({ p: [[w + 0.5, 0.4], [w * 0.84, -h - 1.4]], e: 0.24, t: 1 }, { p: [[w + 1.8, 0.4], [w * 0.92, -h - 1.4]], e: 0.24, t: 1 }, ...[0.15, 0.35, 0.55, 0.75].map((v): VItem => ({ p: [[mix(w + 0.5, w * 0.84, v), mix(0.4, -h - 1.4, v)], [mix(w + 1.8, w * 0.92, v), mix(0.4, -h - 1.4, v)]], fino: true, t: 1 })));
    o.push(...figura(w * 0.62, -h * 1.34, 7.4, { le: [-30, 34], ld: [30, -34], be: [40 + 60 * sobe, 60 + 70 * sobe], bd: [30, 60], inc: 22, cab: 8 }, Q));
  }
  return o;
};
export const anda = (i: VItem, dx: number, dy: number): VItem => ('dot' in i ? { ...i, dot: [i.dot[0] + dx, i.dot[1] + dy, i.dot[2]] } : 'f' in i ? { ...i, f: i.f.map(([a, b]) => [a + dx, b + dy]) } : 'p' in i ? { ...i, p: i.p.map(([a, b]) => [a + dx, b + dy]) } : i);
// o que há no campo, à beira da estrada: árvore, cerca, meda de palha, muro velho, marco com um pássaro
const beira = (n: number, t: number): VItem[] => {
  const q = n % 5;
  const s = n * 7 + 1;
  if (q === 0 || q === 3) {
    const h = q ? 15 : 19;
    const o: VItem[] = [{ f: roda(1, 0.3, h * 0.36, 16, 1), k: 0.4, x: true }];
    const tr = [[-0.8, 0], [-0.55, -h * 0.4], [0.55, -h * 0.4], [0.9, 0]];
    o.push({ f: tr, k: 0 }, { f: tr, k: 0.6, t: 5 }, { p: [tr[0], tr[1]], e: 0.26, t: 1 }, { p: [tr[3], tr[2]], e: 0.26, t: 1 });
    for (let k = 0; k < 7; k++) { const a = hash(k, s) * 6.28; const d = h * 0.2 * hash(k, s + 1) ** 0.5; const v = 0.25 * Math.sin(t * 1.5 + k); const [x, y, r] = [d * Math.cos(a) * 1.3 + v, -h * 0.66 + d * Math.sin(a), h * (0.17 + 0.08 * hash(k, s + 2))]; o.push({ f: roda(x, y, r + 0.35, 14, r * 0.86 + 0.35), k: 0.9, t: 1 }, { f: roda(x, y, r, 14, r * 0.86), k: 0 }, { f: roda(x, y, r, 14, r * 0.86), k: 0.52, t: 5 }); }
    for (let k = 0; k < 26; k++) { const a = hash(k, s + 5) * 6.28; const d = h * 0.32 * hash(k, s + 6) ** 0.5; const [x, y] = [d * Math.cos(a) * 1.2, -h * 0.66 + d * Math.sin(a) * 0.9]; o.push({ p: [[x - 0.5, y + 0.2], [x, y - 0.35], [x + 0.5, y + 0.2]], fino: true, t: k % 3 ? 1 : 2 }); }
    return o;
  }
  if (q === 1) return Array.from({ length: 5 }, (_, k) => k * 5.4).flatMap((x, k): VItem[] => [{ p: [[x, 0.2], [x + 0.2, -4.6 - 0.6 * hash(k, s)]], e: 0.5, t: 1 }, ...(k < 4 ? [-3.7, -1.9].map((y, r): VItem => ({ p: [[x, y], [x + 2.7, y + 0.3], [x + 5.4, y + (hash(k + r, s) - 0.5)]], e: 0.36, t: 0 })) : [])]);
  if (q === 2) { const f = chapa([[-5, 0], [-4.6, -3.4], [-2.4, -6.6], [0, -7.6], [2.6, -6.4], [4.6, -3.2], [5, 0]], 2); return [{ f: roda(0.6, 0.3, 6.4, 16, 0.9), k: 0.4, x: true }, { f: f(0), k: 0 }, { f: f(0), k: 0.78, t: 0 }, { p: f(0), e: 0.3, t: 2 }, ...Array.from({ length: 26 }, (_, k): VItem => { const x = 8.4 * (hash(k, s) - 0.5); const y = -0.6 - (6.4 - 0.32 * x * x) * hash(k, s + 1); return { p: [[x, y], [x + 0.35 * Math.sign(x), y + 1.2]], apaga: k % 2 === 0, fino: true, t: 3 }; }), { p: [[3.4, 0.2], [6.2, -8.4]], e: 0.3, t: 1 }]; }
  return [...Array.from({ length: 11 }, (_, k): VItem[] => { const r = k < 5 ? 0 : k < 9 ? 1 : 2; const x = [k, k - 4.4, k - 8][r] * 2.9 - 5; const y = -r * 1.7; const w = 2.5 + 0.4 * hash(k, s); const f = [[x, y], [x + 0.1, y - 1.5], [x + w, y - 1.55], [x + w + 0.1, y]]; return [{ f, k: 0 }, { f, k: 0.7, t: k % 3 ? 5 : 0 }, { p: [...f, f[0]], fino: true, t: 2 }]; }).flat(), ...passaro(1.6, -5.2, 2.2, 1, 0, 0, t)];
};
// o caderno: capa escura, atada, com as folhas à vista em baixo; sai-lhe para trás e para a frente do braço
const caderno = (x: number, y: number, h: number): VItem[] => {
  const at = (p: number, q: number) => [x + (p - 0.12 * q) * h, y + (q + 0.12 * p) * h];
  const R = (a: number, b: number, c: number, e: number) => [at(a, b), at(c, b), at(c, e), at(a, e)];
  const C = R(-0.15, -0.075, 0.15, 0.075);
  return [{ f: R(-0.163, -0.088, 0.163, 0.1), k: 0 }, { f: R(-0.145, 0.06, 0.145, 0.09), k: 1, t: 3 }, { f: C, k: 0 }, { f: C, k: 0.95, t: 8 }, { p: [...C, C[0]], e: 0.36, t: 3 }, { p: [at(-0.1, -0.07), at(-0.1, 0.07)], e: 0.3, t: 3 }, { p: [at(-0.145, 0.075), at(0.145, 0.075)], apaga: true, fino: true }];
};
const caminhante = (t: number, dist: number, u: number): VItem[] => {
  const h = 30;
  const x = 0;
  const p = passada(dist, h, 1);
  const ps: Pose = u > 0 ? p : { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 1, cab: 0 };
  const f = dist / (0.36 * h) * (Math.PI / 2);
  // o caderno, debaixo do braço de cá: apertado contra o corpo, a mão por baixo dele
  const m: P2 = [x + 0.085 * h, -0.455 * h + 0.004 * h * Math.sin(2 * f)];
  const c = pedacos(x, 0, h, { ...ps, cab: -5 + 2.5 * Math.sin(t * 0.5) }, { saia: 0.12, listras: 1, cabelo: 'curto', cheio: 0.7, rosto: 1, yaw: 90, ombros: 0.75, cotovelo: true, vento: -0.25 + 0.12 * Math.sin(t * 2.2), pegaE: [m[0], m[1], -1], pegaD: [x + 0.19 * h * Math.sin(f) + 0.03 * h, -0.4 * h - 0.03 * h * Math.abs(Math.sin(f)), -1] });
  return [sombra(x - 1.4, 0, h, 0.6), ...comNosBracos(c, h, caderno(x - 0.02 * h, -0.545 * h, h), 1)];
};
export const absolver = (): Desenho => {
  const desde = relogio();
  const morro = (x: number, a: number, s: number) => a - 5 * Math.sin(x * 0.045 + s) - 2.4 * Math.sin(x * 0.11 + s * 2.1);
  const crista = (a: number, s: number) => Array.from({ length: 24 }, (_, k) => [34 + k * 4, morro(34 + k * 4, a, s)]);
  const C1 = crista(21, 0.7);
  const C2 = crista(27, 3.1);
  const campo = (P: number[][], k: number, t: number): VItem[] => { const f = [...P, [130, 62], [34, 62]]; return [{ f, k: 0 }, { f, k, t }]; };
  const pecas: Peca[] = [
    // a estrada, primeiro: os dois lados dela
    { de: 0, ate: 0.05, g: () => [{ i: [{ p: Array.from({ length: 24 }, (_, k) => [38 + k * 4, 45.8 + 0.4 * Math.sin(k * 1.7)]), e: 0.42, t: 2 }, { p: Array.from({ length: 24 }, (_, k) => [38 + k * 4, 57.2 + 0.5 * Math.sin(k * 1.3 + 1)]), e: 0.55, t: 2 }], ferve: 0 }] },
    { de: 0.04, ate: 0.1, g: () => [{ i: [{ f: roda(101, 3, 4.6, 26), k: 0 }, { f: roda(101, 3, 4.6, 26), k: 1, t: 3 }, ...Array.from({ length: 12 }, (_, k): VItem => { const a = (k / 12) * 6.283; const r = k % 2 ? 9 : 7.8; return { p: [[101 + Math.sin(a) * 6.2, 3 - Math.cos(a) * 6.2], [101 + Math.sin(a) * r, 3 - Math.cos(a) * r]], e: 0.4, t: 2 }; }), ...([[70, 4, 1], [84, 9.6, 0.7], [115, 11, 0.85]] as const).flatMap(([x, y, s]): VItem[] => [[-3.4, 0.3, 2], [0, -0.7, 2.9], [3.7, 0.2, 2.1], [6.4, 0.6, 1.3]].map(([a, b, r]): VItem => ({ f: roda(x + a * s, y + b * s, r * s, 14, r * 0.62 * s), k: 0.42, t: 0, v: true })))], ferve: 0 }] },
    { de: 0.07, ate: 0.13, area: true, g: () => [{ i: [...campo(C1, 0.34, 4), { p: C1, e: 0.3, t: 0 }, ...campo(C2, 0.5, 4), { p: C2, e: 0.34, t: 1 }, ...Array.from({ length: 60 }, (_, k): VItem => { const x = 36 + 86 * hash(k, 1); const y = mix(morro(x, 27, 3.1) + 1.4, 45, hash(k, 2)); const l = 1 + 2 * hash(k, 3); return { p: [[x, y], [x + l, y - 0.1]], fino: true, t: k % 4 ? 5 : 0 }; })], ferve: 0 }] },
    { de: 0.09, ate: 0.14, area: true, g: () => [{ i: [{ f: [[34, 45.8], [130, 45.8], [130, 57.2], [34, 57.2]], k: 0 }, { f: [[34, 45.8], [130, 45.8], [130, 57.2], [34, 57.2]], k: 0.5, t: 5 }, { f: [[34, 48.6], [130, 48.6], [130, 49.7], [34, 49.7]], k: 0.4, t: 4 }, { f: [[34, 53.6], [130, 53.6], [130, 55], [34, 55]], k: 0.4, t: 4 }, { p: [[34, 45.8], [130, 45.8]], e: 0.42, t: 2 }, { p: [[34, 57.2], [130, 57.2]], e: 0.55, t: 2 }], ferve: 0 }] },
  ];
  const K0 = 0.15;
  return {
    cor: {
      papel: [0, 0, 0], ceu: [[58, 84, 116], [112, 116, 116]], somem: [44, 60],
      tons: { [-1]: [172, 168, 164], 0: [196, 190, 180], 1: [220, 214, 202], 2: [240, 234, 220], 3: [255, 251, 240], 4: [70, 90, 74], 5: [146, 134, 104], 6: [255, 200, 110], 7: [190, 230, 240], 8: [150, 66, 44], 9: [255, 255, 255] },
    },
    pecas,
    quadro: (t, k) => {
      const D = PASSO * Math.max(0, desde(K0, t, k));
      const m: Movel[] = [];
      // três pássaros, lá em cima, que vão e vêm
      if (k > 0.12) m.push({ id: 'aves', n: passo(t, 8), c: [-8, -5, 10, 6], dx: 76 + 24 * Math.sin(t * 0.07), dy: 12 + 3 * Math.sin(t * 0.11), g: () => [{ i: [0, 1, 2].map((j): VItem => { const b = Math.sin(t * 6 + j * 1.4); const [x, y] = [j * 3.4 - 3, (j % 2) * 2.4]; return { p: [[x - 1.5, y - 0.9 * b], [x - 0.6, y - 0.5 * Math.abs(b)], [x, y], [x + 0.6, y - 0.5 * Math.abs(b)], [x + 1.5, y - 0.9 * b]], c: true, e: 0.26, t: 3 }; }), ferve: 0 }] });
      // as casas: riscam-se ao entrar no quadro, e ficam com a gente delas
      for (const c of CASAS) {
        const x = c.x - 0.24 * D;
        if (x > 122 || x < 18) continue;
        const u = Math.max(cl((118 - x) / 16), c.x < 118 ? cl((k - 0.12) / 0.05) : 0) * (k > 0.12 ? 1 : 0);
        m.push({ id: `c${c.s}`, n: passo(t, 6, c.s * 0.37), u, c: [-3, -29, 31, 3], dx: x, dy: c.y, g: () => [{ i: casaL(c, t), ferve: 0, treme: 0.1 }] });
      }
      // a beira de lá da estrada
      for (let n = Math.floor((0.52 * D - 40) / 31); n * 31 - 0.52 * D < 90; n++) {
        const x = 44 + n * 31 + 9 * hash(n, 8) - 0.52 * D;
        if (n < 0 || x < 14 || x > 134) continue;
        m.push({ id: `b${n}`, n: passo(t, 3, n * 0.4), u: Math.max(cl((126 - x) / 12), 0) * cl((k - 0.12 - (D ? 0 : 0.02 * hash(n, 3))) / 0.03), c: [-11, -21, 25, 2], dx: x, dy: 44.6 + 0.9 * hash(n, 9), g: () => [{ i: beira(n + 1, t), ferve: 0, treme: 0.1 }] });
      }
      // as pedras e a erva da estrada
      for (let n = Math.floor((D - 40) / 20); n * 20 - D < 90; n++) {
        const x = 40 + n * 20 - D;
        m.push({ id: `e${((n % 12) + 12) % 12}`, n: 0, u: k > 0.13 ? 1 : 0, c: [0, 45, 22, 61], dx: x, g: () => [{ i: Array.from({ length: 9 }, (_, j): VItem[] => { const s = ((n % 12) + 12) % 12; const [a, b] = [1 + 18 * hash(j, s + 40), j < 6 ? 46.6 + 10 * hash(j, s + 50) : 58 + 1.6 * hash(j, s)]; const r = 0.3 + 0.5 * hash(j, s + 60); return j < 6 ? [{ f: roda(a, b, r * 1.3, 9, r * 0.7), k: 0.9, t: j % 2 ? 0 : 1 }, { p: [[a - r, b + r * 0.8], [a + r * 1.4, b + r * 0.8]], fino: true, t: 4 }] : [-0.9, -0.2, 0.6].map((l): VItem => ({ p: [[a, b + 1], [a + l, b - 1.4]], fino: true, t: 2 })); }).flat(), ferve: 0 }] });
      }
      m.push({ id: 'anda', n: D > 0 ? passo(t) : passo(t, 3), u: cl((k - 0.05) / 0.09), c: [-15, -33, 15, 2], dx: 86, dy: ESTRADA, g: () => [{ i: caminhante(t, D, cl((k - K0) * 200)), ferve: 0, treme: 0.1 }] });
      return m;
    },
  };
};
