export type Lado = 'e' | 'f';
export interface Seda {
  folhas: { e: string; f: string }[];
  fora: boolean[];
  espera: boolean[];
  fogo: Record<Lado, boolean>;
}
export type Soma = (minha: string, deLa: string) => string | null;
export function fazSoma(lexico: readonly unknown[]): Soma;
export function leitura(est: Seda, lado: Lado, soma: Soma): (string | null)[];
export function abre(S: { diz: Record<Lado, string[]> }, est: Seda, soma: Soma): boolean;
export function igual(est: Seda, soma: Soma): boolean;
export function comeco(S: { folhas: { e: string; f: string }[]; fogo: Record<Lado, boolean> }): Seda;
