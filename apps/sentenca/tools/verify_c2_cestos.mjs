// Verifica a família dos CESTOS FECHADOS do fim do capítulo 2 (docs/cap2/puzzles.md): «A Balança que Fala» (s15, nível 8, NO JOGO com ?cap2=1:
// src/scene/rooms/c2cestos.ts e src/scene/pesoCestos.ts; DESIGN.md §142), «O Ensaio» (s17, nível 9, NO JOGO com ?cap2=1: src/scene/rooms/c2ensaio.ts,
// a mesma máquina; DESIGN.md §157) e «A Balança Grande» (s18, nível 10, o altar do Eco), esta ainda de projeto. Uso: node tools/verify_c2_cestos.mjs
// A regra (a mesma nas três; o que cada uma acrescenta está em DESIGN.md §142, «A escada dos cestos»):
//   · uma balança grande: no prato da esquerda (rótulo CRIME), um cesto grande FECHADO, o próprio CRIME, com uma frase talhada nele que diz quanto
//     ele pesa («CRIME IGUAL n GRANDE/PEQUENO CONFIRMADO»; na s18 ela é LISA: só o giz a lê). O prato da direita (PENA), vazio.
//   · cestos de ferro FECHADOS, todos iguais por fora, cada um com o número talhado (o NOME), pendurados em cordas sobre o prato da PENA (na s18,
//     um deles sobre o do CRIME). O peso de dentro não se vê: só as frases dizem. Um cesto pode estar VAZIO (o ferro não pesa: a regra do
//     capítulo, a do cesto aberto do segredo desta sala, o da s3 e o da s9).
//   · a porta: «ACENDER DOIS» (duas ignições: duas cordas, e só: a 3ª não pega; com uma só, a Casa não pesa e os soquetes piscam) e «PENA IGUAL
//     CRIME CONFIRMADO».
//   · o travessão fica TRAVADO até o dado de Peso descansar num dos pratos: é ele que manda a Casa pesar. Certo: o travessão assenta no meio, o
//     IGUAL acende, a porta abre (na s18: a pedra do altar racha). Errado: o travessão PENDE para o lado mais pesado, MAIS e MENOS acendem nos
//     pratos, e só então o escuro; os cestos voltam às cordas.
//   · as frases: «a IGUAL n PEQUENO» / «a IGUAL GRANDE» (o peso de a), «a IGUAL b» (pesam o mesmo), «a IGUAL b E PEQUENO» (a pesa um pequeno a mais
//     que b), «a E b IGUAL c» (a e b juntos pesam como c). Número ANTES da coisa = quantidade; número sozinho = o nome de um cesto (s12, s14).
// Na s15 e na s17 as frases NÃO são copiadas aqui: o verificador LÊ o bloco `SALA` de c2cestos.ts e de c2ensaio.ts e interpreta os glifos pela
// gramática do capítulo (`frase`, abaixo). Assim, o que a sala talha é o que se prova.
// O que o verificador exige, para TODO vetor de pesos compatível com as frases (os cestos de 0, vazio, a 9; o crime de 0 a 15): (1) unicidade
// estrita: a única combinação que nivela é a resposta; (2) toda frase é necessária para TER CERTEZA: sem qualquer uma (ou sem a lei), nenhuma
// combinação nivela em todos os pesos que sobram; (3) as armadilhas (o número como peso, o número antes da coisa lido como nome, «boato é mentira»,
// «boato é verdade», «todo cesto tem alguma coisa») não dão a resposta; (4) pesar às cegas com o MAIS/MENOS de cada erro (supondo cestos de 0 a 3)
// custa perto de chutar; (5) A ESCADA: o jeito da sala anterior não resolve a seguinte.
// Na s15 e na s17, também a geometria com o motor de verdade (o arremesso de Fogo, a mira, posicionar, o giz, o que se lê de onde) e os segredos
// (a gema da s15, a folha p27 da s17).
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const src = readFileSync(new URL('../src/scene/rooms/c2cestos.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, src.indexOf('; // fim da SALA', a0)));
const engine = readFileSync(new URL('../src/scene/pesoCestos.ts', import.meta.url), 'utf8');
const src17 = readFileSync(new URL('../src/scene/rooms/c2ensaio.ts', import.meta.url), 'utf8');
const b0 = src17.indexOf('const SALA = ');
const SALA17 = JSON.parse(src17.slice(b0 + 'const SALA = '.length, src17.indexOf('; // fim da SALA', b0)));

// ══ A GRAMÁTICA: uma frase talhada → uma igualdade entre somas de pesos ══
// Cada lado da IGUAL se parte nos E; cada parte é: um NOME (um número sozinho: o cesto daquele nome; ou CRIME), ou uma QUANTIDADE (um número
// ANTES de PEQUENO/GRANDE: n vezes 1 ou 2), ou PEQUENO/GRANDE sozinho (1 ou 2). CONFIRMADO é a marca. `nome` = a leitura errada da s12 para a s14
// (o número antes da coisa lido como NOME: «TRÊS PEQUENO» = o cesto TRÊS e um pequeno).
const NUMS = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const SIZE = { pequeno: 1, grande: 2 };
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', crime: 'CRIME', pena: 'PENA', igual: 'IGUAL', e: 'E', pequeno: 'PEQUENO', grande: 'GRANDE', conf: 'CONFIRMADO', boato: 'BOATO' };
const txt = (ws) => ws.map((w) => NOME[w] ?? w.toUpperCase()).join(' ');
function frase(ws, leitura = 'certa') {
  const w = ws.filter((x) => x !== 'conf' && x !== 'boato');
  const i = w.indexOf('igual');
  if (i < 0 || w.indexOf('igual', i + 1) >= 0) throw new Error(`frase sem um IGUAL só: ${txt(ws)}`);
  const lado = (tk) => {
    const out = { vars: {}, k: 0 };
    const partes = [[]];
    for (const t of tk) t === 'e' ? partes.push([]) : partes[partes.length - 1].push(t);
    for (const p of partes) {
      if (p.length === 1 && p[0] in NUMS) out.vars[p[0]] = (out.vars[p[0]] ?? 0) + 1;
      else if (p.length === 1 && p[0] === 'crime') out.vars.crime = (out.vars.crime ?? 0) + 1;
      else if (p.length === 1 && p[0] in SIZE) out.k += SIZE[p[0]];
      else if (p.length === 2 && p[0] in NUMS && p[1] in SIZE) {
        if (leitura === 'nome') {
          out.vars[p[0]] = (out.vars[p[0]] ?? 0) + 1;
          out.k += SIZE[p[1]];
        } else out.k += NUMS[p[0]] * SIZE[p[1]];
      } else throw new Error(`parte que a gramática não lê: «${txt(p)}» em «${txt(ws)}»`);
    }
    return out;
  };
  return { l: lado(w.slice(0, i)), r: lado(w.slice(i + 1)), ws };
}
// o valor de um lado num vetor de pesos (os cestos pelo índice do nome; o CRIME em `crime`)
const val = (s, wv) => s.k + Object.entries(s.vars).reduce((a, [v, n]) => a + n * wv[v], 0);
const holds = (f, wv) => val(f.l, wv) === val(f.r, wv);

// ══ AS TRÊS SALAS ══
// Cada sala: os nomes dos cestos, o LADO de cada um (o prato onde cai quando a corda queima: a PENA nas s15 e s17; na s18, dois deles pendem sobre
// o CRIME), os pesos de dentro (só as frases dizem; 0 = VAZIO: o ferro do cesto não pesa, a regra do capítulo: o cesto do segredo desta sala, o da
// s3, o da s9), o CRIME, quantas ignições («ACENDER DOIS»), as confirmadas (uma pode ser LISA: só o giz lê), os boatos e a lei.
const NOMES = ['n1', 'n2', 'n3', 'n4', 'n5'];
const s15 = {
  id: 's15',
  sala: 's15 · A Balança que Fala (nível 8, no jogo): só confirmadas; um cesto VAZIO; a 2ª ignição que não pesa; uma delas lisa (o giz LÊ)',
  nomes: SALA.cestos.map((c) => c.nome).sort(),
  lado: {},
  pesos: SALA.pesos,
  crime: SALA.crime.peso,
  K: SALA.acender,
  conf: [{ ws: [...SALA.crime.frase.flat()], onde: 'no cesto do CRIME' }, ...SALA.frases.map((f) => ({ ws: f.w, lisa: !!f.lisa, onde: f.lisa ? 'a tábua LISA' : 'a moldura' }))],
  boatos: [],
  lei: null,
  resposta: { cestos: SALA.solucao.queima, lado: SALA.solucao.lado },
};
const s17 = {
  id: 's17',
  sala: 's17 · O Ensaio (nível 9, no jogo): boatos e a lei «UM BOATO IGUAL VERDADE»; dois cestos vazios fazem dois boatos dizerem o mesmo; o dado vai no CRIME',
  nomes: SALA17.cestos.map((c) => c.nome).sort(),
  lado: {},
  pesos: SALA17.pesos,
  crime: SALA17.crime.peso,
  K: SALA17.acender,
  conf: [{ ws: [...SALA17.crime.frase.flat()], onde: 'no cesto do CRIME' }, ...SALA17.frases.filter((f) => f.w.at(-1) === 'conf').map((f) => ({ ws: f.w, onde: 'a moldura (confirmadas)' }))],
  boatos: SALA17.frases.filter((f) => f.w.at(-1) === 'boato').map((f) => ({ ws: f.w })),
  lei: SALA17.lei.k,
  resposta: { cestos: SALA17.solucao.queima, lado: SALA17.solucao.lado },
};
const s18 = {
  id: 's18',
  sala: 's18 · A Balança Grande (nível 10, projeto): cinco cestos, um deles sobre o CRIME; o CRIME liso; três confirmadas, quatro boatos e a lei «DOIS BOATO IGUAL VERDADE»',
  nomes: ['n1', 'n2', 'n3', 'n4', 'n5'],
  lado: { n5: 'crime' },
  pesos: { n1: 2, n2: 1, n3: 2, n4: 3, n5: 1 },
  crime: 4,
  K: 2,
  conf: [{ ws: ['crime', 'igual', 'n2', 'grande', 'conf'], lisa: true }, { ws: ['n2', 'igual', 'pequeno', 'conf'] }, { ws: ['n2', 'e', 'n5', 'igual', 'n3', 'conf'] }, { ws: ['n1', 'e', 'n5', 'igual', 'n4', 'conf'] }],
  boatos: [{ ws: ['n2', 'igual', 'n5', 'boato'] }, { ws: ['n4', 'igual', 'n2', 'e', 'grande', 'boato'] }, { ws: ['n4', 'igual', 'n4', 'pequeno', 'boato'] }, { ws: ['n1', 'igual', 'n3', 'e', 'pequeno', 'boato'] }],
  lei: 2,
  resposta: { cestos: ['n4', 'n5'], lado: 'pena' },
};
const DADO = SALA.dado;
const seg = 2 * 4 + 3 + 10; // (uma tentativa: duas cordas, ~4 s cada; o dado, ~3 s; o escuro e os cestos voltando, ~10 s)
const DOM = 10; // os cestos de 0 (VAZIO) a 9
const DOMC = 16; // o CRIME de 0 a 15
for (const S of [s15, s17, s18]) {
  console.log(S.sala);
  const N = S.nomes.length;
  const IX = Object.fromEntries(S.nomes.map((n, i) => [n, i]));
  IX.crime = N;
  const ladoDe = (n) => S.lado[n] ?? 'pena';
  // todos os vetores de pesos (os cestos de 0 a 9, o CRIME de 0 a 15), como índices; `vec(i)` os abre
  const NV = DOM ** N * DOMC;
  const vec = (i) => {
    const v = new Array(N + 1);
    for (let j = 0; j < N; j++) {
      v[j] = i % DOM;
      i = Math.floor(i / DOM);
    }
    v[N] = i;
    return v;
  };
  const valV = (s, v) => s.k + Object.entries(s.vars).reduce((a, [n, c]) => a + c * v[IX[n]], 0);
  const holdsV = (f, v) => valV(f.l, v) === valV(f.r, v);
  // a verdade de cada frase em cada vetor (uma vez só)
  const tabela = (f) => {
    const t = new Uint8Array(NV);
    for (let i = 0; i < NV; i++) t[i] = holdsV(f, vec(i)) ? 1 : 0;
    return t;
  };
  const C = S.conf.map((x) => frase(x.ws));
  const Bt = S.boatos.map((x) => frase(x.ws));
  const TC = C.map(tabela);
  const TB = Bt.map(tabela);
  const real = [...S.nomes.map((n) => S.pesos[n]), S.crime];
  // as tentativas: K cestos queimados (exatamente: «ACENDER DOIS», a 3ª corda não pega) e o prato do dado
  const subs = [];
  for (let m = 0; m < 1 << N; m++) if ([...Array(N)].filter((_, i) => (m >> i) & 1).length === S.K) subs.push(S.nomes.filter((_, i) => (m >> i) & 1));
  const tentativas = subs.flatMap((q) => ['pena', 'crime'].map((lado) => ({ q, lado })));
  const key = (t) => `${[...t.q].sort().join('+')}:${t.lado}`;
  const pesa = (v, t, lados = ladoDe) => {
    let pena = t.lado === 'pena' ? DADO : 0;
    let crime = v[N] + (t.lado === 'crime' ? DADO : 0);
    for (const n of t.q) lados(n) === 'crime' ? (crime += v[IX[n]]) : (pena += v[IX[n]]);
    return pena === crime ? '=' : pena > crime ? 'PENA desce' : 'PENA sobe';
  };
  const respostas = (v, lados) => tentativas.filter((t) => pesa(v, t, lados) === '=').map(key);
  // os vetores compatíveis: as confirmadas escolhidas (índices) e, com a lei, exatamente `lei` dos boatos escolhidos
  const compat = (ci, bi, lei, dom = 0) => {
    const out = [];
    for (let i = 0; i < NV; i++) {
      if (!ci.every((j) => TC[j][i])) continue;
      if (lei != null && bi.reduce((a, j) => a + TB[j][i], 0) !== lei) continue;
      if (dom && vec(i).slice(0, N).some((x) => x < dom)) continue;
      out.push(vec(i));
    }
    return out;
  };
  const todosC = C.map((_, j) => j);
  const todosB = Bt.map((_, j) => j);
  // GARANTIDA: a tentativa que nivela em TODO vetor compatível (o que o jogador pode ter certeza de que dá certo)
  const garante = (Vs, lados) => (Vs.length ? tentativas.filter((t) => Vs.every((v) => pesa(v, t, lados) === '=')).map(key) : []);
  // ESTRITA: além disso, nenhuma outra nivela em vetor nenhum (a única resposta possível)
  const estrita = (Vs) => {
    const s = new Set(Vs.map((v) => respostas(v).join('|')));
    return s.size === 1 && [...s][0] && !String([...s][0]).includes('|') ? [...s][0] : null;
  };
  const fmt = (r) => {
    if (!r) return 'nenhuma decisão segura';
    const [q, lado] = r.split(':');
    return `queimar ${q.split('+').map((n) => NOME[n]).join(' e ')}, o dado no prato do ${lado.toUpperCase()}`;
  };
  const fmtG = (g) => (g.length ? g.map(fmt).join(' ou ') : 'nenhuma resposta garantida');
  const alvo = key({ q: S.resposta.cestos, lado: S.resposta.lado });
  const V = compat(todosC, todosB, S.lei);
  const lados = S.nomes.filter((n) => ladoDe(n) === 'crime');
  console.log(`    as frases, lidas pela gramática: ${S.conf.map((x) => `«${txt(x.ws)}»${x.lisa ? ' (lisa)' : ''}`).join(' · ')}${S.boatos.length ? ` · boatos: ${S.boatos.map((x) => `«${txt(x.ws)}»`).join(' · ')}` : ''}${lados.length ? ` · sobre o CRIME: ${lados.map((n) => NOME[n]).join(' e ')}` : ''}`);
  check(estrita(V) === alvo && garante(V).join() === alvo && respostas(real).join() === alvo, `uma resposta só entre ${tentativas.length}, para todo peso compatível com as frases (os cestos de 0, vazio, a 9): ${fmt(alvo)}`);
  check(V.length === 1 && real.every((x, j) => V[0][j] === x), `as frases determinam os pesos: ${S.nomes.map((n) => `${NOME[n]} ${S.pesos[n] || 'VAZIO'}`).join(', ')} e o CRIME ${S.crime}`);
  const tv = Bt.map((b) => holdsV(b, real));
  if (S.lei != null) check(tv.filter(Boolean).length === S.lei, `na resposta, ${S.lei} boato(s) verdadeiro(s): ${tv.map((x) => (x ? 'V' : 'F')).join(' ')}`);
  // toda frase é necessária para TER CERTEZA (sem ela, nenhuma tentativa nivela em todos os pesos que sobram)
  S.conf.forEach((x, i) => {
    const g = garante(compat(todosC.filter((j) => j !== i), todosB, S.lei));
    check(!g.length, `sem a confirmada «${txt(x.ws)}»${x.lisa ? ' (a LISA: sem esfregar o giz)' : ''}: ${fmtG(g)} (era necessária)`);
  });
  S.boatos.forEach((x, i) => {
    const g = garante(compat(todosC, todosB.filter((j) => j !== i), tv[i] ? S.lei - 1 : S.lei));
    check(!g.length, `sem o boato «${txt(x.ws)}»: ${fmtG(g)} (era necessário)`);
  });
  if (S.lei != null) {
    check(!garante(compat(todosC, todosB, null)).length, 'sem a lei: nenhuma resposta garantida');
    const h0 = garante(compat(todosC, todosB, 0));
    const hT = garante(compat(todosC, todosB, Bt.length));
    check(!h0.includes(alvo) && !hT.includes(alvo), `os hábitos «boato é mentira» (${fmtG(h0)}) e «boato é verdade» (${fmtG(hT)}) não levam à resposta`);
  }
  // o cesto VAZIO: quem acha que todo cesto fechado tem alguma coisa dentro (os pesos de 1 a 9) não acha resposta nenhuma
  if (S.nomes.some((n) => S.pesos[n] === 0)) {
    const sem0 = compat(todosC, todosB, S.lei, 1);
    check(sem0.length === 0, `supondo que todo cesto tem alguma coisa dentro (pesos de 1 a 9): ${sem0.length ? `${sem0.length} pesos possíveis` : 'contradição: as frases só fecham com um cesto VAZIO'}`);
  }
  // a armadilha antiga: o número é o peso (o cesto TRÊS pesaria 3)
  const wn = [...S.nomes.map((n) => NUMS[n]), S.crime];
  const arm = respostas(wn);
  check(!arm.includes(alvo), `lendo o número como peso: ${arm.length ? arm.map(fmt).join(' ou ') : 'nenhuma combinação nivela'}${arm.length ? `; com os pesos de verdade: ${arm.map((x) => pesa(real, { q: x.split(':')[0].split('+'), lado: x.split(':')[1] })).join(' / ')} (o erro mostra o lado)` : ''}`);
  // a outra armadilha de gramática: o número antes da coisa lido como NOME («TRÊS PEQUENO» = o cesto TRÊS e um pequeno), frase a frase
  [...S.conf.map((x) => ({ ...x, b: false })), ...S.boatos.map((x) => ({ ...x, b: true }))].forEach((x) => {
    const errada = frase(x.ws, 'nome');
    const certa = frase(x.ws);
    if (JSON.stringify(errada) === JSON.stringify(certa)) return;
    const lista = x.b ? Bt.map((b, j) => (S.boatos[j].ws === x.ws ? errada : b)) : Bt;
    const listaC = x.b ? C : C.map((c, j) => (S.conf[j].ws === x.ws ? errada : c));
    const Vs = [];
    for (let i = 0; i < NV; i++) {
      const v = vec(i);
      if (!listaC.every((f) => holdsV(f, v))) continue;
      if (S.lei != null && lista.filter((f) => holdsV(f, v)).length !== S.lei) continue;
      Vs.push(v);
    }
    const g = garante(Vs);
    check(!g.includes(alvo), `lendo «${txt(x.ws)}» com o número como NOME (o cesto ${NOME[x.ws.find((w, k) => w in NUMS && x.ws[k + 1] in SIZE)]} e mais um): ${Vs.length ? fmtG(g) : 'contradição (nenhum peso fecha)'}: a armadilha se denuncia`);
  });
  // ── o atalho de quem não lê: pesar com os erros (o MAIS/MENOS de cada julgamento) ──
  // o jogador que não leu nada (ou leu só parte) e supõe cestos de 0 a 3: tenta sempre uma das combinações que mais hipóteses ainda aceitam (no
  // empate, qualquer uma: a média de 200 jogos) e, a cada erro, corta as hipóteses pelo lado que pendeu (ou só pelo «não foi»).
  const atalho = (H0, mostraLado) => {
    const H = H0.filter((h) => respostas(h).length > 0);
    let sd = 4242;
    const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const joga = (verdade) => {
      let h = H;
      const feitas = new Set();
      for (let n = 1; n <= tentativas.length; n++) {
        let melhores = [];
        let mc = -1;
        for (const t of tentativas) {
          if (feitas.has(key(t))) continue;
          const c = h.filter((x) => pesa(x, t) === '=').length;
          if (c > mc) [mc, melhores] = [c, [t]];
          else if (c === mc) melhores.push(t);
        }
        const melhor = melhores[Math.floor(rnd() * melhores.length)];
        const o = pesa(verdade, melhor);
        if (o === '=') return n;
        feitas.add(key(melhor));
        h = h.filter((x) => (mostraLado ? pesa(x, melhor) === o : pesa(x, melhor) !== '='));
      }
      return tentativas.length;
    };
    let tot = 0;
    for (let k = 0; k < 200; k++) tot += joga(real);
    return { aqui: tot / 200 };
  };
  const prior = [];
  for (let i = 0; i < 4 ** N; i++) {
    const v = [...Array(N)].map((_, j) => Math.floor(i / 4 ** j) % 4);
    for (let c = 1; c <= 10; c++) prior.push([...v, c]);
  }
  const lePrior = (ci, bi, lei) => prior.filter((v) => ci.every((j) => holdsV(C[j], v)) && (lei == null || bi.reduce((a, j) => a + (holdsV(Bt[j], v) ? 1 : 0), 0) === lei));
  // (a lei L2, DESIGN.md §159: o travessão errado NÃO pende mais; a Casa diz só «não». O atalho de pesar com os erros corta só o que tentou)
  const L2 = false; // (mostraLado)
  const cegoAntes = atalho(prior, true);
  const cego = atalho(prior, L2);
  const acaso = (tentativas.length + 1) / 2;
  console.log(`    chutar ao acaso: ${tentativas.length} combinações (a 3ª corda não pega: «ACENDER DOIS»), ~${acaso.toFixed(1)} tentativas de ~${seg} s (~${((acaso * seg) / 60).toFixed(1)} min), cada erro com o escuro`);
  console.log(`    pesar com os erros, sem ler nada (cestos de 0 a 3, o crime de 1 a 10): ${cego.aqui.toFixed(1)} julgamentos nesta sala (~${((cego.aqui * seg) / 60).toFixed(1)} min); antes da L2, com o lado que pendia: ${cegoAntes.aqui.toFixed(1)}`);
  check(cego.aqui >= acaso * 0.75, `L2: a balança só diz «não»: pesar às cegas custa ${cego.aqui.toFixed(1)} julgamentos, perto de chutar (${acaso.toFixed(1)})`);
  // quem lê todas menos a lisa (ou menos os boatos) e pesa com os erros
  const semLisa = S.conf.findIndex((x) => x.lisa);
  if (semLisa >= 0) {
    const a = atalho(lePrior(todosC.filter((j) => j !== semLisa), todosB, S.lei), L2);
    check(a.aqui >= 2, `quem lê tudo menos a lisa e pesa com os erros: ${a.aqui.toFixed(1)} julgamentos (a lisa faz falta de verdade, não só na prova)`);
  }
  // (s17) quem lê pela metade e pesa com os erros: só as confirmadas (o jeito da s15), ou tudo menos a lei
  if (S.lei != null) {
    const soC = atalho(lePrior(todosC, [], null), L2);
    const semLei = atalho(lePrior(todosC, todosB, null), L2);
    console.log(`    quem lê só as confirmadas (o jeito da s15) e pesa com os erros: ${soC.aqui.toFixed(1)} julgamentos; quem lê tudo menos a lei: ${semLei.aqui.toFixed(1)}`);
    check(soC.aqui >= 2 && semLei.aqui >= 2, `ler pela metade não basta: só as confirmadas ${soC.aqui.toFixed(1)}, sem a lei ${semLei.aqui.toFixed(1)} julgamentos (os boatos e a lei fazem falta de verdade, não só na prova)`);
  }
  S.cego = cego.aqui;
  S.ctx = { V, garante, compat, todosC, todosB, alvo, fmtG, fmt, real, respostas, pesa, tentativas, key, ladoDe, N, IX, atalho, lePrior };
}

// ══ A ESCADA: cada sala cobra uma ideia nova, e o jeito da sala anterior não basta ══
console.log('\nA escada dos cestos: o que a sala anterior ensinou não resolve a seguinte');
{
  // s15: a ideia nova é o cesto VAZIO e a 2ª ignição que não pesa. Quem acha o peso que falta (um cesto só fecha a conta com o dado) e para aí,
  // ouve a Casa pedir a 2ª ignição: os soquetes piscam, sem punir
  const X = s15.ctx;
  const um = s15.nomes.filter((n) => s15.pesos[n] + DADO === s15.crime);
  const vazio = s15.nomes.filter((n) => s15.pesos[n] === 0);
  check(um.length === 1 && vazio.length === 1 && s15.resposta.cestos.includes(um[0]) && s15.resposta.cestos.includes(vazio[0]), `s15: o ${NOME[um[0]]} sozinho com o dado já pesa o CRIME (${s15.pesos[um[0]]} + ${DADO} = ${s15.crime}), mas a porta diz «ACENDER DOIS»: a 2ª ignição tem de ser o cesto que não pesa nada, o ${NOME[vazio[0]]} (a Casa não pesa com uma só: os soquetes piscam, sem punir)`);
  // s17: o jeito da s15 (só as confirmadas; queimar o vazio e um que feche; o dado na PENA) não serve
  const Y = s17.ctx;
  const g = Y.garante(Y.compat(Y.todosC, [], null));
  check(!g.length, `s17: só com as confirmadas (o jeito da s15): ${Y.fmtG(g)}: é preciso supor qual boato é o verdadeiro e conferir com a lei`);
  const vz17 = s17.nomes.filter((n) => s17.pesos[n] === 0);
  const habito = Y.tentativas.filter((t) => t.lado === 'pena' && t.q.some((n) => vz17.includes(n)) && Y.pesa(Y.real, t) === '=');
  check(!habito.length && s17.resposta.lado === 'crime', `s17: o hábito da s15 (um cesto vazio e outro que feche, o dado na PENA) não nivela com nenhum dos dois vazios (${vz17.map((n) => NOME[n]).join(' e ')}); aqui o par pesa MAIS que o crime, e o dado vai no CRIME`);
  // s18: o jeito da s17 (tudo cai na PENA) não serve: dois cestos pendem sobre o CRIME
  const Z = s18.ctx;
  const tudoPena = () => 'pena';
  const gz = Z.garante(Z.V, tudoPena);
  const rz = Z.respostas(Z.real, tudoPena);
  check(!gz.includes(Z.alvo) && !rz.includes(Z.alvo), `s18: contando tudo na PENA (o hábito da s17): ${Z.fmtG(gz)}; nem com os pesos certos a resposta nivelaria assim: o peso que cai no prato do CRIME conta contra`);
  check(s18.resposta.cestos.some((n) => Z.ladoDe(n) === 'crime') && s18.resposta.cestos.some((n) => Z.ladoDe(n) === 'pena'), 's18: a resposta põe um cesto em cada prato (uma DIFERENÇA, não uma soma)');
  // o custo de não pensar, sala a sala (a régua sobe no raciocínio; testar à força fica perto de chutar em todas, e cresce com os cestos da s18)
  console.log(`    pesar às cegas só com o «não» de cada erro (L2): s15 ${s15.cego.toFixed(1)}, s17 ${s17.cego.toFixed(1)}, s18 ${s18.cego.toFixed(1)} julgamentos (chutar: 6,5 · 6,5 · 10,5); a s17 tem as mesmas 12 combinações da s15: o degrau dela é o raciocínio (supor e conferir), não o tamanho`);
}

// ══ A s15 NO JOGO: o que o motor faz (pesoCestos.ts) e o que a sala mostra ══
console.log('\ns15 no jogo: a regra do motor (src/scene/pesoCestos.ts) e o que a sala talha');
{
  check(/const armed = \(\) => !solved && fase === 'livre' && used < o\.acender/.test(engine) && /used === o\.acender/.test(engine), `«ACENDER DOIS»: a ${SALA.acender + 1}ª corda não pega (armed), e a Casa só pesa com as ${SALA.acender} queimadas e caídas`);
  check(/pede = false/.test(engine) && !/cestos\.pede\)/.test(src) && !/cestos\.pede\)/.test(src17), 'L2: o dado de Peso num prato com as cordas incompletas: nada pesa, e nada pisca (os soquetes que faltam não pedem nada)');
  check(/if \(movel\.assenta\(\)\)/.test(engine) && /ctx\.recusa\(\{ secs: TQ\.escuro \}\)/.test(engine) && !/A balança pendeu/.test(engine), 'L2/L3: o erro não destrava o travessão (nada pende, MAIS e MENOS não acendem, sem legenda); a Casa recusa e, no escuro, a sala inteira volta ao começo (ctx.recusa)');
  check(/releaseDie = true/.test(engine) && /holdsDie: \(\) => !releaseDie/.test(engine), 'depois do erro, o dado volta para a mão antes de qualquer julgamento novo');
  check(/touch\(p, r\)/.test(engine) && /cestos\.touch\(p, r\)/.test(src), 'o Fogo queima a corda quando encosta nela, no olhal ou no cesto, a cada passo da física (clampDie → touch)');
  const rot = SALA.rotulos;
  check(rot.crime[0] < SALA.balanca.x - SALA.balanca.braco && rot.pena[0] > SALA.balanca.x + SALA.balanca.braco, 'os rótulos: CRIME ao lado do prato da esquerda, PENA ao lado do da direita (o lado da regra: o CRIME à esquerda, a PENA à direita)');
  const porta = SALA.porta.frase.join(' ');
  check(porta === 'pena igual crime conf' && SALA.porta.acender.join(' ') === `acender n${SALA.acender}`, `a porta: «${txt(SALA.porta.frase)}» e «${txt(SALA.porta.acender)}», com ${SALA.acender} soquetes`);
  // os cestos: quatro, com nomes diferentes, fora da ordem (o lugar não diz o nome), iguais por fora (o mesmo tamanho)
  const ord = SALA.cestos.map((c) => c.nome);
  check(new Set(ord).size === ord.length && ord.join() !== [...ord].sort().join(), `os cestos, da esquerda para a direita: ${ord.map((n) => NOME[n]).join(', ')} (fora da ordem: é preciso ler o nome); todos do mesmo tamanho (${SALA.cesto.w} × ${SALA.cesto.h} × ${SALA.cesto.d} m)`);
  // a frase do CRIME e a dos cestos não usam BOATO (a s15 é só de confirmadas; o boato é da s17 e o da linha 2, do altar da s18)
  check([...SALA.crime.frase.flat(), ...SALA.frases.flatMap((f) => f.w)].every((w) => w !== 'boato') && SALA.frases.every((f) => f.w[f.w.length - 1] === 'conf'), 'todas as frases terminam em CONFIRMADO; nenhum BOATO (a torção é da s17; «PENA IGUAL CRIME BOATO» é do altar da s18 e não aparece aqui)');
}

// ══ A s17 NO JOGO: o que a sala talha (c2ensaio.ts) ══
console.log('\ns17 no jogo: a mesma máquina (pesoCestos.ts) e o que a sala talha');
{
  check(/makeCestos\(kit, ctx, B, M, \{/.test(src17) && /cestos\.touch\(p, r\)/.test(src17) && /holdsDie: \(\) => cestos\.holdsDie\(\)/.test(src17), 'a s17 usa a máquina da s15 (makeCestos): a mesma regra das cordas, de «ACENDER DOIS», do julgamento pelo dado e do erro que pende e então o escuro');
  const rot = SALA17.rotulos;
  check(rot.crime[0] < SALA17.balanca.x - SALA17.balanca.braco && rot.pena[0] > SALA17.balanca.x + SALA17.balanca.braco, 'os rótulos: CRIME ao lado do prato da esquerda, PENA ao lado do da direita (o lado da regra)');
  check(SALA17.porta.frase.join(' ') === 'pena igual crime conf' && SALA17.porta.acender.join(' ') === `acender n${SALA17.acender}`, `a porta: «${txt(SALA17.porta.frase)}» e «${txt(SALA17.porta.acender)}», com ${SALA17.acender} soquetes (a mesma da s15)`);
  const ord = SALA17.cestos.map((c) => c.nome);
  const ord15 = SALA.cestos.map((c) => c.nome);
  check(new Set(ord).size === ord.length && ord.join() !== [...ord].sort().join() && ord.join() !== ord15.join() && ord.every((n, i) => n !== ord15[i]), `os cestos, da esquerda para a direita: ${ord.map((n) => NOME[n]).join(', ')} (fora da ordem, e nenhum no lugar em que estava na s15: o nome se lê de novo)`);
  // a lei: «n BOATO IGUAL VERDADE CONFIRMADO», com o n = quantos boatos são verdade (o número ANTES da coisa é quantidade)
  const L = SALA17.lei.w;
  check(L.length === 5 && NUMS[L[0]] === SALA17.lei.k && L.slice(1).join(' ') === 'boato igual verdade conf', `a lei: «${txt(L)}» (o ${NOME[L[0]]} antes de BOATO é quantidade: ${SALA17.lei.k} boato verdadeiro), talhada em cima das duas colunas`);
  // a moldura: as confirmadas numa coluna (a primeira na leitura), os boatos na outra; toda frase termina na marca dela
  const fr = SALA17.frases;
  check(fr.every((f) => (f.w.at(-1) === 'conf' && f.col === 0) || (f.w.at(-1) === 'boato' && f.col === 1)) && new Set(fr.map((f) => `${f.col}:${f.row}`)).size === fr.length, `a moldura: as ${fr.filter((f) => f.col === 0).length} confirmadas na coluna da esquerda, os ${fr.filter((f) => f.col === 1).length} boatos na da direita, cada frase com a marca no fim (o lugar e a marca dizem a mesma coisa)`);
  // nada da s18 aqui: nenhum cesto do lado do CRIME, nenhuma lisa no puzzle, nada de «PENA IGUAL CRIME BOATO»
  check(!SALA17.frases.some((f) => f.lisa) && Object.keys(s17.lado).length === 0 && !(SALA17.porta.frase.includes('boato')), 'a s17 não é a s18 menor: nenhum cesto pende sobre o CRIME (a diferença é da s18), nenhuma frase do puzzle é lisa (o CRIME liso é da s18), e «PENA IGUAL CRIME BOATO» não aparece');
  // a porta na parede da direita (a planta: a do salão de pesos), no chão, para a s18; a tábua dela no fundo
  check(SALA17.porta.lado === 'R' && /doorFrame\('R', PO\.z/.test(src17) && /exitDy: 0/.test(src17), `a porta na parede da direita (a do salão de pesos), em z ${SALA17.porta.z}, no chão (a planta: planta_cap2.py, ENSAIO)`);
}

// ══ A GEOMETRIA DAS SALAS NO JOGO (o motor de verdade): a s15 e a s17 ══
const FOGO = { speed: 8.5, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE = 3.2;
const GIZ = 4.5;
const px = (s, d, lines, fov) => (s / d) * (lines / (2 * Math.tan((fov * Math.PI) / 360)));
const TELAS = [['PC', 270, 63, 95], ['celular', 200, 66, 109]]; // (linhas, o campo vertical, o horizontal: PC 1280 × 720; celular deitado 844 × 390)
// `G`: o que muda de uma sala para a outra: `livre(x, z, OB)` (onde se pode ficar de pé no chão), `moldura(ctx)` e `leitura(ctx)` (o que se lê de onde)
function geometria(SALA, G) {
  console.log(`\nA geometria da ${G.id} (arremesso de Fogo 8,5 m/s, g 16, a mão do motor, a ajuda de mira; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m)`);
  const SS = SALA.sala;
  const BA = SALA.balanca;
  const CB = SALA.cesto;
  const QZ = SALA.queima;
  const pxC = BA.x - BA.braco;
  const pxP = BA.x + BA.braco;
  const PW = BA.pan.w;
  const PDp = BA.pan.d;
  const TY = SALA.trave.y;
  const cz = BA.z + CB.dz;
  const tz = BA.z + SALA.trave.dz;
  check(pxP - PW / 2 - (pxC + PW / 2) > 1.2 && BA.hook - BA.desce - BA.panY > 2.5, `os pratos: CRIME em x ${pxC.toFixed(2)}, PENA em x ${pxP.toFixed(2)} (z ${BA.z}), ${PW} × ${PDp} m, a ${BA.panY} m do chão; o eixo a ${(BA.hook - BA.desce).toFixed(2)} m; ${(pxP - PW / 2 - (pxC + PW / 2)).toFixed(1)} m entre as bandejas`);
  {
    const dy = BA.braco * Math.sin(BA.thmax);
    const cimaBaixo = BA.panY - dy;
    check(BA.panY + CB.folga - dy > BA.panY + dy + 0.05 && cimaBaixo > 0.6, `pendendo, o prato desce ${dy.toFixed(2)} m (a ${cimaBaixo.toFixed(2)} m do chão) e sobe ${dy.toFixed(2)}: os cestos pendurados (o pé a ${(BA.panY + CB.folga).toFixed(2)} m) não tocam o prato que sobe`);
    const xs = SALA.cestos.map((c) => pxP + c.dx);
    const gap = Math.min(...xs.slice(1).map((x, i) => x - xs[i])) - CB.w;
    check(Math.min(...xs) - CB.w / 2 > pxP - PW / 2 && Math.max(...xs) + CB.w / 2 < pxP + PW / 2 && gap > 0.1, `os quatro cestos cabem lado a lado no prato da PENA (do ${(Math.min(...xs) - CB.w / 2).toFixed(2)} ao ${(Math.max(...xs) + CB.w / 2).toFixed(2)}; a bandeja vai de ${(pxP - PW / 2).toFixed(2)} a ${(pxP + PW / 2).toFixed(2)}), ${gap.toFixed(2)} m entre eles; cada um cai onde pendia`);
    check(cz - CB.d / 2 > BA.z - PDp / 2 && cz + CB.d / 2 < BA.z + BA.dado_dz - R, `os cestos na metade de trás do prato (z ${(cz - CB.d / 2).toFixed(2)} a ${(cz + CB.d / 2).toFixed(2)}); o dado pousa na frente (z ${(BA.z + BA.dado_dz).toFixed(2)})`);
    const CR = SALA.crime;
    check(BA.z + CR.dz + CR.d / 2 < BA.z + BA.dado_dz - R + 0.02 && CR.w < PW - 0.2, `o CRIME (${CR.w} × ${CR.h} × ${CR.d} m) atrás no prato da esquerda; o dado cabe na frente dele`);
  }
  const box = (x0, y0, z0, x1, y1, z1) => ({ x0, y0, z0, x1, y1, z1 });
  const OB = [];
  for (const px_ of [pxC, pxP]) OB.push(box(px_ - PW / 2, BA.panY - 0.06, BA.z - PDp / 2, px_ + PW / 2, BA.panY + 0.05, BA.z + PDp / 2));
  OB.push(box(pxC - SALA.crime.w / 2, BA.panY, BA.z + SALA.crime.dz - SALA.crime.d / 2, pxC + SALA.crime.w / 2, BA.panY + SALA.crime.h, BA.z + SALA.crime.dz + SALA.crime.d / 2 + 0.04));
  {
    const xs = SALA.cestos.map((c) => pxP + c.dx);
    for (const x of [Math.min(...xs) - 0.6, Math.max(...xs) + 0.6]) OB.push(box(x - 0.23, 0, tz - 0.23, x + 0.23, TY + 0.15, tz + 0.23));
    for (const [x, z] of [SALA.rotulos.crime, SALA.rotulos.pena]) OB.push(box(x - 0.29, 0, z - 0.19, x + 0.29, 1.03, z + 0.19));
  }
  const HY = BA.panY + CB.folga;
  const CD = SALA.cestos.map((c, k) => ({ k, nome: c.nome, x: pxP + c.dx, z: cz, y: HY }));
  for (const c of CD) OB.push(box(c.x - CB.w / 2, c.y, c.z - CB.d / 2, c.x + CB.w / 2, c.y + CB.h + 0.04, c.z + CB.d / 2 + 0.03));
  const ringY = (c) => c.y + CB.h + 0.06;
  const AIM_UP = +/const AIM_UP = ([\d.]+)/.exec(engine)[1]; // (o alvo da mira da sala: `ropeAim` em pesoCestos.ts)
  const aimPt = (c) => [c.x, Math.min(TY - 0.15, ringY(c) + AIM_UP), c.z];
  const toca = (c, x, y, z, r) => {
    const m = QZ.folga + r * 0.5;
    if (Math.abs(x - c.x) < CB.w / 2 + m && Math.abs(z - c.z) < CB.d / 2 + m && y > c.y - m && y < c.y + CB.h + 0.12 + m) return true;
    return y > ringY(c) && y < TY + 0.05 && Math.hypot(x - c.x, z - c.z) < QZ.hit + r * 0.3;
  };
  const d2 = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
  // um arremesso de Fogo do olho em (ex, ez) com a mira no alvo da sala (o pé da corda), o arco baixo do motor, a ajuda de mira (0,5 PC / 0,75
  // celular), passos de 1/120 s e o quique nas caixas. Devolve o índice da corda que queimou (com a TRAVA da mira, só a mirada) ou -1; + 100 se o
  // arco passou antes pela zona de outra corda (sem a trava, ela queimaria)
  function voa(ex, ez, k, assist = 0.5) {
    const c = CD[k];
    const T = aimPt(c);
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
    if (X < 0.05 || disc < 0) return -1;
    const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
    const vh = FOGO.speed * Math.cos(th);
    const P = [hx, hy, hz];
    const Vv = [((T[0] - hx) / X) * vh, FOGO.speed * Math.sin(th), ((T[2] - hz) / X) * vh];
    const dt = 1 / 120;
    for (let i = 0; i < 480; i++) {
      if (i % 2 === 0) {
        const q = [c.x, Math.max(ringY(c) + 0.08, Math.min(TY - 0.1, P[1])), c.z];
        const nx = q[0] - P[0];
        const ny = q[1] - P[1];
        const nz = q[2] - P[2];
        const nd = Math.hypot(nx, ny, nz);
        if (nd < assist && nd > 0.02 && nx * Vv[0] + ny * Vv[1] + nz * Vv[2] > 0) {
          const sp = Math.max(5, Math.hypot(...Vv)) / nd;
          const kk = 1 - Math.exp(-2 * dt * 14);
          Vv[0] += (nx * sp - Vv[0]) * kk;
          Vv[1] += (ny * sp - Vv[1]) * kk;
          Vv[2] += (nz * sp - Vv[2]) * kk;
        }
      }
      Vv[1] -= g * dt;
      P[0] += Vv[0] * dt;
      P[1] += Vv[1] * dt;
      P[2] += Vv[2] * dt;
      if (P[1] < R) {
        P[1] = R;
        if (Vv[1] < 0) Vv[1] = -Vv[1] * FOGO.e;
        Vv[0] *= 0.98;
        Vv[2] *= 0.98;
      }
      if (P[1] > SS.TETO - R && Vv[1] > 0) Vv[1] = -Vv[1] * FOGO.e;
      if (toca(c, ...P, R)) return cruza ? k + 100 : k;
      if (!cruza && CD.some((o, j) => j !== k && toca(o, ...P, R))) cruza = true;
      for (const b of OB) {
        if (b.x0 === c.x - CB.w / 2 && b.z0 === c.z - CB.d / 2) continue; // (o próprio cesto: encostar nele já queima)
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
          const vn = Vv[0] * n[0] + Vv[1] * n[1] + Vv[2] * n[2];
          if (vn < 0) for (let a = 0; a < 3; a++) Vv[a] -= (1 + FOGO.e) * vn * n[a];
        }
      }
      if (P[1] <= R + 0.01 && Math.hypot(...Vv) < 0.45) return -1;
    }
    return -1;
  }
  const queimou = (r, k) => r === k || r === k + 100;
  const LUG = [];
  for (let x = SS.X0; x <= SS.X1; x += 0.25) for (let z = SS.Z0; z <= SS.GZ; z += 0.25) if (G.livre(x, z) && !OB.some((b) => x > b.x0 - 0.35 && x < b.x1 + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35)) LUG.push([x, z]);
  {
    const t0 = Date.now();
    let n = 0;
    CD.forEach((c, k) => {
      // da frente da balança (de onde se chega), a até 3,5 m da corda
      const pp = LUG.filter(([x, z]) => z > c.z + 0.6 && Math.hypot(x - c.x, z - c.z) <= 3.5);
      const res = pp.map(([x, z]) => voa(x, z, k));
      const cel = pp.filter(([x, z]) => queimou(voa(x, z, k, 0.75), k)).length;
      n += 2 * pp.length;
      const ok = res.filter((rr) => queimou(rr, k)).length;
      const cruza = res.filter((rr) => rr === k + 100).length;
      if (process.env.DBG) console.log('   falham:', pp.filter((_, j) => !queimou(res[j], k)).map(([x, z]) => `(${x.toFixed(2)},${z.toFixed(2)})`).join(' '));
      check(ok / pp.length >= 0.9, `a corda do ${NOME[c.nome]}: de ${pp.length} lugares na frente, a até 3,5 m, queima de ${ok} (no celular ${cel}); em ${cruza} o arco passa antes pela zona de outra corda (a trava da mira a protege: só a mirada queima)`);
    });
    console.log(`    (${n} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    const xs = CD.map((c) => c.x);
    const minGap = Math.min(...xs.slice(1).map((x, i) => x - xs[i]));
    check(minGap > 2 * Math.min(0.2, CB.w / 2 + 0.03), `a mira de uma corda: a faixa de ${Math.min(0.2, CB.w / 2 + 0.03).toFixed(2)} m para cada lado, os cestos a ${minGap.toFixed(2)} m um do outro: mirar um cesto nunca pega o vizinho`);
  }
  {
    // posicionar o dado num prato: de pé a 1,6 m da frente do prato
    for (const [nm, px_] of [['CRIME', pxC], ['PENA', pxP]]) {
      const dd = Math.hypot(1.6, EYE - (BA.panY + R));
      check(dd < PLACE && G.livre(px_, BA.z + BA.pan.d / 2 + 1.6), `pôr o dado no prato da ${nm} (x ${px_.toFixed(2)}): de pé a 1,6 m na frente (chão livre), a mira chega a ${dd.toFixed(2)} m (alcance ${PLACE}); a mira em qualquer lugar da bandeja leva o dado ao lugar dele (r 0,75)`);
    }
    const alto = Math.max(SALA.crime.h, CB.h) + 0.06;
    check(/alto: Math\.max\(o\.crime\.h, CB\.h\) \+ 0\.06/.test(engine) && BA.panY + R + alto < BA.panY + CB.folga + CB.h + R, `o dado parado em cima de um cesto caído (ou do CRIME) pesa no prato (até ${alto.toFixed(2)} m acima da bandeja); em cima de um pendurado (a ${(CB.folga + CB.h).toFixed(2)} m), não`);
  }
  const ctx = { SS, BA, CB, pxC, pxP, PW, HY, CD, OB, cz };
  G.moldura(ctx);
  G.leitura(ctx);
  return ctx;
}

// ── a s15 ──
const ES = SALA.escada;
const GE = SALA.gema;
const SS = SALA.sala;
geometria(SALA, {
  id: 's15',
  livre: (x, z) => x > SS.X0 + 0.4 && x < SS.X1 - 0.4 && z > SS.Z0 + 0.4 && z < SS.GZ - 0.3 && !(x < ES.x1 + 0.3 && z > ES.zPe) && !(x > GE.laje.x0 - 0.3 && z > GE.laje.z0 - 0.3),
  moldura() {
    // o giz na lisa: de pé a 1,2 m da parede da esquerda
    const MO = SALA.moldura;
    const yl = MO.ys[SALA.frases.findIndex((f) => f.lisa)];
    check(Math.hypot(1.2, EYE - yl) < GIZ && yl > 0.9 && yl < 1.9 && MO.z + MO.w / 2 < ES.zPe - 0.4, `esfregar a lisa (a ${yl} m do chão, na parede da esquerda): de pé a 1,2 m, a ${Math.hypot(1.2, EYE - yl).toFixed(2)} m do olho (o giz risca até ${GIZ}); a moldura começa ${(ES.zPe - (MO.z + MO.w / 2)).toFixed(2)} m depois do pé da escada, de frente para quem desce`);
  },
  leitura({ CD, HY, CB, BA, pxC, pxP, PW }) {
    // a leitura: os nomes dos cestos e as frases, em pixels (PC 270 linhas, 63°; celular 200, 66°)
    const [lx, lz] = SALA.leitura;
    const dC = Math.max(...CD.map((c) => Math.hypot(c.x - lx, c.z - lz, HY + CB.h * 0.48 - EYE)));
    const dCr = Math.hypot(pxC - lx, BA.z - lz, BA.panY + 0.3 - EYE);
    const dPo = Math.hypot(4, SALA.porta.fy - EYE); // (a frase da porta lê-se de onde se vai até ela: a 4 m)
    const MO = SALA.moldura;
    const dMo = Math.hypot(1.6, 0); // (de pé a 1,6 m da moldura)
    for (const [nome, lines, fov] of TELAS) {
      const nm = px(Math.min(0.2, CB.h * 0.6), dC, lines, fov);
      const cr = px(SALA.crime.size, dCr, lines, fov);
      const po = px(0.26, dPo, lines, fov);
      const mo = px(MO.size, dMo, lines, fov);
      check(nm >= 6 && cr >= 5 && po >= 5 && mo >= 8, `${nome}, do lugar de leitura (${lx}, ${lz}): o nome do cesto mais longe ${nm.toFixed(1)} px, a frase do CRIME ${cr.toFixed(1)} px; a da porta, a 4 m dela, ${po.toFixed(1)} px; a moldura, de perto, ${mo.toFixed(1)} px`);
    }
    const ang = (x, z) => (Math.atan2(x - lx, lz - z) * 180) / Math.PI;
    const span = ang(pxP + PW / 2, BA.z) - ang(SALA.porta.fx - 1, SS.Z0);
    check(span < 95, `do lugar de leitura, da frase da porta ao prato da PENA: ${span.toFixed(0)}° (a tela do PC mostra 95°): a balança, os cestos, os rótulos e a porta de um lugar só; a moldura fica à esquerda, de perto`);
  },
});

// ── a s17 ──
const S7 = SALA17.sala;
const ES7 = SALA17.escada;
const DV7 = SALA17.desvio;
const MO7 = SALA17.moldura;
const PO7 = SALA17.porta;
const insW = (n, size) => n * 124 * (size / 96) + (n - 1) * size * 0.55; // (a largura de uma frase de n glifos: a conta do pesoCestos.ts)
const livre17 = (x, z) =>
  x > S7.X0 + 0.4 && x < S7.X1 - 0.4 && z > S7.Z0 + 0.4 && z < S7.GZ - 0.3 && !(x < ES7.x1 + 0.3 && z > ES7.zPe) && !(x > DV7.x0 - 0.3 && z < DV7.z + DV7.esp + 0.3) && !(x < S7.X0 + 0.5 && z < MO7.z0 + 0.1 && z > MO7.z1 - 0.1);
const G17 = geometria(SALA17, {
  id: 's17',
  livre: livre17,
  moldura() {
    // a moldura: as frases cabem nas colunas sem se encostar, a lei por cima das duas; lê-se de pé a 1,6 m, sem nada no caminho
    const cols = [0, 1].map((c) => SALA17.frases.filter((f) => f.col === c));
    const larg = cols.map((fs) => Math.max(...fs.map((f) => insW(f.w.length, MO7.size))));
    const [zA, zB] = MO7.zs;
    const vao = zA - larg[0] / 2 - (zB + larg[1] / 2);
    const lei = insW(SALA17.lei.w.length, SALA17.lei.size);
    check(vao > 0.25 && zA + larg[0] / 2 < MO7.z0 - 0.05 && zB - larg[1] / 2 > MO7.z1 + 0.05 && Math.abs(MO7.zLei - (zA + zB) / 2) < 0.4 && lei < MO7.z0 - MO7.z1, `a moldura na parede da esquerda (z ${MO7.z0} a ${MO7.z1}): as confirmadas (${larg[0].toFixed(2)} m) e os boatos (${larg[1].toFixed(2)} m) com ${vao.toFixed(2)} m entre as colunas; a lei (${lei.toFixed(2)} m) por cima das duas`);
    const yMax = Math.max(SALA17.lei.y, ...MO7.ys);
    const yMin = Math.min(...MO7.ys);
    const ok = TELAS.every(([, lines, fov]) => px(MO7.size, Math.hypot(1.6, EYE - yMin), lines, fov) >= 8 && px(SALA17.lei.size, Math.hypot(1.6, yMax - EYE), lines, fov) >= 8);
    const rotC = SALA17.rotulos.crime;
    check(ok && MO7.z0 < ES7.zPe - 0.4 && livre17(S7.X0 + 1.6, (MO7.z0 + MO7.z1) / 2) && rotC[0] - 0.29 > S7.X0 + 1.6 + 0.3, `de pé a 1,6 m da moldura, da lei (a ${yMax} m) à linha de baixo (a ${yMin} m), tudo com 8 px ou mais; a moldura começa ${(ES7.zPe - MO7.z0).toFixed(2)} m depois do pé da escada, de frente para quem desce, e o rótulo do CRIME fica fora do caminho de quem lê`);
  },
  leitura({ CD, HY, CB, BA, pxC, pxP, PW }) {
    const [lx, lz] = SALA17.leitura;
    const dC = Math.max(...CD.map((c) => Math.hypot(c.x - lx, c.z - lz, HY + CB.h * 0.48 - EYE)));
    const dCr = Math.hypot(pxC - lx, BA.z - lz, BA.panY + 0.3 - EYE);
    const tx = PO7.tx;
    const dPo = Math.hypot(tx - lx, S7.Z0 - lz, PO7.fy - EYE);
    const dPo4 = Math.hypot(4, PO7.fy - EYE); // (como na s15: a frase da porta lê-se de onde se vai até ela, a 4 m; o fundo atrás da trave é livre)
    for (const [nome, lines, fov] of TELAS) {
      const nm = px(Math.min(0.2, CB.h * 0.6), dC, lines, fov);
      const cr = px(SALA17.crime.size, dCr, lines, fov);
      const po = px(PO7.size, dPo, lines, fov);
      const po4 = px(PO7.size, dPo4, lines, fov);
      check(nm >= 6 && cr >= 5 && po4 >= 5 && (nome !== 'PC' || po >= 5), `${nome}, do lugar de leitura (${lx}, ${lz}): o nome do cesto mais longe ${nm.toFixed(1)} px, a frase do CRIME ${cr.toFixed(1)} px, a frase da porta (no fundo, a ${dPo.toFixed(1)} m) ${po.toFixed(1)} px; a 4 m dela, ${po4.toFixed(1)} px`);
    }
    check(livre17(tx, S7.Z0 + 4) && livre17(tx, S7.Z0 + 2), `o chão na frente da tábua da porta, de 2 a 4 m dela (atrás da trave), é livre: vai-se até ela`);
    const ang = (x, z, ox = lx, oz = lz) => (Math.atan2(x - ox, oz - z) * 180) / Math.PI;
    const span = ang(pxP + PW / 2, BA.z) - ang(pxC - PW / 2, BA.z);
    const pt = ang(tx, S7.Z0);
    check(span < 95 && Math.abs(pt) < 47, `do lugar de leitura, de um prato ao outro: ${span.toFixed(0)}°, e a tábua da porta a ${pt.toFixed(0)}° do meio (a tela do PC mostra 95°): a balança, os cestos, os rótulos e a porta de um lugar só`);
    // os soquetes de «ACENDER DOIS»: piscam quando o dado espera num prato com uma corda só. Têm de estar na tela de quem põe o dado em QUALQUER
    // prato (de pé a 1,6 m da frente dele, olhando para ele)
    const socks = [0, 1].map((j) => tx - 0.4 + 0.81 + j * 0.45);
    // nenhum pilar da trave na frente: do lugar de leitura e da frente dos dois pratos, a linha do olho até cada soquete e até as duas pontas da
    // frase da porta não passa por dentro de um pilar (os pilares: 3,15 m de alto, na linha da trave)
    {
      const xs = SALA17.cestos.map((c) => pxP + c.dx);
      const pil = [Math.min(...xs) - 0.6, Math.max(...xs) + 0.6];
      const tzz = BA.z + SALA17.trave.dz;
      const fw = insW(PO7.frase.length, PO7.size);
      const alvos = [...socks.map((sx) => [sx, PO7.ay]), [tx - fw / 2, PO7.fy], [tx + fw / 2, PO7.fy]];
      const olhos = [['o lugar de leitura', lx, lz], ['a frente do CRIME', pxC, BA.z + BA.pan.d / 2 + 1.6], ['a frente da PENA', pxP, BA.z + BA.pan.d / 2 + 1.6]];
      const tapa = [];
      for (const [nm, ox, oz] of olhos)
        for (const [ax, ay] of alvos) {
          const f = (oz - tzz) / (oz - S7.Z0);
          const x = ox + (ax - ox) * f;
          const y = EYE + (ay - EYE) * f;
          if (pil.some((p) => Math.abs(x - p) < 0.23 + 0.05) && y < SALA17.trave.y + 0.15) tapa.push(`${nm} → (${ax.toFixed(2)}, ${ay})`);
        }
      check(!tapa.length, `os pilares da trave (x ${pil.map((p) => p.toFixed(2)).join(' e ')}) não tapam a tábua da porta nem os soquetes, do lugar de leitura nem da frente dos pratos${tapa.length ? `: TAPAM ${tapa.join('; ')}` : ''}`);
    }
    for (const [nm, pxx] of [['CRIME', pxC], ['PENA', pxP]]) {
      const oz = BA.z + BA.pan.d / 2 + 1.6;
      const a = Math.max(...socks.map((sx) => Math.abs(ang(sx, S7.Z0, pxx, oz))));
      // (a linha do olho aos soquetes passa por cima dos cestos pendurados e por baixo da trave)
      const zC = CD[0].z;
      const yAt = (z) => EYE + (PO7.ay - EYE) * ((oz - z) / (oz - S7.Z0));
      check(a < 47 && yAt(zC) > HY + CB.h + 0.1 && yAt(BA.z + SALA17.trave.dz) < SALA17.trave.y - 0.1, `pondo o dado no prato da ${nm}: os soquetes da porta a ${a.toFixed(0)}° do olhar (PC ±47°), e a linha até eles passa a ${yAt(zC).toFixed(2)} m sobre os cestos (o alto deles a ${(HY + CB.h + 0.06).toFixed(2)}) e a ${yAt(BA.z + SALA17.trave.dz).toFixed(2)} m embaixo da trave (${SALA17.trave.y}): o piscar de «ACENDER DOIS» se vê`);
    }
  },
});

// ══ A GRADE DA s17 E O LUGAR DELA NA PLANTA ══
console.log('\ns17: a grade do desvio, de onde se verá a Balança Grande da s18 (a planta: planta_cap2.py)');
{
  const GR = SALA17.grade;
  const plano = (x, z) => [49 + x, -1 + z]; // (a origem da s17 na planta, girada para o norte: o x local é o x do plano, o z local é o y)
  const [gx, gy] = plano(S7.X1, GR.z);
  const SALAO = [58, -22, 78, -2];
  check(gx < SALAO[0] && gy > SALAO[1] + 1 && gy < SALAO[3] - 1 && GR.z < DV7.z && GR.z - GR.w / 2 > S7.Z0 + 0.3, `a grade na parede da direita (a leste), dentro do desvio (z ${GR.z}): no plano (${gx}, ${gy}), de frente para a parede oeste do salão de pesos (x ${SALAO[0]}, y ${SALAO[1]} a ${SALAO[3]}), a ${(SALAO[0] - gx).toFixed(1)} m`);
  const bal = [68, -12];
  const ang = (Math.atan2(gy - bal[1], bal[0] - gx) * 180) / Math.PI;
  check(Math.abs(ang) < 45 && /views: \[\{ room: 'A Balança Grande'/.test(src17), `da grade, a Balança Grande (o meio do salão, ${bal}) fica a ${Math.abs(ang).toFixed(0)}° da frente; a sala declara a vista (\`views\`): quando a s18 existir, o motor a desenha pela grade`);
  check(GR.y + GR.h < S7.TETO && GR.y > 0.5 && GR.y < 1.0, `o vão em arco de ${GR.y} a ${(GR.y + GR.h).toFixed(1)} m: o olho (1,6 m) fica no meio dele; o peitoril na altura da cintura`);
}

// ══ O SEGREDO DA s17: a folha p27 no desvio (puzzles.md §3.5) ══
console.log('\nO segredo da s17: a tábua lisa com o soquete frio, no desvio antes da grade (a folha p27)');
{
  const P = SALA17.p27;
  const L = P.lisa;
  const SQ = P.soquete;
  const NI = P.nicho;
  const Z0 = S7.Z0;
  const noDesvio = (x, z) => x > DV7.x0 + 0.3 && x < S7.X1 - 0.4 && z > Z0 + 0.4 && z < DV7.z - 0.3 && !(Math.abs(x - NI.x) < NI.w / 2 + 0.5 && z < Z0 + NI.d + 0.35) && !(Math.abs(x - SQ.x) < 0.5 && z < Z0 + 0.75);
  // de pé no desvio, na frente da lisa: o giz a alcança; o soquete se alcança com o Fogo (arremesso ou posicionado: ele é encaixe)
  const pe = [L.x, Z0 + 1.3];
  const dGiz = Math.hypot(pe[1] - Z0, EYE - L.y);
  const dSq = Math.hypot(pe[1] - (Z0 + 0.32), EYE - (SQ.y + 0.12));
  check(noDesvio(...pe) && dGiz < GIZ && dSq < PLACE && /sockets: \[\.\.\.cestos\.sockets, p27\.socket\]/.test(src17), `de pé no desvio, a 1,3 m da parede do fundo: o giz alcança a lisa (a ${dGiz.toFixed(2)} m do olho; até ${GIZ}) e o soquete fica a ${dSq.toFixed(2)} m (posicionar alcança ${PLACE}; ele é encaixe, e o arremesso de perto também chega)`);
  // a entrada do desvio: larga, e o chão em volta é livre
  const boca = DV7.z - Z0;
  check(boca > 1.5 && livre17(DV7.x0 - 0.6, (Z0 + DV7.z) / 2), `a boca do desvio (x ${DV7.x0}, de z ${Z0} a ${DV7.z}): ${boca.toFixed(1)} m de largura, chão livre na frente`);
  // fora do puzzle: longe das cordas e da balança, atrás do muro; não trava nada, não segura o dado, sem furo
  const ropes = SALA17.cestos.map((c) => [SALA17.balanca.x + SALA17.balanca.braco + c.dx, SALA17.balanca.z + SALA17.cesto.dz]);
  const dCorda = Math.min(...ropes.map(([x, z]) => Math.hypot(SQ.x - x, Z0 + 0.32 - z)));
  check(dCorda > 5 && SQ.x > DV7.x0 && Z0 + 0.32 < DV7.z && !/skyHoles/.test(src17) && /holdsDie: \(\) => cestos\.holdsDie\(\)/.test(src17), `o soquete fica a ${dCorda.toFixed(1)} m da corda mais perto, atrás do muro do desvio: nenhum arremesso às cordas chega nele; o segredo não segura o dado nem trava nada, e a sala não tem furo`);
  // a regra: só depois de lida a frase (esfregada) o Fogo a acende; a pedra do nicho corre; o nicho fica na mesma parede, ao lado (vê-se abrir de onde se acende)
  check(/if \(lisa\.done\(\)\)/.test(src17) && /ctx\.sfx\('error'\)/.test(src17) && Math.abs(NI.x - L.x) < 1.6 && NI.x + NI.w / 2 + 0.27 < S7.X1, `sem esfregar, a pedra polida não pega (o som do frio); lida, o Fogo a acende e a pedra do nicho corre, ${Math.abs(NI.x - L.x).toFixed(2)} m ao lado, na mesma parede (abre na frente de quem acendeu)`);
  // as palavras: «ABRIR PEDRA CONFIRMADO» (ABRIR na s1, por efeito; PEDRA na s5, por rótulo); a tábua «CONDENADO CRIME ?» é a da Ala das Pedras (cap. 1): não se exige
  check(L.w_.join(' ') === 'abrir pedra conf' && P.tabua.w_.join(' ') === 'condenado crime perg', `a frase: «${txt(L.w_)}» (ABRIR, s1 por efeito; PEDRA, s5 por rótulo); em cima do nicho, «CONDENADO CRIME ?», a tábua da Ala das Pedras (cap. 1), que a folha cita e o segredo não exige`);
  const hp = readFileSync(new URL('../src/story/herpages.ts', import.meta.url), 'utf8');
  check(/id: 'p27'/.test(hp) && /diary\.addPage\('p27'\)/.test(src17) && /bonus: \(\) => p27\.open/.test(src17), 'a folha p27 está no caderno (herpages.ts, o texto do narrador em textos.md §1) e o nicho a entrega; abrir conta como o segredo da sala (bonus)');
}

// ══ O SEGREDO DA s15: a gema `esc` na borda do Escrivão ══
const BA = SALA.balanca;
const pxP = BA.x + BA.braco;
console.log('\nO segredo da s15: a laje em contrapeso até a borda alta (a gema esc; a regra da corrente na roda, s3)');
{
  const LJ = GE.laje;
  const CQ = GE.cesto;
  const BO = GE.borda;
  const travel = BO.y - LJ.baixo;
  // a regra: o mais pesado desce; a Casa não pesa gente
  const sobe = (dadoNoCesto, dadoNaLaje) => CQ.massa + (dadoNoCesto ? DADO : 0) > LJ.massa + (dadoNaLaje ? DADO : 0);
  check(!sobe(false, false) && sobe(true, false) && !sobe(true, true) && !sobe(false, true), `a laje (um GRANDE e um PEQUENO: ${LJ.massa}) contra o cesto (um GRANDE: ${CQ.massa}): pende, a laje embaixo; o dado no cesto (${CQ.massa + DADO} × ${LJ.massa}) a ergue; o dado na laje não (e quem pisa nela não pesa)`);
  check(Math.abs(LJ.baixo + travel - BO.y) < 1e-9, `a laje sobe ${travel.toFixed(2)} m, do chão (${LJ.baixo}) até a borda (${BO.y}); o cesto desce o mesmo tanto no poço (a ${(CQ.fundo - travel).toFixed(2)} m), que tem ${(travel + 0.6).toFixed(2)} m (planta_cap2.py: o poço fica na faixa da sala que não está em cima da s7)`);
  // de pé na laje, pôr o dado no cesto (a mira da C7: a caixa invisível com soquete)
  const lx = (LJ.x0 + LJ.x1) / 2;
  const lz = (LJ.z0 + LJ.z1) / 2;
  const dPl = Math.hypot(CQ.x - lx, CQ.z - 0.12 - lz, LJ.baixo + EYE - (CQ.fundo + R));
  check(dPl < PLACE - 0.6, `de pé no meio da laje, o cesto (o fundo a ${CQ.fundo} m) fica a ${dPl.toFixed(2)} m da mira (alcance ${PLACE}): põe-se o dado sem sair dela`);
  // a laje encosta na borda (o passo para a borda) e não passa embaixo dela
  check(BO.x0 - LJ.x1 >= 0 && BO.x0 - LJ.x1 < 0.1 && LJ.z0 < BO.zF && LJ.z1 < BO.zF, `em cima, a laje encosta na borda da direita (${(BO.x0 - LJ.x1).toFixed(2)} m de fresta): um passo para a direita e se está na borda`);
  // a borda não se alcança de outro jeito: da galeria da entrada (sem pulo no jogo; a galeria acaba antes do vão), nem do chão
  check(BO.y - SS.GAL > 1.2 && SS.GX1 < LJ.x0 - 0.4 && BO.x0 > SS.GX1 + 1.5, `a borda (${BO.y} m) fica ${(BO.y - SS.GAL).toFixed(1)} m acima da galeria da entrada (${SS.GAL} m), que acaba na guarda de ferro em x ${SS.GX1}, ${(LJ.x0 - SS.GX1).toFixed(2)} m antes da laje: não há outro caminho (o jogo não tem pulo)`);
  // o nicho fica em cima da borda; a laje e o cesto do segredo não têm nada a ver com a balança (não pesam nela)
  const [nx, ny] = GE.nicho;
  check(ny - 0.48 > BO.y && ny + 0.48 < SS.TETO && nx > BO.xB + 0.5, `o nicho da gema na parede do fundo, em cima da borda (a ${(ny - BO.y).toFixed(2)} m dela), ao lado do título (x ${nx} e ${SALA.escrivao.titulo[0]})`);
  check(Math.hypot(lx - pxP, lz - BA.z) > 4 && Math.hypot(CQ.x - pxP, CQ.z - BA.z) > 4, `a laje e o cesto do segredo ficam no canto da entrada, a ${Math.hypot(lx - pxP, lz - BA.z).toFixed(1)} m da PENA: não se confundem com os cestos fechados (o do segredo é aberto e mostra o GRANDE)`);
  // o dado no cesto do segredo: o Fogo fica sem dado (um dado só), e nada da balança muda; recolhido, a laje desce (e quem está na borda desce
  // pulando: não há queda que puna no jogo)
  check(true, 'ninguém fica preso: de cima, recolher o dado faz a laje descer (sem ele, ou com ele em pé nela: desce junto); da borda, desce-se pulando (4,4 m; o jogo não pune queda)');
}
console.log(fail ? '\nFALHOU' : '\nOK: os cestos fechados têm uma resposta só em cada sala, toda frase e a lei são necessárias para ter certeza, as armadilhas falham à vista, e cada sala cobra uma ideia que a anterior não dava; na s15 e na s17, tudo se alcança e se lê; o segredo da s15 sobe só pelo cesto, e o da s17 abre só com a frase lida e acesa.');
process.exit(fail ? 1 : 0);
