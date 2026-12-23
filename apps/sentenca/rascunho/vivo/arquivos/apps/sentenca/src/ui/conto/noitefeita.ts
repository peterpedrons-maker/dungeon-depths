// A 2ª HISTÓRIA DO CONTADOR, «NOITE EM CLARO» (docs/cap4/historias_contador.md, seção 3): as pessoas dela, as peças novas e os planos do alto da Casa.
// O dia, a cidade, a cova e a Casa são os da 1ª história (diaviva.ts, casafeita*.ts).
import { hash, rnd } from '../../scene/chalkdraw';
import { MENINO, passaros, POVO, sol, sopro } from './diaviva';
import { nuvens } from './estrelaviva';
import { chapa, tubo, uniao } from './gente';
import { cl, de, EM_PE, figura, mistura, mix, roda, suave, andando, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;

// ══ QUEM É QUEM ══ o homem é o menino da 1ª história: a mesma faixa, a túnica MAIS CLARA que a de todos (é ela que o diz quando a faixa já está no pulso da
// filha); o vizinho, a barba e a túnica escura; a filha, o cabelo solto e o vestido claro como o dele
export const HOMEM: Roupa = { ...MENINO, crianca: false, saia: 0.12, listras: 1, cheio: 0.7 };
export const SEM_FAIXA: Roupa = { ...HOMEM, faixa: false };
export const VIZINHO: Roupa = { saia: 0.1, listras: 2, cabelo: 'curto', barba: true, cheio: 0.3 };
export const FILHA: Roupa = { crianca: true, saia: 0.16, listras: 1, cabelo: 'solto', cheio: 0.7 };

// a filha, com a faixa dele amarrada no pulso (duas pontas soltas ao vento)
export const comFaixaNoPulso = (x: number, y: number, h: number, p: Pose, r: Roupa, t: number): VItem[] => {
  const m: number[][] = [];
  const f = figura(x, y, h, p, r, m);
  const [a, b] = m[1];
  const e = Math.max(0.45, 0.03 * h);
  // (as duas pontas CAEM do nó, com o próprio peso)
  const q = (k: number) => [[a + 0.004 * h, b - 0.03 * h], [a + (0.012 + 0.022 * k) * h, b + 0.06 * h], [a + (0.004 + 0.036 * k + 0.016 * Math.sin(t * 3.2 + k * 1.3)) * h, b + (0.17 - 0.035 * k) * h]];
  const o: VItem[] = [];
  for (const k of [0, 1]) o.push({ p: q(k), c: true, e: e * 2.2, apaga: true });
  for (const k of [0, 1]) o.push({ p: q(k), c: true, e, t: 3 });
  o.push({ f: roda(a + 0.006 * h, b - 0.03 * h, 0.021 * h, 8), k: 0 }, { p: [[a - 0.028 * h, b - 0.035 * h], [a + 0.028 * h, b - 0.035 * h]], e: e * 2.4, apaga: true }, { p: [[a - 0.026 * h, b - 0.035 * h], [a + 0.026 * h, b - 0.035 * h]], e: e * 1.5, t: 3 }, { f: roda(a + 0.006 * h, b - 0.03 * h, 0.014 * h, 8), k: 1, t: 3 });
  return [...f, ...o];
};

// ══ PEÇAS ══
// um desenho inteiro, girado em volta de um ponto (graus) e, se for o caso, levado para outro lugar
export const vira = (i: VItem[], ang: number, x: number, y: number, dx = 0, dy = 0): VItem[] => {
  const c = Math.cos((ang * Math.PI) / 180);
  const s = Math.sin((ang * Math.PI) / 180);
  const w = (q: number[]): number[] => [x + dx + (q[0] - x) * c - (q[1] - y) * s, y + dy + (q[0] - x) * s + (q[1] - y) * c];
  return i.map((q) => ('dot' in q ? { ...q, dot: [...w([q.dot[0], q.dot[1]]), q.dot[2]] as [number, number, number] } : 'f' in q ? { ...q, f: q.f.map(w) } : 'p' in q ? { ...q, p: q.p.map(w) } : q));
};
// só o que fica ACIMA de uma altura (quem está atrás de uma beira)
export const acima = (i: VItem[], y: number): VItem[] => {
  const o: VItem[] = [];
  const m = (a: number[], b: number[]): number[] => { const u = (y - a[1]) / (b[1] - a[1]); return [mix(a[0], b[0], u), y]; };
  for (const q of i) {
    if ('dot' in q) { if (q.dot[1] < y) o.push(q); }
    else if ('f' in q) {
      const f: number[][] = [];
      q.f.forEach((a, k) => { const b = q.f[(k + 1) % q.f.length]; if (a[1] <= y) f.push(a); if (a[1] <= y !== b[1] <= y) f.push(m(a, b)); });
      if (f.length > 2) o.push({ ...q, f });
    } else if ('p' in q) {
      let l: number[][] = [];
      const fecha = () => { if (l.length > 1) o.push({ ...q, p: l }); l = []; };
      q.p.forEach((a, k) => { if (a[1] <= y) l.push(a); const b = q.p[k + 1]; if (b && a[1] <= y !== b[1] <= y) { l.push(m(a, b)); if (b[1] > y) fecha(); } });
      fecha();
    }
  }
  return o;
};
// A CORDA, a mesma em todos os planos: grossa, clara, trançada (gomos em diagonal), com a ponta desfeita. `r` = [x, y, meia grossura]
export const corda = (r: number[][], ponta: boolean, mi = 0.2, contraluz = false, emenda = 0): VItem[] => { // (`emenda`: continua outro trecho: sem contorno no começo)
  const o: VItem[] = [{ f: tubo(emenda ? r.slice(emenda) : r)(0.75), k: 0 }, contraluz ? { f: tubo(r)(0.1), k: 0 } : { f: tubo(r)(0), k: 1, t: 3 }];
  // (a torção: gomos inteiros em diagonal, sempre para o mesmo lado, como em toda corda)
  let d = 0;
  const l = 1;
  for (let k = 1; k < r.length; k++) {
    const [a, b] = [r[k - 1], r[k]];
    const s2 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    d += s2;
    const w = b[2];
    if (d < w * 1.05) continue;
    d = 0;
    const ux = (b[0] - a[0]) / s2;
    const uy = (b[1] - a[1]) / s2;
    const at = (m: number, n: number) => [b[0] + ux * m * w - uy * n * w * l, b[1] + uy * m * w + ux * n * w * l];
    o.push({ p: [at(-0.85, 1.0), at(-0.35, 0.4), at(0.35, -0.4), at(0.85, -1.0)], c: true, ...(contraluz ? { t: 3 } : { apaga: true }), e: mi + 0.17 * w });
  }
  // (a ponta: um nó gordo, com a volta marcada, e um toco de fios curtos e juntos por baixo; aberta em leque ela parecia uma mão)
  if (ponta) {
    const f = r[r.length - 1];
    const g = r[r.length - 3];
    const a = Math.atan2(f[1] - g[1], f[0] - g[0]);
    const w = f[2];
    const at = (m: number, n: number) => [f[0] + Math.cos(a) * m * w - Math.sin(a) * n * w, f[1] + Math.sin(a) * m * w + Math.cos(a) * n * w];
    for (const n of [-0.55, -0.2, 0.2, 0.55]) o.push({ p: [at(0.6, n), at(2.5 - 0.5 * Math.abs(n), n * 1.15)], e: 0.3 * w, t: 3 });
    const no = (m: number) => Array.from({ length: 14 }, (_, k) => { const b = (k / 14) * Math.PI * 2; return at(0.2 + Math.cos(b) * (1.05 + m), Math.sin(b) * (1.5 + m)); });
    o.push({ f: no(0.75 / w), k: 0 }, contraluz ? { f: no(0), k: 0.1 } : { f: no(0), k: 1, t: 3 });
    for (const m of [-0.25, 0.5]) o.push({ p: [at(m - 0.3, -1.25), at(m + 0.1, 0), at(m + 0.5, 1.2)], c: true, ...(contraluz ? { t: 3 } : { apaga: true }), e: mi + 0.17 * w });
  }
  return o;
};
// uma lufada de pó: rolos claros que crescem e somem (`s` = segundos desde que nasceu)
export const poeira = (x: number, y: number, w: number, s: number, o: { n?: number; vida?: number; r?: number; sobe?: number; k?: number; t?: number; sd?: number } = {}): VItem[] => {
  const vida = o.vida ?? 0.8;
  if (s < 0 || s > vida) return [];
  const u = s / vida;
  const q = rnd((o.sd ?? 1) * 53 + 7);
  return Array.from({ length: o.n ?? 12 }, (_, k): VItem => { const a = q() * 2 - 1; const r = (o.r ?? 2) * (0.35 + 0.9 * u) * (0.6 + 0.7 * q()); return { f: roda(x + a * w * (0.7 + 0.6 * u), y - (o.sobe ?? 4) * u * q() - 0.3 * r, r, 9, r * 0.75), k: (o.k ?? 0.55) * (1 - u), t: k % 3 ? o.t ?? 1 : 5, v: true }; });
};

// ══ 8 · NO ALTO DA CASA ══ de lado, como um recorte: a boca preta, a tábua deitada na beira, ele na ponta de fora. Quatro pares de mãos fazem peso na de dentro.
// Os quatro se olham, acenam juntos, e levantam as mãos ao mesmo tempo
const ACENO = 3.3;
const SOLTA = 3.8;
const BX = 81; // (a boca)
const BY = 40.6;
const BRX = 28;
const BRY = 7;
const PIV = [BX - BRX + 0.4, 39.6]; // (a beira onde a tábua se apoia)
const beira = (a: number, b: number, n = 20): number[][] => Array.from({ length: n + 1 }, (_, k) => { const g = mix(a, b, k / n); return [BX + Math.cos(g) * BRX, BY + Math.sin(g) * BRY]; });
export const aTabua = (t: number): VCena => {
  const s = t - SOLTA;
  const v = 0.1 + 0.9 * sopro(t, 0);
  // ── o céu do fim da tarde, e a cidade lá embaixo, muito longe ──
  const ceu: VItem[] = [...sol(103, 15.5, 5.6, t), ...nuvens(t * 1.4 + 30), ...passaros(t, 24, 6, 5, 1.2, 3.2)];
  const lo: VItem[] = [];
  const serra = [[-6, 24.5], [10, 21], [24, 22.8], [40, 20.4], [58, 23.4], [72, 22.2], [92, 24], [110, 20.8], [126, 23], [126, 34], [-6, 34]];
  lo.push({ f: serra, k: 0 }, { f: serra, k: 0.12, t: 4 }, { p: serra.slice(0, 9), c: true, t: 4 });
  const q = rnd(812);
  for (let r = 0; r < 3; r++) for (let x = -4 + r * 2; x < 124; x += 3.6 + q() * 2.4) { const w = 2.6 + q() * 2; const y = 26.4 + r * 1.9; const h = 1.4 + q() * 1.8; const f = [[x, y], [x, y - h], [x + w, y - h], [x + w, y]]; lo.push({ f, k: 0 }, { f, k: 0.12 + 0.06 * r, t: 4 }, { p: f, fino: true, t: r > 1 ? 5 : 4 }); if (q() < 0.35) lo.push({ dot: [x + w * 0.5, y - h * 0.45, 0.24], t: 6 }); }
  for (const x of [14, 52, 118]) lo.push({ p: Array.from({ length: 6 }, (_, k) => [x + 0.8 * Math.sin(k * 1.3 - t * 1.6) * (0.3 + k * 0.2) + k * 0.7, 25 - k * 2]), c: true, fino: true, t: 4 });
  // ── o tampo da Casa: laje clara, as juntas dos blocos, a barra de dentes na beira de cá ──
  const TY = 30.4;
  const TB = 50.6;
  const tp = [[-6, TY], [126, TY], [126, TB], [-6, TB]];
  const te: VItem[] = [{ f: tp, k: 0 }, { f: tp, k: 0.36, t: 0 }, { p: [[-6, TY], [126, TY]], e: 0.7 }];
  const junta: VItem[] = [];
  for (const [y, n] of [[33.2, 0], [37, 1], [42.4, 0]] as const) { junta.push({ p: [[-6, y], [126, y]], apaga: true, fino: true }); void n; }
  for (let r = 0; r < 4; r++) { const a = [TY, 33.2, 37, 42.4][r]; const b = [33.2, 37, 42.4, TB][r]; for (let k = -5; k < 6; k++) { const m = (k + (r % 2) * 0.5) * 17; const xa = 60 + m * (0.78 + (a - TY) * 0.011); const xb = 60 + m * (0.78 + (b - TY) * 0.011); junta.push({ p: [[xa, a], [xb, b]], apaga: true, fino: true }); } }
  te.push(...junta);
  const fr: VItem[] = [{ f: [[-6, TB], [126, TB], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, TB], [126, TB], [126, 64], [-6, 64]], k: 0.13, t: 5 }, { p: [[-6, TB], [126, TB]], e: 0.9 }, { p: Array.from({ length: 67 }, (_, k) => [-6 + k * 2, TB + (k % 2 ? 3.4 : 1.5)]), t: 1 }, { p: [[-6, TB + 5], [126, TB + 5]], fino: true, t: 5 }];
  for (let k = 0; k < 9; k++) fr.push({ p: [[-4 + k * 15, TB + 5], [-4 + k * 15, 64]], fino: true, t: 5 });
  // a boca: um lábio claro, a parede de dentro, e o preto
  const bo: VItem[] = [];
  const lab = roda(BX, BY, BRX + 2, 40, BRY + 0.9);
  bo.push({ f: lab, k: 0 }, { f: lab, k: 0.7, t: 1 }, { p: lab, e: 0.5 }, { f: roda(BX, BY, BRX, 40, BRY), k: 0 });
  const fundo = beira(Math.PI, TAU, 18);
  for (let k = 0; k <= 18; k += 1) { const a = fundo[k]; bo.push({ p: [a, [a[0] + (BX - a[0]) * 0.03, a[1] + 1.4 + 1.1 * Math.sin((k / 18) * Math.PI)]], fino: true, t: 5 }); }
  bo.push({ p: fundo.map(([a, b], k) => [a, b + 1.4 + 1.1 * Math.sin((k / 18) * Math.PI)]), c: true, fino: true, t: 5 }, { p: roda(BX, BY, BRX, 40, BRY), e: 0.8 });
  for (let k = 0; k < 22; k++) { const g = (k / 22) * TAU + 0.1; bo.push({ p: [[BX + Math.cos(g) * BRX, BY + Math.sin(g) * BRY], [BX + Math.cos(g) * (BRX + 2), BY + Math.sin(g) * (BRY + 0.9)]], apaga: true, fino: true }); }
  // (o lado de cá da boca, por cima do que cai dentro dela)
  const arco = beira(0, Math.PI, 26);
  const ca = [...arco, [BX - BRX - 0.2, TB], [BX + BRX + 0.2, TB]];
  const arL = Array.from({ length: 27 }, (_, k) => { const g = (k / 26) * Math.PI; return [BX + Math.cos(g) * (BRX + 2), BY + Math.sin(g) * (BRY + 0.9)]; });
  const perto: VItem[] = [{ f: ca, k: 0 }, { f: ca, k: 0.36, t: 0 }, { f: [...arco, ...[...arL].reverse()], k: 0 }, { f: [...arco, ...[...arL].reverse()], k: 0.7, t: 1 }, { p: arco, e: 0.8 }, { p: arL, e: 0.5 }, ...fr];
  // ── a escada, que chega pela beira de trás, e quem espia dali ──
  const es: VItem[] = [];
  for (const x of [5, 9.4]) es.push({ p: [[x, 33], [x + 0.2, 21.5]], e: 1.5, apaga: true }, { p: [[x, 33], [x + 0.2, 21.5]], e: 0.75 });
  for (const y of [23.4, 26.2, 29]) es.push({ p: [[4.8, y], [9.6, y]], e: 0.5 });
  const espia = acima(figura(7.3, 44, 22, { ...EM_PE, inc: 3, cab: 4 * Math.sin(t * 0.9) }, { ...POVO[0], rosto: 1, vento: v }), TY - 0.2);
  // (a corda comprida, enrolada no chão: vai servir de manhã)
  const cor: VItem[] = [];
  { const r: number[][] = []; for (let k = 0; k <= 70; k++) { const a = 0.5 + (k / 35) * TAU; const q8 = 3 + (k / 70) * 5; r.push([9.5 + Math.cos(a) * q8, 45.6 + Math.sin(a) * q8 * 0.48, 0.55]); } const f = r[r.length - 1]; for (const [x, y] of [[2.6, 0.9], [6, -0.4], [9.5, -1.2], [13, -0.2], [16, 0.7]]) r.push([f[0] + x, f[1] + y, 0.55]); cor.push({ f: roda(9.5, 45.8, 9, 22, 4.4), k: 0 }, ...corda(r, true, 0.12)); }
  // ── a tábua ──
  const gira = s <= 0 ? 0.5 * Math.sin(t * 5.3) * (0.4 + 0.6 * de(t, 0, 0.5)) * (t > ACENO ? 1.4 : 1) * 0.6 : 60 * cl(s / 0.45) ** 1.7;
  const esc = s > 0.06 ? 330 * (s - 0.06) ** 2 : 0; // (escorrega para dentro)
  const D0 = 9 - PIV[0];
  const D1 = 77.5 - PIV[0];
  const at = (d: number, n: number): number[] => { const g = (gira * Math.PI) / 180; return [PIV[0] + (d + esc) * Math.cos(g) - n * Math.sin(g), PIV[1] + (d + esc) * Math.sin(g) + n * Math.cos(g)]; };
  const ta: VItem[] = [];
  if (esc < 60) {
    const cima = [at(D0 + 1.4, -2.3), at(D1 + 1.2, -2.3), at(D1, 0), at(D0, 0)];
    const lado = [at(D0, 0), at(D1, 0), at(D1, 1.7), at(D0, 1.7)];
    const ponta = [at(D1, 0), at(D1 + 1.2, -2.3), at(D1 + 1.2, -0.7), at(D1, 1.7)];
    const tudo = [at(D0 - 0.5, 2.3), at(D0 - 0.5, -0.2), at(D0 + 1.2, -2.9), at(D1 + 1.8, -2.9), at(D1 + 1.8, -0.4), at(D1 + 0.2, 2.3)];
    ta.push({ f: tudo, k: 0 }, { f: cima, k: 0.9, t: 1 }, { f: lado, k: 0.42, t: 1 }, { f: ponta, k: 0.3, t: 5 });
    for (const [a, b, n] of [[0.05, 0.36, -1.5], [0.42, 0.8, -0.9], [0.2, 0.5, -0.6], [0.66, 0.97, -1.7]]) ta.push({ p: [at(mix(D0, D1, a), n), at(mix(D0, D1, b), n + 0.1)], apaga: true, fino: true });
    for (const u of [0.03, 0.97]) ta.push({ p: [at(mix(D0, D1, u), 0.2), at(mix(D0, D1, u), 1.5)], apaga: true, fino: true });
    ta.push({ p: [...cima, cima[0]], e: 0.5 }, { p: [at(D0, 0), at(D0, 1.7), at(D1, 1.7), at(D1 + 1.2, -0.7)], e: 0.5 });
  }
  // ── os quatro: sentados nos calcanhares atrás da tábua, os braços esticados, as palmas em cima dela ──
  const ergue = s <= 0 ? 0 : cl(s / 0.16);
  const no = (n: number) => { const u = cl((t - ACENO - n * 0.02) / 0.44); return Math.sin(u * Math.PI); }; // (um aceno só, os quatro ao mesmo tempo)
  const H4 = 27.5;
  const quatro: VItem[] = [];
  const maos: VItem[] = [];
  for (const [n, [x, r]] of ([[15.6, POVO[2]], [26, POVO[3]], [36.4, { ...POVO[0], listras: 1 }], [46.8, VIZINHO]] as [number, Roupa][]).entries()) {
    const viz = n === 3;
    // para onde olham: para ele; depois uns para os outros; no fim, para a boca
    const troca = t > 1.9 + n * 0.12 && t < 3.95 + n * 0.03;
    const rosto: -1 | 1 = troca && (viz || (n === 1 && t < 2.6)) ? -1 : 1;
    const a = no(n);
    const po: Pose = { le: [-8, -4], ld: [8, 4], be: [mix(-16, -26, ergue), mix(-4, -168, ergue)], bd: [mix(16, 26, ergue), mix(4, 168, ergue)], inc: rosto * (2 + 3.5 * a) - 2.5 * ergue * rosto, cab: rosto * (17 * a + 4 * de(t, SOLTA + 0.25, SOLTA + 0.7)) };
    const y = 48.9 + 0.8 * a - 0.5 * ergue;
    const f = figura(x, y, H4, po, { ...r, rosto, aberta: true, vento: 0.7 * sopro(t, x * 2) + 0.1 });
    // (os joelhos, dobrados para nós: o pano esticado por cima deles)
    const colo = chapa([[x - 6, 40.9], [x - 5.7, 38.2], [x - 2.7, 36], [x + 2.7, 36], [x + 5.7, 38.2], [x + 6, 40.9], [x + 2.5, 41.4], [x, 40.5], [x - 2.5, 41.4]], 1);
    quatro.push(...uniao([colo], { k: r.cheio ?? 0.5, e: 0.36, halo: 0.4 }), { p: [[x, 40.4], [x, 37.8]], apaga: true, fino: true });
    quatro.push(...acima(f, 37.4));
    maos.push(...acima(f, 41.2).filter((q) => ('f' in q ? q.f : 'p' in q ? q.p : [[0, 0]]).some((c) => c[1] > 37) && ('f' in q ? q.f : 'p' in q ? q.p : [[0, 0]]).every((c) => Math.abs(c[0] - x) > 2.7)));
  }
  // ── ele: de pé na ponta, os braços abertos, a olhar para eles ──
  const el: VItem[] = [];
  const hx = 74.2;
  const HH = 27.5;
  if (s < 0.75) {
    const b = 5 * Math.sin(t * 3.1) + 3 * Math.sin(t * 7.7);
    const po: Pose = { le: [-7, -4], ld: [8, 3], be: [-84 - b, -92 - b * 1.3], bd: [84 - b, 93 - b * 1.3], inc: 0.35 * b * 0.6, cab: -2 };
    if (s <= 0) { const p = at(hx - PIV[0], -1.1); el.push(...figura(p[0], p[1], HH, po, { ...SEM_FAIXA, aberta: true, rosto: t > 3.05 && t < 3.3 ? 0 : -1, vento: v * 1.1 })); }
    else {
      const c = cl(s / 0.3);
      const cai = mistura(po, { le: [-34, -70], ld: [30, 62], be: [-142, -166], bd: [140, 162], inc: -4, cab: -8 }, c);
      const p = at(hx - PIV[0], -1.1);
      const x = hx + 2.2 * s;
      const y = s < 0.14 ? p[1] : 39 + 1.6 + 105 * (s - 0.1) ** 2 + 4 * s;
      el.push(...vira(figura(x, y, HH, cai, { ...SEM_FAIXA, aberta: true, rosto: -1, vento: 0.2 }), 7 * c, x, y - 12));
    }
  }
  const po: VItem[] = [...poeira(PIV[0] + 1, PIV[1] + 0.5, 4, s - 0.05, { n: 9, r: 1.4, vida: 0.7, sobe: 5 }), ...poeira(28, 39.5, 12, s, { n: 8, r: 0.9, vida: 0.5, sobe: 4, sd: 3 })];
  // (e o pó que ainda sai da boca, devagar)
  if (s > 0.8) for (let k = 0; k < 14; k++) { const u = (hash(k, 4) + (s - 0.8) * 0.45) % 1; po.push({ dot: [BX + (hash(k, 9) - 0.5) * 38, BY - 1 - 13 * u, 0.2 * (1 - u) + 0.08], t: 1 }); }
  return {
    g: [
      { i: ceu, ferve: 3, t: 0 }, { i: lo, ferve: 0 }, { i: [...espia, ...es], ferve: 3 }, { i: te, ferve: 0 }, { i: bo, ferve: 0 }, { i: cor, ferve: 0 }, { i: quatro, ferve: 2 },
      { i: ta, ferve: s > 0 ? 1 : 4 }, { i: maos, ferve: 2 }, { i: el, ferve: 2 }, { i: perto, ferve: 0 }, { i: po },
    ],
    dia: 0.62,
  };
};

// ══ 6 · A SUBIDA ══ de muito longe, em silhueta, contra o céu da tarde: a Casa ocupa meio quadro. Ele na frente, solto, de mão dada com a filha. Atrás, a cidade
// inteira, com uma escada comprida e uma corda comprida nos ombros
// (só a forma, preta: o contorno e os detalhes viram sombra)
const negro = (i: VItem[]): VItem[] => i.flatMap((q): VItem[] => ('f' in q ? (q.k > 0 && !q.x ? [{ f: q.f, k: 0 }] : []) : 'p' in q && !q.apaga && q.e ? [{ ...q, apaga: true }] : []));
export const aSubida = (t: number): VCena => {
  const ce: VItem[] = [];
  // o céu aceso perto do chão, e mais escuro para cima
  for (const [y0, k, m] of [[-10, 0.1, 5], [3, 0.2, 5], [12, 0.34, 5], [20, 0.36, 1], [27, 0.5, 1], [34, 0.64, 0]] as const) { const f = [[-6, y0], ...Array.from({ length: 12 }, (_, n) => [n * 12 - 6, y0 + 0.9 * Math.sin(n * 2.3 + y0)]), [126, 60], [-6, 60]]; ce.push({ f, k: 0 }, { f, k, t: m }); }
  ce.push(...nuvens(t * 1.2 + 24).map((q) => ({ ...q })));
  // (o sol, já no chão, ao lado da Casa)
  const sx = 47;
  const sy = 34;
  for (let k = 0; k < 22; k++) { const a = Math.PI + (k / 21) * Math.PI; const l0 = 10 + (k % 2) * 1.5; const l1 = l0 + 5 + 5 * hash(k, 3) + Math.sin(t * 2 + k); ce.push({ p: [[sx + Math.cos(a) * l0, sy + Math.sin(a) * l0], [sx + Math.cos(a) * l1, sy + Math.sin(a) * l1]], e: k % 2 ? 0.35 : 0.6, t: 2 }); }
  ce.push({ f: roda(sx, sy, 9.4, 30), k: 0 }, { f: roda(sx, sy, 8, 30), k: 1, t: 3 });
  ce.push(...passaros(t, 12, 5, 6, 1.4, 4));
  // a Casa: enorme, preta, com a beira do lado do sol acesa. (O DOIS à esquerda, o TRÊS à direita; de baixo não se vê o topo)
  const ca: VItem[] = [];
  const A = [[68, 3.5], [67.6, 45]];
  const B = [[92, 0.5], [91.6, 48]];
  const C = [[131, 5], [131, 46]];
  const f1 = [A[0], B[0], B[1], A[1]];
  const f2 = [B[0], C[0], C[1], B[1]];
  ca.push({ f: f1, k: 0 }, { f: f2, k: 0 }, { f: f1, k: 0.07, t: 5 });
  const em = (f: number[][], u: number, v: number): number[] => { const a = [mix(f[0][0], f[1][0], u), mix(f[0][1], f[1][1], u)]; const b = [mix(f[3][0], f[2][0], u), mix(f[3][1], f[2][1], u)]; return [mix(b[0], a[0], v), mix(b[1], a[1], v)]; };
  for (const f of [f1, f2]) { for (let n = 1; n < 12; n++) ca.push({ p: [em(f, 0, n / 12), em(f, 1, n / 12)], fino: true, t: 4 }); for (let n = 0; n < 12; n++) for (let m = 0; m < 6; m++) { const u = (m + (n % 2) * 0.5 + 0.2) / 6.2; if (u < 0.98) ca.push({ p: [em(f, u, n / 12), em(f, u, (n + 1) / 12)], fino: true, t: 4 }); } }
  const pip = (f: number[][], u: number, v: number) => { const c = Array.from({ length: 23 }, (_, k) => em(f, u + Math.cos((k / 22) * TAU) * 0.1, v + Math.sin((k / 22) * TAU) * 0.065)); ca.push({ f: c, k: 0 }, { p: c, e: 0.5, t: 1 }); };
  for (const [u, v] of [[0.27, 0.78], [0.72, 0.34]]) pip(f1, u, v);
  for (const [u, v] of [[0.24, 0.8], [0.5, 0.55], [0.76, 0.3]]) pip(f2, u, v);
  ca.push({ p: [A[0], B[0], C[0]], e: 0.6, t: 1 }, { p: [A[0], A[1]], e: 1.1, t: 3 }, { p: [B[0], B[1]], e: 0.7, t: 1 }, { p: [A[1], B[1], C[1]], e: 0.5, t: 5 });
  // o chão que sobe: o adro e a beira da cova; e a cidade, pequena, lá embaixo à esquerda
  const chao = (x: number) => 56.5 - 9.5 * cl((x + 6) / 78) ** 1.2;
  const te: VItem[] = [];
  const lin = Array.from({ length: 23 }, (_, k) => { const x = -6 + k * 6; return [x, chao(x)]; });
  te.push({ f: [...lin, [126, 64], [-6, 64]], k: 0 }, { f: [...lin, [126, 64], [-6, 64]], k: 0.07, t: 5 }, { p: lin, c: true, e: 0.55, t: 1 });
  for (let k = 0; k < 38; k++) { const x = hash(k, 8) * 126 - 3; const y = chao(x) + 2 + 14 * hash(k, 9); te.push({ p: [[x - 0.7, y - 1.1], [x, y], [x + 0.5, y - 1.4]], c: true, fino: true, t: 5 }); }
  const an = 2.1 * t;
  // ── quem sobe ──
  const G: VItem[] = [];
  const anda = (x: number, h: number, r: Roupa, f: number, o: Roupa = {}, m?: number[][]): VItem[] => { const p = andando(x * 1.15 + f, 1); return negro(figura(x, chao(x) + 0.25, h, { ...p, inc: 6 }, { ...r, rosto: 1, vento: -0.35 + 0.12 * Math.sin(t * 5 + f), ...o }, m)); };
  // (ele e a filha, na frente de todos, sozinhos)
  const hx = 58.5 + an;
  const hy = chao(hx);
  const da = [hx - 4.4, hy - 6.8];
  G.push(...anda(hx - 8, 11.2, FILHA, 1.4, { pegaD: [da[0], da[1], 1] }), ...anda(hx, 17.4, HOMEM, 0.2, { pegaE: [da[0], da[1], -1] }));
  // (a faixa: o único claro nele)
  const fx = hx + 0.9;
  const fy = hy - 15.7;
  G.push({ p: [[fx - 1.1, fy - 0.1], [fx + 1.0, fy - 0.35]], e: 0.9, t: 3 }, ...[0, 1].flatMap((n): VItem[] => { const p = [[fx - 1.1, fy - 0.1], [fx - 3.2, fy - 0.5 + n * 1.3 + 0.5 * Math.sin(t * 6 + n)], [fx - 5.8, fy - 0.9 + n * 2.6 + 0.9 * Math.sin(t * 6 - 1 + n)]]; return [{ p, c: true, e: 1.7, apaga: true }, { p, c: true, e: 0.75, t: 3 }]; }));
  // (a escada: nos ombros de quatro)
  const X = (n: number) => 41 + an - Math.min(n, 2.4) * 5.6 - Math.max(0, n - 2.4) * 8.6; // (três com a escada; os da corda, mais espaçados, para se ver a barriga dela)
  const H = [16.4, 16, 16.6, 15.8, 16.2, 15.6, 16.5, 16, 16.3, 15.7, 16.4];
  const RS: Roupa[] = [VIZINHO, POVO[2], POVO[1], POVO[0], POVO[3]];
  const esc = [[X(-0.6), chao(X(-0.6)) - 14.6], [X(2.45), chao(X(2.45)) - 14]];
  const ex = (u: number, v: number): number[] => [mix(esc[0][0], esc[1][0], u) + 0.3 * v, mix(esc[0][1], esc[1][1], u) - 3 * v];
  for (let n = 0; n < 11; n++) { const x = X(n); if (x < -10) continue; const y = chao(x); G.push(...anda(x, H[n], RS[n % 5], n * 2.3, n < 3 ? { pegaD: [x + 0.8, y - H[n] * 0.86, 1], pegaE: [x - 0.7, y - H[n] * 0.86, -1] } : { pegaD: [x + 0.9, y - H[n] * 0.8, 1] })); }
  for (const v of [0, 1]) G.push({ p: [ex(0, v), ex(1, v)], e: 0.85, apaga: true });
  for (let k = 0; k < 15; k++) G.push({ p: [ex((k + 0.5) / 15, 0), ex((k + 0.5) / 15, 1)], e: 0.6, apaga: true });
  // (a corda: de ombro em ombro, pesada, com a barriga entre um e outro; a ponta desfeita pende do primeiro)
  const co: number[][] = [];
  const W6 = 0.95;
  const liga = (a: number[], b: number[], d: number) => { for (let k = 0; k <= 8; k++) { const u = k / 8; co.push([mix(a[0], b[0], u), mix(a[1], b[1], u) + d * 4 * u * (1 - u), W6]); } };
  const om6 = (n: number): number[] => { const x = X(n); return [x, chao(x) - H[n] * 0.79]; };
  const p0 = om6(3);
  liga([p0[0] + 2.6 + 0.4 * Math.sin(t * 4), p0[1] + 8.6], [p0[0] + 1.2, p0[1] + 0.2], 0);
  for (let n = 3; n < 10; n++) liga(om6(n), om6(n + 1), 5.4 + 0.5 * Math.sin(t * 5 + n));
  co.reverse();
  G.push(...corda(co, true, 0.22, true));
  return { g: [{ i: ce, ferve: 4 }, { i: ca, ferve: 0 }, { i: te, ferve: 0 }, { i: G, ferve: 2, treme: 0.06 }], dia: 0.8 };
};

// ══ 7 · OS DOIS NÓS ══ ao pé da escada, pai e filha. Ele desamarra a faixa da testa e a amarra no pulso dela. Ela segura um dedo dele. O dedo escorrega
export const doisNos = (t: number): VCena => {
  const Y = 59;
  const g: VGrupo[] = [];
  // a parede da Casa, enorme, de blocos; a escada encostada nela; o chão
  const pa: VItem[] = [{ f: [[-6, -12], [126, -12], [126, 50], [-6, 50]], k: 0.1, t: 5 }];
  for (let r = 0; r < 7; r++) { const y = -12 + r * 9; pa.push({ p: [[-6, y], [126, y]], fino: true, t: 5 }); for (let k = -1; k < 6; k++) { const x = k * 25 + (r % 2) * 12.5; pa.push({ p: [[x, y], [x, y + 9]], fino: true, t: 5 }); } }
  // (uma pinta da Casa, cortada pelo quadro: é ao pé dela que eles estão)
  pa.push({ f: roda(14, -4, 17, 34), k: 0 }, { p: roda(14, -4, 17, 34), e: 0.7, t: 1 }, { p: roda(14, -4, 15.4, 34).slice(18, 33), fino: true, t: 5 });
  pa.push({ f: [[-6, 50], [126, 50], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, 50], [126, 50], [126, 64], [-6, 64]], k: 0.3, t: 5 }, { p: [[-6, 50], [126, 50]], e: 0.6 });
  const es: VItem[] = [];
  const E = (u: number, v: number): number[] => [mix(100, 108, u) + v * 9, mix(58, -14, u)];
  for (const v of [0, 1]) es.push({ p: [E(0, v), E(1, v)], e: 2.6, apaga: true }, { p: [E(0, v), E(1, v)], e: 1.4, t: 1 });
  for (let k = 0; k < 11; k++) es.push({ p: [E((k + 0.4) / 11, 0), E((k + 0.4) / 11, 1)], e: 1.8, apaga: true }, { p: [E((k + 0.4) / 11, 0), E((k + 0.4) / 11, 1)], e: 0.9, t: 1 });
  // quem espera, atrás: parados; o vizinho segura a escada
  const tr: VItem[] = [...figura(8, 56, 47, { ...EM_PE, cab: 7, inc: 2 }, { ...POVO[2], rosto: 1, vento: sopro(t, 4) }), ...figura(22, 55, 45, { ...EM_PE, cab: 8 }, { ...POVO[1], rosto: 1, vento: sopro(t, 22) }), ...figura(92, 56, 47, { ...EM_PE, cab: -9, inc: -2 }, { ...VIZINHO, rosto: -1, vento: sopro(t, 90), pegaD: [102, 27, 1] })];
  g.push({ i: pa, ferve: 0 }, { i: es, ferve: 0 }, { i: tr.map((q) => (q.t === undefined || q.t < 4 ? { ...q, t: 5 } : q)), ferve: 3 });
  // ── o tempo ── desata (0,4–1,0), leva a faixa ao pulso (1,0–1,55), dá um nó (1,7) e outro (2,6); ela pega o dedo dele; ele escorrega (3,1)
  const solta = t > 1.0;
  const ca = de(t, 1.0, 1.5);
  const no1 = Math.sin(cl((t - 1.55) / 0.42) * Math.PI);
  const no2 = Math.sin(cl((t - 2.38) / 0.4) * Math.PI);
  const pux = Math.max(no1, no2);
  const vai = suave((t - 3.0) / 0.55); // (o dedo escorrega; a mão se afasta)
  const KX = 44;
  const H = 66;
  const FX = 78.5;
  const FH = 45;
  // o pulso dela
  const W = [64.6 + 0.4 * vai, 31 + 0.3 * Math.sin(t * 2.2) + 1.2 * vai];
  const baixa = 7 * de(t, 1.2, 1.6) + 5 * vai;
  // as mãos dele
  const nuca = [42 + 0.7 * Math.sin(t * 13) * (t > 0.35 ? 1 : 0.2), 7.2];
  let mE: number[];
  let mD: number[];
  if (!solta) { const u = suave(t / 0.38); mE = [mix(40, nuca[0] - 0.8, u), mix(40, nuca[1] + 1.4, u), -1]; mD = [mix(52, nuca[0] + 1.3, u), mix(40, nuca[1] - 0.6, u), 1]; }
  else {
    mE = [mix(45, W[0] - 2.6 - 4.2 * pux, ca), mix(21, W[1] + 1.4 + 1.2 * pux, ca), 1];
    mD = [mix(56, W[0] - 1.2 + 4.6 * pux, ca), mix(18, W[1] - 2.8 - 1.9 * pux, ca), -1];
    const ab = 4.5 * Math.sin(cl((t - 1.0) / 0.55) * Math.PI) ** 0.6; // (as mãos se abrem: vê-se a tira inteira)
    mE = [mE[0] - ab, mE[1] + 0.4 * ab, mE[2]];
    mD = [mD[0] + ab, mD[1] - 0.3 * ab, -1];
    const p = de(t, 2.72, 2.95); // (o dedo, estendido para a mão dela)
    mD = [mix(mD[0], W[0] - 6.4 - 6 * vai, p), mix(mD[1], W[1] + 0.6 + 1 * vai, p), -1];
    mE = [mix(mE[0], 47, p), mix(mE[1], 40, p), 1];
  }
  const aponta = t > 2.8;
  // (de frente para nós, os cotovelos abertos para os lados e as duas mãos atrás da cabeça, no nó; depois se vira para ela, com a faixa nas mãos)
  const puxa = 0.8 * Math.sin(t * 13) * (t > 0.3 ? 1 : 0.2);
  const desata: Roupa = { rosto: 0, maoE: [], maoD: [], cotE: [28.6 + 0.4 * puxa, 5.2 - puxa], pegaE: [39.8, 3.6], cotD: [59.4 + 0.4 * puxa, 4.2 + puxa], pegaD: [48.6, 2.8] };
  const ele = figura(KX, Y, H, { le: [14, -82], ld: [40, -4], be: [30, 60], bd: [40, 70], inc: mix(3, 13, de(t, 0.9, 1.4)) - 3 * vai, cab: 4 + baixa }, { ...(solta ? SEM_FAIXA : HOMEM), rosto: 1, vento: 0.5 * sopro(t, 40), pegaE: mE, pegaD: mD, ...(aponta ? { dedoD: true } : {}), ...(solta ? {} : desata) });
  const cabF = -7 + 9 * de(t, 3.0, 3.4); // (ela olha o pulso; depois, para ele)
  const ela = figura(FX, Y, FH, { ...EM_PE, le: [-6, -3], ld: [7, 3], bd: [10, 4], inc: -3 - 3 * vai, cab: cabF }, { ...FILHA, rosto: -1, vento: sopro(t, 78), pegaE: [W[0] - 1.4, W[1] + 0.3, 1] });
  // ── a faixa ── nas mãos dele; em volta do pulso; as pontas puxadas; e as duas pontas soltas
  const fa: VItem[] = [];
  const pano = (p: number[][], w: number): VItem[] => [{ p, c: true, e: w + 1, apaga: true }, { p, c: true, e: w, t: 3 }];
  const dentes = (a: number[], b: number[]) => ({ p: Array.from({ length: 7 }, (_, k) => [mix(a[0], b[0], k / 6), mix(a[1], b[1], k / 6) + (k % 2 ? 0.35 : -0.35)]), apaga: true, fino: true }) as VItem;
  if (solta && t < 1.55) {
    // (a tira inteira, entre as duas mãos, com a barriga e as pontas)
    const m = [(mE[0] + mD[0]) / 2, (mE[1] + mD[1]) / 2 + 3.4 * (1 - 0.3 * ca)];
    fa.push(...pano([[mE[0] - 2.4, mE[1] + 3 + 0.4 * Math.sin(t * 9)], [mE[0], mE[1]], m, [mD[0], mD[1]], [mD[0] + 3, mD[1] + 2.6 + 0.5 * Math.sin(t * 9)]], 1.35), dentes([mE[0], mE[1] + 1.6], m));
  } else if (t >= 1.55) {
    const A = [W[0] + 1.9, W[1] - 1.7];
    const B = [W[0] + 2.5, W[1] + 1.7];
    fa.push(...pano([A, [W[0] + 1.6, W[1]], B], 2.1));
    fa.push({ p: [[A[0] - 0.3, A[1] + 0.6], [A[0] + 0.8, A[1] + 1.3], [A[0] - 0.4, A[1] + 2], [A[0] + 0.8, A[1] + 2.7]], apaga: true, fino: true });
    if (pux > 0.05) fa.push(...pano([[W[0] + 1.4, W[1] - 1.2], [mE[0], mE[1]]], 0.95), ...pano([[W[0] + 1.6, W[1] - 1.2], [mD[0], mD[1]]], 0.95));
    else for (const n of [0, 1]) { const b = Math.sin(t * 5 + n * 1.8); fa.push(...pano([[W[0] + 1.8, W[1] + 1.4], [W[0] + 1.5 + n * 2 + 0.3 * b, W[1] + 4.2], [W[0] + 1.4 + n * 3.2 + 0.9 * b, W[1] + 7.2 - n]], 1.05)); }
    // (o nó: um, depois dois)
    for (let n = 0; n < (t > 2.6 ? 2 : t > 1.75 ? 1 : 0); n++) fa.push({ f: roda(W[0] + 1.5 + n * 1.0, W[1] - 1.5 + n * 0.3, 1.15, 10), k: 0 }, { f: roda(W[0] + 1.5 + n * 1.0, W[1] - 1.5 + n * 0.3, 0.8, 10), k: 1, t: 3 });
  }
  const sm: VItem[] = [{ f: roda(KX + 6, Y + 0.6, 17, 18, 2), k: 0 }, { f: roda(FX + 3, Y + 0.6, 9, 16, 1.4), k: 0 }];
  g.push({ i: sm, ferve: 0 }, { i: ele, ferve: 2 }, { i: ela, ferve: 2 }, { i: fa, ferve: 3 });
  // (os dedos dela, fechados em volta do dedo dele)
  if (t > 2.85 && vai < 0.45) g.push({ i: [0, 1, 2].map((k): VItem => ({ p: [[W[0] - 3.9 + k * 0.85 + 2 * vai, W[1] - 0.5], [W[0] - 4.1 + k * 0.85 + 2 * vai, W[1] + 1.6]], e: 0.85, t: 3 })), ferve: 3 });
  g.push({ i: passaros(t, 30, 2, 0, 1, 1) });
  return { g, dia: 0.6 };
};
