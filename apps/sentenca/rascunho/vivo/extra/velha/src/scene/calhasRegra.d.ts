// (os tipos de calhasRegra.js: a gema 4 do capítulo 5, em «O Fogo que Corre»)
export interface P3 {
  x: number;
  y: number;
  z: number;
}
export const X: number[];
export const DZ: number[];
export const ALTURA: number[];
export const MEIA: number;
export const CANALETAS: [number, number, number][];
export const QUEIMA: number[];
export const FRENTE: number;
export const PESA: number;
export function centro(i: number): P3;
export function parada(i: number): P3;
export function sulco(a: number, b: number, d: number): P3[];
export function calha(a: number, b: number): { pts: P3[]; m: number } | null;
export function fogo(ids: number[], x: number): number[];
export function folga(t0: number[]): number;
export function todos(t0: number[]): boolean;
