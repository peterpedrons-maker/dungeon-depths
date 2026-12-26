// (os tipos de escadaRegra.js: a escada de serviço do poço e os dois portões de FECHAR)
import type { EstadoNao } from './naoRegra';
export type PortaoId = 'pe' | 'alto';
export interface PortaoMedidas {
  vao: number[];
  pilar: number[];
  palavra: { caixa: number[]; x: number; y: number; faces: number[] };
  trinco: number[];
  dentro: number;
}
export interface PortaoEstado {
  preso: boolean;
  estado: EstadoNao;
}
export const ESPIRAL: { cx: number; cz: number; a0: number; a1: number; ri: number; n: number; yTop: number; yBot: number; base: number; rb: number; ra: number };
export const DA: number;
export const DEG: number;
export const BEIRA: number;
export const CORPO: number;
export const DESVIO: { x: number; y: number; z: number };
export const PORTOES: Record<PortaoId, PortaoMedidas>;
export const PATAMAR: { x0: number; x1: number; z0: number; z1: number; y: number };
export function degrau(x: number, z: number, pes: number): number | null;
export function noPatamar(x: number, z: number, pes: number): boolean;
export function naEscada(x: number, z: number, pes: number): boolean;
export function prende(x: number, z: number, pes: number): [number, number];
export function aberto(p: PortaoEstado): boolean;
export function prendeAberto(p: PortaoEstado, ladoDeDentro: boolean): PortaoEstado;
export function deDentro(id: PortaoId, z: number): boolean;
