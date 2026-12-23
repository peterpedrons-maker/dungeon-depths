// Os tipos de sozinhaLuz.js (a luz de «Sozinha», a s15 do capítulo 3; DESIGN.md §216). JavaScript puro porque o verificador
// (tools/verify_c3_sozinha.mjs) usa o mesmo arquivo.
export declare const GRADE: { x0: number; z0: number; passo: number; ni: number; nj: number; y: number };
export declare const DIRS: [number, number][];
export declare const M0: [number, number];
export declare const COLUNA: [number, number];
export declare const FILA_PORTA: number;
export declare const PILARES: { id: string; i: number; j: number }[];
export declare const INICIO: { m0: number; m: number[] };
export declare function xz(i: number, j: number): [number, number];
export declare function reflete(m: number, d: number): number;
export type Peso = null | 'e' | 'd';
export interface Traco {
  ok: boolean;
  pts: [number, number][];
  bate: number[];
  passa: number[];
  fim: 'disco' | 'parede' | 'coluna' | 'receptor' | 'dado' | 'fio' | 'laço'; // i18n-ok (estados internos)
  d: number;
}
export declare function traca(m0: number, m: number[], peso: Peso[]): Traco;
