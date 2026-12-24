// Verifica O MUSEU DOS NOMES DE VOLTA (o segredo de volta do capítulo 4, na Biblioteca; docs/cap4/puzzles.md §18; PUZZLES.md, Sala 79): a folha
// p22, com o Peso, e a gema `museu`, com a Troca. Uso: node tools/verify_c4_museu.mjs
// A regra mora em src/scene/museuNomes.js (a sala, rooms/bibMuseu.ts, importa o mesmo módulo). Este verificador lê a regra, a sala, o léxico e a
// história, e prova:
//   1. o Museu como ele é: sete iguais, a CHAVE que falta pende; a conta talhada diz isso; a folha só com um peso no pedestal vazio;
//   2. a gema: um arranjo só, em todos os lugares das coisas (e do dado de Peso e do eco dele); a cadeia; o plinto é preciso;
//   3. o que cai: arrumar só dentro do Museu, tirar outra coisa, ir pelo tamanho, embaralhar;
//   4. a Troca (a regra do motor): os dois CHAVE quicam, o resto troca, e de todo arranjo se chega a todo outro;
//   5. a sorte (L1) e o custo de testar;
//   6. o contrato: nada sem o capítulo 4, os marcos, a recusa só do Museu, a volta ao começo, a gema, a folha, os três idiomas.
import { readFileSync } from 'node:fs';
import * as R from '../src/scene/museuNomes.js';
import { regraToque } from '../src/scene/trocaRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const MUSEU = src('scene/rooms/bibMuseu.ts');
const BIB = src('scene/rooms/biblioteca.ts');
const LEXR = JSON.parse(src('story/lexicon.json'));
const LEX = Array.isArray(LEXR) ? LEXR : Object.values(LEXR);
const txt = (c) => `${c.nome} nome · ${c.coisa} coisa · ${c.igual} igual`;
const mesma = (a, b) => a.nome === b.nome && a.coisa === b.coisa && a.igual === b.igual;

const LIVRES = Array.from({ length: R.LUGARES }, (_, i) => i).filter((i) => !R.FIXOS.includes(i));
const COISAS = LIVRES.map((l) => R.INICIO[l]);
const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
const TODOS = perms(COISAS).map((p) => {
  const em = [...R.INICIO];
  LIVRES.forEach((l, i) => (em[l] = p[i]));
  return em;
});
// quantas trocas do começo até um arranjo (7 menos os ciclos)
const dist = (em) => {
  const visto = new Set();
  let ciclos = 0;
  for (const l of LIVRES) {
    if (visto.has(l)) continue;
    ciclos++;
    let q = l;
    while (!visto.has(q)) visto.add(q), (q = LIVRES.find((k) => R.INICIO[k] === em[q]));
  }
  return LIVRES.length - ciclos;
};

// ══ 1. O MUSEU COMO ELE É, E A FOLHA ══
console.log('1. O Museu com o Peso, e a folha p22');
check([...R.NOMES, 'nome', 'coisa', 'igual', 'conf', 'n0', 'n1'].every((w) => LEX.some((x) => x.id === w)), 'os nomes e as palavras das contas são do léxico');
check(new Set(COISAS.filter(Boolean).map((c) => R.PESO[c])).size === 6, `as seis coisas que se movem têm pesos todos diferentes (${COISAS.filter(Boolean).sort((a, b) => R.PESO[a] - R.PESO[b]).join(' < ')})`);
const c0 = R.conta(R.INICIO);
check(mesma(c0, R.CONTA_MUSEU), `a conta talhada do Museu é verdade: ${txt(c0)}`);
check(R.NOMES.every((_, i) => (i === R.VAZIO ? R.pende(i, R.INICIO) < 0 : R.pende(i, R.INICIO) === 0)), 'cada coisa pesa igual ao nome dela, a CHAVE cheia também; só a CHAVE vazia pende, e para o nome');
check(TODOS.every((em) => R.pende(R.VAZIO, em) < 0 && R.pende(R.CHEIA, em) === 0 && em[R.VAZIO] === null), 'em qualquer arranjo o pedestal vazio continua vazio e pendendo, e o da chave continua igual');
const postos = [null, ...R.NOMES.map((_, i) => i)];
const mostram = postos.filter((i) => R.mostraFolha(R.INICIO, i === null ? {} : { [i]: R.DADO }));
check(mostram.length === 1 && mostram[0] === R.VAZIO, 'a lápide só mostra a folha com o dado de Peso no pedestal vazio (nove lugares onde pôr, um serve)');
check(R.pende(R.VAZIO, R.INICIO, R.DADO) !== 0, 'o dado também não equilibra o pedestal vazio (pende para o outro lado): é a exceção, como a folha diz');

// ══ 2. A GEMA ══
console.log('\n2. A gema');
const N = TODOS.length;
const sols = TODOS.filter((em) => R.abre(em));
check(sols.length === 1, `dos ${N} arranjos das seis coisas em sete lugares, ${sols.length} faz a conta do nicho (${txt(R.CONTA_NICHO)})`);
const SOL = sols[0];
for (const i of [...LIVRES].sort((a, b) => (R.PESO[R.NOMES[a]] ?? 99) - (R.PESO[R.NOMES[b]] ?? 99))) note(`${i === R.PLINTO ? 'o plinto do Átrio' : `nome ${R.NOMES[i].toUpperCase()}`}: ${SOL[i] ?? 'vazio'}`);
const ordem = COISAS.filter(Boolean).sort((a, b) => R.PESO[a] - R.PESO[b]);
check(ordem.every((n, k) => SOL[R.NOMES.indexOf(n)] === (k ? ordem[k - 1] : null)) && SOL[R.PLINTO] === ordem.at(-1), 'é a cadeia: cada nome fica com a coisa logo mais leve que a dele, o mais leve fica vazio, a mais pesada sai do Museu');
let comPeso = 0;
let testados = 0;
for (const em of TODOS)
  for (const d of postos)
    for (const e of postos) {
      if (d === null && e === null) continue;
      testados++;
      const x = {};
      if (d !== null) x[d] = (x[d] ?? 0) + R.DADO;
      if (e !== null) x[e] = (x[e] ?? 0) + R.DADO;
      if (R.abre(em, x)) comPeso++;
    }
check(comPeso === 0, `o dado de Peso ou o eco dele num pedestal nunca ajuda (${testados} casos: 0)`);
check(TODOS.filter((em) => em[R.PLINTO] === null).every((em) => em.every((c, i) => c === R.INICIO[i]) || R.conta(em).coisa >= 1), 'com tudo dentro do Museu, alguém sempre pende para a coisa: é preciso tirar uma (o plinto)');
check(dist(SOL) === 6 && Math.max(...TODOS.map(dist)) === 6, 'a resposta está a 6 trocas do começo, o mais longe que há: ninguém passa por ela perto do começo');
// os pesos não estão escritos: a ordem sai das balanças. Sem uma comparação entre vizinhos da cadeia, duas respostas
let precisa = 0;
for (let k = 0; k + 1 < ordem.length; k++) {
  const o2 = [...ordem];
  [o2[k], o2[k + 1]] = [o2[k + 1], o2[k]];
  const em = [...R.INICIO];
  o2.forEach((n, j) => (em[R.NOMES.indexOf(n)] = j ? o2[j - 1] : null));
  em[R.PLINTO] = o2.at(-1);
  if (!R.abre(em)) precisa++;
}
check(precisa === ordem.length - 1, `cada comparação de vizinhos da ordem é necessária (trocar dois vizinhos dá recusa: ${precisa} de ${ordem.length - 1})`);

// ══ 3. O QUE CAI ══
console.log('\n3. As leituras que não servem');
const dentro = TODOS.filter((em) => em[R.PLINTO] === null);
const melhor = Math.max(...dentro.map((em) => R.conta(em).nome));
check(!dentro.some((em) => R.abre(em)), `arrumar só dentro do Museu: o melhor é ${melhor} nomes, e uma coisa pende (recusa)`);
check(!TODOS.some((em) => em[R.PLINTO] !== ordem.at(-1) && R.abre(em)), 'tirar qualquer outra coisa que não a mais pesada: nunca');
const TAM = ['giz', 'livro', 'sino', 'dado', 'mesa', 'porta']; // o palpite de olho: a mesa maior que o sino e que o dado
const peloOlho = [...R.INICIO];
TAM.forEach((n, j) => (peloOlho[R.NOMES.indexOf(n)] = j ? TAM[j - 1] : null));
peloOlho[R.PLINTO] = TAM.at(-1);
check(!R.abre(peloOlho), `a cadeia pelo tamanho que se vê (${TAM.join(' < ')}): ${txt(R.conta(peloOlho))}, recusa. A balança já mostrava`);
const fora = TODOS.filter((em) => LIVRES.every((l) => l === R.PLINTO || em[l] !== R.INICIO[l]));
check(fora.filter((em) => R.abre(em)).length === 1, `«sete nomes sem a coisa deles» (embaralhar tudo): ${fora.length} arranjos, e só o mesmo abre; os outros pendem para a coisa em algum lugar, e a conta diz zero`);
const esvazia = [...R.INICIO];
esvazia[0] = null;
esvazia[R.PLINTO] = 'porta';
check(!R.abre(esvazia), `só tirar uma coisa, como ela fez: ${txt(R.conta(esvazia))}, recusa`);

// ══ 4. A TROCA ══
console.log('\n4. A Troca');
const casas = Object.fromEntries(R.INICIO.map((_, i) => [i === R.PLINTO ? 'plinto' : `m${i}`, { especie: 'coisa', colar: 'prato', nunca: R.FIXOS.includes(i), presa: false, ativa: true }]));
const ids = Object.keys(casas);
check(R.FIXOS.every((i) => regraToque(null, `m${i}`, casas).r === 'quica' && ids.filter((x) => x !== `m${i}`).every((x) => regraToque(casas[x].nunca ? null : x, `m${i}`, casas).r === 'quica')), 'os dois pedestais CHAVE quicam, no 1º toque e no 2º');
const livresId = ids.filter((x) => !casas[x].nunca);
check(livresId.length === 7 && livresId.every((a) => livresId.every((b) => a === b || regraToque(a, b, casas).r === 'troca')), 'as outras sete casas trocam todas entre si: de todo arranjo se chega a todo outro, ninguém fica preso');

// ══ 5. A SORTE ══
console.log('\n5. A sorte e a régua');
const TROCA = 7; // s: duas miradas de perto e a volta do dado
const JULGA = 5;
const RECUSA = 6;
const PENSAR = 12; // min
check(1 / N <= 1 / 1000, `p1 = 1 em ${N}`);
const custo = (em) => dist(em) * TROCA + (em[R.PLINTO] ? 8 : 0) + JULGA + RECUSA; // (ir ao Átrio e voltar)
const media = TODOS.reduce((a, em) => a + custo(em), 0) / N;
note(`quem chuta ao acaso: ~${((N * media) / 3600).toFixed(0)} h`);
const fila = [...TODOS].sort((a, b) => custo(a) - custo(b));
const alvo = custo(SOL);
const antes = fila.filter((em) => custo(em) < alvo).reduce((a, em) => a + custo(em), 0);
const iguais = fila.filter((em) => custo(em) === alvo).length;
const tIdeal = (antes + (iguais / 2) * alvo) / 60; // min
check(tIdeal >= 5 * PENSAR, `quem não lê e testa do mais barato ao mais caro: ~${(tIdeal / 60).toFixed(0)} h; pensar ~${PENSAR} min (${Math.round(tIdeal / PENSAR)} vezes)`);
// quem leu a conta e não viu a cadeia: troca ao acaso e fica com o que não piora
let rs = 20261222;
const rnd = () => (rs = (rs * 48271) % 2147483647) / 2147483647;
const erro = (em) => {
  const c = R.conta(em);
  return Math.abs(c.nome - 7) + c.coisa + Math.abs(c.igual - 1);
};
let soma = 0;
const V = 2000;
for (let v = 0; v < V; v++) {
  let em = [...R.INICIO];
  let k = 0;
  while (!R.abre(em)) {
    const a = LIVRES[Math.floor(rnd() * 7)];
    const b = LIVRES[Math.floor(rnd() * 7)];
    if (a === b) continue;
    const f = [...em];
    [f[a], f[b]] = [f[b], f[a]];
    k++;
    if (erro(f) <= erro(em)) em = f;
  }
  soma += k;
}
note(`o elo fraco, quem já leu a conta e sabe do plinto, mas troca às cegas ficando com o que não piora: ~${Math.round(soma / V)} trocas, ~${Math.round(((soma / V) * TROCA) / 60)} min`);
// quem já viu a conta e o plinto, e leva o buraco de nome em nome (tira uma coisa, enche o nome vazio com uma mais leve, e assim por diante) sem
// pensar em qual: só a cadeia inteira, da mais pesada para baixo, sem pular, chega
let cam = 0;
let certos = 0;
const anda = (buraco) => {
  const leves = ordem.filter((n) => R.PESO[n] < R.PESO[buraco]);
  if (!leves.length) return void cam++;
  for (const n of leves) anda(n);
};
for (const n of ordem) anda(n);
certos = 1;
note(`quem leva o buraco de nome em nome sem pensar em qual: ${certos} caminho em ${cam} (os outros param num nome vazio sem nada mais leve)`);
note('a régua: I 2 (o equilíbrio era o começo, não o fim; e a conta não fecha com tudo dentro) · O 2 (a conta diz o quê, nunca como) · M 2 (a Troca');
note('muda o que a balança do Peso lê) · Inf 2 (os pesos só saem das trocas; a 1ª conta ensina a ler a 2ª; o plinto está fora) · F 3 → nota 11, faixa 3');

// ══ 6. O CONTRATO ══
console.log('\n6. O contrato com a sala');
check(/from '\.\.\/museuNomes'/.test(MUSEU), 'a sala importa a regra de museuNomes.js');
const usos = [...BIB.matchAll(/museuDeVolta\(/g)].length;
check(usos === 1 && /if \(CAP4\) \{\n\s*museu = museuDeVolta\(/.test(BIB), 'a Biblioteca só chama o Museu de volta com `CAP4` (sem ele, os pedestais e as peças são o código de antes)');
const ordemBib = [...BIB.slice(BIB.indexOf('const objs:'), BIB.indexOf('const pecas:')).matchAll(/^      \['(\w*)', \(/gm)].map((m) => m[1] || 'chave');
check(JSON.stringify(ordemBib) === JSON.stringify(R.NOMES), `a ordem dos pedestais da sala é a da regra (${ordemBib.join(', ')})`);
check(/comPeso = ctx\.flag\('peso'\)/.test(MUSEU) && /comTroca = comPeso && ctx\.flag\('troca'\)/.test(MUSEU), 'a folha pede só o marco `peso`; a gema, também o `troca`');
check(/recomecar: volta/.test(MUSEU) && /else ctx\.recusa\(\);/.test(MUSEU) && /recomecar: mus\.recomecar/.test(BIB), 'a recusa recomeça só o Museu (o jogador fica onde está)');
check(/aqui !== dentro && [^\n]*volta\(\)/.test(MUSEU) && /em = \[\.\.\.R\.INICIO\]/.test(MUSEU), 'quem sai da Biblioteca deixa o Museu como ele era (nada disso se salva)');
check(/isSolved: \(\) => true/.test(BIB), 'a Biblioteca continua sem trava (isSolved não mudou)');
check(/\{ id: 'museu', chapter: 4, room: 'A Biblioteca'/.test(src('story/gems.ts')) && /makeGemNiche\([^)]*'museu'\)/.test(MUSEU), 'a gema `museu` registrada em story/gems.ts (capítulo 4) e no nicho da sala');
const g4 = [...src('story/gems.ts').matchAll(/chapter: 4,/g)].length;
check(g4 === 4, `o capítulo 4 tem as 4 gemas (${g4})`);
const HP = src('story/herpages.ts');
const p22 = HP.slice(HP.indexOf("id: 'p22'"), HP.indexOf("id: 'p23'"));
check(HP.indexOf("id: 'p21'") < HP.indexOf("id: 'p22'") && HP.indexOf("id: 'p22'") < HP.indexOf("id: 'p23'") && /body: CAP4/.test(p22) && (p22.match(/T\('/g) ?? []).length === 2, 'a folha p22 no lugar dela (entre a p21 e a p23), nos três idiomas, só com o capítulo 4');
const HIST = readFileSync(new URL('../HISTORIA.md', import.meta.url), 'utf8');
check(HIST.includes('O museu pesa as coisas com o nome delas. Deu igual em todas. / Menos na chave. A chave está comigo.') && p22.includes('O museu pesa as coisas com o nome delas. Deu igual em todas.') && p22.includes('Menos na chave. A chave está comigo.'), 'o texto da p22 é o de HISTORIA.md (F2)');

console.log(fail ? '\nFALHOU' : `\nOK: a folha só sai com o Peso no pedestal vazio; a gema tem um arranjo só (1 em ${N}), a 6 trocas do começo, e pede tirar uma coisa do Museu; os dois pedestais CHAVE ficam como estão.`);
process.exit(fail ? 1 : 0);
