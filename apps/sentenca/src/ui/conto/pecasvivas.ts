// AS PEÇAS DO PRÓLOGO VIVO (DESIGN.md §261): o DADO em 3D que gira no ar, a CABRA, os CACOS de pedra, as RACHADURAS, a poeira e as nuvens (a gente e as
// mãos: gente.ts). Tudo em formas de giz (vivo.ts), em unidades do desenho.
import { rnd } from '../../scene/chalkdraw';
import { mix, roda, type VItem } from './vivo';

const TAU = Math.PI * 2;
const G = Math.PI / 180;

// ── a matriz de giro (colunas = para onde vão os eixos x, y, z do objeto; x direita, y cima, z para nós) ──
export type M3 = [number[], number[], number[]];
const vez = (m: M3, v: number[]) => [0, 1, 2].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]);
export const junta = (a: M3, b: M3): M3 => [vez(a, b[0]), vez(a, b[1]), vez(a, b[2])];
export const gx = (g: number): M3 => [[1, 0, 0], [0, Math.cos(g * G), Math.sin(g * G)], [0, -Math.sin(g * G), Math.cos(g * G)]];
export const gy = (g: number): M3 => [[Math.cos(g * G), 0, -Math.sin(g * G)], [0, 1, 0], [Math.sin(g * G), 0, Math.cos(g * G)]];
export const gz = (g: number): M3 => [[Math.cos(g * G), Math.sin(g * G), 0], [-Math.sin(g * G), Math.cos(g * G), 0], [0, 0, 1]];

// ── O DADO ── UM em cima, DOIS na frente, TRÊS à direita, QUATRO à esquerda, CINCO atrás (como a Casa, que é um dado). A face de baixo nunca se
// vê: quem gira o dado (`tomba`, `gira`) mantém o UM virado para nós, então o SEIS não aparece (ninguém mostra o seis: HISTORIA.md G3)
const PINTAS: Record<number, number[][]> = {
  1: [[0, 0]],
  2: [[-0.46, 0.46], [0.46, -0.46]],
  3: [[-0.5, 0.5], [0, 0], [0.5, -0.5]],
  4: [[-0.48, 0.48], [0.48, 0.48], [-0.48, -0.48], [0.48, -0.48]],
  5: [[-0.5, 0.5], [0.5, 0.5], [0, 0], [-0.5, -0.5], [0.5, -0.5]],
};
const LADOS: { n: number; o: number[]; u: number[]; v: number[] }[] = [
  { n: 1, o: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { n: 6, o: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: 2, o: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { n: 5, o: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
  { n: 3, o: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { n: 4, o: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
];
// `tomba` = quanto o topo vem para nós (graus, 0..90); `gira` = em volta de si; `rola` = para os lados (−85..85)
export const giro = (tomba: number, gira: number, rola = 0): M3 => junta(gx(tomba), junta(gz(rola), gy(gira)));
// (x, y) = o meio; `s` = a meia aresta
export function dado(x: number, y: number, s: number, m: M3, o: { fr?: number; e?: number; borrao?: number } = {}): VItem[] {
  const out: VItem[] = [];
  const at = (p: number[]): number[] => {
    const q = vez(m, p);
    const f = 1 / (1 - q[2] * 0.09);
    return [x + q[0] * s * f, y - q[1] * s * f];
  };
  const e = o.e ?? Math.max(0.35, s * 0.085);
  for (const l of LADOS) {
    const n = vez(m, l.o);
    if (n[2] < 0.03) continue;
    const p = (a: number, b: number) => at([0, 1, 2].map((k) => l.o[k] + l.u[k] * a + l.v[k] * b));
    const r = 0.86; // (as quinas gastas)
    const face = [p(-r, -1), p(r, -1), p(1, -r), p(1, r), p(r, 1), p(-r, 1), p(-1, r), p(-1, -r)];
    // (a luz vem de cima, da esquerda)
    const luz = Math.max(0, Math.min(1, 0.42 + 0.5 * n[1] - 0.28 * n[0]));
    out.push({ f: face, k: 0 }, { f: face, k: (o.fr ?? 1) * (0.2 + 0.72 * luz) });
    out.push({ p: [...face, face[0]], e });
    for (const [a, b] of PINTAS[l.n] ?? []) {
      const R = l.n === 1 ? 0.3 : 0.19;
      const c: number[][] = [];
      for (let k = 0; k <= 14; k++) c.push(p(a + Math.cos((k / 14) * TAU) * R, b + Math.sin((k / 14) * TAU) * R));
      out.push({ f: c, k: 0 }, { p: c, fino: true, t: 0 });
      if (s > 6) {
        // (o fundo da pinta: uma lua de claridade do lado de baixo)
        const d: number[][] = [];
        for (let k = 0; k <= 8; k++) d.push(p(a + Math.cos(Math.PI * (1.1 + (k / 8) * 0.8)) * R * 0.72, b + Math.sin(Math.PI * (1.1 + (k / 8) * 0.8)) * R * 0.72));
        out.push({ p: d, fino: true, t: 4 });
      }
    }
    // (de perto: a pedra gasta, uns riscos)
    if (s > 9) {
      const q = rnd(l.n * 91);
      for (let k = 0; k < 7; k++) {
        const a = (q() - 0.5) * 1.7;
        const b = (q() - 0.5) * 1.7;
        out.push({ p: [p(a, b), p(a + (q() - 0.5) * 0.3, b + (q() - 0.5) * 0.3)], fino: true, t: 4 });
      }
    }
  }
  return out;
}

// ── A CABRA ── o pé em (x, y), a altura do lombo `h`, para onde olha `d`; `puxa` −1..1 = a corda que a leva; `t` = o tempo; `anda` 0..1
export function cabra(x: number, y: number, h: number, d: number, t: number, puxa = 0, anda = 0): { i: VItem[]; pesc: number[] } {
  const X = (a: number) => x + a * d * h + puxa * h * 0.12;
  const Y = (b: number) => y - b * h;
  const i: VItem[] = [];
  const per = (a: number, f: number) => {
    const s = anda * 0.26 * Math.sin(t * 9 + f) - puxa * d * 0.14;
    const l = anda * Math.max(0, Math.cos(t * 9 + f)) * 0.12;
    i.push({ p: [[X(a), Y(0.5)], [X(a + s * 0.4 + 0.03), Y(0.27)], [x + (a + s) * d * h, Y(l)]], e: h * 0.1 }, { p: [[x + (a + s - 0.03) * d * h, Y(l)], [x + (a + s + 0.06) * d * h, Y(l)]], e: h * 0.09 });
  };
  per(-0.5, 0);
  per(0.42, 2.2);
  const cor = [[-0.68, 0.86], [-0.3, 0.92], [0.3, 0.9], [0.62, 1.0], [0.66, 0.66], [0.42, 0.44], [0.0, 0.38], [-0.5, 0.44], [-0.7, 0.62]].map(([a, b]) => [X(a), Y(b)]);
  i.push({ f: cor, k: 0 }, { f: cor, k: 0.6 }, { p: [...cor, cor[0]], e: h * 0.06 });
  // o pelo comprido da barriga
  for (let k = 0; k < 6; k++) i.push({ p: [[X(-0.4 + k * 0.15), Y(0.45)], [X(-0.43 + k * 0.15), Y(0.32)]], fino: true });
  per(-0.36, 3.1);
  per(0.55, 5.2);
  // o rabo em pé, que abana
  i.push({ p: [[X(-0.66), Y(0.84)], [X(-0.84 + 0.05 * Math.sin(t * 14)), Y(1.06)]], e: h * 0.08 });
  // o pescoço e a cabeça (ela estica para o lado contrário de quem puxa)
  const nx = 0.86 + puxa * d * 0.1;
  const ny = 1.28 + 0.03 * Math.sin(t * 5);
  const pe = [[0.44, 0.94], [0.62, 0.68], [nx + 0.04, ny - 0.1], [nx - 0.18, ny + 0.06]].map(([a, b]) => [X(a), Y(b)]);
  i.push({ f: pe, k: 0 }, { f: pe, k: 0.6 }, { p: [...pe, pe[0]], e: h * 0.055 });
  const ca = [[nx - 0.2, ny + 0.12], [nx + 0.02, ny + 0.2], [nx + 0.36, ny - 0.02], [nx + 0.38, ny - 0.13], [nx + 0.08, ny - 0.16], [nx - 0.16, ny - 0.08]].map(([a, b]) => [X(a), Y(b)]);
  i.push({ f: ca, k: 0 }, { f: ca, k: 0.85 }, { p: [...ca, ca[0]], e: h * 0.05 });
  i.push({ f: roda(X(nx + 0.06), Y(ny + 0.05), h * 0.035, 7), k: 0 });
  // os chifres, a orelha, a barbicha
  i.push({ p: [[X(nx - 0.06), Y(ny + 0.18)], [X(nx - 0.16), Y(ny + 0.42)], [X(nx - 0.38), Y(ny + 0.46)]], c: true, e: h * 0.06 }, { p: [[X(nx + 0.02), Y(ny + 0.18)], [X(nx - 0.04), Y(ny + 0.46)], [X(nx - 0.25), Y(ny + 0.56)]], c: true, e: h * 0.06 });
  i.push({ p: [[X(nx - 0.14), Y(ny + 0.08)], [X(nx - 0.34), Y(ny + 0.02 + 0.04 * Math.sin(t * 7))]], e: h * 0.08 }, { p: [[X(nx + 0.22), Y(ny - 0.15)], [X(nx + 0.2), Y(ny - 0.34)]], e: h * 0.05 });
  return { i, pesc: [X(0.68), Y(1.04)] };
}

// ── um caco de pedra que gira (um bloco torto) ──
export function caco(x: number, y: number, r: number, ang: number, seed: number, t?: number): VItem[] {
  const q = rnd(seed * 131 + 5);
  const n = 5 + Math.floor(q() * 3);
  const p: number[][] = [];
  for (let k = 0; k < n; k++) {
    const a = ang + (k / n) * TAU + (q() - 0.5) * 0.5;
    const d = r * (0.7 + 0.45 * q());
    p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
  }
  const c = [x + Math.cos(ang) * r * 0.2, y + Math.sin(ang) * r * 0.2];
  return [{ f: p, k: 0 }, { f: [p[0], p[1], p[2], c], k: 0.8, t }, { f: [c, p[2], p[3], ...p.slice(4), p[0]], k: 0.24, t }, { p: [...p, p[0]], e: r > 1.6 ? 0.3 : undefined, fino: r <= 1.6, t }, { p: [p[0], c, p[2]], fino: true, t }];
}

// ── uma rachadura: um galho torto de (u0, v0) para `ang` numa face (u, v em 0..1) ── A árvore inteira é sorteada UMA vez (por semente) e
// guardada; `k` 0..1 só diz até onde ela já chegou. (Sortear enquanto crescia fazia o desenho mudar de um quadro para o outro: 22/12)
interface Galho {
  p: number[][];
  d: number[]; // a que distância do começo está cada ponto
}
const ARVORES = new Map<string, Galho[]>();
export function racha(u0: number, v0: number, ang: number, l: number, seed: number, k: number): number[][][] {
  const ch = `${u0},${v0},${ang},${l},${seed}`;
  let arv = ARVORES.get(ch);
  if (!arv) {
    const q = rnd(seed * 717 + 3);
    const gs: Galho[] = [];
    const vai = (u: number, v: number, a: number, L: number, d0: number, prof: number) => {
      const g: Galho = { p: [[u, v]], d: [d0] };
      gs.push(g);
      const n = Math.max(3, Math.round(L / 0.05));
      const s = L / n;
      const alvo = a;
      for (let i = 0; i < n; i++) {
        a += (q() - 0.5) * 0.95;
        u += Math.cos(a) * s;
        v += Math.sin(a) * s;
        if (u < 0 || u > 1 || v < 0 || v > 1) break;
        g.p.push([u, v]);
        g.d.push(d0 + (i + 1) * s);
        a += (alvo - a) * 0.3;
        if (prof < 2 && i > 1 && q() < (prof ? 0.1 : 0.2)) vai(u, v, a + (q() < 0.5 ? -1 : 1) * (0.5 + q() * 0.6), L * (0.25 + 0.3 * q()), d0 + (i + 1) * s, prof + 1);
      }
    };
    vai(u0, v0, ang, l, 0, 0);
    arv = gs;
    ARVORES.set(ch, gs);
  }
  const ate = Math.max(0, k) * l * 1.6; // (os galhos mais compridos passam do tronco)
  const out: number[][][] = [];
  for (const g of arv) {
    const p: number[][] = [];
    for (let i = 0; i < g.p.length; i++) {
      if (g.d[i] <= ate) {
        p.push(g.p[i]);
        continue;
      }
      if (i && g.d[i - 1] < ate) {
        const f = (ate - g.d[i - 1]) / (g.d[i] - g.d[i - 1]);
        p.push([mix(g.p[i - 1][0], g.p[i][0], f), mix(g.p[i - 1][1], g.p[i][1], f)]);
      }
      break;
    }
    if (p.length > 1) out.push(p);
  }
  return out;
}

// ── A POEIRA E AS NUVENS ── uma MASSA de nuvem: muitas bolas que viram uma coisa só (o contorno é riscado apenas onde nenhuma outra bola o cobre),
// clara em cima e à esquerda, com umas voltas por dentro. `k` 0..1 = quanto dela ainda existe: cheia, cobre o que está atrás; se desmanchando, é só um
// véu de grãos. `chao` = até onde ela desce (sem ele, é solta no ar)
export function massa(bs: [number, number, number][], k: number, t: number, o: { tons?: [number, number]; chao?: number; e?: number } = {}): VItem[] {
  if (k <= 0.03 || !bs.length) return [];
  const [t0, t1] = o.tons ?? [5, 1];
  const cheia = k > 0.6;
  const out: VItem[] = [];
  const bola = (a: number, b: number, c: number, n = 14) => roda(a, b, c, n, c * 0.88);
  if (o.chao !== undefined) {
    const q = [...bs].sort((m, n) => m[0] - n[0]);
    const f = [[q[0][0] - q[0][2], o.chao], ...q.map(([a, b]) => [a, b]), [q[q.length - 1][0] + q[q.length - 1][2], o.chao]];
    if (cheia) out.push({ f, k: 0 });
    out.push({ f, k: 0.34 * k, t: t0, v: true });
  }
  if (cheia) for (const [a, b, c] of bs) out.push({ f: bola(a, b, c), k: 0 });
  for (const [a, b, c] of bs) out.push({ f: bola(a, b, c), k: 0.36 * k, t: t0, v: true });
  bs.forEach(([a, b, c], n) => {
    // o lado da luz
    out.push({ f: bola(a - c * 0.2, b - c * 0.24, c * 0.66, 12), k: 0.42 * k, t: t1, v: true });
    // o contorno: só os pedaços que ficam por fora
    let p: number[][] = [];
    const fecha = () => {
      if (p.length > 2 && k > 0.25) out.push({ p, c: true, e: o.e ?? 0.45, fino: k < 0.6 || c < 1.4, t: t1 });
      p = [];
    };
    for (let i = 0; i <= 22; i++) {
      const g = Math.PI * (0.98 + (i / 22) * 1.04);
      const x = a + Math.cos(g) * c;
      const y = b + Math.sin(g) * c * 0.88;
      if (bs.some(([m, w, r], j) => j !== n && ((x - m) / r) ** 2 + ((y - w) / (r * 0.88)) ** 2 < 0.94)) fecha();
      else p.push([x, y]);
    }
    fecha();
    // uma volta por dentro, que gira devagar
    if (k > 0.45 && c > 1.6 && n % 2 === 0) {
      const g0 = t * 1.6 + n * 1.9;
      out.push({ p: [0, 1, 2, 3, 4, 5].map((i) => [a + Math.cos(g0 + i * 0.55) * c * (0.62 - i * 0.085), b + Math.sin(g0 + i * 0.55) * c * (0.55 - i * 0.075)]), c: true, fino: true, t: t0 });
    }
  });
  return out;
}
// um rolo solto (a poeira do golpe, a coluna em cima da Casa)
export function rolo(x: number, y: number, r: number, seed: number, t: number, k: number, tons: [number, number] = [5, 1]): VItem[] {
  const q = rnd(seed * 53 + 11);
  const bs: [number, number, number][] = [];
  for (let n = 0; n < 7; n++) {
    const a = (n / 7) * TAU + q() * 0.7;
    const w = 0.55 + 0.45 * q();
    bs.push([x + Math.cos(a) * r * 0.72 + 0.1 * r * Math.sin(t * 1.6 + n * 2), y + Math.sin(a) * r * 0.42, r * 0.55 * w + 0.04 * r * Math.sin(t * 2.4 + n)]);
  }
  bs.push([x, y, r * 0.6]);
  return massa(bs, k, t, { tons });
}
// uma nuvem do céu: comprida, de base reta, com corcovas em cima; `k` = quanto dela existe
export function nuvem(x: number, y: number, w: number, seed: number, t: number, k = 1): VItem[] {
  if (k <= 0.02) return [];
  const q = rnd(seed * 97 + 7);
  const n = 6 + Math.floor(q() * 3);
  const topo: number[][] = [];
  const arcos: number[][][] = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const c = x - w / 2 + u * w;
    const h = w * (0.045 + 0.13 * Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.94 + 0.03))) * (0.6 + 0.5 * q())) * (1 + 0.05 * Math.sin(t * 0.7 + i));
    const l = (w / (n - 1)) * 0.66;
    const arc: number[][] = [];
    for (let g = 0; g <= 6; g++) arc.push([c - Math.cos((g / 6) * Math.PI) * l, y - Math.sin((g / 6) * Math.PI) * h]);
    arcos.push(arc);
    topo.push(...arc);
  }
  const f = [...topo, [x + w * 0.62, y], [x - w * 0.62, y]];
  const o: VItem[] = [];
  if (k > 0.7) o.push({ f, k: 0 }); // (cobre as estrelas)
  o.push({ f, k: 0.3 * k, t: 4, v: true });
  // a claridade nas corcovas, os riscos de sombra embaixo, a barra comprida e as lascas soltas
  for (const a of arcos) {
    o.push({ f: [...a.map(([p, r]) => [p - w * 0.008, y - (y - r) * 0.96]), a[0]], k: 0.2 * k, t: 5, v: true });
    if (k > 0.4) o.push({ p: a.slice(0, 6), c: true, fino: true, t: k > 0.7 ? 5 : 4 });
  }
  for (let i = 0; i < 5; i++) {
    const a = x + (q() - 0.5) * w * 0.8;
    const l = w * (0.1 + 0.2 * q());
    o.push({ p: [[a - l, y + 0.5 + i * 0.55], [a, y + 0.35 + i * 0.55], [a + l, y + 0.55 + i * 0.55]], c: true, fino: true, t: 4 });
  }
  return o;
}
// alguém que some: o giz da pessoa se solta e sobe. `u` 0..1; (x, y) = o pé; `h` = a altura
export function desfaz(x: number, y: number, h: number, seed: number, u: number, n = 60): VItem[] {
  if (u <= 0 || u >= 1) return [];
  const q = rnd(seed * 311 + 9);
  const o: VItem[] = [];
  for (let k = 0; k < n; k++) {
    const a = q();
    const l = a < 0.2 ? 0.09 : a < 0.75 ? 0.13 : 0.06; // (a cabeça, o corpo, as pernas)
    const at = q() * 0.35;
    const v = Math.max(0, (u - at) / (1 - at));
    if (v >= 1) continue;
    const px = x + (q() - 0.5) * 2 * l * h + Math.sin(v * 5 + k) * 0.05 * h * v + v * v * h * (q() - 0.2) * 0.5;
    const py = y - (1 - a) * h - v * v * h * (0.3 + 0.6 * q());
    o.push({ dot: [px, py, Math.max(0.12, Math.min(0.34, h * 0.013) * (1 - v * 0.6))], t: v > 0.55 ? 5 : v > 0.25 ? 1 : 2 });
  }
  return o;
}
