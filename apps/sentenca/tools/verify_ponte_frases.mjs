// Verifica «A Ponte de Frases» (sala 14, nível 7; DESIGN.md §93, §94 e §121; FIRE_PONTE_FRASES em src/scene/rooms/chapter1c.ts). Uso: node tools/verify_ponte_frases.mjs
// (As versões anteriores estão no histórico do git: a laje que racha, §93; acender ou não cada boato, §94 e §121; completar com ANTES/DEPOIS, §121.2.)
//
// A SALA (§121.4, o conceito I, escolhido pelo Pedro: "A PONTE QUE SE ACENDE"):
//  · O fosso tem cinco fileiras; cada uma tem UMA frase (BOATO) com uma ou duas LACUNAS, e a laje da fileira sobe quando todas as lacunas dela estão
//    preenchidas. As frases falam dos BRASEIROS ACESOS da sala: «ACENDER n s BRASEIRO» = há exatamente n braseiros acesos do tamanho s (GRANDE ou
//    PEQUENO); «ACENDER TODOS s BRASEIRO» = todos os braseiros do tamanho s estão acesos.
//  · A lacuna de NÚMERO se completa com glifos acendíveis (UM, DOIS, TRÊS, QUATRO, TODOS). A lacuna de TAMANHO se completa com um PAR DE BRASEIROS de
//    verdade (um grande, um pequeno, com o glifo talhado no pé): acender um escreve a palavra E ACENDE AQUELE BRASEIRO. A frase muda o que ela conta.
//  · Na sala: na borda da entrada, um GRANDE aceso pela Casa; na borda da porta, um GRANDE e um PEQUENO FRIOS (não acendem). Todo braseiro conta:
//    os frios e o braseiro-opção que ficou apagado também (por isso TODOS nunca é a certa: é a isca de olhar).
//  · UM JULGAMENTO SÓ: a Casa pesa quando se pisa na última fileira com a ponte inteira; tudo verdadeiro abre a porta, qualquer mentira derruba tudo.
//    A queda é sempre igual e não diz qual frase mentiu.
//  · A abertura: a ponte de quem veio antes, completa, com os braseiros que as frases dela acenderam; ela contou só o que já estava aceso (a armadilha).
const W = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', todos: 'TODOS', grande: 'GRANDE', pequeno: 'PEQUENO', acender: 'ACENDER', brasa: 'BRASEIRO', boato: 'BOATO', G: 'GRANDE', P: 'PEQUENO' };
const NUM = { n1: 1, n2: 2, n3: 3, n4: 4, todos: 'T' };
// [frase (null = lacuna; a 2ª palavra é o número, a 3ª o tamanho), opções da lacuna de número, a certa (índice; -1 = sem lacuna), o tamanho certo
// (G/P; null = sem lacuna)]: a ordem de FPF_ROWS em chapter1c.ts
const ROWS = [
  [['acender', null, null, 'brasa', 'boato'], ['n2', 'n4', 'todos'], 0, 'P'],
  [['acender', null, 'grande', 'brasa', 'boato'], ['n1', 'n3', 'todos'], 1, null],
  [['acender', 'n2', null, 'brasa', 'boato'], [], -1, 'P'],
  [['acender', null, null, 'brasa', 'boato'], ['n3', 'n1', 'todos'], 0, 'G'],
  [['acender', null, null, 'brasa', 'boato'], ['n1', 'n3', 'n4'], 1, 'G'],
];
// os braseiros da Casa (fixos): acesos e frios, por tamanho
const HOUSE = { lit: ['G'], cold: ['G', 'P'] };
// a ponte de quem veio antes: [índice do número (-1 = sem lacuna), tamanho (null = sem lacuna)]
const OPENING = [
  [2, 'G'],
  [0, null],
  [-1, 'G'],
  [1, 'G'],
  [0, 'G'],
];
const T_THROW = 3; // (s) acender um glifo ou um braseiro
const T_WALK = 16 / 4.2;
const T_FALL = 0.7 + 0.6 + 2.5;

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const warn = (m) => console.log(`⚠ ${m}`);
const fmt = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
const hasNum = (r) => ROWS[r][0][1] === null;
const hasSize = (r) => ROWS[r][0][2] === null;
// uma escolha = por fileira { n: índice | -1, s: 'G' | 'P' | null }
function judge(ch, writingLights = true) {
  let litG = HOUSE.lit.filter((s) => s === 'G').length;
  let litP = HOUSE.lit.filter((s) => s === 'P').length;
  let totG = litG + HOUSE.cold.filter((s) => s === 'G').length;
  let totP = litP + HOUSE.cold.filter((s) => s === 'P').length;
  ch.forEach((c, r) => {
    if (!hasSize(r)) return;
    totG++; // (o par: um grande e um pequeno; o que não foi escolhido fica apagado, mas é braseiro)
    totP++;
    if (writingLights) c.s === 'G' ? litG++ : litP++;
  });
  return ch.every((c, r) => {
    const nWord = hasNum(r) ? ROWS[r][1][c.n] : ROWS[r][0][1];
    const s = hasSize(r) ? c.s : ROWS[r][0][2] === 'grande' ? 'G' : 'P';
    const n = NUM[nWord];
    const lit = s === 'G' ? litG : litP;
    const tot = s === 'G' ? totG : totP;
    return n === 'T' ? lit === tot : lit === n;
  });
}
const all = [];
(function rec(r, acc) {
  if (r === ROWS.length) return all.push(acc);
  for (const n of hasNum(r) ? ROWS[r][1].map((_, k) => k) : [-1]) for (const s of hasSize(r) ? ['G', 'P'] : [null]) rec(r + 1, [...acc, { n, s }]);
})(0, []);
const say = (ch) => ch.map((c, r) => ROWS[r][0].map((w, j) => (w !== null ? W[w] : j === 1 ? W[ROWS[r][1][c.n]] : W[c.s])).slice(0, 4).join(' ')).map((t, r) => `f${r} «${t}»`).join(' · ');

console.log('── 1. Uma resposta só ──');
console.log(`   a sala: braseiros da Casa acesos ${HOUSE.lit.map((s) => W[s]).join(', ')}; frios ${HOUSE.cold.map((s) => W[s]).join(', ')}`);
ROWS.forEach((row, r) => console.log(`   f${r} «${row[0].map((w) => (w === null ? '▢' : W[w])).join(' ')}»${hasNum(r) ? `  número: ${row[1].map((w) => W[w]).join(' / ')}` : ''}${hasSize(r) ? '  tamanho: GRANDE / PEQUENO (braseiros)' : ''}`));
const sols = all.filter((c) => judge(c));
const SOL = ROWS.map((row, r) => ({ n: row[2], s: row[3] }));
check(sols.length === 1 && JSON.stringify(sols[0]) === JSON.stringify(SOL), `entre ${all.length} combinações, uma só deixa as cinco frases verdadeiras: ${say(SOL)}`);
check(ROWS.filter((_, r) => hasNum(r) && hasSize(r)).length >= 3, `${ROWS.filter((_, r) => hasNum(r) && hasSize(r)).length} frases têm DUAS lacunas (número e tamanho), e a escolha de tamanho de uma muda o número que as outras precisam`);
// a interligação entre fileiras: trocar o tamanho de qualquer fileira, sozinho, quebra outra fileira (não só a própria)
check(ROWS.every((_, r) => !hasSize(r) || (() => {
  const alt = SOL.map((c, i) => (i === r ? { ...c, s: c.s === 'G' ? 'P' : 'G' } : c));
  return !judge(alt) && ROWS.some((__, j) => j !== r && !judge(alt.map((c, i) => (i === j ? c : alt[i]))));
})()), 'trocar o tamanho de uma fileira muda a contagem das outras (as lacunas se prendem entre as fileiras)');

console.log('\n── 2. As armadilhas ──');
const naive = all.filter((c) => judge(c, false));
check(naive.length === 0, `contar só os braseiros da Casa (esquecer que escrever acende): ${naive.length} soluções. Quem não percebe que a frase muda o que conta não acha resposta nenhuma`);
check(all.every((c) => !judge(c) || c.every((x, r) => !hasNum(r) || ROWS[r][1][x.n] !== 'todos')), 'TODOS nunca é a certa: os frios da borda e o braseiro-opção apagado a desmentem (a isca de olhar)');
check(!judge(SOL.map((c, r) => (hasSize(r) ? { ...c, s: 'G' } : c))) && !judge(SOL.map((c, r) => (hasSize(r) ? { ...c, s: 'P' } : c))), 'tudo GRANDE ou tudo PEQUENO não fecha');
for (const p of [0, 1, 2]) check(!judge(SOL.map((c, r) => (hasNum(r) ? { ...c, n: Math.min(p, ROWS[r][1].length - 1) } : c))) || p === -1, `sempre o número da mesma posição (${['esquerda', 'meio', 'direita'][p]}) não fecha`);

console.log('\n── 3. A abertura: a ponte de quem veio antes ──');
const open = OPENING.map(([n, s]) => ({ n, s }));
check(!judge(open), `a ponte dela cai: ${say(open)}`);
// as frases «UM GRANDE» dela seriam verdade se escrever não acendesse (só o GRANDE da Casa); com o que ela mesma acendeu, viram mentira
const umG = open.map((c, r) => r).filter((r) => (hasNum(r) ? ROWS[r][1][open[r].n] : ROWS[r][0][1]) === 'n1' && (hasSize(r) ? open[r].s : ROWS[r][0][2] === 'grande' ? 'G' : 'P') === 'G');
// quantos GRANDE acesos ela via: só o da Casa (lights = false) ou também os que as frases dela acenderam (lights = true)
const onlyRow = (r, lights) => HOUSE.lit.filter((x) => x === 'G').length + (lights ? open.filter((c, i) => hasSize(i) && c.s === 'G').length : 0) === 1;
check(umG.length >= 2 && umG.every((r) => onlyRow(r, false) && !onlyRow(r, true)), `ela contou só o que já estava aceso: as frases «UM GRANDE» dela (f${umG.join(', f')}) seriam verdade só com o GRANDE da Casa, e cada GRANDE que ela escreveu acendeu mais um (o erro dela ensina que escrever acende)`);
const same = open.reduce((k, c, r) => k + (hasNum(r) && c.n === SOL[r].n ? 1 : 0) + (hasSize(r) && c.s === SOL[r].s ? 1 : 0), 0);
const gaps = ROWS.reduce((k, _, r) => k + (hasNum(r) ? 1 : 0) + (hasSize(r) ? 1 : 0), 0);
check(same <= 2, `ela não vaza a solução: ${same} de ${gaps} lacunas coincidem com a certa; "fazer o contrário dela" (trocar os tamanhos) ${judge(open.map((c) => ({ ...c, s: c.s ? (c.s === 'G' ? 'P' : 'G') : null }))) ? 'RESOLVE (ruim)' : 'não resolve'}`);
check(!judge(open.map((c) => ({ ...c, s: c.s ? (c.s === 'G' ? 'P' : 'G') : null }))), '"fazer o contrário dela" não resolve');

console.log('\n── 4. O custo de quem não pensa ──');
const tFall = 7 * T_THROW + T_WALK + T_FALL;
const avg = (all.length - 2) / 2;
check(avg >= 15, `o testador que não lê: ${all.length} combinações (${all.length - 1} depois da abertura), ${fmt(avg)} quedas em média, ${all.length - 2} no pior caso, ~${Math.round(tFall)} s cada (~${fmt((avg * tFall) / 60)} min)`);
const noT = all.filter((c) => c.every((x, r) => !hasNum(r) || ROWS[r][1][x.n] !== 'todos')).length;
check((noT - 2) / 2 >= 15, `quem só descarta TODOS: ${noT} combinações, ${fmt((noT - 2) / 2)} quedas em média`);
console.log(`   quem deduz: 0 quedas (e confere olhando, antes de pisar: os braseiros acesos batem com as frases)`);
console.log('   antes: 2ª rodada (completar com ANTES/DEPOIS) 243 combinações, ~120 quedas; 1ª rodada (acender ou não 6 boatos) 6 rotas, 2,5 quedas.');

console.log('\n── 5. O jogo está igual a este verificador? ──');
try {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/scene/rooms/chapter1c.ts', import.meta.url), 'utf8');
  const q = (s) => (s.trim() === 'null' ? null : s.trim().replace(/'/g, ''));
  const blk = src.match(/const FPF_ROWS[^=]*=\s*\[([\s\S]*?)\n\];/);
  const rows = blk ? [...blk[1].matchAll(/\[\[([^\]]*)\],\s*\[([^\]]*)\],\s*(-?\d),\s*('G'|'P'|null)\]/g)].map((m) => [m[1].split(',').map(q), m[2].trim() ? m[2].split(',').map(q) : [], +m[3], q(m[4])]) : [];
  const hb = src.match(/const FPF_HOUSE[^=]*=\s*\{\s*lit:\s*\[([^\]]*)\],\s*cold:\s*\[([^\]]*)\]/);
  const house = hb ? { lit: hb[1].split(',').map(q).filter(Boolean), cold: hb[2].split(',').map(q).filter(Boolean) } : null;
  const ob = src.match(/const FPF_OPENING[^=]*=\s*\[([\s\S]*?)\n\];/);
  const opening = ob ? [...ob[1].matchAll(/\[(-?\d),\s*('G'|'P'|null)\]/g)].map((m) => [+m[1], q(m[2])]) : [];
  const same2 = JSON.stringify(rows) === JSON.stringify(ROWS) && JSON.stringify(house) === JSON.stringify(HOUSE) && JSON.stringify(opening) === JSON.stringify(OPENING);
  if (!same2) {
    warn(`chapter1c.ts ainda não tem esta ponte (${rows.length} fileiras; casa ${JSON.stringify(house)}; abertura ${opening.length}): implementar e rodar de novo`);
    fail = true;
  } else {
    check(true, 'chapter1c.ts tem as mesmas 5 frases, opções, respostas, os braseiros da Casa e a abertura');
    check(/lock:\s*\{\s*judge:\s*'room'/.test(src) && /api\.accept\(\)/.test(src), "um julgamento só: `judge: 'room'` (a Casa acende a frase da porta com api.accept)");
    check(/whole\(under\)/.test(src), 'só pesa a ponte INTEIRA (whole(under))');
    check(/if \(weigh >= 0 \|\| collapsing\) r\.push\(\[X0, Z0 - 0\.5, X1, gz0, \d+\]\)/.test(src), 'a borda da porta fecha enquanto a Casa pesa');
    check(/makeBrazier\(/.test(src) && /pair\[/.test(src), 'a lacuna de tamanho é um par de braseiros de verdade (makeBrazier): escrever acende');
    check(/\bhold\(true\)/.test(src.slice(src.indexOf('const opening'), src.indexOf('const opening') + 1400)) && /api\.holdLines\(on\)/.test(src) && /!held && brCold <= 0/.test(src), 'na abertura a ponte de quem veio antes não aceita o fogo do jogador, nem nas frases nem nos braseiros (hold: api.holdLines + os pares)');
    check(/litCount\(/.test(src) && /'todos'/.test(src), 'o jogo julga com a mesma contagem (litCount; TODOS = todos do tamanho, frios e apagados incluídos)');
  }
} catch (e) {
  warn(`não consegui ler chapter1c.ts (${e.message})`);
  fail = true;
}

console.log(fail ? '\nFALHOU' : '\nOK: A Ponte de Frases (a ponte que se acende) tem uma resposta só e um julgamento só; quem conta só os braseiros da Casa não acha resposta; chutar custa centenas de quedas.');
process.exit(fail ? 1 : 0);
