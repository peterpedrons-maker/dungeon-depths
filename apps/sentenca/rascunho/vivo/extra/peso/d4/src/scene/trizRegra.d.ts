// (os tipos de trizRegra.js: a queda das duas pedras de «Por um Triz», docs/cap6/puzzles.md §3)
export type Lugar = 'Q2' | 'Q1' | 'calha' | 'topo' | 'vao' | 'p2';
export interface Pedras {
  s: Lugar;
  b: Lugar;
}
export function cai(e: Pedras, aberto: { Q2: boolean; Q1: boolean; L: boolean }, lado: 'topo' | 'p2'): Pedras;
export function pesoEm(e: Pedras, lugar: Lugar): number;
