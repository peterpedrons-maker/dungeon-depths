// Verifica «As Gangorras» (capítulo 2, sala 6; faixa 3 pela régua nova, docs/DIFICULDADE.md §11.2, item 9; DESIGN.md §131 e §174; a
// sala: src/scene/rooms/c2gangorras.ts, que guarda a REDE e a geometria num bloco `const REDE = {...}` que este verificador LÊ do arquivo: os
// dois não se separam). Uso: node tools/verify_c2_gangorras.mjs
//
// Fogo + Peso. O chão do Fio de Fogo: nove braseiros em grade (casas 0..8, linha a linha, como os glifos: a linha 0 é a do FUNDO, a da porta; a
// coluna 0 é a da esquerda de quem olha para lá), ligados por canaletas de óleo FIXAS (descem num sentido só; os chevrons mostram) e por SETE
// GANGORRAS: uma calha de pedra num eixo; o óleo corre para a ponta mais BAIXA e o fogo desce com ele.
//   · o dado de Peso (2) numa ponta faz essa ponta descer; IGUAL (talhado no eixo) fica como o dado deixa; a que PENDE (uma pedra presa numa
//     ponta) volta para a pedra quando o dado sai; o fogo precisa do dado na mão.
//   · cada calha tem UMA carga de óleo: quando um braseiro pega, o fogo desce pelas calhas assentadas que descem DELE; a poça das que descem PARA
//     ele queima ali mesmo (o fogo não sobe) e a calha fica gasta, sem linha. A canaleta FIXA está sempre cheia: o fogo corre nela mesmo que o
//     braseiro de baixo já arda (e risca a linha).
//   · (4ª rodada) a calha que está VIRANDO quando um braseiro dela pega: com o dado em cima, a poça derrama e queima ali (gasta); solta (voltando
//     para a pedra, ou terminando de cair), ela decide quando assenta: a ponta baixa acesa, a poça queima; a alta acesa, o fogo desce por ela.
//     Assim a hora não decide nada que o sentido final não decida (sem isto, segurar a que pende e acender logo depois de soltar era um atalho).
// A porta (4ª rodada): só o glifo DIZER grande sobre o arco e a CÓPIA (a casa lisa) ao lado. Não diz quantos fogos. Embaixo da cópia, uma PLACA:
// o dado de Peso parado nela é o gesto de julgamento do capítulo (a Lousa de Pedra, logo antes, ensina: a Casa lê quando o dado pesa na placa).
// A Casa lê, com o fogo parado: os pontos (braseiros acesos) e as linhas (canaletas e calhas por onde o fogo correu). Errou: a recusa e o escuro
// (L3), e tudo volta.
//
// A 4ª RODADA (07/12, a régua nova): de 144 combinações (1 em 144) para um espaço de milhares, e uma ideia que a sala não tinha. FAZER não serve
// (provado abaixo): todo par de pontos vizinhos de FAZER é linha, e então a ordem dos fogos nunca pode decidir nada além de uma corrida. DIZER
// (2, 4, 5, 8; as linhas 2–4, 4–5 e 4–8) tem dois pares de pontos vizinhos SEM linha (2–5 e 5–8): ali a calha tem de se GASTAR, e quem a gasta
// é a ORDEM dos fogos. Duas ideias:
//   1. acender PRIMEIRO, sozinho, o braseiro em que a que pende 5→8 desce (o 8): a poça dela queima no 8 e ela nunca mais leva fogo;
//   2. o 8 aceso «à toa» ainda ganha a linha 4–8, porque ela é uma canaleta FIXA (sempre cheia): o fogo que vem do centro depois a risca.
// O segundo fogo é no 5 (a que pende 4–5 só leva do 5 para o centro).
import { readFileSync, readdirSync } from 'node:fs';

const SRC = readFileSync(new URL('../src/scene/rooms/c2gangorras.ts', import.meta.url), 'utf8');
// o motor: scene.ts e os módulos dele em engine/ (DESIGN.md §145–146). Nos módulos, o estado do createScene chega pelo contexto (`cx.animT`...):
// tira-se o `cx.` para ler o texto como era no scene.ts
const SCENE = [
  readFileSync(new URL('../src/scene/scene.ts', import.meta.url), 'utf8'),
  ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => readFileSync(new URL(`../src/scene/engine/${f}`, import.meta.url), 'utf8')),
].join('\n').replace(/\bcx\./g, '');
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const t0 = Date.now();

// ── a rede e a geometria, lidas da sala ──
const mm = SRC.match(/const REDE = (\{[\s\S]*?\});\s*\/\/ fim da REDE/);
if (!mm) {
  console.log('✗ não achei o bloco `const REDE = {...}; // fim da REDE` em c2gangorras.ts');
  console.log('\nFALHOU');
  process.exit(1);
}
const REDE = JSON.parse(mm[1]);
const { fixas: FIXAS, gang: GANG } = REDE;
const solM = SRC.match(/const SOLUCAO = \{ baixa: \[([\d, ]+)\], fogo: \[([\d, ]+)\] \}/);
const SOL_SALA = solM ? { baixa: solM[1].split(',').map(Number), fogo: solM[2].split(',').map(Number) } : null;
// ── o motor, lido de scene.ts e engine/ ──
const num = (re, nome) => {
  const x = SCENE.match(re);
  if (!x) {
    console.log(`✗ não achei ${nome} no motor (scene.ts e engine/)`);
    fail = true;
    return NaN;
  }
  return +x[1];
};
const PLACE_ANIM = num(/dieState === 'placing' && !altar[^)]*\) \{\s*animT \+= dt \/ ([\d.]+)/, 'a animação do posicionar');
const REST_T = num(/if \(restTimer > ([\d.]+)\) \{\s*dieState = 'rest'/, 'o tempo de repouso do dado');
const PLACE_RANGE = num(/const PLACE_RANGE = ([\d.]+)/, 'PLACE_RANGE');
const R = num(/const R = ([\d.]+);\s*let dieRoll/, 'o raio do dado');
const EYE = num(/const EYE = ([\d.]+)/, 'a altura do olho');
const RECALL = num(/dieState === 'returning'\) \{\s*animT \+= dt \/ ([\d.]+)/, 'o voo do recolher');
const pausaNaCena = /grid\.update\(holdFire \? 0 : dt/.test(SRC) && /if \(holdFire && d\.state === 'hand'\) holdFire = false/.test(SRC) && /holdFire = true;\s*grid\.ignite\(/.test(SRC);

const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const alvoDe = (gg) => ({ p: [...new Set([...(gg.p || []), ...gg.l.flat()])].sort((a, b) => a - b), l: gg.l.map(([a, b]) => ln(a, b)).sort() });
const ALVO = alvoDe(W[REDE.alvo].g);
const PEND = GANG.map((s, k) => k).filter((k) => GANG[k].t === 'PENDE');
const IGUAIS = GANG.map((s, k) => k).filter((k) => GANG[k].t === 'IGUAL');
const outra = (s, x) => (s.e[0] === x ? s.e[1] : s.e[0]);
const inicio = GANG.map((s) => s.baixa);
const nomeG = (k) => GANG[k].e.join('–');

// ══ O MOTOR (por eventos; o tempo em passos de 0,05 s; a ordem de um quadro é a da sala: as corridas terminam, depois o fogo da mão) ══
// `cfg[k]` = a ponta baixa (assentada) da gangorra k; `seq` = os braseiros que a mão acende, em ordem; `gaps[j]` = o tempo do fogo (o relógio
// parado durante a cena do dado queimando) entre a ignição j e a j+1, em passos; Infinity = depois de tudo parar.
// `choose(opts)` decide, quando um braseiro pega PELO FOGO, o que o dado pode estar fazendo numa calha encostada nele (o dado não está na mão):
//   'normal' (a calha como está), 'kill' (o dado em cima, virando: a poça derrama ali e ela se gasta; precisa de T_PESA desde o último fogo da mão),
//   'flip' (o dado em cima e ela JÁ assentada do outro lado: precisa de T_LATE). Superconjunto do que um dado só consegue (vários de uma vez).
const U = 0.05;
const RUN = Math.round(REDE.corre / U);
const T_PESA = Math.min(PLACE_ANIM, 0.1) + REST_T; // (arremessar a 1 m leva ~0,1 s; o dado só pesa parado)
const T_LATE = T_PESA + REDE.vira + REDE.oleo;
const ALVO_P = new Set(ALVO.p);
const ALVO_L = new Set(ALVO.l);
function sim(cfg, seq, gaps, choose = null, alvo = null) {
  const E = [...FIXAS.map(([a, b]) => ({ a, b, g: -1 })), ...GANG.map((s, k) => ({ a: outra(s, cfg[k]), b: cfg[k], g: k }))];
  const lit = Array(9).fill(-1);
  const burnt = new Set();
  const cut = new Set();
  let runs = [];
  let ord = 0;
  let now = 0;
  let last = 0;
  let extra = false; // (um ponto ou uma linha que o alvo não tem: daqui não volta; `alvo` corta a conta aí)
  const ess = [];
  const eff = [...cfg]; // (a montagem que equivale ao que o dado fez segurando: gastar no braseiro que pegou = ter descido para ele)
  const busy = (e) => burnt.has(ln(e.a, e.b)) || cut.has(ln(e.a, e.b)) || runs.some((r) => r.e === e);
  const light = (i, mao) => {
    lit[i] = now;
    if (alvo && !alvo.p.has(i)) extra = true;
    // (o fogo que já corre numa calha não para: chega e risca, mesmo que o braseiro de baixo tenha pegado por outro caminho; é a FireGrid)
    for (const e of E) {
      if (e.g < 0 || (e.a !== i && e.b !== i) || busy(e)) continue;
      let op = 'normal';
      if (!mao && choose) {
        const dt = (now - last) * U;
        const opts = ['normal'];
        if (dt >= T_PESA - 1e-9) opts.push('kill');
        if (dt >= T_LATE - 1e-9) opts.push('flip');
        if (opts.length > 1) op = opts[choose(opts)];
      }
      if (op === 'kill') {
        cut.add(ln(e.a, e.b));
        eff[e.g] = i;
        continue;
      }
      if (op === 'flip') ([e.a, e.b] = [e.b, e.a]), (eff[e.g] = e.b);
      if (e.a !== i) cut.add(ln(e.a, e.b));
    }
    for (const e of E) if (e.a === i && !busy(e)) runs.push({ e, end: now + RUN, o: ord++ });
  };
  let k = 0;
  let next = 0;
  for (let guard = 0; guard < 10000 && !extra; guard++) {
    runs.sort((x, y) => x.end - y.end || x.o - y.o);
    const rEnd = runs.length ? runs[0].end : Infinity;
    if (k < seq.length && (next < rEnd || (next === Infinity && !runs.length))) {
      if (next === Infinity) next = now;
      now = next;
      const i = seq[k];
      if (lit[i] < 0) {
        last = now;
        ess.push(i);
        light(i, true);
      }
      k++;
      next = k < seq.length ? (gaps[k - 1] === Infinity ? Infinity : now + gaps[k - 1]) : Infinity;
      continue;
    }
    if (!runs.length) break;
    const r = runs.shift();
    now = r.end;
    const key = ln(r.e.a, r.e.b);
    burnt.add(key);
    if (alvo && !alvo.l.has(key)) extra = true;
    if (lit[r.e.b] < 0) light(r.e.b, false);
  }
  return { p: lit.map((v, i) => (v >= 0 ? i : -1)).filter((i) => i >= 0), l: [...burnt].sort(), ess, t: lit, extra, eff };
}
const escreveR = (r, a = ALVO) => !r.extra && r.p.join() === a.p.join() && r.l.join() === a.l.join();
// todos os desfechos de um plano, com o dado segurando calhas no meio da corrida (no máximo `maxH` seguradas; a busca corta no 1º ponto a mais)
function desfechos(cfg, seq, gaps, maxH = 2, a = ALVO) {
  const alvo = { p: new Set(a.p), l: new Set(a.l) };
  const out = [];
  const stack = [[]];
  while (stack.length) {
    const pre = stack.pop();
    let idx = 0;
    const pts = [];
    const r = sim(cfg, seq, gaps, (opts) => {
      const c = idx < pre.length ? pre[idx] : 0;
      if (idx >= pre.length) pts.push(opts.length);
      idx++;
      return c;
    }, alvo);
    const nh = pre.filter((x) => x > 0).length;
    out.push({ ...r, holds: nh, pre });
    if (nh < maxH) for (let j = 0; j < pts.length; j++) for (let c = 1; c < pts[j]; c++) stack.push([...pre, ...Array(j).fill(0), c]);
  }
  return out;
}

// ── os planos: as montagens possíveis (as IGUAL em qualquer sentido; as que pendem no da pedra) × as sequências de fogo × as horas ──
const configs = [];
for (let m = 0; m < 1 << IGUAIS.length; m++) {
  const b = [...inicio];
  IGUAIS.forEach((k, j) => {
    if ((m >> j) & 1) b[k] = outra(GANG[k], inicio[k]);
  });
  configs.push(b);
}
const perms = (arr, n) => (n === 0 ? [[]] : arr.flatMap((x) => perms(arr.filter((y) => y !== x), n - 1).map((p) => [x, ...p])));
// as horas que importam: o fogo corre uma calha em RUN passos; os desfechos só mudam quando uma hora cruza um múltiplo de RUN
const G = [2, 8, RUN - 1, RUN, RUN + 1, RUN + 8, 2 * RUN - 1, 2 * RUN, 2 * RUN + 1, 2 * RUN + 8, 3 * RUN - 1, 3 * RUN, 3 * RUN + 1, 3 * RUN + 8, Infinity];
const G4 = [2, RUN, RUN + 1, 2 * RUN + 1, Infinity];
const gapsDe = (n, set) => (n <= 0 ? [[]] : set.flatMap((g) => gapsDe(n - 1, set).map((r) => [g, ...r])));
const fmtCfg = (b) => GANG.map((s, k) => `${outra(s, b[k])}→${b[k]}${s.t === 'PENDE' ? '(pende)' : ''}`).join(', ');
const fmt = (b, ess) => `fogo em ${ess.join(' e depois ')}; ${fmtCfg(b)}`;
const PTS = ALVO.p;

console.log(`── a rede (${GANG.length} gangorras: ${IGUAIS.length} IGUAL e ${PEND.length} que pendem; ${FIXAS.length} canaletas fixas) e o alvo ──`);
check(REDE.alvo === 'dizer' && ALVO.p.join() === '2,4,5,8' && ALVO.l.join() === '2-4,4-5,4-8', `o alvo é DIZER: os pontos ${ALVO.p.join(', ')} e as linhas ${ALVO.l.join(', ')}`);
check(GANG.length === 8 && PEND.length === 3, `oito gangorras, três com pedra (eram cinco: o item 9 pedia duas a mais; a terceira vem da corrida, ver «o tempo»)`);
check(!/«ACENDER|'acender', 'n1'|words: \['acender'/.test(SRC) && !/REDE\.n\b/.test(SRC), 'a porta não diz quantos fogos (nem «ACENDER UM», nem soquete que conta)');
check(/makePlate\(/.test(SRC) && Array.isArray(REDE.placa), 'o julgamento é o dado de Peso na placa embaixo da cópia (o gesto do capítulo; a Lousa de Pedra ensina logo antes)');
check(/if \(lo === null\)[\s\S]{0,400}dieOn\(\)[\s\S]{0,200}pend\.add\(gg\)/.test(SRC) && /grid\.feed\(/.test(SRC), 'a calha que vira quando o braseiro pega: com o dado em cima, gasta; solta, decide ao assentar (a sala faz assim)');

// ══ a solução ══
console.log('── uma resposta só ──');
const sols = new Map();
let nPlanos = 0;
let nSim = 0;
// a chave de uma resposta: a montagem e os fogos da mão que fazem falta (um fogo num braseiro que o fogo do chão acenderia de qualquer jeito,
// com a linha já correndo para ele, não muda nada: tira-se e a resposta continua)
const minimo = (b, ess) => {
  let cur = [...ess];
  for (let ch = true; ch; ) {
    ch = false;
    for (const i of cur) {
      const t = cur.filter((x) => x !== i);
      if (t.length && escreveR(sim(b, t, t.map(() => Infinity).slice(1)))) {
        cur = t;
        ch = true;
        break;
      }
    }
  }
  return cur;
};
for (const b of configs)
  for (let n = 1; n <= 4; n++)
    for (const seq of perms(PTS, n))
      for (const gaps of gapsDe(n - 1, n <= 3 ? G : G4)) {
        nPlanos++;
        const r = sim(b, seq, gaps, null, { p: ALVO_P, l: ALVO_L });
        nSim++;
        if (escreveR(r)) {
          const ess = minimo(b, r.ess);
          const key = `${b.join()}|${ess.join()}`;
          if (!sols.has(key)) sols.set(key, { b, ess, seq, gaps, n: 0 });
          sols.get(key).n++;
        }
      }
const SOLS = [...sols.values()];
check(SOLS.length === 1, `uma resposta só (a montagem e os fogos que de fato acendem, em ordem), entre ${nPlanos} planos (${configs.length} montagens × as sequências de 1 a 4 fogos nos pontos do glifo × as horas entre eles): ${SOLS.map((s) => fmt(s.b, s.ess)).join(' | ')}`);
const S = SOLS[0];
check(S && S.ess.join() === '8,5', 'os fogos: primeiro o 8 (o canto da frente à direita), sozinho; depois o 5 (o meio da direita)');
const viradas = S ? IGUAIS.filter((k) => S.b[k] !== inicio[k]).map(nomeG) : [];
const ficam = S ? IGUAIS.filter((k) => S.b[k] === inicio[k]).map(nomeG) : [];
check(viradas.join() === '2–5,7–8,4–7' && ficam.join() === '0–4,1–2', `viram-se ${viradas.join(', ')}; ficam ${ficam.join(', ')}; as três que pendem ficam na pedra`);
check(!!SOL_SALA && S && SOL_SALA.baixa.join() === S.b.join() && SOL_SALA.fogo.join() === S.ess.join(), 'o `SOLUCAO` da sala (o `skip` e os testes) é esta resposta');
{
  // a hora entre os dois fogos não importa (o 8 sozinho não corre para lugar nenhum): qualquer espera serve; ao contrário, nunca
  const boas = [];
  const ruins = [];
  for (const g of [...G, ...G4]) (escreveR(sim(S.b, [8, 5], [g])) ? boas : ruins).push(g);
  check(ruins.length === 0, `o 8 e depois o 5: escreve com qualquer espera entre os dois (${boas.length} horas testadas, de 0,1 s a depois de parar): não há janela de tempo nem pressa`);
  const inv = [...G].filter((g) => escreveR(sim(S.b, [5, 8], [g])));
  check(inv.length === 0, 'o 5 e depois o 8, com qualquer pressa: nunca (a corrida 5→8 já começou; o fogo que corre não para)');
}
check(![...Array(9).keys()].some((s) => configs.some((b) => escreveR(sim(b, [s], []))) ), 'nenhum fogo só escreve DIZER, em nenhuma montagem («uma ignição», o hábito do Fio e da porta de antes)');

// ══ o dado segurando calhas no meio da corrida (o truque da s16), e o atalho do soltar ══
console.log('── o tempo: segurar uma calha enquanto o fogo corre não abre outra resposta ──');
check(pausaNaCena, 'o fogo da sala não corre durante a cena do dado queimando (o relógio começa com o dado já na mão)');
note(`o dado pesa numa calha no mínimo ${T_PESA.toFixed(2)} s depois de o fogo da mão começar (pode GASTAR a calha que um braseiro alcançado pelo fogo toca, se ela estiver virando com ele em cima); assentada do outro lado, só ${T_LATE.toFixed(2)} s depois (pode LEVAR o fogo ao contrário); o fogo corre uma calha em ${REDE.corre} s`);
{
  const extra = new Set();
  let nd = 0;
  for (const b of configs)
    for (let n = 1; n <= 3; n++)
      for (const seq of perms(PTS, n))
        for (const gaps of gapsDe(n - 1, G4)) {
          for (const r of desfechos(b, seq, gaps, 2)) {
            nd++;
            // (segurar uma calha virada PARA o braseiro que pega é o mesmo que tê-la virado antes: conta como a montagem equivalente)
            if (r.holds && escreveR(r) && !(minimo(r.eff, r.ess).join() === S.ess.join() && r.eff.join() === S.b.join())) extra.add(`${fmt(b, r.ess)} (segurando ${r.holds})`);
          }
        }
  check(extra.size === 0, `segurando até duas calhas no meio da corrida (gastando ou virando, sem contar que o dado é um só), nenhuma resposta nova (${nd} desfechos)${extra.size ? ': ' + [...extra].slice(0, 4).join(' | ') : ''}`);
}
{
  // o atalho do SOLTAR (por que a calha solta decide ao assentar): pôr o dado na ponta do 5 da que pende 5–8 (o óleo vem para o 5), recolher e
  // acender o 5 antes de ela voltar. Com a regra antiga (virando = gasta), a poça queimaria no 5 e a calha morreria sem o 8 primeiro.
  const janela = REDE.vira + REDE.oleo / 2; // (o óleo ainda do lado do 5)
  const mao = RECALL + 0.2; // (o dado volta à mão, troca a face, voa um metro até o 5)
  const velha = SRC.match(/if \(lo === null\)[\s\S]{0,200}/)?.[0] ?? '';
  note(`o atalho do soltar: o óleo ainda está do lado do 5 por ${janela.toFixed(2)} s depois de soltar; recolher e acender o 5 leva uns ${mao.toFixed(1)} s: com a regra antiga caberia`);
  const r = sim(S.b.map((x, k) => (k === GANG.findIndex((s) => s.e.join() === '5,8') ? 8 : x)), [5], []);
  check(!escreveR(r) && r.l.includes('5-8') && /pend\.add/.test(velha + SRC), 'com a regra nova, a que pende solta e ainda voltando, quando o 5 pega, desce do 5 para o 8 ao assentar (risca 5–8): o atalho fecha');
}

// ══ as armadilhas ══
console.log('── as armadilhas ──');
const tudoPlanos = (pred, maxN = 4) => {
  const ok = [];
  for (const b of configs)
    for (let n = 1; n <= maxN; n++)
      for (const seq of perms(PTS, n))
        for (const gaps of gapsDe(n - 1, n <= 3 ? G : G4)) if (pred(b, seq) && escreveR(sim(b, seq, gaps))) ok.push(fmt(b, seq));
  return ok;
};
check(tudoPlanos((b, seq) => seq[0] === 4).length === 0, '«fogo no centro primeiro» (a lição do Fio) não escreve DIZER com nada depois, em nenhuma montagem nem hora: a poça da que pende 4–5 queima no centro');
check(tudoPlanos((b, seq) => seq[0] === 5).length === 0, '«o fogo na ponta alta da que pende» (o 5 primeiro, como a cauda do FAZER de antes): a 5→8 risca a coluna');
{
  const tudo = GANG.map((s, k) => (s.t === 'IGUAL' ? outra(s, inicio[k]) : inicio[k]));
  check(!perms(PTS, 2).some((seq) => escreveR(sim(tudo, seq, [Infinity]))), '«virar todas as gangorras» não escreve com nenhum par de fogos (o 4 vaza pela 0–4 para o 0, o 2 pela 1–2 para o 1)');
  const col = GANG.findIndex((s) => s.e.join() === '2,5');
  const colAo2 = S.b.map((x, k) => (k === col ? 2 : x));
  check(!perms(PTS, 2).concat(perms(PTS, 3)).some((seq) => escreveR(sim(colAo2, seq, seq.map(() => Infinity).slice(1)))), '«a coluna 2–5 gasta no 2» (o outro jeito de fechá-la) não escreve com nenhuma sequência: o 2 só pode pegar pela que pende 4→2, depois do 5');
  // acender os quatro pontos, um depois do outro (a «mão cheia»): só fecha se, por acaso, o 8 vier antes do 5 e o 2 e o 4 forem acesos à toa
  let n4 = 0;
  let ok4 = 0;
  for (const seq of perms(PTS, 4))
    for (const gaps of gapsDe(3, [2, RUN + 1, Infinity])) {
      n4++;
      if (escreveR(sim(S.b, seq, gaps))) ok4++;
    }
  note(`acender os quatro pontos (com as calhas certas), em toda ordem e pressa: ${ok4} de ${n4} escrevem, todos com o 8 antes do 5 e o 2 e o 4 já acesos pelo fogo quando a mão chega (a mão só gasta tempo)`);
}
// o glifo lido ao contrário, e o FAZER da porta de antes
const espelho = (i) => Math.floor(i / 3) * 3 + (2 - (i % 3));
const cabeca = (i) => (2 - Math.floor(i / 3)) * 3 + (i % 3);
const temResposta = (alvo) => {
  const all = [...Array(9).keys()];
  for (const b of configs)
    for (let n = 1; n <= 3; n++)
      for (const seq of perms(alvo.p, n))
        for (const gaps of gapsDe(n - 1, G4)) if (escreveR(sim(b, seq, gaps), alvo)) return true;
  return all.length < 0;
};
{
  const g = W[REDE.alvo].g;
  const esp = alvoDe({ p: g.p.map(espelho), l: g.l.map(([a, b]) => [espelho(a), espelho(b)]) });
  check(!temResposta(esp), 'DIZER lido espelhado (de costas para a porta) não tem resposta (a sala não tem as calhas dele)');
  const cab = alvoDe({ p: g.p.map(cabeca), l: g.l.map(([a, b]) => [cabeca(a), cabeca(b)]) });
  check(cab.p.join() === ALVO.p.join() && cab.l.join() === ALVO.l.join(), '(DIZER de ponta-cabeça é ele mesmo: a confusão de cima e de baixo não existe)');
  note(`(o FAZER da porta de antes ${temResposta(alvoDe(W.fazer.g)) ? 'ainda se escreve nesta rede, e a Casa o recusa: a porta pede DIZER' : 'não se escreve nesta rede'})`);
}
// por que não FAZER: em FAZER, todo par de pontos vizinhos é linha
{
  const viz = (a, b) => a !== b && Math.max(Math.abs(Math.floor(a / 3) - Math.floor(b / 3)), Math.abs((a % 3) - (b % 3))) === 1;
  const semLinha = (gl) => {
    const A = alvoDe(gl);
    const out = [];
    for (const a of A.p) for (const b of A.p) if (a < b && viz(a, b) && !A.l.includes(ln(a, b))) out.push(ln(a, b));
    return out;
  };
  check(semLinha(W.fazer.g).length === 0 && semLinha(W.dizer.g).join() === '2-5,5-8', `por que DIZER e não FAZER: FAZER não tem par de pontos vizinhos sem linha (nenhuma calha para gastar pela ordem); DIZER tem ${semLinha(W.dizer.g).join(' e ')}`);
}

console.log('── cada pista é necessária ──');
{
  const conta = (mod) => {
    const save = GANG.map((s) => ({ ...s }));
    mod();
    const IG = GANG.map((s, k) => k).filter((k) => GANG[k].t === 'IGUAL');
    const cf = [];
    for (let m = 0; m < 1 << IG.length; m++) {
      const b = GANG.map((s) => s.baixa);
      IG.forEach((k, j) => {
        if ((m >> j) & 1) b[k] = outra(GANG[k], b[k]);
      });
      cf.push(b);
    }
    const set = new Set();
    for (const b of cf) for (let n = 1; n <= 3; n++) for (const seq of perms(PTS, n)) for (const gaps of gapsDe(n - 1, G4)) {
      const r = sim(b, seq, gaps);
      if (escreveR(r)) set.add(`${b.join()}|${r.ess.join()}`);
    }
    GANG.splice(0, GANG.length, ...save);
    return set.size;
  };
  for (const k of PEND) {
    const n = conta(() => (GANG[k] = { ...GANG[k], t: 'IGUAL' }));
    check(n > 1, `sem a pedra da ${nomeG(k)} (ela como IGUAL) haveria ${n} respostas`);
  }
  // a canaleta fixa 4→8 como calha IGUAL: o 8 aceso antes a gastaria
  const fx = FIXAS.findIndex(([a, b]) => ln(a, b) === '4-8');
  const savedF = FIXAS.map((f) => [...f]);
  FIXAS.splice(fx, 1);
  GANG.push({ e: [4, 8], t: 'IGUAL', baixa: 8 });
  const IG2 = GANG.map((s, k) => k).filter((k) => GANG[k].t === 'IGUAL');
  let n48 = 0;
  let n48c = 0;
  for (let m = 0; m < 1 << IG2.length; m++) {
    const b = GANG.map((s) => s.baixa);
    IG2.forEach((k, j) => {
      if ((m >> j) & 1) b[k] = outra(GANG[k], b[k]);
    });
    for (let n = 1; n <= 3; n++)
      for (const seq of perms(PTS, n))
        for (const gaps of gapsDe(n - 1, G4))
          if (escreveR(sim(b, seq, gaps))) {
            if (gaps.every((g) => g === Infinity)) n48++;
            else n48c++;
          }
  }
  GANG.pop();
  FIXAS.splice(0, FIXAS.length, ...savedF);
  check(n48 === 0 && n48c > 0, `se a 4–8 fosse calha (e não canaleta fixa), com calma nada escreveria (o 8 aceso antes gasta a poça dela) e só a CORRIDA (o 5 aceso menos de ${REDE.corre} s depois do 8, os dois fogos entrando no centro juntos: ${n48c} planos) passaria: é a canaleta sempre cheia que tira a pressa`);
}

console.log('── o espaço ──');
const P = REDE.passo;
const pos = (i) => [((i % 3) - 1) * P, REDE.zc + (Math.floor(i / 3) - 1) * P];
const segs = [...FIXAS.map(([a, b]) => ({ a, b, nome: `canaleta ${a}→${b}` })), ...GANG.map((s) => ({ a: s.e[0], b: s.e[1], nome: `gangorra ${s.e.join('–')}` }))];
const cruza = (s, t) => {
  if (new Set([s.a, s.b, t.a, t.b]).size < 4) return false;
  const [p1, p2, p3, p4] = [pos(s.a), pos(s.b), pos(t.a), pos(t.b)];
  const d = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return d(p1, p2, p3) * d(p1, p2, p4) < 0 && d(p3, p4, p1) * d(p3, p4, p2) < 0;
};
const cruzes = [];
for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) if (cruza(segs[i], segs[j])) cruzes.push(`${segs[i].nome} × ${segs[j].nome}`);
check(cruzes.length === 0, `nenhuma canaleta passa por baixo de um eixo (nada se cruza)${cruzes.length ? ': ' + cruzes.join('; ') : ''}`);
check(new Set(segs.map((s) => ln(s.a, s.b))).size === segs.length, 'cada par de braseiros tem no máximo uma ligação');
check(segs.every((s) => { const [ra, ca] = [Math.floor(s.a / 3), s.a % 3]; const [rb, cb] = [Math.floor(s.b / 3), s.b % 3]; return Math.max(Math.abs(ra - rb), Math.abs(ca - cb)) === 1; }), 'toda ligação é entre vizinhas (de lado ou na diagonal)');
{
  // as pontas que chegam num braseiro: duas a 45° ficam lado a lado; a folga entre elas, na boca da calha (a `folga` do centro)
  const C = REDE.calha;
  const ang = (a, b) => Math.atan2(pos(b)[1] - pos(a)[1], pos(b)[0] - pos(a)[0]);
  let pior = Infinity;
  for (let i = 0; i < 9; i++) {
    const as = segs.filter((s) => s.a === i || s.b === i).map((s) => ang(i, s.a === i ? s.b : s.a)).sort((x, y) => x - y);
    for (let j = 0; j < as.length; j++) {
      let d = (j + 1 < as.length ? as[j + 1] : as[0] + 2 * Math.PI) - as[j];
      if (as.length < 2) continue;
      pior = Math.min(pior, 2 * C.folga * Math.sin(d / 2) - C.largura);
    }
  }
  check(pior >= -0.02, `as bocas das ligações num braseiro não se encavalam (a menor folga entre duas, na ponta: ${pior.toFixed(2)} m; a 45° elas ficam lado a lado, como a 4–8 e a 5–8 de antes)`);
}
const C = REDE.calha;
const calhas = GANG.map((s) => {
  const [a, b] = [pos(s.e[0]), pos(s.e[1])];
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { s, a, b, D, L: D - 2 * C.folga };
});
check(calhas.every((c) => c.L / 2 - C.morto >= 2 * R - 0.05), `em toda calha cabe o dado (${(2 * R).toFixed(2)} m) entre o eixo (zona morta ${C.morto} m) e a ponta: a mais curta tem ${Math.min(...calhas.map((c) => c.L)).toFixed(2)} m`);
check(C.folga - 0.3 >= 0.25, `as pontas ficam a ${(C.folga - 0.3).toFixed(2)} m do fuste do braseiro (raio 0,3 m)`);
const angC = (c) => (Math.asin(C.ponta / (c.L / 2)) * 180) / Math.PI;
check(calhas.every((c) => angC(c) < 11.4), `a calha inclina no máximo ${Math.max(...calhas.map(angC)).toFixed(1)}° (abaixo dos 11,5° que o motor ainda trata como chão)`);
{
  const ph = SCENE.match(/2: \{ speed: [\d.]+, up: [\d.]+, g: ([\d.]+), e: [\d.]+, fr: ([\d.]+) \}/);
  const vRest = num(/if \(ground && dieV\.length\(\) < ([\d.]+)\) restTimer/, 'o limiar de repouso');
  const [g2, fr2] = ph ? [+ph[1], +ph[2]] : [NaN, NaN];
  const vMax = Math.max(...calhas.map((c) => (g2 * Math.sin((angC(c) * Math.PI) / 180)) / fr2));
  const grip = /const GRIP = ([\d.]+)/.exec(SRC);
  const segura = grip && /clampDie\(p, vel, e, R\) \{[\s\S]{0,600}gg\.top\(p\.x, p\.z\)[\s\S]{0,200}< GRIP\) \{\s*vel\.x = 0;\s*vel\.z = 0;/.test(SRC);
  check(vMax < vRest * 0.8 || (segura && +grip[1] > vRest), `o dado posto numa calha fica onde foi posto${segura ? ` (a calha o segura abaixo de ${grip[1]} m/s; sem isso chegaria a ${vMax.toFixed(2)} m/s)` : ''}`);
}
// alcance: de algum lugar livre do chão, o olho alcança cada ponta de cada calha a menos de PLACE_RANGE, com a linha livre dos braseiros
const BR = 0.3;
const obst = [];
for (let i = 0; i < 9; i++) obst.push({ x: pos(i)[0], z: pos(i)[1] });
const PL = REDE.placa;
const livre = (x, z) => {
  const { RX, Z0, Z1 } = REDE.sala;
  if (Math.abs(x) > RX - 0.3 || z < Z0 + 0.3 || z > Z1 - 0.3) return false;
  if (obst.some((o) => Math.abs(x - o.x) < 0.8 && Math.abs(z - o.z) < 0.8)) return false;
  for (const c of calhas) {
    const u = [(c.b[0] - c.a[0]) / c.D, (c.b[1] - c.a[1]) / c.D];
    const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2];
    const s = (x - m[0]) * u[0] + (z - m[1]) * u[1];
    const t = -(x - m[0]) * u[1] + (z - m[1]) * u[0];
    if (Math.abs(s) < c.L / 2 + 0.3 && Math.abs(t) < C.largura / 2 + 0.3) return false;
  }
  const M = REDE.mirante;
  if (Math.abs(x) < M.x + M.lado && z > M.z0 - 0.3 && z < M.z1 + M.escada) return false;
  return true;
};
const vistaLivre = (o, p) => {
  for (let i = 0; i < 9; i++) {
    const [bx, bz] = pos(i);
    for (let k = 1; k < 30; k++) {
      const t = k / 30;
      const x = o[0] + (p[0] - o[0]) * t;
      const y = o[1] + (p[1] - o[1]) * t;
      const z = o[2] + (p[2] - o[2]) * t;
      if (y < 1.15 && Math.hypot(x - bx, z - bz) < BR) return false;
    }
  }
  return true;
};
let alcanceOk = true;
const piores = [];
for (const c of calhas) {
  for (const sgn of [-1, 1]) {
    const u = [(c.b[0] - c.a[0]) / c.D, (c.b[1] - c.a[1]) / c.D];
    const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2];
    const sAlvo = sgn * (C.morto + (c.L / 2 - C.morto) / 2);
    const alvo = [m[0] + u[0] * sAlvo, C.eixo + 0.08 + C.ponta, m[1] + u[1] * sAlvo];
    let best = Infinity;
    for (let x = -REDE.sala.RX; x <= REDE.sala.RX; x += 0.2)
      for (let z = REDE.sala.Z0; z <= REDE.sala.Z1; z += 0.2) {
        if (!livre(x, z)) continue;
        const d = Math.hypot(alvo[0] - x, alvo[1] - EYE, alvo[2] - z);
        if (d < best && d <= PLACE_RANGE && vistaLivre([x, EYE, z], alvo)) best = d;
      }
    piores.push(`${c.s.e.join('–')} (ponta do ${sgn < 0 ? c.s.e[0] : c.s.e[1]}) ${best.toFixed(2)} m`);
    if (!(best <= PLACE_RANGE - 0.4)) alcanceOk = false;
  }
}
check(alcanceOk, `as duas pontas de cada calha se alcançam do chão livre, com folga de 0,4 m no posicionar (${PLACE_RANGE} m)`);
note(`a mira mais perto de cada ponta: ${piores.join(', ')}`);
{
  // a placa: no chão livre, longe dos braseiros e das calhas (o dado nela não encosta em nada do fogo), e perto da porta
  const [px, pz, ph] = PL;
  let livreP = true;
  for (let x = px - ph; x <= px + ph + 1e-9; x += ph / 4) for (let z = pz - ph; z <= pz + ph + 1e-9; z += ph / 4) if (!livre(x, z)) livreP = false;
  const dB = Math.min(...obst.map((o) => Math.hypot(o.x - px, o.z - pz)));
  check(livreP && dB > 2 && pz - ph > REDE.sala.Z0 + 0.6, `a placa (${px}, ${pz}) fica no chão livre, a ${dB.toFixed(1)} m do braseiro mais perto e na frente da parede da porta, embaixo da cópia`);
}
{
  const M = REDE.mirante;
  const olho = [0, M.y + EYE, M.z0 + 0.4];
  const chama = 1.95;
  let folga = Infinity;
  for (const alvo of [REDE.parede.modelo, REDE.parede.copia]) {
    const p = [alvo[0], alvo[1] - alvo[2] / 2, REDE.sala.Z0];
    for (let i = 0; i < 9; i++) {
      const [bx, bz] = pos(i);
      const t = (bz - olho[2]) / (p[2] - olho[2]);
      if (t <= 0 || t >= 1) continue;
      const x = olho[0] + (p[0] - olho[0]) * t;
      if (Math.abs(x - bx) > 0.6) continue;
      folga = Math.min(folga, olho[1] + (p[1] - olho[1]) * t - chama);
    }
  }
  check(folga > 0.3, `do mirante, o pé do modelo e da cópia passa ${folga.toFixed(2)} m acima das chamas acesas`);
  const dep = calhas.map((c) => {
    const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2];
    return (Math.atan2(olho[1] - C.eixo, Math.hypot(m[0] - olho[0], m[1] - olho[2])) * 180) / Math.PI;
  });
  check(Math.min(...dep) >= 14, `do mirante (olho a ${olho[1].toFixed(1)} m), a calha mais longe é vista ${Math.min(...dep).toFixed(0)}° para baixo`);
  check(REDE.parede.modelo[1] + REDE.parede.modelo[2] / 2 < REDE.sala.TETO - 0.15 && REDE.parede.modelo[1] - REDE.parede.modelo[2] / 2 > 2.75, 'DIZER fica sobre o arco (acima de 2,65 m) e abaixo do teto');
}

// ══ a régua (docs/DIFICULDADE.md §1, L1) ══
console.log('── a sorte e testar à força ──');
// o custo de uma tentativa (a L3 repõe tudo: cada tentativa refaz a montagem inteira): virar k calhas (~5 s cada: andar, pôr, ver virar,
// recolher), cada fogo da mão ~3 s (trocar a face, mirar, a cena), o fogo correr, pôr o dado na placa (~4 s, andar até a porta), a leitura
// (0,6 s), a recusa (3 s) e o escuro (2,5 s)
const T_VIRA = 5;
const custo = (b, seq) => {
  const k = IGUAIS.filter((i) => b[i] !== inicio[i]).length;
  const r = sim(b, seq, seq.map(() => Infinity).slice(1));
  const fogo = Math.max(0, ...r.t.filter((v) => v >= 0)) * U + REDE.corre;
  return k * T_VIRA + 3 * seq.length + fogo + 4 + 0.6 + 3 + 2.5;
};
const sensatos = [];
for (const b of configs) for (let n = 1; n <= 4; n++) for (const seq of perms(PTS, n)) sensatos.push({ b, seq });
const nS = sensatos.length;
const cMed = sensatos.reduce((a, x) => a + custo(x.b, x.seq), 0) / nS;
const nAll = configs.length * [1, 2, 3, 4].reduce((a, n) => a + perms([...Array(9).keys()], n).length, 0);
const T_PENSAR = 12 * 60; // (estimado: um jogador bom, que fez tudo antes e não conhece a solução)
note(`N: ${configs.length} montagens × ${nS / configs.length} sequências de 1 a 4 fogos nos pontos do glifo = ${nS} tentativas que mudam o que se lê (com os nove braseiros: ${nAll})`);
const p1 = 1 / nS;
check(p1 <= 1 / 1000, `p1 = 1 em ${nS} (a lei: no máximo 1 em 1000); com os nove braseiros, 1 em ${nAll}`);
const tAcaso = ((nS + 1) / 2) * cMed;
note(`T acaso: ${((nS + 1) / 2).toFixed(0)} tentativas de ~${cMed.toFixed(0)} s ≈ ${(tAcaso / 3600).toFixed(1)} h`);
// T ideal (o melhor testador que não lê, só com o «não» da Casa): testa primeiro o que custa menos (menos viradas, menos fogos)
{
  const ord = [...sensatos].sort((x, y) => custo(x.b, x.seq) - custo(y.b, y.seq));
  let tt = 0;
  let i = 0;
  for (; i < ord.length; i++) {
    tt += custo(ord[i].b, ord[i].seq);
    if (escreveR(sim(ord[i].b, ord[i].seq, ord[i].seq.map(() => Infinity).slice(1)))) break;
  }
  note(`T ideal (testa primeiro as mais baratas, só com o «não»): ${i + 1} tentativas, ~${(tt / 3600).toFixed(1)} h; T pensar ~${T_PENSAR / 60} min`);
  check(tt >= 5 * T_PENSAR, `testar à força custa ${(tt / T_PENSAR).toFixed(0)} vezes o pensar (a lei: 5 vezes)`);
}
// o andarilho cego: ações ao acaso (virar uma IGUAL, acender um braseiro, pôr o dado na placa); a placa julga e a recusa repõe tudo
{
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const NA = IGUAIS.length + 9 + 1;
  let acoes = 0;
  let julg = 0;
  let acertos = 0;
  const LIM = 3e6;
  let b = [...inicio];
  let seq = [];
  while (acoes < LIM) {
    acoes++;
    const a = Math.floor(rnd() * NA);
    if (a < IGUAIS.length) {
      const k = IGUAIS[a];
      // (virar só muda alguma coisa se nenhuma ponta dela já pegou; o andarilho não sabe, e conta a ação)
      if (!seq.length) b[k] = outra(GANG[k], b[k]);
      else {
        const r = sim(b, seq, seq.map(() => Infinity).slice(1));
        if (r.t[GANG[k].e[0]] < 0 && r.t[GANG[k].e[1]] < 0) b[k] = outra(GANG[k], b[k]);
      }
    } else if (a < IGUAIS.length + 9) seq.push(a - IGUAIS.length);
    else {
      julg++;
      if (escreveR(sim(b, seq, seq.map(() => Infinity).slice(1)))) acertos++;
      b = [...inicio];
      seq = [];
    }
  }
  const porAcerto = acoes / Math.max(1, acertos);
  const T_ACAO = 3; // s (andar até a calha ou o braseiro, uma ação; a recusa e o escuro já somam mais)
  note(`o andarilho cego (${NA} ações ao acaso): em ${LIM.toExponential(0)} ações, ${julg} julgamentos e ${acertos} acerto(s): ~${porAcerto.toExponential(1)} ações por acerto, ~${((porAcerto * T_ACAO) / 86400).toFixed(0)} dias a ${T_ACAO} s cada`);
  check(porAcerto * T_ACAO >= 5 * T_PENSAR, `o andarilho cego custa ${((porAcerto * T_ACAO) / T_PENSAR).toFixed(0)} vezes o pensar`);
}
// quem pensou pela metade
{
  // (a) quem sabe ler a rede (as calhas de fora descem PARA os pontos, as linhas descem a partir do fogo) mas não a ORDEM: testa os pares de fogos
  const pares = perms(PTS, 2);
  const certos = pares.filter((seq) => escreveR(sim(S.b, seq, [Infinity])));
  note(`quem acerta as calhas mas não a ordem: ${pares.length} pares (e ${PTS.length} fogos sós), ${certos.length} certo: ~${((pares.length + PTS.length + 1) / 2).toFixed(1)} tentativas de ~${custo(S.b, [8, 5]).toFixed(0)} s ≈ ${((((pares.length + PTS.length + 1) / 2) * custo(S.b, [8, 5])) / 60).toFixed(0)} min (o elo mais fraco: quem entende as calhas já entendeu quase tudo)`);
  // (b) quem entendeu «o 8 primeiro, depois o 5» e não olhou as calhas de fora nem a coluna 2–5
  const resto = configs.filter((b) => !escreveR(sim(b, [8, 5], [Infinity])) || b.join() === S.b.join());
  note(`quem entendeu os dois fogos e testa as montagens: ${configs.length} (${((configs.length + 1) / 2).toFixed(1)} na média, ~${((((configs.length + 1) / 2) * custo(S.b, [8, 5])) / 60).toFixed(0)} min; o fogo mostra a calha que vazou)`);
  // o que cada erro mostra
  const mostra = (nome, seq) => {
    const r = sim(S.b, seq, seq.map(() => Infinity).slice(1));
    const mais = [...r.p.filter((i) => !ALVO_P.has(i)), ...r.l.filter((l) => !ALVO_L.has(l))];
    const faltam = [...ALVO.p.filter((i) => !r.p.includes(i)), ...ALVO.l.filter((l) => !r.l.includes(l))];
    note(`${nome} (com as calhas certas): acende ${r.p.join(',')} e risca ${r.l.join(',') || 'nada'}${mais.length ? `; a mais: ${mais.join(', ')}` : ''}${faltam.length ? `; faltam: ${faltam.join(', ')}` : ''}`);
  };
  mostra('«fogo no centro»', [4]);
  mostra('«o 5 e depois o 8»', [5, 8]);
  mostra('«o 8 e depois o centro»', [8, 4]);
  mostra('«o 8 e depois o 2»', [8, 2]);
}
note('a régua (DIFICULDADE.md §2): I 3 (acender primeiro para GASTAR uma calha; o braseiro aceso «à toa» ainda ganha a linha pela canaleta fixa; a porta não diz quantos) · O 2 (o objetivo se lê, o como não: a canaleta 4→8 parece pedir que o 8 seja aceso por ela) · M 2 (o peso orienta, a ordem do fogo gasta) · Inf 1 · F 3 = 11, faixa 3');
console.log(`  (${nSim} simulações, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);

console.log(fail ? '\nFALHOU' : '\nOK: As Gangorras (4ª rodada) têm uma resposta só (o 8 sozinho, depois o 5), nenhum fogo só fecha, segurar calhas no meio da corrida não abre atalho, e testar à força custa horas.');
process.exit(fail ? 1 : 0);
