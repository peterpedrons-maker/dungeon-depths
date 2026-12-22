// Verifica A MESA DE LUZ (a gema da volta, `volta`, na Ala das Pedras da Biblioteca; só com o capítulo 3 e depois de o dado ganhar o Eco;
// DESIGN.md §223; PUZZLES.md Sala 11.1). Uso: node tools/verify_bib_volta.mjs
// A regra mora em src/scene/mesaLuz.js (a sala importa o mesmo módulo): uma cama de brasas de 3 × 5 casas; as do meio formam a grade 3 × 3 dos
// glifos, furada no desenho de MAIS; no chão, três covas no desenho de MENOS. A cama arde com o dado de Fogo (ou o eco dele) numa casa; a luz desce
// por todo furo aberto; o dado tapa o furo em que está (o corpo), o Peso afunda a plaquinha e fecha o furo (o eco do Peso também: ele pesa), o eco do
// Fogo não tapa nada (não tem corpo). O nicho abre quando a luz cai só nas três covas. Este verificador lê o léxico, a sala e o motor, e prova:
//   1. os desenhos: os furos são MAIS e as covas são MENOS (o léxico), e as covas cabem nos furos;
//   2. antes do Eco é impossível (um dado só: o fogo e um furo fechado são a mesma peça), e a mesa nem existe antes do Eco;
//   3. a solução e a unicidade (todos os estados do dado e do eco na cama);
//   4. os hábitos não abrem: o eco mantém o fogo (a vigília do cap. 3), o dado de Peso, dois pesos, o dado fora da grade, a coluna no lugar da fileira;
//   5. a sorte (L1) e a nota;
//   6. o contrato com a sala (o módulo, o marco, a chave do capítulo 3, a gema registrada, os três idiomas, nada do capítulo 1 muda sem o Eco).
import { readFileSync } from 'node:fs';
import { CASAS, COLUNAS, COVAS, FUROS, FOGO, PESO, abre, grade, luz } from '../src/scene/mesaLuz.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const ROOM = src('scene/rooms/biblioteca.ts');
const GEMS = src('story/gems.ts');
const LEXR = JSON.parse(src('story/lexicon.json'));
const LEX = Array.isArray(LEXR) ? LEXR : Object.values(LEXR);
const W = (id) => LEX.find((w) => w.id === id);
const same = (a, b) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

// ══ 1. OS DESENHOS ══
console.log('1. Os desenhos');
const mais = W('mais');
const menos = W('menos');
check(mais && same(FUROS, mais.p ?? mais.g?.p ?? []), `os furos da grade são MAIS (${FUROS.join(', ')}), como no léxico`);
check(menos && same(COVAS, menos.p ?? menos.g?.p ?? []), `as covas no chão são MENOS (${COVAS.join(', ')}), como no léxico`);
check(COVAS.every((g) => FUROS.includes(g)), 'toda cova fica embaixo de um furo (a luz pode cair nelas)');
const sobra = FUROS.filter((g) => !COVAS.includes(g));
check(sobra.length === 2, `fora das covas ficam ${sobra.length} furos (${sobra.join(' e ')}: a ponta de cima e a de baixo da cruz): é preciso fechar os dois`);
check(CASAS === 15 && Array.from({ length: CASAS }, (_, c) => grade(c)).filter((g) => g >= 0).length === 9, 'a cama: 3 fileiras de 5 casas; as 3 do meio de cada fileira são a grade do glifo, as das pontas só ardem');

// todos os estados: o dado fora (na mão, no chão, em outro lugar) ou numa casa com uma face; o eco igual
const FACES = [1, 2, 3]; // (Eco, Peso, Fogo: as do capítulo 3; a Troca, que vem no fim dele, não acende nem pesa)
const lugares = [null, ...Array.from({ length: CASAS }, (_, casa) => FACES.map((face) => ({ casa, face }))).flat()];
const nome = (x) => (x ? `${x.face === FOGO ? 'Fogo' : x.face === PESO ? 'Peso' : 'Eco'} na casa ${x.casa} (grade ${grade(x.casa)})` : 'fora');

// ══ 2. ANTES DO ECO ══
console.log('\n2. Antes do Eco');
const semEco = lugares.filter((d) => abre(d, null));
check(semEco.length === 0, 'com um dado só (sem eco), nenhum estado abre: o fogo é o dado de Fogo, e ele fecha no máximo um furo (o dele)');
const vistos = new Set(lugares.map((d) => luz(d, null).join(',')));
note(`o que um dado só consegue mostrar no chão: ${[...vistos].map((v) => `[${v}]`).join(' ')} (a cruz inteira, ou a cruz menos um)`);
check(/flag\('eco'\)/.test(ROOM) && /CAP3/.test(ROOM), 'a mesa, as covas e o nicho só existem com o capítulo 3 e depois do marco `eco` (antes, a ala é a de sempre)');

// ══ 3. A SOLUÇÃO E A UNICIDADE ══
console.log('\n3. A solução');
const sols = [];
for (const d of lugares) for (const e of lugares) if (abre(d, e)) sols.push([d, e]);
for (const [d, e] of sols) note(`abre: o dado ${nome(d)} · o eco ${nome(e)}`);
const ok = sols.every(([d, e]) => d && e && d.face === FOGO && e.face === PESO && same([grade(d.casa), grade(e.casa)], sobra));
check(sols.length === 2 && ok, `${sols.length} estados abrem, e são o mesmo: o ECO do PESO numa ponta da cruz e o DADO de FOGO na outra (as pontas trocadas dão a mesma luz)`);
note(`em passos: o dado de Peso na casa de cima da cruz (ou na de baixo) · a face DE NOVO na mão · recolher (fica o eco, que pesa) · o dado de Fogo na outra ponta`);

// ══ 4. OS HÁBITOS NÃO ABREM ══
console.log('\n4. Os hábitos');
const algum = (pred) => lugares.some((d) => lugares.some((e) => pred(d, e) && abre(d, e)));
check(!algum((d, e) => e && e.face === FOGO), 'o hábito do capítulo 3 (o ECO mantém o fogo, como na vigília) nunca abre: o eco do Fogo não tapa furo, e o dado fecha um só');
check(!algum((d) => !d || d.face !== FOGO), 'sem o dado de Fogo na cama nunca abre (o eco do Peso pesa, mas o fogo tem de ser o dado: ele tapa a outra ponta)');
check(!algum((d, e) => !e || e.face !== PESO), 'sem o eco do Peso nunca abre');
check(!algum((d) => d && grade(d.casa) < 0), 'o dado numa casa da ponta (sem furo) nunca abre: arde, mas não fecha nada');
const coluna = luz({ casa: 1 * COLUNAS + 1, face: FOGO }, { casa: 1 * COLUNAS + 3, face: PESO });
check(same(coluna, [1, 4, 7]) && !abre({ casa: 1 * COLUNAS + 1, face: FOGO }, { casa: 1 * COLUNAS + 3, face: PESO }), `fechar as pontas erradas (a esquerda e a direita da cruz) deixa a luz em pé, ${coluna.join(', ')}: fora das covas (o erro se vê no chão)`);

// ══ 5. A SORTE E A RÉGUA ══
console.log('\n5. A sorte');
const N = lugares.length ** 2;
const p1 = sols.length / N;
const custo = 30; // s: pôr o dado, trocar a face, recolher, pôr de novo e olhar embaixo da mesa
check(p1 <= 1 / 1000, `o chute (o dado e o eco ao acaso na cama, ${lugares.length} × ${lugares.length} estados): ${sols.length} em ${N}, 1 em ${Math.round(1 / p1)}; a ~${custo} s cada, ~${((1 / p1) * custo / 3600).toFixed(1)} h`);
// o testador que não entende: começa pelo hábito (o eco do Fogo em cada casa, o dado em cada casa e face), depois o resto, na ordem das casas
const ordem = [];
const habito = (d, e) => (e && e.face === FOGO ? 0 : 1);
for (const d of lugares) for (const e of lugares) ordem.push([d, e]);
ordem.sort((a, b) => habito(...a) - habito(...b));
const k = ordem.findIndex(([d, e]) => abre(d, e));
const tIdeal = ((k + 1) * custo) / 3600;
const tPensar = 12; // min (achar a mesa nova, ver que o dado tapa o furo dele, que as covas pedem as duas pontas fechadas, que o eco do Fogo não tapa)
check(tIdeal * 60 >= 5 * tPensar, `quem testa estado por estado começando pelo hábito: acerta no ${k + 1}º, ~${tIdeal.toFixed(1)} h; pensar ~${tPensar} min (${((tIdeal * 60) / tPensar).toFixed(0)} vezes)`);
// quem pensou pela metade: sabe que precisa fechar as duas pontas, mas não que o eco do Peso pesa: tenta o eco de cada face em cada ponta
note('quem pensou pela metade (sabe que as duas pontas têm de fechar): tenta o eco do Fogo (não tapa), o eco do Eco (nada) e o do Peso (fecha):');
note('3 tentativas, ~2 min, o elo mais fraco; aí já entendeu a ideia (o eco faz o que o dado fazia: o Peso pesa, o corpo não fica)');
note('a régua: I 2 (o eco não segura o FOGO: segura o PESO, e o dado é o fogo; a vigília do cap. 3 é o hábito a largar) · O 2 (as covas mostram o');
note('alvo; o como, não) · M 3 (as três faces: o Fogo acende, o corpo do dado tapa, o eco do Peso fecha sem corpo) · Inf 2 (a luz embaixo da mesa,');
note('vista de longe; os furos de cima) · F 3 → nota 12, faixa 3 (segredo de volta)');

// ══ 6. O CONTRATO COM A SALA ══
console.log('\n6. O contrato');
check(/from '\.\.\/mesaLuz'/.test(ROOM), 'a sala importa a regra de mesaLuz.js (a mesma deste verificador)');
check(/\{ id: 'volta', chapter: 3, room: 'A Biblioteca'/.test(GEMS), 'a gema `volta` registrada em story/gems.ts (capítulo 3, na Biblioteca)');
check(/makeGemNiche\([^)]*'volta'\)/.test(ROOM), 'o nicho da gema na sala (makeGemNiche, `volta`)');
check(/eco: CAP3/.test(ROOM), 'a Biblioteca ecoa só com o capítulo 3 (sem ele, o DE NOVO na mão é o recolher de sempre)');
check(/ctx\.eco\.here/.test(ROOM), 'a sala lê o eco (ctx.eco): onde está e com que face');

console.log(fail ? '\nFALHOU' : `\nOK: a mesa de luz só abre com o eco do Peso numa ponta da cruz e o dado de Fogo na outra (único no essencial), é impossível antes do Eco, e o chute é 1 em ${Math.round(1 / p1)}.`);
process.exit(fail ? 1 : 0);
