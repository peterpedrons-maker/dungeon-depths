// O MURAL DE «NATUREZA-MORTA» (cap. 6, s5; docs/cap6/arte.md): a mesma pessoa três vezes, em relevo, cada uma no seu nicho, e os três nichos são iguais.
//  · A ROUPA É A MESMA, do mesmo tamanho: sobra na pequena (as mangas passam das mãos, a barra dobra-se no chão), assenta na grande, volta a sobrar na velha.
//  · O GESTO É O MESMO: a mão no peito. E OS PONTOS DO CORPO são os mesmos, cada vez mais: a pequena é lisa.
//  · Embaixo de cada nicho, as mesmas três coisas paradas, que não mudam.
// Aqui só há conta (nada de three.js): uma altura por ponto da parede, em metros, de onde saem a malha, o desenho da luz e os furos claros.
export interface Alturas {
  w: number;
  h: number;
  ppm: number; // pontos por metro
  a0: number;
  h0: number;
  z: Float32Array; // a altura (m) acima do fundo do nicho
  tom: Float32Array; // o tom da pedra ali (1 = a pele)
}
export interface Furo {
  a: number;
  h: number;
  r: number;
}
export const FACE = 0.1; // a frente da laje, contada do fundo dos nichos
export const NICHO = { w: 1.18, h0: 0.98, h1: 3.52, flecha: 0.2 };
export const PEANHA = { h0: 0.745, h1: 0.93, w: 1.0 };
type P = [number, number];
type C = [number, number, number]; // x, y, raio

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a: number, b: number, v: number) => {
  const t = cl((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const smax = (a: number, b: number, k: number) => {
  const t = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + t * t * k * 0.25;
};
const hs = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vn = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v;
};

// ── as formas: cada uma diz a altura num ponto (menos que zero = fora dela) ──
type Forma = (x: number, y: number) => number;
const FORA = -1;
// um membro: um tubo de grossura variável, achatado `k`, a `base` do fundo
const tubo = (ps: C[], base: number, k = 0.8): Forma => (x, y) => {
  let m = FORA;
  for (let i = 0; i < ps.length - 1; i++) {
    const [p, q] = [ps[i], ps[i + 1]];
    const [ux, uy] = [q[0] - p[0], q[1] - p[1]];
    const t = cl(((x - p[0]) * ux + (y - p[1]) * uy) / (ux * ux + uy * uy || 1));
    const r = p[2] + (q[2] - p[2]) * t;
    const d = Math.hypot(x - p[0] - ux * t, y - p[1] - uy * t);
    if (d < r) m = Math.max(m, base + k * Math.sqrt(r * r - d * d));
  }
  return m;
};
const ovo = (cx: number, cy: number, rx: number, ry: number, base: number, alto: number, giro = 0): Forma => {
  const [c, s] = [Math.cos(giro), Math.sin(giro)];
  return (x, y) => {
    const [dx, dy] = [x - cx, y - cy];
    const [u, v] = [(dx * c + dy * s) / rx, (-dx * s + dy * c) / ry];
    const q = 1 - u * u - v * v * (v < 0 ? 1.0 : 0.96); // (o queixo afina: abaixo)
    const f = v < 0 ? 1 + 0.34 * -v * Math.abs(u) * 1.6 : 1;
    return q <= 0 || (u * f) ** 2 + v * v > 1 ? FORA : base + alto * Math.sqrt(q);
  };
};
// um pano: a meia largura em cada altura (dos dois lados), estufado para o meio
const pano = (perfil: [number, number, number][], base: number, alto: number, dobra: (u: number, y: number, meia: number) => number): Forma => {
  const p = [...perfil].sort((a, b) => a[0] - b[0]);
  return (x, y) => {
    if (y < p[0][0] || y > p[p.length - 1][0]) return FORA;
    let i = 0;
    while (i < p.length - 2 && y > p[i + 1][0]) i++;
    const t0 = cl((y - p[i][0]) / (p[i + 1][0] - p[i][0] || 1));
    const t = t0 * t0 * (3 - 2 * t0) * 0.5 + t0 * 0.5;
    const e = p[i][1] + (p[i + 1][1] - p[i][1]) * t;
    const d = p[i][2] + (p[i + 1][2] - p[i][2]) * t;
    if (x < e || x > d) return FORA;
    const [m, c] = [(d - e) / 2, (d + e) / 2];
    const u = (x - c) / m; // −1..1
    const beira = Math.min(1, (1 - Math.abs(u)) * m / 0.05);
    return Math.max(0.004, base + alto * Math.sqrt(Math.max(0, 1 - u * u * 0.86)) * Math.sqrt(beira) + dobra(u, y, m) * beira);
  };
};

interface Quem {
  formas: { f: Forma; tom: number; k?: number; corta?: boolean }[];
  risca: (x: number, y: number) => number; // o que se tira (os sulcos)
  furos: C[]; // x, y, raio
}
const PELE = 1;
const ROUPA = 0.74;
const CABELO = 0.56;

// a cabeça, de frente: `sobe` = para onde o queixo aponta; `idade` = 0 lisa, 1 velha
function cabeca(cx: number, cy: number, rx: number, ry: number, base: number, o: { giro?: number; sobe?: number; idade: number }): Quem['formas'] {
  const g = o.giro ?? 0;
  const [c, s] = [Math.cos(g), Math.sin(g)];
  const p = (u: number, v: number): P => [cx + (u * c - v * s) * rx, cy + (u * s + v * c) * ry];
  const S = (o.sobe ?? 0) * 0.16;
  const A = 0.062; // (o quanto a cabeça sai)
  const topo = base + A;
  const local = (x: number, y: number): P => [((x - cx) * c + (y - cy) * s) / rx, (-(x - cx) * s + (y - cy) * c) / ry];
  const velha = o.idade > 0.7;
  const rosto = ovo(cx, cy, rx, ry, base, A, g);
  // o rosto: a testa sai um tico por cima dos olhos; os olhos fechados, em arco; a boca, um risco
  const cavado = (x: number, y: number) => {
    const [u, w] = local(x, y);
    const v = w - S;
    const au = Math.abs(u);
    const orb = 0.015 * ss(0.17, 0.07, v) * ss(-0.32, 0.02, v) * ss(0.12, 0.26, au) * ss(0.86, 0.6, au); // (a cova dos olhos, com a beira dura em cima)
    const palp = 0.007 * ss(0.045, 0.012, Math.abs(v + 0.1 - 0.5 * (au - 0.41) ** 2 * 3)) * ss(0.25, 0.17, Math.abs(au - 0.41));
    const boca = 0.008 * ss(0.045, 0.012, Math.abs(v + 0.53 - (velha ? 0.25 : 0.4) * u * u)) * ss(0.36, 0.24, au);
    const face = velha ? 0.012 * ss(0.24, 0, Math.hypot(au - 0.52, (v + 0.42) * 0.8)) : 0;
    return orb + palp + boca + face;
  };
  const out: Quem['formas'] = [
    { f: tubo([[...p(-0.97, 0.0), rx * 0.15], [...p(-0.95, -0.16), rx * 0.11]], base - 0.01, 0.8), tom: PELE },
    { f: tubo([[...p(0.97, 0.0), rx * 0.15], [...p(0.95, -0.16), rx * 0.11]], base - 0.01, 0.8), tom: PELE },
    { f: (x, y) => { const h = rosto(x, y); return h < 0 ? h : h - cavado(x, y); }, tom: PELE },
    { f: tubo([[...p(0, 0.12 + S), rx * 0.07], [...p(0, -0.24 + S), rx * 0.15]], topo - 0.013, 1.15), tom: PELE, k: 0.012 },
  ];
  // o cabelo: a mesma risca no meio; na velha, a testa subiu
  out.push({ f: (x, y) => {
    const [u0, v0] = local(x, y);
    const [u, v] = [u0 / 1.1, v0 / 1.07];
    if (u * u + v * v > 1) return FORA;
    const linha = (velha ? 0.66 : 0.52) - 1.05 * Math.abs(u) ** (velha ? 3 : 2.2);
    if (v < Math.max(-0.12, linha)) return FORA;
    return base + (A + 0.008) * Math.sqrt(1 - u * u - v * v) + 0.005 - 0.006 * ss(0.05, 0.02, Math.abs(u)) + 0.002 * Math.sin((Math.abs(u) * 3 + v) * 15);
  }, tom: CABELO, k: 0.002 });
  return out;
}
// a mão, fechada de leve, com os dedos em sulcos
const mao = (x: number, y: number, ang: number, base: number, t = 1): Quem['formas'] => {
  const [c, s] = [Math.cos(ang), Math.sin(ang)];
  const at = (u: number, v: number): P => [x + (u * c - v * s) * t, y + (u * s + v * c) * t];
  return [
    { f: tubo([[...at(-0.02, 0), 0.036 * t], [...at(0.03, 0), 0.042 * t]], base, 0.62), tom: PELE },
    ...[-0.03, -0.0105, 0.0095, 0.029].map((v, i) => ({ f: tubo([[...at(0.045, v), 0.0125 * t], [...at([0.092, 0.108, 0.104, 0.086][i], v * 0.94), 0.0095 * t]], base + 0.008, 1), tom: PELE, k: 0.003 })),
    { f: tubo([[...at(0.0, 0.034), 0.015 * t], [...at(0.045, 0.06), 0.011 * t]], base + 0.008, 1), tom: PELE, k: 0.004 },
  ];
};

// O DENTE DE SERRA da barra, o mesmo nas três: do mesmo tamanho, e no mesmo pano
const serra = (s: number, y: number, y0: number) => {
  const t = Math.abs(((s / 0.082) % 1 + 1) % 1 - 0.5) * 2;
  const l = Math.abs(y - (y0 + 0.028 + 0.05 * t));
  const f = Math.min(Math.abs(y - y0), Math.abs(y - (y0 + 0.108)));
  return Math.max(ss(0.012, 0.005, l), ss(0.01, 0.004, f)) * 0.008;
};

function pequena(): Quem {
  const F: Quem['formas'] = [];
  const [hx, hy] = [0.0, 1.235];
  // a roupa: dos ombros ao chão, onde se amontoa
  F.push({ f: tubo([[hx, 1.0, 0.052], [hx, 1.13, 0.05]], 0.03, 0.7), tom: PELE });
  const dob = (u: number, y: number) => {
    const b = ss(0.66, 0.1, y);
    return 0.0085 * Math.cos(u * (7.5 + 2 * b) + 0.7 + 1.6 * Math.sin(y * 3)) * (0.35 + 0.65 * b) + (y > 0.68 && y < 0.8 ? 0.012 * Math.sin((0.8 - y) * 26) : 0);
  };
  F.push({ f: pano([[0.05, -0.36, 0.38], [0.2, -0.31, 0.32], [0.45, -0.265, 0.265], [0.62, -0.215, 0.215], [0.68, -0.205, 0.205], [0.78, -0.255, 0.25], [0.95, -0.245, 0.245], [1.03, -0.17, 0.17], [1.085, -0.075, 0.075]], 0.018, 0.052, dob), tom: ROUPA });
  // a barra que sobra: rolos de pano no chão, uns por cima dos outros
  for (const [a, b, y0, y1, r, z] of [[-0.44, 0.3, 0.05, 0.035, 0.052, 0.012], [-0.2, 0.46, 0.042, 0.055, 0.05, 0.02], [-0.38, 0.06, 0.12, 0.095, 0.045, 0.022], [0.02, 0.4, 0.105, 0.135, 0.043, 0.024], [-0.3, 0.32, 0.185, 0.175, 0.034, 0.03]] as number[][])
    F.push({ f: tubo([[a, y0, r * 0.55], [a * 0.55 + b * 0.45, (y0 + y1) / 2 - 0.012, r], [b, y1, r * 0.5]], z, 0.78), tom: ROUPA, k: 0.008 });
  // a manga que pende, vazia para lá da mão
  F.push({ f: tubo([[0.2, 0.985, 0.062], [0.275, 0.74, 0.066], [0.295, 0.5, 0.068], [0.31, 0.27, 0.074]], 0.02, 0.74), tom: ROUPA, k: 0.03 });
  F.push({ f: tubo([[0.262, 0.262, 0.02], [0.355, 0.262, 0.02]], 0.05, 0.9), tom: ROUPA, k: 0.004 });
  // a da mão no peito: a ponta da manga cai para fora dela
  F.push({ f: tubo([[-0.2, 0.985, 0.062], [-0.265, 0.75, 0.062], [-0.03, 0.845, 0.062]], 0.03, 0.8), tom: ROUPA, k: 0.03 });
  F.push({ f: tubo([[-0.03, 0.845, 0.06], [0.055, 0.8, 0.05], [0.082, 0.7, 0.036]], 0.056, 0.7), tom: ROUPA, k: 0.012 });
  F.push(...cabeca(hx, hy, 0.128, 0.158, 0.034, { idade: 0, sobe: 1, giro: 0.05 }));
  return {
    formas: F,
    risca: (x, y) => (y > 0.03 && y < 0.36 && Math.abs(x) < 0.3 ? serra(x + 0.02, y - 0.03 * Math.sin(x * 11), 0.225) : 0) + (y > 0.6 && y < 0.7 ? 0.007 * ss(0.012, 0.006, Math.abs(y - 0.655 + 0.012 * Math.cos(x * 7))) : 0) + (Math.abs(x - 0.31) < 0.07 ? 0.006 * ss(0.008, 0.004, Math.min(Math.abs(y - 0.31), Math.abs(y - 0.37))) : 0),
    furos: [],
  };
}
function grande(): Quem {
  const F: Quem['formas'] = [];
  const [hx, hy] = [0, 2.02];
  // as pernas e os pés, de frente
  for (const l of [-1, 1]) {
    F.push({ f: tubo([[l * 0.115, 0.5, 0.07], [l * 0.12, 0.34, 0.072], [l * 0.118, 0.12, 0.044], [l * 0.12, 0.07, 0.046]], 0.018, 0.72), tom: PELE });
    F.push({ f: tubo([[l * 0.12, 0.075, 0.048], [l * 0.142, 0.03, 0.056]], 0.034, 0.95), tom: PELE });
  }
  F.push({ f: tubo([[hx, 1.72, 0.07], [hx, 1.9, 0.062]], 0.03, 0.72), tom: PELE });
  const dob = (u: number, y: number) => {
    const b = ss(1.28, 0.55, y);
    const c = ss(1.36, 1.6, y);
    return 0.0125 * Math.cos(u * 11.5 + 0.5) * b + 0.006 * Math.cos(u * 9 + (1.72 - y) * 6 * Math.sign(u)) * c * (1 - ss(1.62, 1.72, y));
  };
  F.push({ f: pano([[0.42, -0.33, 0.33], [0.7, -0.3, 0.3], [1.05, -0.255, 0.255], [1.28, -0.19, 0.19], [1.36, -0.192, 0.192], [1.55, -0.245, 0.245], [1.7, -0.262, 0.262], [1.77, -0.2, 0.2], [1.815, -0.09, 0.09]], 0.026, 0.06, dob), tom: ROUPA });
  // o braço que pende: nu, a manga curta, larga
  F.push({ f: tubo([[0.265, 1.7, 0.062], [0.325, 1.36, 0.05], [0.33, 1.2, 0.052], [0.318, 0.98, 0.034]], 0.026, 0.8), tom: PELE, k: 0.01 });
  F.push(...mao(0.315, 0.95, -Math.PI / 2 - 0.05, 0.03, 0.98));
  F.push({ f: tubo([[0.232, 1.722, 0.072], [0.292, 1.53, 0.078]], 0.022, 0.74), tom: ROUPA, k: 0.05 });
  // o outro: a mão no peito
  F.push({ f: tubo([[-0.265, 1.7, 0.062], [-0.36, 1.385, 0.052]], 0.026, 0.8), tom: PELE, k: 0.01 });
  F.push({ f: tubo([[-0.232, 1.722, 0.072], [-0.31, 1.53, 0.078]], 0.022, 0.74), tom: ROUPA, k: 0.05 });
  F.push({ f: tubo([[-0.36, 1.385, 0.052], [-0.25, 1.45, 0.05], [-0.1, 1.535, 0.035]], 0.05, 0.8), tom: PELE, k: 0.01 });
  F.push(...mao(-0.07, 1.552, 0.5, 0.066, 0.98));
  F.push(...cabeca(hx, hy, 0.128, 0.17, 0.036, { idade: 0.4 }));
  return {
    formas: F,
    risca: (x, y) => (y > 0.42 && y < 0.62 && Math.abs(x) < 0.33 ? serra(x + 0.02, y + 0.02 * Math.cos(x * 4), 0.475) : 0)
      + (y > 1.2 && y < 1.4 && Math.abs(x) < 0.2 ? 0.008 * ss(0.01, 0.005, Math.min(Math.abs(y - 1.292 + 0.02 * Math.cos(x * 7)), Math.abs(y - 1.342 + 0.02 * Math.cos(x * 7)))) : 0)
      + (y > 1.62 && y < 1.82 && Math.abs(x) < 0.09 ? 0.008 * ss(0.01, 0.005, Math.abs(y - 1.68 - Math.abs(x) * 1.5)) : 0),
    furos: [
      [0, 2.095, 1], [-0.076, 1.952, 1], [0.076, 1.952, 1], // o rosto
      [0, 1.79, 1], [0.034, 1.75, 0.8], // o pescoço
      [0.327, 1.39, 1], [0.333, 1.3, 1], [0.33, 1.21, 1], [0.322, 1.12, 0.9], // o braço que pende
      [-0.31, 1.42, 1], [-0.225, 1.465, 1], [-0.145, 1.51, 0.9], // o do peito
      [-0.118, 0.3, 1], [0.118, 0.3, 1], [-0.118, 0.2, 0.9], [0.118, 0.2, 0.9], // as pernas
    ],
  };
}
function velha(): Quem {
  const F: Quem['formas'] = [];
  const g = 0.13; // (a cabeça pende para o lado de onde ela veio)
  const [hx, hy] = [0.035, 1.555];
  // a bengala, no braço que antes pendia
  F.push({ f: tubo([[0.45, 0.0, 0.02], [0.425, 0.6, 0.021], [0.41, 1.04, 0.024]], 0.03, 1.1), tom: 0.9 });
  F.push({ f: tubo([[0.41, 1.04, 0.024], [0.395, 1.1, 0.027], [0.335, 1.115, 0.022]], 0.03, 1.1), tom: 0.9 });
  for (const l of [-1, 1]) F.push({ f: tubo([[l * 0.115, 0.08, 0.046], [l * 0.135, 0.032, 0.054]], 0.03, 0.95), tom: PELE });
  const dob = (u: number, y: number) => {
    const b = ss(1.1, 0.4, y);
    return (0.015 * Math.cos(u * 9.5 + 1.1 + 0.8 * Math.sin(y * 2.6)) + 0.007 * Math.cos(u * 17 + y * 3)) * (0.3 + 0.7 * b) * (1 - ss(1.2, 1.5, y)) + (y > 0.86 && y < 1.04 ? 0.013 * Math.sin((1.04 - y) * 22) : 0);
  };
  // (as costas curvas: por trás da cabeça, o pano faz um arco, e o queixo fica abaixo dos ombros)
  F.push({ f: pano([[0.07, -0.31, 0.35], [0.3, -0.3, 0.33], [0.6, -0.265, 0.285], [0.8, -0.215, 0.235], [0.87, -0.2, 0.225], [0.98, -0.245, 0.27], [1.18, -0.245, 0.275], [1.34, -0.215, 0.26], [1.47, -0.15, 0.22], [1.56, -0.07, 0.16], [1.61, 0.0, 0.09]], 0.026, 0.062, dob), tom: ROUPA });
  // o braço da bengala
  F.push({ f: tubo([[0.25, 1.3, 0.055], [0.365, 1.03, 0.042], [0.4, 1.02, 0.036]], 0.026, 0.8), tom: PELE, k: 0.01 });
  F.push({ f: tubo([[0.352, 0.955, 0.034], [0.405, 1.07, 0.03]], 0.045, 0.85), tom: PELE, k: 0.01 });
  F.push(...mao(0.385, 1.085, 0.15, 0.052, 0.78));
  F.push({ f: tubo([[0.225, 1.33, 0.068], [0.325, 1.03, 0.082], [0.335, 0.92, 0.07]], 0.024, 0.74), tom: ROUPA, k: 0.045 }); // (a manga, que escorre)
  // a mão no peito
  F.push({ f: tubo([[-0.19, 1.31, 0.068], [-0.325, 1.0, 0.082], [-0.305, 0.94, 0.074]], 0.024, 0.74), tom: ROUPA, k: 0.045 });
  F.push({ f: tubo([[-0.32, 0.995, 0.05], [-0.21, 1.065, 0.041], [-0.09, 1.145, 0.03]], 0.054, 0.8), tom: PELE, k: 0.01 });
  F.push(...mao(-0.06, 1.162, 0.5, 0.066, 0.95));
  F.push(...cabeca(hx, hy, 0.122, 0.162, 0.062, { idade: 1, giro: g, sobe: -0.9 }));
  const rot = (u: number, v: number): P => [hx + u * Math.cos(g) - v * Math.sin(g), hy + u * Math.sin(g) + v * Math.cos(g)];
  return {
    formas: F,
    risca: (x, y) => (y > 0.07 && y < 0.3 && Math.abs(x) < 0.34 && !(x > 0.12 && x < 0.2) ? serra(x + 0.02, y + 0.02 * Math.cos(x * 4), 0.13) * (0.6 + 0.4 * vn(x * 9, 4)) : 0)
      + (y > 0.74 && y < 0.94 && Math.abs(x) < 0.23 ? 0.008 * ss(0.01, 0.005, Math.min(Math.abs(y - 0.815 + 0.02 * Math.cos(x * 7)), Math.abs(y - 0.865 + 0.02 * Math.cos(x * 7)))) : 0),
    furos: [
      // os da grande, nos mesmos lugares
      ...([[0, 0.074], [-0.072, -0.066], [0.072, -0.066]] as P[]).map(([u, v]): C => [...rot(u, v), 1]),
      [-0.285, 1.02, 1], [-0.215, 1.065, 1], [-0.145, 1.11, 0.9],
      [0.392, 1.045, 1],
      // e os que vieram depois
      ...([[-0.05, 0.05], [0.05, 0.05], [0, -0.125], [-0.095, -0.012], [0.095, -0.012]] as P[]).map(([u, v]): C => [...rot(u, v), 0.9]),
      [-0.25, 1.07, 0.9], [-0.18, 1.045, 0.9], [-0.175, 1.115, 0.9], [-0.105, 1.155, 0.9],
      [-0.055, 1.185, 0.8], [-0.028, 1.155, 0.8], [-0.07, 1.148, 0.8],
      [0.37, 1.01, 0.9], [0.4, 1.085, 0.8], [0.366, 1.085, 0.8],
      [-0.14, 0.055, 0.9], [-0.105, 0.05, 0.9], [0.14, 0.055, 0.9], [0.105, 0.05, 0.9],
    ],
  };
}
// as três coisas paradas: a jarra, a tigela, o copo
const coisas = (): Quem['formas'] => [
  { f: pano([[0, -0.028, 0.028], [0.03, -0.05, 0.05], [0.072, -0.058, 0.058], [0.11, -0.04, 0.04], [0.135, -0.02, 0.02], [0.155, -0.026, 0.026], [0.163, -0.032, 0.032]].map(([y, a, b]): [number, number, number] => [y, a - 0.24, b - 0.24]), 0.014, 0.05, () => 0), tom: 0.95 },
  { f: tubo([[-0.196, 0.118, 0.007], [-0.172, 0.095, 0.007], [-0.186, 0.066, 0.007]], 0.03, 1.2), tom: 0.95 },
  { f: pano([[0, -0.034, 0.034], [0.012, -0.034, 0.034], [0.04, -0.082, 0.082], [0.078, -0.1, 0.1], [0.086, -0.1, 0.1]].map(([y, a, b]): [number, number, number] => [y, a + 0.02, b + 0.02]), 0.014, 0.052, () => 0), tom: 0.88 },
  { f: pano([[0, -0.03, 0.03], [0.05, -0.034, 0.034], [0.09, -0.04, 0.04]].map(([y, a, b]): [number, number, number] => [y, a + 0.25, b + 0.25]), 0.014, 0.046, () => 0), tom: 1 },
];

// ══ A PAREDE INTEIRA ══ `cx` = o meio de cada nicho
export function alturasDoMural(caixa: number[], cx: number[], ppm = 104): { A: Alturas; furos: Furo[] } {
  const [a0, h0, , a1, h1] = caixa;
  const [w, h] = [Math.round((a1 - a0) * ppm), Math.round((h1 - h0) * ppm)];
  const A: Alturas = { w, h, ppm, a0, h0, z: new Float32Array(w * h), tom: new Float32Array(w * h) };
  // a laje, com os nichos e as peanhas fundos nela
  const dentroN = (x: number, y: number) => {
    let m = 9; // (distância até a beira, para dentro = negativa)
    for (const c of cx) {
      const dx = Math.abs(x - c) - NICHO.w / 2;
      const alto = NICHO.h1 - NICHO.flecha * ((x - c) / (NICHO.w / 2)) ** 2;
      m = Math.min(m, Math.max(dx, y - alto, NICHO.h0 - y), Math.max(Math.abs(x - c) - PEANHA.w / 2, y - PEANHA.h1, PEANHA.h0 - y));
    }
    return m;
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const [x, y] = [a0 + (i + 0.5) / ppm, h0 + (j + 0.5) / ppm];
      const d = dentroN(x, y);
      const k = j * w + i;
      const grao = (vn(x * 26, y * 26) - 0.5) * 0.0022 + (vn(x * 5, y * 4) - 0.5) * 0.004;
      A.z[k] = d < 0 ? 0.001 + grao * 0.8 : FACE - 0.012 * ss(0.03, 0, d) + grao;
      A.tom[k] = d < 0 ? 0.36 : 0.66;
    }
  const furos: Furo[] = [];
  const poe = (F: Quem['formas'], risca: Quem['risca'], x0: number, y0: number, meia: number, alto: number) => {
    const [i0, i1] = [Math.max(0, Math.floor((x0 - meia - a0) * ppm)), Math.min(w, Math.ceil((x0 + meia - a0) * ppm))];
    const [j0, j1] = [Math.max(0, Math.floor((y0 - h0) * ppm)), Math.min(h, Math.ceil((y0 + alto - h0) * ppm))];
    for (let j = j0; j < j1; j++)
      for (let i = i0; i < i1; i++) {
        const [x, y] = [a0 + (i + 0.5) / ppm - x0, h0 + (j + 0.5) / ppm - y0];
        let z = 0;
        let t = 0;
        for (const f of F) {
          const v = f.f(x, y);
          if (v <= 0) continue;
          if (v > z - 0.004) t = v > z ? f.tom : t;
          z = z > 0 ? smax(z, v, f.k ?? 0.006) : v;
        }
        if (z <= 0) continue;
        const k = j * w + i;
        if (t < 0.99) z = Math.max(0.003, z - risca(x, y));
        A.z[k] = z + (vn(x * 60, y * 60) - 0.5) * 0.0016;
        A.tom[k] = t;
      }
  };
  [pequena, grande, velha].forEach((q, i) => {
    const g = q();
    poe(g.formas, g.risca, cx[i], NICHO.h0, 0.56, 2.45);
    for (const [x, y, r] of g.furos) furos.push({ a: cx[i] + x, h: NICHO.h0 + y, r: 0.0125 * r });
    poe(coisas(), () => 0, cx[i], PEANHA.h0 + 0.002, 0.45, 0.18);
  });
  return { A, furos };
}
export const alturaEm = (A: Alturas, a: number, h: number) => {
  const [x, y] = [cl((a - A.a0) * A.ppm - 0.5, 0, A.w - 1.001), cl((h - A.h0) * A.ppm - 0.5, 0, A.h - 1.001)];
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j];
  const z = (p: number, q: number) => A.z[q * A.w + p];
  return (z(i, j) * (1 - u) + z(i + 1, j) * u) * (1 - v) + (z(i, j + 1) * (1 - u) + z(i + 1, j + 1) * u) * v;
};
// O DESENHO DA LUZ: em cada ponto, para onde a pedra olha (r, g), quanta luz lhe chega (b: os cantos escuros e a sombra que as coisas fazem com a luz da
// palavra, que vem do lado dela) e o tom (a)
export function luzDoMural(A: Alturas, luz: P): Uint8Array {
  const { w, h, z, ppm } = A;
  const o = new Uint8Array(w * h * 4);
  const at = (i: number, j: number) => z[cl(j, 0, h - 1) * w + cl(i, 0, w - 1)];
  // os cantos: a altura contra a média em volta, em dois tamanhos
  const borra = (r: number) => {
    const t = new Float32Array(w * h);
    const s = new Float32Array(w * h);
    for (let j = 0; j < h; j++) {
      let q = 0;
      for (let i = -r; i <= r; i++) q += at(i, j);
      for (let i = 0; i < w; i++) { t[j * w + i] = q / (2 * r + 1); q += at(i + r + 1, j) - at(i - r, j); }
    }
    const b = (i: number, j: number) => t[cl(j, 0, h - 1) * w + i];
    for (let i = 0; i < w; i++) {
      let q = 0;
      for (let j = -r; j <= r; j++) q += b(i, j);
      for (let j = 0; j < h; j++) { s[j * w + i] = q / (2 * r + 1); q += b(i, j + r + 1) - b(i, j - r); }
    }
    return s;
  };
  const [b1, b2] = [borra(Math.round(0.022 * ppm)), borra(Math.round(0.075 * ppm))];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const q = ppm / 2;
      const [nx, ny] = [-(at(i + 1, j) - at(i - 1, j)) * q, -(at(i, j + 1) - at(i, j - 1)) * q];
      const L = Math.hypot(nx, ny, 1);
      let l = 1 - cl((b1[k] - z[k]) * 22, 0, 0.5) - cl((b2[k] - z[k]) * 9, 0, 0.42);
      l *= 1 + cl((z[k] - b1[k]) * 9, 0, 0.18);
      // a sombra: um raio até a palavra, que está a 40 cm da parede
      const [x, y] = [A.a0 + (i + 0.5) / ppm, A.h0 + (j + 0.5) / ppm];
      const [dx, dy] = [luz[0] - x, luz[1] - y];
      const D = Math.hypot(dx, dy) || 1;
      const sobe = (0.5 - z[k]) / D;
      let som = 0;
      for (let s = 1; s <= 22; s++) {
        const t = 0.012 * s * (1 + s * 0.09);
        if (t > D) break;
        som = Math.max(som, (at(Math.round(i + (dx / D) * t * ppm), Math.round(j + (dy / D) * t * ppm)) - z[k] - sobe * t) * (60 / (1 + s * 0.5)));
      }
      l *= 1 - 0.62 * cl(som);
      o[k * 4] = 127.5 + (nx / L) * 127;
      o[k * 4 + 1] = 127.5 + (ny / L) * 127;
      o[k * 4 + 2] = cl(l * 0.8) * 255;
      o[k * 4 + 3] = cl(A.tom[k]) * 255;
    }
  return o;
}
