// O QUE FICA NO MURO DA PRAÇA depois de cada história do Contador (docs/cap4/historias_contador.md, «A parede, fechando»): na 1ª, a cidade com a Casa
// atrás; na 2ª, ao lado, a boca do UM, preta, e a corda que desce. Riscados pelo mesmo pincel dos murais (muralgiz.ts), e ficam para sempre.
import { circle, sun, type CItem } from './muralgiz';

export const MURAL_W = 60;
export const MURAL_H = 36;
type P = [number, number];

// a Casa vista de quina, como no filme: o UM em cima, o DOIS à esquerda, o TRÊS à direita
function casa(cx: number, gy: number, l: number, h: number): CItem[] {
  const q = l * 0.34;
  const A: P = [cx - l, gy - q];
  const B: P = [cx, gy];
  const C: P = [cx + l, gy - q];
  const up = ([x, y]: P): P => [x, y - h];
  const D: P = [cx, gy - h - 2 * q];
  const face = (a: P, b: P, u: number, v: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - h * (1 - v)];
  const furo = ([x, y]: P): CItem => ({ dot: [x, y, 0.95] });
  return [
    { p: [up(A), A, B, C, up(C)] },
    { p: [up(A), up(B), up(C), D, up(A)] },
    { p: [up(B), B] },
    { p: circle(cx, gy - h - q, l * 0.24, q * 0.3, 10), c: true },
    furo(face(A, B, 0.28, 0.27)),
    furo(face(A, B, 0.72, 0.73)),
    ...[0.24, 0.5, 0.76].map((k) => furo(face(B, C, k, k))),
  ];
}
// uma casa da cidade: a frente e a porta
const casinha = (x: number, gy: number, w: number, h: number): CItem[] => [
  { p: [[x, gy], [x, gy - h], [x + w, gy - h], [x + w, gy], [x, gy]] },
  { p: [[x + w / 2, gy - 0.6], [x + w / 2, gy - 3.2]], w: 3 },
];
export function muralCidade(): CItem[] {
  return [
    ...sun(8, 7, 2.6),
    ...casa(32, 22.5, 13, 13),
    ...casinha(2, 34, 10, 9),
    ...casinha(15, 34, 8, 7),
    ...casinha(39, 34, 8, 7),
    ...casinha(50, 34, 9, 9),
    { p: [[26.5, 34], [30, 26]] }, // (a rua, até ela)
    { p: [[36, 34], [33.6, 26]] },
  ];
}
// de cima: a boca do UM, e a corda da cidade entrando nela, nas mãos de quem espera em volta
export function muralBoca(): CItem[] {
  const out: CItem[] = [];
  const cx = 30;
  const cy = 20;
  out.push({ p: circle(cx, cy, 15, 8.5, 22), c: true, w: 3 });
  // as cabeças, em toda a volta (nenhuma igual), menos onde a corda passa
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.2;
    if (Math.abs(a - Math.PI * 1.5) < 0.2) continue;
    const x = cx + Math.cos(a) * 18.6;
    const y = cy + Math.sin(a) * 11.4;
    const r = 1.6 + ((i * 7) % 4) * 0.2;
    out.push({ dot: [x, y, r] });
  }
  // a corda
  const corda: number[][] = [[cx + 1, 1.5], [cx - 0.4, 7], [cx + 0.6, 12], [cx - 0.5, 17], [cx + 0.7, 22], [cx, 25.4]];
  out.push({ p: corda, c: true, w: 3 }, { p: circle(cx, 26.3, 1.1, 0.9, 7), c: true });
  return out;
}
