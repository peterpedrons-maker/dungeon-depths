// A 2ª HISTÓRIA DO CONTADOR, «NOITE EM CLARO» (docs/cap4/historias_contador.md, seção 3): as pessoas dela, as peças novas e os planos do alto da Casa.
// O dia, a cidade, a cova e a Casa são os da 1ª história (diaviva.ts, casafeita*.ts).
import { hash, rnd } from '../../scene/chalkdraw';
import { MENINO, passaros, POVO, sol, sopro } from './diaviva';
import { nuvens } from './estrelaviva';
import { chapa, uniao } from './gente';
import { cl, de, EM_PE, figura, mistura, mix, roda, type Pose, type Roupa, type VCena, type VItem } from './vivo';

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
  const q = (k: number) => [[a, b - 0.03 * h], [a + (0.05 + 0.03 * k) * h, b - 0.01 * h + 0.012 * h * Math.sin(t * 5 + k * 2)], [a + (0.1 + 0.03 * k) * h, b + (0.03 + 0.03 * k) * h + 0.018 * h * Math.sin(t * 5 + k * 2 - 1)]];
  const o: VItem[] = [];
  for (const k of [0, 1]) o.push({ p: q(k), c: true, e: e * 2.2, apaga: true });
  for (const k of [0, 1]) o.push({ p: q(k), c: true, e, t: 3 });
  o.push({ p: [[a - 0.028 * h, b - 0.035 * h], [a + 0.028 * h, b - 0.035 * h]], e: e * 2.4, apaga: true }, { p: [[a - 0.026 * h, b - 0.035 * h], [a + 0.026 * h, b - 0.035 * h]], e: e * 1.5, t: 3 });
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
  for (let k = 0; k < 4; k++) cor.push({ p: roda(9.5, 46.4 - k * 0.85, 5 - k * 0.15, 20, 1.5), e: 1.3, apaga: true }, { p: roda(9.5, 46.4 - k * 0.85, 5 - k * 0.15, 20, 1.5), e: 0.6, t: k % 2 ? 1 : 2 });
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
