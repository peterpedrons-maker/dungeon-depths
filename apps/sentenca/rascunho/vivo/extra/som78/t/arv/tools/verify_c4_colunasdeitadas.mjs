// Verifica «COLUNAS DEITADAS» (capítulo 4, s3; SÓ LÍNGUA: a frase da escada; docs/cap4/puzzles.md §3; docs/cap4/planta.md §4). A sala ainda
// não existe: o verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md, `<!-- SALA:c4colunasdeitadas -->`) e, quando a sala for feita, o
// de src/scene/rooms/c4colunasdeitadas.ts (o mesmo bloco colado lá). Prova, sobre o modelo da sala:
//   1. a planta e o lugar: a caixa da planta (16 × 22), as portas, a escada que acaba na pedra e a vista do alto dela sobre a pilha;
//   2. as palavras: toda palavra da frase da escada, dos nomes dos plintos e do boato da parede já foi ensinada (os capítulos 1 a 3, lidos dos
//      verificadores de vocabulário deles); o que é casa (as palavras sem CONFIRMADO) e o que quica (os nomes confirmados e as marcas);
//   3. a sala como jogo: a Casa faz a ordem da escada quando se tenta a porta («Tentar abrir»), inteira ou nada, na ordem da frase (a regra da
//      Lacuna, cap. 2); todas as frases que a Troca pode montar (as trocas só entre palavras da mesma família), a resposta única, o caminho mais
//      curto, e que ninguém fica preso;
//   4. as pistas necessárias e as armadilhas: a pilha (quem está sobre quem), o nome sem a marca (o de K), a irmã confirmada (S, DOIS), o boato
//      (as palavras que faltam), e os hábitos (o objetivo primeiro, a fileira dos plintos, a ordem talhada, a pilha lida do chão, ficar com DOIS);
//   5. a sorte (L1) e o custo de testar com a recusa (L3); a ficha da régua.
// Uso: node tools/verify_c4_colunasdeitadas.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4colunasdeitadas', 'c4colunasdeitadas.ts');
console.log(`(o bloco SALA de ${fonte})`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const FAM = Object.fromEntries(LEX.map((w) => [w.id, w.fam]));
const PT = Object.fromEntries(LEX.map((w) => [w.id, w.pt.split(' ')[0].toUpperCase()]));
const nome = (w) => PT[w] ?? w;
const { X0, X1, Z0, Z1 } = SALA.caixa;
const COL = SALA.colunas;
const CI = Object.fromEntries(COL.map((c, i) => [c.id, i]));

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 16 × 22), o chão a ${SALA.planta.nivel} m, o teto a ${SALA.planta.teto} m`);
{
  const P = plantaSala('3');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.x - SALA.mundo.entrada.x) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6 && Math.abs(SALA.porta.x - sai.x) < 1e-6, `a entrada na parede ${P.ent.lado}, x local ${ent.x} (no patamar, 1 m acima do chão: entra-se a -63), e a saída (a porta) na parede ${P.ext.lado}, x local ${sai.x}`);
  const [px0, pz0, px1, pz1] = SALA.patamar.rect;
  check(ent.x > px0 && ent.x < px1 && pz1 === 0 && SALA.patamar.y === 1, 'a entrada abre no patamar (+1 m), com degraus para o chão');
}
{
  const dentro = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;
  check(COL.every((c) => dentro(...c.plinto)) && dentro(...SALA.boato.p.filter((_, i) => i !== 1)), 'os cinco plintos e o boato da parede ficam dentro da caixa');
  const e = SALA.escada;
  check(e.rect[1] > Z0 && e.rect[2] <= X1 && e.topo.y >= 4 && e.topo.y < SALA.planta.teto - 1.8, `a escada sobe pela parede leste em ${e.degraus} degraus até ${e.topo.y} m e acaba na rocha (o teto a ${SALA.planta.teto} m: em cima do patamar dela, de pé, sobra ${(SALA.planta.teto - e.topo.y).toFixed(1)} m)`);
  // a vista de cima: do patamar do alto da escada se vê a pilha inteira, de cima para baixo (o olho a 4,5 + 1,6 m; a pilha a menos de 13 m e o
  // ângulo para o meio dela maior que 15°: as cruzes dos fustes se leem de cima). Do chão, o olho a 1,6 m, as cruzes ficam de lado
  const [tx0, tz0, tx1, tz1] = e.topo.rect;
  const olho = [(tx0 + tx1) / 2, (tz0 + tz1) / 2];
  const [hx0, hz0, hx1, hz1] = SALA.pilha.rect;
  const meio = [(hx0 + hx1) / 2, (hz0 + hz1) / 2];
  const d = Math.hypot(meio[0] - olho[0], meio[1] - olho[1]);
  const ang = (Math.atan2(e.topo.y + 1.6 - 0.9, d) * 180) / Math.PI;
  check(d < 13 && ang > 15, `do alto da escada a pilha fica a ${d.toFixed(1)} m, ${ang.toFixed(0)}° abaixo do olho: vê-se de cima quem está sobre quem`);
  check(SALA.so_de_cima.length >= 1 && SALA.so_de_cima.every(([a, b]) => COL[CI[a]].sobre.includes(b)), `a cruz ${SALA.so_de_cima.map(([a, b]) => `${a} sobre ${b}`).join(', ')} fica no meio da pilha, embaixo de outro fuste: do chão não se lê (o cenógrafo confere no jogo)`);
  check(COL.filter((c) => c.na_porta).length === 1 && SALA.porta.unica, 'um fuste só atravessa a porta (K), e a porta de saída é a única PORTA da sala (a entrada é um arco)');
  check(COL.filter((c) => c.escora).length === 1, 'um fuste escora a escada (S): erguido, o lance alto cai, e com ele a frase');
}

// ══ 2. AS PALAVRAS ══
console.log('\n2. As palavras');
{
  // as listas de ensino dos capítulos 1 a 3 (lidas dos verificadores, sem copiar): o que já foi visto por um canal forte
  const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
  const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
  const lista = (arq, nomeL, extra = {}) => {
    const src = readFileSync(new URL(arq, import.meta.url), 'utf8');
    const a = src.indexOf(`const ${nomeL} = [`);
    const b = src.indexOf('\n];', a);
    return new Function('m', ...Object.keys(extra), `return ${src.slice(a + `const ${nomeL} = `.length, b + 2)};`)(m, ...Object.values(extra));
  };
  const NUM = (...n) => n.map((x) => `n${x}`);
  const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3')];
  const fortes = new Set();
  for (const s of salas) for (const x of s.mostra) if (FORTES.has(x.canal)) fortes.add(x.w);
  const todas = [...new Set([...SALA.frase.palavras, ...SALA.boato.palavras, ...COL.map((c) => c.rotulo), 'conf'])];
  const falta = todas.filter((w) => !fortes.has(w));
  check(falta.length === 0, `todas as ${todas.length} palavras da sala já foram ensinadas por um canal forte nos capítulos 1 a 3: ${todas.map(nome).join(', ')}${falta.length ? ` (FALTA: ${falta.join(', ')})` : ''}`);
  check(!todas.includes('lancar') && !todas.includes('alguem') && !todas.includes('voce'), 'nenhuma palavra do final secreto (LANÇAR) nem os seres da s9 (VOCÊ, ALGUÉM): a troca de seres fica para a pedra de origem');
  const exige = [...new Set(SALA.frase.palavras.concat(COL.map((c) => c.rotulo), ['conf']).filter((w) => FAM[w] !== 'ligacao' || w === 'e'))];
  note(`exigidas (a frase da escada, os nomes dos plintos e a marca deles): ${exige.map(nome).join(', ')}; do boato só se lê (os números dele são as peças que faltam)`);
}
// o que é casa: as palavras de frase sem CONFIRMADO (a da escada, o boato) e o nome sem a marca (K). Quicam: os nomes confirmados e as marcas
const casas = [];
SALA.frase.palavras.forEach((w, i) => casas.push({ id: `f${i}`, w, fam: FAM[w], onde: 'escada' }));
SALA.boato.palavras.forEach((w, i) => FAM[w] !== 'marca' && casas.push({ id: `b${i}`, w, fam: FAM[w], onde: 'boato' }));
COL.forEach((c) => !c.confirmado && casas.push({ id: `r${c.id}`, w: c.rotulo, fam: FAM[c.rotulo], onde: 'plinto' }));
{
  const quicam = COL.filter((c) => c.confirmado).map((c) => `${c.id} (${nome(c.rotulo)} CONFIRMADO)`);
  check(casas.filter((c) => c.onde === 'plinto').length === 1 && quicam.length === 4, `${casas.length} casas de palavra (15 na escada, ${casas.filter((c) => c.onde === 'boato').length} no boato, 1 plinto: o de K, sem a marca); quicam os nomes confirmados: ${quicam.join(', ')}`);
  const porFam = {};
  for (const c of casas) (porFam[c.fam] ??= []).push(c.w);
  note(`por família: ${Object.entries(porFam).map(([f, ws]) => `${f} ${ws.length} (${[...new Set(ws)].map(nome).join(' ')})`).join(' · ')}`);
  check(!porFam.ser || porFam.ser.length === 1, 'o único ser (EU, no boato) não tem com quem trocar: quica sempre');
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo («Tentar abrir» a porta: a Casa faz a ordem da escada, inteira ou nada)');
// as posições da frase da escada: v1 c1 n1 e c2 n2 e c3 n3 e c4 n4 e v2 c5 (a forma «PEGAR PEDRA ▢ E PEDRA ▢ …», da Lacuna, e «E ABRIR PORTA»)
const F = SALA.frase.palavras;
const POS = { v: [], c: [], n: [] };
F.forEach((w, i) => FAM[w] === 'verbo' ? POS.v.push(i) : FAM[w] === 'coisa' ? POS.c.push(i) : FAM[w] === 'numero' ? POS.n.push(i) : null);
check(POS.v.length === 2 && POS.c.length === 5 && POS.n.length === 4 && POS.v[0] === 0 && POS.v[1] === 13, 'a frase tem 2 verbos (o 1º e o 14º degrau), 5 coisas e 4 números: «▢ ▢ ▢ E ▢ ▢ E ▢ ▢ E ▢ ▢ E ▢ ▢»');
const K = CI[COL.find((c) => c.na_porta).id];
const S = CI[COL.find((c) => c.escora).id];
// a Casa faz a ordem: devolve null (feita: a porta abre) ou o motivo da recusa. `rot` = o nome de cada coluna agora; `o` = os modelos errados
function julga(v, c, n, rot, o = {}) {
  if (v[0] !== 'pegar') return v[0] === 'abrir' ? 'ABRIR PEDRA: pedra não se abre' : `${nome(v[0])}: nada se ergue`;
  const deitada = COL.map(() => true);
  for (let k = 0; k < 4; k++) {
    if (c[k] !== 'pedra') return `${nome(c[k])} ${nome(n[k])}: não há`;
    const cand = COL.map((_, i) => i).filter((i) => deitada[i] && rot[i] === n[k]);
    if (cand.length !== 1) return `PEDRA ${nome(n[k])}: ${cand.length ? 'nomeia ' + cand.length : 'não nomeia nenhuma'}`;
    const i = cand[0];
    if (!o.semPilha && COL.some((x, j) => deitada[j] && x.sobre.includes(COL[i].id))) return `PEDRA ${nome(n[k])}: ${COL[i].id} está embaixo de outra`;
    if (i === S) return 'a escada desaba';
    deitada[i] = false;
  }
  if (v[1] !== 'abrir' || c[4] !== 'porta') return `${nome(v[1])} ${nome(c[4])}: a porta não abre`;
  if (deitada[K]) return 'K atravessa a porta';
  return null;
}
// as peças que a Troca mexe, por família: os números (4 da escada, o plinto de K, 3 do boato), as coisas (5 + 3), os verbos (2 + 1)
const nCasas = casas.filter((c) => c.fam === 'numero');
const cCasas = casas.filter((c) => c.fam === 'coisa');
const vCasas = casas.filter((c) => c.fam === 'verbo');
// os arranjos distintos de um multiconjunto (as palavras iguais são iguais)
function arranjos(ws) {
  const out = [];
  const cont = new Map();
  ws.forEach((w) => cont.set(w, (cont.get(w) ?? 0) + 1));
  const ks = [...cont.keys()];
  const acc = [];
  const rec = () => {
    if (acc.length === ws.length) return out.push(acc.slice());
    for (const k of ks) if (cont.get(k) > 0) {
      cont.set(k, cont.get(k) - 1);
      acc.push(k);
      rec();
      acc.pop();
      cont.set(k, cont.get(k) + 1);
    }
  };
  rec();
  return out;
}
const AN = arranjos(nCasas.map((c) => c.w));
const AC = arranjos(cCasas.map((c) => c.w));
const AV = arranjos(vCasas.map((c) => c.w));
const iN = (id) => nCasas.findIndex((c) => c.id === id);
const nEsc = POS.n.map((p) => iN(`f${p}`));
const nK = iN(`r${COL[K].id}`);
const cEsc = POS.c.map((p) => cCasas.findIndex((c) => c.id === `f${p}`));
const vEsc = POS.v.map((p) => vCasas.findIndex((c) => c.id === `f${p}`));
// o que a Casa lê: os 4 números e as 5 coisas da escada, os 2 verbos e o nome de K (o boato não é ordem)
const lidosN = new Map();
for (const a of AN) lidosN.set([...nEsc.map((i) => a[i]), a[nK]].join(','), a);
const lidosC = new Set(AC.map((a) => cEsc.map((i) => a[i]).join(',')));
const lidosV = new Set(AV.map((a) => vEsc.map((i) => a[i]).join(',')));
const rot0 = COL.map((c) => c.rotulo);
const rotCom = (k) => rot0.map((r, i) => (i === K ? k : r));
function aceitos(o = {}, NN = lidosN) {
  const out = [];
  for (const kn of NN.keys()) for (const kc of lidosC) for (const kv of lidosV) {
    const ns = kn.split(',');
    if (!julga(kv.split(','), kc.split(','), ns.slice(0, 4), o.rot ? o.rot(ns[4]) : rotCom(ns[4]), o)) out.push([kv, kc, kn]);
  }
  return out;
}
const N = lidosN.size * lidosC.size * lidosV.size;
const ok = aceitos();
check(ok.length === 1, `das ${N.toLocaleString('pt-BR')} frases que a Troca monta (${lidosN.size} jeitos dos números e do nome de K × ${lidosC.size} das coisas × ${lidosV.size} dos verbos), a Casa faz uma só: ${ok.map(([v, c, n]) => {
  const ns = n.split(',');
  return `«${nome(v.split(',')[0])} PEDRA ${ns.slice(0, 4).map(nome).join(' E PEDRA ')} E ${nome(v.split(',')[1])} ${nome(c.split(',')[4])}» com o plinto de K dizendo ${nome(ns[4])}`;
}).join('; ')}`);
const RESP = ok[0][2].split(',');
{
  // a ordem dela é a da pilha, de cima para baixo (só há uma: cada fuste tem um só em cima)
  const ordem = [];
  const deit = new Set(COL.map((c) => c.id).filter((id) => id !== COL[S].id));
  while (deit.size) {
    const livres = [...deit].filter((id) => ![...deit].some((j) => COL[CI[j]].sobre.includes(id)));
    if (livres.length !== 1) break;
    ordem.push(livres[0]);
    deit.delete(livres[0]);
  }
  check(ordem.length === 4 && ordem.join('') === RESP.slice(0, 4).map((r, k) => COL.find((c) => (c.id === 'K' ? RESP[4] : c.rotulo) === r && c.id !== COL[S].id)?.id).join(''), `a ordem é a da pilha, de cima para baixo: ${ordem.join(', ')} (uma só: a pilha é uma fila, cada fuste tem um só em cima)`);
  check(RESP[4] !== rot0[K] && RESP[4] === RESP[3], `K tem de mudar de nome: ${nome(rot0[K])} → ${nome(RESP[4])} (a última palavra da escada e o plinto dele dizem o mesmo)`);
}
// o caminho mais curto: as trocas de números (as coisas e os verbos já estão certos no começo), do arranjo de hoje a um que a Casa aceita
const N0 = nCasas.map((c) => c.w);
const keyN = (a) => a.join(',');
const alvoN = (a) => nEsc.every((i, k) => a[i] === RESP[k]) && a[nK] === RESP[4];
let minTrocas = -1;
let caminho = null;
{
  const dist = new Map([[keyN(N0), 0]]);
  const prev = new Map();
  const q = [N0];
  for (let h = 0; h < q.length; h++) {
    const a = q[h];
    if (alvoN(a)) {
      minTrocas = dist.get(keyN(a));
      caminho = [];
      for (let k = keyN(a); prev.has(k); k = prev.get(k)[0]) caminho.unshift(prev.get(k)[1]);
      break;
    }
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      if (a[i] === a[j]) continue;
      const b = a.slice();
      [b[i], b[j]] = [b[j], b[i]];
      const k = keyN(b);
      if (dist.has(k)) continue;
      dist.set(k, dist.get(keyN(a)) + 1);
      prev.set(k, [keyN(a), `${nCasas[i].onde === 'escada' ? 'degrau' : nCasas[i].onde} ${nome(a[i])} ↔ ${nCasas[j].onde === 'escada' ? 'degrau' : nCasas[j].onde} ${nome(a[j])}`]);
      q.push(b);
    }
  }
  check(minTrocas > 0, `o caminho mais curto: ${minTrocas} trocas (${2 * minTrocas} toques) e «Tentar abrir»: ${caminho.join(' · ')}`);
  check(caminho.some((t) => /^degrau .* ↔ degrau /.test(t)), 'nele, palavras da própria escada trocam de lugar entre si (a «troca de duas palavras de uma frase talhada» da planta)');
}
{
  // ninguém fica preso: do começo se alcança todo arranjo dos números (e, como toda troca se desfaz com ela mesma, de todo arranjo se volta a
  // qualquer outro); a recusa volta ao começo. Sala de uma peça só: todas as casas se tocam (pela lousa-painel) do chão, da escada ou do patamar
  const vis = new Set([keyN(N0)]);
  const q = [N0];
  for (let h = 0; h < q.length; h++) for (let i = 0; i < q[h].length; i++) for (let j = i + 1; j < q[h].length; j++) {
    const b = q[h].slice();
    [b[i], b[j]] = [b[j], b[i]];
    if (!vis.has(keyN(b))) {
      vis.add(keyN(b));
      q.push(b);
    }
  }
  check(vis.size === AN.length, `ninguém fica preso: do começo se alcançam os ${AN.length.toLocaleString('pt-BR')} arranjos dos números (toda troca se desfaz com ela mesma), e a recusa volta ao começo`);
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
const tenta = (ns, k = RESP[4]) => julga(['pegar', 'abrir'], ['pedra', 'pedra', 'pedra', 'pedra', 'porta'], ns, rotCom(k));
const nomeDe = (id) => (id === COL[K].id ? RESP[4] : COL[CI[id]].rotulo);
{
  // (a) o objetivo primeiro: K logo de cara
  const r = tenta([RESP[4], ...RESP.slice(0, 3)]);
  check(!!r, `o objetivo primeiro (K, o fuste da porta, na 1ª casa): ${r}`);
  // (b) a fileira dos plintos, do sul para o norte e do norte para o sul
  const fila = COL.filter((c) => !c.escora).sort((a, b) => b.plinto[1] - a.plinto[1]).map((c) => c.id);
  const r1 = tenta(fila.map(nomeDe));
  const r2 = tenta([...fila].reverse().map(nomeDe));
  check(!!r1 && !!r2, `a ordem da fileira dos plintos (${fila.join(', ')}: ${r1}; ao contrário: ${r2})`);
  // (c) a ordem que já está talhada, só trocando o nome de K
  const r3 = tenta(POS.n.map((p) => F[p]));
  check(!!r3, `a ordem talhada na escada (${POS.n.map((p) => nome(F[p])).join(', ')}): ${r3}`);
  // (d) a pilha lida do chão: a cruz escondida lida ao contrário (T sobre U, em vez de U sobre T): as ordens que isso daria
  const [a, b] = SALA.so_de_cima[0];
  const errada = COL.map((c) => ({ ...c, sobre: c.id === a ? c.sobre.filter((x) => x !== b) : c.id === b ? [...c.sobre, a] : c.sobre }));
  const ordens = [];
  const rec = (deit, acc) => {
    if (!deit.size) return ordens.push(acc);
    for (const id of deit) if (![...deit].some((j) => errada[CI[j]].sobre.includes(id))) rec(new Set([...deit].filter((x) => x !== id)), [...acc, id]);
  };
  rec(new Set(COL.filter((c) => !c.escora).map((c) => c.id)), []);
  const rs = ordens.map((o) => tenta(o.map(nomeDe)));
  check(ordens.length >= 1 && rs.every(Boolean), `a pilha lida do chão com a cruz escondida ao contrário (${b} sobre ${a}): ${ordens.map((o) => o.join('')).join(', ')}; todas recusadas (${[...new Set(rs)].join('; ')})`);
  // do chão, quem não vê a cruz escondida fica com as ordens que as duas leituras permitem
  const doChao = [];
  const rec2 = (deit, acc) => {
    if (!deit.size) return doChao.push(acc);
    for (const id of deit) if (![...deit].some((j) => COL[CI[j]].sobre.includes(id) && !(j === a && id === b))) rec2(new Set([...deit].filter((x) => x !== id)), [...acc, id]);
  };
  rec2(new Set(COL.filter((c) => !c.escora).map((c) => c.id)), []);
  globalThis.DO_CHAO = doChao.length;
  note(`(do chão, sem a cruz escondida, ${doChao.length} ordens cabem no que se vê; uma é a certa: o alto da escada é a pista)`);
  // (e) ficar com DOIS em K (a irmã S, confirmada, também é DOIS): nenhuma frase serve
  const comDois = aceitos({}, new Map([...lidosN].filter(([k]) => k.split(',')[4] === rot0[K])));
  check(comDois.length === 0, `sem mudar o nome de K (${nome(rot0[K])}, o mesmo de S): nenhuma frase a Casa faz (PEDRA ${nome(rot0[K])} nomeia duas, e S não troca: quica)`);
  // (f) erguer S (a escada): a frase que inclui o nome dela, depois de K renomeado
  const r6 = tenta([RESP[0], RESP[1], RESP[2], COL[S].rotulo]);
  check(!!r6, `chamar a irmã da escada (S, ${nome(COL[S].rotulo)}) no lugar de K: ${r6}`);
  // (g) as famílias: CONTAR (do boato) no lugar de PEGAR; SINO no lugar de PEDRA; ABRIR e PEGAR trocados
  const r7 = julga(['contar', 'abrir'], ['pedra', 'pedra', 'pedra', 'pedra', 'porta'], RESP.slice(0, 4), rotCom(RESP[4]));
  const r8 = julga(['abrir', 'pegar'], ['pedra', 'pedra', 'pedra', 'pedra', 'porta'], RESP.slice(0, 4), rotCom(RESP[4]));
  check(!!r7 && !!r8, `os verbos trocados (CONTAR no 1º degrau: ${r7}; ABRIR e PEGAR invertidos: ${r8})`);
}
{
  // as pistas necessárias: sem cada uma, a resposta deixa de ser uma (ou deixa de existir)
  const semPilha = aceitos({ semPilha: true });
  check(semPilha.length > 1, `sem a pilha (se a Casa erguesse o de baixo com outro em cima), ${semPilha.length} frases serviriam: quem está sobre quem é o que decide a ordem`);
  // sem a irmã confirmada: se S tivesse outro nome (ZERO, que não está em nenhuma casa da sala), K ficaria com DOIS e a ideia do nome não existiria
  const semIrma = aceitos({ rot: (k) => rot0.map((r, i) => (i === K ? k : i === S ? 'n0' : r)) });
  check(semIrma.some(([, , n]) => n.split(',')[4] === rot0[K]), `sem a irmã (se S não se chamasse ${nome(rot0[K])}), ${semIrma.length} frases serviriam, algumas sem mexer no nome de K: é a irmã confirmada que obriga a trocar o nome`);
  // sem o boato: só as palavras da escada e o plinto de K
  const soEsc = nCasas.filter((c) => c.onde !== 'boato').map((c) => c.w);
  const temResp = (() => {
    const pool = soEsc.slice();
    for (const r of [...RESP.slice(0, 4), RESP[4]]) {
      const i = pool.indexOf(r);
      if (i < 0) return false;
      pool.splice(i, 1);
    }
    return true;
  })();
  check(!temResp, `sem o boato da parede (a escada e o plinto de K têm só ${soEsc.map(nome).join(', ')}), não há a resposta: o QUATRO e o 2º ${nome(RESP[4])} vêm dele (lá eles são quantidade, «${nome(RESP[4])} PEDRA»; na escada viram nome, «PEDRA ${nome(RESP[4])}»)`);
  // o único nome livre para K: o que não está em plinto nenhum e tem duas cópias nas casas
  const livres = [...new Set(N0)].filter((w) => !rot0.some((r, i) => i !== K && r === w));
  const comDuas = livres.filter((w) => N0.filter((x) => x === w).length >= 2);
  check(comDuas.length === 1 && comDuas[0] === RESP[4], `os nomes que nenhum outro plinto usa: ${livres.map(nome).join(' e ')}; só ${comDuas.map(nome).join('')} tem duas cópias (uma para o plinto, uma para a escada): o ZERO, sozinho, não dá`);
  // se o nome de K fosse confirmado: nenhuma resposta
  check(aceitos({}, new Map([...lidosN].filter(([k]) => k.split(',')[4] === rot0[K]))).length === 0, 'se o plinto de K também tivesse a marca, não haveria saída: o nome sem a marca é o caminho');
}

// ══ 5. A SORTE E O CUSTO (L1, L3) ══
console.log('\n5. A sorte e o custo de testar');
const T_PENSAR = SALA.custo.pensar * 60;
// a montagem: cada troca, dois toques e uma andada (a escada, a fileira dos plintos e a parede do boato ficam a ~8 m uma da outra); o julgamento e
// o escuro da recusa. Cada tentativa errada volta tudo ao começo (L3): a seguinte se monta de novo
const cTroca = 2 * SALA.custo.toque + SALA.custo.andar;
const c = minTrocas * cTroca + SALA.custo.tentar + SALA.custo.recusa;
const p1 = 1 / N;
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
check(p1 <= 1 / 1000, `p1 = 1 em ${N.toLocaleString('pt-BR')} (as frases que a Casa julga); a montagem inteira ~${c} s (${minTrocas} trocas, o julgamento e o escuro)`);
const Tacaso = N * c;
// o testador ideal que não lê: guarda o desenho talhado (os verbos e as coisas, que já estão certos no começo) e só permuta os números, sem repetir
const Tideal = (lidosN.size / 2) * c;
note(`T acaso (sorteando, cada tentativa remontada): ~${min(Tacaso)}; T ideal (o testador que não lê, mexe só nos números, sem repetir): ~${min(Tideal)} (${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar, ~${SALA.custo.pensar} min)`);
check(Tideal >= 5 * T_PENSAR, `o testador ideal custa ${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar (a faixa 3 pede 5)`);
{
  // quem pensa pela metade: o que sobra para chutar se falta uma das ideias
  const ordens = 24; // as ordens dos quatro, sem saber da pilha
  note(`quem pensa pela metade: (a) sabe a regra da Casa e o nome, não sobe a escada para olhar a pilha: as ${globalThis.DO_CHAO} ordens que a vista do chão deixa, 1 chance em ${globalThis.DO_CHAO}, ~${Math.round(((globalThis.DO_CHAO / 2) * c) / 60)} min (o elo mais fraco); (b) não sabe da pilha nenhuma: ${ordens} ordens, ~${min((ordens / 2) * c)}; (c) lê a pilha e não vê o nome de K (DOIS é de duas): preso, nenhuma frase serve (o QUATRO e o CINCO do boato estão ali, mas ele não sabe para quê); (d) vê o nome e não vê que o número do boato vira nome na escada: preso do mesmo jeito`);
}
{
  const F3 = Tideal >= 5 * T_PENSAR && p1 <= 1 / 1000 ? 3 : 2;
  const nota = 3 + 2 + 1 + 2 + F3;
  console.log('\n6. A régua');
  check(F3 === 3, `F = ${F3}`);
  note(`Ficha: sala de puzzle (só língua) · I 3 (cai «o nome é da coisa» (a s2: o nome talhado na pedra ia com ela): o nome talhado no PLINTO é uma palavra da arquitetura e se troca; e cai «o número do boato é quantidade»: levado para depois de PEDRA, vira nome) · O 2 ((a) o papel: não, a ordem depende da pilha e do nome; (b) as peças como parecem: não, o fuste da porta é o último, e o número que falta está numa frase que não manda nada; (c) a regra escrita: não; (d) «qual combinação?»: em parte, uma ordem e um nome) · M 1 (uma mecânica, a Troca nas palavras, e a ordem que a Casa cumpre) · Inf 2 (a pilha só se lê de cima, do alto da escada; o nome sem a marca se nota olhando os cinco plintos) · F ${F3} · nota ${nota} → faixa ${nota >= 10 ? 3 : 2}`);
}
note('O contrato (para quem montar a sala): as casas de palavra (a escada, o boato e o plinto de K); o julgamento é «Tentar abrir» a porta (olhando para ela): a Casa faz a ordem da escada inteira ou nada; aceita, os fustes sobem pelas correntes na ordem da frase e a porta abre; recusada, ctx.recusa(): o escuro, as palavras voltam ao começo, a marca some; nada sobe antes do sim (L2).');
console.log(fail ? '\nFALHOU' : `\nOK: Colunas Deitadas: a escada manda a Casa erguer os fustes na ordem da pilha (de cima para baixo, lida do alto da escada) e abrir a porta; o fuste da porta tem o nome da irmã confirmada (DOIS), e o nome dele, sem a marca, se troca pelo ${nome(RESP[4])} do boato, que na escada vira nome. Resposta única entre ${N.toLocaleString('pt-BR')}; ninguém fica preso.`);
process.exit(fail ? 1 : 0);
