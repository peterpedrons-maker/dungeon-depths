export const CRUA: 0;
export const MEIA: 1;
export const CINZA: 2;
export interface Fogueira {
  nome: string;
  achas: number;
  cai: string | null;
}
export interface Marca {
  nome: string;
  est: number;
  pedras: string[];
}
export interface Acontece {
  t: number;
  faz: 'acende' | 'apaga' | 'cai' | 'morre';
  qual: string | null;
  em?: string;
}
export interface Corrida {
  ev: Acontece[];
  marcas: Marca[];
  morreu: boolean;
  acesas: number;
  fim: number;
}
export function corre(G: { fogueiras: Fogueira[] }, ordem: (string | null)[]): Corrida;
export function iguais(a: Marca[], b: Marca[]): boolean;
export function veredito(G: { fogueiras: Fogueira[] }, r: Corrida, antes: Marca[]): 'igual' | 'todas' | 'recusa';
export function escrita(casas: (string | null)[]): (string | null)[];
