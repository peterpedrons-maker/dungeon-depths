// O DIA E A OBRA (os filmes do Contador; docs/cap4/historias_contador.md; DESIGN.md §279): as peças que o prólogo não tinha. O sol riscado e os pássaros; o
// MORRO liso que havia no fim da rua, no lugar da Casa; a pedra dele cortada numa base baixa com uma cova redonda no alto; a Casa subindo de dentro
// dela; a árvore que cresce; quem senta, quem ajoelha; o menino da faixa e a velha. A cidade, a praça e a gente são as do prólogo (cidadeviva.ts,
// gente.ts), com a opção `dia`.
import { hash, rnd } from '../../scene/chalkdraw';
import { cidade3d, DADO, pontoCasa, type Cam, type Cidade, type Dano, type Extra, type Risco } from './cidadeviva';
import { nuvens } from './estrelaviva';
import { tubo } from './gente';
import { cl, figura, mix, roda, type Pose, type Roupa, type VItem } from './vivo';

const TAU = Math.PI * 2;
type V3 = [number, number, number];
export const sopro = (t: number, x: number) => 0.2 + 0.16 * Math.sin(t * 2.6 - x * 0.1);

// ══ AS PESSOAS ══ (de h para h, só o tamanho muda: o menino, o rapaz, o homem)
export const MENINO: Roupa = { crianca: true, saia: 0.08, listras: 1, cabelo: 'curto', faixa: true };
export const VELHA: Roupa = { saia: 0.27, listras: 3, cabelo: 'coque' };
export const PAI: Roupa = { saia: 0.1, listras: 2, cabelo: 'curto' };
export const UM_A: Roupa = { saia: 0.1, listras: 2, cabelo: 'curto' };
export const UM_B: Roupa = { saia: 0.24, listras: 1, cabelo: 'solto' };
export const POVO: Roupa[] = [{ saia: 0.24, listras: 2, cabelo: 'pano' }, { saia: 0.1, listras: 1, cabelo: 'curto' }, { saia: 0.23, listras: 2, cabelo: 'solto' }, { saia: 0.12, listras: 2, cabelo: 'curto' }];
// a mesma figura, mas dizendo onde fica o QUADRIL (quem senta, quem está nos ombros de alguém), e não o pé
const G = Math.PI / 180;
export const noQuadril = (x: number, y: number, h: number, p: Pose, o: Roupa, maos?: number[][]): VItem[] => {
  const k = o.crianca ? 0.88 : 1;
  const pe = (q: [number, number]) => 0.245 * h * k * Math.cos(q[0] * G) + 0.225 * h * k * Math.cos(q[1] * G);
  return figura(x, y + Math.max(pe(p.le), pe(p.ld)) + 0.026 * h, h, p, o, maos);
};
// a sombra de quem está de pé no desenho chapado: para a direita, em riscos paralelos
export const sombraNoChao = (x: number, y: number, h: number, l = h * 0.1): VItem[] => {
  const dx = h * 0.62;
  const dy = h * 0.13;
  const f = [[x - l, y - 0.3], [x + l, y - 0.3], [x + dx + l * 0.9, y + dy], [x + dx - l * 0.2, y + dy + 0.7], [x + dx - l, y + dy]];
  const o: VItem[] = [{ f, k: 0 }];
  for (let k = -3; k <= 3; k++) o.push({ p: [[x + (k / 3) * l * 0.9, y - 0.1], [x + dx * 0.97 + (k / 3) * l * 0.85, y + dy]], fino: true, t: 5 });
  return o;
};
// o chão da frente, ao sol: o pó claro
export const chaoDia = (y: number): VItem[] => [{ f: [[-6, y], [126, y], [126, 64], [-6, 64]], k: 0.16, t: 5, v: true }];
// mais longe, mais velho
export const longe = (i: VItem[], t = 5): VItem[] => i.map((q) => (q.t === undefined || (q.t < 4 && q.t >= -1) ? { ...q, t } : q));

// ══ O CÉU DE DIA ══ o sol: uma roda e raios retos, um comprido e um curto; as nuvens; e pássaros
export const sol = (x: number, y: number, r: number, t: number): VItem[] => {
  const o: VItem[] = [];
  const n = 16;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + 0.02 * Math.sin(t * 1.3);
    const l = r * (k % 2 ? 1.75 : 2.35) + 0.25 * Math.sin(t * 3 + k * 1.9);
    o.push({ p: [[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * l, y + Math.sin(a) * l]], fino: k % 2 === 1, e: r * 0.13, t: 2 });
  }
  o.push({ f: roda(x, y, r, 22), k: 0 }, { f: roda(x, y, r, 22), k: 0.72, t: 1 }, { p: roda(x, y, r, 26), e: r * 0.15 });
  return o;
};
export const passaros = (t: number, x: number, y: number, n = 6, s = 1.5, v = 5): VItem[] => {
  const o: VItem[] = [];
  const q = rnd(Math.round(x * 7 + y * 3) + 9);
  for (let k = 0; k < n; k++) {
    const px = x + t * v + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * s * 2.1 + q() * 1.5;
    const py = y + Math.ceil(k / 2) * s * 0.9 + 0.7 * Math.sin(t * 1.3 + k) + q();
    const a = Math.sin(t * 9 + k * 1.9 + q() * 2); // (a asa: bate, e às vezes plana)
    const b = Math.sin(t * 0.9 + k * 2) > 0.45 ? 0.55 : a;
    const w = s * (0.85 + 0.3 * q());
    o.push({ p: [[px - w, py - b * w * 0.55 + 0.2], [px - w * 0.45, py - w * 0.28 - b * w * 0.25], [px, py], [px + w * 0.45, py - w * 0.28 - b * w * 0.25], [px + w, py - b * w * 0.55 + 0.2]], c: true, t: 2, fino: s < 1.2 });
  }
  return o;
};
export const ceuDia = (t: number, o: { sol?: [number, number, number]; passaros?: [number, number, number?, number?, number?][] } = {}): VItem[] => [
  ...(o.sol ? sol(...o.sol, t) : []),
  ...nuvens(t + 62),
  ...(o.passaros ?? []).flatMap(([x, y, n, s, v]) => passaros(t, x, y, n, s, v)),
];

// ══ O MORRO ══ liso, redondo, de pedra e capim: o que havia antes. [para o lado, a altura], em metros, em volta do lugar da Casa
const PERFIL: [number, number][] = [[-66, 0], [-52, 5], [-44, 13], [-36, 25], [-27, 31.5], [-17, 40], [-6, 43], [4, 41.5], [13, 40], [21, 32], [32, 26.5], [42, 14], [52, 6.5], [68, 0]];
const doMorro = (R: Risco, dx: number, y: number): V3 => {
  // (sempre de frente para quem olha)
  const a = Math.atan2(DADO.x - R.c.p[0], DADO.z - R.c.p[2]);
  return [DADO.x + dx * Math.cos(a), y, DADO.z - dx * Math.sin(a)];
};
const larg = (y: number, l: number): number => {
  // (a meia largura do morro nesta altura, de um lado)
  const p = l < 0 ? PERFIL.slice(0, 7) : PERFIL.slice(6).reverse();
  for (let k = 0; k + 1 < p.length; k++) if (y >= p[k][1] && y <= p[k + 1][1]) return mix(p[k][0], p[k + 1][0], (y - p[k][1]) / (p[k + 1][1] - p[k][1]));
  return 0;
};
export const morro = (R: Risco): VItem[] => {
  const at = (dx: number, y: number) => doMorro(R, dx, y);
  const o: VItem[] = [];
  const per = PERFIL.map(([a, b]) => at(a, b));
  o.push(...R.f(per, 0), ...R.f(per, 0.2, 5));
  // (o lado do sol, à esquerda, mais claro)
  o.push(...R.f([...PERFIL.slice(0, 8).map(([a, b]) => at(a, b)), at(-3, 31), at(-13, 18), at(-16, 0)], 0.3, 0));
  // as linhas da encosta: descem do alto, abrindo para os lados (nenhuma reta, nenhuma quina: é um morro)
  for (const u of [-0.72, -0.4, -0.1, 0.2, 0.46, 0.7, 0.88]) {
    const l: V3[] = [];
    for (let k = 0; k <= 7; k++) { const y = 39.5 * (1 - (k / 7) * (0.62 + 0.3 * hash(Math.round(u * 50), 3))); l.push(at(larg(y, u) * Math.abs(u) + 1.5 * Math.sin(k * 1.7 + u * 9), y)); }
    o.push(...R.r(l, { c: true, fino: true, t: u > 0.1 ? 5 : 1 }));
  }
  // (na sombra, à direita: riscos curtos paralelos)
  for (let k = 0; k < 13; k++) {
    const y = 4 + k * 2.6;
    const x = larg(y, 1);
    o.push(...R.r([at(x * 0.94, y), at(x * 0.94 - 9 - 3 * hash(k, 5), y - 4)], { fino: true, t: 5 }));
  }
  // tufos de capim e umas pedras
  const q = rnd(515);
  for (let k = 0; k < 26; k++) {
    const y = 3 + q() * 34;
    const x = mix(larg(y, -1), larg(y, 1), 0.08 + 0.84 * q());
    o.push(...R.r([at(x - 1, y + 1.3), at(x, y), at(x + 0.2, y + 1.7)], { fino: true, t: 1 }), ...R.r([at(x, y), at(x + 1.2, y + 1.2)], { fino: true, t: 1 }));
  }
  o.push(...R.r(per, { c: true, e: 0.6 }));
  return o;
};

// a praça e a rua, de dia: a cidade do prólogo com o céu de dia. `casa` = o que há no fim da rua
export type CenaCidade = ReturnType<typeof cidade3d>;
export const cidadeDia = (t: number, c: Cam, o: Dano & Cidade & { extra?: Extra[]; so?: boolean; ceu?: VItem[] } = {}): CenaCidade => {
  const q = cidade3d(t, c, -99, { dia: true, sinoQuieto: true, casa: morro, ...o });
  q.cena.g[0].i = o.ceu ?? ceuDia(t + 40, { sol: [28, 5.5, 4], passaros: [[72, 9, 6, 1.5, 2.2]] });
  return q;
};

// ══ COISAS DO DIA A DIA, no espaço da cidade ══ (cada uma no lugar dela, na ordem de longe para perto)
export const poe = (R: Risco, x: number, y: number, z: number, f: (x: number, y: number, k: number) => VItem[], perto = 0): void => {
  const q = R.L.ponto([x, y, z]);
  if (!q || q.z < 2 || q.x < -30 || q.x > 150) return;
  R.bota(R.dist(x, y + 0.8, z) - perto, f(q.x, q.y, q.k));
};
// um balde de madeira pendurado na corda
const balde = (x: number, y: number, s: number): VItem[] => {
  const f = [[x - s, y], [x + s, y], [x + s * 0.75, y + s * 1.7], [x - s * 0.75, y + s * 1.7]];
  return [{ f, k: 0 }, { f, k: 0.55, t: 1 }, { p: [...f, f[0]] }, { p: [[x - s * 0.9, y + s * 0.7], [x + s * 0.9, y + s * 0.7]], apaga: true, fino: true }, { p: [[x - s, y], [x, y - s * 1.3], [x + s, y]], fino: true }];
};
// quem leva dois baldes numa vara nos ombros, andando para `d`
export const aguadeiro = (x: number, y: number, h: number, p: Pose, r: Roupa, t: number, d: number): VItem[] => {
  const b = 0.05 * h * Math.sin(t * 6.4);
  const oy = y - h * 0.815;
  const v = [[x - h * 0.42, oy + h * 0.03 + b * 0.3], [x, oy - h * 0.012], [x + h * 0.42, oy + h * 0.03 - b * 0.3]];
  const co = (l: number): VItem[] => { const a = v[l < 0 ? 0 : 2]; const c = [a[0] + b * 0.5 * d, a[1] + h * 0.24 + l * b * 0.2]; return [{ p: [a, [c[0], c[1] - h * 0.05]] }, ...balde(c[0], c[1], h * 0.075)]; };
  return [...co(-1), ...figura(x, y, h, { ...p }, { ...r, pegaE: [x - h * 0.2, oy + h * 0.012, -1], pegaD: [x + h * 0.2, oy + h * 0.012, 1] }), { p: v, c: true, e: h * 0.045, apaga: true }, { p: v, c: true, e: h * 0.024 }, ...co(1)];
};
// um tear em pé, com o pano pela metade, e quem tece
export const tear = (x: number, y: number, k: number, t: number): VItem[] => {
  const w = 0.85 * k;
  const h = 1.95 * k;
  const o: VItem[] = [{ f: [[x - w, y], [x - w, y - h], [x + w, y - h], [x + w, y]], k: 0 }];
  for (let n = 1; n < 13; n++) o.push({ p: [[x - w + (n * w) / 6.5, y - h * 0.95], [x - w + (n * w) / 6.5, y - h * 0.2]], fino: true, t: 5 });
  const m = y - h * 0.56;
  const f = [[x - w * 0.88, y - h * 0.18], [x + w * 0.88, y - h * 0.18], [x + w * 0.88, m], [x - w * 0.88, m]];
  o.push({ f, k: 0 }, { f, k: 0.62, t: 0 });
  for (let r = 0; r < 3; r++) o.push({ p: Array.from({ length: 15 }, (_, n) => [x - w * 0.84 + (n * w * 1.68) / 14, y - h * (0.24 + r * 0.115) - (n % 2 ? h * 0.045 : 0)]), apaga: true });
  // (a lançadeira que vai e vem)
  const u = Math.sin(t * 3.4);
  o.push({ p: [[x + u * w * 0.8 - w * 0.12, m - h * 0.03], [x + u * w * 0.8 + w * 0.12, m - h * 0.03]], e: 0.05 * k });
  for (const l of [-1, 1]) o.push({ p: [[x + l * w, y], [x + l * w, y - h * 1.04]], e: 0.11 * k });
  for (const q of [0.97, 0.16]) o.push({ p: [[x - w * 1.1, y - h * q], [x + w * 1.1, y - h * q]], e: 0.1 * k });
  o.push(...noQuadril(x + w * 0.2, y - 0.5 * k, 1.62 * k, { le: [-24, -4], ld: [20, 2], be: [-60, -150], bd: [60, 150], cab: 3 * Math.sin(t * 1.7) }, { saia: 0.2, listras: 2, cabelo: 'solto', rosto: 2, pegaE: [x + u * w * 0.5 - w * 0.3, m, -1], pegaD: [x + u * w * 0.5 + w * 0.5, m, 1] }));
  return o;
};
// o forno de barro, na rua, e quem tira o pão com a pá
export const forno = (x: number, y: number, k: number, t: number): VItem[] => {
  const r = 0.95 * k;
  const c = [[x - r, y], [x - r * 0.98, y - r * 0.6], [x - r * 0.66, y - r * 1.12], [x, y - r * 1.32], [x + r * 0.66, y - r * 1.12], [x + r * 0.98, y - r * 0.6], [x + r, y]];
  const b = [[x - r * 0.36, y - r * 0.18], [x - r * 0.34, y - r * 0.52], [x, y - r * 0.72], [x + r * 0.34, y - r * 0.52], [x + r * 0.36, y - r * 0.18]];
  const o: VItem[] = [{ f: c, k: 0 }, { f: c, k: 0.4, t: 0 }, { p: [...c, c[0]], c: true, e: 0.07 * k }, { p: Array.from({ length: 13 }, (_, n) => [x - r * 0.86 + (n * r * 1.72) / 12, y - r * (0.86 + (n % 2 ? 0.12 : 0) + 0.06 * Math.sin((n / 12) * Math.PI))]), fino: true }, { f: b, k: 0 }, { f: roda(x, y - r * 0.26, r * 0.24, 9, r * (0.14 + 0.03 * Math.sin(t * 9))), k: 0.8, t: 6 }, { p: [...b, b[0]], c: true, e: 0.05 * k }];
  // a pá entra, e sai com o pão
  const u = 0.5 - 0.5 * Math.cos(t * 1.7);
  const px = x + mix(r * 0.1, r * 1.25, u);
  const py = y - r * 0.3;
  const gx = x + r * 2.5 + u * r * 0.25;
  o.push(...figura(gx, y + 0.05 * k, 1.68 * k, { le: [-20, -4], ld: [16, 6], be: [-60, -80], bd: [-40, -80], inc: mix(-14, 2, u) }, { saia: 0.12, listras: 1, cabelo: 'pano', rosto: -1, pegaE: [px + r * 0.95, py - r * 0.22, 1], pegaD: [px + r * 1.4, py - r * 0.36, 1] }));
  o.push({ p: [[px, py], [px + r * 1.75, py - r * 0.46]], e: 0.05 * k }, { f: roda(px - r * 0.12, py, r * 0.3, 10, r * 0.07), k: 0.9 });
  if (u > 0.2) o.push({ f: roda(px - r * 0.14, py - r * 0.12, r * 0.25, 12, r * 0.13), k: 0 }, { f: roda(px - r * 0.14, py - r * 0.13, r * 0.23, 12, r * 0.12), k: 0.95 }, ...[0, 1].map((n): VItem => ({ p: [0, 1, 2, 3].map((m) => [px - r * 0.3 + n * r * 0.3 + Math.sin(m * 1.8 - t * 4 + n) * r * 0.08, py - r * (0.32 + m * 0.16)]), c: true, fino: true, t: 5 })));
  return o;
};

// ══ O JARRO ══ (x, y) = o meio da base; `h` = a altura; `ang` = tombado (graus). `racha` = colado de novo: as linhas da emenda; `falta` = o buraco do último caco
const JARRO = [[-0.21, 0], [-0.46, -0.22], [-0.5, -0.42], [-0.38, -0.68], [-0.17, -0.84], [-0.27, -1], [0.27, -1], [0.17, -0.84], [0.38, -0.68], [0.5, -0.42], [0.46, -0.22], [0.21, 0]];
export const FALTA_JARRO = [[0.02, -0.62], [0.3, -0.66], [0.43, -0.46], [0.24, -0.3], [0.06, -0.38]];
export const noJarro = (x: number, y: number, h: number, ang: number) => ([a, b]: number[]): number[] => {
  const c = Math.cos(ang * G);
  const s = Math.sin(ang * G);
  const p = a * h;
  const q = (b + 0.45) * h;
  return [x + p * c - q * s, y - 0.45 * h + p * s + q * c];
};
export const jarro = (x: number, y: number, h: number, ang = 0, o: { racha?: boolean; falta?: boolean } = {}): VItem[] => {
  const at = noJarro(x, y, h, ang);
  const f = [...JARRO, JARRO[0]].map(at);
  const e = Math.max(0.35, h * 0.04);
  const z = (v: number, w: number) => Array.from({ length: 13 }, (_, n) => at([-w + (n * w) / 6, v + (n % 2 ? 0.035 : -0.035) + 0.03 * (1 - ((n - 6) / 6) ** 2)]));
  const i: VItem[] = [{ f: JARRO.map((p) => at([p[0] * 1.09, p[1] * 1.05 + 0.02])), k: 0 }, { f, k: 0.55, t: 0 }, { f: [[-0.21, 0], [-0.46, -0.22], [-0.5, -0.42], [-0.38, -0.68], [-0.17, -0.84], [-0.05, -0.8], [-0.16, -0.42], [-0.08, 0]].map(at), k: 0.5, t: 1, v: true }];
  i.push({ p: z(-0.5, 0.46), apaga: true, e: Math.max(0.28, h * 0.03) }, { p: [[-0.42, -0.62], [0, -0.58], [0.42, -0.62]].map(at), c: true, apaga: true, fino: h < 12, e: 0.02 * h }, { p: [[-0.47, -0.3], [0, -0.25], [0.47, -0.3]].map(at), c: true, apaga: true, fino: h < 12, e: 0.02 * h });
  i.push({ p: f, e }, { p: [[-0.25, -0.95], [0, -0.92], [0.25, -0.95]].map(at), c: true, apaga: true, fino: h < 12, e: 0.02 * h });
  // (a asa, do gargalo ao ombro)
  const asa = Array.from({ length: 11 }, (_, k) => { const u = k / 10; const v = 1 - u; const p = [0, 1].map((j) => v * v * v * [-0.19, -0.88][j] + 3 * v * v * u * [-0.5, -1.06][j] + 3 * v * u * u * [-0.78, -0.74][j] + u * u * u * [-0.42, -0.6][j]); return [...at(p), 0.042 * h]; });
  i.unshift({ f: tubo(asa)(0.7), k: 0 }, { f: tubo(asa)(0), k: 0.85, t: 1 });
  // (e a boca, redonda, escura)
  const bo = Array.from({ length: 15 }, (_, n) => at([Math.cos((n / 14) * TAU) * 0.2, -1 + Math.sin((n / 14) * TAU) * 0.055]));
  i.push({ f: bo, k: 0 }, { p: bo, e: e * 0.6 });
  if (o.racha) for (const r of [[[-0.17, -0.84], [-0.06, -0.7], [0.02, -0.62], [0.06, -0.38], [-0.08, -0.24], [-0.02, 0]], [[-0.48, -0.48], [-0.28, -0.42], [-0.16, -0.5], [0.02, -0.62]], [[0.06, -0.38], [0.24, -0.3], [0.3, -0.12], [0.28, 0]], [[-0.08, -0.24], [-0.3, -0.16], [-0.42, -0.19]], [[0.3, -0.66], [0.24, -0.8]], [[0.43, -0.46], [0.5, -0.45]]]) i.push({ p: r.map(at), apaga: true, e: 0.035 * h }, ...(o.falta ? [] : []));
  if (o.falta) i.push({ f: FALTA_JARRO.map(at), k: 0 }, { p: [...FALTA_JARRO, FALTA_JARRO[0]].map(at), fino: true, t: 5 });
  else if (o.racha) i.push({ p: [...FALTA_JARRO, FALTA_JARRO[0]].map(at), apaga: true, e: 0.03 * h });
  return i;
};
// um caco de barro curvo, com um pedaço do bordado; (x, y) = o meio
export const cacoBarro = (x: number, y: number, r: number, ang: number, seed: number, t?: number): VItem[] => {
  const q = rnd(seed * 37 + 3);
  const n = 5;
  const f = Array.from({ length: n }, (_, k) => { const a = ang + (k / n) * TAU + (q() - 0.5) * 0.7; const d = r * (0.65 + 0.5 * q()); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72]; });
  const u = [Math.cos(ang), Math.sin(ang) * 0.72];
  return [{ f, k: 0 }, { f, k: 0.62, t: t ?? 0 }, { p: [...f, f[0]], fino: r < 1.1, e: r * 0.2, t }, ...(r > 1 ? [{ p: [-0.55, -0.2, 0.15, 0.5].map((d, k) => [x + u[0] * d * r - u[1] * r * (k % 2 ? 0.16 : -0.1), y + u[1] * d * r + u[0] * r * (k % 2 ? 0.16 : -0.1)]), apaga: true, fino: r < 2.4, e: r * 0.1 } as VItem] : [])];
};

// ══ A OBRA ══ o morro cortado em degraus; a base baixa e larga, com a COVA redonda no alto; a Casa que sobe dela
export const MEIO: [number, number] = [DADO.x, DADO.z];
const volta3 = (r: number, y: number, n = 44): V3[] => Array.from({ length: n + 1 }, (_, k) => [MEIO[0] + Math.sin((k / n) * TAU) * r, y, MEIO[1] - Math.cos((k / n) * TAU) * r]); // (k = 0: virado para a cidade)
const PE = 46; // o pé da base, a beira da cova, a cova (metros)
export const BEIRA = 38;
const FUNDO = 30.5;
export const ALTO = 7.5;
// quem trabalha, de muito longe: um risco com a cabeça, que martela
export const mirim = (R: Risco, p: V3, t: number, f: number, h = 1.8): VItem[] => {
  const q = R.L.ponto(p);
  if (!q || q.z < 5) return [];
  const a = h * q.k;
  const b = Math.sin(t * 7 + f);
  if (a < 3) return [{ p: [[q.x, q.y], [q.x + a * 0.06, q.y - a * 0.72]], t: 2 }, { dot: [q.x + a * 0.08, q.y - a * 0.88, Math.max(0.2, a * 0.12)], t: 2 }, { p: [[q.x + a * 0.05, q.y - a * 0.6], [q.x + a * 0.42, q.y - a * (0.62 + 0.3 * b)]], fino: true, t: 2 }];
  return figura(q.x, q.y, a, { le: [-14, -4], ld: [16, 4], be: [50, 80 + 50 * b], bd: [60, 90 + 50 * b], inc: 8 + 8 * b }, { saia: 0.1, cabelo: 'curto', rosto: 1 });
};
// a base com a cova. Em duas partes, porque a Casa fica no meio: `fundo` (antes dela) e `frente` (depois)
export const cova = (R: Risco): { fundo: VItem[]; frente: VItem[] } => {
  const pe = volta3(PE, 0);
  const be = volta3(BEIRA, ALTO);
  const de2 = volta3(BEIRA - 3, ALTO - 0.2);
  const fu = volta3(FUNDO, 1.2);
  const n = pe.length - 1;
  const fundo: VItem[] = [];
  // (a tigela por dentro: a borda, a parede que desce, o fundo; em riscos que correm para o meio)
  fundo.push(...R.f(be, 0), ...R.f(be, 0.4, 0), ...R.f(de2, 0), ...R.f(de2, 0.1, 5));
  if (R.c.p[1] > ALTO) {
    for (let k = 0; k < n; k += 2) fundo.push(...R.r([de2[k], fu[k]], { fino: true, t: 5 }));
    fundo.push(...R.r(fu, { fino: true, t: 1, c: true }));
  }
  fundo.push(...R.r(de2, { fino: true, c: true }), ...R.r(be, { e: 0.5, c: true }));
  const frente: VItem[] = [];
  const faixa = (a: V3[], b: V3[], k0: number, k1: number, k: number, t: number) => { const f = [...a.slice(k0, k1 + 1), ...b.slice(k0, k1 + 1).reverse()]; frente.push(...R.f(f, 0), ...R.f(f, k, t)); };
  // (o lado de fora, só a metade virada para nós: k = 0 é a frente; a esquerda ao sol, a direita na sombra)
  const roda1 = (v: V3[]) => [...v.slice(33, 44), ...v.slice(0, 12)]; // (de −90° a +90°, da esquerda para a direita)
  const P = roda1(pe);
  const B = roda1(be);
  faixa(P, B, 0, 10, 0.4, 0);
  faixa(P, B, 10, 22, 0.14, 5);
  for (let k = 0; k < P.length; k++) frente.push(...R.r([P[k], B[k]], { fino: true, t: k < 11 ? 1 : 5 }));
  for (const u of [0.35, 0.7]) frente.push(...R.r(P.map((p, k): V3 => [mix(p[0], B[k][0], u), mix(p[1], B[k][1], u), mix(p[2], B[k][2], u)]), { fino: true, t: 5, c: true }));
  // (a barra de dentes da mesa de lance, na beira)
  const z: V3[] = [];
  for (let k = 0; k < B.length - 1; k++) for (const u of [0, 0.25, 0.5, 0.75]) { const m = Math.round(k * 4 + u * 4) % 2; const y = m ? ALTO - 0.5 : ALTO - 2.1; const f = mix(1, PE / BEIRA, (ALTO - y) / ALTO); const x = mix(B[k][0], B[k + 1][0], u); const w = mix(B[k][2], B[k + 1][2], u); z.push([MEIO[0] + (x - MEIO[0]) * f, y, MEIO[1] + (w - MEIO[1]) * f]); }
  frente.push(...R.r(z, { fino: true, t: 2 }), ...R.r(B, { e: 0.55, c: true }), ...R.r(P, { e: 0.5, c: true, t: 1 }));
  return { fundo, frente };
};
// A CASA NOVA: a mesma do prólogo (o tamanho, o lugar, o giro), sem o buraco, e com as pintas como as do dado de mão (DOIS na frente, à esquerda; TRÊS à direita;
// UM em cima). `alt` 0..1 = até onde a parede já subiu; `perto` = com as fiadas de blocos; `tras` = contra o sol: escura, com a beira acesa
export interface Obra {
  alt?: number;
  perto?: boolean;
  tras?: number;
  t?: number;
}
export const casaNova = (R: Risco, o: Obra = {}): VItem[] => {
  const s = DADO.s;
  const alt = cl(o.alt ?? 1);
  if (alt < 0.02) return [];
  const pc = pontoCasa;
  const obra = alt < 0.995;
  const out: VItem[] = [];
  const tr = o.tras ?? 0;
  const t = o.t ?? 0;
  const FI = 12; // (as fiadas)
  // a altura da parede em cada ponto: em degraus de blocos, enquanto ela sobe
  const topo = (u: number, n: number) => (obra ? Math.max(0.02, Math.min(1, (Math.floor(alt * FI + 1.7 * hash(Math.floor(u * 9.99) + n * 13, 7) - 0.6)) / FI)) : 1);
  const beira = (n: number): [number, number][] => { if (!obra) return [[0, 1], [1, 1]]; const p: [number, number][] = []; for (let k = 0; k < 10; k++) { const v = topo((k + 0.5) / 10, n); p.push([k / 10, v], [(k + 1) / 10, v]); } return p; };
  const face = (at: (u: number, v: number) => V3, pips: [number, number][], n: number, sol2: boolean) => {
    const f = [at(0, 0), ...beira(n).map(([u, v]) => at(u, v)), at(1, 0)];
    out.push(...R.f(f, 0), ...R.f(f, mix(sol2 ? 0.46 : 0.1, 0.03, tr), sol2 ? 0 : 5));
    const med = o.perto ? FI : 6;
    for (let k = 1; k < med; k++) if (k / med < alt + 0.05) for (let m = 0; m < 10; m++) { const v = k / med; if (v <= topo((m + 0.5) / 10, n)) out.push(...R.r([at(m / 10, v), at((m + 1) / 10, v)], { fino: true, t: 4, ...(sol2 && !tr ? { apaga: true } : {}) })); }
    if (o.perto) for (let k = 0; k < FI; k++) for (let m = 0; m < 7; m++) { const u = (m + (k % 2) * 0.5 + 0.12) / 7.2; if (u < 0.98 && (k + 1) / FI <= topo(u, n) + 0.01) out.push(...R.r([at(u, k / FI), at(u, (k + 1) / FI)], { fino: true, t: 4, ...(sol2 && !tr ? { apaga: true } : {}) })); }
    // (a face da sombra: riscos inclinados, como os do dado)
    if (!sol2) for (let u0 = -0.4; u0 < 1; u0 += o.perto ? 0.045 : 0.09) { const va = Math.max(0, -u0 / 0.4); const vb = Math.min(alt, (1 - u0) / 0.4); if (vb > va) out.push(...R.r([at(u0 + 0.4 * va, va), at(u0 + 0.4 * vb, vb)], { fino: true, t: 5 })); }
    for (const [u, v] of pips) {
      if (v - 0.08 > alt) continue;
      const c = Array.from({ length: 21 }, (_, m) => at(u + Math.cos((m / 20) * TAU) * 0.085, Math.min(v + Math.sin((m / 20) * TAU) * 0.085, topo(u, n))));
      out.push(...R.f(c, 0), ...R.r(c, { e: o.perto ? 0.6 : 0.42 }));
    }
    out.push(...R.r([...f, f[0]], { e: o.perto ? 0.8 : 0.62, t: tr > 0.5 ? 1 : undefined }));
  };
  // (enquanto sobe, por cima da parede se vê o vão escuro lá dentro e a parede de trás)
  if (obra) {
    const y = alt * s;
    if (R.c.p[1] > DADO.y + y) out.push(...R.f([pc(0, 0, y), pc(s, 0, y), pc(s, s, y), pc(0, s, y)], 0), ...R.r([pc(s, 0, y), pc(s, s, y), pc(0, s, y)], { e: 0.5, t: 1 }), ...R.r([pc(s - 3, 3, y), pc(s - 3, s - 3, y), pc(3, s - 3, y)], { fino: true, t: 5 }));
  } else if (R.c.p[1] > DADO.y + s) {
    const f = [pc(0, 0, s), pc(s, 0, s), pc(s, s, s), pc(0, s, s)];
    out.push(...R.f(f, 0), ...R.f(f, mix(0.72, 0.1, tr), 1), ...R.r([...f, f[0]], { e: o.perto ? 0.8 : 0.62 }));
    const c = Array.from({ length: 25 }, (_, m) => pc((0.5 + Math.cos((m / 24) * TAU) * 0.14) * s, (0.5 + Math.sin((m / 24) * TAU) * 0.14) * s, s));
    out.push(...R.f(c, 0), ...R.r(c, { e: 0.45 }));
  }
  face((u, v) => pc(0, (1 - u) * s, v * s), [[0.27, 0.73], [0.73, 0.27]], 0, true);
  face((u, v) => pc(u * s, 0, v * s), [[0.24, 0.76], [0.5, 0.5], [0.76, 0.24]], 1, false);
  if (obra) {
    // os andaimes nas quinas, a rampa, o guindaste de mão com um bloco na corda, e gente em cima da parede
    const h = alt * s;
    for (const [u, v] of [[-2.5, 30], [-2.5, 12], [10, -2.5], [28, -2.5]] as [number, number][]) {
      const lado = u < 0;
      const q = (d: number, y: number): V3 => (lado ? pc(u, v + d, y) : pc(u + d, v, y));
      out.push(...R.r([q(0, 0), q(0, h + 3)], { t: 1 }), ...R.r([q(5, 0), q(5, h + 3)], { t: 1 }));
      for (let y = 4; y < h + 2; y += 5) out.push(...R.r([q(-0.5, y), q(5.5, y)], { fino: true, t: 2 }), ...R.r([q(0, y), q(5, Math.min(h + 3, y + 5))], { fino: true, t: 5 }));
    }
    const g0 = pc(20, 20, h);
    const a = 0.5 * Math.sin(t * 0.9);
    const top: V3 = [g0[0], h + 15, g0[2]];
    const bra: V3 = [g0[0] - 15 * Math.cos(a), h + 17 - 1.5 * Math.sin(t * 1.4), g0[2] - 15 * Math.sin(a)];
    const pes: V3 = [bra[0], h + 6 + 3 * Math.sin(t * 1.4), bra[2]];
    out.push(...R.r([g0, top], { e: 0.6 }), ...R.r([[g0[0] + 7, h + 12, g0[2]], top, bra], { e: 0.45 }), ...R.r([bra, pes], { fino: true }));
    const pb = R.L.ponto(pes);
    if (pb) { const w = 2 * pb.k; const f = [[pb.x - w, pb.y], [pb.x + w, pb.y], [pb.x + w, pb.y + w * 1.2], [pb.x - w, pb.y + w * 1.2]]; out.push({ f, k: 0 }, { f, k: 0.8, t: 1 }, { p: [...f, f[0]] }); }
    for (let k = 0; k < 7; k++) { const u = 0.08 + k * 0.14; const n = k % 2; out.push(...mirim(R, n ? pc(u * s, 0, topo(u, 1) * s) : pc(0, (1 - u) * s, topo(u, 0) * s), t, k * 1.7, 2.6)); }
  }
  return out;
};
// tudo o que há no fim da rua depois do corte: a base, a cova, a Casa até `alt`
export const obraNoFim = (o: Obra = {}) => (R: Risco): VItem[] => { const c = cova(R); const m: VItem[] = []; if ((o.alt ?? 1) < 0.02) for (let k = 0; k < 9; k++) { const a = -1.35 + k * 0.34; m.push(...mirim(R, [MEIO[0] + Math.sin(a) * (BEIRA - 1.5), ALTO, MEIO[1] - Math.cos(a) * (BEIRA - 1.5)], o.t ?? 0, k * 2.1, 3.2)); } return [...c.fundo, ...casaNova(R, o), ...c.frente, ...m]; };
// o contorno do que ela vai ser: a silhueta (a volta de fora) do dado, pontilhada
export const volta = (p: number[][]): number[][] => {
  // (o menor cinto em volta dos pontos)
  const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const meia = (l: number[][]) => { const h: number[][] = []; for (const c of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (c[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (c[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(c); } return h.slice(0, -1); };
  return [...meia(q), ...meia(q.reverse())];
};
export const silhuetaCasa = (R: Risco): number[][] => {
  const s = DADO.s;
  return volta([0, s].flatMap((y) => [[0, 0], [s, 0], [s, s], [0, s]].map(([a, b]) => { const p = R.L.ponto(pontoCasa(a, b, y)); return p ? [p.x, p.y] : [60, 25]; })));
};
// e as três arestas da quina da frente, por dentro dela
export const quinaCasa = (R: Risco): number[][][] => { const s = DADO.s; const at = (a: number, b: number, y: number) => { const p = R.L.ponto(pontoCasa(a, b, y)); return p ? [p.x, p.y] : [60, 25]; }; return [[0, 0, 0], [s, 0, s], [0, s, s]].map(([a, b, y]) => [at(0, 0, s), at(a, b, y)]); };
// uma linha em tracinhos; `u` 0..1 = até onde ela já foi feita
export const pontilhado = (p: number[][], u = 1, passo = 2.1, e = 0.5, t?: number): VItem[] => {
  const o: VItem[] = [];
  const L = p.reduce((a, q, k) => a + (k ? Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0);
  const n = Math.round(L / passo);
  const em = (d: number): number[] => { for (let k = 1; k < p.length; k++) { const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); if (d <= l) return [mix(p[k - 1][0], p[k][0], d / l), mix(p[k - 1][1], p[k][1], d / l)]; d -= l; } return p[p.length - 1]; };
  for (let k = 0; k < n * u; k++) o.push({ p: [em((k * L) / n), em(((k + 0.5) * L) / n)], e, t });
  return o;
};
// o morro sendo cortado: degraus de pedreira, com gente em cada um (a pedra sai daqui)
export const morroCortado = (t: number) => (R: Risco): VItem[] => {
  const o: VItem[] = [];
  const at = (dx: number, y: number) => doMorro(R, dx, y);
  const DEG: [number, number, number][] = [[-54, 52, 0], [-46, 45, 6.5], [-37, 36, 13], [-29, 30, 19.5], [-14, 24, 26], [-6, 14, 32]]; // [da esquerda, até a direita, o pé]
  for (const [a, b, y] of DEG) {
    const f = [at(a, y), at(a + 0.6, y + 6.5), at(b - 0.6, y + 6.5), at(b, y)];
    o.push(...R.f(f, 0), ...R.f(f, 0.22, 5), ...R.f([at(a, y), at(a + 0.6, y + 6.5), at(a + (b - a) * 0.4, y + 6.5), at(a + (b - a) * 0.34, y)], 0.34, 0));
    const q = rnd(Math.round(y * 9) + 4);
    for (let x = a + 2; x < b - 1; x += 3.4 + q() * 2.6) o.push(...R.r([at(x, y + 0.4), at(x + 0.2, y + 6.1)], { fino: true, t: x < a + (b - a) * 0.4 ? 1 : 5 }));
    o.push(...R.r([...f, f[0]], { e: 0.45 }));
  }
  // (o que ainda resta de encosta, à direita, redonda)
  const r2 = [at(24, 26), at(30, 25), at(38, 16), at(47, 6), at(58, 0), at(45, 0), at(45, 6.5), at(36, 6.5), at(36, 13), at(30, 13), at(30, 19.5), at(24, 19.5)];
  o.push(...R.f(r2, 0), ...R.f(r2, 0.2, 5), ...R.r(r2.slice(0, 5), { c: true, e: 0.45 }));
  for (const [x, y, f] of [[-40, 13, 0], [-31, 19.5, 2], [-22, 26, 1], [-9, 32, 3], [4, 38.5, 5], [18, 32, 2.4], [27, 26, 4], [-48, 6.5, 1.3], [12, 38.5, 0.6]]) o.push(...mirim(R, at(x, y), t, f, 3.2));
  return o;
};

// ══ A ÁRVORE ══ (x, y) = o pé; `h` = a altura; `copa` = o raio da copa (0 = um broto)
export const arvore = (x: number, y: number, h: number, copa: number, t: number, seed = 3): VItem[] => {
  const q = rnd(seed * 71 + 5);
  const o: VItem[] = [];
  const v = 0.02 * h * Math.sin(t * 1.3);
  const w = Math.max(0.28, 0.035 * h + copa * 0.05);
  const topo = [x + 0.06 * h + v, y - h + copa * 0.75];
  const tr = [[x - w * 1.7, y + 0.4], [x - w * 0.9, y - h * 0.12], [x - w * 0.55 + 0.02 * h, y - h * 0.4], [topo[0] - w * 0.35, topo[1]], [topo[0] + w * 0.35, topo[1]], [x + w * 0.6 + 0.02 * h, y - h * 0.4], [x + w * 0.95, y - h * 0.12], [x + w * 1.8, y + 0.4]];
  o.push({ f: tr, k: 0 }, { f: tr, k: 0.45, t: 0 }, { p: tr, c: true, e: 0.5 });
  if (w > 1) for (const m of [-0.4, 0.05, 0.45]) o.push({ p: [[x + m * w * 1.4, y - 0.5], [x + m * w * 0.9, y - h * 0.18], [x + m * w * 0.7 + 0.02 * h, y - h * 0.38]], c: true, apaga: true, fino: true });
  // as folhas do broto: aos pares, no talo
  const folha = (a: number, b: number, g: number, l: number) => { const c = Math.cos(g); const s = Math.sin(g); const f = [[0, 0], [0.45, -0.26], [1, 0], [0.45, 0.26]].map(([m, n]) => [a + (m * c - n * s) * l, b + (m * s + n * c) * l]); o.push({ f, k: 0 }, { f, k: 0.85, t: 1 }, { p: [...f, f[0]], fino: true }); };
  if (copa < 3) {
    for (let k = 0; k < 6; k++) { const u = 0.4 + k * 0.115; const l = h * (0.2 - k * 0.012); folha(mix(x, topo[0], u), mix(y, y - h, u), (k % 2 ? 0 : Math.PI) + (k % 2 ? -0.45 : 0.45) + 0.12 * Math.sin(t * 2 + k), l); }
    folha(topo[0], y - h * 0.98, -Math.PI / 2 + 0.1 * Math.sin(t * 2), h * 0.17);
    return o;
  }
  // a copa: massas de folhas, claras do lado do sol, com a beira recortada
  const c0 = [topo[0], y - h + copa];
  const bolas: number[][] = [[0, 0, 0.72]];
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + 0.3; bolas.push([Math.cos(a) * 0.62, Math.sin(a) * 0.46, 0.4 + 0.12 * q()]); }
  const fs = bolas.map(([a, b, r]) => (d: number): number[][] => Array.from({ length: 23 }, (_, k) => { const g = (k / 22) * TAU; const rr = r * copa * (1 + 0.07 * Math.sin(g * 9 + a * 20)) + d; return [c0[0] + a * copa + v * (1 - b) + Math.cos(g) * rr, c0[1] + b * copa + Math.sin(g) * rr * 0.86]; }));
  for (const f of fs) o.push({ f: f(0.9), k: 0 });
  for (const f of fs) o.push({ f: f(0.35), k: 0.97 });
  for (const f of fs) o.push({ f: f(-0.35), k: 0.3, t: 5 });
  for (const [a, b, r] of bolas) o.push({ f: roda(c0[0] + (a - 0.12) * copa, c0[1] + (b - 0.14) * copa, r * copa * 0.62, 12, r * copa * 0.5), k: 0.45, t: 1, v: true });
  for (let k = 0; k < 16 + copa * 3; k++) {
    const g = q() * TAU;
    const d = Math.sqrt(q()) * 0.92;
    const px = c0[0] + Math.cos(g) * d * copa + v + 0.12 * Math.sin(t * 2.6 + k);
    const py = c0[1] + Math.sin(g) * d * copa * 0.8;
    const l = 0.7 + 0.03 * copa;
    o.push({ p: [[px - l, py], [px - l * 0.3, py - l * 0.7], [px + l * 0.5, py - l * 0.6], [px + l, py + l * 0.1]], c: true, fino: true, t: k % 3 ? 1 : 2 });
  }
  return o;
};

// a câmera que olha para um ponto
export const mira = (p: V3, a: V3, f: number): Cam => ({ p, yaw: Math.atan2(a[0] - p[0], a[2] - p[2]) / G, pitch: Math.atan2(a[1] - p[1], Math.hypot(a[0] - p[0], a[2] - p[2])) / G, f });

// O CACO DO CELEIRO: o GARGALO de um pote enorme: a boca redonda, de lábio grosso, uma asa inteira, o ombro com a barra de dentes, e a parte de baixo
// quebrada em pontas. (cx, cy) = o chão embaixo dele; `s` = o tamanho (a largura é 1,9 s; a altura, s); `ang` = tombado; `boca` = quanto ela se abre para nós
export const gargalo = (cx: number, cy: number, s: number, ang = 0, boca = 0.26): VItem[] => {
  const c = Math.cos(ang * G);
  const n = Math.sin(ang * G);
  const at = ([a, b]: number[]) => [cx + s * (a * c - b * n), cy + s * (a * n + b * c)];
  const perfil = [[0.3, -1], [0.31, -0.93], [0.235, -0.89], [0.215, -0.76], [0.25, -0.64], [0.48, -0.5], [0.74, -0.31], [0.9, -0.1]];
  const dentes = [[0.97, 0.0], [0.86, -0.05], [0.72, 0.04], [0.55, -0.16], [0.47, -0.06], [0.27, -0.11], [0.14, 0.06], [0.02, -0.04], [-0.1, -0.19], [-0.3, 0.02], [-0.37, -0.1], [-0.55, 0.04], [-0.72, -0.12], [-0.93, 0.0]];
  const f = [...perfil, ...dentes, ...[...perfil].reverse().map(([a, b]) => [-a, b])].map(at);
  if (s < 6) return [{ f: f.map(([a, b]) => [cx + (a - cx) * 1.25, cy + 0.3 + (b - cy) * 1.2]), k: 0 }, { f, k: 1, t: 3 }];
  const miudo = s < 14;
  const E = (k: number) => ({ e: k * s, fino: k * s < 0.24 });
  const elipse = (r: number, y: number, a0 = 0, a1 = TAU, m = 24) => Array.from({ length: m + 1 }, (_, k) => { const g = a0 + ((a1 - a0) * k) / m; return at([Math.cos(g) * r, y + Math.sin(g) * r * boca]); });
  const o: VItem[] = [];
  // a asa, por trás do ombro: grossa, redonda, inteira
  // (uma curva só, do gargalo ao ombro)
  const asa = Array.from({ length: 15 }, (_, k) => { const u = k / 14; const v = 1 - u; const p = [0, 1].map((j) => v * v * v * [-0.2, -0.84][j] + 3 * v * v * u * [-0.56, -1.08][j] + 3 * v * u * u * [-0.86, -0.72][j] + u * u * u * [-0.5, -0.42][j]); return [...at(p), s * (0.057 + 0.02 * (2 * u - 1) ** 4)]; });
  o.push({ f: tubo(asa)(1.1), k: 0 }, { f: tubo(asa)(0.02 * s), k: 1 }, { f: tubo(asa)(-0.012 * s), k: 0 }, { f: tubo(asa)(-0.012 * s), k: 0.6, t: 0 });
  // o corpo
  o.push({ f: f.map(([a, b], k) => [a + (k < 8 ? 0.8 : k > 21 ? -0.8 : 0), b]), k: 0 }, { f, k: 0.36, t: 0 });
  o.push({ f: [[-0.24, -0.88], [-0.05, -0.86], [-0.08, -0.62], [-0.3, -0.4], [-0.45, -0.1], [-0.9, -0.06], [-0.74, -0.31], [-0.48, -0.5], [-0.25, -0.64]].map(at), k: 0.4, t: 1, v: true });
  if (!miudo) for (const m of [0.5, 0.68, 0.84]) o.push({ p: [[0.235 * m, -0.86], [0.225 * m, -0.7], [0.52 * m, -0.46], [0.86 * m, -0.18]].map(at), c: true, fino: true, t: 5 });
  // a barra de dentes, a mesma dos potes, dando a volta no ombro
  const volta1 = (y: number, w: number, k: number) => at([k * w, y + 0.13 * Math.sqrt(Math.max(0, 1 - k * k))]);
  const m = 22;
  const zig = Array.from({ length: m + 1 }, (_, k) => { const u = -0.96 + (1.92 * k) / m; const p = volta1(-0.42, 0.62, u); return [p[0] + (k % 2 ? 1 : -1) * 0.04 * s * -n, p[1] + (k % 2 ? 0.04 : -0.04) * s]; });
  o.push({ p: zig, apaga: true, e: 0.05 * s }, { p: zig, ...E(0.026) });
  for (const [y, w] of [[-0.51, 0.5], [-0.33, 0.73]]) o.push({ p: Array.from({ length: 13 }, (_, k) => volta1(y, w, -0.97 + (1.94 * k) / 12)), c: true, ...E(0.014) });
  // as rachas que sobem das pontas
  for (const q of [[[0.27, -0.11], [0.3, -0.2], [0.24, -0.28]], [[-0.1, -0.19], [-0.14, -0.28], [-0.08, -0.36]], [[0.55, -0.16], [0.52, -0.26]]]) o.push({ p: q.map(at), apaga: true, e: 0.022 * s });
  o.push({ p: [...f, f[0]], ...E(0.026) });
  // a boca: o lábio claro, em volta de um buraco escuro onde se vê a parede de dentro
  const l0 = elipse(0.3, -1);
  const faixaL = [...elipse(0.3, -1, 0, Math.PI, 12), ...elipse(0.31, -0.92, Math.PI, 0, 12)];
  o.push({ f: faixaL, k: 0 }, { f: faixaL, k: 0.7, t: 1 }, { p: elipse(0.31, -0.92, 0, Math.PI, 12), c: true, ...E(0.02) });
  o.push({ f: l0, k: 0 }, { f: l0, k: 0.95, t: 2 }, { p: l0, ...E(0.02) }, { f: elipse(0.225, -0.995), k: 0 });
  if (!miudo) o.push({ p: elipse(0.2, -0.94, Math.PI * 1.12, Math.PI * 1.88, 10), c: true, fino: true, t: 5 }, { p: elipse(0.225, -0.995), fino: true, t: 1 });
  return o;
};
// GRÃO: um montinho no chão (x, y = o meio da base), que pinga na beira
export const graos = (x: number, y: number, w: number, h: number, sd = 1): VItem[] => {
  const q = rnd(sd * 37 + 3);
  const f = Array.from({ length: 13 }, (_, k) => { const u = -1 + k / 6; return [x + u * w, y - h * (1 - Math.abs(u) ** 1.4) + (k % 2 ? 0.25 : 0)]; });
  const o: VItem[] = [{ f: f.map(([a, b]) => [a, b - 0.4]), k: 0 }, { f, k: 0.75, t: 1 }];
  for (let k = 0; k < 8 + w * 1.6; k++) { const u = q() * 2 - 1; o.push({ dot: [x + u * w * 1.25, y - q() * h * 0.9 * (1 - Math.abs(u)) + 0.3 * q(), 0.2 + 0.12 * q()], t: 3 }); }
  return o;
};
