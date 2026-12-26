// (os tipos de trocaRegra.js: a regra do toque da Troca, docs/cap4/puzzles.md §M.3)
export interface CasaRegra {
  especie: 'coisa' | 'palavra' | 'fogo';
  colar?: string;
  familia?: string;
  nunca?: boolean;
  presa?: boolean;
  ativa?: boolean;
}
export type ToqueR = 'quica' | 'marca' | 'desmarca' | 'troca';
export function cabe(c: CasaRegra): string;
export function regraToque(marca: string | null, alvo: string, casas: Record<string, CasaRegra>): { r: ToqueR; a?: string; b?: string };
