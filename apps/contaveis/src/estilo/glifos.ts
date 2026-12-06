// OS GLIFOS DOS CONTÁVEIS: cada palavra é um desenho numa grade 3×3 (moldura, ligações entre casas, pontos e anéis), com a mesma regra de
// desenho de Sentença (src/book/font.ts). O léxico é uma CÓPIA de apps/sentenca/src/story/lexicon.json (os jogos não compartilham código).
import * as THREE from 'three';
import LEXICO from '../dados/lexicon.json';
import { canvas, rng, toTexture } from './util';

// um glifo: F = moldura ('full', 'U', 'N', 'R', 'L', 'V' ou ''), s = pontos pequenos, p = pontos, big = pontos grandes, ring = anéis,
// l = ligações [casa, casa]; as casas vão de 0 a 8, da esquerda para a direita e de cima para baixo
export interface Glifo {
  F: string;
  s: number;
  p: number[];
  big: number[];
  ring: number[];
  l: [number, number][];
}
export interface Palavra {
  id: string;
  pt: string;
  en: string;
  es: string;
  g?: Glifo;
  c?: string[];
}
const LEX = new Map<string, Palavra>((LEXICO as unknown as Palavra[]).map((w) => [w.id, w]));

export const palavra = (id: string) => LEX.get(id);
// os glifos de uma palavra (as compostas viram vários)
export function glifosDe(id: string): Glifo[] {
  const w = LEX.get(id);
  if (!w) return [];
  if (w.g) return [w.g];
  return (w.c ?? []).flatMap(glifosDe);
}

// o que o desenho precisa: um canvas de verdade ou um "gravador" (a escrita aos poucos grava os toques em vez de pintar)
export interface Pincel {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, w: number, h: number): void;
}

// uma linha de pixels (Bresenham) com espessura w
export function linha(ctx: Pincel, x0: number, y0: number, x1: number, y1: number, w: number) {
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

// desenha um glifo centrado em (cx, cy), do tamanho `size` px; `thick` engrossa o traço (o sulco embaixo do ouro)
// a ordem é a do traço de quem escreve: moldura, ligações, pontos, anéis
export function desenharGlifo(ctx: Pincel, g: Glifo, cx: number, cy: number, size: number, color: string, thick = 0) {
  const k = size / 130;
  const S = 34 * k;
  const cell = (i: number) => [cx + ((i % 3) - 1) * S, cy + (Math.floor(i / 3) - 1) * S];
  const lw = Math.max(1, Math.round(5 * k * 0.62)) + thick;
  const fw = Math.max(1, Math.round(4 * k * 0.62)) + thick;
  const h = 56 * k;
  ctx.fillStyle = color;
  const edge = (x0: number, y0: number, x1: number, y1: number) => linha(ctx, x0, y0, x1, y1, fw);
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
    linha(ctx, xa, ya, xb, yb, lw);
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

// a face de um dado (a régua de qualidade do dado de Sentença: corpo escuro, filete e cantoneiras de ouro, pontos de ouro com sombra)
export function faceDoDado(n: number) {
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
  const P: Record<number, number[][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  for (const [i, j] of P[n]) {
    const x = 9 + i * 7;
    const y = 9 + j * 7;
    ctx.fillStyle = '#6a4a1a';
    ctx.fillRect(x, y, 4, 4);
    ctx.fillStyle = '#f0d880';
    ctx.fillRect(x, y, 3, 3);
  }
  return toTexture(c, null, false);
}

// O MAPA DE ESTRELAS da Noite das Constelações: pó de estrelas em três brilhos e, escondidos nele, alguns glifos (a escrita veio das
// constelações): só os pontos, como estrelas fortes, e os anéis; as linhas ficam por conta de quem lê
export function texturaEstrelas(W: number, H: number, palavras: { id: string; x: number; y: number; s: number }[], seed = 9) {
  const { c, ctx } = canvas(W, H);
  const r = rng(seed);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H * 0.012; i++) {
    const b = r();
    ctx.fillStyle = b > 0.92 ? '#ffffff' : b > 0.6 ? '#aabcdc' : '#5a6e98';
    ctx.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1);
  }
  for (const { id, x, y, s } of palavras)
    for (const g of glifosDe(id)) {
      const S = 34 * (s / 130);
      const cell = (i: number) => [x + ((i % 3) - 1) * S, y + (Math.floor(i / 3) - 1) * S];
      for (const i of g.p) {
        const [px, py] = cell(i);
        const X = Math.round(px);
        const Y = Math.round(py);
        ctx.fillStyle = 'rgba(255,240,200,0.45)';
        ctx.fillRect(X - 1, Y, 4, 2);
        ctx.fillRect(X, Y - 1, 2, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(X, Y, 2, 2);
      }
      for (const i of g.ring) {
        const [px, py] = cell(i);
        for (let a = 0; a < 6; a++) {
          ctx.fillStyle = '#d8e4ff';
          ctx.fillRect(Math.round(px + Math.cos(a) * 4), Math.round(py + Math.sin(a) * 4), 1, 1);
        }
      }
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = false;
  return t;
}
