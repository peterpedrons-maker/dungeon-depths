// Os tipos de conquistasRegra.js
export type Feito = 'mapa' | 'naosei' | 'giz' | 'conversa' | 'deprimeira' | 'abismo' | 'creditos';
export interface Vivido {
  flags: Partial<Record<string, true>>;
  brasas: number;
  gemas: string[];
  folhas: string[];
  folhasTodas: string[];
  salas: string[]; // (sem o número)
  salasTodas: string[];
  perguntas: { ok: boolean; vezes: number }[];
  historias: number[]; // as que ele ouviu até o fim, sem pular
  recusas: number;
  fez: Partial<Record<Feito, boolean>>;
}
export const FECHA: Record<string, string>;
export const REGRAS: Record<string, (v: Vivido) => boolean | undefined>;
