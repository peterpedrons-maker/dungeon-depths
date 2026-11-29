// Verifica «Os Quatro Pratos» (capítulo 2, sala 2, nível 2; docs/cap2/puzzles.md). Uso: node tools/verify_c2_pratos.mjs
// Só Peso. Quatro balancinhas em fila; no prato da ESQUERDA de cada uma há pedras fixas (o tamanho é o peso, como na Balança do cap. 1:
// PEQUENO = 1, GRANDE = 2); o prato da DIREITA está vazio, com um encaixe para o dado. O dado de Peso pesa como uma pedra GRANDE (2): é o que
// esta sala ensina. Cada prato tem uma plaquinha: a do prato que DESCE acende MAIS, a do que SOBE acende MENOS; parada no meio, acende o IGUAL do
// poste. A porta: «IGUAL DOIS PEQUENO CONFIRMADO» (iguale dois pequenos). IGUAL acende quando a balança do dado fica no meio; DOIS e PEQUENO, quando
// o prato do outro lado tem exatamente dois pequenos. Só com as três palavras acesas a porta abre (sem punição: é a 2ª sala do capítulo).
// Armadilha: a balança do GRANDE também fica no meio com o dado (IGUAL acende), mas DOIS PEQUENO não: o erro mostra qual palavra não é verdade.
const PESO = { P: 1, G: 2 };
const DADO = 2;
const BAL = [
  { nome: 'A (um pequeno)', esq: ['P'] },
  { nome: 'B (dois pequenos)', esq: ['P', 'P'] },
  { nome: 'C (um grande)', esq: ['G'] },
  { nome: 'D (um grande e um pequeno)', esq: ['G', 'P'] },
];
const soma = (a) => a.reduce((s, x) => s + PESO[x], 0);
const estado = (esq, dir) => (esq === dir ? 'IGUAL' : esq > dir ? 'esq MAIS / dir MENOS' : 'esq MENOS / dir MAIS');
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
// onde o dado pode ficar: em nenhum lugar, ou num dos dois pratos de uma das quatro balanças
const lugares = [null, ...BAL.flatMap((_, i) => [{ i, lado: 'dir' }, { i, lado: 'esq' }])];
const porta = (l, dado = DADO) => {
  if (!l) return { igual: false, dois: false, abre: false };
  const b = BAL[l.i];
  const e = soma(b.esq) + (l.lado === 'esq' ? dado : 0);
  const d = l.lado === 'dir' ? dado : 0;
  const igual = e === d;
  const outro = l.lado === 'dir' ? b.esq : [];
  const dois = outro.length === 2 && outro.every((x) => x === 'P');
  return { igual, dois, abre: igual && dois, e, d };
};
const abrem = lugares.filter((l) => porta(l).abre);
check(abrem.length === 1 && abrem[0].i === 1 && abrem[0].lado === 'dir', 'um lugar só abre a porta: o dado no prato vazio da balança B (dois pequenos)');
const soIgual = lugares.filter((l) => l && porta(l).igual && !porta(l).dois);
check(soIgual.length === 1 && soIgual[0].i === 2, 'a armadilha: na balança C (um grande) o dado também fica no meio; acende IGUAL, mas DOIS e PEQUENO ficam apagados');
console.log('  o que cada balança mostra com o dado no prato vazio:');
BAL.forEach((b, i) => console.log(`    ${b.nome}: ${soma(b.esq)} × ${DADO} → ${estado(soma(b.esq), DADO)}`));
check(estado(1, DADO).includes('dir MAIS') && estado(3, DADO).includes('dir MENOS'), 'as balanças A e D ensinam MAIS e MENOS pelo efeito (o prato do dado desce na A e sobe na D)');
// o que a sala ensina: só com o dado pesando 2 a B e a C ficam no meio ao mesmo tempo
for (const w of [1, 2, 3]) {
  const meio = BAL.map((b, i) => (soma(b.esq) === w ? b.nome[0] : null)).filter(Boolean);
  console.log(`  se o dado pesasse ${w}: ficariam no meio ${meio.join(', ') || 'nenhuma'}`);
}
check(BAL.filter((b) => soma(b.esq) === DADO).length === 2, 'o dado (2) nivela DUAS balanças: «o dado pesa como um GRANDE e como DOIS PEQUENO» se vê, não se diz');
const chutes = lugares.filter(Boolean).length;
console.log(`  custo do chute: ${chutes} lugares para o dado; testar um por um acha em média ${((chutes + 1) / 2).toFixed(1)} (sem punição: nível 2, dá para vencer por tentativa)`);
console.log(fail ? '\nFALHOU' : '\nOK: Os Quatro Pratos têm um lugar só e a armadilha mostra o porquê.');
process.exit(fail ? 1 : 0);
