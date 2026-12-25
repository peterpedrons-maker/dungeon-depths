import { base } from './tons.js';
// AS REGRAS DA LUTA, 3 CONTRA 3 (SISTEMA.md). Só contas e estado, sem tela: dá para simular no Node (tools/simula.mjs).
export const ELEMENTOS = { // cada um vence dois e perde para dois
  fogo: { nome: 'Fogo', vence: ['folha', 'luz'] }, agua: { nome: 'Água', vence: ['fogo', 'terra'] }, folha: { nome: 'Folha', vence: ['agua', 'ceu'] },
  terra: { nome: 'Terra', vence: ['ceu', 'fogo'] }, ceu: { nome: 'Céu', vence: ['luz', 'agua'] }, luz: { nome: 'Luz', vence: ['terra', 'folha'] },
};
export const ICO_STATUS = ['vida', 'forca', 'defesa', 'rapidez', 'saber']; // o ícone de cada atributo
export const STATUS = ['Vida', 'Força', 'Defesa', 'Rapidez', 'Saber']; // Força = golpes de corpo; Saber = skills
export const ATRIB = ['vida', 'forca', 'defesa', 'rapidez', 'saber'], TREINO = [9, 3, 3, 3, 3]; // o que um treino soma: um treino por nível
export const FOLEGO_MAX = 6, NV_EVOLUI = 8, NV_MAX = 99;
// o elemento é só um empurrãozinho (decisão do Pedro): nunca faz quem é bem mais fraco ganhar de quem é mais forte
export const COMBINA = 1.1, RESISTE = 0.9, encaixe = (a, b) => (ELEMENTOS[a].vence.includes(b) ? COMBINA : ELEMENTOS[b].vence.includes(a) ? RESISTE : 1);

// alvo: um | todos (inimigos) · aliado | time (os nossos) · si. custo = fôlego; o golpe simples (custo 0) devolve 2. peso = demora até agir de novo
const g = (nome, el, poder, custo, alvo, diz, x = {}) => ({ nome, el, poder, custo, alvo, diz, peso: 1, ...x });
export const GOLPES = {
  cabecada: g('Cabeçada', 'terra', 15, 0, 'um', 'Simples.'),
  casco: g('Casco Fechado', 'terra', 0, 1, 'si', 'Chama os golpes para si e leva só metade.', { efeito: 'provoca', peso: 0.8 }),
  sopro: g('Sopro Quente', 'fogo', 25, 2, 'um', 'Fogo da garganta.'),
  atoleiro: g('Atoleiro', 'terra', 15, 3, 'todos', 'Lama nos três: atrasa a vez deles.', { efeito: 'lento' }),
  brasa: g('Brasa Viva', 'fogo', 40, 4, 'um', 'Bem quente.', { peso: 1.15 }),
  fornalha: g('Fornalha', 'fogo', 31, 5, 'todos', 'Abre o forno das costas nos três.', { peso: 1.2 }),
  arranhao: g('Arranhão', 'agua', 13, 0, 'um', 'Rápido: a vez volta antes.', { peso: 0.8 }),
  respingo: g('Respingo Gelado', 'agua', 25, 2, 'um', 'Gelo que brota do chão.'),
  passo: g('Passo de Gato', 'agua', 0, 1, 'aliado', 'Um amigo fica mais rápido por 3 vezes.', { efeito: 'agil', peso: 0.6 }),
  presa: g('Presa Gelada', 'agua', 29, 3, 'um', 'Passa por boa parte da defesa.', { corpo: 1, efeito: 'fura' }),
  chuva: g('Chuva Fria', 'agua', 21, 4, 'todos', 'Cai nos três.'),
  mare: g('Maré Alta', 'agua', 45, 5, 'um', 'Um golpe enorme que também cura quem dá.', { corpo: 1, efeito: 'suga' }),
  bicada: g('Bicada', 'fogo', 14, 0, 'um', 'Simples.'),
  leque: g('Leque de Cores', 'luz', 15, 3, 'todos', 'Luz colorida nos três.'),
  espelho: g('Espelho', 'luz', 0, 2, 'aliado', 'O próximo golpe no amigo volta pela metade.', { efeito: 'espelho', peso: 0.8 }),
  pena: g('Pena Quente', 'fogo', 30, 3, 'um', 'Certeira.'),
  roda: g('Roda de Fogo', 'fogo', 41, 4, 'um', 'Gira e queima.', { peso: 1.15 }),
  aurora: g('Aurora', 'fogo', 32, 5, 'todos', 'A cauda toda acesa nos três.', { peso: 1.2 }),
  po: g('Pó de Luz', 'luz', 12, 0, 'um', 'Simples.'),
  acalanto: g('Acalanto', 'luz', 0, 2, 'aliado', 'Cura um amigo.', { cura: 0.38 }),
  clarao: g('Clarão', 'luz', 19, 2, 'um', 'Ofusca: ele bate mais fraco por 2 vezes.', { efeito: 'fraco' }),
  lamparina: g('Lamparina', 'luz', 0, 4, 'time', 'Cura um pouco os três.', { cura: 0.24 }),
  vagalumes: g('Vaga-lumes', 'luz', 20, 4, 'todos', 'Um enxame em cima dos três.'),
  noite: g('Noite Clara', 'luz', 0, 5, 'time', 'Cura os três e deixa todos mais fortes.', { cura: 0.34, efeito: 'forte', peso: 1.1 }),
  patada: g('Patada', 'folha', 16, 0, 'um', 'Simples.'),
  casca: g('Casca Dura', 'folha', 0, 1, 'aliado', 'O próximo golpe no amigo pega pela metade.', { efeito: 'escudo', peso: 0.7 }),
  redemoinho: g('Redemoinho', 'folha', 15, 3, 'todos', 'Folhas nos três.'),
  raiz: g('Raiz', 'folha', 25, 2, 'um', 'Prende o pé: atrasa a vez dele.', { efeito: 'lento' }),
  seiva: g('Seiva', 'folha', 0, 3, 'si', 'Se cura e fica mais forte por 3 vezes.', { cura: 0.35, efeito: 'forte', peso: 0.9 }),
  abraco: g('Abraço de Urso', 'folha', 52, 5, 'um', 'O golpe mais forte do time.', { corpo: 1, peso: 1.2 }),
  marrada: g('Marrada', 'ceu', 15, 0, 'um', 'Simples.'),
  raio: g('Raio', 'ceu', 26, 2, 'um', 'Cai do céu.'),
  nevoa: g('Névoa', 'ceu', 9, 2, 'todos', 'Atrasa a vez dos três.', { efeito: 'lento' }),
  cobertor: g('Cobertor', 'ceu', 0, 3, 'time', 'O próximo golpe em cada um pega pela metade.', { efeito: 'escudo', peso: 0.9 }),
  trovoada: g('Trovoada', 'ceu', 21, 4, 'todos', 'Um raio em cada um.'),
  temporal: g('Temporal', 'ceu', 30, 6, 'todos', 'Raios nos três, e atrasa todos.', { efeito: 'lento', peso: 1.2 }),
  tapa: g('Tapa Elétrico', 'ceu', 14, 0, 'um', 'Rápido e simples.', { peso: 0.85 }),
  estalo: g('Estalo', 'ceu', 28, 2, 'um', 'A juba solta um raio.'),
  careta: g('Careta', 'ceu', 0, 1, 'si', 'Se anima: bate mais forte por 3 vezes.', { efeito: 'forte', peso: 0.7 }),
  corrente: g('Raio em Cadeia', 'ceu', 17, 3, 'todos', 'Pula de um para o outro.'),
  salto: g('Salto do Trovão', 'ceu', 42, 4, 'um', 'Cai de cima, com tudo.', { corpo: 1, peso: 1.15 }),
  tempestade: g('Coroa de Raios', 'ceu', 33, 5, 'todos', 'Todos os raios de uma vez.', { peso: 1.2 }),
  focinhada: g('Focinhada', 'agua', 14, 0, 'um', 'Simples.'),
  banho: g('Banho Morno', 'agua', 0, 2, 'aliado', 'Cura um amigo.', { cura: 0.34 }),
  poca: g('Poça', 'agua', 17, 2, 'um', 'Escorrega: atrasa a vez dele.', { efeito: 'lento' }),
  calma: g('Calmaria', 'agua', 0, 3, 'time', 'O próximo golpe em cada um pega pela metade.', { efeito: 'escudo', peso: 0.9 }),
  cascata: g('Cascata', 'agua', 20, 4, 'todos', 'Água nos três.'),
  lagoa: g('Lagoa Funda', 'agua', 0, 5, 'time', 'Cura os três e protege todos.', { cura: 0.3, efeito: 'escudo', peso: 1.1 }),
  unhada: g('Unhada', 'fogo', 15, 0, 'um', 'Simples.'),
  brasinha: g('Rabo de Brasa', 'fogo', 25, 2, 'um', 'Uma volta e pronto.'),
  fumacinha: g('Fumacinha', 'fogo', 10, 2, 'todos', 'Arde o olho: os três batem mais fraco.', { efeito: 'fraco' }),
  linguada: g('Linguada', 'terra', 26, 3, 'um', 'Passa por boa parte da defesa.', { corpo: 1, efeito: 'fura' }),
  fogueira: g('Fogueira', 'fogo', 21, 4, 'todos', 'Fogo nos três.'),
  incendio: g('Rabo de Fogueira', 'fogo', 49, 5, 'um', 'A cauda inteira acesa.', { corpo: 1, peso: 1.2 }),
  // os das segundas evoluções
  solpleno: g('Sol Pleno', 'fogo', 36, 6, 'todos', 'O vitral inteiro acende, e o calor cai nos três.', { peso: 1.2 }),
  ressaca: g('Ressaca', 'agua', 34, 6, 'todos', 'Uma onda que leva o equilíbrio embora: atrasa os três.', { efeito: 'lento', peso: 1.2 }),
  boreal: g('Aurora Boreal', 'ceu', 37, 6, 'todos', 'Raios e fitas de luz nos três.', { peso: 1.2 }),
  erupcao: g('Erupção', 'terra', 60, 6, 'um', 'O casco abre e joga o que tinha guardado.', { peso: 1.25 }),
  mataviva: g('Mata Viva', 'folha', 0, 6, 'time', 'Uma mata cresce em volta do time: cura e protege.', { cura: 0.36, efeito: 'escudo', peso: 1.1 }),
  ceuaberto: g('Céu Aberto', 'luz', 0, 6, 'time', 'As estrelas descem: cura muito e deixa todos mais fortes.', { cura: 0.4, efeito: 'forte', peso: 1.1 }),
  // dos bichinhos do mato
  rolar: g('Rolar', 'folha', 15, 0, 'um'), ventania: g('Folhas ao Vento', 'folha', 11, 0, 'todos', '', { forte: 1 }),
  espirro: g("Espirro d'Água", 'agua', 15, 0, 'um'), mergulho: g('Mergulho', 'agua', 26, 0, 'um', '', { forte: 1, peso: 1.2 }),
  rabada: g('Rabada', 'fogo', 13, 0, 'um', '', { peso: 0.8 }), faisca: g('Faísca', 'fogo', 25, 0, 'um', '', { forte: 1 }),
  cavucada: g('Cavucada', 'terra', 17, 0, 'um'), lama: g('Bola de Lama', 'terra', 13, 0, 'um', '', { forte: 1, efeito: 'lento' }),
  bicadinha: g('Bicadinha', 'ceu', 14, 0, 'um'), cantiga: g('Cantiga', 'ceu', 0, 0, 'aliado', '', { forte: 1, cura: 0.2 }),
  pulo: g('Pulo', 'luz', 14, 0, 'um', '', { peso: 0.85 }), brilho: g('Brilho', 'luz', 14, 0, 'um', '', { forte: 1, efeito: 'fraco' }),
  // dos bichos de Nogueiral
  chifrinho: g('Chifrinho', 'folha', 14, 0, 'um', '', { peso: 0.85 }), brotar: g('Brotar', 'folha', 0, 0, 'aliado', '', { forte: 1, cura: 0.15 }),
  galhada: g('Galhada', 'folha', 17, 0, 'um'), copa: g('Copa Cerrada', 'folha', 12, 0, 'todos', '', { forte: 1, efeito: 'lento', peso: 1.15 }),
  rolanoz: g('Noz Rolante', 'terra', 17, 0, 'um', '', { peso: 1.1 }), fechanoz: g('Fecha a Noz', 'terra', 0, 0, 'si', '', { forte: 1, efeito: 'escudo' }),
  investida: g('Investida', 'terra', 17, 0, 'um'), quebranoz: g('Quebra-Tudo', 'terra', 26, 0, 'um', '', { forte: 1, corpo: 1, efeito: 'fura', peso: 1.2 }),
  linguinha: g('Linguinha', 'luz', 14, 0, 'um', '', { peso: 0.9 }), esporos: g('Esporos de Luz', 'luz', 10, 0, 'todos', '', { forte: 1, efeito: 'fraco' }),
  toctoc: g('Toc-toc', 'ceu', 12, 0, 'um', '', { peso: 0.75 }), tamborilada: g('Tamborilada', 'ceu', 25, 0, 'um', '', { forte: 1 }),
  // das Raízes, e do chefe
  rabinho: g('Rabinho Gelado', 'agua', 13, 0, 'um', '', { peso: 0.85 }), friagem: g('Friagem', 'agua', 11, 0, 'um', '', { forte: 1, efeito: 'lento' }),
  lanternada: g('Lanternada', 'luz', 15, 0, 'um'), farol: g('Farol', 'luz', 9, 0, 'todos', '', { forte: 1, efeito: 'fraco' }),
  mordidinha: g('Mordidinha', 'ceu', 13, 0, 'um', '', { peso: 0.8 }), rasante: g('Voo Rasante', 'ceu', 24, 0, 'um', '', { forte: 1, corpo: 1 }),
  abracofrio: g('Abraço Frio', 'agua', 17, 0, 'um'), arrepio: g('Arrepio', 'agua', 11, 0, 'todos', '', { forte: 1, efeito: 'lento' }), bebecalor: g('Bebe-Calor', 'agua', 24, 0, 'um', '', { forte: 1, efeito: 'suga', bebe: 0.03, peso: 1.15 }),
  // do brejo de Candeia
  beijobolha: g('Beijo de Bolha', 'agua', 15, 0, 'um'), regenera: g('Regenera', 'agua', 0, 0, 'aliado', '', { forte: 1, cura: 0.18 }),
  cascada: g('Cascada', 'folha', 17, 0, 'um', '', { peso: 1.1 }), taboal: g('Taboal', 'folha', 11, 0, 'todos', '', { forte: 1, efeito: 'lento', peso: 1.15 }),
  bocada: g('Bocada', 'fogo', 17, 0, 'um'), velaacesa: g('Vela Acesa', 'fogo', 25, 0, 'um', '', { forte: 1 }),
  zunido: g('Zunido', 'ceu', 12, 0, 'um', '', { peso: 0.75 }), giroazul: g('Giro Azul', 'ceu', 12, 0, 'todos', '', { forte: 1 }),
  papada: g('Papada', 'luz', 16, 0, 'um'), coaxo: g('Coaxo de Luz', 'luz', 10, 0, 'todos', '', { forte: 1, efeito: 'fraco' }),
  // da Torre Afundada, do Miúdo e do segredo
  esguicho: g('Esguicho', 'agua', 17, 0, 'um'), bolhao: g('Bolhão', 'agua', 12, 0, 'todos', '', { forte: 1, efeito: 'lento', peso: 1.1 }),
  mordebrasa: g('Morde-Brasa', 'fogo', 18, 0, 'um'), candelabro: g('Candelabro', 'fogo', 14, 0, 'todos', '', { forte: 1, peso: 1.1 }),
  pincada: g('Pinçada', 'terra', 16, 0, 'um', '', { corpo: 1 }), lampejo: g('Lampejo', 'luz', 9, 0, 'todos', '', { forte: 1, efeito: 'fraco' }),
  ferrao: g('Ferrãozinho', 'ceu', 12, 0, 'um', '', { peso: 0.8 }), embalo: g('Embalo', 'agua', 0, 0, 'aliado', '', { forte: 1, cura: 0.2 }),
  rabanada: g('Rabanada', 'agua', 17, 0, 'um', '', { corpo: 1 }), maremoto: g('Maremoto', 'agua', 13, 0, 'todos', '', { forte: 1, efeito: 'lento', peso: 1.1 }), engoleluz: g('Engole a Luz', 'luz', 26, 0, 'um', '', { forte: 1, efeito: 'suga', bebe: 0.03, peso: 1.2 }),
  oitobracos: g('Oito Abraços', 'agua', 16, 0, 'todos', '', { corpo: 1 }), tintada: g('Tinta Preta', 'agua', 12, 0, 'todos', '', { forte: 1, efeito: 'fraco' }), assinatura: g('Assinatura', 'luz', 0, 0, 'si', '', { forte: 1, efeito: 'forte', peso: 0.7 }), chavada: g('Chave Mestra', 'terra', 30, 0, 'um', '', { forte: 1, efeito: 'fura', peso: 1.2 }),
  lodada: g('Lodada', 'terra', 15, 0, 'um', '', { peso: 0.9 }), cuspelodo: g('Cuspe de Lodo', 'terra', 20, 0, 'um', '', { forte: 1, efeito: 'lento' }),
};

// O EQUILÍBRIO (SISTEMA.md): o golpe simples, o que atrapalha (atrasa, ofusca) e o que fura a defesa (2) ABALAM; o golpe forte aproveita. Sem equilíbrio, o adversário cai:
// perde o golpe que preparava, gasta a vez para se levantar, e até lá leva TOMBO vezes o dano. PESADO: o golpe avisado em vermelho dói muito mais, para valer a pena responder
export const TOMBO = 1.6, PESADO = 1.7, GUARDA = 0.3; // GUARDA: quanto passa de um golpe pesado por quem se protegeu
export const abala = (id) => { const x = GOLPES[id]; return !x.poder ? 0 : x.efeito === 'fura' ? 2 : ['lento', 'fraco'].includes(x.efeito) || !x.custo ? 1 : 0; };
export const pesado = (u, id) => { const x = GOLPES[id]; return !u.nosso && !!x.poder && !!(x.forte || x.custo >= 2); };

// n = vida, força, defesa, rapidez no nível 1; s = quanto sobe por nível; aprende[nível] = golpe; fig = o número da figura (folha×6 + linha; a evolução é a seguinte)
export const PARCEIROS = {
  vitral: { nome: 'Vitral', el: 'fogo', fig: 6, papel: 'Ataque', diz: 'Ave vaidosa. Acerta os três de uma vez.', n: [42, 13, 9, 11, 12], s: [6, 2, 1.4, 0.9, 1.8], aprende: { 1: ['bicada', 'leque', 'espelho'], 3: ['pena'], 5: ['roda'] }, caminhos: ['rosacea', 'fogareu', 'lazuli', 'luzerna'] },
  cobalto: { nome: 'Cobalto', el: 'agua', fig: 8, papel: 'Veloz', diz: 'Lince orgulhoso. Age mais vezes que todo mundo.', n: [43, 12, 9, 13, 9], s: [6.2, 1.8, 1.4, 1.1, 1.4], aprende: { 1: ['arranhao', 'respingo', 'passo'], 3: ['presa'], 5: ['chuva'] }, caminhos: ['lazuli', 'trovisco', 'remanso', 'trovelao'] },
  trisco: { nome: 'Trisco', el: 'ceu', fig: 10, papel: 'Ataque', diz: 'Mico elétrico, não para quieto. Bate muito e aguenta pouco.', n: [39, 13, 8, 12, 10], s: [5.7, 2, 1.3, 1, 1.6], aprende: { 1: ['tapa', 'estalo', 'careta'], 3: ['corrente'], 5: ['salto'] }, caminhos: ['trovisco', 'lazuli', 'rosacea', 'fogareu'] },
  telhinho: { nome: 'Telhinho', el: 'terra', fig: 12, papel: 'Protetor', diz: 'Tatu de casco colorido. Segura os golpes pelos amigos.', n: [56, 10, 14, 8, 9], s: [8, 1.5, 2, 0.7, 1.3], aprende: { 1: ['cabecada', 'casco', 'sopro'], 3: ['atoleiro'], 5: ['brasa'] }, caminhos: ['fornalho', 'carvalhao', 'remanso', 'trovelao'] },
  capim: { nome: 'Capim', el: 'agua', fig: 14, papel: 'Cura', diz: 'Capivara. Nada tira a calma dela, nem você.', n: [52, 10, 12, 8, 12], s: [7.4, 1.5, 1.7, 0.7, 1.8], aprende: { 1: ['focinhada', 'banho', 'poca'], 3: ['calma'], 5: ['cascata'] }, caminhos: ['remanso', 'luzerna', 'fornalho', 'carvalhao'] },
  nuvelo: { nome: 'Nuvelo', el: 'ceu', fig: 16, papel: 'Controle', diz: 'Ovelha de nuvem, sempre com sono. Atrasa os adversários.', n: [47, 11, 11, 10, 12], s: [6.8, 1.7, 1.6, 0.8, 1.8], aprende: { 1: ['marrada', 'raio', 'nevoa'], 3: ['cobertor'], 5: ['trovoada'] }, caminhos: ['trovelao', 'trovisco', 'luzerna', 'fornalho'] },
  bolota: { nome: 'Bolota', el: 'folha', fig: 18, papel: 'Força', diz: 'Ursinho teimoso. Bate forte e protege os outros.', n: [52, 13, 11, 8, 8], s: [8.2, 2.1, 1.8, 0.8, 1.3], aprende: { 1: ['patada', 'casca', 'redemoinho'], 3: ['raiz'], 5: ['seiva'] }, caminhos: ['carvalhao', 'fornalho', 'fogareu', 'lazuli'] },
  lumari: { nome: 'Lumari', el: 'luz', fig: 20, papel: 'Cura', diz: 'Mariposa calma. Cuida de quem está cansado.', n: [44, 10, 10, 11, 14], s: [7.2, 1.6, 1.7, 1, 2.2], aprende: { 1: ['po', 'acalanto', 'clarao'], 3: ['lamparina'], 5: ['vagalumes'] }, caminhos: ['luzerna', 'rosacea', 'trovelao', 'remanso'] },
  tamico: { nome: 'Tamico', el: 'fogo', fig: 22, papel: 'Ataque', diz: 'Tamanduá curioso. O focinho chega antes dele.', n: [45, 12, 10, 10, 11], s: [7.2, 2, 1.7, 1, 1.8], aprende: { 1: ['unhada', 'brasinha', 'fumacinha'], 3: ['linguada'], 5: ['fogueira'] }, caminhos: ['fogareu', 'carvalhao', 'rosacea', 'trovisco'] },
};
// AS FORMAS: cada uma recebe quatro iniciais diferentes. `pede` = o que conta para a nota: dois atributos,
// em treinos (um treino por nível), e uma coisa do convívio (lutas vencidas, laço, ou vezes que cansou no máximo)
export const FORMAS = {
  rosacea: { nome: 'Rosácea', el: 'fogo', fig: 7, papel: 'Ataque em grupo', golpe: 'aurora', dica: 'Quem estuda as cores e não demora para agir.', pede: { saber: 4, rapidez: 2, lutas: 12 } },
  lazuli: { nome: 'Lazúli', el: 'agua', fig: 9, papel: 'Ataque veloz', golpe: 'mare', dica: 'Quem bate forte e chega antes.', pede: { forca: 3, rapidez: 3, lutas: 12 } },
  trovisco: { nome: 'Trovisco', el: 'ceu', fig: 11, papel: 'O mais rápido', golpe: 'tempestade', dica: 'Quem nunca para quieto.', pede: { rapidez: 4, saber: 2, lutas: 14 } },
  fornalho: { nome: 'Fornalho', el: 'terra', fig: 13, papel: 'Muralha', golpe: 'fornalha', dica: 'Quem aguenta tudo na frente dos outros.', pede: { defesa: 4, vida: 2, cansou: 4 } },
  remanso: { nome: 'Remanso', el: 'agua', fig: 15, papel: 'Cura e proteção', golpe: 'lagoa', dica: 'Quem tem fôlego, calma e muito carinho.', pede: { vida: 3, saber: 2, laco: 45 } },
  trovelao: { nome: 'Trovelão', el: 'ceu', fig: 17, papel: 'Controle', golpe: 'temporal', dica: 'Quem pensa, resiste e quase nunca cansa.', pede: { defesa: 3, saber: 3, cansou: 3 } },
  carvalhao: { nome: 'Carvalhão', el: 'folha', fig: 19, papel: 'Força bruta', golpe: 'abraco', dica: 'Quem tem corpo e braço.', pede: { forca: 4, vida: 2, lutas: 12 } },
  luzerna: { nome: 'Luzerna', el: 'luz', fig: 21, papel: 'Cura', golpe: 'noite', dica: 'Quem sabe muito e é muito querido.', pede: { saber: 4, vida: 1, laco: 50 } },
  fogareu: { nome: 'Fogaréu', el: 'fogo', fig: 23, papel: 'Ataque', golpe: 'incendio', dica: 'Quem mistura braço e cabeça.', pede: { forca: 3, saber: 2, lutas: 12 } },
  // AS SEGUNDAS EVOLUÇÕES: cada uma recebe três das primeiras (`de`) e pede uma delas no nível 20, muito treino e, às vezes, carinho. Do mesmo tamanho; mais fortes e mais enfeitadas
  solvitral: { nome: 'Solvitral', el: 'fogo', fig: 66, fase: 2, de: ['rosacea', 'fogareu', 'luzerna'], papel: 'Ataque em grupo', golpe: 'solpleno', dica: 'Um sol inteiro, feito de cacos.', pede: { saber: 8, forca: 3, lutas: 45 } },
  maresia: { nome: 'Maresia', el: 'agua', fig: 67, fase: 2, de: ['lazuli', 'remanso', 'trovisco'], papel: 'Ataque e controle', golpe: 'ressaca', dica: 'A onda que nunca quebra.', pede: { forca: 6, rapidez: 5, lutas: 45 } },
  trovaurora: { nome: 'Trovaurora', el: 'ceu', fig: 68, fase: 2, de: ['trovisco', 'trovelao', 'lazuli'], papel: 'O mais rápido', golpe: 'boreal', dica: 'Uma tempestade que resolveu ser bonita.', pede: { rapidez: 7, saber: 3, lutas: 45 } },
  vulcasco: { nome: 'Vulcasco', el: 'terra', fig: 69, fase: 2, de: ['fornalho', 'carvalhao', 'fogareu'], papel: 'Muralha', golpe: 'erupcao', dica: 'Quem aguentou tanto que esquentou por dentro.', pede: { defesa: 6, forca: 3, cansou: 6 } },
  matriarvo: { nome: 'Matriarvo', el: 'folha', fig: 70, fase: 2, de: ['carvalhao', 'fornalho', 'remanso'], papel: 'Guarda do time', golpe: 'mataviva', dica: 'Leva uma mata inteira nas costas, e não reclama.', pede: { vida: 5, defesa: 4, laco: 60 } },
  estelume: { nome: 'Estelume', el: 'luz', fig: 71, fase: 2, de: ['luzerna', 'trovelao', 'rosacea'], papel: 'Cura', golpe: 'ceuaberto', dica: 'Uma noite inteira cabe na saia dela.', pede: { saber: 7, vida: 4, laco: 70 } },
};
export const PEDIDO = { forma: 'Uma forma no nível', vida: 'Vida', forca: 'Força', defesa: 'Defesa', rapidez: 'Rapidez', saber: 'Saber', lutas: 'Lutas vencidas', laco: 'Laço', cansou: 'Cansou no máximo' };
export const TIMES = {
  ofensivo: { nome: 'Time Ofensivo', ids: ['vitral', 'cobalto', 'trisco'], diz: 'Rápido e forte, mas aguenta pouco e não se cura. Ganhe antes de apanhar.' },
  defensivo: { nome: 'Time Defensivo', ids: ['telhinho', 'capim', 'nuvelo'], diz: 'Protege, cura e atrasa. As lutas são mais longas e mais seguras.' },
  equilibrado: { nome: 'Time Equilibrado', ids: ['bolota', 'lumari', 'tamico'], diz: 'Um pouco de tudo. Bom para começar.' },
};
// O TIME DO MASCARADO: sempre o que leva vantagem sobre o do jogador, com os golpes na ordem em que ele os usa
export const CONTRA = { ofensivo: 'defensivo', defensivo: 'equilibrado', equilibrado: 'ofensivo' };
export const timeDe = (time) => Object.keys(TIMES).find((t) => TIMES[t].ids.filter((i) => time.some((f) => f.id === i)).length >= 2) ?? 'equilibrado';
const DELE = {
  vitral: ['bicada', 'leque', 'pena'], cobalto: ['arranhao', 'respingo', 'presa'], trisco: ['tapa', 'estalo', 'corrente'],
  telhinho: ['cabecada', 'casco', 'sopro'], capim: ['focinhada', 'poca', 'banho'], nuvelo: ['marrada', 'nevoa', 'raio'],
  bolota: ['patada', 'redemoinho', 'raiz'], lumari: ['po', 'acalanto', 'clarao'], tamico: ['unhada', 'brasinha', 'linguada'],
};
export const MATO = {
  ourico: { nome: 'Folhiço', el: 'folha', fig: 24, n: [40, 10, 10, 8, 9], s: [6.8, 1.6, 1.7, 0.8, 1.5], golpes: ['rolar', 'ventania'], deixa: 'verde' },
  lontra: { nome: 'Nenúfa', el: 'agua', fig: 25, n: [40, 10, 9, 9, 10], s: [6.6, 1.7, 1.5, 0.8, 1.7], golpes: ['espirro', 'mergulho'], deixa: 'anil' },
  esquilo: { nome: 'Faísco', el: 'fogo', fig: 26, n: [34, 11, 8, 11, 11], s: [5.8, 1.8, 1.4, 1, 1.8], golpes: ['rabada', 'faisca'], deixa: 'rubra' },
  toupeira: { nome: 'Toupim', el: 'terra', fig: 27, n: [44, 10, 11, 7, 9], s: [7.4, 1.6, 1.7, 0.6, 1.5], golpes: ['cavucada', 'lama'], unica: true, fase: 0, deixa: 'colete' },
  coruja: { nome: 'Pufim', el: 'ceu', fig: 28, n: [36, 9, 9, 10, 10], s: [6, 1.6, 1.5, 0.9, 1.7], golpes: ['bicadinha', 'cantiga'], deixa: 'pena' },
  lebre: { nome: 'Lebrilho', el: 'luz', fig: 29, n: [34, 10, 8, 12, 10], s: [5.8, 1.7, 1.4, 1, 1.7], golpes: ['pulo', 'brilho'], deixa: 'sino' },
  // Nogueiral, a mata (nível 10 em diante). Galhardo e Quebranoz são 1ªs evoluções: do mesmo tamanho, mais fortes e mais detalhados
  galhim: { nome: 'Galhim', el: 'folha', fig: 30, n: [36, 10, 9, 11, 10], s: [5.0, 1.5, 1.2, 1, 1.6], golpes: ['chifrinho', 'brotar'], deixa: 'flores' },
  galhardo: { nome: 'Galhardo', el: 'folha', fig: 31, n: [42, 11, 10, 10, 10], s: [5.8, 1.7, 1.35, 0.9, 1.6], golpes: ['galhada', 'copa'], fase: 1, deixa: 'folhas' },
  caranoz: { nome: 'Caranoz', el: 'terra', fig: 32, n: [42, 9, 12, 6, 9], s: [5.6, 1.5, 1.6, 0.6, 1.5], golpes: ['rolanoz', 'fechanoz'], deixa: 'noz' },
  quebranoz: { nome: 'Quebranoz', el: 'terra', fig: 33, n: [44, 12, 11, 8, 8], s: [6.0, 1.75, 1.45, 0.7, 1.4], golpes: ['investida', 'quebranoz'], fase: 1, porte: 1.05, deixa: 'cinto' },
  sapumelo: { nome: 'Sapumelo', el: 'luz', fig: 34, n: [38, 9, 9, 9, 11], s: [5.3, 1.5, 1.3, 0.8, 1.7], golpes: ['linguinha', 'esporos'], unica: true, fase: 0, deixa: 'espelhinho' },
  bicatoco: { nome: 'Bicatoco', el: 'ceu', fig: 35, n: [34, 11, 8, 12, 10], s: [4.8, 1.6, 1.15, 1.05, 1.6], golpes: ['toctoc', 'tamborilada'], unica: true, fase: 1, porte: 0.95, deixa: 'faixa' },
  // As Raízes, a masmorra. Tiritão é o chefe: três golpes, sempre na mesma ordem
  tiritico: { nome: 'Tiritico', el: 'agua', fig: 36, n: [36, 9, 9, 10, 11], s: [5, 1.4, 1.2, 0.95, 1.7], golpes: ['rabinho', 'friagem'], deixa: 'anil' },
  tiritao: { nome: 'Tiritão', el: 'agua', fig: 37, chefe: true, k: 0.97, n: [120, 12, 11, 9, 13], s: [11.5, 1.6, 1.25, 0.7, 1.65], golpes: ['abracofrio', 'arrepio', 'bebecalor'], fase: 2 },
  besolume: { nome: 'Besolume', el: 'luz', fig: 38, n: [40, 10, 11, 8, 11], s: [5.5, 1.5, 1.35, 0.8, 1.7], golpes: ['lanternada', 'farol'], unica: true, fase: 1, deixa: 'oculos' },
  morcefolha: { nome: 'Morcefolha', el: 'ceu', fig: 39, n: [38, 12, 8, 12, 10], s: [5.1, 1.7, 1.15, 1.1, 1.6], golpes: ['mordidinha', 'rasante'], unica: true, fase: 2, porte: 0.94, deixa: 'ambar' },
  // Candeia, o brejo das luzes (nível 17 em diante): todos já na 1ª evolução
  axolume: { nome: 'Axolume', el: 'agua', fig: 48, n: [44, 10, 10, 10, 11], s: [5.4, 1.5, 1.25, 0.9, 1.7], golpes: ['beijobolha', 'regenera'], fase: 1, deixa: 'galocha' },
  taboruga: { nome: 'Taboruga', el: 'folha', fig: 49, n: [50, 11, 12, 7, 10], s: [6.2, 1.55, 1.55, 0.65, 1.55], golpes: ['cascada', 'taboal'], unica: true, fase: 2, porte: 1.06, deixa: 'chuva' },
  jacandil: { nome: 'Jacandil', el: 'fogo', fig: 50, n: [42, 12, 10, 10, 11], s: [5.5, 1.7, 1.3, 0.9, 1.7], golpes: ['bocada', 'velaacesa'], fase: 1, porte: 1.04, deixa: 'anzol' },
  libelim: { nome: 'Libelim', el: 'ceu', fig: 51, n: [36, 11, 8, 13, 10], s: [4.8, 1.6, 1.1, 1.15, 1.6], golpes: ['zunido', 'giroazul'], unica: true, fase: 2, porte: 0.94, deixa: 'lume' },
  sapolume: { nome: 'Sapolume', el: 'luz', fig: 52, n: [44, 10, 10, 9, 12], s: [5.6, 1.5, 1.3, 0.8, 1.75], golpes: ['papada', 'coaxo'], fase: 1, deixa: 'tiara' },
  lodim: { nome: 'Lodim', el: 'terra', fig: 53, n: [40, 11, 10, 11, 10], s: [5.2, 1.6, 1.25, 0.95, 1.55], golpes: ['lodada', 'cuspelodo'], unica: true, fase: 0, porte: 0.94, deixa: 'chumbo' },
  // A Torre Afundada (nível 22 em diante): as primeiras 2ªs evoluções. Miúdo é o chefe, e a cidade o chama de O Afogado. Nanquim é o segredo
  escafolume: { nome: 'Escafolume', el: 'agua', fig: 60, n: [48, 11, 12, 9, 11], s: [5.6, 1.55, 1.4, 0.85, 1.7], golpes: ['esguicho', 'bolhao'], fase: 2, deixa: 'concha' },
  jacandeia: { nome: 'Jacandeia', el: 'fogo', fig: 61, n: [44, 13, 10, 10, 11], s: [5.4, 1.75, 1.3, 0.9, 1.7], golpes: ['mordebrasa', 'candelabro'], fase: 2, porte: 1.04, deixa: 'escama' },
  caramparina: { nome: 'Caramparina', el: 'terra', fig: 62, n: [44, 12, 13, 7, 10], s: [5.4, 1.65, 1.6, 0.7, 1.6], golpes: ['pincada', 'lampejo'], unica: true, fase: 1, deixa: 'capelina' },
  medulume: { nome: 'Medulume', el: 'ceu', fig: 63, n: [38, 10, 8, 12, 11], s: [4.9, 1.55, 1.1, 1.05, 1.7], golpes: ['ferrao', 'embalo'], unica: true, fase: 0, porte: 0.92, deixa: 'veu' },
  miudo: { nome: 'O Afogado', el: 'agua', fig: 64, chefe: true, k: 0.97, n: [150, 13, 12, 9, 13], s: [12.5, 1.65, 1.3, 0.7, 1.65], golpes: ['rabanada', 'maremoto', 'engoleluz'], fase: 2 },
  nanquim: { nome: 'Nanquim', el: 'agua', fig: 65, chefe: true, segredo: true, k: 1.0, n: [170, 13, 12, 10, 13], s: [13, 1.7, 1.35, 0.8, 1.7], golpes: ['oitobracos', 'tintada', 'assinatura', 'chavada'], fase: 3 },
};
// AS VARIANTES (a regra dos RPGs antigos): a mesma criatura, de outra cor (`tom`, src/tons.js), mora mais longe, é mais forte que as vizinhas e deixa uma peça que loja nenhuma vende
const VARIA = {
  folhipe: ['ourico', 5, 'Folhipê', 'luz', 1.1, 'ambar', ['rolar', 'brilho']], toupinza: ['toupeira', 4, 'Toupinza', 'terra', 1.06, 'chumbo', ['cavucada', 'lama']],
  brejardo: ['galhardo', 1, 'Brejardo', 'agua', 1.08, 'musgo', ['galhada', 'mergulho']], quebralodo: ['quebranoz', 2, 'Quebralodo', 'terra', 1.1, 'crosta', ['investida', 'cuspelodo']], morcenoite: ['morcefolha', 3, 'Morcenoite', 'luz', 1.06, 'anoite', ['mordidinha', 'farol']],
};
for (const [id, [de, tom, nome, el, porte, deixa, golpes]] of Object.entries(VARIA)) MATO[id] = { ...MATO[de], de, nome, el, fig: MATO[de].fig + 100 * tom, porte, deixa, golpes };
export const linhaDe = (f, fig = base(f)) => (fig >= 60 ? fig - 20 : fig >= 48 ? fig - 14 : fig - 6); // a linha de cada bicho nas folhas da luta e nos retratos (de 40 a 47 é gente, que não luta)
export const ehGente = (f, fig = base(f)) => fig < 6 || (fig > 41 && fig < 48) || (fig > 53 && fig < 60);
export const grande = (f) => [37, 64, 65].includes(base(f)); // os chefes enormes
export const evoluida = (f, fig = base(f)) => (fig > 47 && fig < 54) || (fig > 59 && fig !== 63) || fig > 5 && fig < 40 && fig % 2 === 1 && ![25, 27, 29, 35].includes(fig); // as figuras que já evoluíram: um tiquinho maiores
// A FASE É DA CRIATURA, A FORÇA É DO LUGAR (decisão do Pedro, a regra de Digimon World 3). Quem evolui segue a janela do lugar: inicial de nível 60 não existe.
// `unica`: criatura de uma forma só, que nasce e fica na fase dela (0, 1 ou 2); pode morar em qualquer lugar e não é mais forte por isso. `porte`: o quanto ela é parruda, seja qual for a fase.
// tools/fases.mjs confere cada grupo do jogo. [até o nível, fases de quem evolui, quanto no máximo pode ser da fase mais baixa]
export const FASES = [[9, [0], 1], [13, [0, 1], 0.7], [16, [0, 1], 0.34], [21, [1], 1], [29, [1, 2], 0.6], [37, [2], 1], [49, [2, 3], 0.8], [99, [2, 3], 0.5]];
export const faseDe = (id) => MATO[id].fase ?? 0, porteDe = (id) => MATO[id]?.porte ?? 1;
export const plural = (n) => (/m$/.test(n) ? n.slice(0, -1) + 'ns' : /[zs]$/.test(n) ? n : n + 's');
const TOPO = [43, 45, 37, 40, 42, 49, 32, 34, 35, 42, 31, 34, 44, 50, 49, 51, 35, 43, 29, 40, 41, 39, 39, 43, 44, 50, 37, 33, 36, 43, 32, 49, 29, 50, 38, 39, 35, 48, 36, 30, 40, 32, 36, 39, 49, 50, 41, 41, 45, 30, 38, 47];
export const alturaDe = (fig) => TOPO[linhaDe(fig)] ?? 46; // em pixels, na luta: medida em cada desenho
export const ITENS = {
  fruta: { nome: 'Fruta doce', diz: 'Cura metade da vida de um amigo.', preco: 12 },
  cha: { nome: 'Chá de hortelã', diz: 'Devolve 4 de fôlego.', preco: 10 },
  mel: { nome: 'Pote de mel', diz: 'Acorda um amigo cansado, com metade da vida.', preco: 30 },
};

// ── OS EQUIPAMENTOS ── cinco lugares em cada Feito: arma, cabeça, corpo e dois amuletos. Arma, cabeça e corpo mudam os números; o amuleto protege, dá um jeito novo de lutar (`faz`) ou reforça um atributo.
// mais: quanto soma a cada atributo · preco: quem não tem não se vende (é de baú, de história ou de uma criatura só: `deixa`, em MATO) · tipo: a arma só serve em quem tem o corpo para ela
export const LUGAR_EQ = { arma: 'Arma', cabeca: 'Cabeça', corpo: 'Corpo', amuleto: 'Amuleto', amuleto2: 'Amuleto 2' };
export const TIPO_ARMA = { patas: ['cobalto', 'trisco', 'bolota', 'tamico'], testa: ['telhinho', 'capim', 'nuvelo'], asas: ['vitral', 'lumari'] };
export const deQuem = (id) => (TIPO_ARMA[EQUIPOS[id].tipo] ?? []).map((k) => PARCEIROS[k].nome);
export const EQUIPOS = {
  palha: { nome: 'Chapéu de palha', em: 'cabeca', mais: { saber: 2, defesa: 1 }, preco: 40, diz: 'Igualzinho ao do Tomé.' },
  gorro: { nome: 'Gorro de lã', em: 'cabeca', mais: { vida: 14 }, preco: 55, diz: 'Pinica um pouco. Esquenta muito.' },
  faixa: { nome: 'Faixa de corrida', em: 'cabeca', mais: { rapidez: 2 }, preco: 120, diz: 'Quem usa jura que corre mais.' },
  noz: { nome: 'Capacete de noz', em: 'cabeca', mais: { defesa: 6, vida: 8 }, preco: 140, diz: 'Meia casca, bem lixada por dentro.' },
  flores: { nome: 'Coroa de flores', em: 'cabeca', mais: { saber: 6 }, preco: 140, diz: 'Não murcha. Ninguém sabe por quê.' },
  lenco: { nome: 'Lenço xadrez', em: 'corpo', mais: { forca: 2, defesa: 1 }, preco: 40, diz: 'Deixa qualquer um com cara de valente.' },
  colete: { nome: 'Colete de juta', em: 'corpo', mais: { defesa: 4 }, preco: 60, diz: 'Já foi um saco de farinha.' },
  azul: { nome: 'Lenço azul', em: 'corpo', mais: { forca: 3, saber: 3, rapidez: 1 }, diz: 'É da mesma cor da sua caneca.' },
  cinto: { nome: 'Cinto de tora', em: 'corpo', mais: { forca: 6 }, preco: 150, diz: 'Feito por Dona Jatobá, com fivela e tudo.' },
  folhas: { nome: 'Capa de folhas', em: 'corpo', mais: { defesa: 4, saber: 4 }, preco: 160, diz: 'Faz barulhinho de mata quando anda.' },
  cachecol: { nome: 'Cachecol do Tiritão', em: 'corpo', mais: { vida: 30, defesa: 5 }, diz: 'Ele não precisa mais. Fez questão de dar.' },
  chuva: { nome: 'Chapéu de chuva', em: 'cabeca', mais: { defesa: 8, vida: 24 }, preco: 240, diz: 'A água escorre e cai em quem está atrás.' },
  tiara: { nome: 'Tiara de vaga-lume', em: 'cabeca', mais: { saber: 11 }, preco: 260, diz: 'Pisca quando a ideia é boa.' },
  galocha: { nome: 'Galochas vermelhas', em: 'corpo', mais: { rapidez: 3, defesa: 4 }, preco: 250, diz: 'Quatro, para quem tem quatro patas.' },
  cortica: { nome: 'Colete de cortiça', em: 'corpo', mais: { defesa: 8, saber: 6 }, preco: 270, diz: 'Quem usa não afunda. Nem de tristeza.' },
  rede: { nome: 'Laço de rede', em: 'corpo', mais: { forca: 11 }, preco: 270, diz: 'Seu Anselmo jura que já segurou uma baleia.' },
  luva: { nome: 'Luva de couro', em: 'arma', tipo: 'patas', mais: { forca: 4 }, preco: 70, diz: 'Dedo de fora, para não perder o jeito.' },
  testeira: { nome: 'Testeira de pano', em: 'arma', tipo: 'testa', mais: { forca: 2, defesa: 3 }, preco: 70, diz: 'Acolchoada. A cabeçada dói menos em quem dá.' },
  fita: { nome: 'Fita de algodão', em: 'arma', tipo: 'asas', mais: { saber: 3, forca: 2 }, preco: 70, diz: 'Amarra na asa e desenha no ar.' },
  garra: { nome: 'Garras de pinho', em: 'arma', tipo: 'patas', mais: { forca: 7 }, preco: 180, diz: 'Cheiram a resina. Grudam um pouco.' },
  tora: { nome: 'Testeira de tora', em: 'arma', tipo: 'testa', mais: { forca: 4, defesa: 4 }, preco: 180, diz: 'Dona Jatobá testou numa porta. A porta perdeu.' },
  trama: { nome: 'Fitas trançadas', em: 'arma', tipo: 'asas', mais: { saber: 6, forca: 3 }, preco: 180, diz: 'Três cores, três ventos.' },
  anzol: { nome: 'Garras de anzol', em: 'arma', tipo: 'patas', mais: { forca: 11 }, preco: 320, diz: 'Sem a isca, felizmente.' },
  ancora: { nome: 'Testeira de âncora', em: 'arma', tipo: 'testa', mais: { forca: 7, defesa: 7 }, preco: 320, diz: 'Pesa. É essa a ideia.' },
  lume: { nome: 'Fitas de lume', em: 'arma', tipo: 'asas', mais: { saber: 10, forca: 4 }, preco: 320, diz: 'Deixam um risco de luz por onde passam.' },
  musgo: { nome: 'Garras de musgo', em: 'arma', tipo: 'patas', mais: { forca: 10, rapidez: 2 }, diz: 'Macias de um lado só.' },
  crosta: { nome: 'Testeira de crosta', em: 'arma', tipo: 'testa', mais: { forca: 7, defesa: 6, vida: 24 }, diz: 'Lodo seco, camada por camada, há muitos anos.' },
  anoite: { nome: 'Fitas da noite', em: 'arma', tipo: 'asas', mais: { saber: 11, rapidez: 2 }, diz: 'Têm estrelas. Ninguém bordou.' },
  sino: { nome: 'Sino de barro', em: 'amuleto', faz: 'sino', preco: 80, diz: 'Começa a luta com 2 a mais de fôlego.' },
  pena: { nome: 'Pena leve', em: 'amuleto', faz: 'pena', preco: 110, diz: 'A primeira vez na luta chega bem mais cedo.' },
  espelhinho: { nome: 'Espelhinho', em: 'amuleto', faz: 'espelhinho', preco: 170, diz: 'O primeiro golpe que recebe tem metade da força.' },
  hortela: { nome: 'Raminho de hortelã', em: 'amuleto', faz: 'hortela', diz: 'Recupera um pouco de vida toda vez que age.' },
  toco: { nome: 'Toco de vela', em: 'amuleto', faz: 'toco', preco: 280, diz: 'Quando derruba alguém, recupera 2 de fôlego.' },
  potinho: { nome: 'Potinho de luz', em: 'amuleto', faz: 'potinho', diz: 'As curas que recebe valem um terço a mais.' },
  emenda: { nome: 'Emenda de ouro', em: 'amuleto', faz: 'emenda', diz: 'Uma vez por luta, em vez de cansar, aguenta com 1 de vida.' },
  elmo: { nome: 'Elmo de escafandro', em: 'cabeca', mais: { defesa: 11, vida: 34 }, diz: 'Dentro dele, o mundo faz blu, blu, blu.' },
  capelina: { nome: 'Cúpula de abajur', em: 'cabeca', mais: { saber: 13, defesa: 4 }, diz: 'Fica bem em quase ninguém. Funciona em todo mundo.' },
  escama: { nome: 'Couraça de brasa', em: 'corpo', mais: { forca: 10, defesa: 9 }, diz: 'Morna por dentro, mesmo debaixo d\'água.' },
  veu: { nome: 'Véu de medusa', em: 'corpo', mais: { saber: 11, rapidez: 3 }, diz: 'Não pinica. Por enquanto.' },
  boia: { nome: 'Boia do Miúdo', em: 'corpo', mais: { vida: 56, defesa: 9 }, diz: 'Tem o nome dele. E o de alguém.' },
  verde: { nome: 'Conta verde', em: 'amuleto', mais: { vida: 12 }, diz: 'Achada no meio das folhas.' },
  rubra: { nome: 'Conta vermelha', em: 'amuleto', mais: { forca: 3 }, diz: 'Está sempre morna.' },
  anil: { nome: 'Conta azul', em: 'amuleto', mais: { saber: 3 }, diz: 'Perto do ouvido, faz barulho de rio.' },
  ambar: { nome: 'Conta de âmbar', em: 'amuleto', mais: { rapidez: 2 }, diz: 'Tem um vento preso dentro.' },
  concha: { nome: 'Concha azul', em: 'amuleto', mais: { defesa: 5, vida: 12 }, diz: 'Dá para ouvir a torre inteira dentro dela.' },
  perola: { nome: 'Pérola negra', em: 'amuleto', faz: 'perola', diz: 'Quando usa um golpe de 4 de fôlego ou mais, recupera 1.' },
  chumbo: { nome: 'Semente de chumbo', em: 'amuleto', faz: 'chumbo', preco: 190, diz: 'Nenhum golpe consegue atrasar quem usa.' },
  oculos: { nome: 'Óculos escuros', em: 'amuleto', faz: 'oculos', preco: 230, diz: 'Nenhum golpe consegue ofuscar quem usa.' },
};
export const textoEq = (id) => Object.entries(EQUIPOS[id].mais ?? {}).map(([k, v]) => `+${v} ${STATUS[ATRIB.indexOf(k)]}`).join(', ');
const extra = (f, i) => Object.values(f.equip ?? {}).reduce((s, id) => s + ((id && EQUIPOS[id]?.mais?.[ATRIB[i]]) || 0), 0);
const amuletos = (f) => ['amuleto', 'amuleto2'].map((k) => EQUIPOS[f.equip?.[k]]?.faz).filter(Boolean);
// esta peça serve neste lugar, neste Feito? A arma pede o corpo certo, e o mesmo amuleto não entra duas vezes
export const serve = (f, em, id) => { const x = EQUIPOS[id]; return (x.em === em || (em === 'amuleto2' && x.em === 'amuleto')) && (!x.tipo || TIPO_ARMA[x.tipo].includes(f.id)) && !(x.em === 'amuleto' && f.equip[em === 'amuleto' ? 'amuleto2' : 'amuleto'] === id); };
// põe (ou tira, com id nulo) uma peça: a que estava volta para a mochila
export const equipa = (f, em, id, bolsa) => { const velho = f.equip[em]; if (id && (!bolsa[id] || !serve(f, em, id))) return false; if (id) bolsa[id]--; if (velho) bolsa[velho] = (bolsa[velho] ?? 0) + 1; f.equip = { ...f.equip, [em]: id }; if (f.vida !== null && f.vida >= vidaMax(f)) f.vida = null; return true; };

export const xpPara = (nv) => 10 + 20 * nv + 3 * nv * nv;
// O NÍVEL É A BASE, MAS NÃO DECIDE SOZINHO (decisão do Pedro): cada nível dá só uma parte do que daria; o resto vem do treino, da evolução e do equipamento
const GANHO = 0.55, val = (d, nv, i) => d.n[i] + d.s[i] * GANHO * (nv - 1);
const jeito = (f) => (!f.forma ? 1 : FORMAS[f.forma].fase === 2 ? 1.34 : 1.15); // quanto a evolução melhora cada número
// A BASE E AS FORMAS TÊM CADA UMA O SEU NÍVEL, de 1 a 99 (decisão do Pedro, como em Digimon World 3). A base dá os atributos, os treinos e os golpes de sempre. Cada forma ganha a mesma
// experiência enquanto está em uso, e a cada nível dela soma nos atributos que ela pede e, de tempos em tempos, reforça o golpe dela. As formas ganhas são para sempre; troca-se no menu, nunca no meio da luta
export const nivelTipico = (nv) => { let x = 0, n = 1; for (let i = NV_EVOLUI; i < nv; i++) x += xpPara(i); while (x >= xpPara(n)) x -= xpPara(n++); return n; }; // a que nível chega a forma de quem evoluiu cedo e não trocou
export const nivelForma = (f, id = f.forma) => f.formas?.[id]?.nivel ?? 0;
const ESTRELAS = [5, 15, 30, 50, 75]; export const estrelas = (f, id = f.forma) => ESTRELAS.filter((n) => nivelForma(f, id) >= n).length, REFORCO = 0.1;
export const cresce = (id) => { const p = Object.entries(FORMAS[id].pede).filter(([k]) => ATRIB.includes(k)), t = p.reduce((s, x) => s + x[1], 0); return p.map(([k, v]) => [k, (0.8 * v * (k === 'vida' ? 3 : k === 'rapidez' ? 0.5 : 1)) / t]); }; // quanto cada nível da forma soma
const daForma = (f, i) => (f.forma ? (cresce(f.forma).find((x) => x[0] === ATRIB[i])?.[1] ?? 0) * (nivelForma(f) - 1) : 0);
export const golpesDe = (f) => (f.forma ? [...f.golpes, FORMAS[f.forma].golpe] : f.golpes);
export const novoParceiro = (id, nivel = 1, forma = null) => {
  const f = { id, nivel, xp: 0, golpes: [], forma, formas: forma ? { [forma]: { nivel: nivelTipico(nivel), xp: 0 } } : {}, vida: null, treino: [0, 0, 0, 0, 0], pontos: 0, lutas: 0, laco: 20, cansou: 0, mimo: true, equip: { arma: null, cabeca: null, corpo: null, amuleto: null, amuleto2: null } };
  for (const n of Object.keys(PARCEIROS[id].aprende)) if (n <= nivel) f.golpes.push(...PARCEIROS[id].aprende[n]);
  return f;
};
export const arruma = (f) => { const n = novoParceiro(f.id, f.nivel); for (const k of Object.keys(n)) if (f[k] === undefined) f[k] = n[k]; f.equip = { ...n.equip, ...f.equip }; if (f.evoluido && !f.forma) f.forma = PARCEIROS[f.id].caminhos[0]; delete f.evoluido; f.golpes = f.golpes.filter((g) => !Object.values(FORMAS).some((x) => x.golpe === g)); if (f.forma && !f.formas[f.forma]) f.formas = { ...f.formas, [f.forma]: { nivel: nivelTipico(f.nivel), xp: 0 } }; return f; }; // jogo guardado de antes
export const dados = (f) => (f.forma ? FORMAS[f.forma] : PARCEIROS[f.id]); // nome, elemento, figura e papel de agora
const crus = (f) => ATRIB.map((_, i) => val(PARCEIROS[f.id], f.nivel, i) + (f.treino?.[i] ?? 0) * TREINO[i] + daForma(f, i));
// o Laço (vencer juntos, fruta, carinho) deixa tudo até 12% melhor: é o cuidado, e não o nível
export const doLaco = (f) => 0.12 * Math.min(1, (f.laco ?? 0) / 100);
export const numeros = (f) => crus(f).map((x, i) => x * jeito(f) * (1 + doLaco(f)) + extra(f, i));
export const vidaMax = (f) => Math.round(numeros(f)[0]);
export const vidaDe = (f) => Math.min(f.vida ?? Infinity, vidaMax(f)); // null = cheia
export const nomeDe = (f) => dados(f).nome;
export const figDe = (f) => dados(f).fig;
export const treina = (f, i) => { if (f.pontos < 1) return; const antes = vidaMax(f); f.pontos--; f.treino[i]++; if (f.vida) f.vida += vidaMax(f) - antes; };
export const muda = (f, k, n) => { f[k] = k === 'laco' ? Math.max(0, Math.min(100, f.laco + n)) : f[k] + n; };
// A NOTA de cada caminho: a média do quanto já se cumpriu de cada pedido. O primeiro caminho é o jeito natural dele e ganha um empurrão
export const tem = (f) => ({ ...Object.fromEntries(ATRIB.map((k, i) => [k, f.treino[i]])), lutas: f.lutas, laco: f.laco, cansou: f.cansou });
export const cumpre = (k, t, p) => (k === 'cansou' ? (t <= p ? 1 : Math.max(0, 1 - (t - p) / 6)) : Math.min(1, t / p));
// Os pedidos: a primeira forma vem pela nota (a maior ganha, do nível 8 da base em diante). As outras pedem mais de cada coisa e uma forma já treinada; abrem quando tudo estiver cumprido
const LIGA = [0, 5, 12, 20], NV_SEGUNDA = 20, quantas = (f) => Object.keys(f.formas ?? {}).filter((k) => !FORMAS[k].fase).length;
// as segundas: só aparecem as que saem de uma forma que ele já tem; pedem essa forma no nível 20
export const segundas = (f) => Object.entries(FORMAS).filter(([id, x]) => x.fase === 2 && (f.formas?.[id] || x.de.some((d) => f.formas?.[d]))).map(([id, x]) => {
  const t = tem(f), de = x.de.filter((d) => f.formas?.[d]).sort((a, b) => nivelForma(f, b) - nivelForma(f, a))[0], m = de ? nivelForma(f, de) : 0, pedidos = [{ k: 'forma', nome: de && `${FORMAS[de].nome} no nível`, tem: m, pede: NV_SEGUNDA, q: Math.min(1, m / NV_SEGUNDA) }, ...Object.entries(x.pede).map(([k, v]) => ({ k, tem: t[k], pede: v, q: cumpre(k, t[k], v) }))];
  return { id, fase: 2, obvio: false, minha: !!f.formas?.[id], nota: pedidos.reduce((s, p) => s + p.q, 0) / pedidos.length, pedidos }; });
export const caminhos = (f) => { const t = tem(f), q = Math.min(3, quantas(f)); return PARCEIROS[f.id].caminhos.map((id, i) => {
  const p = Object.entries(FORMAS[id].pede).map(([k, v]) => [k, k === 'laco' ? Math.min(90, v + 15 * q) : Math.ceil(v * (1 + 0.5 * q))]), pedidos = p.map(([k, v]) => ({ k, tem: t[k], pede: v, q: cumpre(k, t[k], v) }));
  if (q) { const m = Math.max(...Object.keys(f.formas).map((x) => nivelForma(f, x))); pedidos.unshift({ k: 'forma', tem: m, pede: LIGA[q], q: Math.min(1, m / LIGA[q]) }); }
  return { id, obvio: i === 0, minha: !!f.formas?.[id], nota: Math.min(1, pedidos.reduce((s, x) => s + x.q, 0) / pedidos.length + (i || q ? 0 : 0.12)), pedidos }; }); };
export const viraria = (f) => caminhos(f).reduce((a, b) => (b.nota > a.nota + 1e-9 ? b : a)).id;
export const abertas = (f) => (quantas(f) ? [...caminhos(f), ...segundas(f)].filter((c) => !c.minha && c.pedidos.every((p) => p.q >= 1)).map((c) => c.id) : []); // formas novas que já podem entrar
export const usa = (f, id) => { if (id && !f.formas[id]) return false; const v = f.vida === null ? null : f.vida / vidaMax(f); f.forma = id; if (v !== null) f.vida = Math.max(1, Math.round(vidaMax(f) * v)); return true; };
export const ganhaForma = (f, id) => { f.formas = { ...f.formas, [id]: { nivel: 1, xp: 0 } }; };
export const evolui = (f) => { const id = viraria(f); ganhaForma(f, id); usa(f, id); return id; };

// ── a luta ── todo acontecimento vira uma linha em `eventos`, que a tela conta uma por uma
const espera = (u, peso = 1) => (100 / (u.pressa * (u.ef.agil ? 1.4 : 1))) * peso;
// A DIFICULDADE: no campo quase não dá para perder; dali em diante cada nível pesa mais, e eles escolhem melhor em quem bater (as metas: SISTEMA.md)
const TABELA = [[1, 1], [3, 1.75], [4, 2.1], [6, 2.88], [8, 3.9], [9, 4.08], [11, 4.2], [13, 3.7], [14, 4.1], [16, 4.26], [18, 4.6], [20, 4.93], [22, 5.05], [24, 5.13]]; // nível, quanto os números deles crescem (achado por tools/afina.mjs)
const dureza = (nv) => { const T = globalThis.TABELA_ ?? TABELA, i = T.findIndex((t) => t[0] >= nv); if (i < 0) return T.at(-1)[1] + 0.05 * (nv - T.at(-1)[0]); if (i === 0) return T[0][1]; const [a, x] = T[i - 1], [b, y] = T[i]; return x + ((y - x) * (nv - a)) / (b - a); }, RIVAL = { ofensivo: 1.15, defensivo: 1.8, equilibrado: 1.74 }, rivalK = (id) => (globalThis.RIVAL_ ?? RIVAL)[Object.keys(TIMES).find((t) => TIMES[t].ids.includes(id))]; // cada time dele tem a sua força, para os três começos valerem o mesmo
export function criaLuta(time, mato, itens = {}, sorte = Math.random) {
  const cria = (x) => ({ ef: {}, folego: 0, am: [], ...x });
  const nossos = time.map((f, i) => { const [, forca, defesa, pressa, saber] = numeros(f); return cria({ k: i, nosso: true, ref: f, nome: nomeDe(f), el: dados(f).el, fig: figDe(f), nivel: f.nivel, max: vidaMax(f), vida: vidaDe(f), forca, defesa, pressa, saber, golpes: golpesDe(f), mestre: f.forma ? { id: FORMAS[f.forma].golpe, k: 1 + REFORCO * estrelas(f) } : null, folego: amuletos(f).includes('sino') ? 4 : 2, am: amuletos(f), ef: amuletos(f).includes('espelhinho') ? { escudo: 1 } : {} }); });
  const chefia = (globalThis.CHEFE_ ?? mato.map((m) => MATO[m.id]?.k ?? 1).reduce((a, b) => a * b, 1)); // o chefe tem a sua conta, separada da tabela dos níveis
  const deles = mato.map((m, i) => { const p = PARCEIROS[m.id], fo = m.rival && m.nivel >= NV_EVOLUI + 1 ? FORMAS[p.caminhos[0]] : null, d = m.rival ? { ...p, ...(fo && { nome: fo.nome, el: fo.el, fig: fo.fig }), golpes: DELE[m.id] } : MATO[m.id], k = m.rival ? rivalK(m.id) * (fo ? 1.15 : 1) * (1 + 0.09 * Math.max(0, m.nivel - 5)) : dureza(m.nivel) * chefia * porteDe(m.id); return cria({ k: 3 + i, nosso: false, id: m.id, nome: d.nome, el: d.el, fig: d.fig, nivel: m.nivel, max: Math.round(val(d, m.nivel, 0) * k), vida: Math.round(val(d, m.nivel, 0) * k), forca: val(d, m.nivel, 1) * k, rival: !!m.rival, defesa: val(d, m.nivel, 2), pressa: val(d, m.nivel, 3), saber: val(d, m.nivel, 4) * k, golpes: d.golpes, conta: i }); });
  // dois iguais ganham um número no nome
  for (const g of [nossos, deles]) for (const u of g) { const ig = g.filter((o) => o.nome === u.nome); if (ig.length > 1) u.rotulo = `${u.nome} ${ig.indexOf(u) + 1}`; } for (const u of [...nossos, ...deles]) if (u.rotulo) u.nome = u.rotulo;
  const L = { u: [...nossos, ...deles], itens, sorte, eventos: [], fim: null, n: 0 };
  for (const u of deles) u.firme = u.firmeza = MATO[u.id]?.chefe ? 5 : u.rival ? 3 : evoluida(u.fig) || u.nivel >= 12 ? 3 : 2;
  for (const u of L.u) u.t = espera(u) * (0.75 + sorte() * 0.25) * (u.nosso ? 0.95 : 1) * (u.am.includes('pena') ? 0.4 : 1);
  for (const u of deles) planeja(L, u);
  return L;
}
export const vivos = (L, nosso) => L.u.filter((u) => u.nosso === nosso && u.vida > 0);
export const vez = (L) => L.u.filter((u) => u.vida > 0).reduce((a, b) => (b.t < a.t ? b : a));
export function fila(L, n = 8) { // quem age nas próximas vezes, supondo golpes normais
  const t = L.u.map((u) => (u.vida > 0 ? u.t : Infinity)), r = [];
  while (r.length < n) { const i = t.indexOf(Math.min(...t)); r.push(L.u[i]); t[i] += espera(L.u[i]); }
  return r;
}
const diz = (L, tipo, o = {}) => L.eventos.push({ tipo, ...o });
// o bichinho do mato já avisa o que vai fazer e em quem: dá para se preparar
function planeja(L, u) {
  const [simples, forte] = u.golpes, nv = u.nivel, meus = vivos(L, false), ferido = meus.filter((o) => o.vida < o.max * 0.65).sort((a, b) => a.vida / a.max - b.vida / b.max)[0];
  let id = u.golpes.length > 2 ? u.golpes[u.conta++ % u.golpes.length] : u.conta++ % (nv < 10 ? 3 : 2) === (nv < 10 ? 2 : 1) ? forte : simples; if (GOLPES[id].cura && !ferido) id = simples;
  const x = GOLPES[id], op = vivos(L, true), sorte = Math.max(0.35, 1.05 - 0.06 * nv); let alvo = null; // sorte: quanto a escolha é no olho; cai com o nível
  if (x.alvo === 'aliado') alvo = (ferido ?? meus[Math.floor(L.sorte() * meus.length)] ?? u).k;
  else if (x.alvo === 'um' && op.length) alvo = op.map((o) => [o.k, (0.4 + sorte * L.sorte() + (1 - sorte) * 0.5) * encaixe(x.el, o.el) * (1.25 - (0.4 + 0.02 * nv) * (o.vida / o.max)) * (nv > 6 && previsto(u, o, id) >= o.vida ? 1.5 : 1)]).sort((a, b) => b[1] - a[1])[0][0];
  u.plano = { id, alvo };
}
function fere(L, a, b, n, o = {}) {
  const segura = b.am.includes('emenda') && !b.segurou && b.vida <= n; if (segura) b.segurou = true; b.vida = Math.max(segura ? 1 : 0, b.vida - n); diz(L, 'dano', { k: b.k, n, vida: b.vida, el: o.el ?? a.el, ...o }); if (segura) diz(L, 'efeito', { k: b.k, t: 'aguentou!', bom: true });
  if (b.vida <= 0) { b.ef = {}; b.folego = 0; diz(L, 'cansou', { k: b.k, nome: b.nome }); }
}
export function previsto(a, b, id) { // o dano médio, para a tela e para quem simula
  const x = GOLPES[id]; if (!x.poder) return 0;
  const f = (x.corpo || (!x.custo && !x.forte) ? a.forca : a.saber) * (a.ef.forte ? 1.3 : 1) * (a.ef.fraco ? 0.7 : 1), d = b.defesa * (x.efeito === 'fura' ? 0.6 : 1);
  return x.poder * (a.mestre?.id === id ? a.mestre.k : 1) * (f / d) * 0.8 * encaixe(x.el, b.el) * (x.el === a.el ? 1.1 : 1) * (pesado(a, id) ? PESADO : 1) * (b.ef.tombado ? TOMBO : 1) * (b.ef.defende && pesado(a, id) ? GUARDA : b.ef.escudo || b.ef.provoca || b.ef.defende ? 0.5 : 1);
}
function golpeia(L, a, id, alvo) {
  const x = GOLPES[id], meus = vivos(L, a.nosso), outros = vivos(L, !a.nosso); let alvos;
  if (x.alvo === 'todos') alvos = outros; else if (x.alvo === 'time') alvos = meus; else if (x.alvo === 'si') alvos = [a];
  else { const lista = x.alvo === 'aliado' ? meus : outros; alvos = [lista.find((u) => u.k === alvo) ?? lista[0]]; if (x.alvo === 'um') { const p = outros.find((u) => u.ef.provoca); if (p) alvos = [p]; } }
  diz(L, 'golpe', { k: a.k, id, alvos: alvos.map((u) => u.k), nome: a.nome });
  for (const b of alvos) {
    if (x.poder) {
      const e = encaixe(x.el, b.el), n = Math.max(1, Math.round(previsto(a, b, id) * (0.93 + L.sorte() * 0.14))), esp = b.ef.espelho, seguro = b.ef.defende && pesado(a, id), coberto = !!b.ef.escudo, meio = !!(b.ef.escudo || b.ef.provoca || b.ef.defende);
      delete b.ef.escudo; delete b.ef.espelho; fere(L, a, b, n, { forte: !meio && (x.poder >= 28 || n >= b.max * 0.3), combina: e > 1, resiste: e < 1, meio, tombado: !!b.ef.tombado, el: x.el });
      if (seguro && b.vida > 0) { b.folego = Math.min(FOLEGO_MAX, b.folego + 1); diz(L, 'efeito', { k: b.k, t: 'aguentou firme!', bom: true }); }
      if (esp && a.vida > 0) { diz(L, 'texto', { t: 'O Espelho devolve metade!' }); fere(L, b, a, Math.max(1, Math.round(n * 0.5)), { el: 'luz' }); }
      if (x.efeito === 'suga' && a.vida > 0) cura(L, a, x.bebe ?? 0.2);
      if (b.vida > 0 && ((x.efeito === 'lento' && b.am.includes('chumbo')) || (x.efeito === 'fraco' && b.am.includes('oculos')))) diz(L, 'efeito', { k: b.k, t: 'nem sentiu!', bom: true });
      else if (b.vida > 0 && x.efeito === 'lento') { b.t += espera(b, 0.45); diz(L, 'efeito', { k: b.k, t: 'atrasou' }); }
      if (b.vida > 0 && x.efeito === 'fraco') { b.ef.fraco = 2; diz(L, 'efeito', { k: b.k, t: 'ofuscado' }); }
      if (b.firme && b.vida > 0 && !b.ef.tombado && !coberto && abala(id)) desequilibra(L, a, b, abala(id));
    } else {
      if (x.cura) cura(L, b, x.cura * (a.mestre?.id === id ? a.mestre.k : 1));
      if (x.efeito) { b.ef[x.efeito] = ['agil', 'forte'].includes(x.efeito) ? 3 + (b === a ? 1 : 0) : 1; diz(L, 'efeito', { k: b.k, t: { provoca: 'aqui!', agil: 'rápido', forte: 'forte', escudo: 'protegido', espelho: 'espelho' }[x.efeito], bom: true }); }
    }
  }
}
// perder o equilíbrio: larga o que preparava. Cada tombo deixa mais firme, para ninguém ficar no chão a luta inteira
function desequilibra(L, a, b, n) {
  b.firme = Math.max(0, b.firme - n); diz(L, 'abala', { k: b.k, firme: b.firme }); if (b.firme) return;
  b.ef = { tombado: 1, ...(b.ef.fraco && { fraco: b.ef.fraco }) }; b.t = Math.max(b.t, a.t) + espera(b, 0.35); if (b.firmeza < 6) b.firmeza++;
  diz(L, 'tomba', { k: b.k, nome: b.nome, perdeu: pesado(b, b.plano.id) || !GOLPES[b.plano.id].poder ? GOLPES[b.plano.id].nome : null });
  if (a.am.includes('toco') && a.vida > 0) { a.folego = Math.min(FOLEGO_MAX, a.folego + 2); diz(L, 'efeito', { k: a.k, t: '+2 de fôlego!', bom: true }); }
}
function cura(L, u, q) { if (u.am.includes('potinho')) q *= 1.33; q *= L.n > 90 ? Math.max(0.1, 1 - (L.n - 90) / 60) : 1; const c = Math.min(u.max - u.vida, Math.round(u.max * q)); u.vida += c; diz(L, 'cura', { k: u.k, n: c, vida: u.vida }); }
function comeca(u) { delete u.ef.provoca; delete u.ef.defende; } // o que dura até a vez de novo
function termina(L, u, peso) {
  L.n++; if (u.am.includes('hortela') && u.vida > 0 && u.vida < u.max) cura(L, u, 0.05);
  for (const e of ['agil', 'forte', 'fraco']) if (u.ef[e] && --u.ef[e] <= 0) delete u.ef[e];
  u.t += espera(u, peso);
  if (!vivos(L, false).length) L.fim = 'venceu'; else if (!vivos(L, true).length) L.fim = 'perdeu';
  if (!L.fim) for (const o of vivos(L, false)) { const x = GOLPES[o.plano.id], b = o.plano.alvo === null ? null : L.u[o.plano.alvo]; if (b && (b.vida <= 0 || (x.cura && b.vida >= b.max))) { o.conta--; planeja(L, o); } }
}
export const podeUsar = (u, id) => u.folego >= GOLPES[id].custo;
export const alvosDe = (L, u, id) => { const a = GOLPES[id].alvo; return a === 'um' ? vivos(L, !u.nosso) : a === 'aliado' ? vivos(L, u.nosso) : null; }; // null = não precisa escolher
export const alvosItem = (L, id) => L.u.filter((u) => u.nosso && (id === 'mel' ? u.vida <= 0 : u.vida > 0 && (id === 'fruta' ? u.vida < u.max : u.folego < FOLEGO_MAX)));

export function age(L, acao) { // a vez de um dos nossos
  L.eventos = []; const u = vez(L); if (L.fim || !u.nosso) return L.eventos;
  if (acao.tipo === 'fugir') { L.fim = 'fugiu'; return L.eventos; }
  if (acao.tipo === 'golpe') {
    const x = GOLPES[acao.id]; if (!podeUsar(u, acao.id)) return L.eventos; comeca(u);
    u.folego = Math.min(FOLEGO_MAX, u.folego - x.custo + (x.custo ? 0 : 2)); golpeia(L, u, acao.id, acao.alvo); if (u.am.includes('perola') && x.custo >= 4 && u.vida > 0) { u.folego = Math.min(FOLEGO_MAX, u.folego + 1); diz(L, 'efeito', { k: u.k, t: '+1 de fôlego!', bom: true }); } termina(L, u, x.peso);
  }
  if (acao.tipo === 'defender') { comeca(u); u.ef.defende = 1; u.folego = Math.min(FOLEGO_MAX, u.folego + 2); diz(L, 'texto', { t: `${u.nome} se protege e recupera o fôlego.` }); termina(L, u, 0.75); }
  if (acao.tipo === 'item') {
    const b = L.u[acao.alvo]; if (!L.itens[acao.id] || !alvosItem(L, acao.id).includes(b)) return L.eventos; comeca(u); L.itens[acao.id]--;
    diz(L, 'texto', { t: `${ITENS[acao.id].nome} para ${b.nome}!` });
    if (acao.id === 'fruta') cura(L, b, 0.5); if (acao.id === 'cha') { b.folego = Math.min(FOLEGO_MAX, b.folego + 4); diz(L, 'efeito', { k: b.k, t: 'fôlego!', bom: true }); }
    if (acao.id === 'mel') { b.t = Math.max(b.t, u.t) + espera(b, 0.6); diz(L, 'acorda', { k: b.k }); cura(L, b, 0.5); }
    termina(L, u, 0.8);
  }
  return L.eventos;
}
// a PRÉVIA: o que esta ação faria, sem fazer (para a tela): a fila nova, quem cairia e quem cansaria
export function previa(L, acao) {
  const c = { ...L, eventos: [], itens: { ...L.itens }, sorte: () => 0.5, u: L.u.map((u) => ({ ...u, ef: { ...u.ef }, plano: u.plano && { ...u.plano } })) }, ev = age(c, acao);
  return { fila: c.fim ? [] : fila(c), tomba: ev.filter((e) => e.tipo === 'tomba').map((e) => e.k), abala: ev.filter((e) => e.tipo === 'abala').map((e) => e.k), cansa: ev.filter((e) => e.tipo === 'cansou').map((e) => e.k) };
}
export function ageMato(L) {
  L.eventos = []; const u = vez(L); if (L.fim || u.nosso) return L.eventos;
  if (u.ef.tombado) { delete u.ef.tombado; u.firme = u.firmeza; planeja(L, u); diz(L, 'levanta', { k: u.k, nome: u.nome }); termina(L, u, 0.7); return L.eventos; }
  u.firme = Math.min(u.firmeza, u.firme + 1); const { id, alvo } = u.plano; golpeia(L, u, id, alvo);
  // o chefe, na metade da vida, muda de jeito: mais firme, mais rápido, e já prepara o golpe maior
  if (MATO[u.id]?.chefe && !u.fase && u.vida > 0 && u.vida <= u.max / 2) { u.fase = 1; u.firmeza = 6; u.firme = 6; u.pressa *= 1.15; u.conta = 2; diz(L, 'fase', { k: u.k, nome: u.nome, firme: u.firme }); }
  if (u.vida > 0) planeja(L, u); termina(L, u, GOLPES[id].peso); return L.eventos;
}
// ── depois da luta ──
export const premio = (L) => { const d = L.u.filter((u) => !u.nosso); return { xp: d.reduce((s, u) => s + Math.round((7 + 4 * u.nivel) * porteDe(u.id)), 0), moedas: d.reduce((s, u) => s + Math.round((2 + u.nivel) * porteDe(u.id)), 0) }; };
// o que às vezes se acha depois de vencer: coisas da mochila e, mais raro, a peça que aquela criatura deixa (cada uma tem a sua; as variantes deixam mais vezes; no máximo uma peça por luta)
export function achados(L, sorte = Math.random) {
  const r = []; for (const [id, q] of [['fruta', 0.24], ['cha', 0.14], ['mel', 0.05]]) if (sorte() < q) r.push({ id });
  for (const u of L.u) { const m = !u.nosso && MATO[u.id]; if (m?.deixa && sorte() < (m.de ? 0.1 : 0.045)) { r.push({ id: m.deixa }); break; } } return r;
}
export const contaLuta = (L) => { for (const u of L.u) if (u.nosso) { if (L.fim === 'venceu') { muda(u.ref, 'lutas', 1); muda(u.ref, 'laco', 2); if (u.ref.lutas % 5 === 0 && u.ref.cansou > 0) muda(u.ref, 'cansou', -1); } if (u.vida <= 0) { muda(u.ref, 'cansou', 1); muda(u.ref, 'laco', -2); } u.ref.mimo = true; } };
export const guardaVida = (L) => { for (const u of L.u) if (u.nosso) u.ref.vida = u.vida >= u.max ? null : u.vida; };
export function ganha(f, xp) {
  const r = { niveis: 0, aprendeu: [], forma: 0, estrela: false }; if (f.nivel < NV_MAX) f.xp += xp;
  const q = f.formas?.[f.forma]; if (q && q.nivel < NV_MAX) { const antes = vidaMax(f), e = estrelas(f); q.xp += xp; while (q.nivel < NV_MAX && q.xp >= xpPara(q.nivel)) { q.xp -= xpPara(q.nivel); q.nivel++; r.forma++; } if (q.nivel >= NV_MAX) q.xp = 0; if (f.vida) f.vida += vidaMax(f) - antes; r.estrela = estrelas(f) > e; }
  while (f.nivel < NV_MAX && f.xp >= xpPara(f.nivel)) {
    const antes = vidaMax(f); f.xp -= xpPara(f.nivel); f.nivel++; r.niveis++; const novos = [...(PARCEIROS[f.id].aprende[f.nivel] ?? [])];
    f.pontos++;
    f.golpes.push(...novos); r.aprendeu.push(...novos); if (f.vida) f.vida += vidaMax(f) - antes;
  }
  if (f.nivel >= NV_MAX) f.xp = 0; return r;
}
