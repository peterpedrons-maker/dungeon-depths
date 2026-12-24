export interface Escorrega {
  s: number;
  v: number;
  lat: number;
  sai: number;
  falta: number;
}
export const E: Readonly<Record<'S0' | 'FIM' | 'BASE' | 'MAX' | 'MIN' | 'REDUZ' | 'ACEL' | 'CURVA' | 'LADO' | 'SAI' | 'GIRO' | 'GIRO_REDUZ', number>>;
export function comeca(s: number, v?: number): Escorrega;
export function escorrega(e: Escorrega, dt: number, q: { f: number; s: number }, L: number, curva: number, reduz: boolean): 'vai' | 'sobe' | 'chega';
export function vista(e: Escorrega, dt: number, virou: number, reduz: boolean): number;
export type Algarismo = number | null;
export function valor(linha: readonly Algarismo[]): number | null;
export function abreTranca(linhas: readonly (readonly Algarismo[])[], resposta: readonly number[]): boolean;
export function conta(palavras: readonly string[]): [number, number];
