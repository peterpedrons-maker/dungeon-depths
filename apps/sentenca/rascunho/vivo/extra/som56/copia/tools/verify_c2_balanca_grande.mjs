// A BALANÇA GRANDE (s18, o fim do capítulo 2; docs/DIFICULDADE.md §12 e §12.9; docs/cap2/puzzles.md, ficha s18, 4ª rodada; DESIGN.md §160).
// LÊ a sala: o bloco `SALA` de src/scene/rooms/c2balancagrande.ts (os pesos, a amarração, as frases, a resposta e a geometria), interpreta os
// glifos pela gramática da escada dos cestos e prova, para TODO vetor de pesos compatível (os cestos de 0 a 9, o crime de 0 a 15; e, à parte, sem
// teto nenhum, por um resolvedor exato):
//   (1) uma resposta só entre as 1944 tentativas (3^4 × 2 × 2 × 2 estados, o dado em um dos três pratos), garantida e estrita;
//   (2) toda frase e a lei são necessárias para TER CERTEZA;
//   (3) as armadilhas não levam à resposta, e o ELO FRACO da 2ª rodada fechou: SEM esfregar a lisa (a lei sobre os três boatos à vista) a conta dá
//       CONTRADIÇÃO (não sobra nada para chutar: falta uma frase), e a lisa lida como confirmada também;
//   (4) a sorte (L1, fim de capítulo): p1 ≤ 1/1000; o melhor testador possível (só «não», a sala volta a cada erro) gasta 8 vezes o pensar e mais
//       de 3 h; e o que sobra para quem pensa pela metade;
//   (5) o que cada erro ensina (L2) e o que volta (L3), conferido no código da sala: só a recusa, nada de lado da balança;
//   (6) a geometria: os V caem no prato certo, nada pende em cima de prato, a coisa do braço cai fora, as cordas não cruzam as vigas, o vão da
//       grade da s17 acaba no vão do salão, a BOCA de arte (cenógrafo) contém o vão e não abre sobre o patamar, e a sala está na planta;
//   (7) o fim do capítulo (DESIGN.md §161): o altar do Eco só racha depois que a Casa aceita, a porta só abre pela placa depois do Eco, a linha 2 é
//       a do cartão do capítulo 2 e fica escondida até a pedra abrir, a face 1 é o DE NOVO (ensinado no próprio altar), o altar não dá dica, o salvo
//       guarda o meio (a pedra rachada à espera, ou o Eco ganho), e a passagem de fecho «DOIS · A Medida» sai da porta; a geometria do altar e da placa.
// Uso: node tools/verify_c2_balanca_grande.mjs (termina com OK ou FALHOU)
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const src = readFileSync(new URL('../src/scene/rooms/c2balancagrande.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, src.indexOf('; // fim da SALA', a0)));

// ══ A FICHA (da sala) ══
const VC = SALA.cestos.filter((c) => c.v);
const BC = SALA.cestos.filter((c) => c.braco);
const ORD = ['n1', 'n2', 'n3', 'n4', 'n5'];
const NOMEC = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' };
const PESO = Object.fromEntries(SALA.cestos.map((c) => [c.nome, c.peso]));
const NOMES = ORD.map((n) => NOMEC[n]);
const PR = ['A', 'B', 'C'];
const IP = { A: 0, B: 1, C: 2 };
// a amarração na ordem UM..CINCO: o V ([1º, 2º]: st 1 = vai para o 2º, queimando a perna do 1º; st 2 = vai para o 1º) ou 'braco'
const AMARRA = ORD.map((n) => {
  const c = SALA.cestos.find((x) => x.nome === n);
  return c.v ? c.v : 'braco' + c.braco;
});
const PEDRAS = SALA.pedras.map((p) => [p.braco, p.peso, p.nome]);
const FICHA = {
  pesos: ORD.map((n) => PESO[n]),
  crime: SALA.crime.peso,
  dado: SALA.dado,
  conf: SALA.conf.map((f) => f.w),
  boatos: [{ w: SALA.lisa.w, lisa: true, onde: 'a lisa do cesto do CRIME' }, ...SALA.boatos.map((b, i) => ({ w: b.w, onde: `a ${i + 1}ª tábua da parede da direita` }))],
  lei: SALA.lei.k,
  resposta: {
    st: ORD.map((n, j) => {
      const r = AMARRA[j];
      if (Array.isArray(r)) return SALA.solucao.v[n] === r[1] ? 1 : 2;
      return SALA.solucao.fica.includes(n) ? 0 : 1;
    }),
    q: SALA.pedras.map((p) => (SALA.solucao.fica.includes(p.nome) ? 0 : 1)),
    d: IP[SALA.solucao.dado],
  },
  seg: 50, // uma tentativa inteira: até onze cordas (a resposta queima seis, ~4 s cada), o dado (~3 s), andar em volta da armação (~15 s), o escuro e a recusa (~6 s)
  pensar: 35, // minutos de pensar de um jogador bom que não conhece a solução (estimativa do enigmista)
};

// ══ A GRAMÁTICA (a mesma do verify_c2_cestos.mjs): uma frase → uma igualdade linear entre pesos ══
const NUMS = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const SIZE = { pequeno: 1, grande: 2 };
const NOME = { ...NOMEC, crime: 'CRIME', igual: 'IGUAL', e: 'E', pequeno: 'PEQUENO', grande: 'GRANDE', conf: 'CONFIRMADO', boato: 'BOATO', verdade: 'VERDADE' };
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
// `modo`: 'certo'; 'semBraco' (o hábito das s15 e s17: o que se queima cai no prato de baixo; o que pende do braço não pesaria antes);
// 'semViga' (a viga da PENA lida como um prato só: basta A + B = C); 'Vinvertido' (o cesto cai do lado da perna queimada)
function pratos(v, t, modo = 'certo') {
  const W = [0, 0, v[5]];
  W[t.d] += FICHA.dado;
  AMARRA.forEach((r, j) => {
    const s = t.st[j];
    if (Array.isArray(r)) {
      let alvo = s === 1 ? r[1] : s === 2 ? r[0] : null;
      if (alvo && modo === 'Vinvertido') alvo = alvo === r[0] ? r[1] : r[0];
      if (alvo) W[IP[alvo]] += v[j];
    } else {
      const p = IP[r.slice(5)];
      if (modo === 'semBraco' ? s : !s) W[p] += v[j];
    }
  });
  PEDRAS.forEach(([p, w], i) => {
    if (modo === 'semBraco' ? t.q[i] : !t.q[i]) W[IP[p]] += w;
  });
  return W;
}
const assenta = (v, t, modo) => {
  const W = pratos(v, t, modo);
  return modo === 'semViga' ? W[0] + W[1] === W[2] : W[0] === W[1] && W[0] + W[1] === W[2];
};
let TT = [[]];
for (const r of AMARRA) TT = TT.flatMap((a) => (Array.isArray(r) ? [0, 1, 2] : [0, 1]).map((s) => [...a, s]));
let QQ = [[]];
for (const _ of PEDRAS) QQ = QQ.flatMap((a) => [[...a, 0], [...a, 1]]);
const TENT = TT.flatMap((st) => QQ.flatMap((q) => [0, 1, 2].map((d) => ({ st, q, d }))));
const key = (t) => `${t.st.join('')}${t.q.join('')}${t.d}`;
const ALVO = key(FICHA.resposta);
const fmt = (t) => {
  const p = AMARRA.map((r, j) => {
    const s = t.st[j];
    if (Array.isArray(r)) return s === 0 ? null : `${NOMES[j]} para o prato ${s === 1 ? r[1] : r[0]} (queimar a perna de ${s === 1 ? r[0] : r[1]})`;
    return s ? `${NOMES[j]} cai do braço do ${r.slice(5)}` : null;
  }).filter(Boolean);
  PEDRAS.forEach(([pp, w], i) => t.q[i] && p.push(`a pedra ${w === 2 ? 'GRANDE' : 'PEQUENA'} cai do braço de ${pp}`));
  return `${p.join(', ')}; o dado no prato ${PR[t.d]}`;
};
const respostas = (v, modo) => TENT.filter((t) => assenta(v, t, modo)).map(key);
const garante = (Vs, modo) => (Vs.length ? TENT.filter((t) => Vs.every((v) => assenta(v, t, modo))).map(key) : []);
const estrita = (Vs, alvo) =>
  Vs.length > 0 &&
  Vs.every((v) => {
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
const VIS = [1, 2, 3]; // os três boatos à vista (o 0 é a lisa)

// ══ O RESOLVEDOR EXATO (sem teto): todas as soluções inteiras e não negativas de um sistema de igualdades, com até 2 variáveis livres até `BIG` ══
function resolve(eqs, BIG = 400) {
  // eliminação de Gauss em racionais (frações como [num, den] seria pesado: os coeficientes são pequenos, os números de ponto flutuante bastam com
  // arredondamento na volta, e cada candidata é conferida de novo nas equações em inteiros)
  const A = eqs.map((e) => [...e.coef, -e.k]);
  const n = 6;
  const piv = [];
  let r = 0;
  for (let c = 0; c < n && r < A.length; c++) {
    let p = -1;
    for (let i = r; i < A.length; i++) if (Math.abs(A[i][c]) > 1e-9) p = p < 0 || Math.abs(A[i][c]) > Math.abs(A[p][c]) ? i : p;
    if (p < 0) continue;
    [A[r], A[p]] = [A[p], A[r]];
    const d = A[r][c];
    A[r] = A[r].map((x) => x / d);
    for (let i = 0; i < A.length; i++) if (i !== r && Math.abs(A[i][c]) > 1e-12) A[i] = A[i].map((x, j) => x - A[i][c] * A[r][j]);
    piv.push(c);
    r++;
  }
  for (let i = r; i < A.length; i++) if (Math.abs(A[i][n]) > 1e-9) return { sols: [], livres: 0 }; // (sem solução)
  const free = [...Array(n).keys()].filter((c) => !piv.includes(c));
  const lim = free.length <= 1 ? BIG : free.length === 2 ? 120 : 30;
  const sols = [];
  const rec = (k, fv) => {
    if (k === free.length) {
      const v = new Array(n).fill(0);
      free.forEach((c, i) => (v[c] = fv[i]));
      for (let i = r - 1; i >= 0; i--) {
        const c = piv[i];
        let x = A[i][n];
        for (let j = 0; j < n; j++) if (j !== c) x -= A[i][j] * v[j];
        v[c] = x;
      }
      const vi = v.map((x) => Math.round(x));
      if (vi.every((x, i) => Math.abs(x - v[i]) < 1e-6 && x >= 0) && eqs.every((e) => holdsV(e, vi))) sols.push(vi);
      return;
    }
    for (let x = 0; x <= lim; x++) rec(k + 1, [...fv, x]);
  };
  rec(0, []);
  return { sols, livres: free.length, lim };
}
// todas as soluções de «as confirmadas, e exatamente `L` dos boatos `bs` verdadeiros», sem teto: caso a caso (quais são os verdadeiros)
function semTeto(bs, L) {
  const out = new Map();
  const n = bs.length;
  let livres = 0;
  for (let m = 0; m < 1 << n; m++) {
    let c = 0;
    for (let j = 0; j < n; j++) if ((m >> j) & 1) c++;
    if (c !== L) continue;
    const vs = bs.filter((_, j) => (m >> j) & 1).map((j) => Bt[j]);
    const fs = bs.filter((_, j) => !((m >> j) & 1)).map((j) => Bt[j]);
    const r = resolve([...C, ...vs]);
    livres = Math.max(livres, r.livres);
    for (const v of r.sols) if (fs.every((f) => !holdsV(f, v))) out.set(v.join(), v);
  }
  return { sols: [...out.values()], livres };
}

console.log('A Balança Grande (s18, a sala no jogo: rooms/c2balancagrande.ts, 4ª rodada)');
console.log(`  as confirmadas: ${FICHA.conf.map((w) => `«${txt(w)}»`).join(' · ')}`);
console.log(`  os boatos: ${FICHA.boatos.map((b) => `«${txt(b.w)}» (${b.onde})`).join(' · ')}; a lei «${txt(SALA.lei.w)}»`);
console.log(`  a amarração: ${AMARRA.map((r, j) => `${NOMES[j]} ${Array.isArray(r) ? `em V entre ${r[0]} e ${r[1]}` : `no braço do ${r.slice(5)}`}`).join(', ')}; à vista, ${PEDRAS.map(([p, , n]) => `um ${n.toUpperCase()} no braço de ${p}`).join(' e ')}`);

// (1) uma resposta só
console.log('  (1) uma resposta só:');
const Vt = compat(tC, tB, FICHA.lei);
check(Vt.length === 1 && Vt[0].every((x, j) => x === real[j]), `as frases e a lei determinam os pesos: ${NOMES.map((n, j) => `${n} ${real[j]}`).join(', ')} e o CRIME ${FICHA.crime} (a lisa dizia ${-Bt[0].k}: ela é o boato verdadeiro que falta)`);
check(estrita(Vt, ALVO) && garante(Vt).join() === ALVO, `uma resposta só entre ${TENT.length} tentativas: ${fmt(FICHA.resposta)}`);
{
  const W = pratos(real, FICHA.resposta);
  console.log(`    na resposta: A ${W[0]}, B ${W[1]}, CRIME ${W[2]} (${W[0]} = ${W[1]} e ${W[0]} + ${W[1]} = ${W[2]})`);
  const tv = Bt.map((b) => holdsV(b, real));
  check(tv.filter(Boolean).length === FICHA.lei && tv[0] && VIS.filter((j) => tv[j]).length === 1, `na resposta, dois boatos verdadeiros (${tv.map((x) => (x ? 'V' : 'F')).join(' ')}): a lisa e um só dos três à vista`);
  const st = semTeto(tB, FICHA.lei);
  check(st.sols.length === 1 && st.sols[0].join() === real.join(), `SEM TETO (o resolvedor exato, pesos inteiros ≥ 0 de qualquer tamanho; ${st.livres} variável(is) livre(s) no pior caso): a mesma solução e só ela. A unicidade não depende de um peso máximo, que o jogador não conhece`);
}
// o triângulo dos três boatos à vista e a lisa que tem de ser verdade
{
  const [b1, b2, b3] = VIS;
  const pares = [[b1, b2, b3], [b1, b3, b2], [b2, b3, b1]];
  const tri = pares.every(([x, y, z]) => compat([0, 1, 2, 3], [], null, [TB[x], TB[y]]).every((v) => holdsV(Bt[z], v)));
  const algum = pares.some(([x, y]) => compat([0, 1, 2, 3], [], null, [TB[x], TB[y]]).length > 0);
  check(tri && algum, `o triângulo: com as confirmadas, quaisquer dois dos três boatos à vista fazem o terceiro verdadeiro (os três dizem a mesma coisa por caminhos diferentes)`);
  const dois = compat(tC, VIS, 2);
  const doisST = semTeto(VIS, 2);
  check(dois.length === 0 && doisST.sols.length === 0, 'logo «dois boatos verdadeiros» não cabe nos três à vista (contradição, com teto e sem teto): a lisa TEM de ser um dos dois verdadeiros, e só um dos à vista');
  const so = VIS.map((j) => ({ j, vs: semTeto([0, j], 2).sols.filter((v) => VIS.filter((x) => x !== j).every((x) => !holdsV(Bt[x], v))) }));
  check(so.filter((x) => x.vs.length).length === 1 && so.find((x) => x.vs.length).j === VIS.find((j) => holdsV(Bt[j], real)), `com a lisa verdadeira (CRIME ${-Bt[0].k}), cada boato à vista sozinho: ${so.map(({ j, vs }) => `«${txt(FICHA.boatos[j].w)}» ${vs.length ? `dá ${vs.map((v) => v.join(' ')).join(' / ')}` : 'dá peso negativo ou fracionário'}`).join('; ')}`);
}

// (2) toda frase é necessária
console.log('  (2) toda frase é necessária:');
FICHA.conf.forEach((w, i) => {
  const g = garante(compat(tC.filter((j) => j !== i), tB, FICHA.lei));
  check(!g.length, `sem a confirmada «${txt(w)}»: ${fmtG(g)}`);
});
FICHA.boatos.forEach((b, i) => {
  const tv = holdsV(Bt[i], real);
  const g = garante(compat(tC, tB.filter((j) => j !== i), tv ? FICHA.lei - 1 : FICHA.lei));
  check(!g.length, `sem o boato «${txt(b.w)}»${b.lisa ? ' (a lisa: sabendo que ela existe e que é verdade, sem saber o que diz)' : ''}: ${fmtG(g)}`);
});
check(!garante(compat(tC, tB, null)).length, 'sem a lei: nenhuma resposta garantida');

// (3) as armadilhas
console.log('  (3) as armadilhas (o hábito antigo e a leitura pelo desenho):');
const pools = {};
{
  const Vs = compat(tC, VIS, FICHA.lei);
  check(Vs.length === 0, `SEM ESFREGAR a lisa (a lei sobre os três boatos à vista): ${Vs.length ? fmtG(garante(Vs)) : 'CONTRADIÇÃO'}; não sobra nada para chutar: a conta diz que falta uma frase (o ELO FRACO da 2ª rodada, que deixava 12, fechou)`);
  const Vh = compat(tC, VIS, FICHA.lei, [TB[0]]);
  check(Vh.length === 0, `a lisa lida como CONFIRMADA (o hábito das s15 e s17, ignorando o BOATO no fim dela): ${Vh.length ? fmtG(garante(Vh)) : 'CONTRADIÇÃO'}`);
  const h0 = garante(compat(tC, tB, 0));
  const hT = garante(compat(tC, tB, Bt.length));
  check(!h0.includes(ALVO) && !hT.includes(ALVO), `«boato é mentira»: ${fmtG(h0)}; «boato é verdade»: ${fmtG(hT)}`);
  const wn = [1, 2, 3, 4, 5, -Bt[0].k];
  const arm = respostas(wn);
  check(!arm.includes(ALVO), `o número como peso (UM pesa 1...): ${arm.length ? `${arm.length} tentativa(s) assentariam, nenhuma é a resposta` : 'nenhuma tentativa assenta'}`);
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
    check(!g.includes(ALVO), `«${txt(x.w)}» com o número como NOME (o cesto e mais um): ${Vn.length ? fmtG(g) : 'contradição'}`);
  }
  for (const [modo, nome] of [['semBraco', 'ignorando os braços (queimar o que pende do braço o poria no prato)'], ['semViga', 'ignorando a viga da PENA (basta A + B = CRIME)'], ['Vinvertido', 'o V ao contrário (o cesto cai do lado da perna queimada)']]) {
    const r = respostas(real, modo);
    pools[modo] = r.length;
    check(!r.includes(ALVO) || (modo === 'semViga' && r.length >= 60), `${nome}: com os pesos certos, ${r.length} tentativa(s) serviriam${r.includes(ALVO) ? ', a certa entre elas, sem como escolher' : ', nenhuma é a resposta'}`);
  }
  const queimas = (t) => t.st.filter(Boolean).length + t.q.filter(Boolean).length;
  const duas = TENT.filter((t) => queimas(t) === 2 && assenta(real, t));
  check(!duas.length && queimas(FICHA.resposta) !== 2, `as duas cordas das s15 e s17 («ACENDER DOIS»): nenhuma tentativa com duas cordas assenta; a resposta pede ${queimas(FICHA.resposta)}`);
  // os padrões que um chutador tenta primeiro: todo V pela mesma regra (fica; vai para o 1º; vai para o 2º; para longe do CRIME; para o CRIME;
  // para A ou B), o braço e as pedras todos iguais (ficam ou caem), o dado em qualquer prato
  const regras = [(r) => 0, (r) => 1, (r) => 2, (r) => (r[1] === 'C' ? 2 : r[0] === 'C' ? 1 : 0), (r) => (r[1] === 'C' ? 1 : r[0] === 'C' ? 2 : 0), (r) => (r[1] === 'C' ? 2 : 1), (r) => (r[1] === 'C' ? 1 : 2)];
  const simples = new Set();
  for (const rl of regras) for (const b of [0, 1]) for (const d of [0, 1, 2]) simples.add(key({ st: AMARRA.map((r) => (Array.isArray(r) ? rl(r) : b)), q: PEDRAS.map(() => b), d }));
  check(!simples.has(ALVO), `os ${simples.size} chutes «de padrão» (todo V pela mesma regra, braço e pedras iguais, o dado em qualquer prato): nenhum é a resposta (ela manda UM para A, DOIS e QUATRO para o CRIME, TRÊS para B, e derruba o CINCO e o GRANDE, mas não o PEQUENO)`);
}

// (4) a sorte
console.log('  (4) a sorte e a força bruta (L1, fim de capítulo; sem retorno: no escuro, só «não», e a sala volta ao começo a cada erro):');
{
  const c = FICHA.seg;
  const N = TENT.length;
  const p1 = 1 / N;
  const acaso = (N + 1) / 2;
  const h = (n) => ((n * c) / 3600).toFixed(1);
  console.log(`    ${N} tentativas; a chance de acertar ao acaso numa tentativa: 1 em ${N}; nas 10 primeiras: ${((10 / N) * 100).toFixed(2)} %`);
  console.log(`    ao acaso: ~${acaso.toFixed(0)} tentativas de ~${c} s (a montagem inteira, refeita a cada reset): ~${h(acaso)} h`);
  // as duas igualdades de cada tentativa (A − B = 0 e A + B − C = 0), em coeficientes nos pesos
  const lin = (t) => {
    const z = pratos([0, 0, 0, 0, 0, 0], t);
    const base = [0, 1, 2, 3, 4, 5].map((j) => pratos([0, 1, 2, 3, 4, 5].map((i) => (i === j ? 1 : 0)), t).map((x, k) => x - z[k]));
    return { e1: base.map((w) => w[0] - w[1]), k1: z[0] - z[1], e2: base.map((w) => w[0] + w[1] - w[2]), k2: z[0] + z[1] - z[2] };
  };
  const LIN = TENT.map(lin);
  const ok = (L, v) => {
    let x = L.k1;
    let y = L.k2;
    for (let j = 0; j < 6; j++) (x += L.e1[j] * v[j]), (y += L.e2[j] * v[j]);
    return x === 0 && y === 0;
  };
  // o testador ideal: ordena as tentativas pelo número de hipóteses de peso que cada uma aceita (cestos de 0 a 5, o crime de 1 a 14) e tenta a
  // mais provável primeiro; a Casa só diz «não»
  const posDe = (cands) => {
    const n = TENT.map((t, i) => ({ k: key(t), n: cands.reduce((a, v) => a + (ok(LIN[i], v) ? 1 : 0), 0) }));
    const nA = n.find((x) => x.k === ALVO).n;
    return { pos: n.filter((x) => x.n > nA).length + (n.filter((x) => x.n === nA).length + 1) / 2, pool: n.filter((x) => x.n > 0).length, nA };
  };
  const prior = [];
  for (let i = 0; i < 6 ** 5; i++) {
    const v = [0, 1, 2, 3, 4].map((j) => Math.floor(i / 6 ** j) % 6);
    for (let cc = 1; cc <= 14; cc++) prior.push([...v, cc]);
  }
  const ideal = posDe(prior);
  console.log(`    o testador ideal (ordena as ${N} pelas hipóteses de peso que cada uma aceita): ~${ideal.pos.toFixed(0)} tentativas: ~${h(ideal.pos)} h`);
  const P = FICHA.pensar;
  check(p1 <= 1 / 1000, `a lei da sorte (fim de capítulo): 1 em ${N} por tentativa (o máximo é 1 em 1000)`);
  check((ideal.pos * c) / 60 >= 8 * P && (ideal.pos * c) / 3600 > 3, `o testador ideal custa ~${h(ideal.pos)} h (e ~${h(acaso)} h ao acaso), contra ~${P} min de pensar: ${((ideal.pos * c) / 60 / P).toFixed(1)} vezes, e mais de 3 h (a lei do fim de capítulo: 8 vezes e 3 h)`);
  // quem pensa pela metade
  console.log('    quem pensa pela metade (o que sobra para chutar, e quanto custa ao melhor testador dentro do que sobrou):');
  const E1 = compat(tC, VIS, 1); // (deduziu que falta um boato verdadeiro, mas não o leu: a lisa)
  const o1 = posDe(E1);
  const semLei = posDe(compat(tC, [], null));
  console.log(`      · não esfregou a lisa e aplicou a lei aos três à vista: CONTRADIÇÃO, nada para chutar (a conta pede a frase que falta)`);
  console.log(`      · deduziu que falta um boato verdadeiro e não o achou (a lisa sem ler): ${o1.pool} tentativas possíveis, a certa por volta da ${o1.pos.toFixed(0)}ª (~${h(o1.pos)} h)`);
  console.log(`      · esqueceu a viga da PENA (deduziu os pesos, só fecha A + B = CRIME): ${pools.semViga} tentativas, ~${((pools.semViga + 1) / 2).toFixed(0)} na média (~${h((pools.semViga + 1) / 2)} h)`);
  console.log(`      · ignorou a lei: ${semLei.pool} tentativas possíveis, a certa por volta da ${semLei.pos.toFixed(0)}ª (~${h(semLei.pos)} h)`);
  check(o1.pos * c >= 45 * 60 && pools.semViga >= 60 && semLei.pos * c >= 3600, `pensar pela metade não resolve barato: o elo mais fraco agora é esquecer a viga da PENA (${pools.semViga} tentativas, ~${h((pools.semViga + 1) / 2)} h, e só para quem fez toda a dedução dos pesos); sem a lisa, nada`);
}

// (5) L2 e L3, no código da sala
console.log('  (5) o que cada erro ensina (L2) e o que volta (L3), no código da sala:');
{
  const jul = src.slice(src.indexOf("if (fase === 'livre' && !solved)"), src.indexOf('lisa.update();', src.indexOf("if (fase === 'livre' && !solved)")));
  check(/movel\.assenta\(\)/.test(jul) && jul.indexOf('movel.assenta()') < jul.indexOf('movel.unlock()'), 'o julgamento pergunta `movel.assenta()` SEM destravar; só destrava (e as vigas se mexem) quando a Casa aceita');
  check(/ctx\.recusa\(/.test(jul) && !/caption\(/.test(src) && (jul.match(/movel\.show = true/g) ?? []).length === 1, 'errado: nada pende, MAIS e MENOS não acendem (`show` só no certo), nenhuma legenda; um instante parado e a recusa da Casa (`ctx.recusa`)');
  check(!/pede|pisca/.test(src.replace(/\/\/.*$/gm, '')), 'nada pede o que falta (nenhum soquete ou palavra pisca; não há «ACENDER n»)');
  const rec = src.slice(src.indexOf('const resetAll = () => {'), src.indexOf('};', src.indexOf('const resetAll = () => {')));
  check(/vcs\.forEach\(resetVC\)/.test(rec) && /bis\.forEach\(resetBI\)/.test(rec) && /movel\.reset\(\)/.test(rec) && !/lisa/.test(rec), 'a recusa volta tudo o que é da tentativa (as cordas, os cestos do V, o CINCO e as pedras, a balança travada no meio) e NÃO a lisa lida (o reset tira o progresso, não o conhecimento)');
  check(/recomecar: \(\) => \{/.test(src) && /estado: \(\) =>/.test(src) && /releaseDie = true/.test(src), 'o contrato do motor: `recomecar()`, `estado()`, e o dado volta para a mão depois da recusa');
  check(/fireAim/.test(src) && /0xe0b878/.test(src), 'fica a ajuda de EXECUÇÃO (a corda sob a mira clareia e o arremesso vai até ela), que não diz nada da solução');
}

// (6) a geometria (a física do V e o lugar das coisas), da SALA
console.log('  (6) a geometria:');
{
  const BA = SALA.balanca;
  const PN = BA.pena;
  const pan = { C: [BA.x - BA.braco, BA.z], A: [BA.x + BA.braco, BA.z + PN.braco], B: [BA.x + BA.braco, BA.z - PN.braco] };
  const CB = SALA.cesto;
  const HK = SALA.ganchoY;
  const L = HK - (BA.panY + CB.h + 0.06);
  const pw = BA.pan.w / 2;
  const pd = BA.pan.d / 2;
  const mainY = BA.hook - BA.desce;
  const subY = mainY - PN.desce;
  const inPan = (x, z, m) => Object.entries(pan).find(([, [px, pz]]) => Math.abs(x - px) < pw + m && Math.abs(z - pz) < pd + m)?.[0];
  const mids = [];
  let okSpots = true;
  let okRopes = true;
  const spotsDe = { A: [], B: [], C: [] };
  for (const c of VC) {
    const H = c.v.map((id) => [pan[id][0] + c.spots[id][0], pan[id][1] + c.spots[id][1]]);
    c.v.forEach((id) => spotsDe[id].push({ nome: c.nome, x: c.spots[id][0], z: c.spots[id][1], w: CB.w, d: CB.d }));
    for (const id of c.v) if (Math.abs(c.spots[id][0]) + CB.w / 2 > pw - 0.03 || Math.abs(c.spots[id][1]) + CB.d / 2 > pd - 0.03) okSpots = false;
    const D = Math.hypot(H[0][0] - H[1][0], H[0][1] - H[1][1]);
    const ring = [(H[0][0] + H[1][0]) / 2, HK - Math.sqrt(L * L - (D / 2) ** 2), (H[0][1] + H[1][1]) / 2];
    mids.push({ nome: c.nome, x: ring[0], y: ring[1], z: ring[2], base: ring[1] - 0.06 - CB.h });
    // as cordas (do gancho à argola) não cruzam a viga de cima (y = mainY, x de -braço a +braço, z = BA.z) nem a da PENA (x = ponta, z ± braço)
    for (const h of H) {
      const at = (y) => {
        const s = (HK - y) / (HK - ring[1]);
        return [h[0] + s * (ring[0] - h[0]), h[1] + s * (ring[2] - h[1])];
      };
      const [xm, zm] = at(mainY);
      if (ring[1] < mainY && Math.abs(xm - BA.x) < BA.braco + 0.1 && Math.abs(zm - BA.z) < 0.15) okRopes = false;
      const [xs, zs] = at(subY);
      if (ring[1] < subY && Math.abs(xs - pan.A[0]) < 0.15 && Math.abs(zs - BA.z) < PN.braco + 0.1) okRopes = false;
    }
  }
  check(okSpots, 'cada cesto do V assenta DENTRO do prato do gancho que segura (o gancho fica bem em cima do lugar dele; a perna tem o comprimento exato para o pé chegar à bandeja)');
  const sobre = mids.filter((m) => inPan(m.x, m.z, 0.25));
  check(!sobre.length, `pendurado nas duas pernas, nenhum cesto fica em cima de um prato (os fundos dos V: ${mids.map((m) => `${NOMEC[m.nome]} (${m.x.toFixed(2)}, ${m.z.toFixed(2)}) a ${m.base.toFixed(2)} m`).join(', ')}): queimadas as duas pernas, ele cai no chão`);
  let sep = Infinity;
  for (let i = 0; i < mids.length; i++) for (let j = i + 1; j < mids.length; j++) sep = Math.min(sep, Math.hypot(mids[i].x - mids[j].x, mids[i].z - mids[j].z) + (Math.abs(mids[i].y - mids[j].y) > CB.h + 0.1 ? 9 : 0));
  check(sep > CB.w + 0.15, `os cestos pendurados não se encostam (a menor distância entre dois na mesma altura: ${sep.toFixed(2)} m)`);
  check(okRopes, 'nenhuma corda de V atravessa a viga de cima nem a viga da PENA');
  // os lugares de cada prato: não se sobrepõem, nem com o CRIME (no C) nem com o dado (na frente)
  const CR = SALA.crime;
  let okPan = true;
  for (const id of PR) {
    const L2 = [...spotsDe[id], { nome: 'dado', x: 0, z: BA.dado_dz, w: 0.32, d: 0.32 }, ...(id === 'C' ? [{ nome: 'crime', x: CR.dx, z: CR.dz, w: CR.w, d: CR.d }] : [])];
    for (let i = 0; i < L2.length; i++) for (let j = i + 1; j < L2.length; j++) if (Math.abs(L2[i].x - L2[j].x) < (L2[i].w + L2[j].w) / 2 + 0.02 && Math.abs(L2[i].z - L2[j].z) < (L2[i].d + L2[j].d) / 2 + 0.02) okPan = false;
  }
  check(okPan, 'em cada prato, os lugares dos cestos, o do CRIME e o do dado não se sobrepõem');
  const fora = [...BC.map((c) => ({ nome: NOMEC[c.nome], p: c.braco, w: CB.w })), ...SALA.pedras.map((p) => ({ nome: p.nome.toUpperCase(), p: p.braco, w: p.w }))].every((it) => SALA.braco.arm - it.w / 2 > pw + 0.03);
  check(fora, `o que pende dos braços (o CINCO e as pedras) fica para FORA do prato (${SALA.braco.arm} m do meio, o prato tem ${pw} de meia largura): queimado, cai no chão, não no prato`);
  // o vão da grade da s17 acaba no vão da parede oeste do salão (o plano: a s17 gira para o norte, origem (49, -1); a s18 para o leste, (60,2, -12))
  const s17 = readFileSync(new URL('../src/scene/rooms/c2ensaio.ts', import.meta.url), 'utf8');
  const b0 = s17.indexOf('const SALA = ');
  const S17 = JSON.parse(s17.slice(b0 + 'const SALA = '.length, s17.indexOf('; // fim da SALA', b0)));
  const plan = JSON.parse(readFileSync(new URL('../src/scene/planta_cap2.json', import.meta.url), 'utf8'));
  const e17 = plan.salas.find((s) => s.n === 'O Ensaio');
  const e18 = plan.salas.find((s) => s.n === 'A Balança Grande');
  check(!!e18 && e18.d === 'E' && e18.saida[0] === 'B' && e18.entrada[0] === 'F' && e18.andar === 'F', `a sala está na planta (planta_cap2.json): ${e18 ? `girada para ${e18.d}, origem (${e18.x}, ${e18.z}), a porta no fundo e a entrada na frente` : 'NÃO'}`);
  if (e18 && e17) {
    const gz = e17.z + S17.grade.z; // (a s17 gira para o norte: o z local é o y do plano)
    const vaoEnd = e17.x + S17.sala.X1 + 0.4 + 2.6; // (a parede de 40 cm e o vão de 2,6 m)
    const lx = gz - e18.z; // (a s18 gira para o leste: o y do plano é o x local)
    const lz = e18.x - vaoEnd; // (e o x do plano é o -z local)
    const yWorld17 = S17.grade.y; // (acima do chão da s17, a -12; o patamar da s18 fica no mesmo -12)
    const VA = SALA.vao;
    check(Math.abs(lx - VA.x) < 0.05 && lz >= SALA.sala.Z1 - 0.01 && lz <= SALA.sala.Z1 + 0.41 && Math.abs(SALA.sala.PAT + yWorld17 - 0.1 - VA.y) < 0.05, `o vão da grade da s17 acaba dentro da parede da entrada do salão, no vão dela (x local ${lx.toFixed(2)}, ${(SALA.sala.PAT + yWorld17).toFixed(2)} m acima do chão de lá): o pano preto saiu e a Balança Grande se vê pela grade`);
    const door17 = e17.x + S17.sala.X1;
    const ent18 = e18.x - SALA.sala.Z1;
    check(Math.abs(ent18 - door17 - 3.2) < 0.01, `a porta da s17 (x ${door17} do plano) e a entrada do salão (x ${ent18.toFixed(1)}): o corredor da porta (3,2 m) chega reto nela, a -12`);
  }
  check(!/fundo = new THREE\.Mesh/.test(s17), 'o pano `fundo` atrás da grade da s17 saiu');
  // a BOCA do vão do lado de cá (constante de arte do cenógrafo, maior que SALA.vao): contém o vão da grade, fica acima do patamar (a parede de
  // baixo dele continua cheia) e abre sobre o vazio, longe da guarda do patamar (ninguém chega nela; o dado não passa de Z1, `clampDie`)
  const bm = src.match(/const BOCA = \{ x0: VA\.x - VA\.w \/ 2, x1: (-?[\d.]+), y0: PAT \+ ([\d.]+), y1: VA\.y \+ VA\.h \};/);
  const VA = SALA.vao;
  const S = SALA.sala;
  if (!bm) check(false, 'a BOCA do vão (c2balancagrande.ts) no formato conhecido');
  else {
    const BO = { x0: VA.x - VA.w / 2, x1: +bm[1], y0: S.PAT + +bm[2], y1: VA.y + VA.h };
    check(BO.x0 <= VA.x - VA.w / 2 + 1e-9 && BO.x1 >= VA.x + VA.w / 2 && BO.y0 <= VA.y && BO.y1 >= VA.y + VA.h - 1e-9, `a BOCA (x ${BO.x0.toFixed(2)} a ${BO.x1}, y ${BO.y0.toFixed(2)} a ${BO.y1.toFixed(2)}) contém o vão da grade (x ${(VA.x - VA.w / 2).toFixed(2)} a ${(VA.x + VA.w / 2).toFixed(2)}, y ${VA.y} a ${(VA.y + VA.h).toFixed(2)})`);
    check(BO.y0 >= S.PAT && BO.x1 < S.PX0 - 0.5 && /views: \[\{ room: 'O Ensaio', box: \[BOCA\.x0, BOCA\.y0/.test(src), `a BOCA fica acima do patamar (${BO.y0.toFixed(2)} ≥ ${S.PAT}) e a ${(S.PX0 - BO.x1).toFixed(1)} m da guarda dele, sobre o vazio (o jogador não chega; a vista da s17 usa a caixa da BOCA)`);
  }
}

// (7) o fim do capítulo: o altar do Eco, a linha 2, a placa e a passagem 2→3 (DESIGN.md §161)
console.log('  (7) o fim do capítulo (o altar do Eco, a linha 2, a placa, a passagem):');
{
  const rd = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const alt = rd('../src/scene/rooms/c2altareco.ts');
  const code = (t) => t.replace(/\/\/.*$/gm, '');
  const ac = code(alt);
  const sc = code(src);
  // o altar
  // (§217: o altar ganhou opções para o da Troca, no fim do capítulo 3; os padrões são os do Eco, e a Balança Grande não passa nenhuma delas)
  const chamada = sc.slice(sc.indexOf('makeAltarEco(kit, ctx, {'), sc.indexOf('});', sc.indexOf('makeAltarEco(kit, ctx, {')));
  const padrao = /const FLAG: Flag = o\.flag \?\? 'eco';/.test(ac) && /const FACE = o\.face \?\? 1;/.test(ac) && /const GLIFO = o\.glifo \?\? 'denovo';/.test(ac) && /const LINHA = o\.linha \?\? LINHA2;/.test(ac) && !/\b(flag|face|glifo|linha|pensa|depois):/.test(chamada);
  check(padrao && /ctx\.altar\(\{[\s\S]*?flag: FLAG,[\s\S]*?face: FACE,/.test(ac) && /p === 'glow'[\s\S]*?ctx\.seen\(GLIFO\)/.test(ac), 'o altar dá a face 1 (o marco `eco`, a cena do motor `ctx.altar`) e, no brilho, o DE NOVO entra no diário (o glifo da face; os padrões do altar, que a Balança Grande não muda)');
  const fg = rd('../src/story/faceglyph.ts');
  const lex = JSON.parse(rd('../src/story/lexicon.json'));
  const LX = Array.isArray(lex) ? lex : Object.values(lex);
  check(/1: 'denovo'/.test(fg) && LX.find((w) => w.id === 'denovo')?.cap === 2, 'a face 1 mostra o DE NOVO (faceglyph.ts) e o léxico o põe no capítulo 2 (o achado é o altar: o glifo do nicho acende junto com a face nova)');
  const ch = rd('../src/story/chapters.ts');
  const l2 = ch.match(/\{ n: 2,[^}]*line: \[([^\]]*)\]/)?.[1].replace(/['\s]/g, '').split(',');
  const la = alt.match(/export const LINHA2 = \[([^\]]*)\]/)?.[1].replace(/['\s]/g, '').split(',');
  check(!!l2 && !!la && l2.join(' ') === la.join(' ') && la.join(' ') === 'pena igual crime boato', `a linha 2 do altar é a do cartão do capítulo 2 («${(la ?? []).join(' ').toUpperCase()}»)`);
  check(/words: LINHA,[^)]*hidden: true[^)]*chalk: true/.test(ac) && (ac.match(/showLine\(true\)/g) ?? []).length === 2 && /const toDone = \(\) => \{[\s\S]*?showLine\(true\)/.test(ac), 'a linha 2 é a giz e fica escondida até a pedra descer (ou o Eco já ganho): nunca se mistura com as frases do puzzle');
  check(/makeInscription\(dnG, \{ words: \[GLIFO\][^)]*hidden: true/.test(ac), 'o DE NOVO do nicho fica escondido atrás da pedra (a leitura não o pega através dela)');
  // o DE NOVO se vê DE PÉ: deitado no chão do nicho, entre a frente e o ponto em que o raio do olho (1,6 m), passando rente à borda de cima da boca,
  // bate no chão; quem está a 0,6 e a 1,3 m da frente (onde se age) vê o glifo inteiro
  {
    const num = (re) => +(alt.match(re)?.[1] ?? NaN);
    const OW = num(/const OW = ([\d.]+);/);
    const OY0 = num(/const OY0 = ([\d.]+);/);
    const dn = num(/const DNX = X0 \+ ([\d.]+);/);
    const sz = num(/words: \[GLIFO\][^}]*size: ([\d.]+)/);
    const D = SALA.altar.d;
    const OY1 = OY0 + OW;
    const half = (sz * (96 + 2 * 14)) / 96 / 2; // (o painel do glifo: a célula de 96 px e a margem de 14, glyphcell.ts)
    const vis = (L) => D - (L * (OY1 - OY0)) / (1.6 - OY1); // (o ponto mais fundo do chão que se vê, da parede; L = do olho à frente)
    const ok = [0.6, 1.3].every((L) => dn - half >= vis(L) - 1e-9) && dn + half <= D - 0.02;
    check(ok, `o DE NOVO no chão do nicho se vê de pé (de 0,6 m da frente, o chão aparece a partir de ${vis(0.6).toFixed(2)} m da parede; de 1,3 m, de ${vis(1.3).toFixed(2)}; o glifo vai de ${(dn - half).toFixed(2)} a ${(dn + half).toFixed(2)})`);
  }
  check(/if \(st === 'sealed' && solved\)/.test(ac) && /altar\.update\(dt, solved\)/.test(sc), 'a pedra só racha depois que a Casa aceitou a balança (nada no altar fala da balança antes)');
  check(!/caption\(/.test(ac) && !/pede|pisca/.test(ac), 'o altar não tem legenda nem pisca o que falta (com o dado fora da mão, E/AGIR o recolhe, como em todo lugar)');
  // a porta e a placa
  const certo = sc.slice(sc.indexOf("} else if (fase === 'pesa') {"), sc.indexOf("} else if (fase === 'erro') {"));
  check(!/door|sfx\('door'\)|doorK|plateOpen/.test(certo) && /doorK \+= \(\(plateOpen \? 1 : 0\) - doorK\)/.test(sc), 'a Casa aceitar a balança NÃO abre a porta (a frase dela acende, só): a porta segue `plateOpen`');
  check(/if \(!plateOpen && solved && altar\.done\(\)\) \{\s*plateOpen = true;/.test(sc) && /d\.face === 2 && onPlate\(\)/.test(sc) && /solved && altar\.done\(\) && altar\.placa\(\)/.test(sc), 'a porta abre com o dado de Peso parado na placa, e só com o Eco já ganho; a placa sobe do chão quando o dado diz «PLACA» (antes, escondida: não é peça do puzzle)');
  check(/exitReached: \(\) => solved && plateOpen && entrou/.test(sc) && /fecho: \{/.test(sc), 'a saída do capítulo pede a balança aceita e a porta aberta pela placa; a sala declara o `fecho` (o olhar e a balança que pende)');
  check(/altar\.begin\(true\)/.test(sc.slice(sc.indexOf('skip() {'))) && /if \(ctx\.flag\(FLAG\)\) \{\s*toDone\(\);/.test(ac) && /else if \(solved\) toCracked\(\)/.test(ac), 'o salvo guarda o meio: balança aceita sem o Eco = a pedra rachada à espera; com o Eco = o nicho aberto, a placa em cima, a porta aberta');
  // a passagem
  const fr = code(rd('../src/scene/engine/frame.ts'));
  const ps = code(rd('../src/scene/engine/passage.ts'));
  // (§191: o cartão por cima da imagem, `showCard`; sem a descida do capítulo 3 depois, ele fica e a tela de fim vem por cima; com ?cap3=1 a passagem
  // continua andando pela descida «Até a Rocha»)
  check(/const fimCap = rooms\[cx\.curRoom\]\?\.fecho \? \(rooms\[cx\.curRoom\]\.chapter \?\? 2\) : 0;/.test(fr) && /if \(fim2\) startPassage\('fim', fimCap\)/.test(fr) && /chapter: 2,/.test(sc) && /showCard\(n, 'close', stay\)/.test(ps) && /const stay = p\.mode === 'fim' && p\.cont < 0/.test(ps) && /fecho\?\.pende\?\.\(\)/.test(ps), 'pela porta, a passagem de fecho: a Casa pende, a balança oscila e volta ao IGUAL, o cartão «DOIS · A Medida» com a linha 2 por cima da imagem, e a tela de fim (sem o ?cap3=1; com ele, a descida do capítulo 3)');
  // a geometria do altar e da placa
  const AL = SALA.altar;
  const S = SALA.sala;
  const PL = SALA.pilar;
  const XF = S.X0 + AL.d + 0.12; // (a capa)
  const pads = SALA.pilares.map(([x, z]) => [x - PL.w / 2 - 0.2, z - PL.w / 2 - 0.2, x + PL.w / 2 + 0.2, z + PL.w / 2 + 0.2]);
  const rot = Object.values(SALA.rotulos).filter(Array.isArray).map(([x, z]) => [x - 0.29, z - 0.19, x + 0.29, z + 0.19]);
  const livre = (x, z, r) => ![...pads, ...rot].some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r);
  const IX = S.X0 + AL.d + 0.3;
  check(livre(IX + 0.5, AL.z, 0.35) && Math.min(...pads.map(([a]) => a)) - XF > 2, `diante da pedra há onde ficar (o ponto de agir a ${(IX - S.X0).toFixed(2)} m da parede; o pilar mais perto a ${(Math.min(...pads.map(([a]) => a)) - XF).toFixed(1)} m da capa)`);
  const PZ = S.Z0 + 1.9;
  const plate = [-0.7, PZ - 0.7, 0.7, PZ + 0.7];
  const BA = SALA.balanca;
  const pans = [[BA.x - BA.braco, BA.z], [BA.x + BA.braco, BA.z + BA.pena.braco], [BA.x + BA.braco, BA.z - BA.pena.braco]];
  check(livre(0, PZ, 0.9) && plate[1] > S.Z0 + 0.5 && pans.every(([x, z]) => Math.abs(z - PZ) > BA.pan.d / 2 + 1.5), `a placa (1,4 m, a ${(PZ - S.Z0).toFixed(1)} m da porta, no meio) não encosta em pilar, rótulo nem prato`);
}

console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
