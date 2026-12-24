// Os tipos de visitaRegra.js (a gente que anda na s6 do capítulo 6; docs/cap6/puzzles.md §8)
export interface Visita {
  q: string;
  faixa: number;
  d: number; // +1 para o sul, -1 para o norte
  z: number;
  passa: string | null; // a lâmina que ele está atravessando agora
  junto: string | null; // achou o outro: no lugar desta lâmina, ou 'sala' (longe de todas)
  anda: boolean;
}
export interface SalaVisita {
  caixa: { Z0: number; Z1: number };
  passo: number; // m/s
  planos: Record<string, number>;
  faixas: { x: number; laminas: string[] }[];
  gente: { q: string; faixa: number; diante: string; lado: number }[];
  solucao: { pares: string[] };
}
export const PARA: number;
export const VOLTA: number;
export const JUNTO: number;
export const CORPO: number;
export function comeca(S: SalaVisita): Visita[];
export function anda(S: SalaVisita, gente: Visita[], aberta: (id: string) => boolean, dt: number): string[];
export function dentro(S: SalaVisita, gente: Visita[], id: string): boolean;
export function segura(gente: Visita[], id: string): boolean;
export function parados(gente: Visita[]): boolean;
export function resolvida(S: SalaVisita): Visita[];
