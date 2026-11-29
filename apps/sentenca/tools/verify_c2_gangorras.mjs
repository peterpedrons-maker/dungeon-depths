// Verifica «As Gangorras» (capítulo 2, sala 6, nível 5; docs/cap2/puzzles.md). Uso: node tools/verify_c2_gangorras.mjs
// Fogo + Peso. O chão do Fio de Fogo, de novo: 9 braseiros em grade (casas 0..8, vendo a porta em cima) ligados por canaletas que descem num
// sentido só (os chevrons mostram). Mas QUATRO trechos são GANGORRAS: uma calha de pedra sobre um eixo, e o óleo corre para a ponta que está mais
// BAIXA. O dado de Peso numa ponta faz essa ponta descer.
//   · gangorra IGUAL (o eixo tem IGUAL talhado; nada preso nela): o dado a vira e, recolhido, ela FICA virada (a lição do Contrapeso);
//   · gangorra que PENDE (uma pedra PEQUENA presa numa ponta): o dado a vira, mas recolhido ela volta. E o fogo precisa do dado na mão.
// A porta: plaquinha «ACENDER UM» (uma ignição) e o glifo FAZER grande sobre o arco; a Casa lê pontos (acesos) e linhas (canaletas queimadas).
// Solução: virar as gangorras 0–4 e 2–4 para o lado de fora do centro (dado na ponta do 0 e na ponta do 2, recolhendo cada vez) e pôr fogo no canto
// da FRENTE À DIREITA (8): o fogo desce pela gangorra que pende (8 → 4) e o centro o manda ao 0 e ao 2.
// A armadilha: a lição do Fio («fogo no centro») também escreveria FAZER, mas só com a gangorra que pende virada para o 8: o dado teria de estar
// nela e na mão ao mesmo tempo.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));
const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const g = W.fazer.g;
const ALVO = { p: [...new Set([...(g.p || []), ...g.l.flat()])].sort((a, b) => a - b).join(), l: g.l.map(([a, b]) => ln(a, b)).sort().join() };
const FIXAS = [[3, 0], [5, 1], [7, 4], [1, 3], [7, 3]]; // [de, para]
// gangorras: [a, b], tipo, e o sentido em que começam (true = a → b)
const GANG = [
  { e: [1, 2], t: 'IGUAL', d: true },
  { e: [0, 4], t: 'IGUAL', d: true },
  { e: [2, 4], t: 'IGUAL', d: true },
  { e: [4, 8], t: 'PENDE', d: false }, // a pedra pequena presa na ponta do 4: o óleo corre 8 → 4
];
const rede = (o) => [...FIXAS, ...GANG.map((s, i) => (o[i] ? s.e : [s.e[1], s.e[0]]))];
const queima = (E, s) => {
  const lit = new Set([s]);
  const usadas = new Set();
  for (let ch = true; ch; ) {
    ch = false;
    for (const [a, b] of E) if (lit.has(a) && !usadas.has(ln(a, b))) (usadas.add(ln(a, b)), lit.add(b), (ch = true));
  }
  return { p: [...lit].sort((a, b) => a - b).join(), l: [...usadas].sort().join() };
};
const escreve = (o, s) => {
  const r = queima(rede(o), s);
  return r.p === ALVO.p && r.l === ALVO.l;
};
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const todas = [];
for (let m = 0; m < 1 << GANG.length; m++) {
  const o = GANG.map((_, i) => !!((m >> i) & 1));
  for (let s = 0; s < 9; s++) if (escreve(o, s)) todas.push({ o, s });
}
// a que pende está sempre no sentido em que começa (o dado está na mão para pôr fogo)
const validas = todas.filter((x) => x.o[3] === GANG[3].d);
const fmt = (x) => `fogo na casa ${x.s}; gangorras ${GANG.map((s, i) => (x.o[i] ? `${s.e[0]}→${s.e[1]}` : `${s.e[1]}→${s.e[0]}`)).join(', ')}`;
check(validas.length === 1, `uma resposta só: ${validas.map(fmt).join(' | ')}`);
check(validas[0]?.s === 8, 'o fogo vai no canto da frente à direita (8), não no centro');
const viradas = validas[0] ? GANG.filter((s, i) => s.t === 'IGUAL' && validas[0].o[i] !== s.d).map((s) => s.e.join('–')) : [];
check(viradas.join() === '0–4,2–4', `viram-se duas gangorras IGUAL (${viradas.join(' e ')}); a 1–2 fica como está (isca)`);
const comoComeca = GANG.map((s) => s.d);
check(![...Array(9).keys()].some((s) => escreve(comoComeca, s)), 'como a sala começa, nenhuma ignição escreve FAZER');
const tentacao = todas.filter((x) => x.o[3] !== GANG[3].d);
check(tentacao.some((x) => x.s === 4), `a tentação do Fio («fogo no centro») só funcionaria com a gangorra que PENDE virada para o 8: ${tentacao.filter((x) => x.s === 4).map(fmt).join(' | ')}`);
check(GANG[3].t === 'PENDE', '...e essa é a que tem a pedra pequena presa: o dado não segura e acende ao mesmo tempo');
const chutes = (1 << 3) * 9;
console.log(`  chutar: ${chutes} combinações (3 gangorras que ficam × 9 ignições); cada erro: a Casa apaga e esfria 4 s, e virar de novo custa 2 a 3 idas`);
console.log(fail ? '\nFALHOU' : '\nOK: As Gangorras têm uma resposta só e a armadilha do centro fecha.');
process.exit(fail ? 1 : 0);
