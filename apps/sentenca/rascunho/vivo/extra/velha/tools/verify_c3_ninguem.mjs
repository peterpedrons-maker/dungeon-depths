// Verifica a sala 8 do capítulo 3, «NINGUÉM EM CASA» (rooms/c3ninguem.ts; PUZZLES.md Sala 52; DESIGN.md §199). A PORTA-PUZZLE (docs/
// IDEIAS_PUZZLES.md, ideia 18): um painel de ligar pontos na porta da casa (5 × 5 casas, 6 × 6 cravos), como os do The Witness; as regras estão na
// sala: três vizinhos (ecos mudos) repetem o que faziam todo dia, traçar a linha no armário deles e abri-lo; e a casa tem janelas.
//  - A REGRA DO NÚMERO: um número numa casa diz quantos LADOS dela a linha percorre (0 a 3).
//  - A REGRA DA COISA: o nome de uma coisa numa casa (BRASEIRO, LIVRO, SINO, DADO) vale o NÚMERO DESSAS COISAS DO LADO DE DENTRO daquela porta (o que
//    o armário guarda; o que há dentro da casa). A Casa conta na hora do julgamento.
//  - A IDEIA: dentro da casa não há dado nenhum (DADO = 0), e com 0 a porta não tem linha. O jogador muda a conta: o dado jogado pela janela, e o
//    ECO dele (o eco é um dado parado ali, para a sala), fazem DOIS.
// O verificador lê o bloco `SALA` da sala (JSON puro) e prova:
//  1. a porta tem UMA linha só com a casa como o jogador a deixa (DADO = 2) e NENHUMA com DADO = 0 ou 1 (a casa como está, ou só o dado);
//  2. toda pista é necessária (tirar uma deixa mais de uma linha);
//  3. as armadilhas: contar o sino da porta e o braseiro da rua (de fora), errar um sino ou um livro, ler a coisa pelo desenho do glifo (os pontos, os
//     traços), ignorar as coisas, ou ler o número de outro jeito (os cantos que a linha toca, as voltas, os lados que ela NÃO toca): contradição
//     ou mais de uma linha, nunca uma linha errada «certa»;
//  4. a dedução: um resolvedor de propagação (o que um jogador faz: a casa com 3 já tem 3 lados, o cravo com uma linha precisa de outra, a linha
//     não fecha um laço) com tentativas de um passo («se esta aresta entra, quebra?») chega à linha sem chutar; e com DADO 0 ou 1 acha a
//     contradição;
//  5. as demonstrações dos vizinhos: cada linha do eco cumpre o armário dela, cada armário tem uma linha só, e juntas elas DERRUBAM as outras
//     leituras do número e da coisa (só a regra certa explica as três);
//  6. a L1: o número de tentativas, a chance de acertar ao acaso, o custo da montagem e os tempos (ao acaso, o testador ideal, quem pensa pela
//     metade).
// Uso: node tools/verify_c3_ninguem.mjs (sai com código 1 se algo falhar)
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c3ninguem.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('\nconst SALA = ') + 1;
const a1 = src.indexOf('\n}; // fim da SALA') + 2;
if (a0 < 1 || a1 < 2) throw new Error('não achei o bloco SALA em rooms/c3ninguem.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const LEXA = Array.isArray(LEX) ? LEX : Object.values(LEX);
const glifo = (id) => LEXA.find((w) => w.id === id)?.g;

let ok = true;
const check = (cond, msg) => {
  console.log(`${cond ? '✓' : '✗'} ${msg}`);
  if (!cond) ok = false;
};

// ── os caminhos de um painel: todos os caminhos simples de S a E na grade de (W+1) × (H+1) cravos, e para cada um, por casa: os lados percorridos,
// os cantos tocados e as voltas (a linha vira num canto da casa) ──
function caminhos(W, H, S, E) {
  const NW = W + 1;
  const NH = H + 1;
  const C = W * H;
  const id = (c, r) => r * NW + c;
  const nb = [];
  for (let n = 0; n < NW * NH; n++) {
    const c = n % NW;
    const r = (n / NW) | 0;
    const l = [];
    if (c > 0) l.push(n - 1);
    if (c < W) l.push(n + 1);
    if (r > 0) l.push(n - NW);
    if (r < H) l.push(n + NW);
    nb.push(l);
  }
  const casasDa = (a, b) => {
    const c1 = a % NW;
    const r1 = (a / NW) | 0;
    const c2 = b % NW;
    const r2 = (b / NW) | 0;
    const res = [];
    if (r1 === r2) {
      const c = Math.min(c1, c2);
      if (r1 > 0) res.push((r1 - 1) * W + c);
      if (r1 < H) res.push(r1 * W + c);
    } else {
      const r = Math.min(r1, r2);
      if (c1 > 0) res.push(r * W + c1 - 1);
      if (c1 < W) res.push(r * W + c1);
    }
    return res;
  };
  const s = id(...S);
  const e = id(...E);
  const vis = new Uint8Array(NW * NH);
  const cnt = new Uint8Array(C);
  const path = [s];
  const lados = [];
  const nos = [];
  const dfs = (n) => {
    if (n === e) {
      lados.push(cnt.slice());
      nos.push(path.slice());
      return;
    }
    for (const m of nb[n]) {
      if (vis[m]) continue;
      const cs = casasDa(n, m);
      vis[m] = 1;
      path.push(m);
      for (const c of cs) cnt[c]++;
      dfs(m);
      vis[m] = 0;
      path.pop();
      for (const c of cs) cnt[c]--;
    }
  };
  vis[s] = 1;
  dfs(s);
  const N = lados.length;
  const L = new Uint8Array(N * C);
  const K = new Uint8Array(N * C); // cantos tocados
  const V = new Uint8Array(N * C); // voltas nos cantos da casa
  const comp = new Uint16Array(N);
  for (let i = 0; i < N; i++) {
    L.set(lados[i], i * C);
    const p = nos[i];
    comp[i] = p.length - 1;
    const on = new Set(p);
    for (let j = 0; j < C; j++) {
      const cx = j % W;
      const cy = (j / W) | 0;
      let k = 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (on.has((cy + dy) * NW + cx + dx)) k++;
      K[i * C + j] = k;
    }
    for (let q = 1; q + 1 < p.length; q++) {
      if (p[q] - p[q - 1] === p[q + 1] - p[q]) continue;
      const bc = p[q] % NW;
      const br = (p[q] / NW) | 0;
      for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) {
        const x = bc + dx;
        const y = br + dy;
        if (x >= 0 && y >= 0 && x < W && y < H) V[i * C + y * W + x]++;
      }
    }
  }
  return { N, C, W, H, L, K, V, comp, nos, lados: L };
}
// quantos caminhos cumprem as pistas [casa, valor] na leitura `arr` (L = os lados, K = os cantos, V = as voltas)
const conta = (P, pistas, arr = P.L, limite = Infinity) => {
  let n = 0;
  let ultimo = -1;
  for (let i = 0; i < P.N; i++) {
    let bate = true;
    for (const [c, v] of pistas) if (arr[i * P.C + c] !== v) {
      bate = false;
      break;
    }
    if (bate) {
      ultimo = i;
      if (++n >= limite) break;
    }
  }
  return { n, ultimo };
};

// ── o resolvedor de DEDUÇÃO (o que um jogador faz no painel): as arestas ficam «sim», «não» ou «?»; propaga a casa (os lados que faltam), o cravo
// (0 ou 2 linhas; o começo e o fim, 1), o laço (a linha não fecha em si) e o começo que não pode encontrar o fim antes de juntar tudo; quando
// trava, tenta uma aresta («se ela entra, alguma regra quebra?») e fica com o contrário do que quebra. Devolve se resolveu, quantas tentativas
// precisou, ou se achou contradição ──
function deduz(W, H, S, E, pistas) {
  const NW = W + 1;
  const NN = NW * (H + 1);
  const id = (c, r) => r * NW + c;
  const edges = [];
  const doNo = Array.from({ length: NN }, () => []);
  const daCasa = Array.from({ length: W * H }, () => []);
  for (let r = 0; r <= H; r++)
    for (let c = 0; c <= W; c++) {
      if (c < W) edges.push([id(c, r), id(c + 1, r), [r > 0 ? (r - 1) * W + c : -1, r < H ? r * W + c : -1].filter((x) => x >= 0)]);
      if (r < H) edges.push([id(c, r), id(c, r + 1), [c > 0 ? r * W + c - 1 : -1, c < W ? r * W + c : -1].filter((x) => x >= 0)]);
    }
  edges.forEach(([a, b, cs], e) => {
    doNo[a].push(e);
    doNo[b].push(e);
    for (const c of cs) daCasa[c].push(e);
  });
  const s = id(...S);
  const t = id(...E);
  const pista = new Map(pistas);
  const propaga = (st) => {
    let mudou = true;
    const poe = (e, v) => {
      if (st[e] === v) return true;
      if (st[e] !== 0) return false;
      st[e] = v;
      mudou = true;
      return true;
    };
    while (mudou) {
      mudou = false;
      for (const [c, v] of pista) {
        let on = 0;
        let un = 0;
        for (const e of daCasa[c]) {
          if (st[e] === 1) on++;
          else if (st[e] === 0) un++;
        }
        if (on > v || on + un < v) return false;
        if (on === v) {
          for (const e of daCasa[c]) if (st[e] === 0 && !poe(e, 2)) return false;
        } else if (on + un === v) for (const e of daCasa[c]) if (st[e] === 0 && !poe(e, 1)) return false;
      }
      for (let n = 0; n < NN; n++) {
        const ponta = n === s || n === t;
        let on = 0;
        let un = 0;
        for (const e of doNo[n]) {
          if (st[e] === 1) on++;
          else if (st[e] === 0) un++;
        }
        if (ponta) {
          if (on > 1) return false;
          if (on === 1) {
            for (const e of doNo[n]) if (st[e] === 0 && !poe(e, 2)) return false;
          } else if (un === 0) return false;
          else if (un === 1) for (const e of doNo[n]) if (st[e] === 0 && !poe(e, 1)) return false;
        } else {
          if (on > 2) return false;
          if (on === 2) {
            for (const e of doNo[n]) if (st[e] === 0 && !poe(e, 2)) return false;
          } else if (on === 1) {
            if (un === 0) return false;
            if (un === 1) for (const e of doNo[n]) if (st[e] === 0 && !poe(e, 1)) return false;
          } else if (un === 1) for (const e of doNo[n]) if (st[e] === 0 && !poe(e, 2)) return false;
        }
      }
      const par = Array.from({ length: NN }, (_, i) => i);
      const f = (x) => (par[x] === x ? x : (par[x] = f(par[x])));
      for (let e = 0; e < edges.length; e++)
        if (st[e] === 1) {
          const a = f(edges[e][0]);
          const b = f(edges[e][1]);
          if (a === b) return false;
          par[a] = b;
        }
      const comps = new Set();
      for (let e = 0; e < edges.length; e++) if (st[e] === 1) comps.add(f(edges[e][0]));
      if (f(s) === f(t) && comps.size > 1) return false;
      for (let e = 0; e < edges.length; e++)
        if (st[e] === 0) {
          const a = f(edges[e][0]);
          const b = f(edges[e][1]);
          if (a === b && comps.has(a)) {
            if (!poe(e, 2)) return false;
          } else if ((a === f(s) && b === f(t)) || (a === f(t) && b === f(s))) {
            if ([...comps].some((r) => r !== a && r !== b) && !poe(e, 2)) return false;
          }
        }
    }
    return true;
  };
  const feito = (st) => st.every((v) => v !== 0);
  const valido = (st) => {
    const deg = new Array(NN).fill(0);
    for (let e = 0; e < edges.length; e++) if (st[e] === 1) {
      deg[edges[e][0]]++;
      deg[edges[e][1]]++;
    }
    for (let n = 0; n < NN; n++) if (n === s || n === t ? deg[n] !== 1 : deg[n] !== 0 && deg[n] !== 2) return false;
    let cur = s;
    let prev = -1;
    let k = 0;
    while (cur !== t) {
      const nx = doNo[cur].filter((e) => st[e] === 1).map((e) => (edges[e][0] === cur ? edges[e][1] : edges[e][0])).find((m) => m !== prev);
      if (nx === undefined || ++k > NN) return false;
      prev = cur;
      cur = nx;
    }
    if (st.filter((v) => v === 1).length !== k) return false;
    for (const [c, v] of pista) if (daCasa[c].filter((e) => st[e] === 1).length !== v) return false;
    return true;
  };
  const st = new Uint8Array(edges.length);
  if (!propaga(st)) return { resolveu: false, contradicao: true, tentativas: 0 };
  let tentativas = 0;
  while (!feito(st)) {
    let achou = false;
    for (let e = 0; e < edges.length && !achou; e++) {
      if (st[e] !== 0) continue;
      for (const v of [1, 2]) {
        const c = st.slice();
        c[e] = v;
        let bom = propaga(c);
        if (bom && feito(c) && !valido(c)) bom = false;
        if (!bom) {
          tentativas++;
          st[e] = v === 1 ? 2 : 1;
          if (!propaga(st)) return { resolveu: false, contradicao: true, tentativas };
          achou = true;
          break;
        }
      }
    }
    if (!achou) break;
  }
  return { resolveu: feito(st) && valido(st), contradicao: false, tentativas, faltam: st.filter((v) => v === 0).length };
}

// ═══════════════════════════════ A PORTA ═══════════════════════════════
const PT = SALA.porta;
const { W, H } = PT;
console.log(`A PORTA: ${W} × ${H} casas, ${(W + 1) * (H + 1)} cravos; começo no cravo (${PT.S}), fim no (${PT.E})`);
const P = caminhos(W, H, PT.S, PT.E);
console.log(`  ${P.N.toLocaleString('pt-BR')} caminhos simples do começo ao fim`);
const COISAS = PT.coisas; // [nome, casa]
const valorCoisa = (nome, casa, fora = {}) => (casa[nome] ?? 0) + (fora[nome] ?? 0);
const pistasCom = (dentro, { semCoisas = false, sem = null, troca = {} } = {}) => {
  const out = [];
  for (const [c, v] of PT.numeros) if (sem !== c) out.push([c, v]);
  if (!semCoisas) for (const [nome, c] of COISAS) if (sem !== c) out.push([c, nome in troca ? troca[nome] : (dentro[nome] ?? 0)]);
  return out;
};
const CASA = SALA.casa.dentro; // o que há dentro da casa (sem dado)
const FORA = SALA.casa.fora; // o que há do lado de fora, na rua (o sino da porta)
const comDados = (d) => ({ ...CASA, dado: d });
const sol = {};
for (const d of [0, 1, 2]) sol[d] = conta(P, pistasCom(comDados(d)));
check(sol[2].n === 1, `com DOIS dados dentro da casa (o dado e o eco dele), a porta tem UMA linha (${sol[2].n})`);
check(sol[0].n === 0, `com a casa como está (nenhum dado dentro: DADO = 0), NENHUMA linha (${sol[0].n}): é preciso mudar a conta`);
check(sol[1].n === 0, `só com o dado dentro (DADO = 1), NENHUMA linha (${sol[1].n}): é preciso o eco também`);
const SOL = P.nos[sol[2].ultimo];
const solucao = JSON.stringify(SOL) === JSON.stringify(PT.solucao);
check(solucao, `a linha única é a de SALA.porta.solucao (${SOL.length - 1} trechos)`);
// as pistas necessárias
{
  const pistas = pistasCom(comDados(2));
  const faltas = pistas.filter(([c]) => conta(P, pistas.filter(([x]) => x !== c), P.L, 2).n < 2);
  check(faltas.length === 0, `toda pista é necessária: tirar qualquer uma das ${pistas.length} deixa mais de uma linha${faltas.length ? ` (sobram: ${faltas.map((x) => x[0])})` : ''}`);
  const nomes = COISAS.map(([nome, c]) => `${nome === 'brasa' ? 'BRASEIRO' : nome.toUpperCase()} ${conta(P, pistas.filter(([x]) => x !== c)).n}`).join(', ');
  console.log(`    (sem cada coisa: ${nomes} linhas)`);
}
// as armadilhas
console.log('AS ARMADILHAS (nenhuma pode dar uma linha só, que seria uma linha errada «certa»):');
const arm = (nome, n, quer0 = false) => check(quer0 ? n === 0 : n !== 1, `${nome}: ${n} linha(s)${quer0 ? ' (contradição)' : n === 0 ? ' (contradição)' : ' (a leitura não decide)'}`);
for (const d of [0, 1, 2]) {
  const dentro = comDados(d);
  arm(`contar também o sino da porta, de fora (SINO = ${valorCoisa('sino', dentro, FORA)}), com DADO = ${d}`, conta(P, pistasCom(dentro, { troca: { sino: valorCoisa('sino', dentro, FORA) } })).n, true);
}
arm('ver só um sino dentro (SINO = 1)', conta(P, pistasCom(comDados(2), { troca: { sino: 1 } })).n);
arm('ver só dois livros (LIVRO = 2)', conta(P, pistasCom(comDados(2), { troca: { livro: 2 } })).n);
arm('contar só o braseiro aceso (o de dentro está frio: BRASEIRO = 0)', conta(P, pistasCom(comDados(2), { troca: { brasa: 0 } })).n);
arm(`contar também o braseiro da rua (BRASEIRO = ${valorCoisa('brasa', CASA, FORA)})`, conta(P, pistasCom(comDados(2), { troca: { brasa: valorCoisa('brasa', CASA, FORA) } })).n);
const semCoisas = conta(P, pistasCom(comDados(2), { semCoisas: true })).n;
check(semCoisas >= 30, `ignorar as coisas (só os números): ${semCoisas} linhas (a porta não se decide sem elas)`);
// a coisa lida pelo desenho do glifo: os pontos, os traços
{
  const g = (k) => Object.fromEntries(COISAS.map(([nome]) => [nome, k(glifo(nome))]));
  const pontos = g((x) => x.p.length);
  const tracos = g((x) => x.l.length);
  const imposs = (m) => Object.values(m).some((v) => v > 3);
  check(imposs(pontos) || conta(P, pistasCom(pontos)).n !== 1, `a coisa pelos PONTOS do glifo (${JSON.stringify(pontos)}): ${imposs(pontos) ? 'mais de 3 lados, impossível' : conta(P, pistasCom(pontos)).n + ' linhas'}`);
  check(imposs(tracos) || conta(P, pistasCom(tracos)).n !== 1, `a coisa pelos TRAÇOS do glifo (${JSON.stringify(tracos)}): ${imposs(tracos) ? 'mais de 3 lados, impossível' : conta(P, pistasCom(tracos)).n + ' linhas'}`);
}
// o número lido de outro jeito
for (const [nome, arr, f] of [
  ['os CANTOS da casa que a linha toca', P.K, (v) => v],
  ['as VOLTAS da linha nos cantos da casa', P.V, (v) => v],
  ['os lados que a linha NÃO percorre', P.L, (v) => 4 - v],
]) {
  const n = conta(P, pistasCom(comDados(2)).map(([c, v]) => [c, f(v)]), arr).n;
  arm(`o número como ${nome}`, n);
}
// a dedução
{
  const r2 = deduz(W, H, PT.S, PT.E, pistasCom(comDados(2)));
  check(r2.resolveu, `a DEDUÇÃO chega à linha sem chutar: propagação e ${r2.tentativas} tentativas de um passo («se esta aresta entra, alguma regra quebra?»)`);
  for (const d of [0, 1]) {
    const r = deduz(W, H, PT.S, PT.E, pistasCom(comDados(d)));
    check(r.contradicao || !r.resolveu, `com DADO = ${d}, a dedução ${r.contradicao ? `acha a contradição (${r.tentativas} tentativas)` : `trava (${r.faltam} arestas em aberto) e não há linha`}`);
  }
  const rs = deduz(W, H, PT.S, PT.E, pistasCom(comDados(2), { troca: { sino: 3 } }));
  check(rs.contradicao || !rs.resolveu, `contando o sino da porta, a dedução ${rs.contradicao ? `acha a contradição (${rs.tentativas} tentativas)` : 'trava'}`);
}

// ═══════════════════════════════ OS VIZINHOS (as demonstrações) ═══════════════════════════════
console.log('OS VIZINHOS (o que os ecos repetem nos armários):');
const leituras = {
  numero: { lados: (Q, i, c) => Q.L[i * Q.C + c], cantos: (Q, i, c) => Q.K[i * Q.C + c], voltas: (Q, i, c) => Q.V[i * Q.C + c], 'lados que não toca': (Q, i, c) => 4 - Q.L[i * Q.C + c] },
  coisa: {
    'as de dentro': (d, nome) => d.dentro[nome] ?? 0,
    'as de fora (perto)': (d, nome) => d.fora[nome] ?? 0,
    'dentro e fora': (d, nome) => (d.dentro[nome] ?? 0) + (d.fora[nome] ?? 0),
    'os pontos do glifo': (_d, nome) => glifo(nome).p.length,
    'os traços do glifo': (_d, nome) => glifo(nome).l.length,
  },
};
const NOMES = { v1: 'o 1º vizinho (os números)', v2: 'o 2º vizinho (os livros)', v3: 'o 3º vizinho (o sino e o dado)' };
const DEM = SALA.vizinhos.map((d) => ({ ...d, nome: NOMES[d.nome] ?? d.nome, P: caminhos(3, 3, d.S, d.E) }));
// a linha do eco, como índice nos caminhos do armário
for (const d of DEM) {
  d.i = d.P.nos.findIndex((p) => JSON.stringify(p) === JSON.stringify(d.eco));
  const pistas = [...d.numeros, ...d.coisas.map(([nome, c]) => [c, d.dentro[nome] ?? 0])];
  const bate = d.i >= 0 && pistas.every(([c, v]) => d.P.L[d.i * 9 + c] === v);
  const unica = conta(d.P, pistas).n;
  check(bate && unica === 1, `${d.nome}: a linha do eco cumpre o armário (os números e ${d.coisas.length ? d.coisas.map(([n]) => `${n.toUpperCase()} = ${d.dentro[n] ?? 0} dentro`).join(', ') : 'nenhuma coisa'}), e é a única (${unica})`);
}
for (const [nome, f] of Object.entries(leituras.numero)) {
  const explica = DEM.every((d) => d.numeros.every(([c, v]) => f(d.P, d.i, c) === v));
  check(nome === 'lados' ? explica : !explica, `o número como «${nome}»: ${explica ? 'explica as três demonstrações' : 'uma demonstração a desmente'}`);
}
for (const [nome, f] of Object.entries(leituras.coisa)) {
  const explica = DEM.every((d) => d.coisas.every(([n, c]) => d.P.L[d.i * 9 + c] === f(d, n)));
  check(nome === 'as de dentro' ? explica : !explica, `a coisa como «${nome}»: ${explica ? 'explica as três demonstrações' : 'uma demonstração a desmente'}`);
}
const glifosVistos = new Set(DEM.flatMap((d) => d.coisas.map(([n]) => n)));
check(COISAS.every(([n]) => glifosVistos.has(n) || n === 'brasa'), `toda coisa da porta aparece num armário (${[...glifosVistos].join(', ')}), menos o BRASEIRO, a palavra mais vista do jogo (a 1ª coisa contada por quem já entendeu)`);

// ═══════════════════════════════ A L1 (a sorte e o custo) ═══════════════════════════════
console.log('A SORTE E O CUSTO (L1):');
const estados = 3; // a casa no julgamento: 0, 1 ou 2 dados dentro (o dado e o eco; não há como pôr mais)
const N = P.N * estados;
const lenSol = SOL.length - 1;
// a montagem: entrar no painel, um toque por cravo (~1 s), o escuro da recusa e a volta; pôr o dado e o eco lá dentro (~25 s) quando a tentativa pede
const c0 = (k) => 6 + k * 1.0 + 2.5;
const cDados = 25;
const mediaComp = P.comp.reduce((a, b) => a + b, 0) / P.N;
const cMedia = c0(mediaComp) + (cDados * 2) / 3;
const h = (s) => (s < 3600 ? `${(s / 60).toFixed(0)} min` : s < 86400 * 2 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(0)} dias`);
console.log(`  N = ${P.N.toLocaleString('pt-BR')} linhas × ${estados} estados da casa = ${N.toLocaleString('pt-BR')} tentativas que a Casa julga diferente; p1 = 1 em ${N.toLocaleString('pt-BR')}`);
console.log(`  c (a montagem): ~${c0(mediaComp).toFixed(0)} s a linha média (${mediaComp.toFixed(1)} trechos) e +${cDados} s para pôr o dado e o eco; a da solução: ${(c0(lenSol) + cDados).toFixed(0)} s`);
const Tacaso = (N / 2) * cMedia;
console.log(`  T acaso: ~${h(Tacaso)}`);
// o testador ideal que não lê: tenta as linhas da mais curta para a mais longa (a casa no estado em que está, DADO = 0, primeiro)
let antes = 0;
let iguais = 0;
for (let i = 0; i < P.N; i++) {
  if (P.comp[i] < lenSol) antes++;
  else if (P.comp[i] === lenSol) iguais++;
}
const rank = antes * estados + (iguais * estados) / 2;
const Tideal = rank * cMedia;
const Tpensar = SALA.tempo.pensarMin * 60;
console.log(`  T ideal (das linhas curtas para as longas, os três estados em cada): ~${rank.toLocaleString('pt-BR')} tentativas, ~${h(Tideal)}`);
// quem pensa pela metade
const semNumero = conta(P, pistasCom(comDados(2)).filter(([c]) => !PT.numeros.some(([x]) => x === c))).n;
console.log(`  quem pensa pela metade: entende os números e ignora as coisas: ${semCoisas} linhas (× 3 estados): ~${h(semCoisas * estados * 0.5 * cMedia)}; entende as coisas e não os números: ${semNumero.toLocaleString('pt-BR')} linhas: ~${h(semNumero * 0.5 * cMedia)}`);
const semDado = conta(P, pistasCom(comDados(2)).filter(([c]) => c !== COISAS.find(([n]) => n === 'dado')[1])).n;
console.log(`  entende tudo menos que a conta muda (lê DADO = 0): nenhuma linha, e o testador que desconfia do DADO tem ${semDado} linhas × 3 estados: mas tentar outro estado JÁ é a ideia (pôr o dado e o eco lá dentro)`);
check(1 / N <= 1 / 1000, `p1 ≤ 1/1000 (1 em ${N.toLocaleString('pt-BR')})`);
check(Tideal >= 5 * Tpensar, `T ideal ≥ 5 × T pensar (${h(Tideal)} contra ${SALA.tempo.pensarMin} min: ${(Tideal / Tpensar).toFixed(0)} ×)`);
check(semCoisas * estados * 0.5 * cMedia >= 5 * Tpensar, `quem ignora as coisas fica ≥ 5 × T pensar (${((semCoisas * estados * 0.5 * cMedia) / Tpensar).toFixed(1)} ×)`);

console.log(ok ? '\nOK: a porta tem uma linha só, e só com DOIS dados dentro da casa (o dado e o eco); toda pista é necessária; as armadilhas dão contradição ou não decidem; a dedução chega sem chute; os vizinhos ensinam as duas regras e derrubam as outras leituras.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
