// (os tipos de entaoRegra.js: a regra do Deslizar, docs/REGRAS_FACES.md §3)
export type TipoParada = 'estado' | 'instante' | 'marco';
export interface ParadaRegra {
  id: string;
  x: number;
  y: number;
  z: number;
  tipo: TipoParada;
}
export interface Rastro {
  ids: string[];
  ds: number[];
}
export interface Pulso {
  r: number;
  k: number;
  t0: number;
  t: number;
}
export const VEL: number;
export const NO_CAMINHO: number;
export const MAX_RASTRO: number;
export function empurrao(paradas: ParadaRegra[], polido: [number, number, number, number, number][], solidos: [number, number, number, number, number, number][], de: string, alvo: string, R: number): { id: string; m: number } | null;
export function acontece(rastros: (Rastro | null)[], id: string, t: number): Pulso[];
export function mesmaChegada(a: Pulso, b: Pulso, rastros: ((Rastro & { room?: number }) | null)[]): boolean;
export function chega(tipo: TipoParada, ligada: boolean): 'para' | 'dispara' | 'baque';
export function semCortados(pulsos: Pulso[], cortado: (r: number, k: number) => boolean): Pulso[];
export function caixaDoTrecho(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, meia?: number): [number, number, number, number, number, number];
