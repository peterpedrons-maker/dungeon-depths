export type Calha = [string, string, ('acima' | 'abaixo')?];
export interface Grafo {
  comeco: string;
  calhas: Calha[];
  partidas: string[];
  braseiros: string[];
  palavras: number;
}
export interface Trilha {
  via: string[];
  usadas: number;
  fim: string;
  partida: boolean;
  falta: boolean;
  braseiros: string[];
}
export type P3 = [number, number, number];
export type Ponto = [number, P3, string?];
export const NOS: Record<string, P3>;
export const CALHAS: Calha[];
export const ABISMO: Grafo;
export const NOS_ENSAIO: Record<string, P3>;
export const ENSAIO: Grafo;
export const VEL: number;
export const T_PARTIDA: number;
export const T_AGUA: number;
export const T_JULGA: number;
export function trilha(G: Grafo, palavras: (string | null)[]): Trilha;
export function veredito(acesos: number): 'quatro' | 'um' | 'recusa';
export function naParede(p: P3): number;
export function daParede(u: number, y: number, d?: number): P3;
export function descida(tr: Trilha): Ponto[];
export function onde(pts: Ponto[], t: number): P3;
