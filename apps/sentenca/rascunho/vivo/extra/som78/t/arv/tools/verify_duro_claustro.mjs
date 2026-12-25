// Verifica O CLAUSTRO DO VENTO com ?duro=1 (sala 21; DESIGN.md §163; PUZZLES.md, sala 21 «com ?duro=1»; dados em src/scene/rooms/duro_cap1.json,
// a mesma fonte da sala, FIRE_VENTO_DURO em src/scene/rooms/chapter1b.ts).
// A sala: seis braseiros (UM a CINCO, o TRÊS é o GRANDE; e um PEQUENO SEM NÚMERO), quatro confirmadas nas galerias, cinco boatos em estandartes
// presos em gaiolas (o dado não chega; só as fagulhas que o vento leva), a lei da fonte «DOIS BOATO IGUAL VERDADE», a porta «ACENDER TODOS
// BRASEIRO ORDEM» e «ACENDER UM BOATO». Com as leis L2 e L3: queimar é montar (nada responde, a Casa não pendura nada de volta); a 6ª ignição pede
// o julgamento, e a Casa só aceita a ordem certa COM o único estandarte certo queimado; errado, a recusa (o escuro, tudo volta ao começo).
// O que se prova:
//  (1) a lógica: com os cinco estandartes a lei não tem resposta; queimando cada um, só um deixa UMA ordem; esse boato é VERDADE (queima-se uma
//      verdade, não uma mentira); dois boatos são provados pelas confirmadas (sempre verdade) e há um par que se nega (sempre um só verdade); toda
//      confirmada é necessária; nenhum par de boatos «diz o mesmo» (o truque gasto do capítulo);
//  (2) os hábitos: «o boato que queimo é o mentiroso», «queimo o que as confirmadas desmentem», «o par que se nega: queimo qualquer um», ler o
//      PEQUENO como apelido do CINCO (como no claustro antigo), ignorar a lei: nenhum chega à resposta;
//  (3) o vento: todo estandarte se queima sozinho numa janela; os 32 conjuntos de estandartes queimados são alcançáveis;
//  (4) a sorte (L1, fim de capítulo): N = ordens × conjuntos queimados; p1 ≤ 1/1000; o testador ideal ≥ 8 × o pensar e > 3 h; quem pensa pela metade;
//  (5) L2 e L3 no código da sala.
// Uso: node tools/verify_duro_claustro.mjs
import { readFileSync } from 'node:fs';
const D = JSON.parse(readFileSync(new URL('../src/scene/rooms/duro_cap1.json', import.meta.url))).claustro;
const src = readFileSync(new URL('../src/scene/rooms/chapter1b.ts', import.meta.url), 'utf8');
let fail = false;
const check = (ok, msg) => {
  console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fail = true;
};
const FICHA = { pensar: 25, seg: 55 }; // minutos de pensar de um jogador bom; segundos da montagem inteira (esperar o vento, seis braseiros, o escuro)

const B = D.braseiros;
const idx = (e) => {
  const i = B.findIndex((b) => b.id === e || b.tamanho === e);
  if (i < 0 || (e === 'grande' || e === 'pequeno' ? B.filter((b) => b.tamanho === e).length !== 1 : false)) throw new Error(`nome sem braseiro único: ${e}`);
  return i;
};
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const P = perms(B.map((_, i) => i));
const posOf = (o) => {
  const p = [];
  o.forEach((v, i) => (p[v] = i));
  return p;
};
const POS = P.map(posOf);
const vale = (s, k, ix = idx) => {
  const a = POS[k][ix(s.a)];
  const b = POS[k][ix(s.b)];
  return s.rel === 'antes' ? a < b : a > b;
};
const C = D.confirmadas;
const E = D.estandartes;
const sat = (Cs, Es, k = D.lei, ix = idx) => P.map((_, i) => i).filter((i) => Cs.every((s) => vale(s, i, ix)) && (k == null || Es.filter((s) => vale(s, i, ix)).length === k));
const nm = (e) => ({ grande: 'GRANDE', pequeno: 'PEQUENO' })[e] ?? ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'][Number(e.slice(1)) - 1];
const txt = (s) => `${nm(s.a)} ${s.rel.toUpperCase()} ${nm(s.b)}`;
const ord = (k) => P[k].map((i) => nm(B[i].id)).join(', ');

console.log('O Claustro do Vento (?duro=1)');
// (1) a lógica
console.log('  (1) a lógica:');
const SOL = D.solucao.map((e) => idx(e));
const solK = P.findIndex((o) => o.join() === SOL.join());
check(sat(C, E).length === 0, 'com os cinco estandartes, a lei não tem resposta: é preciso queimar um (a porta diz «ACENDER UM BOATO»)');
const rem = E.map((_, i) => sat(C, E.filter((_, j) => j !== i)));
E.forEach((e, i) => console.log(`      queimando «${txt(e)}»: ${rem[i].length} ordem(ns)`));
const certos = rem.map((r, i) => (r.length === 1 ? i : -1)).filter((i) => i >= 0);
check(certos.length === 1 && certos[0] === D.queimar && rem[D.queimar][0] === solK, `só queimar «${txt(E[D.queimar])}» deixa uma ordem só: ${ord(solK)}`);
check(vale(E[D.queimar], solK), 'o boato que se queima é VERDADE na resposta (a lei tem verdades demais: queima-se uma verdade, não a mentira)');
const soC = sat(C, [], null);
const provados = E.map((s, i) => (soC.every((k) => vale(s, k)) ? i : -1)).filter((i) => i >= 0);
check(provados.length === 2, `dois boatos são provados pelas confirmadas (verdade em toda ordem que as confirmadas deixam): ${provados.map((i) => `«${txt(E[i])}»`).join(' e ')}`);
const key = (s) => (s.rel === 'antes' ? [idx(s.a), idx(s.b)] : [idx(s.b), idx(s.a)]);
const pares = [];
const iguais = [];
E.forEach((x, i) => E.forEach((y, j) => {
  if (j <= i) return;
  const [a, b] = key(x);
  const [c, d] = key(y);
  if (a === d && b === c) pares.push([i, j]);
  if (a === c && b === d) iguais.push([i, j]);
}));
check(pares.length === 1 && pares[0].includes(D.queimar), `um par se nega (sempre um só verdadeiro): «${txt(E[pares[0][0]])}» e «${txt(E[pares[0][1]])}»; o certo é um deles`);
check(iguais.length === 0, 'nenhum par de boatos «diz o mesmo» (o truque da Lei Pequena e do claustro antigo não serve aqui)');
check(soC.length >= 20, `só com as confirmadas sobram ${soC.length} ordens`);
const fim = E.filter((_, j) => j !== D.queimar);
C.forEach((c, i) => check(sat(C.filter((_, j) => j !== i), fim).length > 1, `sem a confirmada «${txt(c)}»: várias ordens (necessária)`));
const tvFim = fim.map((s) => vale(s, solK));
fim.forEach((s, i) => {
  const n = sat(C, fim.filter((_, j) => j !== i), tvFim[i] ? D.lei - 1 : D.lei).length;
  console.log(`      sem o boato «${txt(s)}» (e a lei descontada): ${n} ordem(ns)${n > 1 ? '' : ' (redundante)'}`);
});

// (2) os hábitos
console.log('  (2) os hábitos (nenhum chega à resposta):');
{
  // «o boato que queimo é o mentiroso»: queimar um que seja mentira em toda ordem que sobra
  const mentiraQueima = E.map((_, i) => rem[i].filter((k) => !vale(E[i], k)).length);
  check(mentiraQueima.every((n) => n === 0), `queimar «a mentira»: nenhum estandarte deixa uma ordem em que ele seja mentira (${mentiraQueima.join(',')} ordens): com uma mentira queimada a lei continua sem resposta`);
  check(rem.every((r, i) => r.every((k) => vale(E[i], k))), 'em toda ordem que sobra depois de queimar, o queimado é VERDADE: quem procura a mentira para queimar não acha nada que funcione');
  // «queimo um dos provados (os que as confirmadas não deixam ser mentira)»
  check(provados.every((i) => rem[i].length > 1), `queimar um dos provados deixa várias ordens (${provados.map((i) => rem[i].length).join(' e ')}): a leitura não decide`);
  // o par: o outro deixa várias
  const outro = pares[0].find((i) => i !== D.queimar);
  check(rem[outro].length > 1, `queimar o outro do par («${txt(E[outro])}») deixa ${rem[outro].length} ordens: a leitura não decide`);
  // o PEQUENO como apelido do CINCO (o claustro antigo): o CINCO pequeno
  const ixVelho = (e) => (e === 'pequeno' ? idx('n5') : idx(e));
  const velho = E.map((_, i) => sat(C.filter((s) => ixVelho(s.a) !== ixVelho(s.b)), E.filter((_, j) => j !== i).filter((s) => ixVelho(s.a) !== ixVelho(s.b)), D.lei, ixVelho).length);
  check(!velho.some((n) => n === 1), `ler PEQUENO como o CINCO (o hábito do claustro antigo): nenhum estandarte deixa uma ordem só (${velho.join(',')})`);
  const semLei = sat(C, fim, null).length;
  check(semLei > 1, `ignorar a lei (só as confirmadas, com qualquer queimado): ${semLei} ordens`);
  check(SOL.join() !== B.map((_, i) => i).join(), 'a ordem não é a dos números');
}

// (3) o vento (a mesma conta de tools/verify_vento.mjs e de buildWind, chapter1b.ts)
console.log('  (3) o vento:');
const PHASE = 6;
const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const BURN = 4;
const SPEED = 3.2;
const BW = 0.7;
const BANNERS = [[-2.25, 4.5], [2.25, 4.5], [-4.5, 6.75], [4.5, 6.75], [-2.25, 13.5]];
const FIRES = [[-2.25, 7.6, 0.6, 6], [2.25, 7.6, 0.6, 6], [0, 6.0, 1.8, 8]];
check(/\[-2\.25, 7\.6, 0\.6, 6\],\s*\[2\.25, 7\.6, 0\.6, 6\],\s*\[0, 6\.0, 1\.8, 8\]/.test(src), 'os fogaréus da conta são os da sala (VT_FIRES)');
const hits = (f, d) => {
  const [fx, fz, hw, len] = FIRES[f];
  const [ux, uz] = DIRS[d];
  const out = [];
  BANNERS.forEach(([bx, bz], i) => {
    const ax = bx - fx;
    const az = bz - fz;
    const along = ax * ux + az * uz;
    const lat = Math.abs(ax * uz - az * ux);
    if (along > 0 && along < len && lat < hw + BW) out.push([i, along]);
  });
  return out;
};
const dirAt = (t) => Math.floor((((t % 24) + 24) % 24) / PHASE);
const burnSet = (f, t) => {
  let m = 0;
  for (let u = t; u < t + BURN; u += 0.02) for (const [b, along] of hits(f, dirAt(u))) if (u - t >= along / SPEED) m |= 1 << b;
  return m;
};
const tiro = new Map();
for (let f = 0; f < 3; f++) for (let t = 0; t < 24; t += 0.05) tiro.set(burnSet(f, t), (tiro.get(burnSet(f, t)) ?? 0) + 0.05);
const sozinho = [0, 1, 2, 3, 4].map((i) => tiro.get(1 << i) ?? 0);
check(sozinho.every((w) => w >= 2.5), `todo estandarte se queima sozinho numa janela (${sozinho.map((w, i) => `${i}: ${w.toFixed(1)} s`).join(' · ')} a cada 24 s): o vento não denuncia o certo`);
const reach = new Set([0]);
for (let grew = true; grew; ) {
  grew = false;
  for (const r of [...reach]) for (const b of tiro.keys()) if (!reach.has(r | b)) (reach.add(r | b), (grew = true));
}
check(reach.size === 32, `queimando de novo (o fogaréu reacende quando apaga), os ${reach.size} conjuntos de estandartes queimados são alcançáveis`);

// (4) a sorte
console.log('  (4) a sorte e a força bruta (L1, fim de capítulo; só «não», a sala volta ao começo a cada erro):');
{
  const N = P.length * reach.size;
  const c = FICHA.seg;
  const h = (n) => ((n * c) / 3600).toFixed(1);
  const p1 = 1 / N;
  const acaso = (N + 1) / 2;
  console.log(`      N = ${P.length} ordens × ${reach.size} conjuntos queimados = ${N}; p1 = 1 em ${N}; ao acaso ~${acaso.toFixed(0)} tentativas de ~${c} s: ~${h(acaso)} h`);
  // o testador ideal (não lê): sem nada para ordenar as ordens; usa a física: um estandarte queimado (é o que se queima sozinho; se leu a porta) primeiro
  const leuPorta = (P.length * 5 + 1) / 2;
  console.log(`      o testador ideal que leu só a porta («UM BOATO»: um estandarte sozinho): ${P.length * 5} tentativas, ~${leuPorta.toFixed(0)} na média: ~${h(leuPorta)} h`);
  check(p1 <= 1 / 1000, `a lei da sorte: 1 em ${N} por tentativa (no máximo 1 em 1000)`);
  check((leuPorta * c) / 60 >= 8 * FICHA.pensar && (leuPorta * c) / 3600 > 3, `o melhor testador (mesmo lendo a porta) custa ~${h(leuPorta)} h contra ~${FICHA.pensar} min de pensar: ${((leuPorta * c) / 60 / FICHA.pensar).toFixed(0)} vezes, e mais de 3 h`);
  console.log('      quem pensa pela metade:');
  const semPar = provados.length; // viu os provados mas não o par
  const metadeA = E.reduce((n, _, i) => n + rem[i].length, 0);
  console.log(`        · viu que é preciso queimar um, e não fez a conta de cada um: ${E.length} estandartes × as ordens de cada (${rem.map((r) => r.length).join('+')} = ${metadeA} tentativas garantidas) e as ${P.length} ordens do resto: ~${h((5 * P.length) / 2)} h`);
  const doPar = rem[pares[0][0]].length + rem[pares[0][1]].length;
  console.log(`        · achou o par e os provados, e não testou os dois lados do par: ${doPar} tentativas (${rem[pares[0][0]].length} + ${rem[pares[0][1]].length}), ~${((doPar + 1) / 2).toFixed(0)} na média (~${h((doPar + 1) / 2)} h)`);
  check(doPar >= 8 && semPar === 2, 'quem para no meio da última conta ainda tem várias para chutar (e cada uma custa a sala inteira)');
}

// (5) L2 e L3 no código
console.log('  (5) L2 e L3 no código da sala:');
{
  const vt = src.slice(src.indexOf('export const FIRE_VENTO_DURO'), src.indexOf('};', src.indexOf('export const FIRE_VENTO_DURO')));
  check(vt.length > 0 && /DURO_CAP1\.claustro|DC\./.test(vt), 'a sala dura existe (FIRE_VENTO_DURO) e lê os dados do JSON');
  const cl = src.slice(src.indexOf('function claustroExtra'), src.indexOf('// o VENTO do claustro'));
  check(/if \(!duro && gone >= 2/.test(cl), 'com ?duro=1 a Casa não pendura nada de volta quando dois queimam (era a resposta «queimou demais»): queimar é montar');
  check(/accept: \(\) => banners\.every\(\(b, k\) => \(k === queimar \? b\.k >= 1 : b\.k === 0/.test(cl), 'a Casa só aceita a ordem com o ÚNICO estandarte certo queimado (o julgamento é a 6ª ignição, pela regra de ordem com a chave)');
  check(/recomecar\(\) \{\s*banners\.forEach\(\(b\) => b\.restore\(\)\)/.test(cl), 'a recusa pendura os estandartes de volta e apaga os fogaréus (L3)');
}
console.log(fail ? '\nFALHOU' : '\nOK: o Claustro duro tem uma resposta só, nada se acha por sorte e o vento não denuncia o boato certo.');
process.exit(fail ? 1 : 0);
