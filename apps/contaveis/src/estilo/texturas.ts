// AS TEXTURAS PROCEDURAIS (portadas do mockup isométrico, `tex.js`, que por sua vez veio de Sentença, src/scene/textures.ts): tijolo,
// piso, laje e madeira, desenhados pixel a pixel num canvas, sem arquivo de imagem. Duas cores de pedra: 'sol' (o arenito pálido das fachadas
// ao sol, "lembra de longe o Egito antigo") e 'ocre' (a pedra mais quente das casas de trás e dos terraços).
// Regra: 64 px por ladrilho e a textura sempre em METROS (a caixa do kit acerta o UV), nada esticado.
import { canvas, hex, rng, toTexture, type RGB } from './util';

export type Tema = 'sol' | 'ocre';
interface Paleta {
  stone: RGB[];
  mortar: string;
  floor: RGB[];
  floorGap: string;
}
export const TEMAS: Record<Tema, Paleta> = {
  sol: {
    stone: [hex('#cdb594'), hex('#d6c09f'), hex('#c2a988'), hex('#d1b898'), hex('#c9ae8c')],
    mortar: '#8a7058',
    floor: [hex('#cdb898'), hex('#d4c0a0'), hex('#c6ae8e'), hex('#ccb492')],
    floorGap: '#8a7058',
  },
  ocre: {
    stone: [hex('#c99e74'), hex('#d2a87e'), hex('#bf946c'), hex('#cba27a')],
    mortar: '#7a5640',
    floor: [hex('#c6a07a'), hex('#cfab86'), hex('#bb9470')],
    floorGap: '#6e4c38',
  },
};

export const TS = 64; // pixels por ladrilho

// uma imagem de pixels que dá a volta (para a textura emendar sem costura)
class Pix {
  d: Uint8ClampedArray<ArrayBuffer>;
  constructor(public w: number, public h: number) {
    this.d = new Uint8ClampedArray(w * h * 4);
  }
  private o(x: number, y: number) {
    x = ((x % this.w) + this.w) % this.w;
    y = ((y % this.h) + this.h) % this.h;
    return (y * this.w + x) * 4;
  }
  set(x: number, y: number, c: RGB, k = 1) {
    const o = this.o(x, y);
    this.d[o] = c[0] * k;
    this.d[o + 1] = c[1] * k;
    this.d[o + 2] = c[2] * k;
    this.d[o + 3] = 255;
  }
  mul(x: number, y: number, k: number) {
    const o = this.o(x, y);
    this.d[o] *= k;
    this.d[o + 1] *= k;
    this.d[o + 2] *= k;
  }
  fill(c: RGB) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.set(x, y, c);
  }
  put(ctx: CanvasRenderingContext2D) {
    ctx.putImageData(new ImageData(this.d, this.w, this.h), 0, 0);
  }
}

// manchas grandes e macias (umidade, desgaste): ruído de valor numa grade n×n que dá a volta
function blotch(r: () => number, n = 8) {
  const g = Array.from({ length: n * n }, () => r());
  const at = (i: number, j: number) => g[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
  return (x: number, y: number) => {
    const fx = (x / TS) * n;
    const fy = (y / TS) * n;
    const i = Math.floor(fx);
    const j = Math.floor(fy);
    const u = fx - i;
    const v = fy - j;
    const su = u * u * (3 - 2 * u);
    const sv = v * v * (3 - 2 * v);
    return (at(i, j) * (1 - su) + at(i + 1, j) * su) * (1 - sv) + (at(i, j + 1) * (1 - su) + at(i + 1, j + 1) * su) * sv;
  };
}

// uma rachadura que desce torta
function crack(p: Pix, r: () => number, x0: number, y0: number, len: number, k = 0.45) {
  let x = x0;
  let y = y0;
  for (let i = 0; i < len; i++) {
    p.mul(x, y, k);
    if (r() < 0.35) p.mul(x + 1, y, 0.8);
    y += 1;
    x += r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0;
  }
}

// ALVENARIA: tijolos de 32×16 px em fiadas desencontradas, a junta escura, a aresta de cima clara e a de baixo escura (luz de cima), lascas
// nos cantos e uma rachadura de vez em quando
export function texturaTijolo(repeat: [number, number], tema: Tema = 'sol', seed = 11, tint = 1) {
  const { c, ctx } = canvas(TS);
  const th = TEMAS[tema];
  const r = rng(seed);
  const p = new Pix(TS, TS);
  const mortar = hex(th.mortar);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) p.set(x, y, mortar, 0.85 + r() * 0.4);
  const damp = blotch(r, 4);
  const BW = 32;
  const BH = 16;
  for (let row = 0; row < TS / BH; row++) {
    const off = row % 2 ? BW / 2 : 0;
    for (let col = -1; col < TS / BW + 1; col++) {
      const x0 = col * BW + off;
      const y0 = row * BH;
      const base = th.stone[Math.floor(r() * th.stone.length)];
      const roll = r();
      const brickK = tint * (roll < 0.14 ? 0.86 : roll > 0.88 ? 1.08 : 0.92 + r() * 0.12);
      const chip = [r() < 0.25, r() < 0.25, r() < 0.25, r() < 0.25];
      const W = BW - 1;
      const H = BH - 1;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const cx = x0 + 1 + x;
          const cy = y0 + 1 + y;
          const lasca = (x < 2 && y < 2 && chip[0] && x + y < 2) || (x > W - 3 && y < 2 && chip[1] && W - 1 - x + y < 2) || (x < 1 && y > H - 2 && chip[2]) || (x > W - 2 && y > H - 2 && chip[3]);
          if (lasca) continue;
          let k = brickK * (0.95 + r() * 0.08);
          if (y === 0) k *= 1.12;
          if (y === H - 1) k *= 0.78;
          if (x === 0) k *= 1.06;
          if (x === W - 1) k *= 0.86;
          k *= 1.03 - (y / H) * 0.06;
          k *= 0.94 + damp(cx, cy) * 0.1;
          const g = r();
          if (g < 0.03) k *= 0.82;
          else if (g > 0.985) k *= 1.08;
          p.set(cx, cy, base, k);
        }
      }
      if (r() < 0.12) crack(p, r, x0 + 4 + Math.floor(r() * (W - 8)), y0 + 1, 5 + Math.floor(r() * 6), 0.7);
    }
  }
  p.put(ctx);
  return toTexture(c, repeat);
}

// PISO: lajes quadradas de 32 px com junta; `n` lajes por lado na imagem (n = 8 dá o piso grande da praça sem repetição à vista)
export function texturaPiso(repeat: [number, number], tema: Tema = 'sol', seed = 5, n = 2) {
  const SZ = (TS / 2) * n;
  const { c, ctx } = canvas(SZ);
  const r = rng(seed);
  const th = TEMAS[tema];
  const p = new Pix(SZ, SZ);
  const gap = hex(th.floorGap);
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) p.set(x, y, gap, 0.9 + r() * 0.25);
  const wear = blotch(r, 4);
  const S = TS / 2;
  for (let ty = 0; ty < n; ty++) {
    for (let tx = 0; tx < n; tx++) {
      const base = th.floor[Math.floor(r() * th.floor.length)];
      const slabK = 0.93 + r() * 0.09;
      const L = S - 1;
      for (let y = 0; y < L; y++) {
        for (let x = 0; x < L; x++) {
          const corner = (x === 0 || x === L - 1) && (y === 0 || y === L - 1);
          if (corner && r() < 0.7) continue;
          const cx = tx * S + 1 + x;
          const cy = ty * S + 1 + y;
          let k = slabK * (0.96 + r() * 0.07);
          if (y === 0) k *= 1.08;
          if (x === 0) k *= 1.05;
          if (y === L - 1) k *= 0.84;
          if (x === L - 1) k *= 0.88;
          k *= 0.94 + wear(cx, cy) * 0.1;
          if (r() < 0.02) k *= 0.85;
          p.set(cx, cy, base, k);
        }
      }
      if (r() < 0.25) crack(p, r, tx * S + 5 + Math.floor(r() * (L - 10)), ty * S + 3, 8 + Math.floor(r() * 10), 0.75);
    }
  }
  p.put(ctx);
  return toTexture(c, repeat);
}

// PEDRA LAVRADA: duas fiadas de lajes compridas (degraus, capas de muro, platibandas, vergas)
export function texturaLaje(repeat: [number, number], tema: Tema = 'sol', seed = 29) {
  const { c, ctx } = canvas(TS);
  const r = rng(seed);
  const th = TEMAS[tema];
  const p = new Pix(TS, TS);
  p.fill(hex(th.mortar));
  const cloud = blotch(r, 4);
  const S = TS / 2;
  for (let sy = 0; sy < 2; sy++) {
    const base = th.stone[Math.floor(r() * th.stone.length)];
    const k0 = 1.04 + r() * 0.06;
    const off = sy ? 19 : 0;
    for (let y = 0; y < S - 1; y++) {
      for (let x = 0; x < TS; x++) {
        if ((x + off) % TS === TS - 1) continue;
        let k = k0 * (0.96 + r() * 0.06);
        if (y === 0) k *= 1.06;
        if (y === S - 2) k *= 0.86;
        k *= 0.94 + cloud(x, sy * S + y) * 0.1;
        p.set(x, sy * S + y, base, k);
      }
    }
  }
  p.put(ctx);
  return toTexture(c, repeat);
}

// MADEIRA: veios verticais em quatro castanhos, com nós escuros
export function texturaMadeira(repeat: [number, number]) {
  const { c, ctx } = canvas(16, 32);
  const r = rng(77);
  const cols = ['#6a4028', '#7a5030', '#5a3a20', '#8c5a38'];
  for (let x = 0; x < 16; x++) {
    const base = cols[Math.floor(r() * cols.length)];
    for (let y = 0; y < 32; y++) {
      ctx.fillStyle = r() < 0.08 ? '#4a2c1c' : base;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return toTexture(c, repeat);
}

// ÁGUA: azul de canal com riscos claros e escuros (a textura corre; o brilho do sol é outro material, ver agua.ts)
export function canvasAgua(): HTMLCanvasElement {
  const { c, ctx } = canvas(16, 32);
  const r = rng(3);
  ctx.fillStyle = '#1f7a90';
  ctx.fillRect(0, 0, 16, 32);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = r() < 0.5 ? '#2ab8d6' : '#123a4a';
    ctx.fillRect(Math.floor(r() * 16), Math.floor(r() * 32), 1 + Math.floor(r() * 3), 1);
  }
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = '#d8ffff';
    ctx.fillRect(Math.floor(r() * 16), Math.floor(r() * 32), 2, 1);
  }
  return c;
}
