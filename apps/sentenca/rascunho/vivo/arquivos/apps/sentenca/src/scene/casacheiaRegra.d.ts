export const PASSO: number;
export interface Viagem {
  quem: string[];
  de: string;
  para: string;
  t0: number;
  t: number;
}
export interface Gente {
  onde: Record<string, string | null>;
  lidas: Record<string, number>;
  andam: Viagem[];
}
export function metros(a: number[], b: number[]): number;
export function comeca(gente: Record<string, string>): Gente;
export function le(E: Gente, pedras: Record<string, string[]>, P: Record<string, number[]>, l: string, t: number): Viagem | null;
export function chegam(E: Gente, t: number): Viagem[];
export function todos(E: Gente, porta: string): boolean;
