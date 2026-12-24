// (os tipos de abacoConta.js: a regra do ábaco do Contador, DESIGN.md §223)
export const VARETAS: number;
export const CONTAS: number;
export const BASE: number;
export const CAP: number;
export const NUMERO_DELE: number;
export function digitos(n: number): number[];
export function valor(d: number[]): number;
export function varetas(n: number): number[];
export function redondo(n: number): boolean;
export function toque(d: number, j: number): number;
export function naDireita(d: number, j: number): boolean;
export function fala(A: number, s: number): { N: number; digitos: number[]; contente: boolean; gema: boolean };
