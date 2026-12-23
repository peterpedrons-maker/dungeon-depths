// A 1ª HISTÓRIA DO CONTADOR, «A CASA», planos 9 a 14 (docs/cap4/historias_contador.md, seção 2): o dado do tamanho do morro, na mão do menino; todos na mesma
// corda; os anos; a luz que entra; o caco ao pé dela; a sombra.
import { hash, rnd } from '../../scene/chalkdraw';
import { type Cam, cidade3d, DADO, gente3d } from './cidadeviva';
import { ALTO, arvore, BEIRA, cacoBarro, cacoGrande, casaNova, ceuDia, chaoDia, cidadeDia, cova, longe, MEIO, MENINO, mira, morro, morroCortado, obraNoFim, PAI, passaros, pontilhado, POVO, quinaCasa, silhuetaCasa, sol, sombraNoChao, sopro, UM_A, UM_B, VELHA, volta } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { costas, tubo } from './gente';
import { DE_LADO, maoViva, MEIA_ARESTA, ondeFica, poeEm, vez } from './maoviva';
import { dado, giro, gx, gy, gz, junta, type M3 } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

const TAU = Math.PI * 2;

// 10 · um bloco enorme sobre troncos; uma corda só, e gente das duas metades puxando junta. O menino escorrega; alguém o levanta pela túnica
export const mesmaCorda = (t: number): VCena => {
  const c = cidadeDia(t + 30, { p: [-3, 3.4, 75.5], yaw: 11, pitch: 8, f: 58 }, { so: true, casa: morroCortado(t), ceu: ceuDia(t + 6, { sol: [22, 2, 4], passaros: [[30, 12, 5, 1.2, 2.4]] }) }).cena;
  const Y = 55;
  // dois puxões: a corda estala, a pedra anda
  const an = (s: number) => 7.5 * suave((s - 1.05) / 1.5) + 7.5 * suave((s - 3.45) / 1.6);
  const X = an(t);
  const forca = (s: number) => Math.max(de(s, 0.25, 0.5) * (1 - de(s, 2.3, 2.7)), de(s, 2.85, 3.1) * (1 - de(s, 5.0, 5.4)));
  const F = forca(t);
  const vel = (an(t + 0.05) - an(t - 0.05)) / 0.1;
  const bx = -4 + X * 0.8; // (a quina da frente do bloco; o mundo anda um pouco com ele)
  const W = 33;
  const H = 25;
  const i: VItem[] = [...chaoDia(46)];
  i.push({ f: [[-6, 46], [126, 46], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, 46], [126, 46], [126, 64], [-6, 64]], k: 0.24, t: 5 }, { p: [[-6, 46], [126, 46]], fino: true, t: 5 });
  // (os sulcos por onde ele já passou, pedrinhas)
  const q = rnd(88);
  for (let k = 0; k < 30; k++) { const x = ((q() * 140 - X * 0.15 + 140) % 140) - 8; const y = 47.5 + q() * 14; i.push({ p: [[x, y], [x + 1.5 + q() * 2, y + 0.1]], fino: true, t: 5 }); }
  for (const y of [57.5, 58.8]) i.push({ p: [[-6, y], [bx + W - 6, y]], apaga: true, e: 0.6 });
  // os troncos, que rolam
  const ro: VItem[] = [];
  const R0 = 2.35;
  const casca = (x: number, y: number, g: number): number[][] => Array.from({ length: 15 }, (_, k) => { const a = (k / 14) * TAU; const l = R0 * (0.95 + 0.09 * Math.sin((a - g) * 3 + 1) + 0.04 * Math.sin((a - g) * 7)); return [x + Math.cos(a) * l, y + Math.sin(a) * l]; }); // (torto: é tronco, não roda)
  const tronco = (x: number, y: number, g: number): VItem[] => {
    const o: VItem[] = [{ f: [[x + 0.4, y - R0], [x + 4.4, y - R0 - 1.7], [x + 6, y - 1.7], [x + 4.4, y + R0 - 1.7], [x + 0.4, y + R0]], k: 0 }, { f: [[x, y - R0], [x + 4, y - R0 - 1.7], [x + 5.9, y - 1.7], [x + 4, y + R0 - 1.7], [x, y + R0]], k: 0.3, t: 5 }, { p: [[x, y - R0], [x + 4, y - R0 - 1.7]] }];
    o.push({ f: casca(x, y, g), k: 0 }, { f: casca(x, y, g), k: 0.6, t: 1 }, { p: casca(x, y, g), e: 0.5 }, { p: roda(x + 0.15, y - 0.1, R0 * 0.62, 9), apaga: true, fino: true });
    // (os anéis da madeira e uma racha, que gira com ele)
    o.push({ p: roda(x, y, R0 * 0.28, 8), apaga: true, fino: true }, { p: [[x + Math.cos(g) * R0 * 0.25, y + Math.sin(g) * R0 * 0.25], [x + Math.cos(g + 0.12) * R0 * 0.9, y + Math.sin(g + 0.12) * R0 * 0.9]], apaga: true });
    return o;
  };
  const giro = (X * 0.4) / R0;
  const base = Y + 1.6 - R0;
  for (let k = 0; k < 7; k++) { const x = -24 + k * 7.4 + X * 0.4 + 2; if (x < bx + W - 8) ro.push(...tronco(x + 12, base, giro + k)); }
  // o bloco
  const T = base - R0;
  const a = bx - 8;
  const b = bx + W - 8;
  const fr = [[a, T], [a, T - H], [b, T - H], [b, T]];
  const pr = 9;
  const top = [[a, T - H], [a + pr, T - H - 5.5], [b + pr, T - H - 5.5], [b, T - H]];
  const ld = [[b, T], [b, T - H], [b + pr, T - H - 5.5], [b + pr, T - 5.5]];
  const tre = vel > 2 ? 0.22 * Math.sin(t * 41) : F > 0.4 && vel < 1 ? 0.12 * Math.sin(t * 60) : 0;
  const bl: VItem[] = [{ f: fr, k: 0 }, { f: fr, k: 0.42, t: 0 }, { f: top, k: 0 }, { f: top, k: 0.8, t: 1 }, { f: ld, k: 0 }, { f: ld, k: 0.16, t: 5 }];
  for (let k = 0; k < 26; k++) { const x = a + 1 + q() * (b - a - 4); const y = T - 1 - q() * (H - 2); bl.push({ p: [[x, y], [x + 1.2 + q() * 1.6, y - 1.2 - q()]], apaga: true, fino: k % 3 > 0, e: 0.4 }); }
  for (let k = 0; k < 9; k++) bl.push({ p: [[b + 1, T - 2 - k * 2.6], [b + pr - 1, T - 7 - k * 2.6]], fino: true, t: 5 });
  // (os furos das cunhas, na beira de cima: foi cortado do morro)
  for (let k = 0; k < 8; k++) bl.push({ p: [[a + 3 + k * 4.2, T - H + 0.3], [a + 3 + k * 4.2, T - H + 3]], apaga: true, e: 0.9 });
  bl.push({ p: [...fr, fr[0]], e: 0.9 }, { p: [...top, top[0]], e: 0.7 }, { p: [...ld, ld[0]], e: 0.7 });
  // a corda em volta dele
  const cy = T - H * 0.42;
  bl.push({ p: [[a, cy], [b, cy], [b + pr, cy - 5.5]], e: 1.7, apaga: true }, { p: [[a, cy], [b, cy], [b + pr, cy - 5.5]], e: 0.9 });
  const no = [b + pr * 0.55, cy - 3.1];
  // a gente: um atrás do outro, o corpo jogado para trás, no mesmo passo
  const passo = X * 0.36;
  const LISTA: [number, number, Roupa][] = [[69, 33, UM_A], [78.5, 32, POVO[2]], [88.5, 34, PAI], [98.5, 32, UM_B], [108.5, 34, POVO[3]], [118.5, 32.5, POVO[0]]];
  const my = (x: number) => mix(no[1], 33.5, cl((x - no[0]) / 30)) + (1 - F) * 2.2 * Math.sin(((x - no[0]) / (126 - no[0])) * Math.PI); // (a altura da corda)
  const gente: VItem[] = [];
  const frente: VItem[] = [];
  const corpo = (x: number, h: number, r: Roupa, n: number): VItem[] => {
    const p = Math.sin(passo + (n % 2) * Math.PI * 0 + 0.4);
    const f = mix(0.35, 1, F);
    // (de costas para o bloco, puxam andando: a perna da frente fincada, o corpo inclinado para onde vão)
    const po: Pose = { le: [-34 * f + 14 * p, -18 * f - 20 * Math.max(0, p) - 6], ld: [30 * f - 14 * p, 8 * f - 20 * Math.max(0, -p)], be: [-20, -10], bd: [30, 60], inc: 6 + 17 * f + 1.5 * Math.sin(t * 9 + n) * F, cab: -4 - 6 * F };
    const y = Y - 0.7 * (n % 2);
    return figura(x + X * 0.12, y, h, po, { ...r, rosto: 1, vento: -0.3 * F + sopro(t, x), pegaE: [x + X * 0.12 - 3.2, my(x - 3.2), 1], pegaD: [x + X * 0.12 + 5, my(x + 5), 1] });
  };
  LISTA.forEach(([x, h, r], n) => { i.push(...sombraNoChao(x + X * 0.12, Y - 0.7 * (n % 2), h * 0.8)); (n % 2 ? gente : frente).push(...corpo(x, h, r, n)); });
  const rope: number[][] = [];
  for (let x = no[0]; x <= 128; x += 6) rope.push([x, my(x) + (F > 0.4 ? 0.12 * Math.sin(t * 50 + x) : 0)]);
  const corda: VItem[] = [{ p: rope, c: true, e: 1.5, apaga: true }, { p: rope, c: true, e: 0.75 }];
  for (let k = 0; k + 1 < rope.length; k++) corda.push({ p: [[rope[k][0] + 1, rope[k][1] - 0.3], [rope[k][0] + 1.8, rope[k][1] + 0.3]], apaga: true, fino: true });
  // o menino, no fim da corda, perto do bloco: puxa, escorrega no 1º arranque, alguém o levanta pela túnica, e ele volta
  const kx = 60 + X * 0.12;
  const cai = de(t, 1.25, 1.5) * (1 - de(t, 2.05, 2.5));
  const ergue = Math.sin(cl((t - 1.95) / 0.6) * Math.PI);
  const puxa: Pose = { le: [-36, -20], ld: [32, 10], be: [60, 80], bd: [60, 80], inc: 22, cab: -6 };
  const tombo: Pose = { le: [58, 74], ld: [76, 96], be: [-50, -20], bd: [-30, -10], inc: -24, cab: 14 };
  const pk = mistura(puxa, tombo, cai);
  const kid = figura(kx - 1.5 * cai, Y + 2.2 - 3.4 * ergue, 20, { ...pk, inc: (pk.inc ?? 0) - 6 * ergue }, { ...MENINO, rosto: 1, vento: -0.2 + sopro(t, kx), ...(cai < 0.25 && ergue < 0.3 ? { pegaE: [kx + 2, my(kx + 2) + 0.2, 1], pegaD: [kx + 5.6, my(kx + 5.6) + 0.2, 1] } : {}) });
  i.push(...sombraNoChao(kx, Y + 2.2, 16));
  // (a mão que o levanta é de quem está logo na frente dele)
  if (ergue > 0.02 || cai > 0.5) frente.splice(0, frente.length, ...figura(68 + X * 0.12, Y, 33, { le: [-24, -8], ld: [24, 4], be: [-60, -30], bd: [40, 70], inc: -10 * de(t, 1.6, 1.95) * (1 - de(t, 2.5, 2.8)) + 6, cab: -8 }, { ...UM_A, rosto: de(t, 1.6, 1.8) * (1 - de(t, 2.5, 2.7)) > 0.5 ? -1 : 1, vento: sopro(t, 50), pegaE: [kx + 0.5, Y - 12.5 - 3.2 * ergue + 3 * cai, -1], pegaD: [73 + X * 0.12, my(73), 1] }), ...LISTA.flatMap(([x, h, r], n) => (n % 2 || !n ? [] : corpo(x, h, r, n))));
  // a velha, ajoelhada na frente do bloco: põe o tronco
  const poe = suave((t - 0.2) / 0.8);
  const vx = bx + W + 8.5 + 1.5 * de(t, 2.4, 3);
  const tx = bx + W + mix(6, 1.8, poe);
  const velha = figura(vx, Y + 5.4, 30, { le: [-14, 84], ld: [-3, 88], be: [-40, -60], bd: [-40, -60], inc: -26 + 7 * poe, cab: 6 }, { ...VELHA, rosto: -1, vento: sopro(t, vx), pegaE: [tx + 1.8, Y + 1.2, -1], pegaD: [tx + 5, Y + 1.8, -1] });
  const po: VItem[] = [];
  if (vel > 2) for (let k = 0; k < 14; k++) { const u = (t * 2.2 + k * 0.37) % 1; po.push({ f: roda(a + (k / 14) * (W + 6) - 4 * u, Y + 2 - 4 * u * (k % 3) * 0.5, 0.6 + 2.2 * u, 8, 0.5 + 1.5 * u), k: 0.4 * (1 - u), t: 1, v: true }); }
  c.g.push({ i, ferve: 0 }, { i: ro, ferve: 3 }, { i: [...bl], ferve: 4, dy: tre }, { i: gente, ferve: 2 }, { i: corda }, { i: [...kid, ...frente], ferve: 2 }, { i: tronco(tx + 2, Y + 2.8, 0.4), ferve: 3 }, { i: velha, ferve: 2 }, { i: po });
  return c;
};

// 11 · os anos, do mesmo lugar: o menino, o rapaz, o homem; o broto, a árvore, a copa; a base com a cova, meia Casa, a Casa inteira, enchendo o contorno
const LONGE_: Cam = { p: [-16, 50, 33], yaw: 7, pitch: -12.5, f: 88 };
export const osAnos = (t: number): VCena => {
  // (o tempo corre em dois pulos, com uma noite curta em cada um)
  const p1 = suave((t - 1.9) / 0.85);
  const p2 = suave((t - 4.3) / 0.85);
  const idade = p1 + p2;
  const noite = Math.max(Math.sin(Math.PI * cl((t - 1.9) / 0.85)), Math.sin(Math.PI * cl((t - 4.3) / 0.85)));
  const alt = idade <= 1 ? 0.5 * p1 : 0.5 + 0.5 * p2;
  const T = t + idade * 6;
  const sx = p1 > 0 && p1 < 1 ? mix(58, 170, p1) : p2 > 0 && p2 < 1 ? mix(58, 170, p2) : 58; // (o sol atravessa o céu)
  const volta2 = p1 > 0.5 && p1 < 1 ? mix(-60, 58, (p1 - 0.5) * 2) : p2 > 0.5 && p2 < 1 ? mix(-60, 58, (p2 - 0.5) * 2) : sx;
  const solY = -1.5 + 6 * Math.abs((volta2 - 58) / 80);
  let sil: number[][] = [];
  let ips: number[][][] = [];
  const c = cidadeDia(T, LONGE_, { so: true, semMesa: false, casa: (R) => { sil = silhuetaCasa(R); ips = quinaCasa(R); return obraNoFim({ alt, t })(R); }, ceu: [...(noite > 0.45 ? ceu(T, { ate: 22, esc: 1.2 }) : sol(volta2, solY, 3.4, t)), ...nuvens(T * 2 + 62), ...passaros(t, 20, 4, 5, 1.2, 4)] }).cena;
  const i: VItem[] = [];
  if (alt < 0.99) i.push(...[[...sil, sil[0]], ...ips].flatMap((l) => pontilhado(l, 1, 2.2, 0.5, 2)));
  // (na base, enquanto não há parede: gente que marca o lugar, com estacas)
  // o alto de onde ele olha: um barranco de capim
  const ch = [[-6, 45.5], [8, 46], [26, 46.8], [40, 49], [52, 54], [60, 64], [-6, 64]];
  const g: VItem[] = [{ f: ch, k: 0 }, { f: ch, k: 0.34, t: 5 }, { p: ch.slice(0, 6), c: true, e: 0.8 }];
  const q = rnd(52);
  for (let k = 0; k < 34; k++) { const x = -4 + q() * 54; const y = 47.5 + (x > 36 ? (x - 36) * 0.5 : 0) + q() * 11; const v = 0.4 * Math.sin(t * 2.4 + x * 0.2); g.push({ p: [[x - 0.7, y - 1.2], [x, y], [x + 0.3 + v, y - 1.9]], c: true, fino: true, t: 1 }); }
  // a árvore: um broto da altura dele; o dobro; a copa larga
  const ah = idade <= 1 ? mix(15.5, 38, p1) : mix(38, 53, p2);
  const cp = idade <= 1 ? mix(0, 10.5, p1) : mix(10.5, 21, p2);
  const ax = 13;
  const h = idade <= 1 ? mix(15.5, 22.5, p1) : mix(22.5, 27, p2);
  const px = 33;
  g.push(...sombraNoChao(px, 48.4, h * 0.7), ...(cp > 4 ? [{ f: roda(ax + 12, 51.5, cp * 1.1, 16, 2.4), k: 0 } as VItem] : sombraNoChao(ax, 47.6, 9, 0.7)));
  // ele: a mesma faixa nos três. O menino estica o braço para o contorno; o rapaz leva um maço no ombro; o homem, a mão na cintura
  const olha: Pose = idade < 0.5 ? { ...EM_PE, bd: [mix(20, 112, de(t, 0.5, 1.0) * (1 - de(t, 1.6, 1.9))), mix(10, 116, de(t, 0.5, 1.0) * (1 - de(t, 1.6, 1.9)))] } : idade < 1.5 ? { ...EM_PE, bd: [40, 170] } : { ...EM_PE, le: [-8, -4], be: [-46, 44], cab: 5 * Math.sin(t * 1.1) };
  const ele = figura(px, 48.4, h, olha, { ...(idade < 0.5 ? MENINO : { ...MENINO, crianca: false, saia: idade < 1.5 ? 0.09 : 0.12, listras: idade < 1.5 ? 1 : 2 }), rosto: 2, vento: sopro(t, 33) * 1.4 });
  if (idade > 0.6 && idade < 1.4) ele.push({ p: [[px + 1.2, 48.4 - h * 0.7], [px + 6.4, 48.4 - h * 1.02]], e: 0.6 }, { f: [[px + 5, 48.4 - h * 1.12], [px + 8, 48.4 - h * 0.98], [px + 7.2, 48.4 - h * 0.86], [px + 4.2, 48.4 - h * 1]], k: 0 }, { f: [[px + 5, 48.4 - h * 1.12], [px + 8, 48.4 - h * 0.98], [px + 7.2, 48.4 - h * 0.86], [px + 4.2, 48.4 - h * 1]], k: 0.9 });
  c.g.push({ i, ferve: 0 }, { i: g, ferve: 0 }, { i: arvore(ax, 47.6, ah, cp, t), ferve: 3 }, { i: ele, ferve: 2 });
  c.dia = 1 - 0.85 * noite;
  return c;
};

// 12 · dentro da Casa, de baixo para cima: duas batidas; a última pedra do teto sai; a luz redonda entra de uma vez; duas crianças correm para dentro dela
export const luzEntra = (t: number): VCena => {
  const SAI = 2.1; // (a pedra se solta)
  const CHAO = 2.5;
  const luz = de(t, SAI, SAI + 0.22);
  const bate = [0.7, 1.5].map((b) => (t >= b ? Math.exp(-(t - b) * 6) : 0)).reduce((a, b) => a + b, 0);
  const g: VGrupo[] = [];
  // a sala: um cubo visto de um canto, do chão; o teto lá em cima, com a boca redonda; uma escada na parede até ela
  const BX = 60;
  const BY = 2.5;
  const BR = 9.4;
  const cl1 = luz > 0.4 ? 5 : 4;
  const teto = [[26, 10], [94, 10], [128, -16], [-8, -16]];
  const fundoP = [[26, 10], [94, 10], [94, 39], [26, 39]];
  const esq = [[26, 10], [26, 39], [-14, 66], [-14, -18]];
  const dir = [[94, 10], [94, 39], [134, 66], [134, -18]];
  const ch = [[26, 39], [94, 39], [134, 66], [-14, 66]];
  const s: VItem[] = [];
  const face = (f: number[][], k: number) => s.push({ f, k: 0 }, ...(k * luz > 0.01 ? [{ f, k: k * luz, t: 5 } as VItem] : []));
  face(teto, 0.05);
  face(fundoP, 0.13);
  face(esq, 0.2);
  face(dir, 0.08);
  face(ch, 0.22);
  const li = (p: number[][], o: { e?: number; t?: number; fino?: boolean } = {}) => s.push({ p, fino: !o.e, t: cl1, ...o });
  for (let k = 1; k < 7; k++) {
    const y = 10 + (29 * k) / 7;
    li([[26, y], [94, y]]);
    const u = k / 7;
    li([[26, y], [-14, mix(-18, 66, u)]]);
    li([[94, y], [134, mix(-18, 66, u)]]);
  }
  for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) { const x = 26 + ((k + (r % 2) * 0.5 + 0.3) * 68) / 7; if (x < 93) li([[x, 10 + (29 * r) / 7], [x, 10 + (29 * (r + 1)) / 7]]); }
  for (let r = 0; r < 7; r++) for (const w of [0.2, 0.48, 0.8]) for (const l of [0, 1]) { const u = w + (r % 2) * 0.12; const x = l ? mix(94, 134, u) : mix(26, -14, u); const a = mix(10, -18, u); const b = mix(39, 66, u); li([[x, mix(a, b, r / 7)], [x, mix(a, b, (r + 1) / 7)]]); }
  for (let k = 1; k < 6; k++) { li([[26 + (68 * k) / 6, 39], [-14 + (148 * k) / 6, 66]]); li([[26 + (68 * k) / 6, 10], [-8 + (136 * k) / 6, -16]]); }
  for (const u of [0.18, 0.45]) li([[mix(26, -14, u), mix(39, 66, u)], [mix(94, 134, u), mix(39, 66, u)]]);
  for (const f of [[[26, 10], [94, 10]], [[26, 39], [94, 39]], [[26, 10], [26, 39]], [[94, 10], [94, 39]], [[26, 10], [-14, -18]], [[94, 10], [134, -18]], [[26, 39], [-14, 66]], [[94, 39], [134, 66]]]) li(f, { e: 0.5, t: luz > 0.4 ? 1 : 5 });
  // as pintas da parede, por dentro: o DOIS e o TRÊS ao contrário não importam a ninguém; aqui a pedra é lisa. A escada: degraus de pedra que saem da parede
  const N = 13;
  for (let k = 0; k < N; k++) {
    const u = k / (N - 1);
    const x = mix(84, 66.5, u) + (k < 0 ? 0 : 0);
    const y = mix(39, 8.8, u);
    const w = mix(6.4, 4.2, u);
    const f = [[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 0.8, y + 1.5], [x - w / 2 + 0.8, y + 1.5]];
    s.push({ f, k: 0 }, { f, k: 0.18 + 0.55 * luz, t: luz > 0.4 ? 1 : 5 }, { p: [...f, f[0]], t: luz > 0.4 ? 2 : 5 });
  }
  g.push({ i: s, ferve: 0 });
  // a boca, no teto: tapada, com um fio de luz em volta; depois aberta, e o céu
  const b: VItem[] = [];
  const boca = roda(BX, BY, BR, 26, BR * 0.42);
  const dentro = roda(BX, BY - 0.9, BR * 0.9, 26, BR * 0.35);
  if (luz > 0) {
    b.push({ f: boca, k: 0 }, { f: boca, k: 0.5 * luz, t: 5 }, { f: dentro, k: 1 * luz, t: 9 }, { p: boca, e: 0.9 });
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; b.push({ p: [[BX + Math.cos(a) * BR * 1.06, BY + Math.sin(a) * BR * 0.45], [BX + Math.cos(a) * BR * (1.25 + 0.1 * (k % 2)), BY + Math.sin(a) * BR * 0.54]], fino: true, t: 2 }); }
  } else {
    b.push({ f: boca, k: 0.1, t: 4 }, { p: boca, t: 5, e: 0.4 });
    // (cada batida abre um fio de luz em volta da pedra)
    const n = t < 0.7 ? 0 : t < 1.5 ? 9 : 26;
    for (let k = 0; k < n; k++) b.push({ p: [boca[k], boca[k + 1]], e: 0.35 + 0.5 * bate });
    for (const a of [0.6, 2.4, 4.1]) b.push({ p: [[BX, BY], [BX + Math.cos(a) * BR, BY + Math.sin(a) * BR * 0.42]], fino: true, t: 5 });
  }
  g.push({ i: b, ferve: 2 });
  // a coluna de luz e a roda no chão
  const RX = 24;
  const RY = 7;
  const CY = 50;
  const l: VItem[] = [];
  if (luz > 0) {
    const rd = roda(BX, CY, RX, 34, RY);
    l.push({ f: rd, k: 0 }, { f: rd, k: 0.75 * luz, t: 1 }, { p: rd, e: 0.7 });
    const col = [[BX - BR * 0.95, BY], [BX + BR * 0.95, BY], [BX + RX, CY], [BX + RX * 0.7, CY + RY * 0.7], [BX, CY + RY], [BX - RX * 0.7, CY + RY * 0.7], [BX - RX, CY]];
    l.push({ f: col, k: 0.2 * luz, t: 1, v: true }, { f: [[BX - BR * 0.5, BY], [BX + BR * 0.4, BY], [BX + RX * 0.5, CY + RY * 0.8], [BX - RX * 0.6, CY + RY * 0.7]], k: 0.12 * luz, t: 2, v: true });
    for (const m of [-1, 1]) l.push({ p: [[BX + m * BR * 0.95, BY], [BX + m * RX, CY]], fino: true, t: 1 });
  }
  g.push({ i: l, ferve: 3, treme: 0.1 });
  // o pó: das batidas, da queda, e o que dança na luz
  const po: VItem[] = [];
  const q = rnd(919);
  for (const [n, t0] of [0.7, 1.5].entries()) for (let k = 0; k < 16; k++) { const s2 = t - t0 - q() * 0.25; const x = BX + (q() - 0.5) * BR * 2.1; const y = BY + 3 + 5 * s2 + 13 * s2 * s2; if (s2 > 0 && y < 50) po.push({ dot: [x, y, 0.2 + 0.25 * q()], t: n ? 1 : 5 }); }
  if (luz > 0) for (let k = 0; k < 80; k++) { const v = q(); const y = 4 + ((v * 50 + t * (1.2 + 1.6 * q())) % 50); const w = mix(BR * 0.9, RX * 0.95, (y - BY) / (CY - BY)); const x = BX + (q() * 2 - 1) * w + 0.8 * Math.sin(t * 1.2 + k); po.push({ dot: [x, y, 0.16 + 0.2 * q()], t: k % 3 ? 2 : 3 }); }
  // a última pedra: cai e se parte
  const qd = cl((t - SAI) / (CHAO - SAI));
  if (t > SAI && t < CHAO) { const y = mix(BY + 2, CY, qd * qd); po.push({ f: roda(BX, y, BR * (0.62 + 0.25 * qd), 12, BR * (0.3 + 0.12 * qd)), k: 0 }, { f: roda(BX, y, BR * (0.62 + 0.25 * qd), 12, BR * (0.3 + 0.12 * qd)), k: 0.8, t: 0 }, { p: roda(BX, y, BR * (0.62 + 0.25 * qd), 12, BR * (0.3 + 0.12 * qd)), e: 0.6 }); }
  const pos = t - CHAO;
  if (pos > 0) {
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + 0.4; const r = (4 + 5 * q()) * (1 - Math.exp(-pos * 9)); po.push(...cacoBarro(BX + Math.cos(a) * r * 1.5, CY + Math.sin(a) * r * 0.42, 1 + 1.4 * q(), a, k + 90)); }
    if (pos < 1.1) for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; const r = 8 + 15 * (1 - Math.exp(-pos * 3)); po.push({ f: roda(BX + Math.cos(a) * r, CY - 1.5 * pos + Math.sin(a) * r * 0.32, 2 + 3 * pos, 9, 1.4 + 2.2 * pos), k: 0.5 * (1 - pos / 1.1), t: 1, v: true }); }
  }
  g.push({ i: po });
  // as crianças: entram correndo, uma de cada lado, e giram de braços abertos, olhando para cima
  const cr: VItem[] = [];
  for (const [n, d, t0, x1, y1, h, r] of [[0, 1, 2.95, 50, 52.5, 19, { crianca: true, saia: 0.13, listras: 1, cabelo: 'solto' }], [1, -1, 3.2, 72, 51, 19, { crianca: true, saia: 0.09, listras: 2, cabelo: 'pano' }]] as [number, 1 | -1, number, number, number, number, Roupa][]) {
    const u = cl((t - t0) / 0.75);
    if (t < t0 - 0.05) continue;
    const x = mix(d > 0 ? -8 : 128, x1, 1 - (1 - u) ** 1.6);
    if (u < 1) cr.push({ f: [[x - 3, y1], [x + 3, y1], [x + 3 - 8 * d, y1 + 3], [x - 2 - 8 * d, y1 + 3]], k: 0.3, x: true }, ...figura(x, y1, h, { ...andando(t * 13, d, 0.9), cab: -6 * d }, { ...r, rosto: d, ri: 0.8, vento: -0.5 * d }));
    else {
      const a = (t - t0 - 0.75) * 7.5 * d + n; // (o giro: os braços abertos se fecham e se abrem, vistos de lado e de frente)
      const f = Math.cos(a);
      const face = Math.abs(f) < 0.5 ? (Math.sin(a) > 0 ? 1 : -1) : f > 0 ? 0 : 2;
      const w = 0.35 + 0.65 * Math.abs(f);
      cr.push({ f: roda(x1, y1 + 0.5, h * 0.2, 12, h * 0.05), k: 0 }, ...figura(x1, y1 - 0.8 * Math.abs(Math.sin(a * 1.5)), h, { le: [-9 * w, -6], ld: [12 * w, -14 * w], be: [-100 * w - 8, -112 * w - 8], bd: [100 * w + 8, 112 * w + 8], inc: 4 * Math.sin(a), cab: -3 * Math.sin(a) }, { ...r, rosto: face as -1 | 0 | 1 | 2, ri: 1, vento: 0.5 * Math.sin(a) }));
    }
  }
  g.push({ i: cr, ferve: 2 });
  const tr = pos > 0 && pos < 0.35 ? 0.8 * Math.exp(-pos * 12) * Math.sin(pos * 60) : 0;
  for (const x of g) (x.dy = tr + 0.25 * bate * Math.sin(t * 60));
  return { g, dia: 0.25 + 0.75 * luz, escuro: 0.7 * (1 - luz), luz: 0.32 * luz * Math.exp(-Math.max(0, t - SAI) * 3.2) };
};

// 13 · o caco, posto no chão por mãos das duas metades, bem de perto; a câmera recua, e ele diminui até ser um pontinho ao pé da Casa
export const cacoAoPe = (t: number): VCena => {
  // (na beira da cova, do lado da cidade; a rua sai dali para nós)
  const S: [number, number, number] = [MEIO[0] - 0.5 * (BEIRA - 1.6), ALTO, MEIO[1] - 0.866 * (BEIRA - 1.6)];
  const e = suave((t - 0.75) / 3.6);
  const d = 2.75 * (27 ** e);
  const p: [number, number, number] = [mix(S[0], -2.6, e), S[1] + 1.15 + 0.31 * d * e, S[2] - d];
  const alvo: [number, number, number] = [mix(S[0], DADO.x - 1, e ** 1.5), mix(S[1] + 0.55, 19.5, e ** 1.3), mix(S[2], DADO.z - 12, e)];
  const PO = 0.5;
  const c = cidadeDia(t + 60, mira(p, alvo, 60), {
    so: true,
    casa: (R) => {
      const o = obraNoFim({ alt: 1, perto: true })(R);
      const q = R.L.ponto(S);
      if (!q) return o;
      const k = q.k;
      const cy = q.y - (t < PO ? 0.16 * k * (1 - (t / PO) ** 2) : 0);
      const larg2 = (2.5 * k) / 102; // (2,5 m)
      // quem o trouxe: curvados, as mãos nele; depois se levantam, dão um passo para trás e olham para cima
      const sobe = suave((t - 0.7) / 0.6);
      const G2: VItem[] = [];
      const F: VItem[] = [];
      for (const [x, z, h, r2, lado] of [[-1.62, 0.25, 1.74, UM_A, 1], [1.62, 0.2, 1.72, { ...MENINO, crianca: false, saia: 0.12, listras: 2 }, -1], [-0.95, 0.75, 1.68, UM_B, 1], [0.95, 0.8, 1.7, POVO[0], -1]] as [number, number, number, Roupa, 1 | -1][]) {
        const X = x - lado * 0.55 * sobe;
        const w = R.L.ponto([S[0] + X, S[1], S[2] + z]);
        if (!w) continue;
        const H = h * w.k;
        if (H < 1.6) { F.push({ p: [[w.x, w.y], [w.x, w.y - H * 0.75]] }, { dot: [w.x, w.y - H * 0.9, 0.22] }); continue; }
        const po: Pose = mistura({ le: [-26 * lado - 8, 14 * lado], ld: [30 * lado, -26 * lado], be: [40 * lado, 40 * lado], bd: [40 * lado, 40 * lado], inc: 44 * lado, cab: 4 * lado }, { ...EM_PE, inc: -3 * lado, cab: -9 * lado }, sobe);
        const mao = sobe < 0.12 ? { pegaE: [q.x - lado * 1.06 * k, cy - 0.28 * k, -lado], pegaD: [q.x - lado * 0.98 * k, cy - 0.16 * k, -lado] } : {};
        (z > 0.5 ? G2 : F).push(...figura(w.x, w.y, H, po, { ...r2, rosto: lado, vento: 0.2 + 0.25 * Math.sin(t * 2.3 + x), ...(z > 0.5 ? {} : mao) }));
      }
      const sm = k > 3 ? [{ f: [[q.x - 1.2 * k, q.y - 0.12 * k], [q.x + 1.2 * k, q.y - 0.12 * k], [q.x + 1.6 * k, q.y + 0.22 * k], [q.x - 0.8 * k, q.y + 0.24 * k]], k: 0.0 } as VItem, ...Array.from({ length: 9 }, (_, n): VItem => ({ p: [[q.x + (-1 + n * 0.24) * k, q.y - 0.06 * k], [q.x + (-0.7 + n * 0.25) * k, q.y + 0.22 * k]], fino: true, t: 5 }))] : [];
      const lm = Math.max(larg2, 0.044); // (de longe: um pontinho claro, que não some)
      const po2: VItem[] = [];
      const s = t - PO;
      if (s > 0 && s < 0.8) for (let n = 0; n < 12; n++) po2.push({ f: roda(q.x + (-1.2 + (n / 11) * 2.4) * k * (1 + 0.2 * s), q.y - 0.06 * k * s * (n % 3), (0.05 + 0.12 * s) * k, 8, (0.04 + 0.08 * s) * k), k: 0.5 * (1 - s / 0.8), t: 1, v: true });
      return [...o, ...G2, ...sm, ...cacoGrande(q.x, cy, lm), ...F, ...po2];
    },
    ceu: ceuDia(t + 8, { sol: [16, 4, 3.6], passaros: [[10, 10, 6, 1.3, 5]] }),
  }).cena;
  return c;
};

// 14 · do alto, a rua e a praça: o sol desce atrás da Casa, e a sombra dela, quadrada, vem pela rua, sobe na mesa de lance e cobre o dado
export const aSombra = (t: number): VCena => {
  const COBRE = 4.6;
  const u = suave((t - 1.7) / 2.7);
  const p: [number, number, number] = [mix(1.2, 5.2, u), mix(16, 2.9, u), mix(-13, 4.6, u)];
  const cam: Cam = { p, yaw: mix(4.5, 9, u), pitch: mix(-13.5, -17, u), f: 60 };
  // (a frente da sombra: chega ao dado no instante COBRE)
  const zf = t < COBRE ? mix(112, 8.5, cl((t - 0.35) / (COBRE - 0.35)) ** 0.52) : mix(8.5, -14, cl((t - COBRE) / 0.9));
  const fim = de(t, COBRE, COBRE + 0.7);
  // (quadrada e mais estreita que a cidade enquanto se vê de cima; depois enche tudo)
  const enche = suave((46 - zf) / 26);
  const cx = mix(6.5, 19, cl((zf - 8.5) / 103));
  const w0 = mix(17, 60, enche);
  const q = cidade3d(t + 90, cam, -99, {
    dia: true, so: true, sinoQuieto: true, semMesa: true, naSombra: [zf, cx - w0, cx + w0, 6.5 * (1 - suave((62 - zf) / 22))],
    casa: (R) => {
      const s = R.L.ponto([DADO.x + 7, mix(72, 16, suave(t / 3.4)), 230]);
      const o: VItem[] = [];
      if (s) {
        // (os raios compridos do fim da tarde, abertos atrás dela)
        for (let k = 0; k < 26; k++) { const a = Math.PI + (k / 25) * Math.PI; const l0 = 9 + (k % 2) * 2; const l1 = l0 + 14 + 9 * hash(k, 3) + 2 * Math.sin(t * 2 + k); o.push({ p: [[s.x + Math.cos(a) * l0, s.y + Math.sin(a) * l0], [s.x + Math.cos(a) * l1, s.y + Math.sin(a) * l1]], fino: k % 3 > 0, e: 0.4, t: k % 2 ? 5 : 1 }); }
        o.push(...sol(s.x, s.y, 5.4, t));
      }
      const c = cova(R);
      return [...o, ...longe(c.fundo, 4), ...casaNova(R, { alt: 1, tras: 1 }), ...longe(c.frente, 5)];
    },
    mais: (R) => {
      // a mesa de lance; o dado, o último ponto claro
      const som = zf < 8.9;
      const m = [...R.caixa(5.4, 0, 8.1, 5.7, 0.8, 8.9), ...R.caixa(7.3, 0, 8.1, 7.6, 0.8, 8.9), ...R.caixa(5.2, 0.8, 7.7, 7.8, 0.98, 9.3)];
      for (const [a, b] of [[[5.3, 7.8], [7.7, 7.8]], [[5.3, 9.2], [7.7, 9.2]], [[5.3, 7.8], [5.3, 9.2]], [[7.7, 7.8], [7.7, 9.2]]]) { const n = a[1] === b[1] ? 24 : 14; m.push(...R.r(Array.from({ length: n + 1 }, (_, k) => { const w = k % 2 ? 0.13 : 0; const h = a[1] === b[1]; return [mix(a[0], b[0], k / n) + (h ? 0 : a[0] < 6 ? w : -w), 0.985, mix(a[1], b[1], k / n) + (h ? (a[1] < 8 ? w : -w) : 0)] as [number, number, number]; }), { fino: true })); }
      R.bota(R.dist(6.5, 0.8, 8.5), som ? longe(m, 5).map((x) => ('f' in x ? { ...x, k: x.k * 0.35 } : x)) : m, true);
      const w = R.L.ponto([6.5, 1.2, 8.5]);
      if (w) {
        const s = 0.21 * w.k;
        const d = dado(w.x, w.y, s, giro(-cam.pitch, -30));
        const br: VItem[] = [];
        if (t > 3 && t < COBRE) for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + 0.2; const l = s * (2.1 + 0.25 * Math.sin(t * 5 + k)); br.push({ p: [[w.x + Math.cos(a) * l, w.y + Math.sin(a) * l * 0.8], [w.x + Math.cos(a) * l * 1.35, w.y + Math.sin(a) * l * 1.08]], t: 2, fino: k % 2 > 0 }); }
        R.bota(R.dist(6.5, 1.2, 8.5) - 1.5, t > COBRE + 0.05 ? longe(d, 5).map((x) => ('f' in x ? { ...x, k: x.k * 0.55 } : x)) : [...d.map((x) => ('f' in x && x.k > 0 ? { ...x, k: Math.min(1, x.k * 1.35), t: 1 } : x)), ...br], true);
      }
      // as crianças, correndo na frente dela, até sair da praça
      for (const [k, x0, h, r2] of [[0, -2.2, 1.5, { crianca: true, saia: 0.1, listras: 1, cabelo: 'solto' }], [1, -4.6, 1.3, { crianca: true, saia: 0.08, listras: 2, cabelo: 'curto' }], [2, 2.9, 1.45, { crianca: true, saia: 0.12, listras: 1, cabelo: 'pano' }], [3, -0.6, 1.2, { crianca: true, saia: 0.09, listras: 1, cabelo: 'solto' }]] as [number, number, number, Roupa][]) {
        const z = zf - 4 - k * 2.1 - 1.2 * Math.sin(t * 2 + k * 2);
        if (z > 72 || z < p[2] + 2) continue;
        const x = x0 + 0.9 * Math.sin(t * 2.7 + k * 1.7);
        const an = andando(t * 13 + k * 2, x0 > 0 ? -1 : 1, 0.9);
        gente3d(R, x, 0, z, h, { ...an, be: k === 1 ? [-150, -168] : an.be, bd: k === 0 || k === 2 ? [150, 172] : an.bd }, { ...r2, rosto: 0, ri: 1 }, 0.5 * Math.sin(t * 5 + k));
      }
    },
  });
  const c = q.cena;
  c.g[0].i = [...nuvens(t + 62), ...passaros(t, 30, 2, 5, 1.2, 3)];
  c.dia = 1 - 0.12 * de(t, 0.6, 4.6) - 0.5 * fim;
  c.escuro = 0.25 * fim;
  return c;
};
// o desenho que fica no muro: a cidade, de cima, com a Casa atrás (é a mesma vista do «balcão»: cidadeviva.ts `doAlto`, no fim)
export const cidadeComCasa = (): VCena => cidadeDia(100, { p: [-1.2, 11.5, -7.5], yaw: 2, pitch: -6.5, f: 60 }, { casa: obraNoFim({ alt: 1 }), so: true, ceu: ceuDia(20, { sol: [24, 3, 4] }) }).cena;

// 9 · o menino pega o dado, fecha um olho, e o põe na frente do morro: do tamanho exato. Quando abaixa a mão, o contorno fica
const VE = 1.35; // (corte: de frente para ele)
const OLHO = 2.6; // (corte: o que ele vê)
const CASOU = 4.3; // (o dado cobre o morro: tudo se cala)
const BAIXA = 5.8; // (a mão desce: o traço fica)
const VISTO: Cam = { p: [-4.6, 1.5, 53], yaw: 14.5, pitch: 7.6, f: 69 };
const M9 = giro(17, -48); // (UM em cima, DOIS à esquerda, TRÊS à direita: como a Casa vai ser)
const inversa = (m: M3): M3 => [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];
const MAO9 = junta(junta(M9, inversa(gy(90))), junta(junta(gx(-24), junta(gy(-10), gz(10))), junta(inversa(DE_LADO.d), DE_LADO.m)));
const UNHA9 = [[-1.68, 0.12], [-1.79, -0.06], [-1.8, -0.26], [-1.7, -0.4], [-1.58, -0.38], [-1.52, -0.22], [-1.53, -0.02]];
// as três arestas de dentro, da quina da frente: com elas, a silhueta se lê cubo, e não seis lados soltos
const ipsilon9 = (x: number, y: number, s: number): number[][][] => { const at = (v: number[]) => { const q = vez(M9, v); const f = 1 / (1 - q[2] * 0.09); return [x + q[0] * s * f, y - q[1] * s * f]; }; return [[-1, 1, 1], [1, -1, 1], [1, 1, -1]].map((v) => [at([1, 1, 1]), at(v)]); };
const quina9 = (x: number, y: number, s: number): number[][] => volta([-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((c) => { const q = vez(M9, [a, b, c]); const f = 1 / (1 - q[2] * 0.09); return [x + q[0] * s * f, y - q[1] * s * f]; }))));
const estendido = (t: number): VCena => {
  const c = cidadeDia(t + 26, { p: [6.5, 2.1, 5.2], yaw: 3, pitch: 3, f: 58 }, { so: true, semMesa: true }).cena;
  const Y = 35;
  const vai = suave((t + 0.12) / 0.62);
  const fecha = de(t, 0.55, 0.72);
  const sobe = suave((t - 0.75) / 0.6);
  // do outro lado da mesa, as duas metades: um dedo contra o outro
  const g2: VItem[] = [];
  for (const [n, [x, h, l]] of ([[24, 47, 1], [84, 46, -1], [101, 48, -1], [116, 45, -1]] as [number, number, 1 | -1][]).entries()) { const ap = n === 0 || n === 2; g2.push(...figura(x, 62, h, { ...EM_PE, ...(l > 0 ? { bd: [ap ? 86 : 20, ap ? 92 + 5 * Math.sin(t * 5) : 30] } : { be: [ap ? -86 : -20, ap ? -92 - 5 * Math.sin(t * 5 + 1) : -30] }), inc: l * 4 }, { ...POVO[n % 4], rosto: l, vento: sopro(t, x), ...(ap ? (l > 0 ? { dedoD: 1 } : { dedoE: 1 }) : {}) } as Roupa)); }
  const mesa: VItem[] = [];
  const top = [[-8, Y], [128, Y], [150, Y + 13], [-30, Y + 13]];
  mesa.push({ f: top, k: 0 }, { f: top, k: 0.34, t: 5 }, { p: [top[0], top[1]], e: 0.8 }, { f: [[-8, Y + 13], [128, Y + 13], [128, 64], [-8, 64]], k: 0 }, { f: [[-8, Y + 13], [128, Y + 13], [128, 64], [-8, 64]], k: 0.14, t: 5 }, { p: [[-8, Y + 13], [128, Y + 13]], e: 0.8 }, { p: Array.from({ length: 58 }, (_, n) => [-8 + n * 2.4, Y + (n % 2 ? 16.4 : 14.4)]), t: 1 });
  const S = 7;
  const E = gz(-14 * sobe);
  const M = junta(E, DE_LADO.m);
  const dx = mix(76, 82, sobe);
  const dy = mix(Y + 5, 15, sobe);
  const [mx, my] = poeEm(mix(93, dx, vai), mix(58, dy, vai), S, M, DE_LADO.p);
  const pos = { x: dx, y: dy, z: vez(M, DE_LADO.p)[2] * S, s: MEIA_ARESTA * S, m: junta(E, DE_LADO.d) };
  const ab = 1 - fecha;
  const mm = maoViva(mx, my, S, { m: M, dedos: DE_LADO.dedos.map(([p, q, r, s]) => [p - 24 * ab, q - 22 * ab, r - 12 * ab, s * (1 + ab)]), pol: DE_LADO.pol.map(([x, y, z], n) => [x + 0.1 * ab * (n + 1), y - 0.02 * ab, z + 0.09 * ab * (n + 1)]), manga: 0, solto: pos });
  const pul = ondeFica(mx, my, S, M, [0, -1.12, 0]);
  const co = [mix(84, mix(87, 84, sobe), vai), mix(66, mix(56, 45, sobe), vai)];
  const pele = [tubo([[co[0], co[1], 2.7], [mix(co[0], pul[0], 0.45), mix(co[1], pul[1], 0.45), 2.3], [pul[0], pul[1], 0.215 * S]])];
  const pano = [tubo([[62, 50, 6.2], [mix(65, co[0], 0.55), mix(52, co[1], 0.55), 4.8], [co[0], co[1], 4]]), tubo([[co[0], co[1], 4], [mix(co[0], pul[0], 0.2), mix(co[1], pul[1], 0.2), 3.8]])];
  c.g.push({ i: longe(g2, 5), ferve: 3 }, { i: mesa, ferve: 0 }, { i: cacoGrande(8, Y + 6, 0.82), ferve: 4 }, { i: vai < 0.02 ? dado(pos.x, pos.y, pos.s, pos.m) : [], ferve: 4 }, { i: costas(50, 26, 8.6, { cab: 9 * vai - 4 * sobe, cabelo: 'curto', bordado: 1, vento: 0.15 + 0.08 * Math.sin(t * 1.8), t, crianca: true, faixa: true, pano, pele }), ferve: 2 }, { i: mm, ferve: 3, treme: 0.05 });
  return c;
};
const umOlho = (t: number): VCena => {
  // de frente: ele se virou para o fim da rua (que está atrás de nós)
  const c = cidadeDia(t + 26, { p: [-1.5, 2.2, 57], yaw: 186, pitch: 4, f: 58 }, { so: true, semMesa: true, ceu: [...nuvens(t + 20)] }).cena;
  const s = t - VE;
  const ergue = suave(s / 0.5);
  const fe = s > 0.62;
  const X = mix(48, 38, ergue) + 1.2 * de(s, 0.6, 0.9);
  const Y = mix(52, 13, ergue);
  const hs: number[][] = [];
  const f = figura(70, 106, 98, { ...EM_PE, bd: [14, 6], inc: -1.5, cab: -7 * de(s, 0.45, 0.7) }, { ...MENINO, rosto: 0, vento: sopro(t, 54), pegaE: [X, Y, 1], ...(fe ? { pisca1: 1 as const } : {}) }, hs);
  const m = hs[0] ?? [X, Y];
  c.g.push({ i: f, ferve: 2 }, { i: dado(m[0], m[1] - 6, 5.2, giro(14, -48)), ferve: 4 });
  return c;
};
const oQueEleVe = (t: number): VCena => {
  // tudo parado enquanto o dado cobre o morro (a cidade cala)
  const T = t < CASOU ? t : t < BAIXA ? CASOU : t - (BAIXA - CASOU);
  let alvo: { x: number; y: number; k: number } | null = null;
  const c = cidadeDia(T + 26, VISTO, { so: true, semMesa: true, casa: (R) => { const q = R.L.ponto([DADO.x, 19, DADO.z]); if (q) alvo = { x: q.x, y: q.y, k: q.k }; return morro(R); } }).cena;
  const al = (alvo ?? { x: 60, y: 24, k: 0.7 }) as { x: number; y: number; k: number };
  const s0 = 21.6 * al.k; // (meia aresta: a do cubo de 40 m, e um tico mais, para cobrir o cume)
  // a mão: entra por baixo, hesita (grande demais, torto), se ajeita, encaixa; depois desce
  const vem = suave((t - OLHO - 0.1) / 0.7);
  const aj = suave((t - 3.55) / (CASOU - 3.55));
  const sai = suave((t - BAIXA) / 0.75);
  const sx = al.x + mix(9, 0, aj) + (1 - aj) * 1.6 * Math.sin(t * 7);
  const sy = mix(mix(86, al.y + 8, vem), al.y, aj) + (1 - aj) * 0.8 * Math.sin(t * 9) + 70 * sai;
  const s = s0 * mix(1.16, 1, aj);
  const tre = t > CASOU && t < BAIXA ? 0.1 * Math.sin(t * 23) : 0;
  const E = (1 - aj) * 7 * Math.sin(t * 5 + 1);
  // UMA mão, a direita dele, esticada para a frente: a pega do prólogo (`DE_LADO`), girada em volta do dado até vir de baixo. O polegar deste lado; o indicador e
  // o médio do outro, por trás da quina; a palma fecha o «V» embaixo do dado e sai pela beira do quadro
  const G9 = gz(E);
  const M = junta(G9, MAO9);
  const S = s / MEIA_ARESTA;
  const [mx, my] = poeEm(sx, sy + tre, S, M, DE_LADO.p);
  const mao = sy < 100 ? maoViva(mx, my, S, { m: M, dedos: DE_LADO.dedos, pol: DE_LADO.pol, manga: 0.7, solto: { x: sx, y: sy + tre, z: vez(M, DE_LADO.p)[2] * S, s, m: junta(G9, M9) } }) : [];
  // (a unha do polegar, no lado de fora da ponta)
  if (mao.length) { const c0 = Math.cos((E * Math.PI) / 180); const s1 = Math.sin((E * Math.PI) / 180); mao.push({ p: UNHA9.map(([x, y]) => [sx + (x * c0 + y * s1) * s, sy + tre + (y * c0 - x * s1) * s]), c: true, apaga: true, e: 0.3 }); }
  // o contorno que fica no lugar do morro
  const v9 = quina9(al.x, al.y, s0);
  const eT = mix(0.6, 1.05, de(t, BAIXA, BAIXA + 0.5));
  const traco = t > CASOU ? [...pontilhado([...v9, v9[0]], 1, 2.6, eT, 1), ...ipsilon9(al.x, al.y, s0).flatMap((l) => pontilhado(l, 1, 2.6, eT * 0.85, 1))] : [];
  // dos dois lados, bem perto: os que apontavam um para o outro. Os braços baixam; as cabeças se viram para lá
  const la: VItem[] = [];
  for (const [n, [x, l, r2, t0]] of ([[4, 1, UM_A, 4.45], [116, -1, UM_B, 4.75]] as [number, 1 | -1, Roupa, number][]).entries()) {
    const ba = suave((t - t0) / 0.9);
    const vira = t > BAIXA + 0.35 + n * 0.3;
    const g = mix(84, 12, ba) + (1 - ba) * 3 * Math.sin(T * 6 + n);
    la.push(...figura(x, 92, 74, { ...EM_PE, ...(l > 0 ? { bd: [g, mix(90, 8, ba)] } : { be: [-g, -mix(90, 8, ba)] }), inc: l * 4 * (1 - ba), cab: vira ? l * 5 : -l * 2 }, { ...r2, rosto: vira ? 2 : l, vento: sopro(T, x), ...(ba < 0.4 ? (l > 0 ? { dedoD: 1 } : { dedoE: 1 }) : {}) } as Roupa));
  }
  c.g.push({ i: traco, ferve: 3 }, { i: longe(la, 4), ferve: t > CASOU && t < BAIXA ? 0 : 3 }, { i: mao, ferve: 4 });
  return c;
};
export const tamanhoDoMorro = (t: number): VCena => (t < VE ? estendido(t) : t < OLHO ? umOlho(t) : oQueEleVe(t));
