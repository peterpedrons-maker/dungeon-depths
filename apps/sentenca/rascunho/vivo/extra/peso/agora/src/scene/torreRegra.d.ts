// (os tipos de torreRegra.js: a máquina de calhas da s5 do capítulo 5)
export interface CalhaRegra {
  id: string;
  n: string | null;
  alto: number;
  baixo: number;
  vao: number;
}
export interface BolaRegra {
  id: string;
  tam: number;
  col: number;
  taca: number;
}
export function passa(c: CalhaRegra, tam: number, col: number): number;
export function cai(calhas: CalhaRegra[], ordem: string[], bola: BolaRegra): { por: { id: string; i: number; de: number; para: number }[]; col: number };
export function certa(calhas: CalhaRegra[], ordem: string[], bolas: BolaRegra[]): boolean;
export function manda(ordem: string[], s: string, palavra: 'acima' | 'abaixo', r: string): string[] | null;
