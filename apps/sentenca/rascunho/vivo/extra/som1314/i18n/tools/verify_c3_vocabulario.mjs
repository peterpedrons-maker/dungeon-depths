// Verifica o ENSINO DA LÍNGUA no capítulo 3 (docs/cap3/planta.md; DESIGN.md §192), continuando os capítulos 1 e 2: lê as listas CAP1
// (tools/verify_vocabulario.mjs) e CAP2 (tools/verify_c2_vocabulario.mjs), sem copiá-las, e soma as salas do capítulo 3 que já existem, com a
// mesma regra: toda palavra que um puzzle EXIGE tem de ser ensinada na própria sala por um canal forte, ou ter aparecido antes pelo menos 2
// vezes, uma delas por canal forte. Uso: node tools/verify_c3_vocabulario.mjs
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const IDS = new Set((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => w.id));
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
const lista = (arq, nome, extra = {}) => {
  const src = readFileSync(new URL(arq, import.meta.url), 'utf8');
  const a = src.indexOf(`const ${nome} = [`);
  const b = src.indexOf('\n];', a);
  if (a < 0 || b < 0) throw new Error(`não achei ${nome} em ${arq}`);
  return new Function('m', ...Object.keys(extra), `return ${src.slice(a + `const ${nome} = `.length, b + 2)};`)(m, ...Object.values(extra));
};
const CAP1 = lista('./verify_vocabulario.mjs', 'CAP1');
const NUM = (...n) => n.map((x) => `n${x}`);
const CAP2 = lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM });
const FIM_CAP1 = { sala: 'Tribunal · o altar e a placa', mostra: [...m('efeito', 'igual'), ...m('fala', 'placa'), ...m('frase', 'voce', 'acender', 'casa', 'boato')], exige: [] };
const CAP3 = [
  // s1 Vertigem (DESIGN.md §192): sala de espaço, sem frase nem palavra exigida (as correntes dizem o que cada placa move). O DE NOVO pintado na face
  // do dado acende quando o eco nasce (o motor, a troca de face: o efeito já ensinado no altar do Eco)
  { sala: 's1 Vertigem', mostra: [], exige: [] },
  // s2 Temos Visita: a frase da porta de saída («ACENDER DE NOVO», conferida pelo narrador em 13/12: fica) só aparece na luz de FE; não é exigida (o
  // julgamento lê a luz, não a frase; a frase só confirma o que a luz já mostrou)
  { sala: 's2 Temos Visita', mostra: [...m('frase', 'acender', 'denovo')], exige: [] },
  // s3 Sem Resposta (DESIGN.md §195): o ACHADO de VER (léxico: cap. 3). O glifo talhado na frente de cada banco de testemunha, e elas mostram o que
  // é: olham ao longo da linha, com o braço estendido, e batem o que viram (a demonstração). Não é exigido: o puzzle se resolve olhando os gestos.
  // Depois dela, a pergunta do dado sobre VER (q15, story/quiz.ts)
  { sala: 's3 Sem Resposta', mostra: [...m('demo', 'ver')], exige: [] },
  // s4 Domingo: a partitura é uma fila de NÚMEROS (UM a QUATRO, do cap. 1, por efeito e pergunta) e cada sino tem o número dele talhado na viga e no
  // marco da placa (o rótulo): ler a partitura é exigido
  { sala: 's4 Domingo', mostra: [...m('rotulo', 'n1', 'n2', 'n3', 'n4'), ...m('frase', 'n1', 'n2', 'n3', 'n4')], exige: ['n1', 'n2', 'n3', 'n4'] },
  // s6 Do Lado de Lá (DESIGN.md §201): o ACHADO de ALGUÉM e NINGUÉM (léxico: cap. 3): perto da entrada, dois bancos com o nome talhado, um com um eco
  // sentado (ALGUÉM) e o outro vazio (NINGUÉM: ALGUÉM com o ZERO), a figura e o rótulo; depois, a pergunta q16. As frases das testemunhas exigem as
  // duas, e EU, VER, ACENDER, BRASEIRO e os números (o nome talhado de cada braseiro)
  { sala: 's6 Do Lado de Lá', mostra: [...m('rotulo', 'alguem', 'ninguem', 'n1', 'n2', 'n3', 'n4', 'n5', 'porta'), ...m('figura', 'alguem', 'ninguem'), ...m('frase', 'eu', 'ver', 'alguem', 'ninguem', 'acender', 'brasa')], exige: ['alguem', 'ninguem', 'eu', 'ver', 'acender', 'brasa', 'n1', 'n2', 'n3', 'n4', 'n5'] },
  // s7 Arrepio: a frase da porta (EU ▢ ▢ ▢ CONFIRMADO) e a conversa: o jogador ESCREVE VER, QUATRO e PEDRA com as linhas e a moldura (o desenho
  // inteiro, do caderno); a escolha passa por MAIS, IGUAL, ABRIR, DE NOVO, GRANDE e BRASEIRO, que têm os mesmos pontos (tools/verify_c3_arrepio.mjs)
  { sala: 's7 Arrepio', mostra: [...m('frase', 'eu', 'conf')], exige: ['eu', 'conf', 'ver', 'n4', 'pedra', 'mais', 'igual', 'abrir', 'denovo', 'grande', 'brasa'] },
  // s8 Ninguém em Casa (DESIGN.md §199): as casas dos painéis têm NÚMEROS (ZERO a TRÊS) e NOMES DE COISAS. Nos armários dos vizinhos, o nome é o
  // RÓTULO do que o armário guarda (LIVRO com dois livros dentro; SINO com um sino; DADO sem dado nenhum), e o eco demonstra a conta (a linha dele
  // percorre tantos lados quanto o número, ou quantas coisas há dentro). A porta da casa exige os números e BRASEIRO, LIVRO, SINO e DADO
  { sala: 's8 Ninguém em Casa', mostra: [...m('demo', 'n0', 'n1', 'n2', 'n3'), ...m('rotulo', 'livro', 'sino', 'dado'), ...m('frase', 'brasa')], exige: ['n0', 'n1', 'n2', 'n3', 'brasa', 'livro', 'sino', 'dado'] },
  // s9 Pela Metade (DESIGN.md §204): sala de espaço, sem frase nem palavra exigida (as correntes e o canal no chão dizem o que cada placa move). A
  // gema C9 (a constelação da fenda): do meio da laje, as luzes desenham VER e DE NOVO, e o jogador os COPIA a giz nas duas casas (não precisa
  // saber o que dizem; os dois já foram ensinados: VER na s3, DE NOVO no altar do Eco)
  { sala: 's9 Pela Metade', mostra: [...m('frase', 'ver', 'denovo')], exige: [] },
  // s10 Fique à Vontade (respiro, DESIGN.md §206): o CONTADOR mostra os números da língua na cabeça (os pontos de n1 a n5, o anel do n0) contando
  // os passos do jogador e dizendo o número dele, UM ZERO ZERO ZERO (a base 6). Nada é exigido: é um respiro
  { sala: 's10 Fique à Vontade', mostra: [...m('figura', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5')], exige: [] },
  // a GEMA do ábaco (opcional, DESIGN.md §223): ele lê o ábaco em voz alta, algarismo por algarismo (o EFEITO: o número que se pôs, na cabeça
  // dele); para fazê-lo contar até 1000 é preciso ler o UM, o ZERO e o CINCO (cap. 1) e a base 6 que ele mesmo ensina
  { sala: 's10 · a gema do ábaco (opcional)', mostra: [...m('efeito', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5')], exige: ['n0', 'n1', 'n5'] },
  // a GEMA DA VOLTA na Biblioteca (depois do Eco, pelo atalho da s10; §223): a cruz de MAIS furada na mesa e as covas de MENOS no chão (as figuras
  // da Sala de Aula, cap. 1); casar a luz com as covas não pede ler a palavra
  { sala: 'A Biblioteca · a mesa de luz (a volta, opcional)', mostra: [...m('figura', 'mais', 'menos')], exige: [] },
  // s11 Pendurada (DESIGN.md §205): o painel da cabine tem ZERO, UM, DOIS e TRÊS, talhados em cima das teclas; apertar mostra o que o número
  // quer dizer (o EFEITO: tantas pedras GRANDE caem no cesto do contrapeso, à vista). A solução exige ler ZERO e UM (o cesto vazio deixa a cabine
  // descer; UM a sobe); os números são do cap. 1
  { sala: 's11 Pendurada', mostra: [...m('efeito', 'n0', 'n1', 'n2', 'n3'), ...m('rotulo', 'n0', 'n1', 'n2', 'n3')], exige: ['n0', 'n1'] },
  // s12 Cinzas (DESIGN.md §212): sala de luz e de ordem, sem palavra exigida (a resposta é o que a Casa VIU a condenada acender, lido da ronda
  // dela). A porta diz «EU VER» só à luz (não é exigida: o que ensina a regra são os riscos que a Casa põe na porta). O dado diz «eu ver voce
  // acender conf» (a 1ª mentira dele; HISTORIA.md F3): só palavras já ensinadas. Depois dela, a pergunta do dado sobre MENTIR (q17, story/quiz.ts;
  // o verbo do cap. 1, com os achados nos Banhos Secos e no Arquivo Alto; o conceito MENTIRA continua sem achado)
  { sala: 's12 Cinzas', mostra: [...m('frase', 'eu', 'ver'), ...m('fala', 'eu', 'ver', 'voce', 'acender', 'conf')], exige: [] },
  // s13 No Fundo (DESIGN.md §213): os ecos leem os PONTOS do que se escreve e respondem quantas pedras há nos nichos desses pontos (UM a CINCO, MAIS
  // a partir de seis); as tampas pedem os números. A demonstração: EU (o ponto de baixo, no meio) volta DOIS, as duas pedras que se veem no nicho
  // aberto. As perguntas do caminho curto (verify_c3_nofundo.mjs) usam UM, DOIS, QUATRO, ALGUÉM, ANTES, DEPOIS, EU, PLACA e a decisiva, PENA (ou
  // DIZER): o jogador as escolhe pelo desenho dos pontos, no caderno
  { sala: 's13 No Fundo', mostra: [...m('demo', 'n2')], exige: ['n1', 'n2', 'n3', 'n4', 'n5', 'mais', 'alguem', 'antes', 'depois', 'eu', 'placa', 'pena', 'dizer'] },
  // s15 Sozinha (DESIGN.md §216): o console tem três teclas, MAIS, MENOS e ABRIR (do cap. 1), talhadas em cima de cada uma; apertar mostra o que
  // querem dizer (o EFEITO: MAIS e MENOS giram para um lado e para o outro tudo o que está em pé; ABRIR pede o céu, e a Casa recusa ou abre). A
  // solução exige ler as três
  { sala: 's15 Sozinha', mostra: [...m('efeito', 'mais', 'menos', 'abrir'), ...m('rotulo', 'mais', 'menos', 'abrir')], exige: ['mais', 'menos', 'abrir'] },
  // s16 Encharcada (DESIGN.md §215): IGUAL na verga de cada comporta, que só aparece à luz do braseiro dela, e a Casa a cumpre (o EFEITO: as duas
  // bacias ficam iguais); MENOS na pedra da tampa do ralo (o rótulo; pesar nela tira a água de C). Nenhuma é exigida: o que se vê fazer ensina.
  // O SEGREDO: LANÇAR (léxico: cap. 3, IR + DADO), talhado na boca do pocinho, acende quando o eco do Contável lança o dado na água (a demonstração;
  // HISTORIA.md G4, a 1ª das três)
  { sala: 's16 Encharcada', mostra: [...m('efeito', 'igual'), ...m('frase', 'igual'), ...m('rotulo', 'menos'), ...m('demo', 'lancar')], exige: [] },
  // s17 Todos Contra Mim (DESIGN.md §217): a frase da porta «TODOS VER VOCÊ ACENDER BRASEIRO ▢» é EXIGIDA (ela diz o que a Casa pede: as sete VIRAM o
  // braseiro nomeado pegar fogo), e o nome a giz é um dos números talhados nos marcos dos braseiros (DOIS, QUATRO, CINCO: rótulos). Depois do aceite,
  // no altar, os ACHADOS (não exigidos): a linha 3 a giz, o EM VEZ DE no fundo do nicho (a face nova, o efeito do altar) e os pares CONFIRMADO ·
  // VERDADE e BOATO · MENTIRA (a moldura ⊓ em volta da marca: MENTIRA se deduz do par; HISTORIA.md F3)
  { sala: 's17 Todos Contra Mim', mostra: [...m('frase', 'todos', 'ver', 'voce', 'acender', 'brasa'), ...m('rotulo', 'n2', 'n4', 'n5'), ...m('frase', 'voce', 'acender', 'denovo', 'boato'), ...m('efeito', 'trocar'), ...m('deducao', 'mentira'), ...m('frase', 'conf', 'verdade', 'boato')], exige: ['todos', 'ver', 'voce', 'acender', 'brasa', 'n2', 'n4', 'n5'] },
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
  if (imprime) console.log(`${faltas.length ? '✗' : '✓'} ${s.sala}${s.exige.length ? ` — exige: ${s.exige.join(', ')}` : ' — não exige palavra'}${faltas.length ? `\n     FALTA ENSINAR: ${faltas.join('; ')}` : ''}`);
  if (faltas.length && imprime) ok = false;
  for (const x of s.mostra) vistos.set(x.w, [...(vistos.get(x.w) || []), { sala: s.sala, canal: x.canal }]);
};
CAP1.forEach((s) => passa(s, false));
passa(FIM_CAP1, false);
CAP2.forEach((s) => passa(s, false));
console.log(`(os capítulos 1 e 2 lidos dos verificadores deles: ${CAP1.length} e ${CAP2.length} salas)`);
CAP3.forEach((s) => passa(s, true));
// a frase da s2 só usa palavras já ensinadas por canal forte (ela não é exigida, mas quem a lê tem de poder lê-la)
for (const w of ['acender', 'denovo']) {
  const f = (vistos.get(w) || []).find((x) => FORTES.has(x.canal) && !x.sala.startsWith('s1 Vertigem') && !x.sala.startsWith('s2 Temos'));
  console.log(`${f ? '✓' : '✗'} ${w.toUpperCase()} (a frase da porta da s2) já ensinada por canal forte: ${f ? `${f.sala} (${f.canal})` : 'não'}`);
  if (!f) ok = false;
}
console.log(ok ? '\nOK: as salas do capítulo 3 no jogo não exigem palavra nova (a s4 exige os números do cap. 1); a frase da s2 usa só palavras já ensinadas; VER tem o achado na s3.' : '\nFALHOU');
process.exit(ok ? 0 : 1);
