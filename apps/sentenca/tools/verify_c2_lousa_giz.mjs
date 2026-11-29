// Verifica «A Lousa de Giz» (capítulo 2, sala 13, nível 7; docs/cap2/puzzles.md). Uso: node tools/verify_c2_lousa_giz.mjs
// Fogo + Peso + giz: escrever um VERBO. A grade de placas da Lousa de Pedra (sala 5) de novo: PONTOS = placas afundadas (pedras que caem das
// cordas queimadas e o dado de Peso). Agora as LINHAS: o giz risca no chão de uma placa a outra, e a Casa lê o risco como a canaleta queimada do
// Fio de Fogo (verbo = pontos e linhas; número = só pontos). A porta: «ACENDER DOIS» e, sobre o arco, o glifo JULGAR (o poste e o travessão de uma
// balança: as linhas 1–7 e 3–5), que um mural ao lado mostra embaixo de uma balança com um dado no prato.
// A armadilha: a cruz de PONTOS (1, 3, 4, 5, 7) é MAIS, a cruz da Ponte de Madeira; a de LINHAS, com o centro vazio, é JULGAR.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));
const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const glifo = (id) => {
  const g = W[id].g;
  return { p: [...new Set([...(g.p || []), ...(g.l || []).flat()])].sort((a, b) => a - b).join(), l: (g.l || []).map(([a, b]) => ln(a, b)).sort().join() };
};
const JULGAR = glifo('julgar');
const MAIS = glifo('mais');
const CORDAS = [[3, 4, 5], [3, 7], [0, 1, 2], [1, 7], [7, 8], [1, 2]]; // trinca do meio, barra 3–7, trinca de cima, barra 1–7 (o poste), 7–8, 1–2
const QUEIMAS = 2;
const combos = (n, k, st = 0) => (k === 0 ? [[]] : Array.from({ length: n - st }, (_, i) => i + st).flatMap((i) => combos(n, k - 1, i + 1).map((c) => [i, ...c])));
const pontos = (ch, d) => [...new Set([...ch.flatMap((i) => CORDAS[i]), ...(d == null ? [] : [d])])].sort((a, b) => a - b).join();
// a Casa lê: pontos iguais aos do glifo E linhas iguais às do glifo (as linhas de giz só contam ligando dois pontos)
const le = (p, linhas, alvo) => p === alvo.p && linhas === alvo.l;
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
check(JULGAR.p === '1,3,5,7' && JULGAR.l === '1-7,3-5', `JULGAR no léxico: pontos ${JULGAR.p}, linhas ${JULGAR.l} (o centro fica vazio)`);
const sols = [];
let tot = 0;
let maisN = 0;
for (const ch of combos(CORDAS.length, QUEIMAS))
  for (const d of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    tot++;
    const p = pontos(ch, d);
    if (le(p, JULGAR.l, JULGAR)) sols.push({ ch, d });
    if (p === MAIS.p) maisN++;
  }
check(sols.length === 1, `uma resposta só entre ${tot}: queimar ${sols.map((s) => s.ch.map((i) => JSON.stringify(CORDAS[i])).join(' + ') + ` e o dado na casa ${s.d}`).join(' | ')}`);
check(sols[0] && sols[0].ch.join() === '1,3' && sols[0].d === 5, '...as barras 3–7 e 1–7 (as duas põem pedra no 7) e o dado no 5; depois o giz: 1–7 e 3–5');
check(maisN > 0, `${maisN} jeitos de queimar dão os pontos da cruz MAIS (a trinca do meio é a isca): com as linhas por cima, a Casa não lê nada`);
check(!le(MAIS.p, JULGAR.l, JULGAR), 'a cruz de pontos com as linhas de giz não é JULGAR: o centro tem de ficar vazio');
check(!combos(CORDAS.length, 1).some((ch) => [null, 0, 1, 2, 3, 4, 5, 6, 7, 8].some((d) => pontos(ch, d) === JULGAR.p)), 'com uma queima só é impossível');
check(!combos(CORDAS.length, QUEIMAS).some((ch) => pontos(ch, null) === JULGAR.p), 'só com pedras não dá: o dado é um dos pontos (e o último a pousar)');
check(!le(JULGAR.p, '', JULGAR), 'só os pontos, sem o giz, não é JULGAR: são quatro pontos soltos, que não são palavra nenhuma');
console.log(`  chutar: ${tot} combinações de cordas e dado, e as linhas por cima; cada erro: escuro, as pedras sobem, o giz do chão é apagado`);
console.log(fail ? '\nFALHOU' : '\nOK: A Lousa de Giz escreve JULGAR de um jeito só, e a cruz MAIS é a armadilha.');
process.exit(fail ? 1 : 0);
