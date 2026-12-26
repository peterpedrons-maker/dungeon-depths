// Os tipos de ceuEmbaixo.js (a constelação C10, na s14 do capítulo 4; docs/cap4/puzzles.md §14). JavaScript puro porque o verificador (Node, sem
// build) usa o mesmo arquivo.
export function pedacos(a: number, b: number): [number, number][];
export function ceuEmbaixo(
  SALA: { ceu: { casas: string[]; palavra: string } },
  o: { lex: readonly { id: string; g?: { l?: [number, number][] } }[] },
): {
  idx: Record<string, number>;
  par(a: number, b: number): string;
  pedacos(a: number, b: number): [number, number][];
  linhas(id: string): Set<string>;
  passa(de: string, para: string): [number, number][] | null;
  aceita(riscos: Iterable<string>): boolean;
  CERTA: string[];
};
