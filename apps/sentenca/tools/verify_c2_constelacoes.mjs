// Verifica as CONSTELAÇÕES do capítulo 2 (docs/cap2/puzzles.md; a regra de PUZZLES_PROPOSTAS.md §3 e a evolução do §3c). Uso:
// node tools/verify_c2_constelacoes.mjs
// No capítulo 2 a constelação passa a pedir o Peso (C7) e, depois do meio, o giz (C8), em paralelo com os puzzles do caminho.
//   C7 · s4, A Casa das Máquinas (respiro 1): nove postes de tocha em grade no salão de baixo, vistos do patamar alto; duas VIGAS de pedra com
//        canaleta por cima cruzam o salão sobre a fileira do fundo (0-2) e a da frente (6-8). Uma tocha só conta na ALTURA DAS VIGAS (é de lá que
//        o fogo corre pela canaleta da viga). Dois postes, o 0 e o 8, estão AFUNDADOS, cada um numa corrente com contrapeso: o do 0 é IGUAL (o
//        dado de Peso no cesto o sobe e ele fica), o do 8 PENDE (sobe só enquanto o dado está no cesto). Glifo: IGUAL, o da face do Peso.
//   C8 · s11, O Mirante dos Pesos (respiro 2, camada 2: volta-se depois da Lousa de Giz, s13): no salão de baixo, uma lousa de PLACAS 3×3 velha
//        com pesos pendurados por cordas (a regra da Lousa de Pedra, s5: a pedra que cai afunda a placa e fica; o dado de Peso afunda uma) e o
//        risco de giz no chão de placa a placa é a linha (a regra da s13). O glifo: CONTAR (duas colunas riscadas e um ponto: os riscos de
//        contagem). A pista: no parapeito do mirante, de onde se vê a lousa de baixo, riscos de giz de alguém que contava: duas barras e um ponto,
//        na mesma disposição (o PENA do mural não serve: tem moldura, e placa não faz moldura).
// O sinal é o de sempre: rachaduras FRIAS no chão (na C7 no centro; na C8, ao lado da lousa, porque o 4 é casa da grade); o braseiro que sobe fica
// em pé até acender; acendê-lo abre o nicho.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));
const words = Object.values(W).filter((w) => w.g && !w.g.F && !w.g.s && !(w.g.ring || []).length && (w.g.p || []).length);
const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const glifo = (w) => ({ p: [...new Set([...(w.g.p || []), ...(w.g.l || []).flat()])].sort((a, b) => a - b).join(), l: (w.g.l || []).map(([a, b]) => ln(a, b)).sort().join() });
const casa = (w, pontos, linhas) => glifo(w).p === pontos && glifo(w).l === linhas;
let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};

// ── C7 ──
console.log('C7 · s4 A Casa das Máquinas (Fogo + Peso; gema do capítulo 2, a 1ª)');
{
  const TOCHAS = [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => ({ id: `poste${c}`, casa: c })), { id: 'parede1', casa: null }, { id: 'parede2', casa: null }, { id: 'patamar', casa: null }];
  const VIGAS = [[0, 2], [6, 8]]; // o fogo corre pela canaleta da viga quando as tochas das duas pontas estão acesas NA ALTURA
  const AFUNDADOS = { 0: 'IGUAL', 8: 'PENDE' };
  const sols = [];
  let tot = 0;
  let quatro = 0;
  for (let m = 0; m < 1 << TOCHAS.length; m++)
    for (const up0 of [false, true])
      for (const up8 of [false, true]) {
        tot++;
        const acesas = TOCHAS.filter((_, i) => (m >> i) & 1);
        if (acesas.some((t) => t.casa === null)) continue; // uma isca acesa: a Casa não lê (o conjunto é exato)
        const naAltura = (c) => !(c in AFUNDADOS) || (c === 0 ? up0 : up8);
        const pontos = acesas.map((t) => t.casa).filter(naAltura).sort((a, b) => a - b);
        const linhas = VIGAS.filter(([a, b]) => pontos.includes(a) && pontos.includes(b)).map(([a, b]) => ln(a, b)).sort().join();
        // o 8 em cima só com o dado no cesto dele: então o dado não está na mão e nenhuma tocha nova se acende depois (as acesas ficam ~40 s)
        if (casa(W.igual, pontos.join(), linhas)) sols.push({ acesas: acesas.map((t) => t.casa), up0, up8 });
        if (casa(W.n4, pontos.join(), linhas)) quatro++;
      }
  const exatas = sols.filter((s) => s.acesas.length === 4);
  check(exatas.length === 1 && exatas[0].up0 && exatas[0].up8, `com as quatro tochas dos cantos, um estado só dos postes escreve IGUAL: os dois afundados em cima (${tot} estados)`);
  check(sols.every((s) => s.up0 && s.up8), 'com qualquer poste afundado embaixo, nada se escreve: a tocha acesa lá embaixo não chega à viga');
  check(sols.every((s) => [0, 2, 6, 8].every((c) => s.acesas.includes(c))), 'as quatro dos cantos acesas são necessárias');
  check(!sols.some((s) => s.acesas.some((c) => ![0, 2, 6, 8].includes(c))), 'acender uma tocha do meio de uma fileira (1, 7) ou da do meio põe um ponto a mais: a Casa não lê');
  // a pista aponta uma palavra só: com as vigas, os pontos dos cantos SEMPRE ganham as duas linhas
  const comVigas = words.filter((w) => glifo(w).l && glifo(w).l.split(',').every((l) => VIGAS.map(([a, b]) => ln(a, b)).includes(l)) && glifo(w).p.split(',').every((p) => [0, 1, 2, 3, 4, 5, 6, 7, 8].includes(+p)));
  check(comVigas.length === 1 && comVigas[0].id === 'igual', `as vigas só desenham as linhas de uma palavra: ${comVigas.map((w) => w.id).join(', ')}`);
  check(quatro === 0, 'o QUATRO (os mesmos cantos, sem linhas, a resposta-hábito do capítulo 1) não se escreve aqui: aceso na altura, o fogo corre pela viga e risca a linha');
  console.log('    a ordem: subir o poste 0 (dado no cesto dele, recolher: fica), acender 0, 2 e 6, acender a tocha do 8 lá embaixo, pôr o dado no cesto do 8:');
  console.log('    o poste sobe com a chama, a viga da frente pega fogo, o braseiro sobe das rachaduras frias; recolher (o 8 desce, o braseiro fica) e acendê-lo');
  console.log(`    chutar: ${1 << TOCHAS.length} conjuntos de tochas × 4 estados dos postes; as tochas se apagam em ~40 s`);
}

// ── C8 ──
console.log('C8 · s11 O Mirante dos Pesos (Fogo + Peso + giz, camada 2; gema do capítulo 2, a 2ª)');
{
  const CORDAS = [[0, 1], [6, 7], [3], [4], [3, 4], [8], [2]]; // uma pedra sozinha ou uma barra com duas
  const combos = (n, k, st = 0) => (k === 0 ? [[]] : Array.from({ length: n - st }, (_, i) => i + st).flatMap((i) => combos(n, k - 1, i + 1).map((c) => [i, ...c])));
  const ALVO = glifo(W.contar);
  check(ALVO.p === '0,1,5,6,7' && ALVO.l === '0-6,1-7', `CONTAR no léxico: pontos ${ALVO.p}, linhas ${ALVO.l} (as duas linhas passam por cima das placas 3 e 4, que ficam em cima)`);
  check(!W.contar.g.F, 'CONTAR não tem moldura: placas e giz conseguem escrevê-lo');
  const certos = [];
  let tot = 0;
  for (let k = 0; k <= CORDAS.length; k++)
    for (const ch of combos(CORDAS.length, k))
      for (const d of [null, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
        tot++;
        const pts = [...new Set([...ch.flatMap((i) => CORDAS[i]), ...(d == null ? [] : [d])])].sort((a, b) => a - b).join();
        if (pts === ALVO.p) certos.push({ ch: ch.map((i) => CORDAS[i].join('+')), d });
      }
  check(certos.length === 1 && certos[0].d === 5 && certos[0].ch.join() === '0+1,6+7', `um jeito só de afundar exatamente as placas de CONTAR: ${certos.map((c) => `queimar [${c.ch.join(' · ')}] e o dado no ${c.d}`).join(' | ')}`);
  check(certos.every((c) => c.d != null), 'só com pedras não dá: o ponto sozinho (5) é o lugar do dado');
  check(!certos.some((c) => c.ch.some((x) => ['3', '4', '3+4'].includes(x))), 'as pedras do 3, do 4 e a barra 3-4 são iscas: as linhas de giz passam por cima delas');
  check(!casa(W.contar, '0,1,3,5,6,7', '0-6,1-7'), 'com a placa 3 afundada, a coluna riscada tem um ponto a mais no meio: a Casa não lê');
  const iguais = words.filter((w) => glifo(w).p === ALVO.p);
  check(iguais.length === 1 && iguais[0].id === 'contar', `com esses cinco pontos, uma palavra só: ${iguais.map((w) => w.id).join(', ')}`);
  console.log(`    ${tot} combinações de cordas e dado, e as linhas de giz por cima; errado (um ponto a mais, uma linha torta): nada acontece; recolher o dado e`);
  console.log('    esperar a Casa subir as pedras (~10 s, sem escuro: é área livre)');
}
console.log(fail ? '\nFALHOU' : '\nOK: as constelações do capítulo 2 têm um glifo só cada uma e pedem a ferramenta nova.');
process.exit(fail ? 1 : 0);
