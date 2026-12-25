// Os tipos de nofundoConta.js (a conta dos ecos de «No Fundo», a s13 do capítulo 3; DESIGN.md §213). JavaScript puro porque o verificador
// (tools/verify_c3_nofundo.mjs) usa o mesmo arquivo.
type G = { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] };
export const ESPELHO: number[];
export const TETO: number;
export const RESPOSTA: Record<string, number[]>;
export function pontosDe(g: G | undefined | null): number[];
export function formasDoEco(lex: readonly { id: string; g?: G | null }[]): Set<string>;
export function conta(nichos: readonly number[], pontos: readonly number[], espelho: boolean): number;
export function resposta(n: number): { anel: boolean; pontos: number[] };
export function responde(nichos: readonly number[], pontos: readonly number[], espelho: boolean, formas: Set<string>): number | null;
export function ehAnel(pts: [number, number][], S: number): boolean;
export function numeroDaTampa(pts: [number, number][], S: number, lido: { id: string | null } | null): number | null;
export function desenharAnel(S: number, r?: number, tremor?: number, rnd?: () => number): [number, number][];
