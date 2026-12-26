// A ARTE DE «NÓ NA GARGANTA» (cap. 5, s16, chave «Cinco Linhas»; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5cincolinhas.ts.
//  · A PORTA é o centro: três arcos que recuam em cima da verga, um pilar de cada lado com o fogo no alto, e as cinco linhas. Os copos são de pedra clara, bojudos,
//    contra uma faixa escura e lisa: vazio, o copo se lê frio e claro; aceso, quente. É isso que se vê de longe.
//  · A FRASE: as oito placas claras, iguais, numa faixa de pedra escura; o sulco de beiras claras, que acende em volta da luz enquanto ela corre.
//  · O ALTO: o muro de arrimo da galeria, o arco do altar, os dois arcos grandes do teto.
//  · O POÇO: a pedra anda com uma lamparina no canto; o contrapeso passa por ela no meio do caminho; mais acima, uma fresta dá para o abismo.
// A pedra e as peças (`pedraFunda`, `Malha`) são as da s15 (c5quasesemsomArte.ts).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aguaQual } from '../agua';
import type { Kit } from '../kit';
import { FLAME_H, FLAME_W } from '../textures';
import type { Box, Rect } from '../types';
import type { Luz5 } from './c5arte';
import { torno } from './c5quemvemlaArte';
import { caixasDoArco, fogos, Malha, pedraFunda, type Em, type Fogos, type PedraOpts } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const FRIO16 = '0.2 * (0.72 + 0.28 * N5.y)';
export const pedra16 = (U: Luz5, F: Fogos, o: Partial<PedraOpts> = {}) => pedraFunda(U, F, { frio: FRIO16, ...o });

export interface Medidas16 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  F: number;
  H: number;
  pat: { x0: number; z0: number; x1: number; z1: number; y: number };
  ep: { x0: number; x1: number; n: number };
  gx: number;
  muro: { z0: number; z1: number; topo: number };
  porta: { x0: number; x1: number; h: number };
  escada: { x0: number; x1: number; n: number };
  placas: { n: number; x0: number; passo: number; z: number; lado: number };
  alavanca: number[];
  altar: number; // o z dele
  entrada: number;
  saida: number;
}
// os fogos: as duas bacias em cima dos pilares, a tocha do leste, as duas da galeria, a de trás do muro (o muro se recorta contra ela)
export const BACIAS16 = [[0.65, 3.42, -13.62], [7.35, 3.42, -13.62]];
export const TOCHAS16: [number, number, number, number, number][] = [[8.15, -0.7, -5.3, -1, 0], [-8.15, 2.6, -7.6, 1, 0], [-8.15, 2.6, -14.4, 1, 0], [-2.4, 2.4, -21.95, 0, 1]];
export const fogos16 = () =>
  fogos([
    [BACIAS16[0][0] + 0.4, 3.1, -12.6, 8.4], [BACIAS16[1][0] - 0.8, 3.5, -12.7, 6.2], [4, -1.7, -11.8, 4.9], // (o que as duas bacias deixam cair no chão, diante da porta)
    ...TOCHAS16.map(([x, y, z, nx, nz], i) => [x + nx * 0.25, y + (i === 3 ? 1.4 : 0.6), z + nz * 0.25, [2.7, 3.4, 3.4, 7][i]]),
  ]);

export function arteCincoLinhas(kit: Kit, U: Luz5, FG: Fogos, M: Medidas16, boxes: Box[], rects: Rect[]) {
  const { X0, X1, Z0, Z1 } = M.caixa;
  const { F, gx: GX, muro: MU, porta: PO, pat: PAT } = M;
  const P = pedra16(U, FG, { geo: true });
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, anda = true) => {
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (anda) rects.push([x0, z0, x1, z1, y1, y0 - 1.75]);
  };
  const leve = aguaQual().q === 'baixa' || aguaQual().coarse; // (o celular e a qualidade baixa: pedras maiores, menos pedras)
  // o assentamento das paredes: na versão leve, fiadas mais altas e blocos mais compridos
  const parede = (m: Malha, em: Em, o: Parameters<Malha['fiadas']>[1]) => m.fiadas(em, { ...o, raso: true, fiada: (o.fiada ?? 0.44) * (leve ? 1.45 : 1), larg: (o.larg ?? 0.8) * (leve ? 1.6 : 1) });
  const n16 = (n: number) => (leve ? Math.max(5, 2 * Math.round(n / 3.2) + 1) : n);
  // A ABÓBADA: um arco só, de parede a parede, do sul ao norte
  const AB = (() => {
    const [w, sob, alto] = [X1, 4.0, 8.8];
    const R = (w * w + (alto - sob) ** 2) / (2 * (alto - sob));
    return { sob, R, cy: alto - R, t0: Math.asin((sob - (alto - R)) / R) };
  })();
  const noTeto = (x: number, h: number) => h < AB.cy + Math.sqrt(AB.R * AB.R - x * x);
  const engole = (topo: number, s: number) => (a: number, h: number) => THREE.MathUtils.smoothstep(h + 0.9 * Math.sin(a * 0.7 + s) + 0.5 * Math.sin(a * 1.9 + s * 2), topo - 1.2, topo + 0.3);

  // ══ A PORTA ══
  {
    const m = new Malha(1601);
    const em: Em = (a, h, d) => V(a, h, MU.z1 + d);
    const C = (PO.x0 + PO.x1) / 2;
    const T = F + PO.h; // o alto do vão
    // as ombreiras, em dois degraus
    for (const s of [-1, 1]) {
      const x = (d: number) => C + s * ((PO.x1 - PO.x0) / 2 + d);
      const par = (d0: number, d1: number): [number, number] => [Math.min(x(d0), x(d1)), Math.max(x(d0), x(d1))];
      const [a0, a1] = par(-0.005, 0.14);
      m.ret(a0, a1, F, T + 0.1, 0, 0.12, em, { k: 1.05, q: 0.03, liso: 0.5 });
      const hs = [0, 0.3, 1.02, 1.62, 2.34, 2.98, PO.h + 0.1];
      for (let i = 0; i < hs.length - 1; i++) {
        const [b0, b1] = par(0.14, i === 0 ? 0.66 : 0.6);
        m.ret(b0, b1, F + hs[i], F + hs[i + 1], 0, i === 0 ? 0.34 : i % 2 ? 0.27 : 0.25, em, { k: i === 0 ? 1.5 : 1.35 + 0.2 * m.r(), q: 0.045 });
      }
      caixa(par(0, 0.66)[0], F, MU.z1, par(0, 0.66)[1], T + 0.1, MU.z1 + 0.28);
      // o pilar, com a bacia em cima
      const px = C + s * 3.35;
      const w = 0.5;
      m.caixa(px - w - 0.1, F, MU.z1 - 0.05, px + w + 0.1, F + 0.42, MU.z1 + 0.56, { k: 1.15, q: 0.05 });
      let h = F + 0.42;
      for (const g of [0.78, 0.62, 0.86, 0.66, 0.8, 0.7, 0.72, 0.62]) {
        m.caixa(px - w, h, MU.z1 - 0.05, px + w, h + g - 0.008, MU.z1 + 0.46, { k: 1.25 + 0.22 * m.r(), q: 0.045 });
        h += g;
      }
      m.caixa(px - w - 0.12, h, MU.z0 - 0.06, px + w + 0.12, 3.2, MU.z1 + 0.58, { k: 1.25, q: 0.05, fundo: true });
      caixa(px - w - 0.1, F, MU.z1, px + w + 0.1, 3.2, MU.z1 + 0.56);
    }
    // a verga: a laje escura da escrita, a cornija, e os três arcos que recuam
    const L = (PO.x1 - PO.x0) / 2 + 0.6;
    m.ret(C - L, C + L, T, T + 0.1, 0, 0.14, em, { k: 1.25, q: 0.03, liso: 0.4 });
    m.ret(C - L, C + L, T + 0.1, T + 0.9, -0.05, 0.006, em, { k: 0.5, q: 0.012, liso: 0.8, lascas: 0 });
    for (let i = 0; i < 5; i++) m.ret(C - L - 0.06 + (i * (2 * L + 0.12)) / 5, C - L - 0.06 + ((i + 1) * (2 * L + 0.12)) / 5, T + 0.9, T + 1.14, 0, 0.34, em, { k: 1.18 + 0.16 * m.r(), q: 0.045 });
    boxes.push({ min: V(C - L - 0.06, T + 0.9, MU.z1), max: V(C + L + 0.06, T + 1.14, MU.z1 + 0.35) });
    const AY = T + 1.14;
    m.arco(em, C, AY, 1.6, 2.02, 13, 0, 0.3, { k: 1.2, q: 0.04, chave: 0.02 });
    m.arco(em, C, AY, 1.24, 1.6, 11, 0, 0.19, { k: 1.0, q: 0.035 });
    m.arco(em, C, AY, 0.92, 1.24, 9, 0, 0.09, { k: 0.82, q: 0.03 });
    for (let i = 0; i < 12; i++) {
      const [u, v] = [(i / 12) * Math.PI, ((i + 1) / 12) * Math.PI];
      m.face([em(C, AY, 0.01), em(C + 0.94 * Math.cos(u), AY + 0.94 * Math.sin(u), 0.01), em(C + 0.94 * Math.cos(v), AY + 0.94 * Math.sin(v), 0.01)], V(0, 0, 1), 0.4, [[0, 0], [0.235 * Math.cos(u), 0.235 * Math.sin(u)], [0.235 * Math.cos(v), 0.235 * Math.sin(v)]], 0.7);
    }
    caixasDoArco(boxes, [], em, C, AY, 1.24, 2.04, 0, 0.3, { n: 10 });
    // A FACHADA: em cima dos pilares, o arco grande, até quase o teto; dentro dele, outro, e três vãos cegos
    const TP = MU.topo + 0.2;
    const [G0, G1] = [3.18, 3.75];
    const ef: Em = (a, h, d) => em(a, h, d - 0.36); // (recuada: o fogo dos pilares arde na frente dela)
    m.arco(ef, C, TP, G0, G1, n16(23), -0.1, 0.3, { k: 1.3, q: 0.05, chave: 0.14, costas: false });
    m.arco(ef, C, TP, G0 - 0.26, G0, n16(23), -0.1, 0.14, { k: 1.0, q: 0.03 });
    m.arco(ef, C, TP, 2.2, 2.55, n16(17), -0.1, 0.16, { k: 1.15, q: 0.035, chave: 0.08 });
    for (const [x, h] of [[-1.3, 0.8], [-0.65, 1.15], [0, 1.45], [0.65, 1.15], [1.3, 0.8]]) {
      const w = 0.19;
      const q: [number, number][] = [[-w, 0.12], [w, 0.12], [w, h - 0.2], [w * 0.55, h], [-w * 0.55, h], [-w, h - 0.2]];
      const f = (i: number) => ef(C + x + q[i][0], TP + q[i][1], 0.05);
      m.face([f(0), f(1), f(2), f(5)], V(0, 0, 1), 0.3, [[0, 0], [0.1, 0], [0.1, 0.3], [0, 0.3]], 0.8);
      m.face([f(5), f(2), f(3), f(4)], V(0, 0, 1), 0.3, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], 0.8);
      for (const s of [-1, 1]) m.ret(C + x + s * (w + 0.06) - 0.06, C + x + s * (w + 0.06) + 0.06, TP + 0.12, TP + h - 0.2, 0, 0.13, ef, { k: 1.2, q: 0.025 });
      m.bloco([[C + x - w - 0.12, TP + h - 0.2], [C + x - w, TP + h - 0.2], [C + x - w * 0.55, TP + h], [C + x - w * 0.55, TP + h + 0.18]], 0, 0.13, ef, { k: 1.2, q: 0.02 });
      m.bloco([[C + x + w, TP + h - 0.2], [C + x + w + 0.12, TP + h - 0.2], [C + x + w * 0.55, TP + h + 0.18], [C + x + w * 0.55, TP + h]], 0, 0.13, ef, { k: 1.2, q: 0.02 });
      m.ret(C + x - w * 0.55, C + x + w * 0.55, TP + h, TP + h + 0.2, 0, 0.15, ef, { k: 1.3, q: 0.025 });
      m.ret(C + x - w - 0.12, C + x + w + 0.12, TP, TP + 0.12, 0, 0.18, ef, { k: 1.25, q: 0.025 });
    }
    // (o miolo da fachada: uma parede só, atrás das pedras)
    const NF = 16;
    for (let i = 0; i < NF; i++) {
      const [u, v] = [(i / NF) * Math.PI, ((i + 1) / NF) * Math.PI];
      const p = [[C, TP], [C + G0 * Math.cos(u), TP + G0 * Math.sin(u)], [C + G0 * Math.cos(v), TP + G0 * Math.sin(v)]] as [number, number][];
      for (const f of [1, -1]) m.face(p.map(([a, h]) => ef(a, h, f > 0 ? 0.0 : -0.24)), V(0, 0, f), 0.62, p.map(([a, h]) => [a / 4, h / 4] as [number, number]), 0.15);
      const e = [[u, 0.05], [v, 0.05], [v, -0.24], [u, -0.24]].map(([t, d]) => ef(C + G1 * Math.cos(t), TP + G1 * Math.sin(t), d));
      m.face(e, ef(C + 9 * Math.cos((u + v) / 2), TP + 9 * Math.sin((u + v) / 2), 0).sub(ef(C, TP, 0)), 0.8, [[0, 0], [0.2, 0], [0.2, 0.15], [0, 0.15]]);
    }
    for (let i = 0; i < 15; i++) { // (a colisão dela, em faixas: só o dado chega lá)
      const x = C - G1 + ((i + 0.5) * 2 * G1) / 15;
      boxes.push({ min: V(x - G1 / 15, MU.topo, MU.z0), max: V(x + G1 / 15, TP + Math.sqrt(G1 * G1 - (x - C) ** 2), MU.z1) });
    }
    // o resto do muro, e a capa
    parede(m, em, { a0: GX, a1: X1, h0: F, h1: MU.topo, fiada: 0.5, larg: 0.95, d: 0.04, k: 0.72, tem: (a, h) => Math.abs(a - C) > 3.98 || (h > AY && Math.hypot(a - C, h - AY) > 2.0 && Math.abs(a - C) < 2.84) });
    for (let x = GX; x < X1 - 0.1; ) {
      const w = Math.min(X1 - x, 0.9 + m.r() * 0.6);
      m.caixa(x, MU.topo - 0.02, MU.z0 - 0.08, x + w - 0.008, MU.topo + 0.18, MU.z1 + 0.14, { k: 1.15 + 0.2 * m.r(), q: 0.04, fundo: true });
      x += w;
    }
    boxes.push({ min: V(GX, MU.topo, MU.z0 - 0.08), max: V(X1, MU.topo + 0.18, MU.z1 + 0.14) });
    kit.group.add(m.malha(P, true));
  }

  // ══ O CHÃO DA FRASE ══ a faixa escura e as oito placas; o pé da alavanca
  {
    const m = new Malha(1602);
    const { n, x0, passo, z, lado } = M.placas;
    const em: Em = (a, h, d) => V(a, F + d, h);
    const [A, Bz] = [0.71, passo / 2];
    for (let i = 0; i < n; i++) m.ret(x0 + i * passo - Bz, x0 + i * passo + Bz, z - A, z + A, -0.1, 0.004, em, { k: 0.46, q: 0.012, liso: 0.6, lascas: 0 });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const L = n * passo + 0.24;
      const a = x0 - Bz - 0.12 + (i * L) / 6;
      m.ret(a, a + L / 6, z + s * A - (s < 0 ? 0.13 : 0), z + s * A + (s > 0 ? 0.13 : 0), -0.1, 0.012, em, { k: 1.15, q: 0.02, liso: 0.3, lascas: 0 });
    }
    kit.group.add(m.malha(P));
    const pl = new Malha(1603); // (iguais: o mesmo tom, a mesma quina, nenhuma lasca)
    for (let i = 0; i < n; i++) {
      const x = x0 + i * passo;
      const l = lado / 2;
      pl.caixa(x - l, F, z - l, x + l, F + 0.06, z + l, { k: 1.9, q: 0.022, liso: 0.92 });
    }
    kit.group.add(pl.malha(P));
    const [ax, az] = M.alavanca;
    const a = new Malha(1604);
    a.caixa(ax - 0.34, F, az - 0.34, ax + 0.34, F + 0.035, az + 0.34, { k: 1.1, q: 0.02 });
    a.caixa(ax - 0.2, F + 0.03, az - 0.2, ax + 0.2, F + 0.22, az + 0.2, { k: 1.3, q: 0.04 });
    a.caixa(ax - 0.14, F + 0.22, az - 0.17, ax + 0.14, F + 0.3, az + 0.17, { k: 1.05, q: 0.03 });
    kit.group.add(a.malha(P));
  }

  // ══ A CHEGADA ══ o patamar, a escada, a guarda e a bacia
  {
    const m = new Malha(1605);
    const { x0, z0, x1, z1, y } = PAT;
    parede(m, (a, h, d) => V(a, h, z0 - d), { a0: x0, a1: x1, h0: F, h1: y - 0.1, fiada: 0.47, d: 0.012, k: 0.95 });
    parede(m, (a, h, d) => V(x0 - d, h, a), { a0: z0, a1: z1, h0: F, h1: y - 0.1, fiada: 0.47, d: 0.012, k: 0.95 });
    const cima: Em = (a, h, d) => V(a, y + d, h);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) m.ret(x0 + ((x1 - x0) * i) / 3, x0 + ((x1 - x0) * (i + 1)) / 3, z0 + ((z1 - z0) * j) / 2, z0 + ((z1 - z0) * (j + 1)) / 2, -0.1, 0.004, cima, { k: 1.05 + 0.2 * m.r(), q: 0.02, liso: 0.25 });
    const [eP, eH] = [(M.ep.x1 - M.ep.x0) / M.ep.n, (y - F) / M.ep.n];
    for (let k = 1; k < M.ep.n; k++) {
      const [a, t] = [M.ep.x0 + (k - 1) * eP, y - k * eH];
      m.caixa(a - 0.02, t - 0.07, z0 - 0.03, a + eP + 0.04, t + 0.002, z1, { k: 1.2, q: 0.02, liso: 0.2, fundo: true });
      m.caixa(a, F, z0 - 0.006, a + eP, t - 0.07, z0 + 0.2, { k: 0.85, q: 0.006 });
    }
    for (let i = 0; i < 3; i++) {
      const [a, b] = [x0 + ((x1 - x0) * i) / 3, x0 + ((x1 - x0) * (i + 1)) / 3 - 0.006];
      m.caixa(a, y, z0, b, y + 0.34, z0 + 0.14, { k: 0.95, q: 0.015 });
      m.caixa(a, y + 0.34, z0 - 0.03, b, y + 0.45, z0 + 0.17, { k: 1.25, q: 0.028, fundo: true });
    }
    for (let i = 0; i < 2; i++) {
      const [a, b] = [z0 + ((z1 - z0) * i) / 2, z0 + ((z1 - z0) * (i + 1)) / 2 - 0.006];
      m.caixa(x0, y, a, x0 + 0.14, y + 0.34, b, { k: 0.95, q: 0.015 });
      m.caixa(x0 - 0.03, y + 0.34, a, x0 + 0.17, y + 0.45, b, { k: 1.25, q: 0.028, fundo: true });
    }
    // O PÓRTICO DA CHEGADA: dois pilares grossos encostados no patamar, do chão ao arco. Quem chega vê a porta por dentro dele
    const [zN, zS] = [z0 - 0.82, z0 - 0.02];
    const [L, R, S] = [-0.35, 2.75, 0.62]; // (o vão, e onde o arco nasce)
    for (const [a, b] of [[L - 0.8, L], [R, R + 0.8]]) {
      m.caixa(a - 0.08, F, zN - 0.08, b + 0.08, F + 0.4, zS, { k: 1.1, q: 0.05 });
      let h = F + 0.4;
      for (const g of leve ? [1.3, 1.1, 1.25] : [0.8, 0.62, 0.9, 0.7, 0.63]) { m.caixa(a, h, zN, b, h + g - 0.008, zS, { k: 0.95 + 0.25 * m.r(), q: 0.055 }); h += g; }
      m.caixa(a - 0.06, h, zN - 0.06, b + 0.06, h + 0.16, zS + 0.05, { k: 1.25, q: 0.04, fundo: true });
      m.caixa(a - 0.14, h + 0.16, zN - 0.12, b + 0.14, S, zS + 0.1, { k: 1.1, q: 0.06, fundo: true });
      caixa(a - 0.06, F, zN - 0.06, b + 0.06, S, zS);
    }
    const meio = (L + R) / 2;
    const r0 = (R - L) / 2 - 0.02;
    for (const f of [-1, 1]) {
      const e: Em = (a, h, d) => V(a, h, (zN + zS) / 2 + f * d);
      m.arco(e, meio, S, r0, r0 + 0.62, n16(13), 0, 0.36, { k: 1.05, q: 0.05, chave: 0.12 });
    }
    caixasDoArco(boxes, [], (a, h, d) => V(a, h, zS - d), meio, S, r0, r0 + 0.66, 0, 0.8, { n: 10 });
    kit.group.add(m.malha(P));
  }

  // ══ A GALERIA ══ o muro de arrimo, a guarda, e o arco do altar
  {
    const m = new Malha(1606);
    const em: Em = (a, h, d) => V(GX + d, h, a);
    parede(m, em, { a0: MU.z1, a1: Z1, h0: F + 0.4, h1: -0.24, fiada: 0.6, larg: 1.25, d: 0.045, k: 0.92 });
    for (let z = MU.z1; z < Z1 - 0.05; z += 2.8) m.ret(z, Math.min(Z1, z + 2.8), F, F + 0.4, 0, 0.13, em, { k: 1.1, q: 0.045 });
    caixa(GX, F, MU.z1, GX + 0.13, F + 0.4, Z1);
    for (let z = MU.z1; z < Z1 - 0.05; z += 1.75) m.caixa(GX - 0.24, -0.24, z, GX + 0.16, 0, Math.min(Z1, z + 1.75) - 0.008, { k: 1.2, q: 0.035, fundo: true });
    for (let z = MU.z1; z < Z1 - 0.05; z += 1.4) {
      const b = Math.min(Z1, z + 1.4) - 0.008;
      m.caixa(GX - 0.2, 0, z, GX, 0.39, b, { k: 0.98, q: 0.02 });
      m.caixa(GX - 0.23, 0.39, z, GX + 0.03, 0.5, b, { k: 1.28, q: 0.03, fundo: true });
    }
    // o altar: duas pilastras, o arco, o fundo liso
    const w: Em = (a, h, d) => V(X0 + d, h, a);
    const [c, r, S] = [M.altar, 1.25, 1.75];
    for (const s of [-1, 1]) {
      const par = (p: number, q: number): [number, number] => [Math.min(c + s * p, c + s * q), Math.max(c + s * p, c + s * q)];
      let h = 0.22;
      m.ret(...par(r - 0.04, r + 0.48), 0, 0.22, 0, 0.34, w, { k: 1.2, q: 0.04 });
      for (const g of [0.5, 0.42, 0.47]) { m.ret(...par(r, r + 0.4), h, h + g, 0, 0.26, w, { k: 1.0 + 0.2 * m.r(), q: 0.04 }); h += g; }
      m.ret(...par(r - 0.06, r + 0.5), h, S, 0, 0.35, w, { k: 1.25, q: 0.04 });
      const q = par(r - 0.06, r + 0.5);
      caixa(X0, 0, q[0], X0 + 0.35, S, q[1]);
    }
    m.arco(w, c, S, r, r + 0.4, 11, 0, 0.27, { k: 1.2, q: 0.04, chave: 0.12 });
    m.arco(w, c, S, r - 0.16, r, 11, 0, 0.13, { k: 0.85, q: 0.02 });
    caixasDoArco(boxes, [], w, c, S, r - 0.16, r + 0.45, 0, 0.3, { n: 8 });
    for (let i = 0; i < 12; i++) {
      const [u, v] = [(i / 12) * Math.PI, ((i + 1) / 12) * Math.PI];
      const R = r - 0.1;
      m.face([w(c, S, 0.012), w(c + R * Math.cos(u), S + R * Math.sin(u), 0.012), w(c + R * Math.cos(v), S + R * Math.sin(v), 0.012)], V(1, 0, 0), 0.55, [[0, 0.44], [(R / 4) * Math.cos(u), 0.44 + (R / 4) * Math.sin(u)], [(R / 4) * Math.cos(v), 0.44 + (R / 4) * Math.sin(v)]], 0.6);
    }
    m.face([w(c - r, 0, 0.012), w(c + r, 0, 0.012), w(c + r, S, 0.012), w(c - r, S, 0.012)], V(1, 0, 0), 0.55, [[-r / 4, 0], [r / 4, 0], [r / 4, S / 4], [-r / 4, S / 4]], 0.6);
    parede(m, w, {
      a0: Z0, a1: Z1, h0: 0, h1: 5.6, engole: engole(5.0, 1), k: 0.92,
      tem: (a, h) => !(Math.abs(a - c) < r + 0.5 && (h < S || Math.hypot(a - c, h - S) < r + 0.42)) && !(Math.abs(a - M.saida) < 1.27 && (h < 1.7 || Math.hypot(a - M.saida, h - 1.7) < 1.27)),
    });
    kit.group.add(m.malha(P));
  }

  // ══ O LESTE ══ duas pilastras altas, um arco cego em cada vão, a tocha no meio; e o que se vê ao olhar para trás
  {
    const m = new Malha(1607);
    const e: Em = (a, h, d) => V(X1 - d, h, a);
    const PI = [-2.2, -8.3];
    const TOPO = AB.sob;
    for (const z of PI) {
      m.ret(z - 0.55, z + 0.55, F, F + 0.45, 0, 0.42, e, { k: 1.15, q: 0.05 });
      let h = F + 0.45;
      while (h < TOPO - 0.5) {
        const g = 0.7 + m.r() * 0.35;
        const t = TOPO - 0.4 - h < g + 0.5 ? TOPO - 0.4 : h + g;
        m.ret(z - 0.42, z + 0.42, h, t, 0, 0.32, e, { k: 0.95 + 0.25 * m.r(), q: 0.05 });
        h = t;
        if (t >= TOPO - 0.4) break;
      }
      m.ret(z - 0.6, z + 0.6, TOPO - 0.4, TOPO, 0, 0.5, e, { k: 1.2, q: 0.05 });
      caixa(X1 - 0.42, F, z - 0.55, X1, TOPO, z + 0.55);
    }
    const VAOS: [number, number][] = [[-5.25, 2.3], [-11.25, 2.2]];
    for (const [c, r] of VAOS) {
      m.arco(e, c, 0.7, r, r + 0.4, 13, 0, 0.18, { k: 1.15, q: 0.04, chave: 0.12 });
      for (const s of [-1, 1]) m.ret(Math.min(c + s * r, c + s * (r + 0.42)), Math.max(c + s * r, c + s * (r + 0.42)), 0.42, 0.7, 0, 0.24, e, { k: 1.2, q: 0.04 });
      caixasDoArco(boxes, [], e, c, 0.7, r, r + 0.5, 0, 0.2, { n: 8 });
    }
    const noArco = (a: number, h: number) => VAOS.some(([c, r]) => (h > 0.7 ? Math.hypot(a - c, h - 0.7) < r + 0.42 && Math.hypot(a - c, h - 0.7) > r - 0.02 : h > 0.4 && Math.abs(Math.abs(a - c) - r - 0.2) < 0.24));
    parede(m, e, { a0: Z0, a1: Z1, h0: F, h1: AB.sob + 0.3, fiada: 0.5, larg: 0.95, engole: engole(4.9, 3), k: 0.9, tem: (a, h) => !noArco(a, h) && !PI.some((z) => Math.abs(a - z) < 0.43) });
    // o sul (a entrada) e o norte (atrás do muro)
    const s: Em = (a, h, d) => V(a, h, Z1 - d);
    parede(m, s, { a0: X0, a1: X1, h0: F, h1: 4.4, fiada: 0.5, larg: 0.95, engole: engole(3.8, 5), k: 0.9, tem: (a, h) => !(Math.abs(a - M.entrada) < 1.27 && h > PAT.y - 0.1 && (h < PAT.y + 1.7 || Math.hypot(a - M.entrada, h - PAT.y - 1.7) < 1.27)) && !(Math.abs(a - M.entrada) < 0.8 && h > PAT.y + 2.9 && h < PAT.y + 3.6) && a > GX && noTeto(a, h) });
    const n: Em = (a, h, d) => V(a, h, Z0 + d);
    parede(m, n, { a0: X0, a1: X1, h0: F, h1: 5.6, fiada: 0.5, larg: 0.95, engole: engole(4.8, 7), k: 0.9, tem: noTeto });
    kit.group.add(m.malha(P));
    // os degraus de trás do muro
    const d = new Malha(1608);
    const esP = (M.escada.x1 - M.escada.x0) / M.escada.n;
    for (let k = 0; k < M.escada.n; k++) {
      const t = F + ((M.escada.n - k) * -F) / (M.escada.n + 1);
      const a = M.escada.x0 + k * esP;
      d.caixa(a - 0.02, t - 0.07, Z0, a + esP + 0.04, t + 0.002, MU.z0, { k: 1.2, q: 0.02, liso: 0.2, fundo: true });
    }
    // O TETO: três arcos de parede a parede, um atrás do outro, até o que coroa a fachada; entre eles, a abóbada
    const { R, cy, t0, sob } = AB;
    const RIBS = [...PI, MU.z0 + 0.1];
    for (const z of RIBS) {
      for (const f of [-1, 1]) d.arco((a, h, q) => V(a, h, z + f * q), 0, cy, R - 0.5, R + 0.1, n16(23), 0, z < -12 ? 0.24 : 0.36, { k: 1.25, q: 0.05, t0, t1: Math.PI - t0 });
      for (const [em, lado] of [[(a: number, h: number, q: number) => V(X0 + q, h, a), -1], [e, 1]] as [Em, number][]) {
        if (lado > 0 && z > -12) continue; // (no leste, o capitel das pilastras)
        d.ret(z - 0.6, z + 0.6, sob - 0.4, sob, 0, 0.5, em, { k: 1.2, q: 0.05 });
        d.ret(z - 0.42, z + 0.42, sob - 0.8, sob - 0.4, 0, 0.3, em, { k: 1.0, q: 0.05 });
        boxes.push({ min: V(lado < 0 ? X0 : X1 - 0.5, sob - 0.8, z - 0.6), max: V(lado < 0 ? X0 + 0.5 : X1, sob, z + 0.6) });
      }
    }
    const NV = 20;
    for (let i = 0; i < NV; i++) {
      const [u, v] = [0, 1].map((j) => t0 + ((Math.PI - 2 * t0) * (i + j)) / NV);
      const p = [u, v].map((t) => [Math.cos(t) * R, cy + Math.sin(t) * R]);
      const fora = V(-(p[0][0] + p[1][0]) / 2, cy - (p[0][1] + p[1][1]) / 2, 0);
      const zs = [Z1, PI[0], PI[1], MU.z0, Z0];
      for (let k = 0; k < zs.length - 1; k++) {
        const [a, b] = [zs[k], zs[k + 1]];
        const w = (R * (v - u)) / 4;
        d.face([V(p[0][0], p[0][1], a), V(p[1][0], p[1][1], a), V(p[1][0], p[1][1], b), V(p[0][0], p[0][1], b)], fora, 0.8, [[a / 4, i * w], [a / 4, (i + 1) * w], [b / 4, (i + 1) * w], [b / 4, i * w]]);
      }
      boxes.push({ min: V(Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]) - 0.02, Z0), max: V(Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1]) + 0.6, Z1) });
    }
    kit.group.add(d.malha(P));
  }

  // ══ QUEM VEIO ATÉ AQUI ══ os tocos de vela ao pé do arco do altar, já gastos
  {
    const g = [[-1.86, 0.5, 0.17], [-1.97, 0.62, 0.08], [-1.72, 0.7, 0.05], [1.84, 0.52, 0.06], [1.98, 0.6, 0.13]].map(([z, x, h]) =>
      torno([[0.001, 0], [0.085, 0.002], [0.07, 0.014], [0.037, 0.022], [0.034, h], [0.02, h - 0.012], [0.001, h - 0.016]], 8).translate(X0 + x, 0.004, M.altar + z),
    );
    const v = new THREE.Mesh(mergeGeometries(g)!, new THREE.MeshLambertMaterial({ color: 0xb8ac98, emissive: 0x0c0a10 }));
    v.userData.noCollide = v.userData.noPlan = v.userData.noShadow = true;
    kit.group.add(v);
  }

  // ══ AS BACIAS ══ de pedra, com o fogo
  const chamas: { s: THREE.Sprite; g: THREE.Sprite; f: number; w: number }[] = [];
  const PEDRA = new THREE.MeshLambertMaterial({ color: 0x77708c, emissive: 0x08070d });
  const taca = (R: number, h: number) => torno([[0.001, 0], [R * 0.42, 0], [R * 0.5, h * 0.12], [R * 0.86, h * 0.5], [R, h * 0.92], [R * 0.97, h], [R * 0.84, h * 0.97], [R * 0.7, h * 0.66], [0.001, h * 0.6]], 12);
  const gs: THREE.BufferGeometry[] = [];
  BACIAS16.forEach(([x, y, z], i) => {
    const [R, h, y0, w] = [0.56, 0.42, 3.2, 1.0];
    gs.push(taca(R, h).translate(x, y0, z));
    boxes.push({ min: V(x - R, y0, z - R), max: V(x + R, y0 + h, z + R) });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    s.center.set(0.5, 0);
    s.scale.set(w, (w * FLAME_H) / FLAME_W, 1);
    s.position.set(x, y0 + h * 0.62, z);
    s.userData.noCollide = s.userData.noPlan = true;
    kit.group.add(s);
    chamas.push({ s, g: kit.flameGlow(x, y + 0.55, z + 0.05, 3.0), f: i * 2.7, w });
    const L = kit.light(x, y0 + h + 0.4, z + 0.4, 0xff9a3c, 34);
    L.shadow = true;
    L.range = 12;
  });
  const bac = new THREE.Mesh(mergeGeometries(gs)!, PEDRA);
  bac.userData.noCollide = bac.userData.noPlan = bac.userData.noShadow = true;
  kit.group.add(bac);
  return {
    anda(t: number) {
      chamas.forEach(({ s, g, f }, i) => {
        s.material.map = kit.frame(t * 9 + f, true);
        g.material.opacity = 0.3 + 0.05 * Math.sin(t * 6.1 + i * 2);
      });
      for (let i = 0; i < 8; i++) FG.uFk.value[i] = 0.93 + 0.05 * Math.sin(t * (3.3 + i * 0.6) + i * 2.1) + 0.04 * Math.sin(t * (7.9 + i) + i);
    },
  };
}

// ══ A LAJE DAS CINCO LINHAS ══ tudo o que desce com ela: cada linha numa faixa escura, com a prateleira dos copos
export function lajeDasLinhas(mat: THREE.Material, o: { x0: number; x1: number; F: number; h: number; face: number; ys: number[]; copos: number[]; vez: number }) {
  const m = new Malha(1610);
  const em: Em = (a, h, d) => V(a, o.F + h, o.face + d);
  m.ret(o.x0 + 0.01, o.x1 - 0.01, 0.01, o.h - 0.01, -0.4, -0.014, em, { k: 0.95, q: 0.02, lascas: 0 });
  const copo = (k: number) => o.copos[0] + k * o.copos[1];
  for (const y of o.ys) {
    m.ret(o.vez - 0.12, o.x1 - 0.2, y - 0.19, y + 0.31, -0.05, 0.003, em, { k: 0.2, q: 0.001, liso: 0.95, lascas: 0 });
    m.ret(o.vez - 0.16, o.x1 - 0.16, y - 0.25, y - 0.19, 0, 0.045, em, { k: 1.35, q: 0.012, liso: 0.4, lascas: 0 });
    m.ret(copo(0) - 0.19, copo(4) + 0.19, y - 0.25, y - 0.19, 0.03, 0.24, em, { k: 0.42, q: 0.012, liso: 0.7, lascas: 0 });
  }
  return m.malha(mat, true);
}
// um copo de pedra clara, com pé
export const copoGeo = (x: number, y: number, z: number) => torno([[0.001, 0], [0.08, 0], [0.076, 0.016], [0.052, 0.028], [0.09, 0.05], [0.104, 0.085], [0.104, 0.17], [0.088, 0.168], [0.074, 0.11], [0.001, 0.1]], 10).translate(x, y, z);

// ══ O SULCO ══ as beiras claras, o fundo escuro; em volta da luz que corre, ele acende (em degraus)
export function sulcoDaLuz(U: Luz5, y: number, trechos: [number, number, number, number][]) {
  const uOrbe = { value: V(0, -99, 0) };
  const uK = { value: 0 };
  const L = 0.085;
  const pos: number[] = [];
  const v: number[] = [];
  for (const [x0, z0, x1, z1] of trechos) {
    const emX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const [a0, a1] = emX ? [Math.min(x0, x1) - L, Math.max(x0, x1) + L] : [Math.min(z0, z1) + L, Math.max(z0, z1) - L];
    const c = emX ? z0 : x0;
    const p = (a: number, b: number) => (emX ? [a, y, c + b] : [c + b, y, a]);
    const q = [p(a0, -L), p(a1, -L), p(a1, L), p(a0, L)];
    for (const i of [0, 1, 2, 0, 2, 3]) (pos.push(...q[i]), v.push(i < 2 ? -1 : 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aV', new THREE.Float32BufferAttribute(v, 1));
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    uniforms: { uOrig: U.uOrig, uDimA: U.uDimA, uOrbe, uK },
    vertexShader: 'attribute float aV; varying float vV; varying vec3 vP; uniform vec3 uOrig; void main(){ vV = aV; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz - uOrig; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying float vV; varying vec3 vP; uniform float uDimA; uniform vec3 uOrbe; uniform float uK;
      void main(){
        float fw = fwidth(vV);
        float b = mix(smoothstep(0.66 - fw, 0.66 + fw, abs(vV)), 0.34, smoothstep(0.35, 0.9, fw)); // (de longe, uma linha só: não pontilha)
        vec3 c = mix(vec3(0.008, 0.006, 0.014), vec3(0.16, 0.14, 0.24), b) * uDimA;
        float g = max(0.0, 1.0 - length(vP.xz - uOrbe.xz) / 1.5) * uK;
        g = floor(g * 5.0 + 0.5) / 5.0;
        c += vec3(0.52, 0.42, 1.0) * g * g * (1.0 - 0.6 * b) * 1.3;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false;
  m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
  return { m, uOrbe, uK };
}

// ══ O POÇO DO ELEVADOR ══
export interface MedidasPoco {
  rect: number[];
  alto: number;
  teto: number;
  w: number; // a parede
  embaixo: number[];
  emcima: number[];
  h: number;
}
export const FRESTA16 = { z0: -3.75, z1: -3.2, y0: 15, y1: 19.2 };
const LAMPS: [number, number, 'S' | 'E'][] = [[-14.6, 4.6, 'S'], [-3.7, 9.4, 'E'], [-13.2, 14.2, 'S'], [-1.8, 20.4, 'E']]; // (ao longo da parede, a altura, qual)
export function pocoDoElevador(kit: Kit, U: Luz5, M: MedidasPoco) {
  const baixa = aguaQual().q === 'baixa';
  const [px0, pz0, px1, pz1] = M.rect;
  const w = M.w;
  const D = [px0 + w, pz0 + w, px1 - w, pz1 - w];
  const G = new THREE.Group();
  G.userData.noPlan = true;
  kit.group.add(G);
  const cab = new THREE.Group();
  kit.group.add(cab);
  const lampada = V(D[0] + 0.3, 1.32, D[1] + 0.3); // (no canto da pedra que sobe)
  const naParede = (l: (typeof LAMPS)[number]) => (l[2] === 'S' ? V(l[0], l[1], D[3] - 0.07) : V(D[2] - 0.07, l[1], l[0]));
  const FG = fogos([[lampada.x, lampada.y, lampada.z, 2.5], ...LAMPS.map((l) => { const p = naParede(l); return [p.x, p.y + 0.12, p.z, 1.9]; })]);
  const Fz = (FRESTA16.z0 + FRESTA16.z1) / 2;
  const frio = `0.035 * (0.8 + 0.2 * N5.y) + 0.95 * smoothstep(5.0, 0.4, length(P5 - vec3(${(D[0] + 0.3).toFixed(2)}, clamp(P5.y, ${FRESTA16.y0.toFixed(1)}, ${FRESTA16.y1.toFixed(1)}), ${Fz.toFixed(2)}))) * step(${(FRESTA16.y0 - 4).toFixed(1)}, P5.y)`;
  const POS = pedraFunda(U, FG, { frio, tom: 0.95, fria: 0.16 });
  const GEO = pedraFunda(U, FG, { frio, geo: true, fria: 0.16 });
  const gs: THREE.BufferGeometry[] = [];
  const cx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => gs.push(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const T = M.teto;
  // o leste, com o vão de baixo; o sul; o norte, com a calha do contrapeso; o oeste, com a fresta e o vão do alto
  const [e0, e1] = M.embaixo;
  cx(px1 - w, -0.3, pz0, px1, T, e0);
  cx(px1 - w, -0.3, e1, px1, T, pz1);
  cx(px1 - w, M.h, e0, px1, T, e1);
  cx(px0, -0.3, pz1 - w, px1, T, pz1);
  const CX = (px0 + px1) / 2;
  const K = 0.42; // meia largura da calha
  cx(px0, -0.3, pz0, CX - K, T, pz0 + w);
  cx(CX + K, -0.3, pz0, px1, T, pz0 + w);
  cx(CX - K, -0.3, pz0 - 0.1, CX + K, T, pz0);
  const { z0: f0, z1: f1, y0: g0, y1: g1 } = FRESTA16;
  const [c0, c1] = M.emcima;
  cx(px0, -0.3, pz0, px0 + w, T, f0);
  cx(px0, -0.3, f0, px0 + w, g0, f1);
  cx(px0, g1, f0, px0 + w, T, f1);
  cx(px0, -0.3, f1, px0 + w, T, c0);
  cx(px0, -0.3, c0, px0 + w, M.alto, c1);
  cx(px0, M.alto + M.h, c0, px0 + w, T, c1);
  cx(px0, -0.3, c1, px0 + w, T, pz1);
  cx(px0, T, pz0, px1, T + 0.3, pz1);
  cx(px0, -0.6, pz0 - 0.1, px1, -0.3, pz1);
  const paredes = new THREE.Mesh(mergeGeometries(gs)!, POS);
  paredes.receiveShadow = true;
  paredes.userData.noCollide = paredes.userData.noPlan = paredes.userData.noShadow = true; // (as caixas são as da sala)
  G.add(paredes);
  // os marcos: a cada três metros, uma fiada que sai da parede; as quinas; os lampiões; a moldura da fresta e dos vãos
  const m = new Malha(1620);
  const L: Record<string, Em> = { S: (a, h, d) => V(a, h, D[3] - d), N: (a, h, d) => V(a, h, D[1] + d), E: (a, h, d) => V(D[2] - d, h, a), W: (a, h, d) => V(D[0] + d, h, a) };
  for (let y = 3.3; y < T - 1; y += 3) {
    for (const [q, a0, a1] of [['S', D[0], D[2]], ['N', D[0], CX - K], ['N', CX + K, D[2]], ['E', D[1], D[3]], ['W', D[1], D[3]]] as const) {
      const n = Math.max(1, Math.round((a1 - a0) / 0.75));
      for (let i = 0; i < n; i++) {
        const [a, b] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n];
        if (q === 'W' && ((y > M.alto - 0.4 && b > c0 && a < c1) || (y > g0 - 0.4 && y < g1 && b > f0 && a < f1))) continue;
        m.ret(a, b, y, y + 0.3, 0, 0.055 + 0.02 * m.r(), L[q], { k: 1.25 + 0.2 * m.r(), q: 0.03 });
      }
    }
  }
  for (const [a0, a1, h0, h1] of [[f0 - 0.2, f0, g0, g1], [f1, f1 + 0.2, g0, g1], [f0 - 0.26, f1 + 0.26, g0 - 0.24, g0], [f0 - 0.26, f1 + 0.26, g1, g1 + 0.26]]) m.ret(a0, a1, h0, h1, 0, 0.075, L.W, { k: 1.35, q: 0.03 });
  for (const [q, a, b, y] of [['E', e0, e1, 0], ['W', c0, c1, M.alto]] as const) {
    m.ret(a - 0.22, a, y, y + M.h, 0, 0.07, L[q], { k: 1.2, q: 0.03 });
    m.ret(b, b + 0.22, y, y + M.h, 0, 0.07, L[q], { k: 1.2, q: 0.03 });
    m.ret(a - 0.28, b + 0.28, y + M.h, y + M.h + 0.26, 0, 0.08, L[q], { k: 1.3, q: 0.03 });
  }
  for (const l of LAMPS) m.ret(l[0] - 0.16, l[0] + 0.16, l[1] - 0.2, l[1] - 0.1, 0, 0.11, L[l[2]], { k: 1.4, q: 0.02 });
  G.add(m.malha(GEO));
  const chamas = LAMPS.map((l, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    s.center.set(0.5, 0);
    s.scale.set(0.16, (0.16 * FLAME_H) / FLAME_W, 1);
    s.position.copy(naParede(l)).add(V(0, -0.1, 0));
    G.add(s);
    return { s, f: i * 1.9 };
  });

  // A FRESTA PARA O ABISMO: o que se vê sai do olhar, não da parede (a queda d'água fica longe: anda devagar enquanto se sobe)
  const fundo = new THREE.Mesh(
    new THREE.PlaneGeometry(f1 - f0 + 0.02, g1 - g0 + 0.02).rotateY(Math.PI / 2).translate(px0 + 0.02, (g0 + g1) / 2, Fz),
    new THREE.ShaderMaterial({
      uniforms: { uOrig: U.uOrig, uT: U.uT, uDimA: U.uDimA },
      vertexShader: 'varying vec3 vP; uniform vec3 uOrig; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz - uOrig; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vP; uniform vec3 uOrig; uniform float uT; uniform float uDimA;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main(){
          vec3 E = cameraPosition - uOrig; vec3 R = normalize(vP - E);
          // a parede de lá, a 24 m; a queda, a 17
          float k = 24.0 / max(-R.x, 0.05); vec2 q = vec2(E.z + R.z * k, E.y + R.y * k);
          float kq = 17.0 / max(-R.x, 0.05); vec2 a = vec2(E.z + R.z * kq, E.y + R.y * kq);
          float est = n(vec2(q.x * 0.12, q.y * 0.7)) * 0.6 + n(vec2(q.x * 0.5, q.y * 1.9)) * 0.4;
          float c = 0.09 + 0.14 * smoothstep(0.35, 0.7, est);
          c += 0.16 * exp(-abs(a.x + 10.0) * 0.16);
          float w = 2.2 + 0.5 * n(vec2(a.y * 0.4, 3.0));
          float dq = abs(a.x + 10.0) / w;
          float fio = n(vec2(a.x * 5.0, a.y * 0.55 + uT * 3.4)) * 0.6 + n(vec2(a.x * 11.0, a.y * 1.2 + uT * 5.2)) * 0.4;
          c = mix(c, 0.4 + 0.75 * smoothstep(0.3, 0.75, fio), (1.0 - smoothstep(0.75, 1.0, dq)));
          float lago = 1.0 - smoothstep(2.0, 5.0, q.y); // (embaixo, o vapor e o lago)
          c = mix(c, 0.42, lago * 0.7);
          vec3 cor = c * vec3(0.8, 0.76, 1.25);
          gl_FragColor = vec4(cor * uDimA, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  fundo.userData.noCollide = fundo.userData.noPlan = fundo.userData.noShadow = true;
  G.add(fundo);

  // A PEDRA QUE SOBE: uma laje só, a lamparina no canto, e as duas correntes
  const p = new Malha(1621);
  p.caixa(D[0] + 0.1, -0.24, D[1] + 0.1, D[2] - 0.1, 0.0, D[3] - 0.1, { k: 1.25, q: 0.04, liso: 0.2, fundo: true });
  p.caixa(lampada.x - 0.13, 0, lampada.z - 0.13, lampada.x + 0.13, 0.1, lampada.z + 0.13, { k: 1.2, q: 0.03 });
  p.caixa(lampada.x - 0.075, 0.1, lampada.z - 0.075, lampada.x + 0.075, 0.95, lampada.z + 0.075, { k: 1.05, q: 0.03 });
  p.caixa(lampada.x - 0.14, 0.95, lampada.z - 0.14, lampada.x + 0.14, 1.06, lampada.z + 0.14, { k: 1.35, q: 0.035, fundo: true });
  cab.add(p.malha(GEO));
  const chama = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  chama.center.set(0.5, 0);
  chama.scale.set(0.24, (0.24 * FLAME_H) / FLAME_W, 1);
  chama.position.set(lampada.x, 1.04, lampada.z);
  cab.add(chama);
  // o ferro que passa do teto não se desenha (a corrente entra na pedra lá em cima)
  const ferro = new THREE.MeshLambertMaterial({ color: 0x6a6478, emissive: 0x0b0a12 });
  ferro.onBeforeCompile = (sh) => {
    sh.uniforms.uOrig = U.uOrig;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY5; uniform vec3 uOrig;').replace('#include <project_vertex>', '#include <project_vertex>\nvY5 = (modelMatrix * vec4(transformed, 1.0)).y - uOrig.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY5;').replace('void main() {', `void main() {\nif (vY5 > ${T.toFixed(1)}) discard;`)
      .replace('#include <opaque_fragment>', 'outgoingLight = 0.2 * (1.0 - exp(-outgoingLight / 0.2));\n#include <opaque_fragment>'); // (rente à mão de quem passa, a luz tem teto, como na pedra: sem ele a paleta vira verde)
  };
  ferro.customProgramCacheKey = () => 'ferroDoPoco';
  // (elos grandes e de poucos lados: são oitenta metros de corrente)
  const corrente = (x: number, y0: number, y1: number, z: number) => {
    const elo = new THREE.TorusGeometry(0.095, 0.032, 3, 6).scale(1, 1.9, 1).toNonIndexed();
    const n = Math.ceil((y1 - y0) / (baixa ? 0.6 : 0.34));
    return mergeGeometries(Array.from({ length: n }, (_, i) => elo.clone().rotateY(((i % 2) * Math.PI) / 2 + 0.6).translate(x, y0 + ((i + 0.5) * (y1 - y0)) / n, z)))!;
  };
  const limpa = (g: THREE.BufferGeometry[]) => {
    for (const q of g) for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k);
    const q = new THREE.Mesh(mergeGeometries(g)!, ferro);
    q.userData.noCollide = q.userData.noPlan = q.userData.noShadow = true;
    return q;
  };
  cab.add(limpa([corrente(D[2] - 0.2, -0.05, T + 1, D[3] - 0.2), corrente(D[0] + 0.2, -0.05, T + 1, D[3] - 0.2)]));
  // O CONTRAPESO: desce enquanto ela sobe, na calha da parede do norte
  const peso = new THREE.Group();
  const cp = new Malha(1622);
  cp.caixa(CX - 0.35, 0, pz0 + 0.05, CX + 0.35, 1.15, pz0 + 0.29, { k: 1.5, q: 0.05, fundo: true });
  peso.add(cp.malha(GEO));
  peso.add(limpa([new THREE.BoxGeometry(0.74, 0.07, 0.27).translate(CX, 0.3, pz0 + 0.17).toNonIndexed(), new THREE.BoxGeometry(0.74, 0.07, 0.27).translate(CX, 0.85, pz0 + 0.17).toNonIndexed(), corrente(CX, 1.1, T + 1, pz0 + 0.17)]));
  kit.group.add(peso);
  return {
    cab,
    lampada,
    ferro,
    pedra: POS,
    canto: [lampada.x - 0.14, lampada.z - 0.14, lampada.x + 0.14, lampada.z + 0.14] as [number, number, number, number],
    ve(on: boolean) {
      G.visible = cab.visible = peso.visible = on;
    },
    anda(t: number, y: number) {
      if (!G.visible) return;
      cab.position.y = y;
      peso.position.y = M.alto - y + 0.2;
      FG.uFg.value[0].y = y + lampada.y;
      FG.uFgB.value[0].y = y + lampada.y;
      chama.material.map = kit.frame(t * 9, true);
      for (const c of chamas) c.s.material.map = kit.frame(t * 9 + c.f, true);
      for (let i = 0; i < 5; i++) FG.uFk.value[i] = 0.94 + 0.06 * Math.sin(t * (4 + i) + i * 2);
    },
  };
}
