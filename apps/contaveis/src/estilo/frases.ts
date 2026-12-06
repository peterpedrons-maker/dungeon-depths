// AS FRASES NAS PAREDES. Dois modos, e eles NUNCA se confundem (é a regra mais importante da leitura do mundo):
// - 'talhado': a pedra talhada é VERDADE. Um rebaixo leve em volta de cada glifo, o sulco escuro na sombra e o OURO claro por dentro, nítido.
//   Brilha um pouco de dia (emissivo 0,42) e mais na noite.
// - 'giz': o giz é BOATO. Branco pálido, falhado (22% dos pixels faltam), com o pó em volta e escorrido embaixo. Nunca dourado.
// A textura é desenhada perto da densidade da tela (PPM pixels de glifo por metro), sem mipmap, para o glifo não se desfazer na imagem de 240 px.
import * as THREE from 'three';
import { canvas, rng, toTexture } from './util';
import { desenharGlifo, glifosDe, type Pincel } from './glifos';

export type ModoFrase = 'talhado' | 'giz';
export interface OpcoesFrase {
  cell?: number; // px por glifo
  gap?: number; // px entre glifos
  pad?: number; // px de margem
  mode?: ModoFrase;
  seed?: number;
}
export const PPM = 22; // pixels de glifo por metro (perto da densidade da tela com 12 m na altura)

// o ouro e o giz (cores da paleta)
export const OURO = '#f8dc80';
export const OURO_ACESO = '#fff3a8';
export const GIZ = '#fbf6ea';

function medidas(lines: string[][], cell: number, gap: number, pad: number) {
  const gl = lines.map((ws) => ws.flatMap(glifosDe));
  const cols = Math.max(...gl.map((l) => l.length));
  const W = pad * 2 + cols * cell + (cols - 1) * gap;
  const H = pad * 2 + gl.length * cell + (gl.length - 1) * gap;
  return { gl, W, H };
}

// a frase inteira, pronta (cada linha é uma lista de ids do léxico)
export function texturaFrase(lines: string[][], { cell = 30, gap = 6, pad = 6, mode = 'talhado', seed = 3 }: OpcoesFrase = {}) {
  const { gl, W, H } = medidas(lines, cell, gap, pad);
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
        ctx.fillStyle = 'rgba(90,60,40,0.22)'; // o rebaixo em volta do glifo
        ctx.fillRect(cx - cell / 2, cy - cell / 2, cell, cell);
        desenharGlifo(ctx, g, cx + 1, cy + 1, size, '#5a3a22', 1); // o fundo do sulco, na sombra
        desenharGlifo(ctx, g, cx, cy, size, '#7a4a20', 1);
        desenharGlifo(ctx, g, cx, cy, size, OURO); // o ouro da verdade
      } else {
        const { c: t, ctx: tc } = canvas(cell + 8, cell + 8);
        desenharGlifo(tc, g, (cell + 8) / 2, (cell + 8) / 2, size, GIZ, 0);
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
    ctx.fillStyle = 'rgba(250,245,232,0.12)'; // pó de giz escorrido embaixo
    for (let i = 0; i < 140; i++) ctx.fillRect(Math.floor(r() * W), Math.floor(H * 0.55 + r() * H * 0.45), 1, 1 + Math.floor(r() * 2));
  }
  return { tex: toTexture(c, null, false), w: W, h: H };
}

// ESCREVER AOS POUCOS: a mesma frase, gravada toque a toque (cada fillRect do desenho do glifo é um toque do giz ou do cinzel, na ordem do
// traço). `revelar(n)` mostra os n primeiros toques (voltar para trás lava a parede); `onde(n)` diz onde está a mão, em px da textura.
export interface Escrita {
  tex: THREE.CanvasTexture;
  w: number;
  h: number;
  total: number;
  inicios: number[]; // o toque em que começa cada glifo
  revelar(n: number): boolean;
  onde(n: number): [number, number];
}
export function escritaAosPoucos(lines: string[][], { cell = 20, gap = 6, pad = 6, mode = 'giz', seed = 3 }: OpcoesFrase = {}): Escrita {
  const { gl, W, H } = medidas(lines, cell, gap, pad);
  const ops: [number, number, number, number][] = [];
  const gravador: Pincel = { fillStyle: '', fillRect: (x, y, w, h) => void ops.push([x, y, w, h]) };
  const size = cell * 1.08;
  const starts: { at: number; cx: number; cy: number }[] = [];
  gl.forEach((line, li) => {
    const lw = line.length * cell + (line.length - 1) * gap;
    const x0 = (W - lw) / 2;
    line.forEach((g, gi) => {
      const cx = Math.round(x0 + gi * (cell + gap) + cell / 2);
      const cy = Math.round(pad + li * (cell + gap) + cell / 2);
      starts.push({ at: ops.length, cx, cy });
      desenharGlifo(gravador, g, cx, cy, size, '#fff');
    });
  });
  const { c, ctx } = canvas(W, H);
  const under = canvas(W, H);
  const over = canvas(W, H);
  const r = rng(seed);
  const t = toTexture(c, null, false);
  let shown = 0;
  let si = 0;
  const toque = (k: number) => {
    while (si < starts.length && starts[si].at <= k) {
      const s = starts[si++];
      if (mode === 'talhado') {
        under.ctx.fillStyle = 'rgba(90,60,40,0.22)';
        under.ctx.fillRect(s.cx - cell / 2, s.cy - cell / 2, cell, cell);
      }
    }
    const [x, y, w, h] = ops[k];
    if (mode === 'talhado') {
      under.ctx.fillStyle = '#5a3a22';
      under.ctx.fillRect(x, y, w + 2, h + 2);
      under.ctx.fillStyle = '#7a4a20';
      under.ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      over.ctx.fillStyle = OURO;
      over.ctx.fillRect(x, y, w, h);
    } else {
      for (let yy = y; yy < y + h; yy++)
        for (let xx = x; xx < x + w; xx++) {
          if (r() < 0.22) continue; // o giz falha
          over.ctx.fillStyle = 'rgba(251,246,234,0.85)';
          over.ctx.fillRect(xx, yy, 1, 1);
          under.ctx.fillStyle = 'rgba(251,246,234,0.18)';
          under.ctx.fillRect(xx + 1, yy + 1, 1, 1);
        }
      if (r() < 0.05) {
        under.ctx.fillStyle = 'rgba(250,245,232,0.14)';
        under.ctx.fillRect(x + Math.round((r() - 0.5) * 3), y + 2 + Math.floor(r() * 4), 1, 1 + Math.floor(r() * 2));
      }
    }
  };
  function revelar(n: number) {
    n = Math.max(0, Math.min(ops.length, Math.floor(n)));
    if (n < shown) {
      under.ctx.clearRect(0, 0, W, H);
      over.ctx.clearRect(0, 0, W, H);
      shown = 0;
      si = 0;
    }
    if (n === shown) return false;
    for (let k = shown; k < n; k++) toque(k);
    shown = n;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(under.c, 0, 0);
    ctx.drawImage(over.c, 0, 0);
    t.needsUpdate = true;
    return true;
  }
  const onde = (n: number): [number, number] => {
    const o = ops[Math.max(0, Math.min(ops.length - 1, Math.floor(n)))];
    return [o[0] + o[2] / 2, o[1] + o[3] / 2];
  };
  return { tex: t, w: W, h: H, total: ops.length, inicios: starts.map((s) => s.at), revelar, onde };
}

// o material de uma frase: a textura também é o emissivo (o ouro e o giz se leem na sombra e na noite); polygonOffset para não brigar com a
// parede atrás
export function materialFrase(tex: THREE.Texture, emissivo: number) {
  return new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissivo, polygonOffset: true, polygonOffsetFactor: -2 });
}
// emissivos de referência: o giz 0,3; o ouro 0,42 de dia (sobe até ~0,82 na noite)
export const EMISSIVO = { giz: 0.3, talhado: 0.42 };
