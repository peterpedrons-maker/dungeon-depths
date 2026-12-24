// Os tipos de semnomeLeitura.js (a regra de «Sem Nome», a s12 do capítulo 4; docs/cap4/puzzles.md §12). JavaScript puro porque o verificador
// (Node, sem build) usa o mesmo arquivo.
export interface ModeloErrado {
  semOrdem?: boolean;
  contaNome?: boolean;
  nomeConta?: boolean;
  semQuem?: boolean;
}
export interface SemNomeSala {
  estante: { colunas: { id: string; alto: string[][] }[] };
  tabuas: Record<string, string[]>;
  inicio: Record<string, unknown>;
}
export function sentido(ws: readonly string[], M?: ModeloErrado): string | null;
export function semnomeLeitura(
  SALA: SemNomeSala,
  M?: ModeloErrado,
): {
  COLUNAS: string[];
  FRASE: Record<string, string[]>;
  SENT: Record<string, string | null>;
  ALTO: Record<string, string[][]>;
  MOVEIS: string[];
  aceita(onde: Record<string, string | null>): boolean;
};
