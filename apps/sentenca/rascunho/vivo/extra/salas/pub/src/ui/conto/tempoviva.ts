// O TEMPO PASSA (DESIGN.md §262; pedido do Pedro, 22/12: sem isto, o jogador parecia cair na época em que a cidade ainda estava viva). Depois da mão que
// para, a palavra VOCÊ começa a cair sobre as pessoas da praça, uma por uma (HISTORIA.md B2: «os Contáveis foram chamados um a um como VOCÊ; quando não
// sobrou nenhum, o VOCÊ começou a alcançar gente de fora»). O céu gira, as noites passam, as janelas se apagam, as casas caem, o badalo do sino cai, o
// dado some da mesa: a praça vira a que o jogador vai conhecer no capítulo 4. Na mesa da família, a cadeira da criança é a 1ª a ficar vazia (como lá).
// O rabicho dos balões aponta para a Casa: ninguém comenta.
import { rnd } from '../../scene/chalkdraw';
import { aMesa, casaDado3d, cidade3d, Risco, type Extra } from './cidadeviva';
import { ceu, ceuGira, nuvens } from './estrelaviva';
import { chuva } from './chuvaviva';
import { desfaz } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mix, roda, salta, suave, type Pose, type Roupa, type VBalao, type VCena, type VItem } from './vivo';

// ── 1 · a praça ──
interface Morador {
  x: number;
  z: number;
  h: number;
  r: Roupa;
  p: (t: number) => Pose;
  some: number; // quando a palavra o alcança (o balão nasce 0,55 s antes)
}
const conversa = (l: number, f: number) => (t: number): Pose => ({ ...EM_PE, inc: 3 * l, bd: l > 0 ? [30 + 22 * Math.sin(t * 3 + f), 70 + 34 * Math.sin(t * 3 + f)] : [16, 8], be: l < 0 ? [-30 - 22 * Math.sin(t * 3 + f), -70 - 34 * Math.sin(t * 3 + f)] : [-16, -8] });
const parado = (f: number) => (t: number): Pose => ({ ...EM_PE, inc: 1.5 * Math.sin(t * 1.3 + f), cab: 6 * Math.sin(t * 0.8 + f) });
const leva = (f: number) => (t: number): Pose => ({ ...andando(t * 5 + f, 1), bd: [128, 188] });
const POVO: Morador[] = [
  { x: -2.7, z: 6.4, h: 1.72, r: { saia: 0.24, listras: 3, cabelo: 'pano' }, p: conversa(1, 0), some: 1.5 },
  { x: -1.1, z: 6.6, h: 1.76, r: { saia: 0.1, listras: 1, cabelo: 'curto' }, p: conversa(-1, 1), some: 3.0 },
  { x: 3.6, z: 7.4, h: 1.7, r: { saia: 0.24, listras: 2, jarro: true }, p: leva(0), some: 4.0 },
  { x: -6.2, z: 9.6, h: 1.1, r: { crianca: true, saia: 0.1, cabelo: 'solto' }, p: parado(2), some: 4.7 },
  { x: 1.9, z: 10.4, h: 1.74, r: { saia: 0.12, listras: 2, cabelo: 'curto' }, p: parado(1), some: 5.2 },
  { x: -7.6, z: 13, h: 1.7, r: { saia: 0.25, listras: 3, cabelo: 'coque' }, p: conversa(1, 2), some: 5.6 },
  { x: -3, z: 13.6, h: 1.7, r: { saia: 0.1, listras: 1 }, p: parado(4), some: 5.95 },
  { x: 7.4, z: 11.2, h: 1.68, r: { saia: 0.22, listras: 1, cabelo: 'solto' }, p: parado(5), some: 6.25 },
  { x: 2.8, z: 16, h: 1.72, r: { saia: 0.2, listras: 2 }, p: conversa(-1, 3), some: 6.5 },
  { x: -6, z: 17, h: 1.75, r: { saia: 0.08, cabelo: 'pano' }, p: parado(3), some: 6.75 },
  { x: -2, z: 21, h: 1.7, r: { saia: 0.24, listras: 3 }, p: leva(2), some: 7.0 },
  { x: 2.6, z: 25, h: 1.7, r: { saia: 0.12 }, p: parado(6), some: 7.25 },
];
// a pressa do tempo: devagar, depois correndo, e no fim assenta
const giro = (t: number) => 0.05 * t + 0.62 * Math.max(0, Math.min(t, 8.6) - 2) ** 1.7 * 0.16 + (t > 8.6 ? 0.55 * (1 - Math.exp(-(t - 8.6) * 1.6)) : 0);
export const esvazia = (t: number): VCena => {
  const era = suave((t - 2.4) / 7);
  const vel = (giro(t + 0.05) - giro(t - 0.05)) / 0.1;
  const ex: Extra[] = POVO.filter((p) => t < p.some).map((p) => ({ x: p.x, z: p.z, h: p.h, p: p.p(t), r: p.r }));
  const tv = t + 2.2 * Math.max(0, t - 3); // (o vento, o mato e o que sobra se mexem depressa)
  const { cena: c, L, canto } = cidade3d(tv, { p: [-0.9, 4.9 + 0.12 * t, -3.2 - 0.12 * t], yaw: 2.5, pitch: -3.5, f: 62 }, -99, { dano: 1, frio: 1 - de(era, 0.1, 0.8), extra: ex, so: true, era });
  c.g[0].i = [...ceuGira(giro(t), cl(vel * 0.4, 0, 0.8)), ...nuvens(20 + t * 0.6 + 30 * Math.max(0, giro(t) - 0.2), { k: 0.9 })];
  const i: VItem[] = [];
  const b: VBalao[] = [];
  POVO.forEach((p, n) => {
    const q = L.ponto([p.x, 0, p.z]);
    if (!q) return;
    const a = p.h * q.k;
    i.push(...desfaz(q.x, q.y, a, n + 20, (t - p.some) / 1.1, n < 3 ? 110 : 40));
    const k = Math.min(salta(t, p.some - 0.6, p.some - 0.35), 1 - de(t, p.some + 0.35, p.some + 0.55));
    b.push({ w: ['voce'], x: q.x, y: q.y - a - 4.6 - (n < 3 ? 1.6 : 0), tx: canto.x, ty: canto.y - 6, s: n < 3 ? 1 : 0.62, k });
  });
  c.g.push({ i }, { i: chuva(t + 20, 0.7 * (1 - de(t, 1.2, 4)), { chao: 34 }) });
  c.b = b;
  // as noites e os dias que passam (uma respiração de claridade, nunca um pisca-pisca)
  const fase = giro(t) * 5.2;
  c.luz = 0.2 * Math.max(0, Math.sin(fase)) ** 1.5 * de(t, 2.2, 3.4) * (1 - de(t, 8.6, 9.6));
  return c;
};

// ── 2 · a mesa da família ── a criança primeiro (a cadeira vazia); os dois ainda ficam, sozinhos; depois eles; a candeia se apaga
export const mesaVazia = (t: number): VCena => {
  const c = aMesa(t, 0, { falta: [(t - 1.35) / 1.2, (t - 3.5) / 1.2, (t - 4.35) / 1.2], vela: 1 - de(t, 4.6, 5.6), era: suave((t - 4.4) / 2), ceu: ceuGira(0.3 + t * 0.5 + 0.12 * t * t, 0.1 + 0.05 * t) });
  const k = (a: number, z: number) => Math.min(salta(t, a, a + 0.25), 1 - de(t, z, z + 0.2));
  c.b = [
    { w: ['voce'], x: 60, y: 1.5, tx: 60, ty: -14, s: 1.05, k: k(0.7, 1.7) },
    { w: ['voce'], x: 34, y: -2.5, tx: 50, ty: -20, s: 1.05, k: k(2.9, 3.85) },
    { w: ['voce'], x: 88, y: -2.5, tx: 70, ty: -20, s: 1.05, k: k(3.75, 4.7) },
  ];
  c.escuro = 0.45 * de(t, 4.6, 5.8);
  c.luz = 0;
  return c;
};

// ── 3 · não sobrou ninguém ── a praça em ruínas; a palavra ainda procura, não acha, e vai embora, por cima de nós, para longe
export const ninguem = (t: number): VCena => {
  const { cena: c, L } = cidade3d(300 + t, { p: [1.6, 2.3, 0.6 + 0.12 * t], yaw: 3, pitch: 5, f: 60 }, -99, { dano: 1, frio: 0, so: true, era: 1 });
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(t * 1.6 + 70)];
  const i: VItem[] = [];
  const q = rnd(4040);
  for (let k = 0; k < 34; k++) {
    // (a areia que o vento leva rente ao chão)
    const y = 34 + q() * 26;
    const x = ((q() * 150 + t * (34 + 30 * q())) % 150) - 14;
    const l = 3 + 8 * q();
    i.push({ p: [[x - l, y + 0.4], [x - l * 0.4, y - 0.3 * Math.sin(t * 3 + k)], [x, y]], c: true, fino: true, t: k % 3 ? 4 : 5 });
  }
  c.g.push({ i });
  // onde ela procura: a mesa de lance, a porta, o sino; e sobe
  const at = [L.ponto([6.4, 2.4, 8.6]), L.ponto([-3.6, 2.6, 9]), L.ponto([-1.2, 3.2, 12])].map((p) => p ?? { x: 60, y: 20 });
  const u1 = suave((t - 0.8) / 0.9);
  const u2 = suave((t - 2.0) / 0.7);
  const vai = cl((t - 3.05) / 1.1) ** 2;
  const x = mix(mix(at[0].x, at[1].x, u1), at[2].x, u2) + vai * 8;
  const y = mix(mix(at[0].y, at[1].y, u1), at[2].y, u2) - 5 * Math.sin(u1 * Math.PI) - vai * 62 + 0.5 * Math.sin(t * 3);
  const olha = 14 * Math.sin(t * 2.6) * (1 - vai);
  c.b = [{ w: ['voce'], x, y: Math.max(-40, y), tx: x + olha, ty: y + 16, s: mix(0.85, 1.9, vai), k: salta(t, 0.1, 0.35), livre: true }];
  return c;
};

// ── 4 · muito depois, longe dali ── alguém de fora, de costas, num caminho. No fim do horizonte, a Casa, pequena. A palavra o alcança
export const ERMO = (t: number): { g: VCena['g']; casa: { x: number; y: number } } => {
  const R = new Risco({ p: [-110, 18, -210], yaw: -0.6, pitch: 0.2, f: 74 });
  const casa = casaDado3d(R, { dano: 1, frio: 0, mini: true });
  const pt = R.L.ponto([12, 30, 125]) ?? { x: 60, y: 20 };
  const pe = R.L.ponto([19, 0, 142]) ?? { x: 60, y: 28 };
  const q = rnd(777);
  const longe: VItem[] = [];
  const mor = (y: number, a: number, s: number) => Array.from({ length: 45 }, (_, k) => [-6 + k * 3, y - a * (0.5 + 0.5 * Math.sin(k * 0.21 + s) + 0.25 * Math.sin(k * 0.57 + s * 2))]);
  const m1 = mor(pe.y - 0.5, 5, 0.4);
  longe.push({ p: m1, t: 4 }, ...casa);
  // as ruínas em volta dela: uns dentes quebrados
  for (let k = 0; k < 26; k++) {
    const x = pe.x - 26 + k * 2.1 + q();
    const h = 0.5 + 1.7 * q();
    if (Math.abs(x - pe.x) < 5.5) continue;
    longe.push({ f: [[x, pe.y + 0.6], [x, pe.y - h], [x + 0.6, pe.y - h * 0.7], [x + 1.1, pe.y - h * 1.1], [x + 1.5, pe.y + 0.6]], k: 0 }, { p: [[x, pe.y + 0.6], [x, pe.y - h], [x + 0.6, pe.y - h * 0.7], [x + 1.1, pe.y - h * 1.1], [x + 1.5, pe.y + 0.6]], fino: true, t: 4 });
  }
  const m2 = mor(pe.y + 3.5, 3, 3.1);
  longe.push({ f: [...m2, [126, 64], [-6, 64]], k: 0 }, { p: m2, t: 5 });
  const m3 = mor(pe.y + 9, 2.4, 5.4);
  longe.push({ f: [...m3, [126, 64], [-6, 64]], k: 0 }, { f: [...m3, [126, 64], [-6, 64]], k: 0.08, t: 4 }, { p: m3, t: 5 });
  // o caminho, que vai para lá
  const cam = (l: number) => [[60 + l * 13, 64], [59 + l * 8, 52], [63 + l * 4.4, 43], [58 + l * 2.2, 37.5], [pe.x - 9 + l * 1, pe.y + 6]];
  longe.push({ p: cam(-1), c: true, t: 5 }, { p: cam(1), c: true, t: 5 });
  // o capim deitado no vento, as pedras
  const perto: VItem[] = [];
  for (let k = 0; k < 80; k++) {
    const y = pe.y + 11 + q() ** 0.8 * 30;
    const x = q() * 126 - 3;
    const h = 0.6 + (y - pe.y) * 0.075 * (0.6 + q());
    if (Math.abs(x - 60) < 4 + (y - pe.y) * 0.32) continue;
    const v = 0.55 + 0.35 * Math.sin(t * 2.7 - x * 0.1 + q() * 2);
    for (const a of [-1, 0, 1]) perto.push({ p: [[x + a * 0.25, y], [x + a * 0.5 + v * h * 0.35, y - h * 0.6], [x + a * 0.8 + v * h, y - h * (1 - Math.abs(a) * 0.25)]], c: true, fino: true, t: y > 50 ? 1 : 5 });
    if (k % 9 === 0) perto.push({ f: roda(x, y, h * 0.5, 7, h * 0.32), k: 0.4, t: 5 }, { p: roda(x, y, h * 0.5, 7, h * 0.32), fino: true, t: 5 });
  }
  return { g: [{ i: [...ceu(t, { ate: 60, esc: 1.3, anda: 0.3 }), ...nuvens(t * 1.2 + 90)], ferve: 0 }, { i: longe, ferve: 0 }, { i: perto, ferve: 0 }], casa: { x: pt.x, y: pt.y } };
};
// quem anda por ali: um casaco comprido, uma bolsa a tiracolo (não é a roupa da cidade)
export const viajante = (x: number, y: number, h: number, p: Pose, v: number): VItem[] => [
  ...figura(x, y, h, p, { saia: 0.17, cabelo: 'curto', rosto: 2, vento: v, cheio: 0.5 }),
  { p: [[x - h * 0.1, y - h * 0.76], [x + h * 0.11, y - h * 0.46]], e: h * 0.022, apaga: true },
  { f: [[x + h * 0.07, y - h * 0.5], [x + h * 0.17, y - h * 0.48], [x + h * 0.165, y - h * 0.37], [x + h * 0.06, y - h * 0.38]], k: 0 },
  { f: [[x + h * 0.07, y - h * 0.5], [x + h * 0.17, y - h * 0.48], [x + h * 0.165, y - h * 0.37], [x + h * 0.06, y - h * 0.38]], k: 0.8 },
];
