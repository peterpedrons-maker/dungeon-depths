// A 3ª HISTÓRIA DO CONTADOR, «BALDE DE ÁGUA FRIA» (cap. 5; docs/cap5/historia_estrela.md): os planos 7 (a pedra fria), 8 (a mão na luz), 11 (a palavra já está na praça)
// e 12 (o balde cheio). No 7, no 8 e no 9 a Casa está à direita, e eles vêm da esquerda. A luz fria (tom 7) só no 8 e no 9, em pontinhos, e não clareia ninguém.
import { hash, rnd } from '../../scene/chalkdraw';
import { HISTORIA3_BALAO2 } from '../../story/c5contador';
import { A_CRIANCA, baldeM, DA_MANTA, DA_TRANCA, dedos, espelha, noBalde, passaro, poca } from './baldes';
import { comBalde, noTom } from './baldes3';
import { FILA, graosNoAr } from './baldes4';
import { cidadeDia, POVO, sombraNoChao, sopro } from './diaviva';
import { nuvens } from './estrelaviva';
import { linha } from './noitefeita2';
import { cl, de, EM_PE, figura, mistura, mix, roda, andando, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

// o que há longe, visto do pé da Casa: a serra, a beira da cova, os que esperam lá
const longe7 = (t: number, y: number): VItem[] => {
  const o: VItem[] = [];
  const se = [[-8, y - 5], [10, y - 8], [26, y - 5.4], [44, y - 8.6], [62, y - 6], [80, y - 9], [128, y - 6], [128, y + 2], [-8, y + 2]];
  o.push({ f: se, k: 0 }, { f: se, k: 0.14, t: 4 }, { p: se.slice(0, 7), c: true, fino: true, t: 5 });
  const pr = [[-8, y], [128, y], [128, 66], [-8, 66]];
  o.push({ f: pr, k: 0 }, { f: pr, k: 0.22, t: 5 }, { p: [[-8, y], [128, y]], e: 0.4, t: 1 }, { p: Array.from({ length: 74 }, (_, k) => [-8 + k * 1.86, y + (k % 2 ? 0.8 : 2)]), fino: true, t: 5 });
  for (const [x, h, l] of [[4, 9, 1], [19, 8.6, 1], [27, 9.2, -1], [41, 8.8, 1]] as [number, number, 1 | -1][]) o.push(...noTom([...figura(x, y + 0.4, h, { ...EM_PE, cab: l * 6 }, { ...POVO[Math.round(x) % 4], rosto: l, vento: sopro(t, x) }), ...baldeM(x - l * 3, y - 0.4, 1.9, 0, { agua: 1 })], 5));
  return o;
};
// uma face da Casa, de perto: a quina em `x`, as fiadas que descem para cá, um lado estreito na sombra
const parede = (x: number, y: number, inclina: number, passo: number, sd: number): VItem[] => {
  const o: VItem[] = [];
  const by = (a: number) => y + (a - x) * inclina;
  const la = [[x, y], [x, -40], [x - 6, -40], [x - 6, y - 3]];
  const fa = [[x, y], [x, -40], [130, -40], [130, by(130)]];
  o.push({ f: la, k: 0 }, { f: la, k: 0.1, t: 5 }, { p: [[x - 6, -40], [x - 6, y - 3], [x, y]], e: 0.5 }, { f: fa, k: 0 }, { f: fa, k: 0.5, t: 0 });
  const q = rnd(sd);
  for (let k = 0; k < 13; k++) {
    const f = (a: number, m: number) => by(a) - m * passo * (1 + ((a - x) / 80) * 0.12);
    if (f(x, k) < -12 && f(130, k) < -12) break;
    if (k) o.push({ p: [[x, f(x, k)], [130, f(130, k)]], apaga: true, fino: true });
    for (let a = x + (k % 2 ? 0.55 : 0.15) * passo * 2.1; a < 130; a += passo * (1.8 + 0.7 * q())) { o.push({ p: [[a, f(a, k)], [a, f(a, k + 1)]], apaga: true, fino: true }); if (q() < 0.4) { const b = a - passo * (0.5 + q()); o.push({ p: [[b, f(b, k + 0.4)], [b + 1.5, f(b, k + 0.46)]], apaga: true, fino: true }); } }
  }
  o.push({ p: [[x, -40], [x, y], [130, by(130)]], e: 0.9 });
  return o;
};
const chao7 = (y: number, sd: number): VItem[] => { const o: VItem[] = []; const q = rnd(sd); for (let k = 0; k < 34; k++) { const u = q(); const a = q() * 136 - 8; const b = y + 1 + (60 - y) * u; const l = 0.5 + 1.5 * u; if (k % 3) o.push({ p: [[a, b], [a + 3 * l, b + 0.1]], fino: true, t: k % 2 ? 5 : 4 }); else { const f = [[a - l, b], [a - 0.5 * l, b - 0.8 * l], [a + 0.6 * l, b - 0.7 * l], [a + l, b]]; o.push({ f, k: 0 }, { f, k: 0.5, t: 5 }, { p: f, fino: true, t: 1 }); } } return o; };

// ══ 7 · A PEDRA FRIA ══ o da manta vai até à parede. Encosta a mão, tira-a depressa. Encosta outra vez, e deixa. Por cima dele, numa pinta do DOIS, um ninho de palha seca,
// inteiro. Olha a palma: limpa. Vira-se, e mostra as duas mãos abertas
export const T7 = { toca: 1.1, tira: 1.3, volta: 2.2, palma: 3.2, vira: 3.9, mostra: 4.4 };
export const aPedraFria = (t: number): VCena => {
  const g: VGrupo[] = [{ i: nuvens(t + 44), ferve: 3, t: 0 }, { i: longe7(t, 33), ferve: 3 }];
  const pa = parede(50, 45, 0.055, 9.4, 71);
  // ── a pinta, funda; o ninho no fundo dela ──
  const PX = 87;
  const PY = 7;
  const pi = roda(PX, PY, 10.4, 32, 10.8);
  pa.push({ f: pi, k: 0 }, { p: pi, e: 0.8 }, { p: roda(PX + 1, PY + 0.7, 8.8, 26, 9.2).slice(3, 13), c: true, fino: true, t: 5 }, { p: roda(PX, PY, 11.6, 32, 12).slice(9, 24), c: true, apaga: true, fino: true });
  // (uma racha, limpa, que desce da quina de cima)
  const ra = [[119, -14], [116.6, -4], [118.4, 4], [114.6, 12], [116.2, 21], [112.8, 30], [114.6, 39], [113.4, 48.6]];
  pa.push({ p: ra, apaga: true, e: 1.7 }, { p: ra.map(([x, y]) => [x + 1, y]), fino: true, t: 3 }, { p: [[118.4, 4], [122, 8], [123, 13]], apaga: true, e: 0.8 }, { p: [[116.2, 21], [120, 25], [120.6, 30]], apaga: true, e: 0.8 });
  const ni: VItem[] = [];
  const NY = PY + 7.4;
  const bo = [[PX - 7.6, NY - 1.8], [PX - 6.8, NY + 1.2], [PX - 3.6, NY + 3], [PX, NY + 3.4], [PX + 3.8, NY + 2.9], [PX + 6.8, NY + 1], [PX + 7.6, NY - 1.8], [PX + 4, NY - 1.2], [PX, NY - 0.9], [PX - 4, NY - 1.2]];
  const vv = Math.sin(t * 5.1) * 0.6 + Math.sin(t * 8.3 + 1) * 0.35;
  ni.push(...passaro(PX - 0.6, NY - 0.2, 6.4, -1, 0, 0, t), { f: bo, k: 0 }, { f: bo, k: 0.46, t: 1 });
  const q = rnd(717);
  for (let k = 0; k < 54; k++) { const u = q() * 2 - 1; const x = PX + u * 7; const y = NY - 1.4 + 3.4 * q() * Math.sqrt(1 - u * u * 0.8); const l = 1.8 + 2.4 * q(); const a = (q() - 0.5) * 0.9; ni.push({ p: [[x - l * Math.cos(a), y - l * Math.sin(a) * 0.6], [x, y + 0.4], [x + l * Math.cos(a), y + l * Math.sin(a) * 0.6]], c: true, fino: k % 4 > 0, e: 0.4, apaga: k % 5 === 0, t: k % 3 ? 3 : 1 }); }
  // (as palhas soltas, que mexem no vento)
  for (let k = 0; k < 17; k++) { const u = (k / 16) * 2 - 1; const x = PX + u * 7.8; const y = NY - 1.4 + 2.4 * (1 - u * u); const l = 2.6 + 2.6 * hash(k, 3); const s = vv * (0.6 + 0.9 * hash(k, 4)) + u * 1.5; const cima = k % 3 > 0 ? -1 : 0.8; ni.push({ p: [[x, y], [x + s * 0.4, y + cima * l * 0.5], [x + s * 1.5, y + cima * l * (cima > 0 ? 0.9 : 0.8)]], c: true, fino: k % 2 > 0, e: 0.36, t: 3 }); }
  g.push({ i: pa, ferve: 0 }, { i: chao7(44, 73), ferve: 0 }, { i: ni, ferve: 3 });
  // (uma palha que se solta, e desce devagar: nem ela ardeu)
  { const u = cl((t - 2.5) / 2.6); if (u > 0 && u < 1) { const x = PX - 7 - 9 * u + 2.4 * Math.sin(u * 13); const y = NY + 2 + 34 * u; const a = 0.9 * Math.sin(u * 13 + 1); g.push({ i: [{ p: [[x - 1.6 * Math.cos(a), y - 1.2 * Math.sin(a)], [x + 1.6 * Math.cos(a), y + 1.2 * Math.sin(a)]], e: 0.4, t: 3 }] }); } }
  // ── ele ──
  const h = 35;
  const Y = 55.4;
  const X = mix(42, 72, linha(t, [[-0.5, -0.1], [1.0, 1]]));
  const anda2 = 1 - de(t, 0.75, 1.0);
  const enc = de(t, T7.toca - 0.24, T7.toca) * (1 - de(t, T7.tira - 0.04, T7.tira + 0.12));
  const enc2 = de(t, T7.volta - 0.5, T7.volta);
  const sai = de(t, 2.85, T7.palma);
  const sus = de(t, T7.tira - 0.04, T7.tira + 0.1) * (1 - de(t, 1.7, 2.1));
  const vira = de(t, T7.vira, T7.vira + 0.16);
  const mos = de(t, T7.vira + 0.12, T7.mostra);
  const pr = [X + 0.245 * h, Y - 0.765 * h]; // (o ponto da parede)
  const jt = [X + 0.03 * h, Y - 0.6 * h + 0.35 * Math.sin(t * 34) * sus];
  const ol = [X + 0.215 * h, Y - 0.75 * h];
  const ba = [X + 0.05 * h, Y - 0.42 * h];
  let m = ba.map((c, k) => mix(c, pr[k], enc));
  if (t > T7.toca) m = jt.map((c, k) => mix(pr[k], c, de(t, T7.tira - 0.04, T7.tira + 0.1)));
  if (t > 1.7) m = jt.map((c, k) => mix(c, pr[k], enc2));
  if (t > 2.85) m = pr.map((c, k) => mix(c, ol[k], sai) - (k ? 0 : 2.2 * Math.sin(sai * Math.PI)));
  if (enc > 0.9 || (enc2 > 0.95 && sai < 0.05)) g.push({ i: [{ f: roda(pr[0] + 1.1, pr[1] + 1.2, 1.9, 14, 1.3), k: 0.7, x: true }] });
  const parado: Pose = { le: [-9, -4], ld: [11, 3], be: [-8, 10], bd: [12, 20], inc: 4 + 5 * (enc + enc2 * (1 - sai)) - 13 * sus, cab: -4 * (1 - sai) + 9 * sai * (1 - vira) + 8 * sus };
  let f: VItem[];
  if (vira < 0.5) f = figura(X, Y, h, mistura(parado, andando(X * 0.24, 1), anda2), { ...DA_MANTA, rosto: 1, vento: 0.3 * sopro(t, X) - 0.2 * anda2, pasmo: 0.9 * sus, aberta: t > 0.9, pegaE: [m[0], m[1], -1] });
  else {
    const a = mix(0.12, 0.24, mos);
    const b = mix(0.62, 0.75, mos) + 0.006 * Math.sin(t * 5);
    f = figura(X, Y, h, { le: [-11, -4], ld: [9, 4], be: [0, 0], bd: [0, 0], inc: -4, cab: -2 }, { ...DA_MANTA, rosto: t < T7.vira + 0.24 ? 0 : -1, vento: 0.3 * sopro(t, X), pasmo: 0.3, aberta: true, pegaE: [X - (a + 0.05) * h, Y - b * h, 1], pegaD: [X + a * h, Y - b * h, -1] });
  }
  // ── a fila atrás ── param, recuam quando ele recua; no fim, os baldes no chão
  const fi: VItem[] = [];
  const RS: [number, number, number, Roupa, boolean][] = [[-1, 45, 27, FILA[3], false], [11, 47.4, 27.5, FILA[5], false], [33.5, 46.6, 27.5, FILA[1], false], [22.5, 51.6, 31, DA_TRANCA, true]];
  RS.forEach(([x, y, hh, r, rem], n) => {
    const a = de(t, T7.tira + 0.05 + 0.05 * n, T7.tira + 0.3 + 0.05 * n) * (1 - de(t, 1.9, 2.5));
    const e = de(t, T7.mostra + 0.05 * n, T7.mostra + 0.5 + 0.05 * n);
    const bx = x - 0.33 * hh;
    fi.push({ f: roda(x + 0.08 * hh, y, 0.18 * hh, 12, 0.028 * hh), k: 0.7, x: true }, ...(rem ? [] : baldeM(bx, y - 0.11 * hh, 0.235 * hh, 0, { agua: 1, t: t + n })));
    fi.push(...figura(x - 1.6 * a, y, hh, { ...EM_PE, le: [-9 - 7 * a, -4], ld: [10, 3], inc: 5 - 11 * a + 2 * e, cab: 4 * Math.sin(t * 0.9 + n * 2), be: [-14, -4], bd: [14 + 30 * a, 24 + 80 * a] }, { ...r, rosto: 1, vento: 0.5 * sopro(t, x), pasmo: Math.max(0.9 * a, 0.6 * e), ...(rem ? { pegaE: [x + 0.075 * hh - 1.6 * a, y - 0.425 * hh, -1] } : {}) }));
    // (a da trança ainda traz o dela na mão: só o larga no plano seguinte)
    if (rem) { const m = [x + 0.075 * hh - 1.6 * a, y - 0.425 * hh]; fi.push(...baldeM(m[0], m[1] + 0.263 * hh, 0.235 * hh, 3 * a, { agua: 1, alca: 1, remendo: true, t }), ...dedos(m, 0, hh)); }
    if (n === 3) { const c = figura(x + 11.5 - 1.4 * a, y + 1.6, 20.5, { ...EM_PE, inc: 3 - 6 * a, cab: -8, bd: [16, 30] }, { ...A_CRIANCA, cabeca: 1.12, rosto: 1, vento: 0.5 * sopro(t, x), pasmo: 0.6 * e }); fi.push(...c); }
  });
  g.push({ i: fi, ferve: 3 }, { i: [{ f: roda(X + 0.06 * h, Y, 0.2 * h, 14, 0.028 * h), k: 0.7, x: true }, ...f], ferve: 2 }, { i: graosNoAr(t, 36, 5, 31) });
  return { g, dia: 0.95 };
};

// ══ 8 · A MÃO NA LUZ ══ à altura da criança. Pela racha desce um fio de pontinhos frios. Ela estende a mão. Atrás, a mulher larga o balde e estica o braço; a luz passa por
// entre os dedos da criança, e ela ri. O braço da mulher para no ar, e pousa no ombro dela
export const T8 = { chega: 1.9, balde: 2.2, estica: 2.5, dedos: 2.6, ri: 3.2, para: 3.4, pousa: 4.6 };
const RACHA8: number[][] = [[85, -16], [81.4, -7], [84, 1], [79.6, 9], [81.8, 16], [78.2, 22], [80, 28], [77.8, 34], [79.4, 41], [76.6, 48], [78.6, 55], [77.4, 61.5]];
const na8 = (y: number): number => { for (let k = 1; k < RACHA8.length; k++) if (y <= RACHA8[k][1]) return mix(RACHA8[k - 1][0], RACHA8[k][0], cl((y - RACHA8[k - 1][1]) / (RACHA8[k][1] - RACHA8[k - 1][1]))); return RACHA8[RACHA8.length - 1][0]; };
export const aMaoNaLuz = (t: number): VCena => {
  const g: VGrupo[] = [{ i: nuvens(t + 52), ferve: 3, t: 0 }, { i: longe7(t, 30), ferve: 3 }];
  // (os outros, atrás, parados)
  const at: VItem[] = [];
  for (const [x, y, h, r] of [[3, 44, 32, FILA[3]], [47, 42.6, 31, FILA[1]]] as [number, number, number, Roupa][]) at.push(...baldeM(x - 0.32 * h, y - 0.11 * h, 0.235 * h, 0, { agua: 1, t }), ...figura(x, y, h, { ...EM_PE, inc: 3, cab: 3 + 3 * Math.sin(t + x) }, { ...r, rosto: 1, vento: 0.5 * sopro(t, x), pasmo: 0.7 * de(t, 2.4 + x * 0.01, 2.9 + x * 0.01) }));
  g.push({ i: noTom(at, 1), ferve: 3 });
  const pa = parede(59, 54, 0.07, 14, 83);
  pa.push({ p: RACHA8, apaga: true, e: 3.1 }, { p: RACHA8.map(([x, y]) => [x + 1.9, y]), fino: true, t: 3 }, { p: RACHA8.map(([x, y]) => [x - 1.7, y]), fino: true, t: 1 });
  for (const [k, l, s] of [[2, 1, 1], [5, 1, 0.8], [8, 1, 1.1], [4, -1, 0.7]] as const) { const [x, y] = RACHA8[k]; pa.push({ p: [[x, y], [x + l * 5 * s, y + 3 * s], [x + l * 7.4 * s, y + 8 * s], [x + l * 11 * s, y + 10 * s]], apaga: true, e: 1.1 }); }
  // (a beira de uma pinta, no alto)
  pa.push({ f: roda(108, -4, 15, 34, 15.6), k: 0 }, { p: roda(108, -4, 15, 34, 15.6), e: 0.9 });
  g.push({ i: pa, ferve: 0 }, { i: chao7(55, 88), ferve: 0 });
  // ── a mão dela ──
  const hc = 52;
  const est = de(t, 1.15, T8.chega);
  const ri = de(t, T8.ri - 0.1, T8.ri + 0.25);
  const XC = mix(58, 64.4, de(t, 0.4, 1.6));
  const YC = 68;
  const HX = 77.4;
  const HY = 34.4 + 0.5 * Math.sin(t * 2.6) * ri;
  const mc = [mix(XC + 4, HX, est), mix(47, HY + 0.6, est)];
  // ── a luz ── um atrás do outro; quando chegam à mão, abrem-se em três fios, por entre os dedos, e voltam a juntar-se
  const lz: VItem[] = [];
  const cab = -5 + 19.2 * (t - 0.3);
  for (let k = 0; k < 40; k++) {
    const y = cab - k * 3.9 - 0.7 * Math.sin(k * 2.7);
    if (y < -11 || y > 60 || t < 0.3) continue;
    const ab = est > 0.9 ? Math.exp(-(((y - HY) / 4.6) ** 2)) : 0;
    const x = na8(y) + (((k % 3) - 1) * 2.1 - 0.2) * ab;
    lz.push({ dot: [x, y, (k === 0 ? 0.95 : 0.62 + 0.26 * hash(k, 3)) * (0.88 + 0.12 * Math.sin(t * 8 + k * 2))], t: 7 });
  }
  g.push({ i: lz });
  // ── a mulher ──
  const h = 64;
  const YM = 63.4;
  const solta = de(t, 1.9, 2.02);
  const es = de(t, 2.05, T8.estica + 0.35);
  const pou = de(t, T8.para + 0.5, T8.pousa);
  const cai = cl((t - 1.95) / (T8.balde - 1.95)) ** 2;
  const XM = 22 + 11.5 * de(t, 1.95, 2.8) + 13 * de(t, T8.para + 0.3, T8.pousa - 0.1);
  const s = 0.235 * h * 0.94;
  const bAlto = [XM + 0.075 * h, YM - 0.425 * h];
  const by = mix(YM - 0.425 * h + 1.12 * s, YM - 0.5 * s - 0.4, cai);
  const bx = t < 1.95 ? bAlto[0] : 22 + 0.075 * h;
  const bate = t > T8.balde ? Math.exp(-(t - T8.balde) * 5) : 0;
  const ombro = [XC - 0.1 * hc, YC - 0.69 * hc];
  const ar = [XC - 12 + 0.35 * Math.sin(t * 13) * (1 - pou), YC - 0.8 * hc];
  const mw = [0, 1].map((k) => mix(mix(bAlto[k], ar[k], es), ombro[k], pou));
  const pm: Pose = { le: [mix(-6, -30, es) + 12 * pou, mix(-3, -20, es) + 8 * pou], ld: [mix(8, 26, es) - 10 * pou, mix(4, -2, es)], be: [0, 0], bd: [mix(14, 40, es * (1 - pou)) - 24 * pou, mix(20, 70, es * (1 - pou)) - 26 * pou], inc: mix(3, 21, es) - 11 * pou, cab: mix(3, -8, es) + 12 * pou };
  const mu = figura(XM, YM, h, pm, { ...DA_TRANCA, rosto: 1, vento: 0.4 * sopro(t, 20) - 0.5 * Math.sin(es * Math.PI), pasmo: es * (1 - de(t, T8.para, T8.para + 0.5)), pegaE: [mw[0], mw[1], -1] });
  const bal: VItem[] = [...poca(29, YM + 1.6, 11, de(t, T8.balde, 3.4), t), ...baldeM(bx, by - 1.5 * bate * Math.abs(Math.sin((t - T8.balde) * 16)), s, 7 * bate * Math.sin((t - T8.balde) * 20), { remendo: true, agua: 1, alca: 1 - cai, t: t * (1 + 2 * bate) })];
  const sal: VItem[] = [];
  if (bate > 0.03) for (let k = 0; k < 16; k++) { const u = (t - T8.balde) / (0.4 + 0.3 * hash(k, 1)); if (u > 1) continue; const vx = (hash(k, 2) - 0.5) * 26; const v = 13 + 12 * hash(k, 3); const a = (w: number) => [bx + vx * w * 0.7, by - 0.55 * s - v * 4 * w * (1 - w) * 0.6 + 12 * w * w]; sal.push({ p: [a(Math.max(0, u - 0.1)), a(u)], e: 0.6, t: 3 }); }
  // ── a criança ──
  const pc: Pose = { le: [-8 - 6 * est, -6], ld: [10 + 4 * est, 2], be: [0, 0], bd: [8 - 14 * ri, 14 + 10 * ri], inc: 3 + 8 * est - 3 * ri, cab: mix(-10, -3, est) - 5 * ri + 3 * Math.sin(t * 9) * ri * 0.6 };
  const cr = figura(XC, YC - 0.5 * Math.abs(Math.sin(t * 9)) * ri, hc, pc, { ...A_CRIANCA, cabeca: 1.12, rosto: 1, vento: 0.4 * sopro(t, 60), aberta: true, ri, pasmo: 0.6 * de(t, 0.4, 0.9) * (1 - ri), pegaE: [mc[0], mc[1], 1] });
  // (quando a mão pousa no ombro, a mulher está por cima)
  const gm: VGrupo = { i: [...mu, ...bal, ...(solta < 0.5 ? dedos(bAlto, 0, h) : [])], ferve: 2 };
  if (pou > 0.3) g.push({ i: cr, ferve: 2 }, gm, { i: sal });
  else g.push(gm, { i: sal }, { i: cr, ferve: 2 });
  // (na mão, os pontos passam por entre os dedos: menores, à frente dela)
  if (est > 0.9) g.push({ i: lz.flatMap((v): VItem[] => ('dot' in v && Math.abs(v.dot[1] - HY - 1) < 4.6 ? [{ dot: [v.dot[0] + 0.4, v.dot[1], v.dot[2] * 0.72], t: 7 }] : [])) });
  return { g, dia: 0.85 };
};

// ══ 11 · A PALAVRA JÁ ESTÁ LÁ ══ a praça, de dia. A palavra, grande, sem dono, por cima dela. As rodas conversam. Os que voltam entram, e elas abrem-se. O da manta para
// numa, escuta, olha a palma da mão; vira-se para o seguinte, e fala: o rabicho desce até a boca dele
export const T11 = { balao: 0.4, entra: 0.8, para: 2.2, palma: 2.9, vira: 3.6, boca: 4.2 };
// alguém de uma roda: conversa (a cabeça, um braço), virado para o meio dela
const conversa = (x: number, y: number, h: number, l: -1 | 0 | 1 | 2, r: Roupa, t: number, n: number, cala = 0): VItem[] => {
  const fala = Math.max(0, Math.sin(t * 1.6 + n * 2.1)) ** 2 * (1 - cala);
  const d = l === 0 || l === 2 ? (n % 2 ? 1 : -1) : l;
  const br: [number, number] = [d * mix(14, 50, fala), d * mix(10, 108 + 14 * Math.sin(t * 8 + n), fala)];
  const p: Pose = { ...EM_PE, inc: d * 2, cab: d * (3 + 5 * Math.sin(t * 2.3 + n)), ...(d > 0 ? { bd: br } : { be: br }) };
  return [{ f: roda(x + 0.08 * h, y, 0.17 * h, 12, 0.03 * h), k: 0.6, x: true }, ...figura(x, y, h, p, { ...r, rosto: l, vento: 0.5 * sopro(t, x), ri: 0, pasmo: 0.45 * fala })];
};
const deCostas = (r: Roupa): Roupa => ({ ...r, barba: false });
export const naPraca11 = (t: number): VCena => {
  const extra = [[-7.6, 13.4, 1], [-6.6, 14.2, -1], [-6.9, 12.6, -1], [-3.2, 18.4, 1], [-2.1, 18.8, -1], [-2.6, 17.6, 2], [4, 17, 1], [5, 17.4, -1], [4.5, 16.2, 2], [8, 11.6, 1], [8.9, 12.1, -1]].map(([x, z, l], n) => ({ x, z, h: 1.62 + 0.14 * hash(n, 4), p: { ...EM_PE, cab: 5 * Math.sin(t * 2 + n), bd: [20 + 22 * Math.sin(t * 1.7 + n), 50 + 40 * Math.sin(t * 1.7 + n)] as [number, number] }, r: { ...POVO[n % 4], rosto: l as 1 | -1 | 2 } }));
  const c = cidadeDia(t + 120, { p: [0.6, 6.4, -14], yaw: 0.5, pitch: -6, f: 68 }, { extra, so: true, semMesa: true, semFumaca: true, casa: () => [], ceu: nuvens(t + 90) }).cena;
  const ge: { y: number; i: VItem[] }[] = [];
  const bota = (y: number, i: VItem[]) => ge.push({ y, i });
  const abre = de(t, 1.35, 2.15); // (a roda abre-se para ele)
  // ── a roda da frente ──
  const ouve = de(t, T11.vira + 0.3, T11.boca);
  bota(56.4, conversa(13, 56.4, 33, 1, FILA[7], t, 1, 0.4 * ouve));
  bota(50.4, conversa(26 - 1.5 * abre, 50.4, 30, 0, FILA[3], t, 2, 0.4 * ouve));
  bota(51, conversa(39 - 2 * abre, 51, 30, -1, FILA[2], t, 3, abre * 0.7));
  bota(57.4, conversa(47 - 13 * abre, 57.4, 33.5, abre > 0.5 ? 1 : -1, deCostas(FILA[6]), t, 5, 0.2));
  // ── a roda do meio, à direita ──
  bota(42, conversa(85, 42.6, 23, 1, POVO[2], t, 6));
  bota(41.4, conversa(92.5, 41.4, 22.5, 0, FILA[8], t, 7));
  bota(44.6, conversa(100 + 1.5 * de(t, 2.6, 3.2), 44.6, 23, -1, POVO[0], t, 9));
  // ── os que voltam ── cada um com o seu balde
  const h = 34;
  const Y = 55.4;
  const passo = 0.36;
  const chega = (de0: number, ate: number, t0: number, t1: number) => { const v = cl((t - t0) / (t1 - t0)); return mix(de0, ate, v < 0.86 ? v * 1.075 : 1 - (1 - v) ** 2 * (0.0755 / 0.0196)); };
  const X = chega(130, 66, 0.35, T11.para);
  const an = 1 - de(t, T11.para - 0.25, T11.para + 0.05);
  const pal = de(t, T11.palma - 0.35, T11.palma) * (1 - de(t, T11.vira - 0.12, T11.vira + 0.12));
  const vir = t > T11.vira;
  const fala = de(t, T11.boca - 0.2, T11.boca);
  const pManta = mistura({ ...EM_PE, bd: [12, 18], inc: 2, cab: 3 + 10 * pal }, andando((X / (passo * h)) * (Math.PI / 2), 1), an);
  if (!vir) {
    // (virado para a roda: para a esquerda; desenhado no espelho)
    const f = [...comBalde(X, Y, h, 0, 1, { ...DA_MANTA }, { pose: pManta, t, vento: 0.1 })];
    if (pal > 0.02) { const mm = [X + 0.215 * h, Y - mix(0.45, 0.735, pal) * h]; const mb = [X + 0.075 * h, Y - 0.425 * h]; const sb = 0.235 * h; f.length = 0; f.push(...figura(X, Y, h, pManta, { ...DA_MANTA, rosto: 1, vento: 0.1, aberta: true, pegaE: [mb[0], mb[1], -1], pegaD: [mm[0], mm[1], -1] }), ...baldeM(mb[0], mb[1] + 1.12 * sb, sb, 0, { agua: 1, alca: 1, t }), ...dedos(mb, 0, h)); }
    bota(Y, espelha(f, X));
  } else {
    const ge2 = Math.sin(t * 6) * fala;
    const mb = [X - 0.17 * h, Y - 0.425 * h];
    const sb = 0.235 * h;
    bota(Y, [...figura(X, Y, h, { ...EM_PE, inc: 3 + 1.5 * ge2, cab: 2 + 2 * ge2, bd: [mix(14, 42, fala), mix(18, 104 + 12 * ge2, fala)] }, { ...DA_MANTA, rosto: 1, vento: 0.1, pasmo: fala * (0.5 + 0.4 * Math.sin(t * 13)), pegaE: [mb[0], mb[1], 1] }), ...baldeM(mb[0], mb[1] + 1.12 * sb, sb, 0, { agua: 1, alca: 1, t }), ...dedos(mb, 0, h)]);
  }
  // (o seguinte: chega, para diante dele, ouve)
  const X2 = chega(150, 92, 1.55, 3.45);
  const an2 = 1 - de(t, 3.2, 3.5);
  bota(56, comBalde(X2, 56, 33, 0, -1, { ...FILA[1], pasmo: 0.7 * de(t, T11.boca + 0.2, T11.boca + 0.6) }, { pose: mistura({ ...EM_PE, inc: 3, cab: 2 }, andando((X2 / (passo * 33)) * (Math.PI / 2), 1), an2), t, vento: 0.1 }));
  // (e outros dois, mais atrás, que atravessam a praça)
  for (const [x0, t0, hh, y, n] of [[134, 0.1, 25, 45.4, 8], [146, 0.4, 24.6, 46.4, 5]] as const) { const x = x0 - (t - t0) * 19; if (x > -10 && x < 134) bota(y, comBalde(x, y, hh, (x / (passo * hh)) * (Math.PI / 2), -1, FILA[n], { t, cab: 6 })); }
  ge.sort((a, b) => a.y - b.y);
  c.g.push({ i: ge.flatMap((v) => v.i), ferve: 2 });
  // ── a palavra ──
  const cr = 0.6 + 0.4 * de(t, T11.balao, T11.balao + 0.35);
  const bx = 58;
  const by = 9 + 0.35 * Math.sin(t * 1.5);
  const dsc = de(t, T11.boca - 0.62, T11.boca);
  const boca = [X + 0.055 * h, Y - 0.885 * h];
  const fio = Array.from({ length: 13 }, (_, k) => {
    const m = k / 12;
    const sol = [bx + 8 + m * 34, by + 2 + 4.5 * m + 2.2 * m * Math.sin(m * 6 - t * 4)]; // (solto, como um fio de pipa: não aponta para ninguém)
    const na = [mix(bx + 12, boca[0], m) + 4.5 * Math.sin(m * Math.PI) , mix(by + 5, boca[1], m ** 1.15)];
    return [mix(sol[0], na[0], dsc), mix(sol[1], na[1], dsc)];
  });
  return { ...c, dia: 1, b: t < T11.balao ? [] : [{ w: HISTORIA3_BALAO2, x: bx, y: by, tx: 0, ty: 0, s: 1.72 * cr * (1 + 0.05 * Math.sin(cl((t - T11.boca) / 0.3) * Math.PI)), livre: true, fio }] };
};

// ══ 12 · O BALDE CHEIO ══ a da trança e a criança, na beira da praça. Ela ergue o balde diante deles: cheio. Todos de costas. Um passa por ela sem parar. Só a criança olha. Ela o abaixa
export const T12 = { ergue: 0.8, alto: 1.5, abaixa: 3.6, fim: 4.3 };
export const oBaldeCheio = (t: number): VCena => {
  const extra = [[-6.4, 16, 1], [-5.4, 16.4, -1], [3, 19, 2], [3.9, 18.6, 2], [-1.6, 22, 1], [-0.7, 22.2, -1]].map(([x, z, l], n) => ({ x, z, h: 1.64 + 0.12 * hash(n, 14), p: { ...EM_PE, cab: 5 * Math.sin(t * 2 + n) }, r: { ...POVO[n % 4], rosto: l as 1 | -1 | 2 } }));
  const c = cidadeDia(t + 140, { p: [2.6, 2.6, -6], yaw: -7, pitch: 3, f: 66 }, { extra, so: true, semMesa: true, semFumaca: true, casa: () => [], ceu: nuvens(t + 104) }).cena;
  const ge: VItem[] = [];
  const gr = (y: number, i: VItem[]) => ({ y, i });
  const L = [
    // a roda da direita: os de cá, de costas para nós e para ela; os de lá, virados uns para os outros
    gr(45.4, conversa(87, 45.4, 27, 1, FILA[3], t, 2)),
    gr(44.6, conversa(99, 44.6, 26.6, -1, FILA[5], t, 4)),
    gr(48.4, conversa(79.5, 48.4, 28.6, 2, FILA[6], t, 1)),
    gr(49.4, conversa(92.5, 49.4, 29, 2, FILA[7], t, 6)),
    gr(48.6, conversa(105.5, 48.6, 28.6, 2, FILA[1], t, 3)),
  ];
  // (quem passa: da direita para a esquerda, por trás dela, sem parar, os olhos no chão)
  const xp = 121 - 31 * t;
  if (xp > -12) L.push(gr(52, comBalde(xp, 52, 32, (xp / (0.36 * 32)) * (Math.PI / 2), -1, FILA[8], { t, cab: 10 })));
  L.sort((a, b) => a.y - b.y);
  for (const q of L) ge.push(...q.i);
  c.g.push({ i: ge, ferve: 2 });
  // ── ela ──
  const h = 38;
  const X = 44;
  const Y = 55.4;
  const er = de(t, T12.ergue, T12.alto) * (1 - de(t, T12.abaixa, T12.fim));
  const s = 0.235 * h;
  const bx = X + mix(0.2, 0.285, er) * h;
  const by = Y - mix(0.4, 0.79, er) * h - 0.6 * Math.sin(er * Math.PI);
  const ang = 2.4 * Math.sin(t * 6.5) * (er > 0.05 && er < 0.98 ? 1 : 0.35);
  const at = noBalde(bx, by, s, ang);
  const mE = at(-0.55, 0.0);
  const mD = at(0.98, 0.3);
  const cansa = de(t, T12.abaixa, T12.fim);
  const el = figura(X, Y, h, { le: [-9, -4], ld: [12, 3], be: [0, 0], bd: [0, 0], inc: 3 + 3 * er + 4 * cansa, cab: -6 * er + 14 * cansa }, { ...DA_TRANCA, rosto: 1, vento: 0.4 * sopro(t, X), pasmo: 0.35 * er, pegaE: [mE[0], mE[1], -1], pegaD: [mD[0], mD[1], -1] });
  const go: VItem[] = [];
  // (um fio de água pela tábua clara: está cheio até a beira)
  for (let k = 0; k < 7; k++) { const u = (t * 1.3 + hash(k, 61)) % 1; const t0 = t - u / 1.3; const forte = t0 > T12.ergue + 0.2 && t0 < T12.alto + 0.7; if (!forte && k > 1) continue; const p = at([0.9, -0.85, 0.4, -0.4, 0.98, 0.1, -0.98][k], 0.96); const y = mix(p[1], Y, u * u); go.push({ p: [[p[0], y - 0.6 - 1.4 * u], [p[0], y]], fino: k % 2 > 0, e: 0.45, t: 3 }); }
  // ── a criança ── à frente dela, a olhar para cima, para o balde
  const kx = 66;
  const ky = 56.8;
  const kh = 24.6;
  const olha = de(t, 0.9, 1.3);
  const kd = figura(kx, ky, kh, { ...EM_PE, inc: -2, cab: mix(2, -3, olha) * -1 + 13 * olha * (1 - 0.75 * cansa), bd: [12, 16], be: [-16, -30] }, { ...A_CRIANCA, cabeca: 1.12, rosto: -1, vento: 0.4 * sopro(t, kx) });
  c.g.push({ i: [...sombraNoChao(X, Y, h * 0.6), ...sombraNoChao(kx, ky, kh * 0.6)], ferve: 0 }, { i: [...el, ...baldeM(bx, by, s, ang, { remendo: true, agua: 1, t: t * 1.6 }), ...dedos(mE, 170, h), ...dedos(mD, 200, h), ...go], ferve: 2 }, { i: kd, ferve: 2 });
  return { ...c, dia: 1 };
};
