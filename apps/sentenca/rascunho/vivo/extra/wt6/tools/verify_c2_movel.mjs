// Verifica «O Móbile» (capítulo 2, sala 14; no jogo com ?cap2=1, src/scene/rooms/c2movel.ts e o motor src/scene/pesoMovel.ts). SUBIDA em 07/12
// pela régua nova (docs/DIFICULDADE.md §11.2, item 9: o número do funil livre, de 0 a 5, e um 2º funil no Q; DESIGN.md §176; a 1ª versão: §141).
// Uso: node tools/verify_c2_movel.mjs
// Este verificador LÊ a sala (o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2movel.ts) e USA o mesmo leitor de giz do jogo
// (src/scene/gizLer.js) e o léxico (src/story/lexicon.json).
// Fogo + Peso + giz. Uma balança pendurada noutra (um móbile): a viga de CIMA pende do teto; na ponta da esquerda pende a viga de BAIXO (os pratos
// P e Q), na da direita o prato R. Uma viga sente numa ponta TUDO o que pende dela: nivelado quando P = Q e P + Q = R. Pedras GRANDE = 2,
// PEQUENO = 1, o dado de Peso = 2 (pesoFisica.ts); vigas, pratos, correntes, ferro e frases não contam (a Casa pesa pedras e o dado).
// Uma corda de CIMA pende da trave (do prédio): queimada, a pedra cai DENTRO do prato (+). Uma de BAIXO pende do braço de ferro do prato: ela JÁ
// pesa nele; queimada, a pedra cai no chão (-). DOIS FUNIS, cada um com a sua frase «COLOCAR ▢ PEQUENO CONFIRMADO» (o giz escreve o número na
// casa, o Fogo acende, a Casa faz: N pequenos descem pela calha; o número ANTES da coisa é quantidade):
//  - o do PEDESTAL (de pedra, no chão, à direita do R; a frase na estela): três pequenos, que caem no R;
//  - o PENDURADO no Q (um poste de ferro sai do canto de trás da bandeja do Q; a frase na laje em cima da trave): cinco pequenos, que caem no R.
//    O que pende do prato já pesa: os cinco pequenos estão no Q desde o começo, e COLOCAR deste funil os TIRA do Q e os PÕE no R.
// O dado de Peso parado num prato manda pesar (o julgamento: errado, a recusa, o escuro e tudo volta; L2, só sim ou não).
import { readFileSync } from 'node:fs';
import { lerGlifo } from '../src/scene/gizLer.js';

const src = readFileSync(new URL('../src/scene/rooms/c2movel.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2movel.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const G = Object.fromEntries(LEX.map((w) => [w.id, w]));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', grande: 'GRANDE', pequeno: 'PEQUENO', todos: 'TODOS', mais: 'MAIS', menos: 'MENOS', colocar: 'COLOCAR', conf: 'CONFIRMADO', igual: 'IGUAL' };
const nm = (w) => (w === null ? '(nada)' : NOME[w] ?? w.toUpperCase());
const fmtT = (s) => (s >= 3600 ? `${(s / 3600).toFixed(1).replace('.', ',')} h` : `${(s / 60).toFixed(1).replace('.', ',')} min`);

// ══ A LÓGICA ══
const TAM = SALA.tam;
const PR = SALA.pratos;
const DADO = SALA.dado;
const PANS = ['P', 'Q', 'R'];
const peso = (t) => TAM[t].peso;
const fixas = (p) => PR[p].fixas.reduce((s, [t]) => s + peso(t), 0);
const CORDAS = [];
for (const p of PANS) {
  if (PR[p].cima) CORDAS.push({ id: `${p}:cima`, p, v: peso(PR[p].cima[0]), baixo: false });
  if (PR[p].baixo) CORDAS.push({ id: `${p}:baixo`, p, v: peso(PR[p].baixo[0]), baixo: true });
}
const NR = PR.R.funil[0]; // o funil do pedestal (cai no R)
const NQ = PR.Q.pende[0]; // o funil pendurado no Q (cai no R)
const PARA = SALA.funilQ.para;
console.log('A sala (lida de rooms/c2movel.ts)');
const raiz = SALA.movel.raiz;
check(raiz.l.l.prato === 'P' && raiz.l.r.prato === 'Q' && raiz.r.prato === 'R' && raiz.braco > 0 && raiz.l.braco > 0, 'o móbile: a viga de cima pende do teto; na ponta da esquerda, a viga de baixo com P e Q; na da direita, o prato R');
check(TAM.P.peso === 1 && TAM.G.peso === 2 && DADO === 2, 'as massas do motor (pesoFisica.ts): PEQUENO 1, GRANDE 2, o dado de Peso 2');
for (const p of PANS) console.log(`  ${p}: presas ${PR[p].fixas.map(([t]) => (t === 'G' ? 'GRANDE' : 'PEQUENO')).join(' + ') || 'nada'} (${fixas(p)}); cordas: ${CORDAS.filter((c) => c.p === p).map((c) => `${c.baixo ? 'EMBAIXO' : 'em cima'} um ${c.v === 2 ? 'GRANDE' : 'PEQUENO'}`).join(', ')}`);
console.log(`  o funil do pedestal: ${NR} PEQUENOS (caem no R) · o funil pendurado no Q: ${NQ} PEQUENOS (caem no ${PARA})`);
check(SALA.frase.partes.map((p) => p.join(' ')).join(' ▢ ') === 'colocar ▢ pequeno conf' && SALA.fraseQ.partes.map((p) => p.join(' ')).join(' ▢ ') === 'colocar ▢ pequeno conf', 'as duas ordens: «COLOCAR ▢ PEQUENO CONFIRMADO» (a da estela manda no funil do pedestal; a da laje da trave, no pendurado)');
check(SALA.porta.frase.join(' ') === 'igual todos conf', 'a porta: «IGUAL TODOS CONFIRMADO» (acende sozinha quando as duas vigas assentam no meio: não se exige)');
check(NQ === 5 && PARA === 'R', `o número do funil pendurado é livre de 0 a 5 (cinco pequenos; a casa aceita UM a CINCO e TODOS; acender de novo põe mais)`);

// O MODELO. `m` = as cordas queimadas (bits na ordem de CORDAS), x = quantos caíram do pedestal, y = quantos caíram do pendurado, d = o prato do
// dado. As variantes são as leituras erradas: `semPende` (o funil pendurado fica fora da conta, como o do pedestal), `semBaixo` (as pedras de
// baixo não pesam: estão fora do prato), `soTira` (o que cai do pendurado sai do Q e não pesa no R), `soPoe` (pesa no R, mas o funil não pesava no Q)
function pesa(m, x, y, d, o = {}) {
  const W = { P: fixas('P'), Q: fixas('Q'), R: fixas('R') };
  CORDAS.forEach((c, k) => {
    const q = (m >> k) & 1;
    if (c.baixo) {
      if (!q && !(o.semBaixo === true || o.semBaixo === c.id)) W[c.p] += c.v;
    } else if (q) W[c.p] += c.v;
  });
  if (!o.semPende && !o.soPoe) W.Q += NQ - y;
  if (!o.soTira) W[PARA] += y;
  W.R += x;
  W[d] += DADO;
  return W;
}
const nivela = (W) => W.P === W.Q && W.R === W.P + W.Q;
function tentativas(o = {}) {
  const out = [];
  for (let m = 0; m < 1 << CORDAS.length; m++)
    for (let x = 0; x <= NR; x++)
      for (let y = 0; y <= NQ; y++)
        for (const d of PANS) {
          const W = pesa(m, x, y, d, o);
          out.push({ m, queima: CORDAS.filter((_, k) => (m >> k) & 1).map((c) => c.id), x, y, d, W, ok: nivela(W) });
        }
  return out;
}
const TODAS = tentativas();
const N = TODAS.length;
const sols = TODAS.filter((t) => t.ok);
const fmt = (s) => `queimar [${s.queima.join(', ') || 'nada'}], COLOCAR ${s.x} na estela e ${s.y} na trave, o dado no ${s.d} → P ${s.W.P}, Q ${s.W.Q}, R ${s.W.R}`;
console.log('\nA resposta');
check(sols.length === 1, `uma resposta só entre ${N} tentativas (${1 << CORDAS.length} jeitos de queimar as ${CORDAS.length} cordas × ${NR + 1} × ${NQ + 1} quantidades × 3 pratos): ${sols.map(fmt).join(' | ')}`);
const S0 = sols[0];
const SOL = SALA.solucao;
check(!!S0 && [...S0.queima].sort().join() === [...SOL.queima].sort().join() && S0.x === SOL.n && S0.y === SOL.nQ && S0.d === SOL.dado, `é a do bloco SALA: queimar ${SOL.queima.join(', ')}; ${nm('n' + SOL.nQ)} na laje da trave e ${nm('n' + SOL.n)} na estela; o dado no ${SOL.dado}`);
{
  // a dedução, passo a passo (o que o jogador pensa), conferida no modelo
  const W0 = pesa(0, 0, 0, 'R');
  W0.R -= DADO;
  console.log(`  no começo: P ${W0.P}, Q ${W0.Q} (as duas GRANDES, a de baixo e os ${NQ} pequenos do funil pendurado), R ${W0.R} (a de baixo)`);
  const pMax = W0.P + peso(PR.P.cima[0]) + DADO;
  const qMin = fixas('Q');
  check(pMax === 5 && qMin === 4, `o P chega no máximo a ${pMax} (a corda de cima e o dado) e o Q desce no mínimo a ${qMin} (sem a de baixo e com o funil vazio): P = Q só com P = 5, a corda do P queimada e o DADO NO P`);
  check(TODAS.filter((t) => t.ok).every((t) => t.d === 'P'), 'por isso o dado vai no prato mais LEVE da sala, e não no R');
}

console.log('\nCada peça é necessária');
check(!TODAS.some((t) => t.ok && t.x === 0), 'sem COLOCAR no funil do pedestal, nenhuma resposta');
check(!TODAS.some((t) => t.ok && t.y === 0), 'sem COLOCAR no funil pendurado, nenhuma resposta');
check(!TODAS.some((t) => t.ok && !t.queima.length), 'sem o Fogo nas cordas, nenhuma resposta');
check(S0 && S0.queima.includes('Q:baixo') && !S0.queima.includes('R:baixo'), 'uma pedra de baixo SAI (a do Q) e a outra FICA (a do R): nem «queimar o que pende» nem «deixar o que pende» é regra');
check(S0 && S0.queima.includes('R:cima') && !S0.queima.includes('Q:cima'), 'uma corda de cima SE QUEIMA (a do R, e a do P) e a outra FICA (a do Q): nem «queimar tudo» nem «queimar só um lado»');
check(S0 && S0.x > 0 && S0.x < NR && S0.y > 0 && S0.y < NQ, `nenhum número é «tudo o que o funil tem» (${NR} e ${NQ}) nem UM: é preciso contar`);
for (const d of PANS) console.log(`  com o dado no ${d}: ${TODAS.filter((t) => t.ok && t.d === d).length} resposta(s)`);

console.log('\nAs leituras erradas fecham (a suposição que cai; o hábito)');
const contar = (o) => TODAS.map((t) => ({ ...t, W: pesa(t.m, t.x, t.y, t.d, o) })).filter((t) => nivela(t.W));
const LEITURAS = {};
{
  const a = contar({ semPende: true });
  LEITURAS.semPende = a;
  check(a.length === 0, `quem conta o funil pendurado como o do pedestal (fora do Q: COLOCAR só põe no R) não acha resposta nenhuma (${a.length}): o P só tem números ÍMPARES (1, 3, 5) e o Q, na conta dele, só PARES. A contradição o manda olhar o funil de novo`);
  const b = contar({ semBaixo: true });
  LEITURAS.semBaixo = b;
  check(b.length === 0, `quem esquece as duas pedras de baixo (elas não estão DENTRO do prato) não acha resposta (${b.length})`);
  for (const id of CORDAS.filter((c) => c.baixo).map((c) => c.id)) {
    const c = contar({ semBaixo: id });
    LEITURAS[id] = c;
    const sai = SOL.queima.includes(id);
    // (a que SAI: na conta de quem a esquece, queimá-la não muda nada, e a resposta certa aparece junto com a mesma sem queimar. Ele não a queima,
    // porque não serve para nada na conta dele, e a Casa recusa; e quem já viu que o funil do Q pesa no Q, pelo mesmo motivo vê a pedra de
    // baixo do Q. Fica como elo, abaixo)
    check(sai ? c.length === 2 && c.filter((t) => t.ok).length === 1 && c.some((t) => !t.queima.includes(id) && !t.ok) : c.every((t) => !t.ok), `quem esquece só a de baixo do ${id[0]} (a que ${sai ? 'SAI' : 'FICA'}): ${c.length} resposta(s) na conta dele, ${c.filter((t) => t.ok).length} certa(s)${sai ? ' (a mesma com e sem queimá-la: na conta dele ela não serve para nada, e sem queimar a Casa recusa)' : ''}`);
  }
  const c = contar({ soTira: true });
  LEITURAS.soTira = c;
  check(c.every((t) => !t.ok), `quem acha que o que cai do pendurado SAI do Q e não pesa no R: ${c.length} resposta(s) na conta dele, nenhuma certa`);
  const e = contar({ soPoe: true });
  LEITURAS.soPoe = e;
  check(e.length === 0, `quem acha que o pendurado PÕE no R mas não pesava no Q (= o funil fora da conta): ${e.length}`);
  const iguais = TODAS.filter((t) => t.W.P === t.W.Q && t.W.Q === t.W.R);
  check(iguais.every((t) => !t.ok), `«IGUAL TODOS» lido como «os três pratos iguais» (P = Q = R): ${iguais.length} jeito(s), nenhum nivela o móbile (TODOS são as duas vigas)`);
  check(!sols.some((t) => t.d === 'R') && !sols.some((t) => t.d === 'Q'), 'o hábito «o dado no prato que falta» (o R, o maior, ou o Q) não fecha');
  check(!sols.some((t) => t.queima.length === CORDAS.length) && !TODAS.some((t) => t.ok && t.queima.length === CORDAS.length), 'queimar todas as cordas não fecha com nada');
  check(!sols.some((t) => t.x === NR || t.y === NQ), `TODOS (o funil inteiro) em qualquer das casas não fecha`);
  check(!/"nome"/.test(JSON.stringify(SALA.pratos)), 'os pequenos dos funis são lisos (sem número talhado): «COLOCAR QUATRO PEQUENO» só tem a leitura da quantidade');
}

// ══ O CUSTO DE QUEM NÃO PENSA (L1; a L2: a Casa só diz «não») ══
console.log('\nO custo (L1). A Casa só diz sim ou não; cada «não» apaga a luz e a sala INTEIRA volta (L3)');
const TQ = SALA.tempo;
// uma tentativa: cada corda (arremesso, a cena do dado, a queima, a queda), cada frase usada (trocar para o giz, escrever, trocar para o Fogo,
// arremessar, a luz correr, os pequenos descendo), andar entre a estela e a trave, trocar para o Peso e posicionar, a leitura, o instante parado,
// o escuro e a volta (o dado volta para a mão)
const seg = (t) => t.queima.length * (1.2 + 0.3 + TQ.corda + 0.5) + (t.x ? 5 + 1.2 + 3.5 + t.x * TQ.pedra : 0) + (t.y ? 5 + 1.2 + 3.5 + t.y * TQ.pedra : 0) + (t.x && t.y ? 4 : 0) + 2.5 + TQ.leitura + TQ.pesa + TQ.escuro + 3;
const media = TODAS.reduce((s, t) => s + seg(t), 0) / N;
const cSol = seg(S0);
const T_PENSAR = 14 * 60 + cSol;
console.log(`  a montagem inteira custa ~${Math.round(media)} s em média (a da resposta, ${Math.round(cSol)} s)`);
console.log(`  p1 = 1 em ${N}`);
check(N >= 1000, `L1: p1 ≤ 1/1000 (1 em ${N})`);
const tAcaso = ((N + 1) / 2) * media;
console.log(`  ao acaso (sem repetir): ~${Math.round((N + 1) / 2)} tentativas, ${fmtT(tAcaso)}`);
console.log(`  o andarilho cego (sorteia de novo a cada vez, pode repetir): ~${N} tentativas, ${fmtT(N * media)}`);
// O TESTADOR IDEAL que não faz a conta: conhece a física (o sentido de cada ação) e usa toda resposta da sala. Com a L2 a resposta é só «não»: ele
// só descarta o que já tentou, e a ordem não importa sem a conta (nenhuma tentativa diz nada das outras). É o «ao acaso» sem repetir
check(tAcaso >= 5 * T_PENSAR, `L1: o testador ideal (só «não»: descarta o que tentou) ~${fmtT(tAcaso)} contra ~${fmtT(T_PENSAR)} de pensar (${(tAcaso / T_PENSAR).toFixed(0)} vezes; a régua pede 5)`);
// QUEM PENSOU PELA METADE: entende tudo menos uma coisa e testa o que a conta dele deixa (as respostas dele; se forem zero, fica sem nenhuma e
// tem de rever a ideia). E quem entende tudo e não faz uma das duas contas (só a viga de baixo, ou só a de cima) e testa o resto
{
  const elos = [];
  // `ideia`: falta a ele uma IDEIA da sala (e não um detalhe de uma ideia que ele já tem)
  const add = (nome, cand, ideia = true) => {
    const certos = cand.filter((t) => t.ok).length;
    const tries = certos ? (cand.length + 1) / (certos + 1) : Infinity;
    elos.push({ nome, n: cand.length, certos, tries, T: tries * media, ideia });
  };
  add('não vê que o funil pende do Q', LEITURAS.semPende);
  add('esquece as duas pedras de baixo', LEITURAS.semBaixo);
  add('esquece só a de baixo do Q (a que sai) e queima «por via das dúvidas»', LEITURAS['Q:baixo'], false);
  add('esquece a de baixo do R', LEITURAS['R:baixo']);
  add('acha que o que cai do pendurado some', LEITURAS.soTira);
  add('faz só a viga de baixo (P = Q) e testa o R', TODAS.filter((t) => t.W.P === t.W.Q));
  add('faz só a viga de cima (R = P + Q) e testa o resto', TODAS.filter((t) => t.W.R === t.W.P + t.W.Q));
  add('acerta as cordas e o dado e chuta os dois números', TODAS.filter((t) => t.m === S0.m && t.d === S0.d), false);
  add('acerta tudo menos o número da estela', TODAS.filter((t) => t.m === S0.m && t.d === S0.d && t.y === S0.y), false);
  for (const e of elos) console.log(`  ${e.nome}: ${e.n} candidata(s), ${e.certos} certa(s) → ${e.tries === Infinity ? 'nenhuma serve: tem de rever a ideia' : `~${e.tries.toFixed(1)} tentativas, ${fmtT(e.T)}`}`);
  const fraco = elos.filter((e) => e.tries !== Infinity && e.ideia).sort((a, b) => a.T - b.T)[0];
  console.log(`  o elo mais fraco (falta uma ideia): «${fraco.nome}», ${fmtT(fraco.T)}; sem uma das IDEIAS (o funil pendurado, as pedras de baixo, o que cai no R) não há resposta nenhuma`);
  const det = elos.filter((e) => e.tries !== Infinity && !e.ideia).sort((a, b) => a.T - b.T)[0];
  console.log(`  (falta um detalhe de uma ideia que ele já tem: «${det.nome}», ${fmtT(det.T)}: é a conta de quem já resolveu quase tudo)`);
}
console.log(`  quem pensa: 1 tentativa; ~${fmtT(T_PENSAR)} (ver as cargas, perceber o funil pendurado, as duas contas; a montagem ~${Math.round(cSol)} s)`);
console.log('  testar uma frase antes de pesar (acender com UM e ver de onde cai): mostra o funil dela, mas o que cai fica até o escuro, e não diz nada do móbile (ele está travado)');

// ══ A LEITURA DO GIZ (o mesmo gizLer.js do jogo) ══
console.log('\nA Casa lê o giz (src/scene/gizLer.js) e só aceita QUANTIDADE');
let seed = 4141;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function risco(a, b, out, wob) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / L;
  const ny = (b[0] - a[0]) / L;
  const ph = rnd() * 6.28;
  const fr = 1 + rnd() * 2;
  const P = (t) => {
    const o = wob * Math.sin(ph + t * fr * 6.28);
    return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o];
  };
  let last = P(0);
  out.push(last);
  const pressa = 0.005 + rnd() * 0.065;
  let t = 0;
  while (t < 1) {
    t = Math.min(1, t + (pressa * (0.6 + rnd() * 0.8)) / L);
    const p = P(t);
    const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (d < 0.02 && t < 1) continue;
    if (d < 0.02) break;
    const k = Math.floor(d / 0.02);
    for (let j = 1; j <= k; j++) out.push([last[0] + ((p[0] - last[0]) * j) / k, last[1] + ((p[1] - last[1]) * j) / k]);
    last = p;
  }
}
function escreve(id, o, HH) {
  const g = G[id].g;
  const out = [];
  const esc = o.esc[0] + rnd() * (o.esc[1] - o.esc[0]);
  const S = HH * 0.47 * esc;
  const cu = (rnd() - 0.5) * o.off;
  const cv = (rnd() - 0.5) * o.off;
  const cel = (i) => {
    let c = i % 3;
    if (o.espelho) c = 2 - c;
    return [cu + (c - 1) * S + (rnd() - 0.5) * S * o.jit, cv - (Math.floor(i / 3) - 1) * S + (rnd() - 0.5) * S * o.jit];
  };
  for (const i of g.p) {
    const [x, y] = cel(i);
    const k = rnd();
    if (k < 0.4) out.push([x, y]);
    else if (k < 0.75) {
      const a = rnd() * 6.28;
      const L = 0.02 + rnd() * o.rab;
      risco([x - (Math.cos(a) * L) / 2, y - (Math.sin(a) * L) / 2], [x + (Math.cos(a) * L) / 2, y + (Math.sin(a) * L) / 2], out, 0.004);
    } else {
      const rr = 0.02 + rnd() * 0.015;
      for (let q = 0; q < 8; q++) out.push([x + Math.cos((q / 8) * 6.28) * rr, y + Math.sin((q / 8) * 6.28) * rr]);
    }
  }
  for (const [a, b] of g.l) risco(cel(a), cel(b), out, 0.012);
  const h = 1.65 * S * (0.9 + rnd() * 0.2);
  const lado = (x0, y0, x1, y1) => risco([x0, y0], [x1, y1], out, 0.015);
  if (g.F === 'V') for (const s of [-1, 1]) lado(cu + s * h + (rnd() - 0.5) * 0.02, cv - h, cu + s * h + (rnd() - 0.5) * 0.02, cv + h);
  if (g.F && g.F !== 'V') {
    lado(cu - h, cv - h, cu + h, cv - h);
    lado(cu + h, cv - h, cu + h, cv + h);
    lado(cu + h, cv + h, cu - h, cv + h);
    lado(cu - h, cv + h, cu - h, cv - h);
  }
  return out;
}
// a regra de c2movel.ts (`quantos`): os números e TODOS são quantidade; o resto não
const QTD = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const quantos = (w, resta) => (w === 'todos' ? resta : w && w in QTD ? QTD[w] : null);
{
  const MAOS = {
    'a mão de quem copia (do tamanho da casa, tremida)': { esc: [0.75, 1.05], off: 0.08, jit: 0.25, rab: 0.035 },
    'a mão apressada (pequena, num canto, torta)': { esc: [0.55, 1.0], off: 0.12, jit: 0.35, rab: 0.035 },
  };
  for (const [casa, HH, ids] of [['a casa da estela', SALA.frase.casa / 2 - 0.02, ['n2', 'n1', 'n3']], ['a casa da laje da trave', SALA.fraseQ.casa / 2 - 0.02, ['n4', 'n5', 'n3', 'n2', 'n1']]]) {
    for (const [mao, o] of Object.entries(MAOS)) {
      const NN = 1200;
      console.log(`  ${casa}, ${mao}, ${NN} vezes cada (metade espelhada):`);
      for (const id of ids) {
        let ok = 0;
        let outro = 0;
        for (let k = 0; k < NN; k++) {
          const r = lerGlifo(escreve(id, { ...o, espelho: k % 2 === 1 }, HH), HH, LEX).id;
          if (r === id) ok++;
          else if (r && quantos(r, 5) !== null) outro++;
        }
        const resp = (casa.includes('estela') && id === 'n' + SOL.n) || (casa.includes('trave') && id === 'n' + SOL.nQ);
        check(ok / NN >= (resp ? 0.99 : 0.97) && outro === 0, `${nm(id)}${resp ? ' (a resposta)' : ''}: lido certo em ${((100 * ok) / NN).toFixed(1)}% (o resto, nada: a Casa apaga e ele escreve de novo); lido como OUTRA quantidade: ${outro}`);
      }
    }
  }
  const nao = ['pequeno', 'grande', 'colocar', 'igual', 'conf', 'mais', 'menos', 'pedra', 'e', 'acender'];
  let vira = 0;
  for (const id of nao) for (let k = 0; k < 400; k++) if (quantos(lerGlifo(escreve(id, { esc: [0.55, 1.05], off: 0.12, jit: 0.35, rab: 0.035 }, SALA.fraseQ.casa / 2 - 0.02), SALA.fraseQ.casa / 2 - 0.02, LEX).id, 5) !== null) vira++;
  check(vira === 0, `${nao.length} palavras que não são quantidade (${nao.map(nm).join(', ')}), 400 vezes cada: nenhuma vira quantidade (${vira}); IGUAL (os cantos LIGADOS) não vira QUATRO (os cantos soltos)`);
  check(quantos('n4', NR) > NR && quantos('n5', NR) > NR, `QUATRO e CINCO na estela: o funil do pedestal só tem ${NR}, o giz sai (a Casa não tem tantos)`);
  check(quantos('todos', NQ) === NQ, `TODOS vale o que o funil ainda tem (cheio, ${NQ} no pendurado): é CINCO com outra palavra, não abre resposta nova`);
}

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor, a ajuda de mira; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m)');
const S = SALA.sala;
const MV = SALA.movel;
const FOGO = { speed: 8.5, up: 0.12, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE = 3.2;
const GIZ = 4.5;
const CI = SALA.cima;
const lv = {};
(function walk(n, hx, hy) {
  if (n.prato) {
    lv[n.prato] = hx;
    return;
  }
  const py = hy - n.desce;
  walk(n.l, hx - n.braco, py);
  walk(n.r, hx + n.braco, py);
})(raiz, MV.x, MV.hook);
check(Math.abs(lv.P - (MV.x - raiz.braco - raiz.l.braco)) < 1e-9 && Math.abs(lv.R - (MV.x + raiz.braco)) < 1e-9, `os pratos: P em x ${lv.P.toFixed(2)}, Q em ${lv.Q.toFixed(2)}, R em ${lv.R.toFixed(2)} (z ${MV.z}), a ${MV.panY} m do chão`);
const PW = MV.pan.w;
const PDp = MV.pan.d;
check(lv.Q + PW / 2 + 0.3 < lv.R - PW / 2 && lv.Q - lv.P - PW >= 0.3, `os pratos não se tocam (P–Q ${(lv.Q - lv.P - PW).toFixed(2)} m, Q–R ${(lv.R - lv.Q - PW).toFixed(2)} m)`);
{
  for (const p of ['Q', 'R']) {
    // (o quanto o prato desce: o R, só a viga de cima; o Q, as duas)
    const dyMax = raiz.braco * Math.sin(raiz.thmax) + (p === 'Q' ? raiz.l.braco * Math.sin(raiz.l.thmax) : 0);
    const pe = MV.panY - dyMax - 0.06 - PR[p].baixo[1] - 0.09 - TAM.G.h;
    check(pe > 0.05 && PR[p].baixo[2] - TAM.G.d / 2 > PDp / 2 + 0.035, `a pedra de baixo do ${p} pende na FRENTE do avental (a ${PR[p].baixo[2]} m do meio do prato) e, com o prato no mais baixo, o pé dela fica a ${pe.toFixed(2)} m do chão`);
  }
}
// as caixas que barram o dado
const box = (x0, y0, z0, x1, y1, z1) => ({ x0, y0, z0, x1, y1, z1 });
const OB = [];
for (const p of PANS) {
  OB.push(box(lv[p] - PW / 2, MV.panY - 0.06, MV.z - PDp / 2, lv[p] + PW / 2, MV.panY + 0.05, MV.z + PDp / 2));
  for (const [t, dx, dz] of PR[p].fixas) OB.push(box(lv[p] + dx - TAM[t].w / 2, MV.panY, MV.z + dz - TAM[t].d / 2, lv[p] + dx + TAM[t].w / 2, MV.panY + TAM[t].h, MV.z + dz + TAM[t].d / 2));
}
const TP = TAM.P;
const FU = SALA.funil;
const FX = lv.R + FU.dx;
const FZ = MV.z + FU.dz;
OB.push(box(FX - 0.31, 0, FZ - 0.31, FX + 0.31, FU.y + 0.3, FZ + 0.31));
// o funil pendurado: a caixa dele, o poste e a calha
const PQ = PR.Q.pende;
const FQW = PQ[0] * (TP.w + 0.03) + 0.08;
const FQX = lv.Q + PQ[1];
const FQZ = MV.z + PQ[2];
const FQY = MV.panY + PQ[3];
const fqBox = box(FQX - FQW / 2, FQY - 0.04, FQZ - (TP.d + 0.12) / 2, FQX + FQW / 2, FQY + TP.h + 0.14, FQZ + (TP.d + 0.12) / 2);
OB.push(fqBox);
const FQ = SALA.funilQ;
const posteX = lv.Q + FQ.poste[0];
const posteZ = MV.z + FQ.poste[1];
OB.push(box(posteX - 0.04, MV.panY, posteZ - 0.04, posteX + 0.04, FQY, posteZ + 0.04));
OB.push(box(posteX - 0.04, MV.panY + 0.15, FQZ - 0.08, FQX + FQW / 2, FQY - 0.04, FQZ + 0.08)); // (a mão-francesa e a mesa embaixo do funil)
const FR = SALA.frase;
const insW = (ws, size) => ws.length * 124 * (size / 96) + (ws.length - 1) * size * 0.55;
const totalDe = (f) => f.partes.reduce((a, p) => a + insW(p, f.size), 0) + (f.partes.length - 1) * (f.casa + 2 * f.vao);
const FTOT = totalDe(FR);
OB.push(box(FR.x - FTOT / 2 + SALA.soquete.dx - 0.47, 0, FR.z - 0.45, FR.x + FTOT / 2 + 0.42, 2.62, FR.z + 0.04));
const TZ = MV.z + CI.trave_dz;
const cx = (p) => lv[p] + PR[p].cima[1];
const txs = PANS.map(cx);
for (const x of [Math.min(...txs) - 1.2, Math.max(...txs) + 0.6]) OB.push(box(x - 0.23, 0, TZ - 0.23, x + 0.23, CI.trave + 0.15, TZ + 0.23));
OB.push(box(Math.min(...txs) - 1.35, CI.trave, TZ - 0.08, Math.max(...txs) + 0.75, CI.trave + 0.15, TZ + 0.08));
// a LAJE presa na frente da trave (a frase do funil pendurado): o alto rente ao alto da trave, a face a `laje[2]` do eixo dela
const FQF = SALA.fraseQ;
const FQT = totalDe(FQF);
const [LW, LH, LZ] = FQF.laje;
const lajeZ = TZ + LZ;
const lajeTop = CI.trave + 0.15;
OB.push(box(FQF.x - LW / 2, lajeTop - LH, TZ + 0.08, FQF.x + LW / 2, lajeTop, lajeZ));
// as cordas
const CD = CORDAS.map((c) => {
  if (!c.baixo) {
    const [t, dx, dz] = PR[c.p].cima;
    return { ...c, x: lv[c.p] + dx, z: MV.z + dz, y: MV.panY + CI.folga, t, top: CI.trave - 0.03 };
  }
  const [t, len, dz] = PR[c.p].baixo;
  return { ...c, x: lv[c.p], z: MV.z + dz, y: MV.panY - 0.06 - len - 0.09 - TAM[t].h, t, top: MV.panY - 0.06 };
});
for (const c of CD) OB.push(box(c.x - TAM[c.t].w / 2, c.y, c.z - TAM[c.t].d / 2, c.x + TAM[c.t].w / 2, c.y + TAM[c.t].h, c.z + TAM[c.t].d / 2));
const QZ = SALA.queima;
const eyeY = (c) => c.y + TAM[c.t].h + 0.09;
const aimPt = (c) => (c.baixo ? [c.x, c.y + TAM[c.t].h / 2, c.z + TAM[c.t].d / 2 + 0.05] : [c.x, eyeY(c) + 0.06, c.z]);
const toca = (c, x, y, z, r) => {
  const t = TAM[c.t];
  const m = QZ.folga + r * 0.5;
  if (Math.abs(x - c.x) < t.w / 2 + m && Math.abs(z - c.z) < t.d / 2 + m && y > c.y - m && y < c.y + t.h + 0.12 + m) return true;
  return y > eyeY(c) && y < c.top + 0.05 && Math.hypot(x - c.x, z - c.z) < QZ.hit + r * 0.3;
};
const d2 = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
// um arremesso de Fogo do olho em (ex, ez) para o alvo T (a mão do motor, o arco baixo, a ajuda de mira, o quique nas caixas). `acerta(P)` diz se
// chegou; `puxa(P)` é o ponto para onde a ajuda de mira puxa. Devolve 1 (chegou), 2 (chegou depois de passar pela zona de uma corda) ou 0
function arremesso(ex, ez, T, acerta, puxa, cruzaZona, assist = 0.5) {
  let cruza = false;
  const dx = T[0] - ex;
  const dz = T[2] - ez;
  const L = Math.hypot(dx, T[1] - EYE, dz);
  const fx = dx / L;
  const fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const hx = ex + 0.6 * fx + 0.3 * (-fz / hl);
  const hy = EYE - 0.26;
  const hz = ez + 0.6 * fz + 0.3 * (fx / hl);
  const X = Math.hypot(T[0] - hx, T[2] - hz);
  const v2 = FOGO.speed ** 2;
  const g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (T[1] - hy) * v2);
  if (X < 0.05 || disc < 0) return 0;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz];
  const V = [((T[0] - hx) / X) * vh, FOGO.speed * Math.sin(th), ((T[2] - hz) / X) * vh];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const q = puxa(P);
      const nx = q[0] - P[0];
      const ny = q[1] - P[1];
      const nz = q[2] - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(...V)) / nd;
        const kk = 1 - Math.exp(-2 * dt * 14);
        V[0] += (nx * sp - V[0]) * kk;
        V[1] += (ny * sp - V[1]) * kk;
        V[2] += (nz * sp - V[2]) * kk;
      }
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt;
    P[1] += V[1] * dt;
    P[2] += V[2] * dt;
    if (P[1] < R) {
      P[1] = R;
      if (V[1] < 0) V[1] = -V[1] * FOGO.e;
      V[0] *= 0.98;
      V[2] *= 0.98;
    }
    if (P[1] > S.TETO - R && V[1] > 0) V[1] = -V[1] * FOGO.e;
    if (acerta(P)) return cruza ? 2 : 1;
    if (!cruza && cruzaZona(P)) cruza = true;
    for (const b of OB)
      if (d2(b, ...P) < R * R) {
        const qx = Math.min(b.x1, Math.max(b.x0, P[0]));
        const qy = Math.min(b.y1, Math.max(b.y0, P[1]));
        const qz = Math.min(b.z1, Math.max(b.z0, P[2]));
        const n = [P[0] - qx, P[1] - qy, P[2] - qz];
        const nl = Math.hypot(...n) || 1;
        for (let a = 0; a < 3; a++) n[a] /= nl;
        P[0] = qx + n[0] * R;
        P[1] = qy + n[1] * R;
        P[2] = qz + n[2] * R;
        const vn = V[0] * n[0] + V[1] * n[1] + V[2] * n[2];
        if (vn < 0) for (let a = 0; a < 3; a++) V[a] -= (1 + FOGO.e) * vn * n[a];
      }
    if (P[1] <= R + 0.01 && Math.hypot(...V) < 0.45) return 0;
  }
  return 0;
}
const voa = (ex, ez, k, assist = 0.5) => {
  const c = CD[k];
  return arremesso(ex, ez, aimPt(c), (P) => toca(c, ...P, R), (P) => (c.baixo ? aimPt(c) : [c.x, Math.max(eyeY(c) + 0.06, Math.min(c.top - 0.1, P[1])), c.z]), (P) => CD.some((o, j) => j !== k && toca(o, ...P, R)), assist);
};
const livre = (x, z) => x > S.X0 + 0.4 && x < S.X1 - 0.4 && z > S.Z0 + 0.4 && z < S.GZ - 0.3 && !(x < SALA.escada.x1 + 0.3 && z > SALA.escada.zPe) && !OB.some((b) => b.y0 < 1.8 && x > b.x0 - 0.35 && x < b.x1 + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35);
const LUG = [];
for (let x = S.X0; x <= S.X1; x += 0.25) for (let z = S.Z0; z <= S.GZ; z += 0.25) if (livre(x, z)) LUG.push([x, z]);
{
  const t0 = Date.now();
  let n = 0;
  CD.forEach((c, k) => {
    const pp = LUG.filter(([x, z]) => z > c.z + 0.5 && Math.hypot(x - c.x, z - c.z) <= 3.0);
    const res = pp.map(([x, z]) => voa(x, z, k));
    const cel = pp.filter(([x, z]) => voa(x, z, k, 0.75) > 0).length;
    n += 2 * pp.length;
    const ok = res.filter((r) => r > 0).length;
    const cruza = res.filter((r) => r === 2).length;
    if (process.env.DBG) console.log('   falham:', pp.filter((_, j) => !res[j]).map(([x, z]) => `(${x.toFixed(2)},${z.toFixed(2)})`).join(' '));
    check(ok / pp.length >= (c.id === 'R:cima' ? 0.85 : 0.9), `${c.id}: de ${pp.length} lugares na frente, a até 3 m, queima de ${ok} (no celular ${cel}); em ${cruza} o arco passa pela zona de outra corda antes (a trava da mira a protege: só a mirada queima)`);
  });
  console.log(`    (${n} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
{
  // a frase da laje: o Fogo a acende tocando nela (a zona da frase, `naFrase` da sala: até 12 cm + o raio na frente da face)
  const u0 = FQF.x - FQT / 2;
  const u1 = FQF.x + FQT / 2;
  const y0 = FQF.y - FQF.casa / 2 - 0.1;
  const y1 = FQF.y + FQF.casa / 2 + 0.1;
  const naLaje = (P) => P[0] > u0 - R * 0.5 && P[0] < u1 + R * 0.5 && P[1] > y0 - R * 0.5 && P[1] < y1 + R * 0.5 && P[2] - lajeZ > -0.1 && P[2] - lajeZ < 0.12 + R;
  const T = [FQF.x, FQF.y, lajeZ + 0.12];
  // (de pé na frente dos pratos, a 0,8 m ou mais deles: rente ao prato o arco bate no funil pendurado, à vista)
  const pp = LUG.filter(([x, z]) => z > MV.z + PDp / 2 + 0.8 && Math.hypot(x - FQF.x, z - lajeZ) <= 4.5);
  const ok = pp.filter(([x, z]) => arremesso(x, z, T, naLaje, () => T, () => false) > 0).length;
  if (process.env.DBG) console.log('   laje falha:', pp.filter(([x, z]) => !arremesso(x, z, T, naLaje, () => T, () => false)).map(([x, z]) => `(${x.toFixed(2)},${z.toFixed(2)})`).join(' '));
  const cel = pp.filter(([x, z]) => arremesso(x, z, T, naLaje, () => T, () => false, 0.75) > 0).length;
  check(ok / pp.length >= 0.8, `a frase da laje (a ${FQF.y} m, na frente da trave): de ${pp.length} lugares na frente do móbile, a até 4,5 m, o Fogo chega nela de ${ok} (no celular ${cel}); o arco passa por cima do funil pendurado`);
  // o giz: de pé na frente do vão Q–R, a casa a menos de 4,5 m do olho, e a linha de visada passa por cima do funil pendurado
  const casaX = FQF.x - FQT / 2 + insW(FQF.partes[0], FQF.size) + FQF.vao + FQF.casa / 2;
  const ex = casaX;
  const ez = MV.z + PDp / 2 + 1.2;
  const dist = Math.hypot(casaX - ex, FQF.y - EYE, lajeZ - ez);
  const yNoFunil = EYE + ((FQF.y - FQF.casa / 2 - EYE) * (ez - fqBox.z1)) / (ez - lajeZ);
  check(dist < GIZ && yNoFunil > fqBox.y1, `escrever na casa da laje: de pé a 1,2 m na frente dos pratos, a casa fica a ${dist.toFixed(2)} m do olho (o giz risca até ${GIZ}); a visada da borda de baixo da casa passa a ${yNoFunil.toFixed(2)} m em cima do funil (o alto dele, ${fqBox.y1.toFixed(2)})`);
  // a laje entre as correntes: as do Q (que sobem até a ponta da viga de baixo) e as do R (até a ponta da de cima) não passam na frente da frase
  const hQ = MV.hook - raiz.desce - raiz.l.desce - 0.1;
  const hR = MV.hook - raiz.desce - 0.1;
  const chainX = (p, top, y) => lv[p] + (PW / 2 - 0.05) * (1 - (y - MV.panY) / (top - MV.panY)) * (p === 'Q' ? 1 : -1);
  // (as correntes se abrem para baixo: o que conta é a altura do pé dos glifos das pontas e a da borda de baixo da casa, no meio)
  const yy = FQF.y - FQF.size * 0.55;
  const c0 = FQF.x - FQT / 2 + insW(FQF.partes[0], FQF.size) + FQF.vao;
  const yc = FQF.y - FQF.casa / 2;
  check(chainX('Q', hQ, yy) < u0 && chainX('R', hR, yy) > u1 && chainX('Q', hQ, yc) < c0 && chainX('R', hR, yc) > c0 + FQF.casa, `a frase da laje (x ${u0.toFixed(2)} a ${u1.toFixed(2)}) fica entre as correntes do Q (x ${chainX('Q', hQ, yy).toFixed(2)}) e as do R (x ${chainX('R', hR, yy).toFixed(2)}) no pé dos glifos; a casa inteira também`);
  const knots = PANS.map((p) => cx(p) + 0.13 + 0.04);
  check(knots.every((k) => k < FQF.x - LW / 2 - 0.05 || k > FQF.x + LW / 2 + 0.05) && txs.every((x) => x < FQF.x - LW / 2 || x > FQF.x + LW / 2), 'a laje não encosta nos braços nem nos nós das cordas de cima (eles ficam dos lados dela)');
}
{
  // o funil pendurado: de pé no Q (o poste no canto de trás da bandeja), longe da trave, das cordas e das correntes; a calha cai no R
  const QxR = lv.Q + PW / 2;
  check(Math.abs(FQ.poste[0]) - PW / 2 < 0.1 && Math.abs(FQ.poste[1]) <= PDp / 2 && fqBox.z0 > lajeZ + 0.1 && fqBox.y1 < lajeTop - LH - 0.08 && FQF.y - FQF.casa / 2 > lajeTop - LH + 0.03 && FQF.y + FQF.casa / 2 < lajeTop - 0.03, `o poste fica rente à borda da direita do Q, atrás (${FQ.poste.join(', ')}), preso nela por um braço de ferro; o funil fica a ${(fqBox.z0 - lajeZ).toFixed(2)} m da laje e ${(lajeTop - LH - fqBox.y1).toFixed(2)} m abaixo dela: não encosta no prédio (e a casa cabe na laje)`);
  check(fqBox.x0 > cx('Q') + 0.2 && fqBox.x1 < cx('R') - 0.2, `entre as cordas de cima do Q e do R (x ${fqBox.x0.toFixed(2)} a ${fqBox.x1.toFixed(2)})`);
  const pilhaTop = MV.panY + Math.max(...FQ.slots.map((s) => s[1])) + TP.h;
  check(FQ.slots.length === NQ && MV.panY + FQ.bico > pilhaTop + 0.05 && fqBox.y0 > MV.panY + FQ.bico, `a ponta da calha a ${(MV.panY + FQ.bico).toFixed(2)} m: acima da pilha cheia no R (cinco pequenos em duas camadas, ${pilhaTop.toFixed(2)}) e abaixo do funil`);
  const sl = FQ.slots.map(([dz, dy]) => [FQ.pilha[1] + dz, dy]);
  check(sl.every(([z]) => Math.abs(z) + TP.d / 2 < PDp / 2 - 0.03), `a pilha cabe na bandeja do R (de z ${Math.min(...sl.map((s) => s[0])).toFixed(2)} a ${Math.max(...sl.map((s) => s[0])).toFixed(2)})`);
  const px = lv.R + FQ.pilha[0];
  const pz = MV.z + FQ.pilha[1];
  const cima = [lv.R + PR.R.cima[1], MV.z + PR.R.cima[2]];
  const longe = Math.abs(px - cima[0]) > (TP.w + TAM.G.w) / 2 || Math.abs(pz - cima[1]) > (TP.d + TAM.G.d) / 2;
  const dadoLonge = Math.abs(px - lv.R) > TP.w / 2 + R;
  check(longe && dadoLonge && Math.abs(FQ.pilha[0]) + TP.w / 2 < PW / 2 - 0.03, `a pilha do pendurado no R (${FQ.pilha.join(', ')}) não encosta na pedra de cima do R nem no lugar do dado`);
  void QxR;
}
{
  const pico = EYE - 0.26 + (FOGO.speed * (1 + FOGO.up)) ** 2 / (2 * FOGO.g);
  check(CI.trave + 0.3 < S.TETO && pico > CI.trave, `as cordas de cima sobem até a trave a ${CI.trave} m; o dado de Fogo sobe até ${pico.toFixed(2)}: a corda queima em toda a altura`);
  for (const p of PANS) {
    const dd = Math.hypot(1.6, EYE - (MV.panY + R));
    check(dd < PLACE, `pôr o dado no ${p}: de pé a 1,6 m na frente do prato, a mira chega a ${dd.toFixed(2)} m (alcance ${PLACE})`);
  }
  check(Math.hypot(1.4, EYE - FR.y) < GIZ, `escrever na casa da estela: de pé a 1,4 m dela, a casa a ${Math.hypot(1.4, EYE - FR.y).toFixed(2)} m do olho`);
}
{
  const [hx, hz] = SALA.furo;
  const alvos = [...PANS.map((p) => [lv[p], MV.z]), [FX, FZ], [FQX, FQZ], [FQF.x, TZ], [FR.x - FTOT / 2, FR.z], [FR.x + FTOT / 2, FR.z], [SALA.demo.prato.x, SALA.demo.prato.z]];
  const dmin = Math.min(...alvos.map(([x, z]) => Math.hypot(x - hx, z - hz)));
  const dw = Math.min(hx - S.X0, S.X1 - hx, hz - S.Z0, S.Z1 - hz);
  check(dmin > 5 && dw >= 1.5 && hz < S.GZ, `o furo em (${hx}, ${hz}): a ${dmin.toFixed(1)} m do puzzle mais perto e a ${dw.toFixed(1)} m da parede (não mudou)`);
}
{
  const [lx, lz] = SALA.leitura;
  const ang = (x, z) => (Math.atan2(x - lx, lz - z) * 180) / Math.PI;
  const esq = ang(lv.P - PW / 2, MV.z);
  const dir = ang(FR.x + FTOT / 2, FR.z);
  check(dir - esq < 95, `do lugar de leitura (${lx}, ${lz}): do P à ponta da estela são ${(dir - esq).toFixed(0)}° (o PC mostra 95°): as três cargas, os dois funis e as duas frases de um lugar só`);
  {
    const tH = Math.tan((33 * Math.PI) / 180) * (844 / 390);
    const bot = ((742 / 844) * 2 - 1) * tH;
    const meio = (esq + dir) / 2;
    const xPx = (a) => ((Math.tan(((a - meio) * Math.PI) / 180) / tH + 1) / 2) * 844;
    const fun = ang(FX + 0.31, FZ);
    check(Math.tan(((dir - meio) * Math.PI) / 180) < bot && Math.tan(((esq - meio) * Math.PI) / 180) > -tH, `celular deitado, olhando o meio: o P começa em ${xPx(esq).toFixed(0)} px e a ponta da estela acaba em ${xPx(dir).toFixed(0)} px (os botões começam em 742)`);
    check(fun - esq < 2 * Math.atan(bot) * (180 / Math.PI), `o que se vê junto (do P ao funil do pedestal, com o pendurado e a laje no meio): ${(fun - esq).toFixed(0)}°, com folga no celular`);
  }
  const px = (s, d, lines, fov) => (s / d) * (lines / (2 * Math.tan((fov * Math.PI) / 360)));
  const dP = Math.hypot(lv.P - lx, MV.z - lz, MV.panY - EYE);
  const dF = Math.hypot(FR.x - lx, FR.z - lz, FR.y - EYE);
  const dL = Math.hypot(FQF.x - lx, lajeZ - lz, FQF.y - EYE);
  const dQ = Math.hypot(FQX - lx, FQZ - lz, FQY - EYE);
  for (const [nome, lines, fov] of [['PC', 270, 63], ['celular', 200, 66]]) {
    const pg = px(TAM.P.h, dP, lines, fov);
    const gg = px(TAM.G.h, dP, lines, fov);
    const fr = px(FR.size, dF, lines, fov);
    const fl = px(FQF.size, dL, lines, fov);
    const fq = px(TP.w, dQ, lines, fov);
    check(pg >= 3 && gg >= 2 * pg - 1 && fr >= 5 && fl >= 5 && fq >= 3, `${nome}: no P (a ${dP.toFixed(1)} m) um PEQUENO tem ${pg.toFixed(1)} px e um GRANDE ${gg.toFixed(1)}; o glifo da estela ${fr.toFixed(1)} px, o da laje ${fl.toFixed(1)} px; cada pequeno do funil pendurado, ${fq.toFixed(1)} px de largura (os cinco se contam)`);
  }
}
{
  const DM = SALA.demo;
  check(DM.partes.map((p) => p.join(' ')).join(' ▢ ') === 'colocar ▢ pequeno conf' && DM.velho === 'n1' && quantos(DM.velho, DM.n) === 1, `a demonstração: «COLOCAR [${nm(DM.velho)}] PEQUENO CONFIRMADO», o UM a giz velho, ${DM.n} pequenos num funil de parede sobre um prato fixo (não mudou)`);
  const dz = Math.hypot(DM.prato.x - lv.P, DM.prato.z - MV.z);
  const dEsc = Math.hypot(DM.prato.x - (SALA.escada.x0 + SALA.escada.x1) / 2, DM.prato.z - SALA.escada.zPe);
  check(dz > 4 && dEsc < 6, `ela fica ao pé da escada (${dEsc.toFixed(1)} m), a ${dz.toFixed(1)} m do móbile`);
}
console.log('\nNa régua (docs/DIFICULDADE.md §2): I 3 · O 2 · M 2 · Inf 2 · F 3 = 12, faixa 3');
console.log('  I: COLOCAR do funil pendurado não PÕE peso, MUDA de lugar (sai do Q, entra no R: as duas vigas sentem); e o dado vai no prato mais leve');
console.log('  O: a regra não está escrita; o funil parece igual ao do pedestal; o que pende do prato sai num prato e fica no outro');
console.log('  M: o lugar de onde o funil pende muda o efeito de COLOCAR; o Fogo tira de um lado e põe do outro');
console.log('  Inf: de onde o funil pende só se vê de perto (o poste no canto de trás da bandeja); a contradição de paridade manda olhar');
console.log(fail ? '\nFALHOU' : '\nOK: O Móbile tem uma resposta só entre 2304; os dois funis, o fogo e o peso são todos necessários; as leituras erradas fecham; tudo se alcança e se lê.');
process.exit(fail ? 1 : 0);
