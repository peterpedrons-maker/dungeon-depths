import { useCallback, useRef } from 'react';
import { kitPx, uiScaleStore } from './scale';

// O KIT DA INTERFACE (DESIGN.md §155, pedido do Pedro, 04/12): as tábuas, as teclas, as folhas e os sulcos dos menus são PINTADOS pixel a pixel,
// uma vez, no tamanho exato de cada peça (na escala de pixel do texto dos menus, --kp), e viram uma imagem de fundo estática. Nada se redesenha
// por quadro: só quando a peça muda de tamanho (e o mesmo tamanho sai do cache). Cada peça tem a sua semente (o nome dela), então a tábua da
// pausa é sempre a MESMA pedra, com as mesmas lascas, e a folha do espaço 2 é sempre a mesma folha.
//  · pedra (o mundo, a Casa): ardósia com veios deitados, a quina de cima clara e a de baixo escura, cantos LASCADOS (cada um de um jeito; a
//    pedra recém-quebrada é mais clara), mossas na beirada, uma ou duas trincas que nascem da borda, o sulco talhado por dentro (gasto em
//    trechos) e a sombra dura projetada. A estela da tela inicial pega a luz do poço de cima e tem musgo onde a luz bate.
//  · tecla de pedra (botões): pedra pequena levantada, o lado de baixo mais grosso (a altura da tecla), o meio polido pelo uso.
//  · folha (o que é do jogador: os espaços de jogo): o papel do caderno (§150), beirada desfiada, amarelada, pintas de mofo, às vezes a
//    orelha dobrada.
//  · rebaixo (o painel das opções, os sulcos das escolhas): a pedra cavada, sombra em cima e um lábio claro embaixo.
//  · plaquinha (DESIGN.md §221: os avisos do HUD, o aviso de ação, os tutoriais, a pergunta do dado): a MESMA pedra da tábua, no tamanho de
//    uma plaquinha: lascas e mossas menores, o chanfro mais fino e o sulco por dentro só quando cabe.
//  · fio (o divisor dos títulos): o fio do caderno talhado na pedra, com o rabicho de pena nas pontas e, no meio, uma brasa numa tigelinha
//    (nunca o losango do caderno: na pedra ele seria a palavra VER).
// Nada aqui é ponto em grade nem reta ligando pontos (seria glifo, INTERFACE.md §6): as trincas andam tortas, os sulcos são gastos.

export type SlabKind = 'board' | 'stele' | 'key' | 'plate' | 'recess' | 'paper' | 'rule';

const cache = new Map<string, string>();

function rngf(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hashSeed = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
// ruído de valor suave, com células de largura e altura diferentes (os veios da ardósia são deitados)
function noise(seed: number, cx: number, cy: number) {
  const r = rngf(seed);
  const N = 64;
  const g = Array.from({ length: N * N }, () => r());
  const at = (i: number, j: number) => g[(((j % N) + N) % N) * N + (((i % N) + N) % N)];
  return (x: number, y: number) => {
    const fx = x / cx;
    const fy = y / cy;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);
    const a = at(x0, y0);
    const b = at(x0 + 1, y0);
    const c = at(x0, y0 + 1);
    const d = at(x0 + 1, y0 + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

type RGB = [number, number, number];
const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

class Img {
  d: Uint8ClampedArray;
  constructor(public w: number, public h: number) {
    this.d = new Uint8ClampedArray(w * h * 4);
  }
  set(x: number, y: number, c: RGB, a = 255) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const o = (y * this.w + x) * 4;
    this.d[o] = c[0];
    this.d[o + 1] = c[1];
    this.d[o + 2] = c[2];
    this.d[o + 3] = a;
  }
  url() {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext('2d')!;
    ctx.putImageData(new ImageData(this.d as Uint8ClampedArray<ArrayBuffer>, this.w, this.h), 0, 0);
    return c.toDataURL('image/png');
  }
}
const mul = (c: RGB, k: number): RGB => [clamp(c[0] * k), clamp(c[1] * k), clamp(c[2] * k)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ── a silhueta: retângulo com os cantos lascados e mossas na beirada; devolve a máscara e onde a pedra quebrou ──
function silhouette(W: number, H: number, r: () => number, chipMax: number, nicks: number, nickDepth: number) {
  const inside = new Uint8Array(W * H).fill(1);
  const chipped = new Uint8Array(W * H);
  const cut = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    inside[y * W + x] = 0;
    chipped[y * W + x] = 1;
  };
  for (const [sx, sy] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]) {
    const s = 1 + Math.floor(r() * chipMax);
    for (let dy = 0; dy < s; dy++) {
      const run = Math.max(0, s - dy - (r() < 0.35 ? 1 : 0));
      for (let dx = 0; dx < run; dx++) cut(sx ? W - 1 - dx : dx, sy ? H - 1 - dy : dy);
    }
  }
  for (let n = 0; n < nicks; n++) {
    const side = Math.floor(r() * 4);
    const len = 2 + Math.floor(r() * 4);
    const along = side < 2 ? W : H;
    const p = Math.floor(6 + r() * Math.max(1, along - 12 - len));
    for (let i = 0; i < len; i++) {
      const dep = i === 0 || i === len - 1 ? 1 : nickDepth;
      for (let k = 0; k < dep; k++) {
        if (side === 0) cut(p + i, k);
        else if (side === 1) cut(p + i, H - 1 - k);
        else if (side === 2) cut(k, p + i);
        else cut(W - 1 - k, p + i);
      }
    }
  }
  return { inside, chipped };
}
// distância (em passos de 4 vizinhos) até fora da peça: 1 = contorno
function distance(W: number, H: number, inside: Uint8Array, max: number) {
  const d = new Uint8Array(W * H);
  const isIn = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && inside[y * W + x] === 1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!isIn(x, y)) continue;
      if (!isIn(x - 1, y) || !isIn(x + 1, y) || !isIn(x, y - 1) || !isIn(x, y + 1)) d[y * W + x] = 1;
    }
  for (let k = 2; k <= max; k++)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!inside[i] || d[i]) continue;
        if ((x > 0 && d[i - 1] === k - 1) || (x < W - 1 && d[i + 1] === k - 1) || (y > 0 && d[i - W] === k - 1) || (y < H - 1 && d[i + W] === k - 1)) d[i] = k;
      }
  return { d, isIn };
}

// ── PEDRA: tábua, estela, tecla ──
function stone(kind: 'board' | 'stele' | 'key' | 'plate', w: number, h: number, seed: number): string {
  const r = rngf(seed);
  const key = kind === 'key';
  const plate = kind === 'plate';
  const sh = key ? 1 : plate ? 2 : 3;
  const W = w - sh;
  const H = h - sh;
  const im = new Img(w, h);
  const { inside, chipped } = plate
    ? silhouette(W, H, r, H < 22 ? 2 : 3, 1 + (r() < 0.5 ? 1 : 0), 1)
    : silhouette(W, H, r, key ? 2 : 8, key ? (r() < 0.5 ? 1 : 0) : 3 + Math.floor(r() * 2), key ? 1 : 3);
  if (kind === 'stele') {
    // a ESTELA tem forma de estela: o topo em dois degraus (um capitel mais estreito) e um pé mais largo, de pedra lavrada (o corpo é recuado)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const m = y < 4 ? 16 : y < 8 ? 7 : y < H - 7 ? 3 : 0;
        if (x < m || x >= W - m) inside[y * W + x] = 0;
      }
  }
  const { d, isIn } = distance(W, H, inside, 6);
  const big = noise(seed + 1, 34, 26);
  const mid = noise(seed + 2, 9, 7);
  const strata = noise(seed + 3, 40, 4);
  const bevN = noise(seed + 4, 7, 7);
  const base: RGB = kind === 'stele' ? [40, 36, 47] : key ? [46, 40, 52] : [34, 29, 39];
  const HI: RGB = [150, 141, 130];
  const HI2: RGB = [104, 97, 94];
  const LO: RGB = [24, 21, 26];
  const LO2: RGB = [36, 32, 38];
  const FRESH: RGB = [128, 120, 114];
  const face = (x: number, y: number) => {
    let k = 1 + 0.24 * (big(x, y) - 0.5) + 0.1 * (mid(x, y) - 0.5) + 0.15 * (strata(x + 7 * mid(x, y), y) - 0.5) + (r() - 0.5) * 0.08;
    if (!key) k -= 0.16 * Math.max(0, (y / H - 0.72) / 0.28) * (0.6 + 0.8 * big(x + 50, y)); // a umidade embaixo
    const ty = 1 - y / H;
    if (kind === 'stele') k += 0.2 * ty * ty * (0.5 + 0.5 * (x / W)); // a luz do poço vem de cima, um pouco da direita
    else if (key) k += 0.14 * ty + 0.08 * Math.exp(-(((x - W / 2) / (W / 3)) ** 2) - ((y - H * 0.55) / (H / 2)) ** 2); // o meio polido de tanto apertar
    else k += 0.1 * ty * ty;
    if (r() < 0.05) k += (r() < 0.5 ? -1 : 1) * 0.13; // grão
    return mul(base, k);
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!inside[i]) continue;
      const dd = d[i];
      if (dd === 1) {
        im.set(x, y, key ? [11, 9, 18] : [5, 4, 10]);
        continue;
      }
      const up = !isIn(x, y - (dd - 1));
      const left = !isIn(x - (dd - 1), y);
      const down = !isIn(x, y + (dd - 1));
      const right = !isIn(x + (dd - 1), y);
      const lit = (up || left) && !(down || right);
      const dark = (down || right) && !(up || left);
      // largura do chanfro: talhado à mão, varia ao longo da borda
      const bwLit = key ? 1 : plate ? 2 : 3 + (bevN(x, y) > 0.6 ? 1 : 0);
      const bwDark = key ? 2 + (H > 18 ? 1 : 0) : plate ? 2 + (bevN(x + 40, y) > 0.7 ? 1 : 0) : 3 + (bevN(x + 40, y) > 0.6 ? 1 : 0);
      let nearChip = 0;
      for (let q = 1; q <= (key ? 2 : 3) && !nearChip; q++) nearChip = chipped[i - q] || chipped[i + q] || chipped[i - q * W] || chipped[i + q * W] || 0;
      if (dd - 1 <= bwLit && (lit || (!dark && (up || left)))) {
        let c = dd === 2 ? HI : dd === 3 && !key ? mix(HI, HI2, 0.55) : HI2;
        if (!lit) c = mix(c, LO2, 0.45); // canto que vira de luz para sombra
        if (nearChip) c = mix(c, FRESH, 0.6);
        if (kind === 'stele' && dd === 2 && up) c = mix(c, [190, 186, 176], 0.25 * (x / W)); // a quina de cima pega a luz do poço
        im.set(x, y, mul(c, 1 + (r() - 0.5) * 0.08));
        continue;
      }
      if (dd - 1 <= bwDark && (dark || down || right)) {
        let c = dd === 2 ? LO : LO2;
        if (nearChip) c = mix(c, FRESH, 0.25);
        im.set(x, y, c);
        continue;
      }
      im.set(x, y, face(x, y));
    }
  if (!key && !(plate && (H < 20 || W < 30))) {
    // o sulco talhado por dentro (cantos chanfrados), gasto em trechos (na plaquinha, mais perto da borda)
    const m = kind === 'stele' ? 10 : plate ? 4 : 6;
    const gap = noise(seed + 5, 11, 11);
    const carve = (x: number, y: number) => {
      if (!isIn(x, y) || d[y * W + x] < 5 || gap(x, y) > 0.86) return;
      const o = (y * w + x) * 4;
      const c: RGB = [im.d[o], im.d[o + 1], im.d[o + 2]];
      im.set(x, y, mul(c, 0.42));
      const o2 = ((y + 1) * w + x + 1) * 4;
      if (isIn(x + 1, y + 1)) im.set(x + 1, y + 1, mul([im.d[o2], im.d[o2 + 1], im.d[o2 + 2]], 1.28));
    };
    const ch = 3;
    for (let x = m + ch; x <= W - 1 - m - ch; x++) {
      carve(x, m);
      carve(x, H - 1 - m);
    }
    for (let y = m + ch; y <= H - 1 - m - ch; y++) {
      carve(m, y);
      carve(W - 1 - m, y);
    }
    for (let k = 1; k < ch; k++) {
      carve(m + ch - k, m + k);
      carve(W - 1 - m - ch + k, m + k);
      carve(m + ch - k, H - 1 - m - k);
      carve(W - 1 - m - ch + k, H - 1 - m - k);
    }
    // nos quatro cantos do sulco, o rabicho de pena (o mesmo do fio dos títulos), voltado para dentro
    const curl: [number, number][] = [[0, 0], [1, 0], [2, 1], [2, 2], [1, 3], [0, 3], [-1, 2], [-1, 1]];
    const o0 = m + ch + 2;
    if (!plate || H >= 34) for (const [cx, cy] of curl) {
      carve(o0 + cx, o0 + cy);
      carve(W - 1 - o0 - cx, o0 + cy);
      carve(o0 + cx, H - 1 - o0 - cy);
      carve(W - 1 - o0 - cx, H - 1 - o0 - cy);
    }
    // trincas: nascem da borda e entram tortas (nunca retas: não podem parecer traço de glifo)
    const nC = plate ? (r() < 0.6 ? 1 : 0) : 1 + Math.floor(r() * 2);
    for (let n = 0; n < nC; n++) {
      const side = Math.floor(r() * 4);
      let x = side < 2 ? 8 + r() * (W - 16) : side === 2 ? 2 : W - 3;
      let y = side === 0 ? 2 : side === 1 ? H - 3 : 8 + r() * (H - 16);
      const dx0 = side === 2 ? 1 : side === 3 ? -1 : (r() - 0.5) * 0.8;
      const dy0 = side === 0 ? 1 : side === 1 ? -1 : (r() - 0.5) * 0.8;
      const len = plate ? 3 + Math.floor(r() * 4) : 6 + Math.floor(r() * 9);
      let a = Math.atan2(dy0, dx0);
      for (let s = 0; s < len; s++) {
        a += (r() - 0.5) * 0.9;
        x += Math.cos(a);
        y += Math.sin(a);
        const xi = Math.round(x);
        const yi = Math.round(y);
        if (!isIn(xi, yi) || d[yi * W + xi] < 2) continue;
        im.set(xi, yi, [14, 11, 18]);
        if (isIn(xi + 1, yi + 1) && d[(yi + 1) * W + xi + 1] > 3 && r() < 0.6) {
          const o = ((yi + 1) * w + xi + 1) * 4;
          im.set(xi + 1, yi + 1, mul([im.d[o], im.d[o + 1], im.d[o + 2]], 1.22));
        }
        if (r() < 0.12) break;
      }
    }
    // o musgo na quina de cima da estela, onde a luz do poço bate
    if (kind === 'stele') {
      const moss = noise(seed + 6, 6, 4);
      for (let x = 0; x < W; x++)
        for (let y = 0; y < 7; y++) {
          if (!isIn(x, y)) continue;
          const dd = d[y * W + x];
          const m0 = moss(x, y) + 0.25 * (x / W) - 0.12 * dd;
          if (dd >= 2 && m0 > 0.55 && r() < 0.85) im.set(x, y, r() < 0.5 ? [72, 86, 58] : [54, 66, 46]);
        }
    }
  }
  // a sombra dura projetada (embaixo e à direita), respeitando as lascas
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (isIn(x, y)) continue;
      for (let k = 1; k <= sh; k++)
        if (isIn(x - k, y - k)) {
          im.set(x, y, [5, 4, 10], key ? 200 : 185);
          break;
        }
    }
  return im.url();
}

// ── REBAIXO: a pedra cavada (o painel das opções) ──
function recess(w: number, h: number, seed: number): string {
  const r = rngf(seed);
  const im = new Img(w, h);
  const big = noise(seed + 1, 30, 20);
  const strata = noise(seed + 3, 40, 3);
  const base: RGB = [26, 22, 31];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const top = y < 2 || x < 2;
      const lip = y === h - 1 || x === w - 1;
      if (y === 0 || x === 0) im.set(x, y, [6, 5, 10]);
      else if (top) im.set(x, y, [13, 11, 17]);
      else if (lip) im.set(x, y, [74, 69, 72]);
      else {
        let k = 1 + 0.16 * (big(x, y) - 0.5) + 0.1 * (strata(x, y) - 0.5) + (r() - 0.5) * 0.06;
        k -= 0.22 * Math.max(0, 1 - y / 6); // a sombra da beirada de cima dentro do rebaixo
        if (r() < 0.04) k += (r() < 0.5 ? -1 : 1) * 0.12;
        im.set(x, y, mul(base, k));
      }
    }
  return im.url();
}

// ── FOLHA do caderno (os espaços de jogo) ──
function paper(w: number, h: number, seed: number): string {
  const r = rngf(seed);
  const sh = 2;
  const W = w - sh;
  const H = h - sh;
  const im = new Img(w, h);
  const big = noise(seed + 1, 22, 22);
  const mid = noise(seed + 2, 7, 7);
  const deck = noise(seed + 7, 3, 3);
  const fold = r() < 0.5 ? 5 + Math.floor(r() * 3) : 0; // a orelha dobrada no canto de cima à direita (em metade das folhas)
  const inside = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      // beirada desfiada: até 2 pixels comidos, irregular
      const e = Math.floor(deck(x, y) * 2.4);
      if (x < (deck(0, y) > 0.7 ? 1 : 0) || y < (deck(x, 0) > 0.7 ? 1 : 0) || x >= W - (deck(W, y) > 0.72 ? 1 : 0) || y >= H - (deck(x, H) > 0.72 ? 1 : 0)) continue;
      if ((x === 0 || y === 0 || x === W - 1 || y === H - 1) && e > 1) continue;
      if (fold && W - 1 - x + y < fold) continue;
      inside[y * W + x] = 1;
    }
  // fibras e mofo, como no caderno (DESIGN.md §150)
  const fib = new Float32Array(W * H);
  for (let i = 0; i < (W * H) / 60; i++) {
    let x = r() * W;
    let y = r() * H;
    let a = (r() - 0.5) * 1.2 + (r() < 0.3 ? Math.PI / 2 : 0);
    const len = 2 + r() * 5;
    const sg = (r() < 0.55 ? -1 : 1) * (0.022 + r() * 0.026);
    for (let k = 0; k < len; k++) {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      if (xi >= 0 && yi >= 0 && xi < W && yi < H) fib[yi * W + xi] += sg;
      a += (r() - 0.5) * 0.6;
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
  const fox = new Float32Array(W * H);
  for (let i = 0; i < 2 + Math.floor((W * H) / 5000); i++) {
    const cx = r() * W;
    const cy = r() * H;
    const R = 0.8 + r() * 1.8;
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const dd = Math.hypot(dx, dy) + (r() - 0.5) * 0.8;
        const X = Math.round(cx + dx);
        const Y = Math.round(cy + dy);
        if (dd > R + 2 || X < 0 || Y < 0 || X >= W || Y >= H) continue;
        fox[Y * W + X] = Math.max(fox[Y * W + X], dd < R * 0.5 ? 0.24 : dd < R ? 0.14 : 0.06);
      }
  }
  const isIn = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && inside[y * W + x] === 1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!isIn(x, y)) continue;
      let k = 0.93 + 0.07 * big(x, y) + 0.04 * mid(x, y) + (r() - 0.5) * 0.04 + fib[y * W + x];
      const de = Math.min(x, y, W - 1 - x, H - 1 - y);
      let yel = 0;
      const wob = 2 + 2 * mid(y * 0.7, x * 0.3);
      if (de < wob + 4) {
        const t = 1 - de / (wob + 4);
        k *= 1 - 0.16 * t;
        yel = t;
      }
      if (!isIn(x - 1, y) || !isIn(x + 1, y) || !isIn(x, y - 1) || !isIn(x, y + 1)) k *= 0.82;
      const f = fox[y * W + x];
      const c: RGB = [clamp(238 * k), clamp(196 * k * (1 - 0.04 * yel)), clamp(138 * k * (1 - 0.14 * yel))];
      im.set(x, y, mix(c, [150, 84, 42], f));
    }
  // o verso da orelha dobrada (papel mais escuro, com a sombra embaixo)
  if (fold)
    for (let y = 0; y < fold; y++)
      for (let x = W - fold; x < W; x++) {
        const dx = W - 1 - x;
        if (dx + y < fold && dx >= y - 1 && dx + y >= fold - 1 - Math.min(dx, y) * 2) {
          const back: RGB = dx === y - 1 || dx + y === fold - 1 ? [150, 110, 70] : [206, 166, 112];
          im.set(W - 1 - y, fold - 1 - dx, back);
        }
      }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (isIn(x, y)) continue;
      for (let k = 1; k <= sh; k++)
        if (isIn(x - k, y - k)) {
          im.set(x, y, [5, 4, 10], 170);
          break;
        }
    }
  return im.url();
}

// ── O FIO talhado dos títulos: o fio do caderno com o rabicho de pena nas pontas e, no meio, a brasa numa tigelinha ──
function rule(w: number, seed: number): string {
  const r = rngf(seed);
  const H = 11;
  const im = new Img(w, H);
  const DARK: RGB = [10, 8, 14];
  const LIP: RGB = [110, 102, 98];
  const cy = 5;
  const cx = Math.floor(w / 2);
  const groove = (x: number, y: number) => {
    im.set(x, y, DARK);
    if (r() < 0.9) im.set(x + 1, y + 1, LIP, 210);
  };
  for (let x = 10; x < w - 10; x++) if (Math.abs(x - cx) > 8 && r() > 0.02) groove(x, cy);
  // o caracol: sai do fio, sobe, dá a volta e fecha por baixo (o da direita é o espelho), como o rabicho do caderno, maior
  const curl: [number, number][] = [[0, 0], [-1, -1], [-2, -2], [-3, -2], [-4, -2], [-5, -1], [-6, 0], [-6, 1], [-5, 2], [-4, 2], [-3, 1], [-3, 0], [-7, 1], [-8, 2], [-9, 2]];
  for (const [dx, dy] of curl) {
    groove(10 + dx, cy + dy);
    groove(w - 11 - dx, cy + dy);
  }
  // a tigelinha (talhada) e a brasa dentro dela
  for (let x = -6; x <= 6; x++) {
    const ax = Math.abs(x);
    groove(cx + x, cy + 3 - (ax >= 6 ? 3 : ax >= 5 ? 2 : ax >= 4 ? 1 : 0));
  }
  const E: [number, number, RGB][] = [
    [0, -2, [255, 230, 160]],
    [-1, -1, [255, 176, 72]], [0, -1, [255, 211, 107]], [1, -1, [255, 138, 58]],
    [-2, 0, [200, 90, 40]], [-1, 0, [255, 138, 58]], [0, 0, [255, 176, 72]], [1, 0, [255, 138, 58]], [2, 0, [168, 50, 26]],
    [-2, 1, [120, 40, 20]], [-1, 1, [200, 90, 40]], [0, 1, [168, 50, 26]], [1, 1, [200, 90, 40]], [2, 1, [100, 34, 18]],
  ];
  for (const [dx, dy, c] of E) im.set(cx + dx, cy + dy, c);
  return im.url();
}

export function slabURL(kind: SlabKind, w: number, h: number, seed: number): string {
  const k = `${kind}:${w}x${h}:${seed}`;
  let u = cache.get(k);
  if (!u) {
    u = kind === 'paper' ? paper(w, h, seed) : kind === 'recess' ? recess(w, h, seed) : kind === 'rule' ? rule(w, seed) : stone(kind, w, h, seed);
    if (cache.size > 160) cache.clear();
    cache.set(k, u);
  }
  return u;
}

// ── peças pequenas e fixas (uma vez, no carregamento do módulo): o PESO do ajuste e a FITA que prende a miniatura ──
function weightURL(): string {
  // o peso de pedra dos pratos do capítulo 2: corpo em trapézio, a argola em cima
  const rows = [
    '...ooo...',
    '..o...o..',
    '..o...o..',
    '.ccccccc.',
    '.chhhhhc.',
    'chhmmmmmc',
    'chmmmmmmc',
    'cmmmmmmdc',
    'cmmmmmddc',
    'cdddddddc',
    '.ccccccc.',
  ];
  const pal: Record<string, RGB> = { o: [150, 141, 130], c: [5, 4, 10], h: [150, 141, 130], m: [92, 86, 90], d: [44, 40, 46] };
  const im = new Img(9, rows.length);
  rows.forEach((row, y) => [...row.slice(0, 9)].forEach((ch, x) => pal[ch] && im.set(x, y, pal[ch])));
  return im.url();
}
function tapeURL(): string {
  const r = rngf(77);
  const W = 16;
  const H = 7;
  const im = new Img(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if ((x === 0 || x === W - 1) && r() < 0.5) continue; // a ponta rasgada
      const k = 0.94 + (r() - 0.5) * 0.08;
      im.set(x, y, mul(y === H - 1 ? [190, 172, 128] : [232, 216, 164], k), 225);
    }
  return im.url();
}
if (typeof document !== 'undefined') {
  const st = document.documentElement.style;
  st.setProperty('--kit-weight', `url("${weightURL()}")`);
  st.setProperty('--kit-tape', `url("${tapeURL()}")`);
}

// ── o gancho: liga uma peça (um elemento) ao pintor. Um único ResizeObserver para todas; repinta só quando o tamanho em pixels de arte muda ──
interface Meta {
  kind: SlabKind;
  seed: number;
  last: string;
}
const metas = new Map<HTMLElement, Meta>();
function paintEl(el: HTMLElement) {
  const m = metas.get(el);
  if (!m) return;
  const kp = kitPx();
  const w = Math.floor(el.offsetWidth / kp);
  const h = m.kind === 'rule' ? 11 : Math.floor(el.offsetHeight / kp);
  if (w < 6 || h < 4) return;
  const sig = `${w}x${h}@${kp}`;
  if (sig === m.last) return;
  m.last = sig;
  el.style.backgroundImage = `url("${slabURL(m.kind, w, h, m.seed)}")`;
  el.style.backgroundSize = `${w * kp}px ${h * kp}px`;
}
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((es) => es.forEach((e) => paintEl(e.target as HTMLElement))) : null;
if (typeof window !== 'undefined') uiScaleStore.subscribe(() => metas.forEach((_, el) => paintEl(el)));

export function useSlab<T extends HTMLElement>(kind: SlabKind, name: string) {
  const cur = useRef<T | null>(null);
  return useCallback(
    (el: T | null) => {
      if (cur.current && cur.current !== el) {
        ro?.unobserve(cur.current);
        metas.delete(cur.current);
      }
      cur.current = el;
      if (!el) return;
      metas.set(el, { kind, seed: hashSeed(`${kind}:${name}`), last: '' });
      el.classList.add('kit');
      paintEl(el);
      ro?.observe(el);
    },
    [kind, name],
  );
}
