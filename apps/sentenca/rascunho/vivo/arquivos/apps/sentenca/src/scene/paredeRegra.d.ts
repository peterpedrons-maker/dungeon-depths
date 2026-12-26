// Os tipos de paredeRegra.js (o que a parede lisa responde; cap. 7, s3)
import type { simbolos } from './sofaRegra';
import type { FimId } from '../story/c7textos';
export type FazParede = FimId | 'nada' | 'pergunta' | 'desbota';
export const RESPONDE: Record<string, FimId>;
export const ORDENS: string[][];
export const GEMAS: number;
export function leParede(q: { casa?: string | null; fila?: (string | null)[]; gemas?: boolean }, lex: Parameters<typeof simbolos>[1]): { faz: FazParede; casa: boolean; fila: number; cai: boolean };
export function temTodas(ids: string[], tem: (id: string) => boolean): boolean;
export function daLousa(lidas: (string | null)[]): { casa: string | null; fila: (string | null)[]; cheias: number[] };
