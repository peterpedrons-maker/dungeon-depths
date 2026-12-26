// Verifica a s13 «No Fundo» do capítulo 3 (rooms/c3nofundo.ts; PUZZLES.md Sala 57; DESIGN.md §213). Lê o bloco SALA da sala, a conta dos ecos
// (src/scene/nofundoConta.js) e o leitor da casa de pontos (src/scene/gizPontos.js), os MESMOS do jogo, e prova:
//  1. O LEITOR: nas tampas (casas de pontos), os números UM a CINCO a giz são lidos como eles, o anel do ZERO não vira UM, a tampa em branco é zero;
//  2. A CONVERSA: o que cada eco responde (a ilusão: os números e o MAIS «voltam iguais», como um eco; EU, ALGUÉM, ANTES, DEPOIS, não);
//  3. A RESPOSTA É UMA SÓ: com as respostas dos dois ecos que dizem a verdade às palavras ensinadas, uma parede só (e é a da sala);
//  4. O MENTIROSO: coerente (as respostas dele também dão uma parede só, a espelhada) e igual aos outros em tudo, menos nas palavras que separam a
//     esquerda da direita; os dois que dizem a verdade concordam em tudo;
//  5. TODA PISTA É NECESSÁRIA: sem as palavras que separam os lados, mais de uma parede; sem cruzar (só o eco do meio), a parede errada;
//  6. AS ARMADILHAS: o hábito de Arrepio (a palavra seguinte), «o eco repete», comparar sem a pergunta certa, os cantos iguais, confiar no do meio;
//  7. A SORTE (L1) e o custo das estratégias bobas; e um caminho curto de perguntas que um jogador bom faz.
// Uso: node tools/verify_c3_nofundo.mjs
import { readFileSync } from 'node:fs';
import { lerPontos, desenhar } from '../src/scene/gizPontos.js';
import { pontosDe, formasDoEco, conta, responde, ehAnel, numeroDaTampa, desenharAnel, ESPELHO, TETO } from '../src/scene/nofundoConta.js';

const src = readFileSync(new URL('../src/scene/rooms/c3nofundo.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = {');
const b0 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || b0 < 0) throw new Error('não achei o bloco SALA em c3nofundo.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, b0));
const L = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const LEX = Array.isArray(L) ? L : Object.values(L);
const W = Object.fromEntries(LEX.map((w) => [w.id, w]));

let ok = true;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) ok = false;
};
const { F, S } = SALA.casa;
const NICHOS = SALA.nichos;
const ABERTO = SALA.aberto;
const MENTE = SALA.ecos.findIndex((e) => e.espelho);
const VERAZES = SALA.ecos.map((_, i) => i).filter((i) => i !== MENTE);
const nome = (i) => SALA.ecos[i].nome;
const FORMAS = formasDoEco(LEX);
const lido = (n) => (n === null ? 'nada (abaixa a cabeça)' : n === 0 ? 'ZERO (o anel)' : n >= TETO ? 'MAIS' : ['', 'UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'][n]);
const espelha = (c) => c.map((_, i) => c[ESPELHO[i]]);
const P = (id) => pontosDe(W[id].g);

// ── as palavras ENSINADAS até aqui (as listas de vocabulário dos três capítulos, até antes desta sala) ──
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
const lista = (arq, nomeL, extra = {}) => {
  const s = readFileSync(new URL(arq, import.meta.url), 'utf8');
  const i = s.indexOf(`const ${nomeL} = [`);
  const j = s.indexOf('\n];', i);
  return new Function('m', ...Object.keys(extra), `return ${s.slice(i + `const ${nomeL} = `.length, j + 2)};`)(m, ...Object.values(extra));
};
const NUM = (...n) => n.map((x) => `n${x}`);
const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3', { NUM })];
const vistos = new Map();
for (const s of salas) {
  if (/No Fundo/.test(s.sala)) break;
  for (const x of s.mostra) vistos.set(x.w, [...(vistos.get(x.w) || []), x.canal]);
}
const ensinada = (id) => {
  const v = vistos.get(id) || [];
  return v.length >= 2 && v.some((c) => FORTES.has(c));
};
// a caixa de ferramentas de quem pensa: os conjuntos de pontos das palavras ensinadas (e as palavras de cada um)
const TOOL = new Map();
for (const w of LEX) {
  if (!ensinada(w.id)) continue;
  const p = pontosDe(w.g);
  if (!p.length) continue;
  const k = p.join(',');
  if (!TOOL.has(k)) TOOL.set(k, { p, ws: [] });
  TOOL.get(k).ws.push(w.id);
}
const MASKS = [...TOOL.values()];
const rotulo = (mk) => mk.ws.map((x) => x.toUpperCase()).join('/');

// ── 1. o leitor das tampas ──
{
  let s = 29;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  let erros = [];
  let n = 0;
  for (let k = 1; k <= 5; k++)
    for (let t = 0; t < 8; t++) {
      n++;
      const pts = desenhar(W[`n${k}`].g, S, F, 0.008, rnd);
      const v = numeroDaTampa(pts, S, lerPontos(pts, S, F, LEX));
      if (v !== k) erros.push(`${k}→${v}`);
    }
  check(erros.length === 0, `as tampas leem UM a CINCO desenhados a giz, com 8 mm de tremor (${n} desenhos${erros.length ? `; erros: ${erros.join(' ')}` : ''})`);
  let anelErr = 0;
  for (let t = 0; t < 12; t++) {
    const pts = desenharAnel(S, (0.3 + 0.04 * t) * S, 0.006, rnd);
    if (numeroDaTampa(pts, S, lerPontos(pts, S, F, LEX)) !== 0) anelErr++;
  }
  check(anelErr === 0, 'o anel do ZERO, de vários tamanhos e com tremor, é lido como zero (e não como o ponto do meio, UM)');
  check(numeroDaTampa([], S, null) === 0, 'a tampa em branco é zero');
  const naoNum = ['pedra', 'mais', 'igual', 'grande', 'ver'].map((id) => numeroDaTampa(desenhar(W[id].g, S, F, 0.004, rnd), S, lerPontos(desenhar(W[id].g, S, F, 0.004, rnd), S, F, LEX)));
  check(naoNum.every((v) => v === null), 'palavra que não é número numa tampa (PEDRA, MAIS, IGUAL, GRANDE, VER) não vale número: a Casa recusa');
  // o ponto do meio (UM) não é anel
  check(!ehAnel(desenhar(W.n1.g, S, F, 0.006, rnd), S) && !ehAnel(desenhar(W.n4.g, S, F, 0.006, rnd), S), 'UM e QUATRO não são lidos como anel');
}

// ── 2. a conversa ──
const respEco = (e, ids) => responde(NICHOS, P(ids), SALA.ecos[e].espelho, FORMAS);
{
  console.log(`  a parede (de quem olha, linha a linha): ${[0, 1, 2].map((r) => NICHOS.slice(r * 3, r * 3 + 3).join(' ')).join(' | ')}; o nicho aberto (${ABERTO}) mostra ${NICHOS[ABERTO]}`);
  const nums = ['n1', 'n2', 'n3', 'n4', 'n5'];
  const ecoaNum = SALA.ecos.every((_, e) => nums.every((id, k) => respEco(e, id) === k + 1)) && SALA.ecos.every((_, e) => respEco(e, 'mais') >= TETO);
  check(ecoaNum, 'A ILUSÃO: para os três ecos, UM, DOIS, TRÊS, QUATRO e CINCO «voltam iguais», e MAIS volta MAIS (parece um eco que repete)');
  const outras = ['eu', 'alguem', 'antes', 'depois', 'todos', 'pedra', 'pena', 'dizer'];
  for (const id of outras) console.log(`  ${id.toUpperCase().padEnd(7)} → ${SALA.ecos.map((_, e) => `${nome(e)}: ${lido(respEco(e, id))}`).join(' · ')}`);
  check(respEco(VERAZES[0], 'eu') !== 1 || respEco(VERAZES[0], 'alguem') !== 1, 'fora dos números a ilusão cai: EU não volta EU (a resposta é sempre um número)');
  check(respEco(0, 'eu') === NICHOS[ABERTO], `EU (o ponto de baixo, no meio) dá ${lido(NICHOS[ABERTO])}: as pedras que se veem no nicho aberto (a âncora do jogo)`);
  check(responde(NICHOS, [0], false, FORMAS) === null && responde(NICHOS, [0, 1], false, FORMAS) === null, 'pontos que não são de palavra nenhuma (um canto sozinho; os dois de cima à esquerda): ele abaixa a cabeça');
}

// ── 3. a resposta é uma só ──
// (cada nicho está em alguma resposta EXATA (menor que seis) dos ecos que dizem a verdade: nenhum guarda mais de cinco; a busca de 0 a 5 é completa)
const limitado = NICHOS.map((_, i) => MASKS.some((mk) => mk.p.includes(i) && conta(NICHOS, mk.p, false) < TETO));
check(limitado.every(Boolean), 'cada nicho entra em alguma resposta exata (menor que seis): nenhum pode ter mais de cinco, e a busca de 0 a 5 em cada um é completa');
const TODAS = [];
{
  const c = Array(9).fill(0);
  const rec = (i) => {
    if (i === 9) return void TODAS.push(c.slice());
    if (i === ABERTO) {
      c[i] = NICHOS[ABERTO];
      return rec(i + 1);
    }
    for (let v = 0; v <= 5; v++) {
      c[i] = v;
      rec(i + 1);
    }
  };
  rec(0);
}
const ans = (c, p, esp = false) => Math.min(TETO, conta(c, p, esp));
const cabe = (masks, alvo, espAlvo) => TODAS.filter((c) => masks.every((mk) => ans(c, mk.p) === ans(alvo, mk.p, espAlvo)));
const verdade = cabe(MASKS, NICHOS, false);
console.log(`  ${TODAS.length.toLocaleString('pt-BR')} paredes possíveis (o nicho aberto à vista; os outros de 0 a 5); ${MASKS.length} perguntas que um jogador sabe fazer (as palavras ensinadas, pelos pontos)`);
check(verdade.length === 1 && verdade[0].join() === NICHOS.join(), 'com as respostas dos dois que dizem a verdade, uma parede só, e é a da sala');
check(VERAZES.every((e) => MASKS.every((mk) => ans(NICHOS, mk.p) === responde(NICHOS, mk.p, SALA.ecos[e].espelho, FORMAS))) && VERAZES.length === 2, `${VERAZES.map(nome).join(' e ')} dizem a verdade e concordam em tudo`);

// ── 4. o mentiroso ──
const ESP = espelha(NICHOS);
{
  const dele = cabe(MASKS, NICHOS, true);
  check(ESP.join() !== NICHOS.join(), 'a parede espelhada não é a da sala (o mentiroso dá uma resposta errada)');
  check(dele.length === 1 && dele[0].join() === ESP.join(), `${nome(MENTE)} é coerente: as respostas dele também dão uma parede só, a espelhada (${[0, 1, 2].map((r) => ESP.slice(r * 3, r * 3 + 3).join(' ')).join(' | ')})`);
  const difere = MASKS.filter((mk) => ans(NICHOS, mk.p) !== ans(NICHOS, mk.p, true));
  console.log(`  ${nome(MENTE)} só difere dos outros em: ${difere.map((mk) => `${rotulo(mk)} (${lido(ans(NICHOS, mk.p))} × ${lido(ans(NICHOS, mk.p, true))})`).join('; ')}`);
  check(difere.length >= 1 && difere.length <= 3, `das ${MASKS.length} perguntas ensinadas, a mentira aparece em ${difere.length}: só cruzando as respostas a ELAS`);
  const difTodas = [...FORMAS].filter((k) => ans(NICHOS, k.split(',').map(Number)) !== ans(NICHOS, k.split(',').map(Number), true));
  console.log(`  (com todas as ${FORMAS.size} formas do léxico, também as não ensinadas: difere em ${difTodas.length})`);
  check(NICHOS[ABERTO] === ESP[ABERTO], 'o nicho aberto é o mesmo dos dois lados: o que se vê não entrega o mentiroso');
}

// ── 5. toda pista é necessária ──
const decisivas = MASKS.filter((mk) => ans(NICHOS, mk.p) !== ans(NICHOS, mk.p, true));
const naturais = MASKS.filter((mk) => !decisivas.includes(mk));
const familia = cabe(naturais, NICHOS, false);
{
  check(familia.length > 1, `sem as palavras que separam a esquerda da direita (${decisivas.map(rotulo).join(', ')}): ${familia.length} paredes cabem (${familia.map((c) => c.join('')).join(' ')})`);
  check(familia.some((c) => c.join() === ESP.join()), 'e a espelhada (a do mentiroso) está entre elas: sem a pergunta certa, ninguém se trai');
  const soMeio = cabe(MASKS, NICHOS, true);
  check(soMeio.length === 1 && soMeio[0].join() !== NICHOS.join(), `sem cruzar (falando só com ${nome(MENTE)}, o do meio), a parede que se monta é a espelhada: a Casa recusa`);
  // sem a âncora (o nicho aberto tampado também): a conta continua fechando, porque há uma palavra ensinada de um ponto só, nele (EU), e a resposta
  // é exata; a âncora ensina o que o eco conta, não decide
  const soEle = MASKS.find((mk) => mk.p.length === 1 && mk.p[0] === ABERTO);
  check(!!soEle && ans(NICHOS, soEle.p) < TETO, `o nicho aberto ensina o que o eco conta (${soEle ? rotulo(soEle) : '?'} = as pedras que se veem), mas não decide nada: a conta fecha sem ele`);
}

// ── 6. as armadilhas ──
{
  // o hábito de Arrepio: a palavra SEGUINTE. Os números a desmentem logo (UM volta UM)
  check(respEco(VERAZES[0], 'n1') !== 2, 'o hábito de Arrepio (o eco responde a palavra seguinte): UM daria DOIS; volta UM');
  // «o eco repete»: quem acredita escreve nas tampas o que escreveu? Não há o que escrever: a ilusão não monta parede nenhuma; e EU volta DOIS
  check(respEco(VERAZES[0], 'eu') !== null && respEco(VERAZES[0], 'eu') !== 1, '«o eco só repete»: EU volta um número (DOIS), não EU');
  // comparar os três com as perguntas naturais: todos concordam
  const concordam = naturais.every((mk) => SALA.ecos.every((e) => ans(NICHOS, mk.p, e.espelho) === ans(NICHOS, mk.p)));
  check(concordam, `comparar os três com as ${naturais.length} perguntas que não separam os lados: os três concordam sempre (comparar não basta; é preciso a pergunta certa)`);
  // os cantos iguais (o palpite simétrico)
  const simetrica = familia.find((c) => c.join() === espelha(c).join());
  check(!simetrica || simetrica.join() !== NICHOS.join(), `o palpite «os cantos iguais dos dois lados» (${simetrica ? simetrica.join('') : 'nenhum'}) não é a parede`);
  check(familia.every((c) => c.join() === NICHOS.join() || c.join() === ESP.join() || c.join() === (simetrica || []).join()), 'a família que sobra sem a pergunta certa é: a da sala, a espelhada e a simétrica');
}

// ── 7. um caminho curto, a sorte (L1) e as estratégias bobas ──
{
  // o caminho de um jogador bom (todas palavras ensinadas): os pontos sozinhos, o par do canto, os cantos, a placa e a pena (a decisiva), a dois ecos
  const caminho = ['n1', 'alguem', 'antes', 'depois', 'eu', 'n2', 'n4', 'placa', 'pena'];
  check(caminho.every(ensinada), `o caminho curto usa só palavras ensinadas: ${caminho.map((x) => x.toUpperCase()).join(', ')}`);
  const mk = caminho.map((id) => ({ p: P(id) }));
  const por = cabe(mk, NICHOS, false);
  check(por.length === 1 && por[0].join() === NICHOS.join(), `e com as respostas de um eco que diz a verdade ele fecha a parede (${caminho.length} perguntas; PENA a dois ecos mostra a mentira)`);
  // o menor número de perguntas (o perguntador guloso, que já sabe as respostas): o mínimo para qualquer um
  let left = TODAS;
  let q = 0;
  while (left.length > 1 && q < 20) {
    let best = null;
    let bn = Infinity;
    for (const mm of MASKS) {
      const v = ans(NICHOS, mm.p);
      const k = left.filter((c) => ans(c, mm.p) === v).length;
      if (k < bn) {
        bn = k;
        best = mm;
      }
    }
    const v = ans(NICHOS, best.p);
    left = left.filter((c) => ans(c, best.p) === v);
    q++;
  }
  console.log(`  o perguntador guloso (escolhe a melhor pergunta sabendo a resposta) precisa de ${q} perguntas a um eco só; mais as que cruzam`);
  check(q >= 6, 'nenhum atalho: são precisas no mínimo seis perguntas bem escolhidas');

  const tampas = 9 - 1;
  const formas = 6; // (em branco, UM a CINCO: só os números; quem não lê ainda escreveria outras formas)
  const N = formas ** tampas;
  const c = SALA.custo;
  const Tp = SALA.pensar * 60;
  console.log(`  quem não lê: ${formas}^${tampas} = ${N.toLocaleString('pt-BR')} jeitos de preencher as tampas (contando só os números) · p1 = 1 em ${N.toLocaleString('pt-BR')} · c ≈ ${c} s (escrever as tampas, andar até a porta, o escuro) · T ideal ≈ ${((N / 2) * c / 3600 / 24 / 365).toFixed(1)} anos · T pensar ≈ ${SALA.pensar} min`);
  check(N >= 1000, 'L1: p1 ≤ 1/1000');
  check((N / 2) * c >= 5 * Tp, 'L1: o testador ideal custa 5 vezes o pensar ou mais');
  // quem pensou pela metade
  const soma = NICHOS.reduce((x, y) => x + y, 0);
  const comTotal = TODAS.filter((cc) => cc.reduce((x, y) => x + y, 0) === soma).length;
  console.log(`  quem pensou pela metade:`);
  console.log(`   · entendeu a conta e perguntou de tudo, menos a palavra que separa os lados: ${familia.length} paredes, ≈ ${((familia.length / 2) * c / 60).toFixed(1)} min chutando (o elo mais fraco; fez quase tudo o que o pensar pede antes)`);
  console.log(`   · confiou no eco do meio (o mais à mão): a parede espelhada, uma recusa; daí a dúvida só se resolve cruzando (as respostas dele não mudam)`);
  console.log(`   · sabe que são pedras e que há ${soma} (contou o total aos pedaços), e chuta o resto: ${comTotal.toLocaleString('pt-BR')} paredes`);
  console.log(`  perguntar à força (todas as ${MASKS.length} palavras ensinadas aos três ecos): ${3 * MASKS.length} perguntas × ~12 s ≈ ${Math.round((3 * MASKS.length * 12) / 60)} min, e a tabela ainda tem de ser resolvida (é trabalho, não sorte; e é ela que mostra o mentiroso)`);
  console.log(`  acender tudo / testar um por um: não há o que acender; a Casa julga as oito tampas de uma vez e só diz sim ou não (nenhuma tampa certa se mostra)`);
}

console.log(ok ? '\nOK: No Fundo tem uma parede só, o mentiroso é coerente e só aparece cruzando as respostas à pergunta certa, toda pista é necessária e a sorte é ínfima.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
