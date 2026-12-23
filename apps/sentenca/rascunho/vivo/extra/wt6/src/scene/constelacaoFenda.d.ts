// Os tipos de constelacaoFenda.js (a constelação da fenda, a gema da s9 «Pela Metade»; DESIGN.md §204). JavaScript puro porque o verificador
// (tools/verify_c3_pelametade.mjs) usa o mesmo arquivo.
export interface Lume {
  x: number;
  y: number;
  z: number;
  no: boolean;
  a: number;
  b: number;
}
export function lumes(
  o: {
    olho: [number, number, number];
    sentido: 1 | -1;
    k: number;
    passo?: number;
    recuo?: number;
    paredes: { leste: number; oeste: number; norte: number; sul: number; teto: number; fundo: number };
  },
  g: { p?: number[]; l?: [number, number][] },
): Lume[];
export function projeta(p: [number, number, number], sentido: 1 | -1, luz: Lume): [number, number] | null;
export function brilho(p: [number, number, number], luz: Lume, olho: [number, number, number], cone: [number, number]): number;
