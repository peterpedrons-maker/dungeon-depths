// (os tipos de mesaLuz.js: a mesa de luz da Biblioteca, a gema da volta; DESIGN.md §223)
export interface NaCama {
  casa: number;
  face: number;
}
export const LINHAS: number;
export const COLUNAS: number;
export const CASAS: number;
export function grade(casa: number): number;
export const FUROS: number[];
export const COVAS: number[];
export const FOGO: number;
export const PESO: number;
export function luz(dado: NaCama | null, eco: NaCama | null): number[];
export function afunda(casa: number, dado: NaCama | null, eco: NaCama | null): boolean;
export function abre(dado: NaCama | null, eco: NaCama | null): boolean;
