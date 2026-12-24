// Os tipos de porcimaLeitura.js (a regra de «Por Cima das Casas», a s6 do capítulo 4; docs/cap4/puzzles.md §6). JavaScript puro porque o
// verificador (tools/verify_c4_porcimadascasas.mjs) usa o mesmo arquivo.
export interface PorcimaSala {
  casas: readonly { id: string; colar: string }[];
  lugares: Record<string, { gancho: string; casas: readonly string[] }>;
  pedras: Record<string, { nome: string; tamanho: string }>;
  tabuas: Record<string, { frase: readonly string[] }>;
  cabide: readonly string[];
}
// o que os ecos fazem: o que quem pega ergue, o que quem escolhe pega e o que ele escolhe (índices em PEDRAS; -1 = nada), quantas batidas
export interface PorcimaFaz {
  pegaP: number;
  pegaE: number;
  escolhe: number;
  conta: number;
}
// os modelos errados (o verificador: as armadilhas e quem pensa pela metade); a sala passa {}
export interface PorcimaModelo {
  lado?: 'e1' | 'e2';
  igual?: 'e1' | 'e2';
  umaEscolhe?: boolean;
  escolherNaoPega?: boolean;
  pegarSoDoQuePega?: boolean;
  semVazio?: boolean;
  cabideLido?: boolean;
}
export interface PorcimaLeitura {
  GANCHOS: string[];
  NICHOS: string[];
  LUGARES: string[];
  PEDRAS: string[];
  TABUAS: string[];
  TAB: Record<string, string[]>;
  NOME: string[];
  GR: boolean[];
  NI: Record<string, number>;
  GI: Record<string, number>;
  LUG_G: number[];
  faz(n: readonly number[], M?: PorcimaModelo): PorcimaFaz;
  diz(t: string, lugar: string, f: PorcimaFaz, M?: PorcimaModelo): boolean;
  aceita(g: readonly number[], n: readonly number[], M?: PorcimaModelo): boolean;
  indices(ganchos: Record<string, string | null>, nichos: Record<string, string | null>): { g: number[]; n: number[] };
}
export function porcimaLeitura(SALA: PorcimaSala): PorcimaLeitura;
