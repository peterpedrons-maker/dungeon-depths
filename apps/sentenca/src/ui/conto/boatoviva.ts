// O BOATO, A MÃO QUE PARA E A QUEDA (DESIGN.md §261, §262). A frase passa de boca em boca e cresce a cada boca: CASA; ACENDER CASA; ALGUÉM ACENDER CASA.
// Depois, na mesa de lance, alguém de costas pega o dado; todos esperam; e a mão não joga: devolve o dado à laje, já virado no UM (é o Juiz, mas
// NINGUÉM DIZ quem é: decisão do Pedro, 22/12). E, muito depois (tempoviva.ts), os balões cercam uma pessoa de fora, sozinha, e o chão se abre.
import { rnd } from '../../scene/chalkdraw';
import { cidade3d, type Extra } from './cidadeviva';
import { ceu, nuvens } from './estrelaviva';
import { ABERTA, costas, mao3, POL_PUNHO, PUNHO, tubo } from './gente';
import { dado, giro, gx, gy, gz, junta } from './pecasvivas';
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
// 4 · alguém, de costas, estende a mão e pega o dado. Do outro lado da mesa, todos esperam
export const pega = (t: number): VCena => {
  const c = praca(t + 80, 6.5, 3.4, { so: true, yaw: -9 });
  const vai = suave((t - 0.8) / 1.1);
  const sobe = suave((t - 2.25) / 1.2);
  const Y = 34;
  const gente = ESPERAM.flatMap((p, n) => figura(p.x, 64 + 0.25 * Math.sin(t * 1.8 + n), p.h, { ...EM_PE, inc: (p.x < 60 ? 3 : -3), cab: (p.x < 60 ? 1 : -1) * 4 * vai }, { ...p.r, rosto: 0, vento: sopro(t, p.x) * 0.4 }));
  // o braço direito sai do ombro, passa por cima da mesa, os dedos se fecham no dado, e a mão sobe com ele
  const fecha = de(t, 1.75, 2.15);
  const mx = mix(mix(75, 68.5, vai), 71, sobe);
  const my = mix(mix(64, 44, vai), 26.5, sobe);
  const co = [mix(74, 76, vai), mix(62, mix(56, 49, sobe), vai)];
  const D = dado(mix(60.5, mx - 2.4, sobe), mix(36.5, my - 6.6, sobe), 4.3, giro(27, -32), { e: 0.45 });
  const mm = mao3(mx, my, 7.4, {
    m: junta(gz(mix(42, 14, sobe)), junta(gx(mix(38, 10, sobe)), gy(180))),
    dedos: PUNHO.map(([p, q, r, s2], n) => [mix(ABERTA[n][0] + 14, p - 14, fecha), mix(ABERTA[n][1] + 20, q - 30, fecha), mix(ABERTA[n][2] + 12, r - 18, fecha), s2]),
    pol: [[0.6, -0.36, 0.3], [0.66, -0.02, 0.52], [mix(0.72, 0.42, fecha), 0.24, 0.66]],
    braco: [0, -1, -0.1],
    manga: 0,
    dentro: { z: 0.55, i: sobe > 0 || fecha > 0 ? D : [] },
  });
  const pul = [mx + 7 * Math.sin((mix(42, 14, sobe) * Math.PI) / 180), my + 7 * Math.cos((mix(42, 14, sobe) * Math.PI) / 180)];
  const pele = vai > 0.02 ? [tubo([[co[0], co[1], 3.1], [mix(co[0], pul[0], 0.4), mix(co[1], pul[1], 0.4), 2.9], [pul[0], pul[1], 2]])] : [];
  const pano = vai > 0.02 ? [tubo([[55, 49, 7.2], [mix(58, co[0], 0.55), mix(52, co[1], 0.55), 5.4], [co[0], co[1], 4.6], [mix(co[0], pul[0], 0.22), mix(co[1], pul[1], 0.22), 4.5]])] : [];
  c.g.push({ i: gente, ferve: 3 }, { i: laje(Y), ferve: 0 }, { i: fecha > 0 ? [] : D, ferve: 4 }, { i: costas(41, 24 + 0.3 * Math.sin(t * 1.7), 9.6, { cab: 7 * vai - 3 * sobe, cabelo: 'curto', bordado: 1, vento: 0.12 + 0.06 * Math.sin(t * 1.6), t, pano, pele }), ferve: 2 }, { i: vai > 0.02 ? [...mm.tras, ...mm.frente] : [], ferve: 3, treme: 0.1 });
  return c;
};
// 5 · o punho, de perto. Ele sobe para sacudir o dado… e para. Nada se mexe, nem as estrelas; só a mão, que treme
export const para = (t: number): VCena => {
  const solto = Math.min(t, 1.25); // (o tempo da praça: congela quando a mão para)
  const c = praca(90 + solto, 6.5, 6.2, { y: 2.6, so: true, yaw: -15 });
  c.g[0].i = [...ceu(solto, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(solto + 60)];
  const vem = de(t, 0, 0.6);
  const sac = t > 0.6 && t < 1.25 ? Math.sin((t - 0.6) * 19) * (1 - (t - 0.6) / 0.65) : 0;
  const treme = t > 1.25 ? 0.32 * Math.sin(t * 31) * de(t, 1.4, 2.4) * (1 - de(t, 3.6, 4.2)) : 0;
  const desce = suave((t - 3.7) / 1.1);
  const y = mix(68, 27, vem) + sac * 2.2 + desce * 48;
  const gente = ESPERAM.flatMap((p, n) => figura(p.x, 74 + 0.4 * Math.sin(solto * 2 + n), p.h * 1.16, { ...EM_PE, inc: p.x < 60 ? 4 : -4, cab: (p.x < 60 ? -1 : 1) * 5 }, { ...p.r, rosto: 0, vento: sopro(solto, p.x) * 0.4 }));
  // (perto: a mão cresce devagar na tela, enquanto o silêncio dura)
  const k = 1 + 0.16 * suave((t - 1.2) / 2.6);
  // (os dedos apertam o dado; na hora em que a mão para, eles se fecham mais um pouco)
  const ap = de(t, 1.2, 1.7);
  const hx = 60 + sac + treme;
  const hy = y + treme * 0.4;
  const mm = mao3(hx, hy, 18, {
    m: junta(gz(2 - sac * 5 - treme * 2), junta(gy(-16 + sac * 6), gx(-6))),
    dedos: PUNHO.map(([p, q, r, s], n) => [p - 13 + 6 * ap, q - 15 + 6 * ap + (t > 1.25 ? 1.2 * Math.sin(t * 27 + n * 2) * de(t, 1.4, 2.4) : 0), r - 10 + 4 * ap, s]),
    pol: POL_PUNHO,
    dentro: { z: 0.5, i: dado(hx - 0.6, hy - 6.6 + 0.8 * ap, 5.4, giro(32, t < 1.25 ? t * 300 : 375, 8), { e: 0.42 }) },
  });
  const i = [...mm.tras, ...mm.frente];
  c.g.push({ i: apaga(gente, 5), ferve: t > 1.25 ? 0 : 3 }, { i, ferve: t > 1.25 ? 3 : 2, esc: [k, 60, 34] });
  if (t > 1.25) for (const g of c.g.slice(1, 4)) g.ferve = 0;
  return c;
};
// 6 · ela devolve o dado à laje, do jeito que ele estava, e o solta
export const devolve = (t: number): VCena => {
  const X = 60;
  const Y = 39;
  const S = 9.6;
  const bx = suave(t / 1.3);
  const solta = de(t, 1.55, 2.0);
  const vai = suave((t - 2.0) / 1.1);
  const dy = mix(-30, 0, bx);
  const mesa: VItem[] = [];
  const top = [[-6, 33], [126, 33], [140, 64], [-20, 64]];
  mesa.push({ f: top, k: 0 }, { f: top, k: 0.24, t: 5 }, { p: [[-6, 33], [126, 33]], e: 0.9 });
  const z1: number[][] = [];
  for (let n = 0; n <= 64; n++) z1.push([-6 + n * 2.06, 34.6 + (n % 2 ? 1.5 : 0)]);
  mesa.push({ p: z1, fino: true, t: 1 }, { p: [[-7, 37.2], [127, 37.2]], fino: true, t: 1 }, { p: roda(X, 47, 31, 30, 8.5), e: 0.5, t: 5 }, { p: roda(X, 47, 28.5, 30, 7.6), fino: true, t: 5 });
  mesa.push({ f: roda(X + 3, Y + 10, 13 * (0.5 + 0.5 * bx), 18, 3), k: 0 });
  // os que esperavam olham uns para os outros
  const olha = (n: number) => de(t, 2.1 + n * 0.12, 2.5 + n * 0.12);
  const gente = ESPERAM.concat([{ x: 44, h: 44, r: { ...P4 } }]).flatMap((p, n) => figura(p.x, 56, p.h * 1.12, { ...EM_PE, inc: p.x < 60 ? 5 : -5, cab: (n % 2 ? 1 : -1) * 8 * olha(n) }, { ...p.r, rosto: olha(n) > 0.5 ? (n % 2 ? 1 : -1) : 0 }));
  const c = praca(95, 6.5, 6.4, { y: 2.4, so: true, yaw: -15 });
  // a mão vem do nosso lado da mesa (quem joga está de costas para nós), de baixo à direita: o dado preso na ponta dos dedos; ela o pousa, os dedos se
  // abrem, e ela volta
  const H = 16.5;
  const an = mix(16, 38, bx) + 10 * vai;
  const ra = (an * Math.PI) / 180;
  const dx = X + 14 * (1 - bx);
  const mx = dx + (0.32 * Math.cos(ra) + 0.86 * Math.sin(ra)) * H + 24 * vai + 2.5 * solta;
  const my = Y + dy + (0.86 * Math.cos(ra) - 0.12 * Math.sin(ra)) * H + 30 * vai + 1.5 * solta;
  const mm = mao3(mx, my, H, {
    m: junta(gz(an), junta(gx(10), gy(180))),
    dedos: PUNHO.map(([p, q, r, s2], n) => [mix(p - 14, ABERTA[n][0] + 8, solta), mix(q - 30, ABERTA[n][1] + 12, solta), mix(r - 18, ABERTA[n][2] + 6, solta), s2 * (1 + solta)]),
    pol: [[0.6 + 0.1 * solta, -0.36, 0.3], [0.66 + 0.22 * solta, -0.02, 0.52 - 0.2 * solta], [0.42 + 0.5 * solta, 0.24, 0.66 - 0.3 * solta]],
    manga: 1.0,
    dentro: { z: 0.55, i: dado(dx, Y + dy, S, giro(27, -32)) },
  });
  c.g.push({ i: apaga(gente, 5), ferve: 3 }, { i: mesa, ferve: 0 }, { i: [...mm.tras, ...mm.frente], ferve: 4, treme: 0.1 });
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
    for (const it of f) fig.push('dot' in it ? { ...it, dot: [...w([it.dot[0], it.dot[1]]), it.dot[2]] as [number, number, number] } : 'f' in it ? { ...it, f: it.f.map(w) } : { ...it, p: it.p.map(w) });
  }
  const some = de(t, 3.2, 4.6); // (as pedras e a terra se apagam; fica a luz)
  const gs: VGrupo[] = [];
  if (some < 0.99) gs.push({ i: i.filter((_, k) => (k * 37) % 100 >= some * 100), ferve: 2 }, { i: po.filter((_, k) => (k * 37) % 100 >= some * 100) });
  gs.push({ i: raios.filter((_, k) => (k * 37) % 100 >= some * 100), ferve: 2 }, { i: g, ferve: 3 }, { i: fig, ferve: 2 });
  return { g: gs, escuro: cl(0.25 + t * 0.28) };
};
// o último desenho: só a boca de luz (é ele que volta para a parede)
export const boquinha = (): VCena => ({ g: [{ i: [{ f: roda(60, 25, 3.1, 24), k: 1, t: 3 }, { p: roda(60, 25, 3.1, 24), e: 0.35 }], ferve: 3 }], escuro: 1 });
