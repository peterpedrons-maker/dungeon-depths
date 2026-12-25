// A ARTE DO FRISO DE SEMPRE (cap. 6, corredor da s8 para a s9; docs/cap6/arte.md). O lugar, a palavra e a colisão ficam em c6sempre.ts.
//  · CINCO QUADROS INTEIROS. Em todos, a mesma pessoa bate o mesmo pilão: um molde só, a mesma altura de pedra, a mesma luz. Uma túnica curta e mais nada: é qualquer um.
//  · ATRÁS DELA, A ÁRVORE, também uma só (os mesmos galhos): nua, em brotos, cheia, a perder as folhas, nua outra vez. Rasa e apagada: é o fundo, e a pessoa é o assunto.
// O relevo é uma conta de alturas, como no mural da s5 (c6retratoMural.ts): dela saem a malha e o desenho da luz. As duas paredes usam o mesmo desenho.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { enfeite, Luz6, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';
import { alturaEm, cabe, luzDoMural, ovo, tubo, type Alturas, type Forma } from './c6retratoMural';
import type { Fase, Sempre } from './c6sempre';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(4);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hs = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
interface Peca {
  f: Forma;
  tom: number;
}
const PPM = 200;
const BOCA = 0.25; // (a altura da boca do pilão, no molde)
const FUNDO = 0.115; // (o tom do campo: escuro, para as figuras se lerem de relance)

// ══ QUEM BATE O PILÃO ══ de lado, para o lado que cresce; 0 = o chão, entre os pés. O braço e a perna de lá ficam mais fundos que os de cá
const MAO = 0.208; // (onde fica a mão do pilão, à frente dele)
const PILA: Peca[] = [
  { f: tubo([[0.035, 0.462, 0.026], [0.112, 0.436, 0.022], [0.196, 0.548, 0.018]], 0, 0.8), tom: 0.8 },
  { f: tubo([[0.02, 0.3, 0.046], [0.062, 0.172, 0.036], [0.034, 0.05, 0.025]], 0, 0.7), tom: 0.74 },
  { f: tubo([[0.032, 0.024, 0.022], [0.07, 0.02, 0.019], [0.094, 0.015, 0.013]], 0, 0.8), tom: 0.74 },
  { f: tubo([[-0.018, 0.3, 0.05], [-0.036, 0.178, 0.039], [-0.082, 0.05, 0.027]], 0.012, 0.8), tom: 1 },
  { f: tubo([[-0.086, 0.024, 0.023], [-0.048, 0.022, 0.021], [-0.02, 0.016, 0.014]], 0.012, 0.9), tom: 1 },
  // a túnica: curta, cingida
  { f: cabe((x, y) => {
    const t = (y - 0.212) / 0.27;
    if (t < 0 || t > 1) return -1;
    const [e, d] = [-0.092 + 0.064 * Math.min(1, t * 1.75) - 0.012 * cl(t * 2.4 - 1.4), 0.088 - 0.028 * Math.sin(Math.PI * Math.min(1, t * 1.6) * 0.5) + 0.02 * cl(t * 2 - 1)];
    if (x < e || x > d) return -1;
    const u = (x - (e + d) / 2) / ((d - e) / 2);
    const prega = t < 0.4 ? 0.005 * Math.sin((x + 0.12 * t) * 120) * (1 - t / 0.4) : 0;
    const cinto = Math.abs(t - 0.44) < 0.045 ? -0.012 : 0;
    return 0.014 + 0.032 * Math.sqrt(Math.max(0.02, 1 - u * u)) + prega + cinto;
  }, -0.12, 0.21, 0.12, 0.49), tom: 0.86 },
  { f: tubo([[0.036, 0.485, 0.026], [0.05, 0.53, 0.023]], 0.012, 0.9), tom: 0.95 },
  { f: ovo(0.058, 0.576, 0.056, 0.063, 0.012, 0.042, -0.14), tom: 1 },
  { f: tubo([[0.106, 0.574, 0.01], [0.115, 0.56, 0.009]], 0.012, 1), tom: 1 }, // (o nariz: diz para onde ele olha)
  // o cabelo, curto: da testa à nuca, pela orelha
  { f: cabe((x, y) => {
    const [u, v] = [(x - 0.05) / 0.062, (y - 0.584) / 0.063];
    const q = 1 - u * u - v * v;
    return q <= 0 || v < 0.42 + 0.95 * u || v < -0.75 ? -1 : 0.018 + 0.042 * Math.sqrt(q);
  }, -0.015, 0.52, 0.115, 0.65), tom: 0.52 },
  { f: tubo([[0.012, 0.456, 0.031], [0.078, 0.356, 0.025], [0.192, 0.404, 0.019]], 0.032, 0.8), tom: 1 },
  // a mão do pilão, a pique: a vara, e a cabeça grossa dela no alto; e as duas mãos dele, fechadas nela
  { f: tubo([[MAO, 0.2, 0.017], [MAO, 0.7, 0.017]], 0.014, 0.9), tom: 0.9 },
  { f: tubo([[MAO, 0.628, 0.024], [MAO, 0.645, 0.034], [MAO, 0.715, 0.034]], 0.014, 0.8), tom: 0.9 },
  { f: tubo([[MAO - 0.012, 0.552, 0.026], [MAO + 0.008, 0.558, 0.024]], 0.024, 0.9), tom: 1 },
  { f: tubo([[MAO - 0.012, 0.406, 0.027], [MAO + 0.008, 0.412, 0.025]], 0.032, 0.8), tom: 1 },
  // o pilão: um tronco cavado, de boca larga, cintura fina e pé; a boca vê-se um pouco de cima, escura
  { f: cabe((x, y) => {
    const u0 = (x - MAO) / 0.088;
    const boca = BOCA + 0.02 * Math.sqrt(Math.max(0, 1 - u0 * u0));
    if (y < 0 || y > boca || Math.abs(u0) > 1) return -1;
    if (y > BOCA - 0.02 * Math.sqrt(Math.max(0, 1 - u0 * u0)) + 0.012 && Math.abs(u0) < 0.84 && y < boca - 0.009) return -1; // (o oco)
    const t = y / BOCA;
    const meia = t > 0.46 ? 0.043 + 0.045 * Math.pow(Math.min(1, (t - 0.46) / 0.4), 0.7) : t < 0.12 ? 0.076 : 0.043 + 0.026 * Math.pow((0.46 - t) / 0.34, 1.4);
    const u = (x - MAO) / meia;
    if (Math.abs(u) > 1) return -1;
    const anel = Math.abs(t - 0.46) < 0.05 ? 0.008 : Math.abs(t - 0.86) < 0.025 ? -0.008 : 0;
    return 0.012 + 0.04 * Math.sqrt(Math.max(0.02, 1 - u * u)) + anel;
  }, MAO - 0.09, 0, MAO + 0.09, 0.29), tom: 0.94 },
  { f: cabe((x, y) => (((x - MAO) / 0.076) ** 2 + ((y - BOCA) / 0.017) ** 2 < 1 ? 0.003 : -1), MAO - 0.08, BOCA - 0.02, MAO + 0.08, BOCA + 0.02), tom: 0.09 },
];
// (do molde para o quadro: menor, e sempre por cima da árvore)
const ESCALA = 0.72;
const DELE = 0.225; // (onde ele fica no quadro)
const ELE: Peca[] = PILA.map(({ f, tom }) => {
  const [x0, y0, x1, y1] = f.ate!;
  return { f: cabe((x, y) => {
    const z = f(x / ESCALA, y / ESCALA);
    return z < 0 ? -1 : 0.013 + z * 0.68;
  }, x0 * ESCALA, y0 * ESCALA, x1 * ESCALA, y1 * ESCALA), tom };
});

// ══ A ÁRVORE ══ os mesmos galhos nos cinco quadros; muda o que têm. Medidas do quadro (0 = a beira dele)
const TRONCO = 0.09;
const MADEIRA = 0.34;
const FOLHA = 0.4;
// (poucos, grossos e abertos: num celular, cada ponto da tela tem quase um centímetro aqui)
const GALHOS: [number, number][][] = [
  [[0.092, 0.27], [0.046, 0.385], [0.014, 0.475]],
  [[0.094, 0.31], [0.106, 0.45], [0.078, 0.61]],
  [[0.093, 0.28], [0.16, 0.4], [0.232, 0.5]],
  [[0.048, 0.38], [0.036, 0.555]],
  [[0.106, 0.45], [0.142, 0.66]],
  [[0.158, 0.4], [0.198, 0.6]],
];
const MADEIRAS: Peca[] = [
  { f: tubo([[TRONCO - 0.003, 0.021, 0.021], [TRONCO, 0.07, 0.016], [0.092, 0.3, 0.0125]], 0, 0.6), tom: MADEIRA },
  { f: tubo([[TRONCO - 0.026, 0.006, 0.006], [TRONCO + 0.026, 0.006, 0.006]], 0, 0.8), tom: MADEIRA },
  ...GALHOS.map((g) => ({ f: tubo(g.map(([x, y], i) => [x, y, 0.0125 - 0.0022 * i - (g.length < 3 ? 0.003 : 0)] as [number, number, number]), 0, 0.8), tom: MADEIRA })),
];
// uma folha: comprida, com a nervura
const folha = (x: number, y: number, giro: number, c: number, tom = FOLHA, z = 0.003): Peca => {
  const [a, b] = [Math.cos(giro), Math.sin(giro)];
  return { f: cabe((px, py) => {
    const [u, v] = [((px - x) * a + (py - y) * b) / c, (-(px - x) * b + (py - y) * a) / c];
    const m = 0.5 * (1 - u * u);
    return Math.abs(u) > 1 || Math.abs(v) > m ? -1 : z + 0.007 * (1 - Math.abs(v) / m) * (Math.abs(v) < 0.08 ? 0.5 : 1);
  }, x - c, y - c, x + c, y + c), tom };
};
// (a copa cheia: folhas por toda a volta dos galhos; as que caem são destas)
const COPA = Array.from({ length: 150 }, (_, i) => {
  const [r, t] = [Math.sqrt(hs(i, 1)), hs(i, 2) * Math.PI * 2];
  const bojo = 1 + 0.09 * Math.sin(t * 5 + 0.8); // (a copa em gomos)
  const [x, y] = [0.122 + 0.104 * bojo * r * Math.cos(t), 0.553 + 0.115 * bojo * r * Math.sin(t)];
  return { x, y, giro: Math.atan2(y - 0.4, x - 0.11) + (hs(i, 3) - 0.5) * 1.8, tom: FOLHA * (0.72 + 0.4 * hs(i, 4)), z: 0.002 + 0.005 * hs(i, 5) };
});
function arvore(fase: Fase): Peca[] {
  const P = [...MADEIRAS];
  if (fase === 'brotos')
    for (const g of GALHOS) {
      const [p, q] = [g[g.length - 1], g[g.length - 2]];
      const vai = Math.atan2(p[1] - q[1], p[0] - q[0]);
      // (duas folhinhas abertas na ponta, e uma no meio do galho)
      for (const s of [-1, 1]) P.push(folha(p[0] + 0.013 * Math.cos(vai + s * 0.8), p[1] + 0.013 * Math.sin(vai + s * 0.8), vai + s * 0.8, 0.0175, FOLHA * 1.1));
      P.push(folha((p[0] + q[0]) / 2 + 0.012, (p[1] + q[1]) / 2 + 0.004, 0.5, 0.014, FOLHA * 1.1));
    }
  if (fase === 'cheia') {
    P.push({ f: cabe((x, y) => {
      const [u, v] = [(x - 0.124) / 0.106, (y - 0.555) / 0.116];
      return u * u + v * v < 0.86 ? 0.003 : -1;
    }, 0.01, 0.42, 0.24, 0.69), tom: FOLHA * 0.62 });
    for (const c of COPA) P.push(folha(c.x, c.y, c.giro, 0.024, c.tom, c.z));
  }
  if (fase === 'cai') {
    // (meia despida: umas poucas folhas soltas ainda nos galhos, outras no ar, e o monte no chão)
    for (const [g, t, s] of [[0, 0.75, 1], [0, 0.35, -1], [1, 0.4, -1], [1, 0.9, 1], [2, 0.75, 1], [2, 0.3, 1], [3, 0.5, -1], [3, 0.9, 1], [4, 0.45, 1], [4, 0.85, -1], [5, 0.55, 1], [5, 0.95, -1]] as const) {
      const [q, p] = GALHOS[g].slice(-2);
      P.push(folha(q[0] + (p[0] - q[0]) * t + s * 0.012, q[1] + (p[1] - q[1]) * t - 0.008, -1.2 + s * 0.5, 0.0205, FOLHA * 1.05));
    }
    for (const [x, y, r] of [[0.03, 0.36, 0.5], [0.15, 0.375, -0.6], [0.036, 0.25, -0.4], [0.13, 0.27, 0.9], [0.05, 0.14, 0.3], [0.028, 0.085, -0.7], [0.4, 0.6, 0.5], [0.29, 0.6, -0.5], [0.425, 0.44, -0.3], [0.27, 0.51, 0.7]]) P.push(folha(x, y, r, 0.0215, FOLHA * 1.15));
    for (let i = 0; i < 30; i++) {
      const u = hs(i, 11);
      P.push(folha(0.02 + u * 0.22, 0.013 + 0.03 * hs(i, 12) * Math.sin(Math.PI * cl(u * 0.9 + 0.2)), (hs(i, 13) - 0.5) * 1.1, 0.0205, FOLHA * (0.75 + 0.4 * hs(i, 14)), 0.002 + 0.004 * hs(i, 15)));
    }
  }
  return P;
}

// a fratura da laje: quanto falta à ponta, em cada altura
const LADOS = [3, 41];
const quebra = (h: number, w: number) => {
  const v = (f: number) => {
    const [i, t] = [Math.floor(h * f), h * f - Math.floor(h * f)];
    return hs(i, LADOS[w] + f) * (1 - t) + hs(i + 1, LADOS[w] + f) * t;
  };
  return 0.002 + 0.012 * v(5.5) + 0.008 * v(17); // (só a beira da pedra: os quadros estão inteiros)
};

export function frisoDeSempre(kit: Kit, S: Sempre, D: { laje: number; sai: number; topo: number }, seed: number) {
  const [z0, z1] = S.z;
  const L = z1 - z0;
  const [H0, H1] = [-0.08, D.topo];
  const pe = S.chao + S.base;
  const n = S.arvore.length;
  const meio = (k: number) => L / 2 + (k - (n - 1) / 2) * S.quadro;

  // ── as alturas ──
  const [w, h] = [Math.round(L * PPM), Math.round((H1 - H0) * PPM)];
  const A: Alturas = { w, h, ppm: PPM, a0: 0, h0: H0, z: new Float32Array(w * h), tom: new Float32Array(w * h).fill(FUNDO) };
  const figura = new Uint8Array(w * h);
  const poe = (P: Peca[], ca: number, quem = 1) => {
    for (const { f, tom } of P) {
      const [x0, y0, x1, y1] = f.ate!;
      for (let j = Math.max(0, Math.floor((y0 - H0) * PPM)); j < Math.min(h, (y1 - H0) * PPM + 1); j++)
        for (let i = Math.max(0, Math.floor((x0 + ca) * PPM)); i < Math.min(w, (x1 + ca) * PPM + 1); i++) {
          const z = f((i + 0.5) / PPM - ca, (j + 0.5) / PPM + H0);
          const q = j * w + i;
          if (z <= A.z[q]) continue;
          A.z[q] = Math.min(z, D.sai - D.laje - 0.002);
          A.tom[q] = tom;
          figura[q] = quem;
        }
    }
  };
  const beira = (k: number) => meio(k) - S.quadro / 2;
  S.arvore.forEach((f, k) => poe(arvore(f), beira(k), 2));
  S.arvore.forEach((_, k) => poe(ELE, beira(k) + DELE));
  // (à volta dele a pedra foi rebaixada: a árvore não lhe toca, nem se confunde com ele)
  const F = 2;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (figura[j * w + i] !== 2) continue;
      let perto = false;
      for (let g = -F; g <= F && !perto; g++) for (let v = -F; v <= F && !perto; v++) perto = figura[cl(j + g, 0, h - 1) * w + cl(i + v, 0, w - 1)] === 1;
      if (perto) (A.z[j * w + i] = 0, A.tom[j * w + i] = FUNDO, figura[j * w + i] = 3);
    }
  // (o chão, a beira de cima e os filetes entram na conta da luz: a malha deles é à parte)
  const barra = (a0: number, a1: number, h0: number, h1: number, z: number) => {
    for (let j = Math.max(0, Math.round((h0 - H0) * PPM)); j < Math.min(h, Math.round((h1 - H0) * PPM)); j++) for (let i = Math.max(0, Math.round(a0 * PPM)); i < Math.min(w, Math.round(a1 * PPM)); i++) if (!figura[j * w + i]) A.z[j * w + i] = z;
  };
  const RESSALTO = D.sai - D.laje;
  const filetes = S.arvore.slice(1).map((_, k) => meio(k) + S.quadro / 2);
  barra(0, L, H0, 0, RESSALTO);
  barra(0, L, S.alto, S.alto + 0.07, RESSALTO * 0.8);
  for (const a of filetes) barra(a - 0.012, a + 0.012, 0, S.alto, 0.016);
  const t = new THREE.DataTexture(luzDoMural(A, [180, 1000], 0.85), w, h, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;

  // ── a luz ── a da palavra, que cai de cima; nas figuras, a mesma em todos os quadros
  const U = new Luz6(2);
  const c = (z0 + z1) / 2;
  S.paredes.forEach((x, i) => {
    const s = i ? -1 : 1;
    U.linha(V(x + s * D.laje, S.chao + S.letra[0], c - 0.16), V(x + s * D.laje, S.chao + S.letra[0], c + 0.16), V(s, 0, 0), { forca: 0.95, alcance: 1.7 });
  });
  const DESENHO = /* glsl */ `
    if (abs(vG6.x) > 0.05) {
      float s9 = sign(vG6.x);
      vec4 mu = texture2D(uMu, vec2(P6.z - ${n3(z0)}, P6.y - ${n3(pe + H0)}) / vec2(${n3(L)}, ${n3(H1 - H0)}));
      vec2 n9 = (mu.rg * 255.0 - 127.5) / 127.0;
      vec3 l9 = vec3(n9, sqrt(max(0.04, 1.0 - dot(n9, n9)))); // (ao longo do friso, para cima, para fora)
      N6 = normalize(vec3(s9 * l9.z, l9.y, l9.x));
      float qd = step(P6.y, ${n3(pe + S.alto)}) * step(${n3(pe)}, P6.y);
      // (o campo da palavra: pedra desbastada, com a marca do cinzel; o dos quadros, alisado)
      float cz = 0.5 + 0.5 * sin((P6.y * 0.8 + P6.z * 0.6) * 95.0 + 5.0 * ru6(P6.zy * 5.0));
      float bruto = (0.62 + 0.55 * t6.r) * (0.9 + 0.2 * cz * ru6(P6.zy * 3.0 + 4.0));
      alb6 = 0.43 * mu.b * 1.25 * mix(2.8 * mu.a * bruto, mu.a * (0.84 + 0.24 * t6.r), qd);
      float fr = max(dot(l9, normalize(vec3(0.2, 0.7, 0.62))), 0.0);
      ex6 += (0.2 + 2.3 * fr * fr) * qd;
    } else alb6 *= 0.55;`;
  const mat = pedra6(U, { liso: 1, amb: 0.1, luz: 0.05, extra: DESENHO });
  U.pars = '';
  {
    const [antes, chave] = [mat.onBeforeCompile.bind(mat), mat.customProgramCacheKey.bind(mat)];
    mat.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.uniforms.uMu = { value: t };
      sh.fragmentShader = `uniform sampler2D uMu;\n${sh.fragmentShader}`;
    };
    mat.customProgramCacheKey = () => `${chave()}|uMu`;
  }
  const pecas = pedra6(U, { geo: true, amb: 0.13, luz: 0.05 });

  // ── a malha ── a frente da laje, com as pontas partidas; e, onde há figura, um quadradinho de 2,4 cm
  const [pos, nor]: [number[], number[]] = [[], []];
  const M = new Malha(seed);
  S.paredes.forEach((x, i) => {
    const s = i ? -1 : 1;
    const em: Em = (a, y, d) => V(x + s * d, pe + y, z0 + a);
    const tri = (p: THREE.Vector3[], m: THREE.Vector3) => {
      const vira = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(m) < 0;
      for (const q of vira ? [0, 2, 1] : [0, 1, 2]) (pos.push(p[q].x, p[q].y, p[q].z), nor.push(m.x, m.y, m.z));
    };
    const quad = (p: THREE.Vector3[], m: THREE.Vector3) => (tri([p[0], p[1], p[2]], m), tri([p[0], p[2], p[3]], m));
    const fora = V(s, 0, 0);
    const P = 0.024;
    const [nx, ny] = [Math.round(L / P), Math.round((H1 - H0) / P)];
    const y = (j: number) => H0 + ((H1 - H0) * j) / ny;
    const [pe0, pe1] = [Math.floor(-H0 / P), Math.ceil((S.alto - H0) / P)];
    const a = (u: number, j: number) => (u === 0 ? quebra(y(j), 0) : u === nx ? L - quebra(y(j), 1) : (L * u) / nx);
    const tem = (u: number, j: number) => (j <= pe0 || j >= pe1 ? 0 : (() => {
      const [q, r] = [cl(Math.round(a(u, j) * PPM), 0, w - 1), cl(Math.round((y(j) - H0) * PPM), 0, h - 1)];
      let m = 0;
      for (let g = -2; g <= 2; g += 2) for (let v = -2; v <= 2; v += 2) m = Math.max(m, figura[cl(r + g, 0, h - 1) * w + cl(q + v, 0, w - 1)]);
      return m ? alturaEm(A, a(u, j), y(j)) : 0;
    })());
    const v = (u: number, j: number) => em(a(u, j), y(j), D.laje + tem(u, j));
    // (a fileira de quadradinhos sem figura é um só, comprido)
    for (let j = 0; j < ny; j++) {
      let u0 = 0;
      const liso = (u: number) => u < nx && Math.max(tem(u, j), tem(u + 1, j), tem(u, j + 1), tem(u + 1, j + 1)) < 0.003;
      while (u0 < nx) {
        let u1 = u0 + 1;
        if (liso(u0)) while (liso(u1)) u1++;
        quad([v(u0, j), v(u1, j), v(u1, j + 1), v(u0, j + 1)], fora);
        u0 = u1;
      }
      // a fratura, e o que ela corta
      for (const [u, d] of [[0, -1], [nx, 1]]) quad([em(a(u, j), y(j), 0), v(u, j), v(u, j + 1), em(a(u, j + 1), y(j + 1), 0)], V(0, 0, d));
    }
    // o chão em que se anda, a beira de cima, o remate e os filetes
    const o = { q: 0.009, lascas: 0.04, liso: 0.6 };
    const reta = (h0: number, h1: number, d1: number, k: number) => {
      const cortes = [0, 0.53 + M.r() * 0.2, 1.25 + M.r() * 0.2, 1.85 + M.r() * 0.15, L];
      for (let q = 0; q < 4; q++) {
        const [l, r] = [q ? cortes[q] : 0, cortes[q + 1]];
        M.bloco([[q ? l : quebra(h0, 0), h0], [q < 3 ? r : L - quebra(h0, 1), h0], [q < 3 ? r : L - quebra(h1, 1), h1], [q ? l : quebra(h1, 0), h1]], 0, d1, em, { ...o, k: k * (0.95 + M.r() * 0.1) });
      }
    };
    reta(H0, 0, D.sai, 1.15);
    reta(S.alto, S.alto + 0.07, D.sai - 0.01, 1.05);
    reta(H1 - 0.06, H1, D.sai - 0.015, 1);
    for (const f of filetes) M.ret(f - 0.014, f + 0.014, 0, S.alto, 0, D.laje + 0.017, em, { q: 0.005, liso: 0.6, lascas: 0, k: 1.7 });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  const laje = enfeite(new THREE.Mesh(g, mat));
  const resto = enfeite(M.malha(pecas));
  laje.onBeforeRender = resto.onBeforeRender = () => U.anda(kit);
  kit.surfaces.push(laje); // (o giz risca nela)
  kit.group.add(laje, resto);
}
