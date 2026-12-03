// Texturas procedurais e glifos, COPIADOS de apps/sentenca (src/scene/textures.ts: rng, Pix, blotch, crack, drawBricks, floorTexture,
// slabTexture; src/book/font.ts: plot, drawGlyph; src/story/lexicon.ts: glyphsOf) e adaptados para a pedra clara da superfície.
import * as THREE from 'three';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}
export function toTexture(c, repeat, wrap = true) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  if (wrap) {
    t.minFilter = THREE.NearestMipmapNearestFilter;
    t.generateMipmaps = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (repeat) t.repeat.set(repeat[0], repeat[1]);
  } else {
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
  }
  return t;
}

// a pedra clara da cidade no auge (arenito pálido, "lembra de longe o Egito antigo", MUNDO.md §22)
export const THEMES = {
  sol: {
    stone: [hex('#cdb594'), hex('#d6c09f'), hex('#c2a988'), hex('#d1b898'), hex('#c9ae8c')],
    mortar: '#8a7058',
    floor: [hex('#cdb898'), hex('#d4c0a0'), hex('#c6ae8e'), hex('#ccb492')],
    floorGap: '#8a7058',
  },
  // a pedra mais quente das casas de trás e do terraço
  ocre: {
    stone: [hex('#c99e74'), hex('#d2a87e'), hex('#bf946c'), hex('#cba27a')],
    mortar: '#7a5640',
    floor: [hex('#c6a07a'), hex('#cfab86'), hex('#bb9470')],
    floorGap: '#6e4c38',
  },
};

const TS = 64;
class Pix {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Uint8ClampedArray(w * h * 4);
  }
  set(x, y, c, k = 1) {
    x = ((x % this.w) + this.w) % this.w;
    y = ((y % this.h) + this.h) % this.h;
    const o = (y * this.w + x) * 4;
    this.d[o] = c[0] * k;
    this.d[o + 1] = c[1] * k;
    this.d[o + 2] = c[2] * k;
    this.d[o + 3] = 255;
  }
  mul(x, y, k) {
    x = ((x % this.w) + this.w) % this.w;
    y = ((y % this.h) + this.h) % this.h;
    const o = (y * this.w + x) * 4;
    this.d[o] *= k;
    this.d[o + 1] *= k;
    this.d[o + 2] *= k;
  }
  fill(c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.set(x, y, c);
  }
  put(ctx) {
    ctx.putImageData(new ImageData(this.d, this.w, this.h), 0, 0);
  }
}
function blotch(r, n = 8) {
  const g = Array.from({ length: n * n }, () => r());
  const at = (i, j) => g[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
  return (x, y) => {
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
function crack(p, r, x0, y0, len, k = 0.45) {
  let x = x0;
  let y = y0;
  for (let i = 0; i < len; i++) {
    p.mul(x, y, k);
    if (r() < 0.35) p.mul(x + 1, y, 0.8);
    y += 1;
    x += r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0;
  }
}
function drawBricks(ctx, tint, seed, th, crackP = 0.12) {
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
          const c0 = (x < 2 && y < 2 && chip[0] && x + y < 2) || (x > W - 3 && y < 2 && chip[1] && W - 1 - x + y < 2) || (x < 1 && y > H - 2 && chip[2]) || (x > W - 2 && y > H - 2 && chip[3]);
          if (c0) continue;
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
      if (r() < crackP) crack(p, r, x0 + 4 + Math.floor(r() * (W - 8)), y0 + 1, 5 + Math.floor(r() * 6), 0.7);
    }
  }
  p.put(ctx);
}
export function brickTexture(repeat, theme = 'sol', seed = 11, tint = 1) {
  const { c, ctx } = canvas(TS);
  drawBricks(ctx, tint, seed, THEMES[theme]);
  return toTexture(c, repeat);
}
export function floorTexture(repeat, theme = 'sol', seed = 5, n = 2) {
  const SZ = (TS / 2) * n;
  const { c, ctx } = canvas(SZ);
  const r = rng(seed);
  const th = THEMES[theme];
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
          const g = r();
          if (g < 0.02) k *= 0.85;
          p.set(cx, cy, base, k);
        }
      }
      if (r() < 0.25) crack(p, r, tx * S + 5 + Math.floor(r() * (L - 10)), ty * S + 3, 8 + Math.floor(r() * 10), 0.75);
    }
  }
  p.put(ctx);
  return toTexture(c, repeat);
}
export function slabTexture(repeat, theme = 'sol', seed = 29) {
  const { c, ctx } = canvas(TS);
  const r = rng(seed);
  const th = THEMES[theme];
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
export function woodTexture(repeat) {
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

// ── os glifos (src/book/font.ts) ──
export function plot(ctx, x0, y0, x1, y1, w) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const o = Math.floor((w - 1) / 2);
  for (let n = 0; n < 400; n++) {
    ctx.fillRect(x0 - o, y0 - o, w, w);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}
export function drawGlyph(ctx, g, cx, cy, size, color, thick = 0) {
  const k = size / 130;
  const S = 34 * k;
  const cell = (i) => [cx + ((i % 3) - 1) * S, cy + (Math.floor(i / 3) - 1) * S];
  const lw = Math.max(1, Math.round(5 * k * 0.62)) + thick;
  const fw = Math.max(1, Math.round(4 * k * 0.62)) + thick;
  const h = 56 * k;
  ctx.fillStyle = color;
  const edge = (x0, y0, x1, y1) => plot(ctx, x0, y0, x1, y1, fw);
  const L = cx - h;
  const R = cx + h;
  const T = cy - h;
  const B = cy + h;
  if (g.F === 'full') (edge(L, T, R, T), edge(R, T, R, B), edge(R, B, L, B), edge(L, B, L, T));
  else if (g.F === 'U') (edge(L, T, L, B), edge(L, B, R, B), edge(R, B, R, T));
  else if (g.F === 'N') (edge(L, B, L, T), edge(L, T, R, T), edge(R, T, R, B));
  else if (g.F === 'R') (edge(R, T, L, T), edge(L, T, L, B), edge(L, B, R, B));
  else if (g.F === 'L') (edge(L, T, R, T), edge(R, T, R, B), edge(R, B, L, B));
  else if (g.F === 'V') (edge(L, T, L, B), edge(R, T, R, B));
  for (const [a, b] of g.l) {
    const [xa, ya] = cell(a);
    const [xb, yb] = cell(b);
    plot(ctx, xa, ya, xb, yb, lw);
  }
  const rp = (g.s ? 4.2 : 7) * k;
  for (const i of g.p) {
    const [x, y] = cell(i);
    const r = g.big.includes(i) ? 10 * k : rp;
    const d = Math.max(2, Math.round(r * 2)) + thick;
    ctx.fillRect(Math.round(x - d / 2), Math.round(y - d / 2), d, d);
  }
  for (const i of g.ring) {
    const [x, y] = cell(i);
    const d = Math.max(4, Math.round(20 * k));
    const x0 = Math.round(x - d / 2);
    const y0 = Math.round(y - d / 2);
    ctx.fillRect(x0, y0, d, 1);
    ctx.fillRect(x0, y0 + d - 1, d, 1);
    ctx.fillRect(x0, y0, 1, d);
    ctx.fillRect(x0 + d - 1, y0, 1, d);
  }
}
let LEX = {};
export function setLexicon(words) {
  LEX = Object.fromEntries(words.map((w) => [w.id, w]));
}
export function glyphsOf(id) {
  const w = LEX[id];
  if (!w) return [];
  if (w.g) return [w.g];
  return (w.c ?? []).flatMap(glyphsOf);
}

// UMA FRASE NUMA PAREDE. `mode`: 'talhado' (a pedra talhada é verdade: sulco escuro, ouro claro por dentro, nítido) ou 'giz' (boato: branco
// pálido, falhado, com o pó em volta). Desenhada perto da densidade da tela (pixel por pixel), sem mipmap, para o glifo não se desfazer.
export function phraseTexture(lines, { cell = 30, gap = 6, pad = 6, mode = 'talhado', seed = 3 } = {}) {
  const gl = lines.map((ws) => ws.flatMap(glyphsOf));
  const cols = Math.max(...gl.map((l) => l.length));
  const W = pad * 2 + cols * cell + (cols - 1) * gap;
  const H = pad * 2 + gl.length * cell + (gl.length - 1) * gap;
  const { c, ctx } = canvas(W, H);
  const r = rng(seed);
  const size = cell * 1.08;
  gl.forEach((line, li) => {
    const lw = line.length * cell + (line.length - 1) * gap;
    const x0 = (W - lw) / 2;
    line.forEach((g, gi) => {
      const cx = Math.round(x0 + gi * (cell + gap) + cell / 2);
      const cy = Math.round(pad + li * (cell + gap) + cell / 2);
      if (mode === 'talhado') {
        // a moldura talhada (um rebaixo leve em volta de cada glifo)
        ctx.fillStyle = 'rgba(90,60,40,0.22)';
        ctx.fillRect(cx - cell / 2, cy - cell / 2, cell, cell);
        drawGlyph(ctx, g, cx + 1, cy + 1, size, '#5a3a22', 1); // o fundo do sulco, na sombra
        drawGlyph(ctx, g, cx, cy, size, '#7a4a20', 1);
        drawGlyph(ctx, g, cx, cy, size, '#f8dc80'); // o ouro da verdade
      } else {
        const { c: t, ctx: tc } = canvas(cell + 8, cell + 8);
        drawGlyph(tc, g, (cell + 8) / 2, (cell + 8) / 2, size, '#fbf6ea', 0);
        const img = tc.getImageData(0, 0, t.width, t.height);
        for (let i = 0; i < img.data.length; i += 4) if (img.data[i + 3] > 0 && r() < 0.22) img.data[i + 3] = 0; // o giz falha
        tc.putImageData(img, 0, 0);
        ctx.globalAlpha = 0.18;
        ctx.drawImage(t, cx - (cell + 8) / 2 + 1, cy - (cell + 8) / 2 + 1); // o pó
        ctx.globalAlpha = 0.8;
        ctx.drawImage(t, cx - (cell + 8) / 2 + (r() < 0.5 ? 0 : 1), cy - (cell + 8) / 2 + Math.round((r() - 0.5) * 2));
        ctx.globalAlpha = 1;
      }
    });
  });
  if (mode === 'giz') {
    // pó de giz escorrido embaixo da frase
    ctx.fillStyle = 'rgba(250,245,232,0.12)';
    for (let i = 0; i < 140; i++) ctx.fillRect(Math.floor(r() * W), Math.floor(H * 0.55 + r() * H * 0.45), 1, 1 + Math.floor(r() * 2));
  }
  const t = toTexture(c, null, false);
  return { tex: t, w: W, h: H };
}

// o dado da praça (régua de qualidade: corpo escuro, filete de ouro, cantoneiras, pontos), como o da mão em Sentença
export function dieFace(n) {
  const { c, ctx } = canvas(32);
  ctx.fillStyle = '#2a2140';
  ctx.fillRect(0, 0, 32, 32);
  const r = rng(40 + n);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = r() < 0.5 ? '#1f1830' : '#352a50';
    ctx.fillRect(Math.floor(r() * 32), Math.floor(r() * 32), 1, 1);
  }
  ctx.fillStyle = '#a87a28';
  ctx.fillRect(3, 3, 26, 1);
  ctx.fillRect(3, 28, 26, 1);
  ctx.fillRect(3, 3, 1, 26);
  ctx.fillRect(28, 3, 1, 26);
  ctx.fillStyle = '#d4ac4e';
  for (const [x, y] of [[1, 1], [28, 1], [1, 28], [28, 28]]) ctx.fillRect(x, y, 3, 3);
  const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
  for (const [i, j] of P) {
    const x = 9 + i * 7;
    const y = 9 + j * 7;
    ctx.fillStyle = '#6a4a1a';
    ctx.fillRect(x, y, 4, 4);
    ctx.fillStyle = '#f0d880';
    ctx.fillRect(x, y, 3, 3);
  }
  return toTexture(c, null, false);
}
