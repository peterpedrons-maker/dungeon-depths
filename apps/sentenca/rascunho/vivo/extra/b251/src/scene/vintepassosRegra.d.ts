// (os tipos de vintepassosRegra.js: a regra da s15 do capítulo 6)
export const FALA: number;
export const LAJE: number;
export type ItemArco = { tipo: 'arco'; arco: string; par: [string, string]; presas: string[]; pulso: boolean };
export type Item = ItemArco | { tipo: 'juiz' };
export interface Fila {
  itens: Item[];
  agora: Item | null;
  t: number;
  noPulso: ItemArco | null;
}
export function par(frase: string[]): [string, string];
export function troca(porta: string[], a: string, b: string, presas?: string[]): string[] | null;
export function julga(porta: string[], comeco: string[], certa: string[]): 'abre' | 'igual' | 'recusa';
export function novaFila(): Fila;
export function ouve(F: Fila, item: Item): void;
export function calada(F: Fila): boolean;
export function anda(F: Fila, dt: number, o: { arco(q: ItemArco): void; pulsa(q: ItemArco): void; luzes(): number; cede(): void; juiz(): void }): void;
