// A 3ª HISTÓRIA DO CONTADOR, «BALDE DE ÁGUA FRIA» (cap. 5; docs/cap5/historia_estrela.md): o plano 13 (a palavra refletida no canal, que a água quebra e que se
// refaz) e o desenho que fica no muro. As peças e as pessoas são as de baldes.ts.
import { hash, rnd } from '../../scene/chalkdraw';
import { HISTORIA3_BALAO2 } from '../../story/c5contador';
import { baldeM, casaNoSol, DA_MANTA, DA_TRANCA, dedos, emTorno, noBalde } from './baldes';
import { comBalde } from './baldes3';
import { FILA } from './baldes4';
import { fachada, Risco } from './cidadeviva';
import { passaros, POVO, sol, sopro } from './diaviva';
import { nuvens } from './estrelaviva';
import { tubo } from './gente';
import { linha } from './noitefeita2';
import { type Folha, folhaBalao } from './telaviva';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem, type VPix } from './vivo';

const NADA = -9;

// ══ 13 · A PALAVRA NA ÁGUA ══ a beira do canal; do outro lado, a praça, as rodas de gente de costas; por cima delas, a palavra. Na água lisa, o reflexo. A da trança
// vira o balde: a água cai em cima dele, os glifos se partem e se espalham. O balde fica vazio. A água se acalma, e os glifos se juntam outra vez, inteiros
const VIRA13 = 1.6;
const REFAZ13 = 5.8;
const YW = 25.4; // (a linha da água do outro lado: o espelho)
const BAL = { x: 67, y: 4.4, s: 1.42, tx: 63, ty: 14.2 }; // (o balão: inteiro também na tela larga do celular, que corta o quadro em cima e embaixo)
const IX = 50; // (onde a água do balde bate)
const IY = 44.8;
let folha13: { H: number; f: Folha } | null = null;

// o que está do outro lado, visto na água: de cabeça para baixo, mais apagado, e partido em riscos pela ondulação
const naAgua = (i: VItem[], t: number, q: number): VItem[] => {
  const o: VItem[] = [];
  const w = (p: number[]): number[] => { const y = 2 * YW - p[1]; const d = y - YW; return [p[0] + (0.1 + 0.024 * d) * Math.sin(y * 1.7 + t * 2.1) * (1 + 5 * q), y]; };
  for (const x of i) {
    if ('f' in x) { if (x.x || x.v) continue; o.push({ f: x.f.map(w), k: x.k * 0.42, t: x.k ? 4 : undefined }); }
    else if ('p' in x) {
      if (x.apaga) continue;
      const p: number[][] = [];
      x.p.forEach((a, k) => { const b = x.p[k + 1]; const n = b ? Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / 1.3)) : 1; for (let m = 0; m < n; m++) p.push(w(b ? [mix(a[0], b[0], m / n), mix(a[1], b[1], m / n)] : a)); });
      o.push({ p, fino: true, t: x.t === 4 ? 4 : 5 });
    }
  }
  return o;
};
// o reflexo do balão: a mesma folha, ao contrário; `q` = quanto está partido; `zo` = o desenho que cresce
const reflexo = (t: number, q: number, frente: number, cx: number, cy: number, zo: number): VPix => (X, Y, Q) => {
  if (!folha13 || folha13.H !== Q.H) folha13 = { H: Q.H, f: folhaBalao(HISTORIA3_BALAO2, Q.H, BAL.s, [Math.max(0, (BAL.ty - BAL.y) * Q.sc - 34 * (Q.H / 360)), -0.35]) };
  const F = folha13.f;
  const e = Q.H / 360;
  const rx = (X - (Q.bx + cx * Q.sc)) / zo;
  const ry = (Y - (Q.by + cy * Q.sc)) / zo;
  if (Math.abs(ry) > 100 * e || Math.abs(rx) > 330 * e) return NADA;
  // (a quebra chega com a onda, de onde a água bateu para fora)
  const d = Math.abs(rx / Q.sc + BAL.x - IX);
  const l = q <= 0 ? 0 : q * cl((frente - d) / 14);
  const fx = Math.floor(ry / (3 * e)); // (as faixas)
  let sx = rx + e * (0.9 * Math.sin(Y / e / zo * 0.33 + t * 2.3) + 0.5 * Math.sin(Y / e / zo * 0.9 - t * 3.1));
  let sy = -ry;
  if (l > 0) {
    sx = sx / (1 + 0.5 * l) + l * e * ((hash(fx + 60, 3) - 0.5) * 84 + 20 * Math.sin(fx * 1.27 + t * 5));
    sy = sy / (1 + 0.42 * l) + l * e * 5 * Math.sin(sx / e * 0.06 + t * 4 + fx);
    const cw = (30 - 14 * l) * e;
    const c = Math.floor((sx + fx * 11 * e) / cw);
    const f = (sx + fx * 11 * e) / cw - c;
    if (Math.abs(f - 0.5) > 0.5 * (1 - 0.78 * l * (0.45 + 0.55 * hash(c + 90, fx + 40)))) return NADA;
    if (hash(c * 3 + 200, fx * 5 + 300) < 0.5 * l) return NADA;
    if (l > 0.2 && ((Math.floor(ry / e) % 3) + 3) % 3 === 2) return NADA;
  }
  const a = Math.round(sx) + F.cx;
  const b = Math.round(sy) + F.cy;
  if (a < 0 || b < 0 || a >= F.w || b >= F.h) return NADA;
  const v = F.d[b * F.w + a];
  if (v === 0) return NADA;
  if (v === 3) return -2;
  // (o papel, na água: uns riscos deitados mais escuros, que passam, e o grão)
  const yy = Y / e / zo;
  const xx = X / e / zo;
  if (Math.sin(yy * 0.62 + 1.4 * Math.sin(xx * 0.021 + t * 0.9) - t * 1.3) > 0.86 && Math.sin(xx * 0.05 + yy * 1.7 + t * 0.7) > -0.2) return hash(X, Y) < 0.55 ? 5 : 10;
  return hash(X * 3, Y * 7) < 0.1 ? 5 : 10;
};
// as rodas do outro lado: [x, z, quantos]
const RODAS: [number, number, number][] = [[-6.6, 11.8, 5], [-0.6, 10.6, 5], [3.6, 10.9, 5], [8, 10.5, 5], [12.4, 12.4, 4]];
const praca13 = (t: number): { fundo: VItem[]; gente: VItem[] } => {
  const R = new Risco({ p: [1.5, 1.9, -9], yaw: 0, pitch: -6.14, f: 95 });
  R.dia = true;
  const fundo: VItem[] = [];
  // o cais de lá: a parede de pedra e a laje
  const q = rnd(1313);
  for (let x = -26; x < 32; x += 5.4 + q()) {
    // (no meio, por trás da palavra, não há casas: só o muro baixo da praça, e a serra)
    if (x > -9 && x < 14) { q(); q(); q(); continue; }
    const h = 2.7 + q() * 2.3;
    const z = 21 + 3 * q();
    const d = R.dist(x + 2.5, 2, z);
    R.bota(d + 4, R.caixa(x + 1.5, 0.8, z + 6, x + 6, 0.8 + h + 2.2 + q(), z + 10, { na: fachada(R, Math.round(x * 5) + 7, 0.8 + h, 2.2, d + 6, false) }));
    R.bota(d, R.caixa(x, 0.8, z, x + 5, 0.8 + h, z + 5, { na: fachada(R, Math.round(x * 3) + 2, 0.8, h, d, true) }));
  }
  R.bota(60, R.caixa(-9, 0.8, 24, 18.6, 1.9, 24.6, { fr: 0.2 }));
  R.o.sort((a, b) => b.d - a.d);
  { const s2 = Array.from({ length: 30 }, (_, k) => [-8 + k * 4.7, 12.6 + 1.3 * Math.sin(k * 0.8 + 1) + 0.8 * Math.sin(k * 1.9)]); fundo.push({ f: [...s2, [130, 24], [-8, 24]], k: 0 }, { f: [...s2, [130, 24], [-8, 24]], k: 0.12, t: 4 }, { p: s2, c: true, fino: true, t: 5 }); }
  fundo.push(...R.o.flatMap((o) => o.i));
  fundo.push(...R.f([[-40, 0.8, 8], [-40, 0.8, 21], [40, 0.8, 21], [40, 0.8, 8]], 0), ...R.f([[-40, 0.8, 8], [-40, 0.8, 21], [40, 0.8, 21], [40, 0.8, 8]], 0.3, 5));
  const pa: [number, number, number][] = [[-40, 0, 8], [-40, 0.8, 8], [40, 0.8, 8], [40, 0, 8]];
  fundo.push(...R.f(pa, 0), ...R.f(pa, 0.42, 0), ...R.r([[-40, 0.8, 8], [40, 0.8, 8]], { e: 0.6 }), ...R.r([[-40, 0.4, 8], [40, 0.4, 8]], { apaga: true, fino: true }));
  for (let x = -20; x < 24; x += 1.5) for (const k of [0, 1]) fundo.push(...R.r([[x + k * 0.7, 0.4 * k, 8], [x + k * 0.7, 0.4 * k + 0.4, 8]], { apaga: true, fino: true }));
  // as rodas: uns de costas para nós, outros de lado; conversam (a cabeça, um braço)
  const ge: { z: number; i: VItem[] }[] = [];
  RODAS.forEach(([x, z, n], m) => {
    for (let k = 0; k < n; k++) {
      const g = (k / n) * Math.PI * 2 + m;
      const px = x + Math.cos(g) * 1.15;
      const pz = z + Math.sin(g) * 0.9;
      const p = R.L.ponto([px, 0.8, pz]);
      if (!p) continue;
      const h = (1.62 + 0.16 * hash(k, m)) * p.k;
      const l: 1 | -1 = px < x ? 1 : -1;
      const costas2 = Math.sin(g) < 0.05; // (os de cá, de costas: para nós, para a palavra e para ela)
      const fala = Math.max(0, Math.sin(t * 1.7 + m * 2 + k * 2.4)) ** 2;
      const br: [number, number] = [l * mix(12, 46, fala), l * mix(6, (costas2 ? 60 : 100) + 12 * Math.sin(t * 7 + k), fala)];
      const po: Pose = { ...EM_PE, inc: l * 2, cab: l * (3 + 5 * Math.sin(t * 2.1 + k + m)), ...(l > 0 ? { bd: br } : { be: br }) };
      const r: Roupa = m === 1 && k === 0 ? DA_MANTA : POVO[(k * 3 + m) % 4];
      ge.push({ z: pz, i: figura(p.x, p.y, h, po, { ...r, rosto: costas2 ? 2 : l, vento: 0.5 * sopro(t, p.x) }) });
    }
  });
  // (e quem passa, sem parar)
  for (const [z, v, f, r] of [[16.5, 0.9, 0, 0], [18, -0.8, 9, 2]] as const) { const x = ((((f + t * v + 16) % 32) + 32) % 32) - 14; const p = R.L.ponto([x, 0.8, z]); if (p) ge.push({ z, i: figura(p.x, p.y, 1.66 * p.k, andando(t * 5.5, Math.sign(v)), { ...POVO[r], rosto: v > 0 ? 1 : -1, vento: sopro(t, x) }) }); }
  ge.sort((a, b) => b.z - a.z);
  return { fundo, gente: ge.flatMap((x) => x.i) };
};
export const oReflexo = (t: number): VCena => {
  const g: VGrupo[] = [];
  // a quebra: chega com a água, e desfaz-se devagar até os glifos estarem inteiros
  const bate = VIRA13 + 0.38;
  const q = t < bate ? 0 : linha(t, [[bate, 0], [bate + 0.55, 0.86], [3.4, 1], [4.2, 0.5], [5.0, 0.2], [REFAZ13, 0], [9, 0]]);
  const { fundo, gente } = praca13(t);
  g.push({ i: [...sol(12, 1.5, 3.7, t), ...nuvens(t + 78), ...passaros(t, 86, 1.5, 5, 1.2, 2.2)], ferve: 3, t: 0 }, { i: fundo, ferve: 0 }, { i: gente, ferve: 3 });
  // ── a água ──
  const ag: VItem[] = [{ f: [[-8, YW], [128, YW], [128, 64], [-8, 64]], k: 0 }];
  ag.push(...naAgua([...fundo, ...gente], t, q));
  // (longe da beira o espelho se perde: riscos escuros e claros, deitados, cada vez mais compridos para cá)
  const on: VItem[] = [];
  const n0 = rnd(77);
  for (let k = 0; k < 150; k++) {
    const u = n0();
    const y = YW + 0.8 + 36 * u ** 1.5;
    const l = (1 + 7 * u) * (0.5 + 0.9 * n0());
    const x = ((n0() * 140 + t * (0.7 + 1.6 * u) + 8) % 140) - 8;
    const p = [-1, -0.5, 0, 0.5, 1].map((a) => [x + a * l, y + 0.1 * (1 + u) * Math.sin(t * 2.4 + a * 2 + k)]);
    if (k % 3) ag.push({ p, c: true, apaga: true, e: 0.3 + 0.5 * u });
    else on.push({ p, c: true, fino: true, t: k % 2 ? 5 : 1 });
  }
  ag.push({ p: Array.from({ length: 46 }, (_, k) => [-8 + k * 3, YW + 0.15 * Math.sin(k * 1.9 + t * 3)]), c: true, fino: true, t: 1 });
  g.push({ i: ag, ferve: 0 });
  // ── o reflexo ──
  const zo = 1 + suave((t - 5.95) / 1.4);
  const uz = zo - 1;
  const RX = BAL.x;
  const RY = 2 * YW - BAL.y;
  const dx = (60 - RX) * uz;
  const dy = (25 - RY) * uz;
  g.push({ i: [], pix: reflexo(t, q, (t - bate) * 44, RX + dx, RY + dy, zo) });
  // (por cima dele, uma ou outra ondinha; perto do balão, quase nenhuma: a palavra tem de se ler)
  g.push({ i: on.filter((x) => 'p' in x && (Math.abs(x.p[2][0] - RX) > 27 || Math.abs(x.p[2][1] - RY) > 9 || q > 0.4)), ferve: 0 });
  // ── as ondas em roda, de onde ela bate ──
  const ro: VItem[] = [];
  for (let k = 0; k < 7; k++) {
    const s = t - bate - k * 0.24;
    if (s < 0 || s > 2.6) continue;
    const r = 2 + 21 * s ** 0.85;
    const p = roda(IX, IY, r, 46, r * 0.23).map(([a, b], m) => [a, b + 0.16 * Math.sin(m * 1.7 + t * 6)]);
    const some = s / 2.6;
    for (let m = 0; m < 46; m += 4) if (hash(m, k) > some * 1.05) ro.push({ p: p.slice(m, m + 5), c: true, fino: some > 0.3, e: 0.5, t: some < 0.35 ? 3 : some < 0.7 ? 1 : 5 });
  }
  g.push({ i: ro });
  // ── a laje de lavar, perto de nós; ela, de joelhos ──
  const la: VItem[] = [];
  const topo = [[-8, 47], [31, 47], [35.5, 42], [-8, 42]];
  const lado = [[31, 47], [35.5, 42], [35.5, 46.6], [31, 53.4]];
  const fr = [[-8, 47], [31, 47], [31, 53.4], [-8, 53.4]];
  la.push({ f: topo, k: 0 }, { f: topo, k: 0.5, t: 0 }, { f: fr, k: 0 }, { f: fr, k: 0.22, t: 5 }, { f: lado, k: 0 }, { f: lado, k: 0.12, t: 5 });
  for (const x of [4, 17]) la.push({ p: [[x, 47], [x + 2.6, 42]], apaga: true, fino: true }, { p: [[x, 47], [x, 53]], fino: true, t: 5 });
  la.push({ p: [[-8, 50.2], [31, 50.2], [35.5, 44.3]], fino: true, t: 5 }, { p: Array.from({ length: 24 }, (_, k) => [-7 + k * 1.63, k % 2 ? 48 : 49.4]), fino: true, t: 1 });
  la.push({ p: [[-8, 47], [31, 47], [35.5, 42], [-8, 42]], e: 0.6 }, { p: [[31, 47], [31, 53.4]], e: 0.6 }, { p: [[35.5, 42], [35.5, 46.6]], e: 0.5 });
  la.push({ p: Array.from({ length: 15 }, (_, k) => [-8 + k * 2.8, 53.4 + 0.2 * Math.sin(k * 2 + t * 3)]), c: true, t: 1 }, { p: [[31, 53.4], [33.4, 50 + 0.2 * Math.sin(t * 3)], [35.5, 46.6]], c: true, t: 1 });
  g.push({ i: la, ferve: 0 });
  // ── ela e o balde ──
  const X = 20;
  const Y = 45.2;
  const h = 35;
  const aj = de(t, 0, 0.8); // (ajoelha-se)
  const er = de(t, 0.75, 1.3); // (ergue o balde por cima da água)
  const vi = de(t, VIRA13 - 0.35, VIRA13 + 0.35) * 0.72 + de(t, 2.2, 3.1) * 0.28; // (vira, até a última gota)
  const po = de(t, 3.75, 4.5); // (pousa-o na laje, deitado, vazio)
  const bal = [[linha(t, [[0, 27.6], [0.8, 30.2]]), mix(26.5, 34.4, aj)], [35.5, 30.6], [30.2, 38.9]];
  const bx = mix(mix(bal[0][0], bal[1][0], er), bal[2][0], po);
  const by = mix(mix(bal[0][1], bal[1][1], er), bal[2][1], po) - 1.2 * Math.sin(po * Math.PI) + (t > 2.4 && t < 3.5 ? 0.25 * Math.sin(t * 24) * (1 - po) : 0);
  const ang = mix(4 * Math.sin(t * 5) * (1 - er) + 142 * vi, 97, po);
  const s = 0.235 * h;
  const cheio = 1 - de(t, VIRA13, 2.9);
  const at = noBalde(bx, by, s, ang);
  const mE = at(-0.96, 0.16);
  const mD = at(0.4 + 0.5 * (1 - vi), 0.03);
  const joelhos: Pose = { le: [18, -82], ld: [6, -88], be: [40, 60], bd: [44, 66], inc: 13 + 9 * er * (1 - 0.35 * po), cab: 6 + 10 * er + 3 * Math.sin(t * 0.9) * po };
  const pose = mistura({ le: [-10, -4], ld: [14, 2], be: [40, 60], bd: [40, 60], inc: 6, cab: 6 }, joelhos, aj);
  const el = figura(X, Y, h, pose, { ...DA_TRANCA, rosto: 1, vento: 0.5 * sopro(t, 20), pegaE: [mE[0], mE[1], -1], pegaD: [mD[0], mD[1], -1] });
  const b = baldeM(bx, by, s, ang, { remendo: true, agua: cheio > 0.1 ? 1 : 0, t });
  // ── a água que cai: um pano só, que se afina, com fios claros; depois, gotas ──
  const qu: VItem[] = [];
  const bo = noBalde(bx, by, s, ang)(ang > 90 ? 0.75 : 1, 1);
  const T0 = VIRA13;
  const T1 = 2.95;
  const pt = (u: number): number[] => [mix(bo[0], IX, u), bo[1] + (IY - bo[1]) * (0.12 * u + 0.88 * u * u)]; // (sai deitada e cai: um arco)
  const uDe = (s2: number) => cl(s2 / (bate - VIRA13));
  if (t > T0 && t < T1 + 0.5) {
    const u1 = uDe(t - T0);
    const u0 = t > T1 ? uDe(t - T1) : 0;
    if (u1 > u0) {
      const w = 2 * (1 - 0.6 * de(t, 2.2, T1));
      const p = Array.from({ length: 11 }, (_, k) => { const u = mix(u0, u1, k / 10); return [...pt(u), w * (1 - 0.42 * u) * (1 + 0.2 * Math.sin(u * 11 - t * 30)) * (u0 > 0 ? Math.min(1, 0.12 + k * 0.16) : 1)]; }); // (o fim da queda se afina até um fio)
      qu.push({ f: tubo(p)(0.5), k: 0 }, { f: tubo(p)(0), k: 0.3, t: 5 });
      for (const m of w > 1.3 ? [-0.95, -0.5, -0.05, 0.45, 0.95] : [-0.95, 0.95]) qu.push({ p: p.map(([a, c, d], k) => [a + m * d + 0.12 * Math.sin(k * 2 + t * 26 + m * 9), c]), c: true, fino: m !== -0.95 && m !== 0.95, e: 0.34, t: m === -0.5 ? 1 : 3 });
      // (os pingos que se soltam dela)
      for (let k = 0; k < 8; k++) { const u = mix(u0, u1, (t * 2.3 + hash(k, 21)) % 1); const [a, c] = pt(u); qu.push({ dot: [a + (hash(k, 22) - 0.5) * (3 + 5 * u), c + 1.4 * (hash(k, 23) - 0.3), 0.26], t: 3 }); }
    }
  }
  for (let k = 0; k < 9; k++) { const s2 = t - 3.0 - k * 0.13 * (1 + 0.1 * k); if (s2 < 0 || po > 0.4) continue; const u = uDe(s2); if (u < 1) qu.push({ p: [pt(Math.max(0, u - 0.07)), pt(u)]  .map(([a, c]) => [mix(bo[0], a, 0.35), c]), e: 0.4, t: 3 }); }
  // (a coroa onde ela bate)
  if (t > bate && t < T1 + 0.45) {
    const f = 1 - de(t, 2.5, T1 + 0.45);
    for (let k = 0; k < 22; k++) { const u = (t * 2 + hash(k, 1)) % 1; const vx = (hash(k, 2) - 0.5) * 15; const v = 13 * (0.4 + 0.6 * hash(k, 3)) * (0.5 + 0.5 * f); const a = (w: number) => [IX + vx * w, IY - 4 * v * 0.5 * w * (1 - w)]; qu.push(k % 3 ? { p: [a(Math.max(0, u - 0.12)), a(u)], fino: k % 2 > 0, e: 0.42, t: 3 } : { dot: [...(a(u) as [number, number]), 0.3], t: 3 }); }
    qu.push({ p: roda(IX, IY, 3.4, 16, 0.95), e: 0.6, t: 3 }, { f: roda(IX, IY, 2.6, 12, 0.7), k: 0.8, t: 3 });
  }
  g.push({ i: [...el, ...b, ...dedos(mE, ang - 95, h), ...dedos(mD, ang + 170, h)], ferve: 2 }, { i: qu });
  // ── o balão, no alto ── e o desenho que cresce até o quadro ser só a água
  const sobe = [RX + (BAL.x - RX) * zo + dx, RY + (BAL.y - RY) * zo + dy];
  if (zo > 1.001) for (const x of g) if (!x.pix) { x.esc = [zo, RX, RY]; x.dx = dx; x.dy = dy; }
  return { g, dia: 1, escuro: 0, b: sobe[1] > -30 ? [{ w: HISTORIA3_BALAO2, x: sobe[0], y: sobe[1] + 0.12 * Math.sin(t * 1.4), tx: sobe[0] + BAL.tx - BAL.x, ty: sobe[1] + BAL.ty - BAL.y, s: BAL.s, livre: true }] : [] };
};

// ══ O QUE FICA NO MURO ══ a Casa com o canto partido; e, longe dela, à esquerda, a cidade, e a fila de gente que volta com os baldes: ninguém passa por cima dela
export const aFilaNoMuro = (): VCena => {
  const R = new Risco({ ...emTorno(-16, 138, 50, -11, 78), yaw: -1 });
  R.dia = true;
  const fi: VItem[] = [];
  for (let k = 0; k < 8; k++) {
    const h = 21 - k * 1.62;
    const x = 9 + k * 7.4 - k * k * 0.16;
    fi.push(...comBalde(x, 55.6 - k * 1.55, h, k * 1.3, -1, FILA[[4, 6, 3, 0, 5, 1, 7, 2][k]], { rem: k === 3, cab: 8 }));
  }
  return { g: [{ i: nuvens(40), ferve: 0, t: 0 }, ...casaNoSol(R), { i: fi, ferve: 0 }], dia: 0.8 };
};
