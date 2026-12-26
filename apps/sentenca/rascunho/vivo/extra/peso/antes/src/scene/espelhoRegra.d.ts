// (os tipos de espelhoRegra.js: o espelho de «Quase Sem Som», docs/cap5/puzzles.md §15)
export type Mundo = Record<string, number | null>;
export interface EstadoEspelho {
  cima: Mundo;
  baixo: Mundo;
}
export interface SalaEspelho {
  comeco: EstadoEspelho;
  lanternas: { cima: Record<string, number>; baixo: Record<string, number> };
  c11: { tracos: number[][] };
}
export const LUGARES: string[];
export function comeca(S: SalaEspelho): EstadoEspelho;
export function troca(e: EstadoEspelho, a: string, b: string): EstadoEspelho;
export function muda(e: EstadoEspelho, a: string, b: string): boolean;
export function verdade(linha: Mundo, alturas: Record<string, number>): boolean;
export function abre(S: SalaEspelho, e: EstadoEspelho): boolean;
export function tracos(ids: readonly string[]): string[];
export function fechaC11(S: SalaEspelho, ids: readonly string[] | null | undefined): boolean;
