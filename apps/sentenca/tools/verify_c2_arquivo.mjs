// Verifica «O Arquivo Alto» (capítulo 2, sala 10, nível 6; docs/cap2/puzzles.md; a sala de teste «A Placa que Julga» com o giz que LÊ).
// Uso: node tools/verify_c2_arquivo.mjs
// Fogo + Peso + giz (a 1ª sala com o giz). Seis braseiros: UM a CINCO e um GRANDE sem número; o QUATRO é o menor da sala (o PEQUENO: dois nomes
// para o mesmo braseiro, como no Tribunal). A porta: «ACENDER TRÊS BRASEIRO PLACA CONFIRMADO». As frases (tábuas do Arquivo):
//   CONFIRMADO, numa tábua LISA (só aparece esfregando o giz): «ACENDER QUATRO»
//   BOATO: «UM E GRANDE» · «QUATRO E GRANDE» · «UM E PEQUENO» · «TRÊS E GRANDE»
//   a lei: «DOIS BOATO IGUAL VERDADE»
// Armadilha antiga: quem lê PEQUENO pelo desenho (o ponto do meio entre duas barras) acha que é UM.
const N = 6; // 0..4 = UM..CINCO, 5 = GRANDE
const K = 3;
const NOME = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'GRANDE'];
const PEQ = 3; // o QUATRO é o PEQUENO
const CONF = [{ t: 'l', a: 3, lisa: true }];
const BOATOS = [
  { t: 'e', a: 0, b: 5 },
  { t: 'e', a: 3, b: 5 },
  { t: 'e', a: 0, b: 'P' },
  { t: 'e', a: 2, b: 5 },
];
const LEI = 2;
const SOL = [2, 3, 5];
const SETS = [];
for (let m = 0; m < 1 << N; m++) {
  let c = 0;
  for (let i = 0; i < N; i++) c += (m >> i) & 1;
  if (c === K) SETS.push(m);
}
const ref = (r, peq) => (r === 'P' ? peq : r);
const holds = (c, m, peq = PEQ) => {
  const a = ref(c.a, peq);
  if (c.t === 'l') return !!((m >> a) & 1);
  const b = ref(c.b, peq);
  return a !== b && !!((m >> a) & 1) && !!((m >> b) & 1);
};
const sat = (C, B, k, peq = PEQ) => SETS.filter((m) => C.every((c) => holds(c, m, peq)) && (k == null || B.filter((c) => holds(c, m, peq)).length === k));
const show = (m) => NOME.filter((_, i) => (m >> i) & 1).join(' + ');
const solM = SOL.reduce((s, i) => s | (1 << i), 0);
let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const full = sat(CONF, BOATOS, LEI);
check(full.length === 1 && full[0] === solM, `uma resposta só entre ${SETS.length}: ${full.map(show).join(' | ')}`);
const semLisa = sat([], BOATOS, LEI);
check(semLisa.length > 1, `sem esfregar a tábua lisa (sem a confirmada): ${semLisa.length} conjuntos (${semLisa.map(show).join(' | ')}): o giz que LÊ é necessário`);
const tv = BOATOS.map((b) => holds(b, solM));
BOATOS.forEach((b, i) => {
  const r = sat(CONF, BOATOS.filter((_, j) => j !== i), tv[i] ? LEI - 1 : LEI);
  check(!(r.length === 1 && r[0] === solM), `sem o boato ${i + 1}: ${r.length} conjuntos (era necessário)`);
});
check(sat(CONF, BOATOS, null).length > 1, `sem a lei: ${sat(CONF, BOATOS, null).length} conjuntos`);
const errado = sat(CONF, BOATOS, LEI, 0);
check(errado.length !== 1 || errado[0] === solM, `lendo PEQUENO como UM: ${errado.length} conjuntos (${errado.map(show).join(' | ')}): não fecha numa resposta errada, fica em dúvida`);
check(sat(CONF, BOATOS, 0).length !== 1 && sat(CONF, BOATOS, BOATOS.length).length !== 1, 'os hábitos «boato é mentira» e «boato é verdade» não decidem');
// a dedução: o GRANDE aceso ou não
const comG = sat(CONF, [], null).filter((m) => (m >> 5) & 1);
check(sat(CONF, [], null).filter((m) => !((m >> 5) & 1)).every((m) => BOATOS.filter((b) => holds(b, m)).length <= 1), 'sem o GRANDE, no máximo um boato é verdade: o GRANDE está aceso');
check(comG.filter((m) => BOATOS.filter((b) => holds(b, m)).length === LEI).length === 1, 'com o QUATRO e o GRANDE, o terceiro: UM daria três verdadeiros, TRÊS dá dois, DOIS ou CINCO dariam um');
console.log(`  chutar: ${SETS.length} conjuntos; com a lisa lida, ${sat(CONF, [], null).length}; cada erro, ~15 s e a conta dos boatos daquele conjunto`);
console.log(fail ? '\nFALHOU' : '\nOK: O Arquivo Alto tem solução única; a tábua lisa e todas as frases são necessárias.');
process.exit(fail ? 1 : 0);
