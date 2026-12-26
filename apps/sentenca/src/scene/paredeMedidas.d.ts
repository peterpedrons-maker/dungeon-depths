// Os tipos de paredeMedidas.js (as casas da parede lisa; cap. 7, s3)
import type { lerPontos } from './gizPontos';
export const CASA7: { s: number; f: number; passo: number };
export function leCasa7(pts: [number, number][], lex: Parameters<typeof lerPontos>[3]): { id: string | null; quase: boolean };
export const RESTO: { graos: number; larg: number };
export function resto(pts: [number, number][]): boolean;
export interface Ligado {
  linhas: string[];
  pontos: number[];
  lados: string[];
  de: number; // a covinha já tocada (-1 = nenhuma)
}
export const LADOS: string[];
export function toca(q: Ligado, i: number): Ligado;
export function traca(q: Ligado): [number, number][];
export function doGiz(pts: [number, number][], lex: Parameters<typeof lerPontos>[3]): Ligado;
