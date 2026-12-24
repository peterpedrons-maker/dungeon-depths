// A REGRA DE «QUASE SEM SOM» (capítulo 5, s15; docs/cap5/puzzles.md §15). Num lugar só: a sala (rooms/c5quasesemsom.ts) e o verificador
// (tools/verify_c5_quasesemsom.mjs) chamam daqui. Sem Three.js.
// O MUNDO DE CIMA e o DO REFLEXO têm, cada um, a sua linha de números e as suas lanternas. Os lugares são os mesmos nos dois: as casas '0'..'4' da linha e os
// dois nichos, 'x' (só tem pedra em cima) e 'y' (só tem pedra no reflexo).
//   estado = { cima: { lugar: número | null }, baixo: { lugar: número | null } }
export const LUGARES = ['0', '1', '2', '3', '4', 'x', 'y'];
export const comeca = (S) => ({ cima: { ...S.comeco.cima }, baixo: { ...S.comeco.baixo } });

// a TROCA entre dois lugares acontece nos dois mundos ao mesmo tempo. Em cada um vale a lei de sempre das palavras: uma palavra não troca com o vazio
export function troca(e, a, b) {
  for (const m of [e.cima, e.baixo]) if (m[a] !== null && m[b] !== null) [m[a], m[b]] = [m[b], m[a]];
  return e;
}
// trocar `a` com `b` muda alguma coisa em algum dos mundos?
export const muda = (e, a, b) => a !== b && [e.cima, e.baixo].some((m) => m[a] !== null && m[b] !== null);

// a linha «n ACIMA n ACIMA n ACIMA n ACIMA n» diz a verdade sobre as lanternas (número → distância do chão)? No reflexo, ACIMA refletido se lê ABAIXO e quanto mais
// longe do chão, mais embaixo se vê a lanterna: dá na mesma conta
export function verdade(linha, alturas) {
  for (let k = 0; k < 5; k++) if (linha[k] === null || !(linha[k] in alturas)) return false;
  for (let k = 0; k < 4; k++) if (!(alturas[linha[k]] > alturas[linha[k + 1]])) return false;
  return true;
}
export const abre = (S, e) => verdade(e.cima, S.lanternas.cima) && verdade(e.baixo, S.lanternas.baixo);

// ── A CONSTELAÇÃO C11 (só no reflexo): cinco estrelas nas casas 1, 3, 4, 5 e 7 da grade; a do meio é a única que não é ponta. O rastro do ENTÃO faz os traços
const lado = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const tracos = (ids) => [...new Set(ids.slice(1).map((q, i) => lado(ids[i], q)))].sort();
export const fechaC11 = (S, ids) => !!ids && tracos(ids).join() === S.c11.tracos.map(([a, b]) => lado(String(a), String(b))).sort().join();
