// Os tipos de entulhoFogo.js (a regra de «Entulho», a s8 do capítulo 4; docs/cap4/puzzles.md §8). JavaScript puro porque o verificador
// (tools/verify_c4_entulho.mjs) usa o mesmo arquivo.
export interface EntulhoSala {
  casas: readonly { id: string; tipo: string; p: readonly number[]; cuba?: readonly number[] }[];
  fogo: { O: { p: readonly number[] } };
  canaletas: readonly (readonly string[])[];
}
export interface EntulhoJulga {
  ok: boolean;
  caiu: string[];
  q: Set<string>;
  motivo?: string;
}
export interface EntulhoCorrida {
  q: Set<string>;
  t: Record<string, number>;
  canais: { a: string; b: string; t0: number; t1: number }[];
  fim: number;
}
export interface EntulhoFogo {
  ID: string[];
  TIPO: Record<string, string>;
  ESC: string[];
  TRA: string[];
  TRV: string[];
  KUN: string[];
  POS: Record<string, [number, number]>;
  SAI: Record<string, string[]>;
  fogo(pedra: ReadonlySet<string>): Set<string>;
  julga(pedra: ReadonlySet<string>): EntulhoJulga;
  corrida(pedra: ReadonlySet<string>, v?: number): EntulhoCorrida;
}
export function entulhoFogo(SALA: EntulhoSala): EntulhoFogo;
