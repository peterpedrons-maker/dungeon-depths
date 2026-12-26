// Verifica O TRIBUNAL DOS RUMORES com ?duro=1 (sala 24, o fim do capítulo 1; DESIGN.md §163; PUZZLES.md, sala 24 «com ?duro=1»; dados em
// src/scene/rooms/duro_cap1.json e, os braseiros, em src/scene/rooms/tribunal.json: as mesmas fontes de tribunal.ts).
// A sala: os cinco braseiros de sempre (UM a CINCO; o TRÊS é o GRANDE, o DOIS é o PEQUENO), duas confirmadas com moldura, a lei em cima do altar
// «DOIS BOATO IGUAL VERDADE CONFIRMADO», e SETE boatos que se acendem (um soquete no começo de cada frase, como em O Que a Casa Confirma): cinco de
// ordem e dois sobre a própria conta, «DOIS BOATO IGUAL VERDADE BOATO» (o eco da lei) e «UM BOATO IGUAL VERDADE BOATO». Ao lado da porta,
// «ACENDER VERDADE CONFIRMADO». O julgamento é a 5ª ignição: a Casa só aceita a ordem certa COM as frases verdadeiras acesas, e só elas (o veredito).
// AS IDEIAS: (1) julgar: a Casa pede o veredito de cada boato, não só a ordem; (2) o eco conta: o boato que repete a lei é verdade e é UM dos dois,
// então só um boato de ordem é verdadeiro (quem conta só os boatos de braseiro procura dois e não acha); (3) cada hipótese errada fecha num ciclo.
// A frase do ESCURO: uma das confirmadas não está talhada: um quadro vazio na parede a mostra, em cal, no escuro da Casa (aqui, só o da recusa: errar
// de propósito olhando o quadro, a lição de O Escuro com o quadro da Antecâmara e da Memória).
// O que se prova: (1) a resposta única (a ordem e as frases acesas) e toda pista necessária; (2) os hábitos; (3) a sorte (L1, fim de capítulo);
// (4) L2 e L3 no código da sala.
// Uso: node tools/verify_duro_tribunal.mjs
import { readFileSync } from 'node:fs';
const D = JSON.parse(readFileSync(new URL('../src/scene/rooms/duro_cap1.json', import.meta.url))).tribunal;
const T0 = JSON.parse(readFileSync(new URL('../src/scene/rooms/tribunal.json', import.meta.url)));
const src = readFileSync(new URL('../src/scene/rooms/tribunal.ts', import.meta.url), 'utf8');
let fail = false;
const check = (ok, msg) => {
  console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fail = true;
};
const FICHA = { pensar: 45, seg: 55 }; // minutos de pensar (o fim do capítulo: achar a frase do escuro, a ideia do eco, o veredito, a conta); segundos da montagem (duas frases, cinco braseiros, o escuro)

const L = T0.braseiros.map((b) => b.rotulo);
const ent = (e) => (e[0] === 'n' ? Number(e.slice(1)) : T0.braseiros.find((b) => b.tamanho === e).rotulo);
for (const t of ['grande', 'pequeno']) if (T0.braseiros.filter((b) => b.tamanho === t).length !== 1) throw new Error(`${t} precisa ser único`);
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const P = perms([...L].sort());
const holds = (s, p) => {
  const pa = p.indexOf(ent(s.a));
  const pb = p.indexOf(ent(s.b));
  return s.rel === 'antes' ? pa < pb : pa > pb;
};
const NUM = ['ZERO', 'UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'];
const nm = (e) => ({ grande: 'GRANDE', pequeno: 'PEQUENO' })[e] ?? NUM[Number(e.slice(1))];
const txt = (s) => (s.conta != null ? `${NUM[s.conta]} BOATO IGUAL VERDADE` : `${nm(s.a)} ${s.rel.toUpperCase()} ${nm(s.b)}`);
const C = D.confirmadas;
const R = D.boatos;
const K = D.lei;
const ORD = R.map((s, i) => (s.conta == null ? i : -1)).filter((i) => i >= 0);
const CNT = R.map((s, i) => (s.conta != null ? i : -1)).filter((i) => i >= 0);
// a verdade de cada boato numa ordem p, com a lei confirmada (K verdadeiros ao todo): o de conta é verdade se diz K; os de ordem, pela ordem.
// Uma tentativa é (ordem, frases acesas); é a resposta se a ordem cumpre as confirmadas, o total de verdadeiros é K, e as acesas são as verdadeiras.
const truth = (p) => R.map((s) => (s.conta != null ? s.conta === K : holds(s, p)));
const ok = (p, Cs = C, idxR = R.map((_, i) => i), k = K) => {
  if (!Cs.every((s) => holds(s, p))) return false;
  const t = truth(p);
  return idxR.filter((i) => t[i]).length === k;
};
console.log('O Tribunal dos Rumores (?duro=1)');
console.log('  (1) a resposta:');
const sols = P.filter((p) => ok(p));
check(sols.length === 1 && sols[0].join() === D.solucao.join(), `uma ordem só: ${sols.map((p) => p.join('-')).join(' ')} (esperada ${D.solucao.join('-')})`);
const tv = truth(D.solucao);
const acesas = tv.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
check(acesas.join() === D.acesos.join(), `o veredito (as frases verdadeiras, acesas): ${acesas.map((i) => `«${txt(R[i])}»`).join(' e ')}`);
check(acesas.filter((i) => R[i].conta != null).length === 1 && acesas.filter((i) => R[i].conta == null).length === 1, 'das duas verdades, uma é o ECO da lei e a outra é UM boato de ordem só');
// cada hipótese errada (qual boato de ordem é o verdadeiro) fecha num ciclo
const soC = P.filter((p) => C.every((s) => holds(s, p)));
const caso = ORD.map((i) => P.filter((p) => C.every((s) => holds(s, p)) && ORD.every((j) => holds(R[j], p) === (j === i))).length);
ORD.forEach((i, k) => console.log(`      supondo verdadeiro só «${txt(R[i])}» (os outros de ordem mentem): ${caso[k]} ordem(ns)${caso[k] === 0 ? ' (ciclo)' : ''}`));
check(caso.filter((n) => n === 0).length === ORD.length - 1, 'toda hipótese errada dá contradição (um ciclo: X antes de Y antes de X); a certa dá uma ordem só');
C.forEach((c, i) => check(P.filter((p) => ok(p, C.filter((_, j) => j !== i))).length > 1, `sem a confirmada «${txt(c)}»: várias ordens (necessária)`));
ORD.forEach((i) => {
  const n = P.filter((p) => ok(p, C, R.map((_, j) => j).filter((j) => j !== i), tv[i] ? K - 1 : K)).length;
  console.log(`      sem o boato «${txt(R[i])}» (a lei descontada): ${n} ordem(ns)${n > 1 ? '' : ' (o verdadeiro: tirá-lo deixa «todos os outros mentem»)'}`);
});
check(ORD.filter((i) => P.filter((p) => ok(p, C, R.map((_, j) => j).filter((j) => j !== i), tv[i] ? K - 1 : K)).length <= 1).length <= 1, 'todo boato de ordem falso é necessário (só o verdadeiro é dispensável para a ORDEM, e é necessário no veredito)');
check(soC.length >= 20, `só com as confirmadas: ${soC.length} ordens`);

const escIdx = D.confirmadasOnde.map((o, i) => (o.escuro ? i : -1)).filter((i) => i >= 0);
check(escIdx.length === 1, `uma confirmada só aparece no escuro (o quadro vazio): «${escIdx.map((i) => txt(C[i])).join('')}»`);
const semEsc = P.filter((p) => ok(p, C.filter((_, j) => !escIdx.includes(j))));
check(semEsc.length >= 3, `sem ler o quadro no escuro (e com toda a conta certa, o eco e o veredito): ${semEsc.length} ordens (${semEsc.map((p) => p.join('')).join(' ')})`);
console.log('  (2) os hábitos (nenhum chega à resposta):');
{
  // o eco não conta (a lei fala dos boatos de braseiro): procura K verdadeiros entre os de ordem
  const esq = P.filter((p) => C.every((s) => holds(s, p)) && ORD.filter((i) => holds(R[i], p)).length === K);
  check(esq.length !== 1, `o eco não conta (procura ${K} boatos de ordem verdadeiros): ${esq.length} ordens; e o veredito dele nunca acende o eco, então a Casa recusa sempre`);
  // os boatos de conta são mentira (são «só boato»)
  const cMent = P.filter((p) => C.every((s) => holds(s, p)) && ORD.filter((i) => holds(R[i], p)).length === K);
  check(cMent.length !== 1, `os dois de conta como mentira: o mesmo que esquecer o eco (${cMent.length} ordens)`);
  const todosF = P.filter((p) => C.every((s) => holds(s, p)) && ORD.every((i) => !holds(R[i], p)));
  check(todosF.length === 0, 'todo boato de ordem mentindo: contradição (a lei pede uma verdade entre eles)');
  const semLei = soC.length;
  check(semLei > 1, `ignorar a lei: ${semLei} ordens`);
  check(D.solucao.join() !== T0.solucao.join(), `a resposta não é a do Tribunal de sempre (${T0.solucao.join('-')})`);
  check(D.solucao.join() !== '1,2,3,4,5', 'a ordem não é a dos números');
  // GRANDE/PEQUENO sem número (o hábito da Memória dura): aqui todo braseiro tem número; o apelido é o tamanho
  check(T0.braseiros.every((b) => b.rotulo), 'todo braseiro tem número no pedestal: GRANDE e PEQUENO voltam a ser apelidos (o TRÊS e o DOIS), o contrário da Memória');
}

console.log('  (3) a sorte e a força bruta (L1, fim de capítulo; só «não», a sala volta ao começo a cada erro):');
{
  const N = P.length * 2 ** R.length;
  const c = FICHA.seg;
  const h = (n) => ((n * c) / 3600).toFixed(1);
  const acaso = (N + 1) / 2;
  console.log(`      N = ${P.length} ordens × ${2 ** R.length} vereditos (cada um dos ${R.length} boatos aceso ou não) = ${N}; p1 = 1 em ${N}; ao acaso ~${acaso.toFixed(0)} tentativas de ~${c} s: ~${h(acaso)} h`);
  // o testador ideal que leu a porta e a lei (acende exatamente K frases) e não lê as frases: C(7,K) × 120
  const comb = (n, k) => (k === 0 ? 1 : (n * comb(n - 1, k - 1)) / k);
  const leu = P.length * comb(R.length, K);
  console.log(`      o testador ideal que leu a porta e a lei (acende exatamente ${K} frases, sem ler quais): ${leu} tentativas, ~${((leu + 1) / 2).toFixed(0)} na média: ~${h((leu + 1) / 2)} h`);
  check(1 / N <= 1 / 1000, `a lei da sorte: 1 em ${N} por tentativa`);
  check((((leu + 1) / 2) * c) / 60 >= 8 * FICHA.pensar && (((leu + 1) / 2) * c) / 3600 > 3, `o melhor testador custa ~${h((leu + 1) / 2)} h contra ~${FICHA.pensar} min de pensar (${((((leu + 1) / 2) * c) / 60 / FICHA.pensar).toFixed(0)} vezes, e mais de 3 h)`);
  console.log('      quem pensa pela metade:');
  const esq = P.filter((p) => C.every((s) => holds(s, p)) && ORD.filter((i) => holds(R[i], p)).length === K).length;
  console.log(`        · não conta o eco: ${esq} ordens que «servem» para ele, e nenhuma tentativa dele é aceita (ele nunca acende o eco com dois de ordem): preso até rever a ideia`);
  const ordemSemVeredito = 2 ** R.length;
  console.log(`        · achou a ordem e não entendeu «ACENDER VERDADE» (não acende frase nenhuma): recusa; com a ordem certa, sobram ${ordemSemVeredito} vereditos, e lendo a lei, ${comb(R.length, K)} (~${h((comb(R.length, K) + 1) / 2)} h para chutar)`);
  const soOrdem = ORD.length;
  console.log(`        · acendeu o eco e não sabe qual boato de ordem é o verdadeiro: ${soOrdem} hipóteses × a ordem de cada (as erradas não têm ordem), então quem testa sem fazer a conta tem ${soOrdem} vereditos × ${soC.length} ordens (~${h((soOrdem * soC.length + 1) / 2)} h)`);
  const semEsc2 = P.filter((p) => ok(p, C.filter((_, j) => !D.confirmadasOnde[j].escuro)));
  console.log(`        · fez toda a conta e nunca olhou o quadro vazio no escuro: ${semEsc2.length} ordens com o veredito de cada uma, ~${((semEsc2.length + 1) / 2).toFixed(1)} tentativas (~${h((semEsc2.length + 1) / 2)} h); mas a 1ª recusa já é o escuro do quadro`);
  check(comb(R.length, K) >= 20, 'quem acha a ordem sem o veredito ainda tem 21 vereditos para chutar, cada um com a sala inteira');
}

console.log('  (4) L2 e L3 no código da sala:');
{
  const du = src.slice(src.indexOf('function tribunalDuro'), src.indexOf('export function buildTribunal'));
  check(du.length > 100 && /DURO_CAP1\.tribunal|TD\./.test(src), 'a sala dura existe (tribunalDuro) e lê os dados do JSON');
  check(/accept: \(\) =>/.test(du) && /api\.lines\(\)/.test(du), 'a Casa só aceita a ordem com o veredito certo: as frases acesas são exatamente as verdadeiras (api.lines)');
  check(/judge: 'room'/.test(du) && !/caption\(/.test(du), "as frases acendem e apagam à vontade (`lock.judge: 'room'`, como na Ponte de Frases) e nada diz qual está certa (L2)");
  check(/words\.at\(-1\) !== 'boato'/.test(src), 'o altar acha a LEI (a confirmada) e não o eco, que também tem IGUAL e BOATO');
  check(/makeCal\(kit, ctx/.test(du) && /for \(const c of cals\) c\.update\(\)/.test(du), 'a confirmada do escuro é cal num quadro vazio: aparece em todo escuro da Casa (aqui, o da recusa) e some na luz');
}
console.log(fail ? '\nFALHOU' : '\nOK: o Tribunal duro tem uma resposta só (a ordem e o veredito), o eco é a ideia e nada se acha por sorte.');
process.exit(fail ? 1 : 0);
