// A ARTE DE «ROUPA NO VARAL» (cap. 6, s8, chave «Lá no Fundo»; docs/cap6/arte.md). A cena é a de varalCena.ts; as lâminas, as distâncias e o bloco SALA ficam em c6fundo.ts.
//  · OS LENÇÓIS: as mesmas lâminas de pedra, com pregas e a beira de cima presa a uma corda que vai de parede a parede. Riscada uma, os pregadores ficam na corda.
//    Onde há escrita, ou onde os dois riscam, a pedra é esticada e lisa. As dos dois são um tom mais escuras: o giz deles tem de se ler.
//  · A LUZ vem de través, como num quintal coberto: as pregas pegam-na de um lado. Nenhuma luz a mais nela, nem nele.
//  · O TANQUE: o lugar de lavar, da ponta da lâmina dele até a do oeste. É baixo, vê-se por cima; mas quem vai da porta para a sala tem de passar diante dele.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fxClock, fxDim } from '../fx';
import { rng } from '../fundo';
import type { Kit } from '../kit';
import { enfeite, fora6, Luz6, paredeDeFolhas, pedra6, type Pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);
const suave = (a: number, b: number, v: number) => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export interface SalaS8 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { x: number; y: number }; saida: { x: number } };
  patamar: { rect: number[]; y: number };
  laminas: { id: string; eixo: string; c: number; de: number; ate: number; alto: number; palavras: string[] }[];
  fronha: { id: string; eixo: string; c: number; de: number; ate: number; alto: number; palavras: string[] };
  tanque: { rects: number[][]; alto: number };
}

// a luz de través, no pano; `k` = quanto
const PANO = (k: number, lado = 'abs(vG6.x) > abs(vG6.z) ? -N6.z : N6.x', funda = 1) => /* glsl */ `{
  float a = abs(N6.y) > 0.7 ? 0.5 : ${lado}; // (para que lado a prega se vira)
  float s = clamp(0.5 + 1.75 * a, 0.0, 1.0);
  ex6 += ${n3(k)} * mix(0.875, 0.3 + 1.15 * s * s * (3.0 - 2.0 * s), ${n3(funda)}) * mix(0.72, 1.12, smoothstep(0.0, 3.4, P6.y)) * (0.9 + 0.2 * ru6(P6.xy * vec2(0.5, 0.4) + P6.z));
}`;
export const DOS_DOIS = ['K', 'ela'];
// (as lâminas dos dois: mesmo esticado, o pano guarda a sombra larga das dobras; e a bainha, cosida embaixo)
const DOBRAS = /* glsl */ `{
  float w = 0.5 + 0.5 * sin(P6.x * 3.3 + 1.2 * sin(P6.x * 1.1 + 0.7) + 0.35 * P6.y) * (0.75 + 0.25 * sin(P6.x * 7.9 + P6.y * 0.5));
  ex6 *= 0.6 + 0.62 * w;
  float b = P6.y - 0.13;
  ex6 *= 1.0 - 0.5 * step(abs(b), 0.012) + 0.12 * step(b, -0.012);
}`;

export function comecaS8(S: SalaS8) {
  const U = new Luz6(8);
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.3 });
  // (o que o pano claro devolve ao chão: igual em todos, com escrita ou sem)
  const CLARO = [...S.laminas, S.fronha].map((l) => `{ vec2 q = P6.${l.eixo === 'x' ? 'zx' : 'xz'}; q.x -= clamp(q.x, ${n3(l.de)}, ${n3(l.ate)}); q.y -= ${n3(l.c)}; c8 += exp(-1.25 * length(q)); }`).join(' ');
  return {
    U,
    rocha: pedra6(U, { tom: 0.72 }),
    parede: pedra6(U, { geo: true, alto: [3.4, 9] }),
    chao: pedra6(U, { chao: true, lajes: [0.95, 0.95], tom: 0.95, amb: 0.055, extra: `{ float c8 = 0.0; ${CLARO} ex6 += 0.55 * c8; }` }),
    degrau: pedra6(U, { tom: 1.15, amb: 0.08 }),
    casa: pedra6(U, { tom: 1.5, liso: 0.9, amb: 0.1, extra: PANO(0.55) }), // (o caixilho das casas de giz)
    pecas: pedra6(U, { geo: true, amb: 0.09 }),
    alto: pedra6(U, { geo: true, amb: 0.03, relevo: 0.05, extra: PANO(0.3, 'dot(N6, vec3(0.935, 0.0, 0.354))'), lado: THREE.DoubleSide }),
    pele: (id: string): Pedra6 => ({ tom: id === 'K' ? 0.82 : DOS_DOIS.includes(id) ? 1.25 : 1.7, // (a dele, na sombra: o giz dele lê-se desde a porta)
      liso: 0.82, relevo: DOS_DOIS.includes(id) ? 0.025 : 0.07, veios: undefined, extra: DOS_DOIS.includes(id) ? PANO(0.5, undefined, 0.85) + DOBRAS : PANO(0.6) }),
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS8 = ReturnType<typeof comecaS8>;

// ══ UM LENÇOL ══ uma folha de `L` por `h`, grossura `t`, no meio do zero, ao longo de x: as pregas só cavam a pedra, nunca saem da caixa dela
// `liso(u, y)` = 1 onde a face tem de ser plana (a escrita, o giz); u, y a partir do canto de baixo
const PRENDE = 1.15; // (de quanto em quanto há um pregador)
export const pregos = (L: number) => {
  const n = Math.max(2, Math.round(L / PRENDE) + 1);
  return Array.from({ length: n }, (_, i) => 0.09 + ((L - 0.18) * i) / (n - 1));
};
export function lencol(L: number, h: number, t: number, seed: number, liso: (u: number, y: number) => number, cava = 0.062, fina = false) {
  const r = rng(seed);
  const [f0, f1, f2] = [r() * 6.28, r() * 6.28, r() * 6.28];
  const ps = pregos(L);
  const passo = ps[1] - ps[0];
  const nu = Math.max(6, Math.ceil(L / 0.085));
  const vs = !fina ? [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84, 0.92, 0.97, 1] : [0, 0.04, 0.09, 0.15, 0.21, 0.27, 0.33, 0.39, 0.45, 0.51, 0.58, 0.66, 0.74, 0.83, 0.91, 0.97, 1];
  const nv = vs.length;
  const topo = (u: number) => {
    const k = Math.min(1, Math.max(0, ((u - ps[0]) / passo) % 1));
    return h - (u < ps[0] || u > ps[ps.length - 1] ? 0.012 : 0.085 * Math.pow(Math.sin(Math.PI * k), 1.4)); // (a beira de cima cai um pouco entre dois pregadores)
  };
  const prega = (u: number, k: number) => {
    // em cima as pregas nascem dos pregadores; embaixo alargam-se e desencontram-se
    const a = Math.cos((2 * Math.PI * (u - ps[0])) / passo);
    const b = Math.sin(u * 5.4 + f0 + 0.8 * Math.sin(u * 1.3 + f1)) * 0.6 + Math.sin(u * 11.7 + f2 + 1.1 * Math.sin(u * 2.1 + f0)) * 0.4;
    const m = suave(0.55, 1, k);
    return 0.5 + 0.5 * (a * m + b * (1 - m));
  };
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (const s of [1, -1]) {
    const o = pos.length / 3;
    for (let i = 0; i <= nu; i++) {
      const u = (L * i) / nu;
      for (const v of vs) {
        const y = v * topo(u);
        const f = prega(u, v);
        const fundo = cava * (1 - liso(u, y)) * suave(0, 0.12, Math.min(u, L - u) + 0.02);
        pos.push(u - L / 2, y - h / 2, s * (t / 2 - fundo * (s > 0 ? f : 1 - f)));
        uv.push(u / 4, y / 8);
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv - 1; j++) {
      const [a, b, c, d] = [o + i * nv + j, o + (i + 1) * nv + j, o + (i + 1) * nv + j + 1, o + i * nv + j + 1];
      idx.push(...(s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
    }
  }
  // as beiras: a de cima e as duas dos lados
  const lado = (ps: number[][]) => {
    const o = pos.length / 3;
    for (const p of ps) pos.push(...p), uv.push(p[0] / 4, p[1] / 8);
    for (let i = 0; i + 3 < ps.length; i += 2) idx.push(o + i, o + i + 1, o + i + 3, o + i, o + i + 3, o + i + 2);
  };
  const P = (s: 0 | 1, i: number, j: number) => pos.slice((s * (nu + 1) * nv + i * nv + j) * 3, (s * (nu + 1) * nv + i * nv + j) * 3 + 3);
  lado(Array.from({ length: nu + 1 }, (_, i) => [P(0, i, nv - 1), P(1, i, nv - 1)]).flat());
  lado(Array.from({ length: nv }, (_, j) => [P(0, 0, nv - 1 - j), P(1, 0, nv - 1 - j)]).flat());
  lado(Array.from({ length: nv }, (_, j) => [P(0, nu, j), P(1, nu, j)]).flat());
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// o lençol de uma lâmina: plano onde se escreve
export function lencolDe(l: SalaS8['laminas'][number], seed: number, w: number, h: number, d: number) {
  const L = Math.max(w, d);
  // (K e a dela: planas só onde os dois riscam, ou o jogador; as outras, na faixa da frase) [u0, y0, u1, y1]
  const uso: Record<string, number[][]> = {
    K: [[0.7, 0, 2.3, 2.15], [2.2, 1.1, 4.3, 1.95]], // (ele, e a frase que lhe fica ao lado)
    ela: [[1.5, 0, 4.0, 1.65], [3.9, 1.05, 8.0, 1.85]], // (as fileiras e a resposta dela; as seis casas)
  };
  const liso = (u: number, y: number) => {
    const q = uso[l.id];
    if (q) return Math.max(...q.map((z) => suave(z[0] - 0.3, z[0], u) * (1 - suave(z[2], z[2] + 0.3, u)) * (z[1] ? suave(z[1] - 0.95, z[1], y) : 1) * (1 - suave(z[3], z[3] + 0.55, y))));
    return l.palavras.length ? 0.6 * suave(1.2, 1.5, y) * (1 - suave(2.3, 2.6, y)) : 0;
  };
  const g = lencol(L, h, Math.min(w, d), seed, liso, undefined, l.id in uso); // (as dos dois, com mais fileiras: a parte plana acaba a meio da altura)
  return l.eixo === 'x' ? g.rotateY(-Math.PI / 2) : g;
}

// ══ AS CORDAS, OS PREGADORES e a roupa miúda do alto ══
function corda(M: Malha, a: THREE.Vector3, b: THREE.Vector3, cai: number, k = 1.5, R = 0.028) {
  const n = Math.max(2, Math.round(a.distanceTo(b) / 0.8));
  const p = (i: number) => {
    const u = i / n;
    return a.clone().lerp(b, u).add(V(0, -cai * 4 * u * (1 - u), 0));
  };
  const l = b.clone().sub(a).setY(0).normalize();
  const t = V(-l.z, 0, l.x);
  for (let i = 0; i < n; i++) {
    const [p0, p1] = [p(i), p(i + 1)];
    for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const [q0, q1] = [[x, y], [-y, x]].map(([c, s]) => t.clone().multiplyScalar(c * R).add(V(0, s * R, 0)));
      const f = q0.clone().add(q1);
      M.face([p0.clone().add(q0), p1.clone().add(q0), p1.clone().add(q1), p0.clone().add(q1)], f, k * (f.y > 0 ? 1.15 : 0.7), [[i, 0], [i + 1, 0], [i + 1, 0.05], [i, 0.05]], 0.9);
    }
  }
}
export function varaisS8(kit: Kit, A: ArteS8, S: SalaS8) {
  const { X0, X1, Z1 } = S.caixa;
  const M = new Malha(7200);
  const prego = (x: number, y: number, z: number, emX: boolean) => {
    const [a, b] = emX ? [0.034, 0.1] : [0.1, 0.034];
    M.caixa(x - a, y - 0.13 + M.r() * 0.02, z - b, x + a, y + 0.075, z + b, { k: 0.42 + M.r() * 0.12, q: 0.012, liso: 0.6, fundo: true });
  };
  const gancho = (x: number, y: number, z: number) => M.caixa(x - 0.07, y - 0.09, z - 0.07, x + 0.07, y + 0.09, z + 0.07, { k: 0.5, q: 0.02, liso: 0.5, fundo: true });
  const V3 = S.laminas.find((l) => l.id === 'V3')!;
  for (const l of S.laminas) {
    const y = l.alto + 0.012;
    const [a0, a1] = l.eixo === 'x' ? [V3.c, Z1] : [X0, X1];
    const p = (u: number, h = y) => (l.eixo === 'x' ? V(l.c, h, u) : V(u, h, l.c));
    // de uma parede à outra, por cima do lençol; nos vãos ela cai com o peso
    const pts: [number, number][] = l.id === 'V3' ? [[a0, 0.3], [S.fronha.de, 0.05], [l.ate, 0.3], [a1, 0]] : [[a0, 0.02 * (l.de - a0)], [l.de, 0], [l.ate, 0.03 * (a1 - l.ate)], [a1, 0]];
    for (let i = 0; i + 1 < pts.length; i++) if (pts[i + 1][0] - pts[i][0] > 0.05) corda(M, p(pts[i][0], y + (i === 0 && pts[0][0] < l.de - 0.5 ? 0.25 : 0)), p(pts[i + 1][0], y + (i === pts.length - 2 && a1 > l.ate + 0.5 ? 0.25 : 0)), pts[i][1]);
    for (const u of pregos(l.ate - l.de)) { const q = p(l.de + u); prego(q.x, q.y, q.z, l.eixo !== 'x'); }
    if (l.eixo !== 'x') for (const x of [X0 + 0.05, X1 - 0.05]) gancho(x, y + 0.25, l.c);
    else gancho(l.c, y + 0.25, Z1 - 0.05);
  }
  // a fronha, mais baixa, pende da corda da V3 por dois cordéis
  for (const u of pregos(S.fronha.ate - S.fronha.de)) {
    const x = S.fronha.de + u;
    prego(x, S.fronha.alto + 0.012, S.fronha.c, true);
    corda(M, V(x, S.fronha.alto + 0.05, S.fronha.c - 0.001), V(x + 0.001, V3.alto - 0.02, S.fronha.c), 0, 1.5, 0.018);
  }
  kit.group.add(enfeite(M.malha(A.pecas)));

  // a roupa miúda, em duas cordas altas que atravessam a sala: acima da cabeça de quem passa
  const N = new Malha(7201);
  const gs: THREE.BufferGeometry[] = [];
  const r = rng(7202);
  for (const [a, b, us] of [[V(X0, 6.1, -16.4), V(X1, 5.7, -9.2), [0.13, 0.22, 0.34, 0.62, 0.7, 0.81]], [V(X0, 5.8, -10.6), V(X1, 6.2, -3.6), [0.2, 0.31, 0.42, 0.56, 0.68, 0.76, 0.88]]] as [THREE.Vector3, THREE.Vector3, number[]][]) {
    corda(N, a, b, 0.35);
    const ang = Math.atan2(-(b.z - a.z), b.x - a.x);
    for (const u of us) {
      const [w, h] = [0.55 + r() * 0.75, 0.75 + r() * 0.7];
      const p = a.clone().lerp(b, u).add(V(0, -0.35 * 4 * u * (1 - u), 0));
      const g = lencol(w, h, 0.09, Math.floor(r() * 1e4), () => 0, 0.035).toNonIndexed();
      const n = g.attributes.position.count;
      g.setAttribute('tom5', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1.3, 0.85]).flat(), 2));
      gs.push(g.translate(0, -h / 2, 0).rotateY(ang).translate(p.x, p.y, p.z));
      for (const e of [-1, 1]) {
        const q = p.clone().add(V(Math.cos(ang) * e * (w / 2 - 0.09), 0.02, -Math.sin(ang) * e * (w / 2 - 0.09)));
        N.caixa(q.x - 0.035, q.y - 0.12, q.z - 0.07, q.x + 0.035, q.y + 0.06, q.z + 0.07, { k: 0.45, q: 0.012, liso: 0.6, fundo: true });
      }
    }
  }
  kit.group.add(enfeite(N.malha(A.pecas)), enfeite(new THREE.Mesh(mergeGeometries(gs)!, A.alto)));
}

// ══ A SALA ══
export function caixaS8(kit: Kit, A: ArteS8, S: SalaS8) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const M = new Malha(7210);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const [xe, xs] = [S.mundo.entrada.x, S.mundo.saida.x];
  paredeDeFolhas(M, norte, X0, X1, 0, H, { larg: 1.2, alt: 3.4, tem: fora6([[xe - 1.75, 0, xe + 1.75, S.mundo.entrada.y + 5.2]]) });
  paredeDeFolhas(M, sul, X0, X1, 0, H, { larg: 1.2, alt: 3.2, tem: fora6([[xs - 1.75, 0, xs + 1.75, 5.2]]) });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { larg: 1.1, alt: 3.4 });
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H, { larg: 1.1, alt: 3.4 });
  kit.group.add(M.malha(A.parede));
  const D = new Malha(7211);
  const lados: [Em, number, number][] = [[(a, h, d) => V(px1 - 0.34 + d, h, a), pz0, pz1], [(a, h, d) => V(px0 + 0.34 - d, h, a), pz0, pz1]];
  for (const [em, a, b] of lados)
    for (let u = a; u < b - 0.01; ) {
      const w = b - u < 1.2 ? b - u : 0.6 + D.r() * 0.5;
      D.ret(u, u + w, S.patamar.y - 0.17, S.patamar.y + 0.012, 0, 0.375, em, { k: 1.15 + D.r() * 0.15, q: 0.03 });
      for (const [h0, h1] of [[0, 0.42], [0.42, S.patamar.y - 0.18]]) D.ret(u, u + w, h0, h1, 0.3, 0.35, em, { k: 0.85 + D.r() * 0.2, q: 0.02 });
      u += w;
    }
  kit.group.add(enfeite(D.malha(A.pecas)));
}

// ══ O TANQUE ══ [0] = o de lavar, com água até à beira; [1] = a pedra de bater, com a roupa já dobrada em cima
export function tanqueS8(kit: Kit, A: ArteS8, S: SalaS8) {
  const T = S.tanque;
  const h = T.alto;
  const M = new Malha(7220);
  const r = M.r;
  const beira = (x0: number, z0: number, x1: number, z1: number, w: number) => {
    const emX = x1 - x0 > z1 - z0;
    const n = Math.max(1, Math.round((emX ? x1 - x0 : z1 - z0) / w));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n];
      const q = emX ? [x0 + (x1 - x0) * a + 0.004, z0, x0 + (x1 - x0) * b - 0.004, z1] : [x0, z0 + (z1 - z0) * a + 0.004, x1, z0 + (z1 - z0) * b - 0.004];
      const s = (r() - 0.5) * 0.02;
      M.caixa(q[0] + 0.05, 0, q[1] + 0.05, q[2] - 0.05, 0.16, q[3] - 0.05, { k: 0.75, q: 0.02 });
      M.caixa(q[0] + 0.025, 0.12, q[1] + 0.025, q[2] - 0.025, h - 0.13, q[3] - 0.025, { k: 0.92 + r() * 0.16, q: 0.03 });
      M.caixa(q[0], h - 0.14, q[1], q[2], h + s * 0.5, q[3], { k: 1.3 + r() * 0.16, q: 0.035, liso: 0.4, fundo: true }); // (a beira, gasta de braço)
    }
  };
  const [ax0, az0, ax1, az1] = T.rects[0];
  const G = 0.17;
  const bate = ax0 + 0.95; // (do lado do oeste, a tábua de esfregar, na própria pedra)
  beira(ax0, az0, ax1, az0 + G, 0.95);
  beira(ax0, az1 - G, ax1, az1, 1.05);
  beira(ax1 - G, az0 + G, ax1, az1 - G, 1);
  beira(ax0, az0 + G, ax0 + G, az1 - G, 1);
  for (let i = 0; i < 7; i++) {
    const [x0, x1] = [ax0 + G + ((bate - ax0 - G) * i) / 7, ax0 + G + ((bate - ax0 - G) * (i + 1)) / 7];
    const y = h - 0.03 - 0.012 * i;
    M.face([V(x0, y, az0 + G), V(x0, y, az1 - G), V((x0 + x1) / 2, y - 0.045, az1 - G), V((x0 + x1) / 2, y - 0.045, az0 + G)], V(0.3, 1, 0), 0.7, [[x0, 0], [x0, 0.15], [x1, 0.15], [x1, 0]], 0.4);
    M.face([V((x0 + x1) / 2, y - 0.045, az0 + G), V((x0 + x1) / 2, y - 0.045, az1 - G), V(x1, y - 0.008, az1 - G), V(x1, y - 0.008, az0 + G)], V(-0.3, 1, 0), 1.35, [[x0, 0], [x0, 0.15], [x1, 0.15], [x1, 0]], 0.4);
  }
  // a pedra de bater
  const [bx0, bz0, bx1, bz1] = T.rects[1];
  for (const [z0, z1] of [[bz0 + 0.02, bz0 + 0.42], [(bz0 + bz1) / 2 - 0.2, (bz0 + bz1) / 2 + 0.2], [bz1 - 0.4, bz1 - 0.04]]) M.caixa(bx0 + 0.09, 0, z0, bx1 - 0.09, h - 0.13, z1, { k: 0.95 + r() * 0.1, q: 0.035 });
  M.caixa(bx0 + 0.13, 0, bz0, bx1 - 0.13, h - 0.2, bz1, { k: 0.35, q: 0.01 });
  for (const [a, b] of [[0, 0.46], [0.46, 1]]) M.caixa(bx0, h - 0.14, bz0 + (bz1 - bz0) * a + 0.004, bx1, h, bz0 + (bz1 - bz0) * b - 0.004, { k: 1.32 + r() * 0.1, q: 0.035, liso: 0.45, fundo: true });
  // a roupa dobrada: pilhas de folhas de pedra, cada uma com a dobra para fora
  for (const [z, n] of PILHAS(S)) {
    let y = h;
    for (let i = 0; i < n; i++) {
      const [w, d, e] = [0.25 + r() * 0.02, 0.19 + r() * 0.02, 0.05 + r() * 0.03];
      const [ox, oz] = [(r() - 0.5) * 0.04 + (bx0 + bx1) / 2, z + (r() - 0.5) * 0.04];
      M.caixa(ox - w, y, oz - d, ox + w, y + e, oz + d, { k: 1.75 + r() * 0.3, q: Math.min(0.022, e * 0.42), liso: 0.8, fundo: true });
      y += e + 0.004;
    }
  }
  kit.group.add(enfeite(M.malha(A.pecas)));

  // A ÁGUA: parada. O que se vê nela são os lençóis, de cabeça para baixo (a conta é a do raio refletido: não há segunda imagem da sala)
  const ls = [...S.laminas.filter((l) => l.eixo !== 'x'), S.fronha];
  const nl = ls.length;
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: fxClock, uDim: fxDim, uInv: A.U.uInv, uL: { value: ls.map((l) => new THREE.Vector4(l.de, l.ate, l.c, l.alto)) }, uC: { value: V(0, 0, 0) } },
    vertexShader: 'varying vec3 vP; uniform mat4 uInv; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = (uInv * w).xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      varying vec3 vP; uniform vec3 uC; uniform float uT; uniform float uDim; uniform vec4 uL[${nl}];
      void main(){
        vec3 v = normalize(vP - uC);
        vec2 on = vec2(sin(vP.x * 2.1 + uT * 0.21) + sin(vP.z * 3.7 - uT * 0.16 + vP.x), sin(vP.z * 2.6 + uT * 0.18) + sin(vP.x * 3.1 + uT * 0.13)) * 0.006;
        vec3 r = normalize(reflect(v, normalize(vec3(on.x, 1.0, on.y))));
        float perto = 1e4, c = 0.012;
        for (int i = 0; i < ${nl}; i++) {
          float t = (uL[i].z - vP.z) / (abs(r.z) < 1e-4 ? 1e-4 : r.z);
          if (t < 0.0 || t > perto) continue;
          vec3 h = vP + r * t;
          if (h.x < uL[i].x || h.x > uL[i].y || h.y > uL[i].w) continue;
          perto = t;
          c = 0.3 * (0.6 + 0.4 * sin(h.x * 5.4 + float(i) * 2.0) * smoothstep(1.2, 2.8, h.y)) * exp(-t * 0.03);
        }
        float fr = 0.3 + 0.7 * pow(1.0 - max(-v.y, 0.0), 2.6);
        float b = min(min(vP.x - ${n3(bate)}, ${n3(ax1 - G)} - vP.x), min(vP.z - ${n3(az0 + G)}, ${n3(az1 - G)} - vP.z));
        float me = 1.0 - smoothstep(0.012, 0.03, b + 0.008 * sin(vP.x * 9.0 + vP.z * 7.0)); // (a água sobe um nada na pedra)
        float k = 0.012 + c * fr + 0.16 * me;
        gl_FragColor = vec4(vec3(k, k, k * 1.05) * uDim, 1.0);
      }`,
  });
  const agua = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(ax1 - G - ax0 - G, az1 - az0 - 2 * G).rotateX(-Math.PI / 2), m));
  agua.position.set((ax0 + ax1) / 2, h - 0.055, (az0 + az1) / 2);
  agua.onBeforeRender = (_r, _s, cam) => void m.uniforms.uC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(A.U.uInv.value);
  kit.group.add(agua);
}
// as pilhas de roupa em cima da pedra de bater: [z, quantas]; e o que o dado encontra ali
const PILHAS = (S: SalaS8): [number, number][] => [[S.tanque.rects[1][1] + 0.42, 5], [S.tanque.rects[1][3] - 0.75, 3]];
export const caixasDasPilhas = (S: SalaS8) =>
  PILHAS(S).map(([z, n]) => {
    const [x0, , x1] = S.tanque.rects[1];
    const x = (x0 + x1) / 2;
    return { min: V(x - 0.27, S.tanque.alto, z - 0.21), max: V(x + 0.27, S.tanque.alto + n * 0.07, z + 0.21) };
  });
