// Verifica «O Fio Pesado» (capítulo 2, sala 16, nível 9; docs/cap2/puzzles.md). Uso: node tools/verify_c2_fio_pesado.mjs
// Fogo + Peso + giz, uma sala de ESPAÇO (não de frases). O chão do Fio de Fogo (cap. 1) e das Gangorras (s6) de novo: 9 braseiros em grade
// (casas 0..8, vendo a porta em cima), canaletas que descem num sentido só e GANGORRAS (o óleo corre para a ponta mais baixa; a IGUAL fica como o
// dado a deixou; a que PENDE, com uma pedrinha presa numa ponta, volta quando o dado sai). Mais dois braseiros de PAREDE, fora da grade (F à
// esquerda, G à direita), com canaletas LONGAS rentes à parede (o fogo leva ~5 s para descer por elas; as da grade levam ~1 s).
// A porta: «ACENDER DOIS» e, grande sobre o arco, o glifo ESCREVER (o verbo do giz: os pontos 2, 3 e 6 e uma linha só, 2-6, que passa por cima
// do braseiro do meio sem tocá-lo). A Casa lê a grade quando o fogo para de correr: pontos = braseiros acesos; linhas = canaletas queimadas dentro
// da grade e riscos de giz no chão de um braseiro aceso a outro (a regra da Lousa de Giz, s13). O que fica fora da grade (F, G) não é lido.
// O que se deduz: (1) a linha de ESCREVER é longa (passa pelo 4, que fica apagado): fogo nenhum a risca, é do giz; então NENHUMA canaleta da
// grade pode queimar; (2) três pontos com duas ignições: um braseiro de parede acende dois de uma vez, por fora da grade; (3) toda saída de óleo
// dos três pontos para dentro da grade tem de estar virada para eles; (4) a gangorra que PENDE (6-7) não se segura antes de acender (o dado é
// preciso na mão), mas se segura DEPOIS: o fogo de F leva 5 s para chegar ao 6, e o dado já voltou à mão.
const GRID = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const FIXAS = [
  ['F', 3, 'longa'], // rente à parede da esquerda
  ['G', 5, 'longa'],
  ['G', 8, 'longa'], // a parede da direita é a isca
  [0, 3], [1, 0], [1, 4], [4, 6], [7, 8], [4, 8],
];
const GANG = [
  { id: '2-1', e: [2, 1], t: 'IGUAL', d: true }, // começa 2 → 1 (o óleo sairia do 2)
  { id: '2-5', e: [2, 5], t: 'IGUAL', d: false }, // começa 5 → 2 (já está certa: a isca de «virar tudo»)
  { id: '3-4', e: [3, 4], t: 'IGUAL', d: true }, // começa 3 → 4
  { id: 'F-0/6', e: ['F', 0], alt: ['F', 6], t: 'IGUAL', d: true, longa: true }, // a bica de F: começa para o 0 (cima); virada, desce para o 6
  { id: '6-7', e: [6, 7], t: 'PENDE', d: true }, // a pedrinha presa na ponta do 7: o óleo corre 6 → 7
];
const inGrid = (x) => typeof x === 'number';
const rede = (o, segura) =>
  [...FIXAS.map(([a, b, l]) => ({ a, b, longa: !!l })), ...GANG.map((g, i) => {
    if (g.t === 'PENDE') return segura ? { a: g.e[1], b: g.e[0] } : { a: g.e[0], b: g.e[1] };
    if (g.alt) return o[i] ? { a: g.e[0], b: g.e[1], longa: true } : { a: g.alt[0], b: g.alt[1], longa: true };
    return o[i] ? { a: g.e[0], b: g.e[1] } : { a: g.e[1], b: g.e[0] };
  })];
const queima = (E, fontes) => {
  const lit = new Set(fontes);
  const usadas = [];
  const via = new Map(); // por onde o fogo chegou a cada braseiro (para saber se veio por canaleta longa)
  fontes.forEach((f) => via.set(f, 'ignição'));
  for (let ch = true; ch; ) {
    ch = false;
    for (const e of E)
      if (lit.has(e.a) && !usadas.includes(e)) {
        usadas.push(e);
        if (!lit.has(e.b)) via.set(e.b, e.longa ? 'longa' : 'curta');
        lit.add(e.b);
        ch = true;
      }
  }
  return { lit, usadas, via };
};
const ALVO = { pontos: '2,3,6', linhasFogo: '' }; // ESCREVER: a única linha (2-6) é do giz
const le = (r) => [...r.lit].filter(inGrid).sort((a, b) => a - b).join() === ALVO.pontos && !r.usadas.some((e) => inGrid(e.a) && inGrid(e.b));
const FONTES = [...GRID, 'F', 'G'];
const pares = FONTES.flatMap((a, i) => FONTES.slice(i + 1).map((b) => [a, b]));
const sols = [];
let tot = 0;
for (const par of pares)
  for (let m = 0; m < 1 << 4; m++) {
    const o = [0, 1, 2, 3].map((i) => !!((m >> i) & 1));
    o.push(true); // (a que pende não tem estado próprio)
    for (const segura of [false, true]) {
      tot++;
      const r = queima(rede(o, segura), par);
      // segurar a que pende só dá se o 6 recebe o fogo por uma canaleta LONGA (o dado já voltou à mão e há tempo de pô-lo na ponta do 6)
      if (segura && r.via.get(6) !== 'longa') continue;
      if (le(r)) sols.push({ par, o, segura });
    }
  }
let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const fmt = (s) => `acender ${s.par.join(' e ')}; ${GANG.slice(0, 4).map((g, i) => (s.o[i] === g.d ? `${g.id} como está` : `${g.id} virada`)).join(', ')}; ${s.segura ? 'o dado segura a 6-7 depois' : 'a 6-7 solta'}`;
check(sols.length === 1, `uma resposta só entre ${tot}: ${sols.map(fmt).join(' | ')}`);
const s = sols[0];
check(s && s.par.join() === '2,F' && s.segura, 'acender o 2 e o braseiro de parede F; o dado segura a gangorra 6-7 pela ponta do 6 enquanto o fogo de F desce');
check(s && s.o[0] !== GANG[0].d && s.o[1] === GANG[1].d && s.o[2] !== GANG[2].d && s.o[3] !== GANG[3].d, 'virar a 2-1, a 3-4 e a bica de F (para o 6); a 2-5 fica como está');
// as armadilhas
const semGiz = pares.some((par) => [...Array(16).keys()].some((m) => {
  const o = [0, 1, 2, 3].map((i) => !!((m >> i) & 1)).concat(true);
  return [false, true].some((sg) => {
    const r = queima(rede(o, sg), par);
    return [...r.lit].filter(inGrid).sort().join() === '2,3,6' && r.usadas.some((e) => e.a === 2 && e.b === 6);
  });
}));
check(!semGiz, 'nenhuma canaleta liga o 2 ao 6: a linha é do giz (o fogo sozinho nunca escreve ESCREVER)');
check(!pares.some((par) => par.every((x) => [2, 3, 6].includes(x)) && sols.some((q) => q.par.join() === par.join())), 'acender dois dos três pontos não basta: o terceiro fica apagado (é preciso um braseiro de parede)');
{
  const r = queima(rede([s.o[0], s.o[1], s.o[2], s.o[3], true], false), ['2', 'F'].map((x) => (x === 'F' ? 'F' : 2)));
  check([...r.lit].includes(7), 'sem o dado na 6-7, o fogo de F chega ao 6 e escorre para o 7 (e o 8): o erro se vê correndo no chão');
}
{
  const r = queima(rede([true, false, true, true, true], false), [4]);
  check(!le(r), 'a lição do Fio («fogo no centro») acende metade da grade');
}
const tudo = queima(rede([false, true, false, false, true], false), [2, 'F']);
check(!le(tudo), '«virar tudo» (a 2-5 também) faz o 2 vazar para o 5');
console.log(`  chutar: ${tot} combinações (pares de ignição × 4 gangorras × segurar ou não); cada erro: escuro, 4 s de frio, e virar as gangorras de novo (3 idas);`);
console.log('  testar uma gangorra por vez não responde nada sozinho: só a ignição certa mostra o efeito de todas juntas');
console.log(fail ? '\nFALHOU' : '\nOK: O Fio Pesado escreve ESCREVER de um jeito só: o fogo põe os pontos, o peso fecha as saídas, o giz risca a linha.');
process.exit(fail ? 1 : 0);
