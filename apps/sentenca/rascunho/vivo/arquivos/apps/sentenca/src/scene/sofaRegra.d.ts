// Os tipos de sofaRegra.js (o que o Escrivão faz com o que se escreve para ele; cap. 5, s10)
type Lex = readonly { id: string; g?: unknown; c?: string[] }[];
export type Faz = 'nada' | 'letras' | 'torta' | 'apaga' | 'esquece' | 'desvia' | 'fica' | 'copia' | 'le';
export const CASAS: number;
export function simbolos(id: string, lex: Lex): string[];
export function entende(casas: (string | null)[], lex: Lex): { faz: Faz; ate: number };
