// O QUE FICA NO MURO DA PRAÇA depois de cada história do Contador (docs/cap4/historias_contador.md, «A parede, fechando»): na 1ª, a cidade com a Casa
// atrás; na 2ª, ao lado, a Casa de volta à cova, vista de cima, com a boca do UM; na 3ª (cap. 5), à esquerda das duas, a
// Casa partida e a fila que volta com os baldes cheios; na 4ª (cap. 6), embaixo, ao alcance da mão dele, a parede com o
// ponto no risco e a mesa com o dado parado. Riscados pelo mesmo pincel dos murais (muralgiz.ts), e ficam para sempre.
import { circle, sun, type CItem } from './muralgiz';

export const MURAL_W = 60;
export const MURAL_H = 36;
type P = [number, number];

// a Casa vista de quina, como no filme: o UM em cima, o DOIS à esquerda, o TRÊS à direita
function casa(cx: number, gy: number, l: number, h: number, alto = 0.34): CItem[] {
  const q = l * alto; // (quanto se vê do topo)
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
    { p: circle(cx, gy - h - q, l * 0.26, q * 0.34, 12), c: true, w: alto > 0.4 ? 3 : 2 },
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
// de cima: a Casa assentada na cova, e a boca no alto dela
export function muralBoca(): CItem[] {
  const cx = 30;
  // a beira da cova, interrompida onde a Casa passa na frente
  const beira = (rx: number, ry: number, a0: number, a1: number): number[][] => Array.from({ length: 15 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / 14;
    return [cx + Math.cos(a) * rx, 23.5 + Math.sin(a) * ry];
  });
  return [
    ...casa(cx, 31, 14, 11, 0.52),
    { p: beira(25, 10.5, -0.42, Math.PI + 0.42), c: true, w: 3 },
    { p: beira(21.5, 8.6, 0.05, 1.05), c: true },
    { p: beira(21.5, 8.6, Math.PI - 1.05, Math.PI - 0.05), c: true },
  ];
}
// a Casa partida, à direita, e a fila que se afasta dela com os baldes cheios (o último quadro do filme, ui/conto/baldes2.ts)
export function muralBaldes(): CItem[] {
  const gy = 30;
  // a Casa de quina, com a mordida no alto da quina da frente (o que a estrela levou)
  const [ax, bx, cx, h] = [34, 44, 56, 19];
  const itens: CItem[] = [
    { p: [[bx - 4.5, gy - h - 0.6], [ax, gy - h - 1.8], [ax, gy - 2.6], [bx, gy], [cx, gy - 3], [cx, gy - h - 2.4], [bx + 5.5, gy - h - 0.4]] },
    { p: [[bx - 4.5, gy - h - 0.6], [bx - 3, gy - h + 3.6], [bx - 1.2, gy - h + 4.2], [bx, gy - h + 8], [bx + 1.8, gy - h + 5.2], [bx + 3.4, gy - h + 4.6], [bx + 5.5, gy - h - 0.4]] },
    { p: [[ax, gy - h - 1.8], [bx + 1.5, gy - h - 5], [cx, gy - h - 2.4]] },
    { p: [[bx, gy - h + 8], [bx, gy]] },
    { p: [[bx + 6.5, gy - 11], [bx + 8, gy - 8.4], [bx + 6.8, gy - 6], [bx + 8.6, gy - 3.4]] }, // (a racha por onde a luz desceu)
    { dot: [ax + 3, gy - 14.5, 0.95] },
    { dot: [ax + 7, gy - 7, 0.95] },
    { dot: [bx + 9.4, gy - 14.6, 0.95] },
    { dot: [bx + 3.2, gy - 5.4, 0.95] },
    { p: [[2, gy + 2.6], [58, gy + 2.6]] },
  ];
  // a fila: cada um com o balde na mão, virado para longe da Casa
  for (let i = 0; i < 3; i++) {
    const x = 7.5 + i * 10.5;
    const y = gy + 2.4;
    itens.push(
      { p: circle(x, y - 16, 2, 2.2, 9), c: true },
      { p: [[x, y - 13.6], [x - 2.4, y - 5], [x + 2.4, y - 5], [x, y - 13.6]] }, // (o corpo, de um risco só)
      { p: [[x - 1, y - 5], [x - 2.2, y]] },
      { p: [[x + 1, y - 5], [x + 2.4, y]] },
      { p: [[x, y - 12], [x - 4.6, y - 7.4]] }, // (o braço, até a alça)
      { p: [[x - 6.6, y - 6.4], [x - 6, y - 1.8], [x - 3.8, y - 1.8], [x - 3.2, y - 6.4], [x - 6.6, y - 6.4]] },
    );
  }
  return itens;
}
// a parede, com o risco e o ponto já nele, e a mesa com o dado em cima (o que ficou do filme, ui/conto/perguntar*.ts). Menor que os outros (o vão ao
// lado dele é estreito) e de poucos traços, para se ler de longe do mesmo jeito
export const MURAL4_W = 42;
export const MURAL4_H = 32;
export const MURAL4_PONTO: P = [21, 8.4]; // (onde ele põe o dedo)
export function muralPergunta(): CItem[] {
  const [px, py] = MURAL4_PONTO;
  const [cx, gy, l, h, q] = [21, 29.4, 6.6, 7.2, 2.5]; // (o dado: o pé da quina da frente, a meia largura, a altura e quanto se vê do topo)
  return [
    { p: [[10, 17.4], [1.6, 17.4], [1.6, 1.4], [40.4, 1.4], [40.4, 17.4], [32, 17.4]], w: 3 }, // (a parede)
    { p: [[px - 9, py], [px + 9, py]], w: 3 },
    { dot: [px - 9.4, py, 2.1] },
    { dot: [px + 9.4, py, 2.1] },
    { dot: [px, py, 3.7] },
    { p: [[11.6, 21.6], [7.6, 21.6], [1.8, 30.8], [40.2, 30.8], [34.4, 21.6], [30.4, 21.6]], w: 3 }, // (a mesa)
    { p: [[cx - l, gy - q - h], [cx - l, gy - q], [cx, gy], [cx + l, gy - q], [cx + l, gy - q - h], [cx, gy - h], [cx - l, gy - q - h], [cx, gy - h - 2 * q], [cx + l, gy - q - h]] },
    { p: [[cx, gy - h], [cx, gy]] },
    { dot: [cx, gy - h - q, 1.1] },
    { dot: [cx - 4.7, gy - 7.0, 0.85] },
    { dot: [cx - 1.9, gy - 3.2, 0.85] },
    ...[0.22, 0.5, 0.78].map((k): CItem => ({ dot: [cx + l * k, gy - q * k - h * (1 - k), 0.85] })),
  ];
}
