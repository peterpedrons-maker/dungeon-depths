// Os tipos de leisRegra.js (a máquina de leis; cap. 6, s7)
export type Faz = 'abrir' | 'fechar' | 'quebrar' | 'colocar';
export type Diz = 'todos' | 'sem' | 'com';
export interface Lei {
  id: string;
  faz: Faz;
  diz: Diz;
}
export interface Poco {
  porta: boolean;
  cima: boolean;
  placa: boolean;
  fogo: boolean;
}
export interface Mundo {
  pocos: Poco[];
  tampa: boolean;
}
export type Riscos = Record<string, 'x' | 'n' | undefined>;
export function dita(lei: Lei, riscos: Riscos): Diz | null;
export function umaLei(lei: Lei, riscos: Riscos, mundo: Mundo): Mundo;
export function leitura(leis: Lei[], riscos: Riscos, mundo: Mundo): Mundo;
export function comeca(S: { pocos: Partial<Poco>[]; tampa: { aberta?: boolean } }): Mundo;
export function aceita(mundo: Mundo): boolean;
