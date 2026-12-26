// (os tipos de cincoRegra.js: a porta de «Cinco Linhas», docs/cap5/puzzles.md §16)
export interface Passo {
  i: number; // a placa que se lê
  w: string | null; // a palavra dela (null = lisa)
  linha: number; // a linha da vez, depois do passo
  c: number[]; // as chamas de cada linha, depois do passo
  fundo: number; // quantos DE NOVO estão abertos
  morre: boolean;
}
export interface Corrida5 {
  passos: Passo[];
  c: number[];
  linha: number;
  morreu: boolean;
}
export const FACE: Record<number, string>;
export const LINHAS: number;
export const BASE: number;
export const MAX_PASSOS: number;
export function corre(placas: readonly (string | null)[]): Corrida5;
export function aceita(S: { pede: number[] }, r: Corrida5): boolean;
