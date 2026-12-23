// Os tipos de pedraLeitura.js (a regra de «A Pedra Mais Velha», a s9 do capítulo 4; docs/cap4/puzzles.md §9). JavaScript puro porque o verificador
// (tools/verify_c4_pedramaisvelha.mjs) usa o mesmo arquivo.
export interface PedraSala {
  pedra: { frase: readonly string[] };
  porta: { registros: readonly { id: string; frase: readonly string[] }[] };
}
export type PedraReg = readonly string[]; // [pessoa, verbo, coisa]
export interface PedraCtx {
  st: boolean; // as palavras da pedra não são as talhadas
  dt: boolean; // alguma palavra da porta não é a talhada
}
// os modelos errados (o verificador: as armadilhas); a sala passa {}
export interface PedraModelo {
  trocaCoisa?: boolean;
  semJ1?: boolean;
}
export type PedraFato = { V: boolean; A: boolean; N: boolean } | 'amb' | 'casa';
export interface PedraLeitura {
  REG: readonly { id: string; frase: readonly string[] }[];
  INI: string[][];
  ORIGEM: string[];
  fato(v: string, o: string, ctx: PedraCtx, M?: PedraModelo): PedraFato;
  regOk(reg: PedraReg, ctx: PedraCtx, amb: string, M?: PedraModelo): boolean;
  aceita(est: readonly PedraReg[], o?: { amb?: string; fogo?: boolean; M?: PedraModelo }): boolean;
}
export function pedraLeitura(SALA: PedraSala): PedraLeitura;
