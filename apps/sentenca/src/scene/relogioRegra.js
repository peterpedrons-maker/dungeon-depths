// O RELÓGIO de «Bem Encerado» (capítulo 5, s9; docs/cap5/puzzles.md §9): as peças que a sala dá ao Deslizar. Num lugar só, sem Three.js: a sala
// (rooms/c5bemencerado.ts) e o verificador (tools/verify_c5_bemencerado.mjs) chamam daqui. Quem leva a luz de peça em peça é a regra de sempre (entaoRegra.js).
//
// Um TAMBOR tem seis dentes, de ZERO a CINCO. A luz que chega o vira um dente. De CINCO ele cai em ZERO e BATE: só então ele acontece, e a luz segue.
export const DENTES = 6;
export function vira(n) {
  const m = (n + 1) % DENTES;
  return { n: m, bate: m === 0 };
}
// os tambores mostram o que se pede? (`quer`: { id: número })
export const confere = (mostra, quer) => Object.keys(quer).every((id) => mostra[id] === quer[id]);
// a pressa do relógio: as primeiras voltas no passo da luz, e depois ele embala (`t` = segundos desde a alavanca)
export const pressa = (t) => (t < 7 ? 1 : Math.min(5, 1 + (t - 7) * 0.8));
