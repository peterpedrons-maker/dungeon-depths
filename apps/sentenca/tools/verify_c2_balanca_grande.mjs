// RASCUNHO (enigmista, 06/12, 2ª rodada; docs/DIFICULDADE.md §11 e docs/cap2/puzzles.md, a ficha s18): a prova LÓGICA da Balança Grande nova,
// o fim do capítulo 2, pela régua nova (docs/DIFICULDADE.md: a sorte ínfima é lei; nenhuma dica de mecânica; o erro reseta a sala).
// Não lê sala nenhuma (a sala não existe): os dados estão aqui, no bloco FICHA. Uso: node tools/verify_c2_balanca_grande.mjs (OK ou FALHOU)
//
// A MÁQUINA:
//   · a balança grande: o prato do CRIME (C) num braço; no outro braço pende a viga da PENA, com dois pratos (A e B), como o Móbile (s14). A Casa
//     aceita quando TUDO assenta: A = B e A + B = C. Travada até o dado de Peso (2) descansar num dos três pratos (o pedido de julgamento).
//   · o CRIME: cesto fechado no prato C, com a frase LISA (só o giz lê); esfregada, termina em BOATO: entra na conta da lei.
//   · cinco cestos fechados com o nome talhado: quatro EM V (duas cordas, cada uma para um gancho em cima de um prato; queimada uma perna, o cesto
//     balança e assenta no prato da OUTRA perna; as duas, cai no chão) e um no BRAÇO do prato C (já pesa no CRIME; queimado, cai fora: o CRIME perde
//     o peso dele). E duas pedras à vista nos braços da viga da PENA: um GRANDE no braço de A, um PEQUENO no de B (queimadas, caem fora).
//   · a porta: «PENA IGUAL CRIME CONFIRMADO» e «IGUAL TODOS CONFIRMADO» (o estado final; nada diz quantas cordas).
//   · o julgamento: NO ESCURO e sem retorno parcial (a régua nova: nenhuma dica de mecânica). Errado: a sala inteira volta ao começo (o reset).
// O QUE SE PROVA (para TODO vetor de pesos compatível: os cestos de 0 a 9, o crime de 0 a 15):
//   (1) uma resposta só entre as 1944 tentativas (3^4 × 2 × 2 × 2 estados, o dado em um dos três pratos), garantida e estrita;
//   (2) toda frase e a lei são necessárias para TER CERTEZA;
//   (3) as armadilhas não levam à resposta (a lisa como confirmada, sem esfregar, boato mentira/verdade, o número como peso ou como nome, ignorar os
//       braços, ignorar a viga da PENA, as duas cordas, o V ao contrário);
//   (4) a sorte: a chance de acertar ao acaso numa tentativa, e o tempo do melhor testador possível (sem retorno: só «não»), contra o de pensar.

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};

// ══ A FICHA ══
const NOMES = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO']; // os cestos; o índice 5 é o CRIME
const PR = ['A', 'B', 'C']; // os pratos: A e B na viga da PENA, C o do CRIME
const FICHA = {
  pesos: [3, 5, 2, 4, 2], // UM, DOIS, TRÊS, QUATRO, CINCO (dentro: pedras; só as frases dizem)
  crime: 9,
  // a amarração: V entre dois pratos ([de, para]: queimar a perna do 1º manda para o 2º, e vice-versa), ou 'bracoC' (no braço do prato C)
  amarra: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'C'], 'bracoC'],
  pedras: [['A', 2], ['B', 1]], // à vista, nos braços: um GRANDE no braço de A, um PEQUENO no de B
  dado: 2,
  conf: [
    ['n2', 'e', 'n4', 'igual', 'crime', 'conf'], // DOIS E QUATRO IGUAL CRIME
    ['n1', 'e', 'n5', 'igual', 'n2', 'conf'], // UM E CINCO IGUAL DOIS
    ['n3', 'e', 'n5', 'igual', 'n4', 'conf'], // TRÊS E CINCO IGUAL QUATRO
    ['n1', 'igual', 'n5', 'e', 'pequeno', 'conf'], // UM IGUAL CINCO E PEQUENO
  ],
  boatos: [
    { w: ['crime', 'igual', 'n4', 'grande', 'boato'], lisa: true, onde: 'a lisa do cesto do CRIME' }, // CRIME IGUAL QUATRO GRANDE
    { w: ['n2', 'igual', 'n5', 'pequeno', 'boato'], onde: 'no cesto DOIS' }, // DOIS IGUAL CINCO PEQUENO
    { w: ['n4', 'igual', 'n3', 'pequeno', 'boato'], onde: 'no cesto QUATRO' }, // QUATRO IGUAL TRÊS PEQUENO
    { w: ['n2', 'igual', 'n4', 'e', 'pequeno', 'boato'], onde: 'no cesto DOIS, embaixo do outro' }, // DOIS IGUAL QUATRO E PEQUENO
  ],
  lei: 2, // DOIS BOATO IGUAL VERDADE CONFIRMADO (em cima do altar)
  // a resposta: o estado de cada cesto (V: 0 fica, 1 vai para o 2º prato, 2 vai para o 1º; braço: 1 queimado), as pedras (1 queimada) e o prato do dado
  resposta: { st: [2, 1, 2, 2, 1], q: [0, 0], d: 0 }, // UM → A, DOIS → C, TRÊS → B, QUATRO → B, CINCO sai do CRIME; as pedras ficam; o dado em A
  seg: 50, // uma tentativa inteira: até seis cordas (~4 s cada), o dado (~3 s), o escuro e o reset (~10 s), e andar entre os pratos (~13 s)
  pensar: 35, // minutos de pensar de um jogador bom que não conhece a solução (estimativa do enigmista)
};

// ══ A GRAMÁTICA (a mesma do verify_c2_cestos.mjs): uma frase → uma igualdade linear entre pesos ══
const NUMS = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const SIZE = { pequeno: 1, grande: 2 };
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', crime: 'CRIME', igual: 'IGUAL', e: 'E', pequeno: 'PEQUENO', grande: 'GRANDE', conf: 'CONFIRMADO', boato: 'BOATO' };
const IX = { n1: 0, n2: 1, n3: 2, n4: 3, n5: 4, crime: 5 };
const txt = (ws) => ws.map((w) => NOME[w] ?? w).join(' ');
function frase(ws, leitura = 'certa') {
  const w = ws.filter((x) => x !== 'conf' && x !== 'boato');
  const i = w.indexOf('igual');
  const coef = [0, 0, 0, 0, 0, 0];
  let k = 0;
  const lado = (tk, s) => {
    const partes = [[]];
    for (const t of tk) t === 'e' ? partes.push([]) : partes[partes.length - 1].push(t);
    for (const p of partes) {
      if (p.length === 1 && p[0] in IX) coef[IX[p[0]]] += s;
      else if (p.length === 1 && p[0] in SIZE) k += s * SIZE[p[0]];
      else if (p.length === 2 && p[0] in NUMS && p[1] in SIZE) {
        if (leitura === 'nome') {
          coef[IX[p[0]]] += s;
          k += s * SIZE[p[1]];
        } else k += s * NUMS[p[0]] * SIZE[p[1]];
      } else throw new Error(`parte que a gramática não lê: «${txt(p)}»`);
    }
  };
  lado(w.slice(0, i), 1);
  lado(w.slice(i + 1), -1);
  return { coef, k, ws };
}
const holdsV = (f, v) => f.k + f.coef.reduce((a, c, j) => a + c * v[j], 0) === 0;

// ══ O DOMÍNIO: os cestos de 0 a 9, o crime de 0 a 15; bitsets ══
const DB = 10;
const DC = 16;
const NV = DB ** 5 * DC;
const NW = Math.ceil(NV / 32);
const vec = (i) => {
  const v = new Array(6);
  for (let j = 0; j < 5; j++) {
    v[j] = i % DB;
    i = Math.floor(i / DB);
  }
  v[5] = i;
  return v;
};
const bits = (f) => {
  const B = new Uint32Array(NW);
  const v = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < NV; i++) {
    let x = i;
    for (let j = 0; j < 5; j++) {
      v[j] = x % DB;
      x = (x - v[j]) / DB;
    }
    v[5] = x;
    if (f(v)) B[i >> 5] |= 1 << (i & 31);
  }
  return B;
};
const ALL = () => {
  const o = new Uint32Array(NW).fill(0xffffffff);
  const r = NV & 31;
  if (r) o[NW - 1] = ((1 << r) - 1) >>> 0;
  return o;
};
const AND = (a, b) => a.map((x, i) => x & b[i]);
function exact(bs, L) {
  const o = new Uint32Array(NW);
  const n = bs.length;
  for (let m = 0; m < 1 << n; m++) {
    let c = 0;
    for (let j = 0; j < n; j++) if ((m >> j) & 1) c++;
    if (c !== L) continue;
    for (let i = 0; i < NW; i++) {
      let x = 0xffffffff;
      for (let j = 0; j < n; j++) x &= (m >> j) & 1 ? bs[j][i] : ~bs[j][i];
      o[i] |= x;
    }
  }
  return o;
}
const lista = (B, cap = 2e6) => {
  const out = [];
  for (let i = 0; i < NW && out.length < cap; i++) {
    let x = B[i];
    while (x) {
      const b = 31 - Math.clz32(x & -x);
      out.push(vec(i * 32 + b));
      x &= x - 1;
    }
  }
  return out;
};

// ══ A BALANÇA: as 1944 tentativas ══
const IP = { A: 0, B: 1, C: 2 };
// `modo`: 'certo'; 'semBraco' (o hábito das s15 e s17: o que se queima cai no prato de baixo; o que pende do braço não pesaria antes);
// 'semViga' (a viga da PENA lida como um prato só: basta A + B = C); 'Vinvertido' (o cesto cai do lado da perna queimada)
function pratos(v, t, modo = 'certo') {
  const W = [0, 0, v[5]];
  W[t.d] += FICHA.dado;
  FICHA.amarra.forEach((r, j) => {
    const s = t.st[j];
    if (Array.isArray(r)) {
      let alvo = s === 1 ? r[1] : s === 2 ? r[0] : null;
      if (alvo && modo === 'Vinvertido') alvo = alvo === r[0] ? r[1] : r[0];
      if (alvo) W[IP[alvo]] += v[j];
    } else if (modo === 'semBraco') {
      if (s) W[2] += v[j];
    } else if (!s) W[2] += v[j];
  });
  FICHA.pedras.forEach(([p, w], i) => {
    if (modo === 'semBraco' ? t.q[i] : !t.q[i]) W[IP[p]] += w;
  });
  return W;
}
const assenta = (v, t, modo) => {
  const W = pratos(v, t, modo);
  return modo === 'semViga' ? W[0] + W[1] === W[2] : W[0] === W[1] && W[0] + W[1] === W[2];
};
let TT = [[]];
for (const r of FICHA.amarra) TT = TT.flatMap((a) => (Array.isArray(r) ? [0, 1, 2] : [0, 1]).map((s) => [...a, s]));
let QQ = [[]];
for (const _ of FICHA.pedras) QQ = QQ.flatMap((a) => [[...a, 0], [...a, 1]]);
const TENT = TT.flatMap((st) => QQ.flatMap((q) => [0, 1, 2].map((d) => ({ st, q, d }))));
const key = (t) => `${t.st.join('')}${t.q.join('')}${t.d}`;
const ALVO = key(FICHA.resposta);
const fmt = (t) => {
  const p = FICHA.amarra
    .map((r, j) => {
      const s = t.st[j];
      if (Array.isArray(r)) return s === 0 ? null : `${NOMES[j]} para o prato ${s === 1 ? r[1] : r[0]} (queimar a perna de ${s === 1 ? r[0] : r[1]})`;
      return s ? `${NOMES[j]} cai do braço do CRIME` : null;
    })
    .filter(Boolean);
  FICHA.pedras.forEach(([pp, w], i) => t.q[i] && p.push(`a pedra ${w === 2 ? 'GRANDE' : 'PEQUENA'} cai do braço de ${pp}`));
  return `${p.join(', ')}; o dado no prato ${PR[t.d]}`;
};
const respostas = (v, modo) => TENT.filter((t) => assenta(v, t, modo)).map(key);
const garante = (Vs, modo) => (Vs.length ? TENT.filter((t) => Vs.every((v) => assenta(v, t, modo))).map(key) : []);
const estrita = (Vs, alvo) => Vs.length > 0 && Vs.every((v) => {
  const r = respostas(v);
  return r.length === 1 && r[0] === alvo;
});
const fmtG = (g) => (g.length ? (g.length > 2 ? `${g.length} tentativas igualmente garantidas (a leitura não decide)` : g.map((k) => fmt(TENT.find((t) => key(t) === k))).join(' / ')) : 'nenhuma resposta garantida');

// ══ AS FRASES ══
const C = FICHA.conf.map((w) => frase(w));
const Bt = FICHA.boatos.map((b) => frase(b.w));
const TC = C.map((f) => bits((v) => holdsV(f, v)));
const TB = Bt.map((f) => bits((v) => holdsV(f, v)));
const real = [...FICHA.pesos, FICHA.crime];
const compat = (ci, bi, lei, extraC = []) => {
  let B = ALL();
  for (const j of ci) B = AND(B, TC[j]);
  for (const b of extraC) B = AND(B, b);
  if (lei != null) B = AND(B, exact(bi.map((j) => TB[j]), lei));
  return lista(B);
};
const tC = C.map((_, j) => j);
const tB = Bt.map((_, j) => j);

console.log('A Balança Grande (s18, 2ª rodada pela régua nova; rascunho, sem sala)');
console.log(`  as confirmadas: ${FICHA.conf.map((w) => `«${txt(w)}»`).join(' · ')}`);
console.log(`  os boatos: ${FICHA.boatos.map((b) => `«${txt(b.w)}» (${b.onde})`).join(' · ')}; a lei «DOIS BOATO IGUAL VERDADE CONFIRMADO»`);
console.log(`  a amarração: ${FICHA.amarra.map((r, j) => `${NOMES[j]} ${Array.isArray(r) ? `em V entre ${r[0]} e ${r[1]}` : 'no braço do CRIME'}`).join(', ')}; à vista, um GRANDE no braço de A e um PEQUENO no de B`);

// (1) uma resposta só
const V = compat(tC, tB, FICHA.lei);
check(V.length === 1 && V[0].every((x, j) => x === real[j]), `as frases e a lei determinam os pesos: ${NOMES.map((n, j) => `${n} ${real[j]}`).join(', ')} e o CRIME ${FICHA.crime} (a lisa mentia: dizia ${-Bt[0].k})`);
check(estrita(V, ALVO) && garante(V).join() === ALVO, `uma resposta só entre ${TENT.length} tentativas: ${fmt(FICHA.resposta)}`);
{
  const W = pratos(real, FICHA.resposta);
  console.log(`    na resposta: A ${W[0]}, B ${W[1]}, CRIME ${W[2]} (${W[0]} = ${W[1]} e ${W[0]} + ${W[1]} = ${W[2]})`);
  const tv = Bt.map((b) => holdsV(b, real));
  check(tv.filter(Boolean).length === FICHA.lei && !tv[0], `na resposta, dois boatos verdadeiros (${tv.map((x) => (x ? 'V' : 'F')).join(' ')}), e a lisa do CRIME é um dos falsos`);
}
// o triângulo e as duas paridades
{
  const tri = [0, 1, 2];
  const ok = tri.every((a) => tri.every((b) => a === b || compat([0], [], null, [TB[a], TB[b]]).every((v) => tri.every((c) => holdsV(Bt[c], v)))));
  check(ok, 'o triângulo: com «DOIS E QUATRO IGUAL CRIME», quaisquer dois de {a lisa (8), «DOIS IGUAL CINCO PEQUENO» (5), «QUATRO IGUAL TRÊS PEQUENO» (3)} fazem o terceiro verdadeiro (5 + 3 = 8): pela lei, «DOIS IGUAL QUATRO E PEQUENO» é verdade e só um do triângulo');
  const par1 = !compat([0], [], null, [TB[0], TB[3]]).length;
  const par2 = !compat([1, 3], [], null, [TB[2], TB[3]]).length;
  check(par1 && par2, 'as duas paridades: a lisa com «DOIS IGUAL QUATRO E PEQUENO» pede 2 × QUATRO + 1 = 8 (impossível); «QUATRO IGUAL TRÊS PEQUENO» com ela pede, por «UM E CINCO IGUAL DOIS» e «UM IGUAL CINCO E PEQUENO», 2 × CINCO + 1 = 4 (impossível)');
}

// (2) toda frase é necessária
FICHA.conf.forEach((w, i) => {
  const g = garante(compat(tC.filter((j) => j !== i), tB, FICHA.lei));
  check(!g.length, `sem a confirmada «${txt(w)}»: ${fmtG(g)} (era necessária)`);
});
FICHA.boatos.forEach((b, i) => {
  const tv = holdsV(Bt[i], real);
  const g = garante(compat(tC, tB.filter((j) => j !== i), tv ? FICHA.lei - 1 : FICHA.lei));
  check(!g.length, `sem o boato «${txt(b.w)}»${b.lisa ? ' (a lisa, sabendo que ela existe)' : ''}: ${fmtG(g)} (era necessário)`);
});
check(!garante(compat(tC, tB, null)).length, 'sem a lei: nenhuma resposta garantida');

// (3) as armadilhas
console.log('  as armadilhas:');
const pools = {};
{
  const Vh = compat(tC, tB.slice(1), FICHA.lei, [TB[0]]);
  const g = garante(Vh);
  check(!g.includes(ALVO), `a lisa lida como confirmada (o hábito das s15 e s17): ${Vh.length ? fmtG(g) : 'contradição'}; nenhuma é a resposta`);
  const Vs = compat(tC, tB.slice(1), FICHA.lei);
  const gs = garante(Vs);
  check(!gs.length, `sem esfregar a lisa (a lei sobre os três boatos à vista): ${Vs.length ? fmtG(gs) : 'contradição'}`);
  pools.semLisa = new Set(Vs.flatMap((v) => respostas(v))).size;
  const h0 = garante(compat(tC, tB, 0));
  const hT = garante(compat(tC, tB, Bt.length));
  check(!h0.includes(ALVO) && !hT.includes(ALVO), `«boato é mentira»: ${fmtG(h0)}; «boato é verdade»: ${fmtG(hT)}`);
  const wn = [1, 2, 3, 4, 5, -Bt[0].k];
  const arm = respostas(wn);
  check(!arm.includes(ALVO), `o número como peso: ${arm.length ? `${arm.length} tentativa(s) assentariam, nenhuma é a resposta` : 'nenhuma tentativa assenta'}`);
  const todas = [...FICHA.conf.map((w, i) => ({ w, c: i })), ...FICHA.boatos.map((b, i) => ({ w: b.w, b: i }))];
  for (const x of todas) {
    const errada = frase(x.w, 'nome');
    if (JSON.stringify(errada) === JSON.stringify(frase(x.w))) continue;
    const Te = bits((v) => holdsV(errada, v));
    let Vn;
    if (x.c != null) Vn = compat(tC.filter((j) => j !== x.c), tB, FICHA.lei, [Te]);
    else {
      let B = ALL();
      for (const j of tC) B = AND(B, TC[j]);
      B = AND(B, exact(tB.map((j) => (j === x.b ? Te : TB[j])), FICHA.lei));
      Vn = lista(B);
    }
    const g = garante(Vn);
    check(!g.includes(ALVO), `«${txt(x.w)}» com o número como NOME: ${Vn.length ? fmtG(g) : 'contradição'}`);
  }
  for (const [modo, nome] of [['semBraco', 'ignorando os braços (queimar o que pende do braço o poria no prato)'], ['semViga', 'ignorando a viga da PENA (basta A + B = CRIME)'], ['Vinvertido', 'o V ao contrário (o cesto cai do lado da perna queimada)']]) {
    const r = respostas(real, modo);
    pools[modo] = r.length;
    check(!r.includes(ALVO) || (modo === 'semViga' && r.length >= 20), `${nome}: com os pesos certos, ${r.length} tentativa(s) serviriam${r.includes(ALVO) ? ', a certa entre elas, sem como escolher' : ', nenhuma é a resposta'}`);
  }
  const queimas = (t) => t.st.filter(Boolean).length + t.q.filter(Boolean).length;
  const duas = TENT.filter((t) => queimas(t) === 2 && assenta(real, t));
  check(!duas.length && queimas(FICHA.resposta) !== 2, `as duas cordas das s15 e s17 («ACENDER DOIS»): nenhuma tentativa com duas cordas assenta; a resposta pede ${queimas(FICHA.resposta)}`);
}

// (4) a sorte
console.log('  a sorte e a força bruta (sem retorno: no escuro, só «não», e a sala volta ao começo a cada erro):');
{
  const c = FICHA.seg;
  const N = TENT.length;
  const p1 = 1 / N;
  const acaso = (N + 1) / 2;
  const h = (n) => ((n * c) / 3600).toFixed(1);
  console.log(`    ${N} tentativas; a chance de acertar ao acaso numa tentativa: 1 em ${N}; nas 10 primeiras: ${((10 / N) * 100).toFixed(2)} %`);
  console.log(`    ao acaso: ~${acaso.toFixed(0)} tentativas de ~${c} s (a montagem inteira, refeita a cada reset): ~${h(acaso)} h`);
  // o testador ideal: tenta primeiro o que assenta em mais hipóteses (cestos de 0 a 5, o crime de 1 a 14); a Casa só diz «não»
  const prior = [];
  for (let i = 0; i < 6 ** 5; i++) {
    const v = [0, 1, 2, 3, 4].map((j) => Math.floor(i / 6 ** j) % 6);
    for (let cc = 1; cc <= 14; cc++) prior.push([...v, cc]);
  }
  // (cada tentativa vira duas igualdades lineares nos pesos: A − B = 0 e A + B − C = 0; os coeficientes saem de `pratos` com vetores-base)
  const lin = (t) => {
    const z = pratos([0, 0, 0, 0, 0, 0], t);
    const base = [0, 1, 2, 3, 4, 5].map((j) => pratos([0, 1, 2, 3, 4, 5].map((i) => (i === j ? 1 : 0)), t).map((x, k) => x - z[k]));
    const e1 = base.map((w) => w[0] - w[1]);
    const e2 = base.map((w) => w[0] + w[1] - w[2]);
    return { e1, k1: z[0] - z[1], e2, k2: z[0] + z[1] - z[2] };
  };
  const conta = TENT.map((t) => {
    const { e1, k1, e2, k2 } = lin(t);
    let n = 0;
    for (const v of prior) {
      let x = k1;
      for (let j = 0; j < 6; j++) x += e1[j] * v[j];
      if (x !== 0) continue;
      let y = k2;
      for (let j = 0; j < 6; j++) y += e2[j] * v[j];
      if (y === 0) n++;
    }
    return { k: key(t), n };
  });
  const nA = conta.find((x) => x.k === ALVO).n;
  const pos = conta.filter((x) => x.n > nA).length + (conta.filter((x) => x.n === nA).length + 1) / 2;
  console.log(`    o testador ideal (ordena as ${N} pelas hipóteses de peso que cada uma aceita): ~${pos.toFixed(0)} tentativas: ~${h(pos)} h`);
  // quem pensou pela metade e testa o que sobra
  const meio = [['semLisa', 'quem não esfregou a lisa'], ['semViga', 'quem esqueceu a viga da PENA (deduziu os pesos, só fecha A + B = CRIME)']];
  for (const [k, nome] of meio) console.log(`    ${nome}: ${pools[k]} tentativas possíveis, ~${((pools[k] + 1) / 2).toFixed(0)} na média (~${h((pools[k] + 1) / 2)} h)`);
  const P = FICHA.pensar;
  check(p1 <= 1 / 1000, `a lei da sorte (fim de capítulo): 1 em ${N} por tentativa (o máximo é 1 em 1000)`);
  check((pos * c) / 60 >= 8 * P && (acaso * c) / 60 >= 8 * P, `testar à força custa ~${h(pos)} h para o testador ideal e ~${h(acaso)} h ao acaso, contra ~${P} min de pensar: mais de 8 vezes (a lei do fim de capítulo)`);
  check(pools.semViga >= 20 && pools.semLisa >= 10, `pensar pela metade não basta: quem esquece a viga tem ${pools.semViga} tentativas para chutar; quem não esfrega a lisa, ${pools.semLisa} (o elo mais fraco: ~${h((pools.semLisa + 1) / 2)} h, e só para quem fez todo o resto da dedução)`);
}

console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
