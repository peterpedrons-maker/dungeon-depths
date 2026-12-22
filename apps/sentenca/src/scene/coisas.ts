// A PINTURA DAS COISAS (DESIGN.md §266): madeira, ferro, a placa de pisar e a lousa de fogo, esculpidas do mesmo jeito que a pedra (pedra.ts): cada
// pixel tem a cor e a ALTURA, e o relevo de verdade (patina.ts) faz o resto. As medidas e os desenhos que o jogador lê (a moldura e as casas da
// lousa, o anel da placa) continuam nos mesmos lugares de antes; só a matéria mudou. 107 px por metro, onde a peça deixa.
import { Tela, c0, campos, cl, racha, rng, type Pintura, type RGB } from './pedra';

interface Peca { x: number; y: number; w: number; h: number }

// UMA TÁBUA: o veio corre no comprimento dela, ondula e contorna os nós; fibras finas; a beira gasta; a ponta que abriu
export function tabua(p: Tela, q: () => number, b: Peca, emPe: boolean, cor: RGB, k0: number, o: { nos?: number; fresta?: number; base?: number } = {}) {
  const [f1, f2, f3] = campos();
  const L = emPe ? b.h : b.w; // o comprimento
  const W = emPe ? b.w : b.h; // de través
  const off = Math.floor(q() * 512);
  const fresta = o.fresta ?? 1.4;
  const base = (o.base ?? 0.78) + (q() - 0.5) * 0.16;
  const torce = (q() - 0.5) * 0.22;
  const nos = Array.from({ length: Math.floor(q() * 2.4 * (o.nos ?? 1)) }, () => ({ s: q() * L, t: W * (0.25 + q() * 0.5), r: 1.8 + q() * Math.min(3.4, W * 0.14) }));
  const fundas = 0.5 + q() * 0.7;
  const pontas = [0, 1].map(() => (q() < 0.5 ? { t: 2 + q() * (W - 4), n: 5 + q() * Math.min(26, L * 0.25) } : null));
  for (let s = 0; s < L; s++)
    for (let t = 0; t < W; t++) {
      const px = b.x + (emPe ? t : s);
      const py = b.y + (emPe ? s : t);
      let tt = t + (f3[c0(s * 0.6 + off, off + t * 0.4)] - 0.5) * 7;
      let no = 0;
      for (const n of nos) {
        const ds = (s - n.s) / (n.r * 3.4);
        const dt = (t - n.t) / n.r;
        const g = Math.exp(-ds * ds);
        tt -= Math.sign(dt || 1) * n.r * 1.3 * g * Math.exp(-Math.abs(dt) * 0.35);
        const d = Math.hypot((s - n.s) / 1.5, t - n.t) / n.r;
        if (d < 1.25) no = Math.max(no, 1.25 - d);
      }
      const veio = f2[c0(Math.round(tt * 7) + off, Math.round(s * 0.22) + off)];
      const fibra = f1[c0(Math.round(tt * 3) + off * 3, Math.round(s * 0.14))];
      const larga = f3[c0(s * 0.5 + off * 2, t * 2 + off)];
      let k = k0 * (1 + (larga - 0.5) * 0.24 + (fibra - 0.5) * 0.2);
      let a = base + torce * (t / W - 0.5) - (fibra - 0.5) * 0.1;
      if (veio > 0.6) {
        k *= 0.78;
        a -= 0.15 * fundas;
      } else if (veio < 0.36) {
        k *= 1.08;
        a += 0.04;
      }
      if (no > 0) {
        const anel = Math.sin(no * 9) > 0.2;
        k *= no > 0.75 ? 0.42 : anel ? 0.62 : 0.86;
        a += no > 0.75 ? -0.22 : 0.05;
      }
      const e = Math.min(t + 0.5, W - t - 0.5) + (f1[c0(s + off, off)] - 0.5) * 1.1;
      if (e < fresta) {
        k *= 0.24;
        a = 0.08;
      } else if (e < fresta + 2.2) {
        k *= t < W / 2 ? 1.17 : 0.8;
        a -= 0.14 * (1 - (e - fresta) / 2.2);
      }
      for (let n = 0; n < 2; n++) {
        const pt = pontas[n];
        if (!pt) continue;
        const d = n ? L - s : s;
        if (d < pt.n && Math.abs(t - pt.t - (f2[c0(s, off)] - 0.5) * 5) < 1.1 * (1 - d / pt.n) + 0.25) {
          k *= 0.35;
          a -= 0.4;
        }
      }
      const i = p.i(px, py);
      p.a[i] = cl(a);
      p.cor(px, py, cor, k);
    }
}
// uma barra (ou chapa) de FERRO batido: o malho, as covinhas, a beira clara em cima, a ferrugem que mora nos cantos
export function ferro(p: Tela, q: () => number, b: Peca, cor: RGB, k0 = 1, o: { alto?: number; ferrugem?: number; beira?: boolean } = {}) {
  const [f1, f2, f3] = campos();
  const off = Math.floor(q() * 512);
  const alto = o.alto ?? 0.9;
  for (let y = 0; y < b.h; y++)
    for (let x = 0; x < b.w; x++) {
      const j = c0(b.x + x + off, b.y + y + off);
      const j2 = c0((b.x + x) * 3 + off, (b.y + y) * 3);
      let k = k0 * (0.9 + (f2[j2] - 0.5) * 0.4 + (f1[j] - 0.5) * 0.2);
      let a = alto + (f2[j2] - 0.5) * 0.14;
      if (f1[j] > 0.86) {
        k *= 0.68;
        a -= 0.12;
      }
      if (o.beira !== false) {
        const e = Math.min(x, y, b.w - 1 - x, b.h - 1 - y);
        if (e < 1.5) {
          k *= y <= 1 || x <= 1 ? 1.85 : 0.5;
          a -= 0.1;
        }
      }
      p.a[p.i(b.x + x, b.y + y)] = cl(a);
      p.cor(b.x + x, b.y + y, cor, k);
      const fe = f3[c0(b.x + x + off * 2, b.y + y)] * 0.7 + f2[j] * 0.3;
      const lim = 0.64 - (o.ferrugem ?? 0.12);
      if (fe > lim) p.tinge(b.x + x, b.y + y, [92 + f1[j] * 22, 64 + f1[j] * 10, 46], Math.min(0.55, (fe - lim) * 7));
    }
}
export function cravo(p: Tela, x: number, y: number, r: number, cor: RGB) {
  for (let dy = -r - 2; dy <= r + 2; dy++)
    for (let dx = -r - 2; dx <= r + 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= r) {
        p.a[p.i(x + dx, y + dy)] = cl(0.92 + 0.16 * Math.sqrt(1 - (d / (r + 0.01)) ** 2));
        p.cor(x + dx, y + dy, cor, 1.25 - ((dx + dy) / (r * 2)) * 0.85);
      } else if (dx + dy > 0 && d < r + 1.8) p.tom(x + dx, y + dy, 0.66);
    }
}
export function escorre(p: Tela, q: () => number, x: number, y: number, n: number) {
  let cx = x;
  for (let k = 0; k < n; k++) {
    for (let d = 0; d < 2; d++) p.tinge(Math.round(cx) + d, y + k, [98, 62, 42], 0.45 * (1 - k / (n + 1)));
    if (q() < 0.2) cx += q() < 0.5 ? -1 : 1;
  }
}

const FERRO: RGB = [62, 62, 74];
export function pintaCaixote(): Pintura {
  const p = new Tela(96, 96);
  const q = rng(401);
  const mad: RGB[] = [[122, 80, 48], [108, 70, 42], [132, 88, 54]];
  for (let i = 0; i < 5; i++) tabua(p, q, { x: 4, y: Math.round(4 + i * 17.6), w: 88, h: i === 4 ? 18 : 18 }, false, mad[i % 3], 0.82 + q() * 0.16, { base: 0.52 });
  // a travessa em diagonal e a moldura, por cima (cada uma faz sombra embaixo)
  const t = new Tela(140, 14);
  tabua(t, q, { x: 0, y: 0, w: 140, h: 14 }, false, [96, 60, 36], 1, { base: 0.8, nos: 0.6 });
  for (let v = -7; v < 9; v += 0.5)
    for (let u = 0; u < 126; u += 0.5) {
      const x = Math.round(4 + (u - v) * 0.7071);
      const y = Math.round(4 + (u + v) * 0.7071);
      if (x < 9 || y < 9 || x > 86 || y > 86) continue;
      if (v >= 7) {
        p.tom(x, y, 0.9);
        continue;
      }
      const i = t.i(Math.round(u), Math.round(v + 7));
      p.a[p.i(x, y)] = t.a[i];
      p.cor(x, y, [t.d[i * 4], t.d[i * 4 + 1], t.d[i * 4 + 2]], 1);
    }
  for (const b of [{ x: 0, y: 0, w: 96, h: 11 }, { x: 0, y: 85, w: 96, h: 11 }]) tabua(p, q, b, false, [98, 62, 38], 1, { base: 0.88, nos: 0.5 });
  for (const b of [{ x: 0, y: 11, w: 11, h: 74 }, { x: 85, y: 11, w: 11, h: 74 }]) tabua(p, q, b, true, [92, 58, 35], 1, { base: 0.88, nos: 0.5 });
  for (let x = 11; x < 85; x++) for (let y = 0; y < 3; y++) p.tom(x, 11 + y, 0.6 + y * 0.12);
  for (const [x, y] of [[5, 5], [90, 5], [5, 90], [90, 90]]) cravo(p, x, y, 2, [120, 120, 136]);
  return p.fim();
}
export function pintaBarril(): Pintura {
  const p = new Tela(192, 96);
  const q = rng(402);
  const mad: RGB[] = [[107, 69, 39], [96, 62, 36], [118, 76, 44], [101, 66, 40]];
  for (let i = 0; i < 12; i++) tabua(p, q, { x: i * 16, y: 0, w: 16, h: 96 }, true, mad[i % 4], 0.86 + q() * 0.2, { base: 0.62, nos: 0.5 });
  for (const y of [9, 42, 76]) {
    ferro(p, q, { x: 0, y, w: 192, h: 10 }, FERRO, 1, { alto: 0.86, beira: false });
    for (let x = 0; x < 192; x++) {
      p.tom(x, y, 1.75);
      p.tom(x, y + 9, 0.5);
      p.tom(x, y + 10, 0.55);
      p.tom(x, y + 11, 0.78);
    }
    for (const x of [30, 126]) {
      cravo(p, x, y + 5, 2, [128, 128, 146]);
      escorre(p, q, x, y + 10, 8 + q() * 8);
    }
  }
  return p.fim();
}
// o ferro das correntes, das balanças e das placas (repete): azul-acinzentado, batido, com pouca ferrugem marrom
export function pintaFerro(): Pintura {
  const p = new Tela(128, 128);
  const q = rng(907);
  const [f1, f2, f3, f4] = campos();
  // (os campos têm 512: aqui a amostra anda de 4 em 4 para fechar no ladrilho de 128)
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const j = c0(x * 4, y * 4);
      const g = f3[j];
      const m = f4[j];
      let k = 0.92 + (g - 0.5) * 0.42 + (f1[j] - 0.5) * 0.2 + (m - 0.5) * 0.2;
      let a = 0.7 + (g - 0.5) * 0.34;
      if (f2[j] > 0.78) {
        k *= 0.62;
        a -= 0.22;
      }
      p.a[p.i(x, y)] = cl(a);
      p.cor(x, y, [70, 84, 104], k);
      const fe = m * 0.62 + g * 0.38;
      if (fe > 0.66) p.tinge(x, y, [84, 66 + f1[j] * 8, 56], Math.min(0.62, (fe - 0.66) * 9));
    }
  for (let n = 0; n < 10; n++) {
    // riscos de uso, claros
    let x = q() * 128;
    let y = q() * 128;
    const a = q() * 6.28;
    for (let i = 0; i < 6 + q() * 20; i++) {
      p.tom(Math.round(x), Math.round(y), 1.35);
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  return p.fim();
}
// A PLACA DE PISAR (1,4 m): uma laje com a beira chanfrada, gasta no meio; o anel e o ponto entalhados no mesmo lugar de sempre
export function pintaPlaca(): Pintura {
  const S = 128;
  const p = new Tela(S, S);
  const q = rng(7);
  const [f1, f2, f3] = campos();
  const cor: RGB = [106, 98, 94];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const j = c0(x + 60, y + 200);
      const e = Math.min(x, y, S - 1 - x, S - 1 - y) + (f1[j] - 0.5) * 2;
      const m = Math.hypot(x - 64, y - 64) / 64;
      let k = 0.98 + (f3[j] - 0.5) * 0.24 + (f2[j] - 0.5) * 0.1 + (f1[j] - 0.5) * 0.07 + (1 - m) * 0.08;
      let a = 0.84 + (f3[j] - 0.5) * 0.14 + (f1[j] - 0.5) * 0.07;
      if (f1[j] > 0.86) {
        k *= 0.84;
        a -= 0.12;
      }
      if (e < 7) {
        k *= x + y < S ? 1.24 : 0.62;
        a -= 0.4 * (1 - e / 7);
      }
      const R = Math.hypot(x - 67, y - 67);
      const s = Math.min(Math.abs(R - 36) - 4, R - 9) + (f1[j] - 0.5) * 1.6;
      if (s < 0) {
        k = 0.36 + (f2[j] - 0.5) * 0.12;
        a = Math.max(0.12, 0.42 + s * 0.09);
      } else if (s < 1.8) k *= y > 67 ? 1.2 : 0.86;
      p.a[p.i(x, y)] = cl(a);
      p.cor(x, y, cor, k);
    }
  racha(p, q, 14, 90, -0.4, 34, 1.6);
  racha(p, q, 96, 10, 1.4, 24, 1.4);
  return p.fim();
}
// A LOUSA DE FOGO: a laje clara com a moldura de osso e as nove casas fundas (a mesma régua de antes, em 96: moldura em 6, casas de 32 em 32)
export function pintaLousa(casas: number[], bronze: boolean, fria: boolean): Pintura {
  const S = 192;
  const p = new Tela(S, S);
  const q = rng(bronze ? 71 : 73);
  const [f1, f2, f3] = campos();
  const cor: RGB = bronze ? [58, 42, 30] : [111, 106, 102];
  const osso: RGB = bronze ? [176, 129, 74] : [241, 235, 217];
  const dentro: RGB = fria ? [42, 39, 51] : [58, 42, 32];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const j = c0(x + 300, y + 40);
      const b = Math.min(x, y, S - 1 - x, S - 1 - y);
      let k = 0.97 + (f3[j] - 0.5) * 0.22 + (f2[j] - 0.5) * 0.12 + (f1[j] - 0.5) * 0.08;
      let a = 0.76 + (f3[j] - 0.5) * 0.12 + (f1[j] - 0.5) * 0.08;
      let c = cor;
      // a talhadeira, de leve, em diagonal
      if (!bronze && (((x + y * 0.8 + (f2[j] - 0.5) * 7) % 7) + 7) % 7 < 1.2 && f3[j] > 0.42) {
        k *= 0.92;
        a -= 0.07;
      }
      if (f1[j] > 0.87) {
        k *= 0.82;
        a -= 0.12;
      }
      if (b < 8) {
        c = [21, 17, 15];
        a = 0.3 + b * 0.05;
      } else if (b >= 12 && b < 16) {
        c = osso;
        k = 0.96 + (f1[j] - 0.5) * 0.12;
        a = 0.94;
      } else if (b >= 16 && b < 19) k *= y < S / 2 || x < S / 2 ? 0.74 : 0.9;
      p.a[p.i(x, y)] = cl(a);
      p.cor(x, y, c, k);
    }
  for (const i of casas) {
    const cx = 32 + (i % 3) * 64;
    const cy = 32 + Math.floor(i / 3) * 64;
    for (let dy = -26; dy < 26; dy++)
      for (let dx = -26; dx < 26; dx++) {
        const j = c0(cx + dx + 90, cy + dy + 9);
        const d = Math.max(Math.abs(dx + 0.5), Math.abs(dy + 0.5));
        if (d < 14) {
          const f = d < 10;
          p.cor(cx + dx, cy + dy, f ? dentro : [12, 10, 16], f ? 0.9 + (f2[j] - 0.5) * 0.4 : 1);
          p.a[p.i(cx + dx, cy + dy)] = f ? 0.08 : 0.16;
        } else if (d < 17) {
          p.tom(cx + dx, cy + dy, dy > 0 ? 1.22 : 0.78); // o chanfro: a beira de baixo pega a luz
          p.a[p.i(cx + dx, cy + dy)] = 0.46 + (d - 14) * 0.1;
        } else {
          // a fuligem em volta de cada casa (muito fogo já passou por ali)
          const g = (1 - (d - 17) / 9) * (0.5 + f3[j]);
          if (g > 0) p.tom(cx + dx, cy + dy, 1 - g * (bronze ? 0.16 : 0.2));
        }
      }
  }
  if (!bronze) {
    racha(p, q, 22, 118 + q() * 20, -0.5, 26, 1.3);
    racha(p, q, 150, 24, 1.8, 22, 1.2);
  }
  return p.fim();
}

// A LAJE DA PORTA (doorgate.ts): 192 × 256 px sobre 2,06 × 2,7 m. O medalhão de ferro (onde a runa brilha) no mesmo lugar de sempre.
const PW = 192;
const PH = 256;
const alturaPx = (m: number) => Math.round(PH * (1 - m / 2.7));
function medalhao(p: Tela, q: () => number, cor: RGB) {
  const [f1, f2] = campos();
  const cx = 96;
  const cy = alturaPx(1.43);
  const R = 40;
  for (let y = -R - 4; y <= R + 4; y++)
    for (let x = -R - 4; x <= R + 4; x++) {
      const d = Math.hypot(x, y);
      const i = p.i(cx + x, cy + y);
      if (d > R) {
        if (d < R + 4) {
          p.tom(cx + x, cy + y, x + y > 0 ? 0.5 : 0.75);
          p.a[i] = cl(p.a[i] - 0.2);
        }
        continue;
      }
      const luz = -(x + y) / (R * 1.41);
      const j = c0((x + 60) * 3, (y + 60) * 3);
      if (d > R - 5) {
        p.a[i] = cl(0.84 + 0.16 * Math.sin(((R - d) / 5) * Math.PI));
        p.cor(cx + x, cy + y, cor, 1.15 + 0.7 * luz + (f2[j] - 0.5) * 0.3);
      } else if (d > R - 7) {
        p.a[i] = 0.5;
        p.cor(cx + x, cy + y, cor, 0.48 - 0.15 * luz);
      } else {
        p.a[i] = cl(0.66 + (f2[j] - 0.5) * 0.24 - (f1[c0(x + 99, y + 9)] > 0.86 ? 0.12 : 0));
        p.cor(cx + x, cy + y, cor, 0.82 + 0.12 * luz + (f2[j] - 0.5) * 0.45);
      }
    }
  for (const a of [0.8, 2.35, 3.95, 5.5]) cravo(p, Math.round(cx + Math.cos(a) * (R - 2.5)), Math.round(cy + Math.sin(a) * (R - 2.5)), 3, [140, 138, 156]);
  escorre(p, q, cx + 12, cy + R + 1, 13);
  escorre(p, q, cx - 18, cy + R - 2, 8);
}
function cinta(p: Tela, q: () => number, y: number, h: number, cor: RGB, falta: number) {
  ferro(p, q, { x: 0, y, w: PW, h }, cor, 0.95, { alto: 0.93, beira: false, ferrugem: 0.1 });
  for (let x = 0; x < PW; x++) {
    p.tom(x, y, 1.95);
    p.tom(x, y + 1, 1.3);
    p.tom(x, y + h - 1, 0.42);
    p.tom(x, y + h, 0.5);
    p.tom(x, y + h + 1, 0.68);
    p.tom(x, y + h + 2, 0.86);
  }
  let x = 9 + q() * 6;
  let n = 0;
  while (x < PW - 7) {
    const cx = Math.round(x);
    if (n++ === falta) {
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b < 6) p.cor(cx + a, y + h / 2 + b, [22, 19, 23], 1), (p.a[p.i(cx + a, Math.floor(y + h / 2 + b))] = 0.3);
    } else {
      cravo(p, cx, Math.floor(y + h / 2), 2, [136, 134, 152]);
      if (q() < 0.45) escorre(p, q, cx, y + h, 4 + q() * 12);
    }
    x += 22 + q() * 14;
  }
}
export function pintaPorta(pedra: boolean, seed: number, damp: number): Pintura {
  const p = new Tela(PW, PH);
  const q = rng(seed);
  const [f1, f2, f3] = campos();
  const FE: RGB = [58, 56, 66];
  if (!pedra) {
    const larg = [30, 34, 32, 26, 38, 32];
    const mad: RGB[] = [[124, 82, 50], [108, 70, 41], [134, 90, 58], [98, 64, 37], [118, 78, 46], [128, 85, 53]];
    let x = 0;
    larg.forEach((w, i) => {
      tabua(p, q, { x, y: 0, w, h: PH }, true, mad[i], 0.93 + q() * 0.1, { base: 0.7, nos: 1.3, fresta: 1.6 });
      x += w;
    });
    cinta(p, q, alturaPx(2.08), 11, FE, 3);
    cinta(p, q, alturaPx(0.42), 11, FE, 5);
  } else {
    const cor: RGB = [124, 116, 104];
    // o lavrado em retalhos: em cada um o cinzel corre para um lado
    const lados = Array.from({ length: 80 }, () => (q() < 0.5 ? 1 : -1) * (0.6 + q() * 0.7));
    for (let y = 0; y < PH; y++)
      for (let x = 0; x < PW; x++) {
        const j = c0(x + 200, y + 77);
        const e = Math.min(x, PW - 1 - x) + (f1[j] - 0.5) * 2;
        let k = 0.98 + (f3[j] - 0.5) * 0.2 + (f2[j] - 0.5) * 0.1 + (f1[j] - 0.5) * 0.06;
        let a = 0.72 + (f3[j] - 0.5) * 0.12 + (f1[j] - 0.5) * 0.07;
        if (e > 13) {
          const rx = Math.floor((x + (f2[c0(y, 7)] - 0.5) * 9) / 26);
          const ry = Math.floor((y + (f2[c0(x, 90)] - 0.5) * 9) / 21);
          const v = (((x + y * lados[(((ry * 8 + rx) % 80) + 80) % 80] + (f2[j] - 0.5) * 4) % 6) + 6) % 6;
          if (v < 1.3 && f3[j] > 0.3) {
            a -= 0.12;
            k -= 0.09;
          } else if (v < 2.4) k += 0.03;
        } else if (e > 10) {
          a -= 0.24;
          k *= x < PW / 2 ? 0.72 : 1.16;
        } else if (e < 3) {
          a -= 0.3 * (1 - e / 3);
          k *= 0.72;
        }
        if (f1[j] > 0.88) {
          a -= 0.14;
          k *= 0.82;
        }
        p.a[p.i(x, y)] = cl(a);
        p.cor(x, y, cor, k);
      }
    racha(p, q, 30 + q() * 16, PH - 30, -1.45, 72, 2.2);
  }
  medalhao(p, q, FE);
  // as MÃOS: onde os condenados empurraram (a madeira escura de gordura, a pedra lisa e clara)
  for (const hx of [48, 144])
    for (let y = alturaPx(1.5); y < alturaPx(1.05); y++)
      for (let x = hx - 13; x <= hx + 13; x++) {
        const d = Math.hypot((x - hx) / 13, (y - alturaPx(1.27)) / 19);
        const g = (1 - d) * 1.5 - f2[c0(x, y)] * 0.6;
        if (g > 0) {
          p.tom(x, y, pedra ? 1 + 0.1 * Math.min(1, g) : 1 - 0.17 * Math.min(1, g));
          const i = p.i(x, y);
          p.a[i] += (0.74 - p.a[i]) * Math.min(0.7, g);
        }
      }
  // o PÉ: a umidade que sobe e apodrece a madeira; na pedra, a sapata de ferro
  if (pedra) {
    const y0 = alturaPx(0.22);
    ferro(p, q, { x: 0, y: y0, w: PW, h: PH - y0 }, [56, 56, 64], 0.95, { alto: 0.95, beira: false, ferrugem: 0.16 });
    for (let x = 0; x < PW; x++) {
      p.tom(x, y0, 2);
      p.tom(x, y0 + 1, 1.35);
      p.tom(x, PH - 1, 0.42);
      if (q() < 0.14) escorre(p, q, x, y0 + 2, 5 + q() * 8);
      if (damp > 0) for (let k = 1; k < 2 + f2[c0(x, 5)] * 9 * damp; k++) p.tinge(x, y0 - k, [62, 80, 52], 0.5);
    }
    for (let x = 12; x < PW - 6; x += 24 + q() * 12) cravo(p, Math.round(x), y0 + 9, 3, [140, 140, 156]);
  } else {
    const y0 = alturaPx(0.2);
    for (let x = 0; x < PW; x++) {
      const sobe = (f2[c0(x, 300)] - 0.5) * 20;
      for (let y = Math.round(y0 + sobe); y < PH; y++) {
        const t = cl((y - y0 - sobe) / (PH - y0 - sobe));
        p.tom(x, y, 0.94 - 0.28 * t);
        if (damp > 0) p.tinge(x, y, [58, 74, 48], damp * 0.4 * t * (0.5 + f1[c0(x, y)]));
      }
      const lasca = Math.max(0, (f1[c0(x, 40)] - 0.62) * 16);
      for (let k = 0; k < lasca; k++) {
        p.cor(x, PH - 1 - k, [22, 15, 10], 1);
        p.a[p.i(x, PH - 1 - k)] = 0.1;
      }
    }
  }
  return p.fim();
}

// A MADEIRA DA OBRA (capítulo 4): tábuas velhas de 0,3 m, o veio ao longo de u (deitadas) ou de v (postes); repete a cada 2,4 m
export function pintaObra(emPe: boolean): Pintura {
  const p = new Tela(256, 256);
  const q = rng(emPe ? 4207 : 4206);
  const mad: RGB[] = [[78, 60, 44], [70, 53, 38], [86, 66, 47], [64, 49, 36]];
  for (let i = 0; i < 8; i++) {
    // (cada tábua acaba num lugar: a emenda, com o topo escuro)
    const corte = Math.floor(40 + q() * 170);
    for (const [s, l] of [[corte, 256 - corte], [0, corte]] as const) tabua(p, q, emPe ? { x: i * 32, y: s, w: 32, h: l } : { x: s, y: i * 32, w: l, h: 32 }, emPe, mad[(i * 3 + (s ? 1 : 0)) % 4], 0.92 + q() * 0.16, { nos: 0.9 });
    for (let t = 0; t < 32; t++) {
      const [x, y] = emPe ? [i * 32 + t, corte] : [corte, i * 32 + t];
      p.cor(x, y, [14, 11, 8], 1);
      p.a[p.i(x, y)] = 0.1;
    }
  }
  return p.fim();
}
// A PEDRA DAS COISAS (capítulo 4): a face de um bloco lavrado e gasto, sem junta nenhuma; repete a cada 2,4 m
export function pintaBloco(): Pintura {
  const S = 256;
  const p = new Tela(S, S);
  const q = rng(4105);
  const [f1, f2, f3, f4] = campos();
  const cor: RGB = [122, 114, 101];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const j = c0(x * 2, y * 2);
      const m = f4[j];
      let k = 0.99 + (m - 0.5) * 0.3 + (f3[j] - 0.5) * 0.16 + (f2[j] - 0.5) * 0.07;
      let a = 0.76 + (f3[j] - 0.5) * 0.16 + (f2[j] - 0.5) * 0.1 + (f1[j] - 0.5) * 0.07;
      // o ponteiro: covinhas em carreira, onde o tempo não alisou
      if (m > 0.4) {
        const u = (((x + y) % 8) + 8) % 8;
        const v = (((x - y + 256) % 8) + 8) % 8;
        if (Math.hypot(u - 4, v - 4) < 1.7 + f1[j] && f2[j] > 0.4) {
          a -= 0.13;
          k -= 0.08;
        }
      }
      if (f1[j] > 0.85) {
        a -= 0.16;
        k *= 0.8;
      }
      p.a[p.i(x, y)] = cl(a);
      p.cor(x, y, cor, k);
    }
  for (let n = 0; n < 4; n++) racha(p, q, q() * S, q() * S, q() * 6.28, 24 + q() * 46, 1.2 + q() * 0.8, 0.35);
  for (let n = 0; n < 2; n++) {
    let y = q() * S;
    for (let x = 0; x < S; x++) {
      y += (q() - 0.5) * 0.9;
      if (q() > 0.25) p.tom(x, Math.round(y), 1.12);
    }
  }
  return p.fim();
}
// A TERRA DO PÉ DAS PAREDES (§267; pe.ts): 2,4 m × 0,5 m, repete no comprimento. Embaixo (v = 0) ela encosta na parede; para fora afina, falha e acaba em
// grãos soltos (o que não tem terra fica transparente). O tom é neutro: a cor de cada lugar vem do material. `musgo`: as manchas verdes das salas molhadas
export function pintaTerra(musgo: boolean): Pintura {
  const p = new Tela(256, 48);
  const q = rng(musgo ? 88 : 87);
  const [f1, f2, f3, f4] = campos();
  for (let y = 0; y < 48; y++)
    for (let x = 0; x < 256; x++) {
      const v = 1 - (y + 0.5) / 48; // (a linha de cima da imagem é a ponta de fora)
      const j = c0(x * 2, y * 2 + 60);
      const b = 0.5 + (f3[c0(x * 2, 40)] - 0.5) * 0.7 + (f2[j] - 0.5) * 0.34 + (f1[j] - 0.5) * 0.2;
      const i = p.i(x, y);
      if (v > b) {
        p.d[i * 4] = p.d[i * 4 + 1] = p.d[i * 4 + 2] = 110;
        p.a[i] = 0.1;
        continue;
      }
      const fim = cl((b - v) * 5);
      const k = 0.8 + (f3[j] - 0.5) * 0.3 + (f2[j] - 0.5) * 0.26 + (f1[j] - 0.5) * 0.2;
      p.a[i] = cl(0.22 + fim * 0.3 + (f2[j] - 0.5) * 0.24 + (f1[j] - 0.5) * 0.16);
      p.cor(x, y, [158, 144, 126], k);
      if (musgo && f4[j] * 0.7 + f2[j] * 0.3 > 0.52) {
        p.tinge(x, y, [82 + f1[j] * 36, 118 + f1[j] * 40, 70], 0.75);
        p.a[i] = cl(p.a[i] + 0.12 + f1[j] * 0.14);
      }
    }
  // o cascalho: miúdo em toda parte, graúdo encostado na parede; e os grãos que rolaram para longe
  for (let n = 0; n < 250; n++) {
    const v = q() ** 1.4;
    const R = 0.7 + q() ** 3 * 3.4 * (1 - v * 0.7);
    const cx = q() * 256;
    const cy = (1 - v) * 47;
    const tom = 0.72 + q() * 0.52;
    for (let b = -5; b <= 5; b++)
      for (let a = -5; a <= 5; a++) {
        const y = Math.round(cy + b);
        if (y < 0 || y > 47) continue;
        const d = Math.hypot(a, b * 1.2) + (f1[c0(cx + a * 3, cy + b * 3 + n)] - 0.5);
        if (d > R) {
          if (d < R + 1.1 && b > 0 && p.d[p.i(Math.round(cx + a), y) * 4 + 3]) p.tom(Math.round(cx + a), y, 0.8);
          continue;
        }
        p.cor(Math.round(cx + a), y, [158, 150, 138], tom * (1.08 - ((a + b) / R) * 0.12));
        p.a[p.i(Math.round(cx + a), y)] = cl(0.5 + 0.4 * Math.sqrt(Math.max(0, 1 - (d / R) ** 2)));
      }
  }
  return p.fim();
}
