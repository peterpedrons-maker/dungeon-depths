// (os tipos de bocaRegra.js: as pedras que são frases, na s7 do capítulo 5)
export type Frase = [string | null, string | null];
export interface Passo {
  em: string;
  pega: string | null;
  vai: string | null;
}
export function passo(ordem: readonly string[], resta: ReadonlySet<string>, em: string, a: string | null, b: string | null): { pega: string | null; vai: string | null };
export function corre(ordem: readonly string[], frases: Record<string, Frase>, partida: string): { passos: Passo[]; chegou: boolean; subiram: number };
export function abre(r: { chegou: boolean; subiram: number }, conta: number): boolean;
export function palavraNaCasa(pts: [number, number][], S: number, F: number, lex: readonly { id: string }[]): string | null;
