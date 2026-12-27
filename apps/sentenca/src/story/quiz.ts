import { diary, diaryStore } from './diary';
import { slotKey } from './save';
import { createStore } from './store';
import { T, tx, type Tx } from '../i18n';

// AS PERGUNTAS DO DADO (DESIGN.md §42): de tempos em tempos, num momento calmo, o dado treme, vem ao centro da tela, mostra um glifo e
// pergunta «VOCÊ SABER ?». O jogador escolhe entre 4 significados e "não sei". É o único lugar do jogo onde alguém diz se ele acertou
// (o diário continua sem corrigir: a escolha entra na página do glifo, certa ou errada, do mesmo jeito).
const KEY = slotKey('quiz');

// Onde a pergunta acontece: no CORREDOR depois da sala (`after`) ou na CHEGADA a uma área livre (`arrive`: a sala diz o ponto com `Room.calm`).
export interface QuizDef {
  id: string;
  word: string; // o glifo perguntado
  right: string;
  wrong: [string, string, string];
  // nome da sala (sem o número) e o momento; `null` = a sala dessa pergunta ainda não existe no jogo
  when: { room: string; at: 'after' | 'arrive' } | null;
}

// As 10 perguntas do capítulo 1 (PUZZLES_PROPOSTAS.md §2e). As opções erradas são palavras da mesma época ou da mesma família de glifo.
export const QUIZ: QuizDef[] = [
  { id: 'q1', word: 'acender', right: 'acender', wrong: ['braseiro', 'fogo', 'dois'], when: { room: 'A Lousa', at: 'after' } },
  { id: 'q2', word: 'n4', right: 'quatro', wrong: ['três', 'cinco', 'seis'], when: { room: 'Os Nichos e a Cisterna', at: 'arrive' } },
  { id: 'q3', word: 'antes', right: 'antes', wrong: ['depois', 'agora', 'ordem'], when: { room: 'A Casa Escreve', at: 'after' } },
  { id: 'q4', word: 'conf', right: 'confirmado', wrong: ['boato', 'pergunta', 'fim'], when: { room: 'Os Banhos Secos', at: 'arrive' } },
  // a 5ª, no corredor depois do Pano (o plano antigo era a chegada à Biblioteca; ficou aqui)
  { id: 'q5', word: 'boato', right: 'boato', wrong: ['mentira', 'confirmado', 'pano'], when: { room: 'O Pano', at: 'after' } },
  { id: 'q6', word: 'depois', right: 'depois', wrong: ['antes', 'longe', 'agora'], when: { room: 'A Balança', at: 'after' } },
  { id: 'q7', word: 'pequeno', right: 'pequeno', wrong: ['um', 'grande', 'meio'], when: { room: 'A Ponte de Madeira', at: 'after' } },
  // a 8ª é no corredor depois da Ponte de Frases (a que ensina VERDADE)
  { id: 'q8', word: 'verdade', right: 'verdade', wrong: ['mentira', 'dúvida', 'boato'], when: { room: 'A Ponte de Frases', at: 'after' } },
  // a 9ª na chegada ao pé da Escadaria (R4; a saída dela dá direto na passarela da Biblioteca, sem corredor), com IGUAL já visto na Balança e
  // na Lei Pequena; a 10ª no corredor depois da Memória da Casa,
  // antes do Tribunal (pedido do Pedro: as duas estavam prontas e nenhuma sala as chamava)
  { id: 'q9', word: 'igual', right: 'igual', wrong: ['dois', 'lei', 'mais'], when: { room: 'A Escadaria', at: 'arrive' } },
  { id: 'q10', word: 'todos', right: 'todos', wrong: ['nove', 'muitos', 'nenhum'], when: { room: 'A Memória da Casa', at: 'after' } },
  // CAPÍTULO 2 (docs/cap2/textos.md §6; só com ?cap2=1, porque a sala só existe lá): a 11ª firma o EU da cena do giz, no corredor depois do
  // Arquivo Alto (depois, CRIME, PENA e ESPERAR, cada uma no corredor da sala dela)
  { id: 'q11', word: 'eu', right: 'eu', wrong: ['você', 'nós', 'alguém'], when: { room: 'O Arquivo Alto', at: 'after' } },
  // a 12ª, CRIME, no corredor depois da Lacuna: «mentira» é a armadilha justa (a tábua mais velha do Arquivo diz CRIME IGUAL MENTIR)
  { id: 'q12', word: 'crime', right: 'crime', wrong: ['mentira', 'pena', 'nome'], when: { room: 'A Lacuna', at: 'after' } },
  // a 13ª, PENA, no corredor depois do Móbile: «peso» é o erro dela (a anotação «o que pesa?»)
  { id: 'q13', word: 'pena', right: 'pena', wrong: ['peso', 'crime', 'pedra'], when: { room: 'O Móbile', at: 'after' } },
  // FAZER, no corredor depois da Lousa de Giz (narrador, 19/12, docs/PENSAMENTOS_CAP1-3.md §4): o achado é o relevo do alto do elevador (s9);
  // até aqui ele já viu a Casa fazer o que o giz diz (a Lacuna). «dizer» é o glifo vizinho (um traço de diferença) e a outra metade do lema;
  // «acender» é o que os dois vultos do relevo fazem; «escrever» é o outro verbo da mão (o giz). (q18 a q26 estão reservadas: caps. 3 a 6)
  { id: 'q27', word: 'fazer', right: 'fazer', wrong: ['dizer', 'acender', 'escrever'], when: { room: 'A Lousa de Giz', at: 'after' } },
  // a 14ª, ESPERAR, no corredor depois do Fio Pesado (achado: a cena do giz, «EU ESPERAR VOCÊ»; o dado murmura «EU ESPERAR» desde o cap. 1).
  // «ficar» é a metade do composto (FICAR + DEPOIS); «ver» lê «EU ESPERAR VOCÊ» como «eu ver você»; «pousar» é o outro murmúrio do dado parado
  // («EU QUERER POUSAR»), no lugar de «voltar», que nenhuma cena deixava confundir com ESPERAR (DESIGN.md §181)
  { id: 'q14', word: 'esperar', right: 'esperar', wrong: ['ficar', 'ver', 'pousar'], when: { room: 'O Fio Pesado', at: 'after' } },
  // CAPÍTULO 3 (docs/cap3/planta.md §7; só com ?cap3=1, porque a sala só existe lá): a 15ª, VER, no corredor depois de «Sem Resposta», a sala do
  // achado (o glifo nos bancos das testemunhas, que olham ao longo da linha e batem o que viram; DESIGN.md §195). «ler» é o vizinho do glifo e da
  // ação (olhar a parede); «saber» é o que a testemunha teria; «esperar», o que ela parece fazer sentada
  { id: 'q15', word: 'ver', right: 'ver', wrong: ['ler', 'saber', 'esperar'], when: { room: 'Sem Resposta', at: 'after' } },
  // a 16ª, ALGUÉM, no corredor depois de «Do Lado de Lá», a sala do achado (os dois bancos perto da entrada: ALGUÉM, com um eco sentado, e NINGUÉM,
  // vazio; e as frases das testemunhas; DESIGN.md §201). «ninguém» é o mesmo glifo com o ZERO; «você» é o vizinho de moldura (a mesma ⊔, o ponto no
  // meio); «quem» é ALGUÉM com a PERGUNTA
  { id: 'q16', word: 'alguem', right: 'alguém', wrong: ['ninguém', 'você', 'quem'], when: { room: 'Do Lado de Lá', at: 'after' } },
  // a 17ª, MENTIR, no corredor depois de «Cinzas», logo depois da 1ª mentira do dado («EU VER VOCÊ ACENDER CONFIRMADO»; HISTORIA.md F3; DESIGN.md
  // §212). O verbo, não o conceito MENTIRA (que ainda não aparece em lugar nenhum): MENTIR já tem dois achados (a estela dos Banhos Secos,
  // «CONTÁVEIS MENTIR BOATO», com a figura do cochicho; a tábua mais velha do Arquivo Alto, «CRIME IGUAL MENTIR CONFIRMADO»). «dizer» e «boato» são
  // as duas metades do composto (DIZER + BOATO); «ver» é o que o dado disse que fez
  { id: 'q17', word: 'mentir', right: 'mentir', wrong: ['dizer', 'boato', 'ver'], when: { room: 'Cinzas', at: 'after' } },
  // CAPÍTULO 4 (só com ?cap4=1: a sala só existe lá): a 19ª, MENTIRA (o conceito), no corredor de 4 m entre a s1 «Pedra Solta» e a s2 «A Obra
  // Parada» (docs/cap4/planta.md §7). O achado é a parede do altar da Troca (cap. 3, s17): «CONFIRMADO VERDADE» em cima de «BOATO MENTIRA». As erradas
  // são a família da moldura ⊓ (narrador, 20/12, definitivas; docs/cap4/textos.md §4): «boato» é a marca que o glifo repete dentro da moldura (o par
  // da parede); «verdade», o vizinho de cima na mesma parede; «dúvida», o outro conceito feito de marca (a PERGUNTA dentro da ⊓). «mentir», o verbo
  // da q17, fica de fora: em inglês as duas seriam «lie» (o MEAN abaixo)
  { id: 'q19', word: 'mentira', right: 'mentira', wrong: ['boato', 'verdade', 'dúvida'], when: { room: 'Pedra Solta', at: 'after' } },
  // a 20ª, EM VEZ DE (a face da Troca), no corredor entre a s3 «Colunas Deitadas» e a s4 «A Nave» (docs/cap4/planta.md §7; DESIGN.md §243), depois da
  // 1ª sala em que a Troca mexe em palavras. As opções do roteiro (docs/ROTEIRO_CENAS_4-7.md), DEFINITIVAS (narrador, 20/12; docs/cap4/textos.md §8):
  // «igual» e «de novo» são as faces de antes (o glifo de cada uma no dado: «qual face é esta?»); «depois» é a ligação de ordem, o erro de quem viu
  // palavras mudando de lugar numa fila e leu sequência em vez de substituição (e faz par com a q22, onde «em vez de» é a errada). «acender» ficou
  // de fora (a q1: fácil de descartar); «trocar»/«swap» também (é o id do glifo: a armadilha seria injusta)
  { id: 'q20', word: 'trocar', right: 'em vez de', wrong: ['igual', 'de novo', 'depois'], when: { room: 'Colunas Deitadas', at: 'after' } },
  // a 21ª, ESCOLHER, no corredor entre a s6 «Por Cima das Casas» (o achado: a tábua verdadeira em cima de quem escolhe) e a s7 (docs/cap4/planta.md
  // §7; DESIGN.md §250). As opções do roteiro (docs/ROTEIRO_CENAS_4-7.md), DEFINITIVAS (narrador, 21/12; docs/cap4/textos.md §12): «pegar» é a metade
  // do glifo e o que o eco se vê fazendo (a armadilha forte); «trocar», a outra metade, o verbo da face; «dar», o contrário de pegar (ele ergue a pedra
  // e a devolve). «ver» ficou de fora (o glifo já é lido desde o cap. 3: fácil de descartar). Enquanto a s7 não existe, a porta da s6 não dá em corredor: ela vem como a
  // pergunta devida, com a sala resolvida e o jogador calmo
  { id: 'q21', word: 'escolher', right: 'escolher', wrong: ['pegar', 'trocar', 'dar'], when: { room: 'Por Cima das Casas', at: 'after' } },
  // a 28ª, NOME, entre a cidade (s10) e a s11 «Portas Iguais» (narrador, 22/12; docs/cap4/textos.md §18): a s11 a pede na verga e a giz, e o ensino forte
  // dela mora no Museu dos Nomes, que é opcional. «palavra» é o erro de quem viu a palavra embaixo de cada peça; «quem» e «coisa», o que ela aponta
  { id: 'q28', word: 'nome', right: 'nome', wrong: ['palavra', 'quem', 'coisa'], when: { room: 'Os Que Ficaram', at: 'after' } },
  // CAPÍTULO 5 (só com ?cap5=1: a sala só existe lá): a 22ª, ENTÃO (a face do Deslizar), no corredor entre a s3 «Frio nos Pés» e a s4 «A Beira»
  // (docs/cap5/planta.md §7; narrador, 23/12, docs/cap5/textos.md §4). O id estava reservado (docs/ROTEIRO_CENAS_4-7.md §5). «depois» é a armadilha
  // forte, e justa: DEPOIS tem glifo próprio (a q6); «e» é o que lê quem viu as peças acenderem e não a ordem (está na frase da s2); «em vez de», a face
  // de antes. «antes», a do roteiro, saiu: quem viu a luz correr uma vez a descarta. «seguir» fica de fora (é o id e a outra leitura do glifo)
  { id: 'q22', word: 'seguir', right: 'então', wrong: ['depois', 'e', 'em vez de'], when: { room: 'Frio nos Pés', at: 'after' } }, // i18n-ok (chaves)
  // IR (cap. 5, s7), no corredor 7→8 (narrador, docs/cap5/textos.md §10.1): os quatro glifos são a mesma seta virada para um lado cada um
  { id: 'q23', word: 'ir', right: 'ir', wrong: ['vir', 'voltar', 'então'], when: { room: 'Boca Seca', at: 'after' } }, // i18n-ok (chaves)
  { id: 'q24', word: 'lembrar', right: 'lembrar', wrong: ['ver', 'saber', 'esquecer'], when: { room: 'Bem Encerado', at: 'after' } }, // i18n-ok (chaves)
  // CAPÍTULO 6 (só com ?cap6=1): NÃO (a face do Atravessar), no corredor 3→4, depois da sala em que o NÃO está dentro das palavras. As erradas são as três compostas
  // com ele (docs/ROTEIRO_CENAS_4-7.md), DEFINITIVAS (narrador, 24/12; docs/cap6/textos.md §7.4): «sem» e «fora» são as palavras de onde ele acabou de tirar o NÃO; «nunca»,
  // a que se confunde com ele só pelo sentido. «atravessar» fica de fora: é a outra leitura do glifo
  { id: 'q25', word: 'atravessar', right: 'não', wrong: ['nunca', 'sem', 'fora'], when: { room: 'Boca Fechada', at: 'after' } }, // i18n-ok (chaves)
  // VIDA (cap. 6, s5), no corredor 5→6 (narrador, 24/12; docs/cap6/textos.md §8.1): o achado é o mural da mesma pessoa em três idades. «tempo» e «dia» são o que lê quem viu
  // as idades passarem e não a pessoa; «morte», o fim da mesma fila. «viver» fica de fora: é o verbo feito com ela, e seria injusto
  { id: 'q26', word: 'vida', right: 'vida', wrong: ['morte', 'tempo', 'dia'], when: { room: 'Retrato', at: 'after' } }, // i18n-ok (chaves)
];

export const IDK = 'não sei'; // i18n-ok (chave; a tela mostra MEAN[IDK])
// o que o jogador LÊ em cada opção (a chave continua a palavra em português; os três idiomas: src/i18n.ts)
const MEAN: Record<string, Tx> = {
  [IDK]: T('não sei', "I don't know", 'no sé'),
  acender: T('acender', 'ignite', 'encender'), // ("ignite": a mesma palavra da anotação dela, herpages.ts)
  braseiro: T('braseiro', 'brazier', 'brasero'),
  fogo: T('fogo', 'fire', 'fuego'),
  um: T('um', 'one', 'uno'),
  dois: T('dois', 'two', 'dos'),
  'três': T('três', 'three', 'tres'),
  quatro: T('quatro', 'four', 'cuatro'),
  cinco: T('cinco', 'five', 'cinco'),
  seis: T('seis', 'six', 'seis'),
  nove: T('nove', 'nine', 'nueve'),
  antes: T('antes', 'before', 'antes'),
  depois: T('depois', 'after', 'después'),
  agora: T('agora', 'now', 'ahora'),
  ordem: T('ordem', 'order', 'orden'),
  confirmado: T('confirmado', 'confirmed', 'confirmado'),
  boato: T('boato', 'rumor', 'rumor'),
  pergunta: T('pergunta', 'question', 'pregunta'),
  fim: T('fim', 'end', 'fin'),
  // (o substantivo e o verbo: em pt e es são palavras diferentes; em inglês os dois eram «lie», e a armadilha da q12 (CRIME, com MENTIR na tábua)
  // virava a resposta certa da q17. «falsehood», como no léxico; revisão de continuidade, 15/12)
  mentira: T('mentira', 'falsehood', 'mentira'),
  'em vez de': T('em vez de', 'instead of', 'en vez de'), // (q20, a face da Troca)
  'de novo': T('de novo', 'again', 'otra vez'), // (q20: a face do Eco)
  'então': T('então', 'then', 'entonces'), // (q22, a face do Deslizar)
  lembrar: T('lembrar', 'remember', 'recordar'), // (q24)
  esquecer: T('esquecer', 'forget', 'olvidar'),
  ir: T('ir', 'go', 'ir'), // (q23)
  vir: T('vir', 'come', 'venir'),
  voltar: T('voltar', 'return', 'volver'),
  'não': T('não', 'not', 'no'), // (q25, a face do Atravessar)
  nunca: T('nunca', 'never', 'nunca'),
  sem: T('sem', 'without', 'sin'),
  fora: T('fora', 'outside', 'fuera'),
  vida: T('vida', 'life', 'vida'), // (q26)
  morte: T('morte', 'death', 'muerte'),
  tempo: T('tempo', 'time', 'tiempo'),
  dia: T('dia', 'day', 'día'),
  e: T('e', 'and', 'y'), // (q22: a ligação)
  mentir: T('mentir', 'lie', 'mentir'), // (o verbo; nunca aparece junto da «mentira» nas opções)
  dizer: T('dizer', 'say', 'decir'),
  fazer: T('fazer', 'do', 'hacer'), // («do», não «make»: o sentido do lema)
  escrever: T('escrever', 'write', 'escribir'),
  pano: T('pano', 'cloth', 'paño'),
  longe: T('longe', 'far', 'lejos'),
  pequeno: T('pequeno', 'small', 'pequeño'),
  grande: T('grande', 'big', 'grande'),
  meio: T('meio', 'half', 'medio'),
  verdade: T('verdade', 'truth', 'verdad'),
  'dúvida': T('dúvida', 'doubt', 'duda'),
  igual: T('igual', 'equal', 'igual'),
  lei: T('lei', 'law', 'ley'),
  mais: T('mais', 'more', 'más'),
  todos: T('todos', 'all', 'todos'),
  muitos: T('muitos', 'many', 'muchos'),
  nenhum: T('nenhum', 'none', 'ninguno'),
  eu: T('eu', 'I', 'yo'),
  'você': T('você', 'you', 'tú'),
  'nós': T('nós', 'we', 'nosotros'),
  'alguém': T('alguém', 'someone', 'alguien'),
  'ninguém': T('ninguém', 'no one', 'nadie'),
  quem: T('quem', 'who', 'quién'),
  crime: T('crime', 'crime', 'crimen'),
  pena: T('pena', 'penalty', 'pena'),
  nome: T('nome', 'name', 'nombre'),
  palavra: T('palavra', 'word', 'palabra'),
  coisa: T('coisa', 'thing', 'cosa'),
  peso: T('peso', 'weight', 'peso'),
  pedra: T('pedra', 'stone', 'piedra'),
  esperar: T('esperar', 'wait', 'esperar'),
  ficar: T('ficar', 'stay', 'quedarse'),
  ver: T('ver', 'see', 'ver'),
  ler: T('ler', 'read', 'leer'),
  saber: T('saber', 'know', 'saber'),
  pousar: T('pousar', 'land', 'posarse'), // (o pássaro que pousa; en «land», como no léxico)
  escolher: T('escolher', 'choose', 'elegir'), // (q21; docs/ROTEIRO_CENAS_4-7.md)
  pegar: T('pegar', 'take', 'tomar'),
  trocar: T('trocar', 'swap', 'cambiar'),
  dar: T('dar', 'give', 'dar'),
};
export const optLabel = (k: string) => tx(MEAN[k] ?? k);
const MAX_TRIES = 3; // depois disso o dado desiste da pergunta

interface Rec {
  tries: number; // quantas vezes já foi perguntada
  ok: boolean; // acertou
  wait: boolean; // errou ou "não sei": espera o jogador LER a palavra de novo em outro lugar
  room?: string; // a sala onde foi perguntada pela última vez: a pergunta que volta nunca volta na MESMA sala (pedido do Pedro, DESIGN.md §119)
}
type Saved = Record<string, Rec>;

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Saved;
  } catch {
    /* sem armazenamento: começa vazio */
  }
  return {};
}
let saved = load();
let persist = true;
const save = () => {
  if (!persist) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    /* ok */
  }
};
const rec = (id: string): Rec => saved[id] ?? { tries: 0, ok: false, wait: false };

// A pergunta em cena. `phase`: 'glyph' = o glifo sendo escrito; 'ask' = as 5 opções na tela; 'done' = respondida (o dado reage).
export interface QuizLive {
  def: QuizDef;
  options: string[]; // as 4 embaralhadas + "não sei" por último
  phase: 'glyph' | 'ask' | 'done';
  picked: number; // -1 = ainda não
  result: 'ok' | 'bad' | 'idk' | null;
}
export const quizStore = createStore<QuizLive | null>(null);
let here: string | undefined; // a sala da pergunta em cena

const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export const quiz = {
  active: () => quizStore.get() !== null,
  // Qual pergunta cabe AGORA? `room` = nome da sala sem o número; `at` = onde o jogador está nela.
  // 1º a pergunta própria do lugar (se ainda não foi feita); senão, uma antiga que voltou (o jogador releu a palavra em outro lugar).
  // `passed(sala)`: o jogador já passou daquela sala? (bug do Pedro, DESIGN.md §118) cada pergunta tem o SEU lugar, mas só sai num momento calmo;
  // quem passava pelo corredor com o dado ainda falando, ou com o dado jogado longe, perdia a pergunta para sempre. Agora a perdida vem no
  // próximo lugar calmo de pergunta (um corredor de saída ou a chegada a uma área livre).
  // `at` = 'free' (Pedro, 30/11: toda pergunta tem de chegar, e logo): fora dos lugares marcados, numa sala já resolvida com o jogador calmo; só
  // as perguntas devidas (de salas já passadas, inclusive a resolvida em que ele está) e as que voltam
  due(room: string, at: 'after' | 'arrive' | 'free', passed?: (room: string) => boolean): QuizDef | null {
    const seen = diaryStore.get().seen;
    for (const q of QUIZ) {
      if (!q.when || q.when.room !== room || q.when.at !== at) continue;
      const r = rec(q.id);
      if (r.tries === 0 && seen[q.word]) return q;
    }
    if (passed)
      for (const q of QUIZ) {
        if (!q.when || (q.when.room === room && at !== 'free')) continue;
        if (rec(q.id).tries === 0 && seen[q.word] && passed(q.when.room)) return q;
      }
    // (a que volta: o jogador errou ou disse "não sei" e depois releu a palavra; nunca no mesmo lugar onde acabou de ser perguntada, senão
    // uma palavra lida no fim do corredor fazia o dado repetir a pergunta ali mesmo, 20 s depois)
    for (const q of QUIZ) {
      const r = rec(q.id);
      if (r.tries > 0 && !r.ok && !r.wait && r.tries < MAX_TRIES && r.room !== room && seen[q.word]) return q;
    }
    return null;
  },
  // o jogador LEU uma inscrição com esta palavra: as perguntas pendentes dela podem voltar
  wordRead(word: string) {
    let changed = false;
    for (const q of QUIZ) {
      const r = saved[q.id];
      if (q.word === word && r && r.wait && !r.ok && r.tries < MAX_TRIES) {
        r.wait = false;
        changed = true;
      }
    }
    if (changed) save();
  },
  start(def: QuizDef, room?: string) {
    here = room;
    quizStore.set({ def, options: [...shuffle([def.right, ...def.wrong]), IDK], phase: 'glyph', picked: -1, result: null });
  },
  ask() {
    quizStore.set((s) => (s && s.phase === 'glyph' ? { ...s, phase: 'ask' } : s));
  },
  // a escolha do jogador: vai para o diário (na página do glifo, ABAIXO do que ele já escreveu; "não sei" não escreve nada)
  answer(i: number) {
    const s = quizStore.get();
    if (!s || s.phase !== 'ask' || i < 0 || i >= s.options.length) return;
    const label = s.options[i];
    const result = label === IDK ? 'idk' : label === s.def.right ? 'ok' : 'bad';
    const r = rec(s.def.id);
    saved = { ...saved, [s.def.id]: { tries: r.tries + 1, ok: result === 'ok', wait: result !== 'ok', room: here } };
    save();
    if (result !== 'idk') {
      const old = diaryStore.get().notes[s.def.word] ?? '';
      const said = optLabel(label); // (a anotação vai no idioma de quem jogou)
      const has = old.split('\n').some((l) => l.trim() === said);
      if (!has) diary.setNote(s.def.word, old.trim() ? `${old.replace(/\s+$/, '')}\n${said}` : said);
    }
    quizStore.set({ ...s, phase: 'done', picked: i, result });
  },
  end() {
    quizStore.set(null);
  },
  // o dado pediu para APONTAR uma coisa numa área livre (scene/pointask.ts): já foi respondido?
  flag: (id: string) => !!saved[`pt:${id}`]?.ok,
  // cada pergunta: acertou? em quantas vezes? (story/conquistas.ts)
  notas: () => QUIZ.map((q) => ({ ok: rec(q.id).ok, vezes: rec(q.id).tries })),
  setFlag(id: string) {
    saved = { ...saved, [`pt:${id}`]: { tries: 1, ok: true, wait: false } };
    save();
  },
  noSave() {
    persist = false;
  },
  // testes
  debug: () => ({ saved, live: quizStore.get() }),
};
