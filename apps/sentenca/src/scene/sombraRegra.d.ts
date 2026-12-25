// Os tipos de sombraRegra.js (a luz e a sombra da s9 do capítulo 6)
export type Ret = number[]; // x0, z0, x1, z1
export interface Luzes {
  fogos: number[][];
  caixas: Ret[];
  corpo: number[] | null;
}
export interface Faixa9 {
  x: number;
  letra: number;
  palavras: { w: string; z: number }[];
}
export const CORPO: number;
export const RESPOSTA: string[];
export function tapa(r: Ret, ax: number, az: number, bx: number, bz: number): boolean;
export function tapaCorpo(q: number[], ax: number, az: number, bx: number, bz: number): boolean;
export function claro(L: Luzes, x: number, z: number): boolean;
export function escuro(L: Luzes, x: number, z: number, w: number): number;
export function simbolos(F: Faixa9): { s: string; z: number }[];
export function dita(F: Faixa9, L: Luzes): string[];
export function abre(F: Faixa9, L: Luzes): boolean;
export function fechaC12(C: { grupos: { pontos: number[] }[] }, furos: Set<number>[]): boolean;
