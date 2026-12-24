// A REGRA DE «BOCA FECHADA» (capítulo 6, s3; docs/cap6/puzzles.md §4), pura: o jogo (rooms/c6bocafechada.ts) e o verificador (tools/verify_c6_bocafechada.mjs)
// usam esta. Uma FRASE fala de coisas e das três salas: SEM (não estão na mesma sala), COM (estão), FORA (não está NESTA sala, a em que a frase está escrita).
// Riscado o NÃO de dentro da palavra, SEM diz COM e FORA diz DENTRO. O DADO é uma coisa como as outras: está na sala onde o dado está de verdade
// (0 = em nenhuma das três). O eco não é o dado.

// frase = { cela: 1|2|3, diz: 'sem'|'com'|'fora', a, b? }; onde = { mesa: 1, ... }; dado = 0 a 3; semNao = o NÃO dela está riscado
export function dizVerdade(frase, onde, dado, semNao) {
  const em = (x) => (x === 'dado' ? dado : onde[x]);
  if (frase.diz === 'fora') return (em(frase.a) !== frase.cela) !== semNao;
  const juntos = em(frase.a) === em(frase.b) && em(frase.a) !== 0;
  return (frase.diz === 'com' ? juntos : !juntos) !== semNao;
}
// as três salas dizem a verdade? `riscado(id)`: o NÃO da frase não é; `mudo(id)`: a frase inteira não é (não diz nada, nem verdade)
export function tresVerdades(frases, onde, dado, riscado, mudo) {
  return frases.every((f) => !mudo(f.id) && dizVerdade(f, onde, dado, riscado(f.id)));
}
// as palavras talhadas, e as que se leem com o NÃO riscado
const NUA = { sem: 'com', fora: 'dentro' };
export const palavras = (f) => [f.a, f.diz, ...(f.b ? [f.b] : []), ...(f.conf ? ['conf'] : [])];
export const semONao = (w) => NUA[w] ?? null;
