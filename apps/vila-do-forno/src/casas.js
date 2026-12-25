// O INTERIOR DAS CASAS: as portas que se abrem, as trancadas, quem está lá dentro e o que há para olhar (os cenários: tools/casas.py; a história: HISTORIA.md, §8)
const R2 = Math.SQRT2, F = -Math.PI / 2;
// dentro de casa só se pisa no chão livre: a sala, o vão da porta, e fora dos móveis
function chaoCasa(x, y) {
  const m = this, [lado, p] = m.porta, G = 0.32, vao = lado === 'S' ? Math.abs(y - p) < 0.42 && x > 0 && x < m.a + 1.1 : Math.abs(x - p) < 0.42 && y < 0 && y > -m.b - 1.1;
  if (!(m.redonda ? Math.hypot(x, y) < m.redonda - G : Math.abs(x) < m.a - G && Math.abs(y) < m.b - G) && !vao) return null;
  return m.caixas.some(([a, b, c, d]) => x > a - 0.2 && x < b + 0.2 && y > c - 0.2 && y < d + 0.2) ? null : 0;
}
// casa(nome, onde fica, por onde se sai, a porta [lado, posição, distância], o resto)
const casa = (nome, lugar, sai, [lado, p, fim], o) => ({ nome, W: 800, H: 800, CY: 0.9, interior: true, de: lugar, alt: chaoCasa, inicio: lado === 'S' ? [fim - 0.85, p] : [p, 0.85 - fim], passagens: [{ p: lado === 'S' ? [fim + 0.8, p] : [p, -fim - 0.8], r: 0.62, para: lugar, pos: sai }], ...o });
// coisa: [x, y, alcance, o que o botão diz, falas]. As falas: uma lista de frases (ou [frase, quem]), ou uma função do que já aconteceu.
// ganha: [itens ou moedas, quantos, o aviso] só na primeira vez · dorme: oferece descanso
export const CASAS = {
  casa_heroi: casa('A sua casa', 'vila', [-7.75, -5.3], ['S', -1.5, 4.1], {
    lumes: [[0.3, 2.3, 0.5, 0.26, 80], [-3.7, 0.6, 0.95, 0.2, 60]],
    coisas: [
      { p: [-1.6, 2.2], r: 0.3, rot: 'Ver a sua cama', falas: ['A sua cama, do jeito que você deixou: um ninho.'], dorme: true },
      { p: [-1.6, -1.0], r: 0.3, rot: 'Ver a outra cama', falas: ['A outra cama. Sempre esteve aqui, com o lençol esticado.', 'Você troca o lençol dela toda semana. Nunca se perguntou por quê.'] },
      { p: [1.35, -0.55], r: 0.75, rot: 'Ver a mesa', falas: ['Duas canecas azuis: a sua, e a que apareceu na porta. Fazem par até no lascado da borda.'] },
      { p: [3.2, 2.7], r: 0.3, rot: 'Ver os riscos no batente', falas: ['Riscos de altura no batente, de duas cores. Os vermelhos param na sua altura.', 'Os azuis vão um palmo acima. Deve ser de quem morou aqui antes.'] },
      { p: [2.0, 2.7], r: 0.2, rot: 'Ver os bichinhos de barro', falas: ['Quatro bichinhos de barro, feitos por mão de criança. Dois têm as marcas dos seus dedos.', 'Os outros dois têm marcas de dedos maiores.'] },
      { p: [0.35, 2.3], r: 0.2, rot: 'Ver o fogão', falas: ['Sopa. Você fez para dois, de novo.'] },
      { p: [-1.9, -2.6], r: 0.35, rot: 'Abrir o baú', k: 'bau', falas: ['No baú há um casaco grande demais para você.'], antes: ['Um casaco grande demais para você. E, embaixo dele, um pote de mel bem embrulhado.'], ganha: ['mel', 1, 'Você guardou 1 pote de mel.'] },
    ],
  }),
  casa_tome: casa('A casa do Tomé', 'vila', [-8.2, 3.95], ['S', -0.4, 4.1], {
    lumes: [[1.1, 2.3, 0.5, 0.26, 80], [0.72, -0.7, 1.0, 0.18, 50]],
    gente: [{ fig: 44, p: [2.05, 1.25], d: 0, nome: 'Dona Filó', k: 'filo', primeira: (e) => [`${e.heroi.nome}! Entre, entre. Já comeu? Vou pôr dois pratos, um para você e um para o...`, '...', 'Para o quê, mesmo? Ih, esta cabeça. Um prato. É um prato só.'], falas: [['O Tomé está na feira, não está? Se ele sumir, procure no caminho errado. Ele é muito fiel ao caminho errado.'], ['Aquele ursinho, o Bolota, vive me trazendo avelã. E vive olhando para o Tomé. Bicho engraçado.'], ['Fui eu que colei as setas no chão. Agora ele acha a cama. Falta achar a porta.']] }],
    coisas: [
      { p: [-3.4, 0.2], r: 0.4, rot: 'Ver o mapa das entregas', falas: ['A rota de entregas do Tomé. A linha sai da porta, dá onze voltas na vila e termina na cozinha.'] },
      { p: [-1.75, -0.3], r: 0.1, rot: 'Ver as setas no chão', falas: ['Setas de papel, da porta até a cama. Numa delas alguém escreveu: «É POR AQUI, TOMÉ».'] },
      { p: [-1.6, 2.2], r: 0.3, rot: 'Ver os chapéus', falas: ['Três chapéus de palha iguais. O quarto está na cabeça do Tomé. Ele jura que perdeu.'] },
      { p: [2.8, 2.5], r: 0.3, rot: 'Ver os barris', k: 'barris', falas: ['Fruta até a borda. Dona Filó finge que não conta.'], antes: [['Leve, leve! Tem fruta até no travesseiro do Tomé.', 'Dona Filó']], ganha: ['fruta', 2, 'Você guardou 2 frutas doces.'] },
    ],
  }),
  casa_ola: casa('A casa da Dona Olá', 'vila', [1.5, 9.9], ['F', 1.0, 3.6], {
    lumes: [[-1.9, 2.4, 0.5, 0.26, 80]],
    coisas: [
      { p: [-1.6, 2.2], r: 0.3, rot: 'Ler os bilhetes', falas: ['Bilhetes por toda parte, com letra caprichada: «porta», «janela», «fogão».', 'Um deles, sozinho, perto da cama: «você mora aqui».'] },
      { p: [-3.2, -0.9], r: 0.2, rot: 'Ver a tigela', falas: ['Uma tigela que quebrou e foi colada com ouro. Ficou mais bonita do que inteira.'] },
      { p: [-3.2, -2.0], r: 0.2, rot: 'Ver a figura branca', falas: ['Uma figura de porcelana, de pescoço comprido. É lindíssima. Quem fez parou antes do rosto.'] },
      { p: [1.9, 1.35], r: 0.55, rot: 'Ver o torno', falas: ['Um torno de oleiro, debaixo de um pano. O pano tem pó. O torno, não.'] },
      { p: [-0.2, 3.0], r: 0.35, rot: 'Ver as vassouras', falas: ['Cinco vassouras. Cada uma tem um bilhete: «esta é a nova».'] },
      { p: [-0.35, -0.75], r: 0.7, rot: 'Ver as penas', falas: ['Um vaso com penas brancas, compridas. Nenhum bicho da vila tem penas assim.'] },
      { p: [-2.7, -2.7], r: 0.5, rot: 'Ver a almofada', falas: ['Uma almofada cheia de pelo azul. É aqui que o Cobalto dorme, quando acha que ninguém está olhando.'] },
      { p: [2.95, 3.0], r: 0.3, rot: 'Ver a estante', falas: ['Livros de ofício, gastos de tanto uso. Em todos, o nome da dona foi raspado da capa.'] },
    ],
  }),
  casa_pier: casa('A casa do píer', 'vila', [10.1, 0.3], ['F', 0.6, 3.1], {
    lumes: [[0.25, 1.9, 0.5, 0.26, 80]],
    gente: [{ fig: 45, p: [1.55, 0.85], d: 7, nome: 'Seu Damião', k: 'damiao', primeira: () => ['Ah, vocês dois! Entrem, que o vento...', '...', 'Dois? Eu disse dois? É a maresia. Entre, entre. E leve um chá, que a estrada é fria.'], ganha: ['cha', 2, 'Você guardou 2 chás.'], falas: [['Quando era pequeno, você vinha fazer barquinho de papel com o... Vinha aqui fazer barquinho. Aquele da janela ainda é seu.'], ['O barco do píer é meu. Pode usar. Só não conte para ele que está velho.'], ['Na maré baixa aparece uma gruta na pedra, do outro lado da água. A nado ninguém chega. Só com um Feito que navegue.']] }],
    coisas: [
      { p: [-3.0, 1.2], r: 0.3, rot: 'Ver o barquinho de papel', falas: ['Um barquinho de papel, já amarelo. Dentro há dois nomes a lápis.', 'Um é o seu. O outro, o sol apagou.'] },
      { p: [-1.7, 2.3], r: 0.35, rot: 'Olhar pela luneta', falas: ['Dá para ver a Estrada do Barreiro inteira. E, bem mais longe, uma fumaça onde não mora ninguém.'] },
      { p: [-2.4, -1.2], r: 0.3, rot: 'Ver a rede', falas: ['A rede balança sozinha. É o mar, embaixo do assoalho.'] },
      { p: [2.0, 2.7], r: 0.2, rot: 'Ver os peixes', falas: ['Peixes secando num cordão. O Cobalto conhece cada um pelo nome.'] },
    ],
  }),
  casa_forno: casa('O grande forno', 'vila', [-4.95, 14.2], ['S', -0.6, 4.2], {
    boca: [-0.62, 0.62, 1.15], piso: 'pedra',
    coisas: [
      { p: [-0.75, 0.75], r: 0.75, rot: 'Olhar o fogo do forno', falas: ['O fogo mais velho da vila. Você olha para ele, e parece que ele olha de volta.', 'Na sua lanterna, a Brasa se aninha. Como quem chegou em casa.'] },
      { p: [1.55, -2.7], r: 0.5, rot: 'Ler o caderno do Brás', falas: ['Uma linha por dia, com o nome de cada Feito que nasceu.', 'Dois anos atrás, falta uma página. Foi arrancada com muito cuidado.'] },
      { p: [-0.4, -2.7], r: 0.45, rot: 'Ver a cama do Brás', falas: ['Curta demais para ele. Os pés ficam para fora, virados para o forno. Ele diz que é de propósito.'] },
      { p: [2.7, 2.2], r: 0.35, rot: 'Ver as pás', falas: ['Três pás. A do meio tem nome: «Por Precaução».'] },
      { p: [-3.2, -1.3], r: 0.3, rot: 'Ver os jarros', falas: ['Jarros à espera do fogo. Um é torto, com marcas de mãos pequenas.', 'Você põe a mão em cima. Serve numa das marcas. Na outra, não.'] },
      { p: [0.6, 3.2], r: 0.35, rot: 'Mexer nas cinzas', k: 'cinzas', falas: ['Só cinza morna. O cheiro de doce ficou.'], antes: ['Na cinza morna, duas frutas assando devagar. O Brás esqueceu, ou deixou para quem procura.'], ganha: ['fruta', 2, 'Você guardou 2 frutas doces.'] },
    ],
  }),
  casa_jatoba: casa('A casa da Dona Jatobá', 'nogueiral', [-3.95, -15.5], ['S', 0.2, 4.0], {
    lumes: [[-2.35, 2.3, 0.5, 0.26, 80]],
    coisas: [
      { p: [1.55, -2.4], r: 0.5, rot: 'Ver o berço', falas: ['Um berço, bem-feito e bem lixado. Dona Jatobá diz que é encomenda.', 'De quem? Ela não lembra. Faz anos que espera virem buscar.'] },
      { p: [-3.0, -1.75], r: 0.5, rot: 'Ver a bancada', falas: ['Bichinhos de madeira pela metade. O mais novo já tem cara de quem vai dar trabalho.'] },
      { p: [-0.35, 2.6], r: 0.4, rot: 'Ver os pães', k: 'paes', falas: ['Pão de castanha. O cheiro já alimenta.'], antes: ['Pão de castanha, ainda quente. Ao lado, um saquinho de chá e um bilhete: «para a viagem».'], ganha: ['cha', 1, 'Você guardou 1 chá.'] },
      { p: [-1.5, 2.2], r: 0.3, rot: 'Ver a cama', falas: ['Dona Jatobá disse que a casa é de vocês. A cama também.'], dorme: true },
      { p: [0.75, 0.35], r: 0.75, rot: 'Ver a mesa', falas: ['Três banquinhos para uma pessoa só. «Um dia enche», ela diz.'] },
    ],
  }),
  casa_pinho: casa('A casa do Pinho', 'nogueiral', [12.5, -10.55], ['F', 0.7, 3.0], {
    lumes: [[1.95, 1.8, 0.5, 0.26, 80]],
    coisas: [
      { p: [-1.6, 1.2], r: 0.7, rot: 'Ver a cama de noz', falas: ['A cama do Pinho é meia casca de noz gigante. A outra metade ele ainda procura.'] },
      { p: [0.6, -0.4], r: 0.7, rot: 'Ler as contas', falas: ['As contas do Pinho. «Vendi três nozes. Comi onze.» Todo dia é igual.'] },
      { p: [-2.3, -1.9], r: 0.5, rot: 'Ver as nozes', k: 'nozes', falas: ['Nozes do tamanho de uma panela. Nenhuma chacoalha.'], antes: ['Uma das nozes chacoalha. Dentro, vinte moedas e um bilhete: «achou, é seu».'], ganha: ['moedas', 20, 'Você guardou 20 moedas.'] },
      { p: [0.35, 2.3], r: 0.35, rot: 'Ver os potes', falas: ['Potes de mel com o nome de quem vai comprar. Um deles já tem o seu.'] },
    ],
  }),
  // ── Candeia ──
  casa_cira: casa('A casa da Dona Cira', 'candeia', [-9.06, -13.72], ['F', 0.8, 3.5], {
    lumes: [[-3.4, -1.0, 1.6, 0.3, 120], [-1.1, 2.3, 0.5, 0.26, 80]],
    coisas: [
      { p: [-3.4, -1.0], r: 1.3, rot: 'Ver as lamparinas', falas: ['Uma parede de lamparinas miúdas. Embaixo de cada uma, um nome escrito à mão.', 'Cinco estão apagadas. São as casas em que se chora mais alto.', 'No fim da última fila há uma sem nome. Está limpa, com óleo até a boca.'] },
      { p: [2.8, 2.95], r: 0.5, rot: 'Ver os sapatos', falas: ['Dois pares de sapatos de dançar. Os vermelhos estão gastos na ponta.', 'Os pretos, bem maiores, estão gastos no calcanhar. Dona Cira usa como peso de porta.'] },
      { p: [1.75, 3.2], r: 0.3, rot: 'Ver o retrato', falas: ['Duas pessoas num cais, de mãos dadas. O pintor caprichou nela.', 'Dele, só pintou as costas. Ou alguém virou.'] },
      { p: [0.55, 3.0], r: 0.6, rot: 'Ver os bolinhos', k: 'bolinhos', falas: ['Bolinho de taboa. Tem gosto de pão que tomou chuva, e é bom.'], antes: ['Bolinhos de taboa, ainda mornos. Um potinho de mel do lado, e a letra de Dona Cira: «leve, estou de olho».'], ganha: ['mel', 1, 'Você guardou 1 pote de mel.'] },
      { p: [-1.7, 2.35], r: 0.3, rot: 'Ver a cama', falas: ['Uma cama larga demais para uma pessoa. Ela dorme bem na beirada.'], dorme: true },
      { p: [0.8, -0.5], r: 0.8, rot: 'Ver a mesa', falas: ['Pavios, tesoura e um caderno: «Hoje, trinta anos de Candeia acesa. Devia ter festa. Não lembro com quem.»'] },
    ],
  }),
  casa_anselmo: casa('A casa do Seu Anselmo', 'candeia', [17.395, -0.86], ['F', 0.2, 3.1], {
    lumes: [[-0.85, 1.9, 0.5, 0.26, 80]],
    coisas: [
      { p: [0.55, 0], r: 0.85, rot: 'Ver o barquinho', falas: ['Um barquinho de madeira, com a vela costurada à mão. Na proa, em letra torta: «Volta Logo».', 'A letra é de criança.'] },
      { p: [-1.3, 1.95], r: 0.3, rot: 'Ver as camas', falas: ['A de baixo está um ninho. A de cima é pequena, com o cobertor amarelo esticado sem uma ruga.'], dorme: true },
      { p: [2.6, 2.7], r: 0.4, rot: 'Ver as varas', falas: ['Duas varas de pescar. A pequena tem uma fita amarrada na ponta, para não perder.'] },
      { p: [-3.2, -1.95], r: 0.6, rot: 'Ver a rede', falas: ['A rede tem mais remendo do que rede. Seu Anselmo diz que ela conhece cada peixe pelo nome.'] },
      { p: [2.95, 1.2], r: 0.45, rot: 'Abrir o baú', k: 'bau_anselmo', falas: ['Uma capa de chuva amarela, de criança. Serviria na Nina, se fosse um pouco maior.'], antes: ['Uma capa de chuva amarela, de criança. No bolso, três frutas doces embrulhadas para viagem.'], ganha: ['fruta', 3, 'Você guardou 3 frutas doces.'] },
      { p: [1.55, 2.8], r: 0.3, rot: 'Ver o quadro', falas: ['Um barco no meio do azul, bem pequeno. Quem olha de perto vê duas pessoas nele.', 'Quem olha de longe vê uma só.'] },
    ],
  }),
};
// ── as portas, vistas de fora: a que abre leva a uma casa; a trancada responde alguma coisa ──
const porta = (x, y, r, a) => [x + (r + 0.45) * Math.cos(a), y + (r + 0.45) * Math.sin(a)], uv = (u, v, r, a) => porta((u - v) / R2, (u + v) / R2, r, a);
export const PORTAS = {
  vila: [
    { p: porta(-10.8, -5.4, 2.35, 0), para: 'casa_heroi', rot: 'Entrar em casa' }, { p: porta(-11.2, 4.3, 2.1, -0.12), para: 'casa_tome', rot: 'Entrar na casa do Tomé' }, { p: porta(1.6, 13, 2.35, F), para: 'casa_ola', rot: 'Entrar na casa da Dona Olá' }, { p: porta(10, 2.4, 1.45, F), para: 'casa_pier', rot: 'Entrar na casa do píer' }, { p: porta(-8.6, 14.6, 3.03, -0.1), para: 'casa_forno', rot: 'Entrar no grande forno' },
    { p: porta(-19.5, 1.5, 2.0, 0), diz: 'Trancada. Na porta, um bilhete: «Fui pescar. Se eu não voltar, os peixes ganharam.»' }, { p: porta(-19, -5, 1.9, 0), diz: 'Ninguém em casa. Lá dentro, um relógio bate as horas para as paredes.' }, { p: porta(-2.6, 22, 2.2, F), diz: 'Você bate. Uma voz responde «não tem ninguém!», e a luz se apaga.' }, { p: porta(-24, 14.9, 1.6, F), diz: 'Trancada por dentro e por fora. Quem mora aqui leva isso muito a sério.' },
  ],
  nogueiral: [
    { p: uv(-15.6, -6.4, 1.75, 0), para: 'casa_jatoba', rot: 'Entrar na casa da Dona Jatobá' }, { p: uv(2.6, -14.2, 1.65, F + 0.25), para: 'casa_pinho', rot: 'Entrar na casa do Pinho' },
    { p: uv(-15.4, 2.6, 1.6, F + 0.2), diz: 'Trancada. Do outro lado alguém ronca feito um serrote.' }, { p: uv(2.9, -1.6, 1.55, F - 0.1), diz: 'Ninguém em casa. Na porta, uma plaquinha: «Volto quando as folhas caírem.»' }, { p: uv(8.7, -2.8, 1.9, F), diz: 'O tapete diz «bem-vindos». A fechadura não concorda.' }, { p: uv(-14.4, -13, 1.75, -0.1), diz: 'Você bate, e a noz inteira faz toc. Ninguém em casa.' }, { p: uv(-20.6, -1, 1.7, -0.2), diz: 'Trancada. Pela fresta saem um cheiro de castanha e uma risadinha.' },
  ],
  candeia: [
    { p: uv(-14.4, -1.2, 1.85, F + 0.1), para: 'casa_cira', rot: 'Entrar na casa da Dona Cira' }, { p: uv(13.6, -11.0, 1.85, F), para: 'casa_anselmo', rot: 'Entrar na casa do Seu Anselmo' },
    { p: uv(-13.6, -12.2, 1.7, -0.1), diz: 'Alguém soluça lá dentro: «A receita... era canela! Era canela o tempo todo!»' }, { p: uv(14.6, 1.8, 1.75, F - 0.05), diz: 'Você bate. Uma voz fanha responde: «Agora não. Estou me lembrando do meu primeiro cachorro. E do segundo.»' },
    { p: uv(-9.4, 12.4, 1.7, 0), diz: 'Trancada. Na porta, uma lista: «coisas que esqueci». Está quase toda riscada.' }, { p: uv(8.6, 13.6, 1.7, F + 0.1), diz: 'Ninguém atende. Lá dentro, alguém assobia a mesma música, para, e começa de novo.' },
  ],
};
