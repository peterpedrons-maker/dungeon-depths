// A 1ª HISTÓRIA DO CONTADOR, «A CASA», planos 1 a 8 (docs/cap4/historias_contador.md, seção 2): a cidade antes dela; o dado que acaba com uma briga pequena; o
// crime grande, que parte a cidade em duas; e o dado pequeno demais.
import { rnd } from '../../scene/chalkdraw';
import { aguadeiro, cacoBarro, gargalo, graos, chaoDia, cidadeDia, FALTA_JARRO, forno, jarro, longe, noJarro, MENINO, noQuadril, PAI, poe, POVO, sombraNoChao, sopro, tear, UM_A, UM_B, VELHA } from './diaviva';
import { chapa, tubo, uniao } from './gente';
import { vez } from './maoviva';
import { dado, gx, gy, gz, junta, type M3 } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type VCena, type VItem } from './vivo';

// 1 · a rua, de dia, do mesmo lugar do prólogo (cidadeviva.ts `naPraca`). No fim dela, só um morro liso
export const ruaDeDia = (t: number): VCena => {
  const u = t / 5.5;
  return cidadeDia(t + 11, { p: [mix(-2.7, -3.1, suave(u)), 1.75 + 0.03 * Math.sin(t * 5), mix(8.8, 13, u)], yaw: mix(6, -7, suave(u)), pitch: mix(6.5, 7.5, u), f: 58 }, {
    mais: (R) => {
      poe(R, -8.1, 0, 17.4, (x, y, k) => forno(x, y, k, t));
      poe(R, 4.1, 0, 19.2, (x, y, k) => tear(x, y, k, t));
      // (a água vai para casa, à nossa frente)
      poe(R, mix(1.9, -1.9, t / 5.5), 0, 17.4 + 0.42 * t, (x, y, k) => aguadeiro(x, y, 1.72 * k, andando(t * 5.4, -1), { saia: 0.22, listras: 2, cabelo: 'pano', rosto: -1 }, t, -1));
    },
  }).cena;
};

// 2 · uma casa pequena quase pronta: o menino da faixa, nos ombros do pai, põe o último tijolo em cima da porta
const tijolo = (x: number, y: number, w: number, h: number, a = 0): VItem[] => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const f = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([p, q]) => [x + p * c - q * s, y + p * s + q * c]);
  return [{ f, k: 0 }, { f, k: 0.8, t: 1 }, { p: [...f, f[0]], e: 0.5 }];
};
export const ultimoTijolo = (t: number): VCena => {
  const c = cidadeDia(t + 6, { p: [0.6, 1.9, -1.5], yaw: -11, pitch: 5, f: 60 }, { so: true, extra: [{ x: -2.4, z: 12, h: 1.7, p: { ...andando(t * 6, -1) }, r: { saia: 0.24, listras: 2, cabelo: 'solto', rosto: -1 } }] }).cena;
  const Y = 47;
  const PO = 1.9; // (o tijolo encaixa)
  const i: VItem[] = [...chaoDia(43)];
  // a parede ao sol, tijolo por tijolo; a porta aberta; em cima dela, o vão do último
  const X0 = 58;
  const X1 = 112;
  const T = 3.2;
  const H = (Y - T) / 11;
  const W = 6.75;
  i.push({ f: [[X1, Y], [X1 + 26, Y + 8], [X1 + 26, Y + 12], [X0 + 20, Y + 12], [X0 + 4, Y]], k: 0 });
  for (let k = 0; k < 14; k++) i.push({ p: [[X0 + 6 + k * 4.4, Y + 0.3], [X0 + 21 + k * 4.4, Y + 9]], fino: true, t: 5 });
  const lado = [[X0, T], [X0 - 7, T + 3], [X0 - 7, Y - 3], [X0, Y]];
  i.push({ f: lado, k: 0 }, { f: lado, k: 0.62, t: 0 });
  for (let k = 1; k < 11; k++) i.push({ p: [[X0, T + k * H], [X0 - 7, T + 3 + (k * (Y - T - 6)) / 11]], apaga: true, fino: true });
  i.push({ p: [...lado, lado[0]], e: 0.7 });
  const fr = [[X0, T], [X1, T], [X1, Y], [X0, Y]];
  i.push({ f: fr, k: 0 }, { f: fr, k: 0.27, t: 5 });
  const vx = X0 + 3 * W; // (o tijolo que falta: a 2ª fiada, o 3º)
  const vy = T + 2.5 * H;
  const q = rnd(91);
  for (let r = 0; r < 11; r++) {
    i.push({ p: [[X0, T + r * H], [X1, T + r * H]], fino: true, t: 5 });
    for (let k = 0; k <= 8; k++) {
      const x = X0 + (k + (r % 2 ? 0 : 0.5)) * W;
      if (x > X0 + 0.5 && x < X1 - 0.5) i.push({ p: [[x, T + r * H], [x, T + (r + 1) * H]], fino: true, t: 5 });
      if (q() < 0.3) { const a = [[x + 0.4, T + r * H + 0.4], [Math.min(X1 - 0.3, x + W - 0.4), T + r * H + 0.4], [Math.min(X1 - 0.3, x + W - 0.4), T + (r + 1) * H - 0.4], [x + 0.4, T + (r + 1) * H - 0.4]]; if (x > X0) i.push({ f: a, k: 0.3, t: 0, v: true }); }
    }
  }
  const px = vx - 0.2;
  const po = [[px - 7, Y], [px - 7, T + 4.2 * H], [px + 7, T + 4.2 * H], [px + 7, Y]];
  i.push({ f: po, k: 0 }, { p: po, e: 0.7 }, { f: [[px - 9.5, T + 3.3 * H], [px + 9.5, T + 3.3 * H], [px + 9.5, T + 4.2 * H], [px - 9.5, T + 4.2 * H]], k: 0 }, { f: [[px - 9.5, T + 3.3 * H], [px + 9.5, T + 3.3 * H], [px + 9.5, T + 4.2 * H], [px - 9.5, T + 4.2 * H]], k: 0.75, t: 0 }, { p: [[px - 9.5, T + 3.3 * H], [px + 9.5, T + 3.3 * H], [px + 9.5, T + 4.2 * H], [px - 9.5, T + 4.2 * H], [px - 9.5, T + 3.3 * H]], e: 0.5 });
  // (a barra de dentes, já pintada até o meio)
  i.push({ p: Array.from({ length: 33 }, (_, n) => [X0 + (n * (X1 - X0)) / 32, T + (n % 2 ? 0.7 : 2.6)]), t: 1 });
  i.push({ p: [...fr, fr[0]], e: 0.8 }, { p: [[X0 - 1, T], [X1 + 1, T]], e: 1.2 });
  const vao = [[vx - W / 2, vy - H / 2], [vx + W / 2, vy - H / 2], [vx + W / 2, vy + H / 2], [vx - W / 2, vy + H / 2]];
  const u = suave((t - 0.25) / (PO - 0.25));
  const foi = de(t, PO + 0.15, PO + 0.5);
  const festa0 = de(t, PO + 0.55, PO + 0.95);
  if (t < PO + 0.05) i.push({ f: vao, k: 0 }, { p: [...vao, vao[0]], e: 0.6 });
  // numa escada de mão, alguém amarra as vigas do teto
  const es: VItem[] = [];
  for (const l of [0, 5.2]) es.push({ p: [[101.5 + l, Y + 3], [104.5 + l, T - 7]], e: 1.5, apaga: true }, { p: [[101.5 + l, Y + 3], [104.5 + l, T - 7]], e: 0.8 });
  for (let k = 1; k < 13; k++) es.push({ p: [[101.5 + k * 0.23, Y + 3 - k * 4.1], [106.7 + k * 0.23, Y + 3 - k * 4.1]], e: 0.6 });
  const am2 = Math.sin(t * 4.2);
  es.push(...figura(105.6, 32.4, 27, { le: [-10, -22], ld: [18, -30], be: [-150, -170], bd: [140, 170], cab: -4 }, { ...POVO[3], rosto: festa0 > 0.4 ? -1 : 2, ri: festa0, vento: sopro(t, 90), pegaE: [mix(103.4, 96, festa0), mix(T + 1.5, T - 3, festa0), -1], pegaD: [108.2 + am2 * 0.7, T + 1 - am2, 1] }));
  // o pai e o menino: um em cima do outro
  const F = 64.5;
  const pula = foi * 0.7 * Math.abs(Math.sin((t - PO) * 6));
  const qy = Y - 31 * 0.8 - pula;
  const bx = mix(F + 6.5, vx - 0.3, u);
  const by = mix(vy + 6, vy, suave((t - 0.2) / 1.2)) - 0.9 * Math.sin(u * Math.PI);
  const festa = festa0;
  const bate = t > PO && t < PO + 0.55 ? 0.8 * Math.abs(Math.sin((t - PO) * 15)) : 0;
  const kH = 23;
  const mE: number[][] = [];
  const tj = t < PO + 0.05 ? tijolo(bx, by, W - 0.7, H - 0.6, -0.12 * (1 - u)) : tijolo(vx, vy, W - 0.4, H - 0.4);
  const menino = noQuadril(F - 0.6, qy + 0.4, kH, { le: [50, 0], ld: [56, 4], be: [mix(60, -158, festa), mix(100, -172, festa)], bd: [mix(60, 150, festa), mix(100, 172 + 12 * Math.sin(t * 11), festa)], inc: 13 - 10 * festa, cab: 2 - 12 * festa }, { ...MENINO, rosto: 1, ri: festa, vento: sopro(t, 60), ...(festa > 0.02 ? {} : { pegaE: [bx - W * 0.42, by + H * 0.42 - bate, 1], pegaD: [bx - W * 0.3 + bate, by + (foi > 0 ? 0 : H * 0.5), 1] }) }, mE);
  const pai = figura(F, Y - pula * 0.4, 31, { ...EM_PE, le: [-9, -3], ld: [9, 3], be: [50, 150], bd: [50, 150], cab: -8 }, { ...PAI, rosto: 1, ri: festa * 0.8, vento: sopro(t, F), pegaE: [F + 3.4, qy + 6.2, 1], pegaD: [F + 5.2, qy + 5.2, 1] });
  // (a perna dele, por cima do ombro do pai; as mãos do pai a seguram)
  const qb = 0.4 * Math.sin(t * 2.3);
  const perna = uniao([tubo([[F + 0.2, qy + 0.4, 1.25], [F + 3.2, qy + 0.9, 1.05], [F + 4.7, qy + 1.7, 0.85]]), tubo([[F + 4.7, qy + 1.7, 0.85], [F + 4.6 + qb, qy + 4.4, 0.8], [F + 4.4 + qb, qy + 6.9, 0.52]]), tubo([[F + 4.3 + qb, qy + 7.4, 0.5], [F + 5.9 + qb, qy + 7.9, 0.36]])], { k: 0.86, e: 0.36 });
  // em volta: quem amassa o barro, quem traz tijolos, a velha que olha
  const am = Math.sin(t * 5);
  const barro = figura(24, Y + 1.5, 30, { le: [-34, 8], ld: [26, 14], be: [38 + 10 * am, 60], bd: [44 + 10 * am, 66], inc: 26 + 6 * am - 22 * festa, cab: -10 }, { ...POVO[1], rosto: 1, vento: sopro(t, 20) });
  const cocho: VItem[] = [{ f: [[25, 43.4], [43, 43.4], [40.5, 48.6], [27.5, 48.6]], k: 0 }, { f: [[25, 43.4], [43, 43.4], [40.5, 48.6], [27.5, 48.6]], k: 0.4, t: 0 }, { p: [[25, 43.4], [43, 43.4], [40.5, 48.6], [27.5, 48.6], [25, 43.4]], e: 0.6 }, { f: roda(34, 43.2, 7.4, 14, 1.5), k: 0.8, t: 5 }, { p: [[30.5 + am * 2, 30], [34 + am * 2.6, 43.4]], e: 0.7 }];
  const velha = figura(95, Y + 1.5, 29, { ...EM_PE, be: [mix(28, -150, festa), mix(96, -172, festa)], bd: [mix(-20, 150, festa), mix(-100, 172, festa)], inc: -4, cab: -6 }, { ...VELHA, rosto: -1, ri: festa, vento: sopro(t, 95) });
  // o monte de tijolos que sobrou
  const pi: VItem[] = [];
  for (const [a, b] of [[86.6, 45.4], [84.6, 48.6], [89.6, 48.7]]) pi.push(...tijolo(a, b, 5.2, 3.1));
  const po2: VItem[] = [];
  if (t > PO && t < PO + 0.7) for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.28; const d = (t - PO) * 16; po2.push({ dot: [vx + Math.cos(a) * (3 + d * 0.5), vy + Math.sin(a) * (2 + d * 0.3) + d * d * 0.05, 0.4 * (1 - (t - PO) / 0.7) + 0.1], t: 2 }); }
  c.g.push({ i, ferve: 0, treme: 0.05 }, { i: [...es, ...pi, ...sombraNoChao(24, Y + 1.5, 30), ...sombraNoChao(F, Y, 34), ...barro, ...cocho, ...velha], ferve: 2 }, { i: t < PO ? [...menino, ...tj, ...pai, ...perna] : [...tj, ...menino, ...pai, ...perna], ferve: 2 }, { i: po2 });
  return c;
};

// 3 · na praça, a mesa de lance entre os dois: esbarram, o jarro cai e se parte, e um aponta para o outro
const BATE = 0.38;
const QUEBRA = 0.72;
export const jarroCai = (t: number): VCena => {
  const c = cidadeDia(t + 3, { p: [6.5, 1.9, 1.2], yaw: 0, pitch: 3, f: 62 }, { extra: [{ x: 4.1, z: 6.3, h: 1.12, p: { ...EM_PE, be: [40, 80], bd: [30, 70], cab: 4 }, r: { ...MENINO, rosto: 1 } }], ceu: undefined }).cena;
  const Y = 55.5;
  const an = Math.max(0, t - BATE);
  const re = salta(t, BATE, BATE + 0.55);
  const ax = mix(mix(33, 49, t / BATE > 1 ? 1 : t / BATE), 31, re);
  const bx = mix(mix(86, 69, t / BATE > 1 ? 1 : t / BATE), 89, re);
  const susto = salta(t, BATE, BATE + 0.2) * (1 - de(t, 1.05, 1.35));
  const aA = salta(t, 1.35, 1.6);
  const aB = salta(t, 1.75, 2.0);
  const trA = 3 * Math.sin(t * 10) * aA;
  const trB = 3 * Math.sin(t * 11 + 1) * aB;
  const olha = de(t, 0.8, 1.0) * (1 - de(t, 1.3, 1.5)); // (os dois olham o chão)
  const anda = (d: number): Pose => andando(2 + t * 7, d);
  const abre = (d: number): Pose => ({ le: [-20, -6], ld: [22, 6], be: [-70, -110], bd: [70, 110], inc: -d * 13, cab: d * 8 });
  const ap = (d: number, k: number, s: number): Pose => ({ le: d > 0 ? [-20, -8] : [-24, -2], ld: d > 0 ? [24, 2] : [20, 8], be: d > 0 ? [-24, -40 - 10 * s] : [mix(-20, -64 + s, k), mix(-10, -101 + s, k)], bd: d > 0 ? [mix(20, 64 - s, k), mix(10, 101 - s, k)] : [24, 40 + 10 * s], inc: d * (4 + 7 * k + 0.6 * s), cab: d * -4 });
  const pA = mistura(t < BATE ? anda(1) : mistura(abre(1), ap(1, 0, 0), 1 - susto), ap(1, 1, trA), cl(aA));
  const pB = mistura(t < BATE ? { ...anda(-1), inc: 5 } : mistura(abre(-1), ap(-1, 0, 0), 1 - susto), ap(-1, 1, trB), cl(aB));
  pA.cab = (pA.cab ?? 0) + 20 * olha;
  pB.cab = (pB.cab ?? 0) - 20 * olha;
  const i: VItem[] = [...chaoDia(49), ...sombraNoChao(ax, Y, 40), ...sombraNoChao(bx, Y, 38)];
  // o jarro: da cabeça dela, no ar, no chão; e os cacos
  const JX = 60;
  if (t >= BATE && t < QUEBRA) { const u = an / (QUEBRA - BATE); i.push(...jarro(mix(60.5, JX, u), mix(41, Y - 0.4, u) - 13 * u * (1 - u) * 4 * 0.5, 15, -150 * u)); }
  if (t >= QUEBRA) {
    const q = rnd(77);
    const u = 1 - Math.exp(-(t - QUEBRA) * 5);
    // (a água que havia nele se abre no chão, e respinga)
    i.push({ f: roda(JX + 1, Y + 0.4, 13 * u, 18, 1.8 * u), k: 0 }, { f: roda(JX + 1, Y + 0.4, 13 * u, 18, 1.8 * u), k: 0.12, t: 4 }, { p: roda(JX + 1, Y + 0.4, 13 * u, 18, 1.8 * u), fino: true, t: 1 });
    const v = t - QUEBRA;
    for (let k = 0; k < 22; k++) { const a = -Math.PI * q(); const s = 14 + 22 * q(); const y = Y + Math.sin(a) * s * v + 60 * v * v; if (y < Y + 0.5) i.push({ dot: [JX + Math.cos(a) * s * v, y, 0.3 + 0.2 * q()], t: 2 }); }
    for (let k = 0; k < 11; k++) {
      const d = (k - 5) * 2.5 + (q() - 0.5) * 2;
      const h = 5 + 9 * q();
      const w = cl(v / (0.32 + 0.02 * k));
      i.push(...cacoBarro(JX + d * w, Y - 0.2 - 4 * h * w * (1 - w) + (k % 3) * 0.55, k === 4 ? 3 : 1.3 + 1.1 * q(), q() * 6 + 5 * w * (1 - w) * 2, k + 7));
    }
  }
  const A = figura(ax, Y, 40, pA, { ...UM_A, rosto: 1, dedoD: aA > 0.3, vento: sopro(t, ax) });
  const B = figura(bx, Y, 39, pB, { ...UM_B, rosto: -1, dedoE: aB > 0.3, vento: sopro(t, bx), ...(t < BATE ? { pegaE: [bx - 11.6, 31.5, -1], pegaD: [bx - 5.6, 38.5, -1] } : {}) });
  const J: VItem[] = t < BATE ? jarro(bx - 8.2, 41.5 + 0.5 * Math.sin(t * 14), 15, -5) : [];
  // (o encontrão: os riscos do choque, onde os dois se batem)
  const ch = t >= BATE - 0.04 && t < BATE + 0.2 ? Array.from({ length: 9 }, (_, k): VItem => { const a = (k / 9) * 6.283 + 0.3; const r0 = 5 + 16 * (t - BATE + 0.04); return { p: [[59 + Math.cos(a) * r0, 27 + Math.sin(a) * r0], [59 + Math.cos(a) * (r0 + 4.5), 27 + Math.sin(a) * (r0 + 4.5)]], e: 0.6, t: 2 }; }) : [];
  c.g.push({ i: [...i, ...B, ...J, ...A, ...ch], ferve: 2 });
  return c;
};

// 4 · a laje, um pouco de cima e da direita. O dado entra rolando, sobe numa quina, balança… e cai para a esquerda: UM em cima. No mesmo instante, os dois
// dedos que apontavam baixam. (O SEIS nunca aparece: ele rola com o UM de frente para nós, como uma roda; depois o vira para a direita; e cai com ele para cima)
const QUINA = 1.2; // (sobe na quina)
const PARA = 2.36; // (o toque final)
const V4: M3 = junta(gx(33), gy(-27));
const S4 = 7.6;
export const naQuina = (t: number): VCena => {
  // do espaço da laje (a unidade é meia aresta do dado; y = 0 no tampo) para o desenho
  const at = (x: number, y: number, z: number): number[] => { const q = vez(V4, [x, y - 1, z]); const f = 1 / (1 - q[2] * 0.012); return [60 + q[0] * S4 * f, 30.5 - q[1] * S4 * f]; };
  const c = cidadeDia(t + 9, { p: [6.2, 2.7, 5.6], yaw: -8, pitch: -4, f: 62 }, { so: true, semMesa: true }).cena;
  // ── o dado: onde está e como está virado ──
  const deitado = gz(-90); // (UM à direita, DOIS na frente; o TRÊS embaixo)
  let W: M3;
  let x: number;
  let y = 1;
  let psi = 0;
  if (t < 0.78) {
    const u = 1 - (1 - t / 0.78) ** 1.5;
    const th = -270 * (1 - u); // (três quartos de volta, com o UM de frente)
    W = junta(gz(th), junta(gy(-90), deitado));
    x = 4.4 + 6 * (1 - u);
    const r = ((th % 90) + 90) % 90;
    y = Math.SQRT1_2 * 2 * Math.cos((r - 45) * (Math.PI / 180));
  } else if (t < 1.02) {
    const u = suave((t - 0.78) / 0.24); // (escorrega e vira)
    W = junta(gy(-90 * (1 - u)), deitado);
    x = mix(4.4, 2, u);
  } else {
    if (t < QUINA) psi = 49 * Math.sin((((t - 1.02) / (QUINA - 1.02)) * Math.PI) / 2);
    else if (t < 2.12) { const s = t - QUINA; psi = 45 + 4.6 * Math.cos(s * 8.6) * Math.exp(-s * 1.25) + 0.7 * Math.sin(s * 23); }
    else if (t < PARA) psi = 45 + 45 * ((t - 2.12) / (PARA - 2.12)) ** 2.1;
    else psi = 90 - 5 * Math.exp(-(t - PARA) * 9) * Math.abs(Math.sin((t - PARA) * 22));
    W = junta(gz(psi), deitado);
    // (gira em volta da aresta de baixo, à esquerda: ela fica em x = 1)
    const a = ((45 - psi) * Math.PI) / 180;
    x = 1 + Math.SQRT2 * Math.sin(a);
    y = Math.SQRT2 * Math.cos(a);
  }
  const [dx, dy] = at(x, y, 0);
  const bateu = t - PARA;
  // ── a laje, com a barra de dentes, as marcas de tantos lances e o círculo gasto ──
  const mesa: VItem[] = [];
  const X0 = -7.2;
  const Z0 = -3.3;
  const top = [at(X0, 0, Z0), at(17, 0, Z0), at(17, 0, 9), at(X0, 0, 9)];
  const esp = [at(X0, 0, Z0), at(X0, 0, 9), at(X0, -1.5, 9), at(X0, -1.5, Z0)];
  mesa.push({ f: esp, k: 0 }, { f: top, k: 0 }, { f: top, k: 0.36, t: 5 }, { p: [top[1], top[0], top[3]], e: 0.95 });
  mesa.push({ p: Array.from({ length: 57 }, (_, n) => at(X0 + 0.55 + n * 0.42, 0, Z0 + (n % 2 ? 0.78 : 0.32))), t: 1 }, { p: [at(X0 + 1, 0, Z0 + 1.02), at(17, 0, Z0 + 1.02)], fino: true, t: 1 });
  mesa.push({ p: Array.from({ length: 29 }, (_, n) => at(X0 + (n % 2 ? 0.78 : 0.32), 0, Z0 + 0.55 + n * 0.42)), t: 1 }, { p: [at(X0 + 1.02, 0, Z0 + 1), at(X0 + 1.02, 0, 9)], fino: true, t: 1 });
  const q = rnd(404);
  for (let n = 0; n < 44; n++) { const a = X0 + 1.4 + q() * 17; const b = Z0 + 1.4 + q() * 7; const l = (q() - 0.5) * 0.9; mesa.push({ p: [at(a, 0, b), at(a + 0.5 * q(), 0, b + l)], fino: true, t: n % 3 ? 4 : 0 }); }
  const circ = (r: number) => Array.from({ length: 37 }, (_, n) => at(0.4 + Math.cos((n / 36) * 6.2832) * r, 0, 0.5 + Math.sin((n / 36) * 6.2832) * r));
  mesa.push({ p: circ(3.05), e: 0.5, t: 0 }, { p: circ(2.8), fino: true, t: 0 });
  // (a sombra do dado: para a direita, em riscos; encolhe quando ele se deita)
  const lg = 1.02 + 0.4 * Math.abs(Math.sin((psi * Math.PI) / 90));
  const alt = Math.max(0, y - 1);
  const so = [[x - lg, 1.05], [x + lg, 1.05], [x + lg + 2.2 + alt, 0.35], [x + lg + 2.2 + alt, -1.5], [x + lg, -1.1], [x - lg, -1.1]].map(([a, b]) => at(a, 0, b));
  mesa.push({ f: so, k: 0 });
  for (let n = 0; n < 6; n++) mesa.push({ p: [at(x + 0.6, 0, 0.95 - n * 0.4), at(x + lg + 2.1 + alt, 0, 0.3 - n * 0.36)], fino: true, t: 5 });
  // ── quem aponta, atrás, longe do olho; e o menino na beira da laje ──
  const cai = de(t, PARA, PARA + 0.42);
  const tr = (1 - cai) * (t < QUINA ? 1 : 0.35);
  const braço = (d: number, f: number): [number, number] => [d * mix(68 + 2.5 * tr * Math.sin(t * 10 + f), 9, cai), d * mix(101 + 2.5 * tr * Math.sin(t * 10 + f), 14, cai)];
  const ol = cl((dx - 60) / 50, -1, 1) * 8;
  const A = figura(6, 72.5, 84, { ...EM_PE, bd: braço(1, 0), be: [-12, -6], inc: 6 * (1 - cai), cab: 12 * cai + ol * 0.3 }, { ...UM_A, rosto: 1, dedoD: cai < 0.35, vento: sopro(t, 6) * 0.5 });
  const B = figura(112, 77, 82, { ...EM_PE, be: braço(-1, 2), bd: [12, 6], inc: -6 * (1 - cai), cab: -12 * cai + ol * 0.3 }, { ...UM_B, rosto: -1, dedoE: cai < 0.35, vento: sopro(t, 112) * 0.5 });
  const sobe = de(t, PARA + 0.1, PARA + 0.7);
  const K = 74;
  const my = 24.4 - 1.2 * sobe + 0.35 * Math.sin(t * 2);
  const menino = figura(87, my + K * 0.868, K, { ...EM_PE, cab: ol * 0.7, inc: 0 }, { ...MENINO, rosto: 0, vento: sopro(t, 87) });
  // (as mãos dele, na beira)
  const [m0, m1] = [at(1.5, 0, Z0 + 0.1), at(5.6, 0, Z0 + 0.1)];
  const dedos = [m0, m1].flatMap(([a, b]) => uniao([0, 1, 2, 3].map((n) => tubo([[a + n * 1.3, b - 0.9 + n * 0.33, 0.62], [a - 0.25 + n * 1.3, b + 1.15 + n * 0.33, 0.55]])), { k: 0.86, e: 0.4 }).concat([0.5, 1.5, 2.5].map((n): VItem => ({ p: [[a + n * 1.3, b - 0.7 + n * 0.33], [a - 0.2 + n * 1.3, b + 1.3 + n * 0.33]], apaga: true, fino: true }))));
  // ── o pó e os riscos do toque final ──
  const po: VItem[] = [];
  for (const [t0, f] of [[PARA, 1], [1.02, 0.35]]) {
    const s = t - t0;
    if (s < 0 || s > 0.55) continue;
    for (let n = 0; n < 12; n++) { const a = (n / 12) * 6.2832; const r = 1.35 + (1 - Math.exp(-s * 7)) * 1.25 * f; const p = at(x + Math.cos(a) * r, 0.12 + 0.25 * s, Math.sin(a) * r); po.push({ f: roda(p[0], p[1], (0.7 + 1.6 * s) * f + 0.2, 8, (0.5 + s) * f + 0.15), k: 0.55 * (1 - s / 0.55), t: 1, v: true }); }
  }
  const bri = de(t, PARA + 0.05, PARA + 0.2) * (1 - de(t, PARA + 0.55, PARA + 0.95));
  if (bri > 0) for (let n = 0; n < 9; n++) { const a = -Math.PI * (0.08 + (n / 8) * 0.84); po.push({ p: [[60 + Math.cos(a) * 14, 28 + Math.sin(a) * 13.5], [60 + Math.cos(a) * (14 + 4.5 * bri), 28 + Math.sin(a) * (13.5 + 4.5 * bri)]], e: 0.55 * bri, t: 2 }); }
  const corre: VItem[] = [];
  if (t < 0.8) for (let n = 0; n < 5; n++) { const p = at(x + 1.6 + n * 0.3, 0.5 + n * 0.35, 0.6 - n * 0.3); const w = at(x + 3.4 + n * 0.5, 0.5 + n * 0.35, 0.6 - n * 0.3); corre.push({ p: [p, w], fino: n % 2 === 0, t: 1 }); }
  const tre = bateu > 0 && bateu < 0.3 ? 0.5 * Math.exp(-bateu * 12) * Math.sin(bateu * 70) : 0;
  c.g.push({ i: [...longe(A, 5), ...longe(B, 5)], ferve: 3 }, { i: menino, ferve: 3 }, { i: mesa, ferve: 0, treme: 0.05 }, { i: dedos, ferve: 3 }, { i: po }, { i: corre }, { i: dado(dx, dy, S4, junta(V4, W)), ferve: 3, treme: 0.1 });
  if (tre) for (const g of c.g) g.dy = tre;
  return c;
};

// 5 · os dois de joelhos: um segura o jarro, o outro encaixa o último caco. Riem, e um passa o braço no ombro do outro
const ENCAIXA = 1.7;
export const consertam = (t: number): VCena => {
  const c = cidadeDia(t + 14, { p: [6.5, 1.75, 1.6], yaw: 0, pitch: 4, f: 62 }).cena;
  const Y = 47.4;
  const H = 46;
  const jy = Y + 0.6;
  const u = suave((t - 0.15) / (ENCAIXA - 0.15));
  const ri = de(t, 2.15, 2.6);
  const junto = suave((t - 2.3) / 0.75);
  const bob = ri * Math.abs(Math.sin(t * 8.2)) * 0.9;
  const ax = mix(37, 47, junto);
  const bx = mix(84, 71.5, junto);
  const joelho = (d: number, i: number): Pose => ({ le: [d * 16, d * -84], ld: [d * 4, d * -88], be: [d * 40, d * 80], bd: [d * 40, d * 80], inc: d * i });
  const at = noJarro(60, jy, 17.5, 0);
  const alvo = at([0.22, -0.48]);
  const cx = mix(alvo[0] + 13, alvo[0], u);
  const cy = mix(alvo[1] - 6, alvo[1], u) - 3 * Math.sin(u * Math.PI) + (t < ENCAIXA && t > 1.35 ? 0.3 * Math.sin(t * 30) : 0);
  const aperta = t > ENCAIXA && t < 2.2 ? 0.7 * Math.sin((t - ENCAIXA) * 14) ** 2 : 0;
  const omb = [bx - 1.5, Y - 27 + bob];
  const A = figura(ax, Y - bob * 0.4, H, { ...joelho(1, 15 - 9 * ri), cab: 12 - 26 * ri + 5 * ri * Math.sin(t * 8.2) }, { ...UM_A, rosto: 1, ri, vento: sopro(t, ax), pegaE: [53.2 + junto, jy - 5.5 - aperta * 0.3, 1], pegaD: junto > 0 ? [mix(55, omb[0], junto), mix(jy - 12, omb[1], junto) - 5 * Math.sin(junto * Math.PI), mix(1, -1, junto) > 0 ? 1 : -1] : [55.4, jy - 11.5, 1] });
  const B = figura(bx, Y - ri * Math.abs(Math.sin(t * 8.2 + 1)) * 0.35, H * 0.97, { ...joelho(-1, 15 - 10 * ri), cab: -12 + 27 * ri - 5 * ri * Math.sin(t * 7.6) }, { ...UM_B, rosto: -1, ri, vento: sopro(t, bx), pegaD: [68.6, jy - 5, -1], pegaE: [cx + 1.8 - aperta, cy - 0.6, -1] });
  // (o braço dele passa por trás do pescoço dela, e a mão aparece no outro ombro)
  const mo = de(t, 2.85, 3.05);
  const mao = mo > 0 ? uniao([0, 1, 2, 3].map((n) => tubo([[bx + 4 + n * 0.22, Y - 25.2 + bob + n * 0.78, 0.5], [bx + 4 - 2.1 * mo + n * 0.1, Y - 24.7 + bob + n * 0.86, 0.42]])), { k: 0.86, e: 0.42 }) : [];
  const J = jarro(60, jy, 17.5, 0, { racha: true, falta: t < ENCAIXA });
  // (o último caco, na mão dela)
  const k17 = 17.5;
  const cc = FALTA_JARRO.map(([a, b]) => { const g = 0.5 * (1 - u); const p = (a - 0.22) * k17; const q = (b + 0.48) * k17; return [cx + p * Math.cos(g) - q * Math.sin(g), cy + p * Math.sin(g) + q * Math.cos(g)]; });
  const caquinho: VItem[] = t < ENCAIXA ? [{ f: cc, k: 0 }, { f: cc, k: 0.75, t: 1 }, { p: [...cc, cc[0]], e: 0.5 }] : [];
  const br: VItem[] = [];
  const bk = de(t, ENCAIXA, ENCAIXA + 0.12) * (1 - de(t, ENCAIXA + 0.4, ENCAIXA + 0.7));
  if (bk > 0) for (let n = 0; n < 8; n++) { const a = (n / 8) * 6.2832 + 0.3; br.push({ p: [[alvo[0] + Math.cos(a) * 5.4, alvo[1] + Math.sin(a) * 5], [alvo[0] + Math.cos(a) * (5.4 + 3 * bk), alvo[1] + Math.sin(a) * (5 + 3 * bk)]], e: 0.5 * bk, t: 2 }); }
  // o menino, de pé, que viu tudo; um passarinho no chão
  const kid = figura(105, Y + 0.6, 29, { ...EM_PE, be: [-20, -8], bd: [mix(20, 40, ri), mix(40, 130, ri)], inc: -5 + 2 * ri, cab: -4 + 4 * ri * Math.sin(t * 7) }, { ...MENINO, rosto: -1, ri: ri * 0.9, vento: sopro(t, 105) });
  const i: VItem[] = [...chaoDia(41), ...sombraNoChao(ax, Y + 0.4, 30), ...sombraNoChao(bx, Y + 0.4, 30), ...sombraNoChao(61, jy, 15, 4), ...sombraNoChao(105, Y + 0.6, 27)];
  for (const [x, n] of [[49, 1], [71.5, 2], [66.5, 3]]) i.push(...cacoBarro(x, jy + 1.6 + (n % 2), 0.7, n, n + 20));
  c.g.push({ i, ferve: 2 }, { i: junto > 0.02 ? [...A, ...B, ...mao, ...kid] : [...A, ...kid], ferve: 2 }, { i: J, ferve: 4 }, { i: junto > 0.02 ? [] : [...caquinho, ...B], ferve: 2 }, { i: br });
  return c;
};

// 6 · o celeiro da cidade, de dentro do escuro: a porta se abre; os potes, mais altos que uma pessoa, todos partidos; e, no pó claro do grão, uma fileira de
// pegadas sai de perto de nós para a porta, onde a cidade está parada
// um pote do tamanho de duas pessoas: a boca, o gargalo, as duas asas, o ombro, a barra de dentes; e uma falta grande, de três pontas, com as rachas saindo dela,
// por onde o grão escorreu. `sem` = sem o gargalo (é o pedaço que vão pôr na mesa)
const pote = (x: number, y: number, h: number, seed: number, luz: number, sem = false): VItem[] => {
  const q = rnd(seed * 53 + 7);
  const l = x < 60 ? 1 : -1; // (o lado da porta: a luz)
  const at = ([a, b]: number[]) => [x + a * l * h * 0.86, y + b * h];
  const t = luz > 0.6 ? 0 : 5;
  const tc = luz > 0.6 ? undefined : luz > 0.3 ? 1 : 5;
  const e = 0.35 + 0.012 * h;
  const lado1 = [[0.2, 0], [0.38, -0.1], [0.49, -0.29], [0.48, -0.46], [0.38, -0.61], [0.25, -0.7]];
  const cima = sem ? [[0.27, -0.73], [0.2, -0.69], [0.14, -0.78], [0.05, -0.7], [-0.03, -0.76], [-0.11, -0.68], [-0.2, -0.77], [-0.27, -0.7]] : [[0.15, -0.77], [0.135, -0.86], [0.2, -0.93], [0.2, -0.97], [-0.2, -0.97], [-0.2, -0.93], [-0.135, -0.86], [-0.15, -0.77]];
  const c = [...lado1, ...cima, ...[...lado1].reverse().map(([a, b]) => [-a, b])].map(at);
  const o: VItem[] = [];
  if (!sem) for (const m of [-1, 1]) { const asa = [[0.14, -0.86], [0.27, -0.92], [0.37, -0.85], [0.38, -0.7], [0.32, -0.63]].map(([a, b]) => [...at([a * m, b]), 0.026 * h]); o.push({ f: tubo(asa)(0.6), k: 0 }, { f: tubo(asa)(0.2), k: 0.95, t: tc ?? 0 }, { f: tubo(asa)(-0.4), k: 0 }, { f: tubo(asa)(-0.4), k: 0.2 + 0.3 * luz, t }); }
  if (sem) { const tr = Array.from({ length: 13 }, (_, k) => at([Math.cos((k / 12) * Math.PI) * 0.27, -0.7 - Math.sin((k / 12) * Math.PI) * 0.09 - (k % 2) * 0.02])); o.push({ f: tr, k: 0 }, { p: tr, e: e * 0.7, t: 5 }); }
  o.push({ f: c, k: 0 }, { f: c, k: 0.14 + 0.22 * luz, t });
  // (a volta do bojo: a luz de um lado, a sombra do outro, em riscos curvos)
  o.push({ f: [[0.14, -0.84], [0.25, -0.7], [0.38, -0.61], [0.48, -0.46], [0.49, -0.29], [0.38, -0.1], [0.2, 0], [0.32, -0.2], [0.35, -0.42], [0.2, -0.64]].map(at), k: 0.65 * luz, t: 1, v: true });
  for (const m of [-0.43, -0.35, -0.26]) o.push({ p: [-0.6, -0.46, -0.3, -0.14].map((b) => at([m * (1 - 1.6 * (b + 0.4) ** 2), b])), c: true, fino: true, t: 4 });
  const banda = (v: number, w: number, d: number) => Array.from({ length: 21 }, (_, k) => { const a = -1 + k / 10; return at([a * w, v + (k % 2 ? d : -d) + 0.05 * Math.sqrt(1 - a * a)]); });
  o.push({ p: banda(-0.6, 0.4, 0.024), e: 0.015 * h, t: tc }, { p: banda(-0.67, 0.31, 0), c: true, fino: true, t: tc }, { p: banda(-0.53, 0.45, 0), c: true, fino: true, t: tc });
  // a falta: três pontas, a beira grossa do barro, o escuro dentro; as rachas correm das pontas
  const fa = [[-0.02, -0.43], [0.1, -0.4], [0.19, -0.42], [0.33, -0.37], [0.27, -0.27], [0.24, -0.16], [0.17, -0.06], [0.1, -0.17], [0.07, -0.27], [0.0, -0.35]];
  const me = [0.13, -0.29];
  o.push({ f: fa.map(at), k: 0 }, { f: fa.map(at), k: 0.7, t: tc ?? 1 }, { f: fa.map(([a, b]) => at([mix(me[0], a, 0.8) + 0.012, mix(me[1], b, 0.82) + 0.006])), k: 0 }, { p: [...fa, fa[0]].map(at), e: 0.011 * h, t: tc });
  for (const r of [[[-0.02, -0.43], [-0.1, -0.41], [-0.16, -0.46], [-0.27, -0.43]], [[-0.1, -0.41], [-0.13, -0.33]], [[0.33, -0.37], [0.38, -0.42], [0.44, -0.41]], [[0.07, -0.27], [0.0, -0.23], [-0.05, -0.15], [-0.14, -0.12]], [[0.1, -0.4], [0.08, -0.48], [0.12, -0.52]]]) o.push({ p: r.map(at), apaga: true, e: 0.014 * h });
  if (!sem) {
    const bo = (w: number, d: number) => Array.from({ length: 21 }, (_, k) => at([Math.cos((k / 20) * 6.2832) * w, -0.965 + Math.sin((k / 20) * 6.2832) * d]));
    o.push({ p: [...c, c[0]], e, t: tc }, { f: bo(0.2, 0.042), k: 0 }, { f: bo(0.2, 0.042), k: 0.8, t: tc ?? 1 }, { p: bo(0.2, 0.042), e: 0.01 * h, t: tc }, { f: bo(0.15, 0.027), k: 0 });
  } else o.push({ p: [...c, c[0]], e, t: tc });
  // (o grão que escorreu)
  const [gx0, gy0] = at([0.17, -0.09]);
  const gl = chapa([[gx0 - 0.4 * h, y + 0.05 * h], [gx0 - 0.18 * h, y - 0.04 * h], [gx0 - 0.03 * h, gy0], [gx0 + 0.04 * h, gy0], [gx0 + 0.19 * h, y - 0.03 * h], [gx0 + 0.42 * h, y + 0.05 * h]], 2)(0);
  o.push({ f: gl, k: 0 }, { f: gl, k: 0.42 + 0.45 * luz, t: luz > 0.6 ? 1 : 5 });
  for (let k = 0; k < 12; k++) o.push({ dot: [gx0 + (q() - 0.5) * 0.6 * h, y - q() * 0.05 * h, 0.2 + 0.1 * q()], t: 3 });
  return o;
};
const pegada = (x: number, y: number, s: number, l: number, g: number): VItem[] => {
  const ac = 0.62; // (visto de cima, deitado no chão)
  const at = (a: number, b: number) => [x + (a * Math.cos(g) - b * Math.sin(g)) * s, y + (a * Math.sin(g) + b * Math.cos(g)) * s * ac];
  const sola = chapa([[-0.13, 0.5], [0.13, 0.5], [0.15, 0.22], [0.1 + 0.02 * l, 0], [0.22 - 0.02 * l, -0.26], [0.1, -0.42], [-0.12, -0.42], [-0.22 - 0.02 * l, -0.26], [-0.1 + 0.02 * l, 0], [-0.15, 0.22]].map(([a, b]) => at(a, b)), 2)(0);
  const o: VItem[] = [{ f: sola, k: 0 }];
  for (let k = 0; k < 5; k++) { const p = at((-0.2 + k * 0.105) * l, -0.56 + 0.028 * k * k * 0.7); o.push({ f: roda(p[0], p[1], (k ? 0.048 : 0.08) * s, 8, (k ? 0.045 : 0.07) * s), k: 0 }); }
  return o;
};
export const celeiro = (t: number): VCena => {
  const ab = suave((t - 0.25) / 0.8); // (as duas folhas se abrem)
  const luz = ab;
  const PX = 13.5 * ab + 0.35;
  const TY = 1.5;
  const BY = 32;
  const g: VCena['g'] = [];
  const M = 60;
  // lá fora, o dia: a claridade, a rua, a cidade parada
  const por = [[M - PX, BY], [M - PX, TY + 3], [M - PX * 0.6, TY + 0.6], [M, TY], [M + PX * 0.6, TY + 0.6], [M + PX, TY + 3], [M + PX, BY]];
  const foraC: VItem[] = [{ f: por, k: 0 }, { f: por, k: 0.42, t: 1 }];
  if (ab > 0.15) {
    for (const [x, w, y] of [[45, 10, 13], [54, 6, 17], [66, 7, 16], [72, 9, 11]]) { const f = [[x, 27], [x, y], [x + w, y], [x + w, 27]]; foraC.push({ f, k: 0 }, { f, k: 0.3, t: 5 }, { p: f, t: 1 }, { p: Array.from({ length: 9 }, (_, n) => [x + (n * w) / 8, y + 1.1 + (n % 2 ? 0.9 : 0)]), fino: true }); }
    foraC.push({ f: [[40, 27], [80, 27], [80, BY], [40, BY]], k: 0 }, { f: [[40, 27], [80, 27], [80, BY], [40, BY]], k: 0.7, t: 1 });
  }
  // quem está à porta
  const chega = de(t, 1.0, 1.7);
  const TURMA: [number, number, number, typeof PAI, Pose][] = [
    [52, 30.6, 20, POVO[0], { ...EM_PE, be: [-50, 165], bd: [50, -165], cab: 6 }],
    [68.5, 30.4, 20.5, POVO[2], { ...EM_PE, bd: [16, -20], cab: -7 }],
    [60.5, 30.6, 21, POVO[3], { ...EM_PE, cab: 3 }],
    [56.6, 32.4, 21.5, PAI, { ...EM_PE, bd: [24, 60], cab: 8 }],
    [72, 32.6, 20.5, UM_B, { ...EM_PE, be: [-28, 128], cab: -8 }],
    [48.4, 32.8, 21, UM_A, { ...EM_PE, bd: [34, 20], cab: 9 }],
  ];
  const povo: VItem[] = [];
  if (ab > 0.2) for (const [n, [x, y, h, r, p]] of TURMA.entries()) povo.push(...figura(x, y + 0.2 * Math.sin(t * 1.4 + n), h, { ...p, cab: (p.cab ?? 0) * chega }, { ...r, rosto: 0, cheio: 0.42, vento: sopro(t, x) }));
  // (a velha e o menino, na frente: ela o segura; ele aponta as pegadas)
  if (ab > 0.2) povo.push(...figura(66, 34 + 1.6 * chega, 22.5, { ...EM_PE, be: [mix(-14, -34, chega), mix(-6, 20, chega)], bd: [16, mix(6, -150, chega)], cab: -8 * chega }, { ...VELHA, rosto: 0, vento: sopro(t, 66) }), ...figura(61, 35 + 1.8 * chega, 13.5, { ...EM_PE, be: [mix(-14, -38, chega), mix(-6, -34, chega)], cab: 9 * chega }, { ...MENINO, rosto: 0, dedoE: chega > 0.5, vento: sopro(t, 61) }));
  // a parede em volta da porta, preta, com as fiadas que a luz raspa; e as folhas abertas para fora
  const pa: VItem[] = [];
  const fora1 = [[-6, -14], [M - PX, -14], [M - PX, BY], [-6, BY]];
  const fora2 = [[M + PX, -14], [126, -14], [126, BY], [M + PX, BY]];
  const cima = [[M - PX - 0.3, -14], [M + PX + 0.3, -14], [M + PX + 0.3, TY + 3], [M + PX * 0.6, TY + 0.6], [M, TY], [M - PX * 0.6, TY + 0.6], [M - PX - 0.3, TY + 3]];
  for (const f of [fora1, fora2, cima]) pa.push({ f, k: 0 });
  for (let r = 0; r < 9; r++) {
    const y = -10 + r * 4.8;
    for (const l of [-1, 1]) {
      const x0 = y > TY ? PX + 2.4 : 0;
      pa.push({ p: [[M + l * x0, y], [M + l * 62, y]], fino: true, t: 4 });
      for (let k = 0; k < 6; k++) { const x = PX + 4 + k * 8.6 + (r % 2) * 4.3; pa.push({ p: [[M + l * x, y], [M + l * x, y + 4.8]], fino: true, t: 4 }); }
    }
  }
  const bat = [[M - PX, BY], [M - PX, TY + 3], [M - PX * 0.6, TY + 0.6], [M, TY], [M + PX * 0.6, TY + 0.6], [M + PX, TY + 3], [M + PX, BY]];
  pa.push({ p: bat, e: 2.2, t: 5 }, { p: bat, e: 0.8 });
  // o chão: o pó do grão, claro onde a luz da porta cai
  const ch: VItem[] = [{ f: [[-6, BY], [126, BY], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, BY], [126, BY], [126, 64], [-6, 64]], k: 0.2, t: 4 }];
  const fx = [[M - PX, BY], [M + PX, BY], [M + PX * 3.5, 64], [M - PX * 3.5, 64]];
  ch.push({ f: fx, k: 0.62 * luz, t: 1, v: true });
  const q = rnd(606);
  for (let k = 0; k < 150; k++) { const v = q(); const y = BY + 1 + v * 27; const x = M + (q() - 0.5) * (30 + 110 * v); const d = Math.abs(x - M) < PX * (1 + 2.5 * ((y - BY) / 32)); ch.push({ dot: [x, y, 0.14 + 0.3 * v], t: d && luz > 0.4 ? 3 : 4 }); }
  // as pegadas: de perto de nós até a porta
  for (let k = 0; k < 10; k++) {
    const v = (1 - k / 10) ** 1.6;
    const y = BY + 3 + v * 21;
    const s = mix(2, 10.5, v);
    const l = k % 2 ? 1 : -1;
    ch.push(...pegada(mix(60, 52, v) + 1.8 * Math.sin(k * 0.8) * v + l * s * 0.42, y, s, l, 0.1 * l + 0.1 * v));
  }
  // os potes, dos dois lados
  const pt: VItem[] = [];
  for (const [x, y, h, sd, lu, an] of [[33.5, 36, 30, 4, 1, 0], [87.5, 36.5, 31, 9, 1, 0], [13, 46, 44, 2, 0.6, 1], [108, 47, 45, 5, 0.6, 0]]) pt.push(...pote(x, y, h, sd, 0.1 + lu * luz * 0.9, !!an));
  // (o gargalo do primeiro, caído ao pé dele)
  pt.push({ f: roda(31, 54.6, 17, 16, 3), k: 0 }, ...gargalo(20.5, 48.5, 17, 78, 0.45).map((v): VItem => ('f' in v && luz < 0.6 ? { ...v, k: v.k * 0.5 } : v)));
  for (const [x, y, r2, n] of [[42, 42, 3, 1], [79, 44, 3.6, 2], [88, 54, 5, 4], [36, 46.5, 2, 5], [84, 47.5, 2, 6], [96, 50.5, 2.6, 7]]) pt.push(...cacoBarro(x, y, r2, n * 1.3, n + 30, luz > 0.6 ? 0 : 5));
  // (um deles ainda escorre)
  const fio: VItem[] = [];
  for (let k = 0; k < 16; k++) { const u = (k / 16 + t * 1.6) % 1; fio.push({ dot: [101.5 - 4 * u, 33.5 + 12 * u * u, 0.3], t: 2 }); }
  fio.push({ p: [[101.5, 33.5], [99, 38], [97.8, 45]], c: true, fino: true });
  // (o pó que boia na luz)
  const po: VItem[] = [{ f: [[M - PX, TY + 4], [M + PX, TY + 4], [M + PX * 3.1, 60], [M - PX * 3.1, 60]], k: 0.09 * luz, t: 1, v: true }];
  for (let k = 0; k < 46; k++) { const x = M + (q() - 0.5) * 66; const y = 4 + ((q() * 50 + t * (0.8 + q())) % 50); if (Math.abs(x - M) < PX * (1 + (1.9 * (y - TY)) / 60)) po.push({ dot: [x + 0.8 * Math.sin(t + k), y, 0.16 + 0.12 * q()], t: 2 }); }
  g.push({ i: foraC, ferve: 0 }, { i: povo, ferve: 2 }, { i: pa, ferve: 0 }, { i: ch, ferve: 0 }, { i: pt, ferve: 0 }, { i: fio }, { i: po });
  return { g, dia: 1, escuro: 0.62 - 0.2 * luz };
};

// 7 · a praça, a prumo: cheia, e partida em duas; no meio, uma faixa de chão vazio com a mesa e o dado. Todos de um lado apontam para os do outro
interface DeCima {
  x: number;
  y: number;
  a: number; // para onde olha (radianos; 0 = direita)
  c: 0 | 1 | 2 | 3; // o cabelo: curto, solto, pano, coque
  s: number;
  f: number;
  quando: number;
  so?: boolean; // com a mão na cabeça, em vez de apontar
}
const deCima = (p: DeCima, x: number, y: number, ap: number, t: number, z: number): VItem[] => {
  const s = p.s * z;
  // (a câmera está no alto, no meio: o que é mais alto foge do meio)
  const fg = (k: number): number[] => [60 + (x - 60) * (1 + k), 25 + (y - 25) * (1 + k)];
  const g = p.a + 0.07 * Math.sin(t * 2 + p.f) + 0.05 * ap * Math.sin(t * 9 + p.f);
  const ca = Math.cos(g);
  const sa = Math.sin(g);
  const at = (c: number[], a: number, b: number) => [c[0] + (a * ca - b * sa) * s, c[1] + (a * sa + b * ca) * s];
  const pe = fg(0);
  const om = fg(0.045);
  const ca2 = fg(0.07);
  const o: VItem[] = [];
  // a sombra: para a direita e para baixo, em riscos
  const so = [[pe[0] - 1.1 * s, pe[1] + 0.9 * s], [pe[0] + 0.8 * s, pe[1] - 1.2 * s], [pe[0] + 3.2 * s, pe[1] + 0.6 * s], [pe[0] + 3 * s, pe[1] + 1.8 * s], [pe[0] + 1.5 * s, pe[1] + 2.2 * s]];
  o.push({ f: so, k: 0 });
  for (const k of [0.5]) o.push({ p: [[mix(so[0][0], so[1][0], k), mix(so[0][1], so[1][1], k)], [mix(so[4][0], so[2][0], k), mix(so[4][1], so[2][1], k)]], fino: true, t: 5 });
  // os pés, os ombros, o braço que aponta, a cabeça
  const E = 0.3;
  o.push(...uniao([-1, 1].map((l) => tubo([[...at(pe, 0.1, l * 0.55), 0.36 * s], [...at(pe, 1.05 + 0.2 * l * Math.sin(p.f), l * 0.6), 0.3 * s]])), { k: 0.8, e: E }));
  const ob = [-1, 1].map((l) => at(om, 0, l * 1.35));
  const l = p.f % 2 > 1 ? 1 : -1;
  const on = ob[l > 0 ? 1 : 0];
  const br = p.so ? [at(om, 0.7, l * 2.2), at(ca2, 0.35, l * 0.9)] : [at(on, mix(0.5, 1.75, ap), l * mix(0.3, 0.1, ap)), at(on, mix(0.7, 3.5, ap), l * mix(0.1, -0.35, ap))];
  o.push(...uniao([tubo([[...ob[0], 0.72 * s], [...at(om, -0.12, 0), 0.98 * s], [...ob[1], 0.72 * s]]), tubo([[...on, 0.62 * s], [mix(on[0], br[0][0], 0.7), mix(on[1], br[0][1], 0.7), 0.52 * s]])], { k: 0.42, e: E }));
  const dd = p.so ? [] : [tubo([[...br[1], 0.3 * s], [...at(br[1], 0.95 * ap + 0.3, 0), 0.15 * s]])];
  o.push(...uniao([tubo([[...br[0], 0.38 * s], [...br[1], 0.36 * s]]), ...dd], { k: 0.86, e: E }));
  if (p.c === 1) o.push(...uniao([tubo([[...at(ca2, -0.2, 0), 0.75 * s], [...at(om, -1.3, 0), 0.62 * s]])], { k: 0.15, e: E, t: 0 }));
  const R = 0.98 * s;
  o.push(...uniao([(d) => roda(ca2[0] + ca * 0.16 * s, ca2[1] + sa * 0.16 * s, R + d, 14)], p.c === 2 ? { k: 0.7, e: E, t: 1 } : { k: 0.18, e: E, t: 0 }));
  // (o nariz e a testa, do lado para onde olha; os fios que saem do redemoinho)
  o.push({ f: roda(...(at(ca2, 1.05, 0) as [number, number]), 0.24 * s, 7), k: 0.95 });
  if (p.c !== 2) for (const k of [-2, -1, 0, 1, 2]) { const w = k * 0.62; o.push({ p: [at(ca2, -0.25 + 0.18 * Math.cos(w), 0.2 * Math.sin(w)), at(ca2, 0.12 + 0.72 * Math.cos(w), 0.78 * Math.sin(w))], fino: true, t: 1 }); }
  else o.push({ p: [at(ca2, 0.7, -0.6), at(ca2, 0.2, 0), at(ca2, 0.7, 0.6)], c: true, apaga: true, fino: true });
  if (p.c === 3) o.push(...uniao([(d) => roda(...(at(ca2, -0.55, 0) as [number, number]), 0.42 * s + d, 10)], { k: 0.2, e: E, t: 0 }));
  return o;
};
const METADES: DeCima[] = (() => {
  const q = rnd(1207);
  const o: DeCima[] = [];
  for (const l of [-1, 1])
    for (let c = 0; c < 6; c++)
      for (let r = 0; r < 7; r++) {
        const x = 60 + l * (14.5 + c * 8.6 + (q() - 0.5) * 3.4 + 1.2 * Math.sin(r * 1.3 + l));
        const y = -8 + r * 10.4 + (c % 2) * 5.2 + (q() - 0.5) * 4;
        if (y > 63) continue;
        // (cada um aponta para alguém do outro lado)
        const ay = y + (q() - 0.5) * 22;
        o.push({ x, y, a: Math.atan2(ay - y, -l * 60), c: (q() < 0.35 ? 0 : q() < 0.5 ? 1 : 2) as 0 | 1 | 2, s: 1.75 + 0.25 * q(), f: q() * 9, quando: (l < 0 ? 0.3 : 1.15) + c * 0.1 + q() * 0.45, so: q() < 0.07 });
      }
  o[9].c = 3; // (a velha, do lado esquerdo)
  return o.sort((m, n) => Math.hypot(n.x - 60, (n.y - 25) * 1.4) - Math.hypot(m.x - 60, (m.y - 25) * 1.4));
})();
export const partida = (t: number): VCena => {
  const z = 1 + 0.16 * suave(t / 5.5); // (a câmera desce um pouco)
  const re = 9 * suave((t - 2.0) / 2.6); // (e as metades recuam)
  const pt = (x: number, y: number): [number, number] => [60 + (x - 60) * z, 25 + (y - 25) * z];
  const ch: VItem[] = [{ f: [[-6, -14], [126, -14], [126, 64], [-6, 64]], k: 0.3, t: 5 }];
  for (let k = -7; k <= 7; k++) ch.push({ p: [pt(60 + k * 13, -30), pt(60 + k * 13, 80)], fino: true, t: 4 }, { p: [pt(-60, 25 + k * 13), pt(180, 25 + k * 13)], fino: true, t: 4 });
  const q = rnd(12);
  for (let k = 0; k < 50; k++) { const [x, y] = pt(q() * 124 - 2, q() * 76 - 12); ch.push({ p: [[x, y], [x + q() * 2, y + (q() - 0.5) * 1.4]], fino: true, t: 5 }); }
  // (o grão e os cacos, que ninguém recolheu, no meio)
  const cai: VItem[] = [];
  for (const [x, y, r2, n] of [[56.5, 4, 1.5, 1], [64, 47.5, 1.9, 2], [58, 52, 1.1, 3], [61.5, -2, 1.2, 4], [66, 1.5, 0.9, 6]]) { const [a, b] = pt(x, y); cai.push(...cacoBarro(a, b, r2 * z, n, n + 50)); }
  // a mesa, de cima, com a barra de dentes; e o dado: um pontinho
  const M: VItem[] = [];
  const mw = 5.4 * z;
  const mh = 8.6 * z;
  const [mx, my] = pt(60, 25);
  const cx = (a: number, b: number) => [mx + a, my + b];
  const sm = [cx(-mw, mh), cx(mw, -mh), cx(mw + 5 * z, -mh + 3.4 * z), cx(mw + 5 * z, mh + 3.4 * z), cx(-mw + 5 * z, mh + 3.4 * z)];
  M.push({ f: sm, k: 0 });
  for (let k = 0; k < 9; k++) M.push({ p: [cx(mw, -mh + (k * mh) / 4.2), cx(mw + 4.9 * z, -mh + (k * mh) / 4.2 + 3.3 * z)], fino: true, t: 5 }, ...(k < 5 ? [{ p: [cx(-mw + (k * mw) / 2.2, mh), cx(-mw + (k * mw) / 2.2 + 4.9 * z, mh + 3.3 * z)], fino: true, t: 5 } as VItem] : []));
  const top = [cx(-mw, -mh), cx(mw, -mh), cx(mw, mh), cx(-mw, mh)];
  M.push({ f: top, k: 0 }, { f: top, k: 0.4, t: 0 }, { p: [...top, top[0]], e: 0.8 });
  for (const l of [-1, 1]) M.push({ p: Array.from({ length: 19 }, (_, n) => cx(l * (mw - (n % 2 ? 1.3 : 0.5) * z), -mh + 0.6 * z + (n * (mh * 2 - 1.2 * z)) / 18)), t: 2 }, { p: Array.from({ length: 11 }, (_, n) => cx(-mw + 0.6 * z + (n * (mw * 2 - 1.2 * z)) / 10, l * (mh - (n % 2 ? 1.3 : 0.5) * z))), t: 2 });
  M.push({ p: roda(mx, my, 3.1 * z, 22), fino: true });
  const d = 0.92 * z;
  const df = [[-d, -d], [d, -d], [d, d], [-d, d]].map(([a, b]) => [mx + a * 0.94 - b * 0.34, my + a * 0.34 + b * 0.94]);
  M.push({ f: [[mx - d, my + d], [mx + d, my - d], [mx + 2.6 * d, my + 0.4 * d], [mx + 1.2 * d, my + 2 * d]], k: 0 }, { f: df, k: 0 }, { f: df, k: 1, t: 3 }, { p: [...df, df[0]], e: 0.35 }, { f: roda(mx, my, 0.36 * d, 9), k: 0 });
  // a gente
  const G: VItem[] = [];
  for (const p of METADES) {
    const l = p.x < 60 ? -1 : 1;
    const passo = re > 0.1 && t < 4.6 ? 0.35 * Math.sin(t * 8 + p.f) : 0;
    const [x, y] = pt(p.x + l * re * (0.75 + 0.05 * (p.f % 5)), p.y + passo * 0.4);
    if (x < -9 || x > 129 || y < -17 || y > 67) continue;
    G.push(...deCima(p, x, y, salta(t, p.quando, p.quando + 0.35), t, z));
  }
  const ce: VCena = { g: [{ i: ch, ferve: 0 }, { i: cai, ferve: 0 }, { i: G, ferve: 2, treme: 0.1 }, { i: M, ferve: 3, treme: 0.07 }], dia: 1 };
  ce.b = [
    { w: ['ele'], x: 26, y: 4, tx: 40, ty: 20, s: 1.35, k: salta(t, 0.8, 1.1) * (1 - de(t, 3.1, 3.35)) },
    { w: ['ele'], x: 95, y: 6, tx: 80, ty: 22, s: 1.35, k: salta(t, 1.7, 2.0) * (1 - de(t, 3.3, 3.55)) },
  ];
  return ce;
};

// 8 · à mesa: um caco de pote do tamanho de uma porta; a velha põe o dado ao lado dele. Pequeno demais
export const pequenoDemais = (t: number): VCena => {
  const c = cidadeDia(t + 20, { p: [6.5, 2.1, 3.6], yaw: -4, pitch: 3, f: 62 }, { so: true, semMesa: true }).cena;
  const CAIU = 0.32;
  const POS = 1.9;
  const Y = 38; // (o tampo, atrás)
  const cai = t < CAIU ? 1 - (t / CAIU) ** 2 : 0;
  const tre = t > CAIU && t < CAIU + 0.45 ? 0.9 * Math.exp(-(t - CAIU) * 9) * Math.sin((t - CAIU) * 60) : 0;
  // ── a mesa: menor que ele ──
  const m: VItem[] = [...chaoDia(48)];
  const top = [[31, Y], [89, Y], [95, Y + 8.5], [25, Y + 8.5]];
  const fr = [[25, Y + 8.5], [95, Y + 8.5], [95, Y + 12], [25, Y + 12]];
  m.push({ f: [[30, 62], [100, 62], [112, 57], [98, 53], [30, 53]], k: 0 });
  for (let k = 0; k < 15; k++) m.push({ p: [[32 + k * 5, 53.5], [38 + k * 5, 61]], fino: true, t: 5 });
  for (const x of [31, 84]) m.push({ f: [[x, Y + 12], [x + 5.4, Y + 12], [x + 5, 64], [x + 0.4, 64]], k: 0 }, { f: [[x, Y + 12], [x + 5.4, Y + 12], [x + 5, 64], [x + 0.4, 64]], k: 0.4, t: 5 }, { p: [[x, Y + 12], [x + 0.4, 64]] }, { p: [[x + 5.4, Y + 12], [x + 5, 64]] });
  m.push({ f: top, k: 0 }, { f: top, k: 0.42, t: 5 }, { p: [...top, top[0]], e: 0.8 }, { f: fr, k: 0 }, { f: fr, k: 0.2, t: 5 }, { p: [...fr, fr[0]], e: 0.7 }, { p: Array.from({ length: 45 }, (_, n) => [25.6 + n * 1.565, Y + (n % 2 ? 11.2 : 9.4)]), t: 1 });
  // ── o caco: um pedaço de parede de pote, curvo, com a barra bordada; sobra dos dois lados ──
  const cy = Y + 4.2 - cai * 9;
  // o gargalo do pote enorme: a boca em cima, quase da altura de gente; sobra da mesa dos dois lados, e o grão ainda escorre dele
  const ti = 5 - 9 * cai;
  const K = gargalo(60, cy + 1.2, 41, ti, 0.27);
  const gr: VItem[] = [];
  if (t > CAIU) {
    const u = 1 - Math.exp(-(t - CAIU) * 1.6);
    gr.push(...graos(46, Y + 7.6, 12 * u, 3 * u, 3), ...graos(66, Y + 7.8, 8 * u, 2 * u, 5), ...graos(51, 60.5, 8 * u, 2.6 * u, 7));
    for (let n = 0; n < 26; n++) { const v = (n / 26 + t * 1.5) % 1; const a = n % 3; gr.push({ dot: [[50, 51.6, 52.4][a] + 0.4 * Math.sin(n * 7), Y + 8 + 15 * v * v, 0.34], t: 3 }); }
    gr.push({ p: [[51.2, Y + 8], [51.4, Y + 14], [51.3, 58.5]], t: 1, e: 0.5 });
  }
  const po: VItem[] = [];
  const s = t - CAIU;
  if (s > 0 && s < 0.9) for (let n = 0; n < 16; n++) { const l = n % 2 ? 1 : -1; const x = 60 + l * (30 + (n / 16) * 20 + s * 16 * (0.5 + (n % 5) / 5)); po.push({ f: roda(x, Y + 6.5 - s * 5 * ((n % 3) / 2) , 1 + 3 * s, 9, 0.8 + 2.2 * s), k: 0.5 * (1 - s / 0.9), t: 1, v: true }); }
  // ── quem o trouxe: dois de cada lado; soltam e dão um passo para trás ──
  const vai = suave((t - 0.62) / 0.7);
  const lado = (x: number, d: number, h: number, r2: typeof PAI, y: number) => {
    const X = x - d * 3.4 * vai;
    const g = x + d * 13;
    return figura(X, y, h, { le: [-14 - 6 * (1 - vai), -2], ld: [16 + 6 * (1 - vai), 2], be: [d * 40 - 30 * vai, d * 60 - 20 * vai], bd: [d * 40 + 20 * vai, d * 60], inc: d * mix(17, 1, vai), cab: d * mix(2, 7, vai) }, { ...r2, rosto: d as 1 | -1, vento: sopro(t, x), ...(vai < 0.02 ? { pegaE: [g, cy - 1.5, -d], pegaD: [g + d * 2.5, cy - 5.5, -d] } : {}) });
  };
  // ── a velha: põe o dado, olha um, olha o outro, balança a cabeça ──
  const estica = suave((t - 0.95) / 0.85) * (1 - suave((t - 2.05) / 0.6));
  const VX = 101;
  const dx = 84.5;
  const dy = Y + 6;
  const S = 1.9;
  const larga = t > POS + 0.12;
  const nao = de(t, 3.15, 3.35) * (1 - de(t, 4.3, 4.5));
  const olhaC = de(t, 2.2, 2.45) * (1 - de(t, 2.65, 2.85)); // (o caco)
  const olhaD = de(t, 2.7, 2.9) * (1 - de(t, 3.05, 3.25)); // (o dado)
  const w = Math.sin((t - 3.2) * 8.5);
  const maoV = [mix(92, dx + 1.6, estica), mix(Y + 9, dy - 2.4 - 3 * (1 - cl((t - 0.95) / 0.85)), estica)];
  const hs: number[][] = [];
  const velha = figura(VX, 64, 50, { ...EM_PE, be: [-30, -70], bd: [10, -40 * (1 - estica)], inc: -13 * estica - 2, cab: -8 * olhaC * -1 - 15 * olhaD - 8 * estica + 9 * nao * w }, { ...VELHA, rosto: nao > 0.5 ? (w > 0.35 ? 0 : -1) : -1, vento: sopro(t, VX), ...(estica > 0.02 ? { pegaE: [maoV[0], maoV[1], -1] } : {}) }, hs);
  const mao = hs[0] ?? maoV;
  const giroD = junta(gx(24), gy(-30));
  const di: VItem[] = t < POS && !larga ? dado(mao[0] - 1, mao[1] + 1.2, S, giroD) : [];
  const no2: VItem[] = t >= POS || larga ? [{ f: roda(dx, dy - 0.2, 4.4, 16, 3.6), k: 0 }, { f: [[dx - 1, dy + 1.4], [dx + 1.4, dy - 0.6], [dx + 5, dy + 1], [dx + 3, dy + 2.4]], k: 0 }, ...dado(dx, dy, S, giroD)] : [];
  // ── o menino, na ponta da mesa: os olhos no dado ──
  const kid = figura(16.5, 63.5, 34, { ...EM_PE, inc: 7, cab: 4 + 3 * olhaD }, { ...MENINO, rosto: 1, vento: sopro(t, 19), pegaD: [28.6, Y + 5.2, -1], pegaE: [25.6, Y + 8.4, -1] });
  // ── a cidade, atrás, dos dois lados: calada ──
  const atras: VItem[] = [];
  for (const [n, [x, h]] of ([[4, 45], [22, 47], [38, 43], [75, 44], [91, 47], [116, 46]] as [number, number][]).entries()) atras.push(...figura(x, 53 + (n % 2), h, { ...EM_PE, cab: (x < 60 ? 1 : -1) * (6 + 4 * olhaD), inc: x < 60 ? 3 : -3 }, { ...POVO[n % 4], rosto: x < 60 ? 1 : -1, vento: sopro(t, x) }));
  const g: VCena['g'] = [{ i: longe(atras, 5), ferve: 3 }, { i: [...lado(8, 1, 45, UM_A, 58), ...lado(113, -1, 45, UM_B, 58)], ferve: 2 }, { i: m, ferve: 0, dy: tre }, { i: K, ferve: 4, dy: tre }, { i: gr }, { i: po }, { i: no2, ferve: 3, treme: 0.06 }, { i: [...kid, ...velha, ...di], ferve: 2 }];
  c.g.push(...g);
  return c;
};
