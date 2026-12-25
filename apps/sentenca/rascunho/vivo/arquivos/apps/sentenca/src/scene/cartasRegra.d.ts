// Os tipos de cartasRegra.js (o castelo de cartas; cap. 6, s11)
export interface Castelo {
  N: number;
  K: number;
  el: string[][]; // [andar][apoio 1..N-1]: 'r' | 'x' | 'a' | '.'
  lajes: { k: number; a: number; b: number }[];
  fixos: number[][];
  escadas: number[][];
}
export interface Passagens {
  vai: Map<string, string[]>;
  quedas: Map<string, string[]>;
}
export const DEITADA: 0;
export const BAIXA_A: 1;
export const BAIXA_B: 2;
export const CAIU: 3;
export function lam(k: number, b: number): string;
export function calcada(J: Castelo, L: number[], k: number, b: number): boolean;
export function emPe(J: Castelo, L: number[], fora: string[], k: number, b: number): boolean;
export function segura(J: Castelo, L: number[], fora: string[], k: number, b: number): boolean;
export function chao(J: Castelo, L: number[], k: number, i: number): boolean;
export function assenta(J: Castelo, L: number[], fora: string[]): number[];
export function passagens(J: Castelo, L: number[], fora: string[]): Passagens;
export function regiao(P: Passagens, de: string): Set<string>;
export function segue(J: Castelo, L: number[], M: number[], s: string): string;
export function cai(J: Castelo, L: number[], k: number, i: number): string;
