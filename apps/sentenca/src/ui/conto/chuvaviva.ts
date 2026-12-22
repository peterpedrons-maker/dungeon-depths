// DEPOIS DA ESTRELA, TUDO COMEÇA A DAR ERRADO (DESIGN.md §264; a ideia do Pedro, 22/12): a mesma briga pela mesma cabra, mas agora ninguém joga o dado, e ela
// não acaba bem; o céu se fecha e começa a chover; e, de perto, um rosto que olha para cima, recebe a chuva, fecha os olhos… e, como tudo aqui é giz, a
// chuva o LAVA. É assim que as pessoas somem (o plano seguinte: tempoviva.ts). Ninguém explica nada.
import { hash, rnd } from '../../scene/chalkdraw';
import { cidade3d, type Extra } from './cidadeviva';
import { ceu, nuvens } from './estrelaviva';
import { chapa } from './gente';
import { cabra, massa } from './pecasvivas';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, salta, suave, type Pose, type Roupa, type VCena, type VItem } from './vivo';

const TAU = Math.PI * 2;
const DANO = { dano: 1, frio: 1 };

// ── a chuva vista de lado: riscos inclinados, três distâncias; `k` 0..1 = quanto chove
export const chuva = (t: number, k: number, o: { v?: number; chao?: number } = {}): VItem[] => {
  const out: VItem[] = [];
  const q = rnd(5150);
  const n = Math.round(150 * k);
  for (let i = 0; i < n; i++) {
    const p = q();
    const v = 95 + 90 * p;
    const l = 2.2 + 4.6 * p;
    const inc = (o.v ?? 0.16) * (0.8 + 0.4 * p);
    const y = ((q() * 84 + t * v) % 84) - 14;
    const x = ((q() * 150 - y * inc + 300) % 150) - 14;
    out.push({ p: [[x, y], [x - l * inc, y + l]], fino: true, reto: true, t: p > 0.72 ? 1 : p > 0.35 ? 5 : 4 });
  }
  // os pingos que estouram no chão: um aro que se abre
  if (o.chao !== undefined)
    for (let i = 0; i < 46 * k; i++) {
      const c = (q() + t * (1.6 + q())) % 1;
      const g = Math.floor(t * 1.6 + i * 0.37);
      const x = hash(i * 7 + 1, g) * 128 - 4;
      const y = o.chao + 1 + hash(i * 3 + 2, g + 5) ** 1.2 * (62 - o.chao);
      const r = (0.3 + 2 * c) * (0.4 + (y - o.chao) / 26);
      out.push({ p: roda(x, y, r, 12, r * 0.3), fino: true, reto: true, t: c > 0.6 ? 4 : 5 });
      if (c < 0.3) out.push({ p: [[x, y], [x - 0.4, y - 1.1]], fino: true, t: 1 }, { p: [[x, y], [x + 0.5, y - 0.9]], fino: true, t: 1 });
    }
  return out;
};
// as nuvens pesadas, que vêm dos dois lados e tapam as estrelas: `k` 0..1
const fecha = (t: number, k: number): VItem[] => {
  const o: VItem[] = [];
  for (let f = 0; f < 3; f++) {
    const bs: [number, number, number][] = [];
    for (let m = 0; m < 15; m++) {
      const u = m / 14;
      const vem = mix(u < 0.5 ? -70 : 70, 0, suave(k * 1.25 - 0.25 * Math.abs(u - 0.5)));
      bs.push([-8 + u * 136 + vem + 2.5 * Math.sin(t * 0.35 + m * 2 + f), -8 + f * 6.5 + 2.6 * Math.sin(m * 2.3 + f * 1.7), 6.4 + 2.6 * Math.abs(Math.sin(m * 1.9 + f))]);
    }
    o.push(...massa(bs, 0.95, t * 0.25 + f, { tons: [4, f === 2 ? 5 : 4], e: 0.3 }));
  }
  return o;
};

// ── 1 · SEM A LEI ── a mesma cena do ato 1 (leiviva.ts `briga`), a mesma mesa, o mesmo dado. Olham para ele… e ninguém o joga
const A: Roupa = { saia: 0.1, listras: 2, cabelo: 'curto', rosto: 1 };
const B: Roupa = { saia: 0.24, listras: 3, cabelo: 'coque', rosto: -1 };
const corda = (a: number[], c: number[], b: number): VItem[] => {
  const p = [0, 0.25, 0.5, 0.75, 1].map((u) => [mix(a[0], c[0], u), mix(a[1], c[1], u) + Math.sin(u * Math.PI) * b]);
  return [{ p, c: true, e: 0.9, apaga: true }, { p, c: true, e: 0.42 }];
};
const PARTE = 2.55; // (a corda arrebenta)
export const semLei = (t: number): VCena => {
  const { cena: c } = cidade3d(120 + t, { p: [6.5, 1.9, 1.2], yaw: 0, pitch: 3, f: 62 }, -99, { ...DANO, so: true });
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(t + 80, { corre: 3 }), ...fecha(t, 0.34 * de(t, 1.5, 5))];
  const y = 57;
  const b = t - PARTE;
  // olham de lado para a mesa, um instante; e voltam a puxar, com mais força
  const olha = de(t, 0.85, 1.05) * (1 - de(t, 1.45, 1.65));
  const f = 1 + 0.5 * de(t, 1.5, 2.4);
  const px = Math.sin(t * (3.4 + f)) * f * (1 - 0.8 * olha);
  const pA: Pose = { le: [-36, -14], ld: [32, 6], be: [62, 78], bd: [70, 92], inc: (-16 - 8 * px) * (1 - 0.5 * olha), cab: 8 + 6 * olha };
  const pB: Pose = { le: [-32, -6], ld: [36, 14], be: [-70, -92], bd: [-62, -78], inc: (16 - 8 * px) * (1 - 0.5 * olha), cab: -8 - 6 * olha };
  const i: VItem[] = [{ f: [[-4, 50], [124, 50], [124, 62], [-4, 62]], k: 0.12, t: 4 }];
  const hA: number[][] = [];
  const hB: number[][] = [];
  let ax = 21 - 2.6 * px;
  let bx = 101 - 2.6 * px;
  let a = pA;
  let d = pB;
  let gA: VItem[];
  let gB: VItem[];
  if (b < 0) {
    gA = figura(ax, y, 40, a, { ...A, rosto: olha > 0.5 ? 0 : 1, vento: 0.3 }, hA);
    gB = figura(bx, y, 40, d, { ...B, rosto: olha > 0.5 ? 0 : -1, vento: 0.3 }, hB);
  } else {
    // a corda arrebenta: os dois caem sentados para trás; levantam-se, dão as costas um ao outro e vão embora
    const cai = salta(b, 0, 0.42);
    const lev = de(b, 1.15, 1.7);
    const vai = Math.max(0, b - 1.75);
    const no: Pose = { le: [58, 12], ld: [74, 24], be: [-48, -20], bd: [-30, -8], inc: -30, cab: 12 };
    const nm: Pose = { le: [-74, -24], ld: [-58, -12], be: [30, 8], bd: [48, 20], inc: 30, cab: -12 };
    const f2 = vai * 6.4;
    a = lev < 1 ? mistura(mistura(pA, no, cai), { ...EM_PE, be: [-20, 14], bd: [20, -14], cab: 10 }, lev) : { ...andando(f2, -1), cab: -8, inc: -8 };
    d = lev < 1 ? mistura(mistura(pB, nm, cai), { ...EM_PE, be: [-20, 14], bd: [20, -14], cab: -10 }, lev) : { ...andando(f2, 1), cab: 8, inc: 8 };
    ax = 21 - 7 * cai - vai * 12;
    bx = 101 + 6 * cai + vai * 12;
    gA = figura(ax, y, 40, a, { ...A, rosto: lev > 0.7 ? -1 : 1, vento: 0.3 }, hA);
    gB = figura(bx, y, 40, d, { ...B, rosto: lev > 0.7 ? 1 : -1, vento: 0.3 }, hB);
  }
  // a cabra: presa entre os dois; solta, dispara para longe
  const foge = Math.max(0, b - 0.05);
  const cb = cabra(60 + foge * 6 + foge * foge * 20, y - 1, 11.5, 1, t * (1 + foge), b < 0 ? cl(px, -1, 1) : 0, b < 0 ? 0.35 : 1.3);
  i.push({ f: roda(60 + foge * 6 + foge * foge * 20, y - 0.6, 12, 14, 1.6), k: 0.4, t: 4 }, { f: roda(ax, y, 9, 14, 1.2), k: 0.4, t: 4 }, { f: roda(bx, y, 9, 14, 1.2), k: 0.4, t: 4 }, ...cb.i);
  const nz = [cb.pesc[0] - 0.6, cb.pesc[1] + 0.2];
  if (b < 0) i.push(...corda(hA[1], nz, 0.4), ...corda(hB[0], nz, 0.4));
  else {
    // (as duas pontas: chicoteiam e caem)
    const w = 9 * Math.exp(-b * 3) * Math.sin(b * 22);
    i.push(...corda(hA[1], [hA[1][0] + 13 - 5 * cl(b * 2), mix(hA[1][1] + w, y, cl(b * 1.7))], 2 + w * 0.3), ...corda(hB[0], [hB[0][0] - 13 + 5 * cl(b * 2), mix(hB[0][1] - w, y, cl(b * 1.7))], 2 - w * 0.3));
    if (b < 0.35) for (let k = 0; k < 9; k++) i.push({ p: [[60 + Math.cos(k * 0.7) * (3 + b * 30), 42 + Math.sin(k * 0.7) * (2 + b * 20)], [60 + Math.cos(k * 0.7) * (5 + b * 44), 42 + Math.sin(k * 0.7) * (3.4 + b * 30)]], fino: true, reto: true });
    const q = rnd(31);
    if (b > 0.25 && b < 1) for (let k = 0; k < 26; k++) i.push({ dot: [(k % 2 ? ax : bx) + (q() - 0.5) * 20 * (0.5 + b), y - q() * 6 * b, 0.3 + 0.3 * q()], t: b > 0.6 ? 4 : 5 });
  }
  c.g.push({ i, ferve: 2 }, { i: [...gA, ...gB], ferve: 2 }, { i: chuva(t, 0.45 * de(t, 2.9, 5), { chao: 51 }) });
  const k = (a0: number, z: number) => Math.min(salta(t, a0, a0 + 0.22), 1 - de(t, z, z + 0.12));
  c.b = [
    { w: ['eu'], x: 34, y: 1.5 + px * 0.5, tx: 24, ty: 14, s: 1.05 + 0.35 * de(t, 1.6, 2.3), k: k(0.25, PARTE) },
    { w: ['eu'], x: 87, y: 3 - px * 0.5, tx: 98, ty: 14, s: 1.05 + 0.35 * de(t, 1.6, 2.3), k: k(0.5, PARTE) },
  ];
  c.escuro = 0.25 * de(t, 2, 5);
  return c;
};

// ── 2 · COMEÇA A CHOVER ── a praça para; todos olham para cima; alguns correm, uma mulher cobre a criança com o pano; uma pessoa fica
export const chove = (t: number): VCena => {
  const k = de(t, 0.2, 2.6);
  const cor = (n: number): Pose => andando(t * 11 + n, n % 2 ? 1 : -1, 0.8);
  const ergue = de(t, 0.5, 1.1);
  const olhaC = (l: number): Pose => ({ ...EM_PE, cab: -l * 9 * ergue, inc: -l * 4 * ergue, bd: l > 0 ? [mix(14, 100, ergue), mix(6, 150, ergue)] : EM_PE.bd });
  const ex: Extra[] = [
    { x: -3.6, z: 17.5, h: 1.72, p: { ...EM_PE, bd: [58, 104], be: [-40, -120] }, r: { saia: 0.24, listras: 3, cabelo: 'coque', rosto: 1 } },
    { x: -3.0, z: 17.3, h: 1.05, p: { ...EM_PE, inc: -5 }, r: { crianca: true, saia: 0.1, cabelo: 'curto', rosto: -1 } },
    { x: 3.1 - t * 1.9, z: 19, h: 1.72, p: cor(0), r: { saia: 0.1, listras: 1, cabelo: 'curto', rosto: -1 } },
    { x: -6.2 + t * 1.7, z: 21, h: 1.7, p: cor(3), r: { saia: 0.2, listras: 2, cabelo: 'pano', rosto: 1 } },
    { x: 2.9, z: 16.4, h: 1.74, p: olhaC(1), r: { saia: 0.12, listras: 2, cabelo: 'curto', rosto: 2 } },
    { x: -5.6, z: 15.8, h: 1.7, p: olhaC(-1), r: { saia: 0.22, listras: 1, cabelo: 'coque', rosto: 2 } },
  ];
  const { cena: c } = cidade3d(130 + t, { p: [-1.6, 1.7, 9.6 + 0.35 * t], yaw: 2, pitch: 10, f: 56 }, -99, { ...DANO, so: true, extra: ex, era: 0.1 });
  c.g[0].i = [...ceu(t, { ate: 60, esc: 1.2 }), ...fecha(t + 5, 0.34 + 0.66 * k)];
  // quem fica: no meio, de costas para nós, a cabeça cai para trás aos poucos
  const f = figura(63, 60.5, 47, { le: [-6, -3], ld: [6, 3], be: [-15 - 8 * ergue, -8 - 14 * ergue], bd: [15 + 8 * ergue, 8 + 14 * ergue], inc: -1, cab: -3 }, { saia: 0.24, listras: 2, cabelo: 'solto', rosto: 2, vento: 0.2 + 0.12 * Math.sin(t * 2.4) });
  c.g.push({ i: chuva(t, 0.75 * k, { chao: 40 }) }, { i: [{ f: roda(63, 60, 11, 16, 1.6), k: 0.4, t: 4 }, ...f], ferve: 2 }, { i: chuva(t + 9, 0.4 * k) });
  c.escuro = 0.25 + 0.3 * k;
  return c;
};

// ── 3 · O ROSTO ── de cima, de muito perto: ela olha para nós (para o céu). A chuva cai para longe de nós, na direção dela
const LAVA = 6.7;
const lerp = (a: number[][], b: number[][], u: number) => a.map((p, i) => [mix(p[0], b[i][0], u), mix(p[1], b[i][1], u)]);
export const rosto = (t: number): VCena => {
  const out: VItem[] = [];
  const resp = Math.sin(t * 1.5) * 0.25;
  const X = 60 + 0.5 * Math.sin(t * 0.5);
  const Y = 25 + resp;
  const at = (x: number, y: number): number[] => [X + x, Y + y];
  const L = (ps: number[][], l = 1) => ps.map(([a, b]) => at(a * l, b));
  // (os pingos que batem nela, e o susto de cada um)
  const PINGOS: [number, number, number][] = [[1.15, 9.5, 7], [2.0, -4, -13.5], [2.65, -10.5, 5], [3.1, 6, -10], [3.45, 12, -3], [3.8, -7, 12], [4.1, 2, 17], [4.4, -12, -6], [4.7, 8.5, 12.5], [5.0, -2, -17], [5.25, 11, -9], [5.5, -9, 9], [5.8, 1.6, -13], [6.1, -13, 0]];
  // os olhos: abertos, piscam com o 1º e o 2º pingo, apertam com a chuva, e se fecham devagar
  const pisca = (a: number) => Math.max(0, 1 - Math.abs((t - a) / 0.13));
  const abre = cl(1 - 0.32 * de(t, 2.6, 3.8) - 0.75 * de(t, 4.1, 5.3) - pisca(1.24) - pisca(2.08) - 0.7 * pisca(3.2), 0, 1);
  const paz = de(t, 4.3, 5.8); // (o rosto se entrega: a testa alisa, a boca se solta)

  // o chão da praça lá embaixo, molhado: as lajes, os aros dos pingos
  for (let k = -3; k <= 3; k++) out.push({ p: [[60 + k * 24 + 6, -12], [60 + k * 21 - 4, 62]], fino: true, t: 4 }, { p: [[-6, 25 + k * 15 - 2], [126, 25 + k * 15 + 3]], fino: true, t: 4 });
  const ch = de(t, 1.4, 4);
  for (let i = 0; i < 40 * ch; i++) {
    const g = Math.floor(t * 1.5 + i * 0.31);
    const c = (t * 1.5 + i * 0.31) % 1;
    const p = [hash(i, g) * 130 - 5, hash(i + 90, g) * 76 - 12];
    out.push({ p: roda(p[0], p[1], 0.4 + 3.4 * c, 14), fino: true, reto: true, t: 4 });
  }
  // o cabelo, comprido, molhado, espalhado em volta (o vento o mexe)
  const v = (a: number) => 0.8 * Math.sin(t * 1.3 + a * 3);
  // (cada fio nasce na risca do meio, contorna a cabeça e desce; nenhum vazio entre a testa e a beira do cabelo: um arco liso lia como capuz)
  const fio = (l: number, f: number, k: number): number[][] => {
    const o: number[][] = [[l * (0.3 + 0.5 * (f - 1)), -19.6 - 7.4 * (f - 1)]];
    for (const [g, m] of [[-68, 1], [-42, 1], [-12, 1], [18, 1.02], [44, 1.06]]) {
      const r = (g * Math.PI) / 180;
      o.push([l * Math.cos(r) * 14.6 * f * m + 0.35 * Math.sin(k * 3.1 + g), Math.sin(r) * 21 * (0.94 + 0.3 * (f - 1)) + 0.4 * Math.sin(k * 1.7 + g * 0.1)]);
    }
    const x = l * (9.5 + 11 * (f - 1) * 2 + 1.6 * Math.sin(k * 2.3));
    o.push([x + 1.4 * l * Math.sin(k) + v(k), 25 + 2 * Math.sin(k * 1.3)], [x + 2.6 * Math.sin(k * 0.9 + 1) + v(k + 1) * 1.4, 38]);
    return o;
  };
  for (const l of [-1, 1]) {
    // (a massa escura por baixo dos fios)
    const m = [...fio(l, 1.47, 2), ...fio(l, 0.96, 5).reverse()];
    const cf = chapa(L(m), 1);
    out.push({ f: cf(0.9), k: 0 }, { f: cf(0), k: 0.2, t: 4 });
    for (let k = 0; k < 40; k++) {
      const f = 0.97 + 0.5 * ((k + 0.5) / 40) + 0.012 * Math.sin(k * 5);
      out.push({ p: L(fio(l, f, k)), c: true, fino: k % 6 !== 2, e: 0.42, t: k % 4 === 0 ? 1 : k % 4 === 2 ? 5 : k % 4 === 1 ? 0 : 5 });
    }
  }
  // o pescoço e os ombros, longe, embaixo do queixo
  const om = chapa(L([[-7, 17], [-8, 24], [-16, 27], [-30, 32], [-36, 44], [36, 44], [30, 32], [16, 27], [8, 24], [7, 17]]), 2);
  out.push({ f: om(0.4), k: 0.97 }, { f: om(0), k: 0.42 });
  out.push({ f: chapa(L([[-7, 15], [-7.6, 23], [-3, 28.5], [3, 28.5], [7.6, 23], [7, 15]]), 2)(0), k: 0.72 }, { f: chapa(L([[-9, 14], [-6.5, 23], [0, 25.6], [6.5, 23], [9, 14]]), 2)(0), k: 0.5, x: true });
  out.push({ p: Array.from({ length: 19 }, (_, k) => at(-20 + k * 2.22, 31 + Math.abs(k - 9) * 0.35 + (k % 2 ? 0.9 : -0.9))), apaga: true, e: 0.6 });

  // ── o rosto ──
  const face = [[0, -20.5], [6.5, -19.6], [11.6, -15.8], [14, -9.5], [14.5, -2.5], [13.9, 4], [12.4, 10], [9.4, 15.6], [5.2, 19.6], [0, 21.2], [-5.2, 19.6], [-9.4, 15.6], [-12.4, 10], [-13.9, 4], [-14.5, -2.5], [-14, -9.5], [-11.6, -15.8], [-6.5, -19.6]];
  const ff = chapa(L(face), 2);
  for (const l of [-1, 1]) { const o = chapa(L([[13.4, -4], [16.2, -5], [16.8, -1], [15.6, 4.6], [13.2, 5]], l), 2); out.push({ f: o(0.45), k: 0 }, { f: o(0), k: 0.7 }, { p: L([[14.6, -3], [15.8, -1.5], [14.8, 2.6]], l), c: true, apaga: true, e: 0.35 }); }
  out.push({ f: ff(0.7), k: 0 }, { f: ff(0.25), k: 0.97 }, { f: ff(-0.15), k: 0.93 });
  // a luz e a sombra: manchas de sombra, uma dentro da outra (a luz vem do céu, de frente)
  const som = (ps: number[][], k: number, l = 1) => out.push({ f: chapa(L(ps, l), 2)(0), k, x: true });
  for (const l of [-1, 1]) {
    som([[10.5, -17], [14.6, -9], [15, 0], [13.8, 8], [10, 15.6], [8, 16.5], [11, 8], [12, -2], [10.6, -10]], 0.3, l); // o lado do rosto
    som([[12.4, -12], [15, -5], [14.6, 4], [12.4, 9.5], [12.9, 0], [12.6, -6]], 0.45, l);
    som([[6, 5.4], [11.6, 2.4], [12.6, 5.6], [9.6, 11], [7, 11.4], [7.8, 8]], 0.26, l); // embaixo da maçã
    som([[2.2, -7.4], [5.2, -8.4], [9.4, -7.2], [10.6, -5], [8.8, -6.2], [5.6, -6.8], [3, -5.6]], 0.26, l); // a órbita
    som([[3, -1.9], [6, -1.1], [9.6, -2.6], [8.6, -0.8], [6, 0], [3.6, -0.6]], 0.16, l); // debaixo do olho
    som([[1.6, -7.4], [3, -7], [2.6, -3], [2.1, 1.4], [1.3, 1.8], [1.5, -3]], 0.36, l); // ao lado do nariz
    som([[1.6, 3.2], [3.3, 2.4], [3.7, 4.2], [2.4, 5.4], [1, 5.4]], 0.3, l); // a asa do nariz
  }
  som([[-3.4, 5.4], [0, 6], [3.4, 5.4], [2, 7.9], [0, 8.3], [-2, 7.9]], 0.3); // embaixo do nariz
  som([[-4, 14.3], [0, 14.9], [4, 14.3], [2.6, 16], [0, 16.5], [-2.6, 16]], 0.36); // embaixo do lábio
  som([[-9, 15.8], [-4, 19], [0, 20], [4, 19], [9, 15.8], [5, 20.4], [0, 22], [-5, 20.4]], 0.3); // o queixo
  // os brilhos
  const br = (x: number, y: number, a: number, b: number, k: number) => { for (const [m, n] of [[1.25, 0.2], [0.9, 0.36], [0.55, 0.62], [0.28, 1]]) out.push({ f: roda(...(at(x, y) as [number, number]), a * m, 16, b * m), k: k * n, t: 9, v: true }); };
  br(0, -13, 6, 3.4, 0.5);
  br(0.1, 2.9, 1, 1.3, 0.75);
  br(0, -3.6, 0.55, 4, 0.55);
  br(-8.3, 4, 2.6, 1.7, 0.5);
  br(8.3, 4, 2.6, 1.7, 0.5);
  br(0, 18.2, 2.2, 1.2, 0.45);
  // o nariz: as narinas e o contorno da ponta
  for (const l of [-1, 1]) {
    out.push({ p: L([[0.7, 5.1], [1.5, 4.7], [2.3, 5.2]], l), c: true, apaga: true, e: 0.75 });
    out.push({ p: L([[2.5, 5.4], [3.5, 4.6], [3.4, 3], [2.7, 2.2]], l), c: true, apaga: true, e: 0.35 });
    out.push({ p: L([[1.9, -6.4], [1.5, -3], [1.7, 0.6]], l), c: true, apaga: true, fino: true });
  }
  out.push({ p: L([[-0.9, 5.7], [0, 6.1], [0.9, 5.7]]), c: true, apaga: true, e: 0.35 }, { p: L([[-0.6, 6.7], [-0.7, 8.6]]), apaga: true, fino: true }, { p: L([[0.6, 6.7], [0.7, 8.6]]), apaga: true, fino: true });
  // ── os olhos ──
  for (const l of [-1, 1]) {
    const cx = 6.1;
    const cy = -4.1;
    const alto = lerp([[2.9, 0.55], [4.2, 0.62], [6.1, 0.9], [8, 0.62], [9.7, 0.1]].map(([a, b]) => [a, cy + b]), [[2.7, 0.6], [4, -1.55], [6.1, -2.5], [8.2, -1.7], [9.7, -0.1]].map(([a, b]) => [a, cy + b]), abre);
    const baixo = [[2.7, 0.6], [4.2, 1.35], [6.1, 1.75], [8.1, 1.3], [9.7, 0]].map(([a, b]) => [a, cy + b - 0.15 * (1 - abre)]);
    if (abre > 0.08) {
      const olho = [...alto, ...[...baixo].reverse()];
      const of = chapa(L(olho, l), 1)(0);
      out.push({ f: of, k: 0 }, { f: of, k: 0.97, t: 9 });
      // a íris: um aro escuro, fios claros, a pupila, o reflexo do céu
      const corta = (y: number) => Math.max(y, cy - 2.35 * abre + 0.25 * (1 - abre));
      const ri = 2.05;
      const olhar = [0.12 * Math.sin(t * 1.1), 0.05];
      const iris = roda(cx + olhar[0] * l, cy - 0.2 + olhar[1], ri, 22).map(([a, b]) => [a, Math.min(cy + 1.6, corta(b))]);
      out.push({ f: L(iris, l), k: 0 }, { f: L(iris, l), k: 0.3, t: 5 });
      for (let k = 0; k < 14; k++) {
        const g = (k / 14) * TAU;
        const p0 = [cx + Math.cos(g) * 0.95, cy - 0.2 + Math.sin(g) * 0.95];
        const p1 = [cx + Math.cos(g) * 1.8, cy - 0.2 + Math.sin(g) * 1.8];
        if (p1[1] > corta(-99) && p1[1] < cy + 1.3) out.push({ p: L([p0, p1], l), fino: true, reto: true, t: k % 2 ? 1 : 0 });
      }
      const pup = roda(cx + olhar[0] * l, cy - 0.2, 0.78, 14).map(([a, b]) => [a, corta(b)]);
      out.push({ f: L(pup, l), k: 0 });
      if (abre > 0.45) out.push({ f: roda(...(at(l * cx - 0.55, cy - 0.85) as [number, number]), 0.42, 9), k: 1, t: 9 }, { dot: [...(at(l * cx + 0.5, cy + 0.4) as [number, number]), 0.18], t: 9 });
      out.push({ f: L([[2.9, cy + 0.5], [3.5, cy + 0.05], [3.6, cy + 0.9]], l), k: 0.5, t: 0 }); // (o canto)
    } else {
      // (fechado: a pálpebra inteira, lisa, com a luz da chuva nela)
      out.push({ f: chapa(L([[2.9, cy + 0.4], [4, cy - 1.4], [6.1, cy - 2.2], [8.2, cy - 1.6], [9.5, cy], [8, cy + 0.9], [6.1, cy + 1.2], [4.2, cy + 0.9]], l), 1)(0), k: 0.9 });
      br(l * 6.1, cy - 0.8, 1.9, 0.6, 0.6);
    }
    // a pálpebra de cima (grossa, com os cílios), a dobra dela, a de baixo
    out.push({ p: L(alto, l), c: true, apaga: true, e: 0.95 });
    for (let k = 0; k < 9; k++) {
      const u = 0.16 + (k / 8) * 0.84;
      const n = u * 4;
      const m = Math.min(3, Math.floor(n));
      const p = [mix(alto[m][0], alto[m + 1][0], n - m), mix(alto[m][1], alto[m + 1][1], n - m)];
      const c = mix(1.15, -1.0, abre) * (0.7 + 0.5 * u); // (abertos, para cima; fechados, para baixo)
      out.push({ p: L([p, [p[0] + 0.35 * u + 0.1, p[1] + c * 0.55], [p[0] + 0.95 * u, p[1] + c]], l), c: true, apaga: true, e: 0.3 });
    }
    out.push({ p: L([[2.9, cy - 0.7 - 0.6 * abre], [4.3, cy - 2.3 - 0.35 * abre], [6.3, cy - 2.9 - 0.3 * abre], [8.6, cy - 2.2], [10, cy - 0.7]], l), c: true, apaga: true, e: 0.32 });
    if (abre > 0.08) out.push({ p: L(baixo, l), c: true, apaga: true, e: 0.34 });
    out.push({ p: L([[3.4, cy + 2.2], [5.4, cy + 3], [7.6, cy + 2.7]], l), c: true, apaga: true, fino: true });
    // a sobrancelha: fio por fio; franzida no começo, lisa no fim
    const fr = 1 - paz;
    for (let k = 0; k < 24; k++) {
      const u = k / 23;
      const x = 2.1 + 8.7 * u;
      const yb = -8.7 - 2.3 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) + 1.5 * Math.max(0, u - 0.55) + fr * 0.8 * (1 - u) ** 2;
      const g = mix(-1.2, 0.15, u) + 0.2 * Math.sin(k * 5);
      const c = 1.5 * (1 - 0.4 * u);
      for (const d of [0, 0.42]) out.push({ p: L([[x, yb + d], [x + Math.cos(g) * c, yb + d + Math.sin(g) * c * 0.7]], l), apaga: true, e: 0.36 });
    }
    if (fr > 0.2) out.push({ p: L([[0.8, -10.4], [1.1, -8.6], [0.8, -7.2]], l), c: true, apaga: true, fino: fr < 0.6, e: 0.3 });
  }
  // ── a boca: entreaberta; no fim, solta ──
  const bo = 0.55 * (1 - paz) + 0.12 + 0.12 * Math.sin(t * 1.5);
  const sup = [[-5, 11.2], [-2.6, 10.1], [-0.9, 9.5], [0, 9.95], [0.9, 9.5], [2.6, 10.1], [5, 11.2], [2.4, 11.15], [0, 11.35], [-2.4, 11.15]];
  const inf = [[-5, 11.2], [-2.4, 11.2 + bo], [0, 11.4 + bo], [2.4, 11.2 + bo], [5, 11.2], [3, 13.3 + bo * 0.6], [0, 14 + bo * 0.6], [-3, 13.3 + bo * 0.6]];
  out.push({ f: chapa(L(sup), 1)(0), k: 0.52, x: true }, { f: chapa(L(inf), 1)(0), k: 0.3, x: true }, { f: L([[-4.6, 11.2], [-2.2, 11.1], [0, 11.3], [2.2, 11.1], [4.6, 11.2], [2.2, 11.25 + bo], [0, 11.45 + bo], [-2.2, 11.25 + bo]]), k: 0 });
  out.push({ p: L([[-5.2, 11], [-2.4, 11.15], [0, 11.35], [2.4, 11.15], [5.2, 11]]), c: true, apaga: true, e: 0.42 }, { p: L([[-3.2, 13.5 + bo * 0.6], [0, 14.2 + bo * 0.6], [3.2, 13.5 + bo * 0.6]]), c: true, apaga: true, fino: true });
  br(-0.9, 12.7 + bo, 1.7, 0.5, 0.7);
  for (const l of [-1, 1]) out.push({ p: L([[5.4, 10.7], [5.9, 11.4]], l), apaga: true, e: 0.35 });
  // a beira do cabelo por cima da testa (os fios nascem na risca e abrem para os lados: sem isto, a borda lia como a de um capuz)
  for (const l of [-1, 1]) {
    const beira = (f: number, k: number, ate: number): number[][] => {
      const o: number[][] = [[l * 0.25, -20.6 - 6 * (f - 0.9)]];
      for (let m = 0; m <= ate; m++) {
        const u = m / 6;
        const r = ((-74 + 74 * u) * Math.PI) / 180;
        const g = mix(f, 1.02, u * u);
        o.push([l * Math.cos(r) * 14.7 * g, Math.sin(r) * 21 * g + 0.25 * Math.sin(k * 2.1 + m)]);
      }
      return o;
    };
    const cb = chapa(L([...beira(0.86, 1, 6), ...beira(1.12, 2, 6).reverse()]), 1);
    out.push({ f: cb(0), k: 0 }, { f: cb(0), k: 0.2, t: 4 });
    for (let k = 0; k < 26; k++) out.push({ p: L(beira(0.82 + 0.34 * (k / 25) + 0.012 * Math.sin(k * 7), k, 3 + (k * 5) % 4)), c: true, fino: k % 5 !== 1, e: 0.4, t: k % 4 === 0 ? 1 : k % 4 === 2 ? 5 : 0 });
  }
  // uma mecha colada na testa, e outra no rosto
  for (const m of [[[2, -21], [5, -15.5], [3.6, -10.6]], [[4, -21], [8.4, -15], [9.5, -9.2], [11.6, -4]], [[-3, -21], [-8.4, -16], [-10.6, -10]], [[-11.5, -13], [-12.6, -3], [-10.2, 6.6], [-11, 12]]]) out.push({ p: L(m), c: true, apaga: true, e: 0.75 }, { p: L(m.map(([a, b]) => [a + 0.18, b])), c: true, fino: true, t: 1 });

  // ── a água no rosto: cada pingo estoura, vira conta, e escorre para o lado (ela está virada para o céu) ──
  const ag: VItem[] = [];
  for (const [t0, x, y] of PINGOS) {
    const b = t - t0;
    if (b < -0.22) continue;
    if (b < 0) {
      // (o pingo caindo: de perto de nós para longe)
      const k = -b / 0.22;
      const p = at(x + (x - 0) * k * 2.4, y + y * k * 2.4);
      const r = 0.5 + 3.4 * k * k;
      ag.push({ f: roda(p[0], p[1], r, 16), k: 0 }, { f: roda(p[0], p[1], r, 16), k: 0.25, t: 5 }, { p: roda(p[0], p[1], r, 18), e: 0.35 + 0.3 * k, t: 3 }, { f: roda(p[0] - r * 0.3, p[1] - r * 0.35, r * 0.24, 8), k: 1, t: 9 });
      continue;
    }
    const p = at(x, y);
    if (b < 0.34) {
      // (a coroa)
      const u = b / 0.34;
      for (let k = 0; k < 7; k++) { const g = (k / 7) * TAU + x; const r0 = 0.7 + 2.6 * u; ag.push({ p: [[p[0] + Math.cos(g) * r0, p[1] + Math.sin(g) * r0], [p[0] + Math.cos(g) * (r0 + 1.5 * (1 - u)), p[1] + Math.sin(g) * (r0 + 1.1 * (1 - u))]], apaga: true, fino: true }, { f: roda(p[0] + Math.cos(g) * (r0 + 1.8), p[1] + Math.sin(g) * (r0 + 1.8) - 1.2 * Math.sin(u * Math.PI), 0.5 * (1 - 0.6 * u), 8), k: 0 }, { dot: [p[0] + Math.cos(g) * (r0 + 1.8), p[1] + Math.sin(g) * (r0 + 1.8) - 1.2 * Math.sin(u * Math.PI), 0.3 * (1 - u) + 0.1], t: 9 }); }
      ag.push({ p: roda(p[0], p[1], 0.6 + 2.1 * u, 16, 0.5 + 1.7 * u), apaga: true, e: 0.35 });
    }
    // escorre: para fora, contornando
    const s = Math.sign(x) || 1;
    // (desce: contorna o nariz e a maçã do rosto, e pinga do queixo)
    const cam = [[x, y], [x + s * 0.5, y + 4], [x + s * (Math.abs(x) < 4 ? 2.6 : 0.3), y + 9], [x * 0.94 + s * (Math.abs(x) < 4 ? 3 : 0.2), y + 15], [x * 0.82 + s * 1.5, y + 23]];
    const an = cl((b - 0.12) / 2.1) ** 1.3;
    const tr: number[][] = [];
    for (let k = 0; k <= 20; k++) {
      const u = (k / 20) * an * 4;
      const m = Math.min(3, Math.floor(u));
      const w = u - m;
      const px = mix(cam[m][0], cam[m + 1][0], w) + 0.28 * Math.sin(k * 1.1 + x);
      const py = mix(cam[m][1], cam[m + 1][1], w);
      if (Math.hypot(px / 14.2, (py - 0.5) / 20.4) > 1) break;
      tr.push(at(px, py));
    }
    if (tr.length < 2) continue;
    const rs = 1 - cl((b - 2.6) / 1.2); // (o rastro seca)
    if (rs > 0) ag.push({ p: tr.map(([a, c]) => [a + 0.26, c]), c: true, apaga: true, fino: true }, { p: tr, c: true, e: 0.34, t: 9 });
    const f = tr[tr.length - 1];
    if (an < 1) ag.push({ f: roda(f[0], f[1], 0.78, 12, 1.05), k: 0 }, { f: roda(f[0], f[1], 0.58, 12, 0.85), k: 0.45, t: 1 }, { dot: [f[0] - 0.18, f[1] - 0.32, 0.22], t: 9 });
  }
  // a lágrima (ou a chuva: não se sabe), do canto do olho fechado para a orelha
  for (const [l, t0] of [[1, 5.0], [-1, 5.7]]) {
    const u = cl((t - t0) / 1.6);
    if (u <= 0) continue;
    const c = [[7.6, -2.6], [8.1, 1.5], [7.7, 6], [6.6, 11.5], [5.2, 18]];
    const tr: number[][] = [];
    for (let k = 0; k <= 14; k++) { const w = (k / 14) * suave(u) * 4; const m = Math.min(3, Math.floor(w)); tr.push(at(l * mix(c[m][0], c[m + 1][0], w - m), mix(c[m][1], c[m + 1][1], w - m))); }
    const f = tr[tr.length - 1];
    ag.push({ p: tr.map(([a, b]) => [a + 0.32, b]), c: true, apaga: true, e: 0.36 }, { p: tr, c: true, e: 0.46, t: 9 }, { f: roda(f[0], f[1], 0.95, 12, 1.1), k: 0 }, { f: roda(f[0], f[1], 0.75, 12, 0.9), k: 0.5, t: 1 }, { dot: [f[0] - 0.25, f[1] - 0.3, 0.26], t: 9 });
  }
  // ── A CHUVA LAVA O GIZ ── cada coluna do desenho escorre: de cima para baixo ele se apaga, e o giz desce em fios
  const lv: VItem[] = [];
  if (t > LAVA) {
    const u = t - LAVA;
    const q = rnd(6006);
    for (let k = 0; k < 74; k++) {
      const x = -5 + k * 1.77;
      const t0 = 0.05 + 0.75 * q() + 0.35 * Math.abs(x - 60) / 60;
      const vv = 34 + 42 * q();
      const b = u - t0;
      const y0 = -14;
      if (b <= 0) continue;
      const fr = y0 + vv * b + 16 * b * b;
      const w = 1.15 + 0.5 * q();
      const ond = (y: number) => 0.6 * Math.sin(y * 0.23 + k);
      const dir: number[][] = [];
      const esq: number[][] = [];
      for (let y = y0; y <= Math.min(66, fr); y += 6) { dir.push([x + w + ond(y), y]); esq.push([x - w + ond(y), y]); }
      if (dir.length < 2) continue;
      const g = Math.min(66, fr);
      lv.push({ f: [...dir, [x + 0.3 + ond(g), g + 1.6], ...esq.reverse()], k: 0 });
      // (o giz que desce, e o rastro que fica)
      lv.push({ p: [[x + ond(g), g + 0.5], [x + ond(g + 4), g + 4 + 7 * q()], [x + ond(g + 9), g + 9 + 10 * q()]], c: true, e: 0.75, t: 1 }, { p: [[x + ond(g), g - 1], [x + ond(g - 9), g - 9 - 14 * q()]], fino: true, t: 5 });
      if (k % 3 === 0) lv.push({ p: [[x + ond(20), Math.max(y0, g - 46)], [x + ond(30), g - 16]], fino: true, t: 4 });
    }
  }
  // a chuva, de cima: os riscos correm da beira da tela para o meio
  const cv: VItem[] = [];
  const q2 = rnd(808);
  for (let k = 0; k < 130 * ch * (1 - de(t, LAVA + 1.2, LAVA + 2)); k++) {
    const a = q2() * TAU;
    const ph = (q2() + t * (1.5 + 0.9 * q2())) % 1;
    const alvo = 4 + 46 * q2();
    const r = mix(96, alvo, 1 - (1 - ph) ** 2);
    const l = mix(9, 0.8, ph);
    cv.push({ p: [[60 + Math.cos(a) * r, 25 + Math.sin(a) * r * 0.72], [60 + Math.cos(a) * (r + l), 25 + Math.sin(a) * (r + l) * 0.72]], fino: ph > 0.35, e: 0.34, reto: true, t: ph < 0.4 ? 1 : 5 });
  }
  const g = 1 + 0.02 * t; // (chega perto, devagar)
  const E: [number, number, number] = [g, 60, 24];
  const c: VCena = { g: [{ i: out, ferve: 4, treme: 0.07, esc: E }, { i: ag, ferve: 0, treme: 0, esc: E }, { i: cv, ferve: 0 }, { i: lv, ferve: 2, treme: 0.1 }], escuro: 0.35 + 0.6 * de(t, LAVA, LAVA + 1.6) };
  c.b = [{ w: ['voce'], x: 60, y: -1, tx: 60, ty: -20, s: 1.3, k: Math.min(salta(t, 5.95, 6.25), 1 - de(t, LAVA + 0.75, LAVA + 0.95)) }];
  return c;
};
