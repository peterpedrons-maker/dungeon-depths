// Verifica «Encharcada» (capítulo 3, sala 16; a máquina da água; DESIGN.md §215; rooms/c3encharcada.ts; PUZZLES.md Sala 60).
// Uso: node tools/verify_c3_encharcada.mjs
// A SALA: uma cisterna no fundo da fenda, três BACIAS iguais lado a lado (A, B, C, de oeste para leste), cavadas 2,5 m abaixo do passadiço. Cada
// bacia tem uma BOIA, e a boia levanta um ponteiro num marco de pedra junto do passadiço norte; cada marco tem um ENTALHE (o estado que a porta
// pede). As COMPORTAS (a água no encharcadaAgua.js, o MESMO arquivo do jogo):
//   - X (na parede A|B) e Y (na parede B|C) dizem IGUAL, talhado na verga em cima de cada uma; a verga só se lê à luz do braseiro de vigília que
//     fica embaixo dela (o de X no fundo de B, o de Y no fundo de C, as duas cestas na marca UM). Lida, a Casa obedece: a comporta abre e a água passa
//     da bacia mais cheia para a mais vazia até as duas ficarem iguais;
//   - Z, o ralo de C: uma tampa no fundo (MENOS) que abre com PESO em cima (o dado ou o eco dele) e esvazia C.
// AS REGRAS (nenhuma escrita):
//   - o fogo do DADO se afoga: com a água na cesta, a chama apaga, a palavra some e a comporta fecha (no meio do caminho, se for o caso); a água
//     que baixa deixa a chama voltar (o dado continua lá);
//   - o fogo do ECO não se afoga (o eco não sente o mundo: não cai, não é sólido, não se mexe, e não se molha): arde debaixo da água;
//   - a água não vem de lugar nenhum: o que o ralo leva, não volta.
// O JULGAMENTO: o dado de Peso na placa J, diante da porta (o gesto do capítulo), com a água parada. Os três ponteiros nos entalhes (A 2, B 2, C 1):
// a tranca corre e a porta abre; senão, a recusa (o escuro; as bacias voltam a 4, 0, 2; o eco se desfaz; o dado à mão).
// Este verificador LÊ a sala (o bloco SALA) e prova:
//   1. a máquina: o estado de começo, o que cada comporta faz, que o modelo é o do jogo;
//   2. a sala como jogo (todos os estados): o alvo se alcança, o plano mais curto e que ele é ÚNICO;
//   3. a ideia: as duas regras do fogo e da água são necessárias (sem uma delas, o alvo não se alcança); os hábitos e os primeiros passos que
//      parecem certos (esvaziar C, acender X com o dado) não têm volta;
//   4. a sorte (L1): o plano ao acaso, o andarilho cego, quem sabe as regras e não planeja, quem pensa pela metade;
//   5. o segredo (o pocinho, LANÇAR): só com A baixa; não mexe no puzzle;
//   6. o lugar (o alcance de cada peça, o furo longe das comportas) e o contrato do motor (L2, L3); a régua.
import { readFileSync } from 'node:fs';
import { U, MARCA, passo, assenta, afogada } from '../src/scene/encharcadaAgua.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const ROOM = readFileSync(new URL('../src/scene/rooms/c3encharcada.ts', import.meta.url), 'utf8');
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const BAC = SALA.bacias;
const CP = SALA.comportas;
const NB = BAC.length;
const COMP = CP.map((c) => (c.tipo === 'igual' ? { tipo: 'igual', a: c.a, b: c.b } : { tipo: 'menos', a: c.a }));
const L0 = BAC.map((b) => b.nivel * U);
const ALVO = BAC.map((b) => b.alvo * U);
const mk = (L) => L.map((v) => (v / U).toFixed(2).replace(/\.?0+$/, '')).join('/');

// ══ O MODELO (as ações do jogador; a água anda pelo encharcadaAgua.js até assentar depois de cada uma) ══
// o dado: null (na mão) ou [lugar, face]; o eco: null ou [lugar, face]. Lugares: as comportas (o braseiro de X e de Y, a tampa de Z) e J.
// Faces: F (Fogo, acende) e P (Peso, pesa). `regras`: { ecoAfoga, dadoNaoAfoga } para as variantes que o item 3 testa.
const LUGARES = [...CP.map((c) => c.id), 'J'];
const abertaDe = (die, eco, regras = {}) => (i, L) => {
  const c = CP[i];
  if (c.fogo) {
    const f = c.fogo;
    if (eco && eco[0] === c.id && eco[1] === 'F') return regras.ecoAfoga ? !afogada(L, f.bacia, f.marca) : true;
    if (die && die[0] === c.id && die[1] === 'F') return regras.dadoNaoAfoga ? true : !afogada(L, f.bacia, f.marca);
    return false;
  }
  return !!((eco && eco[0] === c.id && eco[1] === 'P') || (die && die[0] === c.id && die[1] === 'P'));
};
const settle = (L, die, eco, regras) => assenta(L, COMP, abertaDe(die, eco, regras));
const key = (s) => s.L.join(',') + '|' + (s.die ? s.die.join('') : 'mão') + '|' + (s.eco ? s.eco.join('') : '-');
function acoes(s, regras) {
  const out = [];
  if (!s.die) {
    for (const lugar of LUGARES)
      for (const f of ['F', 'P']) {
        if (lugar === 'J' && f !== 'P') continue; // (o Fogo em J não faz nada: o mesmo estado que a mão, sem julgamento)
        const die = [lugar, f];
        out.push({ a: `${f === 'F' ? 'Fogo' : 'Peso'} em ${lugar}`, s: { L: settle(s.L, die, s.eco, regras), die, eco: s.eco } });
      }
    // (o eco do DE NOVO não faz nada: desfaz o eco que houver; duas ações, o dado posto em qualquer lugar e recolhido com o DE NOVO)
    if (s.eco) out.push({ a: 'desfazer o eco', s: { L: settle(s.L, null, null, regras), die: null, eco: null }, n: 2 });
  } else {
    if (s.die[0] === 'J') return out; // o julgamento: fim da tentativa
    out.push({ a: 'recolher', s: { L: settle(s.L, null, s.eco, regras), die: null, eco: s.eco } });
    const eco = s.die.slice();
    out.push({ a: `eco (${s.die[1] === 'F' ? 'Fogo' : 'Peso'} em ${s.die[0]})`, s: { L: settle(s.L, null, eco, regras), die: null, eco } });
  }
  return out;
}
const INICIO = { L: L0.slice(), die: null, eco: null };
const ehAlvo = (s) => s.die && s.die[0] === 'J' && s.L.every((v, i) => v === ALVO[i]);
function grafo(regras) {
  const S = new Map([[key(INICIO), INICIO]]);
  const q = [INICIO];
  while (q.length) {
    const s = q.shift();
    for (const { s: t } of acoes(s, regras)) {
      const k = key(t);
      if (!S.has(k)) {
        S.set(k, t);
        q.push(t);
      }
    }
  }
  const keys = [...S.keys()];
  const idx = new Map(keys.map((k, i) => [k, i]));
  const adj = keys.map((k) => acoes(S.get(k), regras).map(({ a, s, n }) => ({ a, j: idx.get(key(s)), n: n ?? 1 })));
  const radj = keys.map(() => []);
  adj.forEach((l, i) => l.forEach(({ j }) => radj[j].push(i)));
  const dist = new Array(keys.length).fill(Infinity);
  const q2 = [];
  keys.forEach((k, i) => {
    if (ehAlvo(S.get(k))) {
      dist[i] = 0;
      q2.push(i);
    }
  });
  while (q2.length) {
    const i = q2.shift();
    for (const j of radj[i])
      if (dist[j] === Infinity) {
        dist[j] = dist[i] + 1;
        q2.push(j);
      }
  }
  return { S, keys, idx, adj, dist, s0: idx.get(key(INICIO)) };
}
const julgaveis = (G) => {
  const m = new Set();
  for (const s of G.S.values()) if (s.die && s.die[0] === 'J') m.add(s.L.join(','));
  return m;
};
const roda = (seq, regras) => {
  let s = INICIO;
  for (const a of seq) {
    const n = acoes(s, regras).find((x) => x.a === a);
    if (!n) throw new Error(`ação impossível: ${a}`);
    s = n.s;
  }
  return s;
};

// ══ 1. A MÁQUINA ══
console.log('1. A máquina');
check(L0.join() === settle(L0, null, null).join(), `o começo está parado: ${mk(L0)} (A, B, C em marcas de ${MARCA} m); o alvo, ${mk(ALVO)}`);
const tot0 = L0.reduce((a, b) => a + b, 0);
const totA = ALVO.reduce((a, b) => a + b, 0);
check(totA < tot0 && tot0 - totA === U, `a água: ${tot0 / U} marcas no começo, ${totA / U} no alvo (o ralo tem de levar exatamente UMA marca)`);
for (const c of CP.filter((c) => c.fogo)) {
  const seca = !afogada(L0, c.fogo.bacia, c.fogo.marca);
  note(`${c.id} (IGUAL, ${BAC[c.a].id}|${BAC[c.b].id}): o braseiro no fundo de ${BAC[c.fogo.bacia].id}, a cesta na marca ${c.fogo.marca}; no começo ${seca ? 'SECO (o dado acende)' : 'DEBAIXO DA ÁGUA (o dado não acende)'}`);
}
{
  // o que cada comporta faz sozinha, do começo, com o dado e com o eco
  const s1 = roda(['Fogo em X']);
  check(s1.L.join() === [12, 4, 8].join(), `o Fogo do dado em X (seco): IGUAL abre, a água passa de A para B e PARA quando chega na cesta (B = 1): ${mk(s1.L)} (a medida)`);
  const s2 = roda(['Fogo em Y']);
  check(s2.L.join() === L0.join(), `o Fogo do dado em Y (debaixo da água): nada (${mk(s2.L)})`);
  const s3 = roda(['Fogo em Y', 'eco (Fogo em Y)']);
  check(s3.L.join() === [16, 4, 4].join(), `o ECO do Fogo em Y arde debaixo da água: IGUAL abre, B e C ficam iguais: ${mk(s3.L)}`);
  const s4 = roda(['Peso em Z']);
  check(s4.L.join() === [16, 0, 0].join(), `o Peso na tampa Z: C esvazia (${mk(s4.L)}); a água que sai não volta`);
}

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo (todos os estados)');
const G = grafo({});
const J = julgaveis(G);
note(`${G.keys.length} estados alcançáveis; ${J.size} estados da água diferentes que se podem julgar (o dado em J); ${G.dist.filter(Number.isFinite).length} ainda chegam à porta (os outros só voltam pela recusa)`);
const d0 = G.dist[G.s0];
check(Number.isFinite(d0), `o alvo se alcança do começo (${d0} ações no plano mais curto)`);
const sols = [];
const desce = (i, p) => {
  if (sols.length > 20) return;
  if (G.dist[i] === 0) return void sols.push(p);
  for (const { a, j } of G.adj[i]) if (G.dist[j] === G.dist[i] - 1) desce(j, [...p, a]);
};
desce(G.s0, []);
check(sols.length === 1, `o plano mais curto é ÚNICO (${sols.length})`);
const SOL = sols[0];
SOL.forEach((a, i) => note(`${i + 1}. ${a}  →  ${mk(roda(SOL.slice(0, i + 1)).L)}`));
{
  // os planos um pouco mais longos (até +2 ações): quantos, e se todos fazem as mesmas coisas de que a ideia depende
  const ate = d0 + 2;
  const planos = [];
  const anda = (i, p, n) => {
    if (planos.length > 5000) return;
    if (G.dist[i] === 0) return void planos.push(p);
    if (n + G.dist[i] > ate) return;
    for (const { a, j } of G.adj[i]) if (G.dist[j] + n + 1 <= ate) anda(j, [...p, a], n + 1);
  };
  anda(G.s0, [], 0);
  const todos = (f) => planos.every(f);
  note(`planos de até ${ate} ações que abrem: ${planos.length}`);
  check(
    todos((p) => p.indexOf('eco (Fogo em Y)') >= 0 && p.indexOf('eco (Fogo em Y)') < p.indexOf('Peso em Z')),
    'todos fazem o eco do Fogo em Y (debaixo da água) ANTES de abrir o ralo (C passa UMA marca para B antes de esvaziar)',
  );
  check(
    todos((p) => p.includes('eco (Fogo em X)')),
    'todos fazem o eco do Fogo em X (B já cobre a cesta dele: só o eco abre X)',
  );
  check(
    todos((p) => {
      const k = p.lastIndexOf('Fogo em Y');
      return k > p.indexOf('Peso em Z') && p.slice(0, k).includes('eco (Fogo em X)');
    }),
    'todos acabam MEDINDO com o dado em Y (C seco, a cesta na marca UM) com o eco segurando X aberta (A e B dão juntas)',
  );
}

// ══ 3. A IDEIA ══
console.log('\n3. A ideia: as duas regras são necessárias; os primeiros passos que parecem certos não têm volta');
{
  const Ge = grafo({ ecoAfoga: true });
  check(!Number.isFinite(Ge.dist[Ge.s0]), 'se o fogo do ECO também se afogasse, o alvo não se alcançaria (é preciso abrir Y e X com as cestas debaixo da água)');
  const Gd = grafo({ dadoNaoAfoga: true });
  check(!Number.isFinite(Gd.dist[Gd.s0]), 'se o fogo do DADO não se afogasse (IGUAL sempre até o fim), o alvo não se alcançaria (é a cesta que mede a marca UM de C)');
  const habitos = [
    ['esvaziar C primeiro, para chegar ao braseiro afogado de Y', ['Peso em Z', 'recolher']],
    ['acender primeiro o braseiro seco (X, com o dado)', ['Fogo em X', 'recolher']],
    ['acender X e deixar o eco nele (A e B iguais primeiro)', ['Fogo em X', 'eco (Fogo em X)']],
    ['o eco do Peso no ralo (esvaziar «de vez»)', ['Peso em Z', 'eco (Peso em Z)']],
    ['o eco em Y, depois esvaziar com ele aberto', ['Fogo em Y', 'eco (Fogo em Y)', 'Peso em Z']],
  ];
  for (const [nome, seq] of habitos) {
    const s = roda(seq);
    const i = G.idx.get(key(s));
    check(!Number.isFinite(G.dist[i]), `«${nome}»: ${mk(s.L)}, e dali o alvo não se alcança (a água que falta não volta; só a recusa recomeça)`);
  }
  // quem pensa «IGUAL deixa iguais» e faz tudo com os ecos (nunca o dado como medida): o que sobra
  const soEco = [...G.S.values()].filter((s) => s.die && s.die[0] === 'J').length;
  note(`(${soEco} estados de julgamento ao todo; o alvo é um só)`);
}

// ══ 4. A SORTE (L1) ══
console.log('\n4. A sorte (L1)');
const C_ACAO = 6; // s: mirar e atirar o dado (ou recolher), e a água andar
const C_RECUSA = 9; // s: o escuro e a sala voltando
let rng = 20251216;
const rnd = () => (rng = (rng * 16807) % 2147483647) / 2147483647;
{
  // o plano ao acaso do tamanho da solução: a chance de um passeio de d0 ações ao acaso (cada ação igualmente provável) acabar no alvo
  let p = new Map([[G.s0, 1]]);
  let pAlvo = 0;
  for (let k = 0; k < d0; k++) {
    const q = new Map();
    for (const [i, pi] of p) {
      const l = G.adj[i];
      if (!l.length) continue;
      for (const { j } of l) q.set(j, (q.get(j) || 0) + pi / l.length);
    }
    p = q;
  }
  for (const [i, pi] of p) if (G.dist[i] === 0) pAlvo += pi;
  note(`o plano ao acaso de ${d0} ações: abre 1 vez em ${Math.round(1 / pAlvo).toLocaleString('pt-BR')}`);
  check(pAlvo < 1 / 1000, 'a sorte de um plano ao acaso fica abaixo de 1 em 1000');
}
// o andarilho cego: ações ao acaso; o julgamento errado é a recusa (volta ao começo)
const andarilho = (G, escolhe, N) => {
  let tot = 0;
  let tempo = 0;
  for (let r = 0; r < N; r++) {
    let i = G.s0;
    for (let n = 0; n < 5e6; n++) {
      const l = escolhe(i);
      if (!l || !l.length) {
        i = G.s0;
        tempo += C_RECUSA;
        continue;
      }
      const { j, n: custo } = l[Math.floor(rnd() * l.length)];
      tot += custo;
      tempo += custo * C_ACAO;
      if (G.dist[j] === 0) break;
      const s = G.S.get(G.keys[j]);
      if (s.die && s.die[0] === 'J') {
        i = G.s0;
        tempo += C_RECUSA;
      } else i = j;
    }
  }
  return { acoes: tot / N, horas: tempo / N / 3600 };
};
const T_PENSAR = 30; // min: um jogador bom, que fez as salas antes e não conhece a solução
{
  const w = andarilho(G, (i) => G.adj[i], 200);
  note(`o andarilho cego: ~${Math.round(w.acoes).toLocaleString('pt-BR')} ações, ~${w.horas.toFixed(0)} h (${Math.round((w.horas * 60) / T_PENSAR)} vezes o pensar, ~${T_PENSAR} min)`);
  check(w.horas * 60 > 5 * T_PENSAR, 'o andarilho cego custa mais de 5 vezes o pensar');
  // quem SABE as regras (vê os níveis, não faz o que não muda nada, recomeça quando a água ficou menor que a do alvo) e não planeja
  const util = (i) => {
    const s = G.S.get(G.keys[i]);
    const tot = s.L.reduce((a, b) => a + b, 0);
    if (tot < totA) return [];
    return G.adj[i].filter(({ j }) => j !== i && key(G.S.get(G.keys[j])) !== key(s));
  };
  const e = andarilho(G, util, 300);
  note(`quem sabe as regras e não planeja (sem ação inútil, recomeça quando falta água): ~${Math.round(e.acoes)} ações, ~${(e.horas * 60).toFixed(0)} min (${(e.horas * 60 / T_PENSAR).toFixed(1)} vezes o pensar)`);
  check(e.horas * 60 > 5 * T_PENSAR, 'até quem sabe as regras e só tenta custa mais de 5 vezes o pensar');
  // quem pensa pela metade: chegou a A = B = 2,5 com C vazio e o eco em X (só falta a medida); o que ele ainda tem de achar
  const meio = roda(SOL.slice(0, 6));
  const im = G.idx.get(key(meio));
  const sub = andarilho({ ...G, s0: im }, util, 300);
  note(`quem pensou até ${mk(meio.L)} com o eco em X e não sabe que o dado MEDE: ~${Math.round(sub.acoes)} ações ao acaso (~${(sub.horas * 60).toFixed(1)} min) — o elo fraco (registrado: é o último passo, depois de quase todo o pensar)`);
}

// ══ 5. O SEGREDO (o pocinho e LANÇAR) ══
console.log('\n5. O segredo: a gruta embaixo do passadiço sul, aberta para A pelo arco do fundo');
{
  const vau = SALA.gruta.vau * U;
  const r = (() => {
    const q = [[G.s0, []]];
    const vis = new Set([G.s0]);
    while (q.length) {
      const [i, p] = q.shift();
      const s = G.S.get(G.keys[i]);
      if (!s.die && s.L[0] <= vau) return { s, p };
      for (const { a, j } of G.adj[i])
        if (!vis.has(j)) {
          vis.add(j);
          q.push([j, [...p, a]]);
        }
    }
    return null;
  })();
  check(!!r, `A baixa até a marca ${SALA.gruta.vau} (dá pé na gruta) se alcança: ${r ? `${r.p.length} ações (${r.p.join(', ')}) → ${mk(r.s.L)}` : 'não'}`);
  check(L0[0] > vau && ALVO[0] > vau, 'no começo e no alvo a gruta fica debaixo da água: ninguém a acha de passagem, e o segredo não é caminho');
  note('quem desce à gruta gasta a água de A (o alvo pede A = 2): depois do segredo, a recusa (ou a tecla R) recomeça a sala; o segredo achado fica');
}

// ══ 6. O LUGAR E O CONTRATO ══
console.log('\n6. O lugar e o contrato do motor');
{
  const { X0, X1, Z0, Z1 } = SALA.caixa;
  check(X1 - X0 === 11 && Z1 - Z0 === 19.5, `a caixa da planta: ${X1 - X0} × ${Z1 - Z0} m`);
  const [fx, fz] = SALA.furo;
  const pecas = [
    ...CP.filter((c) => c.fogo).map((c) => [c.id, c.fogo.x, c.fogo.z]),
    ...CP.filter((c) => c.peso).map((c) => [c.id, c.peso.x, c.peso.z]),
    ['J', SALA.J.x, SALA.J.z],
    ...BAC.map((b) => [`marco ${b.id}`, b.boia[0], b.boia[1]]),
  ];
  const perto = Math.min(...pecas.map(([, x, z]) => Math.hypot(x - fx, z - fz)));
  check(perto > 3, `o furo (${fx}; ${fz}) fica longe das peças: a mais perto a ${perto.toFixed(1)} m (não ilumina puzzle)`);
  const [bx0, bx1] = SALA.largura;
  const area = BAC.map((b) => (bx1 - bx0) * (b.z[1] - b.z[0]));
  check(area.every((a) => Math.abs(a - area[0]) < 1e-9), `as três bacias têm a mesma área (${area[0].toFixed(1)} m²): uma marca de uma é uma marca da outra`);
  // o alcance: cada peça se atinge do passadiço (norte, sul ou o patamar da entrada) a menos de 6 m na horizontal
  const ondeAnda = [
    [4.4, -6], [4.4, -9.5], [4.4, -12], [4.4, -15], [-4.6, -6], [-4.6, -9.5], [0, -3.5], [-2.5, -3.5], [2.5, -3.5],
  ];
  for (const [nome, x, z] of pecas.slice(0, 4)) {
    const d = Math.min(...ondeAnda.map(([px, pz]) => Math.hypot(px - x, pz - z)));
    check(d < 5, `${nome} se alcança de um passadiço (a ${d.toFixed(1)} m na horizontal: as cestas pela mira de Fogo, as placas posicionando)`);
  }
}
note('L2: a Casa só diz sim ou não; os ponteiros e a água são o estado da máquina, à vista (não dizem o que falta nem o que fazer); a palavra IGUAL');
note('    só aparece na luz do braseiro dela (a lei do cap. 1), não pisca nada. L3: o gesto de julgar é o Peso em J com a água parada; a recusa');
note('    devolve A, B, C a 4, 0, 2, desfaz o eco e devolve o dado; o segredo achado e a folha ficam.');
check(/recomecar\(\)/.test(ROOM) && /ctx\.recusa\(/.test(ROOM), 'a sala tem o recomeçar e chama a recusa (o motor)');

// ══ A RÉGUA ══
console.log('\nA régua (docs/DIFICULDADE.md)');
note('I 3 · duas ideias: o fogo do eco não se afoga (abre a comporta com a cesta debaixo da água) e o fogo do dado MEDE (a comporta fecha');
note('      quando a água chega na cesta); e a água é contada (o ralo leva, não volta): a ordem (Y antes de X, o ralo no meio).');
note('O 2 · o alvo se lê (os entalhes), o como não; as peças não se usam como parecem (o braseiro seco é armadilha, o ralo também; IGUAL nem sempre iguala).');
note('M 3 · um laço: a água afoga o fogo que abre a água; o eco e o dado fazem papéis diferentes na mesma comporta.');
note('Inf 2 · as palavras das comportas só aparecem à luz do braseiro delas; as cestas debaixo da água; a conta da água está nas três bacias.');
note('F 3 · pela L1 acima.');
note('nota 13 → faixa 4 (a sala antes do altar; a curva do capítulo só sobe).');
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
