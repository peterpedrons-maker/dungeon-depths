// CAPÍTULO 6 · SALA 15 · VINTE PASSOS · A ARTE (docs/cap6/arte.md). A última: vinte e três metros de escrita, e uma porta de sete pedras soltas.
// O que manda no olho: a PORTA é a única coisa clara (pedra clara, a letra é um sulco escuro: o contrário da parede, onde a pedra é escura e a letra é cal); a parede é funda e só se
// lê de perto; no alto, o CORTE da s1 deita uma lâmina de luz de cima a baixo na parede do oeste, e é ela que alarga no fim. A pedra e a luz são as do capítulo (c6arte.ts).
// Nada daqui muda a regra: posições, vergas, letras, alvos e colisão são da sala (c6vintepassos.ts).
const CAP7 = false as boolean; // (até o capítulo 7 entrar)
import * as THREE from 'three';
import { crispGlyphMips } from '../glyphtex';
import { glyphStrip, pxTex, rng } from '../fundo';
import { fxDim } from '../fx';
import type { Inscription } from '../inscription';
import type { Kit } from '../kit';
import { emCinza, enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';
import { FIADA } from './c6parede';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);
const suave = (u: number) => u * u * (3 - 2 * u);
interface ArcoS15 { eixo: string; c: number; de: number; ate: number; meio: number; vao: number[]; pe: number }
export interface SalaS15 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { x: number }; saida: { x: number } };
  patamar: { rect: number[]; y: number; degraus: { x0: number; x1: number; n: number; fundo: number } };
  escada: { sul: { x0: number; z: number; n: number; piso: number }; canto: { x: number; y: number }; leste: { z0: number; x: number; n: number; piso: number }; alto: { z: number; y: number }; espelho: number; parapeito: number };
  arcos: { d1: ArcoS15; d2: ArcoS15; longe: ArcoS15 };
  arco: { alto: number; verga: number; grosso: number };
  muro: { z: number[]; topo: number; vao: number[]; h: number };
  pedras: { larg: number; alto: number; x: number; y: number[]; fundo: number; conf: number };
  estela: { x: number; z: number; larg: number; alto: number; grosso: number };
  altar: { x0: number; z: number; w: number; d: number; h: number };
  fresta: { z: number[]; y: number[]; corte: number[]; peitoril: number };
}

// ══ A LUZ DA SALA ══ `luz15` é a mesma para a pedra e para a parede escrita: a lâmina que entra pelo corte da s1 (alarga com uFe) e a que entra pela porta do norte (uPo)
export function comecaS15(S: SalaS15) {
  const { X0, X1, Z0 } = S.caixa;
  const U = new Luz6(10);
  const uFe = { value: 0 };
  const uPo = { value: 0 };
  const F = S.fresta;
  const al = S.altar;
  U.mais = { uFe, uPo };
  const LUZ = /* glsl */ `
    uniform float uFe; uniform float uPo;
    float faixa15(float v, float a, float b, float p){ return smoothstep(a - p, a + p, v) * (1.0 - smoothstep(b - p, b + p, v)); }
    float luz15(vec3 P, vec3 N){
      float r = 0.0;
      { // o corte: a luz vem da s1, por cima e do leste
        vec3 d = vec3(${n3(X1 + 9)}, 20.1, -13.0) - P;
        vec3 Q = P + d * ((${n3(X1)} - P.x) / d.x);
        float f = faixa15(Q.z, mix(${n3(F.corte[0])}, ${n3(F.z[0])}, uFe), mix(${n3(F.corte[1])}, ${n3(F.z[1])}, uFe), 0.05) * faixa15(Q.y, mix(${n3(F.peitoril)}, ${n3(F.y[0])}, uFe), ${n3(F.y[1])}, 0.12);
        r += f * max(dot(N, normalize(d)), 0.0) * 1.5;
      }
      if (uPo > 0.001 && P.z > ${n3(Z0 + 0.01)}) { // a porta do norte: atravessa o chão até ao altar
        vec3 d = vec3(6.95, 2.2, ${n3(Z0 - 1.4)}) - P;
        vec3 Q = P + d * ((${n3(Z0)} - P.z) / d.z);
        float f = faixa15(Q.x, ${n3(S.mundo.saida.x - 0.95)}, ${n3(S.mundo.saida.x + 0.95)}, 0.06) * (1.0 - smoothstep(2.2, 2.6, Q.y));
        // (a sombra do altar, atrás dele)
        vec3 i0 = (vec3(${n3(al.x0)}, 0.0, ${n3(al.z - al.w / 2)}) - P) / d, i1 = (vec3(${n3(al.x0 + al.d)}, ${n3(al.h + 0.1)}, ${n3(al.z + al.w / 2)}) - P) / d;
        vec3 a = min(i0, i1), b = max(i0, i1);
        float e = max(max(a.x, a.y), a.z), s = min(min(b.x, b.y), b.z);
        if (s > e && s > 0.02 && e > 0.004) f *= 0.12;
        r += uPo * f * (P.x < ${n3(X0 + 0.6)} ? 0.22 : 1.0) * (0.75 + 1.1 * max(dot(N, normalize(d)), 0.0)) * (P.z < ${n3(S.muro.z[0])} ? 1.0 : 0.0) * mix(1.5, 1.0, smoothstep(1.0, 9.0, length(P - vec3(${n3(S.mundo.saida.x)}, 0.0, ${n3(Z0)}))));
      }
      return r;
    }`;
  U.pars = LUZ;
  // (o que a escrita dá à pedra em volta: o chão ao pé das paredes escritas)
  U.extra = `ex6 += luz15(P6, N6) + 0.3 * max(N6.y, 0.0) * (exp(-max(P6.x - ${n3(X0)}, 0.0) * 0.55) + (P6.z < ${n3(S.muro.z[0])} ? exp(-(P6.z - ${n3(Z0)}) * 0.55) : 0.0));`; // i18n-ok
  const b = { luz: 0, alto: [9, 24] as [number, number] };
  return {
    U,
    uFe,
    uPo,
    perto: { pars: LUZ, uniforms: { uFe, uPo }, porta: new THREE.Vector4(S.mundo.entrada.x, S.patamar.y, 1.05, 2.75) },
    rocha: pedra6(U, { ...b, tom: 0.7, amb: 0.05 }),
    clara: pedra6(U, { ...b, tom: 1, amb: 0.09 }),
    parede: pedra6(U, { ...b, geo: true, tom: 0.9, amb: 0.1, veios: { v: new THREE.Vector2(-9, -8), k: 0.35, raro: 0.6 } }),
    pecas: pedra6(U, { ...b, geo: true, tom: 1.1, amb: 0.19 }),
    teto: pedra6(U, { luz: 0, geo: true, tom: 0.8, amb: 0.34, alto: [900, 999] }),
    chao: pedra6(U, { ...b, lajes: [1.35, 1.1], tom: 0.9, amb: 0.055 }),
    ferro: pedra6(U, { ...b, geo: true, tom: 0.62, liso: 0.8, amb: 0.1 }),
    fundo: pedra6(U, { ...b, tom: 0.16, liso: 0.9, amb: 0.05 }), // (o ferro da porta: o mais escuro, atrás das pedras)
    tipo: pedra6(U, { ...b, geo: true, tom: 1.75, liso: 0.9, amb: 1.05, teto: 0.41, relevo: 0.05, extra: 'if (abs(N6.x) > 0.6) alb6 *= 0.4;' }), // as sete pedras
    altar: pedra6(U, { ...b, tom: 1.5, liso: 0.95, amb: 0.5, teto: 0.42 }),
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS15 = ReturnType<typeof comecaS15>;

// ── peças ──
// fiadas de altura certa (as mesmas da parede escrita), em blocos compridos; `ate(a)` = até que altura há pedra
function cantaria(M: Malha, em: Em, a0: number, a1: number, h0: number, h1: number, o: { larg?: number; sai?: number; k?: number; tem?: (a0: number, a1: number, h0: number, h1: number) => boolean } = {}) {
  for (let h = h0, i = 0; h < h1 - 0.02; i++) {
    const t = Math.min(h1, (Math.floor(h / FIADA + 1e-3) + 1) * FIADA);
    let a = a0;
    while (a < a1 - 0.01) {
      const w = (o.larg ?? 1.6) * (0.55 + M.r() * 0.9);
      const b = a1 - a - w < 0.5 ? a1 : a + w;
      if (!o.tem || o.tem(a, b, h, t)) M.ret(a, b, h, t, -0.02, 0.012 + M.r() * (o.sai ?? 0.03), em, { k: (o.k ?? 1) * (0.84 + M.r() * 0.3), q: 0.022, lascas: 0.22 });
      a = b;
    }
    h = t;
  }
}
// um degrau: o piso claro, com a beira gasta, e o espelho na sombra
function degrau(M: Malha, x0: number, x1: number, z0: number, z1: number, y0: number, y: number, frente: '-x' | 'x' | '-z' | 'z') {
  const s = 0.018;
  const [a, b, c, d] = [x0 - (frente === '-x' ? s : 0), x1 + (frente === 'x' ? s : 0), z0 - (frente === '-z' ? s : 0), z1 + (frente === 'z' ? s : 0)];
  M.caixa(a, y - 0.055, c, b, y + 0.012 - M.r() * 0.006, d, { k: 1.12 + M.r() * 0.2, q: 0.017, fundo: true });
  if (y - 0.055 > y0 + 0.02) M.caixa(x0 + 0.004, y0, z0 + 0.004, x1 - 0.004, y - 0.052, z1 - 0.004, { k: 0.62 + M.r() * 0.14, q: 0.008 });
}
// uma barra de ferro de `a` a `b`
function barra(M: Malha, a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, k = 1) {
  const u = b.clone().sub(a).normalize();
  const l = V(-u.z, 0, u.x).normalize().multiplyScalar(w / 2);
  const c = V(0, h / 2, 0);
  const P = (p: THREE.Vector3, i: number, j: number) => p.clone().addScaledVector(l, i).addScaledVector(c, j);
  for (const [i, j, i2, j2, n, kk] of [[-1, 1, 1, 1, V(0, 1, 0), 1.9], [-1, -1, 1, -1, V(0, -1, 0), 0.5], [1, -1, 1, 1, l, 1], [-1, -1, -1, 1, l.clone().negate(), 1]] as [number, number, number, number, THREE.Vector3, number][])
    M.face([P(a, i, j), P(b, i, j), P(b, i2, j2), P(a, i2, j2)], n, k * kk, [[0, 0], [1, 0], [1, 0.1], [0, 0.1]], 1);
  for (const [p, n] of [[a, u.clone().negate()], [b, u]] as const) M.face([P(p, -1, -1), P(p, 1, -1), P(p, 1, 1), P(p, -1, 1)], n, k, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], 1);
}
const pau = (M: Malha, x: number, z: number, y0: number, y1: number, r: number, k = 1) => M.caixa(x - r, y0, z - r, x + r, y1, z + r, { k, q: r * 0.4, liso: 1 });

// ══ A CAIXA ══ (depois do `kit.bake()`)
export function caixaS15(kit: Kit, A: ArteS15, S: SalaS15) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const PY = S.patamar.y;
  const E = S.escada;
  const F = S.fresta;
  const [mz0, mz1] = S.muro.z;
  const [vx0, vx1] = S.muro.vao;
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);

  // AS DUAS PAREDES QUE NINGUÉM ESCREVEU: a rocha do capítulo, em folhas altas
  const M = new Malha(9110);
  const ex = S.mundo.entrada.x;
  const o = { larg: 1.25, alt: 5, sai: 0.05 };
  paredeDeFolhas(M, sul, X0, X1, 0, H, { ...o, tem: fora6([[ex - 1.7, 0, ex + 1.7, PY + 3.6], [E.sul.x0, 0, X1, 2]]) });
  paredeDeFolhas(M, leste, Z0, F.z[0] - 0.02, 0, H, o);
  paredeDeFolhas(M, leste, F.z[1] + 0.02, Z1, 0, H, o);
  paredeDeFolhas(M, leste, F.z[0], F.z[1], 0, F.y[0], { ...o, larg: 0.9 });
  paredeDeFolhas(M, leste, F.z[0], F.z[1], F.y[1], H, { ...o, larg: 0.9 });
  const sx = S.mundo.saida.x;
  paredeDeFolhas(M, norte, sx - 1.4, sx + 1.4, 0, 4 * FIADA, { larg: 0.5, alt: 1.6, sai: 0.02, tem: fora6([[sx - 1.36, 0, sx + 1.36, 2.98]]) });
  kit.group.add(M.malha(A.parede));

  // O TETO: lajes largas, uma a uma; fecha a sala, tão longe que quase não se vê
  const K = new Malha(9115);
  for (let x = X0; x < X1 - 0.1; x += (X1 - X0) / 5) for (let z = Z0; z < Z1 - 0.1; z += (Z1 - Z0) / 6) K.ret(x, x + (X1 - X0) / 5, z, z + (Z1 - Z0) / 6, -0.02, 0.03 + K.r() * 0.1, (a, h, d) => V(a, H - d, h), { k: 0.75 + K.r() * 0.5, q: 0.05, lascas: 0.4 });
  kit.group.add(enfeite(K.malha(A.teto)));

  const P = new Malha(9111);
  // O MURO: a mesma altura de fileira da parede, sem escrita; e uma capa de lajes por cima
  const sulM: Em = (a, h, d) => V(a, h, mz1 + d * 0.3); // (raso: a estela, as marcas e a porta estão rentes a ele)
  const [ET, PC] = [S.estela, S.pedras];
  cantaria(P, sulM, X0, vx0 - 0.14, 0, S.muro.topo - 0.16, { larg: 1.9, k: 0.8, tem: fora6([[ET.x - ET.larg / 2 + 0.3, 0, ET.x + ET.larg / 2 - 0.3, 0.7]]) });
  cantaria(P, sulM, vx1 + 0.14, PC.conf - 0.24, 0, S.muro.topo - 0.16, { larg: 2, k: 0.8 });
  cantaria(P, sulM, PC.conf + 0.24, X1, 0, S.muro.topo - 0.16, { larg: 1.9, k: 0.8 });
  for (const [y0, y1] of [[0, PC.y[1] - 0.3], [PC.y[1] + 0.3, PC.y[0] - 0.3], [PC.y[0] + 0.3, S.muro.topo - 0.16]]) P.ret(PC.conf - 0.24, PC.conf + 0.24, y0, y1, -0.02, 0.05, sulM, { k: 0.8, q: 0.02 });
  for (let x = X0; x < X1 - 0.01; ) {
    const t = X1 - x < 1.9 ? X1 : x + 1.1 + P.r() * 0.8;
    P.caixa(x + 0.004, S.muro.topo - 0.17, mz0 - 0.03, t - 0.004, S.muro.topo + 0.012, mz1 + 0.05, { k: 1.05 + P.r() * 0.25, q: 0.03, fundo: true });
    x = t;
  }
  // a moldura da porta: duas ombreiras e um lintel, de pedra inteira
  const HP = S.muro.h;
  for (const [a, b] of [[vx0 - 0.15, vx0], [vx1, vx1 + 0.15]]) for (const [y0, y1] of [[0, 1.02], [1.02, 2.1], [2.1, HP]]) P.caixa(a, y0 + 0.003, mz1 - 0.02, b, y1 - 0.003, mz1 + 0.115, { k: 1.1 + P.r() * 0.12, q: 0.022 });
  P.caixa(vx0 - 0.22, HP, mz1 - 0.02, vx1 + 0.22, HP + 0.24, mz1 + 0.135, { k: 1.2, q: 0.03, fundo: true });
  P.caixa(vx0 - 0.27, HP + 0.22, mz1 - 0.02, vx1 + 0.27, HP + 0.3, mz1 + 0.17, { k: 1.35, q: 0.02, fundo: true });
  P.caixa(vx0, -0.05, mz0, vx1, 0.012, mz1 + 0.16, { k: 0.9, q: 0.01 }); // a soleira

  // A ESTELA: uma laje de pé num pé de pedra, a cabeça lascada
  P.caixa(ET.x - ET.larg / 2 - 0.09, 0, ET.z - ET.grosso - 0.02, ET.x + ET.larg / 2 + 0.09, 0.14, ET.z + 0.075, { k: 1, q: 0.025 });
  for (const s of [-1, 1]) P.caixa(ET.x + s * (ET.larg / 2) - (s > 0 ? 0.05 : 0.02), 0.13, ET.z - ET.grosso, ET.x + s * (ET.larg / 2) + (s > 0 ? 0.02 : 0.05), ET.alto, ET.z + 0.018, { k: 1.05, q: 0.02 });
  for (let x = ET.x - ET.larg / 2; x < ET.x + ET.larg / 2 - 0.01; ) {
    const t = Math.min(ET.x + ET.larg / 2, x + 0.4 + P.r() * 0.6);
    P.bloco([[x, ET.alto - 0.05], [t, ET.alto - 0.05], [t, ET.alto + 0.02 + P.r() * 0.05], [x, ET.alto + 0.02 + P.r() * 0.05]], -ET.grosso, 0.02, (a, h, d) => V(a, h, ET.z + d), { k: 1.2, q: 0.018 });
    x = t;
  }

  // O PATAMAR, os degraus que descem para a porta, e as duas pedras à beira
  const D = S.patamar.degraus;
  cantaria(P, (a, h, d) => V(a, h, pz0 - d * 0.6), px0, D.x0, 0, PY - 0.06, { k: 0.8 });
  cantaria(P, (a, h, d) => V(a, h, pz0 - d * 0.6), D.x1, px1, 0, PY - 0.06, { k: 0.8 });
  cantaria(P, (a, h, d) => V(px0 - d * 0.6, h, a), pz0, S.arcos.longe.vao[0] - 0.2, 0, PY - 0.06, { k: 0.75 });
  for (const [x0, z0, x1, z1] of [[px0 - 0.03, pz0 - 0.02, px1, pz0 + 0.03], [px0 - 0.03, pz0, px0 + 0.03, pz1]]) P.caixa(x0, PY - 0.12, z0, x1, PY + 0.011, z1, { k: 1.25, q: 0.012 });
  for (let k = 0; k < D.n; k++) {
    const z = pz0 - k * D.fundo;
    degrau(P, D.x0, D.x1, z - D.fundo, z, 0, PY * (1 - (k + 1) / (D.n + 1)), '-z');
  }
  for (const [a, b] of [[px0, D.x0], [D.x1, px1 + 0.1]]) {
    P.caixa(a - 0.01, PY - 0.02, pz0 - 0.112, b + 0.01, PY + 0.8, pz0 + 0.012, { k: 0.95, q: 0.03 });
    P.caixa(a - 0.035, PY + 0.8, pz0 - 0.135, b + 0.035, PY + 0.915, pz0 + 0.035, { k: 1.25, q: 0.025, fundo: true });
  }

  // A ESCADA: um maciço de cantaria com os degraus em cima
  const sulY = (x: number) => PY + E.espelho * Math.max(0, Math.min(E.sul.n, Math.floor((x - E.sul.x0) / E.sul.piso + 1e-6) + 1));
  const lesY = (z: number) => E.canto.y + E.espelho * Math.max(0, Math.min(E.leste.n, Math.floor((E.leste.z0 - z) / E.leste.piso + 1e-6) + 1));
  const base = (y: number) => Math.floor((y - 0.06) / FIADA + 1e-6) * FIADA; // (a junta por baixo do degrau)
  degrau(P, px1, E.sul.x0, E.sul.z, Z1, base(PY), PY, '-x');
  for (let k = 0; k < E.sul.n - 1; k++) {
    const x = E.sul.x0 + k * E.sul.piso;
    degrau(P, x, x + E.sul.piso, E.sul.z, Z1, base(sulY(x + 0.01)), sulY(x + 0.01), '-x');
  }
  degrau(P, E.canto.x - E.sul.piso, X1, E.leste.z0, Z1, base(E.canto.y), E.canto.y, '-x');
  for (let k = 0; k < E.leste.n; k++) {
    const z = E.leste.z0 - k * E.leste.piso;
    const y = lesY(z - 0.01);
    degrau(P, E.leste.x, X1, k === E.leste.n - 1 ? E.alto.z : z - E.leste.piso, z, base(y), y, 'z');
  }
  const cheio = (y: (a: number) => number) => (a0: number, a1: number, _h0: number, h1: number) => Math.min(y(a0 + 0.02), y(a1 - 0.02)) - 0.055 >= h1 - 1e-3;
  const flanco = (em: Em, a0: number, a1: number, y: (a: number) => number) => {
    // (fiada por fiada, só até onde há degrau por cima)
    const tem = cheio(y);
    for (let r = 0; r < 6; r++) {
      const [h0, h1] = [r * FIADA, (r + 1) * FIADA];
      let [p, q] = [a0, a1];
      while (p < a1 && y(p + 0.02) - 0.055 < h1) p += 0.05;
      while (q > p && y(q - 0.02) - 0.055 < h1) q -= 0.05;
      if (q - p > 0.3) cantaria(P, (a, h, d) => em(a, h, d * 0.7), p, q, h0, h1, { larg: 1.7, k: 0.82, tem });
    }
  };
  flanco((a, h, d) => V(a, h, E.sul.z - d), px1, E.leste.x, sulY);
  flanco((a, h, d) => V(E.leste.x - d, h, -a), -E.leste.z0, -E.alto.z, (a) => lesY(-a));
  flanco((a, h, d) => V(a, h, E.alto.z - d), E.leste.x, X1, () => E.alto.y);

  // OS ARCOS: a verga é da sala; aqui, a capa por cima dela, a peça que a prende à parede e, no entaipado, as pedras metidas à força no vão
  const { alto: AL, verga: VE, grosso: G } = S.arco;
  for (const a of [S.arcos.d1, S.arcos.d2, S.arcos.longe]) {
    const y = a.pe + AL + VE;
    const g = G / 2 + 0.045;
    if (a.eixo === 'x') P.caixa(a.c - g, y - 0.01, a.de - 0.05, a.c + g, y + 0.1, a.ate, { k: 1.25, q: 0.025, fundo: true });
    else P.caixa(a.de - 0.05, y - 0.01, a.c - g, a.ate, y + 0.1, a.c + g, { k: 1.25, q: 0.025, fundo: true });
  }
  {
    const a = S.arcos.longe;
    const alto = a.pe + AL;
    for (const s of [1, -1]) {
      const face: Em = (z, h, d) => V(a.c + s * (G / 2 + d), h, z);
      const pe = s > 0 ? a.pe : 0;
      // o que havia: a ombreira de um lado (do outro é a parede), e a verga
      for (let y = pe; y < alto - 0.02; ) {
        const t = alto - y < 0.75 ? alto : y + 0.55 + P.r() * 0.1;
        P.ret(a.vao[0] - 0.24, a.vao[0], y, t, -0.02, 0.05, face, { k: 1.25, q: 0.02 });
        y = t;
      }
      if (s > 0) for (let y = pe; y < alto; y += 0.8) P.ret(a.de, a.vao[0] - 0.24, y, Math.min(alto, y + 0.8), -0.02, 0.02, face, { k: 0.8, q: 0.02 });
      // o que a tapou: pedra de todo o tamanho, sem fiada, com as juntas à vista; e cada uma com a sua fundura
      const r = P.r;
      for (let y = pe; y < alto - 0.01; ) {
        const h = Math.min(alto - y, alto - y < 0.42 ? 9 : 0.2 + r() * 0.2);
        for (let z = a.vao[0]; z < a.ate - 0.01; ) {
          const w = a.ate - z < 0.5 ? a.ate - z : 0.2 + r() * 0.36;
          const j = () => 0.008 + r() * 0.022;
          P.bloco([[z + j(), y + j()], [z + w - j(), y + j()], [z + w - j(), y + h - j()], [z + j(), y + h - j()]], -0.03, 0.004 + r() * 0.04, face, { k: 0.55 + r() * 0.5, q: 0.03, lascas: 0.5 });
          z += w;
        }
        y += h;
      }
    }
    // o que sobrou, no chão da laje, ao pé dela
    lascas(P, (z, h, d) => V(a.c + G / 2 + 0.03 + d, a.pe + h, z), -2.3, 2, 9113, { alt: 0.4, k: 1 });
  }
  kit.group.add(enfeite(P.malha(A.pecas)));

  // O FERRO: os pés finos dos arcos, com o seu colar, e a GUARDA: um corrimão só, do 1º arco ao alto, em varões
  const R = new Malha(9112);
  const pe = (x: number, z: number, y0: number, y1: number) => {
    pau(R, x, z, y0, y1, 0.052);
    for (const [y, h, w] of [[y0, 0.05, 0.1], [y1 - 0.07, 0.07, 0.085], [y1 - 0.2, 0.03, 0.068]]) R.caixa(x - w, y, z - w, x + w, y + h, z + w, { k: 1.5, q: 0.012, liso: 1, fundo: true });
  };
  const [d1, d2] = [S.arcos.d1, S.arcos.d2];
  pe(d1.c, d1.vao[0] - 0.1, 0, d1.pe + AL);
  pe(d2.vao[0] - 0.08, d2.c, 0, d2.pe + AL);
  const [zS, xL, zA] = [E.sul.z - 0.08, E.leste.x - 0.08, E.alto.z - 0.08];
  const h = E.parapeito - 0.03;
  // (a linha dos corrimões: a dos meios dos degraus)
  const naSul = (x: number) => Math.min(E.canto.y, PY + (E.espelho / E.sul.piso) * Math.max(0, x - E.sul.x0 + E.sul.piso / 2));
  const naLes = (z: number) => Math.min(E.alto.y, E.canto.y + (E.espelho / E.leste.piso) * Math.max(0, E.leste.z0 - z + E.leste.piso / 2));
  const xa = E.sul.x0 - E.sul.piso / 2;
  const xb = xa + ((E.canto.y - PY) / E.espelho) * E.sul.piso;
  const zb = E.leste.z0 + E.leste.piso / 2 - ((E.alto.y - E.canto.y) / E.espelho) * E.leste.piso;
  const linha = [V(px1 + 0.16, PY, zS), V(xa, PY, zS), V(Math.min(xb, xL), naSul(Math.min(xb, xL)), zS), V(xL, E.canto.y, zS), V(xL, E.canto.y, E.leste.z0 + E.leste.piso / 2), V(xL, E.alto.y, zb), V(xL, E.alto.y, zA), V(X1, E.alto.y, zA)];
  for (let i = 0; i < linha.length - 1; i++) if (linha[i].distanceTo(linha[i + 1]) > 0.02) barra(R, linha[i].clone().setY(linha[i].y + h), linha[i + 1].clone().setY(linha[i + 1].y + h), 0.042, 0.032, 1.5);
  // (os varões: um por degrau e meio, finos; e os três cantos, mais grossos, com a cabeça)
  for (let x = px1 + 0.5; x < xL - 0.2; x += 0.45) pau(R, x, zS, sulY(x) - 0.02, naSul(x) + h, 0.013);
  for (let z = zS - 0.95; z > zA + 0.4; z -= 0.95) pau(R, xL, z, lesY(z) - 0.02, naLes(z) + h, 0.01); // (mais raros: é daqui que se lê a porta)
  for (let x = xL + 0.45; x < X1; x += 0.45) pau(R, x, zA, E.alto.y - 0.02, E.alto.y + h, 0.013);
  for (const [x, z, y] of [[px1 + 0.16, zS, PY], [xL, zS, E.canto.y], [xL, zA, E.alto.y]]) {
    pau(R, x, z, y - 0.3, y + h + 0.05, 0.034, 1.2);
    R.caixa(x - 0.05, y + h + 0.04, z - 0.05, x + 0.05, y + h + 0.12, z + 0.05, { k: 2, q: 0.025, liso: 1, fundo: true });
  }
  kit.group.add(enfeite(R.malha(A.ferro)));

  // o pó, só onde há luz: na lâmina do corte
  const rg = rng(9114);
  kit.group.add(graos(Array.from({ length: 60 }, () => { const u = rg(); return V(X1 - u * 14.4, 19 - u * 5 + (rg() - 0.5) * 6, -13.5 - u * 0.8 + (rg() - 0.5) * (0.5 + u)); }), 0xe4e6ea, 0.7));
}

// ══ A LÂMINA DE LUZ no ar, do corte à parede do oeste: folhas finas, que se abrem com a fresta (um desenho)
export function laminaS15(kit: Kit, A: ArteS15, S: SalaS15) {
  const { X0, X1 } = S.caixa;
  const F = S.fresta;
  const Sx = X1 + 9;
  const pos: number[] = [];
  const uv: number[] = [];
  const N = 5;
  for (let i = 0; i < N; i++) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) (pos.push(u, v, (i + 0.5) / N), uv.push(u, v));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { uFe: A.uFe, uDim: fxDim },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uFe; varying vec2 vU; varying vec3 vP; void main(){
        vU = uv;
        float z = mix(mix(${n3(F.corte[0])}, ${n3(F.z[0])}, uFe), mix(${n3(F.corte[1])}, ${n3(F.z[1])}, uFe), position.z);
        float y = mix(mix(${n3(F.peitoril)}, ${n3(F.y[0])}, uFe), ${n3(F.y[1])}, position.y);
        vec3 S = vec3(${n3(Sx)}, 20.1, -13.0), Q = vec3(${n3(X1 - 0.02)}, y, z);
        vec3 p = S + (Q - S) * mix(1.0, ${n3((Sx - X0 - 0.45) / (Sx - X1 + 0.02))}, position.x);
        vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uDim; uniform float uFe; varying vec2 vU; varying vec3 vP;
        void main(){ float b = smoothstep(0.0, 0.12, vU.y) * smoothstep(1.0, 0.88, vU.y);
          float r = 0.75 + 0.25 * sin(vP.y * 2.3 + vP.x * 0.7) * sin(vP.x * 0.9 - 1.0);
          float a = b * r * mix(0.013, 0.004, vU.x) * (1.0 + 0.5 * uFe);
          gl_FragColor = vec4(vec3(a, a, a * 1.04) * uDim, 1.0); }`,
    }),
  );
  m.frustumCulled = false;
  kit.group.add(enfeite(m));
}

// uma palavra que se pode apagar de verdade (0 = só o sulco, sem luz nenhuma)
export function apagavel(m: THREE.Material) {
  const u = { value: 1 };
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    sh.uniforms.uApaga = u;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uApaga;').replace('#include <opaque_fragment>', 'outgoingLight *= uApaga;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `${chave.call(m)}|apaga15`;
  m.needsUpdate = true;
  return u;
}

// ══ AS PEDRAS DA PORTA ══ como os tipos de quem compõe uma página: um bloco claro, de quinas gastas, e a letra um sulco largo e escuro
export const geoTipo = (larg: number, alto: number, fundo: number, seed: number) => {
  const M = new Malha(9130 + seed);
  M.caixa(-larg / 2, -alto / 2, 0, larg / 2, alto / 2, fundo, { k: 0.95 + M.r() * 0.12, q: 0.032, liso: 0.6, fundo: true });
  return M.geo();
};
export function letraDoTipo(ins: Inscription, w: string, larg: number, alto: number, seed: number) {
  const C = 128;
  // (o traço: o mais grosso que ainda deixa ver o que há dentro. O dado de pontos leva o mais fino, e as molduras o do meio)
  const n = glyphStrip([[w]], { cell: C, thick: 2 }).canvas;
  const cheias = n.getContext('2d')!.getImageData(0, 0, n.width, C).data.reduce((a, v, i) => a + (i % 4 === 3 && v > 40 ? 1 : 0), 0);
  const thick = n.width > C * 1.3 ? 5 : cheias > 700 ? 8 : 10;
  const q = (ink: string) => glyphStrip([[w]], { ink, thick, cell: C, seed }).canvas;
  const [preta, clara] = [q('#040405'), q('#f4f2ec')];
  // (o símbolo cortado rente: ocupa a pedra toda. As pequenas, um tico menos, para não ficarem maiores do que as cheias)
  const d = preta.getContext('2d')!.getImageData(0, 0, preta.width, C).data;
  let [x0, y0, x1, y1] = [preta.width, C, 0, 0];
  for (let y = 0; y < C; y++) for (let x = 0; x < preta.width; x++) if (d[(y * preta.width + x) * 4 + 3] > 40) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  const [lw, lh] = [Math.max(x1 - x0, C * 0.55), Math.max(y1 - y0, C * 0.55)];
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [Math.ceil(lw) + 8, Math.ceil(lh) + 8];
  const g = cv.getContext('2d')!;
  const [ox, oy] = [(cv.width - (x1 - x0)) / 2 - x0, (cv.height - (y1 - y0)) / 2 - y0];
  if (thick > 5) g.drawImage(clara, ox, oy + 1.5); // (a beira de baixo do sulco, que pega a luz)
  g.drawImage(preta, ox, oy);
  const t = crispGlyphMips(pxTex(cv, false));
  const k = Math.min(larg / cv.width, alto / cv.height);
  const p = ins.panels[0];
  p.mesh.geometry.dispose();
  p.mesh.geometry = new THREE.PlaneGeometry(cv.width * k, cv.height * k);
  p.mat.map = p.mat.emissiveMap = t;
  emCinza(p.mat, 1);
}

// ══ O ALTAR ══ o último: solto no meio do chão, sem parede atrás, e a única coisa desta sala que ninguém escreveu. A pedra é a das sete da porta, lisa. O ouro que havia nas frestas dos
// outros aqui é a luz branca do capítulo
export function altarS15(os: THREE.Object3D[], A: ArteS15) {
  for (const o of os)
    o.traverse((q) => {
      const m = q as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) return;
      if (m.material === A.altar) return;
      if ((m.material as THREE.MeshLambertMaterial).isMeshLambertMaterial && !m.material.transparent) m.material = A.altar;
      else if (m.material.blending === THREE.AdditiveBlending) {
        const c = (m.material as THREE.MeshBasicMaterial).color;
        c?.setScalar?.(Math.max(c.r, c.g, c.b));
      } else if (m.renderOrder !== 1) emCinza(m.material, 1.2); // (o nicho e a rachadura; a escrita do tampo, não)
    });
}

// ══ A PORTA DA LUZ ══ atrás dela, um corredor curto e claro
// (com o capítulo 7, o corredor é o de verdade, que leva à descida: daqui só fica o branco do fundo, que os olhos vencem ao chegar perto; `uAb`, de 0 a 1)
export function corredorDaLuz(kit: Kit, S: SalaS15) {
  const x = S.mundo.saida.x;
  const z = S.caixa.Z0;
  const g = new THREE.BoxGeometry(1.96, 2.7, 3.2).translate(x, 1.35, z - 0.45 - 1.6);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { uDim: fxDim, uAb: { value: 0 } },
      transparent: CAP7,
      depthWrite: !CAP7,
      side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uDim; uniform float uAb; varying vec3 vP; varying vec3 vN;
        void main(){
          ${CAP7 ? 'if (vN.z > -0.5 || uAb > 0.99) discard;' : ''}
          float f = clamp((${n3(z - 0.45)} - vP.z) / 3.2, 0.0, 1.0);
          float l = vN.z < -0.5 ? 1.0 : mix(abs(vN.y) > 0.5 ? (vN.y < 0.0 ? 0.36 : 0.22) : 0.28, 1.0, smoothstep(0.1, 0.9, f));
          if (vN.z > 0.5) discard;
          gl_FragColor = vec4(vec3(l) * uDim, 1.0 - uAb); }`,
    }),
  );
  m.userData.noPlan = true;
  kit.group.add(enfeite(m));
  return m;
}

// ══ A FRESTA ══ o que a tapa são três pedras; quando ela alarga, entram na parede (as dos lados) e descem (a de baixo). Atrás, a claridade da s1
export function frestaS15(kit: Kit, A: ArteS15, S: SalaS15) {
  const X1 = S.caixa.X1;
  const F = S.fresta;
  const [fz0, fz1] = F.z;
  const [cz0, cz1] = F.corte;
  const g = new THREE.Group();
  g.userData.noPlan = true;
  const peca = (y0: number, z0: number, y1: number, z1: number, seed: number) => {
    const M = new Malha(seed);
    for (let y = y0; y < y1 - 0.01; ) {
      const t = y1 - y < 1.6 ? y1 : y + 1 + M.r() * 0.7;
      M.caixa(X1 + 0.02 + M.r() * 0.02, y + 0.004, z0 + 0.004, X1 + 0.58, t - 0.004, z1 - 0.004, { k: 0.9 + M.r() * 0.2, q: 0.025, fundo: true });
      y = t;
    }
    const m = enfeite(M.malha(A.pecas));
    g.add(m);
    return m;
  };
  const a = peca(F.y[0], fz0, F.y[1], cz0, 9120);
  const b = peca(F.y[0], cz1, F.y[1], fz1, 9121);
  const c = peca(F.y[0], cz0, F.peitoril, cz1, 9122);
  kit.group.add(luzDaFresta(A, S));
  kit.group.add(g);
  return (k: number) => {
    const u = suave(Math.min(1, k));
    A.uFe.value = u;
    a.position.z = -u * (cz0 - fz0 + 0.02);
    b.position.z = u * (fz1 - cz1 + 0.02);
    c.position.y = -u * (F.peitoril - F.y[0] + 0.02);
    g.visible = k < 1;
  };
}
// a claridade da s1, vista de longe pela fresta (alarga com ela); quem chega lá em cima atravessa-a, e vê o corredor
function luzDaFresta(A: ArteS15, S: SalaS15) {
  const F = S.fresta;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: { uFe: A.uFe, uDim: fxDim },
      transparent: true, // (só a face que dá para esta sala: da s1 não se vê)
      vertexShader: `uniform float uFe; varying float vA; varying vec2 vU; void main(){
        vU = uv;
        vec3 p = vec3(${n3(S.caixa.X1 + 0.56)}, mix(mix(${n3(F.peitoril)}, ${n3(F.y[0])}, uFe), ${n3(F.y[1])}, uv.y), mix(mix(${n3(F.corte[0])}, ${n3(F.z[0])}, uFe), mix(${n3(F.corte[1])}, ${n3(F.z[1])}, uFe), uv.x));
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vA = smoothstep(3.0, 8.5, length(mv.xyz)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'uniform float uDim; varying float vA; varying vec2 vU; void main(){ gl_FragColor = vec4(vec3(mix(0.86, 1.0, vU.y)) * uDim, vA); }',
    }),
  );
  m.frustumCulled = false;
  m.userData.noPlan = true;
  return enfeite(m);
}
