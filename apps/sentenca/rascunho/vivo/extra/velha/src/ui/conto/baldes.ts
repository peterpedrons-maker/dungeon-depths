// A 3ª HISTÓRIA DO CONTADOR, «BALDE DE ÁGUA FRIA» (cap. 5; docs/cap5/historia_estrela.md): as pessoas, as peças (o balde do remendo, o pó, o pássaro, a Casa
// partida ao sol) e os planos 6 e 9. O 13 está em baldes2.ts. Nenhum fogo, nenhuma brasa, nenhuma fumaça; a luz fria (tom 7) só no 9 (e no 8), em pontinhos.
import { hash, rnd } from '../../scene/chalkdraw';
import { type Cam, casaDado3d, DADO, pontoCasa, Risco } from './cidadeviva';
import { ALTO, cacoBarro, MEIO, POVO, sopro } from './diaviva';
import { po } from './baldes3';
import { nuvens } from './estrelaviva';
import { chapa, tubo } from './gente';
import { covaPerto, emVolta, linha } from './noitefeita2';
import { caco } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem, type VNevoa } from './vivo';

const TAU = Math.PI * 2;
const G = Math.PI / 180;

// ══ QUEM É QUEM ══
export const DA_MANTA: Roupa = { saia: 0.1, listras: 1, cabelo: 'curto', manta: true, cheio: 0.4 };
export const DA_TRANCA: Roupa = { saia: 0.25, listras: 2, cabelo: 'tranca', cheio: 0.56 };
export const A_CRIANCA: Roupa = { crianca: true, saia: 0.14, listras: 1, cabelo: 'coque', coqueAlto: true, cheio: 0.66 };

// ══ PEÇAS ══
// um desenho visto no espelho, em volta de uma linha vertical
export const espelha = (i: VItem[], x: number): VItem[] => i.map((q) => ('dot' in q ? { ...q, dot: [2 * x - q.dot[0], q.dot[1], q.dot[2]] as [number, number, number] } : 'f' in q ? { ...q, f: q.f.map(([a, b]) => [2 * x - a, b]) } : 'p' in q ? { ...q, p: q.p.map(([a, b]) => [2 * x - a, b]) } : q));
// a mancha: um ruído liso, em três tamanhos (0..1)
const liso = (x: number, y: number, s: number) => {
  const a = Math.floor(x);
  const b = Math.floor(y);
  const u = suave(x - a);
  const v = suave(y - b);
  const h = (m: number, n: number) => hash(m * 17 + s, n * 29 + s * 3);
  return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v;
};
export const mancha = (x: number, y: number, s = 1) => 0.55 * liso(x, y, s) + 0.3 * liso(x * 2.1 + 5, y * 2.1, s + 7) + 0.15 * liso(x * 4.3, y * 4.3 + 9, s + 13);

// O BALDE ══ de tábuas escuras, dois aros, a alça de corda. (x, y) = o meio dele; `s` = a altura; `ang` = tombado (graus, + = a boca para a direita)
export interface Balde {
  remendo?: boolean; // a tábua clara
  agua?: number; // 0..1 (0 = vazio)
  alca?: number; // 0 = a alça caída; 1 = em pé (alguém o leva por ela)
  t?: number;
}
export const noBalde = (x: number, y: number, s: number, ang: number) => (a: number, b: number): number[] => {
  // (a: −1..1 de um lado ao outro; b: 0 no fundo, 1 na boca)
  const w = mix(0.36, 0.5, b) * s * a;
  const v = (0.5 - b) * s;
  const c = Math.cos(ang * G);
  const n = Math.sin(ang * G);
  return [x + w * c - v * n, y + w * n + v * c];
};
export const baldeM = (x: number, y: number, s: number, ang: number, o: Balde = {}): VItem[] => {
  const at = noBalde(x, y, s, ang);
  const c = Math.cos(ang * G);
  const n = Math.sin(ang * G);
  const vira1 = c < -0.15; // (de boca para baixo: o que se vê é o fundo)
  const eli = (b: number, r: number, a0 = 0, a1 = TAU, m = 22): number[][] => Array.from({ length: m + 1 }, (_, k) => { const g = mix(a0, a1, k / m); const e = at(Math.cos(g) * r, b); const h = Math.sin(g) * 0.15 * s * r * (vira1 ? -1 : 1); return [e[0] - h * n, e[1] + h * c]; });
  const t = o.t ?? 0;
  const E = Math.max(0.34, 0.075 * s);
  const i: VItem[] = [];
  const corpo = [at(-1, 1), ...eli(0, 1, Math.PI, 0, 9), at(1, 1), ...eli(1, 1, 0, -Math.PI, 9)];
  const fora = chapa(corpo, 0);
  // (a alça, atrás, quando está caída)
  const al = cl(o.alca ?? 0);
  const alca = Array.from({ length: 11 }, (_, k) => { const g = (k / 10) * Math.PI; const p = at(-Math.cos(g) * 0.98, 0.94 + Math.sin(g) * 0.78 * al); return al > 0.3 ? p : [p[0], p[1] + Math.sin(g) * 0.2 * s]; });
  if (al > 0.3) i.push({ p: alca, c: true, e: 0.13 * s, apaga: true }, { p: alca, c: true, e: 0.065 * s });
  i.push({ f: fora(0.32), k: 0 }, { f: fora(0), k: 0.2, t: 5 });
  // as tábuas: os vãos escuros, com um fio claro do lado; e a do remendo, inteira de giz
  const V = [-0.78, -0.46, -0.12, 0.24, 0.56, 0.84];
  for (const a of V) i.push({ p: [at(a, 0.02 - 0.1 * Math.sqrt(1 - a * a)), at(a, 0.86)], fino: true, t: 1 });
  if (o.remendo) {
    const f = [at(-0.12, -0.13), at(0.3, -0.12), at(0.3, 0.86), at(-0.12, 0.85)];
    i.push({ f, k: 0 }, { f, k: 1, t: 3 }, { p: [f[0], f[3]], apaga: true, fino: true }, { p: [f[1], f[2]], apaga: true, fino: true });
    for (const b of [0.14, 0.64]) i.push({ f: roda(...(at(0.09, b) as [number, number]), 0.035 * s, 6), k: 0 });
  }
  // os aros
  for (const b of [0.2, 0.7]) {
    const r = eli(b, 1.01, Math.PI, 0, 12);
    i.push({ p: r, c: true, e: 0.14 * s, apaga: true }, { p: r, c: true, e: 0.07 * s, t: 1 });
  }
  i.push({ p: [...eli(0, 1, Math.PI, 0, 9), at(1, 1)], e: E }, { p: [at(-1, 1), at(-1, 0)], e: E });
  if (vira1) {
    // (o fundo, com as tábuas dele)
    const f = eli(0, 1);
    i.push({ f, k: 0 }, { f, k: 0.34, t: 0 }, { p: f, e: E });
    for (const a of [-0.4, 0.1, 0.5]) i.push({ p: [eli(0, 1, Math.acos(a), Math.acos(a), 1)[0], eli(0, 1, -Math.acos(a), -Math.acos(a), 1)[0]], fino: true, apaga: true });
    if (o.remendo) { const a = eli(0, 1, Math.acos(-0.12), Math.acos(0.3), 3); const b = eli(0, 1, -Math.acos(0.3), -Math.acos(-0.12), 3); i.push({ f: [...a, ...b], k: 1, t: 3 }); }
  } else {
    // a boca: o preto de dentro, a água com um brilho que balança, a beira
    const f = eli(1, 1);
    i.push({ f, k: 0 });
    if ((o.agua ?? 0) > 0.05) { const g = eli(1 - 0.12 * (1 - (o.agua ?? 0)), 0.86); const m = 0.25 * Math.sin(t * 5 + x); i.push({ f: g, k: 0.42, t: 1 }, { p: [eli(1, 0.62, Math.PI * (1.1 + m * 0.2), Math.PI * 1.7, 5), eli(1, 0.5, 0.5 + m, 2 + m, 5)][0], c: true, fino: true, t: 3 }, { p: eli(1, 0.45, 0.4 + m, 2 + m, 5), c: true, fino: true, t: 3 }); }
    else for (const a of [-0.5, 0, 0.5]) i.push({ p: [eli(1, 0.9, -Math.acos(a), -Math.acos(a), 1)[0], at(a * 0.7, 0.93)], fino: true, t: 5 });
    i.push({ p: f, e: E });
    if (al <= 0.3) i.push({ p: alca, c: true, e: 0.1 * s, apaga: true }, { p: alca, c: true, e: 0.05 * s });
  }
  return i;
};
// as pontas dos dedos por cima da beira de alguma coisa: `ang` = para onde elas apontam (graus, 0 = para baixo, + = para a direita)
export const dedos = (m: number[], ang: number, h: number): VItem[] => {
  const u = [Math.sin(ang * G), Math.cos(ang * G)];
  const n = [u[1], -u[0]];
  const f = [-1.5, -0.5, 0.5, 1.5].map((k) => tubo([[m[0] + n[0] * k * 0.0145 * h - u[0] * 0.018 * h, m[1] + n[1] * k * 0.0145 * h - u[1] * 0.018 * h, 0.0076 * h], [m[0] + n[0] * k * 0.0145 * h + u[0] * 0.018 * h, m[1] + n[1] * k * 0.0145 * h + u[1] * 0.018 * h, 0.0066 * h]]));
  return [...f.map((q): VItem => ({ f: q(0.18), k: 0 })), ...f.map((q): VItem => ({ f: q(0), k: 0.92, t: 3 }))];
};
// O PÁSSARO ══ (x, y) = onde pousam os pés; `s` = o comprimento do corpo; `d` = para onde olha; `voa` 0..1; `b` = a batida da asa (−1..1)
export const passaro = (x: number, y: number, s: number, d: number, voa: number, b: number, t: number): VItem[] => {
  const cb = 5 * Math.sin(t * 2.3) * (1 - voa);
  const inc = mix(-34, -6, voa) * G;
  const at = (p: number, q: number): number[] => { const c = Math.cos(inc); const n = Math.sin(inc); return [x + d * (p * c - q * n) * s, y - 0.5 * s + (p * n + q * c) * s]; };
  const corpo = [[0.42, -0.2], [0.2, -0.27], [-0.2, -0.17], [-0.62, -0.02], [-0.98, 0.06], [-0.96, 0.17], [-0.5, 0.16], [-0.05, 0.25], [0.32, 0.17], [0.47, 0]].map(([p, q]) => at(p, q));
  const cab = at(0.5, -0.2);
  const o: VItem[] = [];
  const f0 = chapa(corpo, 2);
  const asa = (l: number, k: number): VItem[] => {
    // (a asa: sai do ombro, sobe ou desce com a batida, as pontas abertas)
    const u = l ? b * 0.85 + 0.1 : b;
    const A = [at(0.24, -0.16), at(0.02 + 0.1 * l, -0.16 - 0.62 * u), at(-0.22 + 0.15 * l, -0.16 - 1.15 * u), at(-0.42 + 0.15 * l, -0.14 - 0.98 * u), at(-0.46, -0.12 - 0.66 * u), at(-0.5, -0.08 - 0.36 * u), at(-0.34, 0)];
    const f = chapa(A, 1);
    return [{ f: f(0.35), k: 0 }, { f: f(0), k, t: l ? 1 : 3 }, { p: [...f(0), f(0)[0]], fino: true, t: 3 }, { p: [at(0.1, -0.2), at(-0.3, -0.14 - 0.7 * u)], apaga: true, fino: true }];
  };
  if (voa > 0.25) o.push(...asa(1, 0.5));
  if (voa < 0.75) for (const q of [-0.02, 0.1]) o.push({ p: [at(q, 0.18), [x + d * (q + 0.02) * s, y]], fino: s < 7, e: 0.06 * s });
  o.push({ f: f0(0.4), k: 0 }, { f: f0(0), k: 0.95, t: 3 });
  const c2 = [cab[0] + d * Math.sin(cb * G) * 0.1 * s, cab[1]];
  o.push({ f: roda(c2[0], c2[1], 0.19 * s, 12), k: 1, t: 3 }, { f: [[c2[0] + d * 0.14 * s, c2[1] - 0.08 * s], [c2[0] + d * 0.42 * s, c2[1] + 0.03 * s], [c2[0] + d * 0.13 * s, c2[1] + 0.08 * s]], k: 1, t: 1 }, { f: roda(c2[0] + d * 0.07 * s, c2[1] - 0.04 * s, Math.max(0.14, 0.04 * s), 6), k: 0 });
  if (voa > 0.25) o.push(...asa(0, 0.95));
  else o.push({ p: [at(0.2, -0.1), at(-0.2, 0.08), at(-0.72, 0.09)], c: true, apaga: true, e: 0.06 * s }, { p: [at(-0.02, -0.08), at(-0.3, 0.0)], apaga: true, fino: true });
  return o;
};
// a água que cai: gotas que saem de um ponto e batem no chão; `n` delas, a partir de `t0`, uma a cada `cada` segundos; `h` = o tamanho de uma pessoa ali
const pinga = (x: number, y: number, chao: number, h: number, t: number, t0: number, n: number, cada: number, vx: number, sd: number): VItem[] => {
  const o: VItem[] = [];
  const g = 5.6 * h;
  for (let k = 0; k < n; k++) {
    const s = t - t0 - k * cada - 0.05 * hash(k, sd);
    if (s < 0) continue;
    const v = vx * h * (0.55 + 0.7 * hash(k, sd + 3));
    const x0 = x + (hash(k, sd + 5) - 0.5) * 0.04 * h;
    const q = (u: number): number[] => [x0 + v * u, y + 0.5 * g * u * u];
    const cai = Math.sqrt((2 * (chao - y)) / g);
    if (s < cai) o.push({ p: [q(Math.max(0, s - 0.055)), q(s)], e: 0.014 * h + 0.18, t: 3 });
    else if (s < cai + 0.22) { const u = (s - cai) / 0.22; const c = q(cai); for (const l of [-1, 1]) o.push({ p: [[c[0] + l * 0.02 * h * (1 + 2 * u), c[1] - 0.05 * h * Math.sin(u * Math.PI)], [c[0] + l * 0.035 * h * (1 + 2.4 * u), c[1] - 0.07 * h * Math.sin(u * Math.PI)]], fino: true, t: 3 }); }
  }
  return o;
};
// a poça no chão: `u` 0..1
export const poca = (x: number, y: number, w: number, u: number, t: number): VItem[] => {
  if (u <= 0.02) return [];
  const r = w * Math.sqrt(u);
  const f = Array.from({ length: 21 }, (_, k) => { const g = (k / 20) * TAU; const q = r * (1 + 0.16 * Math.sin(g * 3 + x) + 0.08 * Math.sin(g * 5)); return [x + Math.cos(g) * q, y + Math.sin(g) * q * 0.2]; });
  return [{ f, k: 0 }, { f, k: 0.12, t: 1 }, { p: f, c: true, fino: true, t: 1 }, { p: [[x - r * 0.5, y - 0.02 * r], [x + 0.1 * r * Math.sin(t * 2 + x), y - 0.06 * r], [x + r * 0.4, y - 0.02 * r]], c: true, fino: true, t: 3 }];
};

// a câmera na beira da cova: `a` = de que lado (graus, 0 = o da cidade), `D` = a distância do meio, `alto`
export const emTorno = (a: number, D: number, alto: number, pitch: number, f: number): Cam => ({ p: [MEIO[0] + Math.sin(a * G) * D, alto, MEIO[1] - Math.cos(a * G) * D], yaw: -a, pitch, f });
export const noLado = (r: number, y: number, a: number): [number, number, number] => [MEIO[0] + Math.sin(a * G) * r, y, MEIO[1] - Math.cos(a * G) * r];
// ══ A CASA, DE DIA, PARTIDA ══ a da abertura (UM em cima, TRÊS à esquerda, DOIS à direita, o canto da frente quebrado), dentro da cova das duas primeiras histórias
export const casaNoSol = (R: Risco, t = 0): VGrupo[] => {
  const bl: VItem[] = [];
  // (os pedaços do canto, caídos ao pé dela, dentro da cova)
  for (const [g, d, r, sd] of [[-24, 32.5, 4.2, 71], [2, 34, 2.3, 72], [-36, 33, 1.8, 73]]) {
    const q = R.L.ponto([...noLado(d, 1.4 + r * 0.55, g)] as [number, number, number]);
    if (q) bl.push({ f: roda(q.x + 0.3 * r * q.k, q.y + 0.62 * r * q.k, r * q.k * 1.15, 14, r * q.k * 0.22), k: 0.75, x: true }, ...caco(q.x, q.y, r * q.k, 0.5 + sd, sd));
  }
  void t;
  return [{ i: emVolta(R), ferve: 0 }, { i: covaPerto(R, 0.8), ferve: 0 }, { i: casaDado3d(R, { dano: 1, claro: true }, true), ferve: 0 }, { i: bl, ferve: 0 }];
};

// ══ 6 · NÃO HÁ FOGO ══ na beira da cova, por trás deles. Chegam correndo, erguem o balde para trás, começam a jogar. O pó se abre: a Casa clara, limpa, quieta. Os braços
// param no ar. Um pouco de água cai. Um pássaro pousa no canto partido. Os baldes descem, um por um
const PARA6 = 2.6;
const LADO6 = 1;
const POUSA6 = 4.0;
interface Quem6 { x: number; y: number; h: number; l: 1 | -1; r: Roupa; ta: number; td: number; rem?: boolean; n: number }
const GENTE6: Quem6[] = [
  { x: 34, y: 50.5, h: 26, l: 1, r: POVO[2], ta: 0.95, td: 4.85, n: 2 },
  { x: 89, y: 50.5, h: 26, l: -1, r: POVO[1], ta: 1.1, td: 5.1, n: 3 },
  { x: 16.5, y: 54.4, h: 30.2, l: 1, r: DA_MANTA, ta: 0.55, td: 4.35, n: 0 },
  { x: 105, y: 54.4, h: 29.2, l: -1, r: DA_TRANCA, ta: 0.7, td: 4.6, rem: true, n: 1 },
];
const jogador = (q: Quem6, t: number): VItem[] => {
  const { x, y, h, n } = q;
  const che = cl(t / q.ta);
  const corre = 1 - de(t, q.ta - 0.12, q.ta + 0.18);
  const X = x - (1 - che) * 1.55 * h * 0.8;
  const er = de(t, q.ta - 0.1, q.ta + 0.5); // (o balde vai para trás)
  const im = salta(t, 2.3, PARA6); // (o começo do arremesso, que para)
  const ds = de(t, q.td, q.td + 0.75);
  const seg = t > PARA6 ? 0.004 * Math.sin(t * 23 + n) * (1 - ds) : 0; // (o peso, seguro no ar)
  const fun = 0.03 * Math.sin(t * 1.9 + n) * er * (1 - im);
  // ── o balde ── [para a frente, a altura, tombado], em alturas da pessoa
  const cor = [0.2, -0.45 + 0.02 * Math.sin(t * 17 + n), 6 * Math.sin(t * 15 + n)];
  const tras = [-0.39 - fun, -0.64, 34];
  const parou = [-0.35, -0.72 + seg, 48];
  const fim = [0.17, -0.155, 0];
  let b = cor.map((c, k) => mix(c, tras[k], er));
  if (er > 0 && er < 1) b[1] += 0.14 * Math.sin(er * Math.PI); // (passa pela frente do corpo, por baixo do peito)
  b = b.map((c, k) => mix(c, parou[k], im));
  if (ds > 0) { const u = ds; const meio = [0.16, -0.6, 16]; b = b.map((_, k) => (1 - u) ** 2 * parou[k] + 2 * u * (1 - u) * meio[k] + u * u * fim[k]); }
  const s = 0.235 * h;
  const [bx, by] = [X + b[0] * h, y + b[1] * h];
  const at = noBalde(bx, by, s, b[2]);
  const la = de(ds, 0.45, 0.9); // (passa a segurar pela alça)
  const alc = at(0, 1.62);
  const mE = [0, 1].map((k) => mix(at(mix(-0.85, 0.5, er * (1 - ds)), mix(0.12, 0.0, er * (1 - ds)))[k], alc[k], la)); // (a de cá, embaixo do balde: o braço se vê inteiro)
  const mD = at(0.96, 0.8); // (a de lá, na beira)
  const planta: Pose = { le: [-32, -14], ld: [36, -4], be: [0, 0], bd: [0, 0], inc: -13, cab: 9 };
  const freia: Pose = { le: [-30, -18], ld: [34, 2], be: [0, 0], bd: [20, 40], inc: -5, cab: -4 };
  const quieto: Pose = { ...EM_PE, le: [-8, -3], ld: [9, 4], bd: [16, 8], inc: 1, cab: -5 };
  let p = mistura(planta, andando(X * 0.21 * (31 / h) + n, 1, 0.9), corre);
  p = mistura(p, freia, im);
  p = mistura(p, quieto, ds);
  const solta = ds > 0.4;
  const ros = 1;
  const f = figura(X, y, h, { ...p, bd: solta ? p.bd : [70, 90] }, { ...q.r, rosto: ros, vento: -0.5 * corre + 0.6 * sopro(t, x), pasmo: de(t, PARA6 - 0.05, PARA6 + 0.2) * (1 - 0.75 * de(t, 4.2, 4.8)), pegaE: [mE[0], mE[1], er > 0.4 && ds < 0.5 ? 1 : -1], ...(solta ? {} : { pegaD: [mD[0], mD[1], -1] }) });
  const agua = 1;
  const bal = baldeM(bx, by, s, b[2], { remendo: q.rem, agua, alca: la, t });
  const ded = la < 0.5 ? [...dedos(mE, mix(b[2] - 60, -150, er * (1 - ds)), h), ...(solta ? [] : dedos(mD, b[2] + 10, h))] : dedos([alc[0], alc[1]], 0, h);
  // a água que passa da beira
  const bei = noBalde(X + parou[0] * h, y + parou[1] * h, s, parou[2])(-1, 0.96); // (a água passa pela beira de fora: cai longe do corpo)
  const cai: VItem[] = [...poca(bei[0] - 0.05 * h, y + 0.6, 0.12 * h, de(t, PARA6 + 0.4, PARA6 + 1.6), t), ...f, ...bal, ...ded, ...pinga(bei[0], bei[1], y + 0.6, h, t, PARA6 - 0.1, 13, 0.075, -0.1, n * 7 + 1)];
  if (corre > 0.3) cai.push(...pinga(bx + 0.62 * s, by - s * 0.45, y, h, t, 0.05 + 0.1 * n, 5, 0.13, 0.42, n * 5));
  return cai;
};
// O PÓ do plano 6: nuvens irregulares, em camadas, cada uma com a velocidade dela; ASSENTA (desce e abre-se para os lados). Nada sobe, nada se enrola: não é fumaça.
// `n` = 0: a de trás, que fecha tudo; 1: a de diante, rala
const po6 = (t: number, hy: number, n: 0 | 1): VNevoa => {
  const op = de(t, 1.45, 2.95);
  const fim = de(t, 2.4, 6);
  const CX = 62;
  const abre = (x: number) => op * 1.9 * Math.exp(-(((x - CX) / (12 + 66 * op)) ** 2));
  const perto = (y: number) => 1 - 0.85 * suave((y - 42) / 12); // (o chão aos pés deles se vê)
  const baixo = (y: number) => 0.8 * Math.exp(-(((y - 41) / 5) ** 2)) + 0.5 * Math.exp(-(((y - hy) / 4) ** 2));
  const q = (y: number, x: number, f: number) => mix(f * perto(y), baixo(y) * mix(1, 0.5, fim), op) - abre(x) * (1 - op);
  const vai = 1 + 1.6 * op; // (quando se abre, corre)
  return n === 0
    ? po(t, [
      { l: 190, v: [1.5, 0.8], g: 0.26, s: 3, lisa: true, d: (x, y) => q(y, x, 1.12) },
      { l: 128, v: [3.2, 1.4], g: 0.34, s: 8, a: 1.7, d: (x, y) => q(y, x, 0.62) },
      { l: 74, v: [6.5, 2.2], g: 0.46, s: 5, a: 1.8, d: (x, y) => q(y, x, 0.36) },
    ])
    : po(t, [
      { l: 104, v: [-8 * vai, 2.6], g: 0.42, s: 14, a: 1.9, d: (x, y) => q(y, x, 0.34) * (0.6 + 0.8 * Math.abs(x - CX) / 60) },
      { l: 56, v: [-15, 3.6], g: 0.54, s: 17, a: 2, d: (_x, y) => (0.1 + 0.3 * cl((y - 20) / 20)) * perto(y) * (1 - op) },
    ]);
};
export const naoHaFogo = (t: number): VCena => {
  const R = new Risco(emTorno(LADO6, 97, 48, -14, 73));
  R.dia = true;
  const h0 = R.L.ponto([DADO.x, 0, 1400]);
  const hy = h0 ? h0.y : 4;
  const g: VGrupo[] = [{ i: nuvens(t + 30), ferve: 3, t: 0 }, ...casaNoSol(R, t)];
  // quem está mais longe, em volta da cova: também com o balde no alto; também param
  const lo: VItem[] = [];
  const RS = [POVO[1], POVO[2], POVO[3], POVO[0]];
  for (const [k, a] of [-112, -92, -74, -62, 62, 73, 92, 111].entries()) {
    const q = R.L.ponto(noLado(47 + 2 * hash(k, 3), ALTO, a + LADO6));
    if (!q) continue;
    const h = 5.4 * q.k;
    const l = a < 0 ? 1 : -1;
    const ds = de(t, 4.7 + 0.16 * k, 5.3 + 0.16 * k);
    const bx = q.x + mix(-0.24, 0.17, ds) * h;
    const by = q.y - mix(0.86, 0.17, ds) * h + 0.1 * Math.sin(t * 20 + k) * (1 - ds);
    const f = [...figura(q.x, q.y, h, mistura({ ...EM_PE, le: [-28, -12], ld: [32, 0], inc: -6 }, EM_PE, ds), { ...RS[k % 4], rosto: 1, pegaE: [bx, by - (ds > 0.5 ? 0.12 * h : 0), 1], ...(ds < 0.5 ? { pegaD: [bx + 0.08 * h, by, -1] as number[] } : {}) }), ...baldeM(bx, by, 0.24 * h, mix(52, 0, ds), { agua: 1, t })];
    lo.push(...(l < 0 ? espelha(f, q.x) : f).map((v) => (v.t === undefined || v.t < 4 ? { ...v, t: 5 } : v)));
  }
  // ── o pó ── por trás dos que estão longe, fechado; por diante deles, mais ralo e mais depressa
  g.push({ i: [], nev: [po6(t, hy, 0)] }, { i: lo, ferve: 2 }, { i: [], nev: [po6(t, hy, 1)] });
  // ── o pássaro: atravessa o pó, da esquerda; dá a volta; pousa no canto partido ──
  const po = R.L.ponto(pontoCasa(0, 0.44 * DADO.s, DADO.s));
  if (po && t > 0.8) {
    const ps = [[-8, 17], [30, 5], [70, -4], [88, 6], [74, 1], [po.x, po.y]];
    const u = cl((t - 0.8) / (POUSA6 - 0.8));
    const em = (v: number): number[] => { const w = cl(v, 0, 0.99999) * (ps.length - 1); const k = Math.floor(w); const f = w - k; const P = (n: number) => ps[cl(n, 0, ps.length - 1)]; return [0, 1].map((j) => 0.5 * (2 * P(k)[j] + (P(k + 1)[j] - P(k - 1)[j]) * f + (2 * P(k - 1)[j] - 5 * P(k)[j] + 4 * P(k + 1)[j] - P(k + 2)[j]) * f * f + (3 * P(k)[j] - P(k - 1)[j] - 3 * P(k + 1)[j] + P(k + 2)[j]) * f ** 3)); };
    const e = 1 - (1 - u) ** 1.25;
    const [px, py] = u >= 1 ? ps[5] : em(e);
    const voa = 1 - de(t, POUSA6 - 0.08, POUSA6 + 0.3);
    const vai = em(e + 0.01)[0] - px;
    g.push({ i: passaro(px, py - 0.4, 4.9, u < 1 ? (vai >= 0 ? 1 : -1) : -1, voa, u > 0.86 ? 0.75 + 0.25 * Math.sin(t * 34) : Math.sin(t * 15), t), ferve: 2 });
  }
  // ── eles ──
  const ge: VItem[] = [];
  for (const q of GENTE6) { const f = jogador(q, t); ge.push(...(q.l < 0 ? espelha(f, q.x) : f)); }
  g.push({ i: ge, ferve: 2 });
  // os grãos que ainda caem, perto de nós: descem, devagar
  const gr: VItem[] = [];
  for (let k = 0; k < 150; k++) { if (hash(k, 9) < 0.7 * de(t, 2, 5.5)) continue; const v = 2.6 + 3 * hash(k, 2); gr.push({ dot: [((hash(k, 1) * 140 + t * 3) % 134) - 7, ((hash(k, 4) * 74 + t * v) % 74) - 12, 0.15 + 0.13 * hash(k, 6)], t: k % 3 ? 5 : 1 }); }
  g.push({ i: gr });
  return { g, dia: 0.95 };
};

// ══ 9 · A LUZ DESCE ══ em corte. Em cima, ao pé da Casa, eles em roda, as cabeças baixas; o fio de pontinhos sai da parede, corre com a água até a trinca. A câmera
// desce com ele pela rocha, até ele ser um ponto, e sumir
const CH9 = 41.5; // (o chão, no corte)
const TX9 = 63; // (a trinca)
// o caminho: a racha na parede, o chão, a rocha
const CAM9: number[][] = (() => {
  const p: number[][] = [[14.5, -26], [15.6, -19], [13.4, -12], [15.2, -5], [13.8, 2], [16, 9], [14.4, 16], [16.4, 23], [15, 30], [16.6, 35.6], [19, 38.4], [26, 39.4], [34, 39.0], [42, 39.9], [50, 39.5], [57, 40.4], [TX9, 41.2]];
  let x = TX9;
  for (let y = CH9 + 3; y < 260; y += 3.1) { x += 2.6 * (hash(Math.round(y * 3), 5) - 0.5) + 1.1 * Math.sin(y * 0.085 + 0.6) - 0.03 * (x - 61); p.push([x, y]); }
  return p;
})();
const OCO9: [number, number, number, number] = [0, 118, 21, 11]; // (a gruta miúda por onde ele passa: x pelo caminho, y, meia largura, meia altura)
const noCaminho = (d: number): number[] => { for (let k = 1; k < CAM9.length; k++) { const l = Math.hypot(CAM9[k][0] - CAM9[k - 1][0], CAM9[k][1] - CAM9[k - 1][1]); if (d <= l) return [mix(CAM9[k - 1][0], CAM9[k][0], d / l), mix(CAM9[k - 1][1], CAM9[k][1], d / l)]; d -= l; } return CAM9[CAM9.length - 1]; };
const xTrinca = (y: number): number => { for (let k = 17; k < CAM9.length; k++) if (CAM9[k][1] >= y) { const a = CAM9[k - 1]; const b = CAM9[k]; return mix(a[0], b[0], cl((y - a[1]) / (b[1] - a[1]))); } return CAM9[CAM9.length - 1][0]; };
const CHAO9 = CAM9.slice(0, 11).reduce((a, p, k) => a + (k ? Math.hypot(p[0] - CAM9[k - 1][0], p[1] - CAM9[k - 1][1]) : 0), 0); // (da parede ao chão)
const ATE9 = CAM9.slice(0, 17).reduce((a, p, k) => a + (k ? Math.hypot(p[0] - CAM9[k - 1][0], p[1] - CAM9[k - 1][1]) : 0), 0); // (da parede à trinca)
// a rocha, em camadas: [onde começa, quanto de giz, o tom, o que tem dentro]
const CAMADAS: [number, number, number, number][] = (() => { const o: [number, number, number, number][] = []; let y = CH9; const q = rnd(616); for (let k = 0; y < 232; k++) { o.push([y, k === 0 ? 0.3 : [0.13, 0.26, 0.07, 0.2][k % 4], k < 6 ? 5 : 4, k]); y += k === 0 ? 7 : 8 + 9 * q(); } return o; })();
const yCam = (k: number, x: number) => CAMADAS[k][0] + (k ? 1.5 * Math.sin(x * 0.055 + k * 1.7) + 0.7 * Math.sin(x * 0.19 + k * 3.1) + (x - 60) * 0.045 * (k % 3 === 1 ? 1.6 : 0.6) : 0.25 * Math.sin(x * 0.6));
const some9 = (y: number) => 1 - cl((y - 138) / 62);
const rocha9 = (cam: number): VItem[] => {
  const o: VItem[] = [];
  const [a0, a1] = [cam - 12, cam + 62];
  const XS = Array.from({ length: 27 }, (_, k) => -8 + k * 5.3);
  CAMADAS.forEach(([y, k, tm], n) => {
    const y1 = CAMADAS[n + 1]?.[0] ?? y + 14;
    if (y1 < a0 - 8 || y > a1 + 8) return;
    const z = some9(y);
    if (z <= 0) return;
    const cima = XS.map((x) => [x, yCam(n, x)]);
    const baixo = XS.map((x) => [x, CAMADAS[n + 1] ? yCam(n + 1, x) : y1]);
    const f = [...cima, ...baixo.slice().reverse()];
    o.push({ f, k: 0 }, { f, k: k * z, t: tm });
    const q = rnd(n * 91 + 12);
    const meio2 = (x: number, u: number) => mix(yCam(n, x), CAMADAS[n + 1] ? yCam(n + 1, x) : y1, u);
    // (o que a camada tem: terra com raízes e pedrinhas; blocos; seixos; riscos deitados)
    if (n === 0) {
      for (let m = 0; m < 34; m++) { const x = q() * 130 - 5; const c = meio2(x, 0.25 + 0.65 * q()); o.push({ f: roda(x, c, 0.5 + 0.9 * q(), 7, 0.4 + 0.5 * q()), k: 0.8, t: m % 3 ? 5 : 1 }); }
      for (let m = 0; m < 9; m++) { const x = 4 + q() * 116; const l = 6 + 9 * q(); const d = q() - 0.5; o.push({ p: [0, 0.3, 0.6, 1].map((u) => [x + d * l * u + 0.8 * Math.sin(u * 7 + m), CH9 + 0.6 + l * u]), c: true, fino: m % 3 > 0, t: 1 }, { p: [[x + d * l * 0.4, CH9 + 0.6 + l * 0.42], [x + d * l * 0.4 + 2.2, CH9 + l * 0.62], [x + d * l * 0.4 + 2.8, CH9 + l * 0.85]], c: true, fino: true, t: 5 }); }
      // (coisas perdidas: dois cacos de pote, com a barra de dentes)
      for (const [x, u] of [[92, 0.55], [31, 0.7]]) o.push(...cacoBarro(x, meio2(x, u), 2.1, x, 3));
    } else if (n % 4 === 1) {
      for (let x = -4 + q() * 6; x < 126; x += 8 + 11 * q()) o.push({ p: [[x, meio2(x, 0)], [x + 1.4 * (q() - 0.5), meio2(x, 0.5)], [x + 1.6 * (q() - 0.5), meio2(x, 1)]], fino: z < 0.6 || q() < 0.5, t: z > 0.45 ? tm : 4 });
      for (let x = -4; x < 126; x += 9 + 8 * q()) { const u = 0.3 + 0.4 * q(); o.push({ p: [[x, meio2(x, u)], [x + 5 + 4 * q(), meio2(x + 7, u)]], fino: true, t: 4 }); }
    } else if (n % 4 === 2) {
      for (let m = 0; m < 24 * z; m++) { const x = q() * 130 - 5; const c = meio2(x, 0.18 + 0.64 * q()); const r = 0.9 + 1.9 * q(); const f2 = Array.from({ length: 9 }, (_, j) => { const g = (j / 9) * TAU; const w = r * (0.8 + 0.35 * hash(j + m, n)); return [x + Math.cos(g) * w * 1.35, c + Math.sin(g) * w * 0.75]; }); o.push({ f: f2, k: 0 }, { f: f2, k: 0.36 * z, t: tm }, { p: [...f2, f2[0]], c: true, fino: true, t: z > 0.5 ? 1 : 4 }); }
    } else if (n % 4 === 3) {
      // (conchas de pedra: um mar muito velho)
      for (let m = 0; m < 5; m++) { const x = 6 + q() * 110; const c = meio2(x, 0.3 + 0.4 * q()); const w = 1.5 + 1.3 * q(); const a0 = q() * TAU; if (Math.abs(x - xTrinca(c)) < 6) continue; const e = Array.from({ length: 24 }, (_, j) => { const g = a0 + j * 0.52; const v = w * (1 - j / 26); return [x + Math.cos(g) * v, c + Math.sin(g) * v * 0.85]; }); o.push({ p: e, c: true, fino: true, t: z > 0.5 ? 1 : 4 }); for (let j = 0; j < 9; j++) o.push({ p: [e[j], [mix(x, e[j][0], 0.62), mix(c, e[j][1], 0.62)]], fino: true, t: tm }); }
      for (let m = 0; m < 16 * z; m++) { const x = q() * 130 - 5; const u = 0.12 + 0.76 * q(); const l = 2 + 7 * q(); o.push({ p: [[x, meio2(x, u)], [x + l, meio2(x + l, u)]], fino: true, t: 4 }); }
    } else for (let m = 0; m < 26 * z; m++) { const x = q() * 130 - 5; const u = 0.12 + 0.76 * q(); const l = 2 + 7 * q(); o.push({ p: [[x, meio2(x, u)], [x + l * 0.5, meio2(x + l * 0.5, u) - 0.15], [x + l, meio2(x + l, u)]], c: true, fino: true, t: m % 4 ? 4 : tm }); }
    o.push({ p: cima, c: true, ...(n === 0 ? { e: 0.95 } : { fino: z < 0.55, e: 0.4, t: z > 0.7 ? 1 : tm }) });
  });
  // a rocha do fundo, sem nada: o preto
  if (a1 > 196) o.push({ f: [[-8, 214], [128, 214], [128, 330], [-8, 330]], k: 0 });
  return o;
};
const trinca9 = (cam: number): VItem[] => {
  const o: VItem[] = [];
  const e: number[][] = [];
  const d: number[][] = [];
  for (let y = Math.max(CH9 - 0.2, cam - 14); y < cam + 64; y += 1.9) {
    const w = (mix(1.9, 0.75, cl((y - CH9) / 60)) + 0.9 * hash(Math.round(y * 7), 2)) * (y < CH9 + 2 ? 1.7 : 1) * cl((232 - y) / 40, 0.25, 1);
    const x = xTrinca(Math.max(CH9 + 0.1, y));
    e.push([x - w, y]);
    d.push([x + w * (0.8 + 0.4 * hash(Math.round(y * 5), 8)), y]);
  }
  if (e.length < 2) return o;
  o.push({ f: [...e, ...d.reverse()], k: 0 });
  // (as beiras dela, que somem para o fundo, e os galhos)
  const troca = (p: number[][], a: number) => { for (let k = 0; k + 1 < p.length; k += 3) { const z = some9(p[k][1]); if (z > 0.02) o.push({ p: p.slice(k, k + 4), fino: z < 0.75 || a > 0, e: 0.4, t: z > 0.6 ? 1 : z > 0.25 ? 5 : 4 }); } };
  troca(e, 0);
  troca(d.slice().reverse(), 1);
  for (let y = CH9 + 9; y < 176; y += 13) { if (y < cam - 12 || y > cam + 62) continue; const l = hash(Math.round(y), 4) > 0.5 ? 1 : -1; const x = xTrinca(y); const p = [[x + l, y], [x + l * 4, y + 2.4], [x + l * 6.2, y + 2.1], [x + l * 9.5, y + 5.4]]; o.push({ p, apaga: true, e: 1 }, { p, fino: true, t: some9(y) > 0.6 ? 5 : 4 }); }
  // a gruta: a água pinga do teto numa poça
  const [, gy0, rx, ry] = OCO9;
  if (gy0 + ry > cam - 14 && gy0 - ry < cam + 62) {
    const gx = xTrinca(gy0) + 3;
    const f = Array.from({ length: 34 }, (_, k) => { const g = (k / 34) * TAU; const r = 1 + 0.16 * Math.sin(g * 3 + 1) + 0.09 * Math.sin(g * 7); return [gx + Math.cos(g) * rx * r, gy0 + Math.sin(g) * ry * (Math.sin(g) > 0 ? 0.8 : r)]; });
    o.push({ f, k: 0 }, { p: [...f, f[0]], c: true, e: 0.55, t: 1 });
    for (let k = 0; k < 9; k++) { const x = gx - rx * 0.78 + k * rx * 0.2; const y = gy0 - ry * Math.sqrt(Math.max(0, 1 - ((x - gx) / rx) ** 2)) * 1.02 - 0.4; const l = 2 + 3.4 * hash(k, 77); const w = 0.9; if (Math.abs(x - xTrinca(gy0 - ry)) < 2) continue; const c = [[x - w, y], [x + 0.1, y + l], [x + w, y]]; o.push({ f: c, k: 0.3, t: 5 }, { p: c, t: 5 }); }
  }
  return o;
};
const RODA9: { x: number; y: number; h: number; l: 1 | -1; r: Roupa; t0: number; b?: number; rem?: boolean; m?: 'junta' | 'ombro' }[] = [
  { x: 53, y: 33.6, h: 24, l: 1, r: POVO[1], t0: 0.55, b: -0.3, m: 'junta' },
  { x: 73.5, y: 33.6, h: 23.5, l: -1, r: POVO[2], t0: 0.7, b: -0.32 },
  { x: 40.5, y: 36, h: 26.5, l: 1, r: POVO[3], t0: 0.4 },
  { x: 87.5, y: 36, h: 26, l: -1, r: { ...POVO[1], listras: 3 }, t0: 0.62, b: -0.34, m: 'junta' },
  { x: 28, y: 38.6, h: 28.5, l: 1, r: DA_TRANCA, t0: 0.3, b: 0.67, rem: true, m: 'ombro' },
  { x: 107.5, y: 38.6, h: 29, l: -1, r: DA_MANTA, t0: 0.6, m: 'junta' },
];
export const aLuzDesce = (t: number): VCena => {
  // ── o fio ── a cabeça dele: no começo já está no chão; some lá embaixo
  const cab = t < 1 ? CHAO9 - 24 * (1 - t) : t < 2.3 ? mix(CHAO9, ATE9, (t - 1) / 1.3) : ATE9 + 34 * (t - 2.3) * (1 - cl((t - 2.3) / 0.6)) + 197.5 * cl((t - 2.3) / 4.3) ** 1.5;
  const [hx, hy] = noCaminho(cab);
  const cam = Math.max(0, hy - mix(41, 27, de(t, 2.7, 4.3))) * de(t, 2.65, 3.6);
  const fundo = cl((hy - 120) / 90);
  const g: VGrupo[] = [];
  if (cam < 60) {
    // ── em cima ── o céu, a serra, a beira da cova com os que esperam, longe
    const ceu9: VItem[] = [...nuvens(t + 66)];
    const lg: VItem[] = [];
    const se = [[-6, 25], [12, 22], [30, 24.4], [46, 21.4], [66, 23.8], [84, 20.8], [102, 23.6], [126, 21.6], [126, 30], [-6, 30]];
    lg.push({ f: se, k: 0 }, { f: se, k: 0.14, t: 4 }, { p: se.slice(0, 8), c: true, fino: true, t: 5 });
    const pr = [[-6, 28], [126, 28], [126, 60], [-6, 60]];
    lg.push({ f: pr, k: 0 }, { f: pr, k: 0.2, t: 5 }, { p: [[-6, 28], [126, 28]], e: 0.4, t: 1 }, { p: Array.from({ length: 73 }, (_, k) => [-6 + k * 1.85, k % 2 ? 28.8 : 30]), fino: true, t: 5 });
    for (const [x, h, l] of [[34, 9, 1], [47, 8.6, 1], [60, 9, 1], [68, 8.4, -1], [80, 9, -1], [96, 8.8, -1], [118, 9, -1]] as [number, number, 1 | -1][]) lg.push(...figura(x, 28.4, h, { ...EM_PE, cab: l * 10 }, { ...POVO[Math.round(x) % 4], rosto: l, vento: sopro(t, x) }).map((q) => (q.t === undefined || (q.t < 4 && q.t >= 0) ? { ...q, t: 5 } : q)), ...baldeM(x - l * 3, 27.6, 1.9, 0, { agua: 1 }).map((q) => ({ ...q, t: 5 })));
    for (const [a, b] of [[[20, 32], [128, 31]], [[20, 36], [128, 35.4]]]) lg.push({ p: [a, b], fino: true, t: 4 });
    for (let k = 0; k < 9; k++) { const x = 22 + k * 13; lg.push({ p: [[mix(63, x, 0.8), 28.4], [mix(63, x, 1.45), 41.5]], fino: true, t: 4 }); }
    g.push({ i: ceu9, ferve: 3, t: 0, dy: -cam }, { i: lg, ferve: 3, dy: -cam });
    // ── o pé da Casa ── a face clara, as fiadas, a racha por onde o fio desce
    const pa: VItem[] = [];
    const fa = [[-8, -40], [21, -40], [21, 36], [-8, 39.4]];
    pa.push({ f: [[21, 36], [21, -40], [25.5, -40], [25.5, 33.6]], k: 0 }, { f: [[21, 36], [21, -40], [25.5, -40], [25.5, 33.6]], k: 0.12, t: 5 }, { p: [[25.5, -40], [25.5, 33.6], [21, 36]], e: 0.5 }, { f: fa, k: 0 }, { f: fa, k: 0.5, t: 0 });
    for (let k = 0; k < 14; k++) { const y = 36 - k * 5.6; const y2 = 39.4 - k * 5.9; pa.push({ p: [[21, y], [-8, y2]], apaga: true, fino: true }); for (const x of [2, 13]) { const xx = x + (k % 2) * 5.4; const u = (21 - xx) / 29; pa.push({ p: [[xx, mix(y, y2, u)], [xx, mix(y - 5.6, y2 - 5.9, u)]], apaga: true, fino: true }); } }
    const pi = roda(2, 3, 7.4, 26, 7.8);
    pa.push({ f: pi, k: 0 }, { p: pi, e: 0.7 }, { p: roda(1.4, 3.4, 6.2, 20, 6.6).slice(12), c: true, fino: true, t: 5 });
    pa.push({ p: [[21, -40], [21, 36], [-8, 39.4]], e: 0.9 });
    const ra = CAM9.slice(0, 11);
    pa.push({ p: ra, apaga: true, e: 1.7 }, { p: ra.map(([x, y]) => [x + 1, y]), fino: true, t: 3 });
    for (const k of [2, 5, 7]) { const [x, y] = ra[k]; const l = k % 2 ? -1 : 1; pa.push({ p: [[x, y], [x + l * 3, y + 2], [x + l * 4.4, y + 4.8]], apaga: true, e: 0.8 }); }
    g.push({ i: pa, ferve: 0, dy: -cam });
    // ── a roda ── cada um baixa a cabeça quando o fio passa
    const ge: VItem[] = [];
    let antes = 0; // (a criança entra logo antes da mulher, que lhe põe a mão no ombro)
    for (const [n, q] of RODA9.entries()) {
      const { x, y, h, l } = q;
      if (q.m === 'ombro') antes = ge.length;
      const b = de(t, q.t0 + 0.35, q.t0 + 1.15);
      const o: VItem[] = [{ f: roda(x + 0.08 * h, y, 0.19 * h, 12, 0.028 * h), k: 0.8, x: true }];
      if (q.b) o.push(...poca(x + q.b * h, y + 0.3, 0.15 * h, 1, t), ...baldeM(x + q.b * h, y - 0.115 * h, 0.235 * h, 0, { remendo: q.rem, agua: 1, t }));
      const jun = q.m === 'junta';
      const mao = [x + 0.075 * h, y - (0.445 + 0.006 * Math.sin(t * 1.7 + n)) * h];
      o.push(...figura(x, y, h, { ...EM_PE, inc: 2 + 4 * b, cab: 2 + 28 * b, be: [-8, 6], bd: [10, 14] }, { ...q.r, rosto: 1, vento: 0.5 * sopro(t, x), ...(jun ? { pegaE: [mao[0], mao[1], -1], pegaD: [mao[0] + 0.01 * h, mao[1] - 0.012 * h, -1] } : q.m === 'ombro' ? { pegaE: [x + 0.262 * h, y - 0.385 * h, -1] } : {}) }));
      ge.push(...(l < 0 ? espelha(o, x) : o));
    }
    // (a criança, na frente dela, a mão da mulher no ombro)
    { const b = de(t, 0.1, 0.8); const x = 33.6; const y = 39.8; const h = 19.4; const c = figura(x, y, h, { ...EM_PE, inc: 3 + 6 * b, cab: 4 + 22 * b, be: [-10, 14], bd: [20, 40] }, { ...A_CRIANCA, cabeca: 1.12, rosto: 1, vento: 0.5 * sopro(t, x) }); ge.splice(antes, 0, ...c); }
    g.push({ i: ge, ferve: 3, dy: -cam });
  }
  // ── a rocha, a trinca ──
  g.push({ i: rocha9(cam), ferve: 0, dy: -cam }, { i: trinca9(cam), ferve: 0, dy: -cam });
  // ── a água ── a que caiu dos baldes: corre pelo chão, dos dois lados, até a trinca, e desce na frente da luz
  const ag: VItem[] = [];
  const filete = (p: number[][], e: number, sd: number): void => { ag.push({ p, c: true, apaga: true, e: e + 0.9 }, { p, c: true, e, t: 1 }); for (let k = 1; k < p.length; k++) { const u = (t * 2.4 + hash(k, sd)) % 1; ag.push({ p: [[mix(p[k - 1][0], p[k][0], u * 0.7), mix(p[k - 1][1], p[k][1], u * 0.7)], [mix(p[k - 1][0], p[k][0], u * 0.7 + 0.3), mix(p[k - 1][1], p[k][1], u * 0.7 + 0.3)]], e: e * 1.1, t: 3 }); } };
  if (cam < 60) { filete([[30, 38.6], ...CAM9.slice(12, 17)], 0.7, 1); filete([[112, 39.4], [100, 40.4], [88, 39.7], [77, 40.6], [69, 40.4], [TX9 + 0.6, 41.2]], 0.7, 2); filete([[80, 37], [75, 38.4], [68, 39.4], [TX9, 41]], 0.45, 3); }
  const des: number[][] = [];
  const [, gy0, , ry] = OCO9;
  const teto = gy0 - ry + 1;
  const poc = gy0 + ry * 0.66;
  const ate = mix(hy + 4, 196, de(t, 5.4, 6.0));
  for (let y = Math.max(CH9 - 0.4, cam - 12); y < Math.min(ate, cam + 62); y += 2.1) { if (y > teto && y < poc) continue; des.push([xTrinca(Math.max(CH9 + 0.1, y)) + 0.3 * Math.sin(y * 0.9 + t * 9), y]); }
  // (antes e depois da gruta, em pedaços; mais fina para o fundo)
  for (let k = 1; k < des.length; k++) if (des[k][1] - des[k - 1][1] < 3) { const z = some9(des[k][1]); ag.push({ p: [des[k - 1], des[k]], fino: true, t: hash(k, Math.floor(t * 12)) > 0.72 ? 3 : z > 0.55 ? 1 : z > 0.2 ? 5 : 4 }); }
  if (ate > teto && gy0 + ry > cam - 12) {
    const x = xTrinca(teto);
    for (let k = 0; k < 7; k++) { const u = (t * 1.5 + k / 7) % 1; const y = mix(teto, poc, u * u); if (y < ate) ag.push({ p: [[x, y - 1.1 * u], [x, y]], e: 0.45, t: 3 }); }
    if (ate > poc) { const f = roda(x + 1, poc + 0.4, 11, 22, 1.5); ag.push({ f, k: 0 }, { f, k: 0.16, t: 1 }, { p: f, fino: true, t: 1 }); for (const m of [0, 0.5]) { const u = (t * 1.5 + m) % 1; ag.push({ p: roda(x, poc + 0.4, 1 + 8 * u, 18, 0.2 + 1.1 * u), fino: true, t: u < 0.5 ? 3 : 5 }); } }
  }
  g.push({ i: ag, dy: -cam });
  // ── a luz ── pontinhos, um atrás do outro; lá embaixo são cada vez menos; o último diminui, e some
  const lz: VItem[] = [];
  const N = Math.round(linha(t, [[0, 40], [4.1, 34], [5.4, 9], [6.2, 1], [9, 1]]));
  for (let k = 0; k < N; k++) {
    const p = noCaminho(cab - k * 3.7 - 0.6 * Math.sin(k * 2.7));
    if (p[1] < cam - 12) continue;
    const naGruta = p[1] > teto && p[1] < poc;
    const r = (k === 0 ? 0.8 : 0.46 + 0.22 * hash(k, 3)) * (0.88 + 0.12 * Math.sin(t * 8 + k * 2)) * (k === 0 ? 1 - 0.72 * de(t, 5.8, 6.6) : 1);
    if (t > 6.62) break;
    lz.push({ dot: [naGruta ? xTrinca(teto) : p[0], p[1], r], t: 7 });
  }
  void hx;
  g.push({ i: lz, dy: -cam });
  // (no filme a Casa está à direita: o quadro inteiro, no espelho)
  for (const x of g) x.i = espelha(x.i, 60);
  return { g, dia: 0.9 * (1 - fundo), escuro: 0.85 * fundo };
};
