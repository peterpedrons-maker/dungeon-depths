// OS MURAIS DOS CRÉDITOS (docs/cap7/textos.md §5.6) · CUMPRIR: duas pessoas e um fogo; vêm outras, uma a uma, sentar-se; ninguém está de capuz. · ABSOLVER: uma estrada, de dia, e alguém que
// anda por ela com um caderno debaixo do braço; as casas do fundo têm gente. O motor: mural.ts. As pessoas são as dos filmes do Contador (ui/conto/gente.ts), sem ninguém que já tenha nome lá.
import { hash } from '../../scene/chalkdraw';
import { espelha, passaro } from '../conto/baldes';
import { chapa, costas, figura, type Corpo } from '../conto/gente';
import { bloco, capuzCaido, pedacos } from '../conto/manto';
import { lajes, pedra } from '../conto/tamanho';
import { comNosBracos, braseiro } from '../conto/escrivaes';
import { passada } from '../conto/tamanho4';
import { cl, mix, roda, suave, type P2, type Pose, type Roupa, type VGrupo, type VItem } from '../conto/vivo';
import type { Desenho, Movel, Pag, Vista } from './mural';

export const sombra = (x: number, y: number, h: number, k = 0.55): VItem => ({ f: roda(x, y + 0.3, 0.2 * h, 14, 0.032 * h), k, x: true });
// (uma conta grande, feita uma vez)
export const guarda = <T,>(f: () => T): (() => T) => { let v: T | undefined; return () => (v ??= f()); };
export const passo = (t: number, por = 12, fase = 0) => Math.floor(t * por + fase);

// a vista a passear de `a` a `b`: devagar enquanto há nomes, mais depressa entre uma página e a outra; pára em `chega`
export const passeio = (pags: Pag[], a: number, b: number, chega: number): ((t: number) => number) => {
  const N = Math.ceil(chega * 12);
  const S = [0];
  for (let i = 0; i < N; i++) {
    const t = i / 12;
    const vao = pags.slice(1).reduce((m, p) => Math.max(m, 1 - Math.abs(t - p.ini) / 1.1), 0);
    S.push(S[i] + suave(t / 3) * suave((chega - t) / 5) * (1 + 1.1 * suave(vao)));
  }
  return (t) => { const i = cl(t * 12, 0, N); const k = Math.min(N - 1, Math.floor(i)); return a + ((b - a) * (S[k] + (S[k + 1] - S[k]) * (i - k))) / S[N]; };
};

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
export const assento = (x: number, gy: number, w: number, h: number, s: number): VItem[] => {
  const f = [[x - w, gy], [x - w * 1.04, gy - h * 0.6], [x - w * 0.86, gy - h], [x + w * 0.8, gy - h * 1.03], [x + w * 1.05, gy - h * 0.66], [x + w, gy]];
  const T = [f[1], f[2], f[3], f[4], [x + w * 0.7, gy - h * 0.72], [x - w * 0.7, gy - h * 0.68]];
  return [{ f: roda(x, gy + 0.2, w * 1.3, 14, w * 0.22), k: 0.55, x: true }, { f, k: 0 }, { f, k: 0.3, t: 5 }, { f: T, k: 0.4, t: 0 }, { p: [...f, f[0]], e: 0.34, t: 1 }, { p: [f[1], [x - w * 0.7, gy - h * 0.68], [x + w * 0.7, gy - h * 0.72], f[4]], fino: true, t: 1 }, ...[0, 1, 2].map((k): VItem => ({ p: [[x + w * (hash(k, s) - 0.5), gy - h * 0.5], [x + w * (hash(k, s) - 0.35), gy - h * 0.2]], apaga: true, fino: true }))];
};

// ══ CUMPRIR ══ um corredor da Casa, comprido, de noite. A vista vai por ele até ao fogo que se vê ao fundo; por baixo dos nomes, no friso liso, passa quem também lá vai ter. O fogo está em x = 0
const FOGO = { x: 0, y: 38.5 };
const CHAO = 35; // (onde a parede acaba)
const DE = -118; // (onde a vista começa)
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
  for (let k = 0; k < 11; k++) { const v = (hash(k, 3) + t * (0.24 + 0.2 * hash(k, 4))) % 1; if (v < a) o.push({ dot: [x + 7 * (hash(k, 5) - 0.5) + 3 * Math.sin(v * 7 + k) * v, y - 8 - 15 * v, 0.24 * (1.25 - v)], t: v < 0.5 ? 6 : 8 }); }
  return o;
};
interface Vem { x: number; gy: number; h: number; d: 1 | -1; r: Roupa; t0: number; v: number; leva?: 'trouxa' | 'pao' }
// quem vem: ninguém dos filmes. `t0` = quando entra na tela (< 0: contado de quando a vista chega ao fogo). O último traz pão
const VEM: Vem[] = [
  { x: -21.5, gy: 43.5, h: 26, d: 1, r: { saia: 0.25, listras: 2, cabelo: 'solto', cheio: 0.5 }, t0: 1.4, v: 10 },
  { x: -12.5, gy: 39.8, h: 24.5, d: 1, r: { saia: 0.1, listras: 1, cabelo: 'curto', cheio: 0.62 }, t0: 7, v: 11 },
  { x: 20.5, gy: 42.6, h: 26.5, d: -1, r: { saia: 0.11, listras: 3, cabelo: 'curto', barba: true, cheio: 0.4 }, t0: -7, v: 11, leva: 'trouxa' },
  { x: 12.4, gy: 39.8, h: 24, d: -1, r: { saia: 0.26, listras: 1, cabelo: 'pano', cheio: 0.42 }, t0: -3, v: 11 },
  { x: 25.5, gy: 51.5, h: 27, d: -1, r: { saia: 0.22, listras: 2, cabelo: 'coque', cheio: 0.55 }, t0: 0.01, v: 10, leva: 'pao' },
];
// `falta` = o que ainda tem de andar; `q` = há quantos segundos chegou
const chega = (v: Vem, t: number, falta: number, q: number): VGrupo[] => {
  const u = suave(q / 0.9);
  const f = v.x * 0.7;
  const g: VItem[] = [];
  const fala = u >= 1 ? Math.max(0, Math.sin(t * 0.31 + f)) ** 6 : 0;
  let i: VItem[];
  if (u <= 0) {
    const ps = passada(400 - falta, v.h, 1);
    const R: Roupa = { ...v.r, rosto: 1, yaw: 90, ombros: 0.7 };
    const m: P2 = [v.x + 0.15 * v.h, v.gy - 0.44 * v.h];
    i = v.leva ? comNosBracos(pedacos(v.x, v.gy, v.h, ps, { ...R, cotovelo: true, pegaE: [m[0], m[1], -1], pegaD: [m[0] + 0.05 * v.h, m[1] - 0.02 * v.h, -1] }), v.h, coisa(v.leva, m[0] + 0.02 * v.h, m[1] - 0.01 * v.h, v.h)) : figura(v.x, v.gy, v.h, ps, R);
    g.push(sombra(v.x, v.gy, v.h));
  } else {
    const c = senta(v.x, v.gy, v.gy - 0.25 * v.h, v.h, v.r, t, u, v.leva === 'pao' ? [v.x + 0.16 * v.h, v.gy - 0.42 * v.h] : [v.x + 0.6 * v.h, v.gy - 0.5 * v.h - 0.03 * v.h * Math.sin(t * 0.9 + f)], f, fala);
    i = v.leva === 'pao' ? comNosBracos(c, v.h, coisa('pao', c.bE[2][0] + 0.03 * v.h, c.bE[2][1] - 0.02 * v.h, v.h)) : bloco(c.ps, v.h);
    if (v.leva === 'trouxa') g.push(...coisa('trouxa', v.x - 0.2 * v.h, v.gy - 0.02 * v.h, v.h));
  }
  return [{ i: [...g, ...(v.d < 0 ? espelha(i, v.x) : i)], ferve: 0, treme: 0.1 }];
};
export const coisa = (q: 'trouxa' | 'pao', x: number, y: number, h: number): VItem[] => {
  const s = 0.09 * h;
  if (q === 'pao') { const f = chapa([[x - s, y + 0.1 * s], [x - 0.6 * s, y - 0.55 * s], [x + 0.6 * s, y - 0.6 * s], [x + 1.05 * s, y + 0.05 * s], [x + 0.6 * s, y + 0.5 * s], [x - 0.6 * s, y + 0.5 * s]], 2); return [{ f: f(0.32), k: 0 }, { f: f(0), k: 0.9, t: 1 }, ...[-0.4, 0.05, 0.5].map((k): VItem => ({ p: [[x + (k - 0.12) * s, y - 0.42 * s], [x + (k + 0.12) * s, y + 0.1 * s]], apaga: true, e: 0.14 * s }))]; }
  const f = chapa([[x - 1.1 * s, y], [x - 0.95 * s, y - 0.85 * s], [x - 0.1 * s, y - 1.3 * s], [x + 0.9 * s, y - 0.9 * s], [x + 1.1 * s, y]], 2);
  return [{ f: f(0.32), k: 0 }, { f: f(0), k: 0.5, t: 0 }, { p: [...f(0), f(0)[0]], e: 0.3, t: 2 }, { p: [[x - 0.1 * s, y - 1.25 * s], [x - 0.5 * s, y - 1.75 * s], [x - 0.05 * s, y - 1.5 * s], [x + 0.4 * s, y - 1.8 * s], [x + 0.05 * s, y - 1.25 * s]], e: 0.3, t: 2 }];
};
// os dois primeiros, de costas para nós, ombro a ombro com o fogo no meio. Ela tem o manto, com o capuz caído; ele, uma túnica
const deCostas = (ela: boolean, t: number): VItem[] => {
  const x = ela ? 13.5 : -13.5;
  const y = 46.4 + 0.12 * Math.sin(t * 1.4 + (ela ? 2 : 0));
  const R = 3.05;
  const vira = 4 * Math.sin(t * 0.37 + (ela ? 1.2 : 0)) * (ela ? -1 : 1);
  const c = costas(x, y, R, { cab: vira, cabelo: ela ? 'coque' : 'curto', bordado: 1, vento: 0, t: 0, cheio: ela ? 0.26 : 0.56 });
  if (!ela) return c;
  // o capuz, caído nas costas: um saco largo de pano, no meio dos ombros
  const cp = capuzCaido(x, y + 1.72 * R, 1.28 * R, 0);
  const saco = chapa([[x - 1.25 * R, y + 1.55 * R], [x, y + 2.0 * R], [x + 1.25 * R, y + 1.55 * R], [x + 1.3 * R, y + 2.5 * R], [x + 0.75 * R, y + 3.6 * R], [x, y + 4.15 * R], [x - 0.75 * R, y + 3.6 * R], [x - 1.3 * R, y + 2.5 * R]], 2);
  return [...c, { f: saco(0.4), k: 0 }, { f: saco(0.1), k: 0.97 }, { f: saco(-0.3), k: 0.2, t: 4 }, { p: [[x - 0.9 * R, y + 1.95 * R], [x - 0.35 * R, y + 2.5 * R], [x + 0.35 * R, y + 2.5 * R], [x + 0.9 * R, y + 1.95 * R]], c: true, e: 0.09 * R, t: 0 }, { p: [[x - 0.8 * R, y + 2.7 * R], [x - 0.1 * R, y + 3.35 * R], [x + 0.6 * R, y + 2.85 * R]], c: true, fino: true, t: 5 }, ...cp.frente.fs.map((f): VItem => ({ p: [...f(0), f(0)[0]], fino: true, t: 1 }))];
};
// o corredor: a luz (o luar da fresta, à esquerda; o fogo), a parede com o friso, e o que as pessoas lá deixaram
const LUAR = -146;
const luzP = (x: number, y: number) => cl(0.13 + (y < 14 ? -0.01 : 0.05) + 0.58 * Math.exp(-(x * x) / 1500 - (y - 25) ** 2 / 460) + 0.26 * Math.exp(-((x - LUAR - 13) ** 2) / 420 - (y - 28) ** 2 / 200));
const luzC = (x: number, y: number) => cl(0.2 + 0.52 * Math.exp(-(x * x) / 1300 - (y - 44) ** 2 / 190) + 0.42 * Math.exp(-((x - LUAR - 21) ** 2) / 90 - (y - 43) ** 2 / 26));
const riscado = (P: number[][], k: number, t: number, e = 0.32, b = 1): VItem[] => [{ f: P, k: 0 }, { f: P, k, t }, { p: [...P, P[0]], e, t: b }];
const arco = (x: number, w: number, topo: number, y: number) => [[x - w, y], ...Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1 - k / 12); return [x + w * Math.cos(a), topo + w - w * Math.sin(a)]; }), [x + w, y]];
// uma porta aberta para o escuro, com as pedras do arco
const porta = (x: number, w: number, topo: number): VItem[] => {
  const A = arco(x, w, topo, CHAO);
  const B = arco(x, w + 2.4, topo - 2.4, CHAO);
  return [{ f: B, k: 0 }, { f: B, k: 0.5, t: 5 }, { p: B, e: 0.34, t: 5 }, { f: A, k: 0 }, { p: A, e: 0.34, t: 0 }, ...A.slice(1, -1).filter((_, k) => k % 2 === 0).map(([a, b], k): VItem => { const g = Math.PI * (1 - k / 6); return { p: [[a, b], [a + 2.4 * Math.cos(g), b - 2.4 * Math.sin(g)]], fino: true, t: 0 }; }), ...[0.35, 0.68].flatMap((u): VItem[] => { const y = mix(topo + w, CHAO, u); return [-1, 1].map((l): VItem => ({ p: [[x + l * w, y], [x + l * (w + 2.4), y]], fino: true, t: 0 })); }), { p: [[x - w, CHAO - 1.2], [x + w, CHAO - 1.2]], fino: true, t: 5 }];
};
// os dias contados por alguém: riscos de cinco
export const contagem = (x: number, y: number, n: number, s = 1): VItem[] => Array.from({ length: n }, (_, k): VItem => { const [a, b] = [x + (Math.floor(k / 5) * 5.4 + (k % 5 === 4 ? 0 : (k % 5) * 0.95)) * s, y]; return k % 5 === 4 ? { p: [[a - 0.8 * s, b - 0.7 * s], [a + 3.7 * s, b - 2.3 * s]], e: 0.22, t: 1 } : { p: [[a, b], [a + 0.2 * s, b - 3 * s]], e: 0.22, t: 1 }; });
const PAREDE: () => VItem[] = guarda(() => {
  const i: VItem[] = [...pedra(-206, 100, -20, 15, 8.75, 23, luzP), ...pedra(-206, 100, 15, CHAO, 5, 31, luzP)];
  // a cornija, entre o friso dos nomes e a parede de baixo
  for (let x = -206; x < 100; x += 12) { const P = [[x, 14.4], [x + 12, 14.4], [x + 12, 16.3], [x, 16.3]]; i.push({ f: P, k: 0 }, { f: P, k: Math.min(0.9, 1.7 * luzP(x + 6, 20)), t: 5 }); }
  i.push({ p: [[-206, 14.4], [100, 14.4]], e: 0.26, t: 5 }, { p: [[-206, 16.3], [100, 16.3]], e: 0.3, apaga: true }, { p: [[-206, 16.8], [100, 16.8]], fino: true, t: 5 });
  // a fresta, com o céu lá fora
  i.push(...riscado([[LUAR - 1.7, 28], [LUAR - 1.7, 19.6], [LUAR, 18.2], [LUAR + 1.7, 19.6], [LUAR + 1.7, 28]], 0.95, 7, 0.4, 2));
  i.push(...porta(-112, 5.4, 20), ...porta(-62, 5.4, 20));
  // um nicho, com o que lá puseram: uma tigela e um ramo
  const N = arco(-88, 3.2, 21, 30);
  i.push({ f: N, k: 0 }, { p: [...N, N[0]], e: 0.34, t: 0 }, { p: roda(-88.6, 28.6, 1.5, 10, 0.4), c: true, fino: true, t: 1 }, { p: [[-90, 28.7], [-89.4, 30], [-87.8, 30], [-87.2, 28.7]], e: 0.26, t: 1 }, ...[-0.7, 0, 0.8].map((d): VItem => ({ p: [[-88.6, 28.5], [-88.6 + d, 25.6 - 0.6 * d]], c: true, fino: true, t: 2 })));
  i.push(...contagem(-139, 25, 18), ...contagem(-137, 30, 13), { p: [[-140, 23.7], [-121.5, 23]], e: 0.26, t: 1 });
  i.push(...contagem(-44, 25, 9, 0.9));
  // argolas de ferro, com uma corda esquecida
  for (const x of [-99, -75]) i.push({ p: roda(x, 23.4, 1.1, 10), c: true, e: 0.3, t: 5 });
  i.push({ p: [[-75, 24.4], [-75.6, 27], [-74.6, 30], [-75.2, 33]], c: true, e: 0.34, t: 0 });
  return i;
});
const PISO: () => VItem[] = guarda(() => lajes(-206, 100, CHAO, 66, -56, luzC));
// à nossa frente, ao rés do chão, no escuro: o que se passa ao andar
const PERTO: { x: number; q: number }[] = [{ x: -236, q: 0 }, { x: -205, q: 1 }, { x: -178, q: 2 }, { x: -150, q: 0 }, { x: -124, q: 1 }];
export const aoPe = (q: number): VItem[] => {
  if (q === 0) return [...assento(0, 60, 8, 7.5, 3), ...assento(12.5, 60.6, 5, 4.6, 9)];
  if (q === 1) { const f = chapa([[-3, 60], [-4.6, 55], [-2.4, 50.6], [-2.7, 48.8], [2.7, 48.8], [2.4, 50.6], [4.6, 55], [3, 60]], 2)(0); return [{ f, k: 0 }, { f, k: 0.34, t: 5 }, { p: f, e: 0.42, t: 0 }, { p: roda(0, 48.9, 2.7, 14, 0.7), c: true, e: 0.36, t: 1 }, { p: [[-4.2, 54.6], [0, 55.6], [4.2, 54.6]], c: true, e: 0.3, t: 5 }]; }
  return [-5, 0, 5].flatMap((x, k): VItem[] => riscado([[x - 3, 60], [x - 2.6 + k * 0.2, 54.6], [x + 2.4, 54.2], [x + 2.8, 60]], 0.3, 5, 0.36, 0));
};
export const cumprir = (pags: Pag[]): Desenho => {
  const fogo = pags[pags.length - 1].ini + 0.4; // (quando a vista chega ao fogo)
  const cam = passeio(pags, DE, 0, fogo);
  const pedacosDe = (g: () => VItem[], id: string, ya: number, yb: number) => (v: Vista): Movel[] => {
    const o: Movel[] = [];
    for (let n = Math.floor((v.cam - v.meia) / 48); n * 48 < v.cam + v.meia; n++) o.push({ id: `${id}${n}`, n: 0, c: [n * 48, ya, n * 48 + 48, yb], g: () => [{ i: g(), ferve: 0 }] });
    return o;
  };
  const parede = pedacosDe(PAREDE, 'p', -8.8, CHAO + 0.2);
  const piso = pedacosDe(PISO, 'l', CHAO, 59);
  return {
    cor: {
      papel: [0, 0, 0], fundo: [[7, 8, 17], [24, 24, 46]], fundoQ: [[37, 20, 14], [54, 36, 40]],
      tons: { [-1]: [138, 138, 158], 0: [150, 148, 172], 1: [176, 174, 192], 2: [204, 201, 208], 3: [240, 238, 234], 4: [46, 50, 82], 5: [84, 88, 126], 6: [255, 186, 92], 7: [140, 176, 220], 8: [226, 92, 34], 9: [255, 255, 255] },
      quente: { [-1]: [176, 140, 118], 0: [204, 164, 128], 1: [230, 190, 146], 2: [248, 214, 168], 3: [255, 240, 208], 4: [92, 62, 62], 5: [146, 104, 88], 6: [255, 192, 96], 7: [255, 220, 160], 8: [236, 96, 32], 9: [255, 255, 255] },
    },
    fogo: { x: FOGO.x, y: () => 37, r: 47, f: 1, forca: (t) => 1.1 + 0.03 * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 11.7 + 1) },
    cam,
    letras: { f: 1, y: [-6.6, 13], larg: 124 },
    quadro: (t, v) => {
      const tras = [...parede(v), ...piso(v)];
      // o luar, da fresta ao chão
      tras.push({ id: 'luar', n: 0, c: [LUAR - 3, 18, LUAR + 32, 49], g: () => [{ i: [{ f: [[LUAR - 1.6, 20], [LUAR + 1.6, 18.6], [LUAR + 28, 44], [LUAR + 15, 45.5]], k: 0.13, t: 7, v: true }, { f: [[LUAR - 0.6, 21], [LUAR + 1.2, 20], [LUAR + 25, 44], [LUAR + 18, 45]], k: 0.13, t: 7, v: true }], ferve: 0 }] });
      for (const w of VEM) tras.push({ id: `s${w.x}`, n: 0, c: [w.x - 9, w.gy - 9, w.x + 9, w.gy + 2.6], g: () => [{ i: assento(w.x - 0.02 * w.h * w.d, w.gy + 0.2, 0.15 * w.h, 0.25 * w.h, w.x * 9), ferve: 0 }] });
      const m: Movel[] = [];
      const poe = (w: Vem) => {
        const t0 = w.t0 > 0.1 ? w.t0 : fogo + w.t0;
        if (t < t0) return;
        const de = cam(t0) - w.d * (v.meia + 12);
        const dist = Math.abs(w.x - de);
        const falta = Math.max(0, dist - (t - t0) * w.v);
        const q = (t - t0) - dist / w.v;
        m.push({ id: `v${w.x}`, n: q < 0.95 ? passo(t) : 1e6 + passo(t, 4, w.x * 7), c: [w.x - 17, w.gy - 29, w.x + 17, w.gy + 3], dx: -w.d * falta, g: () => chega(w, t, falta, q) });
      };
      VEM.filter((w) => w.gy < 45).forEach(poe);
      m.push({ id: 'braseiro', n: 0, c: [-10, FOGO.y - 3, 10, FOGO.y + 14], g: () => [{ i: braseiro(FOGO.x, FOGO.y, 12, 6.6), ferve: 0 }] });
      m.push({ id: 'fogo', n: passo(t), c: [-12, 14, 12, FOGO.y + 0.6], g: () => [{ i: labaredas(t, 1), ferve: 0 }] });
      VEM.filter((w) => w.gy >= 45).forEach(poe);
      for (const ela of [false, true]) m.push({ id: ela ? 'ela' : 'ele', n: passo(t, 3, ela ? 0.5 : 0), c: ela ? [2, 41, 26, 63] : [-25, 41, -1, 63], g: () => [{ i: deCostas(ela, t), ferve: 0, treme: 0.08 }] });
      for (const [k, p] of PERTO.entries()) m.push({ id: `o${k}`, n: 0, f: 1.5, c: [-10, 46, 19, 60], dx: p.x, g: () => [{ i: aoPe(p.q), ferve: 0 }] });
      return { tras, frente: m };
    },
  };
};

// ══ ABSOLVER ══ de dia. Quem anda fica sempre no mesmo lugar do quadro: o que passa é o mundo, o que está perto mais depressa
const ESTRADA = 54;
const PASSO = 17; // (o que ele anda, por segundo)
const E_CASA = 0.8;
export interface CasaL { x: number; w: number; h: number; y: number; gente: number; s: number }
const CASAS: CasaL[] = Array.from({ length: 24 }, (_, n) => ({ x: -52 + n * 31 + 8 * hash(n, 2), w: 15 + 5 * hash(n, 3), h: 9 + 3.2 * hash(n, 4), y: 37.4 + 1.6 * hash(n, 5), gente: n % 5, s: n }));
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
    for (let k = 0; k < 26; k++) { const a = hash(k, s + 5) * 6.28; const d = h * 0.32 * hash(k, s + 6) ** 0.5; const [x, y] = [d * Math.cos(a) * 1.2, -h * 0.66 + d * Math.sin(a) * 0.9]; const g = 0.6 + 0.8 * hash(k, s + 7); o.push({ p: [[x, y], [x + 0.55 * g, y - 0.75 * g]], fino: true, t: k % 3 ? 1 : 2 }); }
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
  const h = 28;
  const x = 0;
  const p = passada(dist, h, 1);
  const ps: Pose = u > 0 ? p : { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 1, cab: 0 };
  const f = dist / (0.36 * h) * (Math.PI / 2);
  // o caderno, debaixo do braço de cá: apertado contra o corpo, a mão por baixo dele
  const m: P2 = [x + 0.085 * h, -0.455 * h + 0.004 * h * Math.sin(2 * f)];
  const c = pedacos(x, 0, h, { ...ps, cab: -5 + 2.5 * Math.sin(t * 0.5) }, { saia: 0.12, listras: 1, cabelo: 'curto', cheio: 0.7, rosto: 1, yaw: 90, ombros: 0.75, cotovelo: true, vento: -0.25 + 0.12 * Math.sin(t * 2.2), pegaE: [m[0], m[1], -1], pegaD: [x + 0.19 * h * Math.sin(f) + 0.03 * h, -0.4 * h - 0.03 * h * Math.abs(Math.sin(f)), -1] });
  return [sombra(x - 1.4, 0, h, 0.6), ...comNosBracos(c, h, caderno(x - 0.02 * h, -0.545 * h, h), 1)];
};
// o que se move com a estrada repete-se: `n` = o número da vez, `de` em `de` unidades, no plano `f`
export const aoLongo = (cam: number, meia: number, f: number, de: number, a: number, b: number): number[] => { const o: number[] = []; for (let n = Math.floor((cam * f - meia - b) / de); n * de - cam * f < meia - a; n++) o.push(n); return o; };
const erva = (s: number, h: number, n = 7): VItem[] => Array.from({ length: n }, (_, k): VItem => { const x = (k - n / 2) * 0.8 + hash(k, s); const l = (hash(k, s + 1) - 0.5) * 3; const a = h * (0.6 + 0.5 * hash(k, s + 2)); return { p: [[x, 0], [x + l * 0.3, -a * 0.6], [x + l, -a]], c: true, e: 0.3, t: k % 3 ? 5 : 1 }; });
export const absolver = (_: Pag[], total: number): Desenho => {
  const morro = (x: number, a: number, s: number) => a - 3.6 * Math.sin(x * 0.045 + s) - 1.8 * Math.sin(x * 0.11 + s * 2.1);
  const crista = (a: number, s: number, x0: number, x1: number) => Array.from({ length: Math.ceil((x1 - x0) / 4) + 1 }, (_, k) => [x0 + k * 4, morro(x0 + k * 4, a, s)]);
  const campo = (P: number[][], k: number, t: number): VItem[] => { const f = [...P, [P[P.length - 1][0], 62], [P[0][0], 62]]; return [{ f, k: 0 }, { f, k, t }]; };
  const T0 = 2.6; // (ergue-se o desenho, e ele põe-se a andar)
  const cam = (t: number) => PASSO * Math.max(0, t - T0 - 0.5 * cl(t - T0)); // (sem arranque aos saltos)
  const sol = (t: number) => mix(33, 24.5, suave(t / total));
  const SX = 37;
  return {
    cor: {
      papel: [0, 0, 0], fundo: [[70, 84, 104], [106, 110, 112]], fundoQ: [[128, 96, 84], [178, 140, 100]], ceu: [[40, 62, 104], [98, 116, 142]], ceuQ: [[84, 82, 120], [232, 158, 104]],
      tons: { [-1]: [172, 168, 164], 0: [190, 186, 180], 1: [216, 211, 202], 2: [238, 233, 222], 3: [255, 251, 240], 4: [66, 86, 78], 5: [134, 128, 108], 6: [255, 206, 118], 7: [190, 230, 240], 8: [150, 66, 44], 9: [255, 255, 255] },
      quente: { [-1]: [214, 180, 140], 0: [226, 190, 146], 1: [244, 212, 164], 2: [255, 230, 186], 3: [255, 246, 218], 4: [112, 92, 66], 5: [186, 138, 92], 6: [255, 214, 124], 7: [255, 226, 170], 8: [176, 76, 44], 9: [255, 255, 255] },
    },
    fogo: { x: SX, y: sol, r: 40, f: 0, forca: (t) => mix(0.7, 1.12, suave(t / total)) },
    cam,
    letras: { f: 0.1, y: [-6.6, 13.4], larg: 124 },
    quadro: (t, v) => {
      const D = v.cam;
      const m: Movel[] = [];
      const M = v.meia;
      m.push({ id: 'sol', n: passo(t, 3), f: 0, c: [-11, -11, 11, 11], dx: SX, dy: sol(t), g: () => [{ i: [{ f: roda(0, 0, 5.2, 28), k: 0 }, { f: roda(0, 0, 5.2, 28), k: 1, t: 3 }, ...Array.from({ length: 14 }, (_, k): VItem => { const a = (k / 14) * 6.283 + 0.1; const r = (k % 2 ? 10 : 8.8) + 0.4 * Math.sin(t * 2 + k * 2); return { p: [[Math.sin(a) * 6.9, -Math.cos(a) * 6.9], [Math.sin(a) * r, -Math.cos(a) * r]], e: 0.42, t: 6 }; })], ferve: 0 }] });
      // três pássaros, por cima dos montes, que vão e vêm
      m.push({ id: 'aves', n: passo(t, 8), f: 0, c: [-8, -4, 10, 5], dx: -30 + 26 * Math.sin(t * 0.09), dy: 19 + 1.6 * Math.sin(t * 0.31), g: () => [{ i: [0, 1, 2].map((j): VItem => { const b = Math.sin(t * 6 + j * 1.4); const [x, y] = [j * 3.4 - 3, (j % 2) * 2.4]; return { p: [[x - 1.5, y - 0.9 * b], [x - 0.6, y - 0.5 * Math.abs(b)], [x, y], [x + 0.6, y - 0.5 * Math.abs(b)], [x + 1.5, y - 0.9 * b]], c: true, e: 0.26, t: 3 }; }), ferve: 0 }] });
      // os montes, dois planos, em bocados de 60
      for (const n of aoLongo(D, M, 0.05, 60, 0, 60)) m.push({ id: `m${n}`, n: 0, f: 0.05, c: [0, 18, 60, 47], dx: n * 60, g: () => { const P = crista(27.5, 0.7, n * 60 - 8, n * 60 + 68); return [{ i: [...campo(P, 0.34, 4), { p: P, e: 0.3, t: 0 }], ferve: 0, dx: -n * 60 }]; } });
      for (const n of aoLongo(D, M, 0.12, 60, 0, 60)) m.push({ id: `k${n}`, n: 0, f: 0.12, c: [0, 24, 60, 47], dx: n * 60, g: () => { const P = crista(33.5, 3.1, n * 60 - 8, n * 60 + 68); return [{ i: [...campo(P, 0.5, 4), { p: P, e: 0.34, t: 1 }, ...Array.from({ length: 34 }, (_, k): VItem => { const x = n * 60 + 60 * hash(k, n + 1); const y = mix(morro(x, 33.5, 3.1) + 1.4, 46, hash(k, n + 2)); const l = 1 + 2 * hash(k, 3); return { p: [[x, y], [x + l, y - 0.1]], fino: true, t: k % 4 ? 5 : 0 }; })], ferve: 0, dx: -n * 60 }]; } });
      // as casas, com a gente delas
      for (const c of CASAS) {
        const x = c.x - 0.24 * D;
        if (x > M + 4 || x < -M - 32) continue;
        m.push({ id: `c${c.s}`, n: passo(t, 6, c.s * 0.37), f: 0.24, c: [-3, -21, 26, 3], dx: c.x, dy: c.y, g: () => [{ i: casaL(c, t).filter((q) => !('f' in q && q.v && q.f[0][1] < -24)), esc: [E_CASA, 0, 0], ferve: 0, treme: 0.1 }] });
      }
      // a beira de lá da estrada
      for (const n of aoLongo(D, M, 0.52, 34, -11, 34)) m.push({ id: `b${n}`, n: passo(t, 3, n * 0.4), f: 0.52, c: [-11, -20, 25, 2], dx: n * 34 + 9 * hash(n, 8), dy: 47.6 + 0.6 * hash(n, 9), g: () => [{ i: beira((((n * 2) % 5) + 5) % 5, t), ferve: 0, treme: 0.1 }] });
      // a estrada
      m.push({ id: 'estrada', n: 0, f: 0, c: [-M - 1, 46, M + 1, 60], g: () => [{ i: [{ f: [[-M - 2, 47.4], [M + 2, 47.4], [M + 2, 62], [-M - 2, 62]], k: 0 }, { f: [[-M - 2, 47.4], [M + 2, 47.4], [M + 2, 62], [-M - 2, 62]], k: 0.5, t: 5 }, { f: [[-M - 2, 50.2], [M + 2, 50.2], [M + 2, 51.3], [-M - 2, 51.3]], k: 0.4, t: 4 }, { f: [[-M - 2, 55], [M + 2, 55], [M + 2, 56.4], [-M - 2, 56.4]], k: 0.4, t: 4 }, { p: Array.from({ length: 40 }, (_, k) => [-M - 2 + k * ((2 * M + 4) / 39), 47.4 + 0.3 * Math.sin(k * 1.7)]), e: 0.42, t: 2 }], ferve: 0 }] });
      for (const n of aoLongo(D, M, 1, 20, 0, 22)) {
        const s = ((n % 12) + 12) % 12;
        m.push({ id: `e${s}`, n: 0, c: [0, 46, 22, 59], dx: n * 20, g: () => [{ i: Array.from({ length: 7 }, (_, j): VItem[] => { const [a, b] = [1 + 18 * hash(j, s + 40), 48.6 + 9.4 * hash(j, s + 50)]; const r = 0.3 + 0.5 * hash(j, s + 60); return [{ f: roda(a, b, r * 1.3, 9, r * 0.7), k: 0.9, t: j % 2 ? 0 : 1 }, { p: [[a - r, b + r * 0.8], [a + r * 1.4, b + r * 0.8]], fino: true, t: 4 }]; }).flat(), ferve: 0 }] });
      }
      m.push({ id: 'anda', n: D > 0 ? passo(t) : passo(t, 3), c: [-15, -32, 15, 2], dx: D - 12, dy: ESTRADA, g: () => [{ i: caminhante(t, D, D > 0 ? 1 : 0), ferve: 0, treme: 0.1 }] });
      // a erva da beira de cá, à nossa frente
      for (const n of aoLongo(D, M, 1.5, 17, -4, 8)) m.push({ id: `g${n}`, n: 0, f: 1.5, c: [-5, -9, 7, 2], dx: n * 17 + 11 * hash(n, 31), dy: 60, g: () => [{ i: erva(n * 13 + 5, 4 + 3.4 * hash(n, 32)), ferve: 0 }] });
      return { tras: [], frente: m };
    },
  };
};
