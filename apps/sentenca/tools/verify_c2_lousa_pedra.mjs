// Verifica «A Lousa de Pedra» (capítulo 2, sala 5, nível 4; docs/cap2/puzzles.md). Uso: node tools/verify_c2_lousa_pedra.mjs
// Fogo + Peso: ESCREVER COM PESO. No chão, placas numa grade 3×3 (casas 0..8, linha a linha, como os glifos; vendo a porta em cima). Uma placa
// afundada é um PONTO. Sobre a grade, numa viga, pedras penduradas por cordas: uma corda segura uma pedra sozinha ou uma BARRA de ferro com uma
// pedra em cada ponta (duas casas de uma vez). O dado de Fogo queima a corda e as pedras caem nas placas e FICAM (até a Casa recolher tudo). O dado
// de Peso afunda UMA placa, só enquanto está nela. A plaquinha «ACENDER N» diz quantas cordas se pode queimar (os soquetes contam, como no Fio de
// Fogo). Quando as queimas acabaram e o dado descansa numa placa, a Casa lê a grade (a casa lisa da frase copia ao vivo, como na Lousa). Errou:
// escuro, as pedras sobem de volta e as cordas ficam frias.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));
const pts = (id) => [...W[id].g.p].sort((a, b) => a - b).join();
const LOUSAS = [
  { nome: 'Lousa 1 · copiar DOIS · «ACENDER UM»', alvo: 'n2', queimas: 1, cordas: [[0], [4], [0, 4]], solucao: '0|8' },
  { nome: 'Lousa 2 · copiar TRÊS · «ACENDER UM»', alvo: 'n3', queimas: 1, cordas: [[0, 8], [4], [2, 4]], solucao: '0|4' },
  // a porta: «ACENDER DOIS» e o glifo CINCO grande sobre o arco
  { nome: 'Porta · CINCO · «ACENDER DOIS»', alvo: 'n5', queimas: 2, cordas: [[4], [4, 6], [0, 2], [5, 7], [8], [3, 5]], solucao: '1,2|8' },
];
const combos = (n, k, st = 0) => (k === 0 ? [[]] : Array.from({ length: n - st }, (_, i) => i + st).flatMap((i) => combos(n, k - 1, i + 1).map((c) => [i, ...c])));
const escreve = (L, ch, d) => [...new Set([...ch.flatMap((i) => L.cordas[i]), ...(d == null ? [] : [d])])].sort((a, b) => a - b).join();
let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
for (const L of LOUSAS) {
  console.log(L.nome);
  const alvo = pts(L.alvo);
  const sols = [];
  let tot = 0;
  for (const ch of combos(L.cordas.length, L.queimas))
    for (const d of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
      tot++;
      if (escreve(L, ch, d) === alvo) sols.push(`${ch.join()}|${d}`);
    }
  check(sols.length === 1 && sols[0] === L.solucao, `uma resposta só entre ${tot}: queimar ${sols[0]?.split('|')[0].split(',').map((i) => JSON.stringify(L.cordas[+i])).join(' + ')} e o dado na casa ${sols[0]?.split('|')[1]}`);
  // o dado é sempre um ponto: só com pedras não se escreve
  const soPedras = combos(L.cordas.length, L.queimas).some((ch) => escreve(L, ch, null) === alvo);
  check(!soPedras, 'só com pedras não dá: o dado tem de ser um dos pontos (o Peso entra por último, depois do Fogo)');
  if (L.alvo === 'n3') {
    const iscaCentro = [null, 0, 1, 2, 3, 5, 6, 7, 8].some((d) => escreve(L, [1], d) === alvo);
    check(!iscaCentro, 'a pedra sozinha do CENTRO é a isca: com ela, sobram dois cantos e um dado só');
  }
  if (L.alvo === 'n5') {
    const umaQueima = combos(L.cordas.length, 1).some((ch) => [null, 0, 1, 2, 3, 4, 5, 6, 7, 8].some((d) => escreve(L, ch, d) === alvo));
    check(!umaQueima, 'com uma queima só é impossível');
    const dadoNoMeio = combos(L.cordas.length, 2).some((ch) => escreve(L, ch, 4) === alvo);
    check(!dadoNoMeio, 'o hábito da lousa 2 («o dado é o centro») não fecha: com o dado no meio, nenhum par de cordas dá os quatro cantos');
    const comIsca = combos(L.cordas.length, 2).filter((ch) => ch.includes(0) || ch.includes(4)).some((ch) => [null, 0, 1, 2, 3, 4, 5, 6, 7, 8].some((d) => escreve(L, ch, d) === alvo));
    check(!comIsca, 'as pedras sozinhas (a do centro e a do canto da frente à direita) são iscas: a do canto é o lugar do DADO');
    console.log(`    chutar: ${tot} combinações; ao acaso, ~${tot / 2} tentativas, cada uma com escuro e as pedras subindo de volta (~10 s): mais de 10 min`);
  }
}
console.log(fail ? '\nFALHOU' : '\nOK: A Lousa de Pedra tem uma resposta por lousa e as iscas fecham.');
process.exit(fail ? 1 : 0);
