// Os tipos de filaEcos.js (a regra de «Embaixo do Rio», a s15 do capítulo 4; docs/cap4/puzzles.md §15). JavaScript puro porque o verificador (Node,
// sem build) usa o mesmo arquivo.
export function filaEcos(SALA: { frase: string[]; ecos: { id: string; mania: string[] }[]; lugares: { id: string }[] }): {
  FRASE: string[];
  MANIA: Record<string, string[]>;
  LUGARES: string[];
  diz(frase: string[], eco: string): string[];
  vozes(em: Record<string, string>): string[][];
  igual(a: string[], b: string[]): boolean;
  aceita(em: Record<string, string>): boolean;
};
