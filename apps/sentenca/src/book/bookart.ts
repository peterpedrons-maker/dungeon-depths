// A "encadernação" do diário: couro gasto, gravação a seco, ouro, latão. Tudo pixel a pixel em canvas (sem imagens).
// A capa é desenhada maior que as outras texturas do jogo (o livro aparece grande na tela).

import * as THREE from 'three';
import { drawGlyph } from './font';
import { glyphsOf } from '../story/lexicon';

type RGB = [number, number, number];
const hex = (c: string): RGB => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const css = (c: RGB, k = 1) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',')})`;
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// ruído suave (grade pequena interpolada): manchas grandes do couro
function smoothNoise(w: number, h: number, cell: number, seed: number) {
  const r = rng(seed);
  const gw = Math.ceil(w / cell) + 2;
  const gh = Math.ceil(h / cell) + 2;
  const g = Array.from({ length: gw * gh }, () => r());
  return (x: number, y: number) => {
    const fx = x / cell;
    const fy = y / cell;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx);
    const sy = ty * ty * (3 - 2 * ty);
    const a = g[y0 * gw + x0];
    const b = g[y0 * gw + x0 + 1];
    const c = g[(y0 + 1) * gw + x0];
    const d = g[(y0 + 1) * gw + x0 + 1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
const tex = (c: HTMLCanvasElement, repeat = false) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

const LEATHER = hex('#5e2417'); // couro vinho-sangue (escurecido pelo uso)
const PATINA = hex('#4a2216'); // o tom mais pardo onde o couro envelheceu
const RUB = hex('#8e5a3a'); // couro esfolado: o verniz foi embora e aparece a flor do couro, parda e fosca
const GOLD = hex('#d8ac52');
const BRASS = hex('#b88a3a');
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// couro: base com manchas e pátina, grão (poros com relevo: o pixel de cima pega luz), riscos e vincos de uso; `wear` = as beiradas e as
// quinas esfoladas pelas mãos (pardas e foscas); `shade` = a luz assada (mais clara em cima à esquerda), para a capa ler como objeto
function leather(ctx: CanvasRenderingContext2D, W: number, H: number, seed: number, wear: number, shade = false) {
  const r = rng(seed);
  const n1 = smoothNoise(W, H, 14, seed + 1);
  const n2 = smoothNoise(W, H, 5, seed + 2);
  const n3 = smoothNoise(W, H, 26, seed + 3);
  const pore = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) pore[i] = r() < 0.07 ? 1 : 0;
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let k = 0.8 + 0.26 * n1(x, y) + 0.1 * n2(x, y) + (r() - 0.5) * 0.07;
      if (pore[i]) k *= 0.8; // poro
      else if (y + 1 < H && pore[i + W]) k *= 1.07; // a borda de cima do poro pega luz: o grão tem relevo
      if (shade) k *= 1.07 - 0.1 * (0.35 * (x / W) + 0.65 * (y / H));
      // (canal a canal, sem criar listas por pixel)
      const pt = clamp01(n3(x, y) * 1.3 - 0.35) * 0.7;
      let cr = LEATHER[0] + (PATINA[0] - LEATHER[0]) * pt;
      let cg = LEATHER[1] + (PATINA[1] - LEATHER[1]) * pt;
      let cb = LEATHER[2] + (PATINA[2] - LEATHER[2]) * pt;
      if (wear) {
        // esfolado nas beiradas, mais nas quinas (onde se pega e onde bate), irregular
        const ex = Math.min(x, W - 1 - x);
        const ey = Math.min(y, H - 1 - y);
        const de = Math.min(ex, ey);
        let t = de < 6 ? ((6 - de) / 6) ** 1.6 : 0;
        if (ex < 16 && ey < 16) {
          const dc = Math.sqrt(ex * ex + ey * ey); // (a distância até a quina mais perto)
          if (dc < 16) t += ((16 - dc) / 16) * 0.7;
        }
        if (t > 0) {
          t = clamp01(t * (0.45 + 0.75 * n2(W - 1 - x, H - 1 - y))) * 0.85; // (o ruído só vale dentro da grade dele: lido espelhado)
          cr += (RUB[0] - cr) * t;
          cg += (RUB[1] - cg) * t;
          cb += (RUB[2] - cb) * t;
        }
      }
      const o = i * 4;
      img.data[o] = Math.min(255, cr * k);
      img.data[o + 1] = Math.min(255, cg * k);
      img.data[o + 2] = Math.min(255, cb * k);
      img.data[o + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  // riscos (o couro arranhado mostra a flor parda) e manchas escuras de mão
  for (let i = 0; i < W * H * 0.0012; i++) {
    let x = r() * W;
    let y = r() * H;
    const a = r() * Math.PI;
    const len = 3 + r() * 9;
    ctx.fillStyle = `rgba(${RUB.join(',')},${0.45 + r() * 0.3})`;
    for (let k = 0; k < len; k++) {
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      x += Math.cos(a);
      y += Math.sin(a) * 0.6;
    }
  }
  for (let i = 0; i < W * H * 0.0006; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * H);
    ctx.fillStyle = 'rgba(30,8,4,0.3)';
    ctx.fillRect(x, y, 2 + Math.floor(r() * 3), 1 + Math.floor(r() * 2));
  }
  if (!wear) return;
  // vincos: o couro dobrou e ficou marcado (um sulco escuro com a beirada de baixo clara), poucos e tortos
  for (let i = 0; i < Math.max(2, Math.round((W * H) / 2600)); i++) {
    let x = 6 + r() * (W - 12);
    let y = 6 + r() * (H - 12);
    let a = r() * Math.PI * 2;
    const len = 6 + r() * 12;
    for (let k = 0; k < len; k++) {
      ctx.fillStyle = 'rgba(22,6,3,0.42)';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      ctx.fillStyle = 'rgba(190,120,90,0.16)';
      ctx.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
      a += (r() - 0.5) * 0.5;
      x += Math.cos(a);
      y += Math.sin(a);
    }
  }
}
// o couro sem gravação (do fundo do caderno) é igual toda vez: desenhado uma vez só e copiado (a placa se redesenha na cena da gema)
const leatherCache = new Map<string, HTMLCanvasElement>();
function leatherOnce(ctx: CanvasRenderingContext2D, W: number, H: number, seed: number) {
  const key = `${W}x${H}:${seed}`;
  let c = leatherCache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    leather(c.getContext('2d')!, W, H, seed, 0);
    leatherCache.set(key, c);
  }
  ctx.drawImage(c, 0, 0);
}

// gravação a seco: um sulco escuro com o brilho do couro logo abaixo (parece afundado)
function blindRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(20,4,2,0.55)';
  ctx.fillRect(x, y, w, 1);
  ctx.fillRect(x, y, 1, h);
  ctx.fillRect(x, y + h - 1, w, 1);
  ctx.fillRect(x + w - 1, y, 1, h);
  ctx.fillStyle = 'rgba(255,190,150,0.18)';
  ctx.fillRect(x + 1, y + 1, w - 2, 1);
  ctx.fillRect(x + 1, y + 1, 1, h - 2);
  ctx.fillRect(x, y + h, w + 1, 1);
  ctx.fillRect(x + w, y, 1, h + 1);
}
// O OURO GASTO À MÃO: enquanto se desenha a capa e a lombada, `gilt` diz quanto o ouro de cada pixel já saiu (0 = inteiro, 1 = foi
// embora); o fundo do caderno desenha sem ele (o ouro da face completa é sinal, não enfeite: fica inteiro)
let gilt: ((x: number, y: number) => number) | null = null;
let giltTone: ((x: number, y: number) => number) | null = null;
// O ouro pixel a pixel sai caro com `fillStyle` (cada cor nova é um texto que o canvas lê); por isso, nos trechos SÓ de ouro, ele é escrito
// direto nos pixels (`goldBegin` ... `goldEnd`), na mesma ordem e com a mesma mistura de antes
let gbuf: ImageData | null = null;
function goldBegin(ctx: CanvasRenderingContext2D) {
  gbuf = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
}
function goldEnd(ctx: CanvasRenderingContext2D) {
  if (gbuf) ctx.putImageData(gbuf, 0, 0);
  gbuf = null;
}
// um pixel (dentro de goldBegin/goldEnd, no buffer; fora, no canvas): cor com alfa por cima do que já está
function px(ctx: CanvasRenderingContext2D, x: number, y: number, c: RGB, a = 1) {
  const b = gbuf;
  if (!b) {
    ctx.fillStyle = a >= 1 ? css(c) : `rgba(${c.map(Math.round).join(',')},${a})`;
    ctx.fillRect(x, y, 1, 1);
    return;
  }
  if (x < 0 || y < 0 || x >= b.width || y >= b.height) return;
  const o = (y * b.width + x) * 4;
  const d = b.data;
  d[o] = d[o] * (1 - a) + c[0] * a;
  d[o + 1] = d[o + 1] * (1 - a) + c[1] * a;
  d[o + 2] = d[o + 2] * (1 - a) + c[2] * a;
}
const SHADOW: RGB = [30, 8, 2];
const GROOVE: RGB = [20, 5, 2];
// ouro em relevo: uma sombra escura deslocada, o ouro (folha batida: o tom varia um pouco) e, onde gastou, só o sulco da gravação
function goldPx(ctx: CanvasRenderingContext2D, x: number, y: number, w = 1, h = 1, k = 1) {
  if (!gbuf && !gilt && !giltTone) {
    // (o fundo do caderno: ouro inteiro, como sempre foi)
    ctx.fillStyle = 'rgba(30,8,2,0.6)';
    ctx.fillRect(x + 1, y + 1, w, h);
    ctx.fillStyle = css(GOLD, k);
    ctx.fillRect(x, y, w, h);
    return;
  }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const X = x + i;
      const Y = y + j;
      const g = gilt ? gilt(X, Y) : 0;
      if (g > 0.74) {
        px(ctx, X, Y, GROOVE, 0.5); // o ouro foi embora: fica o sulco
        continue;
      }
      px(ctx, X + 1, Y + 1, SHADOW, 0.6);
      const tv = giltTone ? giltTone(X, Y) : 0.7;
      const tone = 0.86 + 0.2 * (Number.isFinite(tv) ? tv : 0.7);
      const m = k * tone * (g > 0.55 ? 0.68 : 1);
      px(ctx, X, Y, [Math.min(255, GOLD[0] * m), Math.min(255, GOLD[1] * m), Math.min(255, GOLD[2] * m)]);
    }
}

// ── a capa da frente ──
export function diaryCoverArt(): THREE.CanvasTexture {
  const W = 104;
  const H = 140;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!; // (canvas na CPU: o ouro lê e escreve os pixels)
  leather(ctx, W, H, 311, 1, true);
  // o ouro gastou onde as mãos pegam (beiradas e quinas) e em manchas soltas; o título e o emblema, no meio, quase inteiros
  {
    const gn = smoothNoise(W, H, 6, 391);
    const gt = smoothNoise(W, H, 3, 392);
    const gr = rng(393);
    gilt = (x, y) => {
      const de = Math.min(x - 10, y, W - 1 - x, H - 1 - y);
      return gn(x, y) * 0.85 + (de < 18 ? ((18 - de) / 18) * 0.4 : 0) + (gr() - 0.5) * 0.16 - 0.08;
    };
    giltTone = gt;
  }
  // a dobra do lombo (lado esquerdo da textura): vinco escuro e uma nervura clara
  ctx.fillStyle = 'rgba(20,4,2,0.55)';
  ctx.fillRect(0, 0, 3, H);
  ctx.fillRect(8, 0, 1, H);
  ctx.fillStyle = 'rgba(255,190,150,0.18)';
  ctx.fillRect(9, 0, 1, H);
  // duas molduras gravadas a seco e um fio de ouro entre elas
  blindRect(ctx, 14, 7, W - 22, H - 14);
  blindRect(ctx, 19, 12, W - 32, H - 24);
  goldBegin(ctx);
  for (let x = 17; x < W - 10; x += 2) {
    goldPx(ctx, x, 9, 1, 1, 0.85);
    goldPx(ctx, x, H - 10, 1, 1, 0.85);
  }
  for (let y = 11; y < H - 10; y += 2) {
    goldPx(ctx, 16, y, 1, 1, 0.85);
    goldPx(ctx, W - 11, y, 1, 1, 0.85);
  }
  // florões nos cantos da moldura de dentro: losango com pontos
  const fleuron = (cx: number, cy: number) => {
    goldPx(ctx, cx - 1, cy - 3, 3, 1);
    goldPx(ctx, cx - 2, cy - 2, 5, 1);
    goldPx(ctx, cx - 3, cy - 1, 7, 3);
    goldPx(ctx, cx - 2, cy + 2, 5, 1);
    goldPx(ctx, cx - 1, cy + 3, 3, 1);
    px(ctx, cx, cy, [LEATHER[0] * 0.6, LEATHER[1] * 0.6, LEATHER[2] * 0.6]);
    goldPx(ctx, cx - 6, cy, 2, 1, 0.8);
    goldPx(ctx, cx + 5, cy, 2, 1, 0.8);
    goldPx(ctx, cx, cy - 6, 1, 2, 0.8);
    goldPx(ctx, cx, cy + 5, 1, 2, 0.8);
  };
  for (const [fx, fy] of [[25, 18], [W - 19, 18], [25, H - 19], [W - 19, H - 19]]) fleuron(fx, fy);
  goldEnd(ctx);
  // o título: uma placa afundada com os glifos de LEMBRAR em ouro
  const tx = 30;
  const ty = 26;
  const tw = W - 50;
  const th = 18;
  ctx.fillStyle = 'rgba(20,4,2,0.45)';
  ctx.fillRect(tx, ty, tw, th);
  blindRect(ctx, tx, ty, tw, th);
  const gl = glyphsOf('lembrar');
  gl.forEach((g, i) => {
    const gx = tx + tw / 2 + (i - (gl.length - 1) / 2) * 17;
    drawGlyph(ctx, g, Math.round(gx) + 1, ty + th / 2 + 1, 17, 'rgba(20,4,2,0.8)');
    drawGlyph(ctx, g, Math.round(gx), ty + th / 2, 17, css(GOLD));
  });
  // o emblema: um sol de raios curtos, um anel e, dentro, a face CINCO do dado
  const ex = Math.round(W / 2 + 3);
  const ey = 78;
  goldBegin(ctx);
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    const r0 = 22;
    const r1 = a % 2 ? 26 : 29;
    for (let rr = r0; rr <= r1; rr++) goldPx(ctx, Math.round(ex + Math.cos(ang) * rr), Math.round(ey + Math.sin(ang) * rr), 1, 1, a % 2 ? 0.8 : 1);
  }
  for (let a = 0; a < 120; a++) {
    const ang = (a / 120) * Math.PI * 2;
    goldPx(ctx, Math.round(ex + Math.cos(ang) * 19), Math.round(ey + Math.sin(ang) * 19));
  }
  // a face do dado: quadrado de cantos cortados, pontos em ouro com brilho
  const s = 26;
  const x0 = ex - s / 2;
  const y0 = ey - s / 2;
  goldEnd(ctx);
  ctx.fillStyle = 'rgba(20,4,2,0.35)';
  ctx.fillRect(x0 + 1, y0 + 1, s, s);
  goldBegin(ctx);
  for (let i = 2; i < s - 2; i++) {
    goldPx(ctx, x0 + i, y0);
    goldPx(ctx, x0 + i, y0 + s - 1);
    goldPx(ctx, x0, y0 + i);
    goldPx(ctx, x0 + s - 1, y0 + i);
  }
  goldPx(ctx, x0 + 1, y0 + 1);
  goldPx(ctx, x0 + s - 2, y0 + 1);
  goldPx(ctx, x0 + 1, y0 + s - 2);
  goldPx(ctx, x0 + s - 2, y0 + s - 2);
  for (const [dx, dy] of [[6, 6], [s - 9, 6], [s / 2 - 1.5, s / 2 - 1.5], [6, s - 9], [s - 9, s - 9]]) {
    goldPx(ctx, Math.round(x0 + dx), Math.round(y0 + dy), 3, 3);
    px(ctx, Math.round(x0 + dx), Math.round(y0 + dy), hex('#fff0b8'));
  }
  // fio de ouro com um ponto embaixo do emblema
  for (let x = ex - 18; x <= ex + 18; x++) if (Math.abs(x - ex) > 2) goldPx(ctx, x, ey + 38, 1, 1, 0.9);
  goldPx(ctx, ex - 1, ey + 37, 3, 3);
  goldEnd(ctx);
  // cantoneiras de latão nas duas pontas de fora (a do lombo não tem)
  const corner = (top: boolean) => {
    const S = 15;
    const tn = smoothNoise(W, H, 3, top ? 395 : 396);
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S - j; i++) {
        const x = W - 1 - i;
        const y = top ? j : H - 1 - j;
        const edge = i + j >= S - 2;
        // latão batido: as beiradas gastas brilham, o meio escurece (oxidado), e no vão junto do couro fica um verde de azinhavre
        const ox = tn(x, y);
        let k = edge ? 0.6 : 0.78 + 0.3 * ((i + j) % 5 === 0 ? 1 : 0) + (i < 2 || j < 2 ? 0.3 : 0) - 0.22 * ox;
        if (!edge && i + j === S - 3 && ox > 0.55) {
          ctx.fillStyle = 'rgb(92,110,74)';
          ctx.fillRect(x, y, 1, 1);
          continue;
        }
        if (i === 7 && j === 5) k += 0.3; // uma batida: o latão amassou e pega luz
        ctx.fillStyle = css(BRASS, k);
        ctx.fillRect(x, y, 1, 1);
      }
    // rebites
    for (const [i, j] of [[4, 2], [2, 4]]) {
      const x = W - 1 - i;
      const y = top ? j : H - 1 - j;
      ctx.fillStyle = '#3a2410';
      ctx.fillRect(x - 1, y, 2, 2);
      ctx.fillStyle = '#ffe8a0';
      ctx.fillRect(x - 1, y, 1, 1);
    }
  };
  corner(true);
  corner(false);
  gilt = null;
  giltTone = null;
  // a beirada de baixo CHAMUSCADA: um dia o caderno ficou perto demais de um braseiro (a Casa é do Fogo). Um pedaço só, irregular, longe do
  // título e das cantoneiras
  {
    const sn = smoothNoise(W, H, 4, 397);
    const sr = rng(398);
    for (let x = 34; x < 78; x++) {
      const u = (x - 34) / 44;
      const depth = Math.sin(u * Math.PI) ** 0.7 * (3 + 6 * sn(x, 3));
      for (let dy = 0; dy < depth + 2; dy++) {
        const a = clamp01(1 - dy / (depth + 2)) ** 0.8;
        if (a <= 0.04) continue;
        ctx.fillStyle = `rgba(12,5,3,${(0.82 * a).toFixed(3)})`;
        ctx.fillRect(x, H - 1 - dy, 1, 1);
        if (dy < depth * 0.5 && sr() < 0.07) {
          ctx.fillStyle = 'rgba(120,96,80,0.35)'; // cinza do couro queimado
          ctx.fillRect(x, H - 1 - dy, 1, 1);
        }
      }
    }
  }
  // a luz que bate na quina do papelão (em cima e no lado de fora) e a sombra embaixo: a capa tem espessura
  ctx.fillStyle = 'rgba(255,200,160,0.14)';
  ctx.fillRect(10, 0, W - 26, 1);
  ctx.fillStyle = 'rgba(16,4,2,0.3)';
  ctx.fillRect(10, H - 1, W - 26, 1);
  return tex(c);
}

// couro liso (verso, beiradas): repete
export function diaryLeatherArt(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const ctx = c.getContext('2d')!;
  leather(ctx, 48, 48, 313, 0);
  return tex(c, true);
}

// a lombada: couro com quatro nervuras (relevos) e filetes de ouro. As nervuras são o que mais bate: o couro delas esfolou (pardo) e o ouro
// junto delas quase sumiu; o losango do meio, protegido, ficou
export function diarySpineArt(): THREE.CanvasTexture {
  const W = 24;
  const H = 140;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  leather(ctx, W, H, 317, 0);
  const gn = smoothNoise(W, H, 5, 318);
  const gr = rng(316);
  gilt = (x, y) => gn(x, y) * 0.9 + (Math.min(y, H - 1 - y) < 26 ? 0.25 : 0) + (gr() - 0.5) * 0.2 - 0.05;
  giltTone = smoothNoise(W, H, 3, 315);
  const BANDS = [22, 50, 90, 118];
  for (const y of BANDS) {
    ctx.fillStyle = `rgba(${RUB.join(',')},0.55)`;
    ctx.fillRect(0, y - 2, W, 1);
    ctx.fillStyle = 'rgba(255,190,150,0.2)';
    ctx.fillRect(0, y - 1, W, 1);
    ctx.fillStyle = 'rgba(20,4,2,0.55)';
    ctx.fillRect(0, y + 2, W, 2);
  }
  goldBegin(ctx);
  for (const y of BANDS) {
    for (let x = 1; x < W - 1; x += 2) {
      goldPx(ctx, x, y - 5, 1, 1, 0.85);
      goldPx(ctx, x, y + 6, 1, 1, 0.85);
    }
  }
  // um losango dourado entre as nervuras do meio
  const cy = 70;
  gilt = null;
  for (let k = 0; k < 6; k++) goldPx(ctx, W / 2 - k, cy - 6 + k, 2 * k + 1, 1);
  for (let k = 0; k < 6; k++) goldPx(ctx, W / 2 - 5 + k, cy + k, 11 - 2 * k, 1);
  goldEnd(ctx);
  giltTone = null;
  // o pé e a cabeça da lombada, onde o livro é puxado da estante (e do bolso): esfolados até o pardo
  const r = rng(314);
  for (const y0 of [0, H - 5])
    for (let y = y0; y < y0 + 5; y++)
      for (let x = 0; x < W; x++)
        if (r() < 0.55 - Math.abs(y - (y0 === 0 ? 0 : H - 1)) * 0.1) {
          ctx.fillStyle = `rgba(${RUB.join(',')},0.5)`;
          ctx.fillRect(x, y, 1, 1);
        }
  return tex(c);
}

// as beiradas das folhas (o miolo visto de lado): as folhas uma sobre a outra, cada uma de um tom (umas saem um tico mais, outras afundam),
// amareladas e mais sujas perto das capas, com a sujeira de dedo onde se folheia. As linhas variam no eixo Y da textura (a espessura do
// miolo): o livro gira o UV das beiradas do lado para isso valer nas quatro beiradas
export function diaryEdgeArt(): THREE.CanvasTexture {
  const W = 64;
  const H = 32;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const r = rng(319);
  const n = smoothNoise(W, H, 9, 320);
  const dirt = smoothNoise(W, H, 14, 321);
  const base = hex('#eecb8e');
  const old = hex('#c69254');
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const q = r();
    const line = q < 0.16 ? 0.7 : q < 0.26 ? 1.06 : 0.9 + (r() - 0.5) * 0.08; // uma fresta entre folhas · uma folha que sai · a comum
    const outer = Math.min(y, H - 1 - y); // perto das capas
    for (let x = 0; x < W; x++) {
      let k = line * (0.9 + 0.14 * n(x, y));
      const t = clamp01((outer < 5 ? (5 - outer) / 5 : 0) * 0.8 + Math.max(0, dirt(x, y) - 0.6) * 1.6);
      const col = mix(base, old, t);
      if (r() < 0.03) k *= 0.9;
      const o = (y * W + x) * 4;
      img.data[o] = Math.min(255, col[0] * k);
      img.data[o + 1] = Math.min(255, col[1] * k);
      img.data[o + 2] = Math.min(255, col[2] * k);
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return tex(c, true);
}

// ── O FUNDO DO CADERNO (DESIGN.md §69): por dentro da capa de trás, a parte dura, de couro, com o DADO ABERTO em cruz talhado e um furo para
// cada ponto (21). As gemas enchem os furos em ordem: a face 1, depois a 2, ... (story/gems.ts). Do tamanho de uma página (o livro mostra
// esta textura numa placa reta no lugar do papel da direita, quando se chega ao fim do caderno).
export const BOARD_W = 132;
export const BOARD_H = 176;
const NET_S = 34; // o lado de uma face, em pixels
const NET_X = 19;
const NET_Y = 18;
// onde fica cada face na cruz [coluna, linha]: a coluna do meio é 1, 2, 6, 5 (faces opostas somam 7) e os braços, 3 e 4
const NET: Record<number, [number, number]> = { 1: [1, 0], 3: [0, 1], 2: [1, 1], 4: [2, 1], 6: [1, 2], 5: [1, 3] };
// os pontos de cada face (grade 3 x 3), na ordem em que as gemas entram
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
};
const faceXY = (f: number) => ({ x: NET_X + NET[f][0] * NET_S, y: NET_Y + NET[f][1] * NET_S });
// o centro do furo de número k (0..20), em pixels da placa
export function gemSocketPx(k: number): { x: number; y: number } {
  let face = 1;
  let first = 0;
  while (k >= first + face) {
    first += face;
    face++;
  }
  const [a, b] = PIPS[face][k - first];
  const o = faceXY(face);
  return { x: o.x + 8 + a * 9, y: o.y + 8 + b * 9 };
}
const disc = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: (dx: number, dy: number, d2: number) => string | null) => {
  for (let dy = -r - 1; dy <= r + 1; dy++)
    for (let dx = -r - 1; dx <= r + 1; dx++) {
      const c = color(dx, dy, dx * dx + dy * dy);
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
};
// O ACENO DA 21ª GEMA (HISTORIA.md G3; DESIGN.md §313): com o dado inteiro, a cruz solta-se do couro e balança uma vez, como quem quer rolar.
// `roda` = o ângulo (radianos); ela gira na quina de baixo do lado para onde tomba, e no couro fica o vazio dela
let tombo: HTMLCanvasElement | null = null;
function tombaCruz(ctx: CanvasRenderingContext2D, roda: number) {
  tombo ??= document.createElement('canvas');
  tombo.width = BOARD_W;
  tombo.height = BOARD_H;
  tombo.getContext('2d')!.drawImage(ctx.canvas, 0, 0);
  ctx.fillStyle = 'rgb(24,8,5)';
  for (const f in NET) ctx.fillRect(faceXY(+f).x, faceXY(+f).y, NET_S + 1, NET_S + 1);
  const pe = faceXY(5);
  const cx = pe.x + (roda > 0 ? NET_S : 0);
  const cy = pe.y + NET_S;
  const c = Math.cos(roda);
  const s = Math.sin(roda);
  // pixel a pixel, lido de volta (sem o borrão do canvas girado): `sombra` primeiro, um pouco para baixo, e a cruz por cima
  const src = tombo.getContext('2d')!.getImageData(0, 0, BOARD_W, BOARD_H);
  const out = ctx.getImageData(0, 0, BOARD_W, BOARD_H);
  // (a cruz é um poste, a coluna do meio, e os braços, a linha do 3, 2 e 4)
  const X1 = NET_X + NET_S;
  const Y1 = NET_Y + NET_S;
  const dentro = (x: number, y: number) =>
    (x >= X1 && x <= X1 + NET_S && y >= NET_Y && y <= NET_Y + 4 * NET_S) || (y >= Y1 && y <= Y1 + NET_S && x >= NET_X && x <= NET_X + 3 * NET_S);
  const alto = Math.min(3, Math.round(Math.abs(roda) * 40));
  for (const [dx, dy, sombra] of [[alto, alto, true], [0, 0, false]] as const)
    for (let y = 0; y < BOARD_H; y++)
      for (let x = 0; x < BOARD_W; x++) {
        const px = x - dx - cx;
        const py = y - dy - cy;
        const sx = Math.round(cx + px * c + py * s);
        const sy = Math.round(cy - px * s + py * c);
        if (!dentro(sx, sy)) continue;
        const i = (y * BOARD_W + x) * 4;
        const j = (sy * BOARD_W + sx) * 4;
        for (let k = 0; k < 3; k++) out.data[i + k] = sombra ? out.data[i + k] * 0.45 : Math.min(255, src.data[j + k] * 1.12);
      }
  ctx.putImageData(out, 0, 0);
}
// `n` gemas já no lugar; `flash` = o furo que acabou de receber a sua (o brilho dura `fk` de 0 a 1); `roda` = o aceno da última gema
export function drawGemBoard(ctx: CanvasRenderingContext2D, n: number, flash = -1, fk = 1, roda = 0) {
  const W = BOARD_W;
  const H = BOARD_H;
  leatherOnce(ctx, W, H, 331);
  // a dobra do lombo (à esquerda) afunda na sombra; a beirada do couro dobrado por dentro, gravada a seco
  for (let x = 0; x < 16; x++) {
    ctx.fillStyle = `rgba(16,4,2,${0.55 * (1 - x / 16) ** 1.4})`;
    ctx.fillRect(x, 0, 1, H);
  }
  ctx.fillStyle = 'rgba(16,4,2,0.45)';
  ctx.fillRect(10, 7, W - 17, 1);
  ctx.fillRect(10, H - 8, W - 17, 1);
  ctx.fillRect(W - 8, 7, 1, H - 14);
  ctx.fillStyle = 'rgba(255,190,150,0.16)';
  ctx.fillRect(10, 8, W - 17, 1);
  ctx.fillRect(10, H - 7, W - 17, 1);
  ctx.fillRect(W - 7, 7, 1, H - 14);
  for (let x = 13; x < W - 10; x += 3) {
    goldPx(ctx, x, 10, 1, 1, 0.55);
    goldPx(ctx, x, H - 11, 1, 1, 0.55);
  }
  // as faces: rebaixadas no couro, com o fio gravado a seco; a face completa ganha o fio de ouro
  let done = 0;
  let need = 0;
  for (let f = 1; f <= 6; f++) {
    need += f;
    const full = n >= need;
    if (full) done = f;
    const o = faceXY(f);
    ctx.fillStyle = 'rgba(20,4,2,0.32)';
    ctx.fillRect(o.x + 1, o.y + 1, NET_S - 1, NET_S - 1);
    ctx.fillStyle = 'rgba(16,4,2,0.7)';
    ctx.fillRect(o.x, o.y, NET_S + 1, 1);
    ctx.fillRect(o.x, o.y, 1, NET_S + 1);
    ctx.fillStyle = 'rgba(255,190,150,0.2)';
    ctx.fillRect(o.x + 1, o.y + NET_S, NET_S, 1);
    ctx.fillRect(o.x + NET_S, o.y + 1, 1, NET_S);
    if (full) {
      for (let k = 2; k < NET_S - 1; k++) {
        goldPx(ctx, o.x + k, o.y + 2, 1, 1, 0.95);
        goldPx(ctx, o.x + k, o.y + NET_S - 2, 1, 1, 0.95);
        goldPx(ctx, o.x + 2, o.y + k, 1, 1, 0.95);
        goldPx(ctx, o.x + NET_S - 2, o.y + k, 1, 1, 0.95);
      }
    }
  }
  void done;
  // os furos: aro de latão; vazio, um buraco escuro; cheio, a gema lapidada (luz em cima à esquerda)
  for (let k = 0; k < 21; k++) {
    const { x, y } = gemSocketPx(k);
    const has = k < n;
    disc(ctx, x, y, 4, (dx, dy, d2) => {
      if (d2 > 14) return null;
      if (d2 > 7) return css(BRASS, dx + dy < 0 ? 1.05 : 0.62);
      if (!has) return dx + dy >= 2 ? 'rgb(40,18,10)' : 'rgb(14,5,3)';
      if (dx === -1 && dy === -2) return 'rgb(236,255,255)';
      const s = -(dx + dy) / 6; // -1 (embaixo à direita) .. 1 (em cima à esquerda)
      return s > 0.3 ? 'rgb(150,240,255)' : s > -0.3 ? 'rgb(56,196,232)' : 'rgb(24,112,150)';
    });
    if (has) {
      ctx.fillStyle = 'rgba(120,230,255,0.22)';
      for (const [dx, dy] of [[-4, -1], [4, 1], [-1, -4], [1, 4]]) ctx.fillRect(x + dx, y + dy, 1, 1);
    }
  }
  // o furo que acabou de receber a gema: um anel de luz que abre e some
  if (flash >= 0 && fk < 1) {
    const { x, y } = gemSocketPx(flash);
    const r = 4 + fk * 9;
    const a = (1 - fk) * 0.9;
    disc(ctx, x, y, Math.ceil(r) + 1, (_dx, _dy, d2) => (Math.abs(Math.sqrt(d2) - r) < 0.8 ? `rgba(200,250,255,${a})` : null));
  }
  if (roda) tombaCruz(ctx, roda);
}
