// Verifica «A Placa que Julga» (capítulo 2, sala 7, nível 5; docs/cap2/puzzles.md; a regra `commit` da sala de teste, sem o giz).
// Uso: node tools/verify_c2_placa_julga.mjs
// Fogo + Peso. Seis braseiros: UM a CINCO (o número no pedestal) e um GRANDE sem número (o pedestal só tem o glifo GRANDE). A porta:
// «ACENDER TRÊS BRASEIRO PLACA CONFIRMADO»: acenda três e PESE A PLACA (o dado de Peso por último: é ele que manda a Casa julgar). As frases:
//   CONFIRMADO: «ACENDER GRANDE»
//   BOATO:      «DOIS E GRANDE» · «ACENDER TRÊS» · «DOIS E TRÊS» · «UM E DOIS»
//   a lei:      «DOIS BOATO IGUAL VERDADE»
// («a E b» = os dois acesos; «ACENDER a» = a aceso.) Errado: a placa abafa o fogo, os braseiros esfriam, e a Casa CONTA: os boatos que eram verdade
// para aquele conjunto acendem um por um e o DOIS da lei pulsa (o erro mostra a conta, não a resposta).
const N = 6; // 0..4 = UM..CINCO, 5 = GRANDE
const K = 3;
const NOME = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'GRANDE'];
const G = 5;
const CONF = [{ t: 'l', a: G }];
const BOATOS = [
  { t: 'e', a: 1, b: G },
  { t: 'l', a: 2 },
  { t: 'e', a: 1, b: 2 },
  { t: 'e', a: 0, b: 1 },
];
const LEI = 2;
const SOL = [0, 1, G];
const SETS = [];
for (let m = 0; m < 1 << N; m++) {
  let c = 0;
  for (let i = 0; i < N; i++) c += (m >> i) & 1;
  if (c === K) SETS.push(m);
}
const holds = (c, m) => (c.t === 'l' ? !!((m >> c.a) & 1) : !!((m >> c.a) & 1) && !!((m >> c.b) & 1));
const sat = (C, B, k) => SETS.filter((m) => C.every((c) => holds(c, m)) && (k == null || B.filter((c) => holds(c, m)).length === k));
const show = (m) => NOME.filter((_, i) => (m >> i) & 1).join(' + ');
const solM = SOL.reduce((s, i) => s | (1 << i), 0);
let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const full = sat(CONF, BOATOS, LEI);
check(full.length === 1 && full[0] === solM, `uma resposta só entre ${SETS.length} conjuntos de três: ${full.map(show).join(' | ')}`);
const tv = BOATOS.map((b) => holds(b, solM));
check(tv.filter(Boolean).length === LEI, `na resposta, os boatos verdadeiros são exatamente ${LEI}: ${BOATOS.map((b, i) => (tv[i] ? 'V' : 'F')).join(' ')}`);
check(sat([], BOATOS, LEI).length > 1, `sem a confirmada: ${sat([], BOATOS, LEI).length} conjuntos (era necessária)`);
BOATOS.forEach((b, i) => {
  const r = sat(CONF, BOATOS.filter((_, j) => j !== i), tv[i] ? LEI - 1 : LEI);
  check(!(r.length === 1 && r[0] === solM), `sem o boato ${i + 1}: ${r.length} conjuntos (era necessário)`);
});
check(sat(CONF, BOATOS, null).length >= 5, `sem a lei: ${sat(CONF, BOATOS, null).length} conjuntos (ela é necessária)`);
const tdF = sat(CONF, BOATOS, 0);
const tdV = sat(CONF, BOATOS, BOATOS.length);
check(tdF.length !== 1, `o hábito «boato é mentira» (nenhum verdadeiro): ${tdF.length} conjuntos (${tdF.map(show).join(' | ')}): não decide`);
check(tdV.length === 0, `o hábito «boato é verdade» (todos): ${tdV.length} conjuntos (contradição)`);
// a dedução em três casos: o GRANDE está aceso; DOIS aceso ou não?
const com2 = sat(CONF, [], null).filter((m) => (m >> 1) & 1);
const sem2 = sat(CONF, [], null).filter((m) => !((m >> 1) & 1));
check(sem2.every((m) => BOATOS.filter((b) => holds(b, m)).length <= 1), 'sem o DOIS, no máximo um boato é verdade (só «ACENDER TRÊS» pode ser): a lei descarta todos');
check(com2.filter((m) => BOATOS.filter((b) => holds(b, m)).length === LEI).length === 1, 'com o DOIS: com o TRÊS seriam três verdadeiros; com o UM, dois (a resposta); com o QUATRO ou o CINCO, um só');
console.log(`  chutar: ${SETS.length} conjuntos (${sat(CONF, [], null).length} com o GRANDE); cada erro = acender três de novo + 6 s de frio (~15 s); e cada erro`);
console.log('  mostra a conta dos boatos daquele conjunto, que o jogador podia ter feito lendo');
console.log(fail ? '\nFALHOU' : '\nOK: A Placa que Julga (cap. 2) tem solução única e nenhuma pista sobra.');
process.exit(fail ? 1 : 0);
