// Os tipos de contaRegra.js (a conta da Casa; cap. 6, s10)
export interface Braco {
  id: string;
  de: number;
  para: number; // -1 = o campo
}
export interface SalaConta {
  cochos: { tem: number; diz: number }[];
}
export function comeca(S: SalaConta): number[];
export function leva(b: Braco, c: number[]): number[] | null;
export function vazia(c: number[]): boolean;
export function aceita(S: SalaConta, c: number[], calado?: (i: number) => boolean): boolean;
