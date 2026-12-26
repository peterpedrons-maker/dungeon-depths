// (os tipos de arquivoVoltaRegra.js: a volta a «O Arquivo Alto», a gema 4 do capítulo 6)
export interface SalaArquivo {
  frases: { lado: number; tam: string; w: string[] }[];
  tam: Record<string, { peso: number }>;
  pedra: { lado: number };
  dado: number;
  lisa: { w: string[] };
  lei: { k: number };
}
export interface Descanso {
  q: number[];
  r?: number | 'crime' | null;
  lado?: -1 | 0 | 1;
}
export const ENTALHES: number;
export function pesoCrime(S: SalaArquivo): number;
export function descanso(S: SalaArquivo, d: Descanso): { pratos: [number, number]; verdades: number[]; certo: boolean };
export function conta(antes: Descanso[], d: Descanso): boolean;
export function aceita(S: SalaArquivo, ds: Descanso[]): boolean;
