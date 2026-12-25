// A ARTE DE «ARRANHA-CÉU» (cap. 6, s11, chave «Pescoço Duro»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6pescoco.ts; a regra, em ../cartasRegra.js.
//  · TRÊS PEDRAS, para se ler de baixo o que segura o quê: a ROCHA é escura, em camadas brutas, e nasce das paredes; a LÂMINA é uma folha fina com a escrita que a acende; a
//    LAJE é clara, lavrada, com um filete cavado a toda a volta, como as costas de uma carta. Só a laje tem o filete, e só ela tomba.
//  · A LUZ vem de uma racha no teto, por cima do poço, e entra em cada andar pela frente: pára onde o chão de cima a tapa. Um andar sem laje recebe-a do de cima (`uAb`). A luz de
//    uma frase fica no andar dela (`U.tapa`), menos onde já não há chão no meio.
//  · A LAJE QUE TOMBA parte-se pelos veios em doze pedaços que assentam tortos; a que perde as duas pontas cai aos pedaços, e fica o entulho dela, encostado ao fundo.
import * as THREE from 'three';
import { fxClock, fxDim, fxView } from '../fx';
import { rng } from '../fundo';
import { DH, DW, type Kit } from '../kit';
import { BAIXA_A, cai, CAIU, DEITADA, type Castelo } from '../cartasRegra';
import { emCinza, enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';
import { lang } from '../../i18n';
import { glyphsOf } from '../../story/lexicon';
import { drawGlyph } from '../../book/font';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hs = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export interface SalaS11 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { z: number; y: number }; saida: { x: number } };
  patamar: { rect: number[]; y: number; degraus: { n: number; fundo: number } };
  xs: number[];
  base: number;
  andar: number;
  z: number[];
  laje: number;
  lances: number[][];
  entrada: number[];
  janelas: number[][];
  subida: { rect: number[]; pe: number; n: number };
  corrente: number[];
  galeria: { ate: number; parede: number };
  boca: { x: number; larg: number; alto: number };
  cornija: { rect: number[]; canto: number[]; mesa: number[] };
}
export const NB = 12; // os pedaços de cada laje: tombada, são os degraus

export function comecaS11(S: SalaS11) {
  const U = new Luz6(24);
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.62, alcance: Math.min(o.alcance ?? 5, 5) });
  const ZF = S.z[1];
  const topo = S.base + 5 * S.andar;
  const ab = { value: new Array<number>(24).fill(0) }; // [vão + 4 × (plano − 1)]: 0 = há chão, 1 = não há
  U.mais = { uAb: ab };
  // os andares: onde se está, e o que há entre dois
  U.antes = /* glsl */ `
    uniform float uAb[24];
    float vao11(float x){ return x < ${n3(S.xs[1])} ? 0.0 : x < ${n3(S.xs[2])} ? 1.0 : x < ${n3(S.xs[3])} ? 2.0 : 3.0; }
    float ab11(float v, float k){ return k < 0.5 || k > 5.5 ? 1.0 : uAb[int(v + 4.0 * (k - 1.0) + 0.5)]; }
    float passa11(vec3 P, vec3 N, vec3 a){
      if (P.z > ${n3(ZF + 0.03)} || P.y < ${n3(S.base - 0.02)}) return 1.0;
      float k = clamp(floor((P.y + N.y * 0.06 - ${n3(S.base)}) / ${n3(S.andar)}), 0.0, 5.0), q = clamp(floor((a.y - ${n3(S.base)}) / ${n3(S.andar)}), 0.0, 5.0);
      if (k > 4.5 && q > 4.5) return (P.z < ${n3(S.galeria.parede - 0.1)}) == (a.z < ${n3(S.galeria.parede - 0.1)}) || P.x < ${n3(S.xs[1])} ? 1.0 : 0.0;
      if (abs(k - q) < 0.5) return 1.0;
      if (abs(k - q) > 1.5) return 0.0;
      return ab11(vao11(P.x), max(k, q));
    }`;
  U.tapa = 's6 = passa11(P, N, a);'; // i18n-ok
  // a luz da racha: de cima e da frente (a subida por metro para dentro: 1,28)
  U.pars = /* glsl */ `
    float racha11(vec3 P, vec3 N){
      float alto = mix(0.34, 1.0, smoothstep(1.0, 21.0, P.y));
      float v = 1.0;
      if (P.z < ${n3(ZF - 0.02)}) {
        float dz = ${n3(ZF)} - P.z, y1 = P.y + dz * 1.28;
        float k = floor((P.y + 0.03 + N.y * 0.05 - ${n3(S.base)}) / ${n3(S.andar)}) + 1.0;
        float vao = vao11(P.x), t = 1.0;
        for (int i = 0; i < 3; i++) {
          float q = k + float(i);
          if (q > 5.5) break;
          float c = ${n3(S.base - S.laje)} + q * ${n3(S.andar)};
          t *= mix(clamp((c - y1) / 0.3 + 0.5, 0.0, 1.0), 1.0, ab11(vao, q));
          if (c - y1 > 0.3) break;
        }
        v = t;
        if (P.z < ${n3(S.galeria.parede + 0.02)} && P.y > ${n3(topo - 0.1)}) v = P.x < ${n3(S.xs[1])} ? 0.5 : 0.0;
      }
      float meio = exp(-pow(P.x / 7.0, 2.0)) * (abs(P.x) > 7.8 ? 0.45 : 1.0) * mix(1.0, 0.55, smoothstep(-5.0, 0.0, P.z));
      float d = mix(0.62, 0.46, smoothstep(16.0, 21.0, P.y)) * max(N.y, 0.0) + 0.62 * max(N.z, 0.0) + 0.26 * abs(N.x) + 0.14 * max(-N.z, 0.0);
      float volta = P.z < ${n3(ZF)} ? 0.2 * max(-N.y, 0.0) * exp(-(${n3(ZF)} - P.z) * 0.45) : 0.12 * max(-N.y, 0.0); // (o que o poço devolve, por baixo de cada andar)
      return 1.5 * alto * meio * (v * d + volta);
    }`;
  // (a beira das cartas, lâminas e lajes, é o que mais se vê de baixo: o desenho do castelo)
  U.pars += /* glsl */ `
    float beira11(vec3 P, vec3 N){ return P.z > ${n3(ZF - 0.25)} && P.z < ${n3(ZF)} ? 2.6 * pow(max(N.z, 0.0), 3.0) * (0.55 + 0.75 * ru6(vec2(P.x * 1.6, P.y * 1.6))) * mix(0.6, 1.0, smoothstep(2.0, 18.0, P.y)) * exp(-pow(P.x / 9.0, 2.0)) : 0.0; }`;
  U.extra = 'ex6 += racha11(P6, N6);';
  const alto: [number, number] = [60, 80];
  const b = { luz: 0, alto };
  // OS LANCES: a luz do alto desce pelos buracos. Cada degrau lê-se pela beira: o piso mais claro que o espelho, a quina gasta mais clara que os dois, e sombra onde o piso
  // encontra o degrau de cima. (`g11` = 1 só dentro da pedra dos lances; o resto dos bancos fica como estava)
  const ONDE = S.lances
    .map(([k, , a, b, p, q, n]) => {
      const [y, f] = [S.base + k * S.andar, Math.abs(q - p) / n];
      const t = `(${n3(p)} - P6.z) * ${n3(Math.sign(p - q))} / ${n3(f)}`;
      return `if (P6.x > ${n3(a - 0.02)} && P6.x < ${n3(b + 0.02)} && P6.z > ${n3(Math.min(p, q) - 0.02)} && P6.z < ${n3(Math.max(p, q) + 0.03)} && P6.y > ${n3(y + 0.02)} && P6.y < ${n3(y + S.andar + 0.02)}) { g11 = ${n3(k === 2 ? 0.86 : 1)}; u11 = ${t}; s11 = (P6.y - ${n3(y)}) / ${n3(S.andar / n)}; }`;
    })
    .join('\n    ');
  const LANCES = /* glsl */ `{
    float g11 = 0.0, u11 = 0.0, s11 = 0.0;
    ${ONDE}
    if (g11 > 0.0 && s11 < floor(u11 + 0.04) + 1.12) { // (nada por cima do degrau: os andares ficam como estavam)
      vec3 G11 = normalize(vG6); // (a face, sem o relevo: um risco da pedra não é quina)
      float r11 = ru6(P6.xz * 5.0 + P6.y * 3.0);
      float alto11 = mix(0.8, 1.12, clamp(s11 / ${n3(S.lances[0][6])}, 0.0, 1.0)); // (mais perto do buraco, mais luz)
      if (G11.y > 0.75) {
        float t11 = clamp(u11 - floor(u11 + 0.04), 0.0, 1.0); // (0 na beira, 1 no fundo do piso)
        ex6 = max(ex6, g11 * alto11 * (0.36 - 0.22 * smoothstep(0.4, 0.95, t11) + (0.42 + 0.3 * r11) * smoothstep(0.24, 0.1, t11)));
      } else if (G11.y > 0.22 && G11.z > 0.2) ex6 = max(ex6, g11 * alto11 * (0.95 + 0.4 * r11)); // (a quina)
      else if (G11.z > 0.6) {
        float h11 = clamp(fract(s11 - 0.02), 0.0, 1.0);
        ex6 = mix(ex6, min(max(ex6, 0.1), 0.2), 0.75) * mix(0.55, 1.0, smoothstep(0.0, 0.45, h11)) * g11;
      } else if (abs(G11.x) > 0.6) ex6 = max(ex6, 0.12 * g11 * alto11);
    }
  }`;
  const VEIO = (k: number, raro: number) => ({ v: new THREE.Vector2(2.7, 4.4), k, raro });
  return {
    U,
    ab,
    rocha: pedra6(U, { ...b, tom: 0.62, amb: 0.045 }),
    parede: pedra6(U, { ...b, geo: true, tom: 0.92, amb: 0.055, veios: VEIO(0.5, 0.56) }),
    fundo: pedra6(U, { ...b, geo: true, tom: 0.6, amb: 0.045 }),
    banco: pedra6(U, { ...b, geo: true, tom: 0.78, amb: 0.05, extra: LANCES }),
    chao: pedra6(U, { ...b, lajes: [1.2, 1.0], tom: 0.85, amb: 0.05 }),
    pecas: pedra6(U, { ...b, geo: true, tom: 0.95, amb: 0.055 }),
    degrau: pedra6(U, { ...b, tom: 1, amb: 0.055 }),
    ferro: pedra6(U, { ...b, geo: true, tom: 0.4, liso: 0.75, amb: 0.06 }),
    argola: pedra6(U, { ...b, geo: true, tom: 0.75, liso: 0.85, amb: 0.16 }), // (o que a mão puxa, no canto de sombra)
    laje: deLaje(U, b),
    pele: { luz: 0, alto, tom: 1.2, amb: 0.085, extra: 'ex6 += beira11(P6, N6);' },
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS11 = ReturnType<typeof comecaS11>;

// A PEDRA DA LAJE: `aL` = o lugar nela (do meio, m), a face (1 = as de cima e de baixo, 0 = a beira, -1 = a fratura) e quanto ela já tombou
function deLaje(U: Luz6, b: object) {
  const m = pedra6(U, {
    ...b,
    geo: true,
    tom: 1.6,
    teto: 0.36,
    amb: 0.1,
    relevo: 0.07,
    extra: /* glsl */ `{
      ex6 += beira11(P6, N6);
      if (vL.z > 0.5) {
        vec2 q = uMeia - abs(vL.xy);
        float d = min(q.x, q.y);
        float fw = max(fwidth(d), 1e-4);
        float f1 = 1.0 - smoothstep(0.03, 0.03 + fw, abs(d - 0.36)), f2 = 1.0 - smoothstep(0.012, 0.012 + fw, abs(d - 0.5));
        float f = max(f1, f2 * 0.7) * min(1.0, 0.06 / fw + 0.3);
        float po = vL.w * smoothstep(0.35, 0.65, ru6(P6.xz * 1.3 + 7.0)) * step(0.3, N6.y); // (o pó de quando caiu)
        alb6 *= 1.0 - 0.72 * f * (1.0 - po * 0.8);
        alb6 *= 1.0 + 0.25 * (1.0 - smoothstep(0.02, 0.02 + fw, abs(d - 0.415)));
        alb6 = mix(alb6, 0.34, po * 0.5);
      }
    }`,
  });
  const com = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    com.call(m, sh, r);
    sh.uniforms.uMeia = MEIA;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aL; varying vec4 vL;').replace('#include <project_vertex>', '#include <project_vertex>\nvL = aL;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vL; uniform vec2 uMeia;');
  };
  const chave = m.customProgramCacheKey;
  m.customProgramCacheKey = () => `${chave.call(m)}|laje11`;
  return m;
}
const MEIA = { value: new THREE.Vector2(2.8, 2.15) };

// ── peças de pedra ──
// uma pilha de pedras inteiras, da largura toda
function pilha(M: Malha, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: { alt?: number; k?: number; q?: number } = {}) {
  const r = M.r;
  for (let y = y0; y < y1 - 0.01; ) {
    let h = (o.alt ?? 0.6) * (0.6 + r() * 0.9);
    if (y1 - y - h < (o.alt ?? 0.6) * 0.45) h = y1 - y;
    const e = () => r() * 0.02;
    M.caixa(x0 + e(), y + 0.003, z0 + e(), x1 - e(), y + h - 0.003, z1 - e(), { k: (o.k ?? 1) * (0.86 + r() * 0.28), q: o.q ?? 0.035, fundo: true });
    y += h;
  }
}
// UM DEGRAU tirado da rocha: a quina partida e gasta (mais no meio, onde se pisa), o flanco e o ventre brutos. `f` = a frente, `t` = o fundo do piso; `livre` = o lado sem parede;
// `b0`, `b1` = o ventre, à frente e atrás
function degrauDeRocha(M: Malha, x0: number, x1: number, f: number, t: number, y: number, b0: number, b1: number, livre: 1 | -1, k: number) {
  const r = M.r;
  const s = Math.sign(f - t); // (para onde a frente olha)
  const n = 7;
  // a beira, de ponta a ponta: quanto cada ponto dela recua e desce
  const P = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const ponta = livre > 0 ? i === n : i === 0;
    const lasca = r() < 0.24 ? 0.02 + r() * 0.028 : 0;
    const pisado = Math.exp(-(((u - 0.5) / 0.26) ** 2));
    return { x: x0 + (x1 - x0) * (u + (i && i < n ? (r() - 0.5) * 0.09 : 0)) - (ponta ? livre * (0.008 + r() * 0.022) : 0), e: 0.022 + r() * 0.014 + lasca + (ponta ? 0.02 : 0), h: 0.016 + r() * 0.012 + lasca * 0.9 + 0.01 * pisado, d: 0.011 * pisado, c: 0.003 + r() * 0.016 };
  });
  const [ou, ov] = [r() * 3, r() * 3];
  const face = (p: THREE.Vector3[], fora: THREE.Vector3, kk: number) => {
    const e = Math.abs(fora.y) > 0.8 ? (q: THREE.Vector3) => [q.x / 4 + ou, q.z / 4 + ov] : Math.abs(fora.x) > 0.8 ? (q: THREE.Vector3) => [q.z / 4 + ou, q.y / 4 + ov] : (q: THREE.Vector3) => [q.x / 4 + ou, (q.y + q.z) / 4 + ov];
    M.face(p, fora, kk, p.map((q) => e(q) as [number, number]));
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [P[i], P[i + 1]];
    const topo = (q: typeof a) => V(q.x, y + 0.004 - q.d, f - s * q.e);
    const quina = (q: typeof a) => V(q.x, y - q.h - q.d, f - s * q.c);
    const kk = k * (0.94 + r() * 0.12);
    face([topo(a), topo(b), V(b.x, y + 0.004, t - s * 0.01), V(a.x, y + 0.004, t - s * 0.01)], V(0, 1, 0), kk);
    face([topo(a), topo(b), quina(b), quina(a)], V(0, 0.7, 0.7 * s), k * 1.2);
    face([quina(a), quina(b), V(b.x, b0, f - s * 0.002), V(a.x, b0, f - s * 0.002)], V(0, 0, s), kk * 0.95); // (até ao ventre: os flancos não acertam uns com os outros, e por ali via-se o oco)
    face([V(a.x, y + 0.004, t - s * 0.01), V(b.x, y + 0.004, t - s * 0.01), V(b.x, b1, t - s * 0.01), V(a.x, b1, t - s * 0.01)], V(0, 0, -s), kk * 0.8);
    face([V(a.x, b0, f), V(b.x, b0, f), V(b.x, b1, t), V(a.x, b1, t)], V(0, -1, 0), kk * 0.8);
  }
  // o flanco: de cima ao ventre, com uma lasca saltada
  const q = P[livre > 0 ? n : 0];
  const xi = q.x;
  const c = [V(xi, y + 0.004, t - s * 0.01), V(xi, y + 0.004 - q.d, f - s * q.e), V(xi, y - q.h - q.d, f - s * q.c), V(xi, b0, f), V(xi, b1, t - s * 0.01)];
  const m = V(xi - livre * (0.012 + r() * 0.014), y - 0.17 - r() * 0.08, f + (t - f) * (0.35 + r() * 0.3));
  for (let i = 0; i < 5; i++) face([c[i], c[(i + 1) % 5], m], V(livre, 0, 0), k * (0.8 + r() * 0.2));
}
// lajes de um piso: em fiadas ao longo de z
function piso(M: Malha, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, o: { lado?: number; k?: number; fundo?: boolean; q?: number } = {}) {
  const r = M.r;
  const L = o.lado ?? 1.2;
  for (let z = z0; z < z1 - 0.01; ) {
    const c = z1 - z < L * 1.45 ? z1 : z + L * (0.75 + r() * 0.5);
    for (let x = x0; x < x1 - 0.01; ) {
      const d = x1 - x < L * 1.5 ? x1 : x + L * (0.7 + r() * 0.8);
      M.caixa(x + 0.004, y0, z + 0.004, d - 0.004, y1 - r() * 0.007, c - 0.004, { k: (o.k ?? 1) * (0.86 + r() * 0.26), q: o.q ?? 0.02, fundo: o.fundo });
      x = d;
    }
    z = c;
  }
}
// fiadas numa face
function fiada(M: Malha, em: Em, a: number, b: number, hs2: number[], d: number, k = 0.9, larg = 1.1) {
  for (let i = 0; i < hs2.length - 1; i++) {
    let u = a - (i % 2 ? larg * 0.45 : 0);
    while (u < b - 0.01) {
      const t = b - u < larg * 1.3 ? b : u + larg * (0.7 + M.r() * 0.6);
      M.ret(Math.max(a, u), t, hs2[i], hs2[i + 1], 0, d, em, { k: k * (0.88 + M.r() * 0.24), q: 0.024, lascas: 0.2 });
      u = t;
    }
  }
}

// ══ A SALA ══ (depois do `kit.bake()`)
export function caixaS11(kit: Kit, A: ArteS11, S: SalaS11) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [ZB, ZF] = S.z;
  const Y = (k: number) => S.base + k * S.andar;
  const TOPO = Y(5);
  const M = new Malha(7710);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const ze = S.mundo.entrada.z;
  const o = { larg: 1.15, alt: 4.2, sai: 0.055 };
  paredeDeFolhas(M, sul, X0, X1, 0, H, { ...o, tem: fora6([[-1.6, 0, 1.6, 4.4]]) });
  paredeDeFolhas(M, leste, ZF, Z1, 0, H, { ...o, tem: fora6([[ze - 1.7, 0, ze + 1.7, S.patamar.y + 3.6]]) });
  paredeDeFolhas(M, oeste, ZF, Z1, 0, H, o);
  // (dentro do castelo as duas paredes são as dos vãos de fora, andar por andar)
  for (let k = 0; k < 5; k++) for (const em of [leste, oeste]) paredeDeFolhas(M, em, ZB, ZF, Y(k), Y(k + 1) - S.laje, { larg: 1.2, alt: 3, sai: 0.03, k: 0.72 });
  // o alto: as paredes da galeria, e a do poço por cima do castelo
  paredeDeFolhas(M, leste, Z0, ZF, TOPO, H, o);
  paredeDeFolhas(M, oeste, Z0, ZF, TOPO, H, o);
  const B = S.boca;
  paredeDeFolhas(M, norte, X0, X1, TOPO, H, { larg: 0.9, alt: 2.6, sai: 0.03, tem: fora6([[-5.3, TOPO + 0.85, -2.7, TOPO + 2.65], [B.x - B.larg / 2 - 0.32, TOPO, B.x + B.larg / 2 + 0.32, TOPO + B.alto + 0.4]]) });
  paredeDeFolhas(M, (a, h, d) => V(a, h, S.galeria.parede + d), S.xs[1], X1, TOPO, H, o);
  paredeDeFolhas(M, (a, h, d) => V(a, h, ZB - d), S.xs[1], S.galeria.ate, TOPO, H, { ...o, larg: 0.9 });
  // o teto, em folhas que não chegaram embaixo (longe da racha)
  const r = M.r;
  for (let i = 0; i < 20; i++) {
    const [x, z] = [-3 + r() * 10, r() < 0.5 ? -0.6 - r() * 2.2 : -7.4 - r() * 4]; // (o canto dela vê-se da beira do castelo: nada pende no meio)
    const [w, h] = [1 + r() * 2.4, 0.8 + r() * r() * 3.2];
    M.bloco([[-w / 2 + 0.15, H - h + r() * 0.4], [w / 2 - 0.1, H - h], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.1, (a, hh, d) => V(x + a, hh, z + d), { k: 0.9, costas: true });
  }
  lascas(M, oeste, -9.2, 4, 7711, { alt: 1.7 });
  lascas(M, sul, 3.4, 4, 7712, { alt: 1.2 });
  lascas(M, sul, -6.8, 5, 7713, { alt: 1.5 });
  kit.group.add(M.malha(A.parede));

  // A ROCHA DO CASTELO: o fundo e os andares que nascem dela, escuros, em camadas brutas
  const F = new Malha(7714);
  const fundo: Em = (a, h, d) => V(a, h, ZB + d);
  for (let k = 0; k < 5; k++) paredeDeFolhas(F, fundo, X0, X1, Y(k), Y(k + 1) - 0.02, { larg: 1.5, alt: 1.3, sai: 0.05, k: 0.9 });
  kit.group.add(F.malha(A.fundo));

  const P = new Malha(7715);
  // o pé do castelo: fiadas largas, e por cima uma capa que sai um dedo
  const pe: Em = (a, h, d) => V(a, h, ZF + d);
  const [sx0, , sx1] = S.subida.rect;
  for (const [a, b] of [[X0, sx0], [sx1, X1]]) {
    fiada(P, pe, a, b, [0, 0.62, 1.3, 2.05, 2.75, S.base - 0.26], 0.03, 0.82, 1.5);
    for (let u = a; u < b - 0.01; ) {
      const t = b - u < 1.9 ? b : u + 1.1 + P.r() * 0.7;
      P.ret(u, t, S.base - 0.26, S.base + 0.012, -0.4, 0.075, pe, { k: 1.12 + P.r() * 0.15, q: 0.03, lascas: 0.3 });
      u = t;
    }
  }
  piso(P, X0, X1, ZB, ZF - 0.02, S.base - 0.1, S.base + 0.012, { k: 0.8, lado: 1.4 });
  // a subida da frente, gasta no meio
  const dp = (sx0 - S.subida.pe) / S.subida.n;
  const [, sz0, , sz1] = S.subida.rect;
  piso(P, sx0, sx1, sz0, sz1 + 0.02, S.base - 0.16, S.base + 0.013, { k: 1.1 });
  const face: Em = (a, h, d) => V(a, h, sz1 + d);
  fiada(P, face, sx0, sx1, [0, 0.6, 1.25, 1.95, 2.7, S.base - 0.16], 0.02, 0.9);
  fiada(P, (a, h, d) => V(sx1 + d, h, a), sz0, sz1, [0, 0.7, 1.4, 2.1, 2.8, S.base - 0.1], 0.02, 0.85);
  for (let k = 0; k < S.subida.n; k++) {
    const [a, b] = [sx0 - (k + 1) * dp, sx0 - k * dp];
    const y = S.base * (1 - (k + 1) / (S.subida.n + 1));
    const m = sz0 + 0.55 + P.r() * 0.5;
    for (const [z0, z1] of [[sz0, m], [m, sz1 + 0.02]]) P.caixa(a - 0.025, Math.max(0, y - 0.17), z0 + 0.003, b, y + 0.014 - P.r() * 0.009, z1 - 0.003, { k: 1.05 + P.r() * 0.2, q: 0.026 });
    if (y > 0.4) for (let h = 0; h < y - 0.2; ) {
      const t = y - 0.17 - h < 0.8 ? y - 0.17 : h + 0.62;
      P.ret(a, b, h, t, 0, 0.012 + P.r() * 0.014, face, { k: 0.75 + P.r() * 0.25, q: 0.02 });
      h = t;
    }
    if (k === S.subida.n - 1) fiada(P, (z, h, d) => V(a - d, h, z), sz0, sz1, [0, y - 0.17], 0.01);
  }
  // o patamar da entrada
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const PY = S.patamar.y;
  piso(P, px0 - 0.03, px1, pz0 - 0.02, pz1 + 0.02, PY - 0.14, PY + 0.013, { k: 1.05, lado: 1.0 });
  for (const [z, s] of [[pz0, -1], [pz1, 1]]) fiada(P, (a, h, d) => V(a, h, z + s * d), px0, px1, [0, 0.42, PY - 0.13], 0.012, 0.85);
  const DP = S.patamar.degraus;
  for (let k = 0; k < DP.n; k++) {
    const [a, b, y] = [px0 - (k + 1) * DP.fundo, px0 - k * DP.fundo, PY * (1 - (k + 1) / (DP.n + 1))];
    const m = pz0 + 0.9 + P.r();
    for (const [z0, z1] of [[pz0 - 0.02, m], [m, pz1 + 0.02]]) P.caixa(a - 0.02, 0, z0 + 0.003, b, y + 0.014 - P.r() * 0.009, z1 - 0.003, { k: 1 + P.r() * 0.2, q: 0.026 });
  }
  // a ombreira da boca, e o chão da galeria
  const [b0, b1] = [B.x - B.larg / 2, B.x + B.larg / 2];
  for (const [a, b] of [[b0 - 0.32, b0], [b1, b1 + 0.32]]) pilha(P, a, TOPO, Z0 - 0.42, b, TOPO + B.alto, Z0 + 0.07, { alt: 0.8, k: 0.95 });
  P.caixa(b0 - 0.4, TOPO + B.alto, Z0 - 0.42, b1 + 0.4, TOPO + B.alto + 0.42, Z0 + 0.1, { k: 1.05, q: 0.04, fundo: true });
  P.caixa(b0, TOPO - 0.1, Z0 - 0.44, b1, TOPO + 0.012, Z0 + 0.02, { k: 0.95, q: 0.02 });
  piso(P, X0, X1, Z0, ZB, TOPO - 0.12, TOPO + 0.012, { k: 0.75, lado: 0.95 });
  // a cornija e o canto do sul: pedra bruta que sai da parede
  const C = S.cornija;
  for (const [x0, z0, x1, z1] of [C.rect, C.canto]) {
    piso(P, x0, x1, z0, z1, TOPO - 0.2, TOPO + 0.01, { k: 0.8, lado: 1.05, fundo: true, q: 0.035 });
    piso(P, x0, x1 - 0.12, z0 + 0.03, z1 - 0.03, TOPO - 0.36, TOPO - 0.19, { k: 0.6, lado: 1.3, fundo: true, q: 0.05 });
  }
  for (let z = -11.2; z < -2.5; z += 1.5 + P.r() * 0.5) P.bloco([[z - 0.16, TOPO - 1.0 - P.r() * 0.4], [z + 0.16, TOPO - 1.0], [z + 0.2, TOPO - 0.34], [z - 0.2, TOPO - 0.34]], 0, 0.14, (a, h, d) => V(X0 + d + (d > 0.05 ? cl((h - TOPO + 1.4) * 0.75) : 0), h, a), { k: 0.75, q: 0.03 });
  kit.group.add(enfeite(P.malha(A.pecas)));

  // A RACHA NO TETO, de onde vem a luz
  const m = new THREE.ShaderMaterial({
    uniforms: { uDim: fxDim },
    transparent: true,
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vQ; uniform float uDim;
      float h(float n){ return fract(sin(n * 78.233) * 43758.5453); }
      float r(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h(i), h(i + 1.0), f); }
      void main(){
        float c = -4.9 + 1.5 * (r(vQ.x * 0.35 + 3.0) - 0.5) + 0.5 * (r(vQ.x * 1.9) - 0.5) + 0.18 * (r(vQ.x * 6.0) - 0.5);
        float w = (0.1 + 0.5 * r(vQ.x * 0.6 + 9.0) + 0.12 * r(vQ.x * 4.0)) * smoothstep(7.0, 4.0, abs(vQ.x + 0.4));
        float d = w - abs(vQ.y - c);
        if (d < 0.0) discard;
        float v = mix(0.16, 0.95, smoothstep(0.0, 0.22, d));
        gl_FragColor = vec4(vec3(v, v, v * 1.02) * uDim, 1.0);
      }`,
  });
  const g = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(14.5, 4).rotateX(Math.PI / 2), m));
  g.geometry.translate(0, H - 0.03, -4.9);
  kit.group.add(g);
  const rg = rng(7716);
  kit.group.add(graos(Array.from({ length: 70 }, () => V(-6 + rg() * 12, 2 + rg() * 21, -11 + rg() * 8)), 0xe4e6ea, 0.6));
}

// ══ O CASTELO: o que não tomba ══ os andares da rocha, os lances, os pilares e os arcos, e a grade
export function casteloS11(kit: Kit, A: ArteS11, S: SalaS11, J: Castelo, planos: { x0: number; x1: number; z0: number; z1: number; y: number }[]) {
  const [ZB, ZF] = S.z;
  const Y = (k: number) => S.base + k * S.andar;
  const TOPO = Y(5);
  const { X0, X1 } = S.caixa;
  const M = new Malha(7720);
  // os andares: bancos da mesma rocha, com a beira partida, e por baixo os cachorros que os prendem à parede
  for (const p of planos) {
    piso(M, p.x0, p.x1, p.z0, p.z1, p.y - S.laje, p.y + 0.01, { k: 0.8, lado: 1.3, fundo: true, q: 0.045 });
    if (p.y > TOPO - 0.1 || p.x1 - p.x0 < 1) continue;
    for (let x = p.x0 + 0.3; x < p.x1 - 0.3; x += 0.7 + M.r() * 0.4) {
      const h = 0.35 + M.r() * 0.35;
      M.bloco([[x - 0.12, p.y - S.laje - h], [x + 0.1, p.y - S.laje - h * 0.8], [x + 0.2, p.y - S.laje], [x - 0.2, p.y - S.laje]], 0, 0.05, (a, hh, d) => V(a, hh, ZB + (d > 0.02 ? 0.05 + 0.42 * cl(1 - (p.y - S.laje - hh) / h) : 0)), { k: 0.7, q: 0.025 });
    }
  }
  // os lances: degraus tirados da própria rocha, por baixo um ventre só, em rampa; e a beira do buraco por onde cada um passa, em pedra partida
  for (const [k, , a, b, p, q, n, fz] of S.lances) {
    const livre = b > X1 - 0.1 ? -1 : 1; // (o outro lado é a parede)
    const g = S.andar / n;
    const bruto = Array.from({ length: n + 1 }, () => (M.r() - 0.5) * 0.13); // (o ventre, em cada junta)
    for (let s = 0; s < n; s++) {
      const [u, v] = [p + ((q - p) * s) / n, p + ((q - p) * (s + 1)) / n];
      const y = Y(k) + g * (s + 1);
      const ventre = (h: number) => Math.max(Y(k) - 0.1, h);
      degrauDeRocha(M, a, b, u, v, y, ventre(y - g - 0.36 + bruto[s]), ventre(y - 0.36 + bruto[s + 1]), livre, 0.95 + M.r() * 0.25);
    }
    const x = livre > 0 ? b : a;
    const y = Y(k + 1);
    const borda = (em: Em, u0: number, u1: number) => {
      for (let u = u0; u < u1 - 0.01; ) {
        const t = u1 - u < 0.55 ? u1 : u + 0.28 + M.r() * 0.3;
        const h = 0.1 + M.r() * 0.08;
        M.ret(u, t, y - S.laje + 0.004, y - h, -0.01, 0.004 + M.r() * 0.016, em, { k: 0.72 + M.r() * 0.2, q: 0.022, lascas: 0.5 });
        M.ret(u, t, y - h, y - 0.012 - M.r() * 0.014, -0.01, 0.006 + M.r() * 0.016, em, { k: 0.95 + M.r() * 0.25, q: 0.026, lascas: 0.55 });
        u = t;
      }
    };
    borda((c, h, d) => V(x - livre * d, h, c), Math.min(fz, q), Math.max(fz, q));
    borda((c, h, d) => V(c, h, fz + Math.sign(q - fz) * d), a, b);
  }
  // os pilares, e os arcos: duas ombreiras e uma verga inteira
  const h = S.andar - S.laje;
  J.el.forEach((l, k) =>
    l.forEach((t, j) => {
      const x = S.xs[j + 1];
      const e = 0.165;
      if (t === 'x') {
        let z = ZB;
        while (z < ZF - 0.01) {
          const c = ZF - z < 2 ? ZF : z + 1.1 + M.r() * 0.7;
          pilha(M, x - e, Y(k), z, x + e, Y(k) + h, c, { alt: 0.85, k: 0.82 });
          z = c;
        }
      }
      if (t === 'a') {
        for (const [z0, z1] of [[ZB, ZB + 1.15], [ZF - 1.15, ZF]]) pilha(M, x - e, Y(k), z0, x + e, Y(k) + 2.6, z1, { alt: 0.75, k: 0.82 });
        M.caixa(x - e - 0.03, Y(k) + 2.6, ZB, x + e + 0.03, Y(k) + h - 0.004, ZF, { k: 0.95, q: 0.045, fundo: true });
      }
    }),
  );
  kit.group.add(enfeite(M.malha(A.banco)));

  // ── A GRADE ── de ferro, chumbada na capa do pé e nas pedras dos lados: fina, para se ver tudo por ela
  const G = new Malha(7721);
  const f = { q: 0.008, liso: 0.7, fundo: true };
  const vaos: { k: number; x0: number; x1: number; h: number }[] = [{ k: 0, x0: S.entrada[0], x1: S.entrada[1], h: S.entrada[2] }, ...S.janelas.map(([k, x0, x1]) => ({ k, x0, x1, h: 2.4 }))];
  const barra = (x: number, a: number, b: number) => {
    G.caixa(x - 0.026, a, ZF - 0.026, x + 0.026, b, ZF + 0.026, { ...f, k: 0.9 });
    for (let k = 0; k < 5; k++) {
      const y = Y(k) + 0.02;
      if (y >= a - 0.05 && y + 0.12 < b) G.caixa(x - 0.05, y, ZF - 0.05, x + 0.05, y + 0.12, ZF + 0.05, { ...f, k: 1.3 });
    }
  };
  for (let x = X0 + 0.5; x < X1; x += 1) {
    let y = S.base;
    for (const v of vaos.filter((q) => x > q.x0 && x < q.x1).sort((a, b) => a.k - b.k)) {
      if (Y(v.k) > y) barra(x, y, Y(v.k));
      y = Y(v.k) + v.h;
    }
    barra(x, y, TOPO - 0.1);
  }
  for (const v of vaos) {
    for (const x of [v.x0, v.x1]) {
      G.caixa(x - 0.05, Y(v.k), ZF - 0.05, x + 0.05, Y(v.k) + v.h, ZF + 0.05, { ...f, k: 1.5, q: 0.012 });
      G.caixa(x - 0.08, Y(v.k), ZF - 0.08, x + 0.08, Y(v.k) + 0.1, ZF + 0.08, { ...f, k: 1.3 });
    }
    G.caixa(v.x0 - 0.12, Y(v.k) + v.h - 0.05, ZF - 0.05, v.x1 + 0.12, Y(v.k) + v.h + 0.05, ZF + 0.05, { ...f, k: 1.6, q: 0.012 });
    for (let x = v.x0 + 0.2; x < v.x1; x += (v.x1 - v.x0 - 0.4) / 3) G.caixa(x - 0.03, Y(v.k) + v.h - 0.03, ZF + 0.04, x + 0.03, Y(v.k) + v.h + 0.03, ZF + 0.075, { ...f, k: 2 });
  }
  kit.group.add(enfeite(G.malha(A.ferro)));
  // as soleiras das duas janelas
  const L = new Malha(7722);
  for (const [k, x0, x1] of S.janelas) piso(L, x0, x1, ZF - 0.04, ZF + 0.4, Y(k) - 0.3, Y(k) + 0.004, { k: 1, fundo: true, q: 0.035 });
  kit.group.add(enfeite(L.malha(A.pecas)));
}

// ══ A CORRENTE ══ da argola no alto à porta cá de baixo: elos deitados e de pé, roldanas nas voltas, e um cachorro de ferro a cada três metros
export function correnteS11(kit: Kit, A: ArteS11, S: SalaS11) {
  const H = S.planta.teto;
  const TOPO = S.base + 5 * S.andar;
  const [cx, cz] = S.corrente;
  const x0 = cx + 0.06;
  const xs = S.mundo.saida.x;
  const PASSO = 0.19;
  const elos = (M: Malha, a: THREE.Vector3, b: THREE.Vector3) => {
    const d = b.clone().sub(a);
    const n = Math.max(1, Math.round(d.length() / PASSO));
    d.normalize();
    for (let i = 0; i < n; i++) {
      const c = a.clone().addScaledVector(d, (i + 0.5) * PASSO);
      const [w, t] = i % 2 ? [0.062, 0.02] : [0.02, 0.062];
      const m = PASSO * 0.62;
      const [ex, ey, ez] = Math.abs(d.y) > 0.5 ? [w, m, t] : Math.abs(d.x) > 0.5 ? [m, w, t] : [w, t, m];
      M.caixa(c.x - ex, c.y - ey, c.z - ez, c.x + ex, c.y + ey, c.z + ez, { k: i % 2 ? 2.2 : 1.5, q: 0, liso: 0.7, fundo: true });
    }
  };
  const M = new Malha(7730);
  const T = H - 0.16;
  elos(M, V(x0, T, cz), V(x0, T, -0.2));
  elos(M, V(x0, T, -0.2), V(xs, T, -0.2));
  for (const [x, z] of [[x0, cz], [x0, -0.2], [xs, -0.2]]) {
    M.caixa(x - 0.2, H - 0.34, z - 0.13, x + 0.2, H, z + 0.13, { k: 1, q: 0.03, liso: 0.6, fundo: true });
    M.caixa(x - 0.13, H - 0.42, z - 0.05, x + 0.13, H - 0.1, z + 0.05, { k: 1.7, q: 0.05, liso: 0.6, fundo: true });
  }
  for (let z = cz + 2.6; z < -1; z += 2.7) M.caixa(x0 - 0.09, H - 0.26, z - 0.04, x0 + 0.09, H, z + 0.04, { k: 1.1, q: 0.01, liso: 0.6, fundo: true });
  for (let x = x0 + 2.4; x < xs - 0.6; x += 2.4) M.caixa(x - 0.04, H - 0.26, -0.29, x + 0.04, H, -0.11, { k: 1.1, q: 0.01, liso: 0.6, fundo: true });
  // por cima da porta, a caixa de ferro onde ela entra
  M.caixa(xs - 0.2, 4.02, -0.3, xs + 0.2, 4.42, -0.02, { k: 1, q: 0.03, liso: 0.6, fundo: true });
  M.caixa(xs - 0.12, 4.38, -0.26, xs + 0.12, 4.5, -0.05, { k: 1.6, q: 0.02, liso: 0.6, fundo: true });
  // no alto, a chapa da parede
  M.caixa(cx - 0.1, TOPO + 0.7, cz - 0.16, cx - 0.02, TOPO + 1.9, cz + 0.16, { k: 0.9, q: 0.015, liso: 0.6 });
  const teto = enfeite(M.malha(A.ferro));
  teto.userData.corte = new THREE.Box3(V(S.xs[0], 4, -0.3), V(S.xs[4], H, 0)); // (o que está longe da porta está também no teto: de fora, conta o que está mais perto)
  kit.group.add(teto);
  // as duas pontas, que correm quando se puxa: a do alto, com a argola; e a da porta
  const P = new Malha(7731);
  // (esta vê-se de perto, e puxa-se: elos abertos, de ferro torto, um de frente e outro de lado)
  const aro = (y: number, ry: number, rl: number, g: number, de: boolean, m: number, k: number) => {
    for (let i = 0; i < m; i++) {
      const [a, b] = [i, i + 1].map((q) => ((q + 0.5) / m) * Math.PI * 2);
      const c = ([[a, 1], [b, 1], [b, 0], [a, 0]] as const).map(([t, f]) => [(rl - g * (1 - f)) * Math.sin(t), (ry - g * (1 - f)) * Math.cos(t)] as [number, number]);
      P.bloco(c, -g / 2, g / 2, (u, v, d) => (de ? V(x0 + d, y + v, cz + u) : V(x0 + u, y + v, cz + d)), { k: k * (Math.cos(a) > 0.2 ? 1.25 : 1), q: 0.008, lascas: 0, costas: true });
    }
  };
  aro(TOPO + 1.2, 0.2, 0.2, 0.052, true, 12, 1.9);
  for (let i = 0; TOPO + 1.44 + i * PASSO < H - 0.3 + 2 * PASSO; i++) aro(TOPO + 1.44 + i * PASSO, 0.13, 0.075, 0.036, i % 2 === 1, 8, i % 2 ? 1.7 : 1.35);
  const D = new Malha(7732);
  elos(D, V(xs, 4.3 - 2 * PASSO, -0.16), V(xs, H - 0.3, -0.16));
  const [ga, gb] = [enfeite(P.malha(A.argola)), enfeite(D.malha(A.ferro))];
  kit.group.add(ga, gb);
  return (k: number) => {
    const u = PASSO * 2 * k; // (dois elos: o desenho dela é o mesmo no fim)
    ga.position.y = -u;
    gb.position.y = u;
  };
}

// ══ AS LAJES ══ `desceu(n, u)` = quanto a laje n desceu na fração u da largura (em andares), como a colisão a vê
interface Pedaco {
  n: number;
  i: number;
  c: THREE.Vector3; // o meio dele, com a laje deitada
  v0: number;
  v1: number;
  g: number; // o que ele inclina a mais ou a menos
  dx: number;
  dz: number;
  f: number; // o atraso da queda
}
export function lajesS11(kit: Kit, A: ArteS11, S: SalaS11, J: Castelo) {
  const [ZB, ZF] = S.z;
  const [z0, z1] = [ZB + 0.05, ZF - 0.05];
  const Y = (k: number) => S.base + k * S.andar;
  const E = S.laje;
  const r = rng(7740);
  const pos: number[] = [];
  const nor: number[] = [];
  const tom: number[] = [];
  const uv: number[] = [];
  const aL: number[] = [];
  const P: Pedaco[] = [];
  const cm = (z0 + z1) / 2;
  MEIA.value.y = (z1 - z0) / 2;
  J.lajes.forEach((l, n) => {
    const [x0, x1] = [S.xs[l.a] + 0.008, S.xs[l.b] - 0.008];
    MEIA.value.x = (x1 - x0) / 2;
    const w = (x1 - x0) / NB;
    // as doze fraturas: a mesma linha para os dois pedaços, e por isso a laje deitada é inteira
    const ZS = [z0, z0 + 0.05, ...Array.from({ length: 6 }, (_, j) => z0 + ((j + 1) * (z1 - z0)) / 7 + (r() - 0.5) * 0.25), z1 - 0.05, z1];
    const linhas = Array.from({ length: NB + 1 }, (_, i) => {
      const reta = i === 0 || i === NB;
      let v = 0;
      return ZS.map((_, j) => {
        v = reta ? 0 : cl(v * 0.4 + (r() - 0.5) * 0.24, -0.15, 0.15);
        return x0 + i * w + (j < 1 || j > ZS.length - 2 ? v * 0.5 : v);
      });
    });
    for (let i = 0; i < NB; i++) {
      const c = V(x0 + (i + 0.5) * w, Y(l.k) - E / 2, cm);
      const v0 = pos.length / 3;
      const tomP = 0.95 + r() * 0.1;
      const put = (p: THREE.Vector3[], nn: THREE.Vector3, k: number, f: number) => {
        const vira = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(nn) < 0;
        const T = p.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
        for (const q of vira ? [...T].reverse() : T) {
          const a = p[q];
          pos.push(a.x - c.x, a.y, a.z - c.z);
          nor.push(nn.x, nn.y, nn.z);
          tom.push(k, f < -0.5 ? 0 : 0.45);
          uv.push(Math.abs(nn.y) > 0.5 ? a.x / 4 : (a.x + a.z) / 4, Math.abs(nn.y) > 0.5 ? a.z / 4 : a.y / 4 + 0.3);
          aL.push(a.x - (x0 + x1) / 2, a.z - cm, f, 0);
        }
      };
      const [L, R] = [linhas[i], linhas[i + 1]];
      const b = 0.028; // (a quina quebrada, em toda a volta da laje)
      const bx = (lado: 0 | 1) => (lado ? (i === NB - 1 ? b : 0) : i === 0 ? b : 0);
      for (const s of [1, -1]) {
        const y = (s * E) / 2;
        for (let j = 0; j < ZS.length - 1; j++) {
          const bz = (q: number) => (q === 0 ? z0 + b : q === ZS.length - 1 ? z1 - b : ZS[q]);
          put([V(L[j] + bx(0), y, bz(j)), V(R[j] - bx(1), y, bz(j)), V(R[j + 1] - bx(1), y, bz(j + 1)), V(L[j + 1] + bx(0), y, bz(j + 1))], V(0, s, 0), tomP * (s > 0 ? 1 : 0.92), 1);
        }
        // as quinas, claras em cima
        for (const [q, z, d] of [[0, z0, -1], [ZS.length - 1, z1, 1]] as const) put([V(L[q] + bx(0), y, z - d * b), V(R[q] - bx(1), y, z - d * b), V(R[q], y - s * b, z), V(L[q], y - s * b, z)], V(0, s * 0.7, d * 0.7), tomP * (s > 0 ? 1.9 : 1.5), 0);
      }
      for (const [q, z, d] of [[0, z0, -1], [ZS.length - 1, z1, 1]] as const) {
        put([V(L[q], -E / 2 + b, z), V(R[q], -E / 2 + b, z), V(R[q], E / 2 - b, z), V(L[q], E / 2 - b, z)], V(0, 0, d), tomP * 2.1, 0);
      }
      for (const [X, d] of [[L, -1], [R, 1]] as const)
        for (let j = 0; j < ZS.length - 1; j++) {
          const fim = d < 0 ? i === 0 : i === NB - 1;
          const [za, zb] = [ZS[j], ZS[j + 1]];
          // (a fratura não é um corte: a meia altura ela entra)
          const e = fim ? 0 : -d * (0.015 + r() * 0.03);
          const nn = V(d * (zb - za), 0, -d * (X[j + 1] - X[j])).normalize();
          const k = fim ? tomP * 1.2 : 0.72 + r() * 0.25;
          put([V(X[j], -E / 2, za), V(X[j + 1], -E / 2, zb), V(X[j + 1] + e, 0, zb), V(X[j] + e, 0, za)], nn, k, fim ? 0 : -1);
          put([V(X[j] + e, 0, za), V(X[j + 1] + e, 0, zb), V(X[j + 1], E / 2, zb), V(X[j], E / 2, za)], nn, k * 1.1, fim ? 0 : -1);
        }
      // as lascas que ficam no degrau, rentes às pontas (com a laje deitada estão dentro dela)
      const nl = 2 + ((r() * 3) | 0);
      for (let q = 0; q < nl; q++) {
        const [lx, lz, s, a] = [c.x + (r() - 0.5) * w * 0.7, r() < 0.65 ? z0 + 0.12 + r() * 0.5 : z1 - 0.12 - r() * 0.4, 0.04 + r() * 0.09, r() * 6];
        const p = [0, 1, 2].map((t) => V(lx + s * Math.cos(a + t * 2.1), E / 2 + 0.002, lz + s * Math.sin(a + t * 2.1)));
        const t = V(lx + s * 0.2, E / 2 + 0.002 + s * 0.8, lz);
        for (let t0 = 0; t0 < 3; t0++) {
          const [u, v] = [p[t0], p[(t0 + 1) % 3]];
          const nn = v.clone().sub(u).cross(t.clone().sub(u)).normalize();
          if (nn.y < 0) nn.negate();
          put([u, v, t], nn, 0.8 + r() * 0.5, 2);
        }
      }
      P.push({ n, i, c, v0, v1: pos.length / 3, g: (r() - 0.5) * 0.16, dx: (r() - 0.5) * 0.05, dz: (r() - 0.5) * 0.07, f: hs(i, n + 3) * 0.28 });
    }
  });
  // O ENTULHO de cada uma, quando se parte: placas encostadas ao fundo, e lascas rasas (nada mais alto que um dedo no caminho)
  const Q: { n: number; v0: number; v1: number }[] = [];
  J.lajes.forEach((l, n) => {
    const M = new Malha(7750 + n);
    const [x0, x1] = [S.xs[l.a] + 0.2, S.xs[l.b] - 0.2];
    const v0 = pos.length / 3;
    // (pedaços da laje, da grossura dela, uns por cima dos outros e encostados: as pontas para qualquer lado)
    const caco = (x: number, y: number, z: number, w: number, h: number, e: number, rx: number, ry: number, rz: number, k: number) => {
      const R = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
      const j = () => 0.75 + M.r() * 0.35;
      M.bloco([[(-w / 2) * j(), (-h / 2) * j()], [(w / 2) * j(), (-h / 2) * j()], [(w / 2) * j() * 0.85, (h / 2) * j()], [(-w / 2) * j() * 0.6, (h / 2) * j()]], -e / 2, e / 2, (u, v, d) => V(u, d, v).applyMatrix4(R).add(V(x, y, z)), { k, q: 0.02, lascas: 0.5, costas: true });
    };
    const montes = [x0 + 0.5 + M.r() * 0.7, (x0 + x1) / 2 + (M.r() - 0.3) * 1.2, x1 - 0.6 - M.r() * 0.6];
    for (let k = 0; k < 26; k++) {
      const m = montes[k % 3];
      const longe = (M.r() - 0.5) * 2 * (0.35 + 0.65 * M.r());
      const alto = Math.max(0, 1 - Math.abs(longe) * 1.2);
      const g = k < 12 ? 1 : 0.55;
      caco(m + longe * 1.05, 0.06 + alto * (k < 12 ? 0.12 : 0.3) * (0.6 + M.r() * 0.6), z0 + 0.12 + M.r() * 0.16, g * (0.4 + M.r() * 0.5), g * (0.24 + M.r() * 0.18), 0.08 + g * 0.1 * M.r(), 0.35 + M.r() * 0.9, (M.r() - 0.5) * 1.6, (M.r() - 0.5) * 0.9, 0.7 + M.r() * 0.55);
    }
    for (let k = 0; k < 46; k++) {
      const s = 0.035 + M.r() * M.r() * 0.16;
      const [x, z, a] = [x0 + M.r() * (x1 - x0), k < 30 ? z0 + 0.1 + M.r() * M.r() * 2.4 : z1 - 0.05 - M.r() * M.r() * 1.2, M.r() * 6];
      const c = [0, 1, 2, 3].map((q) => [s * Math.cos(a + q * 1.57 + M.r() * 0.6), s * Math.sin(a + q * 1.57)] as [number, number]);
      M.bloco(c, -0.01, 0.018 + s * 0.3, (u, v, d) => V(x + u, d, z + v), { k: 0.9 + M.r() * 0.8, q: s * 0.2, lascas: 0 });
    }
    const g = M.geo();
    const [gp, gn] = [g.attributes.position, g.attributes.normal];
    for (let i = 0; i < gp.count; i++) {
      pos.push(gp.getX(i), gp.getY(i), gp.getZ(i));
      nor.push(gn.getX(i), gn.getY(i), gn.getZ(i));
      tom.push(M.tom[i * 2], M.tom[i * 2 + 1]);
      uv.push(M.uv[i * 2], M.uv[i * 2 + 1]);
      aL.push(0, 0, 0, 0);
    }
    Q.push({ n, v0, v1: pos.length / 3 });
  });
  const g = new THREE.BufferGeometry();
  const [P0, N0] = [new Float32Array(pos), new Float32Array(nor)];
  const L0 = new Float32Array(aL);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('tom5', new THREE.Float32BufferAttribute(tom, 2));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aL', new THREE.Float32BufferAttribute(aL, 4));
  const [ap, an, al] = [g.attributes.position, g.attributes.normal, g.attributes.aL] as THREE.BufferAttribute[];
  for (const a of [ap, an, al]) a.setUsage(THREE.DynamicDrawUsage);
  const mesh = enfeite(new THREE.Mesh(g, A.laje));
  mesh.frustumCulled = false;
  mesh.userData.corte = new THREE.Box3(V(S.xs[0], S.base - 0.1, ZB), V(S.xs[4], Y(5) + 1, ZF)); // (a caixa que elas nunca passam)
  kit.group.add(mesh);
  kit.surfaces.push(mesh);

  const m4 = new THREE.Matrix4();
  const e4 = new THREE.Euler();
  const q4 = new THREE.Quaternion();
  const um = V(1, 1, 1);
  const [p, nn] = [V(0, 0, 0), V(0, 0, 0)];
  const suave = (u: number) => u * u * (3 - 2 * u);
  const ha = J.lajes.map(() => false);
  const some = (v0: number, v1: number) => {
    for (let i = v0; i < v1; i++) ap.setXYZ(i, 0, -500, 0);
  };
  return {
    // `q` = quanto desceu cada ponta; `k` = 0 a 1 da queda de quem se partiu (nada a fazer: null); `chao` = a altura onde caem os pedaços, em cada ponta
    poe(n: number, q: [number, number], k: number | null, chao: [number, number]) {
      const s = Math.min(1, Math.abs(q[0] - q[1]));
      const lado = Math.sign(q[0] - q[1]);
      for (const c of P) {
        if (c.n !== n) continue;
        if (k !== null && k >= 1) {
          some(c.v0, c.v1);
          continue;
        }
        const u = (c.i + 0.5) / NB;
        let y = c.c.y - (q[0] * (1 - u) + q[1] * u) * S.andar;
        let [gz, gx, esc] = [lado * s * (0.17 + c.g), s * c.g * 0.35, 1];
        let dz = s * c.dz;
        if (k !== null) {
          const t = Math.max(0, k * 1.28 - c.f);
          const yc = chao[0] * (1 - u) + chao[1] * u + 0.12;
          const cai2 = y - 7.4 * t * t;
          gz += (hs(c.i, n) - 0.5) * 2.6 * t;
          gx += (hs(c.i, n + 9) - 0.5) * 1.8 * t;
          dz -= t * 0.5 * hs(c.i, n + 5);
          if (cai2 < yc) esc = Math.max(0.02, 1 - (yc - cai2) * 0.55); // (bate, e desfaz-se)
          y = Math.max(yc, cai2);
        }
        m4.compose(p.set(c.c.x + s * c.dx, y, c.c.z + dz), q4.setFromEuler(e4.set(gx, 0, gz)), um.setScalar(esc));
        for (let i = c.v0; i < c.v1; i++) {
          // (as lascas crescem com a queda)
          const la = L0[i * 4 + 2] > 1.5;
          const y0 = la ? 0.1 + (P0[i * 3 + 1] - 0.1) * s : P0[i * 3 + 1];
          p.set(P0[i * 3], y0, P0[i * 3 + 2]).applyMatrix4(m4);
          nn.set(N0[i * 3], N0[i * 3 + 1], N0[i * 3 + 2]).applyQuaternion(q4);
          ap.setXYZ(i, p.x, p.y, p.z);
          an.setXYZ(i, nn.x, nn.y, nn.z);
          al.setW(i, s);
          al.setZ(i, la ? 0 : L0[i * 4 + 2]);
        }
      }
      const e = Q[n];
      const l = J.lajes[n];
      const cresce = k === null ? 0 : suave(cl((k - 0.55) / 0.45));
      if (!cresce) some(e.v0, e.v1);
      else
        for (let i = e.v0; i < e.v1; i++) {
          const x = P0[i * 3];
          const u = (x - S.xs[l.a]) / (S.xs[l.b] - S.xs[l.a]);
          ap.setXYZ(i, x, chao[0] * (1 - u) + chao[1] * u + P0[i * 3 + 1] * cresce, P0[i * 3 + 2]);
        }
      ha[n] = cresce > 0;
      g.setDrawRange(0, ha.includes(true) ? Q[ha.lastIndexOf(true)].v1 : Q[0].v0); // (o entulho que ainda não há não se desenha)
      ap.needsUpdate = an.needsUpdate = al.needsUpdate = true;
    },
    // onde caem os pedaços da laje n, com as lajes em `L`: a altura em cada ponta
    onde(n: number, L: number[]): [number, number] {
      const l = J.lajes[n];
      const s = cai(J, L, l.k, l.a);
      if (s[0] === 'f') return [Y(+s[1]), Y(+s[1])];
      const m = +s.slice(1);
      const t = Y(J.lajes[m].k);
      return L[m] === BAIXA_A ? [t - S.andar, t] : [t, t - S.andar];
    },
    // por onde a luz desce: `uAb`
    luz(L: number[]) {
      A.ab.value.fill(0);
      for (let k = 1; k <= 5; k++)
        for (let v = 0; v < 4; v++) {
          const i = J.lajes.findIndex((l) => l.k === k && l.a <= v && v < l.b);
          const fixo = J.fixos.some(([a, b]) => a === k && b === v);
          A.ab.value[v + 4 * (k - 1)] = fixo ? 0 : i < 0 ? 1 : L[i] === DEITADA ? 0 : L[i] === CAIU ? 1 : 0.45;
        }
    },
  };
}

// ══ O PÓ ══ quando uma laje assenta ou se parte: uma nuvem rasteira, que assenta em três segundos (um desenho por nuvem, e só enquanto dura)
export function poS11(kit: Kit) {
  const N = 150;
  const r = rng(7760);
  const nuvens = [0, 1, 2].map(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, () => r()), 3));
    g.setAttribute('aF', new THREE.Float32BufferAttribute(Array.from({ length: N * 2 }, () => r()), 2));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: fxClock, uH: fxView, uDim: fxDim, u0: { value: -99 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uK: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `attribute vec2 aF; uniform float uT, u0, uH, uK; uniform vec3 uA, uB; varying float vA;
        void main(){
          float t = max(0.0, uT - u0 - aF.y * 0.25), e = 1.0 - exp(-t * 2.4);
          vec3 p = mix(uA, uB, vec3(position.x, position.x, position.z));
          p.y += 0.05 + (0.15 + 1.1 * aF.x * aF.x) * e * uK - 0.12 * t;
          p.z += (position.z - 0.5) * 0.8 * e; p.x += (aF.y - 0.5) * 1.3 * e;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vA = smoothstep(0.0, 0.12, t) * pow(max(0.0, 1.0 - t / (1.6 + 1.6 * aF.y)), 1.5) * smoothstep(0.3, 1.4, -mv.z);
          gl_PointSize = clamp((0.05 + 0.16 * e * aF.x) * uH * 0.9 / max(0.4, -mv.z), 1.0, 22.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `uniform float uDim; varying float vA;
        void main(){ vec2 q = gl_PointCoord - 0.5; float a = vA * smoothstep(0.5, 0.1, length(q)); if (a < 0.02) discard; gl_FragColor = vec4(vec3(0.27, 0.27, 0.285) * uDim, a * 0.5); }`,
    });
    const p = enfeite(new THREE.Points(g, m));
    p.frustumCulled = false;
    p.visible = false;
    kit.group.add(p);
    return { p, m };
  });
  let vez = 0;
  return {
    // de `a` a `b` (a linha do chão onde ela bate; a largura é a do z), com a força `k`
    sopra(a: THREE.Vector3, b: THREE.Vector3, k: number, atraso: number) {
      const { p, m } = nuvens[vez++ % nuvens.length];
      m.uniforms.uA.value.copy(a);
      m.uniforms.uB.value.copy(b);
      m.uniforms.uK.value = k;
      m.uniforms.u0.value = fxClock.value + atraso;
      p.visible = true;
    },
    anda() {
      for (const { p, m } of nuvens) if (p.visible && fxClock.value - m.uniforms.u0.value > 3.8) p.visible = false;
    },
    para() {
      for (const { p } of nuvens) p.visible = false;
    },
  };
}

// ══ A MESA DELA ══ o canto do sudoeste, no alto (segredo, só arte): onde ela escreve agora. Ela não está. «escrevi», muitas vezes, cada vez mais quebrado, até ser um glifo
type Tr = [number, number][];
// (a mão dela, em traços: 0 a 1 de altura para as letras baixas)
const LETRA: Record<string, { w: number; t: Tr[] }> = {
  e: { w: 0.62, t: [[[0.06, 0.5], [0.52, 0.56], [0.5, 0.86], [0.28, 1], [0.08, 0.78], [0.06, 0.32], [0.26, 0.02], [0.6, 0.18]]] },
  s: { w: 0.55, t: [[[0.48, 0.86], [0.3, 1], [0.1, 0.82], [0.2, 0.58], [0.42, 0.42], [0.44, 0.16], [0.22, 0], [0.02, 0.14]]] },
  c: { w: 0.55, t: [[[0.5, 0.82], [0.3, 1], [0.08, 0.74], [0.06, 0.3], [0.26, 0.02], [0.54, 0.16]]] },
  r: { w: 0.5, t: [[[0.08, 0.98], [0.12, 0.5], [0.1, 0]], [[0.12, 0.6], [0.26, 0.92], [0.48, 0.9]]] },
  v: { w: 0.62, t: [[[0.04, 0.98], [0.28, 0.02], [0.6, 1.02]]] },
  i: { w: 0.28, t: [[[0.12, 0.96], [0.1, 0.24], [0.24, 0.02]], [[0.13, 1.34], [0.15, 1.42]]] },
  í: { w: 0.32, t: [[[0.12, 0.96], [0.1, 0.24], [0.24, 0.02]], [[0.12, 1.24], [0.3, 1.56]]] },
  w: { w: 0.86, t: [[[0.04, 0.98], [0.2, 0.02], [0.42, 0.72], [0.6, 0.02], [0.84, 1.02]]] },
  o: { w: 0.6, t: [[[0.34, 1], [0.08, 0.72], [0.1, 0.22], [0.34, 0], [0.54, 0.3], [0.5, 0.78], [0.3, 1.0]]] },
  t: { w: 0.5, t: [[[0.24, 1.6], [0.2, 0.3], [0.32, 0.02], [0.48, 0.14]], [[0.02, 1.04], [0.46, 1.1]]] },
  b: { w: 0.58, t: [[[0.1, 1.62], [0.08, 0.04], [0.36, 0], [0.54, 0.34], [0.44, 0.76], [0.1, 0.66]]] },
};
const FOLHAS = 12; // (4 × 3 no desenho)
function desenhaFolhas(cv: HTMLCanvasElement) {
  const L = 256;
  [cv.width, cv.height] = [L * 4, L * 3];
  const g = cv.getContext('2d')!;
  const palavra = { pt: 'escrevi', en: 'wrote', es: 'escribí' }[lang()] ?? 'escrevi'; // (a palavra da nota: HISTORIA.md F6, já aprovada; segue o idioma) // i18n-ok (o papel dela, nos três idiomas)
  const r = rng(7770);
  const tinta = '#08080a';
  for (let f = 0; f < FOLHAS; f++) {
    const [ox, oy] = [(f % 4) * L, Math.floor(f / 4) * L];
    const t = f / (FOLHAS - 1); // (0 = a primeira, inteira; 1 = a última)
    g.save();
    g.beginPath();
    g.rect(ox, oy, L, L);
    g.clip();
    const v = 182 - 46 * hs(f, 1);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(ox, oy, L, L);
    for (let i = 0; i < 70; i++) {
      const c = v - 10 + r() * 16;
      g.fillStyle = `rgba(${c},${c},${c},0.5)`;
      g.fillRect(ox + r() * L, oy + r() * L, 8 + r() * 50, 6 + r() * 30);
    }
    // (a dobra ao meio, e a beira gasta)
    g.fillStyle = 'rgba(70,70,74,0.35)';
    g.fillRect(ox, oy + L / 2, L, 2);
    for (let i = 0; i < 26; i++) g.fillRect(ox + (r() < 0.5 ? 0 : L - 5), oy + r() * L, 5, 3 + r() * 9);
    const linhas = f < 10 ? 3 : 2;
    const passo = (L - 24) / linhas;
    g.lineCap = g.lineJoin = 'round';
    for (let q = 0; q < linhas; q++) {
      const te = cl(t * 0.94 + (q / linhas) * 0.09); // (na mesma folha, a de baixo já é pior)
      const y0 = oy + 12 + passo * (q + 0.76);
      if (te > 0.93 || (te > 0.84 && q === linhas - 1)) {
        // a mão já não faz letra: faz o que a Casa escreve
        for (let k = 0; k < (te > 0.93 ? 2 : 1); k++) {
          const [gx, gy] = [ox + L * (te > 0.93 ? 0.29 + 0.42 * k : 0.5) + (r() - 0.5) * 6, y0 - passo * 0.26];
          for (const [a, b] of [[0, 0], [2, 0], [0, 2], [2, 2], [-2, 0], [0, -2]]) drawGlyph(g, glyphsOf('escrever')[0], gx + a, gy + b, passo * 1.02, tinta);
        }
        continue;
      }
      const larg = [...palavra].reduce((s, c) => s + LETRA[c].w + 0.1, 0);
      const e = Math.min((L - 44) / larg, passo * 0.52);
      let x = ox + (L - larg * e) / 2 + (r() - 0.5) * 12;
      const desce = (r() - 0.5) * 0.06 + te * 0.05;
      const [quebra, dura] = [cl((te - 0.2) / 0.6), cl((te - 0.42) / 0.4)]; // (quanto se parte; quanto endireita)
      for (const c of palavra) {
        const G = LETRA[c];
        if (r() < (te - 0.55) * 0.7) {
          // (uma letra que ficou só num ponto)
          g.fillStyle = tinta;
          const d = e * 0.24;
          g.fillRect(x + (G.w * e) / 2 - d / 2, y0 - e * (r() < 0.5 ? 0.1 : 0.9) - d / 2, d, d);
        } else
          for (const s of G.t) {
            const P2 = s.map(([a, b]) => {
              const [ja, jb] = [(r() - 0.5) * 0.3 * te * te, (r() - 0.5) * 0.3 * te * te];
              const gr = (v2: number, n: number) => Math.round(v2 * n) / n;
              const [ra, rb] = [gr(a, 2), gr(b, 2)];
              return [x + ((a + ja) * (1 - dura) + ra * dura) * e, y0 - ((b + jb) * (1 - dura) + rb * dura) * e + (x - ox) * desce] as [number, number];
            });
            g.strokeStyle = tinta;
            g.lineWidth = Math.max(6, e * 0.165);
            g.beginPath();
            g.moveTo(...P2[0]);
            for (let i = 1; i < P2.length; i++) {
              if (r() < quebra * 0.42) g.moveTo(...P2[i]);
              else if (dura > 0.5 || i === P2.length - 1) g.lineTo(...P2[i]);
              else g.quadraticCurveTo(...P2[i], (P2[i][0] + P2[i + 1][0]) / 2, (P2[i][1] + P2[i + 1][1]) / 2);
            }
            g.stroke();
          }
        x += (G.w + 0.1 + (r() - 0.3) * 0.25 * te) * e;
      }
    }
    g.restore();
  }
}
export function mesaS11(kit: Kit, A: ArteS11, S: SalaS11) {
  const TOPO = S.base + 5 * S.andar;
  const [mx, mz] = S.cornija.mesa;
  const { X0, Z1 } = S.caixa;
  const [w, d] = [0.7, 0.38];
  const M = new Malha(7780);
  const t = { k: 0.72, q: 0.014, liso: 0.55, fundo: true };
  // a mesa: três tábuas gastas, a cinta, e quatro pés; um partiu-se, e está em cima de livros
  for (let i = 0; i < 3; i++) M.caixa(mx - w + M.r() * 0.02, TOPO + 0.7, mz - d + (i * 2 * d) / 3 + 0.003, mx + w - M.r() * 0.02, TOPO + 0.755 - M.r() * 0.006, mz - d + ((i + 1) * 2 * d) / 3 - 0.003, { ...t, k: 0.85 + M.r() * 0.2 });
  for (const s of [-1, 1]) M.caixa(mx - w + 0.07, TOPO + 0.6, mz + s * (d - 0.07) - 0.018, mx + w - 0.07, TOPO + 0.7, mz + s * (d - 0.07) + 0.018, t);
  for (const s of [-1, 1]) M.caixa(mx + s * (w - 0.1) - 0.018, TOPO + 0.6, mz - d + 0.08, mx + s * (w - 0.1) + 0.018, TOPO + 0.7, mz + d - 0.08, t);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.caixa(mx + a * 0.6 - 0.035, TOPO + (a > 0 && b < 0 ? 0.2 : 0), mz + b * 0.3 - 0.035, mx + a * 0.6 + 0.035, TOPO + 0.62, mz + b * 0.3 + 0.035, { ...t, k: 0.8, q: 0.01 });
  // (uma travessa entre os pés, onde ela descansa os dela)
  M.caixa(mx - 0.6, TOPO + 0.16, mz + 0.28, mx + 0.6, TOPO + 0.2, mz + 0.32, t);
  const livro = (x: number, y: number, z: number, a: number, b: number, e: number, k: number) => {
    M.caixa(x - a, y, z - b, x + a, y + e, z + b, { k, q: 0.006, liso: 0.8, fundo: true });
    M.caixa(x - a + 0.008, y + 0.008, z - b - 0.002, x + a + 0.004, y + e - 0.008, z + b + 0.002, { k: 2.1, q: 0.001, liso: 0.8 });
  };
  for (const [y, e, a, b, k] of [[0, 0.07, 0.13, 0.17, 0.5], [0.07, 0.05, 0.12, 0.15, 0.75], [0.12, 0.08, 0.12, 0.16, 0.45]]) livro(mx + 0.6, TOPO + y, mz - 0.3, a, b, e, k);
  for (const [x, z, y, e, k] of [[-0.5, 0.2, 0.756, 0.05, 0.5], [-0.49, 0.19, 0.806, 0.06, 0.8], [-0.51, 0.21, 0.866, 0.04, 0.45]]) livro(mx + x, TOPO + y, mz + z, 0.12, 0.15, e, k);
  // o banco, enfiado debaixo da mesa, torto
  const bx = mx - 0.08;
  const bz = mz - 0.24;
  M.caixa(bx - 0.19, TOPO + 0.4, bz - 0.13, bx + 0.17, TOPO + 0.44, bz + 0.13, { ...t, k: 1 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.caixa(bx + a * 0.14 - 0.02, TOPO, bz + b * 0.09 - 0.02, bx + a * 0.14 + 0.02, TOPO + 0.41, bz + b * 0.09 + 0.02, t);
  // a vela gasta até ao fim, na cera dela; o toco de giz
  M.caixa(mx + 0.44, TOPO + 0.754, mz + 0.16, mx + 0.6, TOPO + 0.768, mz + 0.31, { k: 1.9, q: 0.012, liso: 1 });
  M.caixa(mx + 0.49, TOPO + 0.764, mz + 0.205, mx + 0.55, TOPO + 0.8, mz + 0.265, { k: 2.2, q: 0.014, liso: 1 });
  M.caixa(mx + 0.516, TOPO + 0.79, mz + 0.231, mx + 0.524, TOPO + 0.822, mz + 0.239, { k: 0.2, q: 0, liso: 1 });
  M.caixa(mx + 0.16, TOPO + 0.758, mz - 0.29, mx + 0.225, TOPO + 0.78, mz - 0.268, { k: 2.4, q: 0.005, liso: 1 });
  // papéis amassados no chão
  for (const [x, z, s] of [[-0.86, -0.5, 0.055], [0.84, 0.2, 0.05], [0.93, -0.42, 0.045], [-0.78, 0.3, 0.05], [0.25, -0.02, 0.05]]) M.caixa(mx + x - s, TOPO + 0.004, mz + z - s, mx + x + s, TOPO + s * 1.7, mz + z + s, { k: 1.75, q: s * 0.55, liso: 0.7 });
  kit.group.add(enfeite(M.malha(A.pecas)));

  // as folhas: as primeiras na parede do sul, por ordem; as do meio na mesa; as últimas na do oeste e no chão
  const cv = document.createElement('canvas');
  desenhaFolhas(cv);
  let fala = lang();
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  const G = { pos: [] as number[], uv: [] as number[], cor: [] as number[] };
  const folha = (i: number, c: THREE.Vector3, nn: THREE.Vector3, cima: THREE.Vector3, l: number, giro: number, curva = 0.02) => {
    const lado = cima.clone().cross(nn).normalize();
    const [s, co] = [Math.sin(giro), Math.cos(giro)];
    const [u, v] = [lado.clone().multiplyScalar(co).addScaledVector(cima, s), cima.clone().multiplyScalar(co).addScaledVector(lado, -s)];
    const N = 4;
    const h = l * 1.0;
    const em = (a: number, b: number) => c.clone().addScaledVector(u, (a - 0.5) * l).addScaledVector(v, (b - 0.5) * h).addScaledVector(nn, 0.006 + curva * ((a - 0.5) ** 2 * 1.6 + Math.max(0, 0.4 - b) ** 2 * 5 * hs(i, 8)));
    const [ox, oy] = [(i % 4) / 4, 1 - Math.floor(i / 4) / 3];
    for (let a = 0; a < N; a++)
      for (let b = 0; b < N; b++) {
        const q = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(([x, y]) => [x / N, y / N]);
        for (const k of [0, 1, 2, 0, 2, 3]) {
          const p = em(q[k][0], q[k][1]);
          G.pos.push(p.x, p.y, p.z);
          // (a luz vem de cima e de longe: o pé de cada uma, que se enrola, fica na sombra)
          const c2 = (nn.y > 0.5 ? 1 : 0.8 + 0.2 * q[k][1] - (q[k][1] < 0.1 ? 0.16 * hs(i, 8) : 0)) * (0.86 + 0.14 * hs(i, 31)) * (nn.x > 0.5 ? 0.86 : 1);
          G.cor.push(c2, c2, c2);
          G.uv.push(ox + (0.01 + q[k][0] * 0.98) / 4, oy - (1 - (0.01 + q[k][1] * 0.98)) / 3);
        }
      }
  };
  const [ns, no, nc] = [V(0, 0, -1), V(1, 0, 0), V(0, 1, 0)];
  const cy = V(0, 1, 0);
  const zs = Z1 - 0.075;
  const xo = X0 + 0.085;
  // (a do sul lê-se da esquerda de quem olha, que é o leste)
  const LS = [[0, -5.62, 1.72], [1, -6.1, 1.66], [2, -6.6, 1.75], [3, -7.08, 1.63], [4, -5.8, 1.2], [5, -6.3, 1.14], [6, -6.82, 1.22]];
  for (const [i, x, y] of LS) folha(i, V(x, TOPO + y, zs), ns, cy, 0.42, (hs(i, 21) - 0.5) * 0.16);
  for (const [i, z, y] of [[8, -0.42, 1.55], [9, -0.94, 1.66], [10, -1.45, 1.5], [11, -1.2, 1.06]]) folha(i, V(xo, TOPO + y, z), no, cy, 0.42, (hs(i, 22) - 0.5) * 0.24);
  const sn = V(0, 0, 1); // (as da mesa leem-se do lado do banco)
  folha(7, V(mx - 0.02, TOPO + 0.757, mz - 0.13), nc, sn, 0.36, 0.1, 0.006);
  folha(5, V(mx + 0.3, TOPO + 0.756, mz + 0.0), nc, sn, 0.34, -0.35, 0.006);
  folha(9, V(mx - 0.28, TOPO + 0.7565, mz + 0.08), nc, sn, 0.34, 0.5, 0.006);
  folha(10, V(mx + 1.05, TOPO + 0.006, mz + 0.42), nc, sn, 0.36, 0.7, 0.01);
  folha(11, V(mx - 0.72, TOPO + 0.006, mz - 0.78), nc, sn, 0.36, -0.5, 0.01);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(G.cor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2));
  const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide, color: 0x9c9ca0 });
  const papeis = enfeite(new THREE.Mesh(g, emCinza(mat)));
  papeis.onBeforeRender = () => {
    mat.color.setScalar(0.62 * fxDim.value);
    if (lang() === fala) return;
    fala = lang();
    desenhaFolhas(cv);
    tex.needsUpdate = true;
  };
  kit.group.add(papeis);
}

// ══ VISTA DE FORA ══ pela porta da s12 ou da s10, o que é alto (o castelo, a grade, a corrente) quase nunca cabe na janela da porta, e `pelaPorta` não o corta: tem mais de 7 m.
// Aqui corta-se pela altura; e as placas dos dados de luz do aro da porta, de costas, também. (Pela camada: o `visible` é de quem os mexe)
export function deForaS11(kit: Kit, S: SalaS11, portas: { eixo: 'x' | 'z'; c: number; y: number }[]) {
  const F = 0.05;
  const altos: { o: THREE.Object3D; c: THREE.Box3 }[] = [];
  const placas: { o: THREE.Object3D; p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  kit.group.traverse((q) => {
    const o = q as THREE.Mesh;
    if (!o.isMesh || Array.isArray(o.material)) return;
    const m = volta.clone().multiply(o.matrixWorld);
    const { position: pos, normal: nor } = o.geometry.attributes;
    if (o.material.type === 'MeshBasicMaterial' && o.material.side === THREE.FrontSide && nor && pos.count <= 6) placas.push({ o, p: V(0, 0, 0).fromBufferAttribute(pos, 0).applyMatrix4(m), n: V(0, 0, 0).fromBufferAttribute(nor, 0).transformDirection(m) });
    if (o.parent !== kit.group || (o as unknown as THREE.InstancedMesh).isInstancedMesh) return;
    const c = (o.userData.corte as THREE.Box3 | undefined) ?? new THREE.Box3().setFromBufferAttribute(pos as THREE.BufferAttribute).applyMatrix4(m);
    if (c.min.y > S.base - 0.2) altos.push({ o, c });
  });
  const poe = (o: THREE.Object3D, ve: boolean) => (ve ? o.layers.enable(0) : o.layers.disable(0));
  return (olho: THREE.Vector3, dentro: boolean) => {
    const P = dentro ? undefined : portas.find((q) => olho[q.eixo] - q.c > 0.6);
    for (const { o, c } of altos) {
      let ve = true;
      if (P) {
        const longe = olho[P.eixo] - P.c;
        const k = (P.y + DH + DW + F - olho.y) / longe; // (quanto se sobe, por metro para dentro, no alto da janela)
        ve = olho.y + Math.max(k * (olho[P.eixo] - c.max[P.eixo]), k * (olho[P.eixo] - c.min[P.eixo])) > c.min.y - F;
      }
      poe(o, ve);
    }
    for (const { o, p, n } of placas) poe(o, (olho.x - p.x) * n.x + (olho.y - p.y) * n.y + (olho.z - p.z) * n.z > -0.03);
  };
}
