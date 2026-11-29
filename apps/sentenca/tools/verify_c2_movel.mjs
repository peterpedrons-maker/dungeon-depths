// Verifica «O Móbile» (capítulo 2, sala 14, nível 8; docs/cap2/puzzles.md). Uso: node tools/verify_c2_movel.mjs
// Fogo + Peso + giz. A palavra nova: COLOCAR (o efeito ensina: a frase acende e as pedras caem do funil).
// Uma balança pendurada em outra (um móbile): a viga de CIMA tem, na ponta da esquerda, a viga de BAIXO (com os pratos P e Q) e, na da direita,
// o prato R. Fica tudo nivelado quando P = Q (a viga de baixo) e P + Q = R (a de cima). Pedras GRANDE = 2, PEQUENO = 1, o dado = 2 (s2). As vigas
// são de madeira com cintas e as correntes não contam (a Casa pesa pedras e o dado).
//   P: dois GRANDE presos (4) · em cima, um GRANDE numa corda (queimar = ele cai no prato: +2)
//   Q: um GRANDE preso (2) · em cima, um GRANDE numa corda (+2)
//   R: um GRANDE preso (2) · em cima, um GRANDE numa corda (+2) · EMBAIXO do prato, um GRANDE pendurado numa corda (queimar = ele cai no chão: -2)
//      e, sobre R, um FUNIL com três PEQUENOS à vista, com a frase talhada «COLOCAR ▢ PEQUENO CONFIRMADO» (a casa lisa: o giz escreve o número;
//      o Fogo acende a frase no soquete; a Casa faz: caem N pequenos no prato R; uma vez só, até a Casa repor).
// As vigas ficam TRAVADAS por pinos de ferro até o dado de Peso descansar num prato: é ele que manda a Casa pesar (o julgamento, como a balança da
// Balança Acesa, s7). Certo: os pinos saem, as vigas assentam no meio, o IGUAL de cada eixo acende, a porta abre. Errado: os pinos saem e as vigas
// PENDEM para o lado mais pesado (MAIS e MENOS acendem nos pratos, a palavra da s2), e só então o escuro; as pedras voltam ao lugar.
// Gramática que a sala paga: o número ANTES da coisa é QUANTIDADE («COLOCAR DOIS PEQUENO» = dois pequenos); o número DEPOIS da coisa é NOME («PEGAR
// PEDRA DOIS», A Lacuna, s12). Quem chega da Lacuna com «número = nome» na cabeça lê aqui «coloque o pequeno chamado dois» e não acha pequeno
// nenhum com número (os do funil são lisos): a frase só tem uma leitura.
const MOVEL = {
  P: { f: 4, up: [2], dn: [], cap: 0 },
  Q: { f: 2, up: [2], dn: [], cap: 0 },
  R: { f: 2, up: [2], dn: [2], cap: 3 },
};
const PANS = ['P', 'Q', 'R'];
const DADO = 2;
const cordas = [];
PANS.forEach((p) => {
  MOVEL[p].up.forEach((v, i) => cordas.push({ p, v, id: `${p}:em cima` + (i ? i : '') }));
  MOVEL[p].dn.forEach((v, i) => cordas.push({ p, v: -v, id: `${p}:embaixo` + (i ? i : '') }));
});
const todas = [];
for (let m = 0; m < 1 << cordas.length; m++)
  for (let x = 0; x <= MOVEL.R.cap; x++)
    for (const d of PANS) {
      const W = Object.fromEntries(PANS.map((p) => [p, MOVEL[p].f + (p === 'R' ? x : 0) + (d === p ? DADO : 0)]));
      cordas.forEach((c, k) => {
        if ((m >> k) & 1) W[c.p] += c.v;
      });
      todas.push({ queima: cordas.filter((_, k) => (m >> k) & 1).map((c) => c.id), x, d, W, ok: W.P === W.Q && W.P + W.Q === W.R, baixo: W.P === W.Q, cima: W.P + W.Q === W.R });
    }
let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const sols = todas.filter((t) => t.ok);
const fmt = (s) => `queimar [${s.queima.join(', ') || 'nada'}], COLOCAR ${s.x} PEQUENO, o dado no prato ${s.d} → P ${s.W.P}, Q ${s.W.Q}, R ${s.W.R}`;
check(sols.length === 1, `uma resposta só entre ${todas.length}: ${sols.map(fmt).join(' | ')}`);
const s = sols[0];
check(s && s.queima.join() === 'Q:em cima,R:em cima' && s.x === 2 && s.d === 'R', 'queimar a corda de CIMA do Q e a de CIMA do R, escrever DOIS na casa (COLOCAR DOIS PEQUENO) e pôr o dado no R: 4 = 4 e 8 = 8');
check(s && s.x > 0 && s.x < MOVEL.R.cap, `o número certo não é "tudo o que o funil tem" (${MOVEL.R.cap}): é preciso contar`);
check(!todas.some((t) => t.ok && t.x === 0), 'sem o giz não dá: nenhuma combinação só de cordas e dado nivela as duas vigas');
check(!todas.some((t) => t.ok && !t.queima.length), 'sem o fogo não dá');
// as iscas: a corda de cima do P (ele já pesa 4 e fica certo como está) e a corda de baixo do R (tirar peso do lado que precisa de mais)
check(!sols.some((t) => t.queima.includes('P:em cima')), 'a corda de cima do P é isca: o P é o único prato que já está certo');
check(!sols.some((t) => t.queima.includes('R:embaixo')), 'a corda de baixo do R é isca: queimar todas as cordas («queimar tudo») não fecha');
// a 1ª impressão: "o dado vai no prato vazio/mais leve" (o Q, que começa com 2 contra 4 do P)
check(!sols.some((t) => t.d === 'Q'), 'pôr o dado no Q (o mais leve da viga de baixo) é a 1ª impressão: com ele lá o R precisa de 8 e, com o funil inteiro, só chega a 7');
// o que o erro mostra: as duas vigas pendem separadas (a de baixo e a de cima dizem coisas diferentes)
const soBaixo = todas.filter((t) => t.baixo && !t.cima).length;
const soCima = todas.filter((t) => t.cima && !t.baixo).length;
console.log(`  dos erros, ${soBaixo} acertam só a viga de baixo e ${soCima} só a de cima: o erro mostra QUAL viga e para que lado (MAIS/MENOS nos pratos)`);
// o custo do chute: as escolhas e o tempo de cada uma (queimas ~3 s cada, escrever ~5 s, acender a frase ~2 s, o dado ~2 s, o escuro e a volta das pedras ~8 s)
const custo = (t) => 3 * t.queima.length + (t.x ? 7 : 0) + 2 + 8;
const media = todas.reduce((a, t) => a + custo(t), 0) / todas.length;
console.log(`  chutar: ${todas.length} combinações; ao acaso, ~${Math.round(todas.length / 2)} tentativas de ~${Math.round(media)} s: mais de ${Math.round((todas.length / 2) * media / 60)} min`);
console.log('  deduzir: o P não se mexe (4), então o Q tem de chegar a 4 e o R a 8; o Q só sobe com a corda de cima (+2) ou com o dado (+2), e o R');
console.log('  precisa de 6 a mais: com o dado no Q, o R só chega a 2 + 2 + 3 = 7; então a corda do Q, e o dado vai no R: 2 + 2 + 2 + DOIS = 8.');
console.log(fail ? '\nFALHOU' : '\nOK: O Móbile tem uma resposta só; giz, fogo e peso são todos necessários.');
process.exit(fail ? 1 : 0);
