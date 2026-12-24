// O ROSTO DE PERTO (DESIGN.md §265): uma cabeça em 3D (a testa, as órbitas, o nariz, a maçã, os lábios, o queixo, o cabelo em lençóis de fios), virada de
// três quartos, que se levanta para o céu. O relevo (relevo.ts) dá a luz; por cima, a mão desenha o que é risco: as pálpebras, os cílios, a íris, a
// sobrancelha fio por fio, as narinas, a linha da boca, as mechas coladas e a água que desce.
// As medidas são as de uma pessoa: os olhos no meio da cabeça, a testa, o nariz e o queixo em três partes iguais, cinco olhos de largura.
import { liso3, relevo, tubo3, type Malha } from './relevo';
import { cl, mix, roda, type VItem } from './vivo';

const G = Math.PI / 180;
const gs = (d: number, s: number) => Math.exp(-(d * d) / (2 * s * s));
// uma tabela lisa: pares [y, valor]
const curva = (T: number[][]) => {
  const p = liso3(T, 8);
  return (y: number) => {
    if (y <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return mix(p[i - 1][1], p[i][1], (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1));
    return p[p.length - 1][1];
  };
};
// a meia largura e a frente (o perfil, sem o nariz) em cada altura: do alto da cabeça (−24) à curva de baixo do queixo (25)
const LARG = curva([[-24, 0.2], [-22.6, 5.6], [-19, 10.2], [-14, 13.2], [-9, 14.4], [-4, 14.5], [1, 14.2], [5, 13.8], [9, 13.0], [13, 11.7], [16.5, 9.8], [19.5, 7.4], [21.4, 5.4], [23.2, 3.8], [25, 2.4]]);
const FRENTE = curva([[-24, 1], [-22.6, 8], [-19, 14], [-14, 18], [-9, 19.7], [-5, 20.1], [-2, 18.9], [2, 18.8], [6, 19.2], [9.5, 19.8], [12, 20.2], [14.6, 20], [16.6, 18.8], [19, 19.6], [21, 19], [22.4, 16.6], [24, 11], [25, 6]]);
// a altura da pele em (x, y): a cabeça + tudo o que sai dela ou entra nela
const pele = (x: number, y: number, abre = 1): number => {
  const W = Math.max(0.3, LARG(y));
  const m = Math.min(1, Math.abs(x) / W);
  let z = FRENTE(y) * Math.max(0, 1 - m ** 2.25) ** 0.52;
  const a = Math.abs(x);
  // o nariz: o osso, a ponta, as asas; por baixo ele acaba de uma vez
  const u = (y + 3.4) / 11;
  if (u > 0) {
    const h = y < 7.2 ? 0.9 + 4.3 * Math.min(1, u) ** 1.25 : 5.2 * Math.max(0, 1 - ((y - 7.2) / 1.9) ** 2);
    z += h * gs(x, y < 7.2 ? 1.05 + 0.55 * Math.min(1, u) : 1.75) * cl((y + 3.4) / 2);
  }
  z += 0.7 * gs(x, 1.35) * gs(y - 6.6, 1.3);
  z += 2.0 * gs(a - 2.35, 0.85) * gs(y - 7.7, 1.05);
  z -= 0.5 * gs(a - 3.6, 0.6) * gs(y - 7.6, 1.2);
  // a órbita, o olho dentro dela, o osso da sobrancelha
  z -= 2.7 * gs(a - 5.7, 3.1) * gs(y + 1.9, 2.2) + 0.9 * gs(a - 2.9, 1.1) * gs(y + 1.6, 1.6);
  z += (1.75 + 0.25 * (1 - abre)) * gs(a - 6.0, 1.95) * gs(y + 0.9, 1.45);
  z += 0.75 * gs(a - 6.4, 3.6) * gs(y + 5.6, 1.2);
  // a maçã do rosto, a face que afunda, o canto do queixo, o sulco ao lado da boca
  z += 1.25 * gs(a - 9.2, 2.6) * gs(y - 3.6, 2.4) - 1.0 * gs(a - 8.6, 2.2) * gs(y - 10.4, 3) + 0.5 * gs(a - 9.6, 1.8) * gs(y - 14, 2.4);
  z -= 0.32 * gs(a - (4.4 + 0.28 * (y - 9)), 0.55) * gs(y - 10.4, 2.2);
  // os lábios
  z += 1.1 * gs(x, 2.9) * gs(y - 12.1, 0.7) + 1.35 * gs(x, 2.5) * gs(y - 14.1, 0.8) - 0.95 * gs(x, 3.0) * gs(y - 13.0, 0.36);
  z -= 0.28 * gs(x, 0.45) * gs(y - 10.3, 0.9) + 0.45 * gs(a - 5.0, 0.7) * gs(y - 12.9, 0.7);
  // o queixo
  z += 1.1 * gs(x, 2.6) * gs(y - 19.4, 1.7);
  return z;
};
// (a grade do rosto, calculada uma vez: por quadro, só a pálpebra muda de altura)
const NU = 72;
const NV = 104;
let GRADE: { x: number; y: number; z: number; d: number; c: number }[][] | null = null;
const grade = () => (GRADE ??= Array.from({ length: NV + 1 }, (_, j) => {
  const y = -24 + (49 * j) / NV;
  const W = LARG(y);
  return Array.from({ length: NU + 1 }, (_, i) => {
    const x = W * Math.sin(((-1 + (2 * i) / NU) * Math.PI) / 2);
    const z = pele(x, y, 1);
    return { x, y, z, d: pele(x, y, 0) - z, c: (1 - 0.42 * noLabio(x, y)) * (1 - 0.1 * gs(Math.abs(x) - 6, 3) * gs(y + 2.4, 1.6)) };
  });
}));
const noLabio = (x: number, y: number): number => {
  const a = Math.abs(x);
  if (a > 4.9) return 0;
  const f = 1 - (a / 4.9) ** 1.8;
  const cima = 13 - 1.6 * f - 0.25 * gs(a - 1, 0.6) + 0.3 * gs(x, 0.45);
  const baixo = 13 + 2.05 * f;
  return cl((y - cima) / 0.35) * cl((baixo - y) / 0.35);
};
export interface Rosto {
  x: number; // onde fica (o meio da cabeça)
  y: number;
  e: number; // o tamanho
  vira: number; // graus: > 0 = para a direita de quem olha
  ergue: number; // graus: a cabeça para trás, o rosto para o céu
  rola?: number;
  abre: number; // os olhos, 0..1
  paz: number; // 0 = a testa franzida; 1 = solta
  boca?: number; // entreaberta, 0..1
  molha: number; // 0..1: a pele e o cabelo molhados
  olhar?: [number, number];
  t: number;
}
const vis = (p: number[]) => p[2] > 0;
export function rosto3(o: Rosto): { i: VItem[]; P: (x: number, y: number, dz?: number) => number[]; ve: (p: number[]) => boolean } {
  const ca = Math.cos(o.vira * G), sa = Math.sin(o.vira * G), cp = Math.cos(o.ergue * G), sp = Math.sin(o.ergue * G), cr = Math.cos((o.rola ?? 0) * G), sr = Math.sin((o.rola ?? 0) * G);
  // (gira na base do crânio; `w` = quanto este ponto acompanha a cabeça: o cabelo comprido e o pescoço ficam)
  const Q = (p: number[], w = 1): number[] => {
    const y0 = p[1] - 11;
    const z0 = p[2] + 5;
    const y1 = y0 * cp - z0 * sp;
    const z1 = y0 * sp + z0 * cp;
    const x2 = p[0] * ca + z1 * sa;
    const z2 = -p[0] * sa + z1 * ca;
    const x3 = x2 * cr - y1 * sr;
    const y3 = x2 * sr + y1 * cr;
    const q = [mix(p[0], x3, w), mix(y0, y3, w) + 11, mix(z0, z2, w) - 5];
    const f = 1 / (1 - q[2] * 0.0042);
    return [o.x + q[0] * f * o.e, o.y + (q[1] - 4) * f * o.e + 4 * o.e, q[2] * o.e];
  };
  const P = (x: number, y: number, dz = 0) => Q([x, y, pele(x, y, o.abre) + dz]);
  const ms: Malha[] = [];
  // ── a cabeça ──
  const gd = grade();
  const cab = gd.map((l) => l.map((g) => Q([g.x, g.y, g.z + g.d * (1 - o.abre)])));
  ms.push({ p: cab, cor: (i, j) => gd[j][i].c, id: 1, mole: 1.6 * o.e, brilho: 0.1 + 0.34 * o.molha });
  // (a nuca e o lado: um ovo por trás, para nada ficar oco)
  // ── a orelha ──
  for (const l of [-1, 1]) {
    const an = [[13.9, -2.6, -1.5], [15.4, -3.4, -2.8], [16, -1.2, -3.2], [15.6, 1.8, -2.8], [14.8, 4.2, -1.8], [13.6, 5.2, -0.8]].map(([a, b, c]) => Q([a * l, b, c]));
    ms.push({ p: tubo3(liso3(an, 4), () => 1.0 * o.e, { nu: 10, ach: 0.8 }), cor: () => 0.9, id: 2, mole: 0.8 * o.e });
  }
  // ── o pescoço e os ombros ──
  const pes: number[][][] = [];
  for (let j = 0; j <= 16; j++) {
    const u = j / 16;
    const y = 10 + 28 * u;
    const w = 1 - cl((u - 0.05) / 0.6);
    const rx = 8.7 - 0.9 * Math.sin(u * Math.PI * 0.8) + 3.4 * Math.max(0, u - 0.72) * 3.6 ** (1 + u);
    const l: number[][] = [];
    for (let i = 0; i <= 30; i++) {
      const g = Math.PI * (i / 30);
      const x = -Math.cos(g) * rx;
      let z = Math.sin(g) * (7.4 + 1.2 * u) - 2.4 - 2 * u;
      z += 0.8 * gs(Math.abs(x) - (6 - 4.6 * u), 0.9); // (os músculos que descem para o meio)
      z += 0.5 * gs(x, 1.2) * gs(u - 0.42, 0.12);
      l.push(Q([x, y, z], w));
    }
    pes.push(l);
  }
  ms.push({ p: pes, cor: () => 0.86, id: 3, mole: 2 * o.e, brilho: 0.4 * o.molha });
  const omb: number[][][] = [];
  for (let j = 0; j <= 14; j++) {
    const u = j / 14;
    const l: number[][] = [];
    for (let i = 0; i <= 48; i++) {
      const x = -36 + 1.5 * i;
      const a = Math.abs(x);
      // (a gola é um V raso; o ombro cai e arredonda)
      const alto = 26.6 + 3.4 * Math.exp(-((a / 6.5) ** 2)) * 1.5 + 0.0115 * Math.max(0, a - 9) ** 2 + (a > 26 ? 0.09 * (a - 26) ** 2 : 0);
      const y = alto + u * 26;
      const pr = Math.sin(a * 0.75 + 0.6 + u * 2) * 0.5 * cl((a - 7) / 8) * u;
      l.push(Q([x, y, 1 + 7.5 * Math.sin(Math.min(1, u * 2.2) * 1.57) - 0.006 * x * x + pr], 0));
    }
    omb.push(l);
  }
  ms.push({ p: omb, cor: () => 0.6, id: 4, mole: 2.4 * o.e });
  // ── o cabelo ── dois lençóis que nascem na risca (fora do meio), abraçam a cabeça e caem; a frente contorna a testa e a têmpora
  const RISCA = 2.2;
  const FR = [[RISCA, -18.6, 15.2], [6.2, -18.6, 14.6], [11.0, -14.2, 11.4], [13.9, -7, 7.6], [14.7, 0, 4.6], [14.5, 8, 3.4], [13.0, 17, 4], [12.6, 27, 6], [14.2, 38, 8.6], [14.6, 50, 9]];
  const ME = [[RISCA, -26.9, 5], [8.6, -24.4, 6], [14.4, -17.6, 5.4], [17.8, -8, 3.4], [19.0, 2, 1.6], [19.2, 11, 0.6], [18.4, 20, 1], [18.8, 29, 3], [21, 39, 6.4], [22, 50, 7]];
  const TR = [[RISCA, -26.6, -8], [9.4, -23.8, -8], [16.2, -17, -8.4], [19.2, -6, -9], [20.6, 4, -9.4], [21, 13, -9], [21.6, 22, -7.6], [23.6, 31, -5], [26.6, 41, -1.6], [28, 50, 0]];
  const lz = [-0.42, -0.62, 0.66];
  const riscos: { p: number[][]; k: number; l: number }[] = [];
  // (a massa de trás, por baixo de tudo: fecha o vão entre o pescoço e as mechas)
  const tras: number[][][] = [];
  for (let j = 0; j <= 26; j++) {
    const y = -4 + 2.1 * j;
    tras.push(Array.from({ length: 61 }, (_, i) => { const x = -1 + i / 30; return Q([x * (17.4 + 0.1 * j) + 0.7 * Math.sin(j * 0.5 + i * 0.7), y, -11 + 2.4 * Math.sin(i * 1.7) * 0.3 + 0.12 * j], 1 - cl((j - 2) / 12)); }));
  }
  ms.push({ p: tras, cor: (i, j) => 0.04 + 0.2 * Math.max(0, Math.sin(i * 2.4 + Math.sin(j * 0.5))) ** 3, cru: true, id: 7, mole: 3 * o.e });
  for (const l of [-1, 1]) {
    const NC = 110;

    const h = (n: number) => { const s = Math.sin(n * 127.1 + (l > 0 ? 311.7 : 74.7)) * 43758.5453; return s - Math.floor(s); };
    const cols: number[][][] = [];
    const tom: number[] = [];
    for (let i = 0; i <= NC; i++) {
      const u = i / NC;
      const a = u < 0.5 ? 1 - u * 2 : 0;
      const b = 1 - Math.abs(u - 0.5) * 2;
      const c = u > 0.5 ? u * 2 - 1 : 0;
      const mecha = Math.sin(u * 23 + (l > 0 ? 1 : 0)) * 0.5 + Math.sin(u * 61) * 0.3; // (as mechas: umas mais altas que as outras)
      const k: number[][] = FR.map((_, j) => {
        const p = [0, 1, 2].map((n) => FR[j][n] * a + ME[j][n] * b + TR[j][n] * c);
        const baixo = cl((j - 4) / 5);
        const x = j === 0 ? RISCA + (l > 0 ? 0.05 : -0.05) : l * (p[0] + mecha * (0.35 + 1.1 * baixo) * cl(j / 2)) + (j === 1 && l < 0 ? RISCA * 0.6 : 0);
        return [x + baixo * 1.3 * Math.sin(o.t * 1.5 + u * 5 + j * 0.6) * (1 - 0.5 * o.molha) + baixo * 2.3 * Math.sin(j * 1.35 + u * 7 + (l > 0 ? 1 : 0)), p[1] + (j < 2 ? 0 : 0), p[2] + mecha * 0.5 * cl(j / 2)];
      });
      const li = liso3(k, 5);
      cols.push(li.map((p, n) => Q(p, 1 - cl((n / li.length - 0.45) / 0.32) ** 0.8)));
      tom.push(0.2 + 0.72 * h(i) ** 1.6 * (0.65 + 0.35 * Math.sin(u * 40 + 1)) + (i % 9 === 0 ? -0.14 : 0));
    }
    for (let i = 1; i < NC; i += 2) riscos.push({ p: cols[i], k: i, l });
    const nl = cols[0].length;
    const p: number[][][] = [];
    for (let j = 0; j < nl; j++) p.push(cols.map((q) => q[j]));
    // (a luz do cabelo: cada fio com o seu tom; a faixa clara onde ele dobra para baixo; escuro para trás e para dentro)
    const luz: number[][] = p.map((ln, j) => ln.map((q, i) => {
      const u = i / NC;
      const v = j / (nl - 1);
      const s = p[Math.min(nl - 1, j + 1)][i];
      const r = p[Math.max(0, j - 1)][i];
      const d = [s[0] - r[0], s[1] - r[1], s[2] - r[2]];
      const dl = Math.hypot(d[0], d[1], d[2]) || 1;
      const co = (d[0] * lz[0] + d[1] * lz[1] + d[2] * lz[2]) / dl;
      const kj = Math.sqrt(Math.max(0, 1 - co * co)) ** 7;
      const esq = l < 0 ? 1.08 : 0.98;
      void q;
      return cl((tom[i] * (0.5 + 0.75 * kj) + 0.28 * o.molha * kj * (tom[i] > 0.4 ? 1 : 0)) * esq * (1 - 0.45 * u * cl(v * 2.4)) + 0.05, 0, 1.02);
    }));
    ms.push({ p, cor: (i, j) => luz[j][i], cru: true, id: 5 + (l > 0 ? 1 : 0), mole: 2.6 * o.e });
  }

  const R = relevo([o.x - 40 * o.e, o.y - 36 * o.e, o.x + 40 * o.e, Math.min(61, o.y + 50 * o.e)], 5.34, ms, { l: [-0.34, -0.5, 0.8], base: 0.36, forca: 0.62 }, 0.4);
  const out: VItem[] = [R.it];
  const ve = (p: number[]) => R.z(p[0], p[1]) - p[2] < 0.9 * o.e;
  // um risco sobre a pele, só onde ela se vê
  const risco = (ps: number[][], q: { e?: number; fino?: boolean; claro?: boolean; t?: number; dz?: number }) => {
    let g: number[][] = [];
    const fim = () => { if (g.length > 1) out.push({ p: g, c: true, apaga: !q.claro, e: q.e, fino: q.fino, t: q.t }); g = []; };
    for (const p of ps) { const w = P(p[0], p[1], q.dz ?? 0); if (vis(w) && ve(w)) g.push([w[0], w[1]]); else fim(); }
    fim();
  };
  const area = (ps: number[][], k: number, t?: number) => { const f = ps.map((p) => P(p[0], p[1])); out.push({ f: f.map((p) => [p[0], p[1]]), k: 0 }); if (k > 0) out.push({ f: f.map((p) => [p[0], p[1]]), k, t }); };
  // (a gola e o bordado de dentes, sobre o pano)
  for (const l of [-1, 1]) {
    const bz: number[][] = [];
    const go: number[][] = [];
    for (let i = 0; i <= 56; i++) {
      const f = (i / 56) * 24;
      const p = l > 0 ? 24 + f : 24 - f;
      const n = Math.floor(p);
      const at = (j: number) => { const a = omb[j][Math.min(48, n)]; const b = omb[j][Math.min(48, n + 1)]; return a.map((c, k) => mix(c, b[k], p - n)); };
      const g = at(1);
      const z = at(i % 2 ? 2 : 3);
      if (ve(g)) go.push([g[0], g[1]]);
      if (ve(z)) bz.push([z[0], z[1]]);
    }
    if (go.length > 1) out.push({ p: go, apaga: true, e: 0.34 });
    if (bz.length > 1) out.push({ p: bz, apaga: true, e: 0.4 });
  }
  // ── os olhos ──
  const A = o.abre;
  for (const l of [-1, 1]) {
    const L = (ps: number[][]) => ps.map(([a, b]) => [a * l, b]);
    // (as pálpebras: o canto de dentro mais baixo que o de fora; a de cima mais curva perto do nariz)
    const cima = [[2.75, 0.2], [3.6, -1.15], [4.9, -2.2], [6.2, -2.45], [7.6, -2.0], [8.7, -1.05], [9.5, -0.25]];
    const baixo = [[2.75, 0.2], [3.7, 0.75], [4.9, 1.15], [6.2, 1.3], [7.6, 1.0], [8.7, 0.4], [9.5, -0.25]];
    const alto = cima.map(([a, b], i) => [a, mix(baixo[i][1] - 0.02, b, A)]);
    if (A > 0.1) {
      const olho = [...liso3(alto, 3), ...liso3(baixo, 3).reverse()];
      area(L(olho), 0.94);
      const ix = 6.1 + (o.olhar?.[0] ?? 0) * l;
      const iy = -0.6 + (o.olhar?.[1] ?? 0);
      const la = liso3(alto, 6);
      const lb = liso3(baixo, 6);
      const em = (tb: number[][], x: number) => { for (let i = 1; i < tb.length; i++) if (x <= tb[i][0]) return mix(tb[i - 1][1], tb[i][1], (x - tb[i - 1][0]) / (tb[i][0] - tb[i - 1][0])); return tb[tb.length - 1][1]; };
      const corta = ([a, b]: number[]) => [a, Math.min(em(lb, a), Math.max(em(la, a), b))];
      const iris = roda(ix, iy, 1.95, 26, 2.0).map(corta);
      area(L(iris), 0.4, 5);
      // (a íris: raios claros e escuros, o aro, a pupila, dois reflexos do céu)
      for (let k = 0; k < 22; k++) { const g = (k / 22) * Math.PI * 2 + 0.1; const c = k % 3; risco(L([[ix + Math.cos(g) * 0.95, iy + Math.sin(g) * 0.95], [ix + Math.cos(g) * (c ? 1.55 : 1.75), iy + Math.sin(g) * (c ? 1.6 : 1.8)]].map(corta)), { fino: true, claro: c !== 0, t: c === 1 ? 1 : 0 }); }
      risco(L([...iris, iris[0]]), { e: 0.24 });
      area(L(roda(ix, iy, 0.86, 16).map(corta)), 0);
      if (A > 0.4) { const b = P(l * ix - 0.6, corta([ix, iy - 0.75])[1] + 0.15); const c = P(l * ix + 0.75, iy + 0.7); if (ve(b)) out.push({ f: roda(b[0], b[1], 0.5 * o.e, 10), k: 0 }, { f: roda(b[0], b[1], 0.5 * o.e, 10), k: 1, t: 9 }, { dot: [c[0], c[1], 0.18], t: 9 }); }
      // (a sombra da pálpebra em cima do olho; o canto de dentro)
      risco(L(alto.map(([a, b]) => [a, b + 0.35 * A])), { fino: true });
    }
    // a linha dos cílios, os cílios, a dobra da pálpebra, a de baixo
    risco(L(liso3(alto, 4)), { e: 0.56 });
    const la = liso3(alto, 4);
    for (let k = 2; k < la.length; k += 1) {
      const u = k / (la.length - 1);
      const [a, b] = la[k];
      const c = mix(1.05, -1.0, A) * (0.4 + 0.75 * u);
      const p0 = P(a * l, b);
      const p1 = P((a + 0.55 * u + 0.12) * l, b + c * 0.6, 0.5);
      const p2 = P((a + 1.1 * u + 0.1) * l, b + c, 0.8);
      if (ve(p0)) out.push({ p: [p0, p1, p2].map((p) => [p[0], p[1]]), c: true, apaga: true, fino: k % 3 !== 0, e: 0.3 });
    }
    risco(L([[2.9, mix(-1.2, -1.7, A)], [4.4, mix(-2.5, -3.2, A)], [6.2, mix(-2.9, -3.6, A)], [8.0, mix(-2.2, -3.0, A)], [9.7, -1.4]]), { e: 0.36 });
    if (A > 0.1) { risco(L(liso3(baixo.slice(1), 3)), { fino: true }); for (let k = 2; k < 6; k++) { const [a, b] = baixo[k]; risco(L([[a + 0.2, b + 0.1], [a + 0.45, b + 0.6]]), { fino: true }); } }
    risco(L([[3.6, 2.2], [5.4, 3.0], [7.6, 2.5]]), { fino: true }); // (a olheira)
    // a sobrancelha: fio por fio, rala no começo, cheia no arco, fina na ponta
    const fr = 1 - o.paz;
    for (let k = 0; k < 52; k++) {
      const u = k / 51;
      const x = 2.5 + 8.2 * u;
      const y = -5.6 - 1.9 * Math.sin(Math.min(1, u * 1.35) * Math.PI * 0.56) + 1.9 * Math.max(0, u - 0.62) + fr * (0.95 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) - 0.85 * (1 - u) ** 2);
      const gr = 0.9 * (1 - 0.72 * u ** 1.6) * (0.75 + 0.25 * cl(u * 6));
      const g = mix(-1.25, 0.25, Math.min(1, u * 1.2)) + 0.16 * Math.sin(k * 5.1);
      const c = 1.25 * (1 - 0.35 * u);
      const d = ((k * 0.618) % 1) * gr;
      risco(L([[x, y + d], [x + Math.cos(g) * c, y + d + Math.sin(g) * c * 0.8]]), { fino: k % 3 !== 0, e: 0.3 });
    }
    if (fr > 0.15) risco(L([[0.95, -7.6], [1.15, -6.4], [0.95, -5.4]]), { fino: true });
    // a narina e o fio da asa do nariz
    {
      const c = P(1.55 * l, 8.35, 0.1);
      const d = P(1.55 * l, 9.0, 0.1);
      const la2 = [P(0.85 * l, 8.7), P(2.35 * l, 8.6)];
      const ab = Math.max(0.28, Math.hypot(d[0] - c[0], d[1] - c[1]) * 0.5 + 0.011 * Math.max(0, o.ergue) * o.e);
      if (R.z(c[0], c[1]) - c[2] < 2.4 * o.e) {
        const g = Math.atan2(la2[1][1] - la2[0][1], la2[1][0] - la2[0][0]);
        const w = Math.hypot(la2[1][0] - la2[0][0], la2[1][1] - la2[0][1]) * 0.38;
        out.push({ f: roda(0, 0, w, 12, ab).map(([a, b]) => [mix(la2[0][0], la2[1][0], 0.5) + a * Math.cos(g) - b * Math.sin(g), mix(la2[0][1], la2[1][1], 0.5) + a * Math.sin(g) + b * Math.cos(g)]), k: 0 });
      }
    }
    risco(L([[2.7, 9.0], [3.5, 8.3], [3.55, 7.2], [2.9, 6.3]]), { e: 0.3 });
  }
  // ── o cabelo riscado: fio por fio, por cima do volume, uns claros e uns escuros ──
  for (const { p, k, l } of riscos) {
    const m = (k * 0.618 + (l > 0 ? 0.3 : 0)) % 1;
    const ini = Math.floor(m * 9);
    const fim = p.length - Math.floor(((m * 7) % 1) * 10);
    let g: number[][] = [];
    const solta = () => { if (g.length > 2) out.push({ p: g, c: true, fino: k % 8 !== 1, e: 0.3, apaga: m < 0.3, t: m > 0.72 ? 1 : m > 0.5 ? 0 : 5 }); g = []; };
    for (let n = ini; n < fim; n++) { if (R.z(p[n][0], p[n][1]) - p[n][2] < 0.7 * o.e) g.push([p[n][0], p[n][1]]); else solta(); }
    solta();
  }
  // ── fios soltos: na testa, na têmpora, e por fora do contorno (o cabelo nunca é um capacete) ──
  const solto = (ps: number[][], q: { e?: number; fino?: boolean; t?: number; apaga?: boolean }, w: (u: number) => number) => { const l = liso3(ps, 5); out.push({ p: l.map((p, n) => { const r = Q(p, w(n / (l.length - 1))); return [r[0], r[1]]; }), c: true, ...q }); };
  for (let k = 0; k < 10; k++) {
    const l = k % 2 ? 1 : -1;
    const a = Math.sin(k * 3.7);
    const s = Math.sin(o.t * 1.7 + k) * 0.5 * (1 - 0.6 * o.molha);
    solto([[l * (9 + a * 3), -25.2 + 0.6 * a, 4 - k * 0.6], [l * (15.4 + a * 0.8), -18.4 + a, 2 - k * 0.6], [l * (19.2 + a * 0.8) + s, -8 + a * 2, 0], [l * (20.2 + a) + s, 4 + 3 * a, -1], [l * (19.4 + 1.6 * a) + s, 16 + 3 * a, -1]], { fino: true, t: k % 3 ? 5 : 1 }, (u) => 1 - 0.3 * cl((u - 0.6) / 0.4));
  }
  for (let k = 0; k < 14; k++) {
    const l = k % 2 ? 1 : -1;
    const a = Math.sin(k * 5.3);
    const s = Math.sin(o.t * 1.3 + k) * 0.7;
    solto([[l * (18.6 + 0.5 * a), 6, -3], [l * (19 + a) + 0.4 * s, 15 + a * 2, -2], [l * (18.6 + 2.2 * a) + s, 26, 0], [l * (21 + 2.6 * a) + s, 37 + a * 3, 3]], { fino: true, t: k % 3 ? 5 : 1 }, (u) => 1 - cl((u - 0.05) / 0.5));
  }
  // (as mechas molhadas coladas na pele)
  const cola = [[[2.4, -20.4], [4.4, -15.5], [5.3, -11], [4.6, -7.4]], [[3.2, -20.2], [8.6, -14.2], [10.9, -8], [11.8, -1.5], [11.2, 4]], [[2, -20.4], [-2.6, -16], [-6.6, -11.2], [-7.8, -8]], [[1.4, -20.6], [-8.4, -14.6], [-11.9, -6.5], [-12.6, 2], [-11.2, 8.5], [-11, 12]], [[2.8, -20.4], [6.8, -15.4], [8.8, -10.6], [9.2, -7.6]], [[1.7, -20.5], [-5.4, -15.4], [-9.6, -9.6], [-10.6, -5]]];
  cola.forEach((m) => { risco(liso3(m, 4), { e: 0.3, dz: 0.2 }); risco(liso3(m.map(([a, b], i) => [a + 0.35 + 0.1 * i, b]), 4), { fino: true, dz: 0.2 }); risco(liso3(m.map(([a, b]) => [a - 0.32, b]), 4), { fino: true, claro: true, t: 1, dz: 0.2 }); });
  // ── a boca ──
  const bo = 0.1 + 0.55 * (o.boca ?? 0);
  if (bo > 0.2) area([[-3, 13], [-1.2, 12.95], [0, 13.05], [1.2, 12.95], [3, 13], [1.6, 13.05 + bo], [0, 13.15 + bo], [-1.6, 13.05 + bo]], 0);
  risco(liso3([[-4.9, 12.75], [-3.1, 13.0], [-1, 12.9], [0, 13.15], [1, 12.9], [3.1, 13.0], [4.9, 12.75]], 3), { e: 0.42 });
  risco([[-1.9, 15.7], [0, 16.0], [1.9, 15.7]], { fino: true });
  for (const l of [-1, 1]) risco([[0.55 * l, 9.6], [0.75 * l, 11.1]], { fino: true });
  for (const l of [-1, 1]) risco([[4.8 * l, 12.5], [5.25 * l, 12.95]], { e: 0.3 });
  for (const x of [-1.7, -0.5, 0.8, 1.9]) risco([[x, 13.9], [x * 1.08, 14.5]], { fino: true });
  // (as sardas: a pele de perto nunca é lisa)
  for (let k = 0; k < 34; k++) { const l = k % 2 ? 1 : -1; const x = l * (2.4 + 8 * ((k * 0.618) % 1)); const y = 2.2 + 4.6 * ((k * 0.377) % 1); const p = P(x, y); if (ve(p)) out.push({ p: [[p[0], p[1]], [p[0] + 0.12, p[1]]], fino: true, reto: true, t: 5 }); }
  return { i: out, P, ve };
}

