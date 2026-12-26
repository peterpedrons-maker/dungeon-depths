// A 4ª HISTÓRIA DO CONTADOR (cap. 6; docs/cap6/historia4.md): A PRAÇA DO MURO, de frente e de corpo inteiro (a parede das acusações, a mesa com a cabeceira cortada pela borda, a cidade por
// trás), e os planos dela: 1 (a barriga quadrada), 3 (o livro escorrega), 4 (o balão vira giz), 13 (o da manta desfaz-se) e 14 (a palavra que fica). Ninguém na cabeceira, nunca.
import { hash } from '../../scene/chalkdraw';
import { HISTORIA4_PAREDE } from '../../story/c6contador';
import { FILA } from './baldes4';
import { cidade3d } from './cidadeviva';
import { ceuDia, sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { baque, capa, frase, muro, onde, poDeGiz, type Frase } from './perguntar';
import { dado, gx, gy, junta } from './pecasvivas';
import { DA_MANTA, DA_TRANCA } from './baldes';
import { andando, cl, congela, de, EM_PE, figura, mistura, mix, pintaVivo, roda, salta, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem, type VPix } from './vivo';

// ══ O CENÁRIO ══
export const PE = 38; // (o pé do muro)
export const CHAO = 55.7; // (onde pisa quem está à frente)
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
  { i: muro({ x0: -34, x1: 92, y0: 2.5, y1: PE, sd: 17, dentes: true, quebra: QUEBRA, limpo: [-9, 90], falhas: [[2, 33.6, 2.8], [88, 27, 3.4], [97, 32, 3.2], [58, 35.4, 1.9], [30, 34.8, 1.8]], apagadas: [[34, 28, 40, 6], [76, 24, 20, 8]] }), ferve: 0 },
  { i: [...capa(-34, 92, 2.5, 2.5, 17), { p: QUEBRA, e: 0.5, t: 1 }], ferve: 0 },
];
export const parado = (dia: boolean): VGrupo[] => [...cidadeA(dia), ...muroA(), { i: chaoA(), ferve: 0 }];
// a mesa de lance: uma laje em pés de pedra; a cabeceira fica para a direita, fora do quadro
const PEM = 54.6; // (os pés dela, os da frente)
// ninguém atravessa a mesa: quem vai para a direita passa por trás dela, ou pela frente
const desvia = (x: number, y: number) => mix(y, y < 51.4 ? Math.min(y, 47.2) : Math.max(y, 55.3), suave((x - 70) / 12));
export const MESA = { x: 84, y: 38.6, dado: [103, 35.3] };
export const mesaA = (dadoX = 0): VItem[] => {
  const { x, y } = MESA;
  const top = [[x + 4, y - 3.6], [132, y - 3.6], [132, y], [x, y]];
  const esp = [[x, y], [132, y], [132, y + 2.4], [x, y + 2.4]];
  const o: VItem[] = [{ f: roda(112, PEM + 0.4, 30, 20, 1.9), k: 0.6, x: true }];
  for (const [a, b, c] of [[x + 6, x + 9, PEM - 2.6], [x + 1.6, x + 5.8, PEM]] as const) { const p = [[a, y + 2], [b, y + 2], [b + 0.3, c], [a - 0.3, c]]; o.push({ f: p, k: 0 }, { f: p, k: 0.26, t: 5 }, { p: [p[0], p[3], p[2], p[1]], e: 0.4, t: 1 }); }
  o.push({ f: esp, k: 0 }, { f: esp, k: 0.3, t: 5 }, { p: [esp[1], esp[0], esp[3], esp[2]], e: 0.5, t: 0 }, { p: Array.from({ length: 58 }, (_, k) => [x + 0.5 + k * 0.85, y + (k % 2 ? 0.6 : 1.8)]), fino: true, t: 1 });
  o.push({ f: top, k: 0 }, { f: top, k: 0.5, t: 5 }, { p: [top[1], top[0], top[3], top[2]], e: 0.7, t: 2 }, { p: roda(103, y - 1.7, 8.6, 26, 1.25), fino: true, t: 0 });
  if (dadoX) { const [a, b] = [dadoX, MESA.dado[1]]; o.push({ f: [[a - 1, b + 1.7], [a + 4.6, b + 1.5], [a + 4, b + 0.6], [a + 1, b + 0.7]], k: 0.8, x: true }, { f: roda(a, b, 2.5, 12), k: 0 }, ...dado(a, b, 1.42, junta(gx(16), gy(-27)))); }
  return o;
};
export interface CenaA { dia?: boolean; frase?: Frase; dado?: number; gente?: { y: number; i: VItem[] }[]; t: number; ferve?: number }
export const cenaA = (o: CenaA): VGrupo[] => {
  const g: VGrupo[] = [{ i: o.dia ? ceuDia(o.t + 40, { passaros: [[106, 9, 5, 1.1, 1.6]] }) : [...ceu(o.t, { ate: 40, esc: 1.1, anda: 0.3 }), ...nuvens(o.t + 77)], ferve: 3 }, { i: [], pix: congela(o.dia ? '4-Ad' : '4-An', () => parado(!!o.dia)) }];
  if (o.frase) g.push({ i: [], pix: frase(o.frase) });
  const ge = [...(o.gente ?? []), { y: PEM, i: mesaA(o.dado) }].sort((a, b) => a.y - b.y);
  g.push({ i: ge.flatMap((q) => q.i), ferve: o.ferve ?? 2 });
  return g;
};
export const sombraA = (x: number, y: number, h: number): VItem => ({ f: roda(x + 0.05 * h, y, 0.19 * h, 14, 0.032 * h), k: 0.6, x: true });

// ══ O LIVRO ══ fechado: a capa, a lombada, as folhas do lado. (x, y) = o meio
export const livroF = (x: number, y: number, s: number, ang: number, deita = 1): VItem[] => {
  const a = (ang * Math.PI) / 180;
  const at = (p: number, q: number) => [x + (p * Math.cos(a) - q * Math.sin(a)) * s, y + (p * Math.sin(a) + q * Math.cos(a)) * s * deita];
  const R = (x0: number, y0: number, x1: number, y1: number) => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  return [{ f: R(-1.12, -0.92, 1.12, 0.92), k: 0 }, { f: R(-1, -0.8, 1, 0.8), k: 0.95, t: 1 }, { f: R(-0.9, 0.5, 0.94, 0.72), k: 0 }, { f: R(-0.86, 0.54, 0.9, 0.68), k: 0.9, t: 3 }, { p: [at(-0.72, -0.8), at(-0.72, 0.48)], apaga: true, e: 0.12 * s }, { p: [at(-0.4, -0.5), at(0.66, -0.5), at(0.66, 0.2), at(-0.4, 0.2), at(-0.4, -0.5)], apaga: true, e: 0.1 * s }, { p: roda(...(at(0.13, -0.15) as [number, number]), 0.18 * s, 8), apaga: true, e: 0.1 * s }];
};
// aberto, nas mãos de alguém que o lê (`ab` 0..1): as duas folhas em V, com as linhas
export const livroA = (x: number, y: number, s: number, ab: number): VItem[] => {
  const o: VItem[] = [];
  for (const l of [-1, 1]) { const w = mix(0.25, 1.15, ab) * s; const f = [[x, y + 0.35 * s], [x, y - 0.75 * s], [x + l * w, y - 1.02 * s], [x + l * w, y + 0.08 * s]]; o.push({ f: f.map(([a, b]) => [a + l * 0.16 * s, b + (b > y - 0.3 * s ? 0.18 : -0.16) * s]), k: 0 }, { f, k: 0.97, t: 3 }); for (const k of [0.25, 0.5, 0.75]) o.push({ p: [[x + l * 0.2 * w, y - (0.62 - k * 0.8) * s], [x + l * 0.8 * w, y - (0.78 - k * 0.8) * s]], apaga: true, fino: true }); }
  return [...o, { p: [[x, y + 0.35 * s], [x, y - 0.75 * s]], apaga: true, e: 0.12 * s }];
};
// ══ A BARRIGA QUADRADA ══ o livro debaixo da túnica: o pano esticado em quatro quinas, as pregas que saem delas. `d` = quanto já escorregou (em alturas de gente)
export const barriga = (x: number, gyy: number, h: number, d: number, ang: number): VItem[] => {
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
  o.push({ f: [at(0.55, -0.8), at(1, -0.86), at(1, 0.86), at(0.55, 1)], k: 0.45, x: true }, { f: [at(-0.8, 1), at(0.8, 1), at(0.62, 1.2), at(-0.62, 1.2)], k: 0.5, x: true }, { p: [at(-0.92, 0.98), at(0.92, 0.98)], apaga: true, e: 0.012 * h }, { p: [at(-0.93, 0.8), at(-0.93, -0.84), at(0.86, -0.88)], c: false, e: 0.008 * h, t: 2 });
  // (as pregas: das quinas para os ombros e para os quadris)
  for (const [p, r, u, v] of [[-0.9, -1, -0.5, -1.8], [0.9, -1, 0.42, -1.8], [-0.3, -1, -0.2, -1.8], [0.4, -1, 0.25, -1.8], [-0.8, 1, -0.9, 1.9], [0.8, 1, 0.8, 1.9], [0.1, 1.2, 0.12, 1.9], [-0.35, 1.2, -0.42, 1.8]]) o.push({ p: [at(p * 0.94, r * 0.96), at(u, v)], apaga: true, e: 0.0068 * h });
  return o;
};
export const ELE: Roupa = { saia: 0.2, listras: 1, cabelo: 'curto', cheio: 0.44 };
export const DONA: Roupa = { saia: 0.26, listras: 3, cabelo: 'coque', cheio: 0.6 };
export const FALA1 = { x: 12, y: 12.7, u: 3 }; // (as cabeças ficam nos vãos entre os glifos: nada em cima de ninguém)
// as duas palmas à mostra: os cotovelos em baixo, os antebraços para cima (o mesmo gesto do da manta, no plano 11)
export const palmas = (x: number, y: number, h: number, k: number, sac = 0): Partial<Roupa> => ({ aberta: true, cotovelo: true, pegaE: [x - mix(0.2, 0.275, k) * h, y - mix(0.46, 0.815, k) * h - sac, -1], cotE: [x - mix(0.16, 0.195, k) * h, y - mix(0.62, 0.665, k) * h - sac * 0.5], pegaD: [x + mix(0.2, 0.275, k) * h, y - mix(0.46, 0.815, k) * h + sac, 1], cotD: [x + mix(0.16, 0.195, k) * h, y - mix(0.62, 0.665, k) * h + sac * 0.5] });

// ══ 1 · AS MÃOS VAZIAS ══ ele, todo sorriso, com as duas palmas à mostra e um livro debaixo da roupa; ela, de braços cruzados, a bater o pé, a olhar para a barriga
export const T1P = { foge: 1.45, volta: 2.15, inclina: 2.6, olha: 3.0 };
export const asMaosVazias = (t: number): VCena => {
  const h = 40;
  const x = 37;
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
  const X = 66;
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
  const x0 = 37;
  const X0 = 62;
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
  const lc = [x0 + 5, CHAO - 0.2];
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
export const FALA4 = { x: 7, y: 14.4, u: 4.3 };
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
  const by = 14.4;
  const x = mix(bx - meio * u0 - 0.6, FALA4.x, c);
  const n = L.x.length - 1;
  // (a marca: primeiro o risco, depois o ponto, em cima)
  const mr = cl((t - T4P.marca) / 0.1);
  const mp = t >= T4P.marca + 0.14;
  const f: Frase | undefined = t < T4P.chega ? undefined : { ws, x, y: mix(by, FALA4.y, c), u, so: [0, mr > 0 ? n : n - 1], sem: mr > 0 && !mp ? { [n]: mr < 1 ? [1, 5] : [1] } : undefined };
  const ge = VEM4.map(([l, xp, y0, h, t0, r], k) => {
    const y = 46 + (y0 - 46) * 0.7;
    const v = 15 + 2.4 * hash(k, 77);
    const de0 = l < 0 ? -12 : 132;
    const t1 = t0 - 0.6 + Math.abs(xp - de0) / (v * 1.8);
    const w = cl((t - t0 + 0.6) / (t1 - t0 + 0.6));
    const xx = mix(de0, xp, w < 0.8 ? w * 1.11 : 1 - (1 - w) ** 2 * 2.8);
    const an = 1 - de(t, t1 - 0.25, t1 + 0.05);
    const vira = de(t, t1 - 0.1, t1 + 0.4);
    const dir = l < 0 ? 1 : -1;
    const p0 = andando((Math.abs(xx - de0) / (0.36 * h)) * (Math.PI / 2) + k, 1);
    const pa: Pose = dir > 0 ? p0 : { le: [-p0.ld[0], -p0.ld[1]], ld: [-p0.le[0], -p0.le[1]], be: [-p0.bd[0], -p0.bd[1]], bd: [-p0.be[0], -p0.be[1]], inc: -(p0.inc ?? 0), cab: 0 };
    const yy = desvia(xx, y);
    const i = w <= 0 ? [] : [sombraA(xx, yy, h), ...figura(xx, yy, h, mistura({ ...EM_PE, cab: 3 * Math.sin(t * 1.3 + k) }, pa, an), { ...FILA[r], barba: vira < 0.6 && FILA[r].barba, rosto: vira > 0.5 ? 2 : dir as 1 | -1, yaw: dir * mix(78, 180, vira), vento: 0.3 * sopro(t, xx) })];
    return { y: yy, i };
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

// ══ A GENTE DA PRAÇA ══ alguém que anda (`an` 0..1) para um lado, com o corpo virado para onde vai, e depois para onde olha (`rosto`)
const espelho = (p: Pose): Pose => ({ le: [-p.ld[0], -p.ld[1]], ld: [-p.le[0], -p.le[1]], be: [-p.bd[0], -p.bd[1]], bd: [-p.be[0], -p.be[1]], inc: -(p.inc ?? 0), cab: -(p.cab ?? 0) });
const passada = (dist: number, h: number, dir: number, f = 0): Pose => { const p = andando((Math.abs(dist) / (0.36 * h)) * (Math.PI / 2) + f, 1); return dir > 0 ? p : espelho(p); };
interface Praca { x: number; y: number; h: number; r: Roupa; l: 1 | -1; k: number } // (l = para que lado ele olha: para o meio)
const RP = [FILA[1], FILA[7], FILA[6], FILA[5], FILA[2], FILA[3], FILA[8]];
const NA_PRACA = (l: [number, number, number, number][]): Praca[] => l.map(([x, y, h, r], k) => ({ x, y: 46 + (y - 46) * 0.72, h, r: RP[r], l: x < 50 ? 1 : -1, k }));

// ══ 11 · SOBROU ELE ══ por trás dele: a frase por cima, ele no meio do vazio. Os calcanhares pousam; olha para um lado, para o outro; vira-se, e mostra as mãos vazias. Todos olham para o chão
export const T11P = { pousa: 1.0, esq: 1.45, dir: 2.15, vira: 2.85, maos: 3.2, baixam: 3.75 };
const LONGE11 = NA_PRACA([[-3, 46.4, 26, 3], [9, 47, 26.4, 0], [73, 46.6, 26.4, 4], [86, 46.4, 26, 1], [97, 47, 26.4, 5], [110, 46.6, 26, 0], [1, 51, 29.5, 5], [15, 52, 30, 2], [71, 53, 30, 6], [-5, 57, 33.4, 1], [9, 59, 34, 4], [79, 59.4, 34, 5]]);
export const sobrouEle = (t: number): VCena => {
  const h = 36;
  const x = 45;
  const y = 55.6;
  const po = salta(t, T11P.pousa - 0.12, T11P.pousa);
  const bt = t - T11P.pousa;
  const yaw = 180 + mix(mix(0, 78, de(t, T11P.esq, T11P.esq + 0.32)), -78, de(t, T11P.dir, T11P.dir + 0.42)) * 1;
  const g1 = de(t, T11P.vira, T11P.vira + 0.34);
  const cm = de(t, T11P.maos - 0.15, T11P.maos + 0.3);
  const fim = de(t, 4.1, 4.7);
  const rosto = g1 < 0.42 ? 2 : g1 < 0.8 ? 1 : 0;
  const balanca = (1 - po) * 1.5 * Math.sin(t * 3.4);
  const ch = [sombraA(x, y, h), ...figura(x, y + (bt > 0 ? 0.25 * Math.exp(-bt * 9) * Math.sin(bt * 40) : 0), h, { ...EM_PE, inc: balanca - 1.2 * fim, cab: -balanca + (rosto === 0 ? -5 * fim + 2 * Math.sin(t * 2.6) : 0) }, { ...DA_MANTA, rosto, ...(rosto === 2 ? { yaw: ((yaw + 180) % 360) - 180, pontas: 1 - po } : rosto === 1 ? { yaw: 60 } : { yaw: 0, serio: true, semPiscar: t < 4.2, sobe: 0.12, ...palmas(x, y, h, cm) }), vento: 0.25 * sopro(t, x) })];
  // (o pó dos calcanhares)
  const poe: VItem[] = bt > 0 && bt < 0.5 ? [-1, 1].flatMap((l) => [0, 1, 2].map((n): VItem => ({ f: roda(x + l * (2.6 + n * 1.1 + 4 * bt), y - 0.2 - 1.6 * bt * (n % 2), 0.5 + 1.5 * bt, 8, 0.35 + bt), k: 0.6 * (1 - bt / 0.5), t: 1, v: true }))) : [];
  const ge = LONGE11.map(({ x: a, y: b0, h: H, r, l, k }) => {
    const b = desvia(a, b0);
    const bx = de(t, T11P.baixam + 0.35 * hash(k, 4), T11P.baixam + 0.5 + 0.35 * hash(k, 4));
    const mao = k % 3 === 0 ? { [l > 0 ? 'pegaD' : 'pegaE']: [a + l * 0.05 * H, b - 0.66 * H, l] } : {}; // (a mão ainda ao peito)
    return { y: b, i: [sombraA(a, b, H), ...figura(a, b, H, { ...EM_PE, be: [-8 - 4 * hash(k, 7), -4], bd: [8 + 4 * hash(k, 8), 5], inc: l * (-2.5 + 3 * bx) + 0.8 * Math.sin(t * 1.2 + k), cab: l * (-2 + 25 * bx) }, { ...r, rosto: l, yaw: l * mix(80, 70, bx), vento: 0.3 * sopro(t, a), ...mao })] };
  });
  return { g: cenaA({ t: t + 60, dado: 103, frase: { ws: HISTORIA4_PAREDE.voce, ...FALA4 }, gente: [...ge, { y, i: [...ch, ...poe] }] }) };
};

// ══ 13 · A MANTA ══ o contorno dele fica um instante no ar, a giz, e desfaz-se em pó; a manta cai, vazia. Depois os ombros de todos descem, e vão para casa
export const T13P = { giz: 0.55, oco: 1.2, desfaz: 1.6, cai: 2.0, chao: 2.42, ombros: 2.85, vao: 3.35 };
export const ELE13 = { x: 44.6, y: 53.2, h: 32 };
const folha = (Q: { W: number; H: number; bx: number; by: number; sc: number }, g: VGrupo[]) => { const D = new Int8Array(Q.W * Q.H); pintaVivo(D, Q.W, Q.H, { g }, { bx: Q.bx, by: Q.by, sc: Q.sc, cheia: true }, 0, -9); return D; };
let GUARDA: { W: number; H: number; corpo: Int8Array; manta: Int8Array; caixa: number[]; beira: [number, number, number][] } | null = null;
const pose13: Pose = { ...EM_PE, be: [-16, -8], bd: [16, 8] };
const partes13 = (Q: { W: number; H: number; bx: number; by: number; sc: number }) => {
  if (GUARDA && GUARDA.W === Q.W && GUARDA.H === Q.H) return GUARDA;
  const { W, H } = Q;
  const de0 = (manta: boolean) => folha(Q, [{ i: figura(ELE13.x, ELE13.y, ELE13.h, pose13, { ...DA_MANTA, manta, rosto: 0, yaw: 0, serio: true, semPiscar: true }), ferve: 0 }]);
  const A = de0(true);
  const B = de0(false);
  // a manta = o que muda de uma folha para a outra (com os furos tapados)
  const cx = (ELE13.x * Q.sc + Q.bx) | 0;
  const dif = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k++) if (A[k] !== B[k]) dif[k] = 1;
  const r = Math.max(1, Math.round(Q.sc * 0.42));
  const passa = (M: Uint8Array, quer: number) => { const N = new Uint8Array(W * H); for (let y = r; y < H - r; y++) for (let x = Math.max(r, cx - 90); x < Math.min(W - r, cx + 90); x++) { let v = 1 - quer; for (let b = -r; b <= r && v !== quer; b++) for (let a = -r; a <= r; a++) if (M[(y + b) * W + x + a] === quer) { v = quer; break; } N[y * W + x] = v; } return N; };
  const cheio = passa(passa(dif, 1), 0);
  const manta = new Int8Array(W * H).fill(-9);
  const caixa = [1e9, -1e9, 1e9, -1e9];
  const beira: [number, number, number][] = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const k = y * W + x;
    if (cheio[k] && A[k] !== -9) { manta[k] = A[k]; caixa[0] = Math.min(caixa[0], x); caixa[1] = Math.max(caixa[1], x); caixa[2] = Math.min(caixa[2], y); caixa[3] = Math.max(caixa[3], y); }
    if (B[k] !== -9 && B[k] !== -2) { let f = false; for (let b = -2; b <= 2 && !f; b++) for (let a = -2; a <= 2; a++) { const v = B[k + b * W + a]; if (v === -9) { f = true; break; } } if (f || ((x + y) % 2 === 0 && B[k - 1] === -2 && hash(x, y) < 0.35)) beira.push([x, y, hash(x * 3 + 1, y * 7 + 2)]); }
  }
  return (GUARDA = { W, H, corpo: B, manta, caixa, beira });
};
// a manta no chão, um monte com as suas riscas; `k` = quanto já caiu ali
export const monte = (x: number, y: number, s: number, k: number): VItem[] => {
  const top = (u: number) => (0.2 + 0.86 * Math.sin(Math.PI * cl((u + 1) / 2)) ** 0.8 + 0.2 * Math.sin(u * 5 + 1) - 0.16 * Math.sin(u * 11)) * (1 - 0.25 * u * u);
  const N = 22;
  const cima = Array.from({ length: N + 1 }, (_, n) => { const u = (n / N) * 2 - 1; return [x + u * 5.2 * s * mix(0.7, 1, k), y - 2.5 * s * k * Math.max(0.08, top(u))]; });
  const p = [...cima, [x + 5 * s, y + 0.5 * s], [x + 1.5 * s, y + 0.9 * s], [x - 2 * s, y + 0.7 * s], [x - 5 * s, y + 0.5 * s]];
  const o: VItem[] = [{ f: roda(x + 0.8, y + 0.6 * s, 6.2 * s, 18, 0.9 * s), k: 0.7, x: true }, { f: p.map(([a, b]) => [x + (a - x) * 1.05, y + (b - y) * 1.14 + (b < y ? -0.25 : 0.2)]), k: 0 }, { f: p, k: 0.98, t: 1 }];
  // (as riscas seguem as dobras)
  for (const [u0, u1, d] of [[-0.86, -0.3, 0.3], [-0.5, 0.3, 0.42], [0.05, 0.8, 0.34], [-0.7, 0.1, 0.78], [0.2, 0.92, 0.74]]) o.push({ p: Array.from({ length: 8 }, (_, n) => { const u = mix(u0, u1, n / 7); return [x + u * 5.2 * s, y - 2.5 * s * k * Math.max(0.08, top(u)) * (1 - d) + 0.25 * s * d]; }), apaga: true, e: 0.42 * s });
  for (const [u, v] of [[-0.42, -0.2], [0.16, 0.02], [0.55, 0.7]]) o.push({ p: [[x + u * 5.2 * s, y - 2.2 * s * k * top(u)], [x + v * 5.2 * s, y + 0.5 * s]], apaga: true, fino: true });
  return o;
};
const giz13 = (t: number): VPix => {
  let D: Int8Array | null = null;
  return (X, Y, Q) => {
    if (!D) {
      const { W, H, sc } = Q;
      const P = partes13(Q);
      D = new Int8Array(W * H).fill(-9);
      const poe = (x: number, y: number, v: number) => { const a = Math.round(x); const b = Math.round(y); if (a >= 0 && b >= 0 && a < W && b < H) D![b * W + a] = v; };
      const oco = (t - T13P.giz) / (T13P.oco - T13P.giz); // (o de dentro vai-se)
      if (oco < 1) for (let k = 0; k < W * H; k++) if (P.corpo[k] !== -9 && (oco <= 0 || hash((k % W) * 5 + 1, Math.floor(k / W) * 3 + 9) > oco)) D[k] = P.corpo[k];
      // o contorno: aceso, um traço só; depois cada grão se solta, os de cima primeiro, e cai para o lado do vento
      if (oco > 0) for (const [x, y, q] of P.beira) {
        const alto = 1 - ((ELE13.y * sc + Q.by) - y) / (ELE13.h * sc);
        const s = t - T13P.desfaz - 0.62 * alto - 0.3 * q;
        if (s < 0) { if (hash(x, y + 77) < oco * 3) poe(x, y, q < 0.6 ? 9 : 3); }
        else if (s < 0.95 && (q * 7) % 1 > s * 0.75) poe(x + sc * (s * (0.6 + 2.2 * q) + 1.7 * s * s), y + sc * (1.2 * s * (q - 0.35) + 5.5 * s * s * (0.5 + q)), q < 0.5 ? 3 : 1);
      }
      // a manta: fica onde estava, sem ninguém dentro; e cai
      const s = t - T13P.cai;
      const [x0, x1, y0, y1] = P.caixa;
      const solo = (ELE13.y - 0.3) * sc + Q.by;
      if (s < 0.75) for (let y = y1; y >= y0; y--) for (let x = x0; x <= x1; x++) {
        const v = P.manta[y * W + x];
        if (v === -9) continue;
        if (s <= 0) { D[y * W + x] = v; continue; }
        const m = (x - x0) / (x1 - x0) - 0.5;
        const yy = y + sc * (0.5 * 190 * s * s) * (0.86 + 0.28 * Math.cos(m * 7)); // (as pontas atrasam-se: o pano abre-se um pouco)
        if (yy < solo - 1) { const xx = x + m * sc * 5 * cl(s * 3) + sc * 0.5 * Math.sin(y * 0.12 + s * 14); poe(xx, yy, v); poe(xx, yy + 1, v); poe(xx + 1, yy, v); }
      }
    }
    return D[Y * Q.W + X];
  };
};
const EM13 = NA_PRACA([[-3, 46.2, 25, 3], [10, 45.6, 24.6, 0], [22, 45.8, 24.4, 6], [74, 45.8, 24.6, 4], [86, 46.4, 25, 1], [3, 50.6, 28, 5], [17, 50.8, 28, 2], [66, 51.6, 28, 6], [97, 46, 25, 3], [-6, 56.6, 32.4, 1], [10, 58.4, 33, 4], [23, 59.6, 33.6, 1], [70, 59.4, 33.4, 2], [80, 59, 33, 5], [108, 46.2, 25, 0]]);
export const aManta = (t: number): VCena => {
  const at = t - T13P.chao;
  const ge = EM13.map(({ x, y: y0, h, r, l, k }) => {
    const pasma = de(t, 0.7, 1.1) * (1 - de(t, T13P.ombros - 0.2, T13P.ombros + 0.3));
    const d0 = T13P.ombros + 0.3 * hash(k, 4);
    const om = de(t, d0, d0 + 0.45); // (a respiração que estava presa: o corpo inteiro baixa)
    const v0 = T13P.vao + 0.95 * hash(k, 9) + (k > 10 ? 0.25 : 0);
    const s = Math.max(0, t - v0);
    const dir = -l;
    const vi = de(t, v0 - 0.12, v0 + 0.12);
    const v = 13 + 5 * hash(k, 3);
    const an = s * v * mix(0.4, 1, cl(s * 2.5));
    const xx = x + dir * an;
    const y = desvia(xx, y0);
    const pz: Pose = { ...EM_PE, be: [-9, -5], bd: [9, 5], inc: l * mix(-3.4 * pasma, 2.4, om), cab: l * mix(-3, 13, om) + 1.5 * Math.sin(t * 1.1 + k) };
    const andar = passada(an, h, dir, k);
    const mao = k % 3 === 0 && om < 0.6 ? { [l > 0 ? 'pegaD' : 'pegaE']: [x + l * 0.05 * h, y - 0.665 * h, l] } : {};
    return { y, i: [sombraA(xx, y, h), ...figura(xx, y + 0.012 * h * om, h * (1 + 0.012 * (1 - om)), mistura(pz, { ...andar, cab: dir * 9 }, cl(s * 5)), { ...r, rosto: vi < 0.5 ? l : (dir as 1 | -1), yaw: l * mix(82, -84, vi), pasmo: 0.7 * pasma * (vi > 0 ? 0 : 1), vento: 0.3 * sopro(t, xx) + 0.3 * vi * l, ...mao })] };
  });
  const po: VItem[] = at > 0 && at < 0.6 ? Array.from({ length: 12 }, (_, n): VItem => { const a = (n / 12) * 6.283; const r = 4.6 + 5 * (1 - Math.exp(-at * 6)); return { f: roda(ELE13.x + Math.cos(a) * r, ELE13.y + Math.sin(a) * r * 0.2 - 2 * at, 0.7 + 2.2 * at, 8, 0.45 + 1.5 * at), k: 0.6 * (1 - at / 0.6), t: 1, v: true }; }) : [];
  const mo = de(t, T13P.cai + 0.24, T13P.chao + 0.14);
  const atras = ge.filter((q) => q.y <= ELE13.y);
  const frente = ge.filter((q) => q.y > ELE13.y);
  const g = cenaA({ t: t + 80, dado: 109, frase: { ws: HISTORIA4_PAREDE.fim, ...FALA4 }, gente: atras });
  const sb = 1 - de(t, T13P.desfaz, T13P.desfaz + 0.9);
  g.push({ i: [...(sb > 0.05 ? [{ f: roda(ELE13.x + 0.05 * ELE13.h, ELE13.y, 0.19 * ELE13.h * sb, 14, 0.032 * ELE13.h), k: 0.6, x: true } as VItem] : []), ...(mo > 0 ? monte(ELE13.x, ELE13.y, 1.3, mo) : [])], ferve: 0 });
  if (t < 3.6) g.push({ i: [], pix: giz13(t) });
  g.push({ i: [...po, ...frente.sort((a, b) => a.y - b.y).flatMap((q) => q.i)], ferve: 2 });
  return { g };
};

// ══ 14 · A PALAVRA QUE FICA ══ a da trança apanha a manta e dobra-a; ao passar, olha para a parede: continua lá. Mão ao peito; vai-se depressa. Ninguém. E a palavra vem até nós
export const T14P = { pega: 0.62, ergue: 1.1, dobra: 1.75, para: 2.2, olha: 2.4, sai: 2.95, camera: 3.6, chega: 5.0, fim: 8.0 };
const VAO14 = NA_PRACA([[-2, 46.2, 25, 0], [92, 46.4, 25.4, 6], [106, 46.6, 25.4, 3], [12, 50.6, 28, 5], [82, 59, 33, 2]]);
// a câmera, da praça vazia (`z` 0) até a primeira palavra, de frente para nós (1)
const ateAPalavra = (z: number, t: number): VCena => {
  const X0 = 14.35;
  const u = FALA4.u * (15.4 / FALA4.u) ** z;
  const k = u / FALA4.u;
  const vai = suave(cl(z * 1.35));
  const cx = mix(X0, 60, vai);
  const cy = mix(FALA4.y, 25, vai);
  const fr: Frase = { ws: HISTORIA4_PAREDE.fim, x: cx - onde(HISTORIA4_PAREDE.fim, 1).x[0] * u, y: cy, u };
  if (z <= 0) return { g: cenaA({ t: t + 100, dado: 109, frase: fr }) };
  // (a parede vem ao nosso encontro: o mesmo muro, desenhado cada vez maior à volta da palavra)
  const cam = (g: VGrupo): VGrupo => ({ ...g, esc: [k, X0, FALA4.y], dx: cx - X0, dy: cy - FALA4.y });
  return { g: [{ i: ceu(t + 100, { ate: 40, esc: 1.1, anda: 0.3 }), ferve: 3 }, ...(k < 2.2 ? cidadeA(false).map(cam) : []), ...muroA().map(cam), ...(k < 3 ? [{ i: chaoA(), ferve: 0 }, { i: mesaA(109), ferve: 0 }].map(cam) : []), { i: [], pix: frase(fr) }] };
};
// a volta à parede: a palavra encolhe até ficar no muro da praça, com a mesa e o dado à frente, e ninguém
export const aPracaVazia = (): VCena => ateAPalavra(0, T14P.fim);
export const aPalavraEncolhe = (e: number): VCena => ateAPalavra(suave((e - 0.42) / 0.58), T14P.fim);
export const aPalavraQueFica = (t: number): VCena => {
  const z = t < T14P.camera ? 0 : t < T14P.chega ? 0.78 * suave((t - T14P.camera) / (T14P.chega - T14P.camera)) : 0.78 + 0.22 * (1 - (1 - cl((t - T14P.chega) / (T14P.fim - T14P.chega - 0.3))) ** 1.7);
  if (z > 0) return ateAPalavra(z, t);
  const fr: Frase = { ws: HISTORIA4_PAREDE.fim, ...FALA4 };
  // ── ela ──
  const h = 34;
  const y = 55.4;
  const mx = ELE13.x;
  const x1 = mx + 5.2;
  const x2 = 23;
  const ab = Math.sin(cl(t / T14P.ergue) * Math.PI) ** 0.7; // (abaixa-se, apanha, ergue-se)
  const and = de(t, T14P.ergue, T14P.ergue + 0.2) * (1 - de(t, T14P.para - 0.15, T14P.para));
  const a1 = mix(x1, x2, cl((t - T14P.ergue) / (T14P.para - T14P.ergue)));
  const foge = Math.max(0, t - T14P.sai);
  const x = a1 - 50 * foge * mix(0.5, 1, cl(foge * 3));
  const cor = de(t, T14P.sai - 0.05, T14P.sai + 0.12);
  const ol = de(t, T14P.olha - 0.12, T14P.olha + 0.24) * (1 - de(t, T14P.sai - 0.1, T14P.sai + 0.14));
  const pt = de(t, T14P.olha + 0.2, T14P.olha + 0.5);
  const agacha: Pose = { le: [36, -44], ld: [58, -26], be: [0, 0], bd: [0, 0], inc: 33, cab: 8 };
  const pz = mistura(mistura({ ...EM_PE, inc: -1 + 2.5 * ol, cab: 3 * ol }, espelho(agacha), ab), { ...passada(x1 - x, h, -1), cab: 0 }, Math.max(and, cor));
  if (cor > 0) pz.inc = -9 * cor;
  const pega = t > T14P.pega;
  const db = de(t, T14P.ergue - 0.1, T14P.dobra); // (dobra: o pano comprido fica um quadrado no braço)
  const peito = [x - 0.135 * h, y - 0.56 * h];
  const mz = pega ? [mix(mx, peito[0], de(t, T14P.pega, T14P.ergue)), mix(y - 3, peito[1], de(t, T14P.pega, T14P.ergue))] : [mx + 0.6, ELE13.y - 1.2];
  const pano: VItem[] = [];
  if (pega) {
    // primeiro pendurada das duas mãos, larga, com as riscas a correr de lado a lado e a barra de franjas; depois dobrada ao meio, atirada por cima do braço: duas abas de comprimentos
    // diferentes, as riscas a descer
    const ab0 = de(t, T14P.pega - 0.2, T14P.ergue);
    const H = mix(12.5, 8.2, db) * ab0;
    const w = mix(5.4, 2.5, db);
    const bal = 1.3 * (1 - 0.6 * db) * Math.sin(t * 6) - 1.2 * cor;
    const aba = (x0: number, x1: number, l: number, f0: number) => {
      const n = 9;
      const em = (u: number, v: number) => [mz[0] + mix(x0, x1, u) + bal * v * v + 0.5 * v * Math.sin(u * 9 + f0 + t * 2), mz[1] - 0.9 + 0.9 * Math.abs(u - 0.5) * (1 - v) * (1 - db) + (l + 0.7 * Math.sin(u * 7 + f0) * (1 - 0.5 * db)) * v];
      const f = [...Array.from({ length: n + 1 }, (_, k) => em(k / n, 0)), ...Array.from({ length: n + 1 }, (_, k) => em(1 - k / n, 1))];
      const m = [mz[0] + (x0 + x1) / 2 + bal * 0.3, mz[1] + l / 2];
      pano.push({ f: f.map(([a, b]) => [a + Math.sign(a - m[0]) * 0.5, b + Math.sign(b - m[1]) * 0.5]), k: 0 }, { f, k: 0.98, t: 1 });
      if (db < 0.5) for (const v of [0.2, 0.38, 0.56, 0.74]) pano.push({ p: Array.from({ length: 8 }, (_, k) => em(k / 7, v)), apaga: true, e: 0.55 });
      else for (const u of [0.24, 0.5, 0.76]) pano.push({ p: [0.12, 0.4, 0.7, 0.97].map((v) => em(u, v)), apaga: true, e: 0.42 });
      for (let k = 0; k <= n; k++) { const a = em(k / n, 1); pano.push({ p: [a, [a[0] + 0.15 * bal, a[1] + 0.9]], fino: true, t: 1 }); } // (as franjas)
    };
    if (H > 0.6) { if (db >= 0.5) aba(-w * 0.55, w * 1.25, H * 0.72, 2); aba(-w, w, H, 0); }
  }
  const md = [mz[0] + 1.4, mz[1] + 0.4, 1];
  const me = pt > 0 ? [mix(mz[0] - 0.5, x - 0.045 * h, pt), mix(mz[1] + 1.6, y - 0.675 * h, pt), -1] : [mz[0] - 0.4, mz[1] + (pega ? 1.4 : 1), -1];
  const yaw = -mix(80, 152, ol);
  const ela = figura(x, y, h, pz, { ...DA_TRANCA, rosto: -1, yaw: ab > 0.5 ? -84 : yaw, cotovelo: true, vento: 0.3 * sopro(t, x) + 0.6 * cor, pegaD: md, pegaE: me });
  const ge = VAO14.map(({ x: a, y: b0, h: H, r, l, k: n }) => { const dir = -l; const xx = a + dir * 15 * t; const b = desvia(xx, b0); return { y: b, i: xx < -14 || xx > 134 ? [] : [sombraA(xx, b, H), ...figura(xx, b, H, { ...passada(15 * t, H, dir, n), cab: dir * 9 }, { ...r, rosto: dir as 1 | -1, vento: 0.3 * sopro(t, xx) - 0.3 * dir })] }; });
  ge.push({ y, i: [sombraA(x, y, h), ...(pega ? [] : monte(mx, ELE13.y, 1.3, 1)), ...ela, ...pano, ...(pega ? figura(x, y, h, pz, { ...DA_TRANCA, rosto: -1, yaw: -80, cotovelo: true, soBracos: true, pegaD: md, pegaE: me }) : [])] });
  return { g: cenaA({ t: t + 100, dado: 109, frase: fr, gente: ge }) };
};

// ══ A PAREDE QUE ABRE ══ um risco curto, deitado, da esquerda para a direita; e, por cima dele, um ponto. Para. (três toques: uma ponta, a outra, o ponto)
export const T0P = { risca: 0.35, chega: 0.8, ponto: 1.45 };
export const oPontoEmCima = (t: number): VCena => {
  const u = 10;
  const lim = 48 + 28 * de(t, T0P.risca - 0.05, T0P.chega);
  const base = frase({ ws: ['ele', 'boato'], x: 60 - onde(['ele', 'boato'], u).x[1], y: 25 + u, u, so: [1, 1], sem: t < T0P.ponto ? { 1: [1] } : undefined });
  const g: VGrupo[] = t < T0P.risca ? [] : [{ i: [], pix: (X, Y, Q) => ((X - Q.bx) / Q.sc > lim ? -9 : base(X, Y, Q)) }];
  g.push({ i: [...poDeGiz(50, 36, t - T0P.risca, { n: 8, w: 1.2, ate: () => 49, sd: 3 }), ...poDeGiz(70, 36, t - T0P.chega, { n: 8, w: 1.2, ate: () => 49, sd: 5 }), ...poDeGiz(60, 27, t - T0P.ponto, { n: 16, w: 2, ate: () => 49, sd: 8 }), ...baque(60, 25, t - T0P.ponto, 3.4, 0.5)] });
  return { g };
};
