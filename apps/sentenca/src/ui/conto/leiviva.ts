// A LEI (DESIGN.md §261; pedido do Pedro, 22/12: a cena do dado sendo jogado, «de forma mais elaborada»): dois que puxam a mesma cabra («EU», «EU»);
// a mão que sacode o dado; o dado no ar, enorme, girando; ele bate na laje, quica e para no UM; quem perdeu entrega a corda, os dois se
// cumprimentam, e cada um vai para o seu lado. É o único lugar do prólogo em que o dado cai: aqui a lei ainda vale, e todos vão em paz.
import { rnd } from '../../scene/chalkdraw';
import { cidade3d } from './cidadeviva';
import { ceu, nuvens } from './estrelaviva';
import { ABERTA, ERGUIDA, gira, MEIA_ARESTA, maoViva, mistura3, ondeFica, POL_ABERTO, vez } from './maoviva';
import { cabra, dado, giro, gx, gy, gz, junta, type M3 } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VItem } from './vivo';

const TAU = Math.PI * 2;
const sopro = (t: number, x: number) => 0.2 + 0.16 * Math.sin(t * 2.6 - x * 0.1);
const A: Roupa = { saia: 0.1, listras: 2, cabelo: 'curto', rosto: 1 };
const B: Roupa = { saia: 0.24, listras: 3, cabelo: 'coque', rosto: -1 };
// uma corda de (x0,y0) a (x1,y1), com a barriga `b`
const corda = (a: number[], c: number[], b: number): VItem[] => {
  const p = [0, 0.25, 0.5, 0.75, 1].map((u) => [mix(a[0], c[0], u), mix(a[1], c[1], u) + Math.sin(u * Math.PI) * b]);
  return [{ p, c: true, e: 0.9, apaga: true }, { p, c: true, e: 0.42 }];
};
// a praça atrás, com a mesa de lance no meio (a câmera na frente dela)
const praca = (t: number, x = 6.5, z = 1.2, y = 1.9, yaw = 0): VCena => {
  const c = cidade3d(t, { p: [x, y, z], yaw, pitch: 3, f: 62 }).cena;
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(t + 24)];
  return c;
};
const chao = (y: number): VItem => ({ f: [[-4, y], [124, y], [124, 62], [-4, 62]], k: 0.12, t: 4 });
const sombra = (x: number, y: number, w: number): VItem => ({ f: roda(x, y, w, 14, w * 0.13), k: 0.4, t: 4 });

// 1 · a briga pela cabra
export const briga = (t: number): VCena => {
  const c = praca(t + 3);
  const y = 57;
  const para = de(t, 3.5, 3.9); // (alguém aponta a mesa: os dois param e olham)
  const px = Math.sin(t * 3.1) * (1 - para);
  const cb = cabra(60, y - 1, 11.5, 1, t, px, 0.25 * (1 - para));
  const i: VItem[] = [chao(50), sombra(60, y - 0.6, 12), sombra(21, y, 9), sombra(101, y, 9)];
  // as pernas fincadas, o corpo jogado para trás
  const puxaA: Pose = { le: [-34, -14], ld: [30, 6], be: [62, 78], bd: [70, 92], inc: -15 - 7 * px, cab: 8 };
  const puxaB: Pose = { le: [-30, -6], ld: [34, 14], be: [-70, -92], bd: [-62, -78], inc: 15 - 7 * px, cab: -8 };
  const oA: Pose = { ...EM_PE, bd: [40, 60], cab: 4 };
  const oB: Pose = { ...EM_PE, be: [-40, -60], cab: -4 };
  const ax = 21 - 2.2 * px;
  const bx = 101 - 2.2 * px;
  const pA = mistura(puxaA, oA, para);
  const pB = mistura(puxaB, oB, para);
  i.push(...cb.i);
  i.push({ p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]], e: 0.8, apaga: true }, { p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]], e: 0.5 });
  const hA: number[][] = [];
  const hB: number[][] = [];
  const fig = [...figura(ax, y, 40, pA, { ...A, vento: sopro(t, ax) }, hA), ...figura(bx, y, 40, pB, { ...B, vento: sopro(t, bx) }, hB)];
  const mA = hA[1];
  const mB = hB[0];
  i.push(...corda(mA, [cb.pesc[0] - 1.5, cb.pesc[1]], 0.6 + 4 * para + Math.max(0, -px) * 2), ...corda(mB, [cb.pesc[0] + 0.6, cb.pesc[1]], 0.6 + 4 * para + Math.max(0, px) * 2));
  // a terra que os pés arrastam
  const q = rnd(Math.floor(t * 12) + 5);
  if (para < 0.5) for (let k = 0; k < 9; k++) i.push({ dot: [(k % 2 ? ax - 6 : bx + 6) + (q() - 0.5) * 9, y - q() * 2.4, 0.3 + q() * 0.3], t: 5 });
  c.g.push({ i, ferve: 2 }, { i: fig, ferve: 2 });
  c.b = [
    { w: ['eu'], x: 34, y: 1.5 + px * 0.4, tx: 24, ty: 14, s: 1.05, k: salta(t, 0.5, 0.8) * (1 - de(t, 3.5, 3.65)) },
    { w: ['eu'], x: 87, y: 3 - px * 0.4, tx: 98, ty: 14, s: 1.05, k: salta(t, 1.3, 1.6) * (1 - de(t, 3.5, 3.65)) },
  ];
  return c;
};

// os rostos em volta da mesa, de perto: esperam, prendem o ar, seguem o dado
const RODA: { x: number; h: number; r: Roupa }[] = [
  { x: 3, h: 50, r: { ...A, cabelo: 'pano' } },
  { x: 24, h: 56, r: { ...A } },
  { x: 97, h: 54, r: { ...B } },
  { x: 118, h: 50, r: { ...B, cabelo: 'solto' } },
];
const emVolta = (t: number, olha: number, y = 74, k = 1): VItem[] =>
  RODA.flatMap((p, n) => figura(p.x, y + 0.5 * Math.sin(t * 2 + n), p.h * k, { ...EM_PE, inc: (p.x < 60 ? 5 : -5) + 1.5 * Math.sin(t * 1.3 + n), cab: (p.x < 60 ? -1 : 1) * olha }, { ...p.r, vento: sopro(t, p.x) * 0.5 }));
const longe = (i: VItem[], t = 5): VItem[] => i.map((q) => (q.t === undefined || (q.t < 4 && q.t >= -1) ? { ...q, t } : q));

// 2 · a mão que sacode o dado (§269: do tamanho das cabeças em volta, no traço do corpo)
const S_MAO = 11;
export const sacode = (t: number, passo: number): VCena => {
  const c = praca(t + 7, 6.5, 6.2, 2.6, -15);
  const vai = de(t, 0, 0.35);
  const forca = cl((t - 0.35) / 0.5);
  const sac = t < 1.75 ? Math.sin(t * 19) * forca : 0;
  const cai = de(t, 1.7, 1.9); // (abaixa, para tomar impulso)
  const sobe = salta(t, 1.9, 2.15);
  const y = mix(66, 28, vai) + sac * 2.1 + cai * 7 - sobe * 17;
  const x = 60 + sac * 1.1;
  const abre = de(t, 1.96, 2.12);
  // (o dado preso entre o polegar e os dedos; no alto, a mão se abre e ele voa)
  const E = junta(gz(-sac * 7), gx(cai * 8));
  const LARGA = 1.96; // (a mão começa a se abrir; no mesmo instante o dado sai dela)
  const M = junta(E, ERGUIDA.m);
  const aberta = junta(gz(0), junta(gy(-14), gx(6)));
  const mao = (q: M3) => (abre > 0 ? gira(q, aberta, abre) : q);
  const px = x - 1;
  const py = y + 5;
  const [ex, ey] = ondeFica(px, py, S_MAO, M, ERGUIDA.p);
  const voo = Math.max(0, t - LARGA);
  // (o dado, preso ou já saindo, está na mesma cena que os dedos: os de trás ficam atrás dele até ele passar por cima da mão)
  const sai = { x: ex, y: ey - voo * 190, z: vez(M, ERGUIDA.p)[2] * S_MAO + voo * 40, s: S_MAO * MEIA_ARESTA + voo * 14, m: voo > 0 ? junta(gx(voo * 60), junta(gz(-sac * 7 + voo * 40), junta(ERGUIDA.d, gy(voo * 700)))) : junta(E, ERGUIDA.d) };
  const i = maoViva(px, py, S_MAO, { m: mao(M), dedos: mistura3(ERGUIDA.dedos, ABERTA, abre), pol: mistura3(ERGUIDA.pol, POL_ABERTO, abre), solto: sai });
  // os riscos do sacudir
  const r: VItem[] = [];
  if (forca > 0.5 && t < 1.75) for (const l of [-1, 1]) for (let k = 0; k < 3; k++) r.push({ p: [-0.35, 0, 0.35].map((a) => [x + l * Math.cos(a) * (10.5 + k * 2.6 + sac), y + 3 + Math.sin(a) * (10.5 + k * 3)]), c: true, fino: k > 0, e: 0.6, t: k > 1 ? 5 : 1 });
  if (voo > 0) for (let k = 0; k < 7; k++) r.push({ p: [[x - 9 + k * 3, y - 14 - k % 3 * 3], [x - 9 + k * 3, y - 22 - voo * 60 - k % 2 * 5]], fino: true, reto: true });
  void passo;
  c.g.push({ i: longe(emVolta(t, 6 + 16 * sobe, 77, 1.1)), ferve: 3 }, { i: r }, { i, ferve: 2 });
  return c;
};

// 3 · o dado no ar: enorme, quase parado lá em cima; as estrelas passam atrás dele, os rostos o seguem lá embaixo
export const noAr = (t: number): VCena => {
  const D = 2.6;
  const u = t / D;
  const h = 4 * u * (1 - u); // (0 → 1 → 0: sobe, para, cai)
  const v = 1 - 2 * u; // (a velocidade)
  const q = rnd(818);
  const r: VItem[] = [];
  for (let k = 0; k < 40; k++) {
    // (o que passa: riscos quando ele corre, pontos quando ele para)
    const x = q() * 124 - 2;
    const f = 0.5 + q();
    const y = ((((q() * 90 + h * 120 * f) % 90) + 90) % 90) - 20;
    const l = Math.abs(v) ** 1.5 * 13 * f;
    if (l > 1.2) r.push({ p: [[x, y - l / 2], [x, y + l / 2]], fino: true, reto: true, t: f > 1.1 ? 1 : 4 });
    else r.push({ dot: [x, y, 0.2 + 0.14 * f], t: f > 1 ? 2 : 5 });
  }
  const s = 15.5 + 3.5 * h;
  const y = mix(52, 21, Math.pow(h, 0.7)) - (u > 0.5 ? 0 : 0);
  // gira: depressa, devagar lá no alto, depressa de novo
  const g = 560 * (u - 0.5) - 130 * Math.sin((u - 0.5) * TAU);
  const m = giro(42 + 26 * h, 25 + g, 58 * Math.sin(u * TAU * 0.9 + 0.6));
  const brilho: VItem[] = [];
  if (h > 0.9) for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + t * 0.4;
    brilho.push({ p: [[60 + Math.cos(a) * 33, y + Math.sin(a) * 30], [60 + Math.cos(a) * (36 + 3 * (k % 2)), y + Math.sin(a) * (33 + 3 * (k % 2))]], e: 0.4, t: 1 });
  }
  // as cabeças e as mãos lá embaixo, viradas para cima
  const g2: VItem[] = [];
  for (let k = 0; k < 9; k++) {
    const x = 4 + k * 14 + 3 * Math.sin(k * 4.1);
    const yy = 53 + 2 * Math.sin(k * 2.7) + 5 * h;
    g2.push(...figura(x, yy + 24, 32, { ...EM_PE, inc: (60 - x) * 0.06, cab: (60 - x) * 0.16, be: k % 3 === 0 ? [-150, -168] : [-14, -6], bd: k % 4 === 1 ? [152, 170] : [14, 6] }, { cabelo: (['curto', 'coque', 'pano', 'solto'] as const)[k % 4], listras: 1 }));
  }
  return { g: [{ i: r, ferve: 0 }, { i: longe(g2, 5), ferve: 3 }, { i: brilho }, { i: dado(60 + 2 * Math.sin(u * 6), y, s, m), ferve: 2, treme: 0.1 }], luz: 0.05 * h };
};

// 4 · a laje: ele bate, quica duas vezes, gira na quina e para. UM em cima
const QUEDA = [0.42, 1.12, 1.56, 1.82]; // (as batidas)
export const naLaje = (t: number, passo: number): VCena => {
  const X = 60;
  const Y = 36.5; // (o meio do dado parado)
  const S = 10.8;
  // a altura: cai, quica
  let alt = 0;
  let toque = 9;
  if (t < QUEDA[0]) alt = 78 * (1 - (t / QUEDA[0]) ** 2);
  else
    for (let k = 0; k < 3; k++)
      if (t >= QUEDA[k] && t < QUEDA[k + 1]) {
        const u = (t - QUEDA[k]) / (QUEDA[k + 1] - QUEDA[k]);
        alt = [21, 7, 2][k] * 4 * u * (1 - u);
      }
  for (const b of QUEDA.slice(0, 3)) if (t >= b) toque = t - b;
  const fim = suave((t - QUEDA[0]) / 2.0);
  const k = 1 - fim;
  const m = giro(27, -32 - 620 * k * k, 70 * k * Math.cos(t * 13));
  const x = X + mix(-15, 0, suave(t / 1.8));
  const y = Y - alt;
  // a laje de perto, com a barra de dentes, as marcas de tantos lances
  const mesa: VItem[] = [];
  const top = [[-6, 33], [126, 33], [140, 64], [-20, 64]];
  mesa.push({ f: top, k: 0 }, { f: top, k: 0.24, t: 5 }, { p: [[-6, 33], [126, 33]], e: 0.9 });
  const z1: number[][] = [];
  for (let n = 0; n <= 64; n++) z1.push([-6 + n * 2.06, 34.6 + (n % 2 ? 1.5 : 0)]);
  mesa.push({ p: z1, fino: true, t: 1 }, { p: [[-7, 37.2], [127, 37.2]], fino: true, t: 1 });
  const q = rnd(404);
  for (let n = 0; n < 34; n++) {
    const a = q() * 130 - 5;
    const b = 39 + q() * 20;
    mesa.push({ p: [[a, b], [a + (q() - 0.5) * 5, b + (q() - 0.5) * 1.6]], fino: true, t: 4 });
  }
  // o círculo talhado onde o dado cai (o gasto de muitos lances)
  mesa.push({ p: roda(X, 46.5, 31, 30, 8.5), e: 0.5, t: 5 }, { p: roda(X, 46.5, 28.5, 30, 7.6), fino: true, t: 5 });
  const pes = 1 - cl(alt / 40);
  mesa.push({ f: roda(x + 3, Y + 11, 15 * (0.6 + 0.4 * pes), 18, 3.6 * (0.6 + 0.4 * pes)), k: 0 }, { f: roda(x + 3, Y + 11, 15 * (0.6 + 0.4 * pes), 18, 3.6 * (0.6 + 0.4 * pes)), k: 0.1, t: 4 });
  // o pó e os riscos da batida
  const po: VItem[] = [];
  const fz = t < QUEDA[1] ? 1 : t < QUEDA[2] ? 0.55 : 0.3;
  if (toque < 0.6 && t >= QUEDA[0]) {
    const e = 1 - Math.exp(-toque * 7);
    for (let n = 0; n < 16; n++) {
      const a = (n / 16) * TAU + 0.2;
      const r0 = 13 + e * 17 * fz;
      if (toque < 0.3) po.push({ p: [[x + Math.cos(a) * r0, Y + 9 + Math.sin(a) * r0 * 0.27], [x + Math.cos(a) * (r0 + 6 * fz * (1 - toque * 3)), Y + 9 + Math.sin(a) * (r0 + 6 * fz) * 0.27]], e: 0.5 });
// (o pó: tufos desiguais, abertos em arco, que se desmancham)
      const h = 0.6 + 0.8 * Math.abs(Math.sin(n * 7.3));
      const cx = x + Math.cos(a) * (12 + e * 17 * fz * h);
      const cy = Y + 10 + Math.sin(a) * (12 + e * 15 * h) * 0.25 - e * 2.2 * h;
      const rr = (0.9 + e * 2.6 * fz) * h;
      for (const [ox, oy, q2] of [[0, 0, 1], [0.8, 0.3, 0.6], [-0.7, 0.35, 0.65]]) po.push({ f: roda(cx + ox * rr, cy + oy * rr, rr * q2, 8, rr * q2 * 0.75), k: 0.5 * (1 - toque / 0.6), t: n % 3 ? 5 : 0 });
    }
  }
  const tr = t >= QUEDA[0] ? 1.5 * fz * Math.exp(-toque * 11) : 0;
  // parado: o UM brilha um instante
  const cer = de(t, 2.55, 2.75) * (1 - de(t, 3.1, 3.5));
  const bri: VItem[] = [];
  if (cer > 0) for (let n = 0; n < 10; n++) {
    const a = -Math.PI * (0.06 + (n / 9) * 0.88);
    bri.push({ p: [[X + Math.cos(a) * 21, Y - 4 + Math.sin(a) * 19], [X + Math.cos(a) * (21 + 6 * cer), Y - 4 + Math.sin(a) * (19 + 6 * cer)]], e: 0.6 * cer, t: 2 });
  }
  // quem olha: os corpos inclinados sobre a mesa; quando ele para, respiram
  const solta = de(t, 2.7, 3.2);
  const gente = RODA.concat([{ x: 43, h: 44, r: { cabelo: 'pano', listras: 1 } }, { x: 78, h: 45, r: { cabelo: 'curto', listras: 2 } }]).flatMap((p, n) =>
    figura(p.x, 52 + (n > 3 ? 0 : 6) + 1.4 * solta + 0.3 * Math.sin(t * 2 + n), p.h, { ...EM_PE, be: [-16, 12], bd: [16, -12], inc: (p.x < 60 ? 9 : -9) * (1 - 0.6 * solta), cab: (p.x < 60 ? 13 : -13) * (1 - solta) }, { ...p.r, rosto: 0 }),
  );
  const c = praca(t + 12, 6.5, 6.4, 2.4, -15);
  const dx = tr * Math.sin(passo * 2.4);
  const dy = tr * Math.cos(passo * 3.1);
  c.g.push({ i: longe(gente), ferve: 3 }, { i: mesa, ferve: 0 }, { i: po }, { i: bri }, { i: dado(x, y, S, m), ferve: 3, treme: 0.1 });
  for (const g of c.g) (g.dx = dx), (g.dy = dy);
  c.luz = 0.06 * cer;
  return c;
};

// 5 · quem perdeu entrega a corda; os dois se cumprimentam; cada um vai para o seu lado (e a criança dá adeus à cabra)
export const emPaz = (t: number): VCena => {
  const c = praca(t + 17);
  const y = 57;
  const da = suave((t - 0.2) / 0.9); // (estende a corda)
  const cum = de(t, 1.3, 1.65) * (1 - de(t, 2.2, 2.6)); // (a mão no peito, a cabeça baixa)
  const vai = Math.max(0, t - 2.6);
  const ax = 30 - vai * 11 - vai * vai * 1.4;
  const bx = 92 + vai * 9 + vai * vai * 1.2;
  const fa = vai * 6.2;
  const pA: Pose = vai > 0 ? { ...andando(fa, -1), be: [-16 + 20 * Math.sin(fa), -8], bd: [118, 168 + 14 * Math.sin(t * 12) * (vai > 0.4 ? 1 : 0)], cab: 0 } : { ...EM_PE, bd: [mix(58, 24, de(t, 1.1, 1.4)), mix(84, -118 * cum + 10, de(t, 1.1, 1.4))], inc: 5 * da + 15 * cum, cab: 12 * cum };
  const pB: Pose = vai > 0 ? { ...andando(fa, 1), be: [-62, -84], cab: 0 } : { ...EM_PE, be: [mix(-30, -62, da), mix(-50, -84, da)], bd: [18, cum * 118 + 6], inc: -5 * da - 15 * cum, cab: -12 * cum };
  const gx = mix(60, 63, da) + vai * 9 + vai * vai * 1.1;
  const cb = cabra(gx, y - 1, 11.5, 1, t, 0, vai > 0 ? 1 : 0.12);
  const i: VItem[] = [chao(50), sombra(gx, y - 0.6, 12), sombra(ax, y, 9), sombra(bx, y, 9), ...cb.i];
  i.push({ p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]], e: 0.8, apaga: true }, { p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]], e: 0.5 });
  const hA: number[][] = [];
  const hB: number[][] = [];
  const fig = [...figura(ax, y, 40, pA, { ...A, rosto: vai > 0.15 ? -1 : 1, vento: sopro(t, ax) }, hA), ...figura(bx, y, 40, pB, { ...B, rosto: vai > 0.15 ? 1 : -1, vento: sopro(t, bx) }, hB)];
  const mB = hB[0];
  i.push(...corda(mB, [cb.pesc[0] + 0.6, cb.pesc[1]], 3.4));
  if (t < 1.15) i.push(...corda(hA[1], [cb.pesc[0] - 1, cb.pesc[1]], 4));
  // a criança, atrás de quem perdeu: dá adeus
  const kx = 13 - vai * 10;
  const kid = figura(kx, y - 1, 24, vai > 0 ? { ...andando(fa * 1.5, -1), bd: [150, 170 + 22 * Math.sin(t * 13)], cab: 12 } : { ...EM_PE, bd: [150, 170 + 22 * Math.sin(t * 13)], cab: 8 }, { crianca: true, cabelo: 'solto', saia: 0.1, listras: 1, rosto: 1, vento: sopro(t, kx) });
  c.g.push({ i, ferve: 2 }, { i: [...kid, ...fig], ferve: 2 });
  return c;
};
