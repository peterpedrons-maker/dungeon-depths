// O MURO DA BOCA (cap. 5, s13; docs/cap5/arte.md): o trecho da parede do leste, logo depois da boca do tobogã, que os Contáveis lavraram e alisaram. Um painel
// liso, com moldura de blocos (dois pilares de cinco, a verga de três com a chave saltada, a soleira), dentro de fiadas de cantaria que a rocha engoliu pelas
// beiras. É nele que o Contador se risca (rooms/c5abismoCena.ts); sem ele, fica a laje, com o pó do que já se escreveu e a serra de giz em cima e embaixo.
// É do lugar: também se vê da beira (s4) e da janela (s12). Aqui só geometria; a pedra e a luz são as do abismo.
import * as THREE from 'three';
import { noise3, rng } from './fundo';
import { ground, muralTexture, serra } from './muralgiz';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// `a` = metros para o norte (o sentido da descida) a partir do meio do painel; `h` = altura; `d` = para fora do fundo da laje. O pé (h = 0) fica na beirada
export const MURO = { z: -6.4, y: 10.92, x: 12.44, larg: 1.12, alto: 3.2, pe: 0.24 };
const CURVA = MURO.z + 4; // (dali para trás a parede dobra: o canto redondo do abismo, raio 4)
export function noMuro(a: number, h: number, d: number) {
  if (a >= CURVA) return V(MURO.x - d, MURO.y + h, MURO.z - a);
  const t = (CURVA - a) / (MURO.x - 8);
  const r = MURO.x - 8 - d;
  return V(8 + r * Math.cos(t), MURO.y + h, -4 + r * Math.sin(t));
}
// onde a rocha recua para o muro caber (0 a 1): paredesGeo, abismo.ts
export function recuaNoMuro(x: number, y: number, z: number) {
  if (x < 9) return 0;
  const a = z < -4 ? MURO.z - z : CURVA - Math.atan2(z + 4, x - 8) * (MURO.x - 8);
  const ss = (p: number, q: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - p) / (q - p)));
    return t * t * (3 - 2 * t);
  };
  const h = y - MURO.y;
  return ss(-4.4, -3.4, a) * (1 - ss(2.1, 3.1, a)) * ss(-1.6, -0.8, h) * (1 - ss(4.3, 5.2, h));
}
export const FUNDO_DO_MURO = 0.86; // (o recuo ali, além do plano x 12)

// UM BLOCO: a face para fora, as quinas quebradas (cada uma do seu tanto), um pouco torto
export interface Bloco {
  a0: number;
  a1: number;
  h0: number;
  h1: number;
  d: number; // até onde sai
  k: number; // o tom
  q?: number; // a quina
}
// (`em` = a parede em que se está; `vira` = nela, `a` cresce para a direita de quem olha; `quina` = o tom das quatro quinas: embaixo, lado, em cima, lado)
export function talha(bs: Bloco[], seed: number, o: { em?: (a: number, h: number, d: number) => THREE.Vector3; vira?: boolean; quina?: number[]; lascas?: number } = {}) {
  const { em = noMuro, quina: QT = [0.7, 1.35, 1.4, 1.5], lascas = 0.13 } = o;
  const ORDEM = o.vira ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
  const r = rng(seed);
  const pos: number[] = [];
  const cor: number[] = [];
  const uv: number[] = [];
  for (const b of bs) {
    const q = b.q ?? 0.045;
    const [ou, ov] = [r() * 3, r()];
    const quina = () => q * (0.7 + r() * 0.8) + (r() < lascas ? 0.05 + r() * 0.05 : 0); // (uma lascada, de vez em quando)
    const Q = [quina(), quina(), quina(), quina()];
    const inc = (r() - 0.5) * 0.03;
    const J = 0.006; // (a junta seca)
    const cantos: [number, number][] = [[b.a0 + J, b.h0 + J], [b.a1 - J, b.h0 + J], [b.a1 - J, b.h1 - J], [b.a0 + J, b.h1 - J]];
    const sa = [1, -1, -1, 1];
    const sh = [1, 1, -1, -1];
    const f = cantos.map(([a, h], i) => ({ a: a + sa[i] * Q[i], h: h + sh[i] * Q[i], d: b.d + inc * (i === 1 || i === 2 ? 1 : -1) }));
    const m = cantos.map(([a, h], i) => ({ a, h, d: b.d - q * 1.1 - Q[i] * 0.25 }));
    const t = cantos.map(([a, h]) => ({ a, h, d: -0.35 }));
    const poe = (ps: { a: number; h: number; d: number }[], k: number) => {
      const P = ps.map((p) => em(p.a, p.h, p.d));
      for (const i of ORDEM) {
        pos.push(P[i].x, P[i].y, P[i].z);
        cor.push(k, k, k);
        uv.push((ps[i].a + ps[i].d) / 4 + ou, (ps[i].h + ps[i].d * 0.6) / 4 + ov);
      }
    };
    poe(f, b.k);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      poe([m[i], m[j], f[j], f[i]], b.k * QT[i]); // (embaixo escura, em cima clara)
      poe([t[i], t[j], m[j], m[i]], b.k * 0.55);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i));
  g.computeVertexNormals();
  return g;
}

export function muroGeo() {
  const r = rng(913);
  const [L, A, P] = [MURO.larg, MURO.alto, MURO.pe];
  const bs: Bloco[] = [];
  // a moldura: os pilares (os blocos alternam comprido e curto), a verga, a chave, a soleira
  const alt = [0.62, 0.52, 0.66, 0.5, 0.66];
  for (const s of [-1, 1]) {
    let h = P;
    alt.forEach((g, i) => {
      const w = i % 2 ? 0.34 : 0.46;
      const [p, q] = [s * L, s * (L + w)];
      bs.push({ a0: Math.min(p, q), a1: Math.max(p, q), h0: h, h1: h + g, d: 0.2 + (i % 2 ? 0 : 0.025), k: 1.1 + r() * 0.16, q: 0.055 });
      h += g;
    });
  }
  const H = A;
  bs.push({ a0: -L - 0.5, a1: -0.34, h0: H, h1: H + 0.46, d: 0.22, k: 1.14, q: 0.06 }, { a0: 0.34, a1: L + 0.5, h0: H, h1: H + 0.46, d: 0.23, k: 1.08, q: 0.06 }, { a0: -0.34, a1: 0.34, h0: H - 0.05, h1: H + 0.56, d: 0.3, k: 1.22, q: 0.07 });
  bs.push({ a0: -L - 0.6, a1: -0.2, h0: -0.02, h1: P, d: 0.3, k: 1.2, q: 0.06 }, { a0: -0.2, a1: L + 0.6, h0: -0.02, h1: P, d: 0.31, k: 1.26, q: 0.06 });
  // as fiadas em volta: a rocha come as pontas
  const FIADA = 0.43;
  for (let j = -2; j < 10; j++) {
    const h0 = -0.02 + j * FIADA;
    const hm = h0 + FIADA / 2;
    const [e0, e1] = [-4.2 + 1.4 * noise3(j * 0.9, 0, 3, 5) + Math.max(0, hm - 3) * 0.7, 3.0 - 0.9 * noise3(j * 0.8, 4, 1, 6) - Math.max(0, hm - 2.6) * 0.8];
    let a = e0;
    while (a < e1 - 0.2) {
      const w = 0.5 + r() * 0.5;
      const b = { a0: a, a1: Math.min(e1, a + w) };
      a += w;
      // (o que cai dentro da moldura sai: ela já está lá)
      const dentro = (h: number) => (h < 0 ? 0 : h < P ? L + 0.6 : h < H ? L + (alt.findIndex((_, i) => h < P + alt.slice(0, i + 1).reduce((x, y) => x + y, 0)) % 2 ? 0.34 : 0.46) : h < H + 0.46 ? L + 0.5 : 0);
      const m = Math.max(dentro(h0 + 0.02), dentro(h0 + FIADA - 0.02), dentro(hm));
      const pecas = m === 0 ? [b] : [{ a0: b.a0, a1: Math.min(b.a1, -m) }, { a0: Math.max(b.a0, m), a1: b.a1 }];
      for (const p of pecas) {
        if (p.a1 - p.a0 < 0.12) continue;
        const beira = Math.min(p.a0 - e0, e1 - p.a1) < 0.25 || j > 8; // (as da ponta afundam: a rocha as engoliu)
        bs.push({ ...p, h0, h1: h0 + FIADA, d: (beira ? -0.1 : 0.07) + (r() - 0.5) * 0.05, k: (beira ? 0.74 : 0.86) + r() * 0.2 });
      }
    }
  }
  return talha(bs, 77);
}
// a LAJE lisa, num desenho à parte (a textura dela é a dos murais do jogo). Volta a geometria e a textura
export function lajeDoMuro() {
  const [L, A, P] = [MURO.larg + 0.03, MURO.alto + 0.03, MURO.pe - 0.03];
  const [w, h] = [Math.round(2 * L * 40), Math.round((A - P) * 40)];
  const c = [noMuro(-L, P, 0), noMuro(L, P, 0), noMuro(L, A, 0), noMuro(-L, A, 0)];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap((p) => p.toArray()), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([1, 0, 0, 0, 0, 1, 1, 1], 2)); // (quem olha a parede do leste tem o norte à esquerda)
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3));
  g.setIndex([0, 2, 1, 0, 3, 2]);
  g.computeVertexNormals();
  const tex = muralTexture([...serra(3, w - 3, 3.2, 1, 3.4, 2.6), ...serra(3, w - 3, h - 3.4, -1, 3.4, 2.6), ...ground(5, w - 5, h - 8.5)], { w, h, seed: 5513, fundo: 'laje', sulco: true, tone: 0.5, traco: 3, pedra: [84, 78, 100], gasto: 0.3 });
  return { g, tex };
}
