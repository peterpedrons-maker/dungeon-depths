// Verifica «A Ponte de Frases» (sala 14, nível 6; DESIGN.md §93, §94 e §121; FIRE_PONTE_FRASES em src/scene/rooms/chapter1c.ts). Uso: node tools/verify_ponte_frases.mjs
// (As versões anteriores estão no histórico do git: a da laje que racha sob o pé, §93; a de acender ou não cada boato, §94 e §121, 1ª rodada.)
//
// A SALA (§121, 2ª rodada: COMPLETAR A FRASE, pedido do Pedro: "falta o puzzle de completar a frase"; "parece que o jogador passa na tentativa e erro"):
//  · O meio da sala é um FOSSO de cinco fileiras. Cada fileira tem UMA frase na parede, centrada na fileira (alternando as paredes), com uma
//    LACUNA; embaixo dela, três glifos talhados que o jogador já viu, cada um com o seu soquete. Acender um glifo com o Fogo o ESCREVE na lacuna
//    (o mesmo glifo acende nela) e a laje da fileira sobe; acender outro da mesma fileira troca; acender o aceso de novo o apaga.
//  · As CONFIRMADAS são os dados: talhadas no alto das paredes da entrada, com moldura, já acesas; ao lado, um boato aceso que diz o mesmo que
//    uma delas (boato também pode ser verdade). As frases das fileiras são BOATOS: o jogador as completa para ficarem VERDADEIRAS.
//  · UM JULGAMENTO SÓ: a Casa pesa a ponte quando o jogador pisa na última fileira com a ponte inteira. Se todas as frases estão verdadeiras, a
//    Casa acende sozinha a frase da porta e a porta abre; se qualquer uma mente, a ponte cede, tudo se apaga, ele cai, escuro, volta à entrada.
//  · O ERRO ENSINA A REGRA, NÃO A RESPOSTA: toda queda é igual («A ponte cedeu · Havia mentira na ponte», e a Casa aponta as confirmadas). Não diz
//    qual frase, nem quantas: uma queda só elimina a combinação inteira que se testou.
//  · Abertura: a sala começa com a ponte de quem veio antes completa (umas certas, umas erradas) e acesa; ela não aceita o fogo; cai na última fileira.
const NUM = { n1: 1, n2: 2, n3: 3, n4: 4 };
const W = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', antes: 'ANTES', depois: 'DEPOIS', igual: 'IGUAL', boato: 'BOATO', conf: 'CONFIRMADO' };
// [frase (null = a lacuna), as três opções, a certa (índice)]: a ordem é a de FPF_ROWS em chapter1c.ts; fileira 0 junto da entrada
const ROWS = [
  [['n4', null, 'n1', 'boato'], ['antes', 'depois', 'igual'], 1],
  [['n4', 'depois', null, 'boato'], ['n3', 'n2', 'n4'], 0],
  [['n3', null, 'n2', 'boato'], ['depois', 'igual', 'antes'], 2],
  [[null, 'depois', 'n1', 'boato'], ['n3', 'n2', 'n1'], 1],
  [[null, 'antes', 'n4', 'boato'], ['n2', 'n1', 'n4'], 1],
];
const CONF = [
  ['n1', 'depois', 'n3'],
  ['n1', 'antes', 'n4'],
  ['n2', 'depois', 'n4'],
];
const DEMO = ['n3', 'antes', 'n1'];
const OPENING = [0, 0, 0, 2, 0]; // a ponte de quem veio antes: o glifo aceso em cada fileira (índice das opções)
// custo (s): cada glifo aceso é um arremesso ~3 s; andar o fosso ~4 s; o tremor, a queda e o escuro ~3,8 s
const T_THROW = 3;
const T_WALK = 16 / 4.2;
const T_FALL = 0.7 + 0.6 + 2.5;

let fail = false;
const check = (cond, msg) => {
  console.log(`${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) fail = true;
};
const warn = (msg) => console.log(`⚠ ${msg}`);
const fmt = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const ORDERS = perms([1, 2, 3, 4]);
// uma frase [a, rel, b] é verdade na ordem o? (IGUAL: só se for o mesmo número; um número antes/depois de si mesmo: nunca)
const holds = (o, [a, rel, b]) => {
  const x = NUM[a];
  const y = NUM[b];
  if (rel === 'igual') return x === y;
  if (x === y) return false;
  return rel === 'antes' ? o.indexOf(x) < o.indexOf(y) : o.indexOf(x) > o.indexOf(y);
};
const fill = (r, k) => ROWS[r][0].map((w) => (w === null ? ROWS[r][1][k] : w));
const say = (ws) => '«' + ws.map((w) => (w === null ? '▢' : W[w])).join(' ') + '»';

console.log('── 1. A lógica: uma resposta só ──');
const orders = ORDERS.filter((o) => CONF.every((f) => holds(o, f)));
check(orders.length === 1, `as três confirmadas fixam uma ordem só: ${orders.map((o) => o.join('-')).join(' | ')}`);
const O = orders[0];
console.log('   confirmadas: ' + CONF.map((f) => say([...f, 'conf'])).join(', ') + `; demonstração acesa: ${say([...DEMO, 'boato'])}`);
const answers = ROWS.map((_, r) => ROWS[r][1].map((_, k) => k).filter((k) => holds(O, fill(r, k))));
for (const [r, row] of ROWS.entries())
  check(answers[r].length === 1 && answers[r][0] === row[2], `fileira ${r}: ${say(row[0])} com ${row[1].map((w) => W[w]).join(' / ')}: só ${W[row[1][row[2]]]} a deixa verdadeira`);
check(holds(O, DEMO) && CONF.some((f) => holds(O, f) && NUM[f[0]] === NUM[DEMO[2]] && NUM[f[2]] === NUM[DEMO[0]]), 'a demonstração é um boato verdadeiro que diz o mesmo que uma confirmada, com as palavras trocadas');
for (const [k, f] of CONF.entries()) {
  const left = CONF.filter((_, j) => j !== k);
  const sameAsDemo = NUM[f[0]] === NUM[DEMO[2]] && NUM[f[2]] === NUM[DEMO[0]];
  const facts = sameAsDemo ? left : [...left, DEMO];
  const os = ORDERS.filter((o) => facts.every((g) => holds(o, g)));
  const sols = new Set(os.map((o) => ROWS.map((row, r) => row[1].map((_, j) => j).filter((j) => holds(o, fill(r, j))).join('/')).join(' ')));
  check(sols.size > 1, `sem a pista ${say([...f, 'conf'])}${sameAsDemo ? ' (e sem a demonstração, que diz o mesmo)' : ''} a resposta não é única (${os.length} ordens, ${sols.size} jeitos de completar)`);
}
check(ROWS.every((row) => row[0].filter((w) => w === null).length === 1 && row[1].length === 3), 'cinco fileiras, uma lacuna em cada, três opções em cada');
check(new Set(ROWS.map((row) => row[0].indexOf(null))).size >= 3, `a lacuna muda de lugar (posições ${ROWS.map((row) => row[0].indexOf(null)).join(', ')}): ora o 1º número, ora a relação, ora o 2º número`);

console.log('\n── 2. As armadilhas: cada hábito errado derruba a ponte ──');
const allTrue = (choice) => choice.every((k, r) => holds(O, fill(r, k)));
const trap = (label, choice) => check(choice.some((k) => k < 0) || !allTrue(choice), `${label}: ${choice.some((k) => k < 0) ? 'não completa (ponte incompleta)' : 'CAI'}`);
// "boato é mentira": completa cada frase para ficar FALSA
trap('"boato é mentira" (completar para ficar falsa)', ROWS.map((row, r) => row[1].findIndex((_, k) => !holds(O, fill(r, k)))));
// copiar a palavra da confirmada que tem os mesmos números (sem trocar ANTES/DEPOIS quando a ordem das palavras se inverte)
const copyRel = ROWS.map((row, r) => {
  const g = row[0].indexOf(null);
  if (g !== 1) return row[2];
  const [a, , b] = row[0];
  const c = CONF.find((f) => (f[0] === a && f[2] === b) || (f[0] === b && f[2] === a));
  return c ? row[1].indexOf(c[1]) : row[2];
});
check(copyRel.some((k, r) => k !== ROWS[r][2]), `copiar ANTES/DEPOIS da confirmada sem ver que os números trocaram de lugar erra a fileira ${copyRel.findIndex((k, r) => k !== ROWS[r][2])}`);
trap('pela ordem "natural" 1, 2, 3, 4 (a primeira opção verdadeira nela)', ROWS.map((row, r) => row[1].findIndex((_, k) => holds([1, 2, 3, 4], fill(r, k)))));
for (const p of [0, 1, 2]) trap(`sempre a opção da mesma posição (${['esquerda', 'meio', 'direita'][p]})`, ROWS.map(() => p));
check(ROWS.every((row, r) => row[1].every((w, k) => !(w === 'igual' || row[0].includes(w)) || !holds(O, fill(r, k)))), 'as opções "da mesma família" (IGUAL, ou o número que já está na frase) nunca são a certa, mas são plausíveis');
const dist = (r) => {
  const ws = fill(r, ROWS[r][2]);
  return Math.abs(O.indexOf(NUM[ws[0]]) - O.indexOf(NUM[ws[2]]));
};
check(ROWS.filter((_, r) => dist(r) >= 2).length >= 3, `a maioria das fileiras só se resolve por CADEIA (juntando confirmadas): ${ROWS.map((_, r) => r).filter((r) => dist(r) >= 2).join(', ')}`);

console.log('\n── 3. A abertura e o erro: a regra, não a resposta ──');
const openRight = OPENING.filter((k, r) => k === ROWS[r][2]).length;
check(!allTrue(OPENING) && openRight >= 1 && openRight <= ROWS.length - 2, `a ponte de quem veio antes cai (${openRight} fileira(s) certa(s) e ${ROWS.length - openRight} errada(s): "fazer o contrário dela" não resolve)`);
console.log('   toda queda é igual: «A ponte cedeu · Havia mentira na ponte» e a Casa aponta as confirmadas; não diz qual fileira, nem quantas.');
console.log('   descartado, "a laje da frase falsa cede primeiro": diria quais fileiras estão erradas; com 3 opções, 2 quedas no máximo resolveriam sem ler.');

console.log('\n── 4. O custo de quem não pensa, medido ──');
const N = ROWS.reduce((a, row) => a * row[1].length, 1);
const left = N - 1; // a abertura já gastou uma combinação
const tFall = ROWS.length * T_THROW + T_WALK + T_FALL;
const tWin = ROWS.length * T_THROW + T_WALK + 0.7;
// (a) o testador IDEAL que não lê: cada queda só diz "havia mentira" e elimina só a combinação testada
const avgIdeal = (left - 1) / 2;
check(avgIdeal >= 100, `o testador IDEAL que não lê: ${N} combinações (${ROWS.map((row) => row[1].length).join(' × ')}), ${left} depois da abertura; ${fmt(avgIdeal)} quedas em média, ${left - 1} no pior caso; ~${Math.round(tFall)} s cada (~${fmt((avgIdeal * tFall) / 60)} min)`);
// (b) quem só sabe que IGUAL e "o número que já está na frase" nunca servem
const semi = ROWS.reduce((a, row) => a * row[1].filter((w) => !(w === 'igual' || row[0].includes(w))).length, 1);
check((semi - 1) / 2 >= 10, `quem só descarta IGUAL e o número repetido: ${semi} combinações, ~${fmt((semi - 1) / 2)} quedas em média (~${fmt((((semi - 1) / 2) * tFall) / 60)} min)`);
// (c) quem lê só as fileiras diretas (uma confirmada só) e chuta as de cadeia
const partial = ROWS.reduce((a, row, r) => a * (dist(r) === 1 ? 1 : row[1].filter((w) => !(w === 'igual' || row[0].includes(w))).length), 1);
console.log(`   quem resolve só as fileiras diretas e chuta as de cadeia: ${partial} combinações, ~${fmt((partial - 1) / 2)} quedas em média (chutar uma dedução custa, mas não é só sorte)`);
console.log(`   quem deduz: 0 quedas, 1 travessia (${ROWS.length} glifos, ~${Math.round(tWin)} s de mão)`);
console.log('   antes: 1ª rodada (acender ou não 6 boatos, 2 × 5): 6 rotas, 2,5 quedas em média, testador ideal 3 no pior caso.');

console.log('\n── 5. O jogo está igual a este verificador? ──');
try {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/scene/rooms/chapter1c.ts', import.meta.url), 'utf8');
  const q = (s) => (s === 'null' ? null : s.replace(/'/g, ''));
  const blk = src.match(/const FPF_ROWS[^=]*=\s*\[([\s\S]*?)\n\];/);
  const rows = blk ? [...blk[1].matchAll(/\[\[([^\]]*)\],\s*\[([^\]]*)\],\s*(\d)\]/g)].map((m) => [m[1].split(',').map((x) => q(x.trim())), m[2].split(',').map((x) => q(x.trim())), +m[3]]) : [];
  const cb = src.match(/const FPF_CONF[^=]*=\s*\[([\s\S]*?)\n\];/);
  const conf = cb ? [...cb[1].matchAll(/\['(\w+)',\s*'(\w+)',\s*'(\w+)',\s*'conf'\]/g)].map((m) => [m[1], m[2], m[3]]) : [];
  const dm = src.match(/const FPF_DEMO[^=]*=\s*\['(\w+)',\s*'(\w+)',\s*'(\w+)',\s*'boato'\]/);
  const op = src.match(/const FPF_OPENING[^=]*=\s*\[([\d,\s]*)\]/);
  const same =
    JSON.stringify(rows) === JSON.stringify(ROWS) &&
    JSON.stringify(conf) === JSON.stringify(CONF) &&
    dm &&
    JSON.stringify([dm[1], dm[2], dm[3]]) === JSON.stringify(DEMO) &&
    op &&
    JSON.stringify(op[1].split(',').map((x) => +x.trim())) === JSON.stringify(OPENING);
  if (!same) {
    warn(`chapter1c.ts ainda não tem esta ponte (${rows.length} fileiras, ${conf.length} confirmadas): implementar e rodar de novo`);
    fail = true;
  } else {
    check(true, 'chapter1c.ts tem as mesmas 5 frases com lacuna, as mesmas opções e respostas, as 3 confirmadas, a demonstração e a abertura');
    const ws = src.match(/const WEIGH_S = ([\d.]+)/);
    const holdsLedge = /if \(weigh >= 0 \|\| collapsing\) r\.push\(\[X0, Z0 - 0\.5, X1, gz0, \d+\]\)/.test(src);
    check(!!ws && holdsLedge, `ninguém sai da última fileira antes do veredito (${ws ? ws[1] : '?'} s de tremor; a borda da porta fecha enquanto a Casa pesa)`);
    check(/lock:\s*\{\s*judge:\s*'room'/.test(src) && /api\.accept\(\)/.test(src), "um julgamento só: `judge: 'room'` (a frase da porta é o veredito, a Casa a acende com api.accept)");
    check(/whole\(under\)/.test(src), 'só pesa a ponte INTEIRA (whole(under))');
    check(/citeConf\(/.test(src) && !/FPF_CITA/.test(src), 'a queda é sempre igual (aponta as confirmadas), sem tabela por frase');
    check(/api\.holdLines\(true\)/.test(src.slice(src.indexOf('const opening'), src.indexOf('const opening') + 900)), 'na abertura a ponte de quem veio antes não aceita o fogo do jogador (api.holdLines)');
    check(/const z = Z0 \+ rowDz\(r\)/.test(src) && /dz: optDz\(r, k\)/.test(src), 'cada frase e as suas opções ficam centradas na própria fileira (rowDz / optDz; o teste no navegador mede)');
  }
} catch (e) {
  warn(`não consegui ler chapter1c.ts (${e.message})`);
  fail = true;
}

console.log(fail ? '\nFALHOU' : '\nOK: A Ponte de Frases (completar a frase) tem uma resposta só e um julgamento só; chutar custa ~120 quedas; deduzir atravessa de primeira.');
process.exit(fail ? 1 : 0);
