// Verifica a s6 «Do Lado de Lá» do capítulo 3 (rooms/c3ladodela.ts; PUZZLES.md Sala 50; DESIGN.md §201). Lê o bloco SALA da sala (JSON entre
// `const SALA = ` e `; // fim da SALA`) e prova, pelo MESMO desenho da sala:
//  1. a VISTA: de cada banco, por quais janelas do muro se vê cada braseiro (a linha do assento ao braseiro passa por uma janela), firme (com folga
//     para o tamanho do braseiro e para quem confere de pé, atrás do banco) em todo par que uma frase usa;
//  2. a VERDADE de cada frase (ALGUÉM / NINGUÉM ACENDER BRASEIRO n: a fuligem; EU VER ...: a vista do banco dela), e por isso a resposta é UMA só:
//     as lamparinas acesas são exatamente as das testemunhas que dizem a verdade;
//  3. as ARMADILHAS dão outra resposta (o hábito não chega): ler EU VER sem a vista; achar que quem não vê mente; ler NINGUÉM como ALGUÉM; ler o
//     número como a posição (da esquerda para a direita) e não o nome talhado; «a mesma frase, a mesma verdade»; apagar (ou manter) todo EU VER;
//  4. TODA pista é necessária: sem a fuligem, sem a vista ou sem os números talhados sobra mais de uma resposta;
//  5. a SORTE (L1): 2^10 respostas, o custo de cada tentativa e o tempo de quem chuta, do testador ideal e de quem pensa pela metade.
// Uso: node tools/verify_c3_ladodela.mjs
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c3ladodela.ts', import.meta.url), 'utf8');
const a = src.indexOf('const SALA = {');
const b = src.indexOf('; // fim da SALA', a);
if (a < 0 || b < 0) throw new Error('não achei o bloco SALA em c3ladodela.ts');
const SALA = JSON.parse(src.slice(a + 'const SALA = '.length, b));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const IDS = new Set((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => w.id));

let ok = true;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) ok = false;
};

const T = SALA.testemunhas;
const BR = SALA.braseiros;
const MU = SALA.muro;
const NW = T.x.length;
const nome = (id) => Number(id.slice(1));
// ── 1. a vista ──
// a linha do assento (x, z) ao braseiro passa pelo muro em z = muro.z; vê se passa DENTRO de uma janela. Firme: todas as amostras (o assento ±0,2 m
// e de pé atrás do banco, o braseiro ±0,15 m) caem do mesmo lado
const vista = (xw, xb) => {
  let dentro = 0;
  let fora = 0;
  for (const zw of [T.z - 0.1, T.z + 0.8, T.z + 1.4])
    for (const dx of [-0.2, 0, 0.2])
      for (const db of [-0.15, 0, 0.15]) {
        const t = (MU.z - zw) / (SALA.zb - zw);
        const x = xw + dx + (xb + db - xw - dx) * t;
        if (MU.janelas.some((c) => Math.abs(x - c) < MU.jl / 2 - 0.02)) dentro++;
        else fora++;
      }
  return fora === 0 ? 1 : dentro === 0 ? 0 : null;
};
const V = T.x.map((xw) => BR.map((br) => vista(xw, br.x)));
console.log('A VISTA (de cada banco, da esquerda para a direita; cada coluna é um braseiro da esquerda para a direita, com o número talhado):');
console.log(`      ${BR.map((br) => `n${br.n}`).join(' ')}`);
V.forEach((r, w) => console.log(`  T${w}  ${r.map((v) => (v === 1 ? ' vê' : v === 0 ? '  .' : '  ?')).join('')}`));
// as janelas e a porta não se encostam; o vão da porta (fechado pela laje) não é janela
check(MU.janelas.every((c) => Math.abs(c - MU.porta.x) > MU.jl / 2 + MU.porta.l / 2 + 0.3), 'as janelas ficam longe do vão da porta (a laje fechada tapa a vista por ali)');

// ── 2. a verdade ──
const posDe = (n) => BR.findIndex((br) => br.n === n);
// a frase como lógica: { vê: braseiro que ele diz ver (ou null), aceso: true/false/null (o que diz do fogo), n }
const ler = (ws) => {
  for (const w of ws) if (!IDS.has(w)) throw new Error(`palavra fora do léxico: ${w}`);
  const n = nome(ws[ws.length - 1]);
  const s = ws.join(' ');
  if (s === `alguem acender brasa n${n}`) return { ver: false, fogo: true, n };
  if (s === `ninguem acender brasa n${n}`) return { ver: false, fogo: false, n };
  if (s === `eu ver brasa n${n}`) return { ver: true, fogo: null, n };
  if (s === `eu ver alguem acender brasa n${n}`) return { ver: true, fogo: true, n };
  throw new Error(`frase que o verificador não sabe ler: ${s}`);
};
const F = T.frases.map(ler);
// o jeito de avaliar: `modo` muda UMA regra (as armadilhas)
const avalia = (w, modo = {}) => {
  const f = F[w];
  const n = modo.ningAlg && f.fogo === false ? { ...f, fogo: true } : f;
  const p = modo.posicao ? n.n - 1 : posDe(n.n);
  const aceso = modo.semFuligem ? null : BR[p].aceso;
  const ve = modo.semVista ? null : V[w][p];
  let r = true;
  if (n.fogo !== null) {
    if (aceso === null) return null;
    r = r && aceso === n.fogo;
  }
  if (n.ver && !modo.verSemVista) {
    if (ve === null) return null;
    r = r && ve === 1;
  }
  if (modo.cegoMente && !n.ver) {
    if (ve === null) return null;
    if (ve === 0) r = false;
  }
  if (modo.todoEuVer !== undefined && n.ver) r = modo.todoEuVer;
  return r;
};
const certo = F.map((_, w) => avalia(w));
check(certo.every((v) => v !== null), 'cada frase tem uma verdade só: nenhum par que uma frase usa fica na beira de uma janela');
{
  // a sala julga com a linha do MEIO do assento ao meio do braseiro (rooms/c3ladodela.ts, `verdade`): tem de dar a mesma resposta
  const sala = F.map((f, w) => {
    const br = BR[posDe(f.n)];
    const t = (MU.z - T.z) / (SALA.zb - T.z);
    const ve = MU.janelas.some((c) => Math.abs(T.x[w] + (br.x - T.x[w]) * t - c) < MU.jl / 2);
    if (!f.ver) return br.aceso === f.fogo;
    return f.fogo === true ? ve && br.aceso : ve;
  });
  check(sala.every((v, w) => v === certo[w]), 'a conta da sala (a linha do meio do assento) dá a mesma resposta');
}
const usados = F.map((f, w) => (f.ver ? V[w][posDe(f.n)] : 1));
check(usados.every((v) => v !== null), 'a vista de todo banco que diz EU VER é firme (de pé atrás do banco também)');
console.log(`  a resposta: acesas ${certo.map((v, w) => (v ? `T${w}` : null)).filter(Boolean).join(' ')} · apagadas ${certo.map((v, w) => (!v ? `T${w}` : null)).filter(Boolean).join(' ')}`);
check(certo.filter(Boolean).length >= 4 && certo.filter((v) => !v).length >= 3, 'a resposta mistura verdade e mentira (nem quase todas acesas, nem quase todas apagadas)');
const euVer = F.map((f, w) => (f.ver ? certo[w] : null)).filter((v) => v !== null);
check(euVer.includes(true) && euVer.includes(false), 'há EU VER verdadeiro e falso (a vista decide; «todo EU VER mente» não serve)');
const nuas = F.map((f, w) => (!f.ver ? certo[w] : null)).filter((v) => v !== null);
check(nuas.includes(true) && nuas.includes(false), 'há frase sem EU VER verdadeira e falsa (a fuligem decide)');
// a mesma frase em dois bancos, com verdades diferentes (quem viu e quem só repete)
const pares = [];
for (let i = 0; i < NW; i++) for (let j = i + 1; j < NW; j++) if (T.frases[i].join() === T.frases[j].join() && certo[i] !== certo[j]) pares.push(`T${i}/T${j}`);
check(pares.length >= 1, `a mesma frase em dois bancos tem verdades diferentes (quem viu e quem só repete): ${pares.join(', ') || 'nenhuma'}`);

// ── 3. as armadilhas ──
const difere = (modo) => {
  const r = F.map((_, w) => avalia(w, modo));
  return r.filter((v, w) => v !== certo[w]).length; // (null = o hábito não decide: conta como diferente)
};
const ARM = [
  ['EU VER sem a vista (só a fuligem)', { verSemVista: true }],
  ['quem não vê o braseiro mente (mesmo sem EU VER)', { cegoMente: true }],
  ['NINGUÉM lido como ALGUÉM (é o mesmo glifo com o ZERO)', { ningAlg: true }],
  ['o número é a posição (da esquerda para a direita), não o nome talhado', { posicao: true }],
  ['todo EU VER mente', { todoEuVer: false }],
  ['todo EU VER diz a verdade', { todoEuVer: true }],
];
for (const [nomeA, modo] of ARM) {
  const d = difere(modo);
  check(d >= 2, `armadilha «${nomeA}»: erra ${d} testemunhas`);
}
{
  // «a mesma frase, a mesma verdade»: quem julga pela frase e não pelo banco não tem como acertar os pares
  const r = certo.slice();
  const d = pares.length;
  check(d >= 1, `armadilha «a mesma frase, a mesma verdade»: os ${d} par(es) obrigam a errar um dos dois (${r.length} bancos)`);
}

// ── 4. toda pista é necessária ──
const ambig = (modo) => {
  // quantas respostas sobram para quem não tem a pista (as frases que dependem dela ficam em aberto: 2 cada)
  const r = F.map((_, w) => avalia(w, modo));
  return 2 ** r.filter((v) => v === null).length;
};
check(ambig({ semFuligem: true }) > 1, `sem ver a fuligem: ${ambig({ semFuligem: true })} respostas`);
check(ambig({ semVista: true }) > 1, `sem conferir a vista dos bancos: ${ambig({ semVista: true })} respostas`);
{
  // sem os números talhados (só a ordem da esquerda para a direita a mais): quem não lê o nome fica com as 5! leituras
  let ok5 = 0;
  const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
  const resp = new Set();
  for (const p of perms([1, 2, 3, 4, 5])) {
    const r = F.map((f, w) => {
      const q = p.indexOf(f.n);
      let v = true;
      if (f.fogo !== null) v = v && BR[q].aceso === f.fogo;
      if (f.ver) {
        if (V[w][q] === null) return null;
        v = v && V[w][q] === 1;
      }
      return v;
    });
    if (!r.includes(null)) resp.add(r.map((x) => (x ? 1 : 0)).join(''));
    ok5++;
  }
  check(resp.size > 1, `sem ler os números talhados (qualquer das ${ok5} leituras): ${resp.size} respostas diferentes`);
}
check(SALA.achado && SALA.achado.alguem && SALA.achado.ninguem, 'o ACHADO de ALGUÉM e NINGUÉM está na sala (o banco com alguém sentado e o vazio, com o nome talhado)');

// ── 5. a sorte (L1) ──
const N = 2 ** NW;
const c = SALA.custo; // (s) uma tentativa: andar pelos bancos apagando, ir à porta, o escuro
const Tacaso = (N / 2) * c;
const Tpensar = SALA.pensar * 60;
// o testador ideal que não lê: a Casa só diz sim/não; nenhuma resposta da sala vale mais que outra para quem não lê (média N/2)
const Tideal = Tacaso;
// quem pensa pela metade: leu as frases e a fuligem, mas não confere a vista: os EU VER ficam em aberto
const meia = 2 ** F.filter((f) => f.ver).length;
console.log(`  N = ${N} · p1 = 1 em ${N} · c ≈ ${c} s · T acaso ≈ ${(Tacaso / 3600).toFixed(1)} h · T ideal ≈ ${(Tideal / 3600).toFixed(1)} h · T pensar ≈ ${SALA.pensar} min (${(Tideal / Tpensar).toFixed(1)}×)`);
console.log(`  quem pensa pela metade (sem a vista): ${meia} respostas, ≈ ${((meia / 2) * c / 60).toFixed(0)} min chutando`);
check(N >= 1000, 'L1: p1 ≤ 1/1000');
check(Tideal >= 5 * Tpensar, 'L1: o testador ideal custa 5 vezes o pensar ou mais');

console.log(ok ? '\nOK: Do Lado de Lá tem uma resposta só, toda pista é necessária, as armadilhas erram e a sorte é ínfima.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
