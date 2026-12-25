// (os tipos de caladoRegra.js: as frases das três salas de «Boca Fechada», docs/cap6/puzzles.md §4)
export interface FraseBoca {
  id: string;
  cela: number;
  diz: string; // 'sem' | 'com' | 'fora'
  a: string;
  b?: string;
  conf?: boolean;
}
export type Onde = Record<string, number>;
export function dizVerdade(frase: FraseBoca, onde: Onde, dado: number, semNao: boolean): boolean;
export function tresVerdades(frases: FraseBoca[], onde: Onde, dado: number, riscado: (id: string) => boolean, mudo: (id: string) => boolean): boolean;
export function palavras(f: FraseBoca): string[];
export function semONao(w: string): string | null;
