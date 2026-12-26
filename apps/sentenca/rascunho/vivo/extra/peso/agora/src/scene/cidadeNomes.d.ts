// Os tipos de cidadeNomes.js (a regra da gema 3 de «Os Que Ficaram», a s10 do capítulo 4; docs/cap4/puzzles.md §10). JavaScript puro porque o
// verificador (tools/verify_c4_osqueficaram.mjs) usa o mesmo arquivo.
export interface CidadeSala {
  nomes: Record<string, readonly number[]>;
  familias: Record<string, { velhos: readonly string[]; crianca: string; falta?: boolean }>;
  conversa: { pergunta: string };
}
export type CidadeResp = 'braço' | 'aponta' | 'vai' | 'abaixa'; // i18n-ok (os gestos, não é texto)
export interface CidadeNomes {
  NM: Record<string, Set<number>>;
  FAM: CidadeSala['familias'];
  S(s: Iterable<number>): string;
  PTS(w: { g?: { p?: number[]; l?: [number, number][] } } | undefined): string | null;
  PERG: string | null;
  aqui(casa: string): string[];
  resp(casa: string, s: Iterable<number>): CidadeResp;
  quem(casa: string, s: Iterable<number>): string | null;
  tampa(a: Iterable<number>, b: Iterable<number>): boolean;
}
export function cidadeNomes(SALA: CidadeSala, o?: { lex?: readonly { id: string; g?: { p?: number[]; l?: [number, number][] } }[] }): CidadeNomes;
