// A 2ª HISTÓRIA DO CONTADOR, «NOITE EM CLARO»: a espera (11), a manhã (12), a boca cheia de cabeças (13), a colher (15) e a volta ao preto (16)
import { hash, rnd } from '../../scene/chalkdraw';
import { Risco } from './cidadeviva';
import { ALTO, ceuDia, cidadeDia, jarro, MEIO, mira, noQuadril, passaros, POVO, sol, sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { costas, type Forma, tubo, uniao } from './gente';
import { acima, comFaixaNoPulso, corda, FILHA, HOMEM, poeira, vira, VIZINHO } from './noitefeita';
import { casaTomba, covaPerto, daBeira, emVolta, linha, noAnel } from './noitefeita2';
import { massa } from './pecasvivas';
import { cl, de, EM_PE, figura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;
type V3 = [number, number, number];

// ══ AS MÃOS DELE, de perto ══ na mesma massa do antebraço: uma forma só, do ombro à ponta dos dedos, sem emenda
// aberta: `b` = o pulso; `ang` = para onde aponta (graus, 0 = para cima); `c` = do pulso à ponta dos dedos; `l` = o lado do polegar
const palma = (b: number[], ang: number, c: number, l: 1 | -1): { f: Forma[]; r: VItem[] } => {
  const a = (ang * Math.PI) / 180;
  const at = (p: number, q: number): number[] => [b[0] + (p * l * Math.cos(a) + q * Math.sin(a)) * c, b[1] + (p * l * Math.sin(a) - q * Math.cos(a)) * c];
  const f: Forma[] = [tubo([[...b, 0.17 * c], [...at(0, 0.2), 0.225 * c], [...at(0.01, 0.42), 0.235 * c]])];
  for (const [p, q, d] of [[-0.19, 0.84, -0.46], [-0.065, 0.98, -0.16], [0.065, 1, 0.15], [0.19, 0.9, 0.43]]) f.push(tubo([[...at(p, 0.44), 0.07 * c], [...at(mix(p, d, 0.55), 0.7), 0.06 * c], [...at(d, q - 0.05), 0.046 * c]]));
  f.push(tubo([[...at(0.12, 0.14), 0.1 * c], [...at(0.36, 0.32), 0.074 * c], [...at(0.55, 0.45), 0.055 * c]]));
  return { f, r: [-0.12, 0, 0.12].map((p): VItem => ({ p: [at(p, 0.5), at(p * 1.15, 0.62)], apaga: true, fino: true })) };
};
// fechada em volta de um cabo ou de uma corda: `c` = o meio dela, `R` = meia altura do punho, `ang` = a inclinação do cabo, `l` = para que lado os dedos dão a volta
const punho = (b: number[], c: number[], R: number, ang: number, l: 1 | -1): { f: Forma[]; r: VItem[] } => {
  const a = (ang * Math.PI) / 180;
  const at = (p: number, q: number): number[] => [c[0] + (p * l * Math.cos(a) + q * Math.sin(a)) * R, c[1] + (p * l * Math.sin(a) - q * Math.cos(a)) * R];
  const f: Forma[] = [tubo([[...b, 0.52 * R], [...at(-0.35, -0.25), 0.66 * R], [...at(-0.3, 0.3), 0.62 * R]])];
  const qs = [0.68, 0.24, -0.2, -0.62];
  qs.forEach((q, n) => f.push(tubo([[...at(-0.45, q), 0.27 * R], [...at(0.45, q), 0.27 * R], [...at(0.8 - 0.05 * n, q - 0.03), 0.22 * R]])));
  const r: VItem[] = [0.46, 0.02, -0.41].map((q): VItem => ({ p: [at(-0.3, q + 0.04), at(0.3, q), at(0.98, q - 0.02)], c: true, apaga: true, e: 0.12 * R }));
  r.push({ p: [at(-0.62, 0.62), at(-0.5, 0.2), at(-0.2, -0.05)], c: true, apaga: true, fino: true });
  return { f, r };
};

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
  const fi = comFaixaNoPulso(62, 46.5, 21, { ...EM_PE, be: [-12, 4], bd: [15, 6], cab: 1.5 * Math.sin(t * 0.8) }, { ...FILHA, cabeca: 1.2, rosto: 2, vento: 0.1 + 0.6 * sopro(t, 62) }, t);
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
  ge.push(...comFaixaNoPulso(103, 57 - 0.8 * pu * Math.abs(Math.sin(t * 7)), 21.5, { ...EM_PE, be: [mix(-12, -62, pu), mix(0, -140 + 14 * Math.sin(t * 9), pu)], bd: [mix(13, 18, pu), 8], cab: -6 }, { ...FILHA, cabeca: 1.32, rosto: 2, vento: 0.1 + 0.5 * sopro(t, 100) }, t));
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
const VIZ13 = 5; // (o vizinho: é ele quem solta a corda)
const QUEM: { g: number; t0: number; r: Roupa; h?: number; d?: number; be: [number, number]; bd: [number, number]; acena?: boolean; gi?: number }[] = [
  { g: 114, t0: 1.8, r: { ...FILHA, ri: 0.9 }, h: 0.92, d: 0.04, be: [-26, -20], bd: [30, 20] },
  { g: 158, t0: 2.4, r: { ...POVO[0], ri: 0.6 }, be: [-30, 0], bd: [34, 6] },
  { g: 200, t0: 2.55, r: { ...POVO[1], ri: 0.9 }, be: [-24, -8], bd: [30, -10], acena: true },
  { g: 234, t0: 2.7, r: { ...POVO[2], ri: 0.5 }, be: [-34, 10], bd: [30, -10] },
  { g: 50, t0: 2.84, r: { ...POVO[2], cabelo: 'coque', ri: 0.5 }, be: [-34, 10], bd: [34, -10] },
  { g: 346, t0: 2.1, r: { ...VIZINHO, ri: 0.4 }, h: 1.42, d: -0.03, be: [-24, -8], bd: [22, 8], gi: -60 },
  { g: 270, t0: 2.95, r: { ...POVO[3], ri: 0.6 }, be: [-24, -8], bd: [22, 8] },
];
export const asCabecas = (t: number): VCena => {
  const z = suave((t - 1.45) / 1.25);
  const CX = mix(64, 65, z);
  const CY = mix(15, 19, z);
  const RB = mix(4.7, 18.4, z);
  const TE = RB * 2.05; // (meio lado do teto)
  const bo: VItem[] = [];
  const nR = (r: number, n = 40) => roda(CX, CY, r, n);
  bo.push({ f: nR(RB), k: 0 }, { f: nR(RB), k: 0.86, t: 1 });
  for (let k = 0; k < 3; k++) { const x = CX - RB * 0.6 + (((k * 0.45 + t * 0.03) % 1.2) * RB); const y = CY - RB * (0.35 - k * 0.32); bo.push({ p: [0, 1, 2, 3, 4].map((n) => [x + n * RB * 0.13, y - Math.sin((n / 4) * Math.PI) * RB * 0.07]), c: true, apaga: true, fino: true }); }
  // ── a corda ── das mãos do vizinho, por cima da luz, até perto de nós: grossa, trançada; desenrola, balança, e chega
  const cu = 1 - (1 - cl((t - 3.6) / 1.15)) ** 1.8;
  const seg = de(t, 5.25, 5.5); // (ele a segura: para de balançar)
  const bal = 3.4 * Math.sin((t - 3.6) * 3.1) * (1 - 0.88 * seg);
  const BZ = [[CX + RB * 0.52, CY - RB * 0.86], [CX - 2, CY - 1], [63.5, 36], [68, 57]];
  const cd = (u: number): number[] => { const v = 1 - u; const q = [0, 1].map((k) => v * v * v * BZ[0][k] + 3 * v * v * u * BZ[1][k] + 3 * v * u * u * BZ[2][k] + u * u * u * BZ[3][k]); return [q[0] + bal * u * u, q[1], mix(0.9, 2.5, u ** 1.25)]; };
  const PG = cd(0.79); // (onde ele a pega)
  const QG = cd(0.73);
  const aG = (Math.atan2(QG[0] - PG[0], PG[1] - QG[1]) * 180) / Math.PI;
  // ── as cabeças ── debruçadas para dentro, contra a luz: os pés para fora, a testa para o meio
  const ca: VItem[] = [];
  const vz: VItem[] = []; // (as mãos do vizinho, por cima da corda)
  const H = RB * 1.95;
  QUEM.forEach(({ g, t0, r, h, d, be, bd, acena, gi }, n) => {
    const u = 1 - (1 - cl((t - t0) / 0.3)) ** 2;
    if (u <= 0) return;
    const hh = H * (h ?? 1);
    const a = (g * Math.PI) / 180;
    const b = Math.sin(t * 3 + n * 2);
    const dist = RB * mix(1.5, 0.63 + (d ?? 0) + 0.03 * b, u); // (o meio da cabeça)
    const hx = CX + Math.cos(a) * dist;
    const hy = CY + Math.sin(a) * dist;
    const cr = !!r.crianca;
    const ace = acena ? de(t, t0 + 0.35, t0 + 0.6) : 0;
    const on = 24 * Math.sin(t * 9);
    const pose: Pose = { ...EM_PE, be, bd: acena ? [mix(bd[0], 118 + 0.4 * on, ace), mix(bd[1], 152 + on, ace)] : bd, cab: 4 * b, inc: 0 };
    const pe = hy + hh * (cr ? 0.905 : 0.925);
    const f0 = n === 0 ? comFaixaNoPulso(hx, pe, hh, pose, { ...r, rosto: 0, vento: 0.2 * b }, t) : figura(hx, pe, hh, pose, { ...r, rosto: 0, vento: 0.2 * b, cheio: 0.3, ...(acena ? { aberta: true } : {}) });
    // (contra a luz: um tom abaixo)
    const f = f0.map((q) => (q.t === 3 || ('p' in q && q.apaga) ? q : 'f' in q && q.k > 0.7 ? { ...q, k: n === VIZ13 ? 0.95 : 0.84, t: n === VIZ13 ? 1 : 0 } : { ...q, t: q.t === undefined || q.t < 4 ? 5 : q.t }));
    ca.push(...vira(f, gi ?? g - 90, hx, hy));
    if (n === VIZ13 && t > 3.3) {
      // (os dois braços dele, um de cada lado da cabeça, da beira até a corda: braço e mão numa forma só; e vai soltando, mão ante mão)
      const vem = de(t, 3.3, 3.58);
      const da = t < 4.75 ? 0.035 * Math.sin((t - 3.6) * 11) : 0;
      for (const [v, sx, sy] of [[0.1 + da, 11, -2.6], [0.3 - da, 5.6, 9.4]]) {
        const q = cd(v);
        const q2 = cd(v + 0.02);
        const o = [hx + sx, hy + sy];
        const c = [mix(o[0], q[0], mix(0.35, 1, vem)), mix(o[1], q[1], mix(0.35, 1, vem))];
        const dl = Math.hypot(o[0] - c[0], o[1] - c[1]) || 1;
        const m = punho([c[0] + ((o[0] - c[0]) / dl) * 2.1, c[1] + ((o[1] - c[1]) / dl) * 2.1], c, 1.85, (Math.atan2(q[0] - q2[0], q2[1] - q[1]) * 180) / Math.PI, -1);
        vz.push(...uniao([tubo([[o[0], o[1], 1.5], [mix(o[0], c[0], 0.4), mix(o[1], c[1], 0.4), 1.4], [c[0] + ((o[0] - c[0]) / dl) * 1.8, c[1] + ((o[1] - c[1]) / dl) * 1.8, 0.95]]), ...m.f], { k: 0.95, e: 0.32, halo: 0.5 }), ...m.r);
      }
    }
  });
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
  const S = z < 0.6 ? [1, 1.28, 1.66, 2.2, 3, 4.4, 6.4, 9.6] : [1, 1.28, 1.66, 2.2, 3, 4.4];
  for (let w = 0; w < 4; w++) {
    for (let k = 0; k < S.length - 1; k++) {
      const a = Q(S[k]);
      const b = Q(S[k + 1]);
      const at = (p: number[][], u: number) => [mix(p[w][0], p[(w + 1) % 4][0], u), mix(p[w][1], p[(w + 1) % 4][1], u)];
      const f = [at(a, 0), at(a, 1), at(b, 1), at(b, 0)];
      const l = [0.1, 0.13, 0.2, 0.15][w] * Math.max(0.35, 1 - k * 0.12);
      te.push({ f, k: 0 }, { f, k: l, t: 5 }, { p: [at(a, 0), at(a, 1)], fino: k > 0, e: 0.5, t: k ? 5 : 1 });
      for (let m = 0; m < 5; m++) { const u = (m + (k % 2) * 0.5 + 0.25) / 5; if (u < 1) te.push({ p: [at(a, u), at(b, u)], fino: true, t: 5 }); }
    }
    te.push({ p: [Q(1)[w], Q(S[S.length - 1])[w]], e: 0.5, t: 5 });
  }
  // a luz que desce, e o pó dentro dela
  const lz: VItem[] = [{ f: [[CX - RB, CY + 2], [CX + RB, CY + 2], [CX + RB * 1.6 + 10, 64], [CX - RB * 1.6 - 14, 64]], k: 0.1, t: 1, v: true }];
  for (let k = 0; k < 34; k++) { const u = (hash(k, 1) + t * (0.05 + 0.06 * hash(k, 2))) % 1; const r = RB * (0.9 + 1.2 * u) * (hash(k, 3) * 2 - 1); lz.push({ dot: [CX + r + Math.sin(t + k), CY + u * 50, 0.14 + 0.24 * u], t: 1 }); }
  // ── ele ── a cabeça e os ombros, embaixo; o braço que sobe, a mão entre os olhos e a luz
  const RC = 9.6;
  const X = 33;
  const Y = 41 + 2.4 * z + 0.2 * Math.sin(t * 1.7);
  const tapa = suave(t / 0.45) * (1 - suave((t - 1.35) / 0.75));
  const pega = suave((t - 4.75) / 0.6);
  // ── o braço ── do ombro que aparece à ponta dos dedos, uma massa só; a mão inteira tem menos da metade da cabeça
  const CM = 8.4; // (do pulso à ponta dos dedos; a cabeça tem 19)
  const om = [X + 1.75 * RC, Y + 2.5 * RC];
  const fecha = pega > 0.9;
  const pA = [mix(74, CX + 1.6 + 0.4 * Math.sin(t * 6), tapa), mix(78, CY + 5 + 0.3 * Math.sin(t * 5), tapa)];
  const pP = [PG[0] + 3.6, PG[1] + 4.2];
  const pu = [mix(pA[0], pP[0], pega), mix(pA[1], pP[1], pega)];
  const co = [mix(mix(80, 72, tapa), 80, pega), mix(mix(88, 44, tapa), 60, pega)];
  const mo = fecha ? punho(pu, PG, 3.1, aG, -1) : palma(pu, mix(mix(10, -7, tapa), -24, pega), CM, 1);
  const pano = [tubo([[om[0] - 3, om[1] + 1, 4.6], [mix(om[0], co[0], 0.4), mix(om[1], co[1], 0.4) + 0.4, 3.7], [mix(om[0], co[0], 0.62), mix(om[1], co[1], 0.62) + 0.3, 3.2]])];
  const pele: Forma[] = [tubo([[mix(om[0], co[0], 0.4), mix(om[1], co[1], 0.4), 2.2], [mix(om[0], co[0], 0.75), mix(om[1], co[1], 0.75), 2.15], [co[0], co[1], 1.85], [mix(co[0], pu[0], 0.3), mix(co[1], pu[1], 0.3), 1.95], [pu[0], pu[1], 1.25]]), ...mo.f];
  const el = costas(X, Y, RC, { cab: mix(5, 9, z) + 1.2 * Math.sin(t * 1.1), cabelo: 'curto', bordado: 1, vento: 0.05, t, pano, pele, cheio: 0.62 });
  const visivel = Math.max(tapa, pega) > 0.02;
  // ── o desenho da corda ──
  const co2: VItem[] = [];
  const co3: VItem[] = []; // (a ponta de baixo, depois da mão)
  const co4: VItem[] = []; // (o trecho que já passou da boca, por cima da beira)
  if (t > 3.6) {
    const N = 40;
    const p: number[][] = [];
    for (let k = 0; k <= N; k++) {
      const u = (k / N) * cu;
      const q = cd(u);
      // (o que ainda não se esticou vem em voltas, que se abrem)
      const lz2 = (1 - cu) ** 0.7 * cl((k / N - 0.35) / 0.65);
      const f = (k / N) * 17 - t * 7;
      p.push([q[0] + 5.4 * lz2 * Math.sin(f), q[1] + 3.6 * lz2 * Math.cos(f), q[2]]);
    }
    const fora = p.filter((_, k) => (k / N) * cu > 0.42);
    if (!fecha) { co2.push(...corda(p, true)); if (fora.length > 7) co4.push(...corda(fora, true, 0.2, false, 3)); }
    else {
      // (a mão dá a volta nela: a corda entra por cima do punho e sai por baixo)
      const a = p.filter((_, k) => k / N < 0.735);
      const b = p.filter((_, k) => k / N > 0.845);
      co2.push(...corda(a, false));
      co4.push(...corda(a.filter((_, k) => k / N > 0.42), false, 0.2, false, 3));
      co3.push(...corda(b, true));
    }
  }
  return { g: [{ i: bo, ferve: 3 }, { i: ca, ferve: 2 }, { i: co2, ferve: 3 }, { i: vz, ferve: 2 }, { i: te, ferve: 0 }, { i: lz }, { i: co4, ferve: 3 }, { i: [...el, ...(visivel ? mo.r : [])], ferve: 2 }, { i: co3, ferve: 3 }], dia: 0.2, escuro: 0.12 * (1 - z) };
};

// ══ 15 · A COLHER ══ a festa na rua: a mesa comprida, todos virados uns para os outros. Só ele olha o fim da rua. Fecha um olho; ergue a colher, até ela cobrir a Casa
const FE15 = 1.45; // (corte: de frente)
const VO15 = 2.12; // (corte: por cima do ombro outra vez)
const CO15 = 2.6;
const AB15 = 4.15;
const CX15 = 80;
const CY15 = 16.4;
const casinha = (): VItem[] => {
  const A = [CX15 - 3.2, CY15 - 2.2];
  const B = [CX15 - 0.4, CY15 - 1.3];
  const C = [CX15 + 3.1, CY15 - 2.3];
  const T = [CX15 + 0.3, CY15 - 3.2];
  const d = 5.5;
  const f1 = [A, B, [B[0], B[1] + d + 0.3], [A[0] + 0.1, A[1] + d]];
  const f2 = [B, C, [C[0] - 0.1, C[1] + d], [B[0], B[1] + d + 0.3]];
  const f3 = [A, T, C, B];
  const o: VItem[] = [{ f: f1, k: 0 }, { f: f1, k: 0.5, t: 0 }, { f: f2, k: 0 }, { f: f2, k: 0.16, t: 5 }, { f: f3, k: 0 }, { f: f3, k: 0.85, t: 1 }];
  const em = (f: number[][], u: number, v: number) => [mix(mix(f[0][0], f[1][0], u), mix(f[3][0], f[2][0], u), v), mix(mix(f[0][1], f[1][1], u), mix(f[3][1], f[2][1], u), v)];
  for (const [u, v] of [[0.28, 0.27], [0.72, 0.73]]) o.push({ f: roda(...(em(f1, u, v) as [number, number]), 0.36, 9, 0.48), k: 0 });
  for (const [u, v] of [[0.24, 0.22], [0.5, 0.5], [0.76, 0.78]]) { const p = em(f2, u, v); o.push({ f: roda(p[0], p[1], 0.37, 9, 0.47), k: 0 }, { p: roda(p[0], p[1], 0.37, 9, 0.47), fino: true, t: 1 }); }
  const u = em(f3, 0.5, 0.5);
  o.push({ f: roda(u[0], u[1], 0.85, 12, 0.27), k: 0 }, { p: [...f1, f1[0]] }, { p: [B, C, f2[2], f2[3]] }, { p: [A, T, C] });
  // (a beira da cova, ao pé dela)
  o.push({ p: [[CX15 - 9, CY15 + 4.6], [CX15 - 4, CY15 + 3.8], [CX15 + 4, CY15 + 3.8], [CX15 + 9, CY15 + 4.6]], c: true, t: 5 });
  return o;
};
// a colher de pau: a concha em cima, o cabo para a mão. (`c0`, `c1` = o trecho do cabo que o punho esconde, contado da concha)
const colher = (x: number, y: number, s: number, ang: number, c0: number, c1: number, fim = 5.4): VItem[] => {
  // (a concha: um ovo que afina para o cabo, FUNDA: a beira clara, a sombra dentro, mais escura de um lado)
  const ovo = (k: number, dx = 0, dy = 0): number[][] => Array.from({ length: 29 }, (_, n) => { const a = (n / 28) * TAU; const b = -Math.cos(a); return [x + dx + Math.sin(a) * 0.88 * s * k * (1 - 0.2 * b - 0.07 * b * b), y + dy + b * 1.12 * s * k + (b > 0 ? 0.12 * s * k * b ** 3 : 0)]; });
  const cabo = (a: number, b: number): VItem[] => { if (b <= a) return []; const w = (q: number) => (0.085 + 0.055 * cl((q - fim + 1.1) / 1.1) + 0.05 * cl((1.6 - q) / 0.6)) * s; const c = [[x - w(a), y + a * s], [x + w(a), y + a * s], [x + w(b), y + b * s], [x, y + (b + 0.07) * s], [x - w(b), y + b * s]]; return [{ f: c.map(([p, q]) => [x + (p - x) * 2.4, q]), k: 0 }, { f: c, k: 1, t: 3 }]; };
  const bo = ovo(1);
  const de1 = ovo(0.76, 0, -0.02 * s);
  return vira([...cabo(1.05, c0), ...cabo(c1, fim), { f: ovo(1.13), k: 0 }, { f: bo, k: 1, t: 3 }, { f: de1, k: 0 }, { f: de1, k: 0.34, t: 5 }, { f: ovo(0.5, 0.16 * s, 0.24 * s), k: 0.75, t: 1 }, { p: de1.slice(15, 28), c: true, apaga: true, e: 0.13 * s }, { p: bo, e: 0.1 * s, t: 3 }], ang, x, y);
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
  // antes do corte ele COME: a concha na sopa, sai com um pingo, a caminho da boca, e para no ar. Depois, a colher em pé, à frente do olho
  const TX = 71; // (a tigela dele)
  const TY = 38.5;
  const sai = suave((t - 0.3) / 0.5);
  const SC = 4;
  const kx = segue ? mix(76, CX15, alto) : TX - 1 - 1.5 * sai;
  const ky = segue ? mix(44, CY15 - 0.15, alto) + (alto > 0.98 ? 0.1 * Math.sin(t * 5) : 0) : TY - 1.6 - 8 * sai + 0.5 * (1 - sai) * Math.sin(t * 14);
  const ag = segue ? mix(-10, 0, alto) : mix(-152, -118, sai);
  const ar = (ag * Math.PI) / 180;
  const RP = 3.2; // (meia altura do punho: inteiro, menos de um terço da cabeça)
  const CB = 3.9;
  const mc = [kx - Math.sin(ar) * CB * SC, ky + Math.cos(ar) * CB * SC];
  const pu = segue ? [mc[0] + 1.8, mc[1] + 5] : [mc[0] + 3.6, mc[1] + 3.4];
  const mo = punho(pu, mc, RP, segue ? ag : ag + 180, -1);
  const om = [X + 1.75 * RC, Y + 2.45 * RC];
  const co = segue ? [mix(83, 85, alto), mix(72, 58, alto)] : [mix(96, 95, sai), mix(56, 53, sai)];
  const pano = [tubo([[om[0] - 3, om[1] + 1, 5.6], [mix(om[0], co[0], 0.4), mix(om[1], co[1], 0.4) + 0.5, 4.5], [mix(om[0], co[0], 0.66), mix(om[1], co[1], 0.66) + 0.3, 3.9]])];
  const pele: Forma[] = [tubo([[mix(om[0], co[0], 0.4), mix(om[1], co[1], 0.4), 2.7], [mix(om[0], co[0], 0.78), mix(om[1], co[1], 0.78), 2.6], [co[0], co[1], 2.25], [mix(co[0], pu[0], 0.3), mix(co[1], pu[1], 0.3), 2.35], [pu[0], pu[1], 1.55]]), ...mo.f];
  const olha = de(t, 0.35, 0.95);
  const el = costas(X, Y, RC, { cab: segue ? 7 : mix(-9, 6, olha), cabelo: 'curto', bordado: 1, vento: 0.14 + 0.07 * Math.sin(t * 1.8), t, faixa: true, pano, pele, cheio: 0.62 });
  // (a tigela dele: funda, com a sopa, o vapor; a beira de cá tapa a concha enquanto ela está dentro)
  const bt = [[TX - 6.6, TY - 1.5], [TX - 5.4, TY + 2.6], [TX - 2.6, TY + 5], [TX + 2.6, TY + 5], [TX + 5.4, TY + 2.6], [TX + 6.6, TY - 1.5]];
  const meia = Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI; return [TX + Math.cos(a) * 6.6, TY - 1.5 + Math.sin(a) * 1.9]; });
  const casco = [...meia, ...bt.slice(1, 5)];
  const pan: VItem[] = [{ f: casco, k: 0 }, { f: casco, k: 0.85, t: 1 }, { p: meia, e: 0.7 }, { p: Array.from({ length: 13 }, (_, k) => [TX - 4.8 + k * 0.8, TY + 2.4 + 0.7 * Math.sin((k / 12) * Math.PI) + (k % 2 ? 0.7 : -0.5)]), apaga: true, e: 0.35 }, { p: bt, c: true, e: 0.6 }];
  const tig: VItem[] = [{ f: roda(TX, TY - 1.5, 7.3, 26, 2.5), k: 0 }, { f: roda(TX, TY - 1.5, 6.3, 26, 1.6), k: 0.24, t: 5 }, { p: roda(TX, TY - 1.5, 6.6, 26, 1.9), e: 0.6 }, ...[0, 1, 2].map((k): VItem => ({ p: [0, 1, 2, 3, 4, 5].map((n) => [TX - 4 + k * 3.6 + Math.sin(n * 1.1 - t * 3 + k * 2) * (0.4 + 0.2 * n), TY - 4 - n * 2.2]), c: true, fino: true, t: 5 })), ...(segue || sai > 0.35 ? pan : [])];
  const frente: VItem[] = segue || sai > 0.35 ? [] : pan;
  // (os pingos que caem da concha)
  if (!segue) for (const t0 of [0.62, 0.95]) { const u = t - t0; const y = ky + 4 + 40 * u * u; if (u > 0 && y < TY - 1) frente.push({ f: [[kx - 0.3, y - 1.6], [kx + 0.75, y], [kx, y + 0.8], [kx - 0.75, y]], k: 1, t: 3 }); }
  c.g.push({ i: panos(t), ferve: 2 }, { i: banquete(t, 'tudo'), ferve: 2 }, { i: tig, ferve: 3 }, { i: [...el, ...mo.r], ferve: 2 }, { i: colher(kx, ky, SC, ag, CB - (0.98 * RP) / SC, CB + (0.92 * RP) / SC), ferve: 3 }, { i: frente, ferve: 3 });
  return c;
};
const umOlho15 = (t: number): VCena => {
  const c = cidadeDia(t + 26, { p: [-1.5, 2.2, 9], yaw: -9, pitch: 5, f: 62 }, { semMesa: true, semVaral: true, casa: () => [], ceu: [...nuvens(t + 20)] }).cena;
  for (const g of c.g) g.i = g.i.map((q) => (q.t === undefined || q.t < 4 ? { ...q, t: 5 } : q));
  const s = t - FE15;
  const fe = s > 0.26;
  const er = suave((s - 0.1) / 0.5);
  // (a colher sobe até a altura do olho aberto; o cotovelo dobrado ao lado do corpo, o antebraço sobe pela frente do peito, a mão pequena em volta do cabo)
  const SC = 2.7;
  const kx = mix(63, 56.6, er);
  const ky = mix(30, 13.7, er);
  const ag = mix(-22, -9, er);
  const ar = (ag * Math.PI) / 180;
  const CB = 4;
  const mc = [kx - Math.sin(ar) * CB * SC, ky + Math.cos(ar) * CB * SC];
  const RP = 2.7; // (o punho inteiro: um terço da cabeça)
  const pu = [mc[0] + 4.2, mc[1] + 2.6];
  const mo = punho(pu, mc, RP, ag, -1);
  // (o braço, da manga ao cotovelo e do cotovelo à ponta dos dedos: uma forma só, por cima do peito)
  const co = [mix(84, 85, er), mix(47, 43, er)];
  const omb = [73.4, 23.5];
  const an15: Forma[] = [tubo([[mix(omb[0], co[0], 0.66), mix(omb[1], co[1], 0.66), 3.2], [mix(omb[0], co[0], 0.85), mix(omb[1], co[1], 0.85), 3], [co[0], co[1], 2.75]]), (d) => roda(co[0], co[1], 2.75 + d, 16), tubo([[co[0], co[1], 2.75], [mix(co[0], pu[0], 0.3), mix(co[1], pu[1], 0.3), 2.85], [mix(co[0], pu[0], 0.7), mix(co[1], pu[1], 0.7), 2.1], [pu[0], pu[1], 1.6]]), ...mo.f];
  const antebraco = uniao(an15, { k: 0.88, e: 0.6, halo: 0.95 });
  // (os vizinhos de mesa, dos dois lados, virados para fora: conversam)
  const la = [...figura(18, 78, 66, { ...EM_PE, be: [-46, -100 - 10 * Math.sin(t * 6)], bd: [14, 6], inc: -4, cab: 4 * Math.sin(t * 5) }, { ...POVO[2], rosto: -1, ri: 0.8, vento: sopro(t, 18) }), ...figura(109, 78, 68, { ...EM_PE, bd: [40, 110 + 14 * Math.sin(t * 5)], be: [-14, -6], inc: 4, cab: -3 + 4 * Math.sin(t * 6) }, { ...POVO[1], rosto: 1, ri: 0.7, vento: sopro(t, 100) })];
  const f = figura(60, 118, 122, { ...EM_PE, bd: [14, 8], inc: 1.5, cab: 7 * de(s, 0.15, 0.4) }, { ...HOMEM, rosto: 0, vento: sopro(t, 54), pegaE: [34, 96, 1], pegaD: [co[0] + 0.4, co[1] + 1.6], cotD: co, maoD: [], ...(fe ? { pisca1: 1 as const } : {}) });
  c.g.push({ i: panos(t), ferve: 2 }, { i: la, ferve: 3 }, { i: [...f, ...antebraco, ...mo.r], ferve: 2 }, { i: colher(kx, ky, SC, ag, CB - (0.98 * RP) / SC, CB + (0.92 * RP) / SC), ferve: 3 });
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
