// A 2ª HISTÓRIA DO CONTADOR, «NOITE EM CLARO»: a CASA QUE ROLA, por fora (planos 9 e 12, da beira da cova) e por dentro (plano 10, o quadro que gira)
import { hash, rnd } from '../../scene/chalkdraw';
import { type Cam, DADO, Risco } from './cidadeviva';
import { ALTO, BEIRA, cacoBarro, MEIO, noQuadril, passaros, POVO, sol, sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { massa } from './pecasvivas';
import { comFaixaNoPulso, corda, FILHA, poeira, SEM_FAIXA, vira, VIZINHO } from './noitefeita';
import { cl, de, EM_PE, figura, mistura, mix, roda, suave, type Pose, type Roupa, type VCena, type VItem } from './vivo';

const TAU = Math.PI * 2;
const G = Math.PI / 180;
type V3 = [number, number, number];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// uma linha do tempo: [segundo, valor], com passagem suave
export const linha = (t: number, ks: [number, number][]): number => { for (let k = 1; k < ks.length; k++) if (t < ks[k][0]) return mix(ks[k - 1][1], ks[k][1], suave((t - ks[k - 1][0]) / (ks[k][0] - ks[k - 1][0]))); return ks[ks.length - 1][1]; };

// ══ A CASA TOMBADA ══ a mesma Casa, girada `psi` graus para a direita em volta da aresta de baixo da face do TRÊS (é onde ela fica na quina); `anda` = quanto a
// aresta escorregou na tigela. As faces que a câmera vê: o DOIS sempre de frente; o TRÊS, o UM e o QUATRO conforme ela vira. A do SEIS nunca se desenha
const FR: V3 = [-Math.cos(DADO.a * G), 0, -Math.sin(DADO.a * G)]; // (para onde olha a face do DOIS)
const LD: V3 = [Math.sin(DADO.a * G), 0, -Math.cos(DADO.a * G)]; // (e a do TRÊS)
export const casaTomba = (R: Risco, psi: number, anda = 0, o: { luz?: number } = {}): VItem[] => {
  const S = DADO.s;
  const c = Math.cos(psi * G);
  const s = Math.sin(psi * G);
  const l = o.luz ?? 1;
  // do espaço da Casa (f: para a frente, r: para a direita, y: para cima; em lados, 0..1) para o mundo
  const at = (f: number, r: number, y: number): V3 => {
    const a = (r - 1) * S;
    const b = y * S;
    const rr = S / 2 + anda + a * c + b * s;
    const yy = DADO.y - a * s + b * c;
    const ff = (f - 0.5) * S;
    return [MEIO[0] + FR[0] * ff + LD[0] * rr, yy, MEIO[1] + FR[2] * ff + LD[2] * rr];
  };
  const dir = (r: number, y: number): V3 => { const a = r * c + y * s; const b = -r * s + y * c; return [LD[0] * a, b, LD[2] * a]; };
  const out: VItem[] = [];
  const D = 0.25;
  const FACES: { n: V3; m: V3; p: (u: number, v: number) => V3; pips: [number, number][]; k: number; r?: number }[] = [
    { n: FR, m: at(1, 0.5, 0.5), p: (u, v) => at(1, u, v), pips: [[0.27, 0.73], [0.73, 0.27]], k: 0.46 },
    { n: dir(1, 0), m: at(0.5, 1, 0.5), p: (u, v) => at(1 - u, 1, v), pips: [[0.24, 0.76], [0.5, 0.5], [0.76, 0.24]], k: 0.1 },
    { n: dir(0, 1), m: at(0.5, 0.5, 1), p: (u, v) => at(1 - v, u, 1), pips: [[0.5, 0.5]], k: 0.7, r: 0.14 },
    { n: dir(-1, 0), m: at(0.5, 0, 0.5), p: (u, v) => at(u, 0, v), pips: [[D, D], [D, 1 - D], [1 - D, D], [1 - D, 1 - D]], k: 0.6 },
  ];
  for (const f of FACES) {
    if (dot([R.c.p[0] - f.m[0], R.c.p[1] - f.m[1], R.c.p[2] - f.m[2]], f.n) <= 0) continue;
    const q = [f.p(0, 0), f.p(0, 1), f.p(1, 1), f.p(1, 0)];
    // (a luz: o que olha para cima é claro; a frente, ao sol da tarde; a direita, na sombra)
    const up = f.n[1];
    const k = f === FACES[0] ? 0.46 : mix(0.1, 0.72, cl(up));
    out.push(...R.f(q, 0), ...R.f(q, k * l, k > 0.3 ? 0 : 5));
    const claro = k * l > 0.3;
    for (let n = 1; n < 12; n++) out.push(...R.r([f.p(0, n / 12), f.p(1, n / 12)], { fino: true, t: 4, ...(claro ? { apaga: true } : {}) }));
    for (let n = 0; n < 12; n++) for (let m = 0; m < 7; m++) { const u = (m + (n % 2) * 0.5 + 0.12) / 7.2; if (u < 0.98) out.push(...R.r([f.p(u, n / 12), f.p(u, (n + 1) / 12)], { fino: true, t: 4, ...(claro ? { apaga: true } : {}) })); }
    if (k < 0.3) for (let u0 = -0.4; u0 < 1; u0 += 0.055) { const va = Math.max(0, -u0 / 0.4); const vb = Math.min(1, (1 - u0) / 0.4); if (vb > va) out.push(...R.r([f.p(u0 + 0.4 * va, va), f.p(u0 + 0.4 * vb, vb)], { fino: true, t: 5 })); }
    for (const [u, v] of f.pips) {
      const r = f.r ?? 0.085;
      const a = Array.from({ length: 25 }, (_, m) => f.p(u + Math.cos((m / 24) * TAU) * r, v + Math.sin((m / 24) * TAU) * r));
      out.push(...R.f(a, 0), ...R.r(a, { e: 0.55 }));
    }
    out.push(...R.r([...q, q[0]], { e: 0.85, t: l < 0.5 ? 1 : undefined }));
  }
  return out;
};

// ══ A COVA, DE PERTO ══ vista da beira; o ângulo 0 é o lado da câmera. A laje da beira tem a mesma barra de dentes da mesa de lance: a cova é a mesa grande
const LADO9 = -19; // (graus: de onde se olha, contado da cidade)
export const noAnel = (r: number, y: number, g: number): V3 => { const a = (g + LADO9) * G; return [MEIO[0] + Math.sin(a) * r, y, MEIO[1] - Math.cos(a) * r]; };
const anel = (r: number, y: number, a = -180, b = 180, n = 72): V3[] => Array.from({ length: n + 1 }, (_, k) => noAnel(r, y, mix(a, b, k / n)));
const FUNDO = 29;
export const covaPerto = (R: Risco, luz: number): VItem[] => {
  const o: VItem[] = [];
  const chao = anel(BEIRA + 60, ALTO - 1.5);
  void chao;
  const be = anel(BEIRA + 5, ALTO);
  const de2 = anel(BEIRA, ALTO);
  const me = anel(BEIRA - 5, 3.4);
  const fu = anel(FUNDO, 1.1);
  o.push(...R.f(be, 0), ...R.f(be, 0.62 * luz, 1), ...R.f(de2, 0), ...R.f(de2, 0.1, 5), ...R.f(me, 0.12, 5), ...R.f(fu, 0), ...R.f(fu, 0.28 * luz, 0));
  // (a parede da tigela: riscos que descem para o meio, mais juntos na sombra, à esquerda)
  for (let k = 0; k < 72; k++) { const g = -180 + k * 5; o.push(...R.r([noAnel(BEIRA, ALTO, g), noAnel(BEIRA - 5, 3.4, g + 0.6), noAnel(FUNDO, 1.1, g)], { fino: true, t: k % 2 ? 4 : 5, c: true })); }
  o.push(...R.r(me, { fino: true, t: 5, c: true }), ...R.r(fu, { e: 0.35, t: 1, c: true }));
  // (o fundo gasto: as marcas de outras vezes, em arcos)
  const q = rnd(77);
  for (let k = 0; k < 26; k++) { const r = 5 + q() * 22; const g = -180 + q() * 360; const w = 10 + q() * 34; o.push(...R.r(anel(r, 1.1, g, g + w, 6), { fino: true, t: k % 3 ? 5 : 1, c: true })); }
  // a barra de dentes, na laje da beira
  const z: V3[] = [];
  for (let k = 0; k <= 288; k++) z.push(noAnel(BEIRA + (k % 2 ? 1.3 : 3.7), ALTO, -180 + k * 1.25));
  o.push(...R.r(z, { apaga: true, e: 0.5 }), ...R.r(de2, { e: 0.6, c: true }), ...R.r(be, { e: 0.5, c: true }));
  return o;
};
// o chão em volta, os montes, o céu baixo
export const emVolta = (R: Risco): VItem[] => {
  const o: VItem[] = [];
  const h0 = R.L.ponto([MEIO[0] + Math.sin((180 + LADO9) * G) * 900, 0, MEIO[1] - Math.cos((180 + LADO9) * G) * 900]);
  const y = h0 ? h0.y : 25;
  const serra = [[-6, y - 2], [8, y - 5], [22, y - 3], [36, y - 6.4], [52, y - 4], [70, y - 6], [88, y - 2.6], [104, y - 5.6], [126, y - 3], [126, y + 2], [-6, y + 2]];
  o.push({ f: serra, k: 0 }, { f: serra, k: 0.1, t: 4 }, { p: serra.slice(0, 9), c: true, t: 4 });
  o.push({ f: [[-6, y], [126, y], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, y], [126, y], [126, 64], [-6, 64]], k: 0.14, t: 5 }, { p: [[-6, y], [126, y]], fino: true, t: 5 });
  const q = rnd(29);
  for (let k = 0; k < 60; k++) { const p = R.L.ponto(noAnel(BEIRA + 7 + q() * 60, ALTO, q() * 360)); if (p) o.push({ p: [[p.x - 0.6, p.y - 0.9], [p.x, p.y], [p.x + 0.5, p.y - 1.2]], c: true, fino: true, t: 5 }); }
  // (as lajes do adro, em rodas e em raios: a cova é o meio de uma mesa muito maior)
  for (const r of [BEIRA + 12, BEIRA + 21, BEIRA + 32, BEIRA + 46]) o.push(...R.r(anel(r, ALTO), { fino: true, t: 5, c: true }));
  for (let k = 0; k < 60; k++) { const g = k * 6; const n = k % 2; o.push(...R.r([noAnel(BEIRA + (n ? 5 : 12), ALTO, g), noAnel(BEIRA + (n ? 12 : 21), ALTO, g)], { fino: true, t: 5 }), ...R.r([noAnel(BEIRA + (n ? 21 : 32), ALTO, g + 1.5), noAnel(BEIRA + (n ? 32 : 46), ALTO, g + 1.5)], { fino: true, t: 5 })); }
  return o;
};

// ══ 9 · A TRAVA ══ a cova inteira, a Casa no meio. De um lado só, a cidade em fila, com a corda. Dois puxões no mesmo compasso; a trava sai; ela se inclina,
// PARA na quina, e cai
const SAI9 = 2.05;
const QUINA9 = 3.0;
const CAI9 = 4.0;
const CAM9: Cam = { p: [0, 0, 0], yaw: 0, pitch: -13, f: 47 };
export const daBeira = (D: number, alto: number, lado: number, pitch: number, f: number): Cam => { const a = LADO9 * G; const p: V3 = [MEIO[0] + Math.sin(a) * D + Math.cos(a) * lado, alto, MEIO[1] - Math.cos(a) * D + Math.sin(a) * lado]; return { ...CAM9, p, yaw: -a / G, pitch, f }; };
const LISTA9: [number, Roupa][] = [[0, VIZINHO], [1, POVO[2]], [2, POVO[1]], [3, POVO[0]], [4, POVO[3]], [5, { ...POVO[2], listras: 1, cabelo: 'coque' }], [6, POVO[1]], [7, POVO[0]], [8, POVO[3]]];
export const aTrava = (t: number): VCena => {
  const R = new Risco(daBeira(94, 27, -2, -10, 49));
  R.dia = true;
  // ── o compasso: vão para trás juntos, voltam, vão outra vez ──
  const vai = (s: number) => linha(s, [[0.1, 0], [0.75, 1], [1.2, 0.12], [1.35, 0.1], [SAI9, 1.25], [2.4, 1.5], [3.0, 0.35], [9, 0.3]]);
  const F = vai(t);
  const forca = Math.max(de(t, 0.05, 0.3) * (1 - de(t, 0.8, 1.0)), de(t, 1.2, 1.45) * (1 - de(t, SAI9 + 0.05, SAI9 + 0.3)));
  // ── a Casa ──
  const s1 = t - SAI9 - 0.12;
  let psi = t < 0.75 ? 0.5 * de(t, 0.5, 0.75) : 0.5;
  if (s1 > 0) psi = t < QUINA9 ? 0.5 + 47 * suave((t - SAI9 - 0.12) / (QUINA9 - SAI9 - 0.12)) ** 1.25 : t < CAI9 ? 45 + 2.4 * Math.cos((t - QUINA9) * 5.6) * Math.exp(-(t - QUINA9) * 1.5) : 45 + 45 * cl((t - CAI9) / 0.62) ** 2.2;
  const anda = -15 * cl(psi / 45) - 13 * cl((psi - 45) / 45);
  const bate = t - CAI9 - 0.6;
  const o: VItem[] = [];
  const casa = casaTomba(R, psi, anda);
  // a sombra dela, comprida, no fundo da tigela
  const sm: VItem[] = [];
  const base = (f: number, r: number): V3 => [MEIO[0] + FR[0] * f + LD[0] * r, 1.15, MEIO[1] + FR[2] * f + LD[2] * r];
  const sf = [base(20, 18 + anda), base(20, 27 + anda * 0.4), base(-20, 27 + anda * 0.4), base(-20, 18 + anda)];
  sm.push(...R.f(sf, 0));
  // ── a trava, e a corda ──
  const tr = linha(t, [[0.3, 0], [0.75, 1.6], [1.4, 1.6], [SAI9, 5], [2.5, 17], [9, 17.5]]);
  const TX = 6; // (na face do TRÊS, perto da quina de cá)
  const tv = (a: number, b: number, y: number): V3 => { const r = 17 + tr; return [MEIO[0] + FR[0] * (TX + a) + LD[0] * (r + b), 1.1 + y, MEIO[1] + FR[2] * (TX + a) + LD[2] * (r + b)]; };
  const bl: VItem[] = [];
  { const h = 5.6; const w = 3.6; const f1 = [tv(w, 0, 0), tv(w, 0, h), tv(w, 7, h * 0.72), tv(w, 7, 0)]; const f2 = [tv(w, 7, 0), tv(w, 7, h * 0.72), tv(-w, 7, h * 0.72), tv(-w, 7, 0)]; const f3 = [tv(w, 0, h), tv(-w, 0, h), tv(-w, 7, h * 0.72), tv(w, 7, h * 0.72)];
    for (const [f, k] of [[f1, 0.8], [f2, 0.4], [f3, 1]] as [V3[], number][]) bl.push(...R.f(f, 0), ...R.f(f, k, 1), ...R.r([...f, f[0]], { e: 0.6 })); }
  const no = tv(3.7, 5, 2.6);
  // o marco de pedra na beira, onde a corda dobra; e a fila, que vem dali para perto de nós
  const PO = noAnel(BEIRA + 2.5, ALTO, 15);
  const ini: V3 = [PO[0], ALTO + 2.1, PO[2]];
  const eixo = (u: number): V3 => { const a = noAnel(BEIRA + 6, ALTO, 7); const b = noAnel(74, ALTO, -11.6); return [mix(a[0], b[0], u), ALTO, mix(a[2], b[2], u)]; };
  const lugar = (n: number) => (50 - 1 / mix(1 / 50, 1 / 21, n / 8)) / 29; // (a distâncias iguais no desenho)
  const pc = (p: V3): number[] => { const q = R.L.ponto(p); return q ? [q.x, q.y, q.k] : [60, 40, 1]; };
  const gente: VItem[] = [];
  const cordaP: number[][] = [];
  const cai9 = de(t, SAI9 + 0.05, SAI9 + 0.4); // (a corda afrouxa de repente)
  const N = LISTA9.length;
  const alturaCorda = (n: number) => 2.05 - 0.5 * cai9 + 0.12 * Math.sin(n * 2.1);
  const pts: { p: number[]; h: number }[] = [];
  for (let n = 0; n < N; n++) { const e = eixo(lugar(n)); const dirx = eixo(1); const di0 = eixo(0); const L = Math.hypot(dirx[0] - di0[0], dirx[2] - di0[2]); const d = (F * 2.3) / L; const q: V3 = [e[0] + (dirx[0] - di0[0]) * d, ALTO, e[2] + (dirx[2] - di0[2]) * d]; const p = pc(q); const m = pc([q[0], ALTO + alturaCorda(n), q[2]]); pts.push({ p, h: 3.8 * p[2] }); cordaP.push(m); }
  const olha = t > QUINA9 - 0.5;
  LISTA9.forEach(([, r], n) => {
    const { p, h } = pts[n];
    const tomba = 15 * (0.25 + 0.75 * cl(F)) * (1 - 0.7 * cai9) + 26 * Math.sin(cl((t - SAI9 - 0.05) / 0.75) * Math.PI) * (n % 3 === 1 ? 1.25 : 0.7);
    const passo = Math.sin(F * 3.1);
    const po: Pose = { le: [-16 - 12 * passo * forca - tomba * 0.35, -30 + 22 * passo], ld: [34 + 6 * passo, 14 + 8 * passo], be: [50, 80], bd: [55, 85], inc: -tomba, cab: 6 + (olha ? -10 : 0) };
    const [ax, ay] = cordaP[n];
    const g = 0.12 * h;
    const nx = cordaP[Math.max(0, n - 1)];
    const uy = n ? (nx[1] - ay) / Math.max(1, nx[0] - ax) : 0.3;
    const quieto = t > SAI9 + 0.9;
    const de9 = mistura(po, { ...EM_PE, be: [n % 2 ? -14 : 40, n % 2 ? -8 : 60], bd: [16, 10], inc: -4, cab: -9 }, de(t, SAI9 + 0.75, SAI9 + 1.35));
    const sust = t > CAI9 + 0.4 ? de(t, CAI9 + 0.4 + n * 0.02, CAI9 + 0.7 + n * 0.02) : 0;
    gente.unshift(...figura(p[0], p[1], h, sust ? mistura(de9, { le: [-14, 40], ld: [30, -20], be: [100, 160], bd: [110, 165], inc: -10, cab: -4 }, sust) : de9, { ...r, rosto: 1, vento: -0.5 * sust - 0.25 * F + sopro(t, ax), ...(quieto ? {} : { pegaE: [ax + g * 0.3, ay - uy * g * 0.3, 1], pegaD: [ax + g * 1.9, ay + uy * g * 1.9, 1] }) }));
  });
  const [ix, iy] = pc(ini);
  const [nx0, ny0] = pc(no);
  const frouxa = cai9 * 3;
  const c1: number[][] = Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [mix(nx0, ix, u), mix(ny0, iy, u) + Math.sin(u * Math.PI) * ((1 - forca) * 1.6 + frouxa) + (forca > 0.5 ? 0.12 * Math.sin(t * 52 + k) : 0)]; });
  const ult = cordaP[N - 1];
  const c2: number[][] = [[ix, iy], ...cordaP, [ult[0] - 7, ult[1] + 5], [ult[0] - 20, ult[1] + 18]];
  if (cai9 > 0) for (let k = 1; k < c2.length; k++) c2[k][1] += cai9 * (0.8 + (k % 2) * 0.8);
  const fio = (p: number[][], a: number, b: number, solta = false): VItem[] => { const r: number[][] = []; for (let k = 1; k < p.length; k++) for (let n = k > 1 ? 1 : 0; n <= 5; n++) { const u = n / 5; r.push([mix(p[k - 1][0], p[k][0], u), mix(p[k - 1][1], p[k][1], u), mix(a, b, (k - 1 + u) / (p.length - 1))]); } return corda(r, solta, 0.1); };
  // o marco
  const mk: VItem[] = [];
  { const q = pc(PO); const w = 0.55 * q[2]; const h = 3 * q[2]; const f = [[q[0] - w, q[1]], [q[0] - w * 0.8, q[1] - h], [q[0] + w * 0.8, q[1] - h], [q[0] + w, q[1]]]; mk.push({ f, k: 0 }, { f, k: 0.75, t: 1 }, { p: [...f, f[0]], e: 0.45 }); }
  // ── o pó: da trava, da quina que raspa, e o da queda, que enche a tigela ──
  const po: VItem[] = [];
  const [bx, by, bk] = pc(base(16, 14 + anda * 0.5));
  po.push(...poeira(nx0, ny0 + 1, 5, t - SAI9 + 0.1, { n: 12, r: 2, vida: 1.1, sobe: 5 }), ...poeira(bx, by, 0.24 * bk * 20, t - SAI9 - 0.35, { n: 12, r: 2, vida: 1.3, sobe: 4, sd: 2 }));
  const en: VItem[] = [];
  if (bate > -0.12) {
    const u = cl((bate + 0.12) / 0.6);
    const v = 1 - (1 - u) ** 2.4;
    const q = rnd(5);
    const bs: [number, number, number][] = [];
    for (let k = 0; k < 40; k++) {
      const a = q() * TAU;
      const d = Math.sqrt(q()) * mix(16, 36, v);
      const p = R.L.ponto([MEIO[0] + Math.sin(a) * d, 2 + (2 + 56 * (1 - (d / 42) ** 2) * q()) * v, MEIO[1] - Math.cos(a) * d]);
      const w = 0.6 + 0.6 * q();
      if (p) bs.push([p.x + 0.4 * Math.sin(t * 2 + k), p.y, (2 + 13 * v) * p.k * w]);
    }
    const p0 = pc([MEIO[0], 2, MEIO[1]]);
    en.push(...massa(bs, cl(v * 2.2), t, { chao: p0[1] + 2.5, e: 0.5 }));
  }
  // (a escada, tirada, deitada na laje da beira; quem não puxa, olha)
  const lado: VItem[] = [];
  { const a = noAnel(59, ALTO, 11); const b = noAnel(55, ALTO, 38); const w = 0.085; const P = (u: number, v: number): V3 => [mix(a[0], b[0], u) + v * (b[2] - a[2]) * w, ALTO + 0.2, mix(a[2], b[2], u) - v * (b[0] - a[0]) * w]; for (const v of [-0.5, 0.5]) lado.push(...R.r([P(0, v), P(1, v)], { e: 1.2, apaga: true }), ...R.r([P(0, v), P(1, v)], { e: 0.6 })); for (let k = 0; k < 13; k++) lado.push(...R.r([P((k + 0.5) / 13, -0.5), P((k + 0.5) / 13, 0.5)], { e: 0.35 })); }
  { const p = [101, 56.8]; const h = 22; const su = de(t, CAI9 + 0.5, CAI9 + 0.75); lado.push(...comFaixaNoPulso(p[0], p[1], h, { ...EM_PE, be: [mix(-10, -60, su), mix(20, -150, su)], bd: [14, 8], inc: -5 * su, cab: -5 }, { ...FILHA, cabeca: 1.32, rosto: 2, vento: sopro(t, 80) * 0.6 + 0.5 * su }, t)); }
  const treme = bate > 0 && bate < 0.5 ? 0.9 * Math.exp(-bate * 7) * Math.sin(bate * 60) : t > SAI9 && t < QUINA9 ? 0.1 * Math.sin(t * 47) : 0;
  const g = [
    { i: [...sol(15, 12, 5.2, t), ...nuvens(t * 1.6 + 8), ...passaros(t, t > CAI9 + 0.5 ? 20 + 26 * (t - CAI9 - 0.5) : 84, 8, 7, 1.3, 3)], ferve: 3, t: 0 }, { i: emVolta(R), ferve: 0 }, { i: covaPerto(R, 1), ferve: 0 }, { i: sm, ferve: 0 },
    { i: bate > 0.42 ? [] : casa, ferve: s1 > 0 ? 2 : 0 }, { i: [...fio(c1, 0.32, 0.34), ...bl], ferve: 3 }, { i: po }, { i: en, ferve: 2 }, { i: [...lado, ...mk], ferve: 0 }, { i: fio(c2, 0.3, 0.75), ferve: 3 }, { i: gente, ferve: 2 }, { i: o },
  ];
  if (treme) for (const x of g) (x as { dy?: number }).dy = treme;
  return { g, dia: 0.5 };
};

// ══ 10 · DENTRO ══ a sala gira em volta de nós: o chão vira parede, a parede vira teto. Ele escorrega sempre para o mais baixo. A boca passa por ele: estrelas; a cova
// lá embaixo, com as luzinhas de quem espera; estrelas outra vez. No fim, preto
// (o tempo do desenho, acertado com os baques do som: 1,5 · 2,9 · 4,3; a boca: estrelas 0,8 · luzinhas 2,2 · estrelas 3,6)
const T10: [number, number][] = [[0, 0], [0.8, 1.2], [1.5, 2.15], [2.2, 2.92], [2.9, 3.25], [3.1, 3.72], [3.6, 4.72], [4.3, 5.05], [9, 9.75]];
export const oQuadroGira = (T: number): VCena => {
  let t = 0;
  for (let k = 1; k < T10.length; k++) if (T <= T10[k][0]) { t = mix(T10[k - 1][1], T10[k][1], (T - T10[k - 1][0]) / (T10[k][0] - T10[k - 1][0])); break; }
  const H = 21.5;
  const CX = 60;
  const CY = 26.5;
  // vai duas voltas de quarto para a direita (para na quina, cai), pousa sobre a boca, e a parede da tigela a devolve
  const TH: [number, number][] = [[0.55, 0], [1.5, 44], [1.8, 46], [2.15, 90], [2.35, 88], [2.8, 134], [2.95, 137], [3.25, 180], [3.65, 180], [4.15, 92], [4.3, 90], [4.72, 45], [5.05, 0], [9, 0]];
  const th = (s: number): number => { for (let k = 1; k < TH.length; k++) if (s < TH[k][0]) { const u = (s - TH[k - 1][0]) / (TH[k][0] - TH[k - 1][0]); const d = Math.abs(TH[k][1] - TH[k - 1][1]); return mix(TH[k - 1][1], TH[k][1], d < 5 ? u : k === 3 || k === 7 || k === 12 ? u * u : suave(u)); } return 0; };
  const a = th(t) + 0.6 * Math.sin(t * 31) * (t > 0.3 ? 1 : 0);
  const vel = (th(t + 0.04) - th(t - 0.04)) / 0.08;
  const c = Math.cos(a * G);
  const s = Math.sin(a * G);
  const P = (x: number, y: number, z: number): number[] => [CX + ((x * c - y * s) * H) / z, CY + ((x * s + y * c) * H) / z];
  const luz = Math.max(0, c); // (só entra luz quando a boca olha para o céu)
  const Z0 = 0.22;
  const Z1 = 1.85;
  const sala: VItem[] = [];
  const L = 0.45 + 0.55 * luz;
  const parede = (at: (u: number, z: number) => number[], k: number, n0: number) => {
    const f = [at(-1, Z0), at(1, Z0), at(1, Z1), at(-1, Z1)];
    sala.push({ f, k: 0 }, { f, k: k * L, t: 5 });
    const zs = [Z1, 1.52, 1.26, 1.04, 0.85, 0.69, 0.55, 0.43, 0.33];
    zs.forEach((z, n) => { sala.push({ p: [at(-1, z), at(1, z)], fino: true, t: 5 }); const z2 = zs[n + 1]; if (z2) for (let m = 0; m < 5; m++) { const u = -1 + ((m + ((n + n0) % 2) * 0.5 + 0.3) * 2) / 5; if (u < 0.99) sala.push({ p: [at(u, z), at(u, z2)], fino: true, t: 5 }); } });
  };
  // (o que está em cima, mais escuro; o que está embaixo, mais claro)
  const cla = (g: number) => 0.1 + 0.2 * Math.max(0, Math.cos((a - g) * G));
  parede((u, z) => P(u, 1, z), cla(0), 0);
  parede((u, z) => P(1, u, z), cla(90), 1);
  parede((u, z) => P(u, -1, z), cla(180), 0);
  parede((u, z) => P(-1, u, z), cla(270), 1);
  const bk = [P(-1, -1, Z1), P(1, -1, Z1), P(1, 1, Z1), P(-1, 1, Z1)];
  sala.push({ f: bk, k: 0 }, { f: bk, k: 0.13 * L, t: 5 });
  for (let r = 0; r < 8; r++) { const y = -1 + r / 4; if (r) sala.push({ p: [P(-1, y, Z1), P(1, y, Z1)], fino: true, t: 5 }); for (let m = 0; m < 6; m++) { const x = -1 + ((m + (r % 2) * 0.5 + 0.2) * 2) / 6; if (x < 0.98) sala.push({ p: [P(x, y, Z1), P(x, y + 0.25, Z1)], fino: true, t: 5 }); } }
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) sala.push({ p: [P(x, y, Z1), P(x, y, Z0)], e: 0.55, t: 1 });
  sala.push({ p: [...bk, bk[0]], e: 0.5, t: 1 });
  // a escada de pedra, na parede do fundo, do chão até a boca: é por ela que se vê que a sala gira
  for (let k = 0; k < 10; k++) { const u = k / 9; const x = mix(-0.86, -0.1, u); const y = mix(0.94, -0.72, u); const w = 0.12; const f = [P(x - w, y, Z1), P(x + w, y, Z1), P(x + w, y + 0.075, 1.72), P(x - w, y + 0.075, 1.72)]; sala.push({ f, k: 0 }, { f, k: 0.35 + 0.4 * luz, t: 1 }, { p: [...f, f[0]], fino: true, t: 1 }); }
  // ── a boca, no teto ──
  const bo: VItem[] = [];
  const BZ = 1.06;
  const BR = 0.4;
  const em = (r: number, g: number, y = -1) => P(Math.cos(g) * BR * r, y, BZ + Math.sin(g) * 0.3 * r);
  const rd = (r: number, y = -1) => Array.from({ length: 31 }, (_, k) => em(r, (k / 30) * TAU, y));
  bo.push({ f: rd(1.17), k: 0 }, { f: rd(1.17), k: 0.75, t: 1 }, { p: rd(1.17), fino: true, t: 1 }, { f: rd(1), k: 0 });
  for (let k = 0; k < 16; k++) bo.push({ p: [em(1, (k / 16) * TAU), em(1.17, (k / 16) * TAU)], apaga: true, fino: true });
  const q = rnd(31);
  const baixo = cl((-c + 0.1) / 0.35); // (0 = olha para o céu; 1 = para o chão)
  if (baixo < 0.5) for (let k = 0; k < 17; k++) { const r = 0.9 * Math.sqrt(q()); const g = q() * TAU + a * 0.006; const [x, y] = em(r, g); const b = 0.5 + 0.5 * Math.sin(t * 4 + k * 2); if (k % 5 === 0) bo.push({ p: [[x - 1, y], [x + 1, y]], fino: true, reto: true }, { p: [[x, y - 1.2], [x, y + 1.2]], fino: true, reto: true }, { dot: [x, y, 0.34], t: 3 }); else bo.push({ dot: [x, y, 0.2 + 0.14 * b], t: 2 }); }
  else {
    // (lá embaixo: a beira da cova, e a cidade em volta, cada um com a sua luzinha)
    bo.push({ f: rd(0.98), k: 0.16, t: 5 });
    for (const [r, n] of [[0.5, 7], [0.82, 12]]) for (let k = 0; k < n; k++) { const g = (k / n) * TAU + r * 3; const [x, y] = em(r, g); const f = 0.5 + 0.5 * Math.sin(t * 9 + k * 2.3 + r * 9); const h = r > 0.7 ? 1.25 : 0.95; bo.push({ p: [[x - 0.9 * h, y + 0.9 * h], [x - 0.85 * h, y - 0.5 * h]], e: 0.5 * h, t: 1 }, { dot: [x - 0.85 * h, y - 1.15 * h, 0.33 * h], t: 2 }, { dot: [x + 0.35 * h, y - 0.1 * h, 0.24 + 0.12 * f], t: 6 }); }
  }
  bo.push({ p: rd(1), e: 0.75 });
  // ── a coluna de luz, presa à boca, e a roda no chão ──
  const lz: VItem[] = [];
  if (luz > 0.08) {
    const RR = 1.32;
    const no = Array.from({ length: 31 }, (_, k) => P(Math.cos((k / 30) * TAU) * BR * RR, 1, BZ + Math.sin((k / 30) * TAU) * 0.3 * RR));
    lz.push({ f: no, k: 0.8 * luz, t: 1 }, { p: no, e: 0.5 });
    const A = [P(-BR, -1, BZ), P(BR, -1, BZ), P(BR * RR, 1, BZ), P(-BR * RR, 1, BZ)];
    lz.push({ f: A, k: 0.2 * luz, t: 1, v: true }, { p: [A[0], A[3]], fino: true, t: 1 }, { p: [A[1], A[2]], fino: true, t: 1 });
  }
  // ── ELE ── o lugar, no caminho chão → parede → teto (e volta), sempre no mais baixo
  const S: [number, number][] = [[0, 0], [0.95, 0], [1.5, 0.72], [1.85, 0.76], [2.1, 1.24], [2.38, 1.27], [2.85, 2.7], [3.0, 2.74], [3.2, 3.3], [3.65, 3.3], [3.95, 2.72], [4.15, 2.7], [4.68, 1.3], [4.85, 1.24], [5.0, 0.78], [9, 0.76]];
  const sp = linha(t, S);
  const cam = (u: number): number[] => { const w = 0.93; const f = (v: number): number[] => (v <= 1 ? [Math.min(v, 1), w] : v <= 3 ? [w, w * (2 - v)] : [4 - v, -w]); for (const n of [1, 3]) if (Math.abs(u - n) < 0.27) { const A = f(n - 0.27); const B = f(n + 0.27); const k = (u - n + 0.27) / 0.54; const m = (1 - k) * (1 - k); return [m * A[0] + k * k * B[0] + 2 * k * (1 - k) * f(n)[0] * 0.93, m * A[1] + k * k * B[1] + 2 * k * (1 - k) * f(n)[1] * 0.93]; } return f(u); };
  const [ux, uy] = cam(sp);
  const [ex, ey] = P(ux, uy, 1);
  const HH = 21;
  const SENTA: Pose = { le: [104, 8], ld: [116, 22], be: [14, 112], bd: [22, 118], inc: -4, cab: -14 };
  const AGARRA: Pose = { le: [92, 60], ld: [106, 76], be: [-52, -34], bd: [-70, -52], inc: -22, cab: 10 };
  const DESLIZA: Pose = { le: [86, 98], ld: [104, 66], be: [-96, -132], bd: [118, 150], inc: -38, cab: 20 };
  const ENCOLHE: Pose = { le: [126, -12], ld: [112, 4], be: [-146, -248], bd: [146, 244], inc: 16, cab: 14 };
  const BEIRADA: Pose = { le: [-86, -92], ld: [-70, -104], be: [24, 40], bd: [100, 74], inc: 52, cab: -34 };
  // (cada baque de um jeito: de costas contra a parede, com as pernas no ar; na beira da boca; de quatro, a cabeça baixa)
  const DEITA: Pose = { le: [128, 96], ld: [104, 62], be: [-104, -84], bd: [74, 116], inc: -62, cab: 26 };
  const QUATRO: Pose = { le: [-6, -96], ld: [16, -84], be: [14, -4], bd: [30, 10], inc: 68, cab: 26 };
  const KP: [number, Pose, number][] = [[0, SENTA, 0], [0.6, SENTA, 0], [0.95, AGARRA, 14], [1.12, DESLIZA, 38], [1.45, DESLIZA, 40], [1.6, ENCOLHE, 6], [1.85, ENCOLHE, 0], [2.02, DESLIZA, -34], [2.17, DEITA, 0], [2.36, DEITA, 0], [2.46, AGARRA, 0], [2.58, DESLIZA, 34], [2.82, DESLIZA, 38], [2.96, ENCOLHE, 4], [3.1, DESLIZA, -20], [3.3, BEIRADA, 0], [3.68, BEIRADA, 0], [3.86, ENCOLHE, -8], [4.05, DESLIZA, 26], [4.2, ENCOLHE, 0], [4.36, AGARRA, 0], [4.6, DESLIZA, 40], [4.92, DESLIZA, 20], [5.07, QUATRO, 0], [5.7, QUATRO, 0], [6.2, SENTA, 0], [9, SENTA, 0]];
  let po = SENTA;
  let ga = 0;
  for (let k = 1; k < KP.length; k++) if (t < KP[k][0]) { const u = suave((t - KP[k - 1][0]) / (KP[k][0] - KP[k - 1][0])); po = mistura(KP[k - 1][1], KP[k][1], u); ga = mix(KP[k - 1][2], KP[k][2], u); break; }
  const qy = ey - 0.075 * HH;
  const olho: -1 | 1 = 1;
  const el = vira(noQuadril(ex, qy, HH, po, { ...SEM_FAIXA, aberta: true, rosto: olho, vento: 0.1 - vel * 0.002 }), ga, ex, qy);
  // (a sombra dele, no que é chão agora)
  const som: VItem[] = [{ f: vira([{ f: roda(ex, ey + 0.9, 6.4, 14, 1.3), k: 0 }], ga * 0.9, ex, ey).flatMap((x) => ('f' in x ? x.f : [])), k: 0.55, x: true }];
  // ── o pó e as pedrinhas: caem para o mais baixo, isto é, na sala, «para cima» ──
  const pd: VItem[] = [];
  const mexe = cl(Math.abs(vel) / 120 + 0.15 + Math.max(...[2.15, 3.25, 5.05].map((b) => (t > b ? Math.exp(-(t - b) * 3) : 0))));
  for (let k = 0; k < 90; k++) { const v = 14 + 26 * hash(k, 3); const x = 8 + hash(k, 1) * 104 + 1.5 * Math.sin(t * 2 + k); const y = ((hash(k, 2) * 80 + t * v) % 80) - 14; if (hash(k, 7) < mexe + 0.12) pd.push(mexe > 0.4 ? { p: [[x, y - v * 0.05], [x, y]], fino: true, t: k % 3 ? 1 : 2 } : { dot: [x, y, 0.18], t: 1 }); }
  // três cacos de pedra que rolam com ele
  const cp: VItem[] = [];
  for (const [k, at0, r] of [[0, 0.14, 1.5], [1, 0.22, 1.1], [2, 0.3, 1.8]]) { const u = linha(t - at0 * 0.5, S) + [-0.42, 0.24, -0.62][k] * (1 - 0.5 * cl(Math.abs(vel) / 80)); const [x0, y0] = cam(Math.max(-0.7, u)); const [x, y] = P(u < 0 ? u : x0, y0 * 1.04, 0.94); cp.push(...cacoBarro(x, y - r * 0.4, r, a * 0.09 + k * 2 + sp * 3, k + 60)); }
  for (const b of [2.15, 3.25, 5.05]) pd.push(...poeira(60, 47.5, 30, t - b, { n: 18, r: 3, vida: 0.7, sobe: 9, sd: b * 10 }));
  // (o giro: riscos em arco)
  const gr: VItem[] = [];
  const vv = cl((Math.abs(vel) - 60) / 160);
  if (vv > 0) for (let k = 0; k < 16; k++) { const r = 26 + hash(k, 5) * 42; const g0 = hash(k, 6) * TAU + a * G; const w = 0.25 * vv + 0.12; gr.push({ p: [0, 1, 2, 3, 4].map((m) => [CX + Math.cos(g0 + (w * m) / 4) * r, CY + Math.sin(g0 + (w * m) / 4) * r]), c: true, t: k % 2 ? 1 : 5, e: 0.4 }); }
  const im = [2.15, 3.25, 5.05].reduce((n, b) => n + (t > b ? 1.3 * Math.exp(-(t - b) * 9) * Math.sin((t - b) * 62) : 0), 0);
  const g = [{ i: sala, ferve: 0 }, { i: bo, ferve: 3 }, { i: lz, ferve: 3 }, { i: gr }, { i: [...som, ...cp], ferve: 3 }, { i: el, ferve: 2 }, { i: pd }];
  if (Math.abs(im) > 0.02) for (const x of g) (x as { dy?: number }).dy = im;
  const fim = de(T, 4.95, 5.42);
  return { g, dia: 0.12, escuro: cl(0.3 - 0.1 * luz + fim) };
};
void ceu;
