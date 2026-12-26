// Verifica o ENSINO DA LÍNGUA no capítulo 1 (ver PUZZLES_PROPOSTAS.md §2c).
// Para cada palavra que um puzzle EXIGE (o jogador precisa saber o que ela quer dizer para resolver), confere se:
//   (a) a própria sala a ensina por um canal FORTE (o efeito explica: o glifo reage, demonstração sem punição, rótulo no objeto, dedução
//       guiada como "número = face do dado"), ou
//   (b) ela já apareceu ANTES pelo menos 2 vezes, e pelo menos uma dessas vezes por um canal forte.
// Pergunta do dado (§2e): 'pergunta' conta como canal FORTE porque o dado diz se o jogador acertou (vem depois do ensino; reforça).
// Canais fortes: 'efeito' (o glifo brilha quando o significado acontece), 'demo' (demonstração), 'rotulo' (o nome talhado no próprio objeto),
// 'figura' (mural com desenho + frase), 'dado' (o dado mostra o rabisco), 'deducao' (a sala guia a dedução). Fracos: 'frase', 'diario', 'fala'.
// Uso: node tools/verify_vocabulario.mjs
// (a numeração das salas aqui é a do plano de puzzles, 1 a 18 + R1 a R5; a da bíblia e da tela é 1 a 24, na mesma ordem: HISTORIA.md D3)
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const IDS = new Set((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => w.id));
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));

const CAP1 = [
  // (DESIGN.md §183) o caderno achado saiu do Vestíbulo e foi para o Poço: LIVRO, PEGAR e ABRIR (com os desenhos do dado) e o caderno guiado
  // (ACENDER e BRASEIRO no diário) vêm junto. ESCREVER saiu da lista: o dado não diz «VOCÊ ESCREVER LIVRO» desde §50 (uma palavra nova por
  // frase); ninguém a exige antes da Biblioteca, onde ela tem figura.
  { sala: '1 O Poço', mostra: [...m('efeito', 'acender'), ...m('dado', 'brasa'), ...m('fala', 'voce', 'condenado', 'eu', 'boato', 'ajudar', 'viver', 'perg', 'dar', 'dado', 'ler'), ...m('dado', 'livro', 'pegar', 'abrir'), ...m('diario', 'acender', 'brasa')], exige: ['acender'] },
  { sala: '2 O Vestíbulo', mostra: [...m('efeito', 'acender', 'n2'), ...m('fala', 'ver')], exige: ['n2'] },
  { sala: '3 A Lousa', mostra: [...m('figura', 'n1', 'n2', 'n3'), ...m('efeito', 'n3', 'brasa'), ...m('deducao', 'n4'), ...m('frase', 'acender')], exige: ['n4'] },
  { sala: '4 O Fio de Fogo', mostra: [...m('pergunta', 'acender'), ...m('deducao', 'n1', 'n5'), ...m('efeito', 'acender', 'n3'), ...m('frase', 'n2')], exige: ['n1', 'n2'] },
  { sala: 'R1 O Corredor dos Nichos e o Pátio', mostra: [...m('pergunta', 'n4'), ...m('fala', 'onde'), ...m('figura', 'contaveis'), ...m('frase', 'n2'), ...m('figura', 'antes', 'agora', 'depois', 'brasa'), ...m('figura', 'n1', 'n2', 'n3', 'n5'), ...m('frase', 'acender', 'brasa')], exige: [] },
  { sala: '5 A Casa Escreve', mostra: [...m('figura', 'antes', 'depois', 'n1', 'n2'), ...m('efeito', 'ordem'), ...m('rotulo', 'porta'), ...m('frase', 'acender', 'brasa')], exige: [] },
  { sala: '6 A Chama Curta', mostra: [...m('pergunta', 'antes'), ...m('efeito', 'tempo', 'n4'), ...m('frase', 'acender', 'brasa')], exige: ['n4'] },
  { sala: '7 O Que a Casa Confirma', mostra: [...m('efeito', 'conf', 'boato'), ...m('diario', 'conf', 'boato'), ...m('frase', 'acender', 'n3', 'n4', 'antes', 'depois', 'n1', 'n2')], exige: ['conf', 'boato', 'antes', 'depois', 'n1', 'n2', 'n3', 'n4'] },
  { sala: 'R2 Os Banhos Secos', mostra: [...m('pergunta', 'conf'), ...m('rotulo', 'dado'), ...m('figura', 'dizer', 'mentir'), ...m('frase', 'contaveis', 'conf', 'boato', 'acender', 'n2', 'n1'), ...m('diario', 'conf', 'boato')], exige: [] },
  { sala: '8 O Pano', mostra: [...m('demo', 'brasa'), ...m('frase', 'todos', 'n2', 'n3', 'n4', 'antes', 'conf', 'boato')], exige: ['n2', 'n3', 'n4', 'antes', 'conf', 'boato'] },
  { sala: 'Biblioteca (térreo)', mostra: [...m('pergunta', 'boato'), ...m('rotulo', 'livro', 'mesa', 'chave', 'sino', 'porta', 'giz', 'voce') /* (VOCÊ: a laje das pegadas no Museu, DESIGN.md §113) */, ...m('figura', 'escrever', 'ler', 'escrivao', 'sentenca', 'todos', 'mais', 'menos'), ...m('frase', 'condenado', 'julgar')], exige: [] },
  // A Balança (DESIGN.md §93): PEQUENO e GRANDE brilham com esses pesos nos pratos, IGUAL com o travessão parado no meio; IGUAL talhado no poste
  { sala: '9 A Balança', mostra: [...m('efeito', 'grande', 'pequeno', 'igual'), ...m('rotulo', 'igual', 'n1', 'n2', 'n4'), ...m('frase', 'n2', 'conf')], exige: ['grande', 'pequeno', 'igual', 'n2'] },
  { sala: '10 A Ponte de Madeira', mostra: [...m('pergunta', 'depois'), ...m('frase', 'acender', 'n2', 'mais')], exige: ['n2'] },
  // A Ponte de Frases (§93, §121.4: a ponte que se acende): as frases contam os braseiros acesos (ACENDER n GRANDE/PEQUENO BRASEIRO; TODOS); o
  // efeito ensina (escrever GRANDE ou PEQUENO acende aquele braseiro; o glifo do tamanho está talhado na coluna de cada braseiro, um rótulo; a ponte
  // de quem veio antes mostra frases escritas e os braseiros que elas acenderam) e a VERDADE (completas e verdadeiras, a Casa acende sozinha
  // «ACENDER VERDADE CONFIRMADO» na porta). As palavras exigidas já foram vistas: os números, ACENDER, BRASEIRO, GRANDE/PEQUENO (a Balança), TODOS.
  { sala: '11 A Ponte de Frases', mostra: [...m('pergunta', 'pequeno'), ...m('efeito', 'verdade', 'acender', 'grande', 'pequeno'), ...m('rotulo', 'grande', 'pequeno'), ...m('demo', 'acender', 'brasa'), ...m('frase', 'acender', 'brasa', 'todos', 'boato', 'n1', 'n2', 'n3', 'n4')], exige: ['verdade', 'acender', 'brasa', 'grande', 'pequeno', 'todos', 'boato', 'n1', 'n2', 'n3', 'n4'] },
  { sala: 'R3 A Galeria dos Condenados', mostra: [...m('frase', 'ordem', 'igual', 'boato', 'verdade', 'antes', 'depois'), ...m('pergunta', 'verdade'), ...m('frase', 'condenado', 'ler', 'sentenca'), ...m('figura', 'igual', 'grande', 'pequeno'), ...m('diario', 'pequeno')], exige: [] },
  { sala: '12 A Sombra', mostra: [...m('frase', 'acender', 'brasa'), ...m('efeito', 'n3')], exige: ['n3'] },
  { sala: '13 O Escuro', mostra: [...m('efeito', 'escuro'), ...m('frase', 'acender', 'ordem', 'n1', 'n2', 'n5', 'antes', 'conf', 'boato')], exige: ['n1', 'n2', 'n5', 'antes', 'conf', 'boato'] },
  { sala: '14 A Lei Pequena', mostra: [...m('figura', 'igual'), ...m('frase', 'n1', 'n2', 'n3', 'n4', 'antes', 'depois', 'conf', 'boato', 'igual', 'verdade')], exige: ['igual', 'verdade', 'boato', 'conf', 'antes', 'depois', 'n1', 'n2', 'n3', 'n4'] },
  // (o achado de SALA e CASA, HISTORIA.md K2: dois relevos com figura, uma sala e muitas salas em andares; a linha 1 do Tribunal usa CASA)
  { sala: 'R4 A Escadaria', mostra: [...m('pergunta', 'igual'), ...m('figura', 'sala', 'casa')], exige: [] },
  { sala: '15 O Fogo que Corre', mostra: [...m('efeito', 'tempo'), ...m('frase', 'acender', 'n2', 'n4', 'menos')], exige: ['n2', 'n4'] },
  { sala: '16 O Claustro do Vento', mostra: [...m('frase', 'grande', 'pequeno', 'igual', 'verdade', 'boato', 'conf', 'antes', 'depois', 'todos', 'ordem', 'acender', 'n1')], exige: ['grande', 'pequeno', 'igual', 'verdade', 'boato', 'conf', 'antes', 'depois', 'todos', 'ordem', 'n1'] },
  { sala: 'R5 A Antecâmara Fria', mostra: [...m('efeito', 'abrir', 'escuro'), ...m('frase', 'porta', 'conf')], exige: [] },
  { sala: '17 A Memória da Casa', mostra: [...m('efeito', 'todos', 'ordem'), ...m('frase', 'grande', 'pequeno', 'igual', 'verdade', 'antes', 'depois', 'conf', 'boato')], exige: ['todos', 'ordem', 'grande', 'pequeno', 'igual', 'verdade', 'antes', 'depois', 'conf', 'boato'] },
  { sala: '18 O Tribunal', mostra: [...m('pergunta', 'todos'), ...m('frase', 'acender', 'todos', 'brasa', 'ordem', 'conf', 'boato', 'igual', 'verdade', 'antes', 'depois', 'grande', 'pequeno', 'voce', 'casa')], exige: ['todos', 'ordem', 'conf', 'boato', 'igual', 'verdade', 'antes', 'depois', 'grande', 'pequeno', 'n1', 'n2', 'n3', 'n4', 'n5'] },
];

// (DESIGN.md §163) o fim do capítulo 1 com ?duro=1: as três salas pedem as mesmas palavras, mais os números de todos os braseiros e, no Tribunal,
// «ACENDER VERDADE» (a Ponte de Frases a ensinou) e os boatos sobre a conta («UM/DOIS BOATO IGUAL VERDADE»: as palavras da lei). Nada novo.
const DURO = {
  '16 O Claustro do Vento': { mostra: [...m('frase', 'grande', 'pequeno', 'igual', 'verdade', 'boato', 'conf', 'antes', 'depois', 'todos', 'ordem', 'acender', 'n1', 'n2', 'n3', 'n4', 'n5')], exige: ['grande', 'pequeno', 'igual', 'verdade', 'boato', 'conf', 'antes', 'depois', 'todos', 'ordem', 'n1', 'n2', 'n3', 'n4', 'n5'] },
  '17 A Memória da Casa': { mostra: [...m('efeito', 'todos', 'ordem'), ...m('frase', 'grande', 'pequeno', 'igual', 'verdade', 'antes', 'depois', 'conf', 'boato', 'n1', 'n2', 'n3', 'n4', 'n5')], exige: ['todos', 'ordem', 'grande', 'pequeno', 'igual', 'verdade', 'antes', 'depois', 'conf', 'boato', 'n1', 'n2', 'n3', 'n4', 'n5'] },
  '18 O Tribunal': { mostra: [...m('pergunta', 'todos'), ...m('frase', 'acender', 'todos', 'brasa', 'ordem', 'conf', 'boato', 'igual', 'verdade', 'antes', 'depois', 'grande', 'pequeno', 'voce', 'casa')], exige: ['acender', 'todos', 'ordem', 'conf', 'boato', 'igual', 'verdade', 'antes', 'depois', 'grande', 'pequeno', 'n1', 'n2', 'n3', 'n4', 'n5'] },
};
const CAP1_DURO = CAP1.map((s) => (DURO[s.sala] ? { sala: `${s.sala} (?duro=1)`, ...DURO[s.sala] } : s));
if (Object.keys(DURO).some((k) => !CAP1.some((s) => s.sala === k))) throw new Error('verify_vocabulario: sala dura sem par na lista');

let ok = true;
for (const [rot, lista] of [['', CAP1], [' (com ?duro=1)', CAP1_DURO]]) {
if (rot) console.log(`\nO capítulo 1${rot}:`);
const vistos = new Map(); // palavra -> [{sala, canal}]
for (const s of lista) {
  for (const { w } of s.mostra) if (!IDS.has(w)) throw new Error(`palavra fora do léxico: ${w} (${s.sala})`);
  const faltas = [];
  for (const w of s.exige) {
    const aqui = s.mostra.some((x) => x.w === w && FORTES.has(x.canal));
    const antes = vistos.get(w) || [];
    const fortesAntes = antes.filter((x) => FORTES.has(x.canal)).length;
    if (!(aqui || (antes.length >= 2 && fortesAntes >= 1))) faltas.push(`${w} (visto ${antes.length}x antes, ${fortesAntes} forte)`);
  }
  console.log(`${faltas.length ? '✗' : '✓'} ${s.sala}${s.exige.length ? ` — exige: ${s.exige.join(', ')}` : ''}${faltas.length ? `\n     FALTA ENSINAR: ${faltas.join('; ')}` : ''}`);
  if (faltas.length) ok = false;
  for (const x of s.mostra) vistos.set(x.w, [...(vistos.get(x.w) || []), { sala: s.sala, canal: x.canal }]);
}
const exigidas = new Set(lista.flatMap((s) => s.exige));
console.log(`\nPalavras exigidas no capítulo 1${rot}: ${exigidas.size}. Palavras mostradas: ${vistos.size}.`);
}
console.log(ok ? 'OK: nenhuma palavra é exigida antes de o jogo dar um jeito de entendê-la.' : 'FALHOU: há palavras exigidas sem ensino.');
process.exit(ok ? 0 : 1);
