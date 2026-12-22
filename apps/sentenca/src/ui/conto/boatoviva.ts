// O BOATO, A MÃO QUE PARA E A QUEDA (DESIGN.md §261, §262). A frase passa de boca em boca e cresce a cada boca: CASA; ACENDER CASA; ALGUÉM ACENDER CASA.
// Depois, na mesa de lance, alguém de costas pega o dado; todos esperam; e a mão não joga: devolve o dado à laje, já virado no UM (é o Juiz, mas
// NINGUÉM DIZ quem é: decisão do Pedro, 22/12). E, muito depois (tempoviva.ts), os balões cercam uma pessoa de fora, sozinha, e o chão se abre.
import { rnd } from '../../scene/chalkdraw';
import { cidade3d, type Extra } from './cidadeviva';
import { ceu, nuvens } from './estrelaviva';
import { costas, deCostas, maoDado } from './gente';
import { dado, giro, gz, junta } from './pecasvivas';
import { ERMO, viajante } from './tempoviva';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VBalao, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;
const DANO = { dano: 1, frio: 1 };
const sopro = (t: number, x: number) => 0.2 + 0.16 * Math.sin(t * 2.6 - x * 0.1);
const apaga = (i: VItem[], t = 5): VItem[] => i.map((q) => (q.t === undefined || (q.t < 4 && q.t >= -1) ? { ...q, t } : q));
const praca = (t: number, x: number, z: number, o: { y?: number; yaw?: number; pitch?: number; f?: number; so?: boolean } = {}): VCena => {
  const c = cidade3d(t, { p: [x, o.y ?? 1.9, z], yaw: o.yaw ?? 0, pitch: o.pitch ?? 5, f: o.f ?? 62 }, -99, { ...DANO, so: o.so }).cena;
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(t + 60)];
  return c;
};
const chao: VItem[] = [{ f: [[-4, 52], [124, 52], [124, 64], [-4, 64]], k: 0.1, t: 4 }];

// as pessoas da frase: quem ouve num quadro é quem conta no seguinte
const P1: Roupa = { saia: 0.24, listras: 3, cabelo: 'pano' };
const P2: Roupa = { saia: 0.12, listras: 1, cabelo: 'curto' };
const P3: Roupa = { saia: 0.24, listras: 2, cabelo: 'coque' };
const P4: Roupa = { saia: 0.1, listras: 2, cabelo: 'solto' };
// a mão ao lado da boca, o corpo inclinado para o ouvido do outro
const conta = (l: number, t: number): Pose => ({ ...EM_PE, be: l > 0 ? [-16, -10] : [-66, -158], bd: l > 0 ? [66, 158] : [16, 10], inc: l * (11 + 1.5 * Math.sin(t * 5)), cab: l * (4 + 3 * Math.sin(t * 7)) });
const ouve = (l: number, k: number): Pose => ({ ...EM_PE, inc: -l * 7 * k, cab: -l * 5 * k });

// 1 · CASA
export const boca1 = (t: number): VCena => {
  const c = praca(t + 50, -2.4, 8.8, { yaw: 5 });
  const u = salta(t, 0.35, 0.8);
  const vira = de(t, 2.45, 2.75);
  const a = figura(42, 86, 72, mistura({ ...EM_PE }, conta(1, t), u), { ...P1, rosto: 1, cochicha: u, vento: sopro(t, 40) * 0.6 });
  const b = figura(76, 86, 73, mistura(ouve(1, de(t, 0.5, 1)), { ...EM_PE, bd: [30, 60], inc: 6 }, vira), { ...P2, rosto: vira > 0.5 ? 1 : -1, vento: sopro(t, 76) * 0.6 });
  c.g.push({ i: chao }, { i: b, ferve: 2 }, { i: a, ferve: 2 });
  c.b = [{ w: ['casa'], x: 27, y: 0, tx: 40, ty: 14, s: 1.25, k: salta(t, 0.8, 1.1) }];
  return c;
};
// 2 · ACENDER CASA (quem ouviu conta a dois)
export const boca2 = (t: number): VCena => {
  const c = praca(t + 60, 1.5, 6, { yaw: -4 });
  const u = salta(t, 0.3, 0.7);
  const s1 = de(t, 1.7, 2.1);
  const vira = de(t, 2.6, 2.9);
  const a = figura(28, 86, 73, mistura({ ...EM_PE }, conta(1, t), u), { ...P2, rosto: 1, cochicha: u, vento: sopro(t, 28) * 0.6 });
  const b = figura(66, 84, 68, { ...ouve(1, de(t, 0.5, 1)), be: [mix(-14, -48, s1), mix(-6, -166, s1)], bd: [mix(14, 48, s1), mix(6, 166, s1)] }, { ...P3, rosto: -1, vento: sopro(t, 66) * 0.6 });
  const d = figura(96, 86, 71, { ...ouve(1, 0.6), inc: mix(-9, 8, vira), cab: 0 }, { ...P4, rosto: vira > 0.5 ? 1 : -1, vento: sopro(t, 96) * 0.6 });
  c.g.push({ i: chao }, { i: d, ferve: 2 }, { i: b, ferve: 2 }, { i: a, ferve: 2 });
  c.b = [{ w: ['acender', 'casa'], x: 32, y: -1, tx: 27, ty: 13, s: 1.35, k: salta(t, 0.6, 0.9), n: t < 1.15 ? 1 : 9 }];
  return c;
};
// 3 · a praça inteira cochicha, vista de cima; e a frase, enfim inteira, por cima de todos
export const boca3 = (t: number): VCena => {
  const q = rnd(2024);
  const ex: Extra[] = [];
  const RODAS: [number, number, number][] = [[-7.4, 6.5, 2], [-2.6, 5, 3], [3.4, 5.2, 2], [-4.4, 11, 3], [3.2, 15.5, 2], [-7.6, 14, 2], [-2.4, 17.5, 3], [3.4, 21.5, 2], [-6.6, 23.5, 3], [-2.8, 27, 2], [7.9, 6.4, 2]];
  RODAS.forEach(([x, z, n], k) => {
    for (let m = 0; m < n; m++) {
      const a = (m / n) * TAU + k;
      const l = Math.cos(a) > 0 ? -1 : 1;
      const fala = Math.sin(t * 3 + k * 1.7 + m * 2.2) > 0;
      ex.push({ x: x + Math.cos(a) * 0.62, z: z + Math.sin(a) * 0.4, h: 1.55 + q() * 0.25, p: fala ? conta(l, t + k) : ouve(l, 1), r: { ...[P1, P2, P3, P4][Math.floor(q() * 4)] } });
    }
  });
  const { cena: c, L } = cidade3d(70 + t * 0.2, { p: [-0.8, 8.6 + 0.5 * t, -7.5 - 0.5 * t], yaw: 2, pitch: -8.5, f: 62 }, -99, { ...DANO, extra: ex, so: true });
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(t + 60)];
  const b: VBalao[] = [];
  RODAS.forEach(([x, z], k) => {
    const p = L.ponto([x, 2.1, z]);
    const t0 = 0.25 + 0.17 * ((k * 5) % 11);
    if (p) b.push({ w: [['casa'], ['acender'], ['acender', 'casa']][k % 3], x: p.x, y: p.y - 4.6, tx: p.x, ty: p.y + 0.6, s: 0.52, k: salta(t, t0, t0 + 0.28) });
  });
  // (os pequenos se calam quando a frase inteira sobe)
  const g = salta(t, 2.5, 2.85);
  b.push({ w: ['alguem', 'acender', 'casa'], x: 33, y: 5 - 1.4 * de(t, 2.6, 5), tx: 44, ty: 30, s: 1.7, k: g, n: t < 2.95 ? 1 : t < 3.3 ? 2 : 9 });
  c.b = g > 0 ? b.map((m, i) => (i < b.length - 1 ? { ...m, frio: true } : m)) : b;
  return c;
};

// ── A MÃO QUE PARA ──
const ESPERAM: { x: number; h: number; r: Roupa }[] = [
  { x: 8, h: 44, r: { ...P3 } },
  { x: 25, h: 48, r: { ...P2 } },
  { x: 74, h: 46, r: { ...P1 } },
  { x: 92, h: 49, r: { ...P4 } },
  { x: 111, h: 45, r: { ...P2, cabelo: 'coque' } },
];
const laje = (y: number): VItem[] => {
  const top = [[8, y], [112, y], [128, y + 12], [-8, y + 12]];
  const z: number[][] = [];
  for (let n = 0; n <= 56; n++) z.push([-8 + n * 2.43, y + 13.2 + (n % 2 ? 1.6 : 0)]);
  return [{ f: top, k: 0 }, { f: top, k: 0.3, t: 5 }, { p: [...top, top[0]], e: 0.8 }, { f: [[-8, y + 12], [128, y + 12], [128, y + 34], [-8, y + 34]], k: 0 }, { f: [[-8, y + 12], [128, y + 12], [128, y + 17], [-8, y + 17]], k: 0.12, t: 5 }, { p: z, fino: true }, { p: roda(60, y + 6.4, 17, 24, 3.4), t: 5 }];
};
// ── QUEM JOGA, DE COSTAS ── (§269: o corpo, o braço e a mão são um desenho só, nas mesmas medidas; o dado é o que cabe nos dedos)
const DADO_M = giro(27, -32);
const NA_LAJE = [79, 37]; // (onde o dado mora na mesa)
const S_DADO = 0.0235 * 10.4 * 13.7; // (a meia aresta: a mesma na laje e na mão)
const olham = (t: number, y: number, k: number, gira: (n: number) => { cab: number; rosto: -1 | 0 | 1 }, tt = t): VItem[] =>
  ESPERAM.flatMap((p, n) => figura(p.x, y + 0.25 * Math.sin(tt * 1.8 + n), p.h * k, { ...EM_PE, inc: p.x < 60 ? 3 : -3, cab: gira(n).cab }, { ...p.r, rosto: gira(n).rosto, vento: sopro(tt, p.x) * 0.4 }));
// a mão vai de onde está até o dado na laje: o pulso que põe o meio da pega em cima dele
const pulsoEm = (alvo: number[], ang: number): number[] => {
  const h = 10.4 * 13.7;
  const q = maoDado([0, 0], ang, 1, h, { abre: 0 });
  return [alvo[0] - q.meio[0], alvo[1] - q.meio[1]];
};
const COM = { x: 42, y: 25, R: 10.4 };
const BAIXO = { cot: [78, 62], pulso: [82, 72], ang: 186 }; // (o braço ao lado do corpo, fora do quadro)
const POUSA = { cot: [80, 60.5], pulso: pulsoEm(NA_LAJE, 196), ang: 196 };
const ALTO = { cot: [80, 53], pulso: [86.5, 33.5], ang: 176 };
const entre = (a: typeof BAIXO, b: typeof BAIXO, u: number): typeof BAIXO => ({ cot: a.cot.map((c, k) => mix(c, b.cot[k], u)), pulso: a.pulso.map((c, k) => mix(c, b.pulso[k], u)), ang: mix(a.ang, b.ang, u) });
// 4 · alguém, de costas, estende a mão e pega o dado. Do outro lado da mesa, todos esperam
export const pega = (t: number): VCena => {
  const c = praca(t + 80, 6.5, 3.4, { so: true, yaw: -9 });
  const vai = suave((t - 0.7) / 1.1);
  const fecha = de(t, 1.75, 2.1);
  const sobe = suave((t - 2.25) / 1.2);
  const b = entre(entre(BAIXO, POUSA, vai), ALTO, sobe);
  const naMao = fecha > 0.55;
  const m = junta(gz(b.ang - 196), DADO_M);
  const eu = deCostas({ ...COM, y: COM.y + 0.3 * Math.sin(t * 1.7), cab: 7 * vai - 3 * sobe, vento: 0.12 + 0.06 * Math.sin(t * 1.6), t, ...b, cot: b.cot, abre: 1 - fecha, m: naMao ? m : undefined });
  c.g.push({ i: olham(t, 64, 1, (n) => ({ cab: (ESPERAM[n].x < 60 ? 1 : -1) * 4 * vai, rosto: 0 })), ferve: 3 }, { i: laje(34), ferve: 0 }, { i: naMao ? [] : dado(NA_LAJE[0], NA_LAJE[1], S_DADO, DADO_M), ferve: 4 }, { i: eu.i, ferve: 2 });
  return c;
};
// 5 · a mão sobe para sacudir o dado… e para. Nada se mexe, nem as estrelas; só ela, que treme. O desenho cresce devagar em volta da mão
export const para = (t: number): VCena => {
  const solto = Math.min(t, 1.25); // (o tempo da praça: congela quando a mão para)
  const c = praca(90 + solto, 6.5, 3.4, { so: true, yaw: -9 });
  c.g[0].i = [...ceu(solto, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(solto + 60)];
  const sac = t < 1.25 ? Math.sin(t * 19) * de(t, 0.1, 0.4) * (1 - de(t, 0.75, 1.25)) : 0;
  const treme = t > 1.25 ? Math.sin(t * 31) * de(t, 1.4, 2.4) * (1 - de(t, 3.6, 4.2)) : 0;
  const desce = suave((t - 3.8) / 1.0);
  const b = entre(ALTO, { cot: [80, 57], pulso: [85, 41], ang: 184 }, desce);
  b.pulso = [b.pulso[0] + 1.4 * sac + 0.22 * treme, b.pulso[1] + 1.3 * sac + 0.1 * treme];
  b.ang += 8 * sac + 1.6 * treme;
  const eu = deCostas({ ...COM, y: COM.y + 0.25 * Math.sin(solto * 1.7), cab: -3 + 5 * de(t, 1.3, 2.4), vento: 0.12 + 0.05 * Math.sin(solto * 1.6), t: solto, ...b, abre: 0, m: junta(gz(b.ang - 196), DADO_M) });
  const esc: [number, number, number] = [1 + 0.42 * suave((t - 0.9) / 2.8), 88, 24];
  const parado = t > 1.25;
  c.g.push({ i: olham(solto, 64, 1, (n) => ({ cab: (ESPERAM[n].x < 60 ? 1 : -1) * 4, rosto: 0 })), ferve: parado ? 0 : 3 }, { i: laje(34), ferve: 0 }, { i: eu.i, ferve: parado ? 3 : 2 });
  for (const g of c.g.slice(-3)) g.esc = esc;
  if (parado) for (const g of c.g.slice(1, -1)) g.ferve = 0;
  return c;
};
// 6 · ela devolve o dado à laje, do jeito que ele estava, e o solta. Os que esperavam olham uns para os outros
export const devolve = (t: number): VCena => {
  const c = praca(95 + t, 6.5, 3.4, { so: true, yaw: -9 });
  const bx = suave(t / 1.3);
  const solta = de(t, 1.5, 1.9);
  const vai = suave((t - 1.95) / 1.1);
  const b = entre(entre({ cot: [80, 57], pulso: [85, 41], ang: 184 }, POUSA, bx), BAIXO, vai);
  const naMao = solta < 0.3;
  const olha = (n: number) => de(t, 2.1 + n * 0.12, 2.5 + n * 0.12);
  const eu = deCostas({ ...COM, y: COM.y + 0.3 * Math.sin(t * 1.7), cab: 6 * bx - 9 * vai, vento: 0.12 + 0.06 * Math.sin(t * 1.6), t, ...b, abre: solta, m: naMao ? junta(gz(b.ang - 196), DADO_M) : undefined });
  c.g.push(
    { i: olham(t, 64, 1, (n) => ({ cab: (n % 2 ? 1 : -1) * 8 * olha(n), rosto: olha(n) > 0.5 ? (n % 2 ? 1 : -1) : 0 })), ferve: 3 }, { i: laje(34), ferve: 0 },
    { i: naMao ? [] : dado(NA_LAJE[0], NA_LAJE[1], S_DADO, DADO_M), ferve: 4 }, { i: eu.i, ferve: 2 },
  );
  return c;
};
// 7 · e levanta a cabeça para a Casa, com o canto partido. Ninguém fala
export const olhaACasa = (t: number): VCena => {
  const c = cidade3d(100 + t * 0.2, { p: [3.5, 7, 62 + 0.6 * t], yaw: 8, pitch: 12, f: 78 }, -99, { ...DANO, so: true }).cena;
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.4, anda: 0.4 }), ...nuvens(t + 64)];
  const v = 0.35 + 0.18 * Math.sin(t * 2.1);
  const u = suave((t - 0.5) / 1.5);
  const g: VGrupo[] = [];
  for (const [x, y, R, cab, k] of [[14, 44, 5, 'coque', 1], [104, 45, 5.2, 'tranca', 0], [118, 41, 5.6, 'curto', 1], [0, 41, 5.6, 'tranca', 0]] as [number, number, number, 'coque' | 'tranca' | 'curto', number][]) g.push({ i: apaga(costas(x, y, R, { cab: (x < 60 ? 14 : -14) * de(t, 1.6 + k * 0.4, 2.3 + k * 0.4), cabelo: cab, bordado: 1, vento: v * 0.6, t }), 5), ferve: 3 });
  c.g.push(...g, { i: costas(60, 33 - 1.6 * u, 9.4, { cab: 0.01 + 3 * Math.sin(t * 0.8) * u, cabelo: 'curto', bordado: 1, vento: v, t }), ferve: 2 });
  return c;
};

// ── A QUEDA ──
// 8 · muito depois, longe da cidade (tempoviva.ts `ERMO`): alguém de fora, sozinho num caminho. A palavra vem do horizonte, o alcança, e outras nascem
// em volta; os rabichos apontam para lugar nenhum: não há mais ninguém falando
const CERCO: [number, number, number, number, number][] = [
  // [x, y, para onde o rabicho aponta (x, y), quando]
  [22, 2, 4, 18, 0.7], [99, 1, 118, 16, 1.25], [12, 21, -6, 34, 1.7], [109, 20, 128, 34, 2.05], [38, -3, 26, -14, 2.35], [82, -3, 95, -14, 2.55], [24, 36, 8, 52, 2.72], [97, 37, 113, 52, 2.88],
];
export const cerco = (t: number): VCena => {
  const er = ERMO(t);
  const c: VCena = { g: er.g };
  const n = CERCO.filter((b) => t > b[4]).length;
  const abre = suave((t - 4.0) / 0.7);
  const cai = Math.max(0, t - 4.35);
  // para onde a cabeça vira: o último balão
  const ul = CERCO[Math.max(0, n - 1)];
  const l = n === 0 ? 0 : t > 3.2 ? 0 : ul[0] < 60 ? -1 : 1;
  const me = de(t, 2.7, 3.3);
  const chega = de(t, 0, 0.75); // (vinha andando; para)
  const anda = andando(t * 6.5, 1);
  const pose = mistura(mistura({ ...anda, le: [anda.le[0] * 0.3, anda.le[1] * 0.3], ld: [anda.ld[0] * 0.3, anda.ld[1] * 0.3] }, { ...EM_PE, cab: l * 9, inc: -l * 5 * cl(n / 4) }, chega), { le: [-20, 6], ld: [20, -6], be: [-60, 172], bd: [60, -172], inc: 0, cab: 6 }, me * (1 - de(cai, 0, 0.2)));
  const po = cai > 0 ? mistura(pose, { le: [-34, -60], ld: [40, 70], be: [-140, -160], bd: [138, 165], inc: 8 }, de(cai, 0, 0.25)) : pose;
  const y = 51;
  const g: VGrupo[] = [];
  // o chão se abre: a terra racha, a boca escura cresce
  const boca: VItem[] = [];
  if (t > 3.6) {
    const q = rnd(99);
    const kk = de(t, 3.6, 4.2);
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * TAU + q() * 0.4;
      const p: number[][] = [[60, y]];
      for (let m = 1; m <= 4; m++) p.push([60 + Math.cos(a + (q() - 0.5) * 0.4) * m * 6.5 * kk, y + Math.sin(a + (q() - 0.5) * 0.4) * m * 1.9 * kk]);
      boca.push({ p, e: 1, apaga: true }, { p, fino: true });
    }
    if (abre > 0) {
      const r = roda(60, y, 19 * abre, 26, 5.4 * abre).map(([a, b], k) => [a + 0.8 * Math.sin(k * 5), b + 0.3 * Math.cos(k * 7)]);
      boca.push({ f: r, k: 0 }, { p: r, e: 0.9 });
      const r2 = roda(60, y + 1.6 * abre, 17.6 * abre, 26, 4.6 * abre);
      boca.push({ p: r2.slice(7, 21), fino: true, t: 5 });
    }
  }
  g.push({ i: boca, ferve: 3 });
  const fig = viajante(60, y + 0.6, 37, po, 0.35 + 0.2 * Math.sin(t * 2.7));
  const k = Math.max(0.03, 1 - cai * 1.35);
  if (cai < 0.72) g.push({ i: fig, ferve: 2, esc: [k, 60, y + 1.5], dy: cai > 0 ? 4 * cai : 0 });
  c.g.push(...g);
  // (quando o chão se abre, os balões tremem e somem)
  c.b = CERCO.map(([x, yy, tx, ty, t0], m) => {
    const k = Math.min(salta(t, t0, t0 + 0.25), 1 - de(t, 4.05 + m * 0.03, 4.25 + m * 0.03));
    if (m === 0) {
      // (a primeira vem voando do horizonte, de onde está a Casa)
      const u = suave((t - 0.05) / 0.85);
      return { w: ['voce'], x: mix(er.casa.x, x, u), y: mix(er.casa.y - 2, yy, u) - 9 * Math.sin(u * Math.PI), tx: mix(er.casa.x, tx, u), ty: mix(er.casa.y + 6, ty, u), s: mix(0.42, 1.05, u), k: t > 4 ? k : salta(t, 0, 0.2) };
    }
    return { w: ['voce'], x: x + (60 - x) * 0.1 * de(t, 2.4, 3.6), y: yy + (25 - yy) * 0.06 * de(t, 2.4, 3.6), tx, ty, s: 1.05 + (m % 3) * 0.14, k };
  });
  c.escuro = 0.5 * de(t, 2.4, 4.4);
  return c;
};
// 9 · o poço, visto de baixo: as pedras passam, a pessoa cai na nossa direção e a luz redonda vai ficando pequena lá em cima
export const poco = (t: number): VCena => {
  const D = 3.2 + 3.1 * t + 3.4 * t * t; // (a distância até a boca)
  const cx = 60 + 1.2 * Math.sin(t * 1.7) * Math.exp(-t * 0.3);
  const cy = 25;
  const R = 62;
  const g: VItem[] = [];
  const boca = Math.max(3.1, R / D);
  const q = rnd(7);
  // os anéis de pedra, do mais longe para o mais perto
  const i: VItem[] = [];
  for (let n = 0; n < 60; n++) {
    const z = n * 1.15; // (a profundidade do anel, da boca para baixo)
    const d = D - z;
    if (d < 0.5) break;
    const r = R / d;
    const of = q();
    if (r < boca + 0.15 || r > 90) continue;
    const t0 = d > 14 ? 4 : d > 6 ? 5 : 1;
    i.push({ p: roda(cx, cy, r, Math.min(56, 18 + Math.round(r))).map(([a, b], k) => [a + 0.012 * r * Math.sin(k * 5 + n), b + 0.012 * r * Math.cos(k * 3 + n)]), t: t0, fino: d > 3.5, e: Math.min(1, 1.5 / d) });
    const r2 = R / Math.max(0.42, d - 1.15);
    for (let k = 0; k < 12; k++) {
      const a = ((k + of) / 12) * TAU;
      if (r2 - r > 0.7) i.push({ p: [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2]], fino: true, t: t0 });
    }
  }
  // a luz: o disco e os raios que descem
  g.push({ f: roda(cx, cy, boca, 30), k: 1, t: 3 }, { p: roda(cx, cy, boca, 30), e: Math.max(0.35, boca * 0.05) });
  const raios: VItem[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU + 0.1 * Math.sin(t + k);
    const r1 = boca * (1.5 + 0.7 * q() + 0.12 * Math.sin(t * 3 + k));
    raios.push({ p: [[cx + Math.cos(a) * boca * 1.15, cy + Math.sin(a) * boca * 1.15], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], fino: true, t: 5 });
  }
  // a terra que cai junto
  const po: VItem[] = [];
  for (let k = 0; k < 60; k++) {
    const a = q() * TAU;
    const u = (q() + t * (0.5 + 0.7 * q())) % 1;
    const r = boca + u * u * 80 * (0.4 + q() * 0.6);
    po.push({ p: [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * r * (1.05 + 0.1 * u), cy + Math.sin(a) * r * (1.05 + 0.1 * u)]], fino: true, t: k % 3 ? 5 : 1 });
  }
  // quem cai, contra a luz: gira devagar, os braços e as pernas abertos; passa por nós
  const h = 15 + 5 * t + 1.6 * t ** 3;
  const x = cx + 1.5 * t + 1.6 * t * t;
  const y = cy + 2 * t + 1.7 * t * t;
  const fig: VItem[] = [];
  if (t < 3.5) {
    const s = Math.sin(t * 5);
    const f = figura(0, 0, h, { le: [-38 + 8 * s, -74], ld: [44 + 6 * s, 82], be: [-122 - 10 * s, -150], bd: [128 - 8 * s, 158], inc: 0, cab: 8 * s }, { saia: 0.17, cabelo: 'curto', rosto: 2, vento: 0.7 * s, cheio: 0.5 });
    // (gira o desenho inteiro em volta da cintura)
    const a = -0.5 + t * 0.95;
    const w = ([px, py]: number[]): number[] => { const m = px; const n = py + h * 0.55; return [x + m * Math.cos(a) - n * Math.sin(a), y + m * Math.sin(a) + n * Math.cos(a)]; };
    for (const it of f) if ('p' in it && !it.apaga && it.e) fig.push({ p: it.p.map(w), e: it.e * 2.1, apaga: true, c: it.c });
    for (const it of f) fig.push('dot' in it ? { ...it, dot: [...w([it.dot[0], it.dot[1]]), it.dot[2]] as [number, number, number] } : 'f' in it ? { ...it, f: it.f.map(w) } : 'rel' in it ? it : { ...it, p: it.p.map(w) });
  }
  const some = de(t, 3.2, 4.6); // (as pedras e a terra se apagam; fica a luz)
  const gs: VGrupo[] = [];
  if (some < 0.99) gs.push({ i: i.filter((_, k) => (k * 37) % 100 >= some * 100), ferve: 2 }, { i: po.filter((_, k) => (k * 37) % 100 >= some * 100) });
  gs.push({ i: raios.filter((_, k) => (k * 37) % 100 >= some * 100), ferve: 2 }, { i: g, ferve: 3 }, { i: fig, ferve: 2 });
  return { g: gs, escuro: cl(0.25 + t * 0.28) };
};
// o último desenho: só a boca de luz (é ele que volta para a parede)
export const boquinha = (): VCena => ({ g: [{ i: [{ f: roda(60, 25, 3.1, 24), k: 1, t: 3 }, { p: roda(60, 25, 3.1, 24), e: 0.35 }], ferve: 3 }], escuro: 1 });
