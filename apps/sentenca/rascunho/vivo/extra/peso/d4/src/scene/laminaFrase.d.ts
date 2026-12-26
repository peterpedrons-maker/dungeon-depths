// Os tipos de laminaFrase.js (a frase de uma lâmina do capítulo 6)
export interface Escrita {
  de: number;
  ate: number;
  palavras: string[];
  tamanho?: number;
  vao?: number;
}
export const VAO: number;
export function fraseDaLamina(l: Escrita): { letra: number; vezes: number; vao: number };
export function margemDaLamina(l: Escrita, simbolos: (w: string) => number, borda: number): number;
