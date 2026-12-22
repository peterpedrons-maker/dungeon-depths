// A MÃO COM VOLUME (DESIGN.md §265, §269): a que toca um ombro ou aponta o céu, ao lado das figuras. A palma em fatias, os dedos que engrossam nas juntas e
// afinam na ponta, o pulso, a manga; o que tapa o quê sai da profundidade (relevo.ts), e a cor é a da pele chapada do corpo (`longe`). A mão que segura o
// dado não é esta: é a do próprio corpo (gente.ts `maoDado`).
// No espaço da mão: x para o lado do polegar, y para a ponta dos dedos, z saindo da palma; a largura da palma é 1.
import { tubo } from './gente';
import { cl, mix, type VItem } from './vivo';
import type { M3 } from './pecasvivas';
import { liso3, relevo, tubo3, type Malha } from './relevo';

const G = Math.PI / 180;
export interface MaoViva {
  m: M3;
  dedos: number[][]; // o indicador, o médio, o anelar, o mínimo: [a base, o meio, a ponta, abre para o lado] em graus
  pol: number[][]; // o polegar: três pontos depois da base
  braco?: [number, number, number];
  manga?: number; // a que distância do pulso começa a manga (0 = só o começo do pulso: o braço é de quem chama)
  longe?: boolean; // pequena, ao lado das figuras: o mesmo grão delas
}
const BASE = [[0.345, -0.03, 0], [0.118, 0.03, 0.02], [-0.115, 0.0, 0.015], [-0.335, -0.1, 0]];
const OSSO = [[0.46, 0.28, 0.2], [0.5, 0.32, 0.21], [0.46, 0.3, 0.21], [0.36, 0.21, 0.18]];
const GROSSO = [0.124, 0.128, 0.121, 0.104];
// a palma, de baixo para cima: [y, o meio, a meia largura, a frente, o dorso]
const PALMA = [[-1.06, 0, 0.225, 0.15, 0.16], [-0.94, 0, 0.245, 0.175, 0.165], [-0.8, 0.015, 0.31, 0.2, 0.17], [-0.6, 0.02, 0.4, 0.2, 0.175], [-0.38, 0.01, 0.45, 0.175, 0.175], [-0.16, 0, 0.475, 0.155, 0.165], [0.0, 0, 0.475, 0.14, 0.15], [0.08, 0, 0.45, 0.1, 0.11], [0.13, 0, 0.38, 0.03, 0.04]];
export const vez = (m: M3, v: number[]) => [0, 1, 2].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]);
export const PUNHO: number[][] = [[64, 92, 50, 2], [68, 94, 52, 0], [72, 96, 54, -2], [76, 98, 56, -5]];
export const ABERTA: number[][] = [[6, 14, 10, 9], [2, 10, 8, 1], [4, 12, 8, -7], [8, 14, 10, -17]];

export function maoViva(x: number, y: number, s: number, o: MaoViva): VItem[] {
  const pr = (v: number[]) => { const q = vez(o.m, v); const f = 1 / (1 - q[2] * 0.09); return [x + q[0] * s * f, y - q[1] * s * f, q[2] * s]; };
  const ms: Malha[] = [];
  const mole = 0.14 * s;
  const eixo = (v: number[]) => { const q = vez(o.m, v); return [q[0], -q[1], q[2]]; };
  // um membro: a linha do osso com as quinas arredondadas, e a grossura em cada ponto; a ponta é redonda
  const membro = (ps: number[][], rs: number[], lado: number[], id: number, k = 1, ach = 0.94) => {
    const c: number[][] = [];
    for (let i = 0; i < ps.length; i++) {
      const p = [...ps[i], rs[i]];
      if (i === 0 || i === ps.length - 1) { c.push(p); continue; }
      const a = [...ps[i - 1], rs[i - 1]];
      const b = [...ps[i + 1], rs[i + 1]];
      for (const u of [-0.32, -0.2, -0.09, 0.09, 0.2, 0.32]) {
        const q = u < 0 ? a : b;
        const w = Math.abs(u);
        // (a quina vira curva: puxa um pouco para dentro)
        const f = 0.5 * (1 - w / 0.32) ** 2 * 0.32;
        c.push(p.map((n, j) => n + (q[j] - n) * w + (j < 3 ? ((a[j] - n) * f + (b[j] - n) * f) * 0.9 : 0)));
      }
    }
    const u = c[c.length - 1];
    const v = c[c.length - 2];
    const d = [0, 1, 2].map((j) => u[j] - v[j]);
    const dl = Math.hypot(d[0], d[1], d[2]) || 1;
    for (const g of [0.3, 0.55, 0.75, 0.9, 0.98, 1]) c.push([...[0, 1, 2].map((j) => u[j] + (d[j] / dl) * u[3] * g), u[3] * Math.sqrt(Math.max(0, 1 - g * g)) + 1e-4]);
    const w = c.map((p) => pr(p));
    const n = c.length - 1;
    ms.push({ p: tubo3(w, (t) => c[Math.round(t * n)][3] * s, { nu: 22, ach, lado: eixo(lado) }), cor: () => k, id, mole, fecha: true, brilho: 0.05 });
    return { c, w };
  };
  // ── a palma ──
  const pal: number[][][] = [];
  const tb = liso3(PALMA, 3);
  for (const [py, cx, hw, fr, dr] of tb) {
    const l: number[][] = [];
    for (let i = 0; i <= 40; i++) {
      const g = (i / 40) * Math.PI * 2;
      const c = Math.cos(g);
      const e = Math.sin(g);
      const px = cx + hw * Math.sign(c) * Math.abs(c) ** 0.72;
      let z = (e > 0 ? fr : dr) * Math.sign(e) * Math.abs(e) ** 0.72;
      const sobe = cl((py + 0.7) / 0.7);
      if (e > 0) z += (0.05 * Math.exp(-(((px - 0.02) / 0.4) ** 2)) * -1.4 * Math.exp(-(((py + 0.42) / 0.26) ** 2))) + 0.035 * sobe * Math.cos(((px - 0.0) / 0.235) * Math.PI) ** 2 * Math.exp(-(((py + 0.02) / 0.12) ** 2)); // (a cova da palma; os montes embaixo dos dedos)
      else z -= 0.03 * Math.exp(-(((py - 0.0) / 0.1) ** 2)) * Math.cos((px / 0.235) * Math.PI + 1.57) ** 2; // (os nós do dorso)
      l.push(pr([px, py - sobe * (px < 0 ? 0.42 : 0.12) * px * px, z]));
    }
    pal.push(l);
  }
  ms.push({ p: pal, id: 20, mole, fecha: true, brilho: 0.05 });
  // a carne do polegar e a do mínimo
  const pulso = [0.1, -0.9, 0.03];
  membro([[-0.17, -0.86, 0.03], [-0.31, -0.56, 0.055], [-0.345, -0.26, 0.035]], [0.13, 0.155, 0.125], [1, 0, 0], 21);
  // ── os dedos ──
  const eD: { w: number[][]; c: number[][]; d: number }[] = [];
  o.dedos.forEach(([a1, a2, a3, ab], i) => {
    const p = [[BASE[i][0], BASE[i][1] - 0.12, BASE[i][2]], BASE[i]];
    let g = 0;
    [a1, a2, a3].forEach((d, k) => {
      g += d;
      const c = p[k + 1];
      const l = OSSO[i][k] - (k === 2 ? GROSSO[i] * 0.55 : 0);
      p.push([c[0] + Math.sin(ab * G) * Math.cos(g * G) * l, c[1] + Math.cos(g * G) * Math.cos(ab * G) * l, c[2] + Math.sin(g * G) * l]);
    });
    const r = GROSSO[i];
    const q = membro(p, [r * 1.12, r * 1.16, r * 1.03, r * 0.93, r * 0.82], [Math.cos(ab * G), -Math.sin(ab * G), 0], 30 + i);
    eD.push({ ...q, d: i });
  });
  // ── o polegar ──
  {
    const [a, b, c] = o.pol;
    const v1 = [0, 1, 2].map((k) => b[k] - a[k]);
    const v2 = [0, 1, 2].map((k) => c[k] - b[k]);
    let l = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    if (Math.hypot(l[0], l[1], l[2]) < 1e-3) l = [0, 0, 1];
    membro([pulso, [0.29, -0.66, 0.1], a], [0.15, 0.185, 0.145], [0.8, 0.5, 0.3], 22);
    const q = membro([[mix(0.29, a[0], 0.55), mix(-0.66, a[1], 0.55), mix(0.1, a[2], 0.55)], a, b, c], [0.165, 0.148, 0.138, 0.122], l, 34, 1, 0.9);
    eD.push({ ...q, d: 4 });
  }
  // ── o pulso, o braço, a manga ──
  const b = o.braco ?? [0, -1, 0];
  const no = (d: number) => pr([b[0] * d, -0.98 + b[1] * d, b[2] * d]);
  const mg = o.manga ?? 1.05;
  const lb = eixo([1, 0, 0]);
  {
    const fim = mg > 0 ? mg + 0.5 : 0.35;
    const N = 12;
    ms.push({ p: tubo3(Array.from({ length: N + 1 }, (_, k) => no(-0.12 + ((fim + 0.12) * k) / N)), (u) => { const d = -0.12 + (fim + 0.12) * u; return (0.232 + 0.075 * cl(d / 1.1) + 0.012 * Math.exp(-(((d + 0.02) / 0.1) ** 2))) * s; }, { nu: 26, ach: 0.78, lado: lb }), id: 23, mole, fecha: true });
  }
  if (mg > 0) {
    const N = 34;
    const zig = (i: number) => (Math.floor(i / 2) % 2 ? 1 : 0);
    const len = 3.6;
    const boca = tubo3(Array.from({ length: N + 1 }, (_, k) => no(mg + (len * k) / N)), (u) => (0.43 + 0.34 * u ** 0.8 + (u < 0.02 ? 0.02 : 0)) * s, { nu: 44, ach: 0.82, lado: lb, gomo: (u, a) => 1 + (0.05 * Math.sin(a * 5 + u * 7) + 0.03 * Math.sin(a * 9 - u * 12)) * cl(u * 5) });
    ms.push({ p: boca, cor: (i, j) => (j === 0 ? 0.75 : j === 2 || j === 6 ? 0.12 : j > 2 && j < 6 ? (j - 3 === zig(i) + (i % 2) ? 0.1 : 0.66) : 0.5), id: 12, mole: 0.25 * s, fecha: true });
  }
  // (ao lado das figuras ela é chapada como elas: a mesma pele, o mesmo grão; só a forma e o que tapa o quê vêm do volume, §269)
  if (o.longe) for (const q of ms) if (!q.vazado) { q.cru = true; q.cor = () => 0.86; }
  // ── a moldura do relevo ──
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const q of ms) for (const l of q.p) for (const p of l) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const R = relevo([Math.max(-8, x0 - 1.6), Math.max(-12, y0 - 1.6), Math.min(128, x1 + 1.6), Math.min(64, y1 + 1.6)], s > 8 ? 5.34 * 1.15 : 5.34 * 1.3, ms, { base: 0.2, forca: 0.86 }, s > 8 ? 0.36 : 0.28);
  const out: VItem[] = [o.longe ? { ...R.it, gr: true } : R.it];
  if (mg === 0) {
    // (a emenda com o braço de quem chama: cobre o anel do pulso)
    const p = [-1.1, -1.25, -1.4].map((d) => { const q = pr([0, d, 0]); return [q[0], q[1], 0.19 * s]; });
    const f = tubo(p)(0);
    out.push({ f, k: 0 }, { f, k: 0.82 });
  }
  return out;
}
