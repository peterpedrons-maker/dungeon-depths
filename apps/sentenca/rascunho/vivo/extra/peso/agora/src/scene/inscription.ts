// Inscrições dos Contáveis nas paredes: sulco talhado na pedra, preenchido de cal branca e gasto
// pelo tempo (ver DESIGN.md §8). Cada palavra é um painel próprio, o que permite escrevê-las uma a uma
// (cena do Escrivão) e acendê-las aos poucos conforme o jogador aprende a ler.
// Quando o jogador olha pra uma inscrição por um instante, os símbolos vão pro diário como "avistados".

import * as THREE from 'three';
import { drawGlyph } from '../book/font';
import { glyphsOf } from '../story/lexicon';

import { CELL, GLYPH_SIZE, PAD } from './glyphcell';
import { makeWordGlow, type WordGlow } from './firefx';
import { crispGlyphMips } from './glyphtex';
export { CELL, GLYPH_SIZE, PAD };
const CAL = '#f1ebd9';
const SULCO = '#15110f';

export interface InscribeOpts {
  words: (string | null)[]; // ids do léxico; null = lacuna lisa onde o jogador escreve com o giz
  x: number;
  y: number;
  z: number;
  nx: number; // para onde a parede "olha" (de onde se lê)
  nz: number;
  size?: number; // altura de um símbolo, em metros
  age?: number; // 0 = nítida, 1 = muito gasta
  seed?: number;
  hidden?: boolean; // começa invisível (será escrita por uma cena)
  frame?: boolean; // moldura talhada em volta de cada símbolo (rótulo de pedestal)
  plaque?: boolean; // moldura talhada em volta da FRASE inteira (tablete confirmado)
  chalk?: boolean; // escrita A GIZ, à mão (os títulos dos autos, a acusação do altar): sem sulco, sem cal e sem brilho; branco frio e falhado
  longe?: number; // a grossura do traço (2 a 4; o comum é 2,5): (com `chalk`, cap. 5) giz para se ler a 30 m: o traço firme (as passadas quase no mesmo lugar, para os pontos e os anéis não se fecharem) e quase sem falhas
  lead?: boolean; // ornamento de ABERTURA: um losango talhado antes da 1ª palavra (marca onde a frase começa; não é palavra)
  vao?: number; // o espaço entre as palavras, em símbolos (0,55 por omissão)
  raso?: boolean; // (cenógrafo, §246) TALHADO RASO, à mão, sem cal: o risco de quem não era pedreiro (o boato riscado na pedra). Sulco fino, o traço na cor da pedra raspada, falhado
}

export interface InscriptionPanel {
  id: string | null; // null = lacuna
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  fire?: number; // 0..1: a palavra foi acesa pelo Fogo (o fogo corre pelos sulcos e chamas dançam nela; valores parciais = brilho parcial)
  wf?: WordGlow; // a luz desta palavra (criada na 1ª vez que ela acende; firefx.ts)
}

export interface Inscription {
  words: string[]; // só as palavras de verdade (sem lacunas)
  center: THREE.Vector3; // coordenadas locais da sala
  normal: THREE.Vector3;
  panels: InscriptionPanel[];
  read: boolean; // já foi lida (foi pro diário)
  seeT: number; // tempo seguido olhando pra ela
  hidden: boolean; // ainda não foi escrita
  chalk?: boolean; // escrita A GIZ (os boatos da Galeria), não talhada: a cópia do caderno diz isso (DESIGN.md §101)
  autos?: boolean; // o TÍTULO DOS AUTOS de uma sala (story/autos.ts): lido, vai para o mapa do caderno, pequeno dentro da sala
  gap?: THREE.Mesh; // a lacuna (superfície de giz), se houver
  setReveal(i: number, v: number): void; // v 0..1 do painel i
  extras: THREE.MeshLambertMaterial[]; // molduras (acompanham o brilho)
  setGlow(v: number): void; // brilho da cal (cresce conforme o jogador aprende)
  burnable?: boolean; // frase ACENDÍVEL: quem cuida da cor e do brilho das palavras é o fogo dela (scene/burnline.ts), não o brilho da cal
  reveal(): void; // mostra tudo
}

// A TROCA DE DUAS PALAVRAS (a face 4, EM VEZ DE, nas casas de palavra; docs/cap4/puzzles.md §3.10, DESIGN.md §243): a palavra do painel `i` de `a`
// e a do painel `j` de `b` trocam de lugar. Vai a palavra talhada inteira (a textura, com o desgaste dela); cada lugar fica com o tamanho dele (o
// painel muda de largura se as palavras tiverem um número diferente de símbolos). O `id` dos painéis e as `words` das duas inscrições mudam junto:
// a leitura (o caderno, a cópia, o diário) relê a frase como ela está agora. Não serve para lacuna nem para escrita a giz (o giz não é casa).
export function trocaPalavras(a: Inscription, i: number, b: Inscription, j: number) {
  const pa = a.panels[i];
  const pb = b.panels[j];
  if (!pa?.id || !pb?.id || (a === b && i === j)) return;
  const ta = pa.mat.map;
  const tb = pb.mat.map;
  const largura = (p: InscriptionPanel, t: THREE.Texture | null) => {
    const w = (t?.image as { width?: number } | undefined)?.width ?? 0;
    p.mesh.userData.cw0 ??= ((p === pa ? ta : tb)?.image as { width?: number } | undefined)?.width ?? w;
    if (w > 0 && p.mesh.userData.cw0 > 0) p.mesh.scale.x = w / p.mesh.userData.cw0;
  };
  largura(pa, tb);
  largura(pb, ta);
  pa.mat.map = tb;
  pa.mat.emissiveMap = tb;
  pb.mat.map = ta;
  pb.mat.emissiveMap = ta;
  pa.mat.needsUpdate = pb.mat.needsUpdate = true;
  [pa.id, pb.id] = [pb.id, pa.id];
  for (const ins of a === b ? [a] : [a, b]) ins.words = ins.panels.filter((p) => !!p.id).map((p) => p.id!);
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A MEMÓRIA DO CELULAR (DESIGN.md §225): o navegador guarda, em cada canvas 2D, a lista de tudo o que se desenhou nele (e não a solta nem
// quando a imagem fica pronta). Uma palavra talhada são milhares de retângulos (o traço engordado 49 vezes, pixel a pixel), e as ~1000
// palavras do mundo prendiam ~1,2 GB assim. Agora a palavra é desenhada num canvas de rascunho só (reaproveitado) e a imagem pronta vai para
// um canvas novo com UMA operação (`putImageData`, os mesmos pixels): o canvas da textura nasce leve
let scratchC: HTMLCanvasElement | null = null;
function scratch(w: number, h: number): HTMLCanvasElement {
  scratchC ??= document.createElement('canvas');
  scratchC.width = w; // (mudar o tamanho limpa tudo e volta o estado do contexto ao começo, como um canvas novo)
  scratchC.height = h;
  return scratchC;
}
function settled(img: ImageData): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  c.getContext('2d', { willReadFrequently: true })!.putImageData(img, 0, 0); // (como o canvas de antes: na memória do aparelho, não na placa)
  return c;
}

// `crisp`: a escrita (palavra, losango, moldura) leva as mipmaps nítidas (glyphtex.ts, DESIGN.md §236): de longe a cal continua clara e o sulco
// continua um fio escuro, em vez de virarem um marrom médio da cor da pedra. `rimA`: o alfa do contorno que nasce no giz (não talhado)
function tex(c: HTMLCanvasElement, crisp = false, rimA = 255): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; // de longe o traço fino se perderia no filtro pixelado
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  if (crisp) crispGlyphMips(t, rimA);
  return t;
}

// uma palavra talhada: sulco escuro com a cal por dentro, falhas conforme a idade
// uma palavra A GIZ (DESIGN.md §112, parecer do enigmista): ela não talha nada. O traço é branco frio (o da Galeria), engordado só um pouco,
// tremido (cada passada sai um tico fora do lugar) e falhado (o giz pula na pedra áspera). Sem sulco escuro, sem cal, sem moldura: quem vê
// a diferença entre talhado (é da Casa) e riscado (alguém escreveu) não confunde o título com uma frase confirmada.
const CHALK = '#dfe8f2';
function chalkCanvas(id: string, seed: number, longe = 0): { c: HTMLCanvasElement; parts: number } {
  const glyphs = glyphsOf(id);
  const parts = Math.max(1, glyphs.length);
  const c = scratch(parts * CELL + PAD * 2, CELL + PAD * 2);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const r = rng(seed);
  const raio = longe || 2.5;
  // (o traço engordado como a cal das talhadas, para ler a 5 m, mas sem o sulco: cada passada um pouco fora do lugar)
  for (let pass = 0; pass < 4; pass++) {
    const jx = (r() - 0.5) * (longe ? 1.5 : 4);
    const jy = (r() - 0.5) * (longe ? 1.5 : 4);
    for (let a = 0; a < 8; a++) {
      const dx = Math.round(jx + Math.cos((a / 8) * Math.PI * 2) * raio);
      const dy = Math.round(jy + Math.sin((a / 8) * Math.PI * 2) * raio);
      glyphs.forEach((g, i) => drawGlyph(ctx, g, Math.round(PAD + CELL * (i + 0.5) + dx), Math.round(PAD + CELL / 2 + dy), GLYPH_SIZE, CHALK));
    }
  }
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const o = (y * c.width + x) * 4;
      if (d[o + 3] === 0) continue;
      const rr = r();
      // o giz pula: falhas em riscos inclinados (a direção da mão) e grãos soltos
      const streak = Math.sin((x + y * 0.6) * 0.9 + seed) > 0.72;
      if (longe ? streak && rr < 0.3 : (streak && rr < 0.55) || rr < 0.12) d[o + 3] = 0;
      else if (rr < 0.4) d[o + 3] = 150;
    }
  }
  return { c: settled(img), parts };
}

const rgba = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; // (a ordem dos bytes na memória: r, g, b, a)
};
function wordCanvas(id: string, age: number, seed: number, frame = false): { c: HTMLCanvasElement; parts: number } {
  const glyphs = glyphsOf(id);
  const parts = Math.max(1, glyphs.length);
  const c = scratch(parts * CELL + PAD * 2, CELL + PAD * 2);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  // (§266) o traço é desenhado UMA vez e engordado na conta (a mesma imagem de antes, pixel a pixel): eram 49 desenhos por palavra, ~3 s no
  // carregamento
  glyphs.forEach((g, i) => drawGlyph(ctx, g, Math.round(PAD + CELL * (i + 0.5)), Math.round(PAD + CELL / 2), GLYPH_SIZE, CAL));
  const W = c.width;
  const H = c.height;
  const base = ctx.getImageData(0, 0, W, H);
  const px = new Uint32Array(base.data.buffer);
  const cal = rgba(CAL);
  const sulco = rgba(SULCO);
  const traco: number[] = [];
  for (let i = 0; i < px.length; i++) if (px[i]) traco.push(i);
  px.fill(0);
  const anel = (rad: number, cor: number) => {
    const feitos = new Set<number>();
    for (let a = 0; a < 16; a++) {
      const dx = Math.round(Math.cos((a / 16) * Math.PI * 2) * rad);
      const dy = Math.round(Math.sin((a / 16) * Math.PI * 2) * rad);
      if (feitos.has(dy * 64 + dx)) continue;
      feitos.add(dy * 64 + dx);
      for (const i of traco) {
        const x = (i % W) + dx;
        const j = i + dy * W + dx;
        if (x >= 0 && x < W && j >= 0 && j < px.length) px[j] = cor;
      }
    }
  };
  anel(5, sulco);
  anel(4, sulco);
  // cal por dentro
  anel(2.5, cal);
  for (const i of traco) px[i] = cal;
  if (frame) ctx.putImageData(base, 0, 0);
  if (frame) {
    // moldura quadrada (rótulo): sulco largo com um fio de cal no meio
    const x0 = PAD + 2;
    const y0 = PAD + 2;
    const s = CELL * parts - 4;
    const h = CELL - 4;
    const edge = (color: string, t: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(x0 - t / 2, y0 - t / 2, s + t, t);
      ctx.fillRect(x0 - t / 2, y0 + h - t / 2, s + t, t);
      ctx.fillRect(x0 - t / 2, y0 - t / 2, t, h + t);
      ctx.fillRect(x0 + s - t / 2, y0 - t / 2, t, h + t);
    };
    edge(SULCO, 9);
    edge(CAL, 3);
  }
  // desgaste: a cal descascou em pontos, e ficou manchada
  const r = rng(seed);
  const img = frame ? ctx.getImageData(0, 0, W, H) : base;
  const d = img.data;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const o = (y * c.width + x) * 4;
      if (d[o + 3] === 0 || d[o] < 180) continue; // só a cal
      const rr = r();
      // manchas em blocos (a tinta some em lascas, não em pontos soltos)
      const blot = Math.sin(x * 0.19 + seed) * Math.sin(y * 0.23 - seed * 0.7) > 0.55 - age * 0.5;
      if (rr < age * 0.28 || (blot && rr < 0.55)) {
        d[o] = 22;
        d[o + 1] = 17;
        d[o + 2] = 15;
      } else if (rr < age * 0.5) {
        d[o] = 186;
        d[o + 1] = 176;
        d[o + 2] = 154;
      }
    }
  }
  return { c: settled(img), parts };
}

// (cenógrafo, 20/12, §246) uma palavra TALHADA RASO, à mão (o boato que alguém riscou na pedra com outra pedra): o sulco é fino, o traço não tem
// cal (é a pedra raspada, um cinza-pedra claro, nem o branco frio do giz nem o marfim das frases acendíveis), e a ponta pulou na pedra (falhas em
// riscos curtos na direção da mão). Lê-se como escrita (a forma do glifo é a mesma), mas não como a da Casa nem como o giz dela
const RISCO = '#a8a092';
function rasoCanvas(id: string, age: number, seed: number): { c: HTMLCanvasElement; parts: number } {
  const glyphs = glyphsOf(id);
  const parts = Math.max(1, glyphs.length);
  const c = scratch(parts * CELL + PAD * 2, CELL + PAD * 2);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const r = rng(seed);
  const draw = (dx: number, dy: number, color: string) =>
    glyphs.forEach((g, i) => drawGlyph(ctx, g, Math.round(PAD + CELL * (i + 0.5) + dx), Math.round(PAD + CELL / 2 + dy), GLYPH_SIZE, color));
  // o sulco fino (raso: uma passada só da ponta), um pouco fora do lugar a cada volta (a mão)
  for (let a = 0; a < 12; a++) draw(Math.round(Math.cos((a / 12) * Math.PI * 2) * 3.5 + (r() - 0.5)), Math.round(Math.sin((a / 12) * Math.PI * 2) * 3.5 + (r() - 0.5)), SULCO);
  for (let a = 0; a < 8; a++) draw(Math.round(Math.cos((a / 8) * Math.PI * 2) * 1.5), Math.round(Math.sin((a / 8) * Math.PI * 2) * 1.5), RISCO);
  draw(0, 0, RISCO);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const o = (y * c.width + x) * 4;
      if (d[o + 3] === 0 || d[o] < 100) continue; // (só o traço claro)
      const rr = r();
      // a ponta pulou: falhas em riscos curtos inclinados, e o pó que encheu o sulco em manchas (a idade)
      const pulo = Math.sin((x * 0.8 - y * 0.45) * 0.7 + seed) > 0.8;
      const po = Math.sin(x * 0.21 + seed) * Math.sin(y * 0.27 - seed * 0.5) > 0.6 - age * 0.45;
      if ((pulo && rr < 0.6) || (po && rr < 0.5)) {
        d[o] = 30;
        d[o + 1] = 26;
        d[o + 2] = 22;
      } else if (rr < 0.3) {
        d[o] = 138;
        d[o + 1] = 131;
        d[o + 2] = 119;
      }
    }
  }
  return { c: settled(img), parts };
}

// ornamento de abertura: losango talhado com um ponto no meio (sulco escuro + cal), como um "início" da frase
function leadCanvas(): HTMLCanvasElement {
  const n = 64;
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const g = c.getContext('2d')!;
  const diamond = (r: number, color: string) => {
    g.fillStyle = color;
    for (let y = -r; y <= r; y++) g.fillRect(n / 2 - (r - Math.abs(y)), n / 2 + y, 2 * (r - Math.abs(y)) + 1, 1);
  };
  diamond(24, SULCO);
  diamond(19, CAL);
  diamond(14, SULCO);
  diamond(5, CAL);
  return c;
}

// lacuna lisa: pedra polida emoldurada por um filete, esperando o giz
function gapCanvas(): HTMLCanvasElement {
  const n = CELL + PAD * 2;
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = SULCO;
  ctx.fillRect(PAD - 6, PAD - 6, CELL + 12, CELL + 12);
  ctx.fillStyle = '#6b6870';
  ctx.fillRect(PAD - 2, PAD - 2, CELL + 4, CELL + 4);
  ctx.fillStyle = '#585560';
  ctx.fillRect(PAD, PAD, CELL, CELL);
  return c;
}

export function makeInscription(group: THREE.Group, o: InscribeOpts, surfaces: THREE.Object3D[]): Inscription {
  const size = o.size ?? 0.5;
  const age = o.age ?? 0.3;
  const seed = o.seed ?? 7;
  const ry = Math.atan2(o.nx, o.nz);
  const pxm = size / CELL; // metros por pixel
  const GAP = size * (o.vao ?? 0.55); // espaço entre palavras

  interface Item {
    id: string | null;
    c: HTMLCanvasElement;
  }
  const leadW = o.lead ? size * 0.85 : 0;
  const items: Item[] = o.words.map((w, i) => (w ? { id: w, c: o.chalk ? chalkCanvas(w, seed + i * 31, o.longe).c : o.raso ? rasoCanvas(w, age, seed + i * 31).c : wordCanvas(w, age, seed + i * 31, !!o.frame).c } : { id: null, c: gapCanvas() }));
  const widths = items.map((it) => it.c.width * pxm);
  const total = widths.reduce((a, b) => a + b, 0) + GAP * (items.length - 1) + (o.lead ? leadW + GAP : 0);
  const h = (CELL + PAD * 2) * pxm;

  const normal = new THREE.Vector3(o.nx, 0, o.nz).normalize();
  const center = new THREE.Vector3(o.x, o.y, o.z);
  const panels: InscriptionPanel[] = [];
  let cursor = -total / 2;
  let gap: THREE.Mesh | undefined;
  let leadMat: THREE.MeshLambertMaterial | null = null;
  if (o.lead) {
    const t = tex(leadCanvas(), true);
    leadMat = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.02, depthWrite: false, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(leadW, leadW), leadMat);
    const lx = cursor + leadW / 2;
    lm.position.set(o.x + Math.cos(ry) * lx, o.y, o.z - Math.sin(ry) * lx);
    lm.rotation.y = ry;
    lm.renderOrder = 1;
    lm.visible = !o.hidden;
    group.add(lm);
    cursor += leadW + GAP;
  }
  items.forEach((it, i) => {
    const w = widths[i];
    const t = tex(it.c, !!it.id, o.chalk ? 150 : 255);
    const mat = new THREE.MeshLambertMaterial({
      map: t,
      transparent: true,
      alphaTest: 0.02,
      depthWrite: false,
      emissive: o.chalk ? 0x48505a : 0xffffff, // (o giz não brilha com a cal: só não some no escuro, como o giz claro na pedra; §236: um tico mais, o título se lê na sala escura)
      emissiveMap: it.id ? t : null,
      emissiveIntensity: 0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    // posição ao longo da parede (eixo local x do painel)
    const lx = cursor + w / 2;
    mesh.position.set(o.x + Math.cos(ry) * lx, o.y, o.z - Math.sin(ry) * lx);
    mesh.rotation.y = ry;
    mesh.renderOrder = 1;
    mesh.visible = !o.hidden;
    group.add(mesh);
    if (!it.id) {
      gap = mesh;
      surfaces.push(mesh); // dá pra riscar com o giz
      mat.depthWrite = true;
      mat.transparent = false;
    }
    panels.push({ id: it.id, mesh, mat });
    cursor += w + GAP;
  });

  // moldura da frase inteira: sulco largo com um fio de cal, e um segundo fio por dentro
  let plaqueMat: THREE.MeshLambertMaterial | null = null;
  if (o.plaque) {
    const W = total + size * 0.5;
    const Hh = h + size * 0.25;
    const cw = 512;
    const ch = Math.max(64, Math.round((cw * Hh) / W));
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const g = c.getContext('2d')!;
    const rect = (x: number, y: number, w: number, hh: number, t: number, color: string) => {
      g.fillStyle = color;
      g.fillRect(x - t / 2, y - t / 2, w + t, t);
      g.fillRect(x - t / 2, y + hh - t / 2, w + t, t);
      g.fillRect(x - t / 2, y - t / 2, t, hh + t);
      g.fillRect(x + w - t / 2, y - t / 2, t, hh + t);
    };
    rect(10, 10, cw - 20, ch - 20, 12, SULCO);
    rect(10, 10, cw - 20, ch - 20, 5, CAL);
    rect(24, 24, cw - 48, ch - 48, 4, CAL);
    const t = tex(c, true);
    plaqueMat = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.02, depthWrite: false, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), plaqueMat);
    pm.position.set(o.x + Math.sin(ry) * 0.004, o.y, o.z + Math.cos(ry) * 0.004);
    pm.rotation.y = ry;
    pm.renderOrder = 0;
    pm.visible = !o.hidden;
    group.add(pm);
  }

  let lastT = performance.now() / 1000;
  const ins: Inscription = {
    words: o.words.filter((w): w is string => !!w),
    center,
    normal,
    panels,
    read: false,
    seeT: 0,
    hidden: !!o.hidden,
    chalk: o.chalk || undefined,
    gap,
    setReveal(i, v) {
      const p = panels[i];
      if (!p || !p.id) return;
      p.mesh.visible = v > 0.01;
      p.mat.opacity = Math.min(1, v);
      p.mat.transparent = true;
    },
    extras: [...(plaqueMat ? [plaqueMat] : []), ...(leadMat ? [leadMat] : [])],
    setGlow(v) {
      // (chamado a cada quadro pelo motor, nas salas ativas) a palavra ACESA brilha numa luz dourada: ela corre pelos sulcos, traço por traço,
      // e depois fica, respirando (a mesma luz das frases acendíveis; DESIGN.md §55–§56)
      const now = performance.now() / 1000;
      const dt = Math.min(0.1, Math.max(0, now - lastT));
      lastT = now;
      if (!ins.burnable)
        panels.forEach((p, k) => {
          if (!p.id) return;
          if (o.chalk) {
            p.mat.emissiveIntensity = 1;
            return;
          }
          const f = p.fire ?? 0;
          p.mat.emissive.setRGB(1, 1 - 0.2 * f, 1 - 0.45 * f); // a cal em volta pega um pouco do dourado
          p.mat.emissiveIntensity = v + 0.35 * f;
          if (f > 0.2 && !p.wf) p.wf = makeWordGlow(p.mesh, p.id, normal, seed * 7 + k * 13);
          p.wf?.update(f, p.mesh.visible, dt, now);
        });
      for (const m of ins.extras) m.emissiveIntensity = v;
    },
    reveal() {
      ins.hidden = false;
      panels.forEach((p) => {
        p.mesh.visible = true;
        p.mat.opacity = 1;
      });
    },
  };
  return ins;
}
