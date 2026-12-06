// RASCUNHO (enigmista, 06/12; docs/DIFICULDADE.md §10 e docs/cap2/puzzles.md, a ficha s18 «3ª rodada»): a prova LÓGICA da Balança Grande nova,
// o fim do capítulo 2, pela régua nova (docs/DIFICULDADE.md). Não lê sala nenhuma (a sala não existe): os dados estão aqui, no bloco FICHA.
// Uso: node tools/verify_c2_balanca_grande.mjs   (termina com OK ou FALHOU e o código de saída)
//
// A MÁQUINA (o que muda das s15 e s17):
//   · a balança grande: prato do CRIME (esquerda) e prato da PENA (direita); travada até o dado de Peso (2) descansar num prato.
//   · o CRIME é um cesto fechado no prato dele, com a frase LISA (só o giz lê). Esfregada, ela termina em BOATO: o peso do crime é um boato,
//     e entra na conta da lei como os outros. (O hábito das s15 e s17: a frase do CRIME é o dado da conta.)
//   · cinco cestos fechados, com o nome talhado, presos de três jeitos (a AMARRAÇÃO, que se vê; melhor de cima, do patamar da entrada e pela
//     grade da s17):
//       V  = em V: duas cordas, uma para um gancho em cima de cada prato. Queimar a perna do CRIME: o cesto balança e cai no prato da PENA; queimar
//            a perna da PENA: cai no do CRIME; as duas: cai no chão, entre os pratos (não pesa). O fogo escolhe o LADO.
//       BP = no braço de ferro do prato da PENA (a forca que sobe da borda do prato, como a pedra de baixo do Móbile, s14): já pesa na PENA.
//            Queimado, cai no chão, fora do prato: a PENA PERDE o peso dele.
//       BC = no braço do prato do CRIME: já pesa no CRIME; queimado, o CRIME perde o peso dele.
//   · a porta diz só «PENA IGUAL CRIME CONFIRMADO»: não diz quantas cordas (quantas sai da conta).
//   · as frases: as confirmadas (talhadas com moldura), os boatos (gastos), a lisa do CRIME (boato) e a lei «DOIS BOATO IGUAL VERDADE».
// O QUE SE PROVA (para TODO vetor de pesos compatível com as frases: os cestos de 0, vazio, a 9; o crime de 0 a 15):
//   (1) uma resposta só entre as 216 tentativas (3 × 3 × 3 × 2 × 2 estados dos cestos, o dado em um dos dois pratos), garantida e estrita;
//   (2) toda frase é necessária para TER CERTEZA (sem ela, nenhuma tentativa nivela em todos os pesos que sobram), a lei também;
//   (3) as armadilhas não levam à resposta: a lisa lida como confirmada (o hábito das s15 e s17), não esfregar a lisa, «boato é mentira/verdade»,
//       o número como peso, o número antes da coisa lido como nome, ignorar os braços (o hábito: queimar = pôr no prato de baixo), as duas cordas
//       das s15 e s17, o V entendido ao contrário;
//   (4) a resposta usa as três ideias: tira peso do CRIME (queima um braço), põe um cesto no CRIME (um V para o lado de lá) e deixa um cesto pesando
//       no braço da PENA;
//   (5) o custo de não pensar: chutar, pesar às cegas com o lado (se a Casa mostrar o lado no erro) e no escuro (a proposta: a Balança Grande julga
//       no escuro), e quem lê pela metade.

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};

// ══ A FICHA ══
const NOMES = ['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO']; // os cestos; o índice 5 é o CRIME
const FICHA = {
  pesos: [5, 5, 5, 4, 1], // UM, DOIS, TRÊS, QUATRO, CINCO (dentro: pedras; só as frases dizem)
  crime: 9,
  amarra: ['BP', 'V', 'V', 'V', 'BC'], // UM no braço da PENA, CINCO no braço do CRIME, DOIS, TRÊS e QUATRO em V
  dado: 2,
  // as frases em glifos (ids do léxico); a última palavra é a marca
  conf: [
    ['n1', 'e', 'n4', 'igual', 'crime', 'conf'], // UM E QUATRO IGUAL CRIME
    ['n4', 'e', 'n5', 'igual', 'n2', 'conf'], // QUATRO E CINCO IGUAL DOIS
    ['n2', 'igual', 'n3', 'conf'], // DOIS IGUAL TRÊS
    ['n1', 'igual', 'n2', 'conf'], // UM IGUAL DOIS
  ],
  boatos: [
    { w: ['crime', 'igual', 'n3', 'grande', 'boato'], lisa: true, onde: 'a lisa do cesto do CRIME' }, // CRIME IGUAL TRÊS GRANDE
    { w: ['n1', 'igual', 'n5', 'pequeno', 'boato'], onde: 'no cesto UM' }, // UM IGUAL CINCO PEQUENO
    { w: ['n4', 'igual', 'pequeno', 'boato'], onde: 'no cesto QUATRO' }, // QUATRO IGUAL PEQUENO
    { w: ['n4', 'igual', 'n2', 'grande', 'boato'], onde: 'no cesto QUATRO, embaixo do outro' }, // QUATRO IGUAL DOIS GRANDE
  ],
  lei: 2, // DOIS BOATO IGUAL VERDADE CONFIRMADO
  // a resposta: o estado de cada cesto (V: 0 fica, 1 cai na PENA, 2 cai no CRIME; braço: 0 fica, 1 queimado) e o prato do dado (0 PENA, 1 CRIME)
  resposta: { st: [0, 1, 1, 2, 1], d: 1 }, // UM fica pesando no braço da PENA, DOIS e TRÊS → PENA, QUATRO → CRIME, CINCO queimado (sai do CRIME); o dado no CRIME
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

// ══ A BALANÇA: as 216 tentativas ══
const estados = (r) => (r === 'V' ? [0, 1, 2] : [0, 1]);
function pesa(v, st, d, amarra = FICHA.amarra) {
  let p = d === 0 ? FICHA.dado : 0;
  let c = v[5] + (d === 1 ? FICHA.dado : 0);
  for (let j = 0; j < 5; j++) {
    const s = st[j];
    const r = amarra[j];
    const w = v[j];
    if (r === 'V') {
      if (s === 1) p += w;
      else if (s === 2) c += w;
    } else if (r === 'BP') {
      if (!s) p += w;
    } else if (r === 'BC') {
      if (!s) c += w;
    } else if (r === 'TP') {
      if (s) p += w; // (o hábito: o cesto do teto, que só pesa quando cai no prato de baixo)
    } else if (r === 'TC') {
      if (s) c += w;
    }
  }
  return p === c ? '=' : p > c ? 'PENA desce' : 'PENA sobe';
}
let TT = [[]];
for (const r of FICHA.amarra) TT = TT.flatMap((a) => estados(r).map((s) => [...a, s]));
const TENT = TT.flatMap((st) => [0, 1].map((d) => ({ st, d })));
const key = (t) => `${t.st.join('')}:${t.d}`;
const ALVO = key(FICHA.resposta);
const fmt = (t) => {
  const p = FICHA.amarra
    .map((r, j) => {
      const s = t.st[j];
      if (r === 'V') return s === 0 ? null : s === 1 ? `${NOMES[j]} para a PENA (queimar a perna do CRIME)` : `${NOMES[j]} para o CRIME (queimar a perna da PENA)`;
      return s ? `${NOMES[j]} cai do braço do prato ${r === 'BP' ? 'da PENA' : 'do CRIME'}` : null;
    })
    .filter(Boolean);
  return `${p.join(', ')}; o dado no prato ${t.d ? 'do CRIME' : 'da PENA'}`;
};
const respostas = (v, amarra) => TENT.filter((t) => pesa(v, t.st, t.d, amarra) === '=').map(key);
const garante = (Vs, amarra) => (Vs.length ? TENT.filter((t) => Vs.every((v) => pesa(v, t.st, t.d, amarra) === '=')).map(key) : []);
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

console.log('A Balança Grande (s18, a ficha nova pela régua nova; rascunho, sem sala)');
console.log(`  as confirmadas: ${FICHA.conf.map((w) => `«${txt(w)}»`).join(' · ')}`);
console.log(`  os boatos: ${FICHA.boatos.map((b) => `«${txt(b.w)}» (${b.onde})`).join(' · ')}; a lei «DOIS BOATO IGUAL VERDADE CONFIRMADO»`);
console.log(`  a amarração: ${FICHA.amarra.map((r, j) => `${NOMES[j]} ${r === 'V' ? 'em V' : r === 'BP' ? 'no braço da PENA' : 'no braço do CRIME'}`).join(', ')}`);

// (1) uma resposta só
const V = compat(tC, tB, FICHA.lei);
check(V.length === 1 && V[0].every((x, j) => x === real[j]), `as frases e a lei determinam os pesos: ${NOMES.map((n, j) => `${n} ${real[j]}`).join(', ')} e o CRIME ${FICHA.crime} (a lisa mentia: dizia ${-Bt[0].k})`);
check(estrita(V, ALVO) && garante(V).join() === ALVO, `uma resposta só entre ${TENT.length} tentativas: ${fmt(FICHA.resposta)}`);
{
  const tv = Bt.map((b) => holdsV(b, real));
  check(tv.filter(Boolean).length === FICHA.lei && !tv[0], `na resposta, dois boatos verdadeiros (${tv.map((x) => (x ? 'V' : 'F')).join(' ')}), e a lisa do CRIME é um dos falsos`);
  const pc = [0, 1, 2, 3, 4].reduce((a, j) => a + (FICHA.amarra[j] === 'BC' ? real[j] : 0), FICHA.crime);
  const pp = [0, 1, 2, 3, 4].reduce((a, j) => a + (FICHA.amarra[j] === 'BP' ? real[j] : 0), 0);
  console.log(`    antes de qualquer fogo: o lado do CRIME pesa ${pc} (o CRIME e o que pende do braço dele), o da PENA ${pp}`);
}
// o triângulo: quaisquer dois de {a lisa, «UM IGUAL CINCO PEQUENO», «QUATRO IGUAL PEQUENO»} tornam o terceiro verdadeiro (por «UM E QUATRO IGUAL CRIME»)
{
  const tri = [0, 1, 2];
  const ok = tri.every((a) => tri.every((b) => a === b || compat([0], [], null, [TB[a], TB[b]]).every((v) => tri.every((c) => holdsV(Bt[c], v)))));
  check(ok, 'o triângulo: com «UM E QUATRO IGUAL CRIME», quaisquer dois de {a lisa, «UM IGUAL CINCO PEQUENO», «QUATRO IGUAL PEQUENO»} fazem o terceiro verdadeiro (5 + 1 = 6): pela lei (dois), o par verdadeiro não cabe no triângulo; «QUATRO IGUAL DOIS GRANDE» é verdade');
  const contra = !compat([], [], null, [TB[2], TB[3]]).length;
  check(contra, 'os dois boatos do cesto QUATRO («QUATRO IGUAL PEQUENO» e «QUATRO IGUAL DOIS GRANDE») se contradizem: no máximo um é verdade');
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
{
  // a lisa lida como CONFIRMADA (o hábito das s15 e s17: a frase do CRIME é o dado), a lei sobre os outros três
  const Vh = compat(tC, tB.slice(1), FICHA.lei, [TB[0]]);
  const g = garante(Vh);
  check(!g.includes(ALVO), `a lisa lida como confirmada (o hábito das s15 e s17), a lei sobre os outros três boatos: ${Vh.length ? `os pesos ficam ${Vh.length === 1 ? Vh[0].join(', ') : `em ${Vh.length} jeitos`}, e ${fmtG(g)}` : 'contradição'}; nenhuma é a resposta (a Casa recusa)`);
  // sem esfregar a lisa: a lei sobre os três boatos que se leem
  const Vs = compat(tC, tB.slice(1), FICHA.lei);
  const gs = garante(Vs);
  check(!gs.length, `sem esfregar a lisa (a lei sobre os três boatos à vista): ${Vs.length ? fmtG(gs) : 'contradição: as frases não fecham sem a lisa'}`);
  const h0 = garante(compat(tC, tB, 0));
  const hT = garante(compat(tC, tB, Bt.length));
  check(!h0.includes(ALVO) && !hT.includes(ALVO), `«boato é mentira»: ${fmtG(h0)}; «boato é verdade»: ${fmtG(hT)}`);
  // o número como peso
  const wn = [1, 2, 3, 4, 5, -Bt[0].k];
  const arm = respostas(wn);
  check(!arm.includes(ALVO), `o número como peso (UM pesa 1, ..., o CRIME o que a lisa diz): ${arm.length ? `${arm.length} tentativa(s) nivelariam, nenhuma é a resposta` : 'nenhuma tentativa nivela'}`);
  // o número antes da coisa lido como nome («DOIS GRANDE» = o cesto DOIS e um grande)
  const todas = [...FICHA.conf.map((w, i) => ({ w, c: i })), ...FICHA.boatos.map((b, i) => ({ w: b.w, b: i }))];
  for (const x of todas) {
    const errada = frase(x.w, 'nome');
    const certa = frase(x.w);
    if (JSON.stringify(errada) === JSON.stringify(certa)) continue;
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
    check(!g.includes(ALVO), `«${txt(x.w)}» com o número como NOME (o cesto e mais um): ${Vn.length ? fmtG(g) : 'contradição'}`);
  }
  // ignorar os braços: queimar = o cesto cai no prato de baixo (o hábito das s15 e s17); o que pende do braço não pesaria antes de cair
  const habito = FICHA.amarra.map((r) => (r === 'BP' ? 'TP' : r === 'BC' ? 'TC' : r));
  const gh = garante(V, habito);
  check(!gh.includes(ALVO) && pesa(real, FICHA.resposta.st, FICHA.resposta.d, habito) !== '=', `ignorando os braços (queimar o cesto do braço o poria no prato, como nas s15 e s17): com os pesos certos, ${gh.length ? `a conta mandaria ${fmtG(gh)}` : 'nenhuma tentativa nivelaria'}; a resposta certa, contada assim, não fecha`);
  // as duas cordas das s15 e s17 («ACENDER DOIS»): nenhuma tentativa com duas queimas nivela
  const queimas = (t) => FICHA.amarra.reduce((a, r, j) => a + (r === 'V' ? (t.st[j] ? 1 : 0) : t.st[j]), 0);
  const duas = TENT.filter((t) => queimas(t) === 2 && pesa(real, t.st, t.d) === '=');
  const nq = queimas(FICHA.resposta);
  check(!duas.length && nq !== 2, `o hábito das duas cordas (a porta das s15 e s17 dizia «ACENDER DOIS»): nenhuma tentativa com duas cordas nivela; a resposta pede ${nq}`);
  // o V entendido ao contrário (queimar a perna do CRIME o mandaria para o CRIME): a mesma conta, as pernas trocadas
  const inv = (t) => ({ st: t.st.map((s, j) => (FICHA.amarra[j] === 'V' && s ? 3 - s : s)), d: t.d });
  check(key(inv(FICHA.resposta)) !== ALVO, 'o V ao contrário (achar que o cesto cai do lado da perna queimada) faz queimar as pernas erradas: a 1ª queima mostra para onde ele balança (antes de qualquer julgamento)');
}

// (4) a resposta usa as três ideias
{
  const R = FICHA.resposta;
  const tira = FICHA.amarra.some((r, j) => r === 'BC' && R.st[j]);
  const poeCrime = FICHA.amarra.some((r, j) => r === 'V' && R.st[j] === 2);
  const fica = FICHA.amarra.some((r, j) => r === 'BP' && !R.st[j]);
  check(tira && poeCrime && fica && R.d === 1, 'a resposta usa as três ideias: TIRA peso do CRIME (o CINCO, no braço dele), PÕE peso no CRIME (o QUATRO, em V, e o dado) e deixa o UM pesando no braço da PENA');
}

// (5) o custo de não pensar
console.log('  o custo de não pensar:');
{
  const seg = 4 * 4 + 3 + 12; // (quatro cordas de ~4 s, o dado ~3 s, o julgamento e a Casa repondo ~12 s)
  const acaso = (TENT.length + 1) / 2;
  console.log(`    chutar ao acaso: ${TENT.length} tentativas, ~${acaso.toFixed(1)} na média, de ~${seg} s: ~${((acaso * seg) / 60).toFixed(0)} min`);
  // a hipótese do jogador que não lê: cestos de 0 a 6, o crime de 1 a 14 (com 0 a 4 e 1 a 12 a resposta nem entra: seria mais caro ainda)
  const prior = [];
  for (let i = 0; i < 7 ** 5; i++) {
    const v = [0, 1, 2, 3, 4].map((j) => Math.floor(i / 7 ** j) % 7);
    for (let c = 1; c <= 14; c++) prior.push([...v, c]);
  }
  // no escuro (a proposta): a Casa só diz «não»; o melhor que dá é tentar primeiro o que nivela em mais hipóteses
  const conta = TENT.map((t) => ({ k: key(t), n: prior.reduce((a, v) => a + (pesa(v, t.st, t.d) === '=' ? 1 : 0), 0) }));
  conta.sort((a, b) => b.n - a.n);
  const ia = conta.findIndex((x) => x.k === ALVO);
  const empate = conta.filter((x) => x.n === conta[ia].n).length;
  const antes = conta.filter((x) => x.n > conta[ia].n).length;
  const escuro = antes + (empate + 1) / 2;
  console.log(`    no escuro, tentando primeiro o que mais hipóteses aceitam: ~${escuro.toFixed(0)} tentativas (~${((escuro * seg) / 60).toFixed(0)} min)`);
  check(escuro * seg >= 25 * 60 && acaso * seg >= 50 * 60, `julgando no escuro, testar à força custa ~${((escuro * seg) / 60).toFixed(0)} min mesmo para o testador ideal (que ordena as 216 pelas hipóteses) e ~${((acaso * seg) / 60).toFixed(0)} min ao acaso, contra ~25 min de pensar (docs/DIFICULDADE.md: no fim de capítulo, testar à força não pode sair mais barato que pensar)`);
  // com o lado (se a Casa mostrar o lado no erro, como nas s15 e s17): pesar às cegas, a cada erro cortando as hipóteses pelo lado que pendeu
  // (uma amostra fixa de 30 mil hipóteses do mesmo jeito, com os pesos de verdade dentro: o cálculo inteiro levaria minutos)
  let sa = 777;
  const ra = () => ((sa = (sa * 16807) % 2147483647) / 2147483647);
  const H0 = [real, ...prior.filter(() => ra() < 30000 / prior.length)].filter((h) => TENT.some((t) => pesa(h, t.st, t.d) === '='));
  let sd = 4242;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  let tot = 0;
  const JOGOS = 6;
  for (let k = 0; k < JOGOS; k++) {
    let h = H0;
    const feitas = new Set();
    let n = 1;
    for (; n <= TENT.length; n++) {
      let best = [];
      let mc = -1;
      for (const t of TENT) {
        const kk = key(t);
        if (feitas.has(kk)) continue;
        let c = 0;
        for (const x of h) if (pesa(x, t.st, t.d) === '=') c++;
        if (c > mc) [mc, best] = [c, [t]];
        else if (c === mc) best.push(t);
      }
      const t = best[Math.floor(rnd() * best.length)];
      const o = pesa(real, t.st, t.d);
      if (o === '=') break;
      feitas.add(key(t));
      h = h.filter((x) => pesa(x, t.st, t.d) === o);
    }
    tot += n;
  }
  const lado = tot / JOGOS;
  console.log(`    se a Casa mostrar o lado no erro (as s15 e s17), pesar às cegas: ~${lado.toFixed(1)} julgamentos (~${((lado * seg) / 60).toFixed(1)} min): a balança vira o medidor`);
  check(lado < escuro / 3, `mostrar o lado barateia a força bruta em ${(escuro / lado).toFixed(0)} vezes: é por isso que a ficha propõe o julgamento no escuro (decisão do Pedro)`);
}

console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
