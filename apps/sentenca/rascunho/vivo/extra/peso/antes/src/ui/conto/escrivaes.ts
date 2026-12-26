// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO»: OS CINCO. Quem são, sem rosto: o corpo de cada um, a maneira de escrever, e o MESMO MANTO em cima dele (o comprimento do pano não muda
// nunca: é por aí que se vê que o manto é um só). E o que lhes acontece depois: ficam de pontinhos. A régua é o da manta, com 46 de altura; tudo se desenha à volta de (0, 0), que são os
// pés, e depois põe-se no lugar (`poe`).
import { hash } from '../../scene/chalkdraw';
import { chapa, tubo, type Corpo, type Parte } from './gente';
import { DA_MANTA } from './baldes';
import { abasDoManto, ancas, bloco, cabecao, capuz, capuzCaido, daGola, estica, gola, guarda, manga, mangasVazias, maoDe, pedacos, porFora, semBracos, simula, TIRAS, type Gola, type Pano, type Simulacao } from './manto';
import { em, type Cam } from './tamanho';
import { cl, de, HORA, mix, pintaVivo, type P2, type Pose, type Roupa, type VGrupo, type VItem, type VPix } from './vivo';

export const H2 = 46;
export const COMPR = 0.735 * H2; // (o comprimento do pano, em qualquer um)
export const RC2 = 0.082 * H2; // (o capuz, igual em todos)
const MANGA2 = 0.24 * H2;
const RM = 0.041 * H2;
export const NADA = -9;
// põe um desenho feito à volta de (0, 0) no lugar (x, y) do mundo, `s` vezes maior; `vira` = visto ao espelho
export const poe = (C: Cam, x: number, y: number, g: VGrupo, s = 1): VGrupo => ({ ...g, esc: [s * C.z, 0, 0], dx: 60 + (x - C.x) * C.z, dy: 25 + (y - C.y) * C.z });
export const desloca = (T: Pano, dx: number, dy = 0): Pano => T.map((s) => s.map((p): P2 => [p[0] + dx, p[1] + dy]));

// ══ QUEM É QUEM ══
export interface Quem { h: number; largo: number; roupa: Roupa; rx: number; falta: number; bota?: boolean; tamanco?: boolean }
export const OS_CINCO: Quem[] = [
  { h: H2, largo: 1, roupa: {}, rx: 1, falta: 0.22 }, // (o 1º não se vê)
  { h: H2, largo: 1, roupa: { ...DA_MANTA, manta: false, listras: 0, cheio: 0.62 }, rx: 1, falta: 0.22 },
  { h: 63.6, largo: 0.86, roupa: { saia: 0.1, cabelo: 'curto', barba: true, cheio: 0.36, cabeca: 0.9 }, rx: 1.04, falta: 0.22, bota: true },
  { h: 32.5, largo: 1, roupa: { saia: 0.27, listras: 2, cabelo: 'pano', cheio: 0.52, cabeca: 1.12 }, rx: 0.86, falta: 0.2, tamanco: true },
  { h: 47.5, largo: 1.36, roupa: { saia: 0.16, listras: 1, cabelo: 'curto', barba: true, cheio: 0.7, cabeca: 0.92 }, rx: 1.42, falta: 0.62 },
];
export const DE_LADO: Partial<Roupa> = { rosto: 1, yaw: 90, ombros: 0.66 };
// as botas do alto; os tamancos da pequena
export const calcado = (q: Quem, c: Corpo): Parte[] => {
  const h = q.h;
  if (q.bota) return [c.pD, c.pE].map(([, j, b]): Parte => {
    const r = 0.043 * h * q.largo;
    const at = (u: number, l: number): number[] => { const d = [b[0] - j[0], b[1] - j[1]]; const L = Math.hypot(d[0], d[1]); return [j[0] + d[0] * u - (d[1] / L) * l, j[1] + d[1] * u + (d[0] / L) * l]; };
    return { fs: [tubo([[...at(0.1, 0), r * 1.12], [...at(0.4, 0), r], [...b, r * 0.8]])], k: 0.2, t: 0, dep: [{ p: [at(0.17, r * 1.1), at(0.2, 0), at(0.17, -r * 1.1)], c: true, e: 0.42, t: 2 }, { p: [at(0.3, r * 0.5), at(0.5, r * 0.35), at(0.8, r * 0.4)], fino: true, c: true, t: 1 }] };
  });
  if (q.tamanco) return [c.pD, c.pE].map(([, , b]): Parte => {
    const l = c.pE[2][0] === b[0] ? 1 : 1;
    const at = (a: number, d: number): number[] => [b[0] + l * a * h, b[1] + d * h];
    return { fs: [chapa([at(-0.05, 0.005), at(0.03, -0.012), at(0.115, 0.012), at(0.13, 0.036), at(0.105, 0.052), at(0.05, 0.052), at(0.045, 0.066), at(0.012, 0.066), at(0.005, 0.052), at(-0.022, 0.052), at(-0.026, 0.066), at(-0.056, 0.066), at(-0.062, 0.03)], 1)], k: 0.2, t: 1, dep: [{ p: [at(0.045, -0.006), at(0.03, 0.026), at(0.045, 0.05)], c: true, fino: true, t: 2 }, { p: [at(-0.05, 0.05), at(0.11, 0.05)], fino: true, t: 2 }] };
  });
  return [];
};
// o corpo de um deles, já com a largura dele (`pega` são pontos de verdade: a largura não os mexe)
export const corpoDe = (q: Quem, x: number, y: number, p: Pose, r: Roupa): Corpo => {
  const fx = (m?: number[]) => (m ? [x + (m[0] - x) / q.largo, ...m.slice(1)] : undefined);
  const c = pedacos(x, y, q.h, p, { ...q.roupa, ...r, pegaE: fx(r.pegaE), pegaD: fx(r.pegaD) });
  return q.largo === 1 ? c : estica(c, x, q.largo);
};
export const golaEm = (q: Quem, c: Corpo, yaw: number, inc: number): Gola => ({ x: (c.oE[0] + c.oD[0]) / 2, y: (c.oE[1] + c.oD[1]) / 2 - 0.4, rx: 0.135 * H2 * q.rx, rz: 0.112 * H2 * q.rx, yaw, inc, falta: q.falta, nuca: q.rx > 1.2 && yaw !== 180 ? 0.02 : undefined });
// a gente com alguma coisa nos braços: o braço de lá e o corpo, a coisa, e o braço de cá por cima dela
export const comNosBracos = (c: Corpo, h: number, coisa: VItem[], perto: 1 | -1 = 1): VItem[] => [...bloco(c.ps.filter((q) => q.la !== perto), h), ...coisa, ...bloco(c.ps.filter((q) => q.la === perto), h)];
// a gente sem o manto: um bloco só
export const despido = (q: Quem, c: Corpo): VItem[] => bloco(q.bota || q.tamanco ? [...c.ps.slice(0, c.iPesc), ...calcado(q, c), ...c.ps.slice(c.iPesc)] : c.ps, q.h);

// ══ VESTIDO ══ o manto por cima, seja quem for. `yaw`: 90 para a direita, -90 para a esquerda, 180 de costas. `cap` 0 = caído nas costas, 1 = na cabeça
export interface Veste { yaw: number; cap?: number; t?: number; capYaw?: number; semPes?: boolean } // (`capYaw`: o capuz vira-se, o corpo não; `semPes`: o pano desce abaixo dos pés, e as pontas dos tamancos não o furam)
export const vestido = (q: Quem, c: Corpo, T: Pano, G: Gola, o: Veste): VItem[] => {
  const { z } = gola(G);
  const ab = abasDoManto(T, z, { remendo: true });
  const s = semBracos(c);
  const cp = o.cap ?? 1;
  const bal = 0.5 * Math.sin((o.t ?? 0) * 5.5);
  const cd = cabecao(G, c.HR);
  const mg = (la: 1 | -1) => manga(daGola(c.pesc, la > 0 ? c.bE : c.bD), MANGA2, RM * (q.rx > 1.2 ? 1.12 : 1), maoDe(c, la), { peso: 0.04 * H2, bal: bal * la, pulso: 0.0155 * q.h * Math.sqrt(q.largo) });
  const lado = o.yaw > 0 ? 1 : -1;
  const cz = capuz(c.cab[0] - (o.yaw === 180 ? 0 : lado * 5.4 * (1 - cp)), c.cab[1] + 6.7 * (1 - cp) - 2.2 * Math.sin(Math.PI * cp), RC2 * mix(0.85, 1.04, cp), { yaw: o.capYaw ?? o.yaw, ang: c.ang - (o.yaw === 180 ? 0 : lado * 55 * (1 - cp)), largo: o.yaw === 180 ? 1.05 : 1 });
  const cab = [...s.tronco.slice(0, 1), ...s.cabeca];
  const alto = cp < 0.5 ? [...cz, ...cab] : [...cab, ...cz];
  const E = 0.0095 * Math.sqrt(H2 / q.h);
  if (o.yaw === 180) return bloco([...calcadoAtras(q, c), ...s.baixo, ...calcado(q, c), ...mg(1), ...mg(-1), ...ab.tras, ...ab.frente, cd, ...(cp > 0.02 ? cz : [...cab, capuzCaido(c.pesc[0], c.pesc[1], c.HR, 0).tras])], q.h, E, 0.0048);
  return bloco([...ab.tras, ...mg(-lado as 1 | -1), ...(o.semPes ? [] : s.baixo), ancas(c), ...(o.semPes ? [] : calcado(q, c)), ...ab.frente, cd, ...alto, ...mg(lado as 1 | -1)], q.h, E, 0.0048);
};
const calcadoAtras = (_q: Quem, _c: Corpo): Parte[] => [];

// ══ QUEM ESCREVE ══ de lado, virado para a direita, com o giz na mão de cá. O pano pende do corpo, que não depende da mão: uma conta só serve para todos os planos em que ele aparece
export interface Escreve { corpo: (t: number, mao: P2, livre?: P2, troca?: boolean) => Corpo; gola: (t: number) => Gola; pano: Simulacao; desenha: (t: number, mao: P2, o?: { livre?: P2; cap?: number; troca?: boolean }) => VItem[] } // (`troca`: escreve com a mão de lá, e a de cá fica livre, à vista)
const POSES: ((t: number) => { p: Pose; pontas: number; y: number })[] = [
  () => ({ p: { le: [0, 0], ld: [0, 0], be: [0, 0], bd: [0, 0] }, pontas: 0, y: 0 }),
  // o da manta: na ponta dos pés, a balançar para não cair
  (t) => ({ p: { le: [-4 - 1.4 * Math.sin(t * 2.3), -3], ld: [7, 4 + 1.4 * Math.sin(t * 2.3)], be: [0, 0], bd: [0, 0], inc: 5 + 1.2 * Math.sin(t * 2.3), cab: -7 }, pontas: 0.75 + 0.25 * Math.sin(t * 2.3), y: 0 }),
  // o alto: dobrado, os joelhos também
  (t) => ({ p: { le: [16, -20], ld: [30, -10], be: [0, 0], bd: [0, 0], inc: 33 + 1.2 * Math.sin(t * 1.7), cab: -15 }, pontas: 0, y: 0 }),
  // a pequena: direita, esticada, um pé à frente do outro em cima do banco
  (t) => ({ p: { le: [-4, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 3 + 1.4 * Math.sin(t * 3.1), cab: -9 }, pontas: 0, y: 0 }),
  // o largo: plantado, a barriga para a frente
  (t) => ({ p: { le: [-9, -6], ld: [9, 5], be: [0, 0], bd: [0, 0], inc: 1 + 0.9 * Math.sin(t * 1.9), cab: -2 }, pontas: 0, y: 0 }),
];
export const escrevente = (n: number, T = 8, chao = 0.3): Escreve => {
  const q = OS_CINCO[n];
  const sy = -0.775 * q.h;
  const corpo = (t: number, mao: P2, livre?: P2, troca = false) => {
    const s = POSES[n](t);
    // (a mão nunca vai mais longe do que o braço chega)
    const c0 = corpo0(t);
    const o = c0.oE;
    const l = Math.hypot(mao[0] - o[0], mao[1] - o[1]);
    const R = 0.31 * q.h;
    const m: P2 = l > R ? [o[0] + ((mao[0] - o[0]) * R) / l, o[1] + ((mao[1] - o[1]) * R) / l] : mao;
    if (troca) return corpoDe(q, 0, 0, s.p, { ...DE_LADO, pontas: s.pontas, pegaD: [...m, -1], pegaE: livre ? [...livre, -1] : [c0.oE[0] + 0.03 * q.h, c0.oE[1] + 0.27 * q.h, -1] });
    return corpoDe(q, 0, 0, s.p, { ...DE_LADO, pontas: s.pontas, pegaE: [...m, -1], pegaD: livre ? [...livre, 1] : [c0.oD[0] + 0.03 * q.h, c0.oD[1] + 0.27 * q.h, 1] });
  };
  const corpo0 = guarda((t) => { const s = POSES[n](t); return corpoDe(q, 0, 0, s.p, { ...DE_LADO, pontas: s.pontas, pegaE: [10, sy, -1], pegaD: [0, sy + 0.25 * q.h, 1] }); });
  const g = (t: number) => em(t, () => golaEm(q, corpo0(t), 90, POSES[n](t).p.inc ?? 0));
  const pano = simula({
    pecas: [{ n: TIRAS, L: Array(TIRAS).fill(COMPR), barra: 2, roda: 1.42 }], T, antes: 1.4,
    ancora: (t) => [gola(g(Math.max(0, t))).p],
    chao: () => chao,
    fora: (t) => { const u = Math.max(0, t); return em(u, () => porFora(g(u), corpo0(u))); },
    sopra: (t, x, y) => 40 * Math.sin(t * 2.1 + x * 0.16 + y * 0.05),
  });
  return { corpo, gola: g, pano, desenha: (t, mao, o = {}) => vestido(q, corpo(t, mao, o.livre, o.troca), pano(t)[0], g(t), { yaw: 90, cap: o.cap ?? 1, t }) };
};

// ══ O PÓ ══
// um desenho que se vê só em parte: `falta(x, y, h)` 0..1 em cada ponto do quadro (unidades), `h` = o acaso daquele grão. Serve para quem se desfaz
export const peneira = (g: VGrupo[], falta: (x: number, y: number, h: number) => boolean): VPix => {
  let D: Int8Array | null = null;
  const pix: VPix = (X, Y, Q) => {
    if (!D) {
      D = new Int8Array(Q.W * Q.H);
      pintaVivo(D, Q.W, Q.H, { g }, { bx: Q.bx, by: Q.by, sc: Q.sc, cheia: true }, 0, NADA);
      for (let y = 0, k = 0; y < Q.H; y++) for (let x = 0; x < Q.W; x++, k++) if (D[k] !== NADA && falta((x - Q.bx) / Q.sc, (y - Q.by) / Q.sc, hash(x * 5 + 1, y * 3 + 9))) D[k] = NADA;
    }
    return D[Y * Q.W + X];
  };
  pix.folha = (Q) => (pix(0, 0, Q), D!);
  return pix;
};
// alguém que o pó, a cair, vai fazendo dos pés para a cabeça: cada grão tem a sua hora; antes dela, vem a cair de cima. `pe`, `alt` = os pés e a altura dele no quadro
export const junta1 = (g: VGrupo[], t: number, o: { t0: number; dura: number; pe: number; alt: number }): VPix => {
  let D: Int8Array | null = null;
  return (X, Y, Q) => {
    if (!D) {
      const { W, H, sc } = Q;
      const F = new Int8Array(W * H);
      pintaVivo(F, W, H, { g }, { bx: Q.bx, by: Q.by, sc, cheia: true }, 0, NADA);
      D = new Int8Array(W * H).fill(NADA);
      const gr = Math.max(1, Math.round(sc * 0.11));
      for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) {
        const v = F[k];
        if (v === NADA) continue;
        const h = hash(x * 5 + 1, y * 3 + 9);
        const u = cl((o.pe - (y - Q.by) / sc) / o.alt); // (0 nos pés, 1 no alto)
        const s = t - o.t0 - o.dura * (0.78 * u + 0.22 * h * h);
        if (s >= 0) { D[k] = v; continue; }
        const h2 = hash(x * 11 + 7, y * 17 + 3);
        if (v === -2 || s < -0.62 || h2 > 0.035 / (gr * gr) + 0.012) continue;
        // (cai a direito, com um nada de vento, e assenta no lugar dele)
        const c = -s;
        const px = Math.round(x + sc * (1.6 * (h - 0.5) * c * 3 + 0.4 * Math.sin(c * 7 + h * 9) * c));
        const py = Math.round(y - sc * (10 * c + 26 * c * c));
        for (let b = 0; b < gr; b++) for (let a = 0; a < gr; a++) if (px + a >= 0 && px + a < W && py + b >= 0 && py + b < H) D[(py + b) * W + px + a] = h < 0.4 ? 3 : 1;
      }
    }
    return D[Y * Q.W + X];
  };
};
const dentroDe = (p: number[], q: number[][]) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
// ALGUÉM DE PONTINHOS: só o contorno, um ponto de luz a cada passo, preso ao corpo (anda com ele, não ferve). `k(x, y)` 0..1 = quanto daquele sítio já virou ponto
export const pontinhos = (c: Corpo, h: number, k: (x: number, y: number) => number = () => 1, brilho = 1, t = 0): VItem[] => {
  const fs = c.ps.flatMap((q) => q.fs).map((f) => f(0)).filter((q) => q.length > 2);
  const inf = c.ps.flatMap((q) => q.fs).map((f) => f(-0.006 * h)).filter((q) => q.length > 2);
  const passo = 0.031 * h;
  const o: VItem[] = [];
  const pts: number[][] = [];
  fs.forEach((q, n) => {
    let resta = passo * 0.5;
    for (let i = 0; i < q.length; i++) {
      const a = q[i];
      const b = q[(i + 1) % q.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let d = resta;
      while (d < l) {
        const p = [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)];
        d += passo;
        if (inf.some((w, m) => m !== n && dentroDe(p, w))) continue;
        if (pts.some((w) => Math.hypot(w[0] - p[0], w[1] - p[1]) < passo * 0.62)) continue;
        pts.push(p);
      }
      resta = d - l;
    }
  });
  pts.forEach((p, n) => {
    const v = k(p[0], p[1]);
    if (v <= hash(n, 3) * 0.8) return;
    const tr = 0.8 + 0.2 * Math.sin(t * 2.2 + n * 1.7);
    const r = h * 0.0088 * brilho * tr * (0.75 + 0.5 * hash(n, 7)) * cl(v * 1.6, 0.4, 1);
    o.push({ f: roda5(p[0], p[1], r * 2.3), k: 0.3 * brilho, t: 5, v: true }, { f: roda5(p[0], p[1], r), k: 1, t: 3 });
  });
  return o;
};
const roda5 = (x: number, y: number, r: number) => Array.from({ length: 9 }, (_, i) => [x + Math.sin((i / 9) * Math.PI * 2) * r, y - Math.cos((i / 9) * Math.PI * 2) * r]);

// ══ O BANCO COMPRIDO, E O BRASEIRO QUE NINGUÉM ACENDE ══
export const bancoComprido = (x0: number, x1: number, y: number, h: number): VItem[] => {
  const o: VItem[] = [{ f: [[x0 - 1, y + h - 0.6], [x1 + 3, y + h - 0.6], [x1 + 1, y + h + 1.6], [x0 - 2, y + h + 1.6]], k: 0.6, x: true }];
  const pe = (x: number): VItem[] => { const f = [[x - 1.5, y + 1], [x + 1.5, y + 1], [x + 1.9, y + h], [x - 1.9, y + h]]; return [{ f, k: 0 }, { f, k: 0.34, t: 0 }, { p: [...f, f[0]], fino: true, t: 1 }]; };
  o.push(...pe(x0 + 4), ...pe((x0 + x1) / 2), ...pe(x1 - 4));
  const T = [[x0, y - 1.3], [x1, y - 1.3], [x1 + 0.8, y + 0.5], [x0 - 0.8, y + 0.5]];
  const F = [[x0 - 0.8, y + 0.5], [x1 + 0.8, y + 0.5], [x1 + 0.8, y + 2.2], [x0 - 0.8, y + 2.2]];
  o.push({ f: F, k: 0 }, { f: F, k: 0.38, t: 0 }, { f: T, k: 0 }, { f: T, k: 0.72, t: 1 }, { p: [...T, T[0]], fino: true, t: 2 }, { p: [F[3], F[2]], fino: true, t: 1 });
  for (let k = 0; k < 7; k++) { const a = mix(x0 + 2, x1 - 12, hash(k, 3)); const b = y - 1 + 1.2 * hash(k, 4); o.push({ p: [[a, b], [a + 6 + 5 * hash(k, 6), b + 0.1]], apaga: true, fino: true }); }
  return o;
};
// (x, y) = o meio da boca. Cinza e carvões velhos: frio
export const braseiro = (x: number, y: number, h: number, r: number): VItem[] => {
  const o: VItem[] = [{ f: Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return [x + Math.sin(a) * r * 1.25, y + h - Math.cos(a) * r * 0.2]; }), k: 0.6, x: true }];
  for (const l of [-1, 0.12, 1]) { const f = [[x + l * r * 0.5 - 0.45, y + r * 0.62], [x + l * r * 0.5 + 0.45, y + r * 0.62], [x + l * r * 0.92 + 0.36, y + h], [x + l * r * 0.92 - 0.36, y + h]]; o.push({ f, k: 0 }, { f, k: 0.45, t: 0 }, { p: [...f, f[0]], fino: true, t: 1 }); }
  const boca = Array.from({ length: 23 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return [x + Math.sin(a) * r, y - Math.cos(a) * r * 0.24]; });
  const cuia = [...Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.5 + i / 11); return [x + Math.sin(a) * r, y + Math.max(0, -Math.cos(a)) * r * 0.72]; })];
  o.push({ f: cuia, k: 0 }, { f: cuia, k: 0.42, t: 0 }, { p: cuia, e: 0.42, t: 1 }, { p: cuia.map(([a, b]) => [x + (a - x) * 0.8, y + (b - y) * 0.8]).slice(6, 11), c: true, fino: true, t: 1 }, { f: boca, k: 0 }, { p: boca, e: 0.5, t: 2 });
  for (let k = 0; k < 9; k++) { const a = hash(k, 5) * 6.28; const d = 0.78 * Math.sqrt(hash(k, 6)); const px = x + Math.cos(a) * d * r; const py = y + Math.sin(a) * d * r * 0.2 - 0.25; const w = 0.7 + 0.6 * hash(k, 7); const f = [[px - w, py + 0.3], [px - w * 0.4, py - w * 0.55], [px + w * 0.6, py - w * 0.45], [px + w, py + 0.35], [px, py + 0.6]]; o.push({ f, k: 0 }, { f, k: 0.3, t: k % 3 ? 4 : 5 }, { p: f.slice(0, 4), fino: true, t: 5 }); }
  return o;
};
export { HORA, de };

// ══ O PANO SOZINHO, NO AR ══ aberto, com o saco do capuz pendurado e as mangas vazias
export const panoSolto = (T: Pano): VItem[] => {
  const mg = T[(TIRAS - 1) / 2];
  const k = H2 / 55;
  const P = (a: number, b: number, n: number): number[] => [mg[n][0] + a * k, mg[n][1] + b * k];
  const bolsa: Parte = { fs: [chapa([P(-4.6, -0.8, 0), P(4.6, -0.8, 0), [mg[2][0] + 4.2 * k, mg[1][1] + 2 * k], P(0, 1.6, 2), [mg[2][0] - 4.2 * k, mg[1][1] + 2 * k]], 2)], k: 0.42, t: 4, mudo: true, dep: [{ p: [P(-4.4, 0.4, 0), [mg[2][0] - 3.7 * k, mg[1][1] + 1.6 * k], P(0, 1.2, 2), [mg[2][0] + 3.7 * k, mg[1][1] + 1.6 * k], P(4.4, 0.4, 0)], c: true, fino: true, t: 1 }] };
  return bloco([...mangasVazias(T, MANGA2, RM), ...abasDoManto(T, Array(TIRAS).fill(1), { remendo: true, tudo: true }).frente, bolsa], H2);
};
// O MANTO PASSA DE UM PARA OUTRO, depressa: escorrega dos ombros de A (`sai`), vai pelo ar, assenta nos de B (`veste`). `alto` = quanto sobe no caminho
export interface Troca { fase: (t: number) => 0 | 1 | 2; gola: (t: number) => Gola; pano: Simulacao }
export const passaOManto = (o: { qa: Quem; qb: Quem; A: (t: number) => Corpo; B: (t: number) => Corpo; ia: (t: number) => number; ib: (t: number) => number; yb: number; sai: [number, number]; veste: [number, number]; alto: number; T: number; chao: (t: number) => number }): Troca => {
  const meio = (o.sai[1] + o.veste[0]) / 2;
  const g = (t: number): Gola => {
    const a = golaEm(o.qa, o.A(t), 90, o.ia(t));
    const b = golaEm(o.qb, o.B(t), o.yb, o.ib(t));
    const d = de(t, o.sai[0] - 0.12, o.sai[1]);
    const u = de(t, o.sai[0] + 0.02, o.veste[1]);
    const so = de(t, ...o.sai) * (1 - de(t, ...o.veste));
    const G = t < meio ? { ...a, y: a.y + 5 * d, rx: a.rx * (1 + 0.1 * d), rz: a.rz * (1 + 0.3 * d) } : b;
    return { ...G, solto: so, sx: mix(a.x, b.x, u), sy: mix(a.y + 4, b.y, u) - o.alto * Math.sin(Math.PI * u), larg: 8 - 1.5 * Math.sin(Math.PI * u) };
  };
  const pano = simula({
    pecas: [{ n: TIRAS, L: Array(TIRAS).fill(COMPR), barra: 2, roda: 1.42 }], T: o.T, antes: 1.2,
    ancora: (t) => em(t, () => [gola(g(Math.max(0, t))).p]),
    chao: o.chao,
    fora: (t) => em(t, () => { const u = Math.max(0, t); if (u > o.sai[0] && u < o.veste[1] - 0.05) return []; return porFora(g(u), u < meio ? o.A(u) : o.B(u)); }),
    trava: (t) => (t > o.sai[0] && t < o.veste[1] + 0.4 ? 0.95 : 0.978),
    forma: (t) => 0.02 * de(t, ...o.sai) * (1 - de(t, o.veste[1], o.veste[1] + 0.35)),
    sopra: (t, x, y) => 40 * Math.sin(t * 2.1 + x * 0.16 + y * 0.05),
  });
  return { gola: g, pano, fase: (t) => (g(t).solto! > 0.5 ? 1 : t < meio ? 0 : 2) };
};

// ══ SENTADO ══ num banco com o tampo em `tampo`: a anca pousa nele; as pernas fazem o que o tamanho de cada um deixa. `ma` = até onde vão as mãos, as duas
export const sentado = (n: number, x: number, tampo: number, chao: number, t: number, ma: P2, u = 1): Corpo => {
  const q = OS_CINCO[n];
  const f = n * 1.9;
  const per = (d: number): [number, number] => (n === 2 ? [118 + d, 14 - d * 2] : n === 3 ? [84 + d, 6 + 9 * Math.sin(t * 2.7 + d)] : [92 + d, 2 + d]);
  const p: Pose = { le: per(3), ld: per(-3), be: [0, 0], bd: [0, 0], inc: (n === 2 ? 14 : 8) + 1.3 * Math.sin(t * 1.3 + f), cab: 7 + 2.5 * Math.sin(t * 0.9 + f) };
  const dePe: Pose = { le: [-4, -3], ld: [5, 3], be: [0, 0], bd: [0, 0], inc: 4, cab: 4 };
  const P = u >= 1 ? p : { le: [mix(dePe.le[0], p.le[0], u), mix(dePe.le[1], p.le[1], u)], ld: [mix(dePe.ld[0], p.ld[0], u), mix(dePe.ld[1], p.ld[1], u)], be: [0, 0], bd: [0, 0], inc: mix(4, p.inc!, u) + 16 * Math.sin(Math.PI * u), cab: mix(4, p.cab!, u) } as Pose;
  const c0 = corpoDe(q, x, 0, P, { ...DE_LADO, pegaE: [x + 6, -20, -1], pegaD: [x + 7, -20, -1] });
  const y = mix(chao, tampo - 0.045 * q.h - c0.pE[0][1], u);
  const o = c0.oE;
  const v = Math.hypot(ma[0] - o[0], ma[1] - o[1] - y) || 1;
  const R = 0.285 * q.h;
  const m: P2 = v > R ? [o[0] + ((ma[0] - o[0]) * R) / v, o[1] + y + ((ma[1] - o[1] - y) * R) / v] : ma;
  const e = 0.35 * Math.sin(t * 1.8 + f);
  return corpoDe(q, x, y, P, { ...DE_LADO, pontas: n === 1 ? 1 : 0, serio: true, pegaE: [m[0], m[1] + e, -1], pegaD: [m[0] + 1.6, m[1] - 1.4 - e, -1] });
};
