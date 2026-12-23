// Os tipos de viga.js (a regra de «Debaixo do Templo», a s13 do capítulo 4; docs/cap4/puzzles.md §13). JavaScript puro porque o verificador
// (Node, sem build) usa o mesmo arquivo.
export interface VigaSala {
  casas: { id: string; d?: number; apoio?: string }[];
  pesos: Record<string, number>;
}
export type VigaEm = Record<string, string | null | undefined>;
export function vigaRegra(SALA: VigaSala): {
  D: Record<string, number>;
  MEIO: string;
  PONTA: string;
  peso(t: string | null | undefined): number;
  pende(em: VigaEm, solto?: string[]): number;
  fica(em: VigaEm, solto?: string[]): boolean;
  livre(em: VigaEm, solto?: string[]): boolean;
};
