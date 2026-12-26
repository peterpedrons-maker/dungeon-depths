// Os tipos de encharcadaAgua.js (a água de «Encharcada», a s16 do capítulo 3; DESIGN.md §215). JavaScript puro porque o verificador
// (tools/verify_c3_encharcada.mjs) usa o mesmo arquivo.
export type Comporta = { tipo: 'igual'; a: number; b: number } | { tipo: 'menos'; a: number };
export const U: number;
export const MARCA: number;
export const PASSO_S: number;
export function passo(L: number[], comportas: readonly Comporta[], aberta: (i: number, L: readonly number[]) => boolean): boolean;
export function assenta(L0: readonly number[], comportas: readonly Comporta[], aberta: (i: number, L: readonly number[]) => boolean, max?: number): number[];
export function afogada(L: readonly number[], bacia: number, marca: number): boolean;
