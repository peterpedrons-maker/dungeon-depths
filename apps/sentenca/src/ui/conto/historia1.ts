// A 1ª HISTÓRIA DO CONTADOR, EM DESENHO (protótipo fora do jogo: `?vitrine=conto`; ROTEIRO.md, «COMO SE CONTA»). Quatro quadros riscados a
// giz na parede da praça, no traço dos desenhos da tela de carregamento (scene/chalkdraw.ts): os mesmos quadradinhos de giz, o tremor de mão, a
// ponta que afina, o traço repassado; aqui numa composição maior, com cara de mural tribal (bonecos de ampulheta, faixas de dente de serra,
// sombreado riscado). Só a 1ª história: a cidade vivendo, a Casa, um julgamento que funciona (alguém lançado dentro dela, a Casa que rola e
// pousa). Nada do boato, da estrela, do Juiz nem dos Escrivães (são as histórias seguintes).
// As coordenadas são de uma caixa de 120 × 50 unidades (y para baixo; o chão em y = 44); o pintor (contoart.ts) a encaixa no painel.
import { T, type Tx } from '../../i18n';

export interface CStroke {
  p: number[][];
  c?: boolean; // curva (suavizada)
  d?: boolean; // tracejado
  w?: 1 | 2; // 1 = giz fino (sombreado, detalhe)
  keep?: boolean; // fica na parede entre um quadro e outro (a moldura)
}
export interface CDot {
  dot: [number, number, number]; // x, y, raio
}
export type CItem = CStroke | CDot;
export interface CFrame {
  items: CItem[];
  line: string[]; // a legenda: as palavras (ids do léxico), na ordem em que o Contador as diz
  draw: number; // segundos para riscar o quadro inteiro
}

// ── as formas ──
const rad = (a: number) => (a * Math.PI) / 180;
const circle = (cx: number, cy: number, rx: number, ry = rx, n = 10): number[][] => {
  const o: number[][] = [];
  for (let i = 0; i <= n; i++) o.push([cx + Math.sin((i / n) * Math.PI * 2) * rx, cy - Math.cos((i / n) * Math.PI * 2) * ry]);
  return o;
};
const spiral = (cx: number, cy: number, r: number, turns: number, n = 16): number[][] => {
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
interface Pose {
  la?: [number, number];
  ra?: [number, number];
  ll?: [number, number];
  rl?: [number, number];
  lean?: number;
  skirt?: boolean;
}
function person(x: number, gy: number, h: number, o: Pose = {}): CItem[] {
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
function house(x: number, gy: number, w: number, h: number, o: { door?: number; win?: [number, number][]; step?: boolean; ladder?: boolean; band?: boolean; bricks?: boolean; round?: [number, number] } = {}): CItem[] {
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

const sun = (cx: number, cy: number, r: number): CItem[] => {
  const out: CItem[] = [{ p: circle(cx, cy, r, r, 14), c: true }, { p: spiral(cx, cy, r * 0.7, 1.7), c: true, w: 1 }];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.2;
    const l = k % 2 ? 1.4 : 2.3;
    out.push({ p: [[cx + Math.cos(a) * (r + 0.8), cy + Math.sin(a) * (r + 0.8)], [cx + Math.cos(a) * (r + 0.8 + l), cy + Math.sin(a) * (r + 0.8 + l)]] });
  }
  return out;
};
const bird = (x: number, y: number, s = 1): CItem => ({ p: [[x - 1.6 * s, y - 0.5 * s], [x - 0.7 * s, y - 0.4 * s], [x, y + 0.4 * s], [x + 0.7 * s, y - 0.4 * s], [x + 1.6 * s, y - 0.5 * s]], c: true, w: 1 });
const ground = (x0: number, x1: number, y: number): CItem[] => {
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
const pebbles = (pts: [number, number][]): CItem[] => pts.map(([x, y]) => ({ dot: [x, y, 0.3] }));
const sprouts = (x0: number, x1: number, gy: number): CItem[] => {
  const out: CItem[] = [];
  for (let x = x0; x <= x1; x += 2.2) out.push({ p: [[x - 0.7, gy - 1.4], [x, gy], [x + 0.7, gy - 1.6]], w: 1 }, { p: [[x, gy], [x, gy - 2]], w: 1 });
  return out;
};
const jar = (cx: number, y0: number): CItem[] => [
  { p: [[cx - 0.6, y0], [cx - 1.3, y0 - 0.8], [cx - 1.5, y0 - 1.8], [cx - 0.8, y0 - 2.7], [cx - 0.5, y0 - 3.2], [cx + 0.5, y0 - 3.2], [cx + 0.8, y0 - 2.7], [cx + 1.5, y0 - 1.8], [cx + 1.3, y0 - 0.8], [cx + 0.6, y0], [cx - 0.55, y0]], c: true },
  { p: [[cx - 1.2, y0 - 1.6], [cx - 0.6, y0 - 1.1], [cx, y0 - 1.6], [cx + 0.6, y0 - 1.1], [cx + 1.2, y0 - 1.6]], w: 1 },
];
const oven = (cx: number, gy: number, r: number): CItem[] => {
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
const goat = (x: number, gy: number, s: number): CItem[] => [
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
const stela = (x0: number, x1: number, gy: number, h: number, n: number): CItem[] => {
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
const smallDie = (cx: number, cy: number, s: number, pips: number): CItem[] => {
  const h = s / 2;
  const out: CItem[] = [{ p: [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h], [cx - h, cy - h + 0.05]], w: 1 }];
  const at: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]] };
  for (const [u, v] of at[pips] ?? []) out.push({ dot: [cx + u * h * 0.5, cy + v * h * 0.5, 0.25] });
  return out;
};
// a contagem do Contador em pontos (o desenho dos números da língua: n1 o do meio, n2 a diagonal, n3 a diagonal com o meio), sem moldura
const pipCount = (cx: number, cy: number, n: number, g = 1.2): CItem[] => {
  const cells: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8] };
  return (cells[n] ?? []).map((i) => ({ dot: [cx + ((i % 3) - 1) * g, cy + (Math.floor(i / 3) - 1) * g, 0.42] as [number, number, number] }));
};
// um quique: a parábola de (x0, y0) a (x1, y1), com o alto em `top` (0 = cai do céu: só a metade que desce)
const hop = (x0: number, y0: number, x1: number, y1: number, top: number): number[][] => {
  const o: number[][] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    if (!top) o.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u * u]);
    else o.push([x0 + (x1 - x0) * u, (y0 + (y1 - y0) * u) - (4 * u * (1 - u)) * (Math.max(y0, y1) - top)]);
  }
  return o;
};
const puff = (x: number, gy: number, dir: number): CItem[] => [
  { p: [[x, gy], [x + dir * 1.2, gy - 1.1], [x + dir * 2.4, gy - 0.6], [x + dir * 2.1, gy - 1.8], [x + dir * 3.2, gy - 2]], c: true, w: 1 },
  { p: [[x + dir * 0.6, gy - 0.2], [x + dir * 0.9, gy - 2.1], [x + dir * 1.8, gy - 2.9]], c: true, w: 1 },
];

// o SOMBREADO RISCADO dentro de um polígono convexo (o lado da Casa na sombra): riscos paralelos a `ang` graus, a cada `step` unidades, que
// não encostam na borda (feito à mão)
function hatch(poly: number[][], step: number, ang: number, margin = 0.5): CItem[] {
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
function house3d(x: number, gy: number, s: number, dx: number, dy: number, faces: { front: number; top: number; side: number }): CItem[] {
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
function stair(x0: number, y0: number, x1: number, y1: number, n: number): CItem[] {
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

// A MOLDURA (fica na parede de um quadro para o outro): a faixa de dente de serra em cima e embaixo
function border(): CItem[] {
  const top: number[][] = [];
  for (let k = 0, x = 2; x <= 118; k++, x += 1.6) top.push([x, k % 2 ? 2.6 : 0.9]);
  const bot: number[][] = [];
  for (let k = 0, x = 2; x <= 118; k++, x += 1.6) bot.push([x, k % 2 ? 49.2 : 47.6]);
  return [
    { p: [[1.5, 0.4], [118.5, 0.4]], keep: true },
    { p: top, keep: true, w: 1 },
    { p: [[1.5, 47.1], [118.5, 47.1]], keep: true },
    { p: bot, keep: true, w: 1 },
    { p: [[1.5, 49.7], [118.5, 49.7]], keep: true },
  ];
}

// ══ os quadros ══
const GY = 44;

// 1 · A CIDADE: cada um no seu ofício, em duas faixas como num friso (a de cima, mais longe e menor): em cima, as casas, o poço, a árvore, o
// pastor e as cabras; embaixo, a lavoura, a água, quem conta numa pedra, o forno, as crianças jogando dado, a mãe com o filho, o tear
const UY = 24;
const Q1: CItem[] = [
  ...border(),
  ...ground(3, 117, GY),
  ...ground(20, 117, UY),
  ...sun(10, 10, 4.2),
  // ── a faixa de cima ──
  ...house(22, UY, 9, 11, { door: 0.5, step: true }),
  ...house(32.5, UY, 11, 14, { door: 0.35, band: true, win: [[0.75, 0.62]] }),
  ...house(45, UY, 8, 9, { door: 0.5, ladder: true }),
  // o poço: a boca, os dois paus, a travessa, a corda e o balde; quem puxa a água
  { p: circle(64, UY - 3.2, 3, 0.9, 12), c: true },
  { p: [[61, UY - 3.2], [61, UY]] },
  { p: [[67, UY - 3.2], [67, UY]] },
  { p: [[61.6, UY - 3.4], [61.6, UY - 9]], w: 1 },
  { p: [[66.4, UY - 3.4], [66.4, UY - 9]], w: 1 },
  { p: [[60.8, UY - 9], [67.2, UY - 9]] },
  { p: [[64, UY - 9], [64, UY - 6]], w: 1 },
  { p: [[63, UY - 6], [65, UY - 6], [64.6, UY - 4.6], [63.4, UY - 4.6], [63, UY - 5.95]], w: 1 },
  ...person(71, UY, 9, { la: [125, 150], ra: [40, 20], ll: [14, 6], rl: [10, 4], skirt: true }),
  // a árvore: o tronco, os galhos e a copa em caracóis
  { p: [[79, UY], [79.2, UY - 5], [78.4, UY - 8]], c: true },
  { p: [[79.2, UY - 4.6], [81.6, UY - 7.6]], w: 1 },
  { p: circle(77.6, UY - 9.6, 2.2), c: true, w: 1 },
  { p: circle(81.6, UY - 9.2, 2), c: true, w: 1 },
  { p: circle(79.6, UY - 12, 2.2), c: true, w: 1 },
  { p: spiral(77.6, UY - 9.6, 1.4, 1.3, 10), c: true, w: 1 },
  { p: spiral(81.6, UY - 9.2, 1.2, 1.3, 10), c: true, w: 1 },
  { p: spiral(79.6, UY - 12, 1.4, 1.3, 10), c: true, w: 1 },
  // o pastor, com o cajado; as cabras
  ...person(88, UY, 9.4, { ra: [35, 15], la: [20, 10] }),
  { p: [[90.9, UY - 4.6], [91.6, UY - 10.6], [90.6, UY - 11.4]], c: true },
  ...goat(97, UY, 0.75),
  ...goat(106, UY, 0.72),
  ...goat(113, UY, 0.5),
  // ── a faixa de baixo ──
  // a lavoura e quem capina, curvado, com a enxada
  ...sprouts(4, 11, GY),
  ...person(13.5, GY, 11.5, { lean: 24, la: [35, 20], ra: [50, 35], ll: [12, 4], rl: [6, 0] }),
  { p: [[18.4, 36.4], [11.4, 43.2], [10.3, 43.8]] },
  // quem leva a água na cabeça, andando
  ...person(23, GY, 12, { la: [140, 200], ra: [140, 200], ll: [20, 10], rl: [14, 4] }),
  ...jar(23, GY - 12 - 0.2),
  // quem CONTA: o braço erguido, riscando a pedra de contar (o ofício do Contador, antes)
  ...person(31.5, GY, 12, { ra: [105, 125], la: [15, 5] }),
  ...stela(35, 40.5, GY, 12.5, 13),
  // o forno de barro, a fumaça; quem assa, com a pá
  ...person(46, GY, 11.5, { ra: [70, 85], la: [25, 10], skirt: true }),
  { p: [[48.8, 36.2], [51.2, 38.4]], w: 1 },
  ...oven(55, GY, 4),
  // as crianças jogando dado (um no ar, um no chão)
  ...person(62.5, GY, 7.4, { ra: [115, 140], la: [30, 15] }),
  ...person(72, GY, 7.6, { la: [60, 75], ra: [20, 10], skirt: true }),
  { p: [[64.6, 36], [66.8, 33.4], [69, 35]], c: true, d: true },
  ...smallDie(67, 33.8, 1.5, 2),
  ...smallDie(67.4, GY - 0.8, 1.5, 3),
  // a casa alta, com a janela redonda
  ...house(76, GY, 11, 14, { door: 0.45, round: [0.5, 0.3], step: true, bricks: true }),
  // a mãe e o filho, de mãos dadas
  ...person(93, GY, 12, { ra: [38, 25], la: [15, 5], skirt: true }),
  ...person(97.8, GY, 6.6, { la: [55, 40], ra: [20, 10] }),
  // o tear e quem tece
  { p: [[103, GY], [103, GY - 11]] },
  { p: [[110.5, GY], [110.5, GY - 11]] },
  { p: [[102.4, GY - 10.4], [111.1, GY - 10.4]] },
  { p: [[103, GY - 2.4], [110.5, GY - 2.4]], w: 1 },
  ...[104.4, 105.8, 107.2, 108.6, 110].map((x): CItem => ({ p: [[x - 0.6, GY - 10.2], [x - 0.6, GY - 2.6]], w: 1 })),
  { p: [[103.4, GY - 4.2], [104.6, GY - 6], [105.8, GY - 4.2], [107, GY - 6], [108.2, GY - 4.2], [109.4, GY - 6], [110.2, GY - 4.6]], w: 1 },
  ...person(115, GY, 11.5, { la: [75, 85], ra: [20, 10] }),
  // os passarinhos, por último
  bird(55, 6),
  bird(60, 8.5, 0.8),
  bird(101, 7, 0.9),
  ...pebbles([[28, 45.2], [59, 45.4], [89, 45.1], [57, 25.2], [84, 25.3]]),
];

// 2 · A CASA, ao lado da cidade: a cidade pequena à esquerda; o caminho até ela; a escada encostada; gente do tamanho de um dedo na base
const Q2: CItem[] = [
  ...ground(3, 117, GY),
  ...sun(10, 9, 3.4),
  ...house(4, GY, 6, 7, { door: 0.5 }),
  ...house(11, GY, 7, 9, { door: 0.3, step: true }),
  ...house(19.5, GY, 5.5, 6, { door: 0.55 }),
  ...house(26, GY, 7, 8, { door: 0.5, band: true }),
  ...house(34, GY, 5, 6.5, { door: 0.5 }),
  ...person(41.5, GY, 4.4, { ll: [16, 8], rl: [12, 4] }),
  ...person(45, GY, 4, { la: [30, 15] }),
  // o caminho
  { p: [[43, 45.3], [52, 45.6], [58, 45.4]], d: true, w: 1 },
  // a Casa: a frente com o DOIS, o alto com o UM (o furo do poço), o lado com o TRÊS
  ...house3d(68, GY, 30, 14, 9, { front: 2, top: 1, side: 3 }),
  // a escada, da terra até o alto
  ...stair(54, GY, 68, GY - 30, 12),
  ...person(55.5, GY, 4, { ll: [14, 6] }),
  ...person(62.5, GY, 3.6, { ra: [110, 130] }),
  bird(22, 15, 0.8),
  bird(28, 13, 0.7),
  ...pebbles([[47, 45.6], [60, 45.4], [101, 45.2]]),
];

// 3 · O JULGAMENTO: o povo embaixo, olhando; alguém no alto da escada, de braços abertos; o pontilhado do lance até o furo do UM
const Q3: CItem[] = [
  ...ground(3, 117, GY),
  ...house3d(66, GY, 30, 15, 8, { front: 2, top: 1, side: 3 }),
  ...stair(48, GY, 66, GY - 30, 13),
  // o povo: duas fileiras (a de trás menor e mais alta, nos vãos da da frente), cada um de um jeito
  ...person(10, GY - 5.5, 7, { la: [10, 5], ra: [10, 5] }),
  ...person(18, GY - 5.8, 7.2, { ra: [100, 120] }),
  ...person(26, GY - 5.5, 6.8, { skirt: true }),
  ...person(34, GY - 5.6, 7, { la: [10, 5], ra: [150, 160] }),
  ...person(6, GY, 10, { la: [20, 10], ra: [20, 10] }),
  ...person(14, GY, 10.5, { ra: [105, 115], skirt: true }),
  ...person(21.5, GY, 6.5, { la: [50, 60] }),
  ...person(30, GY, 10.2, { la: [15, 5], ra: [35, 25] }),
  ...person(39, GY, 10, { ra: [118, 128], ll: [12, 4] }),
  // alguém, no alto, de braços abertos
  ...person(70.5, GY - 31.5, 7, { la: [115, 105], ra: [115, 105] }),
  // o lance: o pontilhado sobe e cai dentro do furo
  { p: [[73.8, 6.6], [77.5, 4.4], [81.5, 4], [85.4, 5.6], [88, 8.6]], c: true, d: true },
  ...pebbles([[44, 45.4], [52, 45.2]]),
];

// 4 · A CASA POUSA: o pontilhado dos três quiques (UM, DOIS, TRÊS, contados em pontos no chão, embaixo de cada um), o pó onde ela assentou, o povo de braços para cima.
// A face de cima mudou, como num dado de verdade: rolou para a frente (o UM veio para a frente, o CINCO de trás subiu; o TRÊS ficou de lado)
const Q4: CItem[] = [
  ...ground(3, 117, GY),
  ...person(5, GY, 8.5, { la: [150, 165], ra: [150, 165] }),
  ...person(10.5, GY, 9, { la: [145, 160], ra: [150, 170], skirt: true }),
  ...person(16, GY, 6, { la: [150, 160], ra: [150, 160] }),
  ...person(21, GY, 9.2, { la: [140, 155], ra: [155, 170] }),
  // os quiques: do alto, à esquerda, até onde ela pousou; a cada vez que toca o chão, o pó e a conta em pontos
  { p: hop(24, 4, 36, GY - 1, 0), c: true, d: true, w: 1 },
  { p: hop(36.4, GY - 1, 54, GY - 1, 19), c: true, d: true, w: 1 },
  { p: hop(54.4, GY - 1, 71.6, GY - 1, 27), c: true, d: true, w: 1 },
  ...puff(35.6, GY, -1),
  ...pipCount(36, 45.6, 1, 0.75),
  ...puff(53.6, GY, -1),
  ...pipCount(54, 45.6, 2, 0.75),
  ...puff(71.4, GY, -1),
  ...pipCount(71.6, 45.6, 3, 0.75),
  ...house3d(72, GY, 30, 13, 8, { front: 1, top: 5, side: 3 }),
  // ela acabou de parar: os riscos do balanço no canto de cima e o pó dos dois lados da base
  { p: [[68, 15], [66.6, 12.4], [67.4, 9.6]], c: true, w: 1 },
  { p: [[66, 17], [64.2, 13.4], [65, 9.2]], c: true, w: 1 },
  ...puff(115.5, GY - 8, 1),
  ...pebbles([[44, 45.3], [62, 45.4], [96, 45.2]]),
];

// as legendas (o que o Contador diz: números e poucas palavras; ids do léxico). Texto final do narrador
export const FRAMES: CFrame[] = [
  { items: Q1, line: ['viver', 'todos', 'contaveis', 'mem'], draw: 14 }, // VIVER TODOS CONTÁVEIS MEMÓRIA: «todos os Contáveis viviam»
  { items: Q2, line: ['contaveis', 'fazer', 'n1', 'grande', 'casa', 'mem'], draw: 11 }, // CONTÁVEIS FAZER UM GRANDE CASA MEMÓRIA: «os Contáveis fizeram uma Casa grande»
  { items: Q3, line: ['casa', 'julgar', 'alguem', 'mem'], draw: 11 }, // CASA JULGAR ALGUÉM MEMÓRIA: «a Casa julgava alguém» (LANÇAR não: é o segredo do cap. 3)
  { items: Q4, line: ['casa', 'dizer', 'verdade', 'conf'], draw: 10 }, // CASA DIZER VERDADE CONFIRMADO: «a Casa dizia a verdade» (só palavras dos caps. 1 a 3)
];

// ── O QUE O JOGADOR SABE (simulado; no jogo seriam as anotações DELE no caderno, `diary.notes`, DESIGN.md §101). O jogo nunca traduz: embaixo
// de cada glifo aparece a ANOTAÇÃO dele, a lápis; sem anotação, nada. Três jogadores de exemplo ──
export type Saber = 'cap3' | 'tudo' | 'pouco';
export const SABER_ORDEM: Saber[] = ['cap3', 'tudo', 'pouco'];
export const SABER_NOME: Record<Saber, Tx> = {
  cap3: T('jogador no fim do capítulo 3', 'player at the end of chapter 3', 'jugador al final del capítulo 3'),
  tudo: T('conhecendo tudo', 'knowing everything', 'conociendo todo'),
  pouco: T('conhecendo pouco', 'knowing little', 'conociendo poco'),
};
// as anotações de quem sabe tudo (as palavras certas, como um jogador as escreveria)
const CERTAS: Record<string, Tx | string> = {
  viver: T('viver', 'live', 'vivir'),
  todos: T('todos', 'all', 'todos'),
  contaveis: T('Contáveis', 'Countables', 'Contables'),
  mem: T('era (passado)', 'was (past)', 'era (pasado)'),
  fazer: T('fazer', 'make', 'hacer'),
  n1: '1', // i18n-ok
  n2: '2', // i18n-ok
  n3: '3', // i18n-ok
  grande: T('grande', 'big', 'grande'),
  casa: T('casa', 'house', 'casa'),
  julgar: T('julgar', 'judge', 'juzgar'),
  alguem: T('alguém', 'someone', 'alguien'),
  dizer: T('dizer', 'say', 'decir'),
  verdade: T('verdade', 'truth', 'verdad'),
  conf: T('confirmado', 'confirmed', 'confirmado'),
};
// o jogador no fim do capítulo 3: as palavras do léxico até o capítulo 3 (VIVER é do 6: fica sem nada), uma ou outra com a dúvida dele;
// (LANÇAR, o segredo do capítulo 3, não entra no conto: Pedro, 16/12)
const CAP3: Record<string, Tx | string> = {
  ...CERTAS,
  viver: '',
  contaveis: T('eles (o povo?)', 'them (the people?)', 'ellos (¿el pueblo?)'),
  mem: T('antes', 'before', 'antes'),
  julgar: T('julgar? pesar?', 'judge? weigh?', '¿juzgar? ¿pesar?'),
};
// quem sabe pouco: só os números e o que o capítulo 1 ensina nos puzzles
const POUCO: Record<string, Tx | string> = {
  todos: T('todos', 'all', 'todos'),
  n1: '1', // i18n-ok
  n2: '2', // i18n-ok
  n3: '3', // i18n-ok
  grande: T('grande', 'big', 'grande'),
  conf: T('certo', 'true', 'cierto'),
  dizer: T('falar?', 'speak?', '¿hablar?'),
  casa: T('sala + muitos?', 'room + many?', '¿sala + muchos?'),
};
export const NOTES: Record<Saber, Record<string, Tx | string>> = { cap3: CAP3, tudo: CERTAS, pouco: POUCO };
