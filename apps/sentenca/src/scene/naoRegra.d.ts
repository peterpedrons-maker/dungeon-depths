// (os tipos de naoRegra.js: a regra do Atravessar, docs/REGRAS_FACES.md §4)
export type Caixa6 = [number, number, number, number, number, number];
export type P3 = [number, number, number];
export type EstadoNao = 'e' | 'nao' | 'espera';
export const FOLGA: number;
export function encosta(c: Caixa6, a: P3, b: P3, r: number): number | null;
export function primeira(coisas: { id: string; caixa: Caixa6; confirmado?: boolean }[], solidos: Caixa6[], a: P3, b: P3, r: number): { id: string; u: number; como: 'crava' | 'quica' } | null;
export function segue(estado: EstadoNao, riscada: boolean, dentro: boolean): EstadoNao;
export function pessoaDentro(caixas: Caixa6[], p: P3, r: number, h: number): boolean;
export function caixaDentro(caixas: Caixa6[], q: Caixa6, folga?: number): boolean;
