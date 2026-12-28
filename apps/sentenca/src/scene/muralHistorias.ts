// O QUE FICA NO MURO DA PRAÇA depois de cada história do Contador (docs/cap4/historias_contador.md, «A parede, fechando»): na 1ª, a cidade com a Casa
// atrás; na 2ª, ao lado, a Casa de volta à cova, vista de cima, com a boca do UM; na 3ª (cap. 5), à esquerda das duas, a
// Casa partida e a fila que volta com os baldes cheios; na 4ª (cap. 6), embaixo, ao alcance da mão dele, a parede com o
// ponto no risco e a mesa com o dado parado; na 5ª (cap. 6), do outro lado dele, um banco de três pés, vazio, com o pano dobrado em cima. Riscados pelo mesmo pincel dos murais (muralgiz.ts), e ficam para sempre.
import { chapa, gente, massa } from './muralgente';
import { circle, sun, type CItem, type MItem } from './muralgiz';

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
export function muralBaldes(): MItem[] {
  const gy = 30;
  // a Casa de quina, com a mordida no alto da quina da frente (o que a estrela levou)
  const [ax, bx, cx, h] = [34, 44, 56, 19];
  const itens: MItem[] = [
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
  // a fila: cada um com o balde na mão, virado para longe da Casa (§324: a gente dos filmes)
  const R = [{ saia: 0.27, cabelo: 'coque', cheio: 0.7 }, { saia: 0.12, cabelo: 'curto', cheio: 0.5 }, { saia: 0.27, cabelo: 'tranca', cheio: 0.62 }] as const;
  R.forEach((r, i) => {
    const x = 8 + i * 10.6;
    const y = gy + 2.4;
    const h = [18.4, 19.6, 18][i];
    const m = [x - 0.2 * h, y - 0.42 * h];
    itens.push(gente(x, y, h, { le: [-15, -6], ld: [12, 22], be: [0, 0], bd: [16, 4], inc: 3 }, { rosto: -1, det: 23.5, fio: 0.5, ...r, pegaE: [m[0], m[1], 1] }), {
      v: [{ p: [[m[0] - 2, m[1] + 3], [m[0], m[1] + 0.4], [m[0] + 2, m[1] + 3]], c: true, e: 0.6 }, ...massa([chapa([[m[0] - 2.3, m[1] + 3], [m[0] + 2.3, m[1] + 3], [m[0] + 1.7, m[1] + 7], [m[0] - 1.7, m[1] + 7]], 0)], 0.9, { fio: 0.6 })],
    });
  });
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
// o banco de três pés, com o pano dobrado em cima e uma ponta caída (os mesmos traços da parede que fecha o filme, ui/conto/tamanho7.ts)
export const MURAL5_W = 38;
export const MURAL5_H = 40;
export function muralBanco(): CItem[] {
  const D = (ps: number[][]): number[][] => ps.map(([x, y]) => [x - 41.4, y - 4.4]);
  return [
    { p: D([[43.6, 15.2], [52, 15], [67.6, 14.9]]), w: 3 }, // (o tampo; a ponta do pano tapa o resto)
    { p: D([[43.8, 16.4], [52, 16.3], [68.6, 16.2]]), w: 3 },
    { p: D([[48.6, 17.4], [46.9, 29], [44.6, 41.8]]), c: true, w: 3 },
    { p: D([[61.4, 17.2], [61.9, 24], [61.5, 34.4]]), c: true, w: 3 },
    { p: D([[74.0, 27.2], [74.6, 33], [75.9, 41.2]]), c: true, w: 3 },
    { p: D([[47.6, 13.6], [46.4, 11.9], [47.8, 10.2], [51.6, 9.2], [56.4, 7.4], [62, 7.9], [67.4, 7.2], [72.2, 9.2], [75.2, 12.2], [76.6, 16.6], [75.4, 21.2], [76.8, 25.6], [73.6, 24.6], [70.6, 26.2], [68.9, 21], [70, 17.4], [68.4, 14.2], [58, 13.6], [47.6, 13.6]]) },
    { p: D([[49, 11.8], [54, 11.5], [62, 10.3], [68.4, 11.2], [71.8, 14.4], [72.7, 18.4], [71.8, 23.6]]), c: true, w: 1 },
    { p: D([[57, 8.6], [62.6, 9], [70.4, 9.8], [74, 14.6], [74.2, 22.6]]), c: true, w: 1 },
  ];
}
