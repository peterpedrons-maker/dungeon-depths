// A ARTE DE «BICO CALADO» (cap. 6, s3, chave «Boca Fechada»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6bocafechada.ts.
//  · TRÊS CASAS DE PEDRA dentro de uma rocha: cada uma feita de um jeito (blocos em fiada; folhas em pé; lajes finas deitadas), para se saber em qual se está
//    sem contar nada. A pedra de dentro de cada uma tem a luz dela, e só dela: as três frases do fundo. Pelo vão, um pouco dessa luz cai no chão do salão.
//  · O NÃO QUE SAI (`soltaONao`): o símbolo se desfaz em grãos que caem da parede, e a luz corre pela palavra que ficou. Antes disso, nada o destaca.
//  · OS RELEVOS (`relevos`): SEM e FORA numa laje funda, acesos de baixo pela palavra; CONDENADO, a giz (`desenhoCondenado`).
import * as THREE from 'three';
import { rng } from '../fundo';
import { fxDim } from '../fx';
import type { Inscription } from '../inscription';
import type { Kit } from '../kit';
import { gizCinza } from './c6amaisnovaArte';
import { enfeite, graos, lascas, Luz6, paredeDeFolhas, pedra6, type Fio6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type R4 = [number, number, number, number]; // a0, h0, a1, h1 numa parede

export interface SalaS3 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  parede: number;
  alto: number;
  vao: { alto: number };
  celas: { n: number; rect: number[]; vao: (string | number)[]; frases: { p: number[]; n: number[] } }[];
  mundo: { saida: { z: number } };
  murais: { sem: number[]; fora: number[]; condenado: number[] };
  lousa: { p: number[]; passo: number[] };
}

// a luz que sai de cada casa pelo vão: uma língua no chão, que se abre e acaba logo (uX.xyz = quanto cada uma ainda diz)
const LINGUAS = (S: SalaS3) =>
  S.celas.map((c, i) => {
    const [lado, a, b] = c.vao as [string, number, number];
    const m = (((a + b) / 2) as number).toFixed(3);
    const fora = lado === 'E' ? `P6.x - (${c.rect[2].toFixed(3)})` : `P6.z - (${c.rect[3].toFixed(3)})`;
    const aolongo = lado === 'E' ? 'P6.z' : 'P6.x';
    return /* glsl */ `{
      float d = ${fora};
      if (d > 0.03 && d < 4.0) {
        float l = abs(${aolongo} - (${m})) - (0.95 + d * 0.3);
        float s = (1.0 - smoothstep(-0.35, 0.3, l + 0.3 * (ru6(P6.xz * 1.6) - 0.5))) * exp(-d * 0.75);
        ex6 += uX.${'xyz'[i]} * s * (N6.y > 0.5 ? 0.62 : 0.3 * smoothstep(3.2, 1.5, P6.y));
      }
    }`;
  }).join('\n');

export function comecaS3(S: SalaS3) {
  const U = new Luz6();
  U.extra = LINGUAS(S);
  U.uX.value.set(1, 1, 1, 0);
  const celas = S.celas.map(() => {
    const u = new Luz6(4);
    return { U: u, teto: pedra6(u, { tom: 0.45, amb: 0.05 }), liso: pedra6(u, { tom: 0.98, amb: 0.05 }), pecas: pedra6(u, { geo: true, amb: 0.05 }), chao: pedra6(u, { lajes: [0.8, 0.8], tom: 0.92, amb: 0.07 }) };
  });
  const parada = new Luz6(1);
  return {
    U,
    celas,
    rocha: pedra6(U, { tom: 0.8 }),
    parede: pedra6(U, { geo: true, veios: { v: new THREE.Vector2(0.55, 4.5), k: 0.6, raro: 0.5 } }),
    chao: pedra6(U, { chao: true, lajes: [1.5, 0.95], tom: 0.92 }),
    degrau: pedra6(U, { tom: 1.25, amb: 0.085 }),
    nucleo: pedra6(U, { tom: 0.34, liso: 0.6 }), // (o miolo das casas: só aparece nas juntas)
    pecas: pedra6(U, { geo: true, amb: 0.1 }),
    figuras: pedra6(U, { geo: true, amb: 0.17, tom: 1.55 }), // (o relevo: mais claro que a laje dele, para se ler do outro lado do salão)
    // a laje e os trilhos não recebem a luz das frases (ela fazia uma mancha clara, e um trilho sumia nela): os quatro leem-se iguais, com a peça em qualquer casa
    lousa: pedra6(parada, { tom: 0.62, liso: 0.7, amb: 0.14, luz: 0.02 }),
    ferro: pedra6(parada, { geo: true, tom: 1.05, amb: 0.85, luz: 0.02 }),
    anda(kit: Kit) {
      U.anda(kit);
      parada.anda(kit);
      for (const c of celas) c.U.anda(kit);
    },
  };
}
export type ArteS3 = ReturnType<typeof comecaS3>;

// uma parede menos os buracos dela (o vão, a placa do nome): os retângulos que sobram
const menos = (r: R4, furos: R4[]): R4[] =>
  furos.reduce<R4[]>((rs, [a0, h0, a1, h1]) => rs.flatMap(([x0, y0, x1, y1]): R4[] => {
    if (a0 >= x1 || a1 <= x0 || h0 >= y1 || h1 <= y0) return [[x0, y0, x1, y1]];
    const o: R4[] = [];
    const [m0, m1] = [Math.max(y0, h0), Math.min(y1, h1)];
    if (y1 > h1 + 0.02) o.push([x0, h1, x1, y1]);
    if (h0 > y0 + 0.02) o.push([x0, y0, x1, h0]);
    if (a0 > x0 + 0.02) o.push([x0, m0, a0, m1]);
    if (a1 < x1 - 0.02) o.push([a1, m0, x1, m1]);
    return o;
  }), [r]);

// OS TRÊS JEITOS DE LEVANTAR UMA PAREDE: 1 = blocos em fiada; 2 = folhas em pé; 3 = lajes finas, deitadas uma em cima da outra
function veste(M: Malha, jeito: number, em: Em, r: R4, furos: R4[] = []) {
  const alt = r[3];
  for (const [a0, h0, a1, h1] of menos(r, furos)) {
    if (jeito === 2) {
      paredeDeFolhas(M, em, a0, a1, h0, h1, { larg: 0.42, alt: 9, sai: 0.045, k: 1.02 });
      continue;
    }
    // (as fiadas correm na mesma altura em volta da casa inteira: a conta parte do chão)
    let y = 0;
    for (let k = 0; y < alt - 0.01; k++) {
      const h = jeito === 1 ? [0.52, 0.44, 0.56, 0.48][k % 4] : 0.1 + 0.13 * ((k * 0.618) % 1);
      const [ya, yb] = [Math.max(y, h0), Math.min(alt - y - h < 0.12 ? alt : y + h, h1)];
      y = alt - y - h < 0.12 ? alt : y + h;
      if (yb - ya < 0.03) continue;
      const base = jeito === 1 ? 0.03 : 0.008 + 0.045 * ((k * 0.382) % 1);
      for (let a = a0; a < a1 - 0.01; ) {
        const w = jeito === 1 ? (k % 2 && a === a0 ? 0.45 : 0.8 + M.r() * 0.35) : 1.3 + M.r() * 2.2;
        const b = a1 - a - w < (jeito === 1 ? 0.3 : 0.6) ? a1 : a + w;
        M.ret(a, b, ya, yb, 0, base + (jeito === 1 ? M.r() * 0.02 : M.r() * 0.008), em, { k: 0.86 + M.r() * 0.3, q: jeito === 1 ? 0.028 : 0.012, lascas: jeito === 1 ? 0.16 : 0.05 });
        a = b;
      }
    }
  }
}

// ══ A ROCHA EM VOLTA, E AS TRÊS CASAS ══ (depois do `kit.bake()`)
export function caixaS3(kit: Kit, A: ArteS3, S: SalaS3) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const T = S.alto + 0.3; // (o alto das casas, com o teto)
  const M = new Malha(6401);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const fora = (r: R4[]) => (a0: number, a1: number, h0: number, h1: number) => !r.some(([x0, y0, x1, y1]) => a1 > x0 && a0 < x1 && h1 > y0 && h0 < y1);
  const [c1, c2, c3] = S.celas.map((c) => c.rect);
  paredeDeFolhas(M, sul, X0, X1, 0, H, { tem: fora([[c1[0], 0, c1[2], T], [-1.75, 0, 1.75, 5.2]]) });
  paredeDeFolhas(M, norte, X0, X1, 0, H, { tem: fora([[c2[0], 0, c2[2], T], [c3[0], 0, c3[2], T], [-2.75, 0.5, 2.75, 3.9]]) });
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H, { tem: fora([[c1[1], 0, c1[3], T], [c2[1], 0, c2[3], T]]) });
  const [, ly, lz] = S.lousa.p;
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { tem: fora([[c3[1], 0, c3[3], T], [-12.35, 0, -7.2, 4.1], [lz - 1.6, 0, lz + 1.6, ly + 1.75]]) });
  // no teto, as pontas das folhas que não chegaram embaixo
  for (let k = 0; k < 26; k++) {
    const r = M.r;
    const [x, z] = [X0 + 0.5 + r() * (X1 - X0 - 1), Z0 + 0.7 + r() * (Z1 - Z0 - 1.4)];
    const [w, h] = [0.7 + r() * 1.7, 0.7 + r() * r() * 3.4];
    const em: Em = r() < 0.6 ? (a, hh, d) => V(x + d, hh, z + a) : (a, hh, d) => V(x + a, hh, z + d);
    const q = r() * 0.5;
    M.bloco([[-w / 2 + 0.15, H - h + q], [w / 2 - 0.1, H - h - q * 0.4], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.09, em, { k: 0.9, costas: true });
  }
  lascas(M, sul, 4.6, 5, 6403, { alt: 1.4 });
  lascas(M, oeste, -11.9, 4, 6404, { alt: 1.1 });
  kit.group.add(M.malha(A.parede));

  const F = new Malha(6405); // (as casas por fora)
  S.celas.forEach((c, i) => {
    const [x0, z0, x1, z1] = c.rect;
    const [lado, a, b] = c.vao as [string, number, number];
    const E = S.parede;
    const h = S.vao.alto;
    const m = (a + b) / 2;
    const J = c.n;
    const vao: R4 = [a, -1, b, h];
    const nome: R4 = [m - 0.78, 3.2, m + 0.78, 3.82];
    // por fora: a face do vão, e a outra
    const face: Em = lado === 'E' ? (u, hh, d) => V(x1 + d, hh, u) : (u, hh, d) => V(u, hh, z1 + d);
    const [fa, fb] = lado === 'E' ? [z0 - 0.04, z1] : [x0 === X0 ? x0 : x0 - 0.04, x1 === X1 ? x1 : x1 + 0.04];
    veste(F, J, face, [fa, 0, fb, T], [vao, nome]);
    F.ret(nome[0], nome[2], nome[1], nome[3], -0.02, 0.006, face, { k: 0.62, liso: 0.8, q: 0.004, lascas: 0 }); // (a placa do nome, funda, mais escura)
    const lateral: Em = lado === 'E' ? (u, hh, d) => V(u, hh, z0 - d) : x0 === X0 ? (u, hh, d) => V(x1 + d, hh, u) : (u, hh, d) => V(x0 - d, hh, u);
    const [la, lb] = lado === 'E' ? [x0, x1 + 0.04] : [z0, z1 + 0.04];
    veste(F, J, lateral, [la, 0, lb, T]);
    // o alto de cada uma
    for (const [em, p, q] of [[face, fa, fb], [lateral, la, lb]] as [Em, number, number][]) {
      if (J === 1) {
        for (let u = p; u < q - 0.01; ) {
          const w = q - u < 1.5 ? q - u : 0.9 + F.r() * 0.4;
          F.ret(u, u + w, T, T + 0.24, -0.3, 0.12, em, { k: 1.05 + F.r() * 0.15, costas: true });
          u += w;
        }
      } else if (J === 2) {
        for (let u = p; u < q - 0.05; ) {
          const w = Math.min(q - u, 0.3 + F.r() * 0.35);
          const [e0, e1] = [0.1 + F.r() * 0.75, 0.1 + F.r() * 0.75];
          F.bloco([[u + 0.01, T - 0.05], [u + w - 0.01, T - 0.05], [u + w - 0.02, T + e0], [u + 0.02, T + Math.max(0.05, (e0 + e1) / 2 - 0.1)]], -0.09, 0.02 + F.r() * 0.03, em, { k: 0.9 + F.r() * 0.3, q: 0.02, costas: true });
          u += w;
        }
      } else {
        let y = T;
        for (let k = 0; k < 4; k++) {
          const t = 0.07 + F.r() * 0.07;
          F.ret(p + F.r() * 0.12, q - F.r() * 0.12 * (k ? 1 : 0), y, y + t, -0.8, 0.13 - k * 0.05 + F.r() * 0.05, em, { k: 0.9 + F.r() * 0.3, q: 0.012, costas: true });
          y += t;
        }
      }
    }
    // POR DENTRO: a mesma pedra, com a luz das frases dela
    const D = new Malha(6410 + i);
    const C = A.celas[i];
    const alto = S.alto;
    const dentroDoVao: Em = lado === 'E' ? (u, hh, d) => V(x1 - E - d, hh, u) : (u, hh, d) => V(u, hh, z1 - E - d);
    const [xa, xb] = [x0 === X0 ? x0 : x0 + E, x1 === X1 ? x1 : x1 - E];
    if (lado === 'E') {
      veste(D, J, dentroDoVao, [z0 + E, 0, z1, alto], [vao]);
      veste(D, J, (u, hh, d) => V(u, hh, z0 + E + d), [x0, 0, xb, alto]);
      veste(D, J, (u, hh, d) => V(u, hh, z1 - d), [x0, 0, xb, alto]);
    } else {
      veste(D, J, dentroDoVao, [xa, 0, xb, alto], [vao]);
      veste(D, J, (u, hh, d) => V(xa + d, hh, u), [z0, 0, z1 - E, alto]);
      veste(D, J, (u, hh, d) => V(xb - d, hh, u), [z0, 0, z1 - E, alto]);
    }
    // as ombreiras e a verga
    const fundo = (u: number) => (lado === 'E' ? x1 - u : z1 - u);
    const P = (u: number, hh: number, t: number) => (lado === 'E' ? V(fundo(u), hh, t) : V(t, hh, fundo(u)));
    for (const [t, s] of [[a, 1], [b, -1]]) for (let y = 0; y < h - 0.01; ) {
      const hh = J === 1 ? 0.6 : J === 2 ? h : 0.19;
      D.ret(0, E, y, Math.min(h, y + hh), 0, 0.012 + (J === 3 ? D.r() * 0.02 : 0), (u, q, d) => P(u, q, t + s * d), { k: 1.05 + D.r() * 0.2, q: 0.02 });
      y += hh;
    }
    D.ret(0, E, a, b, 0, 0.012, (u, t, d) => P(u, h - d, t), { k: 0.8, q: 0.02 });
    kit.group.add(D.malha(C.pecas));
    // o fundo (liso: nele só há as frases), o teto e o chão dela
    const liso = (g: THREE.BufferGeometry, mat: THREE.Material) => kit.group.add(enfeite(new THREE.Mesh(g, mat)));
    const [w, d] = [x1 - x0, z1 - z0];
    if (lado === 'E') liso(new THREE.PlaneGeometry(d - E, alto).rotateY(Math.PI / 2).translate(x0 + 0.006, alto / 2, (z0 + E + z1) / 2), C.liso);
    else liso(new THREE.PlaneGeometry(xb - xa, alto).translate((xa + xb) / 2, alto / 2, z0 + 0.006), C.liso);
    liso(new THREE.PlaneGeometry(w, d).rotateX(Math.PI / 2).translate((x0 + x1) / 2, alto - 0.006, (z0 + z1) / 2), C.teto);
    liso(new THREE.PlaneGeometry(xb - xa, (lado === 'E' ? z1 : z1) - (lado === 'E' ? z0 + E : z0)).rotateX(-Math.PI / 2).translate((xa + xb) / 2, 0.008, ((lado === 'E' ? z0 + E : z0) + z1) / 2), C.chao);
  });
  kit.group.add(F.malha(A.pecas));
}

// o corredor da porta, por dentro: as mesmas folhas (só se desenha com a porta aberta)
export function corredorDaPorta(em: (u: number, h: number, l: number) => THREE.Vector3, mat: THREE.Material, seed: number, u0: number, u1: number) {
  const M = new Malha(seed);
  for (const s of [-1, 1]) paredeDeFolhas(M, (a, h, d) => em(a, h, s * (0.95 - d)), u0, u1, 0, 2.65, { larg: 0.6, alt: 2.4, sai: 0.03 });
  for (let u = u0; u < u1 - 0.01; ) {
    const t = u1 - u < 0.9 ? u1 : u + 0.5 + M.r() * 0.5;
    M.ret(u, t, -0.95, 0.95, -0.02, 0.01 + M.r() * 0.04, (a, l, d) => em(a, 2.65 - d, l), { k: 0.8, q: 0.02 });
    u = t;
  }
  return enfeite(M.malha(mat));
}

// ══ A LOUSA ══ a laje (a que se toca) é da sala; aqui, a moldura, os trilhos com as três paradas e a linha entre as colunas
export function lousaS3(A: ArteS3, S: SalaS3) {
  const [lx, ly, lz] = S.lousa.p;
  const [PZ, PY] = S.lousa.passo;
  const em: Em = (a, h, d) => V(lx - 0.1 - d, ly + h, lz + a);
  const g = new THREE.Group();
  const M = new Malha(6420);
  for (const [a0, a1, h0, h1] of [[-1.42, -1.2, -1.39, 1.39], [1.2, 1.42, -1.39, 1.39], [-1.2, 1.2, -1.39, -1.2]]) M.ret(a0, a1, h0, h1, -0.1, 0.05, em, { k: 1.15, q: 0.03 });
  M.ret(-1.52, 1.52, 1.34, 1.52, -0.1, 0.1, em, { k: 1.25, q: 0.03 });
  M.ret(-1.2, 1.2, 0.86, 0.9, 0, 0.012, em, { k: 1.5, q: 0.004, lascas: 0 }); // (o fio entre os nomes e os trilhos)
  for (const a of [-PZ / 2, PZ / 2]) M.ret(a - 0.012, a + 0.012, -1.16, 0.84, 0, 0.004, em, { k: 0.85, q: 0.002, lascas: 0 });
  const I = new Malha(6421);
  for (let i = 0; i < 4; i++) {
    const y = 0.55 - i * PY;
    I.ret(-PZ - 0.24, PZ + 0.24, y - 0.035, y + 0.035, 0, 0.022, em, { k: 1, q: 0.008, liso: 0.8, lascas: 0 });
    for (const c of [-1, 0, 1]) I.ret(c * PZ - 0.07, c * PZ + 0.07, y - 0.07, y + 0.07, 0, 0.017, em, { k: 1.7, q: 0.012, liso: 0.8, lascas: 0 }); // (uma parada: a sapata onde a pedra assenta; as três iguais)
  }
  g.add(enfeite(M.malha(A.pecas)), enfeite(I.malha(A.ferro)));
  return g;
}
// a pedra que corre no trilho: polida na frente, com as quinas claras (a palavra, a giz, vai nela)
export const pecaDaLousa = (A: ArteS3, i: number) => {
  const M = new Malha(6430 + i);
  M.caixa(-0.04, -0.2, -0.2, 0.04, 0.2, 0.2, { k: 1.2, q: 0.022, liso: 0.75, fundo: true });
  return M.malha(A.pecas);
};

// ══ OS RELEVOS ══
const disco = (M: Malha, ca: number, ch: number, r: number, d0: number, d1: number, em: Em, k: number) => {
  const p = (i: number, rr: number, d: number) => em(ca + rr * Math.cos((i * Math.PI) / 4 + 0.39), ch + rr * Math.sin((i * Math.PI) / 4 + 0.39), d);
  const c = em(ca, ch, d1);
  const n = em(ca, ch, d1 + 1).sub(c);
  for (let i = 0; i < 8; i++) {
    const lado = p(i, 1, d1).add(p(i + 1, 1, d1)).multiplyScalar(0.5).sub(c);
    M.face([c, p(i, r * 0.8, d1), p(i + 1, r * 0.8, d1)], n, k, [[0.1, 0.1], [0.12, 0.1], [0.12, 0.12]], 0.7);
    M.face([p(i, r * 0.8, d1), p(i, r, d1 - 0.02), p(i + 1, r, d1 - 0.02), p(i + 1, r * 0.8, d1)], n.clone().add(lado), k * 1.1, [[0.1, 0.1], [0.12, 0.1], [0.12, 0.12], [0.1, 0.12]], 0.7);
    M.face([p(i, r, d1 - 0.02), p(i, r, d0), p(i + 1, r, d0), p(i + 1, r, d1 - 0.02)], lado, k * 0.8, [[0.1, 0.1], [0.12, 0.1], [0.12, 0.12], [0.1, 0.12]], 0.7);
  }
};
const RETO: Em = (a, h, d) => V(a, h, d);
const PELE = { q: 0.018, liso: 0.7, lascas: 0 };
// alguém, de frente, com 0,9 m: o manto, os pés, a cabeça
function corpo(M: Malha) {
  for (const s of [-1, 1]) M.ret(s * 0.085 - 0.05, s * 0.085 + 0.05, 0, 0.16, 0, 0.055, RETO, { ...PELE, k: 1.3 });
  M.bloco([[-0.2, 0.13], [0.2, 0.13], [0.14, 0.64], [-0.14, 0.64]], 0, 0.085, RETO, { ...PELE, k: 0.95 });
  disco(M, 0, 0.78, 0.115, 0, 0.09, RETO, 1.6);
}
export interface Figura {
  g: THREE.Object3D; // o que anda (o livro, em SEM; a pessoa, em FORA)
  de: number;
  ate: number;
  on: boolean;
  poe(k: number): void; // 0 = com o NÃO; 1 = sem ele
}
export function relevoS3(kit: Kit, A: ArteS3, w: 'sem' | 'fora', x: number, z: number): Figura {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  kit.group.add(g);
  const D0 = 0.06; // (a face da laje)
  const PE = 2.02;
  const M = new Malha(w === 'sem' ? 6440 : 6442);
  const F: Em = (a, h, d) => V(x + a, h, z + d);
  // a laje funda, com a moldura e o degrau onde tudo pisa
  for (const [a0, a1, h0, h1] of [[-1.15, -1.03, 1.55, 3.65], [1.03, 1.15, 1.55, 3.65], [-1.03, 1.03, 1.55, 1.68], [-1.03, 1.03, 3.54, 3.65]]) M.ret(a0, a1, h0, h1, 0, D0 + 0.09, F, { k: 1.05, q: 0.03 });
  M.ret(-1.03, 1.03, PE - 0.1, PE, 0, D0 + 0.1, F, { k: 1.25, q: 0.02 });
  const solta = (m: Malha, pai: THREE.Object3D = g) => {
    const o = enfeite(m.malha(A.figuras));
    pai.add(o);
    return o;
  };
  if (w === 'sem') {
    // UMA PESSOA E UM LIVRO: as mãos vazias, abertas, e o livro no chão, na outra ponta; sem o NÃO, ele está nos braços dela
    const PX = -0.52;
    const m = new Malha(6444);
    corpo(m);
    solta(m).position.set(PX, PE, D0);
    const bracos = [-1, 1].map((s) => {
      const cima = new THREE.Group();
      cima.position.set(PX + s * 0.13, PE + 0.58, D0 + 0.03);
      g.add(cima);
      const a = new Malha(6445);
      a.bloco([[-0.035, -0.24], [0.035, -0.24], [0.045, 0.03], [-0.045, 0.03]], 0, 0.075, RETO, { ...PELE, k: 1.7 });
      solta(a, cima);
      const baixo = new THREE.Group();
      baixo.position.set(0, -0.22, 0.01);
      cima.add(baixo);
      const b = new Malha(6446);
      b.bloco([[-0.035, -0.03], [0.035, -0.03], [0.03, 0.2], [-0.03, 0.2]], 0, 0.08, RETO, { ...PELE, k: 1.8 });
      disco(b, 0, 0.23, 0.055, 0, 0.085, RETO, 2);
      solta(b, baixo);
      return { s, cima, baixo };
    });
    // o livro, aberto: a capa escura, e duas folhas claras que descem para a lombada
    const l = new Malha(6447);
    for (const s of [-1, 1]) {
      const q = (a0: number, a1: number, b0: number, b1: number, c: number, d: number): [number, number][] => (s < 0 ? [[-a1, b1], [-a0, b0], [-a0, b0 + c], [-a1, b1 + d]] : [[a0, b0], [a1, b1], [a1, b1 + d], [a0, b0 + c]]);
      l.bloco(q(0, 0.27, 0, 0.09, 0.24, 0.26), 0, 0.03, RETO, { ...PELE, k: 0.45 });
      l.bloco(q(0.016, 0.245, 0.03, 0.115, 0.215, 0.235), 0.02, 0.06, RETO, { ...PELE, q: 0.01, k: 2.2 });
    }
    const livro = new THREE.Group();
    g.add(livro);
    solta(l, livro);
    const f: Figura = {
      g: livro, de: 0.68, ate: PX, on: false,
      poe(k) {
        livro.position.y = PE + 0.27 * k + Math.sin(Math.PI * k) * 0.22;
        livro.position.z = D0 + 0.09 * Math.min(1, k * 3);
        livro.rotation.z = -0.1 * (1 - k) + Math.sin(Math.PI * k) * 0.25;
        const q = Math.max(0, Math.min(1, k * 1.6 - 0.6));
        for (const b of bracos) {
          b.cima.rotation.z = b.s * (0.95 - 0.35 * q);
          b.baixo.rotation.z = b.s * (-1.75 + 2.75 * q); // (abertas, de palmas para cima; depois, por baixo do livro)
          b.baixo.position.z = 0.01 + 0.1 * q;
        }
      },
    };
    f.poe(0);
    livro.position.x = f.de;
    kit.group.add(M.malha(A.pecas));
    return f;
  }
  // UMA CASA, COM TELHADO, E ALGUÉM DO LADO DE FORA; sem o NÃO, dentro dela
  const CX = -0.42;
  const K = new Malha(6443);
  M.ret(CX - 0.42, CX + 0.42, PE, 3.02, 0, D0 + 0.004, F, { k: 0.16, liso: 1, q: 0.002, lascas: 0 }); // (o escuro de dentro)
  for (const s of [-1, 1]) K.ret(CX + s * 0.44 - 0.055, CX + s * 0.44 + 0.055, PE, 3.02, 0, D0 + 0.12, F, { ...PELE, k: 1.3 });
  // o telhado: quatro fiadas de telha, cada uma mais curta e mais funda que a de baixo, e a cumeeira
  for (let i = 0; i < 4; i++) {
    const [h0, h1] = [2.94 + i * 0.13, 2.94 + (i + 1) * 0.13 + 0.02];
    const meia = (h: number) => 0.68 - ((h - 2.94) / 0.56) * 0.6;
    K.bloco([[CX - meia(h0), h0], [CX + meia(h0), h0], [CX + meia(h1), h1], [CX - meia(h1), h1]], 0, D0 + 0.15 - i * 0.022, F, { ...PELE, k: 1.35 + (i % 2) * 0.2 });
  }
  K.ret(CX - 0.1, CX + 0.1, 3.44, 3.53, 0, D0 + 0.09, F, { ...PELE, k: 1.8 });
  kit.group.add(M.malha(A.pecas), enfeite(K.malha(A.figuras)));
  const m = new Malha(6448);
  corpo(m);
  for (const s of [-1, 1]) m.bloco([[s * 0.19 - 0.035, 0.28], [s * 0.19 + 0.035, 0.28], [s * 0.15 + 0.035, 0.6], [s * 0.15 - 0.035, 0.6]], 0, 0.09, RETO, { ...PELE, k: 1.65 });
  const quem = new THREE.Group();
  g.add(quem);
  solta(m, quem);
  const f: Figura = {
    g: quem, de: 0.62, ate: CX, on: false,
    poe(k) {
      quem.position.set(quem.position.x, PE + Math.abs(Math.sin(k * Math.PI * 3)) * 0.025, D0 + 0.02);
      quem.rotation.z = Math.sin(k * Math.PI * 3) * 0.05;
    },
  };
  quem.position.x = f.de;
  f.poe(0);
  return f;
}

// ══ CONDENADO, A GIZ ══ a balança do relevo de JULGAR (o poste e o travessão são o símbolo dele) por cima de uma cela, com alguém dentro: julgado e preso
export const CONDENADO = { w: 1.5, h: 1.94, y: 2.46 };
export function desenhoCondenado() {
  const [w, h] = [132, 171];
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const r = rng(6451);
  g.strokeStyle = g.fillStyle = '#dfe8f2';
  g.lineCap = g.lineJoin = 'round';
  // (cada linha duas vezes, um tico fora do lugar: é mão, e é giz)
  const linha = (e: number, ...p: number[]) => {
    for (let v = 0; v < 2; v++) {
      const [jx, jy] = [(r() - 0.5) * 1.3, (r() - 0.5) * 1.3];
      g.lineWidth = e;
      g.beginPath();
      g.moveTo(p[0] + jx, p[1] + jy);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i] + jx, p[i + 1] + jy);
      g.stroke();
    }
  };
  const ponto = (x: number, y: number, e: number) => {
    g.beginPath();
    g.arc(x, y, e, 0, Math.PI * 2);
    g.fill();
  };
  // a balança: a cruz com um ponto em cada ponta, e os dois pratos
  linha(4, 66, 9, 66, 84);
  linha(4, 17, 40, 115, 40);
  for (const [x, y] of [[66, 7], [13, 40], [119, 40], [66, 86]]) ponto(x, y, 4);
  for (const x of [30, 102]) {
    linha(2, x, 40, x, 45);
    linha(3, x - 15, 38 - 5, x - 11, 38, x + 11, 38, x + 15, 38 - 5);
  }
  // num prato, alguém; no outro, uma tábua escrita
  ponto(30, 13, 4);
  linha(3, 30, 17, 30, 27);
  linha(2.5, 30, 27, 26, 36);
  linha(2.5, 30, 27, 34, 36);
  linha(2.5, 24, 24, 30, 19, 36, 24);
  linha(3, 94, 36, 94, 12, 110, 12, 110, 36);
  for (const y of [18, 24, 30]) linha(2, 98, y, 106, y);
  // a cela, e quem está nela, sentado, com a cabeça baixa
  linha(4, 16, 98, 116, 98, 116, 164, 16, 164, 16, 98);
  for (const x of [28, 41, 91, 104]) linha(3, x, 98, x, 164);
  ponto(61, 121, 6.5);
  linha(4, 64, 128, 70, 147);
  linha(4, 70, 147, 56, 145, 56, 161);
  linha(3, 66, 133, 57, 143);
  // o giz pula na pedra áspera
  const img = g.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4 + 3;
      if (!img.data[o]) continue;
      const rr = r();
      if (Math.sin((x + y * 0.6) * 0.9) > 0.75 && rr < 0.45) img.data[o] = 0;
      else if (rr < 0.05) img.data[o] = 0;
      else img.data[o] = Math.min(img.data[o], rr < 0.3 ? 165 : 235);
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  return t;
}
export function condenadoS3(kit: Kit, x: number, z: number) {
  const m = gizCinza(new THREE.MeshLambertMaterial({ map: desenhoCondenado(), transparent: true, emissive: 0x23262a, depthWrite: false }), 1.9, true);
  const d = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(CONDENADO.w, CONDENADO.h), m));
  d.rotation.y = -Math.PI / 2;
  d.position.set(x - 0.02, CONDENADO.y, z);
  kit.group.add(d);
}

// ══ O NÃO QUE SAI ══ o símbolo vira grãos que se soltam a partir do meio dele e caem; e a luz corre pela palavra que ficou, da esquerda para a direita, e assenta.
// Na volta, os grãos sobem para o lugar. (Nada disto existe antes: só se monta quando o primeiro NÃO sai)
export function soltaONao(ins: Inscription, p: number, luz: Fio6 | undefined, riscada: () => boolean) {
  const q = ins.panels[p];
  const { width: w, height: h } = (q.mesh.geometry as THREE.PlaneGeometry).parameters;
  const uG = { uK: { value: 0 }, uDim: fxDim };
  const uB = { uK: { value: 1 }, uDim: fxDim, uM: { value: q.mat.map } };
  let po: THREE.Points | null = null;
  let br: THREE.Mesh | null = null;
  const monta = () => {
    const im = q.mat.map!.image as HTMLCanvasElement;
    const [W, H] = [im.width, im.height];
    const d = im.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, W, H).data;
    const pos: number[] = [];
    const s: number[] = [];
    const r = rng(6470 + p);
    for (let y = 1; y < H; y += 3)
      for (let x = 1; x < W / 2; x += 3) {
        const o = (y * W + x) * 4;
        if (d[o + 3] < 90 || d[o] < 120) continue;
        pos.push(((x + 0.5) / W - 0.5) * w, (0.5 - (y + 0.5) / H) * h, 0.012);
        s.push(r(), r(), r());
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 3));
    po = enfeite(new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { ...uG, uC: { value: new THREE.Vector2(-w / 4, 0) }, uR: { value: Math.hypot(w / 4, h / 2) } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `attribute vec3 aS; uniform float uK; uniform vec2 uC; uniform float uR; varying float vA;
        void main(){
          vec2 r = position.xy - uC;
          float a = clamp((uK * 1.75 - 0.75 * (0.7 * length(r) / uR + 0.3 * aS.x)), 0.0, 1.0);
          vec3 p = position;
          p.xy += normalize(r + 1e-4) * a * (0.05 + 0.2 * aS.y);
          p.x += sin(aS.z * 40.0 + a * 5.0) * 0.05 * a;
          p.y -= a * a * (0.35 + 0.75 * aS.z);
          p.z += (0.06 + 0.4 * aS.x) * a * (1.5 - a);
          vA = (1.0 - smoothstep(0.55, 1.0, a)) * (a > 0.0 ? 1.0 : 0.8);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = max(1.0, (aS.y > 0.75 ? 2.0 : 1.0) * clamp(3.4 / -mv.z, 0.7, 2.0));
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'uniform float uDim; varying float vA; void main(){ if (vA < 0.03) discard; gl_FragColor = vec4(vec3(0.95, 0.96, 0.98) * uDim, vA); }',
    })));
    po.frustumCulled = false;
    po.renderOrder = 5;
    const gb = new THREE.PlaneGeometry(w / 2, h).translate(w / 4, 0, 0.004);
    br = enfeite(new THREE.Mesh(gb, new THREE.ShaderMaterial({
      uniforms: uB,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `uniform sampler2D uM; uniform float uK; uniform float uDim; varying vec2 vU;
        void main(){
          vec2 u = vec2(0.5 + vU.x * 0.5, vU.y);
          vec4 t = texture2D(uM, u);
          float tr = t.a * smoothstep(0.2, 0.6, t.r);
          float x = vU.x - (uK * 2.1 - 0.25);
          float onda = exp(-x * x / (x > 0.0 ? 0.01 : 0.09));
          float beira = smoothstep(0.0, 0.12, vU.x) * smoothstep(1.0, 0.85, vU.x) * smoothstep(0.0, 0.15, vU.y) * smoothstep(1.0, 0.85, vU.y);
          float v = tr * (1.1 * onda + 0.5 * (1.0 - uK) * step(x, 0.0)) + 0.16 * onda * beira;
          gl_FragColor = vec4(vec3(v) * uDim, 1.0);
        }`,
    })));
    br.renderOrder = 5;
    for (const o of [po, br]) {
      o.position.copy(q.mesh.position);
      o.quaternion.copy(q.mesh.quaternion);
      o.visible = false;
      (q.mesh.parent ?? ins.panels[0].mesh.parent)!.add(o);
    }
  };
  let quer = 0;
  return {
    muda(on: boolean) {
      if (on && !po) monta();
      quer = on ? 1 : 0;
      if (on) uB.uK.value = 0;
    },
    anda(dt: number) {
      const k = uG.uK.value;
      if (k === quer && uB.uK.value >= 1) return;
      uG.uK.value = quer > k ? Math.min(1, k + dt / 1.7) : Math.max(0, k - dt / 0.5);
      uB.uK.value = quer ? Math.min(1, uB.uK.value + dt / 1.5) : 1;
      if (po) po.visible = uG.uK.value > 0 && uG.uK.value < 1;
      if (br) br.visible = uB.uK.value < 1;
      if (!riscada()) luz?.liga(1 + 0.9 * Math.sin(Math.PI * Math.min(1, uB.uK.value * 1.1)) * (uB.uK.value < 1 ? 1 : 0));
    },
  };
}

// O QUE NÃO SE VÊ DA S4: pelo corredor (4 m de fundo, 2 de vão) a vista abre meio metro por metro, e nunca chega ao fundo do norte nem à própria parede do
// leste (a lousa, a frase da porta, o giz). Essas peças vão para um grupo só, que se apaga enquanto o jogador está do outro lado (docs/cap6/arte.md, custos).
export function soDeDentro(kit: Kit, S: SalaS3): THREE.Group {
  const G = new THREE.Group();
  const { X1 } = S.caixa;
  const z = S.mundo.saida.z;
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  for (const o of [...kit.group.children]) {
    let luz = false;
    o.traverse((q) => void (luz ||= !!(q as THREE.Light).isLight));
    if (luz) continue;
    const b = new THREE.Box3().setFromObject(o).applyMatrix4(volta);
    if (b.isEmpty()) continue;
    if (b.max.z < -15.6 || (b.min.x > X1 - 0.6 && b.max.x < X1 + 0.4 && (b.min.z > z + 1.7 || b.max.z < z - 1.7))) G.add(o);
  }
  kit.group.add(G);
  return G;
}

export function vidaS3(kit: Kit, S: SalaS3) {
  const r = rng(6480);
  const ps: THREE.Vector3[] = [];
  for (const c of S.celas) {
    const [lado, a, b] = c.vao as [string, number, number];
    for (let i = 0; i < 12; i++) {
      const [u, d] = [a + (b - a) * r(), 0.2 + r() * 1.6];
      ps.push(lado === 'E' ? V(c.rect[2] + d, 0.4 + r() * 2.4, u) : V(u, 0.4 + r() * 2.4, c.rect[3] + d));
    }
  }
  kit.group.add(graos(ps, 0xe8e6de, 0.8));
}
