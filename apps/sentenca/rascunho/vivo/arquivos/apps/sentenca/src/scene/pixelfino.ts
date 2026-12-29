// O PIXEL FINO (DESIGN.md §333): para uma tela GRANDE, pintada inteira a ~50 pixels por metro (o chão do capítulo 5), chegar à régua da cantaria
// (107) sem quadruplicar a memória: o shader reparte cada pixel em quatro na hora de mostrar. A regra é a mesma da rocha (rocha.ts, `acaba`):
// Scale2x (a diagonal deixa de ser degrau) e o grão do pixel novo. Só quando o pixel está grande na tela; de longe, a textura de sempre. No
// celular não entra (lá a cantaria também é 53).
import * as THREE from 'three';
import { MEIO, rng } from './pedra';

export const FINO = !MEIO;
export const FINO_GLSL = !FINO
  ? ''
  : `
vec3 pixelFino(sampler2D t, vec2 q) {
  vec3 e = texture2D(t, q).rgb;
  vec2 S = vec2(textureSize(t, 0));
  vec2 p = q * S;
  vec2 fw = fwidth(p);
  if (max(fw.x, fw.y) > 0.75) return e;
  vec2 c = (floor(p) + 0.5) / S;
  vec2 d = (step(0.5, fract(p)) * 2.0 - 1.0) / S;
  vec3 a = textureLod(t, c + vec2(d.x, 0.0), 0.0).rgb;
  vec3 b = textureLod(t, c + vec2(0.0, d.y), 0.0).rgb;
  vec3 oa = textureLod(t, c - vec2(d.x, 0.0), 0.0).rgb;
  vec3 ob = textureLod(t, c - vec2(0.0, d.y), 0.0).rgb;
  if (distance(a, b) < 0.05 && distance(a, ob) > 0.05 && distance(b, oa) > 0.05) e = a;
  vec2 g = mod(floor(p * 2.0), 1024.0);
  float h = fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453);
  return e * (h < 0.035 ? 0.86 : h > 0.975 ? 1.12 : h < 0.24 ? 0.955 : h > 0.8 ? 1.04 : 1.0);
}`;

// o mesmo, numa textura pequena pintada pixel a pixel (o reboco da casa, 40 por metro): a tela dobrada, com as diagonais finas e o grão novo
export function telaFina(t: THREE.Texture) {
  if (!FINO) return t;
  const c0 = t.image as HTMLCanvasElement;
  const { width: W, height: H } = c0;
  const a = c0.getContext('2d')!.getImageData(0, 0, W, H).data;
  const c = document.createElement('canvas');
  c.width = W * 2;
  c.height = H * 2;
  const k = c.getContext('2d')!;
  const im = k.createImageData(W * 2, H * 2);
  const em = (x: number, y: number) => (((y + H) % H) * W + ((x + W) % W)) * 4;
  const perto = (p: number, q: number) => Math.abs(a[p] - a[q]) + Math.abs(a[p + 1] - a[q + 1]) + Math.abs(a[p + 2] - a[q + 2]) < 24;
  const r = rng(9176);
  for (let y = 0; y < H * 2; y++)
    for (let x = 0; x < W * 2; x++) {
      const [i, j, dx, dy] = [x >> 1, y >> 1, x & 1 ? 1 : -1, y & 1 ? 1 : -1];
      const [h, v] = [em(i + dx, j), em(i, j + dy)];
      const p = perto(h, v) && !perto(h, em(i, j - dy)) && !perto(v, em(i - dx, j)) ? h : em(i, j);
      const g = 1 + (r() - 0.5) * 0.08;
      const o = (y * W * 2 + x) * 4;
      for (let q = 0; q < 3; q++) im.data[o + q] = a[p + q] * g;
      im.data[o + 3] = a[p + 3];
    }
  k.putImageData(im, 0, 0);
  t.image = c;
  t.needsUpdate = true;
  return t;
}
