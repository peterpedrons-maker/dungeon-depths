// Os tipos de portaConta.js (a regra de «Quatro Linhas», a s17 do capítulo 4; docs/cap4/puzzles.md §17). JavaScript puro porque o verificador (Node,
// sem build) usa o mesmo arquivo.
export interface CelaPorta {
  tipo: string; // 'troca' | 'gira' | 'giz'
  id: string;
}
export interface PortaSala {
  pontos: Record<string, number[]>;
  verga: string[];
  comeco: string[];
  linhas: { n: CelaPorta; x: CelaPorta }[];
  blocos: Record<string, string[]>;
  ombreiras: { frase: string[] }[];
}
export interface PortaEstado {
  t: Record<string, string>;
  gira: Record<string, number>;
  giz: Record<string, number[]>;
  luz: boolean[];
}
export function portaConta(SALA: PortaSala): {
  VALOR: Record<string, number>;
  leGiz(pts: Iterable<number>): string | null;
  linhas(st: PortaEstado): (string | null)[][];
  diz(st: PortaEstado): string[];
  verdade(st: PortaEstado): boolean[];
  aceita(st: PortaEstado): boolean;
};
