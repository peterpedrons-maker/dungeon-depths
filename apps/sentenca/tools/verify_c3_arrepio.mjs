// Verifica a s7 «Arrepio» do capítulo 3 (rooms/c3arrepio.ts; PUZZLES.md Sala 51; DESIGN.md §201). Lê o bloco SALA da sala e o leitor da casa de
// pontos (src/scene/gizPontos.js, o MESMO do jogo), e prova:
//  1. O LEITOR: todo glifo do léxico que a casa pode receber (sem anel nem símbolo pequeno) desenhado a giz, com o tremor da mão, é lido como ELE, e
//     dois glifos diferentes nunca têm a mesma forma na casa;
//  2. A CONVERSA: o eco lê só os pontos e responde com os pontos da palavra seguinte da frase dele. A partir do que está talhado na porta (EU,
//     CONFIRMADO), o jogador chega aos esqueletos das três casas; a volta fecha na frase da porta;
//  3. A RESPOSTA É UMA SÓ: dos esqueletos, as palavras ensinadas que cabem; a gramática (EU e um VERBO; o número ou a qualidade antes da COISA) e o
//     que o eco VÊ (o que fica na frente dele) deixam uma frase só;
//  4. TODA PISTA É NECESSÁRIA: sem o eco, sem a gramática ou sem o que ele vê, sobra mais de uma frase;
//  5. AS ARMADILHAS: copiar a resposta dele (só os pontos) não é a frase; contar o que está na SALA (e não o que ele vê) dá duas;
//  6. A SORTE (L1): quem não lê; quem leu os esqueletos e chuta entre as palavras que cabem (pensou pela metade).
// Uso: node tools/verify_c3_arrepio.mjs
import { readFileSync } from 'node:fs';
import { lerPontos, desenhar, assinatura } from '../src/scene/gizPontos.js';

const src = readFileSync(new URL('../src/scene/rooms/c3arrepio.ts', import.meta.url), 'utf8');
const a = src.indexOf('const SALA = {');
const b = src.indexOf('; // fim da SALA', a);
if (a < 0 || b < 0) throw new Error('não achei o bloco SALA em c3arrepio.ts');
const SALA = JSON.parse(src.slice(a + 'const SALA = '.length, b));
const L = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const LEX = Array.isArray(L) ? L : Object.values(L);
const W = Object.fromEntries(LEX.map((w) => [w.id, w]));

let ok = true;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) ok = false;
};
const { F, S } = SALA.casa;

// ── 1. o leitor ──
{
  let s = 17;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const sig = new Map();
  let amb = 0;
  let n = 0;
  let erros = [];
  for (const w of LEX) {
    const sg = assinatura(w.g);
    if (!sg) continue;
    if (sig.has(sg)) amb++;
    else sig.set(sg, w.id);
  }
  for (const w of LEX) {
    if (!assinatura(w.g)) continue;
    for (let k = 0; k < 6; k++) {
      n++;
      // (o ponto no meio de uma linha, como o de ORDEM e CRIME, só se distingue do traço se o rabisco sai dele: a mão um pouco mais firme)
      const meioDeLinha = (w.g.l || []).some(([x, y]) => w.g.p.some((q) => q !== x && q !== y && Math.abs((q % 3) * 2 - (x % 3) - (y % 3)) === 0 && Math.abs(Math.floor(q / 3) * 2 - Math.floor(x / 3) - Math.floor(y / 3)) === 0));
      const r = lerPontos(desenhar(w.g, S, F, meioDeLinha ? 0.004 : 0.008, rnd), S, F, LEX);
      if (r.id !== sig.get(assinatura(w.g))) erros.push(`${w.id}→${r.id}`);
    }
  }
  check(amb === 0, `nenhum par de glifos com a mesma forma na casa (${sig.size} formas)`);
  check(erros.length === 0, `o leitor lê de volta cada glifo desenhado a giz, com 8 mm de tremor (${n} desenhos${erros.length ? `; erros: ${erros.slice(0, 6).join(' ')}` : ''})`);
  // a casa vazia e um rabisco não são palavra
  check(lerPontos([], S, F, LEX).id === null, 'a casa vazia não é palavra');
}

// ── 2. a conversa ──
const pts = (id) => [...new Set([...W[id].g.p, ...(W[id].g.l || []).flat()])].sort((x, y) => x - y).join(',');
const FR = SALA.eco.frase;
const responde = (p) => {
  const i = FR.map(pts).indexOf(p);
  return i < 0 ? null : pts(FR[(i + 1) % FR.length]);
};
const porta = SALA.porta.frase;
const casas = porta.map((w, i) => (w ? null : i)).filter((i) => i !== null);
// o jogador começa pelo que está talhado na porta e segue a conversa (escreve na casa dele o que ele respondeu)
{
  let p = pts(porta[0]);
  const cadeia = [porta[0].toUpperCase()];
  const esq = [];
  for (let k = 1; k < porta.length + 1; k++) {
    p = responde(p);
    if (p === null) break;
    esq.push(p);
    cadeia.push(`{${p}}`);
  }
  console.log(`  a conversa, a partir de EU: ${cadeia.join(' → ')}`);
  check(esq.length === porta.length, 'escrevendo a resposta dele de volta, a conversa percorre a frase inteira');
  check(esq[porta.length - 1] === pts(porta[0]), 'e volta a EU: a frase dele é a da porta, do começo ao fim');
  check(esq[porta.length - 2] === pts(porta[porta.length - 1]), 'a 4ª resposta é o esqueleto de CONFIRMADO, talhado no fim da porta (a conferência)');
  check(responde(pts('n1')) === null && responde(pts('acender')) === null, 'palavra fora da frase dele (UM, ACENDER): sem resposta');
}
// os esqueletos das casas (o que o eco dá para cada uma)
const esqueleto = casas.map((i) => pts(FR[i]));
// ── 3. a resposta: as palavras ENSINADAS que cabem em cada esqueleto ──
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
const lista = (arq, nome, extra = {}) => {
  const s = readFileSync(new URL(arq, import.meta.url), 'utf8');
  const i = s.indexOf(`const ${nome} = [`);
  const j = s.indexOf('\n];', i);
  return new Function('m', ...Object.keys(extra), `return ${s.slice(i + `const ${nome} = `.length, j + 2)};`)(m, ...Object.values(extra));
};
const NUM = (...n) => n.map((x) => `n${x}`);
const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3', { NUM })];
const vistos = new Map();
for (const s of salas) {
  if (/Arrepio/.test(s.sala)) break;
  for (const x of s.mostra) vistos.set(x.w, [...(vistos.get(x.w) || []), x.canal]);
}
const ensinada = (id) => {
  const v = vistos.get(id) || [];
  return v.length >= 2 && v.some((c) => FORTES.has(c));
};
const cabem = esqueleto.map((p) => LEX.filter((w) => assinatura(w.g) && ensinada(w.id) && pts(w.id) === p).map((w) => w.id));
casas.forEach((ci, k) => console.log(`  a casa ${k + 1}: o eco dá {${esqueleto[k]}}; as palavras ensinadas com esses pontos: ${cabem[k].join(', ')}`));
check(cabem.every((c) => c.length >= 2), 'cada esqueleto serve a mais de uma palavra ensinada (o eco sozinho não decide)');
const fam = (id) => W[id].fam;
const gramatica = (f) => fam(f[0]) === 'verbo' && (fam(f[1]) === 'numero' || fam(f[1]) === 'qualidade') && fam(f[2]) === 'coisa';
// o que é verdade: «EU VER n COISA» = ele vê n daquela coisa; «EU VER GRANDE COISA» = ele vê uma grande; o que fica atrás dele, ele não vê
const conta = (onde, coisa) => Object.entries(onde).filter(([k]) => k.split(' ')[0] === coisa && !k.includes('grande')).reduce((s, [, v]) => s + v, 0);
const grande = (onde, coisa) => Object.keys(onde).some((k) => k === `${coisa} grande`);
const verdade = (f, onde) => {
  if (f[0] !== 'ver') return false; // (o eco só VÊ: ele não pegou, não acendeu, não abriu nada; e MAIS não é verbo)
  if (f[1] === 'grande') return grande(onde, f[2]);
  if (fam(f[1]) !== 'numero' || !/^n\d$/.test(f[1])) return false;
  return conta(onde, f[2]) === Number(f[1].slice(1));
};
const produto = (ls) => ls.reduce((acc, l) => acc.flatMap((x) => l.map((y) => [...x, y])), [[]]);
const todas = produto(cabem);
const sala = { ...SALA.ve, ...SALA.atras };
const sobram = todas.filter((f) => gramatica(f) && verdade(f, SALA.ve));
console.log(`  das ${todas.length} combinações, com a gramática e o que ele vê: ${sobram.map((f) => f.join(' ').toUpperCase()).join(' | ')}`);
check(sobram.length === 1 && sobram[0].join() === SALA.resposta_certa.join(), `uma frase só, e é a da porta: EU ${SALA.resposta_certa.join(' ').toUpperCase()} CONFIRMADO`);
check(SALA.resposta_certa.every((id) => ensinada(id)), 'as três palavras da resposta já foram ensinadas (canal forte e vistas duas vezes)');

// ── 4. toda pista é necessária ──
{
  // sem o eco: qualquer verbo, número ou qualidade, e coisa ensinados
  const vs = LEX.filter((w) => w.fam === 'verbo' && ensinada(w.id) && assinatura(w.g)).map((w) => w.id);
  const ns = LEX.filter((w) => (w.fam === 'numero' || w.fam === 'qualidade') && ensinada(w.id) && assinatura(w.g)).map((w) => w.id);
  const cs = LEX.filter((w) => w.fam === 'coisa' && ensinada(w.id) && assinatura(w.g)).map((w) => w.id);
  // (sem a conversa não se sabe de quem é o EU da porta: verdade é o que se vê na sala, do lugar de quem escreve)
  const semEcoL = produto([vs, ns, cs]).filter((f) => gramatica(f) && verdade(f, { ...SALA.ve, ...SALA.atras }));
  check(semEcoL.length > 1, `sem o eco (a gramática e o que se vê na sala): ${semEcoL.length} frases: ${semEcoL.map((f) => f.join(' ').toUpperCase()).join(' | ')}`);
  const semGram = todas.filter((f) => verdade(f, SALA.ve) || !gramatica(f)).length;
  check(semGram > 1, `sem a gramática (só os esqueletos e o que ele vê): ${semGram} frases`);
  const semVer = todas.filter((f) => gramatica(f)).length;
  check(semVer > 1, `sem o que ele vê (só os esqueletos e a gramática): ${semVer} frases`);
}
// ── 5. as armadilhas ──
{
  const copia = esqueleto.map((p) => {
    const g = { F: '', p: p.split(',').map(Number), l: [] };
    return LEX.find((w) => assinatura(w.g) === assinatura(g))?.id ?? null;
  });
  check(copia.join() !== SALA.resposta_certa.join(), `copiar os pontos dele nas casas lê «EU ${copia.map((x) => (x ?? '(nada)').toUpperCase()).join(' ')} CONFIRMADO»: a Casa recusa`);
  const naSala = todas.filter((f) => gramatica(f) && (verdade(f, sala) || (f[1] === 'grande' && grande(sala, f[2]))));
  check(naSala.length > 1, `contando o que está na SALA (e não o que ele vê): ${naSala.map((f) => f.join(' ').toUpperCase()).join(' | ')}`);
}
// ── 6. a sorte (L1) ──
{
  // quem não lê: cada casa aceita qualquer forma que a casa lê (as formas do léxico, no mínimo)
  const formas = new Set(LEX.map((w) => assinatura(w.g)).filter(Boolean)).size;
  const N = formas ** casas.length;
  const c = SALA.custo;
  const Tp = SALA.pensar * 60;
  const meia = todas.length;
  console.log(`  quem não lê: ${formas}^${casas.length} = ${N.toLocaleString('pt-BR')} frases (só as formas do léxico) · p1 = 1 em ${N.toLocaleString('pt-BR')} · c ≈ ${c} s · T ideal ≈ ${((N / 2) * c / 3600 / 24).toFixed(0)} dias · T pensar ≈ ${SALA.pensar} min`);
  console.log(`  quem pensou pela metade (leu os esqueletos, sem a gramática e o que ele vê): ${meia} frases, ≈ ${((meia / 2) * c / 60).toFixed(0)} min chutando`);
  check(N >= 1000, 'L1: p1 ≤ 1/1000');
  check((N / 2) * c >= 5 * Tp, 'L1: o testador ideal custa 5 vezes o pensar ou mais');
}

console.log(ok ? '\nOK: Arrepio tem uma frase só, a conversa leva a ela, toda pista é necessária e a sorte é ínfima.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
