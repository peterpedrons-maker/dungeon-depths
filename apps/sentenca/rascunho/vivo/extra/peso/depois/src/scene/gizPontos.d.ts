// Os tipos de gizPontos.js (a casa de pontos: um glifo inteiro a giz, com as linhas e a moldura; DESIGN.md §201). JavaScript puro porque o
// verificador (tools/verify_c3_arrepio.mjs) usa o mesmo arquivo.
type G = { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] };
export const PONTOS: { COBRE: number; LINHA: number; PONTA: number; PERTO: number; FORA: number; LADO: number };
export const PARES: [number, number][];
export function assinatura(g: G | undefined, tudo?: boolean): string | null;
export function lerPontos(pts: [number, number][], S: number, F: number, lex: readonly { id: string; g?: G }[], tudo?: boolean): { linhas: string[]; pontos: number[]; moldura: string; id: string | null; sig: string };
export function desenhar(g: G, S: number, F: number, tremor?: number, rnd?: () => number): [number, number][];
