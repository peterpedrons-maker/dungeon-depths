// A REGRA DO TOQUE DA TROCA (a face 4, EM VEZ DE; docs/cap4/puzzles.md §M.3; docs/REGRAS_FACES.md §2). Num lugar só: o motor
// (src/scene/engine/troca.ts) chama daqui, e o verificador (tools/verify_troca.mjs) roda esta função e a do modelo de referência
// (tools/troca_modelo.mjs, `toque`) na mesma bateria de seqüências: as duas têm de dizer o mesmo.
//
// `marca` = o id da casa marcada, ou null; `alvo` = o id da casa tocada; `casas` = o que o motor sabe de cada casa agora, por id:
//   { especie: 'coisa' | 'palavra' | 'fogo', colar?: string, familia?: string, nunca?: boolean, presa?: boolean, ativa?: boolean }
//   (`presa` = não troca agora: o jogador em cima ou dentro, o eco nela, o dado parado nela, a sala a segura; `ativa` = false: agora não é casa)
// Devolve { r: 'quica' | 'marca' | 'desmarca' | 'troca', a?, b? } (na troca: a = a marcada, b = a tocada).
//
// A ORDEM (§M.3):
//   1. a casa é `nunca` (a palavra de frase com CONFIRMADO, a marca da frase): QUICA (a marca, se houver, fica);
//   2. a casa está presa (o jogador, o eco, o dado parado, a sala): QUICA;
//   3. não há marca: MARCA esta;
//   4. a marca é esta: DESMARCA;
//   5. há marca noutra: se a marcada ainda é casa (ativa, solta), da mesma espécie e do mesmo colar (palavras: da mesma família), TROCA; senão,
//      QUICA e a marca fica.
// (A regra 6, «recolher com o dado na mão desfaz a marca», é um gesto, não um toque: mora no motor, `trocaAoRecolher`.)

// o que cabe na casa: a espécie e o colar (coisa), a família (palavra); o fogo cabe em todo fogo
export const cabe = (c) => (c.especie === 'palavra' ? `palavra:${c.familia ?? ''}` : c.especie === 'fogo' ? 'fogo' : `coisa:${c.colar ?? ''}`);

export function regraToque(marca, alvo, casas) {
  const c = casas[alvo];
  if (!c) return { r: 'quica' };
  if (c.nunca) return { r: 'quica' };
  if (c.presa) return { r: 'quica' };
  if (marca === null || marca === undefined) return { r: 'marca' };
  if (marca === alvo) return { r: 'desmarca' };
  const m = casas[marca];
  if (!m || m.ativa === false || m.presa || m.nunca) return { r: 'quica' };
  if (cabe(m) !== cabe(c)) return { r: 'quica' };
  return { r: 'troca', a: marca, b: alvo };
}
