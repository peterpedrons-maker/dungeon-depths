// Os tipos de patioLeitura.js (a regra de «O Pátio Partido», a s7 do capítulo 4; docs/cap4/puzzles.md §7). JavaScript puro porque o verificador
// (tools/verify_c4_patiopartido.mjs) usa o mesmo arquivo.
export interface PatioSala {
  estelas: Record<string, readonly string[]>;
  tela: { lugares: readonly { id: string }[] };
  laje: { sul: string; norte: string };
}
// os modelos errados (o verificador: as armadilhas); a sala passa {}
export interface PatioModelo {
  soFrente?: boolean;
  semAvesso?: boolean;
}
export interface PatioLeitura {
  ST: Record<string, readonly string[]>;
  LUG: string[];
  NOMES: Record<string, string[]>;
  lerFora(arr: readonly string[]): string[];
  lerDentro(arr: readonly string[]): string[];
  faz(w: readonly string[]): string | null;
  julga(arr: readonly string[], m?: PatioModelo): string | null;
  nomeia(c: string, n: string): string | null;
  verdade(f: readonly string[], nm?: (c: string, n: string) => string | null): boolean;
}
export function patioLeitura(SALA: PatioSala, o?: { fam?: (w: string) => string; nome?: (w: string) => string }): PatioLeitura;
