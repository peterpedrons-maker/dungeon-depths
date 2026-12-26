// (os tipos de licencaRegra.js: as pedras que se empurram, na s8 do capítulo 5)
export type Dir = 'L' | 'O' | 'N' | 'S';
export interface PedraRegra {
  id: string;
  tipo: 'leve' | 'grande' | 'porta';
  c: number;
  r: number;
}
export interface Tabuleiro {
  W: number;
  H: number;
  porta: number[];
  pilares: number[][];
  fechado: number[];
}
export interface Movimento {
  i: number;
  de: number[];
  para: number[];
}
export const DIRS: Record<Dir, [number, number]>;
export function baque(T: Tabuleiro, E: PedraRegra[], i: number, dir: Dir): Movimento[];
export function atras(T: Tabuleiro, c: number, r: number, dir: Dir): 'fora' | [number, number] | null;
export function empurra(T: Tabuleiro, E: PedraRegra[], i: number, dir: Dir): Movimento[];
export function abriu(T: Tabuleiro, E: PedraRegra[]): boolean;
