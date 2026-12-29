// O PIXEL FINO (DESIGN.md §333): para uma tela GRANDE, pintada inteira a ~50 pixels por metro (o chão do capítulo 5), chegar à régua da cantaria
// (107) sem quadruplicar a memória: o shader reparte cada pixel em quatro na hora de mostrar. A regra é a mesma da rocha (rocha.ts, `acaba`):
// Scale2x (a diagonal deixa de ser degrau) e o grão do pixel novo. Só quando o pixel está grande na tela; de longe, a textura de sempre. No
// celular não entra (lá a cantaria também é 53).
import { MEIO, VELHO } from './pedra';

export const FINO = !(MEIO || VELHO);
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
