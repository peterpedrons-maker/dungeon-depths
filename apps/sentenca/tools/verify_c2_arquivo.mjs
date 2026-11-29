// Verifica «O Arquivo Alto» (capítulo 2, sala 10, nível 6; docs/cap2/puzzles.md, 2ª rodada: TODO puzzle mistura Peso e Fogo). A torção de «A
// Balança Acesa» (s7), na 1ª sala com o giz, o giz que LÊ. Uso: node tools/verify_c2_arquivo.mjs
// Fogo + Peso + giz. A mesma máquina da s7: braseirinhos PENDURADOS sobre os pratos de uma balança travada; aceso, o fogo come a corda e o braseiro
// cai no prato, ainda aceso; o tamanho é o peso (PEQUENO 1, GRANDE 2); o número no aro é o NOME; o dado de Peso (2) num prato manda a Casa pesar.
//   sobre o prato da ESQUERDA: UM (GRANDE), DOIS (GRANDE), TRÊS (PEQUENO)
//   sobre o prato da DIREITA:  QUATRO (PEQUENO), CINCO (PEQUENO)
// O que muda (a torção): (1) a porta NÃO diz quantos («IGUAL CONFIRMADO» no fiel, e só): quantos caem sai da conta; (2) os tamanhos se misturam:
// o peso de cada um se lê no braseiro; (3) a confirmada está numa tábua LISA, perto dos braseiros (só aparece esfregando o giz); (4) o dado vai no
// outro prato (o hábito da s7, «o dado na esquerda», não serve).
//   CONFIRMADO, na tábua LISA: «ACENDER TRÊS»
//   BOATO: «ACENDER UM» · «UM E QUATRO» · «DOIS E TRÊS» · «TRÊS E QUATRO»
//   a lei: «DOIS BOATO IGUAL VERDADE» (a do Tribunal)
// O erro, como na s7: a balança pende (MAIS e MENOS), ou fica no meio e a Casa conta os boatos verdadeiros daquele conjunto; depois o escuro.
// Armadilha antiga (a Balança do cap. 1): o número como peso (o TRÊS pesaria 3).
const NOME = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'];
const LADO = ['esq', 'esq', 'esq', 'dir', 'dir'];
const PESO = [2, 2, 1, 1, 1];
const N = NOME.length;
const DADO = 2;
const CONF = [{ t: 'l', a: 2, lisa: true }];
const BOATOS = [
  { t: 'l', a: 0 },
  { t: 'e', a: 0, b: 3 },
  { t: 'e', a: 1, b: 2 },
  { t: 'e', a: 2, b: 3 },
];
const LEI = 2;
const SOL = { set: [1, 2, 3], lado: 'dir' };
const txt = (c) => (c.t === 'l' ? `ACENDER ${NOME[c.a]}` : `${NOME[c.a]} E ${NOME[c.b]}`);
const lit = (m, i) => !!((m >> i) & 1);
const holds = (c, m) => (c.t === 'l' ? lit(m, c.a) : lit(m, c.a) && lit(m, c.b));
const SETS = [];
for (let m = 1; m < 1 << N; m++) SETS.push(m); // a porta não diz quantos: de um a cinco
const pesa = (m, lado, P = PESO, dado = DADO) => {
  let e = 0;
  let d = 0;
  for (let i = 0; i < N; i++) if (lit(m, i)) LADO[i] === 'esq' ? (e += P[i]) : (d += P[i]);
  lado === 'esq' ? (e += dado) : (d += dado);
  return e === d ? 'no meio' : e > d ? 'a esquerda desce' : 'a direita desce';
};
const TENT = SETS.flatMap((m) => ['esq', 'dir'].map((lado) => ({ m, lado })));
const show = (t) => `${NOME.filter((_, i) => lit(t.m, i)).join(' + ')}, o dado na ${t.lado === 'esq' ? 'esquerda' : 'direita'}`;
const aceita = (t, { C = CONF, B = BOATOS, lei = LEI, balanca = true, P = PESO, K = null } = {}) =>
  (K == null || NOME.filter((_, i) => lit(t.m, i)).length === K) &&
  (!balanca || pesa(t.m, t.lado, P) === 'no meio') &&
  C.every((c) => holds(c, t.m)) &&
  (lei == null || B.filter((c) => holds(c, t.m)).length === lei);
const solM = SOL.set.reduce((s, i) => s | (1 << i), 0);
const ehSol = (t) => t.m === solM && t.lado === SOL.lado;
let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const full = TENT.filter((t) => aceita(t));
check(full.length === 1 && ehSol(full[0]), `uma resposta só entre ${TENT.length} (qualquer conjunto × o lado do dado): ${full.map(show).join(' | ')}`);
// o Peso: a balança sozinha deixa oito; as frases sem a balança, vários
const soBal = TENT.filter((t) => pesa(t.m, t.lado) === 'no meio');
check(soBal.length >= 6, `só com a balança: ${soBal.length} jeitos de ficar no meio: ${soBal.map(show).join(' | ')}`);
const semBal = SETS.filter((m) => CONF.every((c) => holds(c, m)) && BOATOS.filter((c) => holds(c, m)).length === LEI);
check(semBal.length >= 3, `sem a balança (as frases, a lisa e a lei): ${semBal.length} conjuntos; o peso é necessário`);
// o giz: sem esfregar a lisa
const semLisa = TENT.filter((t) => aceita(t, { C: [] }));
check(semLisa.length > 1, `sem esfregar a tábua lisa: ${semLisa.length} respostas (${semLisa.map(show).join(' | ')}): o giz que LÊ é necessário`);
// a balança com o TRÊS caído: um de cima à esquerda (UM ou DOIS), um à direita (QUATRO ou CINCO), o dado à direita
const comTres = soBal.filter((t) => lit(t.m, 2));
check(comTres.length === 4 && comTres.every((t) => t.lado === 'dir' && NOME.filter((_, i) => lit(t.m, i)).length === 3), 'com o TRÊS caído (a lisa), a balança obriga: um GRANDE da esquerda, um da direita e o dado na DIREITA (três caem, embora a porta não diga)');
check(comTres.every((t) => holds(BOATOS[2], t.m) === lit(t.m, 1) && holds(BOATOS[3], t.m) === lit(t.m, 3)), '...e com o TRÊS caído «DOIS E TRÊS» diz só «o DOIS caiu» e «TRÊS E QUATRO» só «o QUATRO caiu»: a lei DOIS escolhe o par');
// cada frase e a lei são necessárias
const tv = BOATOS.map((c) => holds(c, solM));
check(tv.filter(Boolean).length === LEI, `na resposta, ${LEI} boatos verdadeiros: ${tv.map((x) => (x ? 'V' : 'F')).join(' ')}`);
BOATOS.forEach((c, i) => {
  const r = TENT.filter((t) => aceita(t, { B: BOATOS.filter((_, j) => j !== i), lei: tv[i] ? LEI - 1 : LEI }));
  check(!(r.length === 1 && ehSol(r[0])), `sem o boato «${txt(c)}»: ${r.length} respostas (era necessário)`);
});
check(TENT.filter((t) => aceita(t, { lei: null })).length > 1, `sem a lei: ${TENT.filter((t) => aceita(t, { lei: null })).length} respostas`);
const h0 = TENT.filter((t) => aceita(t, { lei: 0 }));
const hT = TENT.filter((t) => aceita(t, { lei: BOATOS.length }));
check(h0.length !== 1 && hT.length !== 1, `os hábitos «boato é mentira» (${h0.length}) e «boato é verdade» (${hT.length}) não levam a uma resposta`);
// as armadilhas: o número como peso; o hábito da s7 (o dado na esquerda); a contagem da s7 (três)
{
  const r = TENT.filter((t) => aceita(t, { P: [1, 2, 3, 4, 5] }));
  check(r.length === 0, `lendo o número como peso (o TRÊS pesaria 3): ${r.length ? r.map(show).join(' | ') : 'nenhuma resposta, contradição'}: o nome não é o peso`);
  const esq = full.filter((t) => t.lado === 'esq');
  check(esq.length === 0 && soBal.some((t) => t.lado === 'esq'), 'o hábito da s7 («o dado vai na esquerda») não serve: com o TRÊS caído, só a direita fica no meio');
  const k3 = TENT.filter((t) => aceita(t, { K: 3 }));
  check(k3.length === 1 && ehSol(k3[0]), 'quem traz da s7 o «três braseiros» acerta a contagem, mas é a balança que a dá aqui (a porta não diz)');
}
// o custo de quem não pensa
const seg = 3 * 3 + 3 + 3 + 2.5 + 4;
console.log(`  chutar ao acaso: ${TENT.length} combinações; ~${((TENT.length + 1) / 2).toFixed(1)} tentativas de ~${Math.round(seg)} s (mais de ${Math.round(((TENT.length + 1) / 2) * seg / 60)} min)`);
console.log(`  quem entende a balança e testa o que fica no meio: ${soBal.length} (${((soBal.length + 1) / 2).toFixed(1)} na média); com a lisa lida, ${comTres.length}`);
console.log(`  quem lê as frases e ignora a balança: ${semBal.length} conjuntos, e o lado do dado; quem lê tudo: 1`);
console.log(fail ? '\nFALHOU' : '\nOK: O Arquivo Alto tem uma resposta só; a balança, a tábua lisa e todas as frases são necessárias.');
process.exit(fail ? 1 : 0);
