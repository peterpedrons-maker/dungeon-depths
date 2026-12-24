// A 4ª HISTÓRIA DO CONTADOR (cap. 6; docs/cap6/historia4.md): A PRAÇA DO MURO, de frente e de corpo inteiro (a parede das acusações, a mesa com a cabeceira cortada pela borda, a cidade por
// trás), e os planos dela: 1 (a barriga quadrada), 3 (o livro escorrega), 4 (o balão vira giz), 13 (o da manta desfaz-se) e 14 (a palavra que fica). Ninguém na cabeceira, nunca.
import { hash } from '../../scene/chalkdraw';
import { HISTORIA4_PAREDE } from '../../story/c6contador';
import { FILA } from './baldes4';
import { cidade3d } from './cidadeviva';
import { ceuDia, sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { capa, frase, muro, onde, type Frase } from './perguntar';
import { dado, gx, gy, junta } from './pecasvivas';
import { andando, cl, congela, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

// ══ O CENÁRIO ══
export const PE = 38; // (o pé do muro)
export const CHAO = 56.3; // (onde pisa quem está à frente)
const QUEBRA = [[92, 2.5], [92.6, 6], [96, 6.2], [96.4, 11], [100, 11.4], [100.4, 18], [103.6, 18.4], [104, 26], [107, 26.4], [107.4, PE]];
const chaoA = (): VItem[] => {
  const f = [[-8, PE], [128, PE], [128, 64], [-8, 64]];
  const o: VItem[] = [{ f, k: 0 }, { f, k: 0.2, t: 5 }, { f: [[-8, PE], [107.4, PE], [106, PE + 1.7], [-8, PE + 1.7]], k: 0.7, x: true }];
  for (let k = -6; k < 20; k++) o.push({ p: [[60 + (k * 9 - 60) * 0.8, PE], [60 + (k * 9 - 60) * 1.75, 64]], fino: true, t: 5 });
  for (const y of [39.8, 42.6, 46.8, 52.6, 60.4]) o.push({ p: [[-8, y], [128, y]], fino: true, t: 5 });
  for (let k = 0; k < 40; k++) { const y = PE + 1.5 + 22 * hash(k, 31) ** 1.2; const x = -6 + 132 * hash(k, 32); const l = 0.4 + (y - PE) * 0.08; o.push({ p: [[x, y], [x + l, y + 0.1]], fino: true, t: k % 3 ? 4 : 1 }); }
  for (let k = 0; k < 26; k++) { const x = -6 + 112 * hash(k, 33); if (k % 3) for (const l of [-1, -0.2, 0.6]) o.push({ p: [[x, PE + 0.3], [x + l, PE - 1 - 1.3 * hash(k, l * 10 + 20)]], fino: true, t: 1 }); else { const s = 0.4 + 0.6 * hash(k, 34); const c = [[x - s, PE + 1.2], [x - 0.5 * s, PE + 0.5], [x + 0.7 * s, PE + 0.6], [x + s, PE + 1.2]]; o.push({ f: c, k: 0 }, { f: c, k: 0.85, t: 1 }); } }
  return o;
};
const cidadeA = (dia: boolean): VGrupo[] => cidade3d(240, { p: [-3, 2.5, 1], yaw: -13, pitch: -4, f: 62 }, -99, { so: true, semMesa: true, casa: () => [], semFumaca: true, sinoQuieto: true, dia }).cena.g.slice(1);
const muroA = (): VGrupo[] => [
  { i: muro({ x0: -8, x1: 92, y0: 2.5, y1: PE, sd: 17, dentes: true, quebra: QUEBRA, falhas: [[2, 33.6, 2.8], [88, 27, 3.4], [97, 32, 3.2], [58, 35.4, 1.9], [30, 34.8, 1.8]], apagadas: [[34, 28, 40, 6], [76, 24, 20, 8]] }), ferve: 0 },
  { i: [...capa(-8, 92, 2.5, 2.5, 17), { p: QUEBRA, e: 0.5, t: 1 }], ferve: 0 },
];
export const parado = (dia: boolean): VGrupo[] => [...cidadeA(dia), ...muroA(), { i: chaoA(), ferve: 0 }];
// a mesa de lance: uma laje em pés de pedra; a cabeceira fica para a direita, fora do quadro
export const MESA = { x: 84, y: 38.6, dado: [103, 35.3] };
export const mesaA = (comDado = false): VItem[] => {
  const { x, y } = MESA;
  const top = [[x + 4, y - 3.6], [132, y - 3.6], [132, y], [x, y]];
  const esp = [[x, y], [132, y], [132, y + 2.4], [x, y + 2.4]];
  const o: VItem[] = [{ f: roda(112, CHAO + 0.4, 30, 20, 1.9), k: 0.6, x: true }];
  for (const [a, b, c] of [[x + 6, x + 9, CHAO - 2.6], [x + 1.6, x + 5.8, CHAO]] as const) { const p = [[a, y + 2], [b, y + 2], [b + 0.3, c], [a - 0.3, c]]; o.push({ f: p, k: 0 }, { f: p, k: 0.26, t: 5 }, { p: [p[0], p[3], p[2], p[1]], e: 0.4, t: 1 }); }
  o.push({ f: esp, k: 0 }, { f: esp, k: 0.3, t: 5 }, { p: [esp[1], esp[0], esp[3], esp[2]], e: 0.5, t: 0 }, { p: Array.from({ length: 58 }, (_, k) => [x + 0.5 + k * 0.85, y + (k % 2 ? 0.6 : 1.8)]), fino: true, t: 1 });
  o.push({ f: top, k: 0 }, { f: top, k: 0.5, t: 5 }, { p: [top[1], top[0], top[3], top[2]], e: 0.7, t: 2 }, { p: roda(103, y - 1.7, 8.6, 26, 1.25), fino: true, t: 0 });
  if (comDado) { const [a, b] = MESA.dado; o.push({ f: [[a - 1, b + 1.7], [a + 4.6, b + 1.5], [a + 4, b + 0.6], [a + 1, b + 0.7]], k: 0.8, x: true }, { f: roda(a, b, 2.5, 12), k: 0 }, ...dado(a, b, 1.42, junta(gx(16), gy(-27)))); }
  return o;
};
export interface CenaA { dia?: boolean; frase?: Frase; dado?: boolean; gente?: { y: number; i: VItem[] }[]; t: number; ferve?: number }
export const cenaA = (o: CenaA): VGrupo[] => {
  const g: VGrupo[] = [{ i: o.dia ? ceuDia(o.t + 40, { passaros: [[106, 9, 5, 1.1, 1.6]] }) : [...ceu(o.t, { ate: 40, esc: 1.1, anda: 0.3 }), ...nuvens(o.t + 77)], ferve: 3 }, { i: [], pix: congela(o.dia ? '4-Ad' : '4-An', () => parado(!!o.dia)) }];
  if (o.frase) g.push({ i: [], pix: frase(o.frase) });
  const ge = [...(o.gente ?? []), { y: CHAO - 0.2, i: mesaA(o.dado) }].sort((a, b) => a.y - b.y);
  g.push({ i: ge.flatMap((q) => q.i), ferve: o.ferve ?? 2 });
  return g;
};
export const sombraA = (x: number, y: number, h: number): VItem => ({ f: roda(x + 0.05 * h, y, 0.19 * h, 14, 0.032 * h), k: 0.6, x: true });

// ══ O LIVRO ══ fechado: a capa, a lombada, as folhas do lado. (x, y) = o meio
const livroF = (x: number, y: number, s: number, ang: number, deita = 1): VItem[] => {
  const a = (ang * Math.PI) / 180;
  const at = (p: number, q: number) => [x + (p * Math.cos(a) - q * Math.sin(a)) * s, y + (p * Math.sin(a) + q * Math.cos(a)) * s * deita];
  const R = (x0: number, y0: number, x1: number, y1: number) => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  return [{ f: R(-1.12, -0.92, 1.12, 0.92), k: 0 }, { f: R(-1, -0.8, 1, 0.8), k: 0.95, t: 1 }, { f: R(-0.9, 0.5, 0.94, 0.72), k: 0 }, { f: R(-0.86, 0.54, 0.9, 0.68), k: 0.9, t: 3 }, { p: [at(-0.72, -0.8), at(-0.72, 0.48)], apaga: true, e: 0.12 * s }, { p: [at(-0.4, -0.5), at(0.66, -0.5), at(0.66, 0.2), at(-0.4, 0.2), at(-0.4, -0.5)], apaga: true, e: 0.1 * s }, { p: roda(...(at(0.13, -0.15) as [number, number]), 0.18 * s, 8), apaga: true, e: 0.1 * s }];
};
// aberto, nas mãos de alguém que o lê (`ab` 0..1): as duas folhas em V, com as linhas
const livroA = (x: number, y: number, s: number, ab: number): VItem[] => {
  const o: VItem[] = [];
  for (const l of [-1, 1]) { const w = mix(0.25, 1.15, ab) * s; const f = [[x, y + 0.35 * s], [x, y - 0.75 * s], [x + l * w, y - 1.02 * s], [x + l * w, y + 0.08 * s]]; o.push({ f: f.map(([a, b]) => [a + l * 0.16 * s, b + (b > y - 0.3 * s ? 0.18 : -0.16) * s]), k: 0 }, { f, k: 0.97, t: 3 }); for (const k of [0.25, 0.5, 0.75]) o.push({ p: [[x + l * 0.2 * w, y - (0.62 - k * 0.8) * s], [x + l * 0.8 * w, y - (0.78 - k * 0.8) * s]], apaga: true, fino: true }); }
  return [...o, { p: [[x, y + 0.35 * s], [x, y - 0.75 * s]], apaga: true, e: 0.12 * s }];
};
// ══ A BARRIGA QUADRADA ══ o livro debaixo da túnica: o pano esticado em quatro quinas, as pregas que saem delas. `d` = quanto já escorregou (em alturas de gente)
const barriga = (x: number, gyy: number, h: number, d: number, ang: number): VItem[] => {
  const cx = x;
  const cy = gyy - (0.545 - d) * h;
  const a = (ang * Math.PI) / 180;
  const at = (p: number, q: number) => [cx + (p * Math.cos(a) - q * Math.sin(a)) * 0.118 * h, cy + (p * Math.sin(a) + q * Math.cos(a)) * 0.1 * h];
  const q = [[-1, -0.86], [-0.86, -1], [0.86, -1], [1, -0.86], [1, 0.86], [0.86, 1], [-0.86, 1], [-1, 0.86]].map(([p, r]) => at(p, r));
  const m = [cx, cy];
  const inch = (k: number) => q.map(([p, r]) => { const l = Math.hypot(p - m[0], r - m[1]); return [p + ((p - m[0]) / l) * k * h, r + ((r - m[1]) / l) * k * h]; });
  // (o pano é o da túnica: do peito desce esticado até às quinas de cima; por baixo, cai a direito, na sombra)
  const peito = [[cx - 0.085 * h, cy - 0.185 * h], [cx + 0.085 * h, cy - 0.185 * h], at(0.97, -0.8), at(0.9, -0.2), at(-0.9, -0.2), at(-0.97, -0.8)];
  const o: VItem[] = [{ f: inch(0.016), k: 0 }, { f: inch(0.007), k: 0.97 }, { f: [[cx - 0.085 * h, cy - 0.185 * h], [cx + 0.085 * h, cy - 0.185 * h], at(1.02, -0.9), at(-1.02, -0.9)], k: 0 }, { f: q, k: 0 }, { f: q, k: 0.5 }, { f: peito, k: 0 }, { f: peito, k: 0.5 }];
  o.push({ f: [at(0.55, -0.8), at(1, -0.86), at(1, 0.86), at(0.55, 1)], k: 0.45, x: true }, { f: [at(-0.96, 1), at(0.96, 1), at(0.8, 1.55), at(-0.8, 1.55)], k: 0.8, x: true }, { p: [at(-0.92, 0.98), at(0.92, 0.98)], apaga: true, e: 0.012 * h }, { p: [at(-0.93, 0.8), at(-0.93, -0.84), at(0.86, -0.88)], c: false, e: 0.008 * h, t: 2 });
  // (as pregas: das quinas para os ombros e para os quadris)
  for (const [p, r, u, v] of [[-1, -1, -0.62, -2.1], [1, -1, 0.62, -2.1], [-0.3, -1, -0.2, -1.8], [0.4, -1, 0.25, -1.8], [-0.85, 1, -1.05, 2], [0.85, 1, 1.05, 2], [0.1, 1, 0.15, 2]]) o.push({ p: [at(p * 0.94, r * 0.96), at(u, v)], apaga: true, e: 0.0068 * h });
  return o;
};
export const ELE: Roupa = { saia: 0.2, listras: 1, cabelo: 'curto', cheio: 0.44 };
export const DONA: Roupa = { saia: 0.26, listras: 3, cabelo: 'coque', cheio: 0.6 };
export const FALA1 = { x: 19, y: 12.2, u: 3 };
// as duas palmas à mostra: os cotovelos em baixo, os antebraços para cima (o mesmo gesto do da manta, no plano 11)
export const palmas = (x: number, y: number, h: number, k: number, sac = 0): Partial<Roupa> => ({ aberta: true, cotovelo: true, pegaE: [x - mix(0.2, 0.275, k) * h, y - mix(0.46, 0.815, k) * h - sac, -1], cotE: [x - mix(0.16, 0.195, k) * h, y - mix(0.62, 0.665, k) * h - sac * 0.5], pegaD: [x + mix(0.2, 0.275, k) * h, y - mix(0.46, 0.815, k) * h + sac, 1], cotD: [x + mix(0.16, 0.195, k) * h, y - mix(0.62, 0.665, k) * h + sac * 0.5] });

// ══ 1 · AS MÃOS VAZIAS ══ ele, todo sorriso, com as duas palmas à mostra e um livro debaixo da roupa; ela, de braços cruzados, a bater o pé, a olhar para a barriga
export const T1P = { foge: 1.45, volta: 2.15, inclina: 2.6, olha: 3.0 };
export const asMaosVazias = (t: number): VCena => {
  const h = 40;
  const x = 40;
  // (o livro escorrega um bocado; um golpe de anca, e volta ao lugar)
  const foge = de(t, T1P.foge, T1P.foge + 0.5) * (1 - salta(t, T1P.volta, T1P.volta + 0.16));
  const foge2 = de(t, 3.7, 4.8);
  const anca = Math.sin(cl((t - T1P.volta + 0.1) / 0.34) * Math.PI);
  const mostra = salta(t, 0.1, 0.45);
  const sac = 0.012 * h * Math.sin(t * 9) * (de(t, 0.4, 0.6) * (1 - de(t, 1.3, 1.6)) + de(t, 3.1, 3.3) * (1 - de(t, 4, 4.4)));
  const nota = de(t, T1P.foge + 0.2, T1P.foge + 0.45) * (1 - de(t, T1P.volta + 0.15, T1P.volta + 0.35)); // (sente-o fugir: os olhos descem, o sorriso não)
  const nela = de(t, T1P.olha, T1P.olha + 0.15) * (1 - de(t, 4.3, 4.45));
  const ele = figura(x + 0.5 * anca, CHAO, h, { le: [-9 + 7 * anca, -2 - 5 * anca], ld: [9 + 5 * anca, 3], be: [0, 0], bd: [0, 0], inc: -5 * anca + 1.4 * Math.sin(t * 1.6), cab: 5 * anca + 4 * Math.sin(t * 1.9) - 5 * nela }, { ...ELE, rosto: 0, ri: 0.9, dentes: true, semPiscar: true, sobe: 0.1 - 0.5 * nota, olhar: [0.9 * nela + 0.001 - 0.3 * nota, 0.9 * nota], yaw: 14 * nela, vento: 0.4 * sopro(t, x), ...palmas(x + 0.5 * anca, CHAO, h, mostra, sac) });
  const b = barriga(x + 0.5 * anca * 1.6 - 0.2 * anca, CHAO, h, 0.045 * foge + 0.03 * foge2, 4 + 9 * foge + 6 * foge2 - 5 * anca + 1.2 * Math.sin(t * 1.6));
  // (uma gota de suor)
  const su = (t - 3.3) / 0.9;
  const gota: VItem[] = su > 0 && su < 1 ? [{ f: roda(x - 0.07 * h, CHAO - 0.93 * h + 0.12 * h * su * su, 0.012 * h, 8, 0.019 * h), k: 0 }, { dot: [x - 0.07 * h, CHAO - 0.93 * h + 0.12 * h * su * su, 0.32], t: 3 }] : [];
  // ── ela ──
  const X = 67;
  const H = 38;
  const cu = de(t, T1P.inclina, T1P.inclina + 0.6);
  const bate = Math.max(0, Math.sin(t * 9.4)) * (1 - cu);
  const ela = figura(X - 2.5 * cu, CHAO, H, { le: [-6 - 3 * cu, -2], ld: [7, 3 + 9 * bate], be: [0, 0], bd: [0, 0], inc: 1 - 13 * cu, cab: -7 - 5 * cu + 1.4 * bate }, { ...DONA, rosto: -1, serio: true, vento: 0.4 * sopro(t, X), cotovelo: true, pegaE: [X - 2.5 * cu + (0.075 - 0.09 * cu) * H, CHAO - (0.615 - 0.01 * cu) * H, -1], pegaD: [X - 2.5 * cu - (0.05 + 0.1 * cu) * H, CHAO - (0.6 - 0.01 * cu) * H, 1] });
  return { dia: 1, g: cenaA({ dia: true, t, frase: { ws: HISTORIA4_PAREDE.livro, ...FALA1 }, gente: [{ y: CHAO, i: [sombraA(x, CHAO, h), ...ele, ...b, ...gota] }, { y: CHAO - 0.1, i: [sombraA(X, CHAO, H), ...ela] }] }) };
};

// ══ 3 · O LIVRO ══ escorrega aos solavancos, cai; os dois olham para ele; ela ri primeiro; ele apanha-o; ela abre-o; saem lendo, cabeça com cabeça
export const T3P = { cai: 1.45, chao: 1.62, elaRi: 2.05, eleRi: 2.35, apanha: 2.75, abre: 3.05, sai: 3.3 };
export const oLivro = (t: number): VCena => {
  const h = 40;
  const H = 38;
  const x0 = 40;
  const X0 = 63;
  const sol = [0.25, 0.65, 1.05].reduce((a, k) => a + salta(t, k, k + 0.16), 0) / 3;
  const desce = sol * 0.2 + (t > T3P.cai ? 0.12 * cl((t - T3P.cai) / 0.06) : 0);
  const aperta = de(t, 0.2, 0.5) * (1 - de(t, T3P.cai, T3P.chao)); // (os joelhos juntos, a segurá-lo)
  const quer = (t < T3P.cai ? 1 : 0) * Math.sin(t * 23) * 0.25 * aperta;
  const rE = de(t, T3P.elaRi, T3P.elaRi + 0.25);
  const rM = de(t, T3P.eleRi, T3P.eleRi + 0.25);
  const chao = de(t, T3P.cai, T3P.chao + 0.12) * (1 - de(t, T3P.elaRi - 0.1, T3P.elaRi + 0.1)); // (olham para o chão)
  const ab = Math.sin(cl((t - 2.4) / 0.7) * Math.PI) ** 0.8; // (abaixa-se)
  const anda = de(t, T3P.sai, T3P.sai + 0.25);
  const s = Math.max(0, t - T3P.sai);
  const xe = x0 + 6 * de(t, 2.7, 3.2) - 27 * Math.max(0, s - 0.08) * mix(0.5, 1, cl(s));
  const xa = mix(X0, x0 + 6 + 0.23 * h, de(t, 2.75, 3.3)) - 27 * Math.max(0, s - 0.08) * mix(0.5, 1, cl(s));
  const g: { y: number; i: VItem[] }[] = [];
  const bob = (r: number, f: number) => r * Math.abs(Math.sin(t * 9 + f)) * 0.35;
  // o livro: no chão, depois na mão dele, depois aberto entre os dois
  const lc = [x0 + 5, CHAO + 0.4];
  const uq = cl((t - T3P.cai) / (T3P.chao - T3P.cai)) ** 2;
  const noAr = [mix(x0, lc[0], uq), mix(CHAO - 0.27 * h, lc[1] - 0.6, uq)];
  const mao = [xe + (anda > 0 ? -0.2 : 0.19) * h, CHAO - 0.6 * h];
  const pega = de(t, T3P.apanha, T3P.abre);
  const lv = t < T3P.apanha ? noAr : [mix(lc[0], mix(mao[0], xe - 0.215 * h, anda), pega), mix(lc[1] - 0.6, mao[1], pega) - 2 * Math.sin(pega * Math.PI)];
  const dir = t > T3P.sai + 0.06 ? -1 : 1;
  const passo = (xx: number) => andando(xx / (0.36 * h) * (Math.PI / 2), 1);
  const esp = (p: Pose): Pose => ({ le: [-p.ld[0], -p.ld[1]], ld: [-p.le[0], -p.le[1]], be: [-p.bd[0], -p.bd[1]], bd: [-p.be[0], -p.be[1]], inc: -(p.inc ?? 0), cab: -(p.cab ?? 0) });
  const agacha: Pose = { le: [34, -38], ld: [62, -28], be: [0, 0], bd: [0, 0], inc: 30, cab: 6 };
  const yaw = t < T3P.eleRi ? 26 * chao * 0.3 : t < 3.24 ? 72 : mix(72, -72, de(t, 3.24, 3.44));
  const pe: Pose = mistura(mistura({ le: [-7 + 10 * aperta, -2 - 14 * aperta], ld: [7 - 10 * aperta, 3 + 14 * aperta], be: [-14, -8], bd: [14, 8], inc: quer * 6 + 2 * chao, cab: 6 * chao + 5 * rM * Math.sin(t * 9) * (1 - ab) }, agacha, ab), esp(passo(-xe)), anda);
  const bx = [lv[0], lv[1]];
  const naMao = t > 2.55;
  const ele = figura(xe + quer, CHAO - bob(rM * (1 - ab) * (1 - anda), 0), h, pe, { ...ELE, rosto: t < T3P.eleRi ? 0 : dir as 1 | -1, yaw, dentes: t < T3P.cai, ri: t < T3P.cai ? 0.9 : 0.9 * rM * (1 - 0.4 * anda), sobe: t < T3P.eleRi ? -0.95 * chao : 0, semPiscar: t < T3P.eleRi, olhar: t < T3P.cai ? [0.5 * Math.sin(t * 7), 0.2] : t < T3P.eleRi ? [0.1, 0.8 * chao] : undefined, pasmo: t > T3P.cai && t < T3P.eleRi ? 0.5 * chao : 0, cotovelo: true, vento: 0.3 * sopro(t, xe), ...(naMao ? { [dir > 0 ? 'pegaD' : 'pegaE']: [bx[0] + (anda > 0.5 ? 1.4 : 0), bx[1] + (t < T3P.apanha ? 0 : 1.6), dir > 0 ? 1 : -1] } : palmas(xe + quer, CHAO, h, 1 - 0.85 * de(t, T3P.chao + 0.1, 2.4), 0.6 * aperta * Math.sin(t * 19))) });
  // (ela)
  const junto = de(t, 2.9, 3.3);
  const pa: Pose = mistura({ le: [-6, -2], ld: [7, 3], be: [-20, -40], bd: [16, 10], inc: -5 * chao - 6 * junto + 7 * rE * (1 - junto), cab: -14 * chao + (-10 + 6 * Math.sin(t * 8.5)) * rE * (1 - junto) - 8 * junto }, { ...esp(passo(-xa + 5)), inc: -9, cab: -5 }, anda);
  const ela = figura(xa, CHAO - bob(rE * (1 - junto), 1), H, pa, { ...DONA, rosto: -1, ri: rE * (1 - 0.35 * anda), pasmo: 0.4 * chao, cotovelo: true, vento: 0.3 * sopro(t, xa), ...(t < 1.9 ? { pegaE: [xa + 0.075 * H, CHAO - 0.615 * H, -1], pegaD: [xa - 0.05 * H, CHAO - 0.6 * H, 1] } : junto > 0.3 ? { pegaE: [mix(xa - 0.1 * H, bx[0] + 3, junto), mix(CHAO - 0.5 * H, bx[1] + 1.2, junto), -1] } : { pegaE: [xa - mix(0.02, 0.075, rE) * H, CHAO - mix(0.6, 0.775, rE) * H, -1], cotE: [xa - 0.135 * H, CHAO - mix(0.6, 0.64, rE) * H], pegaD: [xa - mix(0.05, 0.02, rE) * H, CHAO - 0.6 * H, 1] }) });
  const li = t < T3P.cai ? barriga(xe + quer, CHAO, h, desce + 0.02, 6 + 10 * Math.sin(t * 5) * aperta) : t < T3P.abre ? livroF(lv[0], lv[1], 0.105 * h, mix(mix(12, -6, uq), 0, pega), mix(mix(1, 0.42, uq), 1, pega)) : livroA(lv[0], lv[1] - 0.4, 0.088 * h, de(t, T3P.abre, T3P.abre + 0.3));
  // (o pó da queda)
  const q = t - T3P.chao;
  const po: VItem[] = q > 0 && q < 0.5 ? Array.from({ length: 10 }, (_, n): VItem => { const a = (n / 10) * 6.28; const r = 3.4 + 4 * (1 - Math.exp(-q * 6)); return { f: roda(lc[0] + Math.cos(a) * r, lc[1] + Math.sin(a) * r * 0.25 - q * 2, 0.6 + 2 * q, 8, 0.4 + 1.4 * q), k: 0.6 * (1 - q / 0.5), t: 1, v: true }; }) : [];
  g.push({ y: CHAO - 0.1, i: [sombraA(xa, CHAO, H), ...ela] }, { y: CHAO, i: [sombraA(xe, CHAO, h), ...ele] }, { y: CHAO + 0.1, i: [...li, ...po] });
  return { dia: 1, g: cenaA({ dia: true, t: t + 10, frase: { ws: [...HISTORIA4_PAREDE.livro.slice(0, 3), 'conf'], ...FALA1 }, gente: g }) };
};

// ══ 4 · A FRASE NA PAREDE ══ de noite, ninguém. O balão da 3ª história desce por cima dos telhados, encosta na parede, achata-se: o papel vai-se, e fica o giz. A frase cresce até tomar a
// parede; por fim a marca, com o ponto em cima. A cidade entra pelos dois lados
export const FALA4 = { x: 6.5, y: 13.6, u: 4.55 };
export const T4P = { chega: 1.35, giz: 1.55, cresce: 1.8, toma: 2.6, marca: 3.2 };
// quem vem: [de que lado, onde para, o pé, a altura, quando entra, a roupa]
const VEM4: [number, number, number, number, number, number][] = [
  [-1, 8, 47.5, 27, 1.7, 5], [1, 78, 46.8, 26.5, 1.9, 8], [-1, 24, 49, 28, 2.1, 1], [1, 62, 48.4, 27.6, 2.5, 7], [-1, 41, 50.4, 29, 2.75, 2], [-1, 15, 54.6, 32, 2.6, 3], [1, 71, 54.4, 32, 3.0, 6], [-1, 33, 56.6, 33.5, 3.2, 7], [1, 53, 56.8, 33.5, 3.5, 5], [-1, 1, 59, 35, 3.3, 6], [1, 81, 60, 35.4, 3.8, 1], [-1, 22, 61.4, 36, 4.0, 8],
];
export const aFraseNaParede = (t: number): VCena => {
  const ws = HISTORIA4_PAREDE.casa;
  const c = de(t, T4P.cresce, T4P.toma);
  const u0 = 2.2; // (o passo da grade no balão)
  const u = mix(u0, FALA4.u, c);
  const L = onde(ws, 1);
  const meio = (L.x[3] + 0.3) / 2;
  const bx = 57;
  const by = 13.6;
  const x = mix(bx - meio * u0 - 0.6, FALA4.x, c);
  const n = L.x.length - 1;
  // (a marca: primeiro o risco, depois o ponto, em cima)
  const mr = cl((t - T4P.marca) / 0.14);
  const mp = t > T4P.marca + 0.26;
  const f: Frase | undefined = t < T4P.chega ? undefined : { ws, x, y: mix(by, FALA4.y, c), u, so: [0, mr > 0 ? n : n - 1], sem: mr > 0 && !mp ? { [n]: mr < 1 ? [1, 5] : [1] } : undefined };
  const ge = VEM4.map(([l, xp, y, h, t0, r], k) => {
    const v = 15 + 2.4 * hash(k, 77);
    const de0 = l < 0 ? -12 : 132;
    const t1 = t0 - 0.6 + Math.abs(xp - de0) / (v * 1.55);
    const w = cl((t - t0 + 0.6) / (t1 - t0 + 0.6));
    const xx = mix(de0, xp, w < 0.8 ? w * 1.11 : 1 - (1 - w) ** 2 * 2.8);
    const an = 1 - de(t, t1 - 0.25, t1 + 0.05);
    const vira = de(t, t1 - 0.1, t1 + 0.4);
    const dir = l < 0 ? 1 : -1;
    const p0 = andando((Math.abs(xx - de0) / (0.36 * h)) * (Math.PI / 2) + k, 1);
    const pa: Pose = dir > 0 ? p0 : { le: [-p0.ld[0], -p0.ld[1]], ld: [-p0.le[0], -p0.le[1]], be: [-p0.bd[0], -p0.bd[1]], bd: [-p0.be[0], -p0.be[1]], inc: -(p0.inc ?? 0), cab: 0 };
    const i = w <= 0 ? [] : [sombraA(xx, y, h), ...figura(xx, y, h, mistura({ ...EM_PE, cab: 3 * Math.sin(t * 1.3 + k) }, pa, an), { ...FILA[r], barba: vira < 0.6 && FILA[r].barba, rosto: vira > 0.5 ? 2 : dir as 1 | -1, yaw: dir * mix(78, 180, vira), vento: 0.3 * sopro(t, xx) })];
    return { y, i };
  });
  const g = cenaA({ t: t + 20, frase: f, gente: ge });
  // ── o balão ── sem dono, o rabicho solto
  const v = cl(t / T4P.chega);
  const e = 1 - (1 - v) ** 2.2;
  const px = mix(104, bx, e);
  const py = mix(-16, by, e) + 1.2 * Math.sin(t * 3) * (1 - e);
  const some = de(t, T4P.chega + 0.02, T4P.giz + 0.16);
  const fio = Array.from({ length: 11 }, (_, k) => { const m = k / 10; const q = 1 - 0.8 * suave((t - T4P.chega + 0.35) / 0.4); return [px + 8 + (m * 26) * q, py + 3 + (4 * m + 2.4 * m * Math.sin(m * 6 - t * 5)) * q]; });
  return { g, b: some < 1 ? [{ w: HISTORIA4_PAREDE.casa.slice(0, 3), x: px, y: py, tx: 0, ty: 0, s: 1.533, livre: true, fio, some: (a, b) => cl(some * 1.5 - 0.5 * hash(Math.round(a * 1.6), Math.round(b * 1.6))) }] : [] };
};
