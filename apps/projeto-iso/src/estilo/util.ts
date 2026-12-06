// Pequenas ferramentas de base: o sorteio com semente (tudo na cena é reprodutível), cores, canvas e textura de pixel.
import * as THREE from 'three';

// sorteio com semente (mulberry32): a mesma semente dá sempre a mesma cena
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type RGB = [number, number, number];
export function hex(c: string): RGB {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function canvas(w: number, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

// textura de pixel: sem suavizar; `wrap` = se repete (com mipmap do vizinho mais perto, para não cintilar de longe)
export function toTexture(c: HTMLCanvasElement, repeat?: [number, number] | null, wrap = true): THREE.CanvasTexture {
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

// um disco macio desenhado pixel a pixel (sombra de contato, poça de luz)
export function discTexture(px: number, rgb: RGB, alpha: (d: number) => number): THREE.CanvasTexture {
  const { c, ctx } = canvas(px);
  const h = (px - 1) / 2;
  for (let y = 0; y < px; y++)
    for (let x = 0; x < px; x++) {
      const d = Math.hypot(x - h, y - h) / (px / 2);
      if (d < 1) {
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha(d).toFixed(3)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  return toTexture(c, null, false);
}

export const smooth = THREE.MathUtils.smoothstep;
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export function lerpAngle(a: number, b: number, k: number): number {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}
