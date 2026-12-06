// Verifica «Os Quatro Pratos» (capítulo 2, sala 2, nível 3; docs/cap2/puzzles.md, 2ª rodada: a régua começa mais alto).
// Uso: node tools/verify_c2_pratos.mjs
// Só Peso. Duas estações, regra e torção (a fileira de The Witness dentro da sala):
//   REGRA (a 1ª metade, a balança SOLTA, sem punição): quatro balancinhas em fila; no prato da esquerda de cada uma, pedras presas (o tamanho é o
//     peso: PEQUENO = 1, GRANDE = 2); o da direita, vazio, com o encaixe do dado. MAIS acende no prato que desce, MENOS no que sobe, IGUAL no
//     poste com a balança no meio. A grade do meio da sala: «IGUAL DOIS PEQUENO CONFIRMADO». Ensina quanto o dado pesa: como um GRANDE, como
//     DOIS PEQUENO. A armadilha: a balança do GRANDE também fica no meio (IGUAL acende, DOIS e PEQUENO não: o erro mostra a palavra que falta).
//   TORÇÃO (a porta, a balança TRAVADA): outras quatro balanças, agora com pinos de ferro; o dado de Peso descansando num prato manda a Casa pesar
//     (a regra do julgamento de todo o capítulo, 1.4 item 3, aprendida aqui sem frase nenhuma). A porta: «IGUAL TRÊS PEQUENO CONFIRMADO».
//     O que muda: há pedra presa TAMBÉM no prato do encaixe. O dado pesa junto com o que já está no prato dele.
//     Certo: os pinos saem, a balança assenta no meio, a porta abre. Errado (a lei L2/L3, DESIGN.md §159): os pinos NÃO saem, nada pende e nada
//     acende; a Casa recusa e, no escuro, a sala inteira volta ao começo (a grade do meio desce, o jogador volta à entrada). Só «sim» ou «não».
const PESO = { P: 1, G: 2 };
const DADO = 2;
const soma = (a) => a.reduce((s, x) => s + PESO[x], 0);
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const lugares = (BAL) => BAL.flatMap((_, i) => [{ i, lado: 'dir' }, { i, lado: 'esq' }]);
// a frase «IGUAL n PEQUENO»: IGUAL acende com a balança do dado no meio; «n PEQUENO» com o prato do OUTRO lado com exatamente n pequenos e nada mais
const julga = (BAL, l, n, dado = DADO) => {
  const b = BAL[l.i];
  const e = soma(b.esq) + (l.lado === 'esq' ? dado : 0);
  const d = soma(b.dir) + (l.lado === 'dir' ? dado : 0);
  const outro = l.lado === 'dir' ? b.esq : b.dir;
  const igual = e === d;
  const nPeq = outro.length === n && outro.every((x) => x === 'P');
  return { igual, nPeq, abre: igual && nPeq, e, d, mostra: e === d ? 'no meio' : e > d ? 'esquerda desce' : 'direita desce' };
};
console.log('A regra (a 1ª metade, balança solta): quanto o dado pesa');
const REGRA = [
  { nome: 'A (um pequeno)', esq: ['P'], dir: [] },
  { nome: 'B (dois pequenos)', esq: ['P', 'P'], dir: [] },
  { nome: 'C (um grande)', esq: ['G'], dir: [] },
  { nome: 'D (um grande e um pequeno)', esq: ['G', 'P'], dir: [] },
];
{
  const L = lugares(REGRA);
  const abrem = L.filter((l) => julga(REGRA, l, 2).abre);
  check(abrem.length === 1 && abrem[0].i === 1 && abrem[0].lado === 'dir', 'um lugar só levanta a grade do meio: o dado no prato vazio da balança B (dois pequenos)');
  const soIgual = L.filter((l) => julga(REGRA, l, 2).igual && !julga(REGRA, l, 2).nPeq);
  check(soIgual.length === 1 && soIgual[0].i === 2, 'a armadilha: na balança C (um grande) o dado também fica no meio; IGUAL acende, mas DOIS e PEQUENO ficam apagados');
  REGRA.forEach((b, i) => console.log(`    ${b.nome}: ${soma(b.esq)} × ${DADO} → ${julga(REGRA, { i, lado: 'dir' }, 2).mostra}`));
  check(REGRA.filter((b) => soma(b.esq) === DADO).length === 2, 'o dado (2) nivela DUAS balanças: «o dado pesa como um GRANDE e como DOIS PEQUENO» se vê, não se diz');
  console.log(`  custo: ${L.length} lugares, sem punição (é a estação que ensina; a balança solta responde na hora, de propósito)`);
}
console.log('A torção (a porta, balança travada): o dado pesa junto com o que já está no prato dele');
const PORTA = [
  { nome: 'W', esq: ['P', 'P', 'P'], dir: [] }, // o óbvio: os três pequenos estão ali
  { nome: 'X', esq: ['P', 'P', 'P'], dir: ['P'] }, // a resposta: o dado e o pequeno preso pesam três pequenos
  { nome: 'Y', esq: ['G', 'P'], dir: ['P'] }, // IGUAL, mas não com três pequenos
  { nome: 'Z', esq: ['P', 'P', 'P'], dir: ['G'] }, // o dado e o grande passam do ponto
];
{
  const L = lugares(PORTA);
  const abrem = L.filter((l) => julga(PORTA, l, 3).abre);
  check(abrem.length === 1 && PORTA[abrem[0].i].nome === 'X' && abrem[0].lado === 'dir', `um lugar só abre a porta, entre ${L.length}: o dado no prato da direita da balança X (onde já há um pequeno preso)`);
  PORTA.forEach((b, i) => {
    const j = julga(PORTA, { i, lado: 'dir' }, 3);
    console.log(`    ${b.nome}: esquerda ${soma(b.esq)} × direita ${soma(b.dir)} + o dado → ${j.mostra}${j.igual && !j.nPeq ? ' (IGUAL acende, TRÊS PEQUENO não)' : ''}`);
  });
  const w = julga(PORTA, { i: 0, lado: 'dir' }, 3);
  check(!w.igual && w.mostra === 'esquerda desce', 'o óbvio (a balança W, «onde estão os três pequenos»): o dado SOBE; o erro mostra que o dado sozinho pesa menos que três pequenos');
  const y = julga(PORTA, { i: 2, lado: 'dir' }, 3);
  check(y.igual && !y.nPeq, 'a balança Y fica no meio (o dado e o pequeno contra o grande e o pequeno): IGUAL acende, TRÊS PEQUENO não; o erro mostra qual palavra mente');
  const z = julga(PORTA, { i: 3, lado: 'dir' }, 3);
  check(!z.igual && z.mostra === 'direita desce', 'a balança Z (o dado com o grande preso): o prato do dado DESCE');
  // a regra aprendida na 1ª metade é necessária: se o dado pesasse como um pequeno (1) ou como três (3), a resposta seria outra
  for (const w2 of [1, 3]) {
    const r = L.filter((l) => julga(PORTA, l, 3, w2).abre).map((l) => PORTA[l.i].nome + ' ' + l.lado);
    check(!r.includes('X dir'), `se o dado pesasse ${w2}, a resposta seria ${r.join(', ') || 'nenhuma'}: o peso dele, aprendido na 1ª metade, é parte da dedução`);
  }
  // quem ignora a pedra presa no prato do dado (só olha o outro lado) não acha resposta nenhuma
  const semPresa = PORTA.map((b) => ({ ...b, dir: [] }));
  const r0 = lugares(semPresa).filter((l) => julga(semPresa, l, 3).abre);
  check(r0.length === 0, 'quem não conta a pedra presa junto com o dado (só olha o outro prato) não acha lugar nenhum: o que já está no prato pesa');
  // o custo de testar: cada erro = pôr o dado, o veredito (~3 s), o escuro (2,5 s) e os pinos voltando (~2 s)
  const seg = 2 + 3 + 2.5 + 2;
  console.log(`  chutar: ${L.length} lugares, ~${((L.length + 1) / 2).toFixed(1)} tentativas de ~${seg} s; só nos pratos vazios ou com pedra presa do lado do encaixe: 4`);
  console.log('  (nível 3: duas regras juntas, o peso do dado e o prato que soma, e é preciso deduzir antes de pôr; testar é barato, mas cada erro apaga a luz)');
}
console.log(fail ? '\nFALHOU' : '\nOK: Os Quatro Pratos: a regra tem um lugar só, a torção tem um lugar só, e as armadilhas mostram o porquê.');
process.exit(fail ? 1 : 0);
