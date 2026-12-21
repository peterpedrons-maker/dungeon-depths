// A NOITE DA ESTRELA, VIVA (teste, 22/12; pedido do Pedro: o mural do começo com vida). O quadro 2 do prólogo («a luz») em seis planos, na mesma
// moldura: a cidade à noite, aberta; de perto, de costas, o adulto e a criança que aponta; a estrela, enorme; os que a seguem com a cabeça; aberta
// de novo, ela bate no canto da Casa; e o silêncio depois. Vale tudo o que o roteiro proíbe (docs/PROLOGO_MURAL.md §1): nenhum fogo na Casa, só o
// clarão; nenhum capuz, nenhum seis, nenhuma porta na Casa, ninguém apontado.
import { goat, house, house3d, type CItem } from '../../scene/muralgiz';
import { rnd } from '../../scene/chalkdraw';
import { border, type CFrame } from './historia1';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type VCena, type VGrupo, type VItem } from './vivo';

const GY = 42;
const TAU = Math.PI * 2;
// as formas paradas do mural (muralgiz) viram itens do quadro vivo
const giz = (its: CItem[], t?: number): VItem[] => its.map((i) => ('dot' in i ? { dot: i.dot, t } : { p: i.p, c: i.c, fino: i.w === 1, t }));
const cobre = (f: number[][]): VItem => ({ f, k: 0 });

// ── o céu: as estrelas piscam e andam devagar; umas poucas são grandes, com quatro pontas ──
const CEU = (() => {
  const r = rnd(4211);
  return Array.from({ length: 78 }, (_, i) => ({ x: r() * 124, y: 4 + Math.pow(r(), 1.25) * 32, r: 0.16 + r() * 0.2, g: i % 9 === 0, f: r() * TAU, v: 0.6 + r() * 1.4 }));
})();
export const ceu = (t: number, o: { anda?: number; ate?: number; esc?: number; n?: number } = {}): VItem[] => {
  const out: VItem[] = [];
  const e = o.esc ?? 1;
  for (const s of CEU.slice(0, o.n ?? CEU.length)) {
    if (s.y > (o.ate ?? 40)) continue;
    const x = ((((s.x + t * (o.anda ?? 0.5)) % 124) + 124) % 124) - 2;
    const b = 0.5 + 0.5 * Math.sin(t * s.v * 2.4 + s.f);
    if (s.g) {
      const l = (0.55 + 0.6 * b) * e;
      out.push({ p: [[x - l, s.y], [x + l, s.y]], fino: true, reto: true }, { p: [[x, s.y - l * 1.25], [x, s.y + l * 1.25]], fino: true, reto: true }, { dot: [x, s.y, 0.3 * e] });
    } else out.push({ dot: [x, s.y, s.r * e], t: b > 0.35 ? (b > 0.75 ? 2 : 0) : 4 });
  }
  return out;
};
const morros = (y: number, a: number, s: number): number[][] => {
  const p: number[][] = [];
  for (let x = 0; x <= 120; x += 3) p.push([x, y - a * (0.5 + 0.5 * Math.sin(x * 0.061 + s) + 0.3 * Math.sin(x * 0.17 + s * 2.3))]);
  return p;
};
const chao = (y: number): VItem[] => {
  const p: number[][] = [];
  for (let x = 0; x <= 120; x += 4) p.push([x, y + 0.25 * Math.sin(x * 0.4) + 0.15 * Math.sin(x * 1.3)]);
  return [cobre([...p, [120, 50], [0, 50]]), { p }];
};
const capim = (t: number, y: number, xs: number[], h: number, vento = 0.3): VItem[] =>
  xs.flatMap((x, i) => [-1, 0, 1].map((k) => ({ p: [[x + k * 0.4, y], [x + k * 0.7 + vento * h * 0.4, y - h * 0.6], [x + k * 1.2 + (vento + 0.25 * Math.sin(t * 2.6 + x * 0.3 + i)) * h, y - h * (1 - Math.abs(k) * 0.2)]], c: true, fino: h < 3 })));
const CASA = { x: 76, s: 21, dx: 10, dy: 6.2 };
const casaDado = (c: typeof CASA, gy: number): VItem[] => {
  const t = gy - c.s;
  return [cobre([[c.x, gy], [c.x, t], [c.x + c.dx, t - c.dy], [c.x + c.s + c.dx, t - c.dy], [c.x + c.s + c.dx, gy - c.dy], [c.x + c.s, gy]]), ...giz(house3d(c.x, gy, c.s, c.dx, c.dy, { front: 2, top: 1, side: 3 }))];
};
const casa = (x: number, gy: number, w: number, h: number, o: Parameters<typeof house>[4] = {}): VItem[] => [cobre([[x - 0.9, gy], [x - 0.9, gy - h - 0.6], [x + w + 0.9, gy - h - 0.6], [x + w + 0.9, gy]]), ...giz(house(x, gy, w, h, o))];
const sombra = (x: number, gy: number, w: number): VItem => ({ f: [[x - w, gy + 0.1], [x + w, gy + 0.1], [x + w * 1.5, gy + 0.8], [x - w * 0.5, gy + 0.8]], k: 0.32, t: 4 });
const vento = (t: number, x: number, f = 1) => f * (0.28 + 0.22 * Math.sin(t * 3.1 - x * 0.12) + 0.1 * Math.sin(t * 7.3 - x * 0.3));

// ── A CIDADE (o plano aberto): `m` = o momento (0 a vida de sempre … `bate` = os segundos desde que a estrela bateu; negativo = ainda não) ──
const cidade = (t: number, bate = -99): { g: VGrupo[]; gente: VGrupo } => {
  const b = Math.max(0, bate);
  const susto = bate >= 0 ? salta(b, 0.02, 0.3) : 0;
  const v = bate >= 0 ? -1.1 * Math.exp(-b * 1.6) + 0.15 : undefined;
  const vt = (x: number) => v ?? vento(t, x);
  // a árvore: o tronco e os galhos que balançam
  const gal = (x0: number, y0: number, a: number, l: number, k: number): VItem[] => {
    const aa = a + (v ?? 0.3 + 0.2 * Math.sin(t * 1.9 + k)) * 9 * (4 - k);
    const x1 = x0 + Math.sin((aa * Math.PI) / 180) * l;
    const y1 = y0 - Math.cos((aa * Math.PI) / 180) * l;
    const eu: VItem = { p: [[x0, y0], [x1, y1]], e: k === 3 ? 0.9 : k === 2 ? 0.6 : 0.3 };
    if (k === 0) return [eu, { dot: [x1, y1, 0.42], t: 0 }, { dot: [x1 + 0.6, y1 + 0.5, 0.3], t: 0 }];
    return [eu, ...gal(x1, y1, a - 27, l * 0.74, k - 1), ...gal(x1, y1, a + 24, l * 0.7, k - 1), ...(k === 2 ? gal(x1, y1, a - 2, l * 0.6, k - 2) : [])];
  };
  const longe: VItem[] = [];
  // gente pequena ao pé da Casa, indo e vindo
  for (let i = 0; i < 4; i++) {
    const d = i % 2 ? -1 : 1;
    const u = ((t * 0.7 + i * 5.3) % 14) - 7;
    const x = 66 + i * 11 + d * u * 0.8;
    if (bate < 0) longe.push(...figura(x, 39.7, 4, andando(t * 7 + i, d), { saia: 0.2, vento: vt(x) }));
    else longe.push(...figura(x - 2.2 * suave(b * 2), 39.7, 4, mistura(EM_PE, ABAIXA(-1), susto), { saia: 0.2, vento: v }));
  }
  const g: VGrupo[] = [
    { ferve: 0, i: [{ p: morros(33, 5, 1.2), t: 4 }, cobre([...morros(36, 4, 4), [120, 50], [0, 50]]), { p: morros(36, 4, 4), t: -1 }] },
    { ferve: 3, i: casaDado(CASA, 39.4) },
    { ferve: 2, i: longe, t: 0 },
    { ferve: 4, i: [...chao(GY), ...casa(5, GY, 11, 9.5, { door: 0.55, win: [[0.18, 0.35]], band: true }), ...casa(20.5, GY, 9.5, 7, { door: 0.35, ladder: true }), ...casa(54, GY - 0.3, 8, 6, { door: 0.5 })] },
    { ferve: 2, i: [cobre([[33.4, GY], [34, 34], [35.2, 34], [36, GY]]), ...gal(34.7, GY, 0, 7.4, 3)] },
  ];
  const i: VItem[] = [];
  const bota = (x: number, h0: number, p: Pose, r: Parameters<typeof figura>[4], gy = GY + 1, lado = -1) => {
    const h = h0 * 1.22;
    const px = bate >= 0 ? x - 1.6 * suave(b * 2.4) * (h / 8) : x;
    i.push(sombra(px, gy, h * 0.16), ...figura(px, gy, h, bate >= 0 ? mistura(p, ABAIXA(lado), susto) : p, { ...r, vento: vt(x) }));
  };
  // no telhado: alguém sentado que lê o céu com o dedo
  const ap = 150 + 16 * Math.sin(t * 1.3);
  bota(11, 7.6, { le: [48, -4], ld: [62, 6], be: [-22, 34], bd: [ap, ap + 8], inc: -5, cab: -8 }, { saia: 0.1, cabelo: 'coque' }, GY - 10.1);
  // dois que conversam à porta
  const f1 = 0.5 + 0.5 * Math.sin(t * 4.2);
  bota(43.2, 8.8, { ...EM_PE, bd: [30 + 25 * f1, 70 + 40 * f1], inc: 3 }, { saia: 0.24, listras: 2, cabelo: 'pano' }, GY + 0.8);
  bota(48.4, 8.4, { ...EM_PE, be: [-26 - 10 * f1, -58 + 34 * f1], bd: [18, -14], inc: -3, cab: -4 + 7 * f1 }, { saia: 0.08, listras: 1 }, GY + 0.8);
  // a mulher do jarro, e a criança que corre em volta dela
  const xa = 58 + Math.min(t, 5.4) * 2.3;
  bota(xa, 9.4, bate < 0 ? { ...andando(xa * 1.05, 1), bd: [128, 188] } : { ...EM_PE, bd: [128, 188] }, { saia: 0.25, listras: 3, jarro: bate < 0 || b < 0.05 }, GY + 2.2);
  const xb = xa - 5 + 4.4 * Math.sin(t * 1.7);
  const db = Math.cos(t * 1.7) >= 0 ? 1 : -1;
  bota(xb, 5.4, bate < 0 ? andando(t * 15, db, 0.75) : EM_PE, { crianca: true, saia: 0.08, cabelo: 'solto' }, GY + 3);
  // o velho do cajado, que vem da direita
  const xv = 112 - t * 1.5;
  bota(xv, 8.6, bate < 0 ? { ...andando(xv * 1.2, -1), be: [-34, -52], inc: -11 } : { ...EM_PE, be: [-34, -52] }, { saia: 0.2, cabelo: 'curto' }, GY + 1.6, 1);
  const cj = xv - 3.2 - 0.6 * Math.sin(xv * 1.2);
  i.push({ p: [[cj - 0.6, GY + 1.6], [cj + 0.2, GY - 7.4]], e: 0.4 });
  // as cabras
  const gx = 97 - Math.min(t, 6) * 0.4;
  i.push(cobre([[gx - 2, GY - 2.4], [gx + 2.6, GY - 2.4], [gx + 2, GY - 0.6], [gx - 1.6, GY - 0.6]]), ...giz(goat(gx, GY + 1.2 + (bate >= 0 ? -1.4 * Math.max(0, Math.sin(b * 8)) * Math.exp(-b * 2) : 0.12 * Math.sin(t * 5)), 1)));
  return { g, gente: { i, ferve: 2 } };
};
// quem se encolhe do clarão: os joelhos dobram, os braços cobrem a cabeça
export const ABAIXA = (l: number): Pose => ({ le: [-44, 38], ld: [44, -34], be: [-150, 128], bd: [150, -128], inc: l * 20, cab: l * 18 });

// ── A ESTRELA: a cabeça com raios que tremem e o rabo de fios compridos ──
export const estrela = (x: number, y: number, ang: number, r: number, t: number, L: number, n: number): VItem[] => {
  const q = rnd(77);
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const at = (a: number, b: number): number[] => [x - ca * a - sa * b, y - sa * a + ca * b];
  const out: VItem[] = [{ f: [at(-r * 0.4, r * 0.95), at(-r * 0.4, -r * 0.95), at(L * 0.55, -r * 0.22), at(L * 0.62, 0), at(L * 0.55, r * 0.22)], k: 0.34, t: 0 }];
  for (let k = 0; k < n; k++) {
    const o = (q() - 0.5) * 2;
    const l = L * (0.45 + 0.55 * q());
    const f = q() * TAU;
    const p: number[][] = [];
    for (let u = 0; u <= 1.001; u += 0.125) p.push(at(r * 0.5 + l * u, o * r * (0.95 - 0.55 * u) + Math.sin(u * 9 - t * 15 + f) * r * 0.2 * u));
    out.push({ p, c: true, fino: k % 3 !== 0, e: r * 0.16 });
  }
  // o que se solta dela
  for (let k = 0; k < n; k++) {
    const u = (q() + t * (0.9 + q())) % 1;
    const [a, b] = at(r + L * u * 0.9, (q() - 0.5) * r * (1.4 + 3 * u));
    out.push({ dot: [a, b, r * 0.12 * (1 - u) + 0.12], t: u > 0.6 ? 4 : 1 });
  }
  // quatro pontas compridas que tremem (é uma estrela, não um sol) e o ar que ela abre na frente
  for (let k = 0; k < 4; k++) {
    const a = ang + (k * TAU) / 4 + TAU / 8;
    const l = r * (2.7 + 0.9 * Math.sin(t * 23 + k * 2.4));
    const n = [Math.cos(a + TAU / 4) * r * 0.26, Math.sin(a + TAU / 4) * r * 0.26];
    out.push({ f: [[x + n[0], y + n[1]], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x - n[0], y - n[1]]], k: 1 });
  }
  if (r > 1.6)
    for (const [d, q] of [[1.75, 0.95], [2.35, 0.7]]) {
      const p: number[][] = [];
      for (let u = -1; u <= 1.01; u += 0.25) p.push([x + Math.cos(ang + u * q) * r * d, y + Math.sin(ang + u * q) * r * d]);
      out.push({ p, c: true, fino: d > 2, e: r * 0.14, t: d > 2 ? 0 : 2 });
    }
  out.push({ f: roda(x, y, r * 0.78, 16), k: 1, t: 3 });
  return out;
};

// ── DE COSTAS, DE PERTO: a cabeça, o pescoço, os ombros e o manto bordado (o plano fechado). `R` = o raio da cabeça ──
interface Costas {
  cab?: number; // a cabeça tomba (graus)
  cabelo: 'coque' | 'tranca' | 'curto';
  bordado: number;
  vento: number;
  t: number;
  crianca?: boolean;
}
const costas = (x: number, y: number, R: number, o: Costas): VItem[] => {
  const a = ((o.cab ?? 0) * Math.PI) / 180;
  const hx = x + Math.sin(a) * R * 1.5;
  const hy = y + (1 - Math.cos(a)) * R;
  const v = o.vento;
  const L = o.crianca ? 0.8 : 1;
  const om = [[-0.45, 1.0], [-0.95, 1.5], [-1.9 * L, 2.0], [-2.35 * L, 3.1], [-2.75 * L + v * 0.3, 8], [2.6 * L + v * 0.8, 8], [2.3 * L, 3.1], [1.9 * L, 2.0], [0.95, 1.5], [0.45, 1.0]].map(([p, q]) => [x + p * R, y + q * R]);
  const out: VItem[] = [{ f: om, k: 0 }, { f: om, k: 0.42 }];
  // as pregas do manto, que o vento mexe
  for (let k = -2; k <= 2; k++) out.push({ p: [[x + k * 0.62 * R * L, y + 3.6 * R], [x + (k * 0.75 + v * 0.25) * R * L, y + 5.4 * R], [x + (k * 0.92 + v * 0.6 + 0.12 * Math.sin(o.t * 3 + k)) * R * L, y + 8 * R]], c: true, apaga: true, e: 0.35 });
  // o bordado: a barra de dentes entre duas linhas, e os pontos
  const yb = y + 2.75 * R;
  const zz: number[][] = [];
  for (let k = 0; k <= 16; k++) zz.push([x + (-2.05 + (4.1 * k) / 16) * R * L, yb + (k % 2 ? 0.22 : -0.16) * R + Math.abs(k - 8) * 0.018 * R]);
  out.push({ p: zz, apaga: true, e: 0.12 * R });
  out.push({ p: [[x - 2.1 * R * L, yb + 0.5 * R], [x, yb + 0.42 * R], [x + 2.1 * R * L, yb + 0.5 * R]], apaga: true, e: 0.09 * R, c: true });
  if (o.bordado > 1) for (let k = -4; k <= 4; k++) out.push({ f: roda(x + k * 0.45 * R * L, yb + 0.85 * R, 0.1 * R, 7), k: 0 });
  out.push({ p: om, e: 0.13 * R });
  // o pescoço e a cabeça
  out.push({ f: [[x - 0.42 * R, y + 1.35 * R], [hx - 0.4 * R, hy + 0.6 * R], [hx + 0.4 * R, hy + 0.6 * R], [x + 0.42 * R, y + 1.35 * R]], k: 0.8 });
  out.push({ f: roda(hx, hy, R * 1.14, 20, R * 1.2), k: 0 }, { f: roda(hx, hy, R, 20, R * 1.06), k: 0.94 });
  // o cabelo cheio: as orelhas de fora, a risca no meio, dois fios penteados para cada lado
  for (const l of [-1, 1]) out.push({ f: roda(hx + l * 1.02 * R, hy + 0.12 * R, 0.2 * R, 8, 0.27 * R), k: 0.8 });
  if (o.cabelo !== 'coque') out.push({ p: [[hx, hy - 1.0 * R], [hx + 0.05 * R, hy - 0.4 * R], [hx, hy + 0.15 * R]], c: true, apaga: true, e: 0.07 * R });
  for (const l of [-1, 1]) for (const q of [0.4, 0.72]) out.push({ p: [[hx + l * q * 0.95 * R, hy + 0.1 * R], [hx + l * q * 0.85 * R, hy + 0.5 * R], [hx + l * q * 0.5 * R, hy + 0.85 * R]], c: true, apaga: true, fino: true });
  if (o.cabelo === 'coque') out.push({ f: roda(hx, hy - 1.18 * R, 0.52 * R, 12), k: 0 }, { f: roda(hx, hy - 1.12 * R, 0.44 * R, 12), k: 1 });
  if (o.cabelo === 'tranca') {
    const p: number[][] = [];
    for (let u = 0; u <= 1.01; u += 0.2) p.push([hx + (v * 1.1 * u * u + 0.1 * Math.sin(o.t * 4 - u * 4) * u) * R, hy + (0.85 + 2.3 * u) * R]);
    out.push({ p, c: true, apaga: true, e: 0.62 * R }, { p, c: true, e: 0.36 * R });
    for (let k = 1; k < p.length - 1; k++) out.push({ p: [[p[k][0] - 0.2 * R, p[k][1] - 0.1 * R], [p[k][0] + 0.2 * R, p[k][1] + 0.1 * R]], apaga: true, fino: true });
  }
  if (o.cabelo !== 'tranca') for (let k = 0; k < 4; k++) out.push({ p: [[hx + (0.5 - k * 0.3) * R, hy + 0.8 * R], [hx + (0.6 - k * 0.3 + v * 0.5) * R, hy + 1.15 * R], [hx + (0.6 - k * 0.3 + v * 1.1 + 0.1 * Math.sin(o.t * 5 + k)) * R, hy + 1.3 * R]], c: true, fino: true });
  return out;
};
// (o contorno escuro que separa o braço do corpo começa um pouco adiante do ombro: o braço nasce dele)
const bracoGrosso = (ps: number[][], e: number): VItem[] => [{ p: [[mix(ps[0][0], ps[1][0], 0.45), mix(ps[0][1], ps[1][1], 0.45)], ...ps.slice(1)], e: e * 1.6, apaga: true }, { p: ps, e }];

// ══ OS PLANOS ══
const plano1 = (t: number): VCena => {
  const { g, gente } = cidade(t);
  // dois morcegos que cruzam o céu
  const bi = [0, 1].map((k): VItem => {
    const x = 126 - ((t * 11 + k * 9 + 8) % 150);
    const y = 13 + k * 3.4 + 2 * Math.sin(t * 1.7 + k * 2);
    const a = 1.1 * Math.sin(t * 13 + k);
    return { p: [[x - 1.9, y - a], [x - 0.8, y - 0.5 - a * 0.3], [x, y], [x + 0.8, y - 0.5 - a * 0.3], [x + 1.9, y - a]], c: true };
  });
  return { g: [{ i: ceu(t, { ate: 33 }), ferve: 0 }, ...g, gente, { i: bi }, { i: capim(t, 46.8, [3, 9, 16, 27, 39, 52, 70, 88, 101, 114], 3.4), ferve: 0 }] };
};
export const plano2 = (t: number): VCena => {
  // a criança levanta o braço e aponta; o adulto ergue a cabeça; a estrela aparece, pequena, e começa a andar
  const u = salta(t, 0.7, 1.15);
  const v = vento(t, 30, 1.3);
  const s = Math.max(0, t - 0.35);
  const ex = 14 + s * 6 + s * s * 4.6;
  const ey = 8 + s * 1.2 + s * s * 0.5;
  const er = 0.35 + s * 0.42;
  const yA = 25 + 0.25 * Math.sin(t * 2);
  const om = [82.6, 42];
  const co = [mix(87, 90, u), mix(47, 32.5, u)];
  const mao = [mix(85, 85.5, u) - u * 0.5 * t, mix(52, 21.5, u)];
  return {
    g: [
      { i: ceu(t, { anda: 0.8, esc: 1.7, n: 52 }), ferve: 0 },
      { i: [{ p: morros(46, 5, 2), t: 4 }, cobre([...morros(47.5, 4, 5.2), [120, 50], [0, 50]]), { p: morros(47.5, 4, 5.2), t: -1 }], ferve: 0 },
      ...(s > 0 ? [{ i: estrela(ex, ey, 0.2, er, t, er * 11, 7) }] : []),
      { i: costas(44, yA, 7.4, { cab: mix(2, -9, de(t, 1.0, 1.6)), cabelo: 'tranca', bordado: 2, vento: v, t }), ferve: 2 },
      { i: costas(76, 32.5 - 0.6 * u, 5, { cab: mix(4, -12, u), cabelo: 'coque', bordado: 1, vento: v, t, crianca: true }), ferve: 2 },
      // o braço da criança: o cotovelo, a mão e o dedo
      { i: [...bracoGrosso([om, co, mao], 1.9), { f: roda(mao[0], mao[1], 1.35, 10), k: 1 }, { p: [mao, [mao[0] - 2.6 * u, mao[1] - 2.4 * u + (1 - u) * 1.5]], e: 0.75 }], ferve: 2 },
      // a mão do adulto no ombro dela
      { i: [...bracoGrosso([[55.5, 38], [62, 43.6], [68.6, 42.2]], 2.7), { f: roda(69.4, 41.9, 1.9, 10), k: 1 }, { p: [[69.6, 41.2], [72.4, 41.6]], e: 0.8 }, { p: [[69.6, 42.4], [72.2, 43]], e: 0.8 }], ferve: 2 },
    ],
  };
};
export const plano3 = (t: number): VCena => {
  // a estrela enorme: ela quase não anda; o céu é que passa por ela
  const r = rnd(991);
  const risco: VItem[] = Array.from({ length: 34 }, () => {
    const v = 70 + r() * 90;
    const l = v * 0.055;
    const x = 130 - ((r() * 160 + t * v) % 170);
    const y0 = r() * 62 - 6;
    const y = y0 - (x - 60) * -0.34;
    return { p: [[x, y - 0], [x + l, y + l * 0.34]], fino: true, reto: true, t: v > 120 ? 1 : 4 };
  });
  const k = suave(t / 1.8);
  const x = mix(46, 76, k) + 0.8 * Math.sin(t * 17);
  const y = mix(17, 30, k) + 0.6 * Math.sin(t * 23);
  return { g: [{ i: risco, ferve: 0 }, { i: estrela(x, y, 0.33, mix(5.4, 7.6, k), t, 78, 26) }], luz: 0.12 + 0.05 * Math.sin(t * 19) };
};
const TURMA: { x: number; h: number; r: NonNullable<Parameters<typeof figura>[4]>; b: 0 | 1 | 2 }[] = [
  { x: 13, h: 27, r: { saia: 0.24, listras: 3, cabelo: 'pano' }, b: 1 },
  { x: 29, h: 29, r: { saia: 0.08, listras: 1, cabelo: 'curto' }, b: 0 },
  { x: 42, h: 16, r: { crianca: true, saia: 0.1, cabelo: 'solto' }, b: 1 },
  { x: 57, h: 30, r: { saia: 0.26, listras: 4 }, b: 2 },
  { x: 76, h: 28, r: { saia: 0.1, listras: 2, cabelo: 'coque' }, b: 0 },
  { x: 91, h: 17, r: { crianca: true, saia: 0.09, cabelo: 'curto' }, b: 1 },
  { x: 106, h: 28, r: { saia: 0.25, listras: 2, cabelo: 'solto' }, b: 1 },
];
export const plano4 = (t: number): VCena => {
  // ela passa por cima deles: cada cabeça e cada braço a seguem, um depois do outro; o jarro cai
  const ex = -18 + t * 78;
  const i: VItem[] = [];
  const so: VItem[] = [];
  TURMA.forEach((p, n) => {
    const d = (ex - p.x) / 40;
    const viu = de(ex, p.x - 62, p.x - 26);
    const ang = cl(d, -1, 1) * 34;
    const sobe = viu * salta(t, 0.15 + n * 0.09, 0.55 + n * 0.09);
    const ap = 180 - ang * 1.3;
    const base: Pose = { ...EM_PE, inc: 1.5 * Math.sin(t * 2 + n), cab: (n % 2 ? 6 : -6) * (1 - viu) };
    const olha: Pose = { le: [-9, -4], ld: [9, 4], be: p.b === 1 ? [-(ap - 20) + 40, -(ap - 40)] : [-20, -10], bd: p.b === 2 ? [128, 186] : [ap - 12, ap + 4], inc: ang * 0.22, cab: ang * 0.8 };
    const jarro = p.b === 2;
    const cai = jarro ? Math.max(0, t - 0.72) : 0;
    const pose = mistura(base, olha, jarro ? viu : sobe);
    if (jarro) pose.bd = cai > 0 ? [mix(128, 60, de(cai, 0, 0.2)), mix(186, 110, de(cai, 0, 0.2))] : [128, 186];
    if (jarro) pose.be = cai > 0 ? [mix(-14, -128, de(cai, 0.05, 0.3)), mix(-6, 160, de(cai, 0.05, 0.3))] : [-14, -6];
    const gy = 45.4 + (n % 2) * 0.8;
    // a sombra no chão corre ao contrário da luz
    so.push({ f: [[p.x - p.h * 0.1, gy], [p.x + p.h * 0.1, gy], [p.x + p.h * 0.1 - d * p.h * 0.7, gy + 1.7], [p.x - p.h * 0.1 - d * p.h * 0.7, gy + 1.7]], k: 0.4, t: 4 });
    i.push(...figura(p.x, gy, p.h, pose, { ...p.r, jarro: jarro && cai <= 0, vento: vento(t, p.x, 0.8) - 0.5 * Math.exp(-((d + 0.2) ** 2) * 8) }));
    if (jarro && cai > 0) {
      const y = 12.5 + 60 * cai * cai;
      const x = p.x + 3 + cai * 9;
      if (y < 43) i.push({ f: roda(x, y, 1.9, 9, 2.2), k: 0 }, { f: roda(x, y, 1.9, 9, 2.2), k: 0.4 }, { p: roda(x, y, 1.9, 9, 2.2) }, { p: [[x - 1, y - 2.6], [x + 1, y - 2.6]], e: 0.5 });
      else {
        const q = cai - 0.71;
        for (let k = 0; k < 9; k++) i.push({ p: [[x + (k - 4) * 9 * q, 45 - Math.max(0, 16 * q * (1 + (k % 3) * 0.5) - 48 * q * q)], [x + (k - 4) * 9 * q + 1.1, 44.4 - Math.max(0, 16 * q * (1 + (k % 3) * 0.5) - 48 * q * q)]] });
      }
    }
  });
  const casas = [...casa(-3, 41, 18, 15, { door: 0.6, band: true }), ...casa(95, 41, 20, 13, { door: 0.3, win: [[0.6, 0.35]] })];
  return {
    g: [{ i: ceu(t, { anda: -2, esc: 1.3, ate: 28 }), ferve: 0 }, { i: casas, ferve: 0, t: 4 }, { i: estrela(ex, 7.5 + t * 1.2, 0.05, 2.5, t, 46, 14) }, { i: chao(45), ferve: 0 }, { i: so }, { i, ferve: 2 }],
    luz: 0.16 * Math.exp(-(((ex - 60) / 45) ** 2)),
  };
};
const BATE = 0.75;
const plano5 = (t: number, passo: number): VCena => {
  const b = t - BATE;
  const { g, gente } = cidade(5.4 + t * 0.4, b);
  const qx = CASA.x - 0.2;
  const qy = 39.4 - CASA.s - 0.8;
  const outros: VGrupo[] = [];
  if (b < 0) {
    const u = cl(t / BATE);
    const k = u * u;
    outros.push({ i: estrela(mix(-6, qx, k), mix(2, qy, k), Math.atan2(qy - 2, qx + 6), 1.9, t, 34, 14) });
  } else {
    // o clarão: os raios saltam do canto, a roda de pó se abre, os cacos de luz caem; NENHUM fogo
    const q = rnd(313);
    const i: VItem[] = [];
    const F = Math.exp(-b * 2.8);
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * TAU + (q() - 0.5) * 0.2;
      const l1 = mix(3, 16 + 30 * q(), 1 - Math.exp(-b * 9));
      const l0 = l1 * mix(0.15, 0.93, 1 - Math.exp(-b * 3.2));
      if (l1 - l0 > 0.7 && F > 0.2) i.push({ p: [[qx + Math.cos(a) * l0, qy + Math.sin(a) * l0 * 0.8], [qx + Math.cos(a) * l1, qy + Math.sin(a) * l1 * 0.8]], e: 0.9 * F, reto: true });
    }
    const ro = 60 * (1 - Math.exp(-b * 2.4));
    const pts: number[][] = roda(qx, qy, ro, 40, ro * 0.62).map(([x, y], n) => [x + 0.4 * Math.sin(n * 5.1 + passo), y]);
    for (let n = 0; n + 1 < pts.length; n += 1) if ((n + passo) % 3) i.push({ p: [pts[n], pts[n + 1]], t: b > 0.5 ? 4 : 0, fino: b > 0.35, reto: true });
    for (let k = 0; k < 40; k++) {
      const a = q() * TAU;
      const vv = 14 + 34 * q();
      const x = qx + Math.cos(a) * vv * (1 - Math.exp(-b * 1.8)) * 0.9;
      const y = qy + Math.sin(a) * vv * (1 - Math.exp(-b * 1.8)) * 0.5 + 9 * b * b * (0.4 + q());
      if (y < GY + 3) i.push({ dot: [x, y, 0.42 * Math.max(0.35, 1 - b * 0.45)], t: b > 1 ? 4 : 2 });
    }
    // a poeira que varre o chão para a esquerda
    for (let k = 0; k < 7; k++) {
      const x = CASA.x - 4 - (1 - Math.exp(-b * 1.3)) * (28 + k * 11);
      const r = 1.6 + b * 2.2;
      const cx = x + 3 * Math.sin(k * 7);
      const cy = GY + 2.2 - r * 0.6 - (k % 3) * 0.8;
      for (const [a, c, q] of [[0, 0, 1], [r * 0.9, r * 0.25, 0.72], [-r * 0.85, r * 0.3, 0.66]]) i.push({ f: roda(cx + a, cy + c, r * q, 10, r * q * 0.8), k: 0.5 * Math.exp(-b * 0.75), t: b > 0.7 ? 4 : -1 });
    }
    if (b < 0.17) i.push({ f: roda(qx, qy, 15 - b * 30, 20), k: 1 });
    outros.push({ i });
  }
  const tr = b >= 0 ? 1.5 * Math.exp(-b * 4) : 0;
  const dx = tr * Math.sin(passo * 2.4);
  const dy = tr * 0.7 * Math.cos(passo * 3.1);
  const mexe = (x: VGrupo): VGrupo => ({ ...x, dx, dy });
  const clar = b < 0 ? 0 : b < 0.17 ? 1 : 0.95 * Math.exp(-(b - 0.17) * 2.1);
  return { g: [{ i: ceu(t, { ate: 33, n: b > 0 && b < 0.7 ? 0 : 78 }), ferve: 0 }, ...g, gente, ...outros, { i: capim(t, 46.8, [3, 9, 16, 27, 39, 52, 70, 88, 101, 114], 3.4, b > 0 ? -1.2 * Math.exp(-b) : 0.3), ferve: 0 }].map(mexe), luz: clar };
};
export const plano6 = (t: number): VCena => {
  // o silêncio: de costas, de perto, os três; a Casa ao fundo, escura, a poeira descendo; um olha para o outro
  const v = 0.1 + 0.08 * Math.sin(t * 1.5);
  const c = { x: 47, s: 24, dx: 11, dy: 7 };
  const qx = c.x;
  const qy = 40 - c.s - 0.8;
  const r = rnd(58);
  const po: VItem[] = Array.from({ length: 46 }, () => {
    const x = r() * 120 + 1.5 * Math.sin(t * 0.9 + r() * 9);
    const y = (r() * 46 + t * (1.6 + r() * 2.4)) % 46;
    return { dot: [x, y, 0.16 + r() * 0.2], t: r() < 0.6 ? 4 : -1 };
  });
  // o resto do clarão no canto, que se apaga
  const F = 1 - de(t, 0, 2.6);
  const raios: VItem[] = F > 0.05 ? Array.from({ length: 7 }, (_, k) => ({ p: [[qx + Math.cos(2.7 + k * 0.42) * 1.8, qy + Math.sin(2.7 + k * 0.42) * 1.8], [qx + Math.cos(2.7 + k * 0.42) * (2 + 3.4 * F), qy + Math.sin(2.7 + k * 0.42) * (2 + 3.4 * F)]] as number[][], t: F > 0.5 ? 2 : 0 })) : [];
  const vira = de(t, 1.5, 2.2);
  const vira2 = de(t, 2.1, 2.8);
  return {
    g: [
      { i: ceu(t, { ate: 30, anda: 0.3 }), ferve: 0 },
      { i: [cobre([...morros(38, 4, 3), [120, 50], [0, 50]]), { p: morros(38, 4, 3), t: 4 }], ferve: 0 },
      { i: casaDado(c, 40), ferve: 4 },
      { i: raios },
      { i: po, ferve: 0 },
      { i: costas(20, 27 - 1.6 * de(t, 0.2, 1.4), 7, { cab: mix(8, -4, de(t, 0.2, 1.2)) + 14 * vira, cabelo: 'coque', bordado: 2, vento: v, t }), ferve: 3 },
      { i: costas(101, 25 - 1.8 * de(t, 0.4, 1.6), 7.6, { cab: mix(-10, 0, de(t, 0.4, 1.4)) - 13 * vira2, cabelo: 'tranca', bordado: 2, vento: v, t }), ferve: 3 },
      { i: costas(77.5, 37.5 - 2.4 * de(t, 0.9, 1.9), 4.6, { cab: mix(16, 0, de(t, 0.9, 1.8)) + 8 * vira2, cabelo: 'curto', bordado: 1, vento: v, t, crianca: true }), ferve: 3 },
    ],
    luz: 0.12 * F,
  };
};
// a moldura fechada: as faixas de cima e de baixo do mural e, agora, uma de cada lado
const lado = (x: number, d: number): CItem[] => {
  const p: number[][] = [];
  for (let k = 0, y = 3.4; y <= 46.7; k++, y += 1.6) p.push([x + d * (k % 2 ? 1.9 : 0.4), y]);
  return [{ p: [[x, 0.4], [x, 49.7]], keep: true }, { p, keep: true, w: 1 }];
};
export const MOLDURA: CItem[] = [...border(), ...lado(1.5, 1), ...lado(118.5, -1)];
const PLANOS: [number, (t: number, p: number) => VCena][] = [[5, plano1], [2.9, plano2], [1.7, plano3], [1.85, plano4], [3.1, plano5], [3.6, plano6]];
export const ESTRELA_VIVA: CFrame[] = [
  {
    items: MOLDURA,
    line: ['todos', 'ver', 'casa', 'mem'],
    draw: PLANOS.reduce((a, p) => a + p[0], 0),
    vivo: (t, passo) => {
      let k = 0;
      let u = t;
      while (k < PLANOS.length - 1 && u >= PLANOS[k][0]) u -= PLANOS[k++][0];
      return PLANOS[k][1](u, passo);
    },
  },
];
