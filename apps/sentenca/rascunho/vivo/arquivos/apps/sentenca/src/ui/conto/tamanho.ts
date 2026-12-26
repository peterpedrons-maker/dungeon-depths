// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» (cap. 6; o roteiro aprovado: docs/cap6/historia5.md): O LUGAR (uma parede só, sem fim, dentro da Casa: pedra grande, quase tudo no escuro, e
// ao longe a roda de luz de um buraquinho no alto), a CÂMERA, o banco, e o plano 4. O 9 está em tamanho2.ts, o 14 em tamanho3.ts. O manto mora em manto.ts.
import { hash } from '../../scene/chalkdraw';
import { chapa, type Corpo } from './gente';
import { DA_MANTA } from './baldes';
import { frase, onde, poDeGiz } from './perguntar';
import { abasDoManto, agarra, ancas, cotovelo, daGola, manga, mangasVazias, porFora, bloco, bracoDe, cabecao, capuzCaido, giz, gola, guarda, maoDe, pedacos, semBracos, simula, TIRAS, type Gola } from './manto';
import { desviaJuntas, naParede, pagina } from './parede5';
import { camada, cl, de, HORA, mistura, mix, roda, suave, type P2, type Pose, type Roupa, type VCena, type VGrupo, type VItem, type VPix } from './vivo';

// O CAPUZ, DO 4 PARA O 6: no 4 ele está de cabeça descoberta; no 6, a da trança só vê um capuz. É no FIM DO 5 que o sobe, com a mão livre, a tremer: tem frio.

// ══ A CÂMERA ══ z = quanto chega perto; (x, y) = o que fica no meio do quadro. `cam` põe um grupo inteiro nela; `leva`, um ponto (os glifos, que são pixels inteiros)
export interface Cam { z: number; x: number; y: number }
export const cam = (c: Cam, g: VGrupo): VGrupo => ({ ...g, esc: [c.z, c.x, c.y], dx: 60 - c.x, dy: 25 - c.y });
export const leva = (c: Cam, p: P2): P2 => [60 + (p[0] - c.x) * c.z, 25 + (p[1] - c.y) * c.z];

// ══ A PEDRA ══ fiadas grandes, cada pedra com a sua luz: `luz(x, y)` 0..1. Quem está longe da luz some no escuro
export const pedra = (x0: number, x1: number, y0: number, y1: number, H: number, sd: number, luz: (x: number, y: number) => number, junta: (ya: number, yb: number, x: number) => number = (_a, _b, x) => x): VItem[] => {
  const i: VItem[] = [];
  const n = Math.ceil((y1 - y0) / H);
  for (let r = 0; r < n; r++) {
    const ya = y1 - (r + 1) * H;
    const yb = ya + H;
    let x = x0 - H * 2.4 * hash(r, sd);
    for (let k = 0; x < x1; k++) {
      const w = Math.max(3, junta(ya, yb, x + H * (1.5 + 1.3 * hash(k * 3 + r * 17, sd + 1))) - x); // (`junta`: a junta em pé desvia-se dos glifos)
      const j = 0.14;
      const P = [[x + j, ya + j], [x + w - j, ya + j], [x + w - j, yb - j], [x + j, yb - j]];
      const cor = 0.8 + 0.36 * hash(k + r * 31, sd + 2);
      // (a luz corre por dentro da pedra, aos bocados)
      const m = Math.max(2, Math.round(w / 2.6));
      const q = Math.max(2, Math.round(H / 2.6));
      for (let a = 0; a < m; a++) for (let b = 0; b < q; b++) {
        const u0 = mix(x + j, x + w - j, a / m);
        const u1 = mix(x + j, x + w - j, (a + 1) / m);
        const v0 = mix(ya + j, yb - j, b / q);
        const v1 = mix(ya + j, yb - j, (b + 1) / q);
        const L = luz((u0 + u1) / 2, (v0 + v1) / 2) * cor;
        const f = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        i.push({ f, k: Math.min(0.96, L * 1.5), t: 4 });
        if (L > 0.42) i.push({ f, k: Math.min(0.92, (L - 0.42) * 1.6), t: 5, v: true });
      }
      const L = luz(x + w / 2, ya + H * 0.4);
      // (a aresta de cima apanha a luz; a junta de baixo é escura)
      if (L > 0.05) i.push({ p: [[x + 0.5, ya + 0.35], [x + w * 0.5, ya + 0.25], [x + w - 0.5, ya + 0.35]], fino: true, t: L > 0.5 ? 0 : L > 0.22 ? 5 : 4 }, { p: [[x + 0.35, ya + 0.5], [x + 0.35, yb - 0.6]], fino: true, t: L > 0.3 ? 5 : 4 });
      i.push({ p: [P[3], P[2]], apaga: true, e: 0.3 }, { p: [P[1], P[2]], apaga: true, e: 0.26 });
      // (uma lasca no canto, uma racha, os picos do ponteiro)
      const h = hash(k * 7 + r, sd + 5);
      if (h < 0.24) i.push({ f: [[x, ya], [x + 1.6 + h * 4, ya], [x + 0.9, ya + 0.8], [x, ya + 1.5]], k: 0 });
      else if (h > 0.84) { let [a, b] = [x + w * (0.3 + 0.4 * hash(k, sd + 8)), ya]; const p = [[a, b]]; for (let c = 0; c < 4; c++) { a += (hash(c + k * 5, sd) - 0.5) * 2.2; b += H * 0.17; p.push([a, b]); } i.push({ p, apaga: true, fino: true }); }
      if (L > 0.1) for (let c = 0; c < 5; c++) { const a = x + w * (0.1 + 0.8 * hash(c * 3 + k, r + sd)); const b = ya + H * (0.15 + 0.7 * hash(c * 5 + k, r + sd + 1)); i.push({ p: [[a, b], [a + 0.5, b + 0.45]], fino: true, t: L > 0.45 ? 0 : 4 }); }
      x += w;
    }
  }
  return i;
};
// o chão: lajes que vêm para nós, até o pé da parede
export const lajes = (x0: number, x1: number, y0: number, y1: number, fx: number, luz: (x: number, y: number) => number): VItem[] => {
  const i: VItem[] = [{ f: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], k: 0 }];
  const F = [0, 0.13, 0.32, 0.6, 1];
  const S = 5;
  const X = (n: number, u: number) => fx + n * 10 * (1 + 1.25 * u);
  for (let r = 0; r < 4; r++) for (let n = -14; n < 14; n++) {
    const s = r % 2 ? 0.5 : 0;
    const [a, b] = [mix(y0, y1, F[r]), mix(y0, y1, F[r + 1])];
    const p = [[X(n + s, F[r]) + 0.12, a + 0.1], [X(n + 1 + s, F[r]) - 0.12, a + 0.1], [X(n + 1 + s, F[r + 1]) - 0.2, b - 0.16], [X(n + s, F[r + 1]) + 0.2, b - 0.16]];
    if (p[3][0] > x1 || p[2][0] < x0) continue;
    const m = 6;
    const em = (u: number, v: number) => [mix(mix(p[0][0], p[1][0], u), mix(p[3][0], p[2][0], u), v), mix(p[0][1], p[2][1], v)];
    for (let c = 0; c < m; c++) for (let e = 0; e < S; e++) { const f = [em(c / m, e / S), em((c + 1) / m, e / S), em((c + 1) / m, (e + 1) / S), em(c / m, (e + 1) / S)]; const L = luz((f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2) * (0.85 + 0.3 * hash(n * 5 + r, 3)); i.push({ f, k: Math.min(0.95, L * 1.4), t: 4 }); if (L > 0.4) i.push({ f, k: Math.min(0.9, (L - 0.4) * 1.8), t: L > 0.85 ? 0 : 5, v: true }); }
    const L = luz((p[0][0] + p[1][0]) / 2, a);
    if (L > 0.08) i.push({ p: [p[0], p[1]], fino: true, t: L > 0.5 ? 0 : 4 });
  }
  return i;
};
// o banco de três pés: (x, y) = o meio do tampo; `h` = a altura; `g` = quanto tomba
export const banco = (x: number, y: number, h: number, r: number): VItem[] => {
  const pe = (a: number, b: number, e: number): VItem[] => { const p = [[x + a - e, y], [x + a + e, y], [x + b + e * 0.7, y + h], [x + b - e * 0.7, y + h]]; return [{ f: p, k: 0 }, { f: p, k: 0.62, t: 0 }, { p: [...p, p[0]], fino: true, t: 1 }]; };
  const T = roda(x, y, r, 18, r * 0.26);
  const B = [...T.slice(4, 15).map(([a, b]) => [a, b + r * 0.24]), ...T.slice(4, 15).reverse()];
  return [...pe(0.1 * r, 0.12 * r, r * 0.1), { p: [[x - r * 0.78, y + h * 0.62], [x + r * 0.78, y + h * 0.62]], e: 0.5, t: 0 }, ...pe(-0.62 * r, -0.95 * r, r * 0.12), ...pe(0.62 * r, 0.95 * r, r * 0.12), { f: B, k: 0 }, { f: B, k: 0.5, t: 0 }, { p: [...B, B[0]], fino: true, t: 2 }, { f: T, k: 0 }, { f: T, k: 0.86, t: 2 }, { p: T, fino: true, t: 3 }, { p: [[x - r * 0.6, y - 0.03 * r], [x + r * 0.1, y + 0.05 * r], [x + r * 0.62, y]], apaga: true, fino: true, c: true }];
};

// ══ O GLIFO GRANDE, A SER ESCRITO ══ o do léxico, em pixels inteiros; `u` 0..1 = até onde a mão já foi (para baixo, para o lado, para cima, e o ponto)
export const VOCE = ['voce'];
const MEIO = 1.65; // (meia moldura, em casas da grade)
export const caneta = (x: number, y: number, u: number, k: number): P2 => {
  const m = MEIO * u;
  if (k < 0.3) return [x - m, mix(y - m, y + m, k / 0.3)];
  if (k < 0.6) return [mix(x - m, x + m, (k - 0.3) / 0.3), y + m];
  if (k < 0.88) return [x + m, mix(y + m, y - m, (k - 0.6) / 0.28)];
  return [mix(x + m, x, suave((k - 0.88) / 0.07)), mix(y - m, y, suave((k - 0.88) / 0.07))];
};
export const voce = (x: number, y: number, u: number, k = 1): VPix | undefined => {
  if (k <= 0) return undefined;
  const F = frase({ ws: VOCE, x: x - onde(VOCE, u).x[0], y, u });
  if (k >= 1) return F;
  const p = caneta(x, y, u, k);
  const m = MEIO * u;
  return (X, Y, Q) => {
    const a = (X - Q.bx) / Q.sc - x;
    const b = (Y - Q.by) / Q.sc - y;
    if (Math.abs(a) > m + u || Math.abs(b) > m + u) return -9;
    const e = 0.16 * u;
    let ok = false;
    if (a < -m + e) ok = k >= 0.3 || b < p[1] - y;
    else if (a > m - e) ok = k > 0.6 && (b > p[1] - y || k >= 0.88);
    else if (b > m - e) ok = k >= 0.6 || (k > 0.3 && a < p[0] - x);
    else ok = k >= 0.95;
    return ok ? F(X, Y, Q) : -9;
  };
};

// ══ 4 · VESTE O MANTO, E A MÃO VAI SOZINHA ══ (6,5 s)
export const T4 = { ergue: 0.62, roda: 0.9, cai: 1.42, veste: 1.8, larga: 2.3, giz: 2.95, sobe: 3.42, foge: 3.6, parede: 3.92, agarra: 4.72, ponto: 6.2 };
const H4 = 46;
const GY4 = 55;
const BANCO4: P2 = [67, 41.5];
const G4 = { x: 76.5, y: 13.6, u: 3.9 };
const GIZ4: P2 = [59.5, 54.2];
export const MANGA = 0.24; // (o comprimento da manga, em partes da altura do de camisa: é igual nos cinco)
export const MANTO = 0.735 * H4; // (O MESMO PANO: o comprimento dele, em unidades de quem tem 46 de altura)
const luz4 = (x: number, y: number) => {
  const d = Math.hypot((x - 22) / 62, (y - 34) / 46);
  return cl(0.86 - 0.62 * d) * (y < 6 ? 0.8 : 1);
};
const k4 = (t: number) => { const a = [[T4.parede, 0], [4.55, 0.3], [5.45, 0.6], [6.02, 0.88], [T4.ponto, 0.95], [6.6, 1]]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) return mix(a[i - 1][1], a[i][1], cl((t - a[i - 1][0]) / (a[i][0] - a[i - 1][0]))); return 1; };
const ROUPA4: Roupa = { ...DA_MANTA, manta: false, listras: 0, cheio: 0.62 };
// onde ele está, a cada instante: o corpo, a pose, as mãos
const VOLTA4 = 1.6; // (os cotovelos, que iam em baixo, sobem para os lados ao fechar o manto)
const quem4 = (t: number): { x: number; p: Pose; r: Roupa; m: [number, number, number] } => {
  const ag = de(t, 2.3, 2.85) * (1 - de(t, 2.98, 3.4)); // (agacha-se para o giz)
  const pux = de(t, T4.agarra, 5.1); // (puxa)
  const k = k4(t);
  const m = caneta(G4.x, G4.y, G4.u, k);
  const safa = pux * (0.5 - 0.5 * Math.cos((t - T4.agarra) * 8.4)); // (aos puxões)
  // (a mão arrasta-o: primeiro para a ponta dos pés, depois para o lado, os pés a escorregar)
  const x = 50 - 3 * de(t, 0.1, 0.8) + 7 * de(t, 3.0, 3.6) + 4.5 * de(t, T4.foge, 4.0) ;
  const yaw = 92 * de(t, 2.05, 2.55);
  const passo = Math.sin(Math.PI * de(t, 3.0, 3.6));
  let p: Pose = { le: [-7, -4], ld: [7, 4], be: [-12, -5], bd: [12, 5], inc: 0, cab: 0 };
  // (levanta o pano do banco: começa curvado para a direita)
  const c0 = 1 - de(t, 0.02, 0.55);
  p = mistura(p, { le: [2, -16], ld: [20, -2], be: [40, 60], bd: [40, 60], inc: 30, cab: 10 }, c0);
  // (o balanço para jogar o manto, e os ombros que descem de alívio)
  p.inc = (p.inc ?? 0) - 7 * Math.sin(Math.PI * de(t, 0.8, 1.15)) + 5 * Math.sin(Math.PI * de(t, 1.12, 1.6));
  p.cab = (p.cab ?? 0) + 9 * de(t, 1.75, 2.05) * (1 - de(t, 2.15, 2.45));
  p = mistura(p, { le: [60, -44], ld: [52, -34], be: [22, 40], bd: [30, 20], inc: 58, cab: 2 }, ag);
  p = mistura(p, { le: [-30 * passo, -34 * passo], ld: [26 * passo, 6 * passo], be: p.be, bd: p.bd, inc: 5, cab: 0 }, passo * 0.85);
  // (a puxar: o corpo todo para trás, os pés à frente, os joelhos dobrados)
  const est = de(t, T4.foge, T4.parede) * (1 - pux);
  p = mistura(p, { le: [-3, -4], ld: [5, 3], be: [-16, 6], bd: [0, 0], inc: 7, cab: -6 }, est);
  p = mistura(p, { le: [30, 6], ld: [50, 14], be: [0, 0], bd: [0, 0], inc: -13 - 11 * safa, cab: 9 + 5 * safa }, pux);
  // (o traço que sobe leva-o consigo: endireita-o à força, até à ponta dos pés)
  const ica = de(k, 0.6, 0.86) * (1 - 0.75 * de(k, 0.89, 0.95)) * pux;
  p = mistura(p, { le: [2, -3], ld: [16, 6], be: [0, 0], bd: [0, 0], inc: -5 - 4 * safa, cab: 2 }, ica);
  // ── as mãos ──
  const abre = de(t, 0.08, T4.ergue);
  const troca = de(t, T4.roda, T4.cai);
  const cx = x + 0.4;
  const Sy = GY4 - 0.775 * H4;
  const arco = Math.sin(Math.PI * troca) ** 0.8;
  const hy = mix(mix(BANCO4[1] - 3, Sy + 0.4, abre), Sy - 0.5, troca) - 13 * arco - 2.2 * Math.sin(Math.PI * de(t, 0.66, 1.0));
  const hx = mix(BANCO4[0] - 3, cx, abre) - 3 * Math.sin(Math.PI * de(t, 0.7, 1.1));
  const lg = mix(2.4, 10.4, abre) - 2.2 * de(t, 1.3, 1.6);
  const fecha = de(t, 1.52, 1.88); // (fecha o manto no peito)
  const solta = de(t, 2.15, 2.5);
  const peito: P2 = [cx, Sy + 7.6];
  const ja = de(t, 0.1, 0.4); // (a esquerda chega ao pano um pouco depois)
  let mE: P2 = [mix(mix(x + 1, hx - lg, ja), peito[0] - 1.3, fecha), mix(mix(GY4 - 24, hy, ja), peito[1], fecha)];
  let mD: P2 = [mix(hx + lg, peito[0] + 1.6, fecha), mix(hy, peito[1] + 1.4, fecha)];
  // a direita: solta-se do peito, vai ao giz no chão, vem com ele para o banco... e foge para a parede
  const vai = (a: P2, b: P2, u: number, alto = 0): P2 => [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * Math.sin(Math.PI * u)];
  mD = vai(mD, [GIZ4[0] - 0.6, GIZ4[1] - 1.8], de(t, 2.3, T4.giz - 0.06));
  mD = vai(mD, [BANCO4[0] - 1, BANCO4[1] - 4.6], de(t, 3.02, T4.sobe), 3);
  mD = vai(mD, [m[0] - 1.9, m[1] + 1.1], cl((t - T4.foge) / (T4.parede - T4.foge)) ** 2 * (t > T4.foge ? 1 : 0), -1.5);
  // (foge pela frente dele, de braço esticado: não é ele quem a leva)
  if (t > T4.foge && t < T4.parede) {
    const o: P2 = [x + 1.2, Sy + 0.6];
    const d: P2 = [mD[0] - o[0], mD[1] - o[1]];
    const l = Math.hypot(d[0], d[1]);
    const f = mix(1, Math.max(1, 16.5 / l), Math.sin(Math.PI * cl((t - T4.foge) / (T4.parede - T4.foge))) ** 0.5);
    mD = [o[0] + d[0] * f, o[1] + d[1] * f];
  }
  // a esquerda: fica no joelho, depois agarra o pulso da outra e puxa
  mE = vai(mE, [x + 3.6 + 4.5 * ag, mix(Sy + 13.5, GY4 - 9.4, ag)], solta);
  const olha = de(t, 3.72, 4.0); // (olha para a mão: a cabeça ergue-se)
  p.cab = (p.cab ?? 0) - 16 * olha * (1 - 0.4 * pux);
  return { x, p, m: [hx, hy, lg], r: { ...ROUPA4, rosto: yaw > 45 ? 1 : 0, yaw, ombros: mix(1, 0.62, cl(yaw / 90)), sobe: 0.0, chora: de(t, 1.72, 1.95) * (1 - de(t, 2.12, 2.3)), pontas: de(t, T4.foge + 0.1, T4.parede) * (1 - pux + ica), pegaE: [...mE, yaw > 45 || t > VOLTA4 || t < 0.2 ? -1 : 1], pegaD: [...mD, t > 2.25 ? (t > T4.foge ? -1 : 1) : t > VOLTA4 || t < 0.2 ? 1 : -1], pasmo: de(t, 3.75, 3.95) * (1 - 0.35 * pux), semPiscar: t > 3.5 || (t > 1.7 && t < 2.3) } };
};
const PEGA4 = 4.62; // (a outra mão fecha-se em volta do pulso)
const corpo4 = guarda((t: number): Corpo => {
  const q = quem4(t);
  let x = q.x;
  let c = pedacos(x, GY4, H4, q.p, q.r);
  // (o corpo vai atrás da mão: ela arrasta-o, e ele recua o que pode, sem nunca esticar o braço todo)
  const leva = de(t, 3.95, 4.5);
  if (leva > 0) {
    const pux = de(t, T4.agarra, 5.1);
    const R = 0.314 * H4 * (0.8 - 0.05 * pux + 0.13 * pux * (0.5 - 0.5 * Math.cos((t - T4.agarra) * 8.4)));
    const m = q.r.pegaD!;
    const dy = m[1] - c.oD[1];
    const falta = m[0] - Math.sqrt(Math.max((0.64 * R) ** 2, R * R - dy * dy)) - c.oD[0];
    x += falta * leva;
    c = pedacos(x, GY4, H4, q.p, q.r);
  }
  return c;
});
const gola4 = (t: number, c: Corpo): Gola => {
  const q = quem4(t);
  const yaw = q.r.yaw!;
  const cai = 0.022 * H4 * de(t, 1.8, 2.15) * (1 - de(t, 2.3, 2.6));
  return { x: (c.oE[0] + c.oD[0]) / 2, y: (c.oE[1] + c.oD[1]) / 2 - 0.4 + cai, rx: 0.135 * H4, rz: 0.112 * H4, yaw, inc: q.p.inc, solto: 1 - de(t, 1.36, 1.72), larg: q.m[2], sx: q.m[0], sy: q.m[1], falta: 0.2 };
};
// (as pedras de um fundo são sempre as mesmas: fazem-se uma vez)
export const umaVez = <T,>(f: () => T): (() => T) => { let v: T | undefined; return () => (v ??= f()); };
export const em = <T,>(t: number, f: () => T): T => { const a = HORA.t; HORA.t = t; const r = f(); HORA.t = a; return r; };
export const pano4 = simula({
  pecas: [{ n: TIRAS, L: Array(TIRAS).fill(MANTO), barra: 2, roda: 1.42 }],
  T: 6.6,
  antes: 1 / 96,
  ancora: (t) => em(t, () => [gola(gola4(Math.max(0, t), corpo4(Math.max(0, t)))).p]),
  chao: () => GY4 + 0.3,
  fora: (t) => em(t, () => { const u = Math.max(0, t); const c = corpo4(u); const g = gola4(u, c); return porFora(g, c); }),
  trava: (t) => (t > 1.02 && t < 1.9 ? 0.93 : 0.978),
  forma: (t) => 0.05 * de(t, 1.42, 1.6) * (1 - de(t, 2.0, 2.5)),
  // (no princípio está dobrado, em cima do banco)
  inicio: (_, i, j, a) => [a[0] + 0.9 * Math.sin(i * 1.7 + j * 2.1), a[1] + 0.35 * j + 0.4 * Math.sin(j * 2.6 + i)],
  sopra: (t, x, y) => 46 * Math.sin(t * 2.1 + x * 0.16 + y * 0.05),
});
const cam4 = (t: number): Cam => { const u = de(t, 2.95, 4.1); return { z: mix(1.02, 1.62, u), x: mix(57, 68, u) + 1.5 * de(t, 4.6, 6.4), y: mix(24.5, 19.4, u) }; };
// o que o 1º deixou escrito, na letra dele; acaba em «voce ver ninguem», ao pé do banco
export const TEXTO4 = pagina(0, -14, [48, 46.5, 47.5, 48.6], [9.2, 14.1, 19.6, 24.5], H4);
const fundo4 = (): VItem[] => [...pedra(-12, 134, -14, 48, 10.4, 5, luz4, desviaJuntas(TEXTO4)), ...lajes(-12, 134, 48, 62, 40, (x, y) => cl(1.2 - 0.95 * Math.hypot((x - 14) / 26, (y - 54) / 7)) + 0.12 * luz4(x, 40))];

export const vesteOManto = (t: number, passo: number): VCena => {
  const C = cam4(t);
  const c = corpo4(t);
  const q = quem4(t);
  const G = gola4(t, c);
  const T = pano4(t)[0];
  const { z } = gola(G);
  const { baixo, tronco, cabeca } = semBracos(c);
  const segura = t < 1.16; // (o pano à frente dele)
  const atras = t >= 1.16 && t < VOLTA4;
  // (curvado, o pano começa mais abaixo, por dentro dos ombros: a gola não faz bico nas costas)
  const cv = 0.75 * de(q.p.inc ?? 0, 6, 34) * (1 - cl(G.solto! * 9));
  const Tc = cv > 0 ? T.map((s): P2[] => { const r = s.map((p): P2 => [p[0], p[1]]); for (const j of [1, 2, 3]) for (const e of [0, 1] as const) r[j][e] = mix(s[j][e], mix(s[0][e], s[4][e], j / 4), 0.85 * de(q.p.inc ?? 0, 6, 16)); r[0] = [mix(r[0][0], r[1][0], cv), mix(r[0][1], r[1][1], cv)]; return r; }) : T;
  const ab = abasDoManto(Tc, z, { remendo: true, tudo: segura || atras });
  const hood = capuzCaido(c.pesc[0], c.pesc[1] + 0.3, c.HR, mix(0, 0.9, cl(q.r.yaw! / 90)), 0.12 * Math.sin(t * 6), 0.75 * (q.p.inc ?? 0));
  // (onde a mão está mesmo, que nem sempre chega aonde quer: o giz vai com ela)
  const [, jD, wD] = c.bD;
  const lD = Math.hypot(wD[0] - jD[0], wD[1] - jD[1]);
  const mD = [wD[0] + ((wD[0] - jD[0]) / lD) * 0.03 * H4, wD[1] + ((wD[1] - jD[1]) / lD) * 0.03 * H4];
  // o capuz, enquanto o pano está nas mãos: uma bolsa pendurada no meio da gola
  const mg = T[Math.floor(TIRAS / 2)];
  const bolsa = { fs: [chapa([[mg[0][0] - 4, mg[0][1] - 0.6], [mg[0][0] + 4, mg[0][1] - 0.6], [mg[2][0] + 3.6, mg[1][1] + 2], [mg[2][0], mg[2][1] + 1.6], [mg[2][0] - 3.6, mg[1][1] + 2]], 2)], k: 0.34, t: 4, mudo: true };
  const cd = cabecao(G, c.HR);
  const vestido = t >= VOLTA4; // (os braços entram nas mangas quando o pano já lhe caiu nos ombros)
  const E = bracoDe(c, 1, !vestido);
  const D = bracoDe(c, -1, !vestido);
  const r = 0.041 * H4;
  const L = MANGA * H4;
  const bal = 0.5 * Math.sin(t * 6.5);
  // o braço que escreve; a manga escorrega um pouco quando ele o ergue
  const vira = t < VOLTA4 ? 0 : 1;
  // (o cotovelo passa de baixo para o lado: vem à frente dele, e o braço nunca salta)
  const dobra = (b: P2[], la: 1 | -1): P2[] => {
    if (t < 1.4 || t > 1.8) return b;
    const [k0, k1] = [1, -1].map((s) => cotovelo(b[0], b[2], 0.168 * H4, 0.15 * H4, s * la));
    return [b[0], [mix(k0[0], k1[0], vira), mix(k0[1], k1[1], vira)], b[2]];
  };
  const mD4 = manga(daGola(c.pesc, dobra(c.bD, -1)), L - 1.3 * de(t, T4.foge, T4.parede), r, maoDe(c, -1), { peso: 0.04 * H4, bal, pulso: 0.0155 * H4 });
  // o outro: ao lado do corpo, depois vai buscar o pulso daquele, e fecha-se nele
  let bE = dobra(c.bE, 1);
  let pE = maoDe(c, 1);
  const vai = de(t, 4.3, PEGA4);
  if (vai > 0) {
    const [, a, b] = c.bD;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p: P2 = [b[0] - u[0] * 1.5, b[1] - u[1] * 1.5];
    const alvo = agarra(p, u, H4).pulso;
    const m: P2 = [mix(c.bE[2][0], alvo[0], vai), mix(c.bE[2][1], alvo[1], vai) + 1.6 * Math.sin(Math.PI * vai)];
    // (a puxar, o cotovelo aponta quase para nós: dobra pouco à vista, e a manga não salta quando o corpo chega mais perto)
    const k0 = cotovelo(c.oE, m, 0.168 * H4, 0.15 * H4, -1);
    const s = mix(1, 0.45, de(t, PEGA4, 5));
    const k: P2 = [mix(mix(c.oE[0], m[0], 0.53), k0[0], s), mix(mix(c.oE[1], m[1], 0.53), k0[1], s)];
    bE = [c.oE, k, m];
    const ap = de(t, PEGA4 - 0.12, PEGA4 + 0.06);
    const q0: P2 = [p[0] + m[0] - alvo[0], p[1] + m[1] - alvo[1]];
    pE = [agarra(q0, u, H4, mix(0.55, 1, ap)).pele];
  }
  const mE4 = manga(daGola(c.pesc, bE), L, r, pE, { peso: 0.04 * H4, bal: -bal, pulso: 0.016 * H4, contorno: vai > 0 ? 0.0052 * H4 : 0 });
  const vazias = mangasVazias(T, L, r);
  const atrasD = t > 2.52; // (o braço de lá, só depois de a mão sair do peito)
  const gente: VItem[] = segura
    ? [...bloco([...baixo, ...tronco, ...cabeca, ...D, ...(t < 0.4 ? [] : E), ...vazias, ...ab.frente, bolsa, ...(t < 0.4 ? E : maoDe(c, 1)), ...maoDe(c, -1)], H4)]
    : atras
      ? [...bloco([bolsa, ...vazias, ...ab.frente], H4), ...bloco([...baixo, ...tronco, ...E, ...D, ...cabeca], H4)]
      : [...bloco([...ab.tras, hood.tras, ...(atrasD ? mD4 : []), ...baixo, ...(q.r.yaw! > 45 ? [ancas(c)] : tronco), ...ab.frente, cd, ...tronco.slice(0, 1), hood.frente, ...cabeca, ...(atrasD ? [] : mD4), ...mE4], H4, 0.0105, 0.0052)];
  // o giz: no chão, depois na mão
  const naMao = t >= T4.giz;
  const k = k4(t);
  const pt = caneta(G4.x, G4.y, G4.u, k);
  const pg: P2 = t >= T4.parede ? pt : [mD[0] + 1.9, mD[1] - 1.1];
  const gz = naMao ? giz([mD[0] + 0.3, mD[1] - 0.2], pg, 0.72) : giz([GIZ4[0] - 0.9, GIZ4[1]], [GIZ4[0] + 0.9, GIZ4[1] - 0.15], 0.72);
  const [gx, gy] = leva(C, [G4.x, G4.y]);
  const anda = t > 2.9 && t < 4.15 ? passo : t >= 4.6 ? 1000 + passo : t < 2.9 ? -1 : -2;
  // (a sombra dele no chão, para o lado de lá da luz)
  const sx = (c.pE[2][0] + c.pD[2][0]) / 2;
  const po = t > T4.parede ? [0, 1, 2, 3, 4].flatMap((n) => { const t0 = T4.parede + 0.15 + n * 0.5; return t > t0 ? poDeGiz(caneta(G4.x, G4.y, G4.u, k4(t0))[0], caneta(G4.x, G4.y, G4.u, k4(t0))[1], t - t0, { n: 9, w: 0.7, ate: () => GY4, sd: n * 7 + 3 }) : []; }) : [];
  return {
    g: [
      { i: [], pix: camada('t5-4', anda, () => [cam(C, { i: fundo4(), ferve: 0 }), { i: [], pix: naParede([TEXTO4], C, 0, (x, y) => 1.25 * luz4(x, y)) }]) },
      cam(C, { i: [{ f: roda(sx + 5, GY4 + 0.4, 11, 18, 1.5), k: 0.8, x: true }, { f: roda(BANCO4[0] + 2, GY4 - 1.6, 7.5, 16, 1.1), k: 0.8, x: true }, ...banco(...BANCO4, 12.4, 5.2)], ferve: 0 }),
      { i: [], pix: voce(gx, gy, G4.u * C.z, k) },
      cam(C, { i: [...po, ...(naMao ? [] : gz)], ferve: 0 }),
      cam(C, { i: gente, treme: 0.1 }),
      ...(naMao ? [cam(C, { i: gz, ferve: 0 })] : []),
    ],
  };
};
