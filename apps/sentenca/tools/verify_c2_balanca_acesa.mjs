// Verifica «A Balança Acesa» (capítulo 2, sala 7, nível 5; docs/cap2/puzzles.md, 2ª rodada: TODO puzzle mistura Peso e Fogo). Substitui «A Placa
// que Julga», em que o Peso só apertava o «enviar». Uso: node tools/verify_c2_balanca_acesa.mjs
// Fogo + Peso. Uma balança grande, travada por pinos. Sobre cada prato, braseirinhos de ferro PENDURADOS por cordas que passam pela boca deles:
// aceso, o fogo come a corda e o braseiro CAI no prato, ainda aceso (a bacia do prato é de areia). O tamanho é o peso (1.3): PEQUENO = 1,
// GRANDE = 2. O número no aro do braseiro é o NOME.
//   sobre o prato da ESQUERDA: UM, DOIS, TRÊS (pequenos)
//   sobre o prato da DIREITA:  QUATRO, CINCO (pequenos) e um GRANDE sem número (o aro só tem o glifo GRANDE)
// A porta: «ACENDER TRÊS BRASEIRO» e, no fiel, «IGUAL CONFIRMADO». O dado de Peso (2) num prato manda a Casa pesar (1.4 item 3): o Peso é ao mesmo
// tempo uma parte da conta e o julgamento. As frases, numa moldura ao lado:
//   BOATO: «ACENDER UM» · «UM E GRANDE» · «TRÊS E QUATRO» · «TRÊS E GRANDE»
//   a lei: «UM BOATO IGUAL VERDADE» (a da Lei Pequena, cap. 1)
// («a E b» = os dois acesos; «ACENDER a» = a aceso.) O erro mostra o porquê: se a balança não fica no meio, os pinos saem e ela PENDE (MAIS e MENOS
// nos pratos); se fica no meio mas a lei não vale, os boatos que eram verdade para aquele conjunto acendem um por um e o UM da lei pulsa (é o
// efeito que ensina E). Depois o escuro (§49); os braseiros apagam e as correntes de reposição os sobem de volta.
const NOME = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'GRANDE'];
const LADO = ['esq', 'esq', 'esq', 'dir', 'dir', 'dir'];
const PESO = [1, 1, 1, 1, 1, 2];
const G = 5;
const N = NOME.length;
const K = 3;
const DADO = 2;
const BOATOS = [
  { t: 'l', a: 0 },
  { t: 'e', a: 0, b: G },
  { t: 'e', a: 2, b: 3 },
  { t: 'e', a: 2, b: G },
];
const LEI = 1;
const SOL = { set: [2, 4, G], lado: 'esq' };
const txt = (c) => (c.t === 'l' ? `ACENDER ${NOME[c.a]}` : `${NOME[c.a]} E ${NOME[c.b]}`);
const SETS = [];
for (let m = 0; m < 1 << N; m++) {
  let c = 0;
  for (let i = 0; i < N; i++) c += (m >> i) & 1;
  if (c === K) SETS.push(m);
}
const lit = (m, i) => !!((m >> i) & 1);
const holds = (c, m) => (c.t === 'l' ? lit(m, c.a) : lit(m, c.a) && lit(m, c.b));
const pesa = (m, lado, P = PESO, dado = DADO) => {
  let e = 0;
  let d = 0;
  for (let i = 0; i < N; i++) if (lit(m, i)) LADO[i] === 'esq' ? (e += P[i]) : (d += P[i]);
  lado === 'esq' ? (e += dado) : (d += dado);
  return e === d ? 'no meio' : e > d ? 'a esquerda desce' : 'a direita desce';
};
const TENT = SETS.flatMap((m) => ['esq', 'dir'].map((lado) => ({ m, lado })));
const show = (t) => `${NOME.filter((_, i) => lit(t.m, i)).join(' + ')}, o dado na ${t.lado === 'esq' ? 'esquerda' : 'direita'}`;
const aceita = (t, { B = BOATOS, lei = LEI, balanca = true, P = PESO, dado = DADO } = {}) =>
  (!balanca || pesa(t.m, t.lado, P, dado) === 'no meio') && (lei == null || B.filter((c) => holds(c, t.m)).length === lei);
const solM = SOL.set.reduce((s, i) => s | (1 << i), 0);
const ehSol = (t) => t.m === solM && t.lado === SOL.lado;
let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const full = TENT.filter((t) => aceita(t));
check(full.length === 1 && ehSol(full[0]), `uma resposta só entre ${TENT.length} (conjuntos de três × o lado do dado): ${full.map(show).join(' | ')}`);
// 1) o PESO é parte da dedução: só a balança, sem frase nenhuma, deixa seis; só as frases, sem a balança, deixam vários
const soBal = TENT.filter((t) => pesa(t.m, t.lado) === 'no meio');
check(soBal.length === 6, `só com a balança (o dado pesa 2, o GRANDE 2, os outros 1): ${soBal.length} jeitos de ficar no meio: ${soBal.map(show).join(' | ')}`);
check(soBal.every((t) => lit(t.m, G) && t.lado === 'esq'), 'a balança sozinha já diz duas coisas: o GRANDE cai, e o dado vai no prato da ESQUERDA (um de cada lado, mais o GRANDE)');
const semBal = SETS.filter((m) => BOATOS.filter((c) => holds(c, m)).length === LEI);
check(semBal.length >= 5, `sem a balança (só as frases e a lei): ${semBal.length} conjuntos; o peso é necessário`);
// 2) a interação: com o GRANDE caído (a balança obriga), «ACENDER UM» e «UM E GRANDE» dizem a mesma coisa; a lei (um só) derruba as duas
check(soBal.every((t) => holds(BOATOS[0], t.m) === holds(BOATOS[1], t.m)), 'com a balança no meio, «ACENDER UM» e «UM E GRANDE» são verdade juntas ou mentira juntas (como os dois boatos do Tribunal): a lei UM as derruba, o UM fica apagado');
check(soBal.every((t) => holds(BOATOS[3], t.m) === lit(t.m, 2)), '...e «TRÊS E GRANDE» passa a dizer só «o TRÊS caiu»: sem o TRÊS (só o DOIS à esquerda) nenhum boato seria verdade; com o TRÊS, «TRÊS E QUATRO» tem de mentir: o CINCO');
// 3) cada frase e a lei são necessárias
const tv = BOATOS.map((c) => holds(c, solM));
check(tv.filter(Boolean).length === LEI, `na resposta, ${LEI} boato verdadeiro: ${tv.map((x) => (x ? 'V' : 'F')).join(' ')}`);
BOATOS.forEach((c, i) => {
  const r = TENT.filter((t) => aceita(t, { B: BOATOS.filter((_, j) => j !== i), lei: tv[i] ? LEI - 1 : LEI }));
  check(!(r.length === 1 && ehSol(r[0])), `sem o boato «${txt(c)}»: ${r.length} respostas (era necessário)`);
});
check(TENT.filter((t) => aceita(t, { lei: null })).length > 1, `sem a lei: ${TENT.filter((t) => aceita(t, { lei: null })).length} respostas`);
const h0 = TENT.filter((t) => aceita(t, { lei: 0 }));
const hT = TENT.filter((t) => aceita(t, { lei: BOATOS.length }));
check(h0.length !== 1 && hT.length === 0, `os hábitos: «boato é mentira» deixa ${h0.length} (${h0.map(show).join(' | ')}), não decide; «boato é verdade», ${hT.length} (contradição)`);
// 4) o dado pesa 2 e o tamanho é o peso: as duas regras do Peso entram na conta
for (const dado of [1, 3]) {
  const r = TENT.filter((t) => aceita(t, { dado }));
  check(!(r.length === 1 && ehSol(r[0])), `se o dado pesasse ${dado}: ${r.length ? r.map(show).join(' | ') : 'nenhuma resposta'} (o peso do dado, da s2, é parte da dedução)`);
}
{
  const r = TENT.filter((t) => aceita(t, { P: [1, 1, 1, 1, 1, 1] }));
  check(!(r.length === 1 && ehSol(r[0])), `quem não conta o GRANDE como dois: ${r.length ? r.map(show).join(' | ') : 'nenhuma resposta'} (o tamanho é o peso)`);
}
// 5) o Fogo é parte da dedução: o que cai é o que se acendeu (sem acender, o dado sozinho nunca deixa a balança no meio)
check(['esq', 'dir'].every((lado) => pesa(0, lado) !== 'no meio'), 'sem fogo, o dado sozinho nunca deixa a balança no meio: o Fogo escolhe os pesos, o Peso fecha a conta');
// o que o erro mostra, e o custo de quem não pensa
const seg = 3 * 3 + 3 + 3 + 2.5 + 4; // três ignições (~3 s), o dado (~3 s), o veredito (~3 s), o escuro, os braseiros subindo (~4 s)
const mostra = (t) => (pesa(t.m, t.lado) !== 'no meio' ? `pende: ${pesa(t.m, t.lado)}` : `no meio; acendem ${BOATOS.filter((c) => holds(c, t.m)).map(txt).join(', ') || 'nenhum boato'}`);
console.log('  o erro, para os seis que ficam no meio:');
soBal.filter((t) => !ehSol(t)).forEach((t) => console.log(`    ${show(t)} → ${mostra(t)}`));
const pos = soBal.findIndex(ehSol) + 1;
console.log(`  chutar ao acaso: ${TENT.length} combinações, ~${((TENT.length + 1) / 2).toFixed(1)} tentativas de ~${Math.round(seg)} s (~${Math.round(((TENT.length + 1) / 2) * seg / 60)} min)`);
console.log(`  quem entende a balança e testa os seis que ficam no meio: ${((soBal.length + 1) / 2).toFixed(1)} na média, ${soBal.length} no pior caso (~${Math.round((soBal.length * seg) / 60)} min); na ordem de quem testa sem ler (UM, DOIS, TRÊS com o QUATRO, depois com o CINCO), a resposta é a ${pos}ª`);
console.log(`  quem lê as frases e ignora a balança: ${semBal.length} conjuntos, e ainda o lado do dado; cada erro mostra o lado que pende`);
console.log('  quem lê tudo: 1 (a balança dá o GRANDE e a esquerda; o par do UM cai pela lei; o TRÊS e o CINCO fecham)');
console.log(fail ? '\nFALHOU' : '\nOK: A Balança Acesa tem uma resposta só; o Fogo escolhe o que cai, o Peso fecha a conta, e nenhuma frase sobra.');
process.exit(fail ? 1 : 0);
