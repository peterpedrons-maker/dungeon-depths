// O PINTOR DA TELA DO CONTO (protótipo, `?vitrine=conto`; ROTEIRO.md «COMO SE CONTA»). A mesma técnica da tela de carregamento (ui/loadart.ts):
// um canvas no tamanho de pixel do jogo, pintado pixel a pixel (a parede de alvenaria das salas, a luz, o giz em quadradinhos de
// scene/chalkdraw.ts) e passado pela MESMA paleta fixa do capítulo 1, com o mesmo pontilhado leve; o CSS só o amplia (pixelated).
// O que muda: uma laje lisa grande no meio da parede da praça (o painel), o desenho riscado TRAÇO A TRAÇO (a ponta do giz anda, o risco novo
// sai claro e envelhece em ~1 s, o pó cai), a moldura de dente de serra que fica de um quadro para o outro, a troca de quadro por dissolução
// pontilhada (o giz esfregado solta pó) e, embaixo, a LEGENDA EM GLIFOS, uma palavra por vez, no ritmo do desenho (o que o Contador diz).
// A entrada e a saída do jogo: um véu preto pontilhado (o mesmo padrão 4×4 das transições do jogo) que cobre a sala e depois descobre a parede.
import { glyphsOf } from '../../story/lexicon';
import { drawGlyphPart } from '../../book/font';
import { bayer, chaikin, chalkDot, CHALK_RGB, DUST_RGB, hash, rnd, type Plot } from '../../scene/chalkdraw';
import { wallBase } from '../chalkart';
import { braseiro } from '../../scene/muralgiz';
import { FLAME_H, FLAME_W, flameFrames } from '../../scene/textures';
import type { CFrame, CItem } from './historia1';
import { pintaVivo, VIVO_FPS } from './vivo';

// a paleta do capítulo 1 (a mesma do motor, scene/engine/post.ts `PALETTE`; copiada aqui porque o protótipo fica fora do motor)
const PALETTE = [
  '#000000', '#0b0912', '#1c1b26', '#2c2a3e', '#403e56', '#55536e', '#6e6c8a', '#8e8ca8', '#b8b4cc', '#e4e0f0',
  '#1d1816', '#3a2a28', '#5a4540', '#7a5e54', '#9c7d6c', '#c2a48e',
  '#2a180e', '#3a2214', '#4a2c1c', '#7a3420', '#8c4228', '#a05030', '#5a3a20', '#6a4028', '#7a5030', '#8c5a38', '#a06a3c', '#b07a4c', '#c88a4c', '#d8a070', '#e8b878', '#f0c890', '#ffe0b0',
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8',
  '#123a4a', '#1f7a90', '#2ab8d6', '#6ff0ff', '#d8ffff',
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  '#4a1020', '#a02840', '#ff4d6d',
  '#1a3a30', '#3a7a62', '#7fffb0',
  '#4a3a7a', '#7a5ab0', '#b18cff',
  '#1c2438', '#2c3a58', '#3e4e76', '#5a6e98', '#8098c0', '#aabcdc',
  '#5e7068', '#7f958c', '#a9bdb2', '#e9f0e6',
  '#ffffff',
];
// a tabela cor → cor da paleta (a mesma distância do shader), feita uma vez
const LUT_N = 32;
let LUT: Uint8Array | null = null;
const lut = () => {
  if (LUT) return LUT;
  const pal = PALETTE.map((h) => {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  });
  LUT = new Uint8Array(LUT_N * LUT_N * LUT_N * 3);
  for (let b = 0; b < LUT_N; b++)
    for (let g = 0; g < LUT_N; g++)
      for (let r = 0; r < LUT_N; r++) {
        const cr = ((r + 0.5) / LUT_N) * 255;
        const cg = ((g + 0.5) / LUT_N) * 255;
        const cb = ((b + 0.5) / LUT_N) * 255;
        let best = 0;
        let bd = 1e12;
        for (let i = 0; i < pal.length; i++) {
          const p = pal[i];
          const d = (cr - p[0]) ** 2 * 0.6 + (cg - p[1]) ** 2 + (cb - p[2]) ** 2 * 0.45;
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        const o = ((b * LUT_N + g) * LUT_N + r) * 3;
        LUT[o] = pal[best][0];
        LUT[o + 1] = pal[best][1];
        LUT[o + 2] = pal[best][2];
      }
  return LUT;
};

// um traço já em pixels, com a hora em que começa e termina de ser riscado
interface Plan {
  pts: number[][]; // (vazio = ponto)
  dot?: [number, number, number];
  len: number;
  size: number;
  keep: boolean;
  again: boolean; // repassado (um segundo traço fino ao lado)
  ox: number;
  oy: number;
  t0: number;
  t1: number;
  done: number; // até onde já foi riscado (px)
}
interface WordLay {
  id: string;
  glyphs: { def: ReturnType<typeof glyphsOf>[number]; x: number }[];
  cx: number; // o meio da palavra (px)
  t0: number; // quando o Contador a diz
}
const VELHO_RGB = [[0.45, 0.42, 0.52], [0.62, 0.59, 0.7], [1, 0.74, 0.36]]; // (o giz velho, apagado: o que está longe, nos quadros animados)
const HOLD = 4.5; // segundos parado com o quadro inteiro
const WIPE = 1.0; // a dissolução
const WORD_T = 0.45; // o tempo de escrever uma palavra da legenda

// (Pedro, 20/12) os BRASEIROS do prólogo: dois braseiros riscados a giz na parede, nos cantos de baixo (o braseiro da Casa dos murais,
// `muralgiz.braseiro`), e deles sai fogo DE VERDADE (pixels de chama); a luz do quadro vem desse fogo (quente, tremendo, mais forte embaixo).
// Só no prólogo; o Contador conta na luz da praça
export function makeConto(frames: CFrame[], opts: { braseiros?: boolean } = {}) {
  const BRAS = !!opts.braseiros;
  // (o quanto cada braseiro está aceso, 0..1; o prólogo acende um e depois o outro)
  const fogoK = [BRAS ? 1 : 0, BRAS ? 1 : 0];
  let fogoA = new Float32Array(0);
  let fogoB = new Float32Array(0);
  let brasX = [0, 0];
  let brasY = 0; // a boca dos braseiros (px)
  let brasW = 0; // a meia largura da bacia (px)
  let bgTone = new Int8Array(0); // (o giz que já está na parede antes do conto: os braseiros; nunca se apaga)
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d')!;
  let W = 0;
  let H = 0;
  let img: ImageData | null = null;
  let wall = new Float32Array(0);
  let light = new Float32Array(0);
  let panel = { x0: 0, y0: 0, x1: 0, y1: 0 };
  let sc = 1; // px por unidade do desenho
  let bx = 0; // onde a caixa de 120 × 50 começa (px)
  let by = 0;
  // o giz: o tom de cada pixel (-2 = nada, -1 = pó, 0..3) e quando ele foi riscado; a moldura fica numa camada que não se apaga
  let tone = new Int8Array(0);
  let keepTone = new Int8Array(0);
  let born = new Float32Array(0);
  // a legenda: a máscara dos glifos (só a forma) e a hora em que cada pixel apareceu
  const legC = document.createElement('canvas');
  const legG = legC.getContext('2d', { willReadFrequently: true })!;
  let legMask = new Uint8ClampedArray(0);
  let legEdge = new Uint8Array(0); // (a borda escura de 1 px em volta do traço da legenda: a pedra clara não come o giz)
  let legKey = '';
  let legY = 0;
  let gs = 20;
  // o roteiro
  let fi = 0; // o quadro
  let ft = 0; // o tempo dentro do quadro
  let plans: Plan[] = [];
  let drawEnd = 0;
  let words: WordLay[] = [];
  let now = 0; // o relógio geral (para o giz fresco)
  let finished = false;
  let passo = -1; // (o quadro animado) o passo desenhado
  let luzV = 0; // (idem) o clarão do quadro, 0..1
  let tipX = -1;
  let tipY = -1;
  const motes: { x: number; y: number; vx: number; vy: number; life: number; max: number }[] = [];
  const r = rnd(11);

  const espera = () => (frames[fi]?.vivo ? 0.4 : HOLD);
  const toPx = (x: number, y: number) => [bx + x * sc, by + y * sc];

  // um item do desenho vira traços em pixels (com o tremor de mão `J`), na lista `out`
  const addPlan = (it: CItem, rr: () => number, J: number, out: Plan[]) => {
    if ('dot' in it) {
      const [x, y, rd] = it.dot;
      const [px, py] = toPx(x + (rr() - 0.5) * J * 0.5, y + (rr() - 0.5) * J * 0.5);
      out.push({ pts: [], dot: [px, py, Math.max(0.8, rd * sc)], len: 1.5 * sc, size: 1, keep: false, again: false, ox: 0, oy: 0, t0: 0, t1: 0, done: 0 });
      return;
    }
    let pts = it.p.map(([x, y]) => toPx(x + (rr() - 0.5) * J, y + (rr() - 0.5) * J));
    if (it.c) pts = chaikin(pts);
    const size = it.w === 1 || sc < 2.2 ? (sc < 2.2 && it.w !== 1 ? 2 : 1) : 2;
    const mk = (p: number[][]) => {
      let L = 0;
      for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      out.push({ pts: p, len: L, size, keep: !!it.keep, again: rr() < 0.3, ox: (rr() - 0.5) * 1.4, oy: (rr() - 0.5) * 1.4, t0: 0, t1: 0, done: 0 });
    };
    if (it.d) {
      // tracejado: pedaços com vãos (cada pedaço é um toque do giz)
      const pieces = dashes(pts, 2.4 * sc, 2.0 * sc);
      for (const p of pieces) mk(p);
    } else mk(pts);
  };

  const layoutFrame = () => {
    const f = frames[fi];
    if (!f) return;
    const rr = rnd(fi * 131 + 7);
    const J = 0.28; // o tremor de mão (unidades)
    plans = [];
    const add = (it: CItem) => addPlan(it, rr, J, plans);
    for (const it of f.items) {
      // (a moldura, `keep`, é do 1º quadro e já está na parede. Um `keep` de um quadro seguinte, que o 1º não tem, é riscado na vez dele e
      // fica: a boca de luz do fim do prólogo, ui/conto/prologo.ts)
      if (fi > 0 && 'p' in it && it.keep && frames[0].items.includes(it)) continue;
      add(it);
    }
    // o tempo: proporcional ao comprimento, mais o levantar do giz entre um traço e outro; tudo encaixado em `draw` segundos
    const lift = 0.05;
    let acc = 0;
    const total = plans.reduce((a, p) => a + p.len, 0) + plans.length * lift * 60;
    const k = f.draw / Math.max(1e-3, total);
    for (const p of plans) {
      p.t0 = acc;
      acc += p.len * k;
      p.t1 = acc;
      acc += lift * 60 * k;
    }
    drawEnd = acc;
    if (f.vivo) {
      // (o quadro animado: a moldura já está na parede; o resto vem do `vivo`, a cada passo)
      for (const p of plans) p.t0 = p.t1 = 0;
      drawEnd = f.draw;
      passo = -1;
    }
    luzV = 0;
    tone.fill(-2);
    // a legenda: palavra por palavra, espalhadas pelo tempo do desenho (o Contador fala enquanto risca)
    const sp = gs * 0.3;
    const wgap = gs * 0.95;
    let x = 0;
    const lay: WordLay[] = [];
    f.line.forEach((id, wi) => {
      if (wi) x += wgap;
      const gl = glyphsOf(id).map((def, j) => {
        if (j) x += sp;
        const gx = x + gs / 2;
        x += gs;
        return { def, x: gx };
      });
      const n = f.line.length;
      lay.push({ id, glyphs: gl, cx: (gl[0].x + gl[gl.length - 1].x) / 2, t0: drawEnd * (0.1 + (0.78 * wi) / Math.max(1, n - 1)) });
    });
    // (as palavras se espalham pela largura que sobra, até ~2,4 glifos de vão: as anotações embaixo precisam de lugar)
    const n = f.line.length;
    if (n > 1) {
      // (com os braseiros nos cantos, a legenda fica no meio, longe deles)
      const extra = Math.min(gs * 1.45, Math.max(0, (W * (BRAS ? 0.66 : 0.84) - x) / (n - 1)));
      let k = 0;
      for (const w of lay) {
        const dx = extra * k++;
        w.cx += dx;
        for (const gl of w.glyphs) gl.x += dx;
      }
      x += extra * (n - 1);
    }
    const off = Math.round(W / 2 - x / 2);
    for (const w of lay) {
      w.cx += off;
      for (const gl of w.glyphs) gl.x = Math.round(gl.x + off);
    }
    words = lay;
    legKey = '';
  };

  const resize = (w: number, h: number) => {
    if (w === W && h === H) return;
    W = w;
    H = h;
    canvas.width = W;
    canvas.height = H;
    img = g.createImageData(W, H);
    wall = wallBase(W, H, H > 230 ? 2 : 1);
    tone = new Int8Array(W * H).fill(-2);
    keepTone = new Int8Array(W * H).fill(-2);
    born = new Float32Array(W * H);
    // o painel: a laje lisa do mural, no meio da parede; a legenda embaixo dela
    panel = { x0: Math.round(W * 0.045), y0: Math.round(H * 0.05), x1: Math.round(W * 0.955), y1: Math.round(H * 0.7) };
    const pw = panel.x1 - panel.x0 - 8;
    const ph = panel.y1 - panel.y0 - 8;
    sc = Math.min(pw / 120, ph / 50);
    bx = Math.round((panel.x0 + panel.x1) / 2 - 60 * sc);
    by = Math.round((panel.y0 + panel.y1) / 2 - 25 * sc);
    gs = Math.max(14, Math.round(H * 0.092)); // (Pedro, 20/12: a legenda estava difícil de ler; um pouco maior e mais grossa)
    legY = Math.round(H * 0.8);
    legC.width = W;
    legC.height = gs + 8;
    legMask = new Uint8ClampedArray(W * (gs + 8));
    legEdge = new Uint8Array(W * (gs + 8));
    // a luz da praça: uma claridade fria e larga, mais forte no painel (ninguém acende nada: é a luz do lugar), e o escuro nos cantos
    light = new Float32Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const dx = (x - W * 0.5) / (W * 0.62);
        const dy = (y - H * 0.4) / (H * 0.78);
        const f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
        light[y * W + x] = 0.1 + 0.85 * f * f * (3 - 2 * f);
      }
    if (BRAS) {
      // os braseiros a giz (o da Casa, dos murais), de pé no chão da parede, nos cantos de baixo; já estão riscados antes do conto
      brasX = [Math.round(W * 0.075), Math.round(W * 0.925)];
      bgTone = new Int8Array(W * H).fill(-2);
      const wu = (H * 0.14) / sc; // (a largura da bacia, em unidades do desenho)
      const gyu = (H * 0.985 - by) / sc;
      const pl: Plan[] = [];
      const rr = rnd(977);
      for (const x of brasX) for (const it of braseiro((x - bx) / sc, gyu, wu, 0)) if ('p' in it) addPlan(it, rr, 0.22, pl);
      for (const p of pl) strokeTo(p, p.len, bgTone);
      tipX = -1;
      for (let i = 0; i < bgTone.length; i++) if (bgTone[i] > -2) born[i] = -100; // (giz velho: sem o brilho do risco novo)
      brasY = Math.round(by + (gyu - wu * 1.08) * sc); // a boca da bacia (px)
      brasW = Math.round((wu * sc) / 2);
      // a luz de cada braseiro: cai com a distância, um pouco mais larga para os lados que para cima
      fogoA = new Float32Array(W * H);
      fogoB = new Float32Array(W * H);
      const R = H * 0.42;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          for (const [k, arr] of [[0, fogoA], [1, fogoB]] as [number, Float32Array][]) {
            const dx = (x - brasX[k]) / (R * 1.3);
            const dy = (y - (brasY - H * 0.08)) / (R * 1.7);
            arr[y * W + x] = 1 / (1 + dx * dx + dy * dy);
          }
        }
    }
    // (refaz o quadro de agora, já riscado até onde estava)
    const keepFt = ft;
    if (fi === 0) keepTone.fill(-2);
    layoutFrame();
    if (fi > 0) {
      // a moldura do 1º quadro: riscada de novo, inteira
      const save = fi;
      fi = 0;
      layoutFrame();
      for (const p of plans) if (p.keep) strokeTo(p, p.len, true);
      fi = save;
      layoutFrame();
    }
    ft = 0;
    advanceTo(keepFt);
  };

  // risca o traço até `to` px do comprimento dele
  const strokeTo = (p: Plan, to: number, keep: boolean | Int8Array) => {
    const T0 = keep instanceof Int8Array ? keep : keep ? keepTone : tone;
    const plot: Plot = (px, py, k) => {
      if (px < 0 || py < 0 || px >= W || py >= H) return;
      const i = py * W + px;
      if (T0[i] >= k && T0[i] > -2) return;
      if (T0[i] === -2) born[i] = now;
      T0[i] = k;
    };
    if (p.dot) {
      if (p.done > 0) return;
      const [cx, cy, R] = p.dot;
      for (let yy = Math.floor(cy - R); yy <= Math.ceil(cy + R); yy++)
        for (let xx = Math.floor(cx - R); xx <= Math.ceil(cx + R); xx++)
          if ((xx - cx) ** 2 + (yy - cy) ** 2 <= R * R + 0.35) {
            const h = hash(xx * 5 + 1, yy * 9 + 2);
            if (h > 0.08) plot(xx, yy, h < 0.4 ? 1 : 2);
          }
      p.done = p.len;
      tipX = cx;
      tipY = cy;
      return;
    }
    const from = p.done;
    to = Math.min(p.len, to);
    if (to <= from) return;
    let acc = 0;
    for (let k = 1; k < p.pts.length; k++) {
      const [x0, y0] = p.pts[k - 1];
      const [x1, y1] = p.pts[k];
      const L = Math.hypot(x1 - x0, y1 - y0);
      if (acc + L < from) {
        acc += L;
        continue;
      }
      for (let d = Math.max(from, acc); d <= Math.min(to, acc + L); d += 0.5) {
        const u = (d - acc) / (L || 1);
        const x = x0 + (x1 - x0) * u;
        const y = y0 + (y1 - y0) * u;
        const f = d / (p.len || 1);
        const s = p.size > 1 && (f < 0.07 || f > 0.93) ? p.size - 1 : p.size; // (as pontas afinam)
        chalkDot(plot, x, y, s);
        if (p.again && hash(Math.round(x * 3), Math.round(y * 3)) < 0.5) chalkDot(plot, x + p.ox, y + p.oy, 1);
        tipX = x;
        tipY = y;
      }
      acc += L;
      if (acc >= to) break;
    }
    p.done = to;
  };

  // anda o roteiro até o instante `t` do quadro (riscando o que faltava)
  const advanceTo = (t: number) => {
    ft = t;
    const drawing = ft < drawEnd;
    for (const p of plans) {
      if (p.t0 > ft) break;
      const u = Math.min(1, (ft - p.t0) / Math.max(1e-4, p.t1 - p.t0));
      strokeTo(p, p.len * u, p.keep);
    }
    if (!drawing) tipX = -1;
    const v = frames[fi]?.vivo;
    if (v) {
      tipX = -1;
      const n = Math.floor(ft * VIVO_FPS + 1e-6);
      if (n !== passo) {
        passo = n;
        const c = v(n / VIVO_FPS, n);
        luzV = c.luz ?? 0;
        pintaVivo(tone, W, H, c, { bx, by, sc }, n);
        born.fill(-100);
      }
    }
  };

  const legendDraw = (wipeK: number) => {
    const key = words.map((w) => Math.min(1, Math.max(0, (ft - w.t0) / WORD_T)).toFixed(2)).join(',');
    if (key === legKey) return;
    legKey = key;
    legG.clearRect(0, 0, legC.width, legC.height);
    const cy = Math.round(legC.height / 2);
    const size = gs / (112 / 130);
    for (const w of words) {
      const f = Math.min(1, Math.max(0, (ft - w.t0) / WORD_T));
      if (f <= 0) continue;
      const n = w.glyphs.length;
      w.glyphs.forEach((gl, j) => {
        const fj = Math.min(1, Math.max(0, f * n - j));
        if (fj > 0) drawGlyphPart(legG, gl.def, gl.x, cy, size, '#ffffff', fj, gs > 15 ? 1 : 0);
      });
    }
    const d = legG.getImageData(0, 0, legC.width, legC.height).data;
    for (let i = 0; i < legMask.length; i++) legMask[i] = d[i * 4 + 3];
    // a borda: todo pixel fora do traço que encosta nele (8 vizinhos)
    const LW = legC.width;
    const LH = legC.height;
    legEdge.fill(0);
    for (let y = 0; y < LH; y++)
      for (let x = 0; x < LW; x++) {
        if (legMask[y * LW + x] > 128) continue;
        let near = false;
        for (let dy = -1; dy <= 1 && !near; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx >= 0 && yy >= 0 && xx < LW && yy < LH && legMask[yy * LW + xx] > 128) {
              near = true;
              break;
            }
          }
        if (near) legEdge[y * LW + x] = 1;
      }
    void wipeK;
  };

  // um quadro de pintura. `veil` 0..1: o véu preto pontilhado da entrada e da saída; `image` = mostrar a parede (senão só o véu, por cima do jogo)
  // `run`: o conto anda (falso enquanto o véu cobre). Devolve o estado das palavras da legenda (para as anotações)
  const paint = (dt: number, veil: number, image: boolean, run: boolean) => {
    if (!img) return;
    now += dt;
    if (BRAS) fagulhasPasso(dt);
    let wipeK = 0;
    if (run && !finished) {
      const t = ft + dt;
      const last = fi >= frames.length - 1;
      if (t < drawEnd + espera()) advanceTo(t);
      else if (!last && t < drawEnd + espera() + WIPE) {
        ft = t;
        wipeK = (t - drawEnd - HOLD) / WIPE;
        // o pó do giz esfregado
        for (let k = 0; k < 14; k++) {
          const x = Math.floor(r() * (panel.x1 - panel.x0)) + panel.x0;
          const y = Math.floor(r() * (panel.y1 - panel.y0)) + panel.y0;
          if (tone[y * W + x] >= 0 && hash(x * 3 + 1, y * 7 + 5) < wipeK + 0.05) motes.push({ x, y, vx: (r() - 0.5) * 6, vy: 2 + r() * 6, life: 0, max: 0.5 + r() * 0.6 });
        }
      } else if (!last) {
        fi++;
        ft = 0;
        layoutFrame();
      } else {
        ft = t;
        if (t >= drawEnd + espera() + 0.6) finished = true;
      }
    } else if (!run) tipX = -1;
    // a ponta do giz solta pó enquanto risca
    if (run && tipX >= 0 && ft < drawEnd && r() < dt * 30) motes.push({ x: tipX, y: tipY + 1, vx: (r() - 0.5) * 5, vy: 3 + r() * 6, life: 0, max: 0.5 + r() * 0.7 });
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i];
      m.life += dt;
      m.vy += 22 * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.max) motes.splice(i, 1);
    }
    legendDraw(wipeK);
    // (o tremor das duas chamas, cada uma no seu ritmo)
    // (Pedro, 20/12: o tremor rápido virava um «acende e apaga» no celular) a luz RESPIRA: sobe e desce devagar e pouco (±4%), com uma
    // lambida um pouco maior de vez em quando; a cor fica a mesma
    const flA = respira(0);
    const flB = respira(1);
    const L = lut();
    const d = img.data;
    const lx0 = 0;
    const ly0 = legY - Math.round(legC.height / 2);
    const lh = legC.height;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const o4 = i * 4;
        const bay = bayer(x, y);
        if (veil > 0 && bay < veil) {
          d[o4] = d[o4 + 1] = d[o4 + 2] = 0;
          d[o4 + 3] = 255;
          continue;
        }
        if (!image) {
          d[o4 + 3] = 0;
          continue;
        }
        let lv = light[i];
        let quente = 0;
        if (luzV > 0) lv += luzV * 0.75;
        if (BRAS) {
          // (a luz dos braseiros, tremendo; sem eles, quase preto)
          const fa = fogoA[i] * fogoK[0] * flA;
          const fb = fogoB[i] * fogoK[1] * flB;
          const c = Math.min(1.2, (fa + fb) * 1.15 + 0.12 * (fogoK[0] + fogoK[1]) * 0.5);
          lv = 0.025 + c + luzV * 0.6;
          quente = Math.min(1, c);
        }
        let rr: number;
        let gg: number;
        let bb: number;
        const o = i * 3;
        const inPanel = x >= panel.x0 && x < panel.x1 && y >= panel.y0 && y < panel.y1;
        // a parede (a alvenaria das salas) e o painel: pedra lisa e clara, com a quina de cima clara e a de baixo escura, e a sombra
        let tone2 = 1;
        let mixK = 0;
        if (inPanel) {
          mixK = 0.72;
          tone2 = y === panel.y0 || x === panel.x0 ? 1.4 : y === panel.y1 - 1 || x === panel.x1 - 1 ? 0.55 : 1.02 + (hash(x >> 2, y >> 2) - 0.5) * 0.05;
        } else if ((y >= panel.y1 && y < panel.y1 + 3 && x > panel.x0 + 1 && x <= panel.x1 + 1) || (x >= panel.x1 && x < panel.x1 + 2 && y > panel.y0 + 1 && y < panel.y1 + 3)) tone2 = 0.42;
        const wr = wall[o] * (1 - mixK) + 0.36 * mixK;
        const wg = wall[o + 1] * (1 - mixK) + 0.34 * mixK;
        const wb = wall[o + 2] * (1 - mixK) + 0.33 * mixK;
        rr = wr * (0.1 + lv * 0.95) * tone2;
        gg = wg * (0.1 + lv * 0.95) * tone2;
        bb = wb * (0.13 + lv * 1.0) * tone2;
        if (BRAS) {
          rr = wr * lv * 1.05 * tone2 * (1 + 0.2 * quente);
          gg = wg * lv * tone2 * (1 + 0.02 * quente);
          bb = wb * lv * tone2 * (1 - 0.22 * quente);
        }
        // o giz (a moldura e o quadro): devolve bem a luz; o risco novo sai claro e esfria em ~1 s
        let k = keepTone[i] > -2 ? keepTone[i] : tone[i];
        if (k > -2 && keepTone[i] === -2 && wipeK > 0 && hash(x * 3 + 1, y * 7 + 5) < wipeK) k = -2;
        if (k === -2 && BRAS) k = bgTone[i];
        if (k > -2) {
          const c = k < 0 ? DUST_RGB : k > 3 ? VELHO_RGB[k - 4] : CHALK_RGB[k];
          // (o giz puxado para o frio da pedra: o branco-amarelado caía, na paleta, ora no verde ora no rosa, e o risco virava confete)
          const l = BRAS ? 0.1 + Math.min(1, lv) * 0.9 : 0.45 + lv * 0.58;
          const age = now - born[i];
          const fresh = age < 0.9 ? 1 - age / 0.9 : 0;
          rr = c[0] * l * 0.97 + fresh * 0.2;
          gg = c[1] * l * 0.97 + fresh * 0.2;
          bb = Math.min(1, c[2] * l * 1.06) + fresh * 0.22;
        }
        // a legenda: giz cheio (sem os buracos de grão, que comiam o traço fino) e claro, com uma borda escura de 1 px em volta, para ler em
        // qualquer pedra (Pedro, 20/12: «os glifos estão bem difíceis de ler»)
        if (y >= ly0 && y < ly0 + lh) {
          const li = (y - ly0) * W + (x - lx0);
          const apaga = wipeK > 0 && hash(x * 3 + 1, y * 7 + 5) < wipeK;
          if (legMask[li] > 128 && !apaga) {
            const h = hash(x * 7 + 3, y * 13 + 1);
            const c = CHALK_RGB[h < 0.5 ? 1 : 2];
            const l = BRAS ? 0.22 + Math.min(1, lv) * 0.85 : 0.55 + lv * 0.5;
            rr = c[0] * l * 0.97;
            gg = c[1] * l * 0.97;
            bb = Math.min(1, c[2] * l * 1.06);
          } else if (legEdge[li] && !apaga) {
            rr *= 0.38;
            gg *= 0.38;
            bb *= 0.42;
          }
        }
        // a paleta, com o pontilhado leve do jogo
        const dz = (bay - 0.47) * 0.035;
        const ri = Math.max(0, Math.min(LUT_N - 1, Math.floor((rr + dz) * LUT_N)));
        const gi = Math.max(0, Math.min(LUT_N - 1, Math.floor((gg + dz) * LUT_N)));
        const bi = Math.max(0, Math.min(LUT_N - 1, Math.floor((bb + dz) * LUT_N)));
        const li = ((bi * LUT_N + gi) * LUT_N + ri) * 3;
        d[o4] = L[li];
        d[o4 + 1] = L[li + 1];
        d[o4 + 2] = L[li + 2];
        d[o4 + 3] = 255;
      }
    if (image) {
      const put = (x: number, y: number, c: number[]) => {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        if (veil > 0 && bayer(x, y) < veil) return;
        const o4 = (y * W + x) * 4;
        d[o4] = c[0];
        d[o4 + 1] = c[1];
        d[o4 + 2] = c[2];
      };
      if (BRAS) for (let k = 0; k < 2; k++) drawBraseiro(put, brasX[k], brasY, fogoK[k], k);
      for (const m of motes) if (m.life / m.max < 0.6 || (Math.round(m.x) + Math.round(m.y)) % 2) put(m.x, m.y, [142, 140, 168]);
      // a ponta do giz: um pontinho branco que treme
      if (run && tipX >= 0 && ft < drawEnd) {
        put(tipX, tipY, [255, 255, 255]);
        if (Math.sin(now * 40) > 0) put(tipX + 1, tipY, [228, 224, 240]);
      }
    }
    g.putImageData(img, 0, 0);
  };

  // o brilho de cada fogo: ondas lentas (1 a 3 por segundo) e pequenas, e às vezes uma lambida
  const respira = (who: number) => {
    const ph = who * 2.7;
    const lamb = Math.pow(Math.max(0, Math.sin(now * 0.83 + ph * 1.3)), 6);
    return 1 + 0.022 * Math.sin(now * 2.1 + ph) + 0.014 * Math.sin(now * 3.3 + ph * 2.1) + 0.03 * lamb;
  };
  // (pedido do Pedro, 20/12) A CHAMA DO JOGO: os mesmos 8 quadros da chama alta dos braseiros e tochas (textures.ts `flameFrames`, 12 × 18,
  // §99), lidos uma vez e ampliados em pixels inteiros; cada braseiro anda no seu passo, a 9 quadros por segundo, como no jogo
  let chamaPx: Uint8ClampedArray[] | null = null;
  const chama = () => {
    if (chamaPx) return chamaPx;
    try {
      chamaPx = flameFrames(FLAME_W, FLAME_H).map((t) => {
        const src = t.image as HTMLCanvasElement;
        return src.getContext('2d')!.getImageData(0, 0, FLAME_W, FLAME_H).data;
      });
    } catch {
      chamaPx = [];
    }
    return chamaPx;
  };
  // o VENTO do fim do prólogo (0..1): a chama se deita para a direita e encolhe, as fagulhas correm
  let vento = 0;
  // o FOGO que sai do braseiro a giz: a brasa na boca da bacia, a chama (nasce pequena e cresce com `k`) e as fagulhas
  const fagulhas: { x: number; y: number; vy: number; vx: number; life: number; k: number }[] = [];
  const drawBraseiro = (put: (x: number, y: number, c: number[]) => void, cx: number, rim: number, k: number, who: number) => {
    const u = Math.max(1, Math.round(H / 95)); // (o «pixel» da chama, para ela ter o mesmo tamanho em toda tela)
    const bw = Math.max(4 * u, brasW - u);
    // a brasa: só quando há fogo (no escuro, o braseiro é giz frio)
    if (k > 0.02)
      for (let x = cx - bw + u; x <= cx + bw - u; x++) {
        const h = hash(x * 5 + who * 17, Math.floor(now * 3));
        const c = h > 0.6 ? [255, 170, 70] : h > 0.25 ? [220, 80, 36] : [120, 34, 26];
        put(x, rim, c);
        if (h > 0.5) put(x, rim - 1, c);
      }
    if (k <= 0.02) return;
    const fr = chama();
    if (!fr.length) return;
    // o tamanho: a chama do jogo ocupa ~1,5 vez a meia boca da bacia; o pixel dela é um número inteiro de pixels da tela
    const p = Math.max(1, Math.round((bw * 1.5) / FLAME_W));
    const kk = Math.min(1, k) * respira(who) * (1 - 0.35 * vento);
    const ws = 0.55 + 0.45 * Math.min(1, k); // (no isqueiro a chama nasce estreita)
    const Wd = Math.max(2, Math.round(FLAME_W * p * ws));
    const Hd = Math.max(2, Math.round(FLAME_H * p * kk));
    const Hf = Hd;
    const src = fr[Math.floor(now * 9 + who * 3.7) % fr.length];
    // (o vento deita a chama: cada linha anda para a direita conforme sobe, com uma ondulação)
    const lean = vento * (0.9 + 0.25 * Math.sin(now * 5 + who));
    const x0 = Math.round(cx - Wd / 2);
    for (let dy = 0; dy < Hd; dy++) {
      const sy = FLAME_H - 1 - Math.min(FLAME_H - 1, Math.floor((dy * FLAME_H) / Hd));
      const sh = Math.round(lean * dy * (0.6 + 0.4 * (dy / Hd)));
      for (let dx = 0; dx < Wd; dx++) {
        const sx = Math.min(FLAME_W - 1, Math.floor((dx * FLAME_W) / Wd));
        const o = (sy * FLAME_W + sx) * 4;
        if (src[o + 3] < 128) continue;
        put(x0 + dx + sh, rim - 1 - dy, [src[o], src[o + 1], src[o + 2]]);
      }
    }
    // as fagulhas: poucas, subindo e apagando
    if (hash(who * 9 + 1, Math.floor(now * 9)) > 0.86 - k * 0.1 && fagulhas.length < 16) fagulhas.push({ x: cx + (r() - 0.5) * Wd * 0.7, y: rim - Hf * 0.6, vy: 10 + r() * 14, vx: 0, life: 0.6 + r() * 0.7, k: who });
    for (const f of fagulhas) if (f.k === who && f.life > 0) put(f.x + Math.sin(f.life * 9) * 1.2, f.y, f.life > 0.35 ? [255, 214, 120] : [210, 96, 40]);
  };
  const fagulhasPasso = (dt: number) => {
    for (let i = fagulhas.length - 1; i >= 0; i--) {
      const f = fagulhas[i];
      f.life -= dt;
      f.y -= f.vy * dt * (1 - 0.5 * vento);
      f.vx += (vento * 70 - f.vx) * Math.min(1, dt * 4);
      f.x += f.vx * dt;
      if (f.life <= 0) fagulhas.splice(i, 1);
    }
  };

  return {
    canvas,
    resize,
    paint,
    // (o prólogo) o quanto cada braseiro está aceso, 0..1
    vento: (v: number) => {
      vento = Math.max(0, Math.min(1, v));
    },
    fogo: (a: number, b: number) => {
      fogoK[0] = Math.max(0, Math.min(1, a));
      fogoK[1] = Math.max(0, Math.min(1, b));
    },
    // as palavras da legenda agora: o meio (fração da tela), a linha de baixo dos glifos e se já foram ditas
    words: () => {
      const last = fi >= frames.length - 1;
      const wiping = !last && ft > drawEnd + espera();
      // (`span`: o lugar que a anotação tem, até a palavra vizinha, em fração da tela)
      return words.map((w, i) => {
        const nb = [words[i - 1]?.cx, words[i + 1]?.cx].filter((v): v is number => v !== undefined).map((v) => Math.abs(v - w.cx));
        const span = nb.length ? Math.min(...nb) : W * 0.3;
        return { id: w.id, x: W ? w.cx / W : 0.5, y: H ? (legY + gs / 2 + 2) / H : 0.85, span: W ? span / W : 0.2, said: !wiping && ft >= w.t0 + WORD_T * 0.8 };
      });
    },
    frame: () => fi,
    // (o prólogo vivo) onde o desenho está na tela: a câmera entra nele e volta
    caixa: () => ({ bx, by, sc }),
    finished: () => finished,
    // (o som do prólogo, DESIGN.md §238; audio.ts `ProGiz`) a ponta do giz agora: riscando um traço (`on`; o levantar curto entre um traço e o
    // seguinte não conta como parar), onde, quantos traços e pontos já começaram, quantos glifos da legenda e onde o último, e a dissolução
    pen: () => {
      let n = 0;
      let dots = 0;
      let lastP: Plan | null = null;
      for (const p of plans) {
        if (p.t0 > ft) break;
        n++;
        if (p.dot) dots++;
        lastP = p;
      }
      const on = ft < drawEnd && !!lastP && !lastP.dot && ft < lastP.t1 + 0.06;
      let leg = 0;
      let legX = 0.5;
      for (const w of words) {
        const k = w.glyphs.length;
        const c = Math.max(0, Math.min(k, Math.ceil(((ft - w.t0) / WORD_T) * k)));
        if (c > 0) legX = W ? w.glyphs[c - 1].x / W : 0.5;
        leg += c;
      }
      const wipe = fi < frames.length - 1 && ft > drawEnd + espera();
      return { f: fi, on, x: W && tipX >= 0 ? tipX / W : 0.5, y: H && tipY >= 0 ? tipY / H : 0.5, n, dots, leg, legX, wipe };
    },
    // pular: termina o desenho de agora; se já estava inteiro, vai para o próximo quadro
    skip: () => {
      if (ft < drawEnd) advanceTo(drawEnd + 0.01);
      else if (fi < frames.length - 1) {
        fi++;
        ft = 0;
        layoutFrame();
      } else finished = true;
    },
    // ir direto a um quadro já riscado (para as capturas)
    jump: (n: number) => {
      const target = Math.max(0, Math.min(frames.length - 1, n));
      fi = 0;
      keepTone.fill(-2);
      layoutFrame();
      advanceTo(drawEnd + 0.01);
      while (fi < target) {
        fi++;
        layoutFrame();
        advanceTo(drawEnd + 0.01);
      }
      now += 5;
    },
    restart: () => {
      fi = 0;
      ft = 0;
      finished = false;
      keepTone.fill(-2);
      motes.length = 0;
      layoutFrame();
    },
  };
}
export type Conto = ReturnType<typeof makeConto>;

// os pedaços de um tracejado: `on` px riscados, `off` px de vão
function dashes(pts: number[][], on: number, off: number): number[][][] {
  const out: number[][][] = [];
  let acc = 0;
  let cur: number[][] = [];
  const period = on + off;
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1];
    const [x1, y1] = pts[k];
    const L = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 0; d < L; d += 0.5) {
      const u = d / (L || 1);
      const ph = (acc + d) % period;
      if (ph < on) cur.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]);
      else if (cur.length) {
        if (cur.length > 1) out.push(cur);
        cur = [];
      }
    }
    acc += L;
  }
  if (cur.length > 1) out.push(cur);
  return out;
}
