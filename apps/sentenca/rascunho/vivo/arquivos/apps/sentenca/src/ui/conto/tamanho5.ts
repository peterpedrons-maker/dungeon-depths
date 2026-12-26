// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» · 6, 7 e 8: a gente da praça passa por trás dele, e a da trança, com a manta dele nos braços, não o conhece; a luz fica vazia, até que uma
// bota pousa nela; e alguém alto, de fora, toca-lhe no ombro.
import { hash } from '../../scene/chalkdraw';
import { PAREDE5 } from '../../story/c6contador';
import { DA_TRANCA } from './baldes';
import { FILA } from './baldes4';
import type { Corpo } from './gente';
import { giz, gola, pedacos, simula, TIRAS } from './manto';
import { barriga, DONA, ELE, livroA } from './perguntar4';
import { baque } from './perguntar';
import { comNosBracos, corpoDe, COMPR, DE_LADO, despido, escrevente, golaEm, junta1, OS_CINCO, poe, vestido } from './escrivaes';
import { aoLongo, atras5, desviaJuntas, grande5, LETRAS, naParede, pagina, pedaco, ponta5, umaFrase } from './parede5';
import { cam, em, lajes, leva, pedra, umaVez, type Cam } from './tamanho';
import { ar, coluna, ESC2, GY, lugar, luzB, LUZ, passada, poca, TEXTO4 } from './tamanho4';
import { camada, cl, de, figura, mistura, mix, roda, suave, type P2, type Pose, type Roupa, type VBalao, type VCena, type VGrupo, type VItem } from './vivo';

const Q2 = OS_CINCO[1];
const Q3 = OS_CINCO[2];
const chao5 = (x0: number, x1: number, lx: number) => lajes(x0, x1, 48, 68, 40, (x, y) => cl(1.1 - 0.95 * Math.hypot((x - lx) / 30, (y - 55) / 9)));

// ══ 6 · A MANTA ══ ele, de costas, na ponta dos pés; passam por trás dele, da luz para o escuro. Ela para; vê um capuz. A mão dele que não escreve abre-se, a um palmo da manta
export const T6 = { para: 3.6, abre: 3.95, aberta: 4.6, puxa: 4.95, segue: 5.35 };
const X6 = 42;
const TEXTO6 = pagina(1, -40, [32.8, 33.6, 31.5, 33], [9.2, 14.1, 19.6, 24.5], 46, { ult: 0 });
const JA6 = umaFrase(PAREDE5[1][0], 47.6, 9.2, 46, LETRAS[1]);
const NOVA6 = aoLongo(umaFrase(PAREDE5[1][1], 48.8, 14.1, 46, LETRAS[1]), -0.6, 8.4);
const luz6 = (x: number, y: number) => cl(0.92 - 0.72 * Math.hypot((x - 2) / 72, (y - 26) / 50));
const corpo6a = (t: number, mao: P2, livre: P2, aberta: boolean) => corpoDe(Q2, 0, 0, { le: [-5, -3], ld: [5, 3], be: [0, 0], bd: [0, 0], inc: 1.6 + 0.8 * Math.sin(t * 2.1), cab: 1.5 }, { rosto: 2, yaw: 180, pontas: 0.75 + 0.25 * Math.sin(t * 2.3), aberta, pegaE: [...livre, 1], pegaD: [...mao, -1] });
// (só a mão livre é que se abre: a outra tem o giz)
const corpo6 = (t: number, mao: P2, livre: P2): Corpo => { const a = corpo6a(t, mao, livre, true); const f = corpo6a(t, mao, livre, false).ps.filter((q) => q.la === -1); let k = 0; return { ...a, ps: a.ps.map((q) => (q.la === -1 ? f[k++] ?? q : q)) }; };
const gola6 = (t: number) => em(t, () => ({ ...golaEm(Q2, corpo6(t, [8, -34], [-9, -20]), 180, 1.6 + 0.8 * Math.sin(t * 2.1)), falta: 0.9 }));
export const pano6 = simula({ pecas: [{ n: TIRAS, L: Array(TIRAS).fill(COMPR), barra: 2, roda: 1.3 }], T: 7.6, antes: 1.2, ancora: (t) => [gola(gola6(Math.max(0, t))).p], chao: () => 0.3, sopra: (t, x, y) => 46 * Math.sin(t * 1.9 + x * 0.14 + y * 0.05) });
// a manta, dobrada ao meio por cima dos dois antebraços: riscas largas, franjas. (x, y) = o meio da dobra
export const mantaDobrada = (x: number, y: number, h: number, bal: number): VItem[] => {
  const o: VItem[] = [];
  const aba = (x0: number, x1: number, l: number, f0: number, k: number) => {
    const n = 8;
    const p = (u: number, v: number) => [x + (mix(x0, x1, u) + bal * v * v + 0.012 * v * Math.sin(u * 8 + f0)) * h, y + (0.022 * Math.abs(u - 0.5) * 2 * (1 - v) + (l + 0.014 * Math.sin(u * 7 + f0)) * v) * h];
    const f = [...Array.from({ length: n + 1 }, (_, i) => p(i / n, 0)), ...Array.from({ length: n + 1 }, (_, i) => p(1 - i / n, 1))];
    const m = [x + ((x0 + x1) / 2) * h, y + (l / 2) * h];
    o.push({ f: f.map(([a, b]) => [a + Math.sign(a - m[0]) * 0.012 * h, b + Math.sign(b - m[1]) * 0.012 * h]), k: 0 }, { f, k, t: 2 });
    for (const u of [0.2, 0.42, 0.64, 0.86]) o.push({ p: [0.04, 0.35, 0.7, 0.98].map((v) => p(u, v)), apaga: true, e: 0.016 * h });
    for (let i = 0; i <= n; i++) { const a = p(i / n, 1); o.push({ p: [a, [a[0] + 0.004 * h, a[1] + 0.026 * h]], fino: true, t: 1 }); }
  };
  aba(-0.06, 0.12, 0.15, 2, 0.8);
  aba(-0.1, 0.09, 0.215, 0, 0.97);
  return o;
};
// quem vai mais para o escuro, menos se vê
const claro = (x: number) => (x < 44 ? undefined : x < 62 ? 1 : x < 76 ? 0 : x < 92 ? 5 : 4);
interface Passa { t0: number; v: number; y: number; h: number; r: Roupa; q: 'barriga' | 'livro' | '' }
const PASSAM: Passa[] = [
  { t0: -0.9, v: 25, y: 62.4, h: 48, r: ELE, q: 'barriga' },
  { t0: 0.35, v: 24, y: 61.6, h: 45.5, r: DONA, q: 'livro' },
  { t0: 1.0, v: 27, y: 63.4, h: 47.5, r: FILA[6], q: '' },
];
const fundo6 = umaVez((): VItem[] => [...pedra(-50, 130, -14, 48, 10.4, 31, luz6, desviaJuntas(pedaco([TEXTO6, JA6, NOVA6]))), ...chao5(-50, 130, -18)]);
export const aManta = (t: number, passo: number): VCena => {
  const u = de(t, 2.6, 5.2);
  const C: Cam = { z: mix(0.98, 1.2, u), x: mix(45, 34, u), y: mix(28.4, 30.6, u) };
  const M = ponta5(NOVA6, t);
  const X = X6 + 0.42 * (atras5(NOVA6, t) - 55);
  // ── ele ── a mão livre: caída; ao senti-la, abre-se para trás, devagar, e fica
  const ab = de(t, T6.abre, T6.aberta);
  const tr = 0.18 * Math.sin(t * 37) * ab;
  const livre: P2 = [mix(-8.8, -15.4, ab) + tr, mix(-20.5, -24.6, ab) - 0.5 * de(t, T6.puxa, T6.puxa + 0.3) * (1 - de(t, 5.6, 6.6))];
  const mao: P2 = [M[0] - X - 1.6, M[1] - GY + 1.8];
  const c = corpo6(t, mao, livre);
  const ele = poe(C, X, GY, { i: vestido(Q2, c, pano6(t)[0], gola6(t), { yaw: 180, t }), treme: 0.1 });
  // ── os que passam ──
  const g: VGrupo[] = [];
  for (const p of PASSAM) {
    const d = p.v * (t - p.t0);
    const x = -26 + d;
    if (x > 116 || x < -24) continue;
    const ps = passada(d, p.h, 1);
    const i: VItem[] = [{ f: roda(x + 3, p.y + 0.3, 0.2 * p.h, 14, 1.3), k: 0.55, x: true }];
    if (p.q === 'barriga') i.push(...comNosBracos(pedacos(x, p.y, p.h, ps, { ...p.r, ...DE_LADO, ri: 0.5, cotovelo: true, pegaE: [x + 0.12 * p.h, p.y - 0.405 * p.h, -1], pegaD: [x + 0.15 * p.h, p.y - 0.42 * p.h, -1] }), p.h, barriga(x + 0.045 * p.h, p.y, p.h * 0.82, -0.13, 3 + 2 * Math.sin(d * 0.3))));
    else if (p.q === 'livro') { const m: P2 = [x + 0.2 * p.h, p.y - 0.62 * p.h]; i.push(...comNosBracos(pedacos(x, p.y, p.h, { ...ps, cab: 12, inc: 4 }, { ...p.r, ...DE_LADO, cotovelo: true, pegaE: [m[0] - 0.4, m[1] + 1.9, -1], pegaD: [m[0] + 1.4, m[1] + 2.1, -1] }), p.h, livroA(m[0] + 0.6, m[1] - 0.4, 0.085 * p.h, 1))); }
    else i.push(...figura(x, p.y, p.h, { ...ps, cab: 3 }, { ...p.r, ...DE_LADO }));
    const k = claro(x);
    g.push(cam(C, { i, treme: 0.12, ...(k === undefined ? {} : { t: k }) }));
  }
  // ── a da trança ──
  const h = 44.5;
  const y = 61;
  const s0 = cl((t - 1.35) / (T6.para - 1.35));
  const s1 = Math.max(0, t - T6.segue);
  const xp = 13.6;
  const x = mix(-30, xp, 1 - (1 - s0) ** 1.35) + 41 * (s1 * s1) / (s1 + 0.42);
  const anda = Math.max(1 - de(t, T6.para - 0.45, T6.para), de(t, T6.segue, T6.segue + 0.25));
  const puxa = de(t, T6.puxa, T6.puxa + 0.28);
  const ve = de(t, T6.para, T6.para + 0.3) * (1 - de(t, T6.segue, T6.segue + 0.3));
  let p: Pose = mistura({ le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: -1.5 * ve - 5 * puxa * (1 - de(t, T6.segue, T6.segue + 0.4)), cab: -7 * ve }, passada(x + 40, h, 1), anda);
  p = { ...p, inc: (p.inc ?? 0) };
  const mz: P2 = [x + mix(0.205, 0.105, puxa) * h, y - mix(0.53, 0.575, puxa) * h];
  const r: Roupa = { ...DA_TRANCA, ...DE_LADO, serio: true, cotovelo: true, pasmo: 0.25 * ve * (1 - puxa), pegaE: [mz[0] + 1, mz[1] + 0.2, -1], pegaD: [mz[0] + 3.2, mz[1] - 0.2, -1] };
  const ela: VItem[] = x > 112 ? [] : [{ f: roda(x + 3, y + 0.3, 0.2 * h, 14, 1.3), k: 0.55, x: true }, ...comNosBracos(pedacos(x, y, h, p, r), h, mantaDobrada(mz[0], mz[1] - 0.4, h, -0.02 * anda + 0.012 * Math.sin(t * 7) * anda))];
  const k = claro(x);
  const gela = cam(C, { i: ela, treme: 0.1, ...(k === undefined ? {} : { t: k }) });
  return { g: [
    { i: [], pix: camada('t5-6', passo < 32 ? -1 : passo > 62 ? -2 : passo, () => [cam(C, { i: fundo6(), ferve: 0 }), { i: [], pix: naParede([TEXTO6, JA6], C, 0, (a, b) => 0.82 * luz6(a, b)) }]) },
    { i: [], pix: naParede([NOVA6], C, t, () => 0.86) },
    cam(C, { i: [{ f: roda(X + 4, GY + 0.6, 11, 18, 1.5), k: 0.7, x: true }], ferve: 0 }),
    ele,
    cam(C, { i: giz([M[0] - 1.2, M[1] + 1.1], M, 0.72), ferve: 0 }),
    ...g.sort(() => 0), gela,
  ] };
};

// ══ 7 · A LUZ VAZIA ══ um balão sobe; ninguém. Outro; ninguém. E uma bota
export const T7 = { b1: 0.2, b2: 1.1, voa: 0.98, po: 3.25, bota: 4.0, outra: 4.45 };
const X7 = 134;
const TEXTO7 = pagina(1, 88, [124, 121, 123, 122], [9.2, 14.1, 19.6, 24.5], 46, { ult: 2 });
const VOCE7 = grande5(1, 76.5, 13.6, 3.9);
const NOVA7 = aoLongo(umaFrase(PAREDE5[1][3], 129.5, 14.1, 46, LETRAS[1]), -3, 6);
const NIVEL7 = pedaco([TEXTO4, VOCE7, TEXTO7, NOVA7]);
export const aLuzVazia = (t: number): VCena => {
  const C: Cam = { z: 0.7, x: 71.5, y: 11.8 };
  const b: VBalao[] = [];
  let tapa = 0;
  for (const t0 of [T7.b1, T7.b2]) {
    const u = cl((t - t0) / T7.voa);
    if (t < t0 - 0.12 || u >= 1) continue;
    const w: P2 = [mix(X7 + 8, LUZ.x, suave(cl(u * 1.3))), mix(4, -47, u * u * (2 - u)) - 6 * Math.sin(Math.PI * cl(u * 1.3))];
    const [bx, by] = leva(C, w);
    b.push({ w: ['voce'], x: bx, y: by, tx: bx, ty: by + 4, s: mix(0.85, 0.5, u ** 2), k: cl((t - t0 + 0.12) / 0.16), livre: true, fio: [[bx, by + 2], [bx + 1.2 * (1 - u), by + 3.6]] });
    tapa = Math.max(tapa, Math.sin(Math.PI * cl((u - 0.8) / 0.2)));
  }
  const k = 1 - 0.45 * tapa;
  const kk = Math.round(k * 6) / 6;
  const M = ponta5(NOVA7, t);
  const X = atras5(NOVA7, t) - 13.2;
  // ── quem chega: o pó cai, e a primeira coisa que há é uma bota
  const po: VItem[] = Array.from({ length: 90 }, (_, n): VItem | null => { const q = t - T7.po - 1.5 * hash(n, 21); if (q < 0) return null; const y = LUZ.furo + 24 * q + 80 * q * q; if (y > GY - 1) return null; return { dot: [LUZ.x + 7 * (2 * hash(n, 22) - 1) * cl((y + 54) / 90, 0.2, 1), y, 0.2 + 0.2 * hash(n, 23)], t: n % 4 ? 3 : 1 }; }).filter((q): q is VItem => !!q);
  const cai = (t0: number) => 9 * (1 - cl((t - t0 + 0.16) / 0.16)) ** 1 ;
  const c = corpoDe(Q3, 0, 0, { le: [-6 - 12 * (t < T7.outra ? 1 - de(t, T7.outra - 0.25, T7.outra) : 0), -4 - 30 * (1 - de(t, T7.outra - 0.25, T7.outra))], ld: [7, 3], be: [-6, 4], bd: [8, 10], inc: 2, cab: 0 }, { ...DE_LADO, semPiscar: true });
  const pe = 25 + (GY - C.y) * C.z;
  const bota = poe(C, LUZ.x, GY - cai(T7.bota), { i: despido(Q3, c), treme: 0.1 });
  return { b, g: [
    { i: [], pix: camada('t5-7', Math.round(kk * 6), () => [cam(C, { i: [...lugar(0.42, kk, -30, 165, NIVEL7), ...poca(kk)], ferve: 0 }), { i: [], pix: naParede([TEXTO4, VOCE7, TEXTO7], C, 2, (a, q) => 0.2 + 1.0 * luzB(0.5)(a, q)) }]) },
    { i: [], pix: naParede([NOVA7], C, t, () => 0.5) },
    cam(C, { i: [...coluna(k), ...ar(t, 40), ...po, { f: roda(X + 5, GY + 0.4, 11, 18, 1.5), k: 0.7, x: true }], ferve: 0 }),
    ...(t > T7.bota - 0.16 ? [cam(C, { i: [{ f: roda(LUZ.x + 2, GY + 0.5, 7, 16, 1.3), k: 0.6, x: true }], ferve: 0 }), { i: [], pix: junta1([bota], t, { t0: T7.bota - 0.8, dura: 3.7, pe, alt: Q3.h * C.z }) } as VGrupo, cam(C, { i: [...baque(LUZ.x + 5, GY, t - T7.bota, 1.7, 0.7), ...baque(LUZ.x - 3, GY, t - T7.outra, 1.7, 0.7)], ferve: 0 })] : []),
    poe(C, X, GY, { i: ESC2.desenha(t + 1.2, [M[0] - X - 2.2, M[1] - GY + 1.4]), treme: 0.1, t: 2 }),
  ] };
};

// ══ 8 · TOCA-LHE NO OMBRO ══ quatro passadas; a cabeça quase não cabe; olha o capuz de cima; espera, por educação; um dedo, duas vezes
export const T8 = { passos: [0.42, 0.9, 1.38, 1.86], sobe: 2.95, toque: [3.6, 3.95] };
const X8 = 73;
const NOVA8 = aoLongo(umaFrase(PAREDE5[1][3], 82.4, 14.1, 46, LETRAS[1]), -2.2, T8.toque[1]);
const TEXTO8 = pagina(1, -40, [80, 78.2, 60, 58], [9.2, 14.1, 19.6, 24.5], 46, { ult: 2, quantas: [6, 6, 5, 5] });
const luz8 = (x: number, y: number) => cl(0.88 - 0.62 * Math.hypot((x - 34) / 74, (y - 18) / 50));
export const tocaLhe = (t: number, passo: number): VCena => {
  const u = de(t, 2.0, 4.2);
  const C: Cam = { z: mix(0.98, 1.16, u), x: mix(56, 66, u), y: mix(25.6, 21.8, u) };
  const M = ponta5(NOVA8, t);
  const X = X8 + 0.75 * (atras5(NOVA8, t) - NOVA8.x0) - 1;
  const sac = [0, 1].reduce((a, k) => a + Math.max(0, Math.sin(Math.PI * cl((t - T8.toque[k]) / 0.22))), 0); // (cada toque mexe-o um nada)
  const cala = t > T8.toque[1] ? 1 : 0;
  // ── o alto: quatro passadas, o peso todo em cada uma
  const w = cl(t / 1.95);
  const alvo = X - 21.5;
  const x = mix(alvo - 62, alvo, 1 - (1 - w) ** 1.25) + 0.7 * Math.sin(t * 1.1) * de(t, 2.1, 2.6);
  const an = 1 - de(t, 1.62, 1.98);
  const d = 62 * (1 - (1 - w) ** 1.25);
  const olha = de(t, 1.7, 2.2);
  const muda = Math.sin(Math.PI * de(t, 2.35, 3.0)); // (muda o peso de uma perna para a outra: ainda não acabou)
  let p: Pose = mistura({ le: [-4 - 5 * muda, -3], ld: [5, 3 + 6 * muda], be: [0, 0], bd: [0, 0], inc: 3 + 2.5 * muda, cab: 0 }, { ...passada(d - 62 + 0.0, Q3.h, 1), inc: 5 }, an);
  const est = de(t, T8.sobe, 3.45) * (1 - 0.35 * de(t, 4.2, 4.7));
  p = { ...p, inc: (p.inc ?? 0) + 7 * est, cab: (p.cab ?? 0) + 17 * olha - 3 * muda };
  const sy = GY - 0.775 * Q3.h;
  const om: P2 = [X - 4.6, GY - 35.4]; // (o ombro do outro)
  const bate = T8.toque.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((t - q + 0.11) / 0.22))), 0);
  const sw = Math.sin((d / (0.36 * Q3.h)) * (Math.PI / 2));
  const cE: P2 = [mix(x + 2 - 9 * sw * an, x + 4, olha * 0.4), sy + 25.5 + 1.5 * Math.abs(sw) * an];
  const mE: P2 = [mix(cE[0], om[0] - 3.4 + 1.9 * bate, est), mix(cE[1], om[1] - 4.6 + 2.6 * bate, est) - 5 * Math.sin(Math.PI * est) * (1 - est)];
  const c = corpoDe(Q3, x, GY, p, { ...DE_LADO, cotovelo: true, pegaE: [...mE, est > 0.15 ? -1 : 1], pegaD: [x + 2 + 9 * sw * an - 2 * est, sy + 25.5, 1], dedoE: est > 0.35, pasmo: 0 });
  const po = T8.passos.flatMap((q, k) => baque(alvo - 62 * (1 - q / 1.95) ** 1.25 + 9, GY, t - q, 1.1, 0.35 * (k < 4 ? 1 : 0)));
  return { g: [
    { i: [], pix: camada('t5-8', t < 1.95 ? -1 : t > 4.25 ? -2 : passo, () => [cam(C, { i: [...pedra(-40, 140, -24.8, 48, 10.4, 33, luz8, desviaJuntas(pedaco([TEXTO8, NOVA8]))), ...chao5(-40, 140, -30)], ferve: 0 }), { i: [], pix: naParede([TEXTO8], C, 0, (a, b) => 1.15 * luz8(a, b)) }]) },
    { i: [], pix: naParede([NOVA8], C, t, () => 0.95) },
    cam(C, { i: [{ f: roda(X + 5, GY + 0.4, 11, 18, 1.5), k: 0.75, x: true }, { f: roda(x + 5, GY + 0.5, 12, 18, 1.6), k: 0.75, x: true }, ...po], ferve: 0 }),
    poe(C, X + 0.5 * sac, GY, { i: ESC2.desenha(cala ? Math.min(t, T8.toque[1] + 0.35) : t, [M[0] - X - 2.2, M[1] - GY + 1.4]), treme: 0.1 }),
    cam(C, { i: giz([M[0] - 1.8, M[1] + 1], M, 0.72), ferve: 0 }),
    cam(C, { i: despido(Q3, c), treme: 0.1 }),
  ] };
};
export { escrevente };
