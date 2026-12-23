// Verifica o ENSINO DA LÍNGUA no capítulo 2 (docs/cap2/puzzles.md), continuando o capítulo 1: lê a lista CAP1 de tools/verify_vocabulario.mjs
// (sem copiá-la) e soma as salas do capítulo 2, com a mesma regra: toda palavra que um puzzle EXIGE tem de ser ensinada na própria sala por um
// canal forte, ou ter aparecido antes pelo menos 2 vezes, uma delas por canal forte. Canais fortes: efeito, demo, rotulo, figura, dado, deducao,
// pergunta. Fracos: frase, diario, fala. Uso: node tools/verify_c2_vocabulario.mjs
// (Quando as salas entrarem no jogo, este bloco passa para o verify_vocabulario.mjs, como pede o enigmista.md.)
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const IDS = new Set((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => w.id));
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
const src = readFileSync(new URL('./verify_vocabulario.mjs', import.meta.url), 'utf8');
const a = src.indexOf('const CAP1 = [');
const b = src.indexOf('];', a);
const CAP1 = new Function('m', `return ${src.slice(a + 'const CAP1 = '.length, b + 1)};`)(m);
// o altar do Tribunal (DESIGN.md §77, §111): a linha 1 em giz e o IGUAL que acende com a face nova; a placa da porta («PLACA», o dado)
const FIM_CAP1 = { sala: 'Tribunal · o altar e a placa', mostra: [...m('efeito', 'igual'), ...m('fala', 'placa'), ...m('frase', 'voce', 'acender', 'casa', 'boato')], exige: [] };
const NUM = (...n) => n.map((x) => `n${x}`);
const CAP2 = [
  // s1: a frase da porta acende palavra por palavra com o efeito (PLACA ao afundar, ABRIR com a grade subindo, PORTA com ela em cima)
  { sala: 's1 A Placa', mostra: [...m('efeito', 'placa', 'abrir', 'porta'), ...m('frase', 'conf')], exige: [] },
  // s2 (refeita em 07/12, DESIGN.md §172): a 1ª metade, solta: MAIS no prato que desce, MENOS no que sobe, IGUAL no poste com a balança no meio. A
  // 2ª metade é de espaço (as balanças grandes como chão): não tem frase nem pede palavra (o peso se lê no tamanho das pedras)
  { sala: 's2 Os Quatro Pratos', mostra: [...m('efeito', 'mais', 'menos', 'igual')], exige: [] },
  // s3 (subida em 07/12, DESIGN.md §178): o IGUAL talhado nas duas rodas acende quando a peça fica onde o dado a deixou (a do elevador também, parado
  // no meio do poço); a frase da porta é a da s1, e a placa está no vão do banco (o elevador não pede palavra)
  { sala: 's3 O Contrapeso', mostra: [...m('efeito', 'igual'), ...m('frase', 'placa', 'abrir', 'porta', 'conf')], exige: [] },
  // s4 (respiro 1): o achado de E (relevo: dois braseiros acesos com E entre eles; embaixo, um aceso e um apagado, sem E) e a folha p20
  { sala: 's4 A Casa das Máquinas (respiro 1)', mostra: [...m('figura', 'e', 'brasa'), ...m('diario', 'dado')], exige: [] },
  // s5 (refeita em 07/12, DESIGN.md §173): o ditado. A pedra de amostra com PEDRA talhado (o achado de PEDRA, pedido pelo narrador para a s12); os
  // três modelos nos quadros (TRÊS, CINCO, TODOS) são desenhos a copiar no chão (como o DIZER da s6: não se exige o sentido; o quadro acende quando
  // a Casa aceita). Sem «ACENDER N» (saiu: as cordas não têm conta). O 2º relevo do E (a tábua da s4, menor, na parede da esquerda da antessala;
  // narrador, DESIGN.md §169.2): o E da s7 com dois achados fortes antes dela
  { sala: 's5 A Lousa de Pedra', mostra: [...m('rotulo', 'pedra'), ...m('figura', ...NUM(3, 5), 'todos', 'e', 'brasa')], exige: [] },
  // s6 (4ª rodada, 07/12, no jogo: rooms/c2gangorras.ts, DESIGN.md §174): IGUAL nas bochechas do eixo, que acende enquanto a calha segura sozinha
  // (rótulo e efeito); DIZER é o modelo a copiar (um desenho, como no Fio: não se exige o sentido). A porta não diz mais quantos fogos (saiu
  // «ACENDER UM»): o julgamento é o dado de Peso na placa
  { sala: 's6 As Gangorras', mostra: [...m('rotulo', 'igual'), ...m('efeito', 'igual'), ...m('figura', 'dizer')], exige: [] },
  // s7 (refeita em 06/12, no jogo: rooms/c2balancaacesa.ts, DESIGN.md §169): o nome no corpo de cinco braseiros (rótulo: UM a CINCO; dois sem nome);
  // IGUAL na cartela (efeito, no certo); a lei «TRÊS BOATO IGUAL VERDADE CONFIRMADO» e cinco boatos: três «a E CINCO» (o número sozinho é NOME) e
  // «ACENDER CINCO BRASEIRO», «ACENDER TRÊS PEQUENO BRASEIRO» (o número antes da coisa é QUANTIDADE), na mesma parede. O E: os achados são os relevos
  // da s4 e da s5; aqui, no julgamento aceito, os «a E b» verdadeiros acendem (efeito, depois de resolver). Não há «ACENDER n» na porta; MAIS e MENOS não acendem
  { sala: 's7 A Balança Acesa', mostra: [...m('efeito', 'e', 'igual'), ...m('rotulo', ...NUM(1, 2, 3, 4, 5)), ...m('frase', 'acender', 'n3', 'n5', 'brasa', 'pequeno', 'conf', 'boato', 'e', 'igual', 'verdade')], exige: ['acender', 'brasa', 'pequeno', 'conf', 'boato', 'e', 'igual', 'verdade', ...NUM(2, 3, 4, 5)] },
  // s8 (refeita em 06/12, no jogo: rooms/c2levadicas.ts, DESIGN.md §170): a lei «IGUAL TODOS CONFIRMADO» na parede do fundo (é ela que a Casa
  // confere quando o dado pousa na placa: as três pontes iguais); o IGUAL das cartelas das rodas acende no aceite (efeito); a porta repete a frase da
  // s1 (PLACA ABRIR PORTA CONFIRMADO, que acende palavra por palavra). TODOS é do cap. 1 (a Memória, o Claustro, o Tribunal)
  { sala: 's8 As Pontes Levadiças', mostra: [...m('efeito', 'igual', 'placa', 'abrir', 'porta'), ...m('frase', 'igual', 'todos', 'conf')], exige: ['igual', 'todos', 'conf'] },
  // s9: a cena do giz (EU e ESPERAR por demonstração; textos.md §2), o elevador (IGUAL na roda) e o Museu (opcional): NOME e COISA rotulados nos
  // dois pratos de cada pedestal, e a frase do lintel «NOME IGUAL COISA CONFIRMADO» com os pedestais em equilíbrio embaixo (demonstração)
  { sala: 's9 A Volta à Biblioteca (o elevador, a cena do giz, o Museu)', mostra: [...m('demo', 'eu', 'esperar', 'igual'), ...m('efeito', 'igual'), ...m('figura', 'fazer', 'dizer'), ...m('rotulo', 'dizer', 'igual', 'fazer'), ...m('dado', 'escrever'), ...m('rotulo', 'nome', 'coisa'), ...m('frase', 'escrever', 'sentenca', 'ler', 'voce', 'nome', 'igual', 'coisa', 'conf')], exige: [] },
  // s10 (4ª rodada, 06/12, no jogo: rooms/c2arquivo.ts, DESIGN.md §167): a tábua mais velha (o achado de CRIME, relevo + frase); as tábuas da estante
  // com a linha 1 e a 2 (VOCÊ ACENDER CASA CONFIRMADO · PENA IGUAL CRIME CONFIRMADO); o rótulo CRIME na pedra da bacia; a lisa que o giz lê («CRIME
  // IGUAL DOIS GRANDE CONFIRMADO»); as doze tábuas de madeira (os boatos: «ACENDER n GRANDE/PEQUENO» e «CRIME IGUAL ...», com DADO numa delas); a lei;
  // IGUAL na cartela (efeito, no certo). MAIS e MENOS não acendem mais (L2). PENA aqui é só frase da estante (o achado é na s11): não se exige
  { sala: 's10 O Arquivo Alto', mostra: [...m('pergunta', 'eu'), ...m('figura', 'crime'), ...m('rotulo', 'crime'), ...m('efeito', 'igual'), ...m('frase', 'voce', 'acender', 'casa', 'conf', 'pena', 'igual', 'crime', 'mentir', 'n1', 'n2', 'n3', 'n4', 'grande', 'pequeno', 'dado', 'boato', 'verdade')], exige: ['acender', 'grande', 'pequeno', 'crime', 'igual', 'dado', 'conf', 'boato', 'verdade', 'n1', 'n2', 'n3', 'n4'] },
  // s11 (respiro 2): a Balança grande (o achado de PENA) e a folha p24; a C8 (DESIGN.md §156): o CONTAR que o giz esfregado mostra na capa polida
  // do parapeito é um desenho a copiar na lousa (como o JULGAR da s13): não se exige o sentido
  { sala: 's11 O Mirante dos Pesos (respiro 2)', mostra: [...m('figura', 'pena', 'contar'), ...m('rotulo', 'pena', 'crime', 'igual')], exige: [] },
  // s12 (no jogo: rooms/c2lacuna.ts, DESIGN.md §139; subida em 07/12, §177): a demonstração do alto da escada, «PEGAR PEDRA [PEQUENO a giz]
  // CONFIRMADO»: acesa, a Casa ergue a pedra pequena (PEGAR e PEQUENO por demonstração); embaixo, a ordem com as três casas: os ganchos erguem as
  // pedras que a escrita nomeia (efeito); os números talhados nas pedras, UM, CINCO e TRÊS (rótulo); IGUAL na cartela. A solução escreve TRÊS,
  // PEQUENO e UM (GRANDE não é preciso: o tamanho se vê)
  { sala: 's12 A Lacuna', mostra: [...m('pergunta', 'crime'), ...m('demo', 'pegar', 'pequeno'), ...m('efeito', 'pegar', 'igual'), ...m('rotulo', 'pedra', ...NUM(1, 3, 5)), ...m('frase', 'e', 'conf')], exige: ['pegar', 'pedra', 'e', 'conf', 'pequeno', ...NUM(1, 3, 5), 'igual'] },
  // s13 (no jogo: rooms/c2lousagiz.ts, DESIGN.md §140): o relevo de JULGAR na parede do fundo (a balança cujo poste e travessão são o glifo; o
  // achado da palavra; textos.md §4 o punha na s18, que fica como reforço); o modelo JULGAR no quadro é COPIADO (um desenho, como o DIZER da s6:
  // não se exige o sentido); o IGUAL de cada uma das duas rodas acende quando ela segura (efeito). Sem «ACENDER DOIS» desde o §175 (07/12): a sala
  // não pede palavra nenhuma além do desenho. A p25 (opcional): «PEGAR PEDRA ▢ CONFIRMADO» e a pedra com UM talhado (rótulo)
  { sala: 's13 A Lousa de Giz', mostra: [...m('pergunta', 'fazer'), ...m('figura', 'julgar'), ...m('efeito', 'igual'), ...m('rotulo', 'n1'), ...m('frase', 'pegar', 'pedra', 'conf')], exige: [] },
  // s14 (no jogo: rooms/c2movel.ts; subida em 07/12, DESIGN.md §176): a demonstração ao pé da escada, «COLOCAR [UM] PEQUENO CONFIRMADO» com o UM a
  // giz velho e brasa no soquete, sobre um prato vazio (acesa, cai UM: COLOCAR e a quantidade; escrever outro número e acender mostra outra
  // quantidade, de graça); as DUAS ordens «COLOCAR ▢ PEQUENO CONFIRMADO» (a estela e a laje da trave) pedem um número cada (DOIS e QUATRO; a casa
  // aceita UM a CINCO e TODOS); o IGUAL nas cartelas das duas vigas (efeito, no certo); MAIS e MENOS nos aventais não acendem mais (L2); a porta
  // «IGUAL TODOS CONFIRMADO» acende sozinha (frase: não se exige)
  { sala: 's14 O Móbile', mostra: [...m('demo', 'colocar', 'n1', 'pequeno'), ...m('efeito', 'igual'), ...m('frase', 'todos', 'conf')], exige: ['colocar', 'pequeno', ...NUM(1, 2, 3, 4, 5), 'conf'] },
  // s15 (refeita em 06/12, no jogo: rooms/c2cestos.ts, DESIGN.md §166): os rótulos CRIME e PENA nas pedrinhas, o nome em cada cesto (UM a CINCO) e
  // nas pedras (GRANDE, PEQUENO); IGUAL na cartela (efeito, no certo); a frase do CRIME e as três da moldura (QUATRO como nome e QUATRO GRANDE como
  // quantidade, a lição da s14); a porta só com o estado final. Não há «ACENDER n». O CINCO não está em frase nenhuma (o peso dele vem da roda):
  // o nome é rótulo, não se exige
  { sala: 's15 A Balança que Fala', mostra: [...m('pergunta', 'pena'), ...m('rotulo', 'crime', 'pena', 'grande', 'pequeno', ...NUM(1, 2, 3, 4, 5)), ...m('efeito', 'igual'), ...m('frase', 'crime', 'igual', 'n2', 'e', 'n4', 'pequeno', 'n1', 'grande', 'n3', 'pena', 'conf')], exige: ['crime', 'pena', 'igual', 'e', 'grande', 'pequeno', 'conf', ...NUM(1, 2, 3, 4)] },
  // s16 (no jogo: rooms/c2fiopesado.ts, DESIGN.md §143): ESCREVER é o modelo a copiar sobre o arco (um desenho, como o DIZER da s6 e o JULGAR da
  // s13: não se exige o sentido), e o título a giz em cima da entrada, o que o Escrivão escreveu na s15 (frase); IGUAL nas bochechas das três
  // calhas IGUAL, que acende quando ela segura sozinha (rótulo e efeito); «ACENDER DOIS» na porta, um soquete aceso a cada ignição (efeito do DOIS)
  { sala: 's16 O Fio Pesado', mostra: [...m('figura', 'escrever'), ...m('rotulo', 'igual'), ...m('efeito', 'igual', 'n2'), ...m('frase', 'acender', 'n2', 'escrever')], exige: ['acender', 'n2'] },
  // s17 (3ª rodada, 06/12, no jogo: rooms/c2ensaio.ts, DESIGN.md §165): os rótulos CRIME e PENA nas pedrinhas, o nome em cada cesto (UM a QUATRO) e
  // nas duas pedras dos braços (GRANDE, PEQUENO); IGUAL na cartela (efeito, no certo); a porta com as duas linhas «PENA E DADO IGUAL CRIME
  // CONFIRMADO» e «PENA IGUAL CRIME E DADO CONFIRMADO» (DADO: rótulo nos Banhos Secos, fala no Poço, a folha da s4); as confirmadas no CRIME, na
  // moldura e no FUNDO do QUATRO. O segredo da p27 (opcional): «ABRIR PEDRA CONFIRMADO» na lisa e «CONDENADO CRIME ?» talhado (frase: não se exige)
  { sala: 's17 O Ensaio', mostra: [...m('rotulo', 'crime', 'pena', 'grande', 'pequeno', ...NUM(1, 2, 3, 4)), ...m('efeito', 'igual'), ...m('frase', 'pena', 'e', 'dado', 'igual', 'crime', 'conf', 'n1', 'n2', 'n3', 'n4', 'pequeno', 'grande', 'abrir', 'pedra', 'condenado')], exige: ['crime', 'pena', 'igual', 'e', 'dado', 'conf', 'n1', 'n2', 'n3', 'n4', 'grande', 'pequeno'] },
  // s18 (4ª rodada, no jogo: rooms/c2balancagrande.ts, DESIGN.md §160): os rótulos CRIME e PENA, o nome em cada cesto (UM a CINCO) e nas duas pedras
  // (GRANDE, PEQUENO); IGUAL na cartela das duas vigas (efeito, no certo); as confirmadas nos pilares, os boatos na parede, a lei, a lisa e a porta
  // («PENA IGUAL CRIME CONFIRMADO» e «IGUAL TODOS CONFIRMADO»). Não há «ACENDER n». O ALTAR DO ECO (DESIGN.md §161, rooms/c2altareco.ts): o DE NOVO
  // talhado no fundo do nicho acende quando o dado volta com a face nova, que mostra o mesmo glifo (efeito; era «eco» aqui, mas o glifo da face 1 é
  // DE NOVO, Pedro 02/12, story/faceglyph.ts); a linha 2 a giz no tampo («PENA IGUAL CRIME BOATO», frase); o dado: «EU DENTRO» · «VOCÊ ESPERAR»,
  // «DE NOVO» · «DE NOVO» · «VOCÊ ABRIR LIVRO» e «PLACA» (falas). O altar não exige palavra: é o ritual do Tribunal, depois do puzzle. O RELEVO DE
  // JULGAR acima do altar (cenógrafo, rooms/c2salao.ts; textos.md §4, o reforço do achado da s13): figura + rótulo, como na s13
  { sala: 's18 A Balança Grande e o altar do Eco', mostra: [...m('rotulo', 'crime', 'pena', 'grande', 'pequeno', ...NUM(1, 2, 3, 4, 5)), ...m('figura', 'julgar'), ...m('efeito', 'igual', 'denovo'), ...m('frase', 'pena', 'igual', 'crime', 'conf', 'todos', 'n1', 'n2', 'n3', 'n4', 'n5', 'e', 'grande', 'pequeno', 'boato', 'verdade'), ...m('fala', 'eu', 'dentro', 'voce', 'esperar', 'denovo', 'abrir', 'livro', 'placa')], exige: ['crime', 'pena', 'igual', 'todos', 'n1', 'n2', 'n3', 'n4', 'n5', 'grande', 'pequeno', 'e', 'conf', 'boato', 'verdade'] },
];
let ok = true;
const vistos = new Map();
const passa = (s, imprime) => {
  for (const { w } of s.mostra) if (!IDS.has(w)) throw new Error(`palavra fora do léxico: ${w} (${s.sala})`);
  const faltas = [];
  for (const w of s.exige) {
    if (!IDS.has(w)) throw new Error(`palavra exigida fora do léxico: ${w} (${s.sala})`);
    const aqui = s.mostra.some((x) => x.w === w && FORTES.has(x.canal));
    const antes = vistos.get(w) || [];
    const fortesAntes = antes.filter((x) => FORTES.has(x.canal)).length;
    if (!(aqui || (antes.length >= 2 && fortesAntes >= 1))) faltas.push(`${w} (visto ${antes.length}x antes, ${fortesAntes} forte)`);
  }
  if (imprime) console.log(`${faltas.length ? '✗' : '✓'} ${s.sala}${s.exige.length ? ` — exige: ${s.exige.join(', ')}` : ''}${faltas.length ? `\n     FALTA ENSINAR: ${faltas.join('; ')}` : ''}`);
  if (faltas.length && imprime) ok = false;
  for (const x of s.mostra) vistos.set(x.w, [...(vistos.get(x.w) || []), { sala: s.sala, canal: x.canal }]);
};
CAP1.forEach((s) => passa(s, false));
passa(FIM_CAP1, false);
console.log(`(o capítulo 1 lido de verify_vocabulario.mjs: ${CAP1.length} salas)`);
CAP2.forEach((s) => passa(s, true));
// as palavras da história do capítulo (HISTORIA.md K2: achado por canal forte antes de ser lida)
const HIST = [['pena', 's11', 's18 (a linha 2)'], ['crime', 's10', 's18'], ['julgar', 's13', 'o título do Tribunal no mapa'], ['eu', 's9', 'q11'], ['esperar', 's9', 'a q14 (depois da s16)'], ['nome', 's9', 'o Museu'], ['coisa', 's9', 'o Museu'], ['fazer', 's9', 'a pergunta depois da s13 e os autos']];
for (const [w, onde, uso] of HIST) {
  const v = vistos.get(w) || [];
  const f = v.find((x) => FORTES.has(x.canal));
  const bom = f && f.sala.startsWith(onde);
  console.log(`${bom ? '✓' : '✗'} achado de ${w.toUpperCase()}: ${f ? `${f.sala} (${f.canal})` : 'nenhum'}, antes de ${uso}`);
  if (!bom) ok = false;
}
console.log(ok ? '\nOK: toda palavra exigida no capítulo 2 é ensinada antes ou na própria sala.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
