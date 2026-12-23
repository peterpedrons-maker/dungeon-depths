// A 2ª HISTÓRIA DO CONTADOR, «NOITE EM CLARO», o CANAL (planos 1 a 5 e 14; docs/cap4/historias_contador.md, seção 3): a água da cidade, a comporta, o homem da
// faixa que a cuida, a filha; o canal seco; ele, dentro dele, com metade da tábua; e os dedos. Um lugar só, no espaço, para o jogador reconhecer cada
// canto: a rua do canal fundo, com a comporta em z = 24 e a Casa no fim, para onde a água vai.
import { hash, rnd } from '../../scene/chalkdraw';
import { type Cam, fachada, Risco } from './cidadeviva';
import { cacoBarro, jarro, longe, mira, noQuadril, obraNoFim, passaros, poe, POVO, sol, sopro } from './diaviva';
import { nuvens } from './estrelaviva';
import { costas } from './gente';
import { FILHA, HOMEM, VIZINHO } from './noitefeita';
import { andando, cl, de, EM_PE, figura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;
type V3 = [number, number, number];
const CW = 1.7; // (a meia largura do canal)
const FU = 1.5; // (a fundura)
const NIVEL = -0.36; // (a água)
const CZ = 24; // (a comporta)

// ══ A TÁBUA ══ num plano qualquer: `at(u, v)` leva de [0..1 na largura, 0..1 na altura] para o desenho. `jE`, `jD` = partida desse lado
const LASCA = [[0, 0.0], [0.05, 0.14], [-0.04, 0.24], [0.06, 0.38], [-0.02, 0.5], [0.05, 0.63], [-0.05, 0.75], [0.04, 0.88], [0, 1]];
const tabua = (at: (u: number, v: number) => number[], e: number, o: { jE?: boolean; jD?: boolean; k?: number; n?: number } = {}): VItem[] => {
  const g = o.jE || o.jD ? 1.5 : 1;
  const esq = o.jE ? LASCA.map(([a, b]) => [a * g, b]) : [[0, 0], [0, 1]];
  const dir = (o.jD ? LASCA.map(([a, b]) => [1 + a * g, b]) : [[1, 0], [1, 1]]).reverse();
  const f = [...esq, ...dir].map(([a, b]) => at(a, b));
  const n = o.n ?? 4;
  const i: VItem[] = [{ f, k: 0 }, { f, k: o.k ?? 0.62, t: 1 }];
  for (let k = 1; k < n; k++) i.push({ p: [at(0.02, k / n), at(0.98, k / n)], apaga: true, e: e * 0.8, fino: e < 0.4 });
  for (let k = 0; k < n; k++) for (const [a, b] of [[0.08, 0.3], [0.42, 0.66], [0.74, 0.93]]) i.push({ p: [at(a + 0.05 * (k % 2), (k + 0.5) / n), at(b, (k + 0.45) / n)], apaga: true, fino: true });
  for (const u of [o.jE ? 0.3 : 0.12, o.jD ? 0.7 : 0.88]) i.push({ p: [at(u, 0.04), at(u, 0.96)], apaga: true, e: e * 2.4 }, { p: [at(u, 0.05), at(u, 0.95)], e: e * 1.2 });
  i.push({ p: [...f, f[0]], e });
  return i;
};
const reta = (R: Risco, x0: number, x1: number, y0: number, y1: number, z: number) => (u: number, v: number): number[] => { const q = R.L.ponto([mix(x0, x1, u), mix(y0, y1, v), z]); return q ? [q.x, q.y] : [60, 25]; };
// a mesma tábua nas mãos de alguém: (x, y) = o meio, em unidades do desenho; `w`, `h` = o tamanho; `ang` = girada
const naMao = (x: number, y: number, w: number, h: number, ang: number) => (u: number, v: number): number[] => { const a = (u - 0.5) * w; const b = (0.5 - v) * h; const c = Math.cos((ang * Math.PI) / 180); const s = Math.sin((ang * Math.PI) / 180); return [x + a * c - b * s, y + a * s + b * c]; };

// ══ O LUGAR ══
interface Canal {
  agua?: number; // a altura da água (sem isto, seco)
  corre?: number; // a pressa dela
  espuma?: number; // na comporta
  casa?: boolean;
  mais?: (R: Risco) => void;
  ceu?: VItem[];
}
const oCanal = (t: number, c: Cam, o: Canal): { g: VGrupo[]; R: Risco } => {
  const R = new Risco(c);
  R.dia = true;
  const fundo: VItem[] = [];
  const mo: V3[] = [];
  for (let k = 0; k <= 24; k++) mo.push([-190 + k * 16, 9 + 9 * Math.sin(k * 0.9) + 5 * Math.sin(k * 2.1), 260]);
  fundo.push(...R.r(mo, { t: 4, c: true }));
  if (o.casa !== false) fundo.push(...longe(obraNoFim({ alt: 1 })(R), 5));
  const ch: VItem[] = [];
  const z0 = c.p[2] - 1;
  const z1 = 96;
  for (const l of [-1, 1]) {
    const q: V3[] = [[l * CW, 0, z0], [l * CW, 0, z1], [l * 40, 0, z1], [l * 40, 0, z0]];
    ch.push(...R.f(q, 0), ...R.f(q, 0.26, 5));
    for (const x of [3.4, 5.2]) ch.push(...R.r([[l * x, 0, z0], [l * x, 0, z1]], { fino: true, t: 4 }));
    for (let z = Math.ceil(z0 / 2.4) * 2.4; z < 60; z += 2.4) ch.push(...R.r([[l * CW, 0, z], [l * 7, 0, z]], { fino: true, t: 4 }));
  }
  // a vala: as duas paredes de pedra, a da direita ao sol; o fundo, ou a água
  const y = o.agua ?? -FU;
  for (const l of [-1, 1]) {
    const q: V3[] = [[l * CW, 0, z0], [l * CW, 0, z1], [l * CW, y, z1], [l * CW, y, z0]];
    ch.push(...R.f(q, 0), ...R.f(q, l > 0 ? 0.42 : 0.1, l > 0 ? 0 : 5));
    const n = o.agua === undefined ? 4 : 1;
    for (let k = 1; k <= n; k++) ch.push(...R.r([[l * CW, (-FU * k) / 4 - 0.02, z0], [l * CW, (-FU * k) / 4 - 0.02, z1]], { fino: true, t: 5, ...(l > 0 ? { apaga: true } : {}) }));
    for (let z = Math.ceil(z0); z < 40; z += 1.1) for (let k = 0; k < n; k++) { const w = z + (k % 2) * 0.55; ch.push(...R.r([[l * CW, (-FU * k) / 4, w], [l * CW, (-FU * (k + 1)) / 4, w]], { fino: true, t: 5, ...(l > 0 ? { apaga: true } : {}) })); }
  }
  const fu: V3[] = [[-CW, y, z0], [-CW, y, z1], [CW, y, z1], [CW, y, z0]];
  ch.push(...R.f(fu, 0), ...R.f(fu, o.agua === undefined ? 0.22 : 0.05, o.agua === undefined ? 0 : 4));
  if (o.agua !== undefined) {
    const q = rnd(311);
    const v = o.corre ?? 3;
    for (let k = 0; k < 130; k++) { const x = (q() * 2 - 1) * (CW - 0.12); const l = 0.35 + 0.9 * q(); const z1b = k < 75 ? 9 : 34; const z = z0 + 1.2 + ((q() * z1b + t * v * (0.7 + 0.6 * q())) % z1b); ch.push(...R.r([0, 0.33, 0.66, 1].map((u): V3 => [x + 0.07 * Math.sin(z * 1.1 + u * 4 + k), y + 0.01, z + u * l]), { fino: k % 3 > 0, e: 0.45, c: true, t: k % 2 ? 2 : 1 })); }
    for (const l of [-1, 1]) ch.push(...R.r(Array.from({ length: 30 }, (_, k): V3 => [l * (CW - 0.04 - 0.05 * Math.sin(k * 1.7 + t * 5)), y + 0.01, z0 + k * 1.1]), { c: true, t: 1 }));
  } else {
    // a lama rachada: as placas, cada vez menores para o fundo
    const nz = 26;
    const nx = 5;
    const p = (a: number, b: number): V3 => [-CW + ((a + (a > 0 && a < nx ? 0.62 * (hash(a * 7 + 1, b * 3) - 0.5) : 0)) / nx) * 2 * CW, y + 0.01, Math.floor(z0) + b * 1.05 + 0.75 * (hash(a * 5, b * 11 + 2) - 0.5)];
    for (let b = 0; b < nz; b++) for (let a = 0; a <= nx; a++) { if (a < nx) ch.push(...R.r([p(a, b), p(a + 1, b)], { apaga: true, e: 0.8 }), ...R.r([p(a, b), p(a + 1, b)], { fino: true, t: 5 })); if (a > 0 && a < nx) ch.push(...R.r([p(a, b), p(a, b + 1)], { apaga: true, e: 0.8 }), ...R.r([p(a, b), p(a, b + 1)], { fino: true, t: 5 })); }
  }
  for (const l of [-1, 1]) ch.push(...R.r([[l * CW, 0, z0], [l * CW, 0, z1]], { e: 0.7 }), ...R.r([[l * (CW + 0.32), 0, z0], [l * (CW + 0.32), 0, z1]], { fino: true }));
  // as casas, dos dois lados
  const q = rnd(4040);
  for (const l of [-1, 1]) for (let z = -2; z < 74; z += 6) {
    const h = 3.4 + q() * 3.6;
    const lw = 4.6;
    const x = l > 0 ? 7 + q() * 0.6 : -7 - lw - q() * 0.6;
    const sd = Math.round(z * 7 + l * 31);
    if (z + 5.4 < c.p[2] + 0.3) continue;
    const d = R.dist(x + lw / 2, h / 2, z + 2.7);
    const an = h > 5 ? 2 : 1;
    R.bota(d, R.caixa(x, 0, z, x + lw, h, z + 5.4, { na: (f, at, w) => Array.from({ length: an }, (_, n) => fachada(R, sd + n, (n * h) / an, h / an, d, n === 0)(f, at, w)).flat() }));
    if (z > 24) R.bota(d + 8, R.caixa(x + l * 5, 0, z, x + l * 5 + lw, h + 3, z + 5.4, { na: fachada(R, sd + 9, h, 3, d + 8, false) }));
  }
  o.mais?.(R);
  R.o.sort((m, n) => n.d - m.d);
  return { R, g: [{ i: o.ceu ?? [...sol(26, 4, 4, t), ...nuvens(t + 62), ...passaros(t, 70, 3, 6, 1.3, 2.6)], ferve: 3, t: 0 }, { i: fundo, ferve: 0 }, { i: ch, ferve: 0, treme: 0 }, { i: R.o.flatMap((x) => x.i), ferve: 2, treme: 0.07 }] };
};

// os dois pilares, com a barra de dentes, e a laje por onde se atravessa; `lado` = o toco que ficou preso no da direita
const pilares = (R: Risco, o: { toco?: boolean } = {}): void => {
  const p: VItem[] = [];
  p.push(...R.caixa(-CW - 0.1, 0, CZ + 0.35, CW + 0.1, 0.16, CZ + 1.05, { fr: 0.4, to: 0.5 }));
  R.bota(R.dist(0, 0.5, CZ) + 0.8, p, true);
  const i: VItem[] = [];
  for (const l of [-1, 1]) {
    const a = l * CW - 0.34;
    i.push(...R.caixa(a, -FU, CZ - 0.32, a + 0.68, 2.0, CZ + 0.32, { fr: 0.5 }), ...R.caixa(a - 0.12, 2.0, CZ - 0.42, a + 0.8, 2.22, CZ + 0.42, { fr: 0.6 }));
    i.push(...R.r(Array.from({ length: 9 }, (_, k): V3 => [a + 0.04 + k * 0.075, k % 2 ? 1.78 : 1.58, CZ - 0.33]), { apaga: true, e: 0.6 }), ...R.r([[a, 1.45, CZ - 0.33], [a + 0.68, 1.45, CZ - 0.33]], { apaga: true, fino: true }));
    for (const y of [0.9, 0.3, -0.35, -0.95]) i.push(...R.r([[a, y, CZ - 0.33], [a + 0.68, y, CZ - 0.33]], { apaga: true, fino: true }));
  }
  if (o.toco) i.push(...tabua(reta(R, 0.72, CW - 0.32, -FU, 0.35, CZ - 0.2), 0.5, { jE: true }));
  R.bota(R.dist(0, 0.5, CZ), i, true);
};
// a comporta fechada, ou erguida `s` metros
const comporta = (R: Risco, s: number): void => R.bota(R.dist(0, 0.5, CZ) - 0.1, tabua(reta(R, -CW + 0.3, CW - 0.3, -FU + s, -0.02 + s, CZ - 0.1), 0.6, { n: 4 }), true);

// a água branca, onde ela bate: a gota que salta em arco (um risco e a ponta), e a crista desfeita na superfície
const respingo = (x: number, y: number, k: number, t: number, n: number, f: number): VItem[] => {
  if (f < 0.1) return [];
  const u = (t * (1.7 + 0.8 * hash(n, 11)) + hash(n, 12)) % 1;
  const vx = (hash(n, 13) - 0.5) * 1.1;
  const at = (v: number): number[] => [x + vx * v * k, y - (0.3 + 0.35 * hash(n, 14)) * 4 * v * (1 - v) * k * f];
  const o: VItem[] = [{ p: [at(Math.max(0, u - 0.2)), at(Math.max(0.02, u - 0.08)), at(u)], c: true, e: n % 3 ? 0.3 : 0.45, t: 3 }];
  if (n % 2) o.push({ dot: [...(at(Math.min(1, u + 0.1)) as [number, number]), 0.26], t: 3 });
  const w = (0.16 + 0.2 * hash(n, 15)) * k;
  o.push({ p: [-1, -0.5, 0, 0.5, 1].map((a, i) => [x + a * w, y + 0.05 * k * Math.sin(t * 11 + i * 2.1 + n * 1.7)]), c: true, e: 0.45, t: 3 });
  return o;
};
// ══ A VIDA NA BEIRA ══
const pato = (x: number, y: number, k: number, t: number, d: number, seco: boolean): VItem[] => {
  const s = 0.2 * k;
  const b = seco ? 0 : 0.05 * k * Math.sin(t * 3 + x);
  const f = [[-1.5, -0.5], [-1.1, -0.1], [0.3, -0.05], [0.9, -0.35], [0.8, -0.9], [0.1, -1.05], [-0.9, -0.95]].map(([a, c]) => [x + a * s * d, y + b + c * s - (seco ? 0.4 * s : 0)]);
  const h = [x + 1.05 * s * d, y + b - 1.55 * s - (seco ? 0.4 * s : 0)];
  return [...(seco ? [{ p: [[x, y - 0.5 * s], [x + 0.1 * s, y]], fino: true } as VItem] : []), { f, k: 0 }, { f, k: 0.85, t: 1 }, { p: [...f, f[0]], c: true }, { p: [[x + 0.7 * s * d, y + b - 0.8 * s], h], e: s * 0.4 }, { f: roda(h[0], h[1], s * 0.42, 9), k: 0.95 }, { p: [h, [h[0] + 0.8 * s * d, h[1] + 0.12 * s]], e: s * 0.22 }];
};
const peixe = (x: number, y: number, k: number, ang: number, bate: number): VItem[] => {
  const s = 0.2 * k;
  const c = Math.cos(ang);
  const n = Math.sin(ang);
  const at = ([a, b]: number[]) => { const q = b + bate * 0.35 * a * a * Math.sign(a); return [x + (a * c - q * n) * s, y + (a * n + q * c) * s]; };
  const f = [[1.4, 0], [0.7, -0.45], [-0.5, -0.4], [-1.1, -0.08], [-1.8, -0.55], [-1.6, 0], [-1.8, 0.5], [-1.1, 0.08], [-0.5, 0.4], [0.7, 0.45]].map(at);
  return [{ f: f.map(([a, b]) => [x + (a - x) * 1.18, y + (b - y) * 1.3]), k: 0 }, { f, k: 0.88, t: 1 }, { p: [...f, f[0]] }, { p: [[0.65, -0.35], [0.45, 0], [0.65, 0.35]].map(at), c: true, apaga: true, fino: true }, { f: roda(...(at([0.95, -0.12]) as [number, number]), s * 0.1, 6), k: 0 }, ...[0, -0.45].map((u): VItem => ({ p: [[u, -0.25], [u - 0.15, 0], [u, 0.25]].map(at), c: true, apaga: true, fino: true }))];
};
const horta = (x: number, y: number, k: number, t: number, m: boolean, n: number): VItem[] => {
  const o: VItem[] = [];
  const h = (m ? 0.42 : 0.55) * k;
  const v = m ? 0 : 0.05 * k * Math.sin(t * 2.4 + n);
  for (const l of [-1, 0, 1]) {
    // (viva, as folhas sobem e se abrem; murcha, o talo se dobra e elas pendem)
    const p = m ? [[x + l * 0.05 * k, y], [x + l * 0.1 * k, y - h * 0.62], [x + (l * 0.22 + 0.06) * k, y - h * 0.6], [x + (l * 0.3 + 0.08) * k, y - h * 0.22]] : [[x + l * 0.05 * k, y], [x + l * 0.12 * k, y - h * 0.6], [x + l * 0.24 * k + v, y - h * (1.05 - 0.2 * Math.abs(l))]];
    o.push({ p, c: true, t: 1 });
    const c = p[p.length - 1];
    const f = m ? [[c[0], c[1] - 0.02 * k], [c[0] + 0.05 * k, c[1] + 0.07 * k], [c[0] - 0.02 * k, c[1] + 0.16 * k]] : [[c[0] - 0.1 * k, c[1] + 0.1 * k], [c[0], c[1] - 0.1 * k], [c[0] + 0.12 * k, c[1] + 0.06 * k]];
    o.push({ f, k: 0 }, { f, k: m ? 0.45 : 0.85, t: m ? 1 : 2 }, { p: [...f, f[0]], c: true, fino: true, t: m ? 5 : 1 });
  }
  return o;
};
const DE_JOELHOS = (d: number, i: number): Pose => ({ le: [d * 16, d * -84], ld: [d * 4, d * -88], be: [d * 40, d * 60], bd: [d * 44, d * 66], inc: d * i });
// quem vive na beira, pela ordem em que a câmera passa. `s` = seco: os mesmos, nos mesmos lugares, parados, a olhar para baixo
const naBeira = (R: Risco, t: number, s: boolean): void => {
  const v = (x: number) => (s ? 0.12 : 1) * sopro(t, x * 9);
  // à esquerda: quem enche um jarro; depois, só olha o jarro vazio
  poe(R, -2.15, 0, 7.4, (x, y, k) => (s ? figura(x, y, 1.6 * k, { ...EM_PE, be: [-8, -3], bd: [10, 5], inc: 5, cab: 14 }, { ...POVO[0], rosto: 1, vento: 0.1 }) : [...figura(x, y, 1.6 * k, { ...DE_JOELHOS(1, 24 + 4 * Math.sin(t * 2.2)), cab: 6 }, { ...POVO[0], rosto: 1, vento: v(1), pegaD: [x + 0.62 * k, y - 0.02 * k + 0.07 * k * Math.sin(t * 2.2), -1], pegaE: [x + 0.5 * k, y - 0.14 * k, -1] }), ...jarro(x + 0.75 * k, y + 0.42 * k + 0.07 * k * Math.sin(t * 2.2), 0.6 * k, 38)]));
  for (const [x, z, h, n] of [[-2.5, 9.4, 0.62, 0], [-3.1, 9.9, 0.8, 1], [-2.3, 10.3, 0.5, 2]] as const) poe(R, x, 0, z, (a, b, k) => jarro(a, b, h * k, s && n === 2 ? 96 : 0));
  for (let r = 0; r < 4; r++) for (let n = 0; n < 5; n++) poe(R, -2.3 - n * 0.62, 0, 12.2 + r * 1.2, (x, y, k) => horta(x + 0.1 * k * (r % 2), y, k * (0.9 + 0.3 * hash(r, n)), t, s, r * 5 + n));
  poe(R, -3.4, 0, 18.6, (x, y, k) => figura(x, y, 1.7 * k, s ? { ...EM_PE, cab: 12, inc: 3 } : andando(t * 5, 1), { ...POVO[1], jarro: !s, rosto: 1, vento: v(3) }));
  // à direita: os pés de alguém, bem na beira; quem lava um pano; as crianças
  poe(R, 2.25, 0, 5.6, (x, y, k) => figura(x, y, 1.72 * k, s ? { ...EM_PE, cab: -12, inc: -3 } : { ...andando(t * 5.4, -1), bd: [30, 60] }, { ...POVO[3], rosto: -1, vento: v(6) }));
  poe(R, 2.2, 0, 10.6, (x, y, k) => {
    if (s) return figura(x, y, 1.62 * k, { ...EM_PE, be: [-16, 10], bd: [12, -8], inc: -4, cab: -14 }, { ...POVO[2], rosto: -1, vento: 0.1 });
    const m = 0.14 * k * Math.sin(t * 7);
    const pn = [[x - 0.55 * k + m, y - 0.1 * k], [x - 0.74 * k + m, y + 0.02 * k], [x - 0.9 * k, y + 0.26 * k], [x - 0.68 * k, y + 0.34 * k], [x - 0.5 * k, y + 0.12 * k]];
    return [...figura(x, y, 1.62 * k, { ...DE_JOELHOS(-1, 26), cab: -4 }, { ...POVO[2], rosto: -1, vento: v(5), pegaE: [x - 0.72 * k + m, y - 0.02 * k, 1], pegaD: [x - 0.56 * k + m, y - 0.1 * k, 1] }), { f: pn, k: 0 }, { f: pn, k: 0.8 }, { p: [...pn, pn[0]], c: true }, { p: [pn[1], [x - 0.7 * k, y + 0.28 * k]], apaga: true, fino: true }];
  });
  for (const [x, z, h, f] of [[2.9, 14.5, 1.12, 0], [3.6, 15.4, 1.02, 2]] as const) poe(R, x, 0, s ? z : z + 1.6 * ((t * 1.1) % 2), (a, b, k) => figura(a, b, h * k, s ? { ...EM_PE, cab: -12 } : { ...andando(t * 12 + f, 1, 0.8), be: f ? [-110, -150] : [40, 100] }, { crianca: true, saia: 0.1, listras: 1, cabelo: f ? 'curto' : 'pano', rosto: s ? -1 : 0, ri: s ? 0 : 0.8, vento: v(9) }));
  poe(R, 2.6, 0, 18.2, (a, b, k) => [...jarro(a, b, 0.7 * k), ...jarro(a + 0.55 * k, b + 0.05 * k, 0.5 * k)]);
  // dentro da vala
  const y = s ? -FU : NIVEL;
  for (const [x, z, d] of [[-1.15, 12.2, 1], [-0.75, 13.6, 1], [-1.2, 15.4, 1]] as const) poe(R, x + (s ? 0 : 0.25 * Math.sin(t * 0.8 + z)), y, z + (s ? 0 : 0.5 * t), (a, b, k) => pato(a, b, k * 1.2, t, d, s), 0.4);
  if (s) {
    poe(R, -0.7, -FU, 11.4, (a, b, k) => jarro(a, b, 0.62 * k, 172), 0.4);
    poe(R, -0.55, -FU, 8.2, (a, b, k) => peixe(a, b - 0.08 * k, 1.7 * k, 0.12, 0), 0.4);
    poe(R, 0.8, -FU, 15.6, (a, b, k) => peixe(a, b - 0.06 * k, 1.3 * k, 2.8, 0), 0.4);
    poe(R, -1.0, -FU, 17.4, (a, b, k) => cacoBarro(a, b, 0.2 * k, 1, 4), 0.4);
  } else {
    // um peixe que salta
    const u = cl((t - 0.9) / 0.75);
    if (u > 0 && u < 1) poe(R, 0.5, NIVEL, 11 + 1.4 * u, (a, b, k) => [...peixe(a, b - 1.0 * k * 4 * u * (1 - u) * 0.62, 1.05 * k, mix(-1.0, 1.1, u), 0.6 * Math.sin(t * 24))], 0.6);
    for (const [t0, z] of [[0.9, 11], [1.65, 12.4]]) { const w = t - t0; if (w > 0 && w < 0.8) poe(R, 0.5, NIVEL, z, (a, b, k) => [{ p: roda(a, b, (0.15 + 0.7 * w) * k, 16, (0.05 + 0.2 * w) * k), t: 2, fino: w > 0.4 }, ...[-1, 0, 1].map((n): VItem => ({ dot: [a + n * 0.3 * w * k * 2, b - (0.7 * w - 1.4 * w * w) * 2 * k, 0.3], t: 2 }))], 0.5); }
  }
};
// a filha, sentada na beira, junto da comporta
const naBeirada = (R: Risco, t: number, bate: number, z = CZ - 3.1): void => poe(R, CW + 0.12, 0.04, z, (x, y, k) => {
  const a = bate * Math.sin(t * 8.5);
  const o = noQuadril(x, y - 0.03 * k, 1.16 * k, { le: [-80 - 8 * a, -6 - 30 * a], ld: [-74 + 8 * a, -4 + 30 * a], be: [-12, -26], bd: [34, 20], inc: 5 + 2 * a, cab: bate > 0.1 ? 5 * Math.sin(t * 3) : -13 }, { ...FILHA, rosto: -1, ri: bate > 0.1 ? 0.9 : 0, vento: 0.2 + 0.5 * sopro(t, 60) });
  if (bate > 0.1) for (let n = 0; n < 9; n++) { const w = (t * 1.9 + n * 0.21) % 0.62; const vx = -1.3 + 2.2 * hash(n, 5); o.push({ dot: [x + (-0.4 + vx * w) * k, y + (0.36 - 2.4 * w + 4.6 * w * w) * k, 0.24 + 0.2 * hash(n, 2)], t: 2 }); }
  return o;
}, 0.3);

// ══ 1 · A ÁGUA ══ rente a ela, até a comporta: ele a ergue; a filha bate os pés
const CAM1 = (u: number): Cam => { const e = suave(cl(u)) * 0.55 + cl(u) * 0.45; return { p: [mix(0.1, 0.32, e), mix(0.34, 1.2, e), mix(3.2, 18.0, e)], yaw: mix(0, -1.5, e), pitch: mix(1.5, -7, e), f: 62 }; };
const naComporta = (R: Risco, t: number, s: number, forca: number): void => {
  // (ele fica na laje de trás, e a tábua está entre ele e nós)
  const q = R.L.ponto([0, 0.16, CZ + 0.62]);
  const m = R.L.ponto([0, -0.02 + s, CZ - 0.1]);
  if (!q || !m) return;
  const h = 1.78 * q.k;
  R.bota(R.dist(0, 0.5, CZ) + 0.35, figura(q.x, q.y, h, { ...EM_PE, le: [mix(-30, -10, s / 0.62), mix(34, 4, s / 0.62)], ld: [mix(32, 11, s / 0.62), mix(-34, -4, s / 0.62)], inc: 0, cab: 3 * Math.sin(t * 2) }, { ...HOMEM, rosto: 0, vento: sopro(t, 40), pegaE: [m.x - 0.4 * m.k, m.y - 0.1 * m.k, 1], pegaD: [m.x + 0.4 * m.k, m.y - 0.1 * m.k, -1] }), true);
  void forca;
};
export const aAgua = (t: number): VCena => {
  const s = 0.62 * salta(t, 2.75, 3.3);
  const ab = de(t, 2.8, 3.1);
  const { g } = oCanal(t, CAM1(t / 3.6), {
    agua: NIVEL, corre: 3.2 + 2.4 * ab,
    mais: (R) => {
      naBeira(R, t, false);
      pilares(R);
      naComporta(R, t, s, ab);
      comporta(R, s);
      naBeirada(R, t, 1);
      if (ab > 0) R.bota(R.dist(0, 0, CZ) - 0.6, Array.from({ length: 26 }, (_, k): VItem[] => { const q = R.L.ponto([(hash(k, 1) * 2 - 1) * 1.3, NIVEL + 0.02, CZ - 0.2 - 0.5 * hash(k, 3)]); return q ? respingo(q.x, q.y, q.k, t, k, ab) : []; }).flat(), true);
    },
  });
  return { g, dia: 1 };
};
// ══ 2 · SECO ══ o mesmo caminho, quadro por quadro. Nada se mexe
export const seco = (t: number): VCena => {
  const { g } = oCanal(20, CAM1((t / 4) * 1.25), { ceu: [...sol(26, 4, 4, t), ...nuvens(82 + t * 0.3)], mais: (R) => { naBeira(R, t, true); pilares(R, { toco: true }); naBeirada(R, t, 0); } });
  return { g, dia: 1 };
};

// alguém de pé, sem a sombra comprida (na beira ela cairia dentro da vala)
const pessoa = (R: Risco, x: number, y: number, z: number, h: number, p: Pose, r: Roupa, v: number): void => { const q = R.L.ponto([x, y, z]); if (!q || q.z < 2 || q.x < -14 || q.x > 134) return; const a = h * q.k; R.bota(R.dist(x, 0.8, z), [{ f: roda(q.x + 0.1 * a, q.y, 0.2 * a, 12, 0.03 * a), k: 0 }, ...figura(q.x, q.y, a, p, { ...r, vento: v })], true); };
// ══ A FILA ══ quem para na beira da esquerda: [onde, quando chega, a roupa, a altura]
const FILA: [number, number, Roupa, number][] = [[23.1, 0.3, POVO[1], 1.72], [22.3, 0.66, POVO[2], 1.62], [21.5, 1.0, POVO[3], 1.74], [20.7, 1.3, POVO[0], 1.6], [19.85, 1.46, { crianca: true, saia: 0.1, listras: 1, cabelo: 'pano' }, 1.15], [18.75, 0.15, VIZINHO, 1.84]];
const aFila = (R: Risco, t: number, cab: number): void => FILA.forEach(([z, t0, r, h], n) => {
  const u = cl((t - t0 + 0.9) / 1.0);
  const x = mix(-6.4, r === VIZINHO ? -1.95 : -2.1 - 0.3 * (n % 3), 1 - (1 - u) ** 1.7);
  pessoa(R, x, 0, z, h, u < 1 ? andando(t * 8 + n, 1, 0.2) : { ...EM_PE, be: [-10, -4], bd: [n % 3 ? 10 : 30, n % 3 ? 4 : -20], inc: 3, cab }, { ...r, rosto: 1 }, sopro(t, n * 9) * 0.6);
});
// ══ 3 · DENTRO DO CANAL ══ a comporta arrebentada, e ele lá embaixo, com metade da tábua nas mãos. No alto da beira, a cidade chega e para
const CAM3 = mira([1.0, 2.3, 15.6], [-0.35, -0.42, 22], 92);
const PX = 0.15; // (onde ele está)
const PZ = 21.6;
export const quebrada = (t: number): VCena => {
  const { g } = oCanal(20, CAM3, {
    ceu: [...sol(12, 0, 4, t), ...nuvens(90 + t)],
    mais: (R) => {
      pilares(R, { toco: true });
      aFila(R, t, 11);
      pessoa(R, 2.3, 0, 21.4, 1.16, { ...EM_PE, be: [-12, 20], bd: [14, -20], cab: -14, inc: -3 }, { ...FILHA, rosto: -1 }, sopro(t, 70));
      const q = R.L.ponto([PX, -FU, PZ]);
      if (!q) return;
      const h = 1.78 * q.k;
      const olha = de(t, 0.9, 1.3); // (ergue os olhos para eles)
      const bx = q.x + 0.4;
      const by = q.y - 0.36 * h - 0.6 * Math.sin(t * 2) * 0.3;
      const w = 1.5 * q.k;
      const a = -7 + 2 * Math.sin(t * 1.7);
      const at = naMao(bx, by, w, 0.5 * q.k, a);
      const mE = at(0.1, 0.05);
      const mD = at(0.9, 0.05);
      const pe: VItem[] = [{ f: roda(q.x, q.y + 0.4, 0.22 * h, 14, 0.04 * h), k: 0 }];
      const el = figura(q.x, q.y, h, { ...EM_PE, le: [-9, -3], ld: [10, 5], cab: mix(4, -8, olha) }, { ...HOMEM, rosto: olha > 0.5 ? -1 : 0, vento: sopro(t, 60), pegaE: [mE[0], mE[1], 1], pegaD: [mD[0], mD[1], -1] });
      R.bota(R.dist(PX, 0, PZ) - 1.4, [...pe, ...cacoLasca(q.x - 0.9 * q.k, q.y + 0.35 * q.k, 0.5 * q.k, 0.2), ...cacoLasca(q.x + 1.1 * q.k, q.y - 0.1 * q.k, 0.36 * q.k, -0.5), ...el.slice(0, 0), ...figuraComTabua(el, tabua(at, 0.55, { jD: true, n: 2 }), mE, mD, h)], true);
    },
  });
  return { g, dia: 1 };
};
// lascas de madeira no chão
const cacoLasca = (x: number, y: number, l: number, a: number): VItem[] => { const c = Math.cos(a) * l; const s = Math.sin(a) * l * 0.4; const f = [[x - c, y - s], [x + c * 0.6, y + s - 0.14 * l], [x + c, y + s], [x - c * 0.9, y - s + 0.2 * l]]; return [{ f, k: 0 }, { f, k: 0.7, t: 1 }, { p: [...f, f[0]], fino: true }]; };
// quem segura a tábua na frente do corpo: o corpo, a tábua, e as pontas dos dedos por cima da beira dela
const figuraComTabua = (f: VItem[], tb: VItem[], a: number[], b: number[], h: number): VItem[] => [...f, ...tb, ...[a, b].flatMap((m, n) => [-1, 0, 1].map((k): VItem => ({ p: [[m[0] + k * 0.016 * h, m[1] - 0.022 * h], [m[0] + k * 0.017 * h + (n ? -1 : 1) * 0.004 * h, m[1] + 0.022 * h]], e: 0.0125 * h, t: 3 })))];

// ══ 4 · ELE QUER EXPLICAR ══ do alto da beira para ele: ergue a tábua, mostra; encosta-a no toco de onde ela se partiu; abre as palmas
const CAM4 = mira([-3.1, 2.6, 17.2], [-0.35, -0.42, 23], 118);
export const elaPartiu = (t: number): VCena => {
  let bal: number[] = [60, 10];
  const { g } = oCanal(20, CAM4, {
    ceu: [...nuvens(94 + t)],
    mais: (R) => {
      pilares(R, { toco: true });
      pessoa(R, 2.35, 0, 21.9, 1.16, { ...EM_PE, be: [-12, 30], bd: [14, -30], cab: -13, inc: -3 }, { ...FILHA, rosto: -1 }, sopro(t, 70));
      const leva = suave((t - 1.35) / 0.65); // (até o toco: encosta aos 2,0)
      const larga = suave((t - 2.25) / 0.5);
      const X = mix(-0.5, -1.32, suave(leva / 0.6));
      const q = R.L.ponto([X, -FU, 22.6]);
      const e = R.L.ponto([0.02, -FU + 0.93, CZ - 0.5]);
      if (!q || !e) return;
      const h = 1.78 * q.k;
      const er = suave(t / 0.55) * (1 - leva);
      const w = 1.45 * q.k;
      const hh = mix(0.62 * q.k, 0.62 * q.k, leva);
      // (primeiro para o lado, por cima dele; só depois desce: nunca passa na frente da cabeça)
      const lado = suave(leva / 0.6);
      const desce = suave((leva - 0.45) / 0.55);
      const bx = mix(q.x + 0.3, e.x, lado);
      const by = mix(mix(q.y - 1.16 * h, q.y - 1.27 * h, er), e.y, desce) + (t < 1.35 ? 0.4 * Math.sin(t * 5) : 0);
      // (encostada, fica em pé, no lugar dela, com a parte partida contra a parte partida)
      const at = naMao(bx, by, w, mix(hh, 1.05 * q.k, desce), mix(-4 + 3 * Math.sin(t * 3), 0, leva));
      const mE = at(0.12, 0.04);
      const mD = at(0.86, 0.04);
      const pose: Pose = { ...EM_PE, le: [-12, -4], ld: [14, 4], be: [-58 - 4 * Math.sin(t * 3), -112], bd: [58 + 4 * Math.sin(t * 3 + 1), 112], inc: mix(4 * leva, -2, larga), cab: -4 + 3 * Math.sin(t * 2.4) * larga };
      const mos: number[][] = [];
      const el = figura(q.x, q.y, h, pose, { ...HOMEM, aberta: larga > 0.4, rosto: leva > 0.3 && larga < 0.3 ? 1 : -1, vento: sopro(t, 60), ...(larga < 0.35 ? { pegaE: [mE[0], mE[1], 1], pegaD: [mix(mD[0], at(0.5, 0.1)[0], leva), mix(mD[1], at(0.5, 0.1)[1], leva), leva > 0.5 ? 1 : -1] } : {}) }, mos);
      const tb = tabua(at, 0.55, { jD: true, n: leva > 0.5 ? 3 : 2 });
      R.bota(R.dist(X, 0, 22.6) - 1.4, [{ f: roda(q.x, q.y + 0.4, 0.2 * h, 14, 0.04 * h), k: 0 }, ...(leva < 0.3 ? figuraComTabua(el, tb, mE, mD, h) : [...tb, ...el])], true);
      bal = [q.x, q.y - h * 0.93];
    },
  });
  // a fila, de costas, perto de nós: três cabeças que olham para baixo
  const nuca: VItem[] = [];
  for (const [x, y, r, cab, c] of [[116, 47, 9, 'curto', -7], [6, 45, 8.4, 'coque', 8]] as [number, number, number, 'coque' | 'tranca' | 'curto', number][]) nuca.push(...longe(costas(x, y + 0.2 * Math.sin(t * 1.4 + x), r, { cab: c, cabelo: cab === 'coque' ? 'tranca' : cab, bordado: 1, vento: 0.1 + 0.05 * Math.sin(t * 2), t }), 1));
  g.push({ i: nuca, ferve: 2 });
  return { g, dia: 1, b: [{ w: ['eu'], x: bal[0] - 21, y: bal[1] - 5, tx: bal[0] - 4, ty: bal[1] + 3, s: 1.45, k: salta(t, 0.8, 1.08) }] };
};

// ══ 5 · OS DEDOS ══ do lugar dele, de baixo: a fila contra o céu. O vizinho baixa a cabeça e aponta. Outro. Todos. O balão EU racha, e vira pó
const RACHA5 = 2.2;
export const osDedos = (t: number): VCena => {
  const g: VGrupo[] = [];
  g.push({ i: [...sol(103, 1, 4.2, t), ...nuvens(70 + t), ...passaros(t, 8, -1, 5, 1.3, 4)], ferve: 3, t: 0 });
  // os telhados, atrás, baixos
  const te: VItem[] = [];
  const q = rnd(61);
  for (let x = -8; x < 126; x += 13 + q() * 5) { const h = 9 + q() * 11; const w = 12 + q() * 6; const f = [[x, 40], [x, 36 - h], [x + w, 36 - h], [x + w, 40]]; te.push({ f, k: 0 }, { f, k: 0.12, t: 5 }, { p: f, t: 5 }, { p: Array.from({ length: 13 }, (_, k) => [x + (k * w) / 12, 37.4 - h + (k % 2) * 1.2]), fino: true, t: 5 }, { f: [[x + w * 0.4, 28], [x + w * 0.4, 25], [x + w * 0.55, 25], [x + w * 0.55, 28]], k: 0 }); }
  g.push({ i: te, ferve: 0 });
  // a parede da vala, que sobe até os pés deles
  const TOPO = 40;
  const pa: VItem[] = [{ f: [[-6, TOPO], [126, TOPO], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, TOPO], [126, TOPO], [126, 64], [-6, 64]], k: 0.2, t: 5 }, { f: [[-6, TOPO], [126, TOPO], [126, TOPO + 2.4], [-6, TOPO + 2.4]], k: 0.5, t: 1 }, { p: [[-6, TOPO], [126, TOPO]], e: 0.9 }, { p: [[-6, TOPO + 2.4], [126, TOPO + 2.4]], e: 0.5 }];
  for (let r = 0; r < 4; r++) { const y = TOPO + 2.4 + r * 6; pa.push({ p: [[-6, y + 6], [126, y + 6]], fino: true, t: 5 }); for (let k = 0; k < 9; k++) { const x = -4 + k * 16 + (r % 2) * 8; pa.push({ p: [[60 + (x - 60) * (1 + r * 0.05), y], [60 + (x - 60) * (1.05 + r * 0.05), y + 6]], fino: true, t: 5 }); } }
  // (a marca de até onde vinha a água)
  pa.push({ p: Array.from({ length: 23 }, (_, k) => [-6 + k * 6, 46.4 + 0.5 * Math.sin(k * 1.9)]), c: true, t: 4, e: 0.7 });
  // ── a fila ── [x, a altura, quando aponta, a roupa]
  const L: [number, number, number, Roupa][] = [[6, 31.5, 1.85, POVO[1]], [25, 30.5, 1.4, POVO[2]], [45, 34, 0.6, VIZINHO], [76, 32, 1.6, POVO[3]], [95, 30.5, 1.72, { ...POVO[2], listras: 3 }], [114, 32.5, 2.0, { ...POVO[1], listras: 2 }]];
  const fi: VItem[] = [];
  const fr: VItem[] = [];
  // (mais gente, atrás, nos vãos)
  const tr2: VItem[] = [];
  for (const [n, [x, h]] of [[15.5, 28], [35.5, 27.5], [61, 29], [85.5, 28], [104.5, 28.5]].entries()) tr2.push(...figura(x, TOPO + 0.4, h, { ...EM_PE, cab: (x < 60 ? 9 : -9) }, { ...POVO[(n + 1) % 4], rosto: x < 58 ? 1 : x > 62 ? -1 : 0, vento: sopro(t, x) }));
  g.push({ i: longe(tr2, 4), ferve: 3 });
  L.forEach(([x, h, t0, r], n) => {
    const a = salta(t, t0, t0 + 0.32);
    const l = x < 60 ? 1 : -1;
    // (para onde aponta: para baixo e para o meio, onde ele está)
    const tr = 1.4 * Math.sin(t * 6 + n) * cl(a);
    const viz = n === 2;
    const baixa = viz ? de(t, 0.05, 0.4) * (1 - 0.35 * de(t, 0.7, 1.1)) : 0;
    // (cada um a seu modo: alto, baixo, esticado, dobrado)
    const [a1, a2] = [[34, 44], [70, 82], [52, 60], [84, 66], [40, 62], [58, 50]][n];
    const br: [number, number] = [l * (a1 * a + (1 - a) * 10) + tr, l * (a2 * a + (1 - a) * 4) + tr];
    const po: Pose = { ...EM_PE, be: l > 0 ? [-14, -8] : br, bd: l > 0 ? br : [14, 8], inc: l * (1 + 3 * cl(a)), cab: l * (11 + 12 * baixa) };
    (viz ? fr : fi).push(...figura(x, TOPO + 0.6, h, po, { ...r, rosto: l as 1 | -1, vento: 0.6 * sopro(t, x), ...(a > 0.25 ? (l > 0 ? { dedoD: true } : { dedoE: true }) : {}) }));
  });
  g.push({ i: fi, ferve: 2 }, { i: fr, ferve: 2 }, { i: pa, ferve: 0 });
  // ele, embaixo, de costas: só a cabeça com a faixa
  g.push({ i: costas(60, 48.6 + 0.2 * Math.sin(t * 1.6) + 1 * de(t, 2.2, 3), 4.7, { cab: 3 * Math.sin(t * 0.9) - 6 * de(t, 2.3, 3), cabelo: 'curto', bordado: 1, vento: 0.14 + 0.08 * Math.sin(t * 2), t, faixa: true }), ferve: 2 });
  // o balão EU: as rachas, os cacos, o pó
  const s = t - RACHA5;
  const ex = 82;
  const ey = 48.5;
  const po: VItem[] = [];
  if (s > -0.3 && s < 0.32) for (const [k, a] of [0.5, 1.7, 2.9, 4.0, 5.2].entries()) { const u = cl((s + 0.3) / 0.35); po.push({ p: [0, 1, 2, 3].map((n) => [ex + Math.cos(a + 0.3 * Math.sin(n * 2 + k)) * n * 2.6 * u, ey + Math.sin(a + 0.3 * Math.sin(n * 2 + k)) * n * 1.9 * u]), apaga: true, e: 0.9 }); }
  if (s > 0.1) {
    const v = s - 0.1;
    for (let k = 0; k < 90; k++) { const a = hash(k, 1) * TAU; const r = 7 * Math.sqrt(hash(k, 2)); const cai = 3 * v + 11 * v * v * (0.3 + 0.7 * hash(k, 3)); const x = ex + Math.cos(a) * r * (1 + 0.5 * v) + 3 * v * (hash(k, 4) - 0.3); const y = ey + Math.sin(a) * r * 0.66 + cai; if (y < 62 && hash(k, 6) > v * 0.62) po.push(k % 5 ? { dot: [x, y, 0.4 * (1 - 0.4 * v)], t: k % 3 ? 1 : 3 } : { f: roda(x, y, 0.9 * (1 - 0.5 * v), 5), k: 0.8, t: 2 }); }
  }
  g.push({ i: po });
  const kb = (a: number, b = 9) => salta(t, a, a + 0.28) * (1 - de(t, b, b + 0.3));
  return {
    g, dia: 1,
    b: [
      { w: ['eu'], x: ex, y: ey, tx: 66, ty: 50.5, s: 1.2 * (1 + 0.04 * (s > -0.3 && s < 0.1 ? Math.sin(t * 60) : 0)), k: s < 0.12 ? 1 : 0 },
      { w: ['ele'], x: 33, y: 0, tx: 42, ty: 11.5, s: 1.3, k: kb(0.6) },
      { w: ['ele'], x: 13.5, y: 2, tx: 22, ty: 14, s: 1, k: kb(1.4) },
      { w: ['ele'], x: 88, y: 1, tx: 79, ty: 13, s: 1.05, k: kb(1.6) },
    ],
  };
};

// ══ 14 · A TÁBUA NOVA ══ o mesmo lugar do plano 3: ele e o vizinho a encaixam juntos, um de cada lado. A água volta
const ENCAIXA14 = 0.6;
export const aguaVolta = (t: number): VCena => {
  const s = t - 1.4;
  const nv = s < 0 ? undefined : mix(-FU + 0.05, -0.92, suave(s / 1.7));
  const cai = 1 - cl(t / ENCAIXA14) ** 2; // (desce no encaixe)
  const bat = t > ENCAIXA14 && t < 1 ? Math.exp(-(t - ENCAIXA14) * 9) * Math.sin((t - ENCAIXA14) * 50) : 0;
  const { g } = oCanal(t + 20, CAM3, {
    agua: nv, corre: 4.4,
    ceu: [...sol(12, 0, 4, t), ...nuvens(96 + t)],
    mais: (R) => {
      const ri = de(t, 1.6, 2.0);
      // a gente na beira: agora se mexe, ri, ergue os braços
      FILA.filter(([z, , r]) => r !== VIZINHO && z !== 20.7).forEach(([z, , r, h], n) => { const p = Math.max(0, Math.sin(t * 7 + n * 1.3)) * ri; pessoa(R, -2.05 - 0.25 * (n % 3), 0.1 * p, z, h, { ...EM_PE, be: [mix(-10, n % 2 ? -158 : -12, ri), mix(-4, n % 2 ? -176 : -6, ri)], bd: [mix(12, n % 2 ? 14 : 158, ri), mix(4, n % 2 ? 6 : 176, ri)], inc: 4, cab: 8 - 6 * ri }, { ...r, rosto: 1, ri }, sopro(t, n * 9)); });
      pilares(R);
      const y0 = -FU + 0.55 * cai;
      R.bota(R.dist(0, 0.5, CZ) - 0.1, [...tabua(reta(R, -CW + 0.3, CW - 0.3, y0, y0 + 1.75, CZ - 0.1), 0.6, { n: 5, k: 0.4 })], true);
      // a água que entra por baixo dela, e vem
      if (s > -0.1 && nv !== undefined) R.bota(R.dist(0, 0, CZ) - 0.7, Array.from({ length: 34 }, (_, k): VItem[] => { const q2 = R.L.ponto([(hash(k, 1) * 2 - 1) * 1.35, nv + 0.03, CZ - 0.3 - 1.2 * hash(k, 3)]); return q2 ? respingo(q2.x, q2.y, q2.k * 1.25, t, k, cl(s * 4 + 0.4)) : []; }).flat(), true);
      // os dois, dentro da vala, um de cada lado da tábua
      const f = de(t, 1.55, 2.2); // (largam a tábua, chegam-se; ele põe a mão no ombro do outro)
      const eles = ([[-1, HOMEM, 1], [1, VIZINHO, -1]] as [number, Roupa, 1 | -1][]).map(([d, r, l]) => ({ d, r, l, q: R.L.ponto([d * mix(1.02, 0.46, f), -FU, CZ - 0.95])!, m: R.L.ponto([d * 0.84, y0 + 0.98, CZ - 0.12])! }));
      for (const { d, r, l, q: q2, m } of [eles[1], eles[0]]) {
        const h = 1.78 * q2.k;
        const pulo = 0.5 * ri * Math.abs(Math.sin(t * 7 + d));
        const p: Pose = { ...EM_PE, le: [-12, -2], ld: [12, 2], be: [mix(-24, -146, ri), mix(-50, -168 + 8 * Math.sin(t * 9), ri)], bd: [mix(24, 146, ri), mix(50, 168 + 8 * Math.sin(t * 9 + 1), ri)], inc: l * mix(8, 1, f), cab: l * (6 + 5 * ri * Math.sin(t * 8)) };
        const om = eles[1].q; // (o ombro do vizinho)
        const pega = f < 0.3 ? { pegaE: [m.x - 0.24 * m.k, m.y, 1], pegaD: [m.x + 0.24 * m.k, m.y, -1] } : l > 0 ? { pegaD: [om.x - 0.08 * h, om.y - 0.8 * h - pulo, 1] } : { bracoE: 0 };
        const { bracoE: _b, ...pg } = pega as { bracoE?: number };
        R.bota(R.dist(d, 0, CZ - 0.95) - 1.2, figura(q2.x, q2.y - pulo, h, l < 0 && f >= 0.3 ? { ...p, be: [-14, -8] } : p, { ...r, rosto: l, ri: ri * 0.9, vento: sopro(t, d * 30), ...pg }), true);
        // (a água, por cima das canelas)
        if (nv !== undefined) { const w = R.L.ponto([d * mix(1.02, 0.46, f), nv, CZ - 0.95]); if (w) { const hh = Math.max(0, q2.y - w.y) + 0.06 * h; const fz = [[w.x - 0.5 * w.k, w.y], [w.x + 0.5 * w.k, w.y], [w.x + 0.5 * w.k, w.y + hh], [w.x - 0.5 * w.k, w.y + hh]]; const on = (a: number, b: number): VItem => ({ p: [0, 1, 2, 3, 4].map((k) => [w.x + (a + k * 0.12) * w.k, w.y + b * w.k + 0.03 * w.k * Math.sin(t * 8 + k * 2 + a * 9)]), c: true, t: 2 }); R.bota(R.dist(d, 0, CZ - 0.95) - 1.3, [{ f: fz, k: 0 }, { f: fz, k: 0.05, t: 4 }, on(-0.46, 0.0), on(-0.1, 0.05), on(-0.3, 0.13)], true); } }
      }
      // a filha, na beira de cá: pula
      const pu = ri * Math.abs(Math.sin(t * 6)) * 0.22;
      pessoa(R, 2.3, pu, 21.4, 1.16, { ...EM_PE, be: [mix(-12, -150, ri), mix(-6, -170, ri)], bd: [mix(12, 150, ri), mix(6, 172, ri)], cab: -8 }, { ...FILHA, rosto: -1, ri }, sopro(t, 70));
    },
  });
  // (o desenho cresce em volta dos dois: ele e o vizinho, de perfil, um com a mão no ombro do outro)
  const zo = 1 + 0.42 * suave((t - 0.95) / 1.3);
  if (zo > 1.001) for (const x of g) x.esc = [zo, 63, -6];
  if (bat) for (const x of g) x.dy = 0.6 * bat;
  return { g, dia: 1 };
};
