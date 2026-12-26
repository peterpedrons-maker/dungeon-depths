// Os tipos de portasLeitura.js (a regra de «Portas Iguais», a s11 do capítulo 4; docs/cap4/puzzles.md §11). JavaScript puro porque o verificador
// (Node, sem build) usa o mesmo arquivo.
export type RespPortas = 'braço' | 'aponta' | 'quem' | 'abaixa'; // i18n-ok (as respostas dos ecos, nunca na tela)
export interface PortasSala {
  portas: { id: string; giz_velho?: number[] }[];
  moradores: Record<string, { nome: number[]; porta: string }>;
  perguntas: { nome: string; porta: string };
}
export function portasLeitura(
  SALA: PortasSala,
  o?: { lex?: readonly { id: string; g?: { p?: number[]; l?: [number, number][] } }[] },
): {
  S(s: Iterable<number>): string;
  PTS(id: string): number[];
  NM: Record<string, number[]>;
  PORTAS: string[];
  LUGARES: string[];
  NOME: string;
  PORTA: string;
  morador: Record<string, string>;
  le(lugar: string, palavras: Record<string, string>, giz?: Record<string, number[]>): number[];
  quem(pts: Iterable<number>): string | null;
  resp(pts: Iterable<number>): RespPortas;
  aceita(palavras: Record<string, string>, giz?: Record<string, number[]>): boolean;
};
