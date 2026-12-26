// OS TEXTOS DO CAPÍTULO 6 (narrador; HISTORIA.md F6; docs/cap6/textos.md)
import { T, type Tx } from '../i18n';

// s4, «A Mais Nova» («Quarto de Hóspedes» na tela), diante da tábua dela
export const C6_DELA: Tx = T('A dela tem a marca.', 'Hers has the mark.', 'La de ella tiene la marca.');

// s5, «Natureza-Morta» (chave «Retrato»; docs/cap6/textos.md §8.1)
export const C6_RETRATO = {
  legenda: T('Seco como papel.', 'Dry as paper.', 'Seco como papel.'),
  mural: ['vida'], // o achado: o glifo ao lado da mesma pessoa em três idades (os glifos não se traduzem na tela)
  riscam: [['eu', 'pequeno', 'mem'], ['ele', 'grande', 'agora']], // as frases das lâminas, sem marca: riscam-se
  // depois de fechar a p45, uma vez (o marco `vida6`). Relê o `voce viver perg` do Poço sem o traduzir: quem quiser, acha a fala nas Conversas do caderno
  pergunta: T('Foi a primeira coisa que me perguntaram.', "It's the first thing I was asked.", 'Fue lo primero que me preguntaron.'),
};

// s6, «Horário de Visita» (chave «Corrente de Ar»; docs/cap6/textos.md §8.2). Nenhum pensamento. As frases que são peça do puzzle são da sala; estas são as outras lâminas
export const C6_CORRENTE = {
  legenda: T('Passos que não são meus.', 'Footsteps, not mine.', 'Pasos que no son míos.'),
  riscam: [['alguem', 'vir', 'alguem', 'ir'], ['eu', 'esperar', 'ele'], ['ninguem', 'ver', 'eu'], ['tempo', 'ir', 'eu', 'esperar'], ['eu', 'lembrar', 'mesa']], // (a última é a da comprida)
  ficam: [['todos', 'ir', 'conf']], // (com a marca: o dado quica)
};

// s7, «Letra Miúda» (docs/cap6/textos.md §9). Nenhum pensamento. As LEIS são da sala (as cinco: §9.3); estas são as lâminas que só conversam, e por isso começam por alguém, não pelo verbo
export const C6_LEIS = {
  legenda: T('Muita conversa.', 'A lot of talk.', 'Mucha charla.'),
  riscam: [['dado', 'mentir', 'boato'], ['todos', 'dizer', 'ninguem', 'fazer'], ['eu', 'fazer', 'ele', 'mentir']],
  ficam: [['dizer', 'igual', 'fazer', 'conf']], // (com a marca: o dado quica)
};

// s8, «Roupa no Varal» (chave «Lá no Fundo»; a cena inteira: docs/cap6/textos.md §10)
export const C6_VARAL = {
  legenda: T('Parecem lençóis. É pedra.', "They look like sheets. It's stone.", 'Parecen sábanas. Son piedra.'),
  riscam: [['eu', 'lembrar', 'nome'], ['escuro', 'pegar', 'pequeno', 'boato'], ['eu', 'ir', 'depois']],
  ficam: [['n1', 'mais', 'n1', 'igual', 'n2', 'conf']],
  // o Contador: a cabeça dele, pela única vez, é palavra (ESCRIVÃO são dois glifos, um depois do outro). A frase fica a giz na lâmina, ao lado dele
  cabeca: ['eu', 'escrivao', 'mem'],
  dedos: ['n1', 'n2', 'n3', 'n4', 'n5'], // no cinco, a mão no próprio peito
  aponta: ['n1', 'n0'], // a mão se fecha, e o braço vai para o fundo
  // ela
  escreve: ['eu', 'escrever'], // as fileiras, sempre a mesma
  desvia: ['voce', 'ler'], // a ESCRIVÃO e a QUEM (as mesmas de C5_SOFA)
  esquece: ['eu', 'esquecer'], // a LEMBRAR, sem hesitar
  devolve: ['voce', 'viver', 'perg'], // a `voce viver perg`: a mesma pergunta, de volta. (a NOME, nada: a mão fica no ar)
  // os pensamentos
  numero: T('Isso não é número.', "That's not a number.", 'Eso no es un número.'),
  fundo: T('Continua escrevendo, lá no fundo.', 'Still writing, back there.', 'Sigue escribiendo, allá al fondo.'),
  ponto: T('Desta vez, só um ponto.', 'Only a dot, this time.', 'Esta vez, solo un punto.'),
  soPonto: T('Só um ponto.', 'Just a dot.', 'Solo un punto.'), // (no lugar de `ponto`, para quem não tem o marco `sofa5faltou`)
};

// s14, «Depois de Você» (chave «Passo Curto»; a cena inteira: docs/cap6/textos.md §16). (A s13, «Deu Branco», não tem texto nenhum além da folha p46, e a legenda dela é vazia: §15)
export const C6_LIMIAR = {
  legenda: T('Tudo liso até a porta.', 'Smooth all the way to the door.', 'Todo liso hasta la puerta.'),
  pensa: T('Somos da mesma altura.', "We're the same height.", 'Somos de la misma altura.'), // uma vez no jogo (o marco `limiar6viu`), antes de a mão se erguer
  fala: ['voce', 'escolher', 'perg'], // no balão, de frente, como toda fala dela para ele. É O LIMITE: nada além, e nenhuma resposta a nada que se escreva a giz ali
};

// s15, «Fim da Linha» (chave «Vinte Passos»; docs/cap6/textos.md §17; o puzzle: docs/cap6/s15_projeto.md). AS FRASES DA SALA MORAM SÓ AQUI: o bloco SALA dela copia estas.
// O EM VEZ DE vem primeiro, como na linha 4 («TROCAR ALGUÉM VOCÊ»), e nunca se troca: só as duas palavras depois dele são casas da Troca
const C6_CONF: Record<string, string[]> = {
  tempo: ['tempo', 'ir', 'conf'],
  sino: ['sino', 'dizer', 'tempo', 'conf'], // (a 2ª fileira da porta)
  pesos: ['n2', 'pequeno', 'igual', 'grande', 'conf'],
  todos: ['todos', 'ir', 'conf'],
  fazer: ['dizer', 'igual', 'fazer', 'conf'],
  soma: ['n1', 'mais', 'n1', 'igual', 'n2', 'conf'],
  fogo: ['fogo', 'ir', 'escuro', 'vir', 'conf'], // (a 1ª fileira da porta, quando está certa)
  depois: ['alguem', 'vir', 'depois', 'conf'],
};
export const C6_PASSOS = {
  legenda: T('Escrito até o teto.', 'Written up to the ceiling.', 'Escrito hasta el techo.'),
  porta: [['escuro', 'ir', 'fogo', 'vir'], ['sino', 'dizer', 'tempo']], // como está quando ele chega (o CONFIRMADO é da moldura)
  certa: [['fogo', 'ir', 'escuro', 'vir'], ['sino', 'dizer', 'tempo']],
  arco1: ['trocar', 'dizer', 'tempo', 'conf'],
  arco2: ['trocar', 'tempo', 'sino'],
  entaipado: ['trocar', 'tempo', 'escuro', 'conf'],
  estela: ['trocar', 'fogo', 'sino'],
  // as vinte fileiras da parede do fundo, de BAIXO para CIMA: uma frase por fileira, repetida ao longo dela. São as oito com CONFIRMADO que ele leu pelo capítulo (o dado quica).
  // As oito de baixo têm cada uma a sua vez; as duas da porta aparecem duas vezes, como as outras ou menos, e nunca juntas
  parede: ['todos', 'pesos', 'sino', 'soma', 'fogo', 'depois', 'tempo', 'fazer', 'pesos', 'fogo', 'todos', 'soma', 'sino', 'tempo', 'depois', 'fazer', 'pesos', 'soma', 'todos', 'tempo'].map((k) => C6_CONF[k]), // i18n-ok (chaves)
  // o altar: a linha 6, a giz, no tampo; o dado diz o de sempre antes de entrar, e NADA na volta
  linha: ['voce', 'atravessar', 'dizer', 'atravessar', 'boato'],
  dado: [['eu', 'dentro'], ['voce', 'esperar']],
  pensa: T('Voltou igual.', 'It came back the same.', 'Volvió igual.'), // uma vez, com o dado de novo na mão
};
