// (os tipos de museuNomes.js: o Museu dos Nomes de volta, a gema `museu` e a folha p22; docs/cap4/puzzles.md §18)
export interface Conta {
  nome: number;
  coisa: number;
  igual: number;
}
type Extras = Record<number, number>;
export const NOMES: string[];
export const VAZIO: number;
export const CHEIA: number;
export const PLINTO: number;
export const LUGARES: number;
export const PESO: Record<string, number>;
export const DADO: number;
export const FIXOS: number[];
export const INICIO: (string | null)[];
export const CONTA_MUSEU: Conta;
export const CONTA_NICHO: Conta;
export function pende(i: number, em: (string | null)[], extra?: number): number;
export function conta(em: (string | null)[], extras?: Extras): Conta;
export function abre(em: (string | null)[], extras?: Extras): boolean;
export function mostraFolha(em: (string | null)[], extras?: Extras): boolean;
