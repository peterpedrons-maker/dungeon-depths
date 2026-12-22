// O CÉU, A ESTRELA E AS PESSOAS DE COSTAS do prólogo vivo (DESIGN.md §261): as peças que as cenas usam (cidadeviva, noiteviva, leiviva, boatoviva), e
// dois planos inteiros: a estrela enorme (`plano3`) e os que a seguem com a cabeça enquanto o jarro cai (`plano4`).
import { rnd } from '../../scene/chalkdraw';
import { nuvem } from './pecasvivas';
import { cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type VCena, type VItem } from './vivo';

const TAU = Math.PI * 2;
// ── o céu: as estrelas piscam e andam devagar; umas poucas são grandes, com quatro pontas ──
const CEU = (() => {
  const r = rnd(4211);
  return Array.from({ length: 110 }, (_, i) => ({ x: r() * 124, y: -9 + Math.pow(r(), 1.15) * 45, r: 0.16 + r() * 0.2, g: i % 9 === 0, f: r() * TAU, v: 0.6 + r() * 1.4 }));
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
// as nuvens: cinco, em alturas e passos diferentes, que atravessam devagar. `furo` = a onda do golpe, que as empurra para longe de um ponto: elas se
// abrem numa roda e demoram a voltar
const NUVENS: [number, number, number, number][] = [
  // [x, y, largura, passo]
  [16, 6.5, 30, 0.55], [58, -2.5, 40, 0.4], [97, 10.5, 25, 0.65], [126, 1, 34, 0.5], [-14, 15.5, 22, 0.75],
];
export const nuvens = (t: number, o: { corre?: number; furo?: { x: number; y: number; r: number; k: number }; k?: number; sobe?: number } = {}): VItem[] => {
  const out: VItem[] = [];
  NUVENS.forEach(([x0, y0, w, v], n) => {
    let x = ((((x0 + t * v * (o.corre ?? 1) + 40) % 200) + 200) % 200) - 40;
    let y = y0 - (o.sobe ?? 0);
    let k = o.k ?? 1;
    if (o.furo) {
      const dx = x - o.furo.x;
      const dy = (y - o.furo.y) * 1.6;
      const d = Math.hypot(dx, dy) || 1;
      const em = o.furo.r * Math.exp(-d / 90) * o.furo.k;
      x += (dx / d) * em;
      y += (dy / d) * em * 0.35;
      k *= 1 - 0.62 * o.furo.k * Math.exp(-d / 60);
    }
    out.push(...nuvem(x, y, w, n + 3, t, k));
  });
  return out;
};
// o céu que GIRA (o tempo passando): cada estrela risca um arco em volta de um ponto no alto; `a` = o ângulo já andado, `v` = o rastro (radianos)
export const ceuGira = (a: number, v: number): VItem[] => {
  const out: VItem[] = [];
  const r = rnd(9090);
  for (let k = 0; k < 95; k++) {
    const d = 6 + 92 * Math.sqrt(r());
    const g = r() * TAU + a;
    const l = Math.max(0.004, v * (0.7 + 0.6 * r()));
    const x = 66 + Math.cos(g) * d;
    const y = -7 + Math.sin(g) * d * 0.8;
    const t = r() < 0.4 ? 1 : 5;
    if (x < -8 || x > 128 || y < -14 || y > 40) continue;
    if (l * d < 0.7) out.push({ dot: [x, y, 0.2 + 0.12 * (t === 1 ? 1 : 0)], t });
    else out.push({ p: [0, 0.25, 0.5, 0.75, 1].map((u) => [66 + Math.cos(g - l * u) * d, -7 + Math.sin(g - l * u) * d * 0.8]), fino: true, reto: true, t });
  }
  return out;
};
const vento = (t: number, x: number, f = 1) => f * (0.28 + 0.22 * Math.sin(t * 3.1 - x * 0.12) + 0.1 * Math.sin(t * 7.3 - x * 0.3));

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
export const costas = (x: number, y: number, R: number, o: Costas): VItem[] => {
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
  out.push({ f: roda(hx, hy, R * 1.14, 20, R * 1.2), k: 0 }, { f: roda(hx, hy, R, 20, R * 1.06), k: 0.2, t: 0 }, { p: roda(hx, hy, R, 20, R * 1.06), e: 0.05 * R, t: 1 });
  // o cabelo cheio: as orelhas de fora, a risca no meio, dois fios penteados para cada lado
  // (as orelhas, só a ponta delas para fora do cabelo)
  for (const l of [-1, 1]) out.push({ f: [[hx + l * 0.94 * R, hy + 0.0 * R], [hx + l * 1.13 * R, hy + 0.02 * R], [hx + l * 1.1 * R, hy + 0.26 * R], [hx + l * 0.95 * R, hy + 0.36 * R]], k: 0.85, t: 1 });
  // (o cabelo é escuro, penteado em fios claros: do redemoinho para baixo, ou puxado para o coque; as pontas desiguais na nuca)
  const fio = rnd(Math.round(R * 100));
  for (let k = 0; k < 17; k++) {
    const m = -0.96 + k * 0.12 + (fio() - 0.5) * 0.06;
    const w = Math.sqrt(Math.max(0, 1 - m * m));
    const y0 = 0.55 + 0.2 * w + (fio() - 0.5) * 0.24;
    const a = o.cabelo === 'coque' ? [[m * 0.97, w * 0.72], [m * 0.92, w * 0.05 - 0.2], [m * 0.28, -0.98]] : [[0.12 + m * 0.2, -0.86 + 0.1 * Math.abs(m)], [m * 0.98, -0.5 * w - 0.12], [m * 0.97, Math.min(y0, w * 1.02)]];
    out.push({ p: a.map(([p, q]) => [hx + p * R, hy + q * R]), c: true, fino: k % 4 !== 1, e: 0.055 * R, t: k % 3 === 0 ? 0 : 1 });
  }
  if (o.cabelo === 'coque') out.push({ f: roda(hx, hy - 1.18 * R, 0.52 * R, 12), k: 0 }, { f: roda(hx, hy - 1.12 * R, 0.44 * R, 12), k: 0.2, t: 0 }, { p: roda(hx, hy - 1.12 * R, 0.44 * R, 12), e: 0.05 * R }, { p: [[hx - 0.36 * R, hy - 1.0 * R], [hx, hy - 1.3 * R], [hx + 0.36 * R, hy - 1.0 * R]], c: true, fino: true });
  if (o.cabelo === 'tranca') {
    const p: number[][] = [];
    for (let u = 0; u <= 1.01; u += 0.2) p.push([hx + (v * 1.1 * u * u + 0.1 * Math.sin(o.t * 4 - u * 4) * u) * R, hy + (0.85 + 2.3 * u) * R]);
    out.push({ p, c: true, apaga: true, e: 0.62 * R }, { p, c: true, e: 0.42 * R }, { p, c: true, apaga: true, e: 0.24 * R });
    for (let k = 1; k < p.length - 1; k++) out.push({ p: [[p[k][0] - 0.2 * R, p[k][1] - 0.1 * R], [p[k][0] + 0.2 * R, p[k][1] + 0.1 * R]], e: 0.07 * R });
  }
  if (o.cabelo !== 'tranca') for (let k = 0; k < 4; k++) out.push({ p: [[hx + (0.5 - k * 0.3) * R, hy + 0.8 * R], [hx + (0.6 - k * 0.3 + v * 0.5) * R, hy + 1.15 * R], [hx + (0.6 - k * 0.3 + v * 1.1 + 0.1 * Math.sin(o.t * 5 + k)) * R, hy + 1.3 * R]], c: true, fino: true });
  return out;
};
// (o contorno escuro que separa o braço do corpo começa um pouco adiante do ombro: o braço nasce dele)
export const bracoGrosso = (ps: number[][], e: number): VItem[] => [{ p: [[mix(ps[0][0], ps[1][0], 0.45), mix(ps[0][1], ps[1][1], 0.45)], ...ps.slice(1)], e: e * 1.6, apaga: true }, { p: ps, e }];

// ══ OS PLANOS ══
export const plano3 = (t: number): VCena => {
  // a estrela enorme: ela quase não anda; o céu é que passa por ela
  const r = rnd(991);
  const risco: VItem[] = Array.from({ length: 52 }, () => {
    const v = 70 + r() * 90;
    const l = v * 0.055;
    const x = 130 - ((r() * 160 + t * v) % 170);
    const y0 = r() * 92 - 24;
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
    i.push(...figura(p.x, gy, p.h, pose, { ...p.r, rosto: 2, jarro: jarro && cai <= 0, vento: vento(t, p.x, 0.8) - 0.5 * Math.exp(-((d + 0.2) ** 2) * 8) }));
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
  return {
    g: [{ i: ceu(t, { anda: -2, esc: 1.3, ate: 28 }), ferve: 0 }, { i: estrela(ex, 7.5 + t * 1.2, 0.05, 2.5, t, 46, 14) }, { i: so }, { i, ferve: 2 }],
    luz: 0.16 * Math.exp(-(((ex - 60) / 45) ** 2)),
  };
};
