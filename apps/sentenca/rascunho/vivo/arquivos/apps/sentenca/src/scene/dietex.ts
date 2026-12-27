// O DADO pintado à mão (DESIGN.md §189): as faces (obsidiana com veios, a borda gasta, o filete de ouro embutido com falhas, o glifo
// TALHADO, os pontos do número CAVADOS na pedra, com sombra), o brilho delas, a troca de face, o rabisco e o ROSTO de cada número (traços de
// ouro embutidos, com sombra). Saiu de textures.ts (as funções de lá, de antes, ficaram sem uso).
import * as THREE from 'three';
import { sketchCanvas, type SketchKind } from './sketch';
import { drawGlyph, drawGlyphPart, glyphSamples } from '../book/font';
import type { GlyphDef } from '../story/lexicon';
import { grauDe, type EyeArt, type Expr } from './dierosto';
export type { Expr } from './dierosto';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type RGB = [number, number, number];
function hex(c: string): RGB {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(c: RGB, k: number): string {
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
}
function canvas(w: number, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}
function toTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}
function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

const BODY = hex('#2a2140'); // a obsidiana: violeta quase preto
const GOLD = hex('#d4ac4e');
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay4 = (x: number, y: number) => (BAY4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// UM PONTO DO NÚMERO, CAVADO na pedra (4 x 4; o do rosto, 3 x 3): a luz vem de cima e da esquerda, então a parede de cima/esquerda do furo
// fica na sombra, o fundo é o mais escuro e a parede de baixo/direita pega luz; a borda de fora, do lado da luz, brilha um pouco (a quina
// gasta). No brilho (glow), só o FUNDO do furo acende, fraco, na cor da face: o número continua a dizer de quem é a face no escuro
const PIT4 = ['SSSs', 'SKKm', 'SKkL', 'smLL'];
const PIT3 = ['SSs', 'SKL', 'sLL'];
function pit(ctx: CanvasRenderingContext2D, x: number, y: number, big: boolean, glow: boolean, col: string) {
  const P = big ? PIT4 : PIT3;
  const C = glow
    ? { S: '#000', s: '#000', K: shade(hex(col), 0.95), k: shade(hex(col), 0.7), m: '#000', L: '#000' }
    : { S: shade(BODY, 0.22), s: shade(BODY, 0.5), K: '#030206', k: shade(BODY, 0.3), m: shade(BODY, 0.75), L: shade(BODY, 1.75) };
  P.forEach((row, j) => [...row].forEach((ch, i) => px(ctx, x + i, y + j, C[ch as keyof typeof C])));
  if (!glow) {
    // a quina do furo do lado da luz
    px(ctx, x - 1, y - 1, shade(BODY, 1.45));
    px(ctx, x, y - 1, shade(BODY, 1.25));
    px(ctx, x - 1, y, shade(BODY, 1.25));
  }
}
// o número de pontos, numa fileira na borda de baixo da face
function pits(ctx: CanvasRenderingContext2D, n: number, glow: boolean, col: string) {
  const w = n * 4 + (n - 1) * 2;
  const x0 = Math.round(32 - w / 2);
  for (let i = 0; i < n; i++) pit(ctx, x0 + i * 6, 50, true, glow, col);
}

// A MARCA de cada face no lugar das gemas (decisão do jogador): o GLIFO do efeito (3 Fogo = ACENDER...), só quando o jogador já viu a palavra; antes disso, uma marca
// apagada. O número são `n` pontos cavados na borda de baixo. `faceMarks` é preenchido pelo motor (diehud.ts) a partir do diário.
export const faceMarks: Record<number, GlyphDef | 'blank'> = {};
function drawFaceMark(ctx: CanvasRenderingContext2D, n: number, accent: string, locked: boolean, glow: boolean) {
  const mark = faceMarks[n] ?? 'blank';
  const col = locked ? '#5a5270' : accent;
  if (mark === 'blank') {
    // marca apagada: um losango riscado de leve na pedra (risco escuro e a borda clara de baixo), quase sumido (a palavra ainda não foi vista)
    for (let k = 0; k < 2; k++) {
      const r = 15 - k * 3;
      for (let t = -r; t <= r; t++) {
        const a = r - Math.abs(t);
        if (glow) {
          px(ctx, 32 + t, 32 - a, '#221d32');
          px(ctx, 32 + t, 32 + a, '#221d32');
        } else {
          px(ctx, 32 + t + 1, 32 - a + 1, shade(BODY, 1.35));
          px(ctx, 32 + t + 1, 32 + a + 1, shade(BODY, 1.35));
          px(ctx, 32 + t, 32 - a, shade(BODY, 0.45));
          px(ctx, 32 + t, 32 + a, shade(BODY, 0.45));
        }
      }
    }
  } else {
    const size = 44;
    if (!glow) {
      // TALHADO: a parede do sulco do lado da luz fica na sombra (em cima/à esquerda), a do outro lado pega luz (embaixo/à direita), e o
      // ouro embutido no fundo, com o brilho dele só na beirada de cima
      for (const [dx, dy] of [[1, 1], [1, 0], [0, 1]]) drawGlyph(ctx, mark, 32 + dx, 32 + dy, size, shade(BODY, 1.9));
      for (const [dx, dy] of [[-1, -1], [-1, 0], [0, -1], [-2, -1], [-1, -2]]) drawGlyph(ctx, mark, 32 + dx, 32 + dy, size, '#07050c');
      drawGlyph(ctx, mark, 32, 32, size, shade(GOLD, 1.05));
    } else drawGlyph(ctx, mark, 32, 32, size, col);
  }
  pits(ctx, n, glow, col);
}

// o desgaste das QUINAS de cada face: o dado é segurado e rola sempre de algum jeito, e cada face gastou diferente (fixo por face)
export function dieFaceCanvas(n: number, accent: string, locked = false, gems = true): HTMLCanvasElement {
  const { c, ctx } = canvas(64);
  const r = rng(40 + n * 7);
  const img = ctx.createImageData(64, 64);
  const K = new Float32Array(64 * 64).fill(1);
  const tint: (RGB | null)[] = new Array(64 * 64).fill(null);
  const mul = (x: number, y: number, k: number) => {
    if (x >= 0 && y >= 0 && x < 64 && y < 64) K[y * 64 + x] *= k;
  };
  // 1) a pedra: quase lisa (grão de 3 %), com duas ou três nuvens largas no corpo do vidro (mais clara, mais escura), de borda pontilhada
  for (let i = 0; i < K.length; i++) K[i] = 0.96 + r() * 0.06;
  for (let k = 0; k < 3; k++) {
    const cx = 8 + r() * 48;
    const cy = 8 + r() * 48;
    const rx = 10 + r() * 14;
    const ry = 8 + r() * 14;
    const kk = k === 0 ? 1.16 : 0.86;
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d < 1 && bay4(x, y) < (1 - d) * 1.3) mul(x, y, kk);
      }
  }
  // 2) os VEIOS: o fluxo do vidro vulcânico, duas linhas finas e claras que atravessam a face tortas, mais fracas nas pontas
  for (let v = 0; v < 2; v++) {
    let x = r() * 64;
    let y = v === 0 ? 0 : r() * 64;
    const dx = 0.6 + r() * 0.5;
    const dy = 0.5 + r() * 0.5;
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const k = 1 + 0.45 * Math.sin(Math.PI * t);
      mul(Math.round(x), Math.round(y), k);
      if (r() < 0.3) mul(Math.round(x) + 1, Math.round(y), 1 + 0.15 * Math.sin(Math.PI * t));
      x += dx + (r() - 0.5) * 0.9;
      y += dy + (r() - 0.5) * 0.9;
    }
  }
  // 3) a BORDA (cai sobre a quina arredondada): a aresta escurece onde a quina vira, mas é RALADA — a obsidiana lascada fica cinza-clara e
  // fosca — mais perto dos cantos, onde o dado bate quando rola; e umas lascas maiores, cada uma com a sombra dentro
  const SCUFF: RGB = [104, 98, 122];
  // onde a aresta foi ralada: poucos trechos, quase sempre perto de um canto (é onde o dado bate quando rola), cada um do seu tamanho
  const spots: { side: number; a: number; b: number }[] = [];
  for (let k = 0; k < 5; k++) {
    const toCorner = r() < 0.7;
    const len = 4 + Math.floor(r() * 9);
    const a0 = toCorner ? (r() < 0.5 ? Math.floor(r() * 5) : 63 - len - Math.floor(r() * 5)) : 10 + Math.floor(r() * 40);
    spots.push({ side: Math.floor(r() * 4), a: a0, b: a0 + len });
  }
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const e = Math.min(x, y, 63 - x, 63 - y);
      if (e > 3) continue;
      mul(x, y, [0.62, 0.74, 0.86, 0.94][e]);
      if (e > 1) continue;
      const side = e === y ? 0 : e === 63 - y ? 1 : e === x ? 2 : 3;
      const t = side < 2 ? x : y;
      const sp = spots.find((q) => q.side === side && t >= q.a && t <= q.b);
      if (sp && r() < (e === 0 ? 0.85 : 0.45)) tint[y * 64 + x] = SCUFF;
    }
  for (let k = 0; k < 3; k++) {
    // uma lasca: um meio-disco claro tirado da aresta, com a sombra no fundo dele
    const side = Math.floor(r() * 4);
    const t = 6 + Math.floor(r() * 52);
    const rad = 1 + Math.floor(r() * 2);
    for (let a = -rad; a <= rad; a++)
      for (let b = 0; b <= rad; b++) {
        if (a * a + b * b > rad * rad + 1) continue;
        const [x, y] = side === 0 ? [t + a, b] : side === 1 ? [t + a, 63 - b] : side === 2 ? [b, t + a] : [63 - b, t + a];
        tint[y * 64 + x] = b === rad || Math.abs(a) === rad ? [62, 56, 78] : [108, 102, 126];
      }
  }
  for (let i = 0, j = 0; i < K.length; i++, j += 4) {
    const t = tint[i];
    const base = t ?? BODY;
    const k = t ? 0.85 + 0.25 * K[i] : K[i];
    img.data[j] = Math.min(255, base[0] * k);
    img.data[j + 1] = Math.min(255, base[1] * k);
    img.data[j + 2] = Math.min(255, base[2] * k);
    img.data[j + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // 4) o FILETE de ouro, um só, EMBUTIDO num sulco a 6 px da borda: o sulco escuro do lado de dentro, o ouro claro em cima/à esquerda e mais
  // escuro embaixo/à direita, e FALHAS onde o ouro caiu (fica o sulco vazio). Nos cantos de dentro, um cravo de ouro em losango
  const L = 6;
  const H = 57;
  const gaps: [number, number, number][] = []; // (lado, de, até)
  for (let k = 0; k < 3; k++) {
    const a = 12 + Math.floor(r() * 36);
    gaps.push([Math.floor(r() * 4), a, a + 2 + Math.floor(r() * 4)]);
  }
  const gap = (side: number, t: number) => gaps.some(([s0, a, b]) => s0 === side && t >= a && t <= b);
  for (let t = L; t <= H; t++) {
    const sides: [number, number, number, number][] = [
      [0, t, L, 1.3], // em cima
      [1, t, H, 0.68], // embaixo
      [2, L, t, 1.12], // à esquerda
      [3, H, t, 0.74], // à direita
    ];
    for (const [side, x, y, k] of sides) {
      const empty = gap(side, t);
      px(ctx, x, y, empty ? shade(BODY, 0.22) : shade(GOLD, k + (r() < 0.08 ? -0.2 : 0)));
      // o sulco: a linha escura logo para dentro do ouro
      const ix = side === 2 ? x + 1 : side === 3 ? x - 1 : x;
      const iy = side === 0 ? y + 1 : side === 1 ? y - 1 : y;
      if (t > L && t < H) px(ctx, ix, iy, shade(BODY, 0.4));
    }
  }
  for (const [cx, cy] of [[L, L], [H, L], [L, H], [H, H]]) {
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d <= 2) px(ctx, cx + dx, cy + dy, shade(GOLD, d === 0 ? 1.5 : dx + dy < 0 ? 1.25 : 0.62));
      }
  }
  if (gems) drawFaceMark(ctx, n, accent, locked, false);
  return c;
}

export function dieGlowCanvas(n: number, accent: string, locked = false, gems = true): HTMLCanvasElement {
  const { c, ctx } = canvas(64);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 64, 64);
  if (gems) drawFaceMark(ctx, n, accent, locked, true);
  return c;
}

// ── a TROCA DE FACE (DESIGN.md §147): variantes do brilho (emissiveMap) da face escolhida, feitas uma vez por glifo e trocadas durante o
// efeito (nada de redesenhar textura no quadro). 'fire' k/(n-1): o FOGO corre pelo sulco do glifo na ordem da escrita (as cores da luz dos
// glifos da parede), com a parte ainda apagada em brasa escura e duas ou três fagulhas na frente do fogo; 'dull': o glifo em ferro pesado e
// fosco (o Peso). Os pontinhos do número continuam como no brilho normal (drawFaceMark).
export function dieFlashTextures(n: number, accent: string, g: GlyphDef, mode: 'fire' | 'dull', frames = 1): THREE.CanvasTexture[] {
  const out: THREE.CanvasTexture[] = [];
  const pts = mode === 'fire' ? glyphSamples(g, 32, 32, 44, 4) : [];
  for (let k = 0; k < frames; k++) {
    const { c, ctx } = canvas(64);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 64, 64);
    if (mode === 'dull') {
      drawGlyphPart(ctx, g, 32, 32, 44, '#45423f', 1, 1);
      drawGlyph(ctx, g, 32, 32, 44, '#e2dccf');
    } else {
      const f = frames > 1 ? k / (frames - 1) : 1;
      drawGlyph(ctx, g, 32, 32, 44, '#3a160a'); // a brasa: o sulco ainda apagado
      drawGlyphPart(ctx, g, 32, 32, 44, '#a83c12', f, 2);
      drawGlyphPart(ctx, g, 32, 32, 44, '#ff9a3d', f, 1);
      drawGlyphPart(ctx, g, 32, 32, 44, '#fff2c8', f, 0);
      // a frente do fogo (o ponto mais claro) e as fagulhas logo atrás dela, subindo um pouco
      if (f > 0 && f < 1 && pts.length) {
        let head = pts[0];
        for (const p of pts) if (p.u <= f) head = p;
        px(ctx, Math.round(head.x) - 1, Math.round(head.y) - 1, '#ffffff', 3, 3);
        for (let j = 0; j < 3; j++) {
          const q = pts[Math.max(0, pts.indexOf(head) - 1 - j * 2)];
          px(ctx, Math.round(q.x + ((j * 5 + k * 3) % 5) - 2), Math.round(q.y - 3 - ((k + j * 2) % 4)), j === 0 ? '#ffd36b' : '#ff8a3d');
        }
      }
    }
    pits(ctx, n, true, accent);
    out.push(toTexture(c));
  }
  return out;
}

// ── mistura pontilhada (padrão de Bayer, no clima do dithering do jogo) entre duas versões de uma face do dado ──
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
function ditherBlend(baseFace: HTMLCanvasElement, otherFace: HTMLCanvasElement, baseGlow: HTMLCanvasElement, otherGlow: HTMLCanvasElement) {
  const pix = (c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, 64, 64).data;
  const bF = pix(baseFace);
  let oF = pix(otherFace);
  const bG = pix(baseGlow);
  let oG = pix(otherGlow);
  let curP = 0;
  const mk = () => {
    const { c, ctx } = canvas(64);
    return { c, ctx, img: ctx.createImageData(64, 64), tex: toTexture(c) };
  };
  const face = mk();
  const glow = mk();
  const compose = (o: ReturnType<typeof mk>, a: Uint8ClampedArray, b: Uint8ClampedArray, p: number) => {
    const d = o.img.data;
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const i = (y * 64 + x) * 4;
        const src = p * 64 > BAYER[(y & 7) * 8 + (x & 7)] ? b : a;
        d[i] = src[i];
        d[i + 1] = src[i + 1];
        d[i + 2] = src[i + 2];
        d[i + 3] = 255;
      }
    }
    o.ctx.putImageData(o.img, 0, 0);
    o.tex.needsUpdate = true;
  };
  // `set(p)`: p de 0 (face normal) a 1 (a outra versão)
  const set = (p: number) => {
    curP = p;
    compose(face, bF, oF, p);
    compose(glow, bG, oG, p);
  };
  // troca a "outra" versão (o rosto olhando para outro lado) e recompõe com o mesmo p
  const setOther = (of: HTMLCanvasElement, og: HTMLCanvasElement) => {
    oF = pix(of);
    oG = pix(og);
    set(curP);
  };
  set(0);
  return { map: face.tex, glow: glow.tex, set, setOther, dispose: () => { face.tex.dispose(); glow.tex.dispose(); } };
}

// A face do dado mostrando o rabisco de uma palavra: o dado "traduz" o glifo que o jogador olha.
function sketchInset(base: HTMLCanvasElement, kind: SketchKind, glow: boolean) {
  const g = base.getContext('2d')!;
  g.fillStyle = glow ? '#000' : '#17111f';
  g.fillRect(12, 12, 40, 40); // dentro do segundo filete de ouro
  g.imageSmoothingEnabled = false;
  g.drawImage(sketchCanvas(kind, 8, 40), 12, 12);
  return base;
}
export function dieSketchBlend(n: number, accent: string, locked: boolean, kind: SketchKind) {
  return ditherBlend(dieFaceCanvas(n, accent, locked), sketchInset(dieFaceCanvas(n, accent, locked), kind, false), dieGlowCanvas(n, accent, locked), sketchInset(dieGlowCanvas(n, accent, locked), kind, true));
}

// ── O ROSTO de cada número, feito de TRAÇOS (decisão do jogador: parecido com os glifos da língua) ─────────────────────────────────────
// O dado é vivo: a face virada para o JOGADOR (a de baixo, que ele vê de frente) vira um rosto sério e abstrato, desenhado como um glifo: olhos (pontos
// que brilham na cor da face), uma testa (sobrancelhas), um nariz e uma boca, tudo em linhas finas de ouro. O número aparece como `n` pontinhos na testa.
// A EXPRESSÃO (§190; antes, §23/§51, era sempre neutra) é a mesma em todos os números: mudam só a cor dos olhos e os pontinhos. As caras
// pintadas à mão estão em dierosto.ts; o neutro é o desenho de sempre, aqui embaixo.
export interface RostoLook {
  expr?: Expr; // a expressão, no grau forte, no rosto inteiro (padrão: neutro)
  // cada peça na sua cara e no seu grau (§190, «vivo»): 'cara:grau' (grau 0 = neutro, 1 = leve, 2 = forte); passa na frente de `expr`
  pb?: string; // sobrancelhas
  pe?: string; // olhos
  pm?: string; // boca
  ex: number; // deslocamento dos olhos (px da face): -4..4
  ey: number; // -3..3 (+ = para baixo)
  by: number; // sobrancelhas: -3..3 (+ = para baixo)
  closed: boolean; // olhos fechados (piscar, cochilo)
  // o rosto vivo (no neutro a boca é sempre reta; as outras caras trazem a boca delas e só abrem e deslizam)
  mo?: number; // abertura da boca em px: 0..4 (fenda reta)
  mx?: number; // a boca desliza para o lado: -2..2 px
  mw?: number; // largura: -3 (apertada) .. 1 (relaxada) px de cada lado
  sq?: number; // pálpebra de cima descendo: 0..3 px
  nose?: boolean; // narinas abertas
  bl?: number; // cada sobrancelha sobe (+) ou desce por conta própria: -2..2 px (sempre RETA: só sobe e desce, nunca inclina)
  br?: number;
  sd?: number; // olhar de canto: as íris vão ao canto (-4..4 px) sem o rosto acompanhar
  ir?: number; // a íris se fecha (luz forte): -1..0 px no raio
}
const NO_LOOK: RostoLook = { ex: 0, ey: 0, by: 0, closed: false };
function tracos(ctx: CanvasRenderingContext2D, n: number, glow: boolean, accent: string, look: RostoLook = NO_LOOK) {
  // o número: n pontos CAVADOS na testa (como os da face), pequenos
  {
    const w = n * 3 + (n - 1) * 2;
    const x0 = Math.round(32 - w / 2);
    for (let i = 0; i < n; i++) pit(ctx, x0 + i * 5, 9, false, glow, accent);
  }
  // Os traços são OURO EMBUTIDO na pedra: primeiro a sombra de cada traço (1 px para baixo e para a direita, a luz vem de cima e da
  // esquerda), depois o ouro. No brilho não há sombra
  if (!glow) tracosPass(ctx, n, glow, accent, look, true);
  tracosPass(ctx, n, glow, accent, look, false);
}
function tracosPass(ctx: CanvasRenderingContext2D, n: number, glow: boolean, accent: string, look: RostoLook, shadow: boolean) {
  void n;
  const gold = glow ? '#d09a34' : '#f0c868';
  const dark = glow ? '#000' : '#0a0710';
  const SH = '#07050b';
  const base = hex(accent);
  const eyeC = glow ? shade(base, 1.7) : shade(base, 1.25);
  // na passada da sombra tudo sai deslocado e escuro, menos o que já é escuro (a pupila, o vão da boca)
  const put = (x: number, y: number, color: string, w = 1, h = 1) => {
    if (shadow) {
      if (color === dark || color === '#05030a' || color === '#000') return;
      px(ctx, x + 1, y + 1, SH, w, h);
    } else px(ctx, x, y, color, w, h);
  };
  const px1 = (x: number, y: number, color = gold) => put(Math.round(x), Math.round(y), color);
  const seg = (x0: number, y0: number, x1: number, y1: number, th = 1, color = gold) => {
    const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= st; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / st);
      const y = Math.round(y0 + ((y1 - y0) * i) / st);
      put(x, y, color, 1, th);
    }
  };
  const poly = (pts: number[][], ox: number, oy: number, th = 1, color = gold) => {
    for (let i = 1; i < pts.length; i++) seg(ox + pts[i - 1][0], oy + pts[i - 1][1], ox + pts[i][0], oy + pts[i][1], th, color);
  };
  const fx = Math.round(look.ex * 0.55); // o nariz, a boca e as pálpebras acompanham o olhar menos que as íris (o rosto "vira")
  const fy = Math.round(look.ey * 0.55);
  // OLHO: pálpebras em amêndoa (traços de ouro, presas ao rosto) e, dentro, a íris-losango da cor da face, com pupila; a íris se move dentro das pálpebras
  const EYE_UP = [[-8, 0], [-6, -3], [-3, -5], [3, -5], [6, -3], [8, 0]];
  const EYE_DN = [[-8, 0], [-6, 2], [-3, 4], [3, 4], [6, 2], [8, 0]];
  const EYE_SHUT = [[-8, -1], [-6, 1], [-3, 2], [3, 2], [6, 1], [8, -1]]; // a pálpebra fechada cai em curva (o olho dorme, não sorri)
  // o olho FECHADO é o mesmo em todas as caras (é por ele que uma cara vira outra: §190)
  const shut = (lx: number, ly: number) => {
    poly(EYE_SHUT, lx, ly, 1);
    poly([[-3, 1], [3, 1]], lx, ly, 1); // (a pálpebra pesada: dois traços no meio)
    const lash = shade(hex('#f0c868'), glow ? 0.35 : 0.6);
    for (const [x, y] of [[-5, 3], [0, 4], [5, 3]]) px1(lx + x, ly + y, lash); // três cílios
  };
  // nariz e maçãs do rosto: iguais em todas as caras
  const nariz = () => {
    // nariz: a ponte desce do meio das sobrancelhas; a base com as narinas
    seg(32 + fx, 21 + fy, 32 + fx, 40 + fy);
    seg(30 + fx, 41 + fy, 34 + fx, 41 + fy);
    if (look.nose) {
      // fungada: as narinas abrem um pixel para fora e sobem
      px1(28 + fx, 41 + fy);
      px1(36 + fx, 41 + fy);
      px1(28 + fx, 42 + fy);
      px1(36 + fx, 42 + fy);
    } else {
      px1(29 + fx, 42 + fy);
      px1(35 + fx, 42 + fy);
    }
    // marcas nas maçãs do rosto (dois pontos, como uma inscrição)
    for (const x of [12, 52]) {
      px1(x + fx, 37 + fy, faint);
      px1(x + fx, 40 + fy, faint);
    }
  };
  const faint = shade(hex('#f0c868'), glow ? 0.45 : 0.75);
  // CADA PEÇA com a sua cara e o seu grau (§190, «vivo»): é assim que a transição tem passos no meio (as sobrancelhas já na cara nova, a
  // boca ainda na velha). `expr` sozinho = o rosto inteiro no grau forte (a abertura); a peça sem desenho no grau é a neutra
  const legacy = look.expr && look.expr !== 'neutro' ? grauDe(look.expr, 2) : null;
  const pick = (s: string | undefined) => {
    if (s === undefined) return legacy;
    const k = s.indexOf(':');
    return grauDe(s.slice(0, k) as Expr, +s.slice(k + 1));
  };
  const GB = pick(look.pb)?.brows;
  const GE = pick(look.pe)?.eyes;
  const GM = pick(look.pm)?.mouth;
  const sqN = Math.max(0, Math.min(3, Math.round(look.sq ?? 0)));
  const sideOf = (A: EyeArt | undefined) => (Math.abs(look.ex) < 2 ? (A?.side ?? 0) : 0); // (olhando firme para um lado, o olhar de lado da cara cede)

  // ── OLHOS ──
  // o neutro (o desenho de sempre), com a íris deslocada pelo grau leve de algumas caras
  const eye = (cx: number, cy: number, A: EyeArt | undefined) => {
    const lx = cx + fx;
    const ly = cy + fy;
    if (look.closed) {
      shut(lx, ly);
      return;
    }
    // a pálpebra de cima desce sq px (só no meio; as pontas ficam presas no canto do olho)
    const up = EYE_UP.map(([x, y]) => [x, y < 0 ? Math.min(-1, y + Math.round(sqN * 1.5 * (1 - Math.abs(x) / 10))) : y]);
    poly(up, lx, ly);
    poly(up.slice(1, 5).map(([x, y]) => [x, y - 1]), lx, ly); // a pálpebra de cima é um traço mais grosso no meio (o peso do olhar)
    poly(EYE_DN.slice(1, 5), lx, ly); // a de baixo, fina e aberta nas pontas (o olho não é um contorno fechado)
    const lidAt = (x: number) => {
      // altura da pálpebra de cima nesta coluna (interpolada)
      for (let k = 1; k < up.length; k++) {
        const [x0, y0] = up[k - 1];
        const [x1, y1] = up[k];
        if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
      }
      return 0;
    };
    const ix = lx + Math.max(-4, Math.min(4, look.ex - fx * 0.5 + Math.sign(look.ex) * 1 + Math.round(look.sd ?? 0) + sideOf(A)));
    const iy = ly + Math.max(-1, Math.min(1, look.ey - fy + (A?.iy ?? 0)));
    const r = 3 + Math.max(-1, Math.min(0, Math.round(look.ir ?? 0) + (A?.ir ?? 0)));
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = Math.abs(x) + Math.abs(y);
        if (d <= r && iy + y - ly > lidAt(ix + x - lx)) px1(ix + x, iy + y, d === r ? eyeC : glow ? '#ffffff' : shade(base, 1.7));
      }
    if (!glow && iy - ly > lidAt(ix - lx)) px1(ix, iy, dark); // pupila
    if (iy - 1 - ly > lidAt(ix - 1 - lx)) px1(ix - 1, iy - 1, glow ? '#ffffff' : '#fff4d8'); // brilho
  };
  // o olho PINTADO de uma cara (dierosto.ts)
  const eyeA = (cx: number, cy: number, rows: string[], A: EyeArt) => {
    const lx = cx + fx;
    const ly = cy + fy;
    if (look.closed) {
      shut(lx, ly);
      return;
    }
    // as pálpebras, coluna a coluna: onde a de cima termina (embaixo) e onde a de baixo começa (em cima)
    const upB = new Map<number, number>();
    const lowT = new Map<number, number>();
    rows.forEach((r, j) =>
      [...r].forEach((c, i) => {
        const u = i - 9;
        const v = j - 8;
        if (c === 'U') upB.set(u, Math.max(upB.get(u) ?? -99, v));
        if (c === 'L') lowT.set(u, Math.min(lowT.get(u) ?? 99, v));
      }),
    );
    // o sono e o meio piscar: a pálpebra de cima desce no meio (as pontas presas no canto), deixando sempre duas linhas de olho aberto
    // (o olho que sorri já é estreito: sem isso a íris sumia)
    const drop = (u: number, v: number) => (v < 0 ? Math.max(0, Math.min(Math.round(sqN * 1.5 * (1 - Math.abs(u) / 10)), (lowT.get(u) ?? 4) - 3 - (upB.get(u) ?? v))) : 0);
    rows.forEach((r, j) =>
      [...r].forEach((c, i) => {
        const u = i - 9;
        const v = j - 8;
        if (c === 'U') px1(lx + u, ly + v + drop(u, v));
        else if (c === 'L') px1(lx + u, ly + v);
      }),
    );
    const top = (u: number) => (upB.has(u) ? upB.get(u)! + drop(u, -1) : 99);
    const bot = (u: number) => lowT.get(u) ?? 5;
    const seen = (u: number, v: number) => v > top(u) && v < bot(u);
    const ix = lx + Math.max(-4, Math.min(4, look.ex - fx * 0.5 + Math.sign(look.ex) * 1 + Math.round(look.sd ?? 0) + sideOf(A)));
    const iy = ly + Math.max(-2, Math.min(2, look.ey - fy + (A.iy ?? 0)));
    const r = 3 + Math.max(-1, Math.min(0, Math.round(look.ir ?? 0) + (A.ir ?? 0)));
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = Math.abs(x) + Math.abs(y);
        if (d <= r && seen(ix + x - lx, iy + y - ly)) px1(ix + x, iy + y, d === r ? eyeC : glow ? '#ffffff' : shade(base, 1.7));
      }
    if (!glow && seen(ix - lx, iy - ly)) px1(ix, iy, dark); // pupila
    if (seen(ix - 1 - lx, iy - 1 - ly)) px1(ix - 1, iy - 1, glow ? '#ffffff' : '#fff4d8'); // brilho
  };
  if (GE?.L && GE.R) {
    eyeA(20, 29, GE.L, GE);
    eyeA(44, 29, GE.R, GE);
  } else {
    eye(20, 29, GE);
    eye(44, 29, GE);
  }

  // ── SOBRANCELHAS ──
  if (GB) {
    // pintadas: sobem e descem no máximo um pixel com o rosto vivo, e nunca encostam nos pontinhos da testa (y 9 a 11)
    const brow = (rows: string[], ox: number, off: number) => {
      const top = rows.findIndex((r) => r.includes('#'));
      const o = Math.max(13 - 10 - top, Math.max(-1, Math.min(1, off)));
      rows.forEach((r, j) => [...r].forEach((c, i) => c === '#' && px1(ox + i + fx, 10 + j + o)));
    };
    brow(GB.L, 10, look.by - Math.round(look.bl ?? 0));
    brow(GB.R, 37, look.by - Math.round(look.br ?? 0));
  } else {
    // as de sempre: um arco leve, com um risquinho na ponta de dentro (como a serifa de um glifo)
    const byL = look.by - Math.max(-2, Math.min(2, Math.round(look.bl ?? 0)));
    const byR = look.by - Math.max(-2, Math.min(2, Math.round(look.br ?? 0)));
    poly([[0, 3], [3, 1], [6, 0], [15, 0]], 11 + fx, 16 + byL);
    seg(20 + fx, 17 + byL, 25 + fx, 17 + byL); // (a ponta de dentro, mais grossa: o pincel apoiou ali)
    px1(26 + fx, 17 + byL);
    poly([[0, 0], [4, 0]], 38 + fx, 16 + byR);
    poly([[6, 0], [9, 0], [12, 1], [15, 3]], 38 + fx, 16 + byR); // (uma LASCA no ouro da sobrancelha direita, a mesma em todos os rostos: o dado é velho)
    seg(39 + fx, 17 + byR, 43 + fx, 17 + byR);
    px1(38 + fx, 17 + byR);
  }
  nariz();

  // ── BOCA ──
  if (!GM) {
    // a de sempre: RETA com as pontas marcadas, e o queixo. Ela mexe (abre como fenda, aperta, desliza para o lado), mas as linhas ficam retas
    const mo = Math.max(0, Math.min(4, Math.round(look.mo ?? 0)));
    const mx = fx + Math.max(-2, Math.min(2, Math.round(look.mx ?? 0)));
    const mw = Math.max(-3, Math.min(1, Math.round(look.mw ?? 0))) - (mo >= 3 ? 1 : 0); // aberta demais, ela estreita um pouco
    const a = 24 - mw + mx;
    const b = 40 + mw + mx;
    const top = 50 + fy - (mo >= 2 ? 1 : 0); // o lábio de cima sobe um pouco quando a boca abre bem
    const bot = top + mo + (mo > 0 ? 1 : 0); // sempre uma fresta escura entre os lábios
    seg(a, top, b, top);
    if (mo > 0) {
      // o vão da boca (escuro) e o lábio de baixo
      for (let y = top + 1; y < bot; y++) seg(a + 1, y, b - 1, y, 1, glow ? '#000' : '#05030a');
      seg(a + 1, bot, b - 1, bot);
      seg(a, top, a, bot);
      seg(b, top, b, bot);
    } else {
      px1(a - 1, top + 1);
      px1(b + 1, top + 1);
    }
    seg(30 + mx, 54 + fy + Math.max(0, mo - 2), 34 + mx, 54 + fy + Math.max(0, mo - 2), 1, faint); // o queixo desce com a boca bem aberta
    return;
  }
  // a boca pintada de uma cara: desliza com o rosto vivo; falando, ela abre (o lábio de baixo desce e o vão escuro aparece; a boca que já é
  // aberta estica para baixo)
  const mo = Math.max(0, Math.min(2, Math.round((look.mo ?? 0) * 0.6)));
  const ox = 20 + fx + Math.max(-2, Math.min(2, Math.round(look.mx ?? 0)));
  const oy = 45 + fy;
  const M = GM;
  const W = M[0].length;
  const col = (i: number) => M.map((r) => r[i]);
  const hasO = (i: number) => i >= 0 && i < W && col(i).includes('o');
  const golds: number[] = [];
  for (let i = 0; i < W; i++) if (col(i).includes('#')) golds.push(i);
  const g0 = golds[0];
  const g1 = golds[golds.length - 1];
  const vao = glow ? '#000' : '#05030a';
  for (let i = 0; i < W; i++) {
    const c = col(i);
    let last = -1;
    c.forEach((ch, j) => {
      if (ch === '#' || ch === 'o') last = j;
    });
    c.forEach((ch, j) => {
      const x = ox + i;
      const y = oy + j;
      if (ch === 'q') px1(x, y + Math.max(0, mo - 1), faint);
      else if (ch === 'o') px1(x, y, vao);
      else if (ch === '#') {
        if (mo > 0 && j === last && hasO(i)) {
          // a boca aberta (o susto): o fundo desce e o vão cresce
          for (let k = 0; k < mo; k++) px1(x, y + k, vao);
          px1(x, y + mo);
        } else if (mo > 0 && j === last && (hasO(i - 1) || hasO(i + 1))) {
          for (let k = 0; k <= mo; k++) px1(x, y + k); // a parede do lado acompanha
        } else if (mo > 0 && j === last && i !== g0 && i !== g1 && !c.includes('o')) {
          // a boca fechada abre: o vão escuro embaixo do lábio de cima, e o lábio de baixo seguindo a mesma curva
          px1(x, y);
          for (let k = 1; k <= mo; k++) px1(x, y + k, vao);
          px1(x, y + mo + 1);
        } else px1(x, y);
      }
    });
  }
}

// gira o conteúdo de uma face em múltiplos de 90° (sentido horário): as faces laterais do dado podem aparecer deitadas na tela, e o rosto precisa ficar de pé
function turned(c: HTMLCanvasElement, turn: number): HTMLCanvasElement {
  const t = ((turn % 4) + 4) % 4;
  if (t === 0) return c;
  const { c: o, ctx } = canvas(64);
  ctx.translate(32, 32);
  ctx.rotate((t * Math.PI) / 2);
  ctx.drawImage(c, -32, -32);
  return o;
}
// a face SEM as gemas, guardada: ela é a mesma sempre (o desenho é sorteado com semente fixa), e refazê-la a cada piscar de olho era o que
// mais pesava nas contas do jogo a cada quadro (DESIGN.md §106)
const rostoBases = new Map<string, { face: HTMLCanvasElement; glow: HTMLCanvasElement }>();
function rostoBase(n: number, accent: string, locked: boolean) {
  const k = `${n}|${accent}|${locked}`;
  let b = rostoBases.get(k);
  if (!b) {
    b = { face: dieFaceCanvas(n, accent, locked, false), glow: dieGlowCanvas(n, accent, locked, false) };
    rostoBases.set(k, b);
  }
  const face = canvas(64);
  face.ctx.drawImage(b.face, 0, 0);
  const glow = canvas(64);
  glow.ctx.drawImage(b.glow, 0, 0);
  return { face: face.c, glow: glow.c };
}
export function dieRostoCanvas(n: number, accent: string, locked: boolean, turn = 0, look: RostoLook = NO_LOOK) {
  // a face SEM as gemas (o rosto as substitui): obsidiana, filete dourado e rebites; o número fica nos pontinhos da testa
  const { face, glow } = rostoBase(n, accent, locked);
  const col = locked ? '#5a5270' : accent;
  tracos(face.getContext('2d')!, n, false, col, look);
  tracos(glow.getContext('2d')!, n, true, col, look);
  return { face: turned(face, turn), glow: turned(glow, turn) };
}
// mistura da face normal (gemas) com o rosto: `set(p)` de 0 a 1. `turn`: giros de 90° para o rosto ficar de pé na tela (a face base gira junto)
export function dieRostoBlend(n: number, accent: string, locked: boolean, turn = 0) {
  const r = dieRostoCanvas(n, accent, locked, turn);
  const b = ditherBlend(turned(dieFaceCanvas(n, accent, locked), turn), r.face, turned(dieGlowCanvas(n, accent, locked), turn), r.glow);
  // o rosto olhando para outro lado (olhos e sobrancelhas mexem)
  const setLook = (look: RostoLook) => {
    const o = dieRostoCanvas(n, accent, locked, turn, look);
    b.setOther(o.face, o.glow);
  };
  return { ...b, setLook };
}

export function dieFaceTexture(n: number, accent: string, locked: boolean) {
  return toTexture(dieFaceCanvas(n, accent, locked));
}

export function dieGlowTexture(n: number, accent: string, locked: boolean) {
  return toTexture(dieGlowCanvas(n, accent, locked));
}

