// A 2ª HISTÓRIA DO CONTADOR, «NOITE EM CLARO»: a espera (11), a manhã (12), a boca cheia de cabeças (13), a colher (15) e a volta ao preto (16)
import { hash, rnd } from '../../scene/chalkdraw';
import { Risco } from './cidadeviva';
import { ALTO, ceuDia, cidadeDia, jarro, MEIO, mira, noQuadril, passaros, POVO, sol, sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { costas, tubo } from './gente';
import { ABERTA, maoViva, mistura3, ondeFica, poeEm, POL_ABERTO, PUNHO } from './maoviva';
import { acima, comFaixaNoPulso, FILHA, HOMEM, poeira, vira, VIZINHO } from './noitefeita';
import { casaTomba, covaPerto, daBeira, emVolta, linha, noAnel } from './noitefeita2';
import { gx, gy, gz, junta, massa } from './pecasvivas';
import { cl, de, EM_PE, figura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;
type V3 = [number, number, number];

// ══ 11 · A ESPERA ══ noite, ao pé do morro. A cidade sentada, de costas para nós, com as candeias. No alto, atrás do pó, a Casa vira devagar, escura. Só a filha está de pé
const candeia = (x: number, y: number, s: number, t: number, n: number): VItem[] => {
  const f = 1 + 0.2 * Math.sin(t * 13 + n * 3) + 0.1 * Math.sin(t * 29 + n);
  return [{ f: roda(x, y - 0.8 * s, 5.2 * s, 16, 3.4 * s), k: 0.13 + 0.03 * f, t: 6, v: true }, { f: roda(x, y - 0.8 * s, 2.7 * s, 14, 2 * s), k: 0.2, t: 6, v: true }, { f: [[x - 1.1 * s, y - 0.35 * s], [x + 1.1 * s, y - 0.35 * s], [x + 0.7 * s, y + 0.3 * s], [x - 0.7 * s, y + 0.3 * s]], k: 0.9 }, { f: [[x - 0.42 * s, y - 0.4 * s], [x + 0.15 * s * Math.sin(t * 11 + n), y - 1.9 * s * f], [x + 0.42 * s, y - 0.4 * s]], k: 1, t: 6 }];
};
export const aEspera = (t: number): VCena => {
  const R = new Risco(daBeira(118, 2.2, -4, 7, 74));
  // (vira para um lado, para na quina, volta, vira outra vez: devagar, quase sem se ver)
  const psi = linha(t, [[0, 8], [1.7, 47], [2.3, 45], [3.9, 74], [4.4, 72], [6.4, 38]]) + 0.5 * Math.sin(t * 9);
  const LY = 32;
  const casa = acima(casaTomba(R, psi, -18 * cl(psi / 45), { luz: 0.34 }), LY + 1).map((q) => ('p' in q && !q.apaga && !q.fino ? { ...q, t: 5 } : q));
  // o alto do morro: a beira da cova
  const pf = (x: number) => LY + 0.5 * Math.sin(x * 0.4) + 13 * cl((Math.abs(x - 60) - 40) / 34) ** 1.5;
  const lin = Array.from({ length: 34 }, (_, k) => [-6 + k * 4, pf(-6 + k * 4)]);
  const mo: VItem[] = [{ f: [...lin, [126, 64], [-6, 64]], k: 0 }, { f: [...lin, [126, 64], [-6, 64]], k: 0.12, t: 4 }, { p: lin, c: true, e: 0.6, t: 5 }];
  for (let k = 0; k < 46; k++) { const x = hash(k, 2) * 130 - 5; const y = pf(x) + 1.6 + 9 * hash(k, 4); mo.push({ p: [[x - 0.6, y - 1.1], [x, y], [x + 0.5, y - 1.3]], c: true, fino: true, t: 4 }); }
  // o pó que sai da cova, sempre
  const bs: [number, number, number][] = Array.from({ length: 17 }, (_, k) => { const u = (t * 0.16 + hash(k, 3)) % 1; return [26 + hash(k, 1) * 68 + 4 * u, LY + 1.5 - (3 + 13 * hash(k, 5)) * u, (2.2 + 4.2 * hash(k, 7)) * (0.5 + 0.7 * u)]; });
  const po = acima(massa(bs, 0.52, t, { tons: [4, 5], e: 0.3 }), LY + 0.6);
  // ── a gente sentada ── três fileiras; as de trás, por cima da de cá
  const tr: VItem[] = [];
  const RS: Roupa[] = [POVO[2], POVO[1], POVO[0], POVO[3], { ...POVO[2], cabelo: 'coque' }, POVO[1]];
  const fila = (n: number, y: number, h: number, x0: number, dx: number, sd: number) => { for (let k = 0; k < n; k++) { const x = x0 + k * dx + (hash(k, sd) - 0.5) * dx * 0.35; if (Math.abs(x - 62) < (sd === 2 ? 4.4 : 0)) continue; const cr = hash(k, sd + 9) > 0.8; const hh = h * (cr ? 0.8 : 1); const b = Math.sin(t * 1.3 + k * 2.1 + sd); tr.push(...acima(figura(x, y + hh * 0.42, hh, { ...EM_PE, be: [-20, 30], bd: [20, -30], inc: 1.4 * b, cab: 3 * b + (hash(k, sd + 3) - 0.5) * 14 }, { ...RS[(k * 5 + sd) % 6], crianca: cr, rosto: 2, vento: sopro(t, x) * 0.6 }), y)); if (hash(k, sd + 5) > 0.42) tr.push(...candeia(x + dx * 0.5, y, h / 22, t, k + sd * 7)); } };
  fila(15, 40.5, 15, 3, 8.2, 1);
  fila(11, 45.5, 21, 0, 11.8, 2);
  // a filha, de pé, sozinha entre eles
  const fi = comFaixaNoPulso(62, 46.5, 21, { ...EM_PE, be: [-12, 4], bd: [15, 6], cab: 1.5 * Math.sin(t * 0.8) }, { ...FILHA, rosto: 2, vento: 0.3 + 0.8 * sopro(t, 62) }, t);
  // os de perto: só as cabeças e os ombros
  const nu: VItem[] = [];
  for (const [x, y, r, c, cab] of [[11, 50, 5.4, 'tranca', 6], [30, 51.5, 5.8, 'curto', 3], [89, 51, 5.8, 'coque', -4], [109, 50, 5.4, 'curto', -7]] as [number, number, number, 'coque' | 'tranca' | 'curto', number][]) nu.push(...costas(x, y + 0.15 * Math.sin(t * 1.3 + x), r, { cab: cab + 1.2 * Math.sin(t * 0.9 + x), cabelo: c, bordado: 1, vento: 0.12 + 0.06 * Math.sin(t * 2 + x), t }));
  for (const [x, y, n] of [[21, 53, 1], [99, 52.6, 2], [48, 54, 3], [75, 54, 4]]) nu.push(...candeia(x, y, 1.35, t, n));
  return { g: [{ i: ceu(20 + t * 0.4, { ate: 40, anda: 0.4 }), ferve: 4 }, { i: casa, ferve: 3 }, { i: po, ferve: 3 }, { i: mo, ferve: 0 }, { i: tr, ferve: 3 }, { i: fi, ferve: 2 }, { i: nu, ferve: 3 }] };
};

// ══ 12 · A MANHÃ ══ da beira, um pouco mais alto que ela. A Casa está na quina, e balança, no compasso do dado na mão. Cai para a esquerda, e assenta: a boca do UM para cima
const CAI12 = 1.82;
const lugar12 = [-122, -111, -101, -90, -80, -69, -58, -47, 46, 57, 80, 91, 102, 113];
export const aManha = (t: number): VCena => {
  const R = new Risco(daBeira(98, 60, -1, -22, 64));
  R.dia = true;
  const luz = mix(0.5, 1, de(t, 0, 4));
  const s = t - 2.3;
  const psi = t < CAI12 ? 45 + 4.6 * Math.sin((t - 0.15) * 7.4) * mix(1, 0.5, cl(t / 1.8)) - 3 * de(t, 1.6, CAI12) : s < 0 ? 42 * (1 - cl((t - CAI12) / 0.48) ** 2) : 1.5 * Math.abs(Math.sin(s * 13)) * Math.exp(-s * 7);
  const casa = casaTomba(R, Math.max(0, psi), -16 * cl(psi / 45), { luz: 0.6 + 0.4 * luz });
  const pc = (p: V3): number[] => { const q = R.L.ponto(p); return q ? [q.x, q.y, q.k] : [60, 40, 1]; };
  // o pó: o da noite, que baixa; e o do baque
  const v = 1 - de(t, 0, 1.7);
  const b = s > 0 ? cl(s / 0.5) * (1 - de(s, 0.5, 2.2)) : 0;
  const bs: [number, number, number][] = [];
  for (let k = 0; k < 30; k++) { const a = (k / 30) * TAU + hash(k, 1); const p = pc([MEIO[0] + Math.sin(a) * (23 + 9 * hash(k, 2)), 2 + 5 * hash(k, 3) * Math.max(v, b), MEIO[1] - Math.cos(a) * (23 + 9 * hash(k, 2))]); bs.push([p[0] + 0.5 * Math.sin(t + k), p[1], p[2] * (2 + 4.4 * hash(k, 5)) * (0.4 + 0.6 * Math.max(v, b))]); }
  const po = Math.max(v, b) > 0.05 ? massa(bs, 0.58 * Math.max(v, b), t, { e: 0.4 }) : [];
  // quem esperou: sentados na laje da beira, de costas; levantam-se
  const ge: VItem[] = [];
  const RS: Roupa[] = [POVO[1], POVO[2], VIZINHO, POVO[0], POVO[3], POVO[2], POVO[1], POVO[2], POVO[0], POVO[3], POVO[2], POVO[1], POVO[0], POVO[3]];
  lugar12.forEach((g, n) => {
    const p = pc(noAnel(48 + 2.5 * hash(n, 4), ALTO, g * 0.82));
    const h = 4.7 * p[2] * 1.25;
    const u = suave((t - 2.5 - 0.5 * hash(n, 6)) / 0.4);
    const fe = u * (n % 3 === 0 ? 1 : 0);
    const pose: Pose = { ...EM_PE, be: [mix(-18, -150, fe), mix(-6, -168 + 8 * Math.sin(t * 9), fe)], bd: [mix(18, n % 2 ? 24 : 60, u), mix(6, n % 2 ? 10 : 150, u)], cab: 3 * Math.sin(t * 1.2 + n) };
    const y = p[1] + 0.2;
    const f = figura(p[0], y + (1 - u) * 0.42 * h, h, pose, { ...RS[n], rosto: 2, vento: 0.2 + sopro(t, n * 8) });
    ge.push(...(u < 1 ? acima(f, y) : f));
    if (n % 3 === 1) ge.push(...candeia(p[0] + 3.4, y, 0.62, t, n).slice(2, 3));
  });
  // (a filha, perto de nós, como na véspera)
  const pu = de(t, 2.7, 3.0);
  ge.push(...comFaixaNoPulso(104, 57 - 0.8 * pu * Math.abs(Math.sin(t * 7)), 23, { ...EM_PE, be: [mix(-12, -62, pu), mix(0, -140 + 14 * Math.sin(t * 9), pu)], bd: [mix(13, 18, pu), 8], cab: -6 }, { ...FILHA, rosto: 2, vento: 0.3 + sopro(t, 100) }, t));
  // o céu que clareia: a serra, o sol que sobe atrás dela
  const h0 = R.L.ponto([MEIO[0], 0, 1400]);
  const hy = h0 ? h0.y : 4;
  const C: VItem[] = [...sol(26, hy + 3 - 7.5 * de(t, 0, 5), 5, t), ...nuvens(t + 44).map((q) => q), ...ceu(4, { ate: 8, anda: 0 }).filter((_, k) => hash(k, 3) > de(t, 0, 1.6))];
  const treme = s > 0 && s < 0.5 ? 1.1 * Math.exp(-s * 8) * Math.sin(s * 62) : 0;
  const g: VGrupo[] = [{ i: C, ferve: 3, t: 0 }, { i: emVolta(R), ferve: 0 }, { i: covaPerto(R, luz), ferve: 0 }, { i: casa, ferve: psi > 0.5 ? 2 : 0 }, { i: po, ferve: 2 }, { i: t > 2.35 ? poeira(...(pc([MEIO[0], 2, MEIO[1] - 26]).slice(0, 2) as [number, number]), 22, s, { n: 16, r: 3, vida: 0.9, sobe: 6 }) : [] }, { i: ge, ferve: 2 }];
  // (os pássaros: saem da beira, cruzam)
  if (t > 3) { const u = t - 3; g.push({ i: [...passaros(t, 34 + 15 * u, 27 - 11 * u, 7, 2, 3), ...passaros(t + 2, 70 + 12 * u, 24 - 12 * u, 5, 1.7, 3)], ferve: 1 }); }
  if (treme) for (const x of g) x.dy = treme;
  return { g, dia: mix(0.12, 0.62, de(t, 0, 4)) };
};
// o que fica no muro: a Casa na cova, com a boca aberta para o céu
export const casaNaCova = (): VCena => {
  const R = new Risco(daBeira(84, 74, 0, -36, 50));
  R.dia = true;
  const h0 = R.L.ponto([MEIO[0], 0, 1400]);
  return { g: [{ i: sol(22, (h0 ? h0.y : 0) - 6, 4, 3), ferve: 0 }, { i: emVolta(R), ferve: 0 }, { i: covaPerto(R, 1), ferve: 0 }, { i: casaTomba(R, 0), ferve: 0 }], dia: 0.6 };
};

// ══ 13 · A BOCA ══ dentro, por cima da cabeça dele, para cima. A boca de luz, pequena, parada. A mão dele tapa a claridade. Uma cabeça. Outra. Muitas, em toda a
// volta. Alguém acena; uma corda desce até nós
const QUEM: { g: number; t0: number; r: Roupa; h?: number; d?: number; be: [number, number]; bd: [number, number] }[] = [
  { g: 101, t0: 1.8, r: { ...FILHA, ri: 0.9 }, h: 0.92, d: 0.04, be: [-26, -20], bd: [30, 20] },
  { g: 150, t0: 2.12, r: { ...VIZINHO, ri: 0.6 }, be: [-30, 0], bd: [40, 96] },
  { g: 200, t0: 2.34, r: { ...POVO[2], ri: 0.4 }, be: [-34, 10], bd: [34, -10] },
  { g: 247, t0: 2.5, r: { ...POVO[1], ri: 0.5 }, be: [-34, 10], bd: [30, -10] },
  { g: 294, t0: 2.62, r: { ...POVO[0], ri: 0.7 }, be: [-34, 10], bd: [34, -10] },
  { g: 340, t0: 2.78, r: { ...POVO[2], cabelo: 'coque', ri: 0.5 }, be: [-34, 10], bd: [34, -10] },
  { g: 24, t0: 2.88, r: { ...POVO[3], ri: 0.6 }, be: [-24, -8], bd: [22, 8] },
  { g: 62, t0: 3.05, r: { ...POVO[1], ri: 0.6 }, be: [-24, -8], bd: [22, 8] },
];
export const asCabecas = (t: number): VCena => {
  const z = suave((t - 1.45) / 1.25);
  const CX = mix(62, 61, z);
  const CY = mix(14, 19, z);
  const RB = mix(7.6, 18.4, z);
  const TE = RB * 2.05; // (meio lado do teto)
  const bo: VItem[] = [];
  const nR = (r: number, n = 40) => roda(CX, CY, r, n);
  bo.push({ f: nR(RB), k: 0 }, { f: nR(RB), k: 0.86, t: 1 });
  for (let k = 0; k < 3; k++) { const x = CX - RB * 0.6 + (((k * 0.45 + t * 0.03) % 1.2) * RB); const y = CY - RB * (0.35 - k * 0.32); bo.push({ p: [0, 1, 2, 3, 4].map((n) => [x + n * RB * 0.13, y - Math.sin((n / 4) * Math.PI) * RB * 0.07]), c: true, apaga: true, fino: true }); }
  // ── as cabeças ── debruçadas para dentro, contra a luz: os pés para fora, a testa para o meio
  const ca: VItem[] = [];
  const H = RB * 1.95;
  let pulso: number[] = [60, 20];
  QUEM.forEach(({ g, t0, r, h, d, be, bd }, n) => {
    const u = 1 - (1 - cl((t - t0) / 0.3)) ** 2;
    if (u <= 0) return;
    const hh = H * (h ?? 1);
    const a = (g * Math.PI) / 180;
    const b = Math.sin(t * 3 + n * 2);
    const dist = RB * mix(1.5, 0.63 + (d ?? 0) + 0.03 * b, u); // (o meio da cabeça)
    const hx = CX + Math.cos(a) * dist;
    const hy = CY + Math.sin(a) * dist;
    const cr = !!r.crianca;
    const ace = n === 0 ? de(t, 2.5, 2.8) : 0;
    const pose: Pose = { ...EM_PE, be: n === 0 ? [mix(-26, -128, ace), mix(-20, -166 + 24 * Math.sin(t * 12), ace)] : be, bd, cab: 4 * b, inc: 0 };
    const pe = hy + hh * (cr ? 0.905 : 0.925);
    const f0 = n === 0 ? comFaixaNoPulso(hx, pe, hh, pose, { ...r, rosto: 0, vento: 0.2 * b }, t) : figura(hx, pe, hh, pose, { ...r, rosto: 0, vento: 0.2 * b, cheio: 0.3 });
    // (contra a luz: um tom abaixo)
    const f = f0.map((q) => (q.t === 3 || ('f' in q && q.k > 0.7) || ('p' in q && q.apaga) ? q : { ...q, t: q.t === undefined || q.t < 4 ? 5 : q.t }));
    ca.push(...vira(f, g - 90, hx, hy));
    if (n === 1) pulso = [hx, hy];
  });
  void pulso;
  // ── o teto, com o furo; as quatro paredes, que vêm para nós ──
  const te: VItem[] = [];
  const Q = (s: number): number[][] => { const m = TE * s; const cy = CY + (s - 1) * 5; return [[CX - m, cy - m], [CX + m, cy - m], [CX + m, cy + m], [CX - m, cy + m]]; };
  const furo = nR(RB, 40).reverse();
  const q1 = Q(1);
  const teto = [...q1, q1[0], ...furo, q1[0]];
  te.push({ f: teto, k: 0 }, { f: teto, k: 0.22, t: 5 });
  const lab = [...nR(RB * 1.14), ...furo];
  te.push({ f: lab, k: 0.62, t: 1, v: true });
  for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; te.push({ p: [[CX + Math.cos(a) * RB, CY + Math.sin(a) * RB], [CX + Math.cos(a) * RB * 1.14, CY + Math.sin(a) * RB * 1.14]], apaga: true, fino: true }); }
  te.push({ p: nR(RB), e: 0.8 }, { p: nR(RB * 1.14), e: 0.4, t: 1 });
  for (let k = 1; k < 6; k++) { const y = q1[0][1] + (k / 6) * 2 * TE; const m = Math.sqrt(Math.max(0, (RB * 1.18) ** 2 - (y - CY) ** 2)); if (m > 0) te.push({ p: [[CX - TE, y], [CX - m, y]], fino: true, t: 5 }, { p: [[CX + m, y], [CX + TE, y]], fino: true, t: 5 }); else te.push({ p: [[CX - TE, y], [CX + TE, y]], fino: true, t: 5 }); }
  const S = [1, 1.28, 1.66, 2.2, 3, 4.4];
  for (let w = 0; w < 4; w++) {
    for (let k = 0; k < S.length - 1; k++) {
      const a = Q(S[k]);
      const b = Q(S[k + 1]);
      const at = (p: number[][], u: number) => [mix(p[w][0], p[(w + 1) % 4][0], u), mix(p[w][1], p[(w + 1) % 4][1], u)];
      const f = [at(a, 0), at(a, 1), at(b, 1), at(b, 0)];
      const l = [0.1, 0.13, 0.2, 0.15][w] * (1 - k * 0.12);
      te.push({ f, k: 0 }, { f, k: l, t: 5 }, { p: [at(a, 0), at(a, 1)], fino: k > 0, e: 0.5, t: k ? 5 : 1 });
      for (let m = 0; m < 5; m++) { const u = (m + (k % 2) * 0.5 + 0.25) / 5; if (u < 1) te.push({ p: [at(a, u), at(b, u)], fino: true, t: 5 }); }
    }
    te.push({ p: [Q(1)[w], Q(4.4)[w]], e: 0.5, t: 5 });
  }
  // a luz que desce, e o pó dentro dela
  const lz: VItem[] = [{ f: [[CX - RB, CY + 2], [CX + RB, CY + 2], [CX + RB * 1.6 + 10, 64], [CX - RB * 1.6 - 14, 64]], k: 0.1, t: 1, v: true }];
  for (let k = 0; k < 34; k++) { const u = (hash(k, 1) + t * (0.05 + 0.06 * hash(k, 2))) % 1; const r = RB * (0.9 + 1.2 * u) * (hash(k, 3) * 2 - 1); lz.push({ dot: [CX + r + Math.sin(t + k), CY + u * 50, 0.14 + 0.24 * u], t: 1 }); }
  // ── ele ── a cabeça e os ombros, embaixo; o braço que sobe, a mão entre os olhos e a luz
  const RC = 9.6;
  const X = 33;
  const Y = 41 + 2.4 * z + 0.2 * Math.sin(t * 1.7);
  const tapa = suave(t / 0.45) * (1 - suave((t - 1.35) / 0.75));
  const pega = suave((t - 4.45) / 0.55);
  const KX = 73;
  const KY = 43;
  const hx = mix(mix(79, CX + 0.4 + 0.5 * Math.sin(t * 6), tapa), KX, pega);
  const hy = mix(mix(70, CY + 3.4 + 0.4 * Math.sin(t * 5), tapa), KY, pega);
  const SM = 6.4;
  const M = junta(gz(mix(mix(-18, 14, tapa), 4, pega)), gx(-8));
  const [px, py] = ondeFica(hx, hy, SM, M, [0, -1.12, 0]);
  const fe = suave((t - 4.9) / 0.25);
  const om = [X + 1.75 * RC, Y + 2.5 * RC];
  const co = [mix(mix(82, 78, tapa), 88, pega), mix(mix(84, 47, tapa), 60, pega)];
  const pano = [tubo([[om[0] - 3, om[1] + 1, 5.4], [mix(om[0], co[0], 0.5), mix(om[1], co[1], 0.5) + 0.6, 4.6], [co[0], co[1], 3.7]]), tubo([[co[0], co[1], 3.7], [mix(co[0], px, 0.16), mix(co[1], py, 0.16), 3.4]])];
  const pele = [tubo([[co[0], co[1], 2.7], [mix(co[0], px, 0.45), mix(co[1], py, 0.45), 2.2], [px, py, 0.21 * SM]])];
  const el = costas(X, Y, RC, { cab: mix(5, 9, z) + 1.2 * Math.sin(t * 1.1), cabelo: 'curto', bordado: 1, vento: 0.05, t, pano, pele, cheio: 0.62 });
  const ma = maoViva(hx, hy, SM, { m: M, dedos: mistura3(ABERTA, PUNHO, fe * 0.86), pol: POL_ABERTO, manga: 0 });
  // ── a corda ── da beira da boca até perto de nós, cada vez mais grossa
  const co2: VItem[] = [];
  const cu = 1 - (1 - cl((t - 3.6) / 0.95)) ** 2;
  if (cu > 0) {
    const N = 18;
    const a0 = [CX + RB * 0.66, CY + RB * 0.75];
    const fim = [KX - 1, 53];
    const p: number[][] = [];
    for (let k = 0; k <= N; k++) { const u = (k / N) * cu; const sol2 = (1 - cu) * 5 * Math.sin(u * 11 - t * 9) + 0.5 * Math.sin(t * 3 - u * 5) * u; p.push([mix(a0[0], fim[0], u) + sol2 + 1.6 * Math.sin(u * 3), mix(a0[1], fim[1], u ** 1.25), mix(0.55, 1.6, u)]); }
    // (a ponta: um rolo que ainda se desfaz)
    co2.push({ f: tubo(p)(0.5), k: 0 }, { f: tubo(p)(0), k: 0.95, t: 2 });
    for (let k = 1; k < N; k++) for (const o of [0, 0.5]) { const a = p[k]; const b = p[k + 1]; const x = mix(a[0], b[0], o); const y = mix(a[1], b[1], o); const w = a[2]; co2.push({ p: [[x - w * 0.8, y + w * 0.5], [x + w * 0.8, y - w * 0.5]], apaga: true, e: 0.12 + 0.16 * w }); }
    const f = p[N];
    if (cu < 1) co2.push({ p: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [f[0] + Math.sin(k * 0.9 + t * 10) * (3 - k * 0.2) * (1 - cu) * 1.6, f[1] - Math.cos(k * 0.9 + t * 10) * 2.4 * (1 - cu) + 1]), c: true, e: 1.4 });
    else co2.push({ f: roda(f[0], f[1], 2.3, 12, 2), k: 0 }, { f: roda(f[0], f[1], 1.9, 12, 1.6), k: 1, t: 3 }, ...[-1, 0, 1].map((k): VItem => ({ p: [[f[0], f[1] + 1.4], [f[0] + k * 1.1, f[1] + 4.6]], e: 0.6 })));
  }
  // (a mão se fecha na corda: os dedos por cima dela)
  return { g: [{ i: bo, ferve: 3 }, { i: ca, ferve: 2 }, { i: te, ferve: 0 }, { i: lz }, { i: el, ferve: 2 }, { i: co2, ferve: 3 }, { i: ma, ferve: 3 }], dia: 0.2, escuro: 0.12 * (1 - z) };
};

// ══ 15 · A COLHER ══ a festa na rua: a mesa comprida, todos virados uns para os outros. Só ele olha o fim da rua. Fecha um olho; ergue a colher, até ela cobrir a Casa
const FE15 = 1.45; // (corte: de frente)
const VO15 = 2.12; // (corte: por cima do ombro outra vez)
const CO15 = 2.6;
const AB15 = 4.15;
const CX15 = 80;
const CY15 = 16.4;
const casinha = (): VItem[] => {
  const A = [CX15 - 3.9, CY15 - 2.6];
  const B = [CX15 - 0.5, CY15 - 1.5];
  const C = [CX15 + 3.8, CY15 - 2.7];
  const T = [CX15 + 0.4, CY15 - 3.7];
  const d = 6.6;
  const f1 = [A, B, [B[0], B[1] + d + 0.3], [A[0] + 0.1, A[1] + d]];
  const f2 = [B, C, [C[0] - 0.1, C[1] + d], [B[0], B[1] + d + 0.3]];
  const f3 = [A, T, C, B];
  const o: VItem[] = [{ f: f1, k: 0 }, { f: f1, k: 0.5, t: 0 }, { f: f2, k: 0 }, { f: f2, k: 0.16, t: 5 }, { f: f3, k: 0 }, { f: f3, k: 0.85, t: 1 }];
  const em = (f: number[][], u: number, v: number) => [mix(mix(f[0][0], f[1][0], u), mix(f[3][0], f[2][0], u), v), mix(mix(f[0][1], f[1][1], u), mix(f[3][1], f[2][1], u), v)];
  for (const [u, v] of [[0.28, 0.27], [0.72, 0.73]]) o.push({ f: roda(...(em(f1, u, v) as [number, number]), 0.42, 9, 0.58), k: 0 });
  for (const [u, v] of [[0.24, 0.22], [0.5, 0.5], [0.76, 0.78]]) { const p = em(f2, u, v); o.push({ f: roda(p[0], p[1], 0.44, 9, 0.56), k: 0 }, { p: roda(p[0], p[1], 0.44, 9, 0.56), fino: true, t: 1 }); }
  const u = em(f3, 0.5, 0.5);
  o.push({ f: roda(u[0], u[1], 1.05, 12, 0.32), k: 0 }, { p: [...f1, f1[0]] }, { p: [B, C, f2[2], f2[3]] }, { p: [A, T, C] });
  // (a beira da cova, ao pé dela)
  o.push({ p: [[CX15 - 9, CY15 + 5.2], [CX15 - 4, CY15 + 4.3], [CX15 + 4, CY15 + 4.3], [CX15 + 9, CY15 + 5.2]], c: true, t: 5 });
  return o;
};
// a colher de pau: a concha em cima, o cabo para a mão
const colher = (x: number, y: number, s: number, ang: number): VItem[] => {
  const f = roda(x, y, 0.92 * s, 26, 1.22 * s);
  const c = [[x - 0.17 * s, y + 1.05 * s], [x + 0.17 * s, y + 1.05 * s], [x + 0.13 * s, y + 4.6 * s], [x - 0.13 * s, y + 4.6 * s]];
  return vira([{ f: c.map(([a, b]) => [x + (a - x) * 1.8, b]), k: 0 }, { f: roda(x, y, 1.04 * s, 26, 1.34 * s), k: 0 }, { f: c, k: 0.95, t: 1 }, { f, k: 0.95, t: 1 }, { p: f, e: 0.12 * s }, { p: roda(x, y - 0.03 * s, 0.7 * s, 24, 0.98 * s), apaga: true, e: 0.09 * s }, { p: roda(x, y, 0.62 * s, 24, 0.9 * s).slice(13, 22), apaga: true, fino: true }, { p: [[x - 0.02 * s, y + 1.3 * s], [x, y + 4.4 * s]], apaga: true, fino: true }], ang, x, y);
};
// a mesa comprida e quem come
const banquete = (t: number, so: 'longe' | 'tudo'): VItem[] => {
  const o: VItem[] = [];
  const P = (u: number, v: number): number[] => { const w = 1 / mix(1, 0.24, u); const k = 1 / w; void w; const y = mix(61, 25.4, 1 - (k - 0.24) / 0.76 === 1 ? 1 : 1 - (k - 0.24) / 0.76); return [CX15 + 1.5 + v * 27 * k, y, k]; };
  // [u ao longo da mesa, o lado, a roupa, a fase, o gesto]
  const G: [number, 1 | -1, Roupa, number, number][] = [[0.93, -1, POVO[1], 0, 0], [0.93, 1, POVO[2], 2, 1], [0.8, -1, POVO[0], 1, 2], [0.8, 1, POVO[3], 3, 0], [0.64, -1, VIZINHO, 2.2, 1], [0.64, 1, POVO[2], 0.6, 2], [0.44, -1, POVO[2], 4, 0], [0.44, 1, { ...POVO[1], barba: false }, 5, 1], [0.17, 1, POVO[0], 1.4, 2]];
  for (const [u, l, r, f, m] of G) {
    const [x, y, k] = P(u, l * 1.28);
    const h = 47 * k;
    const s = Math.sin(t * 2.6 + f);
    const bebe = m === 1 ? cl(Math.sin(t * 1.5 + f) * 2.4 - 0.7) : 0;
    const d = -l as 1 | -1;
    const maos: number[][] = [];
    const br: [number, number] = m === 2 ? [d * (62 + 12 * s), d * (118 + 22 * s)] : m === 1 ? [d * mix(36, 44, bebe), d * mix(84, 152, bebe)] : [d * (40 + 6 * s), d * (92 + 26 * Math.max(0, s))];
    { const bq = [[x - d * 0.13 * h, y + 0.05 * h], [x + d * 0.1 * h, y + 0.05 * h], [x + d * 0.1 * h, y + 0.1 * h], [x - d * 0.13 * h, y + 0.1 * h]]; o.push({ f: bq, k: 0 }, { f: bq, k: 0.5 }, { p: [...bq, bq[0]] }, { p: [[x, y + 0.1 * h], [x, y + 0.3 * h]], e: 0.03 * h }); }
    o.push(...noQuadril(x, y + 0.02 * h, h, { le: [d * 78, d * 4], ld: [d * 70, d * -4], be: l < 0 ? [d * 26, d * 78] : br, bd: l < 0 ? br : [d * 26, d * 78], inc: d * (4 + 2 * s - 8 * bebe), cab: d * (3 * s - 12 * bebe) }, { ...r, rosto: d, ri: m === 1 ? 0.3 : 0.5 + 0.5 * cl(s), vento: 0.6 * sopro(t, x) }, maos));
    if (m === 1) { const p = maos[l < 0 ? 1 : 0]; if (p) o.push({ f: [[p[0] - 1.6 * k, p[1] - 2.6 * k], [p[0] + 1.6 * k, p[1] - 2.6 * k], [p[0] + 1.2 * k, p[1] + 1 * k], [p[0] - 1.2 * k, p[1] + 1 * k]], k: 0 }, { f: [[p[0] - 1.3 * k, p[1] - 2.3 * k], [p[0] + 1.3 * k, p[1] - 2.3 * k], [p[0] + 1 * k, p[1] + 0.8 * k], [p[0] - 1 * k, p[1] + 0.8 * k]], k: 0.95 }); }
  }
  // a mesa
  const f = [P(0, -1), P(0, 1), P(1, 1), P(1, -1)].map(([a, b]) => [a, b]);
  o.push({ f, k: 0 }, { f, k: 0.5, t: 0 }, { p: [f[1], f[2], f[3], f[0]], e: 0.8 });
  for (const v of [-0.9, 0.9]) o.push({ p: Array.from({ length: 49 }, (_, k) => { const [a, b, c] = P(k / 48, v + (k % 2 ? 0.05 : -0.05)); void c; return [a, b]; }), apaga: true, fino: true });
  const T: [number, number, number][] = [[0.95, 0, 1], [0.88, -0.5, 0], [0.88, 0.5, 0], [0.78, 0.1, 2], [0.72, -0.55, 0], [0.7, 0.55, 0], [0.58, 0, 1], [0.53, -0.56, 0], [0.5, 0.58, 0], [0.36, 0.1, 2], [0.3, 0.55, 0], [0.26, -0.5, 1], [0.12, 0.35, 3]];
  for (const [u, v, q] of T) {
    const [x, y, k] = P(u, v);
    if (q === 2) o.push(...jarro(x, y, 10 * k));
    else if (q === 1) { o.push({ f: roda(x, y - 1.2 * k, 5 * k, 14, 2.6 * k), k: 0 }, { f: roda(x, y - 1.2 * k, 4.3 * k, 14, 2 * k), k: 0.9 }, ...[-1, 0, 1].map((n): VItem => ({ p: [[x + (n * 1.8 - 0.6) * k, y - 2.4 * k], [x + (n * 1.8 + 0.6) * k, y - 0.2 * k]], apaga: true, e: 0.5 * k }))); }
    else { const b = [[x - 4 * k, y - 2.2 * k], [x + 4 * k, y - 2.2 * k], [x + 2.2 * k, y + 1 * k], [x - 2.2 * k, y + 1 * k]]; o.push({ f: roda(x, y + 0.6 * k, 4.6 * k, 12, 1.4 * k), k: 0 }, { f: b, k: 0.95 }, { f: roda(x, y - 2.2 * k, 4 * k, 14, 1.1 * k), k: 0 }, { p: roda(x, y - 2.2 * k, 4 * k, 14, 1.1 * k), e: 0.5 * k + 0.1 }); if (k > 0.4) o.push({ p: [0, 1, 2, 3, 4].map((n) => [x + Math.sin(n * 1.3 - t * 3 + u * 9) * 0.9 * k, y - (4 + n * 2.6) * k]), c: true, fino: true, t: 5 }); }
  }
  void so;
  return o;
};
// os panos de festa, de uma casa à outra, por cima da rua
const panos = (t: number): VItem[] => {
  const o: VItem[] = [];
  for (const [y0, y1, n, s] of [[-3, -5, 13, 3.4], [6, 4.5, 15, 1.9]] as const) { const at = (u: number) => [mix(-6, 126, u), mix(y0, y1, u) + 7 * 4 * u * (1 - u) * (s / 3.4)]; o.push({ p: Array.from({ length: 13 }, (_, k) => at(k / 12)), c: true, t: s > 3 ? 1 : 5 }); for (let k = 0; k < n; k++) { const [x, y] = at((k + 0.5) / n); const b = 0.5 * Math.sin(t * 3.4 + k * 1.1) * s * 0.4; const f = [[x - 0.6 * s, y], [x + 0.6 * s, y], [x + b, y + 1.5 * s]]; o.push({ f, k: 0 }, { f, k: k % 2 ? 0.75 : 0.35, t: s > 3 ? 1 : 5 }, { p: [...f, f[0]], fino: true, t: s > 3 ? undefined : 5 }); } }
  return o;
};
const naFesta = (t: number): VCena => {
  const c = cidadeDia(t + 26, { p: [-1.6, 3.1, 4], yaw: -11.5, pitch: -3.2, f: 74 }, { so: true, semMesa: true, semVaral: true, casa: casinha, ceu: ceuDia(t + 66, { sol: [104, 1, 3.2] }) }).cena;
  const segue = t >= VO15;
  const alto = segue ? suave((t - VO15 + 0.12) / (CO15 - VO15 - 0.02)) * (1 - suave((t - AB15) / 0.6)) : 0;
  const RC = 11.4;
  const X = 34;
  const Y = 21 + 0.25 * Math.sin(t * 1.7);
  const SM = 6.8;
  // (antes: come; a colher na tigela, ali embaixo; ao fim, volta)
  const kx = mix(75 + 1.2 * Math.sin(t * 2.4), CX15, alto);
  const ky = mix(47 + 0.8 * Math.sin(t * 2.4), CY15 - 0.1, alto) + (alto > 0.98 ? 0.12 * Math.sin(t * 5) : 0);
  const ag = mix(-24, 0, alto);
  const SC = 5.1;
  const ar = (ag * Math.PI) / 180;
  const cabo = 3.3 * SC;
  const mx0 = kx - Math.sin(ar) * cabo;
  const my0 = ky + Math.cos(ar) * cabo;
  const M = junta(gz(mix(22, 26, alto)), junta(gx(-6), gy(0)));
  const [mx, my] = poeEm(mx0, my0, SM, M, [-0.1, 0.12, 0.2]);
  const [px, py] = ondeFica(mx, my, SM, M, [0, -1.12, 0]);
  const om = [X + 1.75 * RC, Y + 2.45 * RC];
  const co = [mix(80, 82, alto), mix(70, 57, alto)];
  const pano = [tubo([[om[0] - 3, om[1] + 1, 6.2], [mix(om[0], co[0], 0.5), mix(om[1], co[1], 0.5) + 0.6, 5.2], [co[0], co[1], 4]]), tubo([[co[0], co[1], 4], [mix(co[0], px, 0.16), mix(co[1], py, 0.16), 3.6]])];
  const pele = [tubo([[co[0], co[1], 2.9], [mix(co[0], px, 0.45), mix(co[1], py, 0.45), 2.3], [px, py, 0.21 * SM]])];
  const olha = de(t, 0.35, 0.95);
  const el = costas(X, Y, RC, { cab: segue ? 7 : mix(-9, 6, olha), cabelo: 'curto', bordado: 1, vento: 0.14 + 0.07 * Math.sin(t * 1.8), t, faixa: true, pano, pele, cheio: 0.62 });
  const ma = maoViva(mx, my, SM, { m: M, dedos: PUNHO, pol: [[0.5, -0.4, 0.3], [0.42, -0.05, 0.42], [0.1, 0.1, 0.44]], manga: 0 });
  c.g.push({ i: panos(t), ferve: 2 }, { i: banquete(t, 'tudo'), ferve: 2 }, { i: el, ferve: 2 }, { i: colher(kx, ky, SC, ag), ferve: 3 }, { i: ma, ferve: 3 });
  return c;
};
const umOlho15 = (t: number): VCena => {
  const c = cidadeDia(t + 26, { p: [-1.5, 2.2, 9], yaw: -9, pitch: 5, f: 62 }, { semMesa: true, semVaral: true, casa: () => [], ceu: [...nuvens(t + 20)] }).cena;
  for (const g of c.g) g.i = g.i.map((q) => (q.t === undefined || q.t < 4 ? { ...q, t: 5 } : q));
  const s = t - FE15;
  const fe = s > 0.26;
  const er = suave((s - 0.1) / 0.5);
  const SM = 6.4;
  const kx = mix(87, 85, er);
  const ky = mix(33, 12, er);
  const M = junta(gz(-16), junta(gx(-4), gy(180)));
  const [mx, my] = poeEm(kx, ky + 3.1 * 4.6, SM, M, [0.1, 0.12, 0.2]);
  const pu = ondeFica(mx, my, SM, M, [0, -1.15, 0]);
  // (os vizinhos de mesa, dos dois lados, virados para fora: conversam)
  const la = [...figura(18, 78, 66, { ...EM_PE, be: [-46, -100 - 10 * Math.sin(t * 6)], bd: [14, 6], inc: -4, cab: 4 * Math.sin(t * 5) }, { ...POVO[2], rosto: -1, ri: 0.8, vento: sopro(t, 18) }), ...figura(109, 78, 68, { ...EM_PE, bd: [40, 110 + 14 * Math.sin(t * 5)], be: [-14, -6], inc: 4, cab: -3 + 4 * Math.sin(t * 6) }, { ...POVO[1], rosto: 1, ri: 0.7, vento: sopro(t, 100) })];
  const f = figura(60, 118, 122, { ...EM_PE, bd: [14, 8], inc: 1.5, cab: 7 * de(s, 0.15, 0.4) }, { ...HOMEM, rosto: 0, vento: sopro(t, 54), semMaoE: true, pegaE: [34, 96, 1], pegaD: [pu[0], pu[1], -1], ...(fe ? { pisca1: 1 as const } : {}) });
  c.g.push({ i: panos(t), ferve: 2 }, { i: la, ferve: 3 }, { i: f, ferve: 2 }, { i: colher(kx, ky, 4.6, 3), ferve: 3 }, { i: maoViva(mx, my, SM, { m: M, dedos: PUNHO, pol: [[0.5, -0.4, 0.3], [0.42, -0.05, 0.42], [0.1, 0.1, 0.44]], manga: 0 }), ferve: 3 });
  return c;
};
export const aColher = (t: number): VCena => (t >= FE15 && t < VO15 ? umOlho15(t) : naFesta(t));

// ══ 16 · A BOCA ══ da mesa até a Casa: pela rua, por cima dos telhados e da beira da cova, até a boca do UM, aberta. O preto dela é a tela
export const oPreto = (t: number): VCena => {
  const u = suave(cl(t / 2.8));
  const K: [number, V3, V3][] = [[0, [-1.6, 3.1, 4], [6, 8, 142]], [0.28, [0, 14, 34], [14, 14, 142]], [0.62, [10, 60, 92], [19, 30, 142]], [0.86, [17, 72, 131], [19, 41, 142]], [1, [18.9, 43.2, 141.4], [19, 41, 142]]];
  let k = 1;
  while (k < K.length - 1 && u > K[k][0]) k++;
  const w = suave((u - K[k - 1][0]) / (K[k][0] - K[k - 1][0])) * 0.4 + 0.6 * cl((u - K[k - 1][0]) / (K[k][0] - K[k - 1][0]));
  const m = (a: V3, b: V3): V3 => [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)];
  const cam = mira(m(K[k - 1][1], K[k][1]), m(K[k - 1][2], K[k][2]), 62);
  const c = cidadeDia(t + 40, cam, { so: true, semMesa: true, semVaral: true, casa: (R) => [...covaPerto(R, 1), ...casaTomba(R, 0)], ceu: ceuDia(t + 70, { sol: [104, 1, 3.2] }) }).cena;
  c.escuro = de(t, 2.7, 3.1);
  c.dia = (c.dia ?? 1) * (1 - de(t, 1.7, 2.8)); // (o papel do dia escurece com a boca: no fim é preto)
  return c;
};
void rnd;
