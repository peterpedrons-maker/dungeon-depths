// Os tipos de gizLer.js (a Casa lê um glifo escrito a giz numa casa lisa; DESIGN.md §139). O código é JavaScript puro porque o verificador
// (tools/verify_c2_lacuna.mjs) usa o mesmo arquivo.
export interface GizPeca {
  kind: 'ponto' | 'barra' | 'risco';
  u: number;
  v: number;
  w: number;
  h: number;
  n: number;
}
export const GIZ: { LIGA: number; PONTO: number; BARRA_MIN: number; BARRA_FINA: number };
export function lerGlifo(pts: [number, number][], H: number, lex: readonly { id: string; g?: { F?: string; s?: number; p: number[]; ring: number[]; l: [number, number][] } }[]): { id: string | null; pecas: GizPeca[]; motivo: string };
