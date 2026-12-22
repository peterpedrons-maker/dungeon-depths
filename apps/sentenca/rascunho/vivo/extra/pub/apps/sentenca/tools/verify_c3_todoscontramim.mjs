// Verifica «Todos Contra Mim», a s17 do capítulo 3 (o fim do capítulo; DESIGN.md §217; PUZZLES.md Sala 61): o tribunal dos ecos e a porta-puzzle.
// Lê o bloco SALA de src/scene/rooms/c3todoscontramim.ts (a mesma fonte do jogo) e prova:
//  1. A LEITURA: cada testemunha olha uma coisa só, sem dúvida (nada no caminho do olhar, nada perto do alvo dela visto de onde ela está), as
//     cadeiras giram bem (o giro se nota), as placas não ficam no caminho de um olhar, a frase da porta e o altar têm a parede livre, a porta também.
//  2. A REGRA (o modelo do jogo, `pegouFogo` na sala): quando um braseiro PEGA FOGO (o dado entra na cesta apagada), quem olha para ele VIU; quem olha
//     para uma testemunha que ergue a chama REPETE (o boato), em cascata. O que já arde, ou já está erguido, ninguém vê acontecer. Num acendimento o
//     dado está na cesta: só o ECO pode segurar uma placa (uma por vez). A Casa aceita se a casa da porta diz o nome do braseiro e as sete VIRAM ele.
//     · a resposta é ÚNICA: só o braseiro QUATRO serve (com os outros dois nomes, nenhum plano é aceito), e a ordem dos acendimentos é uma só;
//     · os HÁBITOS e as leituras erradas dão contradição ou nenhuma resposta (seção 3);
//  3. A FORÇA BRUTA (a régua, docs/DIFICULDADE.md L1): quantas respostas a Casa julga, a chance de acertar ao acaso, o tempo do testador ideal que não
//     lê e o de quem entendeu as regras mas não pensa a ordem.
// Uso: node tools/verify_c3_todoscontramim.mjs  (termina com OK ou FALHOU)
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c3todoscontramim.ts', import.meta.url), 'utf8');
const a = src.indexOf('const SALA = {');
const b = src.indexOf('; // fim da SALA', a);
if (a < 0 || b < 0) throw new Error('não achei o bloco SALA');
const SALA = JSON.parse(src.slice(a + 'const SALA = '.length, b));
const W = SALA.testemunhas;
const BR = SALA.braseiros;
const { X0, X1, Z0, Z1 } = SALA.caixa;
const PORTA = SALA.caixa.porta;
let ok = true;
const falha = (m) => {
  ok = false;
  console.log('  ✗ ' + m);
};
const confere = (c, m) => (c ? console.log('  ✓ ' + m) : falha(m));

// ══ 1. A LEITURA ══
console.log('1. A leitura (o que cada testemunha olha, sem dúvida)');
const pos = (id) => {
  const w = W.find((q) => q.id === id);
  if (w) return [w.x, w.z];
  const q = BR.find((q) => q.id === id);
  return [q.x, q.z];
};
const segD = (p, s, t) => {
  const dx = t[0] - s[0];
  const dz = t[1] - s[1];
  const L2 = dx * dx + dz * dz;
  let u = ((p[0] - s[0]) * dx + (p[1] - s[1]) * dz) / L2;
  u = Math.max(0, Math.min(1, u));
  return Math.hypot(p[0] - s[0] - u * dx, p[1] - s[1] - u * dz);
};
const ang = (s, t) => Math.atan2(t[0] - s[0], t[1] - s[1]);
const dA = (x, y) => {
  let d = Math.abs(x - y) % (2 * Math.PI);
  return d > Math.PI ? 2 * Math.PI - d : d;
};
const DEG = 180 / Math.PI;
const objs = [...W.map((w) => [w.id, [w.x, w.z]]), ...BR.map((q) => [q.id, [q.x, q.z]])];
let worstD = 99;
let worstA = 999;
let minTurn = 999;
let pior = '';
for (const w of W) {
  const me = [w.x, w.z];
  const dirs = [];
  for (const t of [w.olha, w.virada]) {
    const T = pos(t);
    dirs.push(ang(me, T));
    for (const [k, O] of objs) {
      if (k === w.id || k === t) continue;
      const d = segD(O, me, T);
      const aa = dA(ang(me, O), ang(me, T)) * DEG;
      if (d < worstD) {
        worstD = d;
        pior = `${w.id}→${t} passa a ${d.toFixed(2)} m de ${k}`;
      }
      worstA = Math.min(worstA, aa);
    }
  }
  minTurn = Math.min(minTurn, dA(dirs[0], dirs[1]) * DEG);
}
confere(worstD >= 1.0, `nada no caminho de um olhar: a coisa mais perto de um fio fica a ${worstD.toFixed(2)} m (${pior}; o mínimo é 1,0 m)`);
confere(worstA >= 12, `de onde cada testemunha está, nenhuma outra coisa fica a menos de ${worstA.toFixed(1)}° do alvo dela (o mínimo é 12°)`);
confere(minTurn >= 40, `toda cadeira gira pelo menos ${minTurn.toFixed(0)}° com a placa (o giro se nota de longe; o mínimo é 40°)`);
// as placas: dentro da sala, longe das cadeiras, dos braseiros, dos marcos, das outras placas e dos fios
{
  let pd = 99;
  let pdPropria = 99;
  let ps = 99;
  let dentro = true;
  const marcos = BR.map((q) => [q.x + q.marco[0], q.z + q.marco[1]]);
  for (const w of W) {
    const p = w.placa;
    if (p[0] - SALA.placa < X0 + 0.3 || p[0] + SALA.placa > X1 - 0.3 || p[1] - SALA.placa < Z0 + 0.3 || p[1] + SALA.placa > Z1 - 1.5) dentro = false;
    for (const [k, O] of objs) if (k !== w.id) pd = Math.min(pd, Math.hypot(p[0] - O[0], p[1] - O[1]) - SALA.placa - (W.some((q) => q.id === k) ? SALA.disco + 0.14 : 0.66));
    for (const m of marcos) pd = Math.min(pd, Math.hypot(p[0] - m[0], p[1] - m[1]) - SALA.placa - 0.25);
    for (const v of W) if (v !== w) pd = Math.min(pd, Math.hypot(p[0] - v.placa[0], p[1] - v.placa[1]) - 2 * SALA.placa);
    for (const v of W) for (const t of [v.olha, v.virada]) ps = Math.min(ps, segD(p, [v.x, v.z], pos(t)));
    // (e a própria cadeira dela: a placa fica ao lado, encostada no aro do disco, mas fora dele)
    pdPropria = Math.min(pdPropria, Math.hypot(p[0] - w.x, p[1] - w.z) - SALA.placa - SALA.disco - 0.14);
  }
  confere(dentro, 'as sete placas ficam dentro da sala, longe das paredes e da entrada');
  confere(pd >= 0.15, `cada placa fica a ${pd.toFixed(2)} m (ou mais) de qualquer outra cadeira, braseiro, marco ou outra placa`);
  confere(pdPropria >= 0.05, `e ao lado da própria cadeira, fora do aro (a ${pdPropria.toFixed(2)} m dele, ou mais): a placa é dela`);
  confere(ps >= 0.5, `nenhuma placa fica no caminho de um olhar (a mais perto, a ${ps.toFixed(2)} m de um fio)`);
}
// as paredes livres: a frase da porta (ao sul da porta) e o altar (ao norte), e o caminho até a porta
{
  const F = SALA.frase;
  const zA = F.z0 + 0.5;
  const zB = F.z0 - (F.palavras.length - 1) * F.passo - 0.5;
  const coisas = [...W.map((w) => [w.x, w.z, SALA.disco + 0.14]), ...W.map((w) => [w.placa[0], w.placa[1], SALA.placa]), ...BR.map((q) => [q.x, q.z, 0.66])];
  const livre = (x0, x1, z0, z1) => coisas.every(([x, z, r]) => x + r < x0 || x - r > x1 || z + r < z0 || z - r > z1);
  confere(livre(X0, X0 + 2.0, zB, zA), `a frase da porta (parede oeste, z de ${zA.toFixed(1)} a ${zB.toFixed(1)}) se lê de 2 m da parede, sem nada na frente`);
  confere(livre(X0, X0 + SALA.altar.d + 1.4, SALA.altar.z - SALA.altar.w / 2 - 0.6, SALA.altar.z + SALA.altar.w / 2 + 0.6), 'o altar (parede oeste, ao norte da porta) tem a frente livre');
  confere(livre(X0, X0 + 2.4, PORTA - 1.3, PORTA + 1.3), 'a porta tem a frente livre');
  confere(zB > PORTA + 1.35 && SALA.altar.z + SALA.altar.w / 2 < PORTA - 1.4, 'a frase fica ao sul da porta e o altar ao norte, sem tocar no aro dela');
  const inBox = [...W.map((w) => [w.x, w.z]), ...BR.map((q) => [q.x, q.z])].every(([x, z]) => x > X0 + 1.2 && x < X1 - 1.2 && z > Z0 + 3.5 && z < Z1 - 3);
  confere(inBox, 'as cadeiras e os braseiros ficam dentro da sala (longe das paredes, da entrada e do altar)');
}

// ══ 2. A REGRA E A RESPOSTA ══
console.log('\n2. A regra e a resposta');
const N = W.length;
const IDX = Object.fromEntries(W.map((w, i) => [w.id, i]));
const BIX = Object.fromEntries(BR.map((q, i) => [q.id, i]));
const NP = N; // (uma placa por testemunha)
// o modelo: `look(i, held)` = para onde i olha com a placa `held` (ou -1) pesada pelo eco; estados: 0 calada, 1+b viu o braseiro b, 9 repetiu
const alvo = (i, held) => (held === i ? W[i].virada : W[i].olha);
function acende(ws0, held, b, regra = 'acontece') {
  const ws = ws0.slice();
  const bid = BR[b].id;
  let nivel = [];
  for (let i = 0; i < N; i++)
    if (ws[i] === 0 && alvo(i, held) === bid) {
      ws[i] = 1 + b;
      nivel.push(W[i].id);
    }
  if (regra === 'semboato') return ws;
  while (nivel.length) {
    const prox = [];
    for (let i = 0; i < N; i++)
      if (ws[i] === 0 && nivel.includes(alvo(i, held))) {
        ws[i] = 9;
        prox.push(W[i].id);
      }
    nivel = prox;
  }
  return ws;
}
const CERTO = BIX[SALA.certo];
const aceita = (ws, nome) => ws.every((v) => v === 1 + nome);
// O PLANO no nível das ações (o dado e o eco): dado ∈ {mão, fogo no braseiro b, placa p}; eco ∈ {nada, fogo em b, placa p}. Ações: pôr o dado
// (Fogo num braseiro, Peso numa placa), recolher, recolher com o DE NOVO (o eco passa para onde o dado estava) e o eco que não faz nada (desfaz o
// eco). Um braseiro PEGA FOGO quando o dado entra nele apagado (nem o dado nem o eco nele).
const NB = BR.length;
const FOGO = (q) => q; // 0..NB-1
const PLACA = (p) => 100 + p;
function planos(nome, opt = {}) {
  const start = { ws: Array(N).fill(0), die: -1, eco: -1 };
  const key = (s) => s.ws.join('') + '|' + s.die + '|' + s.eco;
  const seen = new Map([[key(start), { prev: null, a: null }]]);
  let q = [start];
  const sols = [];
  for (let d = 0; q.length && d < (opt.maxD ?? 40); d++) {
    const nq = [];
    for (const s of q) {
      const acts = [];
      if (s.die === -1) {
        for (let k = 0; k < NB; k++) if (!opt.so || opt.so === k) acts.push([`fogo ${BR[k].id}`, FOGO(k)]);
        for (let p = 0; p < NP; p++) acts.push([`peso ${W[p].id}`, PLACA(p)]);
        if (s.eco !== -1) acts.push(['desfaz o eco', 'limpa']);
      } else {
        acts.push(['recolhe', 'rec']);
        if (!(opt.ecoSoNoFogo && s.die >= 100)) acts.push(['DE NOVO', 'eco']);
      }
      for (const [nomeA, t] of acts) {
        let { ws, die, eco } = s;
        if (t === 'rec') die = -1;
        else if (t === 'eco') {
          eco = die;
          die = -1;
        } else if (t === 'limpa') eco = -1;
        else {
          die = t;
          if (t < 100 && s.eco !== t) ws = acende(ws, eco >= 100 ? eco - 100 : -1, t, opt.regra);
        }
        if (ws.some((v) => v !== 0 && v !== 1 + nome)) continue; // (estragou: só a recusa recomeça)
        const ns = { ws, die, eco };
        const k = key(ns);
        if (seen.has(k)) continue;
        seen.set(k, { prev: key(s), a: nomeA });
        if (aceita(ws, nome)) sols.push(k);
        nq.push(ns);
      }
    }
    if (sols.length) {
      const path = (k) => {
        const out = [];
        while (k) {
          const e = seen.get(k);
          if (!e.a) break;
          out.unshift(e.a);
          k = e.prev;
        }
        return out;
      };
      return { ok: true, d: d + 1, n: sols.length, plano: path(sols[0]), estados: seen.size };
    }
    q = nq;
  }
  return { ok: false, estados: seen.size };
}
// as sequências de acendimentos (a placa que o eco segura em cada um), canônicas: cada passo = quem passou a ver
function sequencias(nome, regra = 'acontece', maxK = 9) {
  const out = new Map();
  const rec = (ws, seq) => {
    if (aceita(ws, nome)) {
      const k = seq.map((s) => s.g).join(' · ');
      if (!out.has(k)) out.set(k, seq.map((s) => s.h));
      return;
    }
    if (seq.length >= maxK) return;
    const vistos = new Set();
    for (let h = -1; h < NP; h++) {
      const ws2 = acende(ws, h, nome, regra);
      if (ws2.some((v) => v !== 0 && v !== 1 + nome)) continue;
      const g = ws2.map((v, i) => (v && !ws[i] ? W[i].id : '')).join('');
      if (!g || vistos.has(g)) continue;
      vistos.add(g);
      seq.push({ g, h: h < 0 ? '—' : W[h].id });
      rec(ws2, seq);
      seq.pop();
    }
  };
  rec(Array(N).fill(0), []);
  return [...out.entries()];
}
const nomeDe = (k) => BR[k].nome.replace('n', '');
const P = planos(CERTO);
confere(P.ok, `com o nome ${nomeDe(CERTO)} (o braseiro ${SALA.certo}) a Casa aceita: o plano mais curto tem ${P.d} ações (${P.n} planos desse tamanho, ${P.estados} estados vistos)`);
if (P.ok) console.log('     ' + P.plano.join(' → '));
for (let k = 0; k < NB; k++) {
  if (k === CERTO) continue;
  const Q = planos(k, { maxD: 60 });
  confere(!Q.ok, `com o nome ${nomeDe(k)} (o braseiro ${BR[k].id}) nenhum plano é aceito (${Q.estados} estados: a sala inteira)`);
}
const S = sequencias(CERTO);
confere(S.length === 1, `a ordem dos acendimentos é uma só: ${S.map(([k, h]) => `${k}  [o eco em ${h.join(', ')}]`).join(' | ')}`);
const K = S.length ? S[0][1].length : 0;
confere(K === 5 && S.length && S[0][1][0] !== '—', `são ${K} acendimentos, e já o 1º com o eco segurando uma cadeira (o dado acende)`);

// ══ 3. AS IDEIAS: os hábitos e as leituras erradas ══
console.log('\n3. As ideias (o que cai)');
// (a) «quem ergueu viu»: se repetir contasse como ver, a sala se resolveria acendendo dois braseiros, sem virar ninguém (o que a Casa recusa)
{
  const ws1 = acende(acende(Array(N).fill(0), -1, BIX.Z), -1, CERTO);
  const todos = ws1.every((v) => v !== 0);
  const viram = ws1.filter((v) => v === 1 + CERTO).length;
  confere(todos && viram < N, `acender o ${BR[BIX.Z].nome.replace('n', '')} e o ${nomeDe(CERTO)}, sem virar ninguém, ergue as sete chamas (todos contra mim), mas só ${viram} viram o ${nomeDe(CERTO)}: a Casa recusa (repetir não é ver)`);
}
// (b) «a testemunha vê o que arde»: virar a cadeira para um fogo que já arde não faz nada
{
  let ws = acende(Array(N).fill(0), -1, CERTO); // (o fogo aceso, o eco nele, o dado vira as cadeiras: nenhum acontecimento novo)
  const antes = ws.filter((v) => v).length;
  confere(antes < N, `com o eco segurando o fogo do ${nomeDe(CERTO)} e o dado virando as cadeiras, ninguém novo ergue (${antes} de ${N}): o hábito do capítulo (o eco mantém o fogo) não serve`);
  const Q = planos(CERTO, { ecoSoNoFogo: true, maxD: 60 });
  confere(!Q.ok, `com o eco só nos braseiros (nunca numa placa), nenhum plano é aceito (${Q.estados} estados)`);
}
// (c) a 1ª coisa que se faz (acender o certo, sem nada virado) já estraga
{
  const ws = acende(Array(N).fill(0), -1, CERTO);
  const est = ws.map((v, i) => (v === 9 ? W[i].id : '')).join('');
  confere(est.length > 0, `acender o ${nomeDe(CERTO)} primeiro, sem nada virado: ${est} repete (o boato) e a tentativa já está perdida`);
}
// (d) a ordem «de quem é olhado primeiro» (o caminho do boato, do braseiro para fora) estraga
{
  const seq = S.length ? S[0][1] : [];
  const inv = [seq[0], ...seq.slice(1).reverse()];
  let ws = Array(N).fill(0);
  let estragou = false;
  for (const h of inv) {
    ws = acende(ws, h === '—' ? -1 : IDX[h], CERTO);
    if (ws.some((v) => v === 9)) estragou = true;
  }
  confere(estragou, `a ordem ao contrário (${inv.join(', ')}: primeiro quem é olhado) faz alguém repetir`);
}
// (e) sem o boato, a ordem não importaria: é ele que a decide (a informação está em QUEM OLHA QUEM)
{
  const S2 = sequencias(CERTO, 'semboato');
  confere(S2.length > 1, `sem o boato haveria ${S2.length} ordens (é o boato, quem olha quem, que fixa a ordem)`);
}
// (f) toda virada é necessária: se uma cadeira virada não olhasse o braseiro certo, não haveria resposta
{
  let todas = true;
  for (let i = 0; i < N; i++) {
    if (W[i].virada !== SALA.certo && W[i].olha !== SALA.certo) todas = false;
  }
  confere(todas, 'cada testemunha olha o braseiro certo numa das duas posições (as cinco viradas e as duas paradas): é o que nomeia o braseiro');
  for (let k = 0; k < NB; k++) {
    if (k === CERTO) continue;
    const quem = W.filter((w) => w.olha !== BR[k].id && w.virada !== BR[k].id).map((w) => w.id);
    confere(quem.length > 0, `o ${nomeDe(k)} não serve: ${quem.join(', ')} nunca o olham`);
  }
}

// ══ 4. A FORÇA BRUTA (L1) ══
console.log('\n4. A força bruta (docs/DIFICULDADE.md, L1)');
// os estados que a Casa pode julgar: todos os vetores de testemunhas que se alcançam (com qualquer braseiro e qualquer placa), vezes os nomes
const alc = new Set();
{
  const fila = [Array(N).fill(0)];
  alc.add(fila[0].join(''));
  while (fila.length) {
    const ws = fila.pop();
    for (let k = 0; k < NB; k++)
      for (let h = -1; h < NP; h++) {
        const w2 = acende(ws, h, k);
        const s = w2.join('');
        if (!alc.has(s)) {
          alc.add(s);
          fila.push(w2);
        }
      }
  }
}
const NOMES = 6; // (quem não lê escreve qualquer número de UM a CINCO, ou nada)
const Njulg = alc.size * NOMES;
console.log(`  a Casa pode ser perguntada sobre ${alc.size} estados das sete × ${NOMES} escritas na casa = ${Njulg} respostas; aceita 1 (p1 = 1 em ${Njulg})`);
confere(Njulg >= 1000, 'p1 ≤ 1/1000');
// o programa ao acaso: k acendimentos, cada um com um braseiro e uma placa (ou nenhuma) escolhidos ao acaso, e um nome ao acaso
const ESC = NB * (NP + 1);
const contaAceitos = (k) => {
  let m = new Map([[Array(N).fill(0).join(''), 1]]);
  for (let s = 0; s < k; s++) {
    const m2 = new Map();
    for (const [ks, c] of m) {
      const ws = ks.split('').map(Number);
      for (let b2 = 0; b2 < NB; b2++)
        for (let h = -1; h < NP; h++) {
          const w2 = acende(ws, h, b2).join('');
          m2.set(w2, (m2.get(w2) || 0) + c);
        }
    }
    m = m2;
  }
  return m.get(Array(N).fill(1 + CERTO).join('')) || 0;
};
const acc5 = contaAceitos(5);
const p5 = acc5 / ESC ** 5 / NOMES;
// o custo de uma tentativa: cada acendimento ~30 s (andar, o Peso na placa, o DE NOVO, o Fogo no braseiro, recolher), o nome a giz, tentar abrir e o
// escuro (~25 s)
const c = (k) => 30 * k + 25;
const h = (s) => (s / 3600).toFixed(1).replace('.', ',') + ' h';
console.log(`  ao acaso, com 5 acendimentos (o mínimo): ${acc5} programas aceitos em ${ESC}^5 × ${NOMES} nomes: 1 em ${Math.round(1 / p5).toLocaleString('pt-BR')}; chutando, ~${h(c(5) / p5)}`);
// o testador ideal que não lê: tenta os programas dos mais curtos para os mais longos (cada um com os seis nomes); a sala só diz «não»
{
  let tempo = 0;
  for (let k = 1; k <= 4; k++) tempo += ESC ** k * NOMES * c(k);
  tempo += ((ESC ** 5 * NOMES) / (acc5 + 1)) * c(5);
  const pensar = 40 * 60;
  console.log(`  o testador ideal que não lê (todos os programas curtos antes): ~${h(tempo)} (${Math.round(tempo / pensar).toLocaleString('pt-BR')} vezes o pensar, ~40 min)`);
  confere(tempo >= 8 * pensar && tempo >= 3 * 3600, 'T ideal ≥ 8 × T pensar e mais de 3 h (fim de capítulo)');
}
// quem pensou pela metade: entendeu tudo (o boato, ver é ver acontecer, o eco na placa, o braseiro certo), mas não pensa a ORDEM: a cada acendimento
// escolhe uma cadeira ao acaso entre as que ainda não viram; vê na hora quando alguém repete, e recomeça (tentar abrir, o escuro). A média em
// muitas ordens ao acaso:
{
  let s0 = 12345;
  const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  let tot = 0;
  let tent = 0;
  const RUNS = 4000;
  for (let r = 0; r < RUNS; r++) {
    const proibido = new Set(); // (os prefixos que ele já viu estragar)
    for (;;) {
      tent++;
      let ws = Array(N).fill(0);
      let pref = '';
      let deu = false;
      for (;;) {
        const cand = [];
        for (let h2 = -1; h2 < NP; h2++) {
          if (h2 >= 0 && ws[h2] !== 0) continue;
          if (proibido.has(pref + '|' + h2)) continue;
          cand.push(h2);
        }
        if (!cand.length) break;
        const h2 = cand[Math.floor(rnd() * cand.length)];
        const w2 = acende(ws, h2, CERTO);
        tot += 30;
        if (w2.some((v) => v === 9)) {
          proibido.add(pref + '|' + h2);
          break;
        }
        if (w2.join('') === ws.join('')) {
          proibido.add(pref + '|' + h2);
          continue;
        }
        pref += '|' + h2;
        ws = w2;
        if (aceita(ws, CERTO)) {
          deu = true;
          break;
        }
      }
      tot += 40; // (o nome a giz e tentar abrir; ou o escuro da recusa e voltar)
      if (deu) break;
    }
  }
  console.log(`  quem entendeu as regras e não pensa a ordem: ~${(tent / RUNS).toFixed(1).replace('.', ',')} tentativas, ~${Math.round(tot / RUNS / 60)} min (o elo fraco: ele já fez o pensar das regras, que é o grosso)`);
}

console.log(ok ? '\nOK' : '\nFALHOU');
process.exit(ok ? 0 : 1);
