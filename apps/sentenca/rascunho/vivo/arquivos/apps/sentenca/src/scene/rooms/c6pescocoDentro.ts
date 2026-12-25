// A LAJE DE «DENTRO» (cap. 6, s11, a parede da galeria; docs/cap6/arte.md): três coisas cortadas ao meio, cada uma com o que guarda. O que têm em comum é só isso: a casa com uma
// pessoa, o pote com grão (um monte: não se conta), o ovo com o pintinho. O corte é de meio-tom, o vão é escuro e fundo, e o que está dentro é o mais claro da laje.
// O relevo é uma conta de alturas, como no mural da s5 e no friso de SEMPRE: dela saem a malha e o desenho da luz.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { enfeite, Luz6, pedra6 } from './c6arte';
import type { Em } from './c5quasesemsomArte';
import { alturaEm, cabe, luzDoMural, ovo, tubo, type Alturas, type Forma } from './c6retratoMural';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(4);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hs = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vn = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v;
};
interface Peca {
  f: Forma;
  tom: number;
  vao?: boolean; // cava: fica mais fundo que o campo
}
const PPM = 240;
const [L, H] = [2.4, 1.5];
const LAJE = 0.066; // a face do fundo (a do vão); o campo sai mais 1,8 cm
const CAMPO = 0.018;
const [T_CORTE, T_VAO, T_CAMPO] = [0.46, 0.03, 0.095]; // (o que está dentro: perto de 1)

// o corte de uma coisa: `d` = quanto falta para a beira de fora, `i` = para a de dentro (positivo = na grossura dela)
const corte = (d: number, i: number) => (d < 0 || i < 0 ? -1 : 0.022 + 0.03 * Math.sqrt(cl(Math.min(d, i) / 0.014)));

// ── A CASA ── paredes, chão e duas águas, em corte
const TELHA = (x: number) => 0.735 - Math.abs(x) * 0.94;
const naCasa = (x: number, y: number) => Math.min(0.235 - Math.abs(x), y - 0.05, (TELHA(x) - 0.088 - y) * 0.73);
const CASA: Peca[] = [
  { f: cabe((x, y) => (naCasa(x, y) > 0 ? 0.0015 : -1), -0.3, 0, 0.3, 0.75), tom: T_VAO, vao: true },
  { f: cabe((x, y) => {
    const a = Math.abs(x);
    const tel = Math.min((TELHA(x) - y) * 0.73, (y - TELHA(x) + 0.088) * 0.73, 0.365 - a);
    const par = Math.min(0.285 - a, y, TELHA(x) - 0.06 - y);
    const z = corte(Math.max(tel, par), 9);
    if (z < 0 || naCasa(x, y) > 0) return -1;
    const b = Math.min(1, -naCasa(x, y) / 0.012);
    // (o telhado passa por cima das paredes, e uma junta os separa)
    const junta = tel < 0 && Math.abs(y - (TELHA(x) - 0.095)) < 0.006 ? -0.012 : 0;
    const fiada = tel < 0 && a > 0.2 && y > 0.05 && Math.abs(((y - 0.05) % 0.112) - 0.108) < 0.004 ? -0.007 : 0;
    return Math.max(0.01, (z - 0.02) * (0.5 + 0.5 * b) + 0.02 + (tel >= 0 ? 0.006 : 0) + junta + fiada);
  }, -0.38, 0, 0.38, 0.76), tom: T_CORTE },
];
// quem mora nela: de pé, de frente, os braços ao longo do corpo. Uma túnica curta e mais nada: é qualquer um
const G = 1.12;
const pes = 0.05;
const gente = (x: number, y: number, r: number): [number, number, number] => [x * G, pes + y * G, r * G];
const PESSOA: Peca[] = [
  ...[-1, 1].flatMap((s): Peca[] => [
    { f: tubo([gente(s * 0.026, 0.15, 0.024), gente(s * 0.029, 0.08, 0.02), gente(s * 0.029, 0.022, 0.015)], 0.008, 0.8), tom: 0.95 },
    { f: tubo([gente(s * 0.03, 0.012, 0.012), gente(s * 0.043, 0.009, 0.01)], 0.014, 0.9), tom: 0.95 },
    { f: tubo([gente(s * 0.054, 0.262, 0.018), gente(s * 0.078, 0.2, 0.0155), gente(s * 0.076, 0.142, 0.0125)], 0.008, 0.8), tom: 1 },
    { f: tubo([gente(s * 0.076, 0.134, 0.0135), gente(s * 0.073, 0.121, 0.011)], 0.012, 0.8), tom: 1 },
  ]),
  { f: cabe((x0, y0) => {
    const [x, y] = [x0 / G, (y0 - pes) / G];
    const t = (y - 0.105) / 0.18;
    if (t < 0 || t > 1) return -1;
    const m = t > 0.86 ? 0.056 * Math.sqrt(cl((1.02 - t) / 0.16)) + 0.012 : t > 0.45 ? 0.043 + 0.02 * ((t - 0.45) / 0.41) : 0.043 + 0.022 * ((0.45 - t) / 0.45);
    if (Math.abs(x) > m) return -1;
    const u = x / m;
    const prega = t < 0.42 ? 0.004 * Math.sin(u * 9) * (1 - t / 0.42) : 0;
    const cinto = Math.abs(t - 0.45) < 0.04 ? -0.008 : 0;
    return 0.016 + 0.026 * Math.sqrt(1 - u * u * 0.9) + prega + cinto;
  }, -0.09, 0.15, 0.09, 0.4), tom: 0.9 },
  { f: tubo([gente(0, 0.27, 0.016), gente(0, 0.3, 0.016)], 0.012, 0.9), tom: 0.95 },
  { f: ovo(0, pes + 0.335 * G, 0.036 * G, 0.043 * G, 0.012, 0.036), tom: 1 },
  { f: cabe((x, y) => {
    const [u, v] = [x / (0.04 * G), (y - pes - 0.342 * G) / (0.045 * G)];
    const q = 1 - u * u - v * v;
    return q <= 0 || v < 0.28 + 0.35 * (1 - Math.abs(u)) - (Math.abs(u) > 0.8 ? 0.7 : 0) ? -1 : 0.016 + 0.038 * Math.sqrt(q);
  }, -0.05, 0.38, 0.05, 0.5), tom: 0.5 },
];

// ── O POTE ── de barro, em corte: a parede da mesma grossura em toda a volta, a boca aberta
const PERFIL: [number, number][] = [[0, 0.135], [0.03, 0.14], [0.12, 0.215], [0.27, 0.285], [0.4, 0.262], [0.5, 0.165], [0.56, 0.108], [0.62, 0.106], [0.67, 0.135], [0.7, 0.158]];
const raio = (y: number) => {
  let i = 0;
  while (i < PERFIL.length - 2 && y > PERFIL[i + 1][0]) i++;
  const P = (q: number) => PERFIL[cl(q, 0, PERFIL.length - 1)][1];
  const t = cl((y - PERFIL[i][0]) / (PERFIL[i + 1][0] - PERFIL[i][0]));
  const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
};
const grossura = (y: number) => 0.044 * Math.min(1.7, Math.hypot(1, (raio(y + 0.01) - raio(y - 0.01)) / 0.02));
const noPote = (x: number, y: number) => Math.min(raio(cl(y, 0, 0.7)) - grossura(cl(y, 0, 0.69)) - Math.abs(x), y - 0.052);
const monte = (x: number) => 0.335 - 0.32 * Math.abs(x) - 0.5 * x * x + 0.012 * (vn(x * 38, 3) - 0.5);
const POTE: Peca[] = [
  { f: cabe((x, y) => (y < 0.7 && noPote(x, y) > 0 ? 0.0015 : -1), -0.3, 0, 0.3, 0.7), tom: T_VAO, vao: true },
  { f: cabe((x, y) => {
    if (y < 0 || y > 0.7 || noPote(x, y) > 0) return -1;
    const d = raio(y) - Math.abs(x);
    return d < 0 ? -1 : corte(Math.min(d, y + 0.006, 0.703 - y), Math.max(0.0001, -noPote(x, y)));
  }, -0.3, 0, 0.3, 0.7), tom: T_CORTE },
  // o grão, em monte: miúdo, a transbordar uns dos outros
  { f: cabe((x, y) => {
    if (noPote(x, y) < 0.002 || y > monte(x) + 0.008) return -1;
    const C = 0.0215;
    const [i, j] = [Math.floor(x / C), Math.floor(y / C)];
    let m = 0.012;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const [u, v] = [(i + a + 0.5 + (hs(i + a, j + b) - 0.5) * 0.7) * C, (j + b + 0.5 + (hs(j + b, i + a + 9) - 0.5) * 0.7) * C];
        if (v > monte(u)) continue;
        const g = hs(i + a, j + b + 31) * 3.14;
        const [p, q] = [((x - u) * Math.cos(g) + (y - v) * Math.sin(g)) / 0.0165, (-(x - u) * Math.sin(g) + (y - v) * Math.cos(g)) / 0.0112];
        const d = p * p + q * q;
        if (d < 1) m = Math.max(m, 0.017 + 0.007 * hs(i + a + 5, j + b) + 0.013 * Math.sqrt(1 - d));
      }
    return m < 0.013 && y > monte(x) - 0.012 ? -1 : m;
  }, -0.27, 0.04, 0.27, 0.36), tom: 0.94 },
];

// ── O OVO ── a casca, em corte, e o pintinho ainda encolhido: a cabeça quase do tamanho do corpo, o olho grande, o bico curto, a penugem
const oval = (x: number, y: number, e: number) => {
  const v = (y - 0.35) / (0.352 - e);
  const [a, b] = [x / ((0.262 - e) * (v > 0 ? 1 - 0.17 * v * v : 1)), v];
  return (1 - Math.hypot(a, b)) * (0.28 - e);
};
const felpa = (x: number, y: number, cx: number, cy: number) => {
  const t = Math.atan2(y - cy, x - cx);
  return 1 + 0.045 * (0.5 * Math.sin(t * 23) + 0.5 * Math.sin(t * 37 + 1.3));
};
const bola = (cx: number, cy: number, rx: number, ry: number, base: number, alto: number): Forma => cabe((x, y) => {
  const f = felpa(x, y, cx, cy);
  const [u, v] = [(x - cx) / (rx * f), (y - cy) / (ry * f)];
  const q = 1 - u * u - v * v;
  return q <= 0 ? -1 : base + alto * Math.sqrt(q) + 0.0016 * Math.sin(Math.hypot(u, v) * 30 + 7 * Math.atan2(v, u));
}, cx - rx * 1.1, cy - ry * 1.1, cx + rx * 1.1, cy + ry * 1.1);
const [KX, KY] = [0.036, 0.412]; // (a cabeça)
const OVO: Peca[] = [
  { f: cabe((x, y) => (oval(x, y, 0.036) > 0 ? 0.0015 : -1), -0.27, 0, 0.27, 0.71), tom: T_VAO, vao: true },
  { f: cabe((x, y) => (oval(x, y, 0.036) > 0 ? -1 : corte(oval(x, y, 0), -oval(x, y, 0.036))), -0.27, 0, 0.27, 0.71), tom: T_CORTE + 0.06 },
  // os pés: três dedos cada um
  ...[-0.045, 0.035].flatMap((x): Peca[] => [
    { f: tubo([[x, 0.165, 0.0105], [x + 0.004, 0.118, 0.009]], 0.012, 0.9), tom: 0.62 },
    ...[-0.026, 0.004, 0.034].map((d): Peca => ({ f: tubo([[x + 0.004, 0.12, 0.009], [x + 0.004 + d, 0.1, 0.0065]], 0.014, 0.9), tom: 0.62 })),
  ]),
  { f: bola(-0.022, 0.246, 0.156, 0.126, 0.012, 0.036), tom: 0.94 },
  { f: bola(KX, KY, 0.118, 0.112, 0.02, 0.04), tom: 1 },
  // a asa: um coto
  { f: cabe((x, y) => {
    const [u, v] = [((x + 0.062) * 0.94 + (y - 0.245) * 0.34) / 0.07, (-(x + 0.062) * 0.34 + (y - 0.245) * 0.94) / 0.043];
    const q = 1 - u * u - v * v * (u > 0 ? 1 : 1 + 0.9 * u * u);
    return q <= 0 ? -1 : 0.038 + 0.02 * Math.sqrt(q) - (Math.abs(Math.sin(u * 5)) < 0.16 && u < 0.2 ? 0.004 : 0);
  }, -0.15, 0.17, 0.03, 0.32), tom: 0.84 },
  // o bico: curto, as duas metades
  { f: cabe((x, y) => {
    const t = (x - KX - 0.1) / 0.048;
    const c = KY - 0.012 - 0.006 * t;
    if (t < 0 || t > 1 || Math.abs(y - c) > 0.026 * (1 - t) + 0.002) return -1;
    return Math.abs(y - c + 0.003) < 0.0032 ? 0.02 : 0.04 - 0.016 * t;
  }, KX + 0.09, KY - 0.06, KX + 0.16, KY + 0.04), tom: 0.58 },
  // o olho, grande e escuro, com a luz nele
  { f: cabe((x, y) => (Math.hypot(x - KX - 0.047, y - KY - 0.02) < 0.0235 ? 0.064 : -1), KX, KY - 0.03, KX + 0.1, KY + 0.07), tom: 0.04 },
  { f: cabe((x, y) => (Math.hypot(x - KX - 0.053, y - KY - 0.028) < 0.0068 ? 0.0645 : -1), KX, KY - 0.03, KX + 0.1, KY + 0.07), tom: 1 },
  // três fiapos no alto
  ...[[-0.022, 0.03], [0.0, 0.04], [0.02, 0.028]].map(([d, h]): Peca => ({ f: tubo([[KX + d * 0.6 - 0.01, KY + 0.103, 0.007], [KX + d * 1.5 - 0.016, KY + 0.108 + h, 0.0035]], 0.02, 0.9), tom: 0.95 })),
];

export function lajeDeDentro(kit: Kit, D: { x: number; y: number; z: number; palavra: number }) {
  const [w, h] = [Math.round(L * PPM), Math.round(H * PPM)];
  const A: Alturas = { w, h, ppm: PPM, a0: 0, h0: 0, z: new Float32Array(w * h).fill(CAMPO), tom: new Float32Array(w * h).fill(T_CAMPO) };
  const marca = new Uint8Array(w * h);
  const CHAO = 0.115;
  const poe = (P: Peca[], cx: number) => {
    for (const { f, tom, vao } of P) {
      const [x0, y0, x1, y1] = f.ate!;
      for (let j = Math.max(0, Math.floor((y0 + CHAO) * PPM)); j < Math.min(h, (y1 + CHAO) * PPM + 1); j++)
        for (let i = Math.max(0, Math.floor((x0 + cx) * PPM)); i < Math.min(w, (x1 + cx) * PPM + 1); i++) {
          const z = f((i + 0.5) / PPM - cx, (j + 0.5) / PPM - CHAO);
          const q = j * w + i;
          if (z < 0 || (!vao && marca[q] && z <= A.z[q])) continue;
          A.z[q] = z;
          A.tom[q] = tom;
          marca[q] = 1;
        }
    }
  };
  poe([...CASA, ...PESSOA], 0.46);
  poe(POTE, 1.2);
  poe(OVO, 1.94);
  // o chão em que as três assentam: um degrau só, de ponta a ponta
  for (let j = 0; j < CHAO * PPM; j++) for (let i = 0; i < w; i++) (A.z[j * w + i] = j > CHAO * PPM - 6 ? 0.05 : 0.046), (A.tom[j * w + i] = 0.2);
  const t = new THREE.DataTexture(luzDoMural(A, [320, 1000], 0.95), w, h, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;

  // ── a luz ── a da palavra, que cai de cima, a mesma nas três
  const U = new Luz6(1);
  const y0 = D.y - H / 2;
  const x0 = D.x - L / 2;
  U.linha(V(D.x - 0.12, D.y + D.palavra, D.z + LAJE), V(D.x + 0.12, D.y + D.palavra, D.z + LAJE), V(0, 0, 1), { forca: 0.8, alcance: 1.6 });
  const DESENHO = /* glsl */ `
    if (vG6.z > 0.05) {
      vec2 q9 = P6.xy - vec2(${n3(x0)}, ${n3(y0)});
      vec4 mu = texture2D(uMu, q9 / vec2(${n3(L)}, ${n3(H)}));
      vec2 n9 = (mu.rg * 255.0 - 127.5) / 127.0;
      vec3 l9 = vec3(n9, sqrt(max(0.04, 1.0 - dot(n9, n9))));
      N6 = normalize(l9);
      float fig = smoothstep(0.12, 0.15, mu.a) + step(mu.a, 0.055);
      float cz = 0.5 + 0.5 * sin((P6.y * 0.8 + P6.x * 0.6) * 95.0 + 5.0 * ru6(P6.xy * 5.0));
      float bruto = (0.62 + 0.55 * t6.r) * (0.9 + 0.2 * cz * ru6(P6.xy * 3.0 + 4.0));
      alb6 = 0.52 * mu.b * 1.25 * mu.a * mix(bruto, 0.86 + 0.2 * t6.r, min(1.0, fig));
      float fr = max(dot(l9, normalize(vec3(0.16, 0.66, 0.68))), 0.0);
      ex6 += (0.18 + 2.1 * fr * fr) * smoothstep(1.15, 0.85, q9.y);
    } else alb6 *= 0.5;`;
  const mat = pedra6(U, { liso: 1, amb: 0.1, luz: 0, alto: [60, 80], extra: DESENHO });
  {
    const [antes, chave] = [mat.onBeforeCompile.bind(mat), mat.customProgramCacheKey.bind(mat)];
    mat.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.uniforms.uMu = { value: t };
      sh.fragmentShader = `uniform sampler2D uMu;\n${sh.fragmentShader}`;
    };
    mat.customProgramCacheKey = () => `${chave()}|dentro11`;
  }
  // ── a malha ──
  const [pos, nor]: [number[], number[]] = [[], []];
  const em: Em = (a, y, d) => V(x0 + a, y0 + y, D.z + d);
  const quad = (p: THREE.Vector3[], m: THREE.Vector3) => {
    const vira = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(m) < 0;
    for (const q of vira ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) (pos.push(p[q].x, p[q].y, p[q].z), nor.push(m.x, m.y, m.z));
  };
  const P = 0.02;
  const [nx, ny] = [Math.round(L / P), Math.round(H / P)];
  const quebra = (v: number, s: number) => 0.004 + 0.016 * vn(v * 6, s) + 0.009 * vn(v * 19, s + 5);
  const X = (u: number, j: number) => (u === 0 ? quebra(j * P, 3) : u === nx ? L - quebra(j * P, 41) : u * P);
  const Y = (u: number, j: number) => (j === 0 ? quebra(u * P, 13) * 0.6 : j === ny ? H - quebra(u * P, 27) : j * P);
  const alt = (u: number, j: number) => (u === 0 || u === nx || j === ny ? CAMPO - 0.008 : alturaEm(A, X(u, j), Y(u, j)));
  const v = (u: number, j: number) => em(X(u, j), Y(u, j), LAJE + alt(u, j));
  const fora = V(0, 0, 1);
  for (let j = 0; j < ny; j++) {
    let u0 = 0;
    const liso = (u: number) => u > 0 && u < nx - 1 && j < ny - 1 && Math.max(...[[u, j], [u + 1, j], [u, j + 1], [u + 1, j + 1]].map(([a, b]) => Math.abs(alt(a, b) - alt(u, j)))) < 0.0012 && Math.abs(alt(u, j) - alt(u0, j)) < 0.0012;
    while (u0 < nx) {
      let u1 = u0 + 1;
      if (liso(u0)) while (liso(u1)) u1++;
      quad([v(u0, j), v(u1, j), v(u1, j + 1), v(u0, j + 1)], fora);
      u0 = u1;
    }
    for (const [u, d] of [[0, -1], [nx, 1]]) quad([em(X(u, j), Y(u, j), -0.02), v(u, j), v(u, j + 1), em(X(u, j + 1), Y(u, j + 1), -0.02)], V(d, 0, 0));
  }
  for (const [j, d] of [[0, -1], [ny, 1]]) for (let u = 0; u < nx; u++) quad([em(X(u, j), Y(u, j), -0.02), em(X(u + 1, j), Y(u + 1, j), -0.02), v(u + 1, j), v(u, j)], V(0, d, 0));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  const laje = enfeite(new THREE.Mesh(g, mat));
  laje.onBeforeRender = () => U.anda(kit);
  kit.surfaces.push(laje); // (o giz risca nela)
  kit.group.add(laje);
}
