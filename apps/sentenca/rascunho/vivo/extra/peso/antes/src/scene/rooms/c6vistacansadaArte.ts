// A ARTE DE «DOR DE CABEÇA» (cap. 6, s9, chave «Vista Cansada»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6vistacansada.ts; a conta da sombra, em
// ../sombraRegra.js, e o desenho dela em ../sombraLuz.ts.
//  · UM QUARTO QUE SE FECHOU: as janelas do alto foram muradas por dentro, com a pedra que havia, e o fogo ficou aceso cá dentro. A fumaça não tinha por onde sair.
//  · A LUZ É A DOS FOGOS, e é a da regra: cada fogo clareia a pedra em volta dele, e atrás do que tapa fica a sombra dele, a partir dele. Onde nenhum chega é preto.
//    Nenhuma luz de verdade toca a pedra: duas sombras do mesmo fogo não podem discordar.
//  · AS DUAS FAIXAS, a da porta e a do leste, são a mesma peça: reboco liso e claro, com um peitoril em cima e outro embaixo. Nada nelas.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { Sombra9 } from '../sombraLuz';
import { enfeite, fora6, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);

export interface SalaS9 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { x: number; y: number }; saida: { z: number } };
  patamar: { rect: number[]; y: number; degraus: { xLow: number; n: number } };
  faixa: { y: number };
  fogos: { id: string; p: number[]; aceso: boolean }[];
  biomboAlto: number;
  biombos: { paradas: number[][] }[];
  c12: { faixa: number[]; y: number; lousa: { x: number; y: number; larg: number }; nicho: number[] };
}

export function comecaS9(S: SalaS9, som: Sombra9) {
  const U = new Luz6(6);
  // (a escrita das lâminas quase não alumia: aqui a luz é a dos fogos, e qualquer outra apagava as sombras)
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.07, alcance: Math.min(1.6, o.alcance ?? 1.6) });
  U.pars = Sombra9.NA_PEDRA;
  U.mais = som.naPedra();
  U.extra = 'vec2 f9 = fogo9(P6, N6); ex6 += 2.3 * f9.x + 0.05 * min(f9.y, 1.0);';
  const luz = 0;
  const lisa = true;
  // (a fuligem: no chão, em volta de cada pé; no teto, por cima de cada chama, larga. O frio também já ardeu)
  const perto = (k: number, raio: number) => S.fogos.map((f) => `s9 = max(s9, 1.0 - smoothstep(0.0, ${n3(raio)}, length(P6.xz - vec2(${n3(f.p[0])}, ${n3(f.p[1])})) + ${n3(raio * 0.5)} * (ru6(P6.xz * ${n3(2.2 / raio)}) - 0.5)));`).join(' ') + ` ex6 *= 1.0 - ${n3(k)} * s9;`;
  const base = { luz, lisa };
  return {
    U,
    rocha: pedra6(U, { ...base, tom: 0.85, amb: 0.03 }),
    parede: pedra6(U, { ...base, geo: true, amb: 0.034, alto: [4, 9] }),
    faixa: pedra6(U, { ...base, tom: 1.5, liso: 1, amb: 0.012 }), // (as duas, a mesma pedra)
    chao: pedra6(U, { ...base, lajes: [1.35, 1.05], tom: 1, amb: 0.03, extra: `{ float s9 = 0.0; ${perto(0.72, 0.75)} }` }),
    teto: pedra6(U, { ...base, geo: true, amb: 0.03, extra: `{ float s9 = 0.0; ${perto(0.85, 2.6)} }`, lado: THREE.DoubleSide }),
    degrau: pedra6(U, { ...base, tom: 1.15, amb: 0.045 }),
    pecas: pedra6(U, { ...base, geo: true, amb: 0.045 }),
    biombo: pedra6(U, { ...base, geo: true, tom: 1.2, amb: 0.04 }),
    ferro: pedra6(U, { ...base, geo: true, tom: 0.8, liso: 0.6, amb: 0.07 }),
    lousa: pedra6(U, { ...base, tom: 0.5, liso: 0.8, amb: 0.07 }),
    pele: { luz, lisa, tom: 1.05, amb: 0.034 },
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS9 = ReturnType<typeof comecaS9>;

// UMA JANELA MURADA: a moldura de cantaria que era dela, e dentro a pedra que houvesse, em fiadas tortas, um dedo para dentro. `fresta` = a última junta, por onde ainda
// entra um fio do frio de fora
function janela(M: Malha, em: Em, a: number, h0: number, w: number, h: number) {
  const r = M.r;
  const W = w / 2;
  const nasce = h0 + h - W;
  for (const s of [-1, 1])
    for (let y = h0; y < nasce - 0.01; ) {
      const t = nasce - y < 0.75 ? nasce : y + 0.42 + r() * 0.3;
      const l = 0.24 + (r() < 0.5 ? 0.09 : 0);
      M.ret(Math.min(a + s * W, a + s * (W + l)), Math.max(a + s * W, a + s * (W + l)), y, t, 0, 0.13, em, { k: 1.15 + r() * 0.2, q: 0.025 });
      y = t;
    }
  M.arco(em, a, nasce, W, W + 0.27, 9, 0, 0.13, { k: 1.2, q: 0.025, alterna: 0.06, chave: 0.12 });
  M.ret(a - W - 0.42, a + W + 0.42, h0 - 0.2, h0, 0, 0.2, em, { k: 1.25, q: 0.03 }); // o peitoril
  // o entulho: fiadas de altura desigual, cada pedra com o tom e a saída dela
  for (let y = h0; y < h0 + h - 0.02; ) {
    const t = Math.min(h0 + h, y + 0.2 + r() * 0.22);
    const m = (y + t) / 2;
    const meia = m > nasce ? Math.sqrt(Math.max(0, W * W - (m - nasce) ** 2)) : W;
    for (let x = a - meia; x < a + meia - 0.01; ) {
      const e = a + meia - x < 0.42 ? a + meia : x + 0.24 + r() * 0.42;
      M.ret(x, e, y, t, -0.02, 0.015 + r() * 0.05, em, { k: 0.62 + r() * 0.34, q: 0.03, lascas: 0.3 });
      x = e;
    }
    y = t;
  }
}

// ══ A SALA ══ (depois do `kit.bake()`)
export function caixaS9(kit: Kit, A: ArteS9, S: SalaS9, faixas: { oeste: [number, number][]; alto: number; leste: number[]; altoL: number }) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const PY = S.patamar.y;
  const M = new Malha(7300);
  const r = M.r;
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const [xe, zs] = [S.mundo.entrada.x, S.mundo.saida.z];
  const L = S.c12.lousa;

  // as janelas: [parede, onde, altura do peitoril, largura, altura]
  const JAN: [Em, string, number, number, number, number][] = [
    [leste, 'L', -11.6, 3.7, 1.7, 3.5],
    [leste, 'L', -4.4, 3.7, 1.7, 3.5],
    [sul, 'S', -4.3, 3.4, 1.9, 3.8],
    [sul, 'S', 1.1, 3.4, 1.9, 3.8],
    [oeste, 'O', -4.4, 3.7, 1.7, 3.5],
    [oeste, 'O', -15.2, 3.7, 1.7, 3.5],
    [norte, 'N', 4.6, 3.7, 1.7, 3.5],
  ];
  const furo = (p: string) => JAN.filter((j) => j[1] === p).map(([, , a, h, w, t]) => [a - w / 2 - 0.36, h - 0.12, a + w / 2 + 0.36, h + t + 0.3]);
  const faixa = (y: number, alto: number, a: number, b: number) => [a - 0.02, y - alto / 2 - 0.02, b + 0.02, y + alto / 2 + 0.02];
  const o = { larg: 0.9, alt: 2.6, sai: 0.03 };
  paredeDeFolhas(M, norte, X0, X1, 0, H, { ...o, tem: fora6([[xe - 1.75, 0, xe + 1.75, PY + 5.2], ...furo('N')]) });
  paredeDeFolhas(M, sul, X0, X1, 0, H, { ...o, tem: fora6([[L.x - L.larg / 2 - 0.2, L.y - 0.8, L.x + L.larg / 2 + 0.2, L.y + 1.2], [S.c12.nicho[0] - 0.55, S.c12.nicho[1] - 0.6, S.c12.nicho[0] + 0.55, S.c12.nicho[1] + 0.6], ...furo('S')]) });
  // (as duas paredes das faixas: folhas até o peitoril de baixo, e do de cima para o alto)
  const com = (em: Em, y: number, alto: number, tem: number[][]) => {
    paredeDeFolhas(M, em, Z0, Z1, 0, y - alto / 2 - 0.1, { ...o, alt: 1.6, tem: fora6(tem) });
    paredeDeFolhas(M, em, Z0, Z1, y + alto / 2 + 0.1, H, { ...o, tem: fora6(tem) });
  };
  com(leste, S.c12.y, faixas.altoL, furo('L'));
  com(oeste, S.faixa.y, faixas.alto, [[zs - 1.75, 0, zs + 1.75, 5.2], ...furo('O')]);
  void faixa;
  for (const [em, , a, h, w, t] of JAN) janela(M, em, a, h, w, t);
  kit.group.add(M.malha(A.parede));

  // os peitoris das faixas: a mesma pedra comprida, em cima e embaixo, nas duas paredes
  const D = new Malha(7301);
  const peitoril = (em: Em, a: number, b: number, h0: number, h1: number, d: number) => {
    for (let u = a; u < b - 0.01; ) {
      const t = b - u < 1.5 ? b : u + 0.8 + D.r() * 0.8;
      D.ret(u, t, h0, h1, 0, d, em, { k: 1.15 + D.r() * 0.16, q: 0.02 });
      u = t;
    }
  };
  const bordas = (em: Em, y: number, alto: number, a: number, b: number) => {
    peitoril(em, a, b, y - alto / 2 - 0.13, y - alto / 2, 0.115);
    peitoril(em, a, b, y + alto / 2, y + alto / 2 + 0.11, 0.085);
  };
  for (const [a, b] of faixas.oeste) bordas(oeste, S.faixa.y, faixas.alto, a, b);
  bordas(leste, S.c12.y, faixas.altoL, faixas.leste[0], faixas.leste[1]);
  // a beira do patamar e o focinho de cada degrau, gastos
  for (let u = px0; u < px1 - 0.01; ) {
    const t = px1 - u < 1.2 ? px1 : u + 0.6 + D.r() * 0.5;
    D.ret(u, t, PY - 0.16, PY + 0.012, 0, 0.36, (a, h, d) => V(a, h, pz1 - 0.35 + d), { k: 1.2 + D.r() * 0.15, q: 0.03 });
    for (const [h0, h1] of [[0, 0.62], [0.62, 1.22], [1.22, PY - 0.17]]) D.ret(u, t, h0, h1, 0, 0.012, (a, h, d) => V(a, h, pz1 + d), { k: 0.85 + D.r() * 0.2, q: 0.02 });
    u = t;
  }
  const n = S.patamar.degraus.n;
  const dp = (S.patamar.degraus.xLow - px1) / n;
  for (let k = 0; k < n; k++) {
    const y = PY - ((k + 1) * PY) / (n + 1);
    const x = px1 + (k + 1) * dp;
    D.ret(pz0, pz1 + 0.012, y - 0.1, y + 0.01, -0.16, 0.014, (a, h, d) => V(x + d, h, a), { k: 1.3, q: 0.022, lascas: 0.1 });
  }
  // o pé da lousa: uma cantoneira, e a moldura rasa em volta
  const [lx0, lx1, ly0, ly1] = [L.x - L.larg / 2, L.x + L.larg / 2, L.y - 0.55, L.y + 0.55];
  D.ret(lx0 - 0.14, lx1 + 0.14, ly0 - 0.14, ly0, 0, 0.14, sul, { k: 1.25, q: 0.025 });
  D.ret(lx0 - 0.1, lx1 + 0.1, ly1, ly1 + 0.1, 0, 0.1, sul, { k: 1.15, q: 0.02 });
  for (const a of [lx0 - 0.1, lx1]) D.ret(a, a + 0.1, ly0, ly1, 0, 0.1, sul, { k: 1.05, q: 0.02 });
  kit.group.add(enfeite(D.malha(A.pecas)));

  // o teto: lajes largas que assentam em duas vigas de pedra
  const T = new Malha(7302);
  for (let z = Z0; z < Z1 - 0.01; ) {
    const e = Z1 - z < 1.6 ? Z1 : z + 0.9 + T.r() * 0.7;
    for (let x = X0; x < X1 - 0.01; ) {
      const g = X1 - x < 2.6 ? X1 : x + 1.4 + T.r() * 1.6;
      T.ret(x, g, z, e, 0, 0.03 + T.r() * 0.09, (a, l, d) => V(a, H - d, l), { k: 0.85 + T.r() * 0.25, q: 0.03 });
      x = g;
    }
    z = e;
  }
  for (const z of [-12.4, -5.6]) for (let x = X0; x < X1 - 0.01; ) {
    const g = X1 - x < 3 ? X1 : x + 2 + T.r() * 1.2;
    T.caixa(x + 0.004, H - 0.62, z - 0.27, g - 0.004, H, z + 0.27, { k: 1.05 + T.r() * 0.15, q: 0.05, fundo: true });
    x = g;
  }
  kit.group.add(enfeite(T.malha(A.teto)));
  void r;
}

// ══ UM BIOMBO ══ no meio do zero, de w × h × d: uma folha lisa e inteiriça, num sapato de ferro com as rodas dentro do trilho
export function biomboS9(w: number, h: number, d: number, seed: number) {
  const M = new Malha(seed);
  const [x, z] = [w / 2, d / 2];
  M.caixa(-x + 0.01, -h / 2 + 0.17, -z + 0.03, x - 0.01, h / 2 - 0.11, z - 0.03, { k: 1.05, q: 0.03, liso: 0.75, fundo: true });
  M.caixa(-x, h / 2 - 0.12, -z, x, h / 2, z, { k: 1.25, q: 0.03, liso: 0.5, fundo: true });
  M.caixa(-x, -h / 2 + 0.05, -z, x, -h / 2 + 0.18, z, { k: 0.5, q: 0.02, liso: 0.8, fundo: true });
  const ao = w > d;
  for (const s of [-1, 1]) {
    const c = s * (Math.max(w, d) / 2 - 0.22);
    if (ao) M.caixa(c - 0.09, -h / 2, -0.05, c + 0.09, -h / 2 + 0.1, 0.05, { k: 0.75, q: 0.03, liso: 0.8 });
    else M.caixa(-0.05, -h / 2, c - 0.09, 0.05, -h / 2 + 0.1, c + 0.09, { k: 0.75, q: 0.03, liso: 0.8 });
  }
  return M.geo();
}
// os trilhos: duas barras de ferro rentes ao chão, de batente a batente, com a cama escura entre elas
export function trilhosS9(kit: Kit, A: ArteS9, S: SalaS9) {
  const M = new Malha(7303);
  for (const b of S.biombos) {
    const p = b.paradas;
    const [x0, z0, x1, z1] = [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[2])), Math.max(...p.map((q) => q[3]))];
    const aoZ = z1 - z0 > x1 - x0;
    const [a0, a1, c] = aoZ ? [z0, z1, (x0 + x1) / 2] : [x0, x1, (z0 + z1) / 2];
    const em: Em = (a, l, d) => (aoZ ? V(c + l, d, a) : V(a, d, c + l));
    M.ret(a0, a1, -0.16, 0.16, 0, 0.008, em, { k: 0.3, q: 0.002, liso: 0.9 });
    for (const l of [-0.1, 0.1]) M.ret(a0, a1, l - 0.026, l + 0.026, 0, 0.026, em, { k: 1.9, q: 0.008, liso: 0.9, lascas: 0 });
    for (const [u, v] of [[a0 - 0.09, a0 - 0.01], [a1 + 0.01, a1 + 0.09]]) M.ret(u, v, -0.17, 0.17, 0, 0.055, em, { k: 1.5, q: 0.012, liso: 0.6 });
  }
  kit.group.add(enfeite(M.malha(A.ferro)));
}
