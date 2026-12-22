// DEPOIS DA ESTRELA, TUDO COMEÇA A DAR ERRADO (DESIGN.md §264; a ideia do Pedro, 22/12): a mesma briga pela mesma cabra, mas agora ninguém joga o dado, e ela
// não acaba bem; o céu se fecha e começa a chover; e, de perto, um rosto que olha para cima, recebe a chuva, fecha os olhos… e, como tudo aqui é giz, a
// chuva o LAVA. É assim que as pessoas somem (o plano seguinte: tempoviva.ts). Ninguém explica nada.
import { hash, rnd } from '../../scene/chalkdraw';
import { cidade3d, type Extra } from './cidadeviva';
import { ceu, nuvens } from './estrelaviva';
import { cabra, massa } from './pecasvivas';
import { rosto3 } from './rostoviva';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VItem } from './vivo';

const DANO = { dano: 1, frio: 1 };

// ── a chuva vista de lado: riscos inclinados, três distâncias; `k` 0..1 = quanto chove
export const chuva = (t: number, k: number, o: { v?: number; chao?: number } = {}): VItem[] => {
  const out: VItem[] = [];
  const q = rnd(5150);
  const n = Math.round(150 * k);
  for (let i = 0; i < n; i++) {
    const p = q();
    const v = 95 + 90 * p;
    const l = 2.2 + 4.6 * p;
    const inc = (o.v ?? 0.16) * (0.8 + 0.4 * p);
    const y = ((q() * 84 + t * v) % 84) - 14;
    const x = ((q() * 150 - y * inc + 300) % 150) - 14;
    out.push({ p: [[x, y], [x - l * inc, y + l]], fino: true, reto: true, t: p > 0.72 ? 1 : p > 0.35 ? 5 : 4 });
  }
  // os pingos que estouram no chão: um aro que se abre
  if (o.chao !== undefined)
    for (let i = 0; i < 46 * k; i++) {
      const c = (q() + t * (1.6 + q())) % 1;
      const g = Math.floor(t * 1.6 + i * 0.37);
      const x = hash(i * 7 + 1, g) * 128 - 4;
      const y = o.chao + 1 + hash(i * 3 + 2, g + 5) ** 1.2 * (62 - o.chao);
      const r = (0.3 + 2 * c) * (0.4 + (y - o.chao) / 26);
      out.push({ p: roda(x, y, r, 12, r * 0.3), fino: true, reto: true, t: c > 0.6 ? 4 : 5 });
      if (c < 0.3) out.push({ p: [[x, y], [x - 0.4, y - 1.1]], fino: true, t: 1 }, { p: [[x, y], [x + 0.5, y - 0.9]], fino: true, t: 1 });
    }
  return out;
};
// as nuvens pesadas, que vêm dos dois lados e tapam as estrelas: `k` 0..1
const fecha = (t: number, k: number): VItem[] => {
  const o: VItem[] = [];
  for (let f = 0; f < 3; f++) {
    const bs: [number, number, number][] = [];
    for (let m = 0; m < 15; m++) {
      const u = m / 14;
      const vem = mix(u < 0.5 ? -70 : 70, 0, suave(k * 1.25 - 0.25 * Math.abs(u - 0.5)));
      bs.push([-8 + u * 136 + vem + 2.5 * Math.sin(t * 0.35 + m * 2 + f), -8 + f * 6.5 + 2.6 * Math.sin(m * 2.3 + f * 1.7), 6.4 + 2.6 * Math.abs(Math.sin(m * 1.9 + f))]);
    }
    o.push(...massa(bs, 0.95, t * 0.25 + f, { tons: [4, f === 2 ? 5 : 4], e: 0.3 }));
  }
  return o;
};

// ── 1 · SEM A LEI ── a mesma cena do ato 1 (leiviva.ts `briga`), a mesma mesa, o mesmo dado. Olham para ele… e ninguém o joga
const A: Roupa = { saia: 0.1, listras: 2, cabelo: 'curto', rosto: 1 };
const B: Roupa = { saia: 0.24, listras: 3, cabelo: 'coque', rosto: -1 };
const corda = (a: number[], c: number[], b: number): VItem[] => {
  const p = [0, 0.25, 0.5, 0.75, 1].map((u) => [mix(a[0], c[0], u), mix(a[1], c[1], u) + Math.sin(u * Math.PI) * b]);
  return [{ p, c: true, e: 0.9, apaga: true }, { p, c: true, e: 0.42 }];
};
const PARTE = 2.55; // (a corda arrebenta)
export const semLei = (t: number): VCena => {
  const { cena: c } = cidade3d(120 + t, { p: [6.5, 1.9, 1.2], yaw: 0, pitch: 3, f: 62 }, -99, { ...DANO, so: true });
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(t + 80, { corre: 3 }), ...fecha(t, 0.34 * de(t, 1.5, 5))];
  const y = 57;
  const b = t - PARTE;
  // olham de lado para a mesa, um instante; e voltam a puxar, com mais força
  const olha = de(t, 0.85, 1.05) * (1 - de(t, 1.45, 1.65));
  const f = 1 + 0.5 * de(t, 1.5, 2.4);
  const px = Math.sin(t * (3.4 + f)) * f * (1 - 0.8 * olha);
  const pA: Pose = { le: [-36, -14], ld: [32, 6], be: [62, 78], bd: [70, 92], inc: (-16 - 8 * px) * (1 - 0.5 * olha), cab: 8 + 6 * olha };
  const pB: Pose = { le: [-32, -6], ld: [36, 14], be: [-70, -92], bd: [-62, -78], inc: (16 - 8 * px) * (1 - 0.5 * olha), cab: -8 - 6 * olha };
  const i: VItem[] = [{ f: [[-4, 50], [124, 50], [124, 62], [-4, 62]], k: 0.12, t: 4 }];
  const hA: number[][] = [];
  const hB: number[][] = [];
  let ax = 21 - 2.6 * px;
  let bx = 101 - 2.6 * px;
  let a = pA;
  let d = pB;
  let gA: VItem[];
  let gB: VItem[];
  if (b < 0) {
    gA = figura(ax, y, 40, a, { ...A, rosto: olha > 0.5 ? 0 : 1, vento: 0.3 }, hA);
    gB = figura(bx, y, 40, d, { ...B, rosto: olha > 0.5 ? 0 : -1, vento: 0.3 }, hB);
  } else {
    // a corda arrebenta: os dois caem sentados para trás; levantam-se, dão as costas um ao outro e vão embora
    const cai = salta(b, 0, 0.42);
    const lev = de(b, 1.15, 1.7);
    const vai = Math.max(0, b - 1.75);
    const no: Pose = { le: [58, 12], ld: [74, 24], be: [-48, -20], bd: [-30, -8], inc: -30, cab: 12 };
    const nm: Pose = { le: [-74, -24], ld: [-58, -12], be: [30, 8], bd: [48, 20], inc: 30, cab: -12 };
    const f2 = vai * 6.4;
    a = lev < 1 ? mistura(mistura(pA, no, cai), { ...EM_PE, be: [-20, 14], bd: [20, -14], cab: 10 }, lev) : { ...andando(f2, -1), cab: -8, inc: -8 };
    d = lev < 1 ? mistura(mistura(pB, nm, cai), { ...EM_PE, be: [-20, 14], bd: [20, -14], cab: -10 }, lev) : { ...andando(f2, 1), cab: 8, inc: 8 };
    ax = 21 - 7 * cai - vai * 12;
    bx = 101 + 6 * cai + vai * 12;
    gA = figura(ax, y, 40, a, { ...A, rosto: lev > 0.7 ? -1 : 1, vento: 0.3 }, hA);
    gB = figura(bx, y, 40, d, { ...B, rosto: lev > 0.7 ? 1 : -1, vento: 0.3 }, hB);
  }
  // a cabra: presa entre os dois; solta, dispara para longe
  const foge = Math.max(0, b - 0.05);
  const cb = cabra(60 + foge * 6 + foge * foge * 20, y - 1, 11.5, 1, t * (1 + foge), b < 0 ? cl(px, -1, 1) : 0, b < 0 ? 0.35 : 1.3);
  i.push({ f: roda(60 + foge * 6 + foge * foge * 20, y - 0.6, 12, 14, 1.6), k: 0.4, t: 4 }, { f: roda(ax, y, 9, 14, 1.2), k: 0.4, t: 4 }, { f: roda(bx, y, 9, 14, 1.2), k: 0.4, t: 4 }, ...cb.i);
  const nz = [cb.pesc[0] - 0.6, cb.pesc[1] + 0.2];
  if (b < 0) i.push(...corda(hA[1], nz, 0.4), ...corda(hB[0], nz, 0.4));
  else {
    // (as duas pontas: chicoteiam e caem)
    const w = 9 * Math.exp(-b * 3) * Math.sin(b * 22);
    i.push(...corda(hA[1], [hA[1][0] + 13 - 5 * cl(b * 2), mix(hA[1][1] + w, y, cl(b * 1.7))], 2 + w * 0.3), ...corda(hB[0], [hB[0][0] - 13 + 5 * cl(b * 2), mix(hB[0][1] - w, y, cl(b * 1.7))], 2 - w * 0.3));
    if (b < 0.35) for (let k = 0; k < 9; k++) i.push({ p: [[60 + Math.cos(k * 0.7) * (3 + b * 30), 42 + Math.sin(k * 0.7) * (2 + b * 20)], [60 + Math.cos(k * 0.7) * (5 + b * 44), 42 + Math.sin(k * 0.7) * (3.4 + b * 30)]], fino: true, reto: true });
    const q = rnd(31);
    if (b > 0.25 && b < 1) for (let k = 0; k < 26; k++) i.push({ dot: [(k % 2 ? ax : bx) + (q() - 0.5) * 20 * (0.5 + b), y - q() * 6 * b, 0.3 + 0.3 * q()], t: b > 0.6 ? 4 : 5 });
  }
  c.g.push({ i, ferve: 2 }, { i: [...gA, ...gB], ferve: 2 }, { i: chuva(t, 0.45 * de(t, 2.9, 5), { chao: 51 }) });
  const k = (a0: number, z: number) => Math.min(salta(t, a0, a0 + 0.22), 1 - de(t, z, z + 0.12));
  c.b = [
    { w: ['eu'], x: 34, y: 1.5 + px * 0.5, tx: 24, ty: 14, s: 1.05 + 0.35 * de(t, 1.6, 2.3), k: k(0.25, PARTE) },
    { w: ['eu'], x: 87, y: 3 - px * 0.5, tx: 98, ty: 14, s: 1.05 + 0.35 * de(t, 1.6, 2.3), k: k(0.5, PARTE) },
  ];
  c.escuro = 0.25 * de(t, 2, 5);
  return c;
};

// ── 2 · COMEÇA A CHOVER ── a praça para; todos olham para cima; alguns correm, uma mulher cobre a criança com o pano; uma pessoa fica
export const chove = (t: number): VCena => {
  const k = de(t, 0.2, 2.6);
  const cor = (n: number): Pose => andando(t * 11 + n, n % 2 ? 1 : -1, 0.8);
  const ergue = de(t, 0.5, 1.1);
  const olhaC = (l: number): Pose => ({ ...EM_PE, cab: -l * 9 * ergue, inc: -l * 4 * ergue, bd: l > 0 ? [mix(14, 100, ergue), mix(6, 150, ergue)] : EM_PE.bd });
  const ex: Extra[] = [
    { x: -3.6, z: 17.5, h: 1.72, p: { ...EM_PE, bd: [58, 104], be: [-40, -120] }, r: { saia: 0.24, listras: 3, cabelo: 'coque', rosto: 1 } },
    { x: -3.0, z: 17.3, h: 1.05, p: { ...EM_PE, inc: -5 }, r: { crianca: true, saia: 0.1, cabelo: 'curto', rosto: -1 } },
    { x: 3.1 - t * 1.9, z: 19, h: 1.72, p: cor(0), r: { saia: 0.1, listras: 1, cabelo: 'curto', rosto: -1 } },
    { x: -6.2 + t * 1.7, z: 21, h: 1.7, p: cor(3), r: { saia: 0.2, listras: 2, cabelo: 'pano', rosto: 1 } },
    { x: 2.9, z: 16.4, h: 1.74, p: olhaC(1), r: { saia: 0.12, listras: 2, cabelo: 'curto', rosto: 2 } },
    { x: -5.6, z: 15.8, h: 1.7, p: olhaC(-1), r: { saia: 0.22, listras: 1, cabelo: 'coque', rosto: 2 } },
  ];
  const { cena: c } = cidade3d(130 + t, { p: [-1.6, 1.7, 9.6 + 0.35 * t], yaw: 2, pitch: 10, f: 56 }, -99, { ...DANO, so: true, extra: ex, era: 0.1 });
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2 }), ...fecha(t + 5, 0.34 + 0.66 * k)];
  // quem fica: no meio, de costas para nós, a cabeça cai para trás aos poucos
  const f = figura(63, 60.5, 47, { le: [-6, -3], ld: [6, 3], be: [-15 - 8 * ergue, -8 - 14 * ergue], bd: [15 + 8 * ergue, 8 + 14 * ergue], inc: -1, cab: -3 }, { saia: 0.24, listras: 2, cabelo: 'solto', rosto: 2, vento: 0.2 + 0.12 * Math.sin(t * 2.4) });
  c.g.push({ i: chuva(t, 0.75 * k, { chao: 40 }) }, { i: [{ f: roda(63, 60, 11, 16, 1.6), k: 0.4, t: 4 }, ...f], ferve: 2 }, { i: chuva(t + 9, 0.4 * k) });
  c.escuro = 0.25 + 0.3 * k;
  return c;
};

// ── 3 · O ROSTO ── de perto, ela em pé na rua, de três quartos: o 1º pingo, ela levanta o rosto para o céu, a chuva desce sobre ela, os olhos se fecham.
// (Pedro, 22/12: na 1ª versão ela era vista de cima, e a chuva parecia cair em quem está deitado. Agora a chuva cai de cima para baixo, sempre)
const LAVA = 6.7;
const velho = (g: VItem[], t: number): VItem[] => g.map((q) => ('rel' in q ? q : { ...q, t: q.t === 6 ? 6 : q.t === 4 ? 4 : t }));
export const rosto = (t: number): VCena => {
  // os pingos que batem nela: [quando, onde (x, y do rosto)]
  const PINGOS: [number, number, number][] = [[1.15, 7.6, 3], [2.05, -2.4, -11], [2.75, 9.8, -1.5], [3.4, -6.5, 4], [3.9, 4.6, -12], [4.4, 9.4, 6.5], [4.9, -4.8, -9.5], [5.5, 2.4, 16], [6.0, -7.2, 7]];
  const pisca = (a: number) => Math.max(0, 1 - Math.abs((t - a) / 0.13));
  const abre = cl(1 - 0.25 * de(t, 2.6, 3.8) - 0.85 * de(t, 4.1, 5.3) - pisca(1.24) - pisca(2.05) - 0.8 * pisca(3.05), 0, 1);
  const paz = de(t, 4.2, 5.8);
  const molha = de(t, 1.6, 4.6);
  const ergue = 1 + 9 * suave((t - 1.45) / 1.7) + 2 * suave((t - 4.2) / 1.6) + 0.5 * Math.sin(t * 1.5);
  const X = 60;
  const Y = 23 + 0.35 * Math.sin(t * 1.5);
  const r = rosto3({ x: X, y: Y, e: 1.02, vira: -5 + 3 * suave((t - 1.3) / 2.4) + 0.8 * Math.sin(t * 0.7), ergue, rola: 1.5 * suave((t - 4) / 2), abre, paz, boca: 0.35 * de(t, 1.2, 2) * (1 - 0.7 * paz) + 0.12 * Math.sin(t * 1.5), molha, olhar: [mix(-0.35, 0, de(t, 1.3, 1.8)), mix(0.05, -0.55, de(t, 1.35, 1.9))], t });
  // ── a água na pele: o pingo estoura, vira conta, e desce pelo rosto, contornando o que encontra ──
  const ag: VItem[] = [];
  const conta = (x: number, y: number, k: number) => {
    const p = r.P(x, y, 0.25);
    if (!r.ve(p)) return;
    ag.push({ f: roda(p[0] + 0.1, p[1] + 0.12, 0.42 * k, 11, 0.6 * k), k: 0 }, { f: roda(p[0], p[1], 0.36 * k, 11, 0.52 * k), k: 0.98, t: 9 });
  };
  const fio = (c: number[][], u: number, seca: number, e: number) => {
    // (o caminho até onde a água chegou; o rastro brilha e seca)
    let g: number[][] = [];
    const n = 26;
    const solta = () => { if (g.length > 1 && seca < 1) ag.push({ p: g.map(([a, b]) => [a + 0.24, b]), c: true, fino: true, t: 5 }, { p: g, c: true, e, fino: e <= 0, t: 9 }); g = []; };
    let f = c[0];
    for (let k = Math.floor(seca * u * n); k <= n * u; k++) {
      const w = (k / n) * (c.length - 1);
      const m = Math.min(c.length - 2, Math.floor(w));
      f = [mix(c[m][0], c[m + 1][0], w - m) + 0.16 * Math.sin(k * 1.3 + c[0][0]), mix(c[m][1], c[m + 1][1], w - m)];
      const p = r.P(f[0], f[1], 0.1);
      if (r.ve(p)) g.push([p[0], p[1]]);
      else solta();
    }
    solta();
    return f;
  };
  for (const [t0, x, y] of PINGOS) {
    const b = t - t0;
    if (b < -0.12) continue;
    const p = r.P(x, y, 0.2);
    if (b < 0) {
      const d = -b * 190;
      ag.push({ p: [[p[0], p[1] - d - 5], [p[0], p[1] - d]], e: 0.4, t: 9, reto: true });
      continue;
    }
    if (!r.ve(p)) continue;
    if (b < 0.3) {
      const u = b / 0.3;
      for (let k = 0; k < 6; k++) {
        const g = -Math.PI * (0.12 + (0.76 * k) / 5);
        const d = 0.8 + 3.4 * u;
        const q = [p[0] + Math.cos(g) * d, p[1] + Math.sin(g) * d * 0.9 + 3.2 * u * u];
        ag.push({ p: [q, [q[0] - Math.cos(g) * 0.8, q[1] - Math.sin(g) * 0.8]], fino: true, reto: true, t: 9 });
      }
    }
    const s = Math.sign(x) || 1;
    const a = Math.abs(x);
    const c = a < 2.6 ? [[x, y], [x + s * 0.6, mix(y, -5, 0.6)], [s * 2.1, -3.4], [s * 2.7, 1], [s * 4.1, 6.5], [s * 5.0, 11], [s * 4.8, 16], [s * 3.2, 20.5]] : a < 6 && y < -4 ? [[x, y], [x + s * 0.4, -7.5], [s * 9.4, -4.4], [s * 10.2, 0], [s * 9.6, 6], [s * 8.2, 12], [s * 6, 17.6]] : [[x, y], [x + s * 0.2, y + 3], [x * 0.95, y + 7], [x * 0.82, Math.min(17, y + 12)], [x * 0.66, Math.min(20, y + 16)]];
    const u = cl((b - 0.1) / 2) ** 1.25;
    const f = fio(c, u, cl((b - 1.7) / 1.3), 0);
    if (u < 1) conta(f[0], f[1], 1);
  }
  // a lágrima (ou a chuva: não se sabe), do canto do olho que se fechou
  for (const [l, t0] of [[1, 5.0], [-1, 5.6]]) {
    const u = suave((t - t0) / 1.7);
    if (u <= 0) continue;
    const f = fio([[7.2 * l, 0.6], [7.0 * l, 3.4], [6.4 * l, 7.4], [6.2 * l, 11.5], [5.2 * l, 16], [3.8 * l, 19.8]], u, 0, 0.26);
    conta(f[0], f[1], 1.2);
  }
  // (o queixo pinga)
  if (t > 3.6) for (let k = 0; k < 2; k++) { const c = ((t * 0.9 + k * 0.5) % 1); const p = r.P(-0.6 + k * 1.6, 21.5); ag.push({ p: [[p[0], p[1] + c * c * 40], [p[0], p[1] + c * c * 40 + 1.2 + 2 * c]], e: 0.34, t: 9, reto: true }); }
  // ── a rua atrás dela, longe, escura; as nuvens fechadas; a chuva de cima para baixo, atrás e na frente ──
  const ch = de(t, 0.9, 3.6);
  const { cena: fundo } = cidade3d(140 + t, { p: [-1.6, 1.7, 9.4], yaw: 24, pitch: 13 + 0.35 * ergue, f: 74 }, -99, { ...DANO, so: true, era: 0.1 });
  fundo.g[0].i = [...ceu(t, { ate: 40, esc: 1.2 }), ...fecha(t + 9, 1)];
  const bate: VItem[] = [];
  // (os pingos que estouram nos ombros e no alto da cabeça)
  const q = rnd(77 + Math.floor(t * 12));
  for (let k = 0; k < 16 * ch; k++) {
    const om = q() < 0.72;
    const l = q() < 0.5 ? -1 : 1;
    const x = om ? X + l * (13 + q() * 20) : X + (q() - 0.5) * 22;
    const y = om ? Y + 24.5 + 0.011 * (Math.abs(x - X) - 9) ** 2 + 3 * q() : r.P(0, -20)[1] - 5 + 0.03 * (x - X) ** 2;
    for (const a of [-0.9, -0.2, 0.7]) bate.push({ p: [[x + a, y], [x + a * 2.2, y - 0.8 - q() * 1.1]], fino: true, reto: true, t: 1 });
  }
  // ── A CHUVA LAVA O GIZ ── cada coluna do desenho escorre: de cima para baixo ele se apaga, e o giz desce em fios
  const lv: VItem[] = [];
  if (t > LAVA) {
    const u = t - LAVA;
    const q = rnd(6006);
    for (let k = 0; k < 74; k++) {
      const x = -5 + k * 1.77;
      const t0 = 0.05 + 0.75 * q() + 0.35 * Math.abs(x - 60) / 60;
      const vv = 34 + 42 * q();
      const b = u - t0;
      const y0 = -14;
      if (b <= 0) continue;
      const fr = y0 + vv * b + 16 * b * b;
      const w = 1.15 + 0.5 * q();
      const ond = (y: number) => 0.6 * Math.sin(y * 0.23 + k);
      const dir: number[][] = [];
      const esq: number[][] = [];
      for (let y = y0; y <= Math.min(66, fr); y += 6) { dir.push([x + w + ond(y), y]); esq.push([x - w + ond(y), y]); }
      if (dir.length < 2) continue;
      const g = Math.min(66, fr);
      lv.push({ f: [...dir, [x + 0.3 + ond(g), g + 1.6], ...esq.reverse()], k: 0 });
      // (o giz que desce, e o rastro que fica)
      lv.push({ p: [[x + ond(g), g + 0.5], [x + ond(g + 4), g + 4 + 7 * q()], [x + ond(g + 9), g + 9 + 10 * q()]], c: true, e: 0.75, t: 1 }, { p: [[x + ond(g), g - 1], [x + ond(g - 9), g - 9 - 14 * q()]], fino: true, t: 5 });
      if (k % 3 === 0) lv.push({ p: [[x + ond(20), Math.max(y0, g - 46)], [x + ond(30), g - 16]], fino: true, t: 4 });
    }
  }
  const g = 1 + 0.022 * t; // (chega perto, devagar)
  const E: [number, number, number] = [g, 58, 22];
  const fg = fundo.g.map((x) => ({ ...x, i: velho(x.i, 5), esc: [1 + 0.008 * t, 58, 22] as [number, number, number] }));
  const some = 1 - de(t, LAVA + 1.2, LAVA + 2);
  const c: VCena = { g: [...fg, { i: chuva(t + 3, 1.7 * ch * some, { v: 0.045 }), t: 5 }, { i: r.i, ferve: 4, treme: 0.05, esc: E }, { i: ag, ferve: 0, treme: 0, esc: E }, { i: bate, ferve: 0, esc: E }, { i: chuva(t + 11, 0.6 * ch * some, { v: 0.045 }), ferve: 0 }, { i: lv, ferve: 2, treme: 0.1 }], escuro: 0.3 + 0.65 * de(t, LAVA, LAVA + 1.6) };
  c.b = [{ w: ['voce'], x: 93, y: 5, tx: 97, ty: -14, s: 1.45, k: Math.min(salta(t, 5.95, 6.25), 1 - de(t, LAVA + 0.75, LAVA + 0.95)) }];
  return c;
};
