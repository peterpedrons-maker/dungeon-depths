// Verifica a proposta «O Fio de Fogo» (sala 4, nível 3; ver PUZZLES_PROPOSTAS.md §5).
// Mecânica nova: CANALETAS. Lampiões/braseiros numa grade 3x3 (casas 0..8, linha a linha, como os glifos do léxico) ligados por canaletas
// de óleo que descem num sentido só (a inclinação se vê). Pôr fogo num deles faz o fogo correr por todas as canaletas que saem dele, acender
// os do outro lado e continuar. Cada canaleta por onde o fogo passa fica QUEIMADA (uma linha escura com brasa). A plaquinha «ACENDER N»
// diz quantas IGNIÇÕES o jogador pode fazer.
// Como a Casa lê a grade: os PONTOS são os acesos; as LINHAS são as canaletas queimadas. Um glifo SEM linhas (número) é lido só pelos pontos;
// um glifo COM linhas (verbo) tem de bater nos pontos E nas linhas.
// Uso: node tools/verify_fio.mjs
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const words = Array.isArray(LEX) ? LEX : Object.values(LEX);
const W = Object.fromEntries(words.map((w) => [w.id, w]));
const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const glifo = (w) => ({ p: [...new Set([...(w.g.p || []), ...(w.g.l || []).flat()])].sort((a, b) => a - b), l: (w.g.l || []).map(([a, b]) => ln(a, b)).sort() });
// palavras que dá para escrever com fogo: sem moldura, sem anel, sem símbolo pequeno
const ESCREVIVEIS = words.filter((w) => w.g && !w.g.F && !w.g.s && !(w.g.ring || []).length && (w.g.p || []).length);

const PAINEIS = [
  {
    nome: 'Lousa 2 (balcão): «ACENDER UM» + glifo TRÊS',
    alvo: 'n3', ignicoes: 1,
    canaletas: [[4, 0], [4, 8], [6, 4], [6, 7], [7, 8], [3, 0], [3, 1], [5, 2]], // [de, para]
    solucao: [[4]],
  },
  {
    nome: 'Lousa 3 (balcão): glifo ACENDER talhado, canaletas só no triângulo, em roda (demonstração)',
    alvo: 'acender', ignicoes: 1,
    canaletas: [[1, 6], [6, 8], [8, 1]],
    solucao: [[1], [6], [8]], // qualquer ponta serve: é demonstração, sem armadilha
  },
  {
    nome: 'Porta (chão, 9 braseiros): «ACENDER DOIS» + glifo CINCO',
    alvo: 'n5', ignicoes: 2,
    canaletas: [[2, 4], [4, 0], [4, 8], [1, 2], [5, 8], [3, 7], [7, 6]],
    solucao: [[2, 6]],
  },
];
const CHAO = PAINEIS[2].canaletas;

const queima = (E, S) => {
  const lit = new Set(S);
  const usadas = new Set();
  for (let ch = true; ch; ) {
    ch = false;
    for (const [a, b] of E) if (lit.has(a) && !usadas.has(ln(a, b))) (usadas.add(ln(a, b)), lit.add(b), (ch = true));
  }
  return { p: [...lit].sort((a, b) => a - b), l: [...usadas].sort() };
};
const le = (r, w) => {
  const g = glifo(w);
  return r.p.join() === g.p.join() && (g.l.length === 0 || r.l.join() === g.l.join());
};
const combos = (n, k, st = 0) => (k === 0 ? [[]] : Array.from({ length: n - st }, (_, i) => i + st).flatMap((i) => combos(n, k - 1, i + 1).map((c) => [i, ...c])));
const vizinhos = (a, b) => Math.max(Math.abs((a % 3) - (b % 3)), Math.abs(((a / 3) | 0) - ((b / 3) | 0))) === 1;

let ok = true;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  ok = ok && c;
};
for (const p of PAINEIS) {
  console.log(p.nome);
  const w = W[p.alvo];
  const T = glifo(w).p;
  if (p.nome.startsWith('Porta')) check(p.canaletas.every(([a, b]) => vizinhos(a, b)), 'no chão, toda canaleta liga braseiros vizinhos (dá para construir)');
  const sols = combos(9, p.ignicoes).filter((S) => le(queima(p.canaletas, S), w));
  check(sols.map((s) => s.join('+')).join() === p.solucao.map((s) => s.join('+')).join(), `escolhas que escrevem ${w.pt.toUpperCase()}: ${sols.map((s) => s.join('+')).join(' | ')}`);
  for (let k = 1; k < p.ignicoes; k++) check(combos(9, k).every((S) => !le(queima(p.canaletas, S), w)), `com ${k} ignição é impossível`);
  if (p.alvo === 'acender') continue;
  const armadilhas = [...Array(9).keys()].filter((x) => !T.includes(x) && queima(p.canaletas, [x]).p.some((y) => T.includes(y)));
  check(armadilhas.length >= 2, `armadilhas (fora do glifo, mas o fogo entra nele): ${armadilhas.join(', ')}`);
  check(!p.solucao[0].includes(T[0]), `o começo natural (casa ${T[0]}) não faz parte da solução`);
  if (p.alvo === 'n5') check(combos(9, 2).filter((S) => S.includes(4)).every((S) => !le(queima(p.canaletas, S), w)), 'começar pelo MEIO (a lição da lousa 2) não resolve: a primeira impressão engana');
}

// SEGREDO S10 (voltar depois): a plaquinha fria do balcão «DIZER IGUAL ▢» + «ACENDER UM». Com UMA ignição no chão, a única palavra do léxico
// que a grade consegue escrever é FAZER (pontos 0,2,4,8 e linhas 0-4, 2-4, 4-8): "dizer é fazer", o lema dos Contáveis.
console.log('Segredo do balcão: com UMA ignição no chão, que palavras a grade escreve?');
const umaIgnicao = [...Array(9).keys()].flatMap((x) => ESCREVIVEIS.filter((w) => le(queima(CHAO, [x]), w)).map((w) => ({ x, w: w.pt })));
console.log(`  · ${umaIgnicao.map((r) => `casa ${r.x} → ${r.w.toUpperCase()}`).join('; ') || 'nenhuma'}`);
const verbos = umaIgnicao.filter((r) => words.find((w) => w.pt === r.w).fam === 'verbo');
check(verbos.length === 1 && verbos[0].w === 'fazer' && verbos[0].x === 2, 'a frase «DIZER IGUAL ▢» liga um verbo a outro: o único VERBO possível é FAZER (casa 2); a casa 4 escreve TRÊS, que não completa a frase');
const r2 = queima(CHAO, [2]);
check(!le(r2, W.n5), 'FAZER não abre a porta (a porta pede CINCO): o segredo não sai por acaso resolvendo a sala');
check(le(queima(CHAO, [2, 6]), W.n5), 'a solução da porta passa por FAZER no caminho (quem acende a 2 primeiro já escreveu FAZER sem saber)');
// A ORDEM NOVA (DESIGN.md §322): a 1ª lousa acorda a 2ª, a 2ª acorda a 3ª, a 3ª abre a grade da escada.
// (a) os desenhos provados aqui são os do código; (b) cada elo é necessário e nada volta atrás; (c) as lousas não entregam a porta;
// (d) quanto custa cada parte a quem não pensa. O que é JOGADO (grade, recusa, salvo no chão) está em verify_fio_jogo.mjs.
console.log('A ordem das lousas e a grade');
const SRC = readFileSync(new URL('../src/scene/rooms/fio.ts', import.meta.url), 'utf8');
const arestas = (re) => JSON.parse(SRC.match(re)?.[1] ?? 'null');
const L1 = arestas(/const L1 = makeWallBoard\(.*?edges: (\[\[.*?\]\])/);
const L2 = arestas(/const L2 = makeWallBoard\(.*?edges: (\[\[.*?\]\])/);
const L3 = arestas(/const L3 = makeWallBoard\(.*?edges: (\[\[.*?\]\])/);
const FL = arestas(/const FLOOR_EDGES: \[number, number\]\[\] = (\[\[.*?\]\]);/);
const mesmo = (a, b) => JSON.stringify(a) === JSON.stringify(b);
check(mesmo(L1, [[1, 4]]) && [[L2, 0], [L3, 1], [FL, 2]].every(([e, k]) => mesmo(e, PAINEIS[k].canaletas)), 'as canaletas do código (lousas 1, 2 e 3 e o chão) são as provadas aqui');
// a 1ª: a única condição é «os dois acesos»
const l1 = [1, 4].filter((x) => queima(L1 ?? [], [x]).p.length === 2);
check(l1.join() === '1', `lousa 1: só o lampião de cima acende os dois (${l1.join()}); o de baixo apaga e devolve a tentativa`);
// a cadeia: estado = lousas escritas; a lousa k só recebe fogo se a k-1 está escrita. Todas as ordens de tentar as três
const abreCom = (ordem) => {
  let n = 0; // quantas lousas seguidas já estão escritas (a lousa n é a única acordada por escrever)
  for (const k of ordem) if (k === n) n++;
  return n === 3;
};
const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
check(perms.filter(abreCom).map((o) => o.map((k) => k + 1).join('')).join() === '123', 'das seis ordens de escrever as três, só 1-2-3 abre a grade numa passada; nas outras a lousa que dorme não aceita o fogo');
check([/if \(c\.u >= 1 \|\| !boards\[k\]\.done/, /boards\[k \+ 1\]\.b\.setDim\(1\)/, /L2\.setDim\(feito \? 1 : 0\)/, /L3\.setDim\(feito \? 1 : 0\)/].every((r) => r.test(SRC)), 'no código, cada trecho do caminho espera a lousa dele, e as lousas 2 e 3 começam dormindo');
const recomecar = SRC.match(/const recomecar = \(\) => \{([\s\S]*?)\n  \};/)?.[1] ?? 'poeCaminho';
check(!/poeCaminho|boards|\babre\b|gradeK/.test(recomecar), 'a recusa da Casa não mexe nas lousas nem na grade (nada a refazer, e ninguém fica preso embaixo)');
check(/skip\(\) \{\s*poeCaminho\(true\)/.test(SRC) && /if \(!abre && ctx\.here\(\)[^\n]*\{\s*poeCaminho\(true\)/.test(SRC), 'a sala já resolvida, e quem já está no chão com a sala por resolver, têm a grade aberta');
check(!/solved/.test(SRC.match(/caminho\.forEach\(\(c, k\) => \{([\s\S]*?)\n      \}\);/)?.[1] ?? 'solved'), 'porta resolvida do balcão, atirando: as lousas continuam a valer, e a grade ainda abre');
// o que as lousas entregam da porta: repetir no chão o que se fez nelas
const pares = combos(9, 2);
const abrem = pares.filter((S) => le(queima(CHAO, S), W.n5));
const doMeio = pares.filter((S) => S.includes(4));
const doTriangulo = pares.filter((S) => S.every((x) => [1, 6, 8].includes(x)));
check(![...doMeio, ...doTriangulo].some((S) => le(queima(CHAO, S), W.n5)), `repetir as lousas no chão não abre a porta: 0 de ${doMeio.length} pares com o meio, 0 de ${doTriangulo.length} pares com as pontas do triângulo`);
check(!le(queima(CHAO, W.n5.g.p.slice(0, 2)), W.n5), 'os dois primeiros pontos do CINCO, na ordem de leitura, também não');
check(abrem.length === 1, `porta às cegas: ${abrem.length} par em ${pares.length}; em média ${(pares.length + 1) / 2} tentativas, cada erro uma recusa da Casa`);
console.log(`  · lousa 2 às cegas: 1 casa em 9 (em média 5 tentativas, ~4 s cada, sem recusa): é ensino, não trava`);
console.log(ok ? '\nOK: cada painel tem a solução esperada, o segredo tem uma só resposta, e a ordem das lousas não prende ninguém nem entrega a porta.' : '\nFALHOU.');
process.exit(ok ? 0 : 1);
