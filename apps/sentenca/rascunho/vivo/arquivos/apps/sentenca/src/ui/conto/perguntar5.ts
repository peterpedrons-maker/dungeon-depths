// A 4ª HISTÓRIA DO CONTADOR (cap. 6; docs/cap6/historia4.md): os planos 2 e 6, o MESMO enquadramento (a laje de perto, a marca grande na parede do fundo). No 2, de dia, o dado sobe numa quina,
// balança e cai com o UM em cima, e no mesmo instante o ponto cai para o meio do risco. No 6, de noite, o dado está pousado, direito, ninguém o jogou, e o ponto continua em cima.
import { hash } from '../../scene/chalkdraw';
import { HISTORIA4_PAREDE } from '../../story/c6contador';
import { sopro } from './diaviva';
import { baque, frase, muro, onde, poDeGiz, type PontoSolto } from './perguntar';
import { mesaDe, V12 } from './perguntar3';
import { DONA, ELE } from './perguntar4';
import { dado, gy, gz, junta, type M3 } from './pecasvivas';
import { graosNoAr } from './baldes4';
import { cl, congela, de, EM_PE, figura, mix, roda, suave, type VCena, type VGrupo, type VItem } from './vivo';

const S = 6.3;
const M = mesaDe(S, [57, 34.2]);
const PE2 = 27.5;
const U2 = 6.9;
const Y2 = 11.8;
const X2 = 68.5;
const fundo2 = (): VGrupo[] => {
  const ch: VItem[] = [{ f: [[-8, PE2], [128, PE2], [128, 64], [-8, 64]], k: 0 }, { f: [[-8, PE2], [128, PE2], [128, 64], [-8, 64]], k: 0.17, t: 5 }, { f: [[-8, PE2], [128, PE2], [128, PE2 + 1.6], [-8, PE2 + 1.6]], k: 0.7, x: true }];
  for (let k = -4; k < 18; k++) ch.push({ p: [[k * 9, PE2], [60 + (k * 9 - 60) * 2, 64]], fino: true, t: 5 });
  for (const y of [30, 34, 40, 49]) ch.push({ p: [[-8, y], [128, y]], fino: true, t: 5 });
  for (let k = 0; k < 18; k++) { const x = -6 + hash(k, 5) * 132; for (const l of [-1.2, -0.2, 0.8]) ch.push({ p: [[x, PE2 + 0.3], [x + l, PE2 - 1.1 - 1.6 * hash(k, l * 10 + 20)]], fino: true, t: 1 }); }
  return [{ i: muro({ x0: -12, x1: 132, y0: -16, y1: PE2, sd: 23, falhas: [[8, 5, 3.8], [116, 21, 3.8], [86, 25.4, 2]], apagadas: [[24, 12, 26, 8], [108, 6, 20, 8]] }), ferve: 0 }, { i: ch, ferve: 0 }];
};
const marca2 = (ws: string[], p: PontoSolto) => { const o = onde(ws, U2).x; const n = o.length - 1; return frase({ ws, x: X2 - o[n], y: Y2, u: U2, so: [n, n], sem: { [n]: ws[ws.length - 1] === 'boato' ? [1] : [4] }, soltos: { [n]: [p] } }); };

// ══ 2 · O DADO NA QUINA ══
export const T2Q = { quina: 1.2, para: 2.4 };
const PO = -0.8; // (onde ele acaba por ficar, no 2; e onde o puseram, no 6)
export const oDadoCai = (t: number): VCena => {
  const { at, beira } = M;
  const { quina: Q, para: P } = T2Q;
  // ── o dado ── (o da 1ª história, plano 4: a mesma conta, com os tempos deste)
  const deitado = gz(-90);
  let W: M3;
  let x: number;
  let y = 1;
  let psi = 0;
  if (t < 0.78) {
    const u = 1 - (1 - t / 0.78) ** 1.5;
    const th = -270 * (1 - u);
    W = junta(gz(th), junta(gy(-90), deitado));
    x = 3.6 + 8.4 * (1 - u);
    const r = ((th % 90) + 90) % 90;
    y = Math.SQRT1_2 * 2 * Math.cos((r - 45) * (Math.PI / 180));
  } else if (t < 1.02) {
    const u = suave((t - 0.78) / 0.24);
    W = junta(gy(-90 * (1 - u)), deitado);
    x = mix(3.6, 1.2, u);
  } else {
    if (t < Q) psi = 49 * Math.sin((((t - 1.02) / (Q - 1.02)) * Math.PI) / 2);
    else if (t < 2.16) { const s = t - Q; psi = 45 + 4.8 * Math.cos(s * 8.4) * Math.exp(-s * 1.15) + 0.7 * Math.sin(s * 23); }
    else if (t < P) psi = 45 + 45 * ((t - 2.16) / (P - 2.16)) ** 2.1;
    else psi = 90 - 5 * Math.exp(-(t - P) * 9) * Math.abs(Math.sin((t - P) * 22));
    W = junta(gz(psi), deitado);
    const a = ((45 - psi) * Math.PI) / 180;
    x = 0.2 + Math.SQRT2 * Math.sin(a);
    y = Math.SQRT2 * Math.cos(a);
  }
  const [dx, dy] = at(x, y, 0);
  const b = t - P;
  // ── a sombra dele, na laje: encolhe quando ele se deita ──
  const lg = 1.02 + 0.4 * Math.abs(Math.sin((psi * Math.PI) / 90));
  const alt = Math.max(0, y - 1);
  const so: VItem = { f: [[x - lg, 1.05], [x + lg, 1.05], [x + lg + 1.8 + alt, 0.45], [x + lg + 1.8 + alt, -1.3], [x + lg, -1.1], [x - lg, -1.1]].map(([p, q]) => at(p, 0, q)), k: 0.85, x: true };
  // ── a marca ── o ponto treme com o balanço do dado; e desce com ele
  const tre = de(t, Q, Q + 0.3) * (t < 2.16 ? 1 : 0);
  const u = cl((t - 2.16) / (P - 2.16));
  const cai = u ** 2.1 - (b > 0 ? 0.08 * Math.exp(-b * 10) * Math.abs(Math.sin(b * 21)) : 0);
  const ponto: PontoSolto = { a: 0.05 * tre * Math.sin(t * 41), b: -1 + cai + 0.03 * tre * Math.sin(t * 53), grande: true, rasto: [0, -1, u] };
  // ── eles ── atrás da mesa: ele, à esquerda, agarrado à barriga; ela, à direita. Os olhos seguem o dado
  const segue = cl((dx - 57) / 50, 0, 1);
  const bal = t > Q && t < 2.16 ? (psi - 45) / 5 : 0;
  const feito = de(b, 0.1, 0.5);
  const h = 74;
  const xe = 30.5;
  const he = figura(xe, beira(xe) - 24.5 + h, h, { ...EM_PE, inc: 2 + 2 * bal - 2 * feito, cab: 3 + 4 * bal }, { ...ELE, rosto: 0, yaw: mix(34 + 26 * segue, 40, feito), sobe: -0.6 - 0.25 * feito, semPiscar: t < 3.4, serio: true, pasmo: t > Q ? 0.5 * (1 - 0.3 * feito) : 0.3, olhar: [0.7, 0.8], vento: 0.3 * sopro(t, xe), cotovelo: true, pegaE: [xe - 1.2 + 0.4 * bal, beira(xe) - 5.4, -1], cotE: [xe - 0.17 * h, beira(xe) + 1.5], pegaD: [xe + 2.4 + 0.4 * bal, beira(xe) - 5, 1], cotD: [xe + 0.165 * h, beira(xe) + 3.5] });
  const xa = 103;
  const H = 72;
  const ba = beira(xa) - 28.4;
  const cr = de(b, 0.25, 0.7);
  const el = figura(xa, ba + H, H, { ...EM_PE, inc: -4 - 1.5 * bal + 3 * cr, cab: -5 - 3 * bal + 2 * cr }, { ...DONA, rosto: -1, yaw: -mix(66 - 10 * segue, 70, cr), serio: true, semPiscar: t < 3.2, vento: 0.3 * sopro(t, xa), cotovelo: true, pegaE: [xa + 5, ba + 0.42 * H, -1], pegaD: [xa - 4.6, ba + 0.435 * H, 1] });
  // ── o pó do toque, os riscos ──
  const po: VItem[] = [];
  for (const [t0, f] of [[P, 1], [1.02, 0.35]]) { const s = t - t0; if (s < 0 || s > 0.55) continue; for (let n = 0; n < 12; n++) { const a = (n / 12) * 6.2832; const r = 1.35 + (1 - Math.exp(-s * 7)) * 1.25 * f; const p = at(x + Math.cos(a) * r, 0.12 + 0.25 * s, Math.sin(a) * r); po.push({ f: roda(p[0], p[1], (0.6 + 1.4 * s) * f + 0.2, 8, (0.45 + 0.9 * s) * f + 0.15), k: 0.55 * (1 - s / 0.55), t: 1, v: true }); } }
  const corre: VItem[] = t < 0.8 ? Array.from({ length: 5 }, (_, n) => ({ p: [at(x + 1.6 + n * 0.3, 0.5 + n * 0.35, 0.6 - n * 0.3), at(x + 3.4 + n * 0.5, 0.5 + n * 0.35, 0.6 - n * 0.3)], fino: n % 2 === 0, t: 1 })) : [];
  const chao = (a: number) => PE2 + 0.6 + 1.2 * hash(Math.round(a * 7), 3);
  const g: VGrupo[] = [
    { i: [], pix: congela('4-2', fundo2) },
    { i: [], pix: marca2(['ele', 'pegar', 'livro', 'conf'], ponto) },
    { i: [...poDeGiz(X2, Y2 + 1.5, b, { n: 70, w: 3, ate: chao, sd: 71, g: 22 }), ...baque(X2, Y2, b, 2.7)] },
    { i: [...he, ...el], ferve: 3 },
    { i: [], pix: congela('4-2m', () => [{ i: M.laje(0, false), ferve: 0, treme: 0.05 }]) },
    { i: [so], ferve: 0 }, { i: po }, { i: corre },
    { i: [...(t > 1.02 && t > P ? [M.roda(x)] : []), ...dado(dx, dy, S, junta(V12, W))], ferve: 3, treme: 0.1 },
  ];
  const sa = b > 0 && b < 0.3 ? 0.5 * Math.exp(-b * 12) * Math.sin(b * 70) : 0;
  if (sa) for (const q of g) q.dy = sa;
  return { dia: 1, g };
};

// ══ 6 · O DADO ESPERA ══ igual ao 2, e de noite: ninguém. Nada se mexe, só o pó no ar
export const oDadoEspera = (t: number): VCena => {
  const [dx, dy] = M.at(PO, 1, 0);
  return { g: [
    { i: [], pix: congela('4-2', fundo2) },
    { i: [], pix: marca2(HISTORIA4_PAREDE.casa, { a: 0, b: -1, grande: true }) },
    { i: [], pix: congela('4-6m', () => [{ i: [...M.laje(0, false), { f: [[PO - 1.02, 1.05], [PO + 1.02, 1.05], [PO + 2.82, 0.45], [PO + 2.82, -1.3], [PO + 1.02, -1.1]].map(([a, b]) => M.at(a, 0, b)), k: 0.85, x: true }], ferve: 0, treme: 0.05 }]) },
    { i: [M.roda(PO), ...dado(dx, dy, S, V12)], ferve: 0, treme: 0.08 },
    { i: graosNoAr(t, 26, 0.9, 6) },
  ] };
};
