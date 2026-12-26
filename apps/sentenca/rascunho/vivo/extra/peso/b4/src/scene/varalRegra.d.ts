// Os tipos de varalRegra.js (o que ela faz com o que se escreve para ela; cap. 6, s8)
import type { entende } from './sofaRegra';
type Do = ReturnType<typeof entende>;
export type Faz6 = Exclude<Do['faz'], 'copia'> | 'devolve' | 'nome';
export function entende6(casas: (string | null)[], lex: Parameters<typeof entende>[1]): { faz: Faz6; ate: number };
