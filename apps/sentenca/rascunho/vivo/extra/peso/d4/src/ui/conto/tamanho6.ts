// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» · 10, 11, 12 e 13: livre, e de pontinhos; a pequena, a quem sobra pano; o largo, a quem falta; e a parede inteira, cinco letras, uma só mão.
import { PAREDE5 } from '../../story/c6contador';
import { chapa, type Corpo } from './gente';
import { giz, gola, guarda, simula, TIRAS } from './manto';
import { baque } from './perguntar';
import { bancoComprido, braseiro, COMPR, corpoDe, DE_LADO, despido, golaEm, OS_CINCO, panoSolto, passaOManto, peneira, poe, pontinhos, sentado, vestido } from './escrivaes';
import { aoLongo, atras5, desviaJuntas, grande5, LETRAS, naParede, pagina, pedaco, ponta5, umaFrase, type Texto5 } from './parede5';
import { banco, cam, em, lajes, pedra, umaVez, type Cam } from './tamanho';
import { mao } from './tamanho3';
import { GY, passada } from './tamanho4';
import { camada, cl, de, mistura, mix, roda, suave, type P2, type Pose, type VCena, type VGrupo, type VItem } from './vivo';

const [, Q2, Q3, Q4, Q5] = OS_CINCO;
const chao6 = (x0: number, x1: number, lx: number, k = 1) => lajes(x0, x1, 48, 68, 40, (x, y) => k * cl(0.75 - 0.75 * Math.hypot((x - lx) / 60, (y - 55) / 12)));

// ══ 10 · LIVRE ══ a mão obedece; ri; salta; tem frio; e o contorno dele vira pontinhos
export const T10 = { abre: [0.25, 0.62], ri: 0.85, salta: 1.12, pousa: 1.62, frio: 1.95, ponto: 2.35, palma: 2.95, olha: 3.4, anda: 3.8, senta: 4.6, sentou: 5.0 };
export const BC = { x0: 88, x1: 158, y: 42.6, h: 12.4 }; // (o banco comprido; o braseiro, na ponta)
export const BR = { x: 173, y: 41.5, h: 13.5, r: 8 };
const LUG = [0, 147, 119, 97]; // (onde se senta cada um)
const X10 = 105;
const luz10 = (x: number, y: number) => cl(0.62 - 0.5 * Math.hypot((x - 92) / 84, (y - 18) / 48));
export const livre = (t: number, passo: number): VCena => {
  const u = de(t, 2.2, 4.7);
  const C: Cam = { z: mix(1.09, 1.0, u), x: mix(X10 + 7, 140, u), y: mix(27, 27.8, u) };
  const sy = GY - 0.775 * 46;
  const abre = Math.max(0, Math.sin(Math.PI * cl((t - T10.abre[0]) / 0.3))) + Math.max(0, Math.sin(Math.PI * cl((t - T10.abre[1]) / 0.3)));
  const ri = de(t, T10.ri, T10.ri + 0.18) * (1 - de(t, 1.8, 2.1));
  // o salto: agacha, sobe, cai, amortece
  const ag = Math.max(Math.sin(Math.PI * cl((t - T10.ri - 0.05) / 0.27)), 0.8 * Math.sin(Math.PI * cl((t - T10.pousa) / 0.26)));
  const ar = cl((t - T10.salta) / (T10.pousa - T10.salta));
  const pulo = 4 * ar * (1 - ar) * 5.6;
  const frio = de(t, T10.frio, T10.frio + 0.3) * (1 - de(t, T10.palma - 0.05, T10.palma + 0.3));
  const pal = de(t, T10.palma, T10.olha) * (1 - de(t, T10.anda - 0.15, T10.anda + 0.15));
  const vira = de(t, T10.palma - 0.1, T10.palma + 0.2); // (de frente para nós; depois para a luz; depois para o banco)
  const volta = de(t, T10.anda - 0.1, T10.anda + 0.12);
  const an = de(t, T10.anda, T10.anda + 0.15) * (1 - de(t, T10.senta - 0.12, T10.senta + 0.05));
  const x = mix(X10, LUG[1], suave(cl((t - T10.anda) / (T10.senta - T10.anda))));
  const se = de(t, T10.senta, T10.sentou);
  const yaw = mix(mix(0, -82, vira), 90, volta);
  const lado = yaw < -45 ? -1 : yaw > 45 ? 1 : 0;
  const tr = 0.25 * Math.sin(t * 42) * frio;
  let c: Corpo;
  if (volta > 0.5 && t > T10.senta) c = sentado(1, x, BC.y - 1.2, GY, t, [mix(x + 6, BR.x - 8, de(t, T10.sentou - 0.1, 5.35)), mix(GY - 24, BR.y - 6, de(t, T10.sentou - 0.1, 5.35))], se);
  else {
    let p: Pose = mistura({ le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 1.5 * Math.sin(t * 1.5), cab: 6 * (1 - ri) * (1 - de(t, 1.7, 1.9)) }, { le: [-26, 26], ld: [26, -26], be: [0, 0], bd: [0, 0], inc: 0, cab: 0 }, 0.85 * ag);
    p = mistura(p, { le: [-20, 16], ld: [22, -10], be: [0, 0], bd: [0, 0], inc: 3, cab: -4 }, Math.sin(Math.PI * ar) ** 0.6);
    p = mistura(p, passada(x - X10, 46, 1), an);
    p.cab = (p.cab ?? 0) + 7 * pal;
    const y0 = sy - pulo + 5 * ag;
    // (a mão direita, a que escrevia: diante dele, a abrir e a fechar; no salto as duas vão ao alto; depois abraça-se; depois a palma contra a luz)
    const alto = de(t, T10.salta - 0.06, T10.salta + 0.14) * (1 - de(t, T10.pousa - 0.02, T10.pousa + 0.25));
    const junto = (a: P2, b: P2, k: number): P2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    let mD = junto([x + 9.4, y0 + 1.6], [x + 9.5, y0 - 12], alto);
    let mE = junto([x - 8.4, y0 + 15], [x - 9.5, y0 - 12], alto);
    mD = junto(mD, [x + 8.4, y0 + 14], de(t, T10.pousa + 0.05, T10.pousa + 0.3) * (1 - alto));
    mD = junto(mD, [x - 5.4 + tr, y0 + 6.2], frio);
    mE = junto(mE, [x + 5.2 + tr, y0 + 3.6], frio);
    const c1 = de(t, T10.palma, T10.palma + 0.25);
    mE = junto(mE, [x + 1.5, y0 + 15.5], c1);
    mD = junto(junto(mD, [x - 3, y0 + 12], c1), [x - 11.4, y0 - 2.6], pal);
    if (volta > 0) { mD = junto(mD, [x + 2 + 4 * Math.sin((x - X10) / 5), y0 + 16.5], volta); mE = junto(mE, [x - 4 * Math.sin((x - X10) / 5), y0 + 16.5], volta); }
    c = corpoDe(Q2, x, GY - pulo, p, { rosto: lado as 0 | 1 | -1, yaw, ombros: mix(1, 0.66, cl(Math.abs(yaw) / 90)), ri, sobe: -0.5 * (1 - ri) * (1 - de(t, 1.8, 2)), olhar: t < T10.ri ? [0.7, 0.5] : undefined, pasmo: 0.35 * pal, semPiscar: t < 1, cotovelo: lado === 0, aberta: (abre > 0.45 && t < 1) || alto > 0.3 || pal > 0.3, pegaE: [mE[0], mE[1], lado === 0 ? (frio > 0.4 ? -1 : 1) : lado > 0 ? 1 : 1], pegaD: [mD[0], mD[1], lado === 0 ? (frio > 0.4 ? 1 : alto > 0.4 || t > T10.pousa ? -1 : -1) : lado < 0 ? 1 : 1] });
  }
  // ── os pontinhos: dos pés para cima; a mão, antes da cabeça
  const vir = (Y: number) => { const a = cl((GY - Y) / 46); return cl((t - T10.ponto - 0.95 * a) / 0.55); };
  const pt = t > T10.ponto ? pontinhos(c, 46, (_, Y) => vir(Y), 1, t) : [];
  const corpoG = cam(C, { i: despido(Q2, c), treme: 0.1 });
  const g: VGrupo[] = [
    { i: [], pix: camada('t5-10', t > 2.15 && t < 4.75 ? passo : t < 3 ? -1 : -2, () => [cam(C, { i: [...pedra(40, 230, -14, 48, 10.4, 51, luz10), ...chao6(40, 230, 90)], ferve: 0 })]) },
    cam(C, { i: [...bancoComprido(BC.x0, BC.x1, BC.y, BC.h), ...braseiro(BR.x, BR.y, BR.h, BR.r), ...(t < 3.8 ? [{ f: roda(x + 3, GY + 0.4, (10 - pulo * 0.5) * 1, 16, 1.4), k: 0.6 * (1 - vir(GY - 20)), x: true } as VItem] : []), ...baque(x, GY, t - T10.pousa, 1.5, 0.6)], ferve: 0 }),
  ];
  if (t <= T10.ponto) g.push(corpoG);
  else if (vir(GY - 47) < 1) g.push({ i: [], pix: peneira([corpoG], (_, Y, h) => h < 1.02 * vir(C.y + (Y - 25) / C.z)) });
  if (pt.length) {
    // (o clarão pequeno, entre os dedos)
    const m = c.bD[2];
    const cl0 = pal > 0.2 ? [{ f: roda(m[0] - 1.6, m[1] - 2, 5.4 * pal, 14), k: 0.2 * pal, t: 5, v: true } as VItem, { f: roda(m[0] - 1.6, m[1] - 2, 2.7 * pal, 12), k: 0.28 * pal, t: 1, v: true } as VItem] : [];
    g.push(cam(C, { i: [...cl0, ...pt], ferve: 0 }));
  }
  return { g };
};
// os que já lá estão, de pontinhos, de mãos para o braseiro apagado
const osDoBanco = (ns: number[], t: number): VItem[] => ns.flatMap((n) => pontinhos(sentado(n, LUG[n], BC.y - 1.2, GY, t, n === 2 ? [LUG[2] + 13, BC.y - 17] : [BR.x, BR.y - 6]), OS_CINCO[n].h, () => 1, 1, t));

// ══ 11 · SOBRA PANO ══ o alto, dobrado; uma mulher muito pequena; não lhe chega ao ombro: salta, e puxa-lhe a barra
export const T11 = { chega: 1.35, salta: 1.68, cai: 2.08, puxa: [2.42, 2.66], cala: 2.7, da: 3.05, sai: [3.22, 3.5] as [number, number], veste: [3.7, 3.95] as [number, number], capuz: 4.15, anda: 4.1, banco: 4.72, cima: 4.98, risca: 5.12 };
const B11: P2 = [66.5, 42.6];
const TEXTO11 = pagina(2, -60, [27.5, 19, 24, 22], [9.1, 14.15, 19.55, 24.65], 46, { ult: 1 });
const NOVA11 = aoLongo(umaFrase(PAREDE5[2][2], 40.5, 14.15, 46, LETRAS[2]), -1.6, T11.cala);
const VOCE11 = grande5(3, 78.6, 20.4, 2.1);
const kv11 = (t: number) => cl((t - T11.risca) / 2.3);
const luz11 = (x: number, y: number) => cl(0.78 - 0.6 * Math.hypot((x - 20) / 78, (y - 24) / 50));
const x3 = (t: number) => Math.min(atras5(NOVA11, Math.min(t, T11.cala)) - 21.5, 60) ;
const alto11 = guarda((t: number): Corpo => {
  const s = de(t, T11.da + 0.05, 3.7); // (endireita-se)
  const x = x3(t) + 58 * Math.max(0, t - 3.95) ** 1.35;
  const an = de(t, 3.9, 4.15);
  const M = ponta5(NOVA11, Math.min(t, T11.cala));
  let p: Pose = mistura({ le: [16, -20], ld: [30, -10], be: [0, 0], bd: [0, 0], inc: 33 + 1.2 * Math.sin(t * 1.7), cab: -15 }, { le: [-4, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 2, cab: 3 }, s);
  p = mistura(p, passada(x - x3(t), Q3.h, 1), an);
  const sai = de(t, T11.cala + 0.08, T11.da);
  const rec = de(t, 3.2, 3.6);
  const w: P2 = [M[0] - 2.4, M[1] + 1.6];
  const m: P2 = [mix(mix(w[0], x - 9.5, sai), x + 1.5, rec), mix(mix(w[1], GY - 21.5, sai), GY - 24, rec)];
  return corpoDe(Q3, x, GY, p, { ...DE_LADO, yaw: mix(90, -70, de(t, T11.cala, 2.98) * (1 - de(t, 3.75, 3.95))), pegaE: [...m, t > T11.cala + 0.2 ? 1 : -1], pegaD: [x + 13 - 12 * s, GY - 27, 1] });
});
const inc3 = (t: number) => mix(33 + 1.2 * Math.sin(t * 1.7), 2, de(t, T11.da + 0.05, 3.7));
const pequena11 = guarda((t: number): Corpo => {
  const h = Q4.h;
  const ent = 1 - (1 - cl((t + 0.25) / (T11.chega + 0.25))) ** 1.3;
  const X = x3(T11.cala) - 14;
  let x = mix(-32, X, ent);
  const vai = suave(cl((t - T11.anda) / (T11.banco - T11.anda)));
  x = mix(x, B11[0], vai) + 1.6 * de(t, 2.2, 2.4) * (1 - de(t, 3.2, 3.5));
  const pj = cl((t - T11.salta) / (T11.cai - T11.salta));
  const sb = cl((t - T11.banco) / (T11.cima - T11.banco));
  const y = GY - 4 * pj * (1 - pj) * 7.5 - (GY - B11[1]) * suave(sb) - 4 * sb * (1 - sb) * 5;
  const ag = Math.max(Math.sin(Math.PI * cl((t - T11.salta + 0.22) / 0.24)), 0.8 * Math.sin(Math.PI * cl((t - T11.cai) / 0.2)), Math.sin(Math.PI * cl((t - T11.banco + 0.16) / 0.2)));
  const an = Math.max(1 - de(t, T11.chega - 0.2, T11.chega), de(t, T11.anda, T11.anda + 0.12) * (1 - de(t, T11.banco - 0.1, T11.banco)));
  const olha = de(t, 1.2, 1.5) * (1 - de(t, 3.4, 3.7));
  const pu = T11.puxa.reduce((a, q) => a + Math.sin(Math.PI * cl((t - q) / 0.2)), 0);
  let p: Pose = mistura({ le: [-4, -3], ld: [5, 3], be: [0, 0], bd: [0, 0], inc: 2 - 8 * pu, cab: -20 * olha - 5 * de(t, 5, 5.2) }, { le: [30, -42], ld: [44, -34], be: [0, 0], bd: [0, 0], inc: 14, cab: -20 }, 0.7 * ag);
  p = mistura(p, { ...passada(vai > 0 ? x - X : x + 60, h, 1), cab: vai > 0 ? 4 : -8 }, an);
  const sy = y - 0.775 * h;
  const v = ponta5(VOCE11, kv11(t));
  // a mão de cá: ao alto no salto; à barra do manto; ao giz; à parede
  let m: P2 = [x + 2.5, sy + 9];
  const j = (b: P2, k: number) => { m = [mix(m[0], b[0], k), mix(m[1], b[1], k)]; };
  j([x + 5.5, sy - 8.4], de(t, T11.salta - 0.1, T11.salta + 0.1) * (1 - de(t, T11.cai, T11.cai + 0.16)));
  j([x + 8.6 - 2.4 * pu, sy + 4.5 + 1.8 * pu], de(t, 2.2, 2.4) * (1 - de(t, 2.86, 2.95)));
  j([x3(t) - 11.4, GY - 20.6], de(t, 2.86, T11.da));
  j([x + 4, sy + 8], de(t, 3.2, 3.5));
  j([v[0] - 1.9, v[1] + 1.2], de(t, T11.cima - 0.05, T11.risca));
  return corpoDe(Q4, x, y, p, { ...DE_LADO, pasmo: 0.3 * olha, pegaE: [...m, -1], pegaD: [x + 1.4, sy + 9.6, 1] });
});
const inc4 = () => 3;
export const TROCA11 = passaOManto({ qa: Q3, qb: Q4, A: alto11, B: pequena11, ia: inc3, ib: inc4, yb: 90, sai: T11.sai, veste: T11.veste, alto: 9, T: 6.1, chao: (t) => (t > T11.banco + 0.12 ? mix(GY + 0.3, B11[1] + 5.5, de(t, T11.banco + 0.12, T11.cima + 0.1)) : GY + 0.3) });
// a trouxa dela: um pano atado, cheio
const trouxa = (x: number, y: number, s: number): VItem[] => { const f = chapa([[x - 1.1 * s, y - 0.2 * s], [x - 0.75 * s, y - 1.0 * s], [x - 0.12 * s, y - 1.28 * s], [x + 0.55 * s, y - 1.1 * s], [x + 1.1 * s, y - 0.35 * s], [x + 0.75 * s, y], [x - 0.8 * s, y]], 2); const n = chapa([[x - 0.1 * s, y - 1.2 * s], [x - 0.75 * s, y - 1.85 * s], [x - 0.1 * s, y - 1.55 * s], [x + 0.45 * s, y - 1.95 * s], [x + 0.18 * s, y - 1.2 * s]], 1); return [{ f: n(0.35), k: 0 }, { f: n(0), k: 0.85, t: 2 }, { f: f(0.4), k: 0 }, { f: f(0.12), k: 0.96, t: 3 }, { f: f(-0.2), k: 0 }, { f: f(-0.2), k: 0.6, t: 1 }, { p: [[x - 0.1 * s, y - 1.15 * s], [x - 0.5 * s, y - 0.6 * s], [x - 0.6 * s, y - 0.15 * s]], c: true, apaga: true, fino: true }, { p: [[x + 0.1 * s, y - 1.12 * s], [x + 0.35 * s, y - 0.6 * s], [x + 0.3 * s, y - 0.12 * s]], c: true, apaga: true, fino: true }, { p: [[x + 0.2 * s, y - 1.1 * s], [x + 0.75 * s, y - 0.65 * s]], c: true, apaga: true, fino: true }]; };
const fundo11 = umaVez((): VItem[] => [...pedra(-60, 160, -14, 48, 10.4, 61, luz11, desviaJuntas(pedaco([TEXTO11, NOVA11, VOCE11]))), ...chao6(-60, 160, 10)]);
export const sobraPano = (t: number, passo: number): VCena => {
  const u = de(t, 4.1, 5.3);
  const C: Cam = { z: mix(1.02, 1.2, u), x: mix(mix(22, 27, cl(t / 3)), 70, u), y: mix(26, 31.4, u) };
  const c3 = alto11(t);
  const c4 = pequena11(t);
  const T = TROCA11.pano(t)[0];
  const G = TROCA11.gola(t);
  const f = TROCA11.fase(t);
  const M = ponta5(NOVA11, Math.min(t, T11.cala));
  const g: VGrupo[] = [];
  // ── o alto ──
  if (f === 0) { const y = mix(90, -70, de(t, T11.cala, 2.98)); g.push(cam(C, { i: vestido(Q3, c3, T, G, { yaw: 90, t, cap: 1 - de(t, 3.1, 3.3), capYaw: y }), treme: 0.1 })); }
  else {
    // (sem o manto, também ele se desfaz em pontinhos, a andar para a direita)
    const vir = (Y: number) => cl((t - 3.95 - 0.5 * cl((GY - Y) / Q3.h)) / 0.4);
    if (c3.cab[0] < 150) {
      const G3 = cam(C, { i: despido(Q3, c3), treme: 0.1 });
      if (t < 3.95) g.push(G3); else { if (vir(GY - Q3.h) < 1) g.push({ i: [], pix: peneira([G3], (_, Y, h) => h < 1.02 * vir(C.y + (Y - 25) / C.z)) }); g.push(cam(C, { i: pontinhos(c3, Q3.h, (_, Y) => vir(Y), 1, t), ferve: 0 })); }
    }
  }
  // ── ela ──
  const ela: VGrupo = f === 2 ? cam(C, { i: vestido(Q4, c4, T, G, { yaw: 90, t, cap: de(t, T11.veste[1], T11.capuz), semPes: t > T11.cima + 0.12 }), treme: 0.1 }) : cam(C, { i: despido(Q4, c4), treme: 0.1 });
  const lg = t < T11.da - 0.1 ? null : cl((t - T11.da + 0.1) / 0.26);
  const tx = lg === null ? c4.bD[2][0] + 0.4 : pequena11(T11.da - 0.1).bD[2][0] + 0.4;
  const ty = lg === null ? c4.bD[2][1] + 7.4 : mix(pequena11(T11.da - 0.1).bD[2][1] + 7.4, GY + 0.8, lg * lg);
  const tr = cam(C, { i: trouxa(tx, ty, 3.9), ferve: 0 });
  const comEla = t >= T11.da;
  const w4 = c4.bE[2];
  const w3 = c3.bE[2];
  const v = ponta5(VOCE11, kv11(t));
  const gz: VItem[] = !comEla ? (t < T11.cala + 0.05 ? giz([M[0] - 1.8, M[1] + 1], M, 0.72) : giz([w3[0] - 1.2, w3[1] + 1], [w3[0] - 2.8, w3[1] + 0.4], 0.72)) : t < T11.risca ? giz([w4[0] + 0.8, w4[1] - 0.6], [w4[0] + 2.2, w4[1] - 1.6], 0.72) : giz([v[0] - 1.6, v[1] + 1], v, 0.72);
  if (f === 1) g.push(ela, cam(C, { i: gz.splice(0), ferve: 0 }), cam(C, { i: panoSolto(T), treme: 0.1 })); else g.push(ela); // (o giz, na mão dela, fica atrás do pano que passa)
  const tm = [...Array.from({ length: 7 }, (_, k) => 0.02 + k * 0.19)].map((q, k) => baque(pequena11(q).pE[2][0] + (k % 2 ? 2 : 0), GY, t - q, 0.5, 0.35)).flat();
  return { g: [
    { i: [], pix: camada('t5-11', passo > 35 && passo < 50 ? -1 : passo > 63 ? -2 : passo, () => [cam(C, { i: fundo11(), ferve: 0 }), { i: [], pix: naParede([TEXTO11], C, 0, (a, b) => 0.8 * luz11(a, b)) }]) },
    { i: [], pix: naParede([NOVA11], C, t, () => 0.78) },
    ...(t > T11.risca ? [{ i: [], pix: naParede([VOCE11], C, kv11(t), () => 0.95) } as VGrupo] : []),
    cam(C, { i: [{ f: roda(c3.pE[2][0] + 2, GY + 0.4, 11, 18, 1.4), k: 0.6 * (1 - de(t, 3.9, 4.3)), x: true }, { f: roda(c4.quad[0] + 2, GY + 0.4, 7, 16, 1.1), k: 0.6, x: true }, ...banco(B11[0], B11[1] + 0.2, 12.2, 5.2), ...tm], ferve: 0 }),
    ...(t < T11.da - 0.1 ? [tr] : []), ...g, ...(t >= T11.da - 0.1 ? [tr] : []),
    cam(C, { i: [...gz, ...baque(tx, GY, t - T11.da - 0.16, 1.6, 0.6)], ferve: 0 }),
  ] };
};

// ══ 12 · FALTA PANO ══ um homem largo; tudo mais depressa; e a câmera abre: três no banco comprido
export const T12 = { toca: [0.55, 0.8], cala: 0.8, da: 1.12, sai: [1.18, 1.42] as [number, number], veste: [1.58, 1.82] as [number, number], capuz: 2.02, parede: 2.1, abre: 2.55 };
const B12: P2 = [34, 42.6];
const TEXTO12 = pagina(3, -60, [26.4, 24.8, 26, 25.4, 24.6, 26.2], [8.4, 11.9, 15.2, 18.8, 22.2, 25.6], 46, { ult: 1 });
const NOVA12 = aoLongo(umaFrase(PAREDE5[3][2], 29.6, 15.2, 46, LETRAS[3]), -2.6, T12.cala);
const VOCE12 = grande5(4, 60.2, 18.4, 3.3);
const kv12 = (t: number) => cl((t - T12.parede) / 2.9);
const luz12 = (x: number, y: number) => cl(0.76 - 0.55 * Math.hypot((x - 14) / 82, (y - 24) / 50) + 0.2 * Math.exp(-(((x - 140) / 50) ** 2)));
const pequena12 = guarda((t: number): Corpo => {
  const h = Q4.h;
  const M = ponta5(NOVA12, Math.min(t, T12.cala));
  const sb = cl((t - 1.62) / 0.24); // (desce do banco, de um salto)
  const vai = Math.max(0, t - 1.84);
  const x = B12[0] + 7 * suave(sb) + 58 * vai ** 1.2;
  const y = mix(B12[1], GY, sb * sb) - 4 * sb * (1 - sb) * 4;
  const an = de(t, 1.84, 1.94);
  const p = mistura({ le: [-4, -3], ld: [5, 3], be: [0, 0], bd: [0, 0], inc: 3 + 1.4 * Math.sin(t * 3.1), cab: -6 }, passada(x - B12[0], h, 1), an);
  const sy = y - 0.775 * h;
  const da = de(t, T12.cala + 0.05, T12.da);
  const lar = de(t, T12.da + 0.04, 1.4);
  const w: P2 = [M[0] - 1.8, M[1] + 1.3];
  const m: P2 = [mix(mix(w[0], x - 6.6, da), x + 3, lar), mix(mix(w[1], sy + 5.4, da), sy + 9, lar)];
  return corpoDe(Q4, x, y, p, { ...DE_LADO, yaw: mix(90, -70, de(t, T12.cala, T12.cala + 0.2) * (1 - de(t, 1.6, 1.8))), pegaE: [...m, t > 0.98 ? 1 : -1], pegaD: [x + 1.4, sy + 9.6, 1] });
});
const largo12 = guarda((t: number): Corpo => {
  const h = Q5.h;
  const X = B12[0] - 21;
  const ent = 1 - (1 - cl((t + 0.7) / 1.15)) ** 1.4;
  const x = mix(-46, X, ent) + 28.5 * de(t, 1.8, 2.25);
  const an = Math.max(1 - de(t, 0.3, 0.48), Math.sin(Math.PI * de(t, 1.8, 2.25)));
  let p: Pose = { le: [-9, -6], ld: [9, 5], be: [0, 0], bd: [0, 0], inc: 2, cab: 3 };
  p = mistura(p, passada(x + 46, h, 1), an);
  const sy = GY - 0.775 * h;
  const v = ponta5(VOCE12, kv12(t));
  const q4 = pequena12(Math.min(t, 1.5));
  const j = (a: P2, b: P2, k: number): P2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  let m: P2 = [x + 4, sy + 16];
  const b1 = T12.toca.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((t - q + 0.1) / 0.2))), 0);
  m = j(m, [q4.oE[0] - 5.4 + 1.7 * b1, q4.oE[1] + 0.6 + 1.6 * b1], de(t, 0.3, 0.5) * (1 - de(t, 0.88, 1.0)));
  m = j(m, [q4.bE[2][0] - 1.6, q4.bE[2][1] + 0.6], de(t, 0.88, T12.da));
  m = j(m, [x + 8, sy + 11], de(t, 1.2, 1.5));
  m = j(m, [v[0] - 2.4, v[1] + 1.6], de(t, 1.95, T12.parede));
  return corpoDe(Q5, x, GY, p, { ...DE_LADO, pegaE: [...m, -1], pegaD: [x + 2, sy + 15, 1], dedoE: t > 0.35 && t < 0.92 });
});
export const TROCA12 = passaOManto({ qa: Q4, qb: Q5, A: pequena12, B: largo12, ia: () => 3, ib: () => 2, yb: 90, sai: T12.sai, veste: T12.veste, alto: 5, T: 4.6, chao: (t) => (t < T12.sai[0] ? B12[1] + 5.5 : mix(B12[1] + 5.5, GY + 0.3, de(t, T12.sai[0], T12.veste[0]))) });
export const faltaPano = (t: number, passo: number): VCena => {
  const u = de(t, T12.abre, 3.75);
  const C: Cam = { z: Math.exp(mix(Math.log(1.18), Math.log(0.74), u)), x: mix(33, 106, u), y: mix(30.6, 15.2, u) };
  const c4 = pequena12(t);
  const c5 = largo12(t);
  const T = TROCA12.pano(t)[0];
  const G = TROCA12.gola(t);
  const f = TROCA12.fase(t);
  const M = ponta5(NOVA12, Math.min(t, T12.cala));
  const v = ponta5(VOCE12, kv12(t));
  const g: VGrupo[] = [];
  if (f === 0) g.push(cam(C, { i: vestido(Q4, c4, T, G, { yaw: 90, t, semPes: true, cap: 1 - de(t, 1.1, 1.25), capYaw: mix(90, -70, de(t, T12.cala, T12.cala + 0.2)) }), treme: 0.1 }));
  else if (c4.cab[0] < C.x + 66 / C.z && t < 2.75) { const vir = (Y: number) => cl((t - 1.86 - 0.3 * cl((GY - Y) / Q4.h)) / 0.3); const g4 = cam(C, { i: despido(Q4, c4), treme: 0.1 }); if (t < 1.86) g.push(g4); else { if (vir(GY - Q4.h) < 1) g.push({ i: [], pix: peneira([g4], (_, Y, h) => h < 1.02 * vir(C.y + (Y - 25) / C.z)) }); g.push(cam(C, { i: pontinhos(c4, Q4.h, (_, Y) => vir(Y), 1, t), ferve: 0 })); } }
  if (f === 1) g.push(cam(C, { i: panoSolto(T), treme: 0.1 }));
  g.push(cam(C, { i: f === 2 ? vestido(Q5, c5, T, G, { yaw: 90, t, cap: de(t, T12.veste[1], T12.capuz) }) : despido(Q5, c5), treme: 0.1 }));
  const w5 = c5.bE[2];
  const w4 = c4.bE[2];
  const gz = t < T12.cala + 0.05 ? giz([M[0] - 1.5, M[1] + 1], M, 0.66) : t < T12.da ? giz([w4[0] - 1, w4[1] + 0.3], [w4[0] - 2.5, w4[1] - 0.3], 0.72) : t < T12.parede ? giz([w5[0] + 1.1, w5[1] - 0.8], [w5[0] + 2.6, w5[1] - 1.8], 0.72) : giz([v[0] - 1.8, v[1] + 1.1], v, 0.8);
  return { g: [
    { i: [], pix: camada('t5-12', t < T12.abre ? -1 : t > 3.8 ? -2 : passo, () => [cam(C, { i: [...pedra(-60, 215, -30, 48, 10.4, 71, luz12, desviaJuntas(pedaco([TEXTO12, NOVA12, VOCE12]))), ...chao6(-60, 215, 40, 0.9)], ferve: 0 }), { i: [], pix: naParede([TEXTO12], C, 0, (a, b) => 1.15 * luz12(a, b)) }]) },
    { i: [], pix: naParede([NOVA12], C, t, () => 0.85) },
    ...(t > T12.parede ? [{ i: [], pix: naParede([VOCE12], C, kv12(t), () => 1) } as VGrupo] : []),
    cam(C, { i: [{ f: roda(c5.quad[0] + 3, GY + 0.5, 13, 18, 1.6), k: 0.65, x: true }, ...banco(B12[0], B12[1] + 0.2, 12.2, 5.2), ...(t > T12.abre - 0.1 ? [...bancoComprido(BC.x0, BC.x1, BC.y, BC.h), ...braseiro(BR.x, BR.y, BR.h, BR.r), ...osDoBanco([1, 2, 3], t)] : [])], ferve: 0 }),
    ...g, cam(C, { i: gz, ferve: 0 }),
  ] };
};

// ══ 13 · A PAREDE INTEIRA ══ o quinto escreve e conta; a câmera recua, recua: cinco pedaços, cinco letras, e cada um começa pelo mesmo glifo. À esquerda, a roda de luz é um ponto
export const T13 = { conta: [0.25, 0.55, 0.85, 1.15, 1.45], fecha: 1.8, recua: 1.15, para: 5.3 };
const LP = 108; // (o comprimento de cada pedaço)
const P13 = [0, 1, 2, 3, 4].map((n): Texto5 => {
  const x0 = -5 * LP + 34 + n * LP;
  const G = grande5(n, x0, 24.5, 9.6);
  const L = LETRAS[n];
  const ys = n === 3 ? [8.4, 11.9, 15.2, 18.8, 22.2, 25.6, 29.4, 32.8, 36] : n === 4 ? [9.2, 14.2, 19.6, 24.6, 30, 35] : [9.2, 14.1, 19.6, 24.5, 30, 34.9];
  const xi = x0 + 9.6 * 1.65 * L.ax + 5;
  const xf = x0 + LP - 9.6 * 1.65 * LETRAS[Math.min(4, n + 1)].ax - 7;
  // (a 1ª linha continua o glifo grande; as outras repetem o pedaço pela mesma ordem, cada uma até à última frase que cabe)
  const F = PAREDE5[n];
  const ts: Texto5[] = [G];
  let k = 0;
  ys.forEach((y, r) => { let x = xi; for (let c = 0; c < 20; c++) { const ws = r === 0 && c === 0 ? F[0].slice(1) : F[k % F.length]; const f = umaFrase(ws, x, y, 46, L); if (f.x1 > xf) break; ts.push(f); x = f.x1 + L.frase * L.u * 46 * L.ax; k++; } });
  return pedaco(ts);
});
const X13 = 26;
const NOVA13 = aoLongo(umaFrase(PAREDE5[4][1], X13 + 13, 14.2, 46, LETRAS[4]), -1.5, 12);
const corpo13 = (t: number, w: P2, l: P2, ds: number[]) => corpoDe(Q5, 0, 0, { le: [-8, -5], ld: [8, 5], be: [0, 0], bd: [0, 0], inc: 0.9 * Math.sin(t * 1.7), cab: 1.2 * Math.sin(t * 1.1) }, { rosto: 2, yaw: 180, pegaE: [...l, 1], pegaD: [...w, -1], maoE: mao([0, 0], -24, 0.62, 1, ds).fs.map((f) => (d: number) => f(d).map(([a, b]) => [(l[0] + a) / Q5.largo, l[1] - 0.6 + b])) });
const gola13 = (t: number) => em(t, () => ({ ...golaEm(Q5, corpo13(t, [10, -38], [-13, -27], [0, 0, 0, 0, 0]), 180, 0.9 * Math.sin(t * 1.7)), falta: 1.1 }));
export const pano13 = simula({ pecas: [{ n: TIRAS, L: Array(TIRAS).fill(COMPR), barra: 2, roda: 1.24 }], T: 6.1, antes: 1.2, ancora: (t) => [gola(gola13(Math.max(0, t))).p], chao: () => 0.3, sopra: (t, x, y) => 42 * Math.sin(t * 1.9 + x * 0.14 + y * 0.05) });
const LX13 = -5 * LP - 7; // (a roda de luz, lá atrás)
const luz13 = (z: number) => (x: number, y: number) => cl(0.7 - 0.55 * Math.hypot((x - 8) / 90, (y - 22) / 44)) * mix(0.72, 1, z) + 0.42 * cl(1 - Math.abs(y - 20) / 40) * (0.75 + 0.25 * Math.sin(x * 0.02 + 1)) * (1 - 0.35 * z) + 0.6 * Math.exp(-(((x - LX13) / 16) ** 2)) * cl((y + 90) / 130);
export const aParedeInteira = (t: number, passo: number): VCena => {
  const u = cl((t - T13.recua) / (T13.para - T13.recua));
  const e = suave(suave(u) * 0.6 + u * 0.4);
  const z = Math.exp(mix(Math.log(1.3), Math.log(0.19), e));
  // (ele fica sempre à direita; a parede entra pela esquerda)
  const dir = mix(82, 114, suave(e * 1.6));
  const C: Cam = { z, x: X13 - (dir - 60) / z, y: mix(30, 24, e) };
  const M = ponta5(NOVA13, t);
  const X = X13 + 0.3 * (atras5(NOVA13, t) - NOVA13.x0);
  // ── a mão que conta: abre um dedo, outro, até cinco, e fecha-se; e recomeça
  const ciclo = t < 2.2 ? t : 0.05 + ((t - 2.2) % 2.15);
  const fch = 1 - de(ciclo, T13.fecha, T13.fecha + 0.14);
  const ds = [...T13.conta].map((q) => cl((ciclo - q) / 0.13) * fch);
  const tq = T13.conta.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((ciclo - q + 0.04) / 0.26))), 0);
  const w: P2 = [M[0] - X - 1.7, M[1] - GY + 1.9];
  const l: P2 = [-14.4, -26.4 - 0.7 * tq];
  const L = luz13(1 - e);
  const longe = z < 0.1;
  const ele = longe ? [] : [poe(C, X, GY, { i: vestido(Q5, corpo13(t, w, l, ds), pano13(t)[0], gola13(t), { yaw: 180, t }), treme: 0.1 })];
  const po: VItem[] = longe ? [{ f: chapa([[X - 7, GY], [X - 8, GY - 30], [X - 3.6, GY - 40], [X, GY - 45], [X + 3.6, GY - 40], [X + 8, GY - 30], [X + 7, GY]], 2)(1.2), k: 1, t: 2 }, { f: chapa([[X - 7, GY], [X - 8, GY - 30], [X - 3.6, GY - 40], [X, GY - 45], [X + 3.6, GY - 40], [X + 8, GY - 30], [X + 7, GY]], 2)(0), k: 0 }, { f: chapa([[X - 7, GY], [X - 8, GY - 30], [X - 3.6, GY - 40], [X, GY - 45], [X + 3.6, GY - 40], [X + 8, GY - 30], [X + 7, GY]], 2)(0), k: 0.2, t: 4 }, { f: roda(M[0] - 1, M[1] + 2, 2.2), k: 1, t: 3 }] : [];
  const x0 = C.x - 64 / z;
  const x1 = Math.min(140, C.x + 64 / z);
  const colu: VItem[] = x0 < LX13 + 20 ? [...[1.2, 0.9, 0.6].map((q): VItem => ({ f: [[LX13 - 3 * q, -160], [LX13 + 3 * q, -160], [LX13 + 13 * q, 55], [LX13 - 13 * q, 55]], k: 0.22, t: 5, v: true })), { f: roda(LX13, 54.6, 15, 22, 5), k: 0.9, t: 1, v: true }, { f: roda(LX13, 54.6, 11, 22, 3.6), k: 1, t: 9 }] : [];
  return { g: [
    { i: [], pix: camada('t5-13', t < T13.recua ? -1 : passo, () => [cam(C, { i: [...pedra(Math.max(-640, x0 - 30), x1, z < 0.5 ? -76 : -24.8, 48, 10.4, 81, L, z > 0.5 ? desviaJuntas(pedaco([...P13.slice(3), NOVA13])) : undefined), ...(z > 0.42 ? chao6(Math.max(-140, x0), x1, 10) : [{ f: [[x0, 48], [x1, 48], [x1, 70], [x0, 70]], k: 0 } as VItem, ...[0.22, 0.14, 0.08].map((k, n): VItem => ({ f: [[x0, 48 + n * 4], [x1, 48 + n * 4], [x1, 53 + n * 4], [x0, 53 + n * 4]], k, t: 4 }))])], ferve: 0 }), { i: [], pix: naParede(P13, C, 2, (a, b) => 0.25 + 1.05 * L(a, b)) }]) },
    { i: [], pix: naParede([NOVA13], C, t, () => 1) },
    cam(C, { i: [...colu, ...(longe ? [] : [{ f: roda(X + 4, GY + 0.6, 14, 18, 1.7), k: 0.65, x: true } as VItem])], ferve: 0 }),
    ...ele, cam(C, { i: longe ? po : giz([M[0] - 1.4, M[1] + 1.3], M, 0.8), ferve: 0 }),
  ] };
};
