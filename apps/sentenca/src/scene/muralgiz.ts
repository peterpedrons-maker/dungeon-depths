// O MURAL A GIZ (DESIGN.md §229): o traço e as formas dos murais das salas, os mesmos da 1ª história do Contador (`ui/conto/`, o protótipo
// `?vitrine=conto`) e dos desenhos da tela de carregamento (`chalkdraw.ts`): os quadradinhos de giz, o tremor de mão, a ponta que afina, o traço
// repassado, o pó em volta; os bonecos de ampulheta com pose, as casas de adobe, o cubo em perspectiva cavaleira com o lado riscado, a faixa de
// dente de serra. As FORMAS vieram do antigo protótipo do conto do Contador; as novas (o braseiro, o
// Escrivão, a porta, o livro, a chave, o sino, a balança, a tábua) são as dos murais das salas.
// O PINTOR daqui é parado (o do conto, `contoart.ts`, risca traço a traço): pinta o desenho inteiro num canvas, de fundo transparente (o giz na
// própria parede) ou numa LAJE lisa (a pedra do painel, como a da praça do conto), com ou sem o SULCO (a sombra de um pixel embaixo e à direita
// do traço: o desenho TALHADO e caiado dos relevos, que continua talhado, só que com a mesma mão).
// Unidades: as salas usam 40 unidades por metro e 3 px por unidade (120 px por metro: de 2 a 3 m, o traço grosso tem ~2 px na tela do jogo).
import * as THREE from 'three';
import type { VItem } from '../ui/conto/vivo';
import { chaikin, chalkDot, CHALK_RGB, DUST_RGB, hash, rnd, type Plot } from './chalkdraw';

export interface CStroke {
  p: number[][];
  c?: boolean; // curva (suavizada)
  d?: boolean; // tracejado
  w?: 1 | 2 | 3; // 1 = giz fino (sombreado, detalhe); 3 = o traço mais grosso dos murais das salas (o conto o trata como 2)
  keep?: boolean; // fica na parede entre um quadro e outro (a moldura do conto)
}
export interface CDot {
  dot: [number, number, number]; // x, y, raio
}
export type CItem = CStroke | CDot;
// (DESIGN.md §324) a MASSA: gente e coisas cheias de giz, com as formas dos filmes do Contador (`ui/conto/gente.ts`; quem as faz é `muralgente.ts`)
export interface CMassa {
  v: VItem[];
}
export type MItem = CItem | CMassa;

// ── as formas ──
const rad = (a: number) => (a * Math.PI) / 180;
export const circle = (cx: number, cy: number, rx: number, ry = rx, n = 10): number[][] => {
  const o: number[][] = [];
  for (let i = 0; i <= n; i++) o.push([cx + Math.sin((i / n) * Math.PI * 2) * rx, cy - Math.cos((i / n) * Math.PI * 2) * ry]);
  return o;
};
export const spiral = (cx: number, cy: number, r: number, turns: number, n = 16): number[][] => {
  const o: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = u * turns * Math.PI * 2;
    o.push([cx + Math.cos(a) * r * u, cy + Math.sin(a) * r * u]);
  }
  return o;
};

// o boneco de AMPULHETA (o corpo de dois triângulos, como nas gravuras de pedra): cabeça redonda, ombros, cintura num ponto, quadril; braços e
// pernas de dois riscos. Ângulos em graus a partir de "para baixo", positivos para fora do corpo; `lean` inclina tudo em volta dos pés
export interface Pose {
  la?: [number, number];
  ra?: [number, number];
  ll?: [number, number];
  rl?: [number, number];
  lean?: number;
  skirt?: boolean;
}
export function person(x: number, gy: number, h: number, o: Pose = {}): CItem[] {
  const la = o.la ?? [18, 8];
  const ra = o.ra ?? [18, 8];
  const ll = o.ll ?? [9, 3];
  const rl = o.rl ?? [9, 3];
  const r = 0.085 * h;
  const lean = rad(o.lean ?? 0);
  const tf = ([px, py]: number[]) => [x + px * Math.cos(lean) - py * Math.sin(lean), gy + px * Math.sin(lean) + py * Math.cos(lean)];
  const ys = -h + 2 * r + 0.06 * h;
  const sw = 0.14 * h;
  const yw = -0.5 * h;
  const yh = o.skirt ? -0.26 * h : -0.42 * h;
  const hw = o.skirt ? 0.15 * h : 0.1 * h;
  const dir = (side: number, a: number) => [side * Math.sin(rad(a)), Math.cos(rad(a))];
  const limb = (side: number, sx: number, sy: number, a: [number, number], l1: number, l2: number) => {
    const d1 = dir(side, a[0]);
    const e = [sx + d1[0] * l1, sy + d1[1] * l1];
    const d2 = dir(side, a[1]);
    return [[sx, sy], e, [e[0] + d2[0] * l2, e[1] + d2[1] * l2]];
  };
  const out: CItem[] = [
    { p: circle(0, -h + r, r * 0.9, r, 9).map(tf), c: true },
    { p: [[0, -h + 2 * r], [0, ys]].map(tf) },
    { p: [[-sw, ys], [sw, ys], [0, yw], [-sw, ys + 0.01]].map(tf) },
    { p: [[0, yw], [-hw, yh], [hw, yh], [0.02, yw]].map(tf) },
    { p: limb(-1, -sw, ys, la, 0.21 * h, 0.19 * h).map(tf) },
    { p: limb(1, sw, ys, ra, 0.21 * h, 0.19 * h).map(tf) },
  ];
  // (as pernas: do quadril até o chão, coxa e canela; o pé é um risquinho para fora)
  const legLen = -yh;
  const L = limb(-1, -hw * 0.6, yh, ll, legLen * 0.52, legLen * 0.5);
  const R = limb(1, hw * 0.6, yh, rl, legLen * 0.52, legLen * 0.5);
  L[2][1] = Math.min(L[2][1], 0);
  R[2][1] = Math.min(R[2][1], 0);
  out.push({ p: [...L, [L[2][0] - 0.07 * h, L[2][1]]].map(tf) }, { p: [...R, [R[2][0] + 0.07 * h, R[2][1]]].map(tf) });
  return out;
}

// uma casa de adobe: paredes, o teto chato com a ponta das vigas, a porta em arco, janelas; `step` = o degrau no teto; `ladder` = a escada
// encostada; `band` = a faixa de dente de serra na fachada
export function house(x: number, gy: number, w: number, h: number, o: { door?: number; win?: [number, number][]; step?: boolean; ladder?: boolean; band?: boolean; bricks?: boolean; round?: [number, number] } = {}): CItem[] {
  const t = gy - h;
  const out: CItem[] = [
    { p: [[x, gy], [x, t], [x + w, t], [x + w, gy]] },
    { p: [[x - 0.9, t - 0.1], [x + w + 0.9, t - 0.1]] },
  ];
  for (let vx = x + 1.2; vx < x + w - 0.6; vx += 2.3) out.push({ dot: [vx, t + 0.9, 0.32] });
  if (o.step) out.push({ p: [[x + w * 0.28, t], [x + w * 0.28, t - 2.4], [x + w * 0.72, t - 2.4], [x + w * 0.72, t]] }, { p: [[x + w * 0.4, t - 2.4], [x + w * 0.4, t - 3.8], [x + w * 0.6, t - 3.8], [x + w * 0.6, t - 2.4]] });
  if (o.door !== undefined) {
    const dx = x + w * o.door;
    const dh = Math.min(h * 0.55, 5.2);
    out.push({ p: [[dx - 1.25, gy], [dx - 1.25, gy - dh + 1.2], [dx - 0.8, gy - dh + 0.3], [dx, gy - dh], [dx + 0.8, gy - dh + 0.3], [dx + 1.25, gy - dh + 1.2], [dx + 1.25, gy]], c: true });
  }
  for (const [u, v] of o.win ?? []) {
    const wx = x + w * u;
    const wy = t + h * v;
    out.push({ p: [[wx - 0.8, wy - 0.8], [wx + 0.8, wy - 0.8], [wx + 0.8, wy + 0.8], [wx - 0.8, wy + 0.8], [wx - 0.8, wy - 0.75]], w: 1 });
  }
  if (o.round) out.push({ p: circle(x + w * o.round[0], t + h * o.round[1], 1.1), c: true, w: 1 });
  if (o.band) {
    const by = t + 2.6;
    const p: number[][] = [];
    for (let k = 0, xx = x + 0.6; xx <= x + w - 0.6; k++, xx += 1.1) p.push([xx, by + (k % 2 ? 0.9 : 0)]);
    out.push({ p, w: 1 });
  }
  if (o.bricks) {
    const r = (a: number) => (Math.sin(a * 12.9898 + x * 78.233) * 43758.5453) % 1;
    for (let k = 0; k < 4; k++) {
      const bx = x + 1 + Math.abs(r(k)) * (w - 3.5);
      const byy = t + 3.5 + Math.abs(r(k + 7)) * (h - 6);
      out.push({ p: [[bx, byy], [bx + 1.6, byy]], w: 1 });
    }
  }
  if (o.ladder) {
    const lx = x + w + 0.4;
    out.push({ p: [[lx, gy], [lx + 2.2, t - 1.6]], w: 1 }, { p: [[lx + 1.4, gy], [lx + 3.6, t - 1.6]], w: 1 });
    for (let k = 1; k < 5; k++) {
      const u = k / 5;
      out.push({ p: [[lx + 2.2 * u, gy - (h + 1.6) * u], [lx + 1.4 + 2.2 * u, gy - (h + 1.6) * u]], w: 1 });
    }
  }
  return out;
}

export const sun = (cx: number, cy: number, r: number): CItem[] => {
  const out: CItem[] = [{ p: circle(cx, cy, r, r, 14), c: true }, { p: spiral(cx, cy, r * 0.7, 1.7), c: true, w: 1 }];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.2;
    const l = k % 2 ? 1.4 : 2.3;
    out.push({ p: [[cx + Math.cos(a) * (r + 0.8), cy + Math.sin(a) * (r + 0.8)], [cx + Math.cos(a) * (r + 0.8 + l), cy + Math.sin(a) * (r + 0.8 + l)]] });
  }
  return out;
};
export const bird = (x: number, y: number, s = 1): CItem => ({ p: [[x - 1.6 * s, y - 0.5 * s], [x - 0.7 * s, y - 0.4 * s], [x, y + 0.4 * s], [x + 0.7 * s, y - 0.4 * s], [x + 1.6 * s, y - 0.5 * s]], c: true, w: 1 });
export const ground = (x0: number, x1: number, y: number): CItem[] => {
  const out: CItem[] = [];
  let x = x0;
  let k = 0;
  while (x < x1) {
    const e = Math.min(x1, x + 9 + ((k * 7) % 5));
    out.push({ p: [[x, y + ((k * 3) % 2) * 0.15], [(x + e) / 2, y - 0.2], [e, y + 0.1]], c: true });
    x = e + 0.9;
    k++;
  }
  return out;
};
export const pebbles = (pts: [number, number][]): CItem[] => pts.map(([x, y]) => ({ dot: [x, y, 0.3] }));
export const sprouts = (x0: number, x1: number, gy: number): CItem[] => {
  const out: CItem[] = [];
  for (let x = x0; x <= x1; x += 2.2) out.push({ p: [[x - 0.7, gy - 1.4], [x, gy], [x + 0.7, gy - 1.6]], w: 1 }, { p: [[x, gy], [x, gy - 2]], w: 1 });
  return out;
};
export const jar = (cx: number, y0: number): CItem[] => [
  { p: [[cx - 0.6, y0], [cx - 1.3, y0 - 0.8], [cx - 1.5, y0 - 1.8], [cx - 0.8, y0 - 2.7], [cx - 0.5, y0 - 3.2], [cx + 0.5, y0 - 3.2], [cx + 0.8, y0 - 2.7], [cx + 1.5, y0 - 1.8], [cx + 1.3, y0 - 0.8], [cx + 0.6, y0], [cx - 0.55, y0]], c: true },
  { p: [[cx - 1.2, y0 - 1.6], [cx - 0.6, y0 - 1.1], [cx, y0 - 1.6], [cx + 0.6, y0 - 1.1], [cx + 1.2, y0 - 1.6]], w: 1 },
];
export const oven = (cx: number, gy: number, r: number): CItem[] => {
  const dome: number[][] = [];
  for (let i = 0; i <= 10; i++) dome.push([cx - r * Math.cos((i / 10) * Math.PI), gy - r * 0.95 * Math.sin((i / 10) * Math.PI)]);
  return [
    { p: dome, c: true },
    { p: [[cx - 1.1, gy], [cx - 1.1, gy - 1.4], [cx, gy - 2.1], [cx + 1.1, gy - 1.4], [cx + 1.1, gy]], c: true },
    // a chama, pequena, na boca
    { p: [[cx - 0.6, gy], [cx - 0.3, gy - 1.1], [cx, gy - 0.5], [cx + 0.25, gy - 1.3], [cx + 0.6, gy]], c: true, w: 1 },
    // a fumaça, um caracol que sobe
    { p: [[cx + 0.3, gy - r], [cx + 1.3, gy - r - 1.5], [cx + 0.2, gy - r - 3], [cx + 1.4, gy - r - 4.6], [cx + 0.6, gy - r - 6.2]], c: true, d: true },
  ];
};
export const goat = (x: number, gy: number, s: number): CItem[] => [
  { p: [[x - 2.6 * s, gy - 2.6 * s], [x - 1.6 * s, gy - 3.4 * s], [x + 1.6 * s, gy - 3.3 * s], [x + 2.4 * s, gy - 2.7 * s], [x + 1.8 * s, gy - 2 * s], [x - 1.8 * s, gy - 2 * s], [x - 2.6 * s, gy - 2.55 * s]], c: true },
  { p: [[x - 1.8 * s, gy - 2 * s], [x - 2 * s, gy]] },
  { p: [[x - 1 * s, gy - 2 * s], [x - 0.9 * s, gy]] },
  { p: [[x + 1.1 * s, gy - 2 * s], [x + 1.2 * s, gy]] },
  { p: [[x + 1.8 * s, gy - 2.1 * s], [x + 2.1 * s, gy]] },
  // o pescoço e a cabeça, os chifres para trás, a barbicha
  { p: [[x + 2.2 * s, gy - 3 * s], [x + 3 * s, gy - 4.4 * s], [x + 3.8 * s, gy - 4.3 * s], [x + 3.6 * s, gy - 3.7 * s], [x + 2.9 * s, gy - 3.7 * s]], c: true },
  { p: [[x + 3.1 * s, gy - 4.4 * s], [x + 2.5 * s, gy - 5.6 * s], [x + 1.7 * s, gy - 5.4 * s]], c: true, w: 1 },
  { p: [[x + 3.6 * s, gy - 3.7 * s], [x + 3.5 * s, gy - 3 * s]], w: 1 },
  { p: [[x - 2.6 * s, gy - 2.7 * s], [x - 3.2 * s, gy - 3.4 * s]], w: 1 },
];
// a PEDRA DE CONTAR: uma estela com grupos de cinco riscados (quatro e o que corta): alguém já contava ali
export const stela = (x0: number, x1: number, gy: number, h: number, n: number): CItem[] => {
  const t = gy - h;
  const out: CItem[] = [{ p: [[x0, gy], [x0, t + 1.2], [x0 + 0.6, t + 0.2], [(x0 + x1) / 2, t - 0.2], [x1 - 0.6, t + 0.2], [x1, t + 1.2], [x1, gy]], c: true }];
  let k = 0;
  let row = 0;
  while (k < n) {
    const y = t + 1.8 + row * 3.4;
    let xx = x0 + 0.9;
    for (let gi = 0; gi < 5 && k < n; gi++, k++) {
      if (gi === 4) out.push({ p: [[x0 + 0.5, y + 2.1], [xx + 0.2, y + 0.4]], w: 1 });
      else {
        out.push({ p: [[xx, y], [xx + 0.1, y + 2.4]], w: 1 });
        xx += 0.9;
      }
    }
    row++;
  }
  return out;
};
// um dadinho de brincar (quadrado com pontos), em pé ou no ar
export const smallDie = (cx: number, cy: number, s: number, pips: number): CItem[] => {
  const h = s / 2;
  const out: CItem[] = [{ p: [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h], [cx - h, cy - h + 0.05]], w: 1 }];
  const at: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]] };
  for (const [u, v] of at[pips] ?? []) out.push({ dot: [cx + u * h * 0.5, cy + v * h * 0.5, 0.25] });
  return out;
};
// a contagem do Contador em pontos (o desenho dos números da língua: n1 o do meio, n2 a diagonal, n3 a diagonal com o meio), sem moldura
export const pipCount = (cx: number, cy: number, n: number, g = 1.2): CItem[] => {
  const cells: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8] };
  return (cells[n] ?? []).map((i) => ({ dot: [cx + ((i % 3) - 1) * g, cy + (Math.floor(i / 3) - 1) * g, 0.42] as [number, number, number] }));
};
// um quique: a parábola de (x0, y0) a (x1, y1), com o alto em `top` (0 = cai do céu: só a metade que desce)
export const hop = (x0: number, y0: number, x1: number, y1: number, top: number): number[][] => {
  const o: number[][] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    if (!top) o.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u * u]);
    else o.push([x0 + (x1 - x0) * u, (y0 + (y1 - y0) * u) - (4 * u * (1 - u)) * (Math.max(y0, y1) - top)]);
  }
  return o;
};
export const puff = (x: number, gy: number, dir: number): CItem[] => [
  { p: [[x, gy], [x + dir * 1.2, gy - 1.1], [x + dir * 2.4, gy - 0.6], [x + dir * 2.1, gy - 1.8], [x + dir * 3.2, gy - 2]], c: true, w: 1 },
  { p: [[x + dir * 0.6, gy - 0.2], [x + dir * 0.9, gy - 2.1], [x + dir * 1.8, gy - 2.9]], c: true, w: 1 },
];

// o SOMBREADO RISCADO dentro de um polígono convexo (o lado da Casa na sombra): riscos paralelos a `ang` graus, a cada `step` unidades, que
// não encostam na borda (feito à mão)
export function hatch(poly: number[][], step: number, ang: number, margin = 0.5): CItem[] {
  const d = [Math.cos(rad(ang)), Math.sin(rad(ang))];
  const n = [-d[1], d[0]];
  const proj = poly.map(([x, y]) => x * n[0] + y * n[1]);
  const lo = Math.min(...proj);
  const hi = Math.max(...proj);
  const out: CItem[] = [];
  for (let off = lo + step * 0.6; off < hi - step * 0.3; off += step) {
    const ts: number[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const pa = a[0] * n[0] + a[1] * n[1] - off;
      const pb = b[0] * n[0] + b[1] * n[1] - off;
      if ((pa <= 0 && pb > 0) || (pa > 0 && pb <= 0)) {
        const u = pa / (pa - pb);
        const x = a[0] + (b[0] - a[0]) * u;
        const y = a[1] + (b[1] - a[1]) * u;
        ts.push(x * d[0] + y * d[1]);
      }
    }
    if (ts.length < 2) continue;
    const t0 = Math.min(...ts) + margin;
    const t1 = Math.max(...ts) - margin;
    if (t1 - t0 < 0.6) continue;
    out.push({ p: [[n[0] * off + d[0] * t0, n[1] * off + d[1] * t0], [n[0] * off + d[0] * t1, n[1] * off + d[1] * t1]], w: 1 });
  }
  return out;
}

// A CASA: um cubo enorme em perspectiva cavaleira (a frente, o alto e o lado direito), com os pontos das faces como FUROS (anéis). As faces
// seguem um dado de verdade: 1, 2 e 3 se encontram num canto; os opostos somam sete
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.25, 0.25], [0.75, 0.75]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
};
export function house3d(x: number, gy: number, s: number, dx: number, dy: number, faces: { front: number; top: number; side: number }): CItem[] {
  const t = gy - s;
  const out: CItem[] = [
    { p: [[x, gy], [x, t], [x + s, t], [x + s, gy], [x - 0.1, gy]] }, // a frente
    { p: [[x, t], [x + dx, t - dy], [x + s + dx, t - dy], [x + s, t]] }, // o alto
    { p: [[x + s + dx, t - dy], [x + s + dx, gy - dy], [x + s, gy]] }, // o lado
  ];
  const ring = (cx: number, cy: number, rx: number, ry: number): CItem => ({ p: circle(cx, cy, rx, ry, 10), c: true });
  const R = s * 0.075;
  const big = (n: number) => (n === 1 ? R * 1.6 : R);
  for (const [u, v] of PIPS[faces.front] ?? []) out.push(ring(x + u * s, t + v * s, big(faces.front), big(faces.front)));
  // o alto: (u ao longo da frente, v de trás (0) para a frente (1))
  for (const [u, v] of PIPS[faces.top] ?? []) out.push(ring(x + u * s + (1 - v) * dx, t - (1 - v) * dy, big(faces.top), big(faces.top) * (dy / (s * 0.62))));
  for (const [u, v] of PIPS[faces.side] ?? []) out.push(ring(x + s + u * dx, t + v * s - u * dy, big(faces.side) * (dx / (s * 0.62)), big(faces.side)));
  // o sombreado do lado, com os riscos interrompidos em volta dos furos (o furo fica limpo, lê como buraco)
  const holes = (PIPS[faces.side] ?? []).map(([u, v]) => [x + s + u * dx, t + v * s - u * dy]);
  const hr = R * 1.55;
  for (const h of hatch([[x + s, t], [x + s + dx, t - dy], [x + s + dx, gy - dy], [x + s, gy]], 1.5, 62, 0.45)) {
    const [a, b] = (h as CStroke).p;
    let cur: number[][] = [];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d <= L; d += 0.25) {
      const pt = [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L];
      const inside = holes.some(([hx, hy]) => Math.hypot((pt[0] - hx) / (dx / (s * 0.62)), pt[1] - hy) < hr);
      if (!inside) cur.push(pt);
      else if (cur.length) {
        if (cur.length > 2) out.push({ p: [cur[0], cur[cur.length - 1]], w: 1 });
        cur = [];
      }
    }
    if (cur.length > 2) out.push({ p: [cur[0], cur[cur.length - 1]], w: 1 });
  }
  return out;
}
// a escada de fora, encostada na Casa: o corrimão e os degraus
export function stair(x0: number, y0: number, x1: number, y1: number, n: number): CItem[] {
  const out: CItem[] = [{ p: [[x0, y0], [x1, y1]] }, { p: [[x0 + 2.2, y0], [x1 + 0.9, y1 + 0.2]], w: 1 }];
  for (let k = 1; k < n; k++) {
    const u = k / n;
    const ax = x0 + (x1 - x0) * u;
    const ay = y0 + (y1 - y0) * u;
    const bx = x0 + 2.2 + (x1 + 0.9 - x0 - 2.2) * u;
    out.push({ p: [[ax, ay], [bx, ay]], w: 1 });
  }
  return out;
}


// ══ AS FORMAS DOS MURAIS DAS SALAS ══
// a FAIXA DE DENTE DE SERRA (a moldura do conto): uma linha e os dentes; `dir` = para onde os dentes apontam (1 = para baixo)
export function serra(x0: number, x1: number, y: number, dir = 1, dente = 2.2, alt = 1.7): CItem[] {
  const p: number[][] = [];
  for (let k = 0, x = x0 + 0.4; x <= x1 - 0.4 + 1e-6; k++, x += dente / 2) p.push([x, y + dir * (k % 2 ? 0.5 + alt : 0.5)]);
  return [{ p: [[x0, y], [x1, y]] }, { p, w: 1 }];
}
// a moldura de um painel de w × h: a faixa em cima (a linha e os dentes) e embaixo (os dentes entre duas linhas), como no mural do Contador
export function moldura(w: number, h: number, m = 1.2, dente = 2.2, alt = 1.7): CItem[] {
  return [...serra(m, w - m, m, 1, dente, alt), ...serra(m, w - m, h - m - alt - 1.3, 1, dente, alt), { p: [[m, h - m], [w - m, h - m]] }];
}
// uma língua de fogo: gota pontuda, com a ponta um pouco torta (a das chamas de `chalkdraw.ts`)
const lingua = (cx: number, base: number, h: number, w: number, fino = false): CItem => ({
  p: [[cx - w / 2, base], [cx - w * 0.46, base - h * 0.4], [cx - w * 0.16, base - h * 0.75], [cx + w * 0.06, base - h], [cx + w * 0.14, base - h * 0.72], [cx + w * 0.46, base - h * 0.38], [cx + w / 2, base]],
  c: true,
  ...(fino ? { w: 1 as const } : {}),
});
// o BRASEIRO da Casa (o pé, a haste com o nó, a bacia com a faixa riscada e a borda), de pé em (cx, gy), com a bacia de largura `w` (a altura
// é ~1,1 w). `fogo` = a altura da chama (0 = apagado: só os carvões na bacia, sem fumaça; ~w = chama alta); `forte` = o contorno no traço grosso
export function braseiro(cx: number, gy: number, w: number, fogo = 0, forte = true): CItem[] {
  const W: { w?: 3 } = forte ? { w: 3 } : {};
  const top = gy - w * 1.08;
  const bh = w * 0.36;
  const mid = (top + bh + gy) / 2;
  const out: CItem[] = [
    { p: [[cx - w / 2 - w * 0.06, top], [cx + w / 2 + w * 0.06, top]], ...W }, // a borda
    { p: [[cx - w / 2, top], [cx - w * 0.43, top + bh * 0.62], [cx - w * 0.26, top + bh], [cx + w * 0.26, top + bh], [cx + w * 0.43, top + bh * 0.62], [cx + w / 2, top]], c: true, ...W }, // a bacia
    { p: [[cx - w * 0.07, top + bh], [cx - w * 0.05, mid], [cx - w * 0.1, gy - w * 0.1]] }, // a haste
    { p: [[cx + w * 0.07, top + bh], [cx + w * 0.05, mid], [cx + w * 0.1, gy - w * 0.1]] },
    { p: [[cx - w * 0.15, mid], [cx + w * 0.15, mid]] }, // o nó
    { p: [[cx - w * 0.36, gy], [cx - w * 0.12, gy - w * 0.11], [cx + w * 0.12, gy - w * 0.11], [cx + w * 0.36, gy]], ...W }, // o pé
  ];
  // a faixa riscada da bacia (dentes)
  const zz: number[][] = [];
  for (let k = 0; k <= 6; k++) zz.push([cx - w * 0.33 + (k * w * 0.66) / 6, top + bh * (k % 2 ? 0.62 : 0.28)]);
  if (w >= 8) out.push({ p: zz, w: 1 }); // (num braseiro miúdo o enfeite vira borrão)
  if (fogo > 0) {
    out.push(lingua(cx - w * 0.21, top - 0.3, fogo * 0.62, w * 0.3), lingua(cx + w * 0.02, top - 0.3, fogo, w * 0.34), lingua(cx + w * 0.24, top - 0.3, fogo * 0.72, w * 0.28));
    if (w >= 8) out.push(lingua(cx + w * 0.02, top - 0.5, fogo * 0.45, w * 0.14, true)); // o miolo da chama
    // as fagulhas
    out.push({ dot: [cx - w * 0.34, top - fogo * 0.95, 0.32] }, { dot: [cx + w * 0.38, top - fogo * 1.08, 0.32] }, { dot: [cx + w * 0.1, top - fogo * 1.28, 0.28] });
  } else {
    // os carvões frios
    for (const [u, v] of [[-0.3, 0.5], [-0.1, 0.85], [0.12, 0.5], [0.31, 0.8]]) out.push({ dot: [cx + w * u, top - v, 0.36] });
  }
  return out;
}
// o ESCRIVÃO como os condenados o desenham (o de `chalkdraw.ts`, «figura»): o capuz pontudo, a túnica que alarga, as mangas em sino, os dois
// olhos; de pé em (cx, gy), com `h` de altura. `pena` = o braço direito estendido com a pena (o do mural da Biblioteca)
export function escrivao(cx: number, gy: number, h: number, pena = false): CItem[] {
  const k = h / 67;
  const M = (pts: number[][]) => pts.map(([x, y]) => [cx + (x - 50) * k, gy + (y - 73) * k]);
  const out: CItem[] = [
    { p: M([[50, 6], [44, 16], [40, 28], [40, 36]]), c: true, w: 3 },
    { p: M([[50, 6], [56, 16], [60, 28], [60, 36]]), c: true, w: 3 },
    { p: M([[40, 36], [44, 38], [50, 38.5], [56, 38], [60, 36]]), c: true },
    { p: M([[41, 38], [33, 72]]), w: 3 },
    { p: M([[59, 38], [67, 72]]), w: 3 },
    { p: M([[33, 72], [50, 73], [67, 72]]), c: true, w: 3 },
    { p: M([[41, 42], [30, 56], [37, 59], [43, 50]]), c: true },
    { p: M([[50, 39], [50, 71]]), w: 1 },
    { dot: [cx - 3.5 * k, gy - 46 * k, 1.5 * k] },
    { dot: [cx + 3.5 * k, gy - 46 * k, 1.5 * k] },
  ];
  // a barra da túnica, em dentes
  const zz: number[][] = [];
  for (let i = 0; i <= 10; i++) zz.push([cx + (-15 + i * 3) * k, gy + (i % 2 ? -3.2 : -6.2) * k]);
  out.push({ p: zz, w: 1 });
  if (pena) out.push({ p: M([[59, 42], [73, 53], [78, 47], [66, 42]]), c: true }, { p: M([[76, 50], [84, 27]]) }, { p: M([[84, 27], [89, 33], [81, 38]]), w: 1 }, { p: M([[84, 27], [80, 31], [80.5, 37]]), w: 1 });
  else out.push({ p: M([[59, 42], [70, 56], [63, 59], [57, 50]]), c: true });
  return out;
}
// a PORTA da Casa: o arco, as três tábuas, as duas ferragens, a argola e a soleira; de pé em (cx, gy), com `h` de altura
export function porta(cx: number, gy: number, h: number): CItem[] {
  const w = h * 0.56;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const sp = gy - h * 0.66; // onde o arco nasce
  const top = gy - h;
  return [
    { p: [[x0, gy], [x0, sp]], w: 3 },
    { p: [[x0, sp], [x0 + w * 0.06, sp - (sp - top) * 0.55], [x0 + w * 0.26, top + (sp - top) * 0.1], [cx, top], [x1 - w * 0.26, top + (sp - top) * 0.1], [x1 - w * 0.06, sp - (sp - top) * 0.55], [x1, sp]], c: true, w: 3 },
    { p: [[x1, sp], [x1, gy]], w: 3 },
    { p: [[x0 - w * 0.2, gy + 0.4], [x1 + w * 0.2, gy + 0.4]], w: 3 }, // a soleira
    { p: [[cx - w * 0.17, gy], [cx - w * 0.17, top + (sp - top) * 0.2]], w: 1 }, // as tábuas
    { p: [[cx + w * 0.17, gy], [cx + w * 0.17, top + (sp - top) * 0.2]], w: 1 },
    { p: [[x0, gy - h * 0.25], [x1, gy - h * 0.25]] }, // as ferragens
    { p: [[x0, gy - h * 0.6], [x1, gy - h * 0.6]] },
    { p: circle(cx + w * 0.3, gy - h * 0.42, h * 0.045), c: true }, // a argola
    { dot: [x0 + w * 0.12, gy - h * 0.25, 0.4] },
    { dot: [x0 + w * 0.12, gy - h * 0.6, 0.4] },
  ];
}
// o LIVRO, fechado e grosso, deitado de quina: a capa, a lombada com os nervos, o miolo de folhas e a fita; o canto de baixo à esquerda em (x, gy)
export function livro(x: number, gy: number, w: number): CItem[] {
  const h = w * 0.72;
  const dx = w * 0.2;
  const dy = w * 0.16;
  const t = gy - h;
  const out: CItem[] = [
    { p: [[x, gy], [x, t], [x + w, t], [x + w, gy], [x - 0.05, gy]], w: 3 }, // a capa
    { p: [[x, t], [x + dx, t - dy], [x + w + dx, t - dy], [x + w, t]] }, // o miolo, em cima
    { p: [[x + w + dx, t - dy], [x + w + dx, gy - dy], [x + w, gy]] }, // o corte das folhas
    { p: [[x + w * 0.16, gy], [x + w * 0.16, t]] }, // a lombada
    { p: [[x + w * 0.42, t + h * 0.3], [x + w * 0.78, t + h * 0.3], [x + w * 0.78, t + h * 0.68], [x + w * 0.42, t + h * 0.68], [x + w * 0.42, t + h * 0.32]], w: 1 }, // o quadro da capa
    { dot: [x + w * 0.6, t + h * 0.49, 0.45] },
    { p: [[x + w * 0.66, gy], [x + w * 0.64, gy + h * 0.16], [x + w * 0.7, gy + h * 0.12]], w: 1 }, // a fita
  ];
  for (const v of [0.22, 0.5, 0.78]) out.push({ p: [[x, t + h * v], [x + w * 0.16, t + h * v]], w: 1 }); // os nervos
  for (const u of [0.3, 0.55, 0.8]) out.push({ p: [[x + w + dx * u, t - dy * u + 0.6], [x + w + dx * u, gy - dy * u - 0.6]], w: 1 }); // as folhas
  return out;
}
// o livro ABERTO (o de quem lê), visto de frente: as duas páginas com as linhas da escrita; o meio da lombada em (cx, cy)
export function livroAberto(cx: number, cy: number, w: number): CItem[] {
  const h = w * 0.34;
  const out: CItem[] = [
    { p: [[cx, cy - h * 0.8], [cx - w * 0.25, cy - h], [cx - w / 2, cy - h * 0.82], [cx - w / 2, cy + h * 0.8], [cx - w * 0.25, cy + h * 0.62], [cx, cy + h * 0.85]], c: true, w: 3 },
    { p: [[cx, cy - h * 0.8], [cx + w * 0.25, cy - h], [cx + w / 2, cy - h * 0.82], [cx + w / 2, cy + h * 0.8], [cx + w * 0.25, cy + h * 0.62], [cx, cy + h * 0.85]], c: true, w: 3 },
    { p: [[cx, cy - h * 0.8], [cx, cy + h * 0.85]] },
  ];
  for (const s of [-1, 1]) for (const v of [-0.4, 0, 0.38]) out.push({ p: [[cx + s * w * 0.1, cy + h * (v - 0.06)], [cx + s * w * 0.4, cy + h * (v - 0.14)]], w: 1 });
  return out;
}
// a CHAVE, grande, de ferro, deitada: o anel, o colar, a haste e os dois dentes; o meio do anel em (x, cy), o comprimento `l`
export function chave(x: number, cy: number, l: number): CItem[] {
  const r = l * 0.17;
  return [
    { p: circle(x, cy, r, r, 12), c: true, w: 3 },
    { p: circle(x, cy, r * 0.45, r * 0.45, 8), c: true, w: 1 },
    { p: [[x + r, cy], [x + l - r, cy]], w: 3 }, // a haste
    { p: [[x + r + l * 0.08, cy - r * 0.42], [x + r + l * 0.08, cy + r * 0.42]] }, // o colar
    { p: [[x + l * 0.62, cy], [x + l * 0.62, cy + r * 1.15], [x + l * 0.7, cy + r * 1.15], [x + l * 0.7, cy]] }, // os dentes
    { p: [[x + l * 0.78, cy], [x + l * 0.78, cy + r * 0.8], [x + l * 0.83, cy + r * 0.8], [x + l - r, cy + r * 0.8], [x + l - r, cy]] },
  ];
}
// o SINO de mão: o cabo, a campana, a boca, o badalo e o som (dois arcos de cada lado); a boca em (cx, gy), a altura `h`
export function sino(cx: number, gy: number, h: number): CItem[] {
  const w = h * 0.62;
  const sh = gy - h * 0.66; // o ombro da campana
  const out: CItem[] = [
    { p: [[cx - w * 0.07, sh], [cx - w * 0.07, gy - h * 0.94], [cx + w * 0.07, gy - h * 0.94], [cx + w * 0.07, sh]] }, // o cabo
    { p: [[cx - w * 0.16, gy - h * 0.95], [cx + w * 0.16, gy - h * 0.95]], w: 3 },
    { p: [[cx - w / 2 - w * 0.06, gy - h * 0.1], [cx - w * 0.4, gy - h * 0.22], [cx - w * 0.33, gy - h * 0.5], [cx - w * 0.2, sh], [cx, sh - h * 0.04], [cx + w * 0.2, sh], [cx + w * 0.33, gy - h * 0.5], [cx + w * 0.4, gy - h * 0.22], [cx + w / 2 + w * 0.06, gy - h * 0.1]], c: true, w: 3 }, // a campana
    { p: [[cx - w / 2 - w * 0.06, gy - h * 0.1], [cx, gy - h * 0.04], [cx + w / 2 + w * 0.06, gy - h * 0.1]], c: true, w: 3 }, // a boca
    { p: [[cx - w * 0.3, gy - h * 0.3], [cx + w * 0.3, gy - h * 0.3]], w: 1 }, // a cinta
    { p: [[cx, gy - h * 0.06], [cx, gy + h * 0.02]] }, // o badalo
    { dot: [cx, gy + h * 0.06, h * 0.05] },
  ];
  for (const s of [-1, 1])
    for (const k of [1, 1.45]) out.push({ p: [[cx + s * w * 0.72 * k, gy - h * 0.42], [cx + s * w * 0.84 * k, gy - h * 0.24], [cx + s * w * 0.72 * k, gy - h * 0.06]], c: true, w: 1 });
  return out;
}
// uma TÁBUA de escrita em pé (a pedra arredondada em cima, como a pedra de contar do conto), com `n` linhas de escrita (pontos e riscos, sem
// forma de símbolo) e, se `marca`, o quadradinho vazio do lugar da marca, embaixo à direita
export function tabua(x0: number, x1: number, gy: number, h: number, n: number, marca = false): CItem[] {
  const t = gy - h;
  const w = x1 - x0;
  const out: CItem[] = [{ p: [[x0, gy], [x0, t + w * 0.16], [x0 + w * 0.08, t + w * 0.03], [(x0 + x1) / 2, t - w * 0.03], [x1 - w * 0.08, t + w * 0.03], [x1, t + w * 0.16], [x1, gy]], c: true, w: 3 }];
  const y0 = t + h * 0.2;
  const y1 = gy - h * (marca ? 0.34 : 0.14);
  for (let k = 0; k < n; k++) {
    const y = n > 1 ? y0 + ((y1 - y0) * k) / (n - 1) : (y0 + y1) / 2;
    // cada linha: riscos curtos e pontos alternados (escrita vista de longe)
    let x = x0 + w * 0.14;
    let i = k;
    while (x < x1 - w * 0.2) {
      const l = w * (i % 3 === 0 ? 0.2 : 0.11);
      if (i % 4 === 2) out.push({ dot: [x + 0.4, y, 0.34] });
      else out.push({ p: [[x, y], [Math.min(x1 - w * 0.14, x + l), y]], w: 1 });
      x += (i % 4 === 2 ? 0.8 : l) + w * 0.09;
      i++;
    }
  }
  if (marca) {
    const s = w * 0.2;
    const mx = x1 - w * 0.16 - s;
    const my = gy - h * 0.1 - s;
    out.push({ p: [[mx, my], [mx + s, my], [mx + s, my + s], [mx, my + s], [mx, my + 0.05]] });
  }
  return out;
}
// a BALANÇA: a base, o poste, o fiel, o travessão (com `tilt` unidades de desnível: 0 = igual), os tirantes e os dois pratos; devolve também onde
// fica o fundo de cada prato (para pôr coisas neles). (cx, gy) = o meio da base; `h` = a altura; `arm` = o meio braço
export function balanca(cx: number, gy: number, h: number, arm: number, tilt = 0, queda = 0.36): { items: CItem[]; pans: [number, number][] } {
  const top = gy - h;
  const by = top + h * 0.1;
  const pw = arm * 0.46;
  const drop = h * queda; // (quanto os pratos pendem abaixo do travessão)
  const items: CItem[] = [
    { p: [[cx - arm * 0.36, gy], [cx - arm * 0.14, gy - h * 0.06], [cx + arm * 0.14, gy - h * 0.06], [cx + arm * 0.36, gy]], w: 3 },
    { p: [[cx, gy - h * 0.06], [cx, by]], w: 3 },
    { p: [[cx - arm * 0.1, by + h * 0.09], [cx, by - h * 0.09], [cx + arm * 0.1, by + h * 0.09], [cx - arm * 0.1, by + h * 0.09]] }, // o fiel
    { p: [[cx - arm, by + tilt], [cx + arm, by - tilt]], w: 3 },
    { dot: [cx - arm, by + tilt, 0.5] },
    { dot: [cx + arm, by - tilt, 0.5] },
  ];
  const pans: [number, number][] = [];
  for (const s of [-1, 1]) {
    const px = cx + s * arm;
    const py = by - s * tilt + drop;
    items.push({ p: [[px, by - s * tilt], [px - pw, py]], w: 1 }, { p: [[px, by - s * tilt], [px + pw, py]], w: 1 });
    items.push({ p: [[px - pw - 0.8, py], [px - pw * 0.7, py + h * 0.07], [px + pw * 0.7, py + h * 0.07], [px + pw + 0.8, py]], c: true, w: 3 });
    pans.push([px, py]);
  }
  return { items, pans };
}
// a mesma forma, espelhada em volta de x = cx (para um boneco ou uma coisa olhar para o outro lado)
export const espelho = (items: CItem[], cx: number): CItem[] => items.map((it) => ('dot' in it ? { dot: [2 * cx - it.dot[0], it.dot[1], it.dot[2]] } : { ...it, p: it.p.map(([x, y]) => [2 * cx - x, y]) }));
// a fala: três riscos curtos que saem da boca para o lado `dir`
export const fala = (x: number, y: number, dir: number, s = 1): CItem[] => [
  { p: [[x, y - 1.3 * s], [x + dir * 3 * s, y - 2.8 * s]] },
  { p: [[x, y], [x + dir * 3.6 * s, y]] },
  { p: [[x, y + 1.3 * s], [x + dir * 3 * s, y + 2.8 * s]] },
];

// ── as formas do PRÓLOGO em mural (`ui/conto/prologo.ts`, docs/PROLOGO_MURAL.md) ──
// a ESTRELA que cai: um ponto maior em (x0, y0), com quatro tiquinhos em cruz, e o rabo comprido, curvo e tracejado, que desce até (x1, y1)
export function estrelaCadente(x0: number, y0: number, x1: number, y1: number, r = 1.0): CItem[] {
  const out: CItem[] = [{ dot: [x0, y0, r] }];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) out.push({ p: [[x0 + dx * (r + 0.7), y0 + dy * (r + 0.7)], [x0 + dx * (r + 1.9), y0 + dy * (r + 1.9)]], w: 1 });
  // o rabo: um arco que sai quase deitado e mergulha no fim
  const p: number[][] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    p.push([x0 + r + 0.8 + (x1 - x0 - r - 0.8) * u, y0 + 0.4 + (y1 - y0 - 0.4) * u * u * (0.55 + 0.45 * u)]);
  }
  out.push({ p, c: true, d: true });
  return out;
}
// o CLARÃO onde ela encosta: `n` riscos retos, curtos e finos, abertos em leque entre os ângulos a0 e a1 (graus; 0 = para a direita, 90 = para
// baixo), a `d` do ponto. Só riscos: nada de língua de fogo
export function clarao(x: number, y: number, n: number, a0: number, a1: number, d = 1.2, l = 2.6): CItem[] {
  const out: CItem[] = [];
  for (let k = 0; k < n; k++) {
    const a = rad(a0 + ((a1 - a0) * k) / Math.max(1, n - 1));
    const ll = k % 2 ? l * 0.62 : l;
    out.push({ p: [[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a) * (d + ll), y + Math.sin(a) * (d + ll)]], w: 1 });
  }
  return out;
}

// ══ O PINTOR (parado) ══
export interface MuralOpt {
  w: number; // a caixa do desenho (unidades)
  h: number;
  ppu?: number; // px por unidade (padrão 3)
  seed?: number;
  fundo?: 'laje' | 'nada'; // a laje lisa do painel (opaca) ou o giz solto na parede (transparente)
  sulco?: boolean; // talhado: a sombra de um pixel embaixo e à direita do traço
  tone?: number; // quanto o giz devolve da luz (0,7 nas paredes das salas, como os desenhos de `chalkTexture`)
  pedra?: [number, number, number]; // a cor da laje
  traco?: number; // a largura do traço comum, em px (padrão 2; o fino tem um a menos, o grosso um a mais)
  campo?: number; // (§324; sem laje) o campo do desenho REBAIXADO na pedra da tábua: quanto ele a escurece (0..1). Sem linha nenhuma em volta (moldura talhada = confirmado)
  longe?: boolean; // (§324) visto de longe, cada ponto da tela pega a média do que cobre: não chuvisca quando se anda (de perto, o pixel nítido de sempre)
  gasto?: number; // 0..1: quanto do giz o tempo levou (esfregões tortos, como os desenhos apagados de `chalkdraw.ts`)
}
// os pedaços de um tracejado: `on` px riscados, `off` px de vão
function dashes(pts: number[][], on: number, off: number): number[][][] {
  const out: number[][][] = [];
  let acc = 0;
  let cur: number[][] = [];
  const period = on + off;
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1];
    const [x1, y1] = pts[k];
    const L = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 0; d < L; d += 0.5) {
      const u = d / (L || 1);
      const ph = (acc + d) % period;
      if (ph < on) cur.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
      else if (cur.length) {
        if (cur.length > 1) out.push(cur);
        cur = [];
      }
    }
    acc += L;
  }
  if (cur.length > 1) out.push(cur);
  return out;
}
// ── a MASSA (§324) ── o cheio dos filmes, para uma parede vista de longe: em vez de um grão que é giz ou nada (na parede, o pixel da tela não é o do desenho, e
// o grão vira chuvisco), cada forma tem o SEU tom liso, entre o fundo do sulco (0) e o giz (1). Os códigos na folha: ESCURO + 0..NIV
const FUNDO_RGB = [21, 17, 15]; // (o fundo do sulco)
const ESCURO = 10;
const NIV = 24;
const TOM_V: Record<number, number> = { [-2]: 0, [-1]: 0.7, 0: 0.86, 1: 0.93, 2: 1, 3: 1, 4: 0.5, 5: 0.7 }; // (os tons de vivo.ts, para o nível; −2 = o fundo do sulco)
function pintaMassa(tone: Int8Array, W: number, H: number, sc: number, v: VItem[]) {
  const poe = (x: number, y: number, c: number) => {
    if (x >= 0 && y >= 0 && x < W && y < H) tone[y * W + x] = c;
  };
  const nivel = (k: number, t?: number) => ESCURO + Math.round(Math.min(1, k * (t === undefined ? 1 : (TOM_V[t] ?? 1))) * NIV);
  for (const it of v) {
    if ('f' in it) {
      const P = it.f;
      const c = nivel(it.k, it.t);
      // (cada lado da forma dá um cruzamento a cada linha que atravessa; depois, enche-se entre eles, dois a dois)
      let y0 = H;
      let y1 = -1;
      for (const q of P) {
        const y = q[1] * sc;
        if (y < y0) y0 = Math.max(0, Math.floor(y));
        if (y > y1) y1 = Math.min(H - 1, Math.ceil(y));
      }
      if (y1 < y0) continue;
      const xs: number[][] = Array.from({ length: y1 - y0 + 1 }, () => []);
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const [a, b] = P[i][1] < P[j][1] ? [P[i], P[j]] : [P[j], P[i]];
        const [ya, yb] = [a[1] * sc, b[1] * sc];
        if (ya === yb) continue;
        const m = ((b[0] - a[0]) * sc) / (yb - ya);
        for (let y = Math.max(y0, Math.ceil(ya - 0.5)); y + 0.5 < yb && y <= y1; y++) xs[y - y0].push(a[0] * sc + (y + 0.5 - ya) * m);
      }
      for (let y = y0; y <= y1; y++) {
        const l = xs[y - y0];
        if (l.length > 2) l.sort((m, n) => m - n);
        for (let i = 0; i + 1 < l.length; i += 2) {
          const [m, n] = l[i] < l[i + 1] ? [l[i], l[i + 1]] : [l[i + 1], l[i]];
          tone.fill(c, y * W + Math.max(0, Math.min(W, Math.round(m))), y * W + Math.max(0, Math.min(W, Math.round(n))));
        }
      }
    } else if ('dot' in it) {
      const R = Math.max(0.6, it.dot[2] * sc);
      const [cx, cy] = [it.dot[0] * sc, it.dot[1] * sc];
      for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= R * R + 0.3) poe(x, y, nivel(1, it.t));
    } else if ('p' in it) {
      const p = it.c ? chaikin(it.p) : it.p;
      const s = Math.max(1, Math.round((it.fino ? 0 : (it.e ?? 0.6)) * sc));
      const c = it.apaga ? ESCURO + 1 : nivel(0.94, it.t);
      for (let k = 1; k < p.length; k++) {
        const [x0, y0, x1, y1] = [p[k - 1][0] * sc, p[k - 1][1] * sc, p[k][0] * sc, p[k][1] * sc];
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(x0 + ((x1 - x0) * i) / n - s / 2);
          const y = Math.round(y0 + ((y1 - y0) * i) / n - s / 2);
          for (let yy = y; yy < y + s; yy++) for (let xx = x; xx < x + s; xx++) poe(xx, yy, c);
        }
      }
    }
  }
}
// o desenho inteiro num canvas (RGBA)
export function muralCanvas(items: MItem[], o: MuralOpt): HTMLCanvasElement {
  const sc = o.ppu ?? 3;
  const W = Math.max(8, Math.round(o.w * sc));
  const H = Math.max(8, Math.round(o.h * sc));
  const seed = o.seed ?? 1;
  const rr = rnd(seed * 131 + 7);
  const gasto = o.gasto ?? 0;
  const traco = o.traco ?? 2;
  const tone = new Int8Array(W * H).fill(-2);
  const levou = (px: number, py: number) => {
    const streak = 0.55 + 0.45 * Math.sin(px * 0.13 + py * 0.5 + seed) * Math.sin(py * 0.21 - px * 0.05);
    return hash(px + seed * 31, py * 3 + 7) < gasto * (0.55 + 0.6 * streak);
  };
  const plot: Plot = (px, py, k) => {
    if (px < 0 || py < 0 || px >= W || py >= H) return;
    if (gasto > 0 && levou(px, py)) return;
    const i = py * W + px;
    if (tone[i] >= k && tone[i] > -2 && tone[i] < ESCURO) return; // (por cima de uma massa, o traço risca sempre)
    tone[i] = k;
  };
  const J = 0.95 / sc; // o tremor de mão (~1 px)
  const stroke = (pts: number[][], size: number) => {
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (L < 0.5) return;
    const again = rr() < 0.3;
    const ox = (rr() - 0.5) * 1.4;
    const oy = (rr() - 0.5) * 1.4;
    let acc = 0;
    for (let k = 1; k < pts.length; k++) {
      const [x0, y0] = pts[k - 1];
      const [x1, y1] = pts[k];
      const l = Math.hypot(x1 - x0, y1 - y0);
      for (let d = 0; d <= l; d += 0.5) {
        const u = d / (l || 1);
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u;
        const f = (acc + d) / L;
        const s = size > 1 && (f < 0.07 || f > 0.93) ? size - 1 : size; // (as pontas afinam)
        chalkDot(plot, x, y, s);
        if (again && hash(Math.round(x * 3), Math.round(y * 3)) < 0.5) chalkDot(plot, x + ox, y + oy, 1);
      }
      acc += l;
    }
  };
  for (const it of items) {
    if ('v' in it) {
      pintaMassa(tone, W, H, sc, it.v);
      continue;
    }
    if ('dot' in it) {
      const cx = (it.dot[0] + (rr() - 0.5) * J * 0.5) * sc;
      const cy = (it.dot[1] + (rr() - 0.5) * J * 0.5) * sc;
      const R = Math.max(0.8, it.dot[2] * sc);
      for (let yy = Math.floor(cy - R); yy <= Math.ceil(cy + R); yy++)
        for (let xx = Math.floor(cx - R); xx <= Math.ceil(cx + R); xx++)
          if ((xx - cx) ** 2 + (yy - cy) ** 2 <= R * R + 0.35) {
            const h = hash(xx * 5 + 1, yy * 9 + 2);
            if (h > 0.08) plot(xx, yy, h < 0.4 ? 1 : 2);
          }
      continue;
    }
    let pts = it.p.map(([x, y]) => [(x + (rr() - 0.5) * J) * sc, (y + (rr() - 0.5) * J) * sc]);
    if (it.c) pts = chaikin(pts);
    const size = it.w === 1 ? Math.max(1, traco - 1) : it.w === 3 ? traco + 1 : traco;
    if (it.d) for (const p of dashes(pts, 2.4 * sc, 2.0 * sc)) stroke(p, size);
    else stroke(pts, size);
  }
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const d = img.data;
  const k0 = o.tone ?? 0.7;
  const laje = (o.fundo ?? 'nada') === 'laje';
  const base = o.pedra ?? [82, 78, 80];
  // as manchas largas da laje (a pedra não é chapada)
  const blobs = Array.from({ length: 6 }, () => [rr() * W, rr() * H, 14 + rr() * 30, rr() < 0.5 ? -1 : 1]);
  // (a cor de cada nível da massa, feita uma vez; e uma linha de cada vez, que é o que o navegador acelera depressa: isto corre ao abrir o jogo)
  const niveis = Float32Array.from({ length: (NIV + 1) * 3 }, (_, n) => FUNDO_RGB[n % 3] + ((CHALK_RGB[2][n % 3] * 255 * k0 - FUNDO_RGB[n % 3]) * Math.floor(n / 3)) / NIV);
  const [b0, b1, b2] = base;
  const sulco = !!o.sulco;
  const campo = o.campo ?? 0;
  const linha = (y: number) => {
    const na = laje ? blobs.filter((b) => ((y - b[1]) * 1.3) ** 2 < b[2] * b[2]) : [];
    let i = y * W;
    let q = i * 4;
    for (let x = 0; x < W; x++, i++, q += 4) {
      const k = tone[i];
      if (k >= ESCURO) {
        // (a massa: o giz esfregado na pedra, com o grão dela; no giz solto, sem sulco, o escuro é a própria parede)
        if (!laje && !sulco && k < ESCURO + 4) continue;
        const g = k === ESCURO ? 1 : 1 + (hash(x * 3 + seed, y * 5 + 2) - 0.5) * 0.16 + (hash((x >> 1) + 9, (y >> 1) + seed) - 0.5) * 0.12;
        const n = (k - ESCURO) * 3;
        d[q] = niveis[n] * g;
        d[q + 1] = niveis[n + 1] * g;
        d[q + 2] = niveis[n + 2] * g;
        d[q + 3] = 255;
        if (gasto > 0) {
          // (gasta: a pedra volta, em esfregões tortos, e o sulco se enche de pó; nada de furos)
          const w = Math.min(0.85, gasto * (0.9 + 1.5 * Math.sin(x * 0.045 + y * 0.11 + seed) * Math.sin(y * 0.07 - x * 0.02) + (hash((x + y) >> 2, seed + ((x - y) >> 4)) < 0.16 ? 1.1 : 0)));
          if (w > 0) {
            d[q] += (b0 - d[q]) * w;
            d[q + 1] += (b1 - d[q + 1]) * w;
            d[q + 2] += (b2 - d[q + 2]) * w;
          }
        }
        continue;
      }
      if (k > -2) {
        const col = k < 0 ? DUST_RGB : CHALK_RGB[k];
        d[q] = col[0] * 255 * k0;
        d[q + 1] = col[1] * 255 * k0;
        d[q + 2] = col[2] * 255 * k0 * 0.98;
        d[q + 3] = 255;
        continue;
      }
      // o sulco: a sombra do corte (o pixel de cima à esquerda é traço)
      if (sulco && x > 0 && y > 0 && tone[i - W - 1] >= 0 && tone[i - W - 1] < ESCURO) {
        d[q] = 21;
        d[q + 1] = 17;
        d[q + 2] = 15;
        d[q + 3] = 255;
        continue;
      }
      if (!laje) {
        // (o campo: os cantos cortados; junto da beira de cima e da esquerda, a sombra do degrau)
        if (campo > 0 && Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y) > 7) {
          d[q] = 16;
          d[q + 1] = 13;
          d[q + 2] = 12;
          d[q + 3] = 255 * Math.min(0.95, campo * (y < 3 || x < 2 ? 1.6 : 1));
        }
        continue;
      }
      let m = 0.97 + (hash((x >> 1) * 3 + seed, (y >> 1) * 7 + 5) - 0.5) * 0.07;
      for (let n = 0; n < na.length; n++) {
        const z = na[n];
        const a = x - z[0];
        const b = (y - z[1]) * 1.3;
        const q2 = a * a + b * b;
        if (q2 < z[2] * z[2]) m += z[3] * 0.05 * (1 - Math.sqrt(q2) / z[2]);
      }
      // a quina de cima e da esquerda pega a luz; a de baixo e a da direita, na sombra (a laje sai um dedo da parede)
      if (y === 0 || x === 0) m *= 1.32;
      else if (y === H - 1 || x === W - 1) m *= 0.5;
      else if (y === H - 2 || x === W - 2) m *= 0.78;
      d[q] = b0 * m; // (o canal corta em 255 sozinho)
      d[q + 1] = b1 * m;
      d[q + 2] = b2 * m;
      d[q + 3] = 255;
    }
  };
  for (let y = 0; y < H; y++) linha(y);
  g.putImageData(img, 0, 0);
  return c;
}
// a textura de um desenho já pintado: o pixel nítido; `longe` = com as reduções dele, para a distância
export function texturaDe(cv: HTMLCanvasElement, longe = false) {
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = longe ? THREE.NearestMipmapLinearFilter : THREE.NearestFilter;
  t.generateMipmaps = longe;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export const muralTexture = (items: MItem[], o: MuralOpt) => texturaDe(muralCanvas(items, o), o.longe);
