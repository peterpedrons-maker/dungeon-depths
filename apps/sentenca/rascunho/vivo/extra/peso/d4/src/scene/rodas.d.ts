// Os tipos de rodas.js (a regra de «Céu Pequeno», a s16 do capítulo 4; docs/cap4/puzzles.md §16). JavaScript puro porque o verificador (Node, sem
// build) usa o mesmo arquivo.
export interface RodasSala {
  quadro: { z0: number; y0: number; passo: number };
  eixos: { id: string; f: number; c: number; fixa?: string }[];
  sentido: { porta: number; tranca: number };
}
export type RodasEm = Record<string, string | null | undefined>;
export function rodasRegra(SALA: RodasSala): {
  pos: Record<string, [number, number]>;
  IDS: string[];
  VIZ: Record<string, string[]>;
  FIXA: Record<'prato' | 'porta' | 'tranca' | 'grampo', string>;
  LIVRES: string[];
  puxa(tem: (id: string) => boolean): { lado: Record<string, number>; trava: boolean };
  cheio(em: RodasEm): (id: string) => boolean;
  anda(em: RodasEm): boolean;
};
