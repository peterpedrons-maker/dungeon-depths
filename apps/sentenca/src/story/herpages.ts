// O caderno de "a que veio antes" (HISTORIA.md): outra condenada, que não saiu dali. O jogador acha o caderno dela no Poço (DESIGN.md §183; antes, na sala 2) e continua escrevendo nele.
// Algumas folhas foram ARRANCADAS e estão espalhadas pela Casa; achadas, voltam para o lugar. Na voz dela (às vezes certa, às vezes não), nos três
// idiomas (src/i18n.ts): o inglês e o espanhol são a voz dela em cada língua, não tradução palavra por palavra.
import { T, type Tx } from '../i18n';
import { CAP2, CAP3, CAP4, CAP5, CAP6 } from '../scene/plan';

// (cada folha: no máximo 13 linhas de 16 letras na página, NOS TRÊS IDIOMAS; o que passa disso é cortado. Se não couber, enxugar a tradução, nunca o português)
export interface HerPage {
  id: string;
  // (onde se acha cada folha fica num COMENTÁRIO `// onde:` acima dela, para o autor: como texto, ia para o pacote do jogo e da demo, e
  // quem lesse o código achava onde estão as folhas secretas; Pedro, 16/12)
  body: Tx[];
}

// O RELATO dela: as duas primeiras páginas do caderno, logo depois do índice (é a primeira coisa que o jogador lê). Ela não sabe o que está
// acontecendo; conta o que vê e para no meio da frase. Cada página tem no máximo 13 linhas de 16 letras (a página é estreita; as duas estão cheias).
// É LENDO o relato que o jogador descobre que o caderno é de outra pessoa, uma mulher, condenada ("condenada" é a marca); antes, o tutorial não diz "ela".
// (Em inglês o adjetivo não tem gênero: a marca é "a condemned woman", que ecoa o "condemned man" da língua. Em espanhol, "condenada", como no português.)
// ("Dizem que" é como ela mesma lê a marca de BOATO, p3: sem saber, ecoa a 1ª frase do dado, VOCÊ CONDENADO BOATO. Não revela nada; só se relê no fim.
// Em inglês "They say", em espanhol "Dicen que"; o mesmo sujeito sem rosto de "Leram algo comprido para mim": "They read me", "Me leyeron".)
// ("A Casa apagou tudo": a luz e a memória. Em inglês "blacked it all out", que é escurecer e também perder a memória; em espanhol "apagó todo".)
export const HER_RELATO: Tx[][] = [
  [
    T('Não sei mais que dia é.', "I've lost track of the days.", 'Ya no sé qué día es.'),
    T('A Casa apagou tudo de novo.', 'The House blacked it all out again.', 'La Casa apagó todo otra vez.'),
    T('Acordei embaixo da luz. Sempre embaixo da luz.', 'I woke under the light. Always under the light.', 'Desperté debajo de la luz. Siempre debajo de la luz.'),
    T('Leram algo comprido para mim.', 'They read me something long.', 'Me leyeron algo largo.'),
  ],
  [
    T('Dizem que estou condenada.', "They say I'm a condemned woman.", 'Dicen que estoy condenada.'),
    T(
      'Conto tudo. Os passos, os braseiros, as vezes que o dado me olha.',
      'I count everything. Steps, braziers, the times the die looks at me.',
      'Cuento todo. Los pasos, los braseros, las veces que el dado me mira.',
    ),
    T('Se alguém achar isto, não acredite em tudo o que eu', "If anyone finds this, don't believe everything I", 'Si alguien encuentra esto, no creas todo lo que yo'),
  ],
];

// as folhas arrancadas, na ordem do caderno (os buracos ficam no lugar delas até serem achadas). A ordem é a do caminho da Casa (sala 3 → sala 20):
// ela escrevia por onde passava. No capítulo 1 são 18: as 7 primeiras e as 11 (p8 a p18) dos segredos que não guardam gema (story/gems.ts).
// Fios que atravessam as folhas, sempre de leve e sem resolver (HISTORIA.md H3, "As folhas dela no capítulo 1"). Ninguém manda contar nada: ela fica embaixo da
// LUZ do teto sem saber por quê (p8), conta tudo, por mania, até as luzes (p7), e um dia para de contar (p18); acha PEDRAS que brilham e não sabe onde pôr
// (p10); sonha dentro de uma mão fechada (p13); lembra de cair de muito alto, com a luz redonda lá em cima (p16). (Pedido do Pedro: a p8 antiga, "vou anotar
// os furos, só os redondos", entregava o fim; tudo aqui tem de ser ambíguo e discreto.) Os fios valem nos três idiomas: a mão é "closed hand"/"mano cerrada"
// (não "fist"/"puño": é a mão que sacode o dado), a luz é sempre "light"/"luz", e o "apagar" da Casa é o mesmo verbo em cada língua (p4, p5, o relato).
export const HER_PAGES: HerPage[] = [
  // A NOTA (HISTORIA.md, E5): a primeira folha depois do relato, e a única arrancada que não está em parte nenhuma do capítulo 1. O buraco dela fica
  // à vista desde o começo, logo depois de "não acredite em tudo o que eu"; ela cai do Escrivão no capítulo 5 e continua a frase do relato ("escrevi.").
  // Não conta na contagem de folhas do índice até ser achada (pages.ts). O último parágrafo desbota e perde letra (efeito de desenho, a fazer no cap. 5).
  // [TRAD] a costura com o relato: "o que eu / escrevi.", "everything I / wrote.", "todo lo que yo / escribí."; "risquinho/little line/rayita" como na p3.
  {
    id: 'nota',
    // onde: 'cap. 5 (sala ~6 de 16): cai do Escrivão e escorrega pela pedra polida até o jogador (HISTORIA.md, E5)'
    body: [
      T('escrevi.', 'wrote.', 'escribí.'),
      T(
        'Na parede lisa não lembrei a palavra. Pus o risquinho com os dois pontos em cima.',
        'At the smooth wall I forgot the word. I drew the little line with two dots on top.',
        'En la pared lisa olvidé la palabra. Puse la rayita con dos puntos arriba.',
      ),
      T(
        'A Casa aceitou. A mão escreve sozinha. Perco uma letra por',
        'The House took it. My hand writes alone. I lose a letter a',
        'La Casa la aceptó. La mano escribe sola. Pierdo una letra por',
      ),
    ],
  },
  {
    id: 'p8',
    // onde: 'A Lousa (sala 3; o nicho atrás da coluna esquerda, depois de escrever CINCO no soquete frio sob o dado de cinco pontos)'
    body: [
      T('Tem luz entrando pelo teto aqui também.', "There's light coming in through the ceiling here too.", 'Aquí también entra luz por el techo.'),
      T(
        'Fiquei parada embaixo dela um tempo. Não sei esperando o quê.',
        "I stood under it for a while. Waiting for I don't know what.",
        'Me quedé parada debajo de ella un rato. Esperando no sé qué.',
      ),
    ],
  },
  {
    id: 'p9',
    // onde: 'O Fio de Fogo (sala 4; o nicho sob o balcão, o segredo FAZER)'
    body: [
      T('Escrevi no chão com fogo e uma parede se abriu.', 'I wrote on the floor with fire and a wall opened.', 'Escribí en el suelo con fuego y se abrió una pared.'),
      T(
        'Não sei o que eu disse. Espero que não tenha sido contra mim.',
        "I don't know what I said. I hope it wasn't against me.",
        'No sé qué dije. Espero que no haya sido contra mí.',
      ),
    ],
  },
  {
    id: 'p1',
    // onde: 'Corredor dos Nichos (o nicho vazio, depois de escrever QUATRO)'
    // ("pena": dó e castigo, nos dois sentidos; o espanhol guarda os dois, o inglês fica com "pity" e põe o castigo no "keeping score")
    body: [
      T(
        'O dado me olha quando eu erro. Não sei se é pena ou se é conta.',
        "The die looks at me when I'm wrong. I don't know if it's pity or if it's keeping score.",
        'El dado me mira cuando me equivoco. No sé si es pena o si lleva la cuenta.',
      ),
      T(
        'Hoje acendi quatro e a Casa ficou quieta. Quando ela fica quieta, acho que é porque acertei.',
        'Today I lit four and the House went quiet. When it goes quiet, I think it means I got it right.',
        'Hoy encendí cuatro y la Casa se quedó callada. Cuando se calla, creo que es porque acerté.',
      ),
    ],
  },
  {
    id: 'p2',
    // onde: 'Pátio da Cisterna (numa câmara lateral)'
    body: [
      T(
        'Os pontos são números. Eu já sabia disso antes de cair aqui?',
        'The dots are numbers. Did I know that before I fell in here?',
        'Los puntos son números. ¿Ya lo sabía antes de caer aquí?',
      ),
      T(
        'Contei os nichos três vezes. Um está vazio. Aqui tudo falta um pedaço. Eu também?',
        'I counted the niches three times. One is empty. Everything here is missing a piece. Me too?',
        'Conté los nichos tres veces. Uno está vacío. Aquí a todo le falta un pedazo. ¿A mí también?',
      ),
    ],
  },
  {
    id: 'p10',
    // onde: 'A Casa Escreve (sala 6; a constelação C1: o nicho da parede esquerda, perto da entrada)'
    body: [
      T('Achei uma pedra que brilha sozinha. Guardei.', 'I found a stone that glows on its own. I kept it.', 'Encontré una piedra que brilla sola. La guardé.'),
      T('Não serve em porta nenhuma. Não sei onde pôr.', "It doesn't fit any door. I don't know where to put it.", 'No sirve en ninguna puerta. No sé dónde ponerla.'),
    ],
  },
  {
    id: 'p3',
    // onde: 'O Que a Casa Confirma (junto da grade)'
    body: [
      T(
        'Quase a mesma frase, duas vezes. A Casa fez uma e apagou a outra.',
        'Almost the same sentence, twice. The House did one and put out the other.',
        'Casi la misma frase, dos veces. La Casa hizo una y apagó la otra.',
      ),
      T(
        'Acho que o risquinho com o ponto no meio quer dizer "é verdade". O de ponto em cima, "dizem que".',
        'The little line with the dot in the middle means "it\'s true", I think. With the dot on top, "they say".',
        'Creo que la rayita con el punto en medio quiere decir "es verdad". La del punto arriba, "dicen que".',
      ),
    ],
  },
  {
    id: 'p4',
    // onde: 'Os Banhos Secos (num banco da câmara de banho do oeste)'
    // (ERRO PLANTADO, decidido: ela está enganada; A Ponte de Frases e o Tribunal mostram que o talhado também pode ser boato)
    body: [
      T(
        'O que está talhado não mente. O que alguém só disse, às vezes mente.',
        "What is carved doesn't lie. What someone only said, sometimes lies.",
        'Lo que está tallado no miente. Lo que alguien solo dijo, a veces miente.',
      ),
      T(
        'Acendi uma frase de boato e a Casa me apagou, como a uma vela.',
        'I lit a rumor and the House snuffed me out, like a candle.',
        'Encendí un rumor y la Casa me apagó, como a una vela.',
      ),
    ],
  },
  {
    id: 'p11',
    // onde: 'Os Banhos Secos (sala 9; sobe do ralo da piscina mais funda, com exatamente DOIS braseiros acesos)'
    body: [
      T('Desci na piscina funda. Seca há muito tempo.', 'I went down into the deep pool. Dry for a long time.', 'Bajé a la piscina honda. Seca hace mucho tiempo.'),
      T(
        'Eu também. Não tenho sede, nem fome, desde que cheguei.',
        "Me too. I haven't been thirsty, or hungry, since I got here.",
        'Yo también. No tengo sed, ni hambre, desde que llegué.',
      ),
    ],
  },
  {
    id: 'p12',
    // onde: 'Os Banhos Secos (sala 9; o nicho atrás do estandarte de BOATO bordado, depois que ele queima)'
    // (ERRO PLANTADO, de pavio longo: o dado PODE mentir, HISTORIA.md "O dado: o Boato"; quando ele mentir pela 1ª vez, esta folha vira o engano dela)
    // (é o mesmo dado que o jogador carrega: o dado era o dela, HISTORIA.md B7; a mentira chega no cap. 3)
    // (em inglês, "to see if it would die" faria trocadilho com "die", o dado; fica "to see if I could kill it", que leva bem ao "I said sorry")
    body: [
      T(
        'Joguei o dado no fogo para ver se ele morria. Voltou para a minha mão, quente.',
        'I threw the die in the fire to see if I could kill it. It came back to my hand, hot.',
        'Tiré el dado al fuego para ver si se moría. Volvió a mi mano, caliente.',
      ),
      T('Pedi desculpa. Ele nunca mentiu para mim.', "I said sorry. It's never lied to me.", 'Le pedí perdón. Nunca me mintió.'),
    ],
  },
  {
    id: 'p13',
    // onde: 'O Pano (sala 10; a constelação C2, os frisos do teto: o nicho da parede direita, perto da entrada)'
    body: [
      T(
        'Dormi perto de um braseiro. Sonhei que estava dentro de uma mão fechada. Ela me sacudia.',
        'I slept near a brazier. I dreamed I was inside a closed hand. It was shaking me.',
        'Dormí cerca de un brasero. Soñé que estaba dentro de una mano cerrada. Me sacudía.',
      ),
      T('Acordei tonta, com gosto de poeira.', 'I woke up dizzy, tasting dust.', 'Desperté mareada, con sabor a polvo.'),
    ],
  },
  {
    id: 'p14',
    // onde: 'A Biblioteca (sala 11; a constelação C-Bib, a página da mesa do Escrivão: o nicho do Átrio, parede do fundo, à esquerda da porta)'
    // (o "de capuz" é o Escrivão ANTERIOR, o 5º, que escrevia a sentença DELA; hoje é o Contador (HISTORIA.md B5). "Dele"/"his" certos: era um
    // homem. O texto não muda; para o jogador, continua parecendo o Escrivão de sempre, e isso segura o palpite cedo demais)
    body: [
      T(
        'O de capuz escreve de costas, sem parar. Nunca vi o rosto dele.',
        "The hooded one writes with his back turned, never stopping. I've never seen his face.",
        'El de capucha escribe de espaldas, sin parar. Nunca le vi la cara.',
      ),
      T('Acho que escreve sobre mim. Não sei se isso é bom.', "I think he writes about me. I don't know if that's good.", 'Creo que escribe sobre mí. No sé si eso es bueno.'),
    ],
  },
  {
    id: 'p15',
    // onde: 'A Biblioteca (sala 11; o nicho da Sala de Aula, aberto por uma das três lousas)'
    // (ERRO PLANTADO: nenhuma parede escreve o seis num glifo só, mas ele existe: é a portinha dos seis pontos da Escadaria e, na base 6 do Contador, UM ZERO)
    body: [
      T(
        'Contei nos dedos, como criança: um, dois, três, quatro, cinco.',
        'I counted on my fingers, like a child: one, two, three, four, five.',
        'Conté con los dedos, como los niños: uno, dos, tres, cuatro, cinco.',
      ),
      T(
        'Depois do cinco, nenhuma parede escreve nada. Acho que aqui o seis não existe.',
        'After five, no wall writes anything. I think there is no six here.',
        'Después del cinco, ninguna pared escribe nada. Creo que aquí el seis no existe.',
      ),
    ],
  },
  {
    id: 'p16',
    // onde: 'A Ponte de Madeira (sala 13; a constelação C3, as tochas da boca do fosso: a câmara no patamar da rampa)'
    body: [
      T(
        'Na beira do fosso, lembrei de cair. Não daqui. De muito mais alto.',
        'At the edge of the pit, I remembered falling. Not from here. From much higher.',
        'Al borde del foso, recordé que caía. No de aquí. De mucho más alto.',
      ),
      T('A luz ia ficando pequena lá em cima. Redonda.', 'The light kept getting smaller up there. Round.', 'La luz se iba haciendo pequeña allá arriba. Redonda.'),
    ],
  },
  {
    id: 'p5',
    // onde: 'A Galeria dos Condenados (no banco do fundo; a pista da sala do Escuro)'
    body: [
      T('Quando eu erro, a Casa apaga tudo.', "When I'm wrong, the House blacks it all out.", 'Cuando me equivoco, la Casa apaga todo.'),
      T(
        'Por um instante, no escuro, juro que vi alguma coisa brilhando no teto.',
        'For a moment, in the dark, I swear I saw something shining on the ceiling.',
        'Por un instante, a oscuras, juro que vi algo brillando en el techo.',
      ),
    ],
  },
  {
    id: 'p6',
    // onde: 'A Galeria dos Condenados (perto do desenho a giz do braseiro grande e do pequeno)'
    // (ela erra de novo: o glifo é PEQUENO; quem fez A Balança sabe)
    body: [
      T(
        'O ponto no meio, com as duas barras do lado, quer dizer UM.',
        'The dot in the middle, with the two bars beside it, means ONE.',
        'El punto en el medio, con las dos barras al lado, quiere decir UNO.',
      ),
      T('Tenho certeza.', "I'm sure of it.", 'Estoy segura.'),
    ],
  },
  {
    id: 'p17',
    // onde: 'A Galeria dos Condenados (sala 15; o nicho da câmara lateral, depois da ordem da lei: DOIS, TRÊS, UM)'
    // (ERRO PLANTADO: ela lê o UM de «UM BOATO IGUAL VERDADE» como artigo, "um boato é igual à verdade"; é o número: EXATAMENTE UM boato é verdade,
    // como a própria câmara acabou de mostrar. Somado ao erro da p4, "o talhado não mente", ela conclui que o que leram para ela é verdade, e para)
    // (o espanhol tem o mesmo "un" de artigo e de número; em inglês ela escreve "a rumor" onde a pedra diz UM, e o engano fica à vista de quem já lê o UM)
    body: [
      T(
        'Na câmara, a pedra diz: um boato é igual à verdade.',
        'In the chamber, the stone says: a rumor is equal to the truth.',
        'En la cámara, la piedra dice: un rumor es igual a la verdad.',
      ),
      T('Então o que leram para mim é', 'So what they read me is', 'Entonces lo que me leyeron es'),
    ],
  },
  {
    id: 'p7',
    // onde: 'A Escadaria (no meio da subida)'
    body: [
      T(
        'Contei tudo aqui. Os cantos, os degraus, as luzes lá em cima.',
        'I counted everything here. The corners, the steps, the lights up there.',
        'Conté todo aquí. Los rincones, los escalones, las luces allá arriba.',
      ),
      T(
        'Esta casa tem a forma de alguma coisa que eu conheço. Não lembro do quê.',
        "This house has the shape of something I know. I don't remember what.",
        'Esta casa tiene la forma de algo que conozco. No me acuerdo de qué.',
      ),
    ],
  },
  {
    id: 'p18',
    // onde: 'O Fogo que Corre (sala 20; a constelação C5, MENOS em cal no teto: o nicho da parede direita, perto da porta)'
    // (a última folha arrancada do capítulo 1; o relato, escrito depois que "a Casa apagou tudo de novo", mostra que ela voltou a contar)
    body: [
      T('Parei de contar. Cada vez dava outro número.', 'I stopped counting. Every time it came out a different number.', 'Dejé de contar. Cada vez daba otro número.'),
      T('Contar não me tira daqui.', "Counting won't get me out of here.", 'Contar no me saca de aquí.'),
    ],
  },
  // ── CAPÍTULO 2 (docs/cap2/textos.md §1): as folhas p19 a p27, na ordem do caminho. Só existem com o capítulo 2 no jogo (`CAP2`: o padrão desde §182; fora só com ?cap2=0): sem corpo, o caderno não
  // mostra o buraco nem conta a folha (pages.ts), e o jogo antigo (?cap2=0) continua com as 18 do capítulo 1.
  {
    id: 'p19',
    // onde: 'O Contrapeso (cap. 2, s3; ficha 3.5): o vão no pé da parede da entrada, junto da ponta oeste do píer lá embaixo, descendo junto com o píer e o dado aos pés'
    // (força 0. A Casa não pesa gente, puzzles.md 1.4: ela pisa e nada, o dado pesa e a pedra desce, e ela vai junto, como o jogador acabou de ir.
    // "a pedra", não "a placa" do rascunho: aqui é o píer, e ela não sabe o nome; "comigo" é a carona. "Sou eu que carrego": o Peso visto por quem
    // o leva, a semente da p20, "pesa mais quando eu durmo")
    body: CAP2
      ? [
          T('Pisei na pedra e nada. Pus o dado e ela desceu comigo.', 'I stepped on the stone and nothing. I put the die down and it sank with me.', 'Pisé la piedra y nada. Puse el dado y bajó conmigo.'),
          T('Ele pesa mais do que eu. E sou eu que carrego.', "It weighs more than me. And I'm the one who carries it.", 'Pesa más que yo. Y soy yo la que lo carga.'),
        ]
      : [],
  },
  {
    id: 'p20',
    // onde: 'A Casa das Máquinas (cap. 2, s4, respiro 1; NO CAMINHO): o nicho de pedra lavrada na parede norte do descanso, no meio da descida, com o toco de vela no peitoril e a coberta enrolada ao lado, encostada na parede oeste'
    // (força 0, E3. Ela dormiu no meio da descida: a coberta ao lado é a prova, e a folha não precisa dizer onde. "Pesa mais quando eu durmo": o Peso
    // visto por quem dorme com ele, o fio da p19 ("sou eu que carrego"). "A marca dele": os pontos na pele, e a palavra que o jogo usa para
    // CONFIRMADO/BOATO, de propósito. "its" no inglês: o dado é "it", como na p12; "su marca" no espanhol é a do dado, sujeito da frase anterior.
    // CUIDADO para quem mexer na abertura: o Escrivão tira o dado DAS COSTAS, de dentro do manto (scene.ts). Se um dia ele o tirar do peito, esta
    // folha passa a rimar com ele e sobe para força 1: entra na tabela E3 antes)
    body: CAP2
      ? [
          T('Carrego o dado no bolso do peito. Pesa mais quando eu durmo.', 'I carry the die in my breast pocket. It weighs more when I sleep.', 'Llevo el dado en el bolsillo del pecho. Pesa más cuando duermo.'),
          T('Acordo com a marca dele na pele.', 'I wake up with its mark on my skin.', 'Despierto con su marca en la piel.'),
        ]
      : [],
  },
  {
    id: 'p21',
    // onde: 'A Balança Acesa (cap. 2, s7; ficha 3.5): o nicho fechado num canto longe da balança, em cima das duas placas juntas; numa, o dado de pedra, frio e sem rosto; o dado de Peso na placa vazia, do lado dele, abre o nicho'
    // (força 0, E2: não fala do Escrivão. "Outro": ela já tinha visto o da Lousa e o do Museu (os dados que pousaram, HISTORIA.md B11). O dado que
    // fica quieto perto do que pousou é o dado querendo pousar (B7); e dá outra explicação ao olhar longo e quieto do cap. 4 (força 3), o que ajuda a
    // segurar o palpite. Achada DEPOIS do gesto ("pus o meu do lado"): não entrega o segredo, conta o que o jogador acabou de fazer.
    // "quieto" é parado e calado; o espanhol fica com "callado" (o dado que não fala), o inglês com "quiet", que guarda os dois)
    body: CAP2
      ? [
          T('Achei outro dado de pedra. Frio, sem rosto.', 'I found another stone die. Cold, no face.', 'Encontré otro dado de piedra. Frío, sin cara.'),
          T('Pus o meu do lado. Ficou quieto muito tempo.', 'I set mine beside it. It was quiet for a long time.', 'Puse el mío al lado. Se quedó callado mucho rato.'),
        ]
      : [],
  },
  {
    id: 'p22',
    // onde: 'A Biblioteca, o Museu dos Nomes (docs/cap4/puzzles.md §18; decisão D2): no vão atrás da lápide do pedestal vazio da CHAVE; com o dado de Peso no prato vazio a lápide sobe e a mostra'
    // (o texto é o de HISTORIA.md F2, aprovado. Fica AQUI, no lugar dela na ordem do caminho, mas só com o capítulo 4 ligado (`CAP4`): sem ele o
    // Museu é o de sempre e o caderno não pode contar uma folha que não se acha. Força: é a pista que sai primeiro se adivinharem cedo (E2))
    body: CAP4
      ? [
          T('O museu pesa as coisas com o nome delas. Deu igual em todas.', 'The museum weighs things against their names. All came out equal.', 'El museo pesa las cosas con su nombre. Dio igual en todas.'),
          T('Menos na chave. A chave está comigo.', 'Except the key. The key is with me.', 'Menos la llave. La llave la tengo yo.'),
        ]
      : [],
  },
  {
    id: 'p23',
    // onde: 'O Arquivo Alto (cap. 2, s10): a ala escura no canto do fundo à esquerda; o dado de Fogo no soquete frio da ponta da estante acende a lamparina e mostra a única vaga vazia entre as tábuas, com a folha nela'
    // (força 0, E2: não fala do Escrivão. Ela tinha parado de contar na p18 e volta, contra a promessa: a mania que o relato confirma ("Conto
    // tudo"). "Duzentas e poucas": o Contador chega a 216 no cap. 3, e ninguém liga uma coisa à outra; "e poucas" porque as de cima não se alcançam.
    // "Cabe mais uma": a próxima sentença, a dela ou a de quem achar a folha; ela não diz de quem. A folha está na própria vaga: ela a deixou onde
    // caberia a tábua. "Room for one more" guarda o sentido de sala ("room") no inglês; "hueco" é a vaga, sem o "vacío" redundante.
    // Medida: 9 / 11 / 8 linhas de 16 letras)
    body: CAP2
      ? [
          T('Prometi parar de contar. Contei as tábuas: duzentas e poucas.', 'I promised to stop counting. I counted the tablets: two hundred and something.', 'Prometí dejar de contar. Conté las tablas: doscientas y pico.'),
          T('Tem um lugar vazio. Cabe mais uma.', 'There is one empty space. Room for one more.', 'Hay un hueco. Cabe una más.'),
        ]
      : [],
  },
  {
    id: 'p24',
    // onde: 'O Mirante dos Pesos (cap. 2, s11, respiro 2; NO CAMINHO): o nicho da parede sul do terraço, perto do mural da Balança grande, com a vela gasta'
    // (força 0, E2: não fala do Escrivão. O que ela viu lá embaixo é o que o jogador vê: a Balança Grande, com pratos onde cabe gente (o rascunho
    // dizia "pesos do tamanho de gente", que a sala não tem). ERRO PLANTADO, de leve: ela acha que no prato vai "o que a gente fez", e não sabe o
    // outro. O mural a um passo responde e a corrige sem dizer: no prato do vulto curvado está PENA, no outro, CRIME. O caderno não corrige; a
    // parede, sim. [cenógrafo] a balança da s18 tem de manter pratos onde caiba uma pessoa. "pan" é o prato, "plate" é a PLACA; "platillo", como nos
    // Quatro Pratos. "what you did" é o "a gente" genérico que acerta o jogador; "lo que uno hizo" no espanhol. Medida: 10 / 10 / 10 linhas)
    body: CAP2
      ? [
          T('Lá embaixo, uma balança. Num prato cabe uma pessoa.', 'Down there, a scale. A person fits on a pan.', 'Allá abajo, una balanza. En un platillo cabe una persona.'),
          T(
            'Acho que aqui se pesa o que a gente fez. Não sei o que põem no outro prato.',
            "I think this is where they weigh what you did. I don't know what goes on the other pan.",
            'Creo que aquí se pesa lo que uno hizo. No sé qué ponen en el otro platillo.',
          ),
        ]
      : [],
  },
  {
    id: 'p25',
    // onde: 'A Lousa de Giz (cap. 2, s13; ficha 3.5): na galeria da entrada, na parede oeste, à esquerda do batente, a frase pequena «PEGAR PEDRA ▢ CONFIRMADO» com a casa manchada de giz velho e, ao lado, a pedra pequena UM no pedestal e o nicho da folha'
    // (A FOLHA DO GIZ, de F2. Desorienta (força 0): "o de capuz" é o 5º Escrivão, que deu o giz a ela. O nome que some: o VOCÊ não leva nomes,
    // B6. Vem DEPOIS da cena do giz, na sala seguinte à Lacuna, com o pó ainda fresco. Texto do narrador, docs/cap2/textos.md §1. O segredo:
    // escrever UM (ou PEQUENO: é a única pedra da frase) na casa e acender; a Casa ergue a pedra, a placa sobe e o nicho abre. 8 / 8 / 9 linhas)
    body: CAP2
      ? [
          T('O de capuz me deu um giz. Escrevi o meu nome na parede.', 'The hooded one gave me chalk. I wrote my name on the wall.', 'El de capucha me dio una tiza. Escribí mi nombre en la pared.'),
          T('No outro dia, só o nome tinha sumido.', 'The next day, only the name was gone.', 'Al otro día, solo el nombre ya no estaba.'),
        ]
      : [],
  },
  {
    id: 'p26',
    // onde: 'O Fio Pesado (cap. 2, s16; ficha 3.5): perto da entrada, no canto da vela dela e dos riscos na parede esquerda; no escuro de um erro, a cal contorna uma laje que parece chão; o dado de Peso nela abre o nicho fechado da parede ao lado'
    // (O FIO DO NOME, o 3º e o último do capítulo: p22 (a chave, o nome que pesa), p25 (o nome que some da parede), p26 (o nome que ela mesma
    // perde). Força 1, E3 (aprovada, textos.md §7 item 12): sozinha, é só o VOCÊ sem nome, como o jogador (B6); relida depois da nota ("Perco uma
    // letra por"), é o português indo embora. Para no meio da frase, como o relato e a p17. "Em voz alta": o jogador nunca fala (B8), ela ainda
    // fala, sozinha. Ela dormiu ali: a vela e os riscos no canto são dela. Sem erro plantado (não é uma leitura de glifo). Texto do narrador,
    // docs/cap2/textos.md §1. O inglês e o espanhol param no mesmo lugar ("with" / "con"), como "everything I" / "todo lo que yo" no relato.
    // Medida: 7 / 7 / 7 linhas de 16 letras; no português o "com" fica sozinho na última linha)
    body: CAP2
      ? [
          T('Digo o meu nome em voz alta quando acordo, para não perder.', "I say my name out loud when I wake, so I won't lose it.", 'Digo mi nombre en voz alta al despertar, para no perderlo.'),
          T('Sei que começava com', 'I know it started with', 'Sé que empezaba con'),
        ]
      : [],
  },
  {
    id: 'p27',
    // onde: 'O Ensaio (cap. 2, s17; ficha 3.5): no desvio do canto do fundo à direita, antes da grade do salão; a tábua lisa com o soquete frio, esfregada com o giz, mostra «ABRIR PEDRA CONFIRMADO»; acesa com o Fogo, a pedra do nicho ao lado corre; em cima do nicho, talhada, «CONDENADO CRIME ?»'
    // (força 0, E2: não fala do Escrivão. A medida da linha 2 sem dizê-la: se a pena é igual ao crime, quem não sabe o crime não sabe a pena. "A
    // pedra pergunta": a tábua «CONDENADO CRIME ?» talhada em cima do nicho, a mesma da Ala das Pedras do cap. 1 (nem a Casa sabe o crime, B11). "It"
    // para a pedra. Texto do narrador, docs/cap2/textos.md §1, posto no jogo pelo enigmista (05/12) como está lá. CONFERIDA no lugar (narrador,
    // 05/12): fica como está. É o passo seguinte da p24 ("não sei o que põem no outro prato"): agora ela sabe que os pratos se igualam, e o que falta
    // é o crime. "Quanto falta" serve também ao erro dela em PENA ("o que pesa?"). A pedra que pergunta está à vista, em cima do nicho; a lisa do
    // lado diz PEDRA, mas "também pergunta" só cabe na tábua do «?». Rima com o «Que crime?» do altar da s18 sem adiantá-lo. 7 / 8 / 7 linhas)
    body: CAP2
      ? [
          T('Se eu soubesse o que fiz, saberia quanto falta.', "If I knew what I did, I'd know how much is left.", 'Si supiera lo que hice, sabría cuánto falta.'),
          T('Nem a pedra sabe. Ela também pergunta.', 'Not even the stone knows. It asks too.', 'Ni la piedra lo sabe. También pregunta.'),
        ]
      : [],
  },
  // ── CAPÍTULO 3 (docs/cap3/planta.md §7: 7 folhas, 2 no caminho, s7 e s14; 5 em segredos, s2, s4, s11, s13, s16). Só existem com `?cap3=1` (`CAP3`):
  // sem corpo, o caderno não mostra o buraco nem conta a folha, e o jogo publicado continua com as do capítulo 2.
  {
    id: 'p28',
    // onde: 'Temos Visita (cap. 3, s2; o segredo do enigmista, DESIGN.md §192): embaixo do banco do fundo, no canto (`FOLHA` em c3visita.ts), na ponta onde ela sentou'
    // (força 0, E2: não fala do Escrivão. É daqui que vem o nome da sala, «Temos Visita»: a 1ª linha (os nomes são dela, docs/cap3/planta.md §4).
    // Os três ecos mudos dos bancos (são três: os Escrivães 2 a 4, B5; [cenógrafo] a sala tem de manter TRÊS sentados). «Pontinhos» é o diminutivo
    // dela, como o «risquinho» da p3. «Não sei se era dia» rima com o relato («Não sei mais que dia é»). ERRO PLANTADO, de leve: ela acha que
    // «vieram ver»; eles não olham para ninguém (o pensamento do jogador ao chegar perto, «Nem me olham.»), e o capítulo é o das testemunhas que só
    // repetem. O caderno não corrige; os ecos, sim. Nada do puzzle (não fala de fogo, porta nem eco do dado). Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP3
      ? [
          T('Temos visita.', 'We have company.', 'Tenemos visita.'),
          T('São três, nos bancos. Feitos de pontinhos de luz.', 'Three of them, on the benches. Made of little dots of light.', 'Son tres, en los bancos. Hechos de puntitos de luz.'),
          T('Dei bom dia. Não sei se era dia.', "I said good morning. Don't know if it was.", 'Dije buenos días. No sé si era de día.'),
          T('Acho que vieram ver.', 'I think they came to watch.', 'Creo que vinieron a ver.'),
        ]
      : [],
  },
  {
    id: 'p29',
    // onde: 'Domingo (cap. 3, s4; o segredo do enigmista, DESIGN.md §195): dentro do quinto sino, o rachado, caído no canto do fundo à direita (`FOLHA` e `PAGE` em c3domingo.ts)'
    // (força 0, E2: não fala do Escrivão. É daqui que vem o nome da sala, «Domingo»: sino, lá fora, era domingo. Ela conta («cinco»: os quatro da
    // viga e o caído, onde a folha está). «Decidi que hoje é domingo» responde ao relato («Não sei mais que dia é») e à p28 («Não sei se era dia»):
    // sem calendário, ela escolhe o dia. Relida no fim, a ironia de autor (B6): ela escolhe o dia e não escolhe a sentença; o jogo nunca diz.
    // Nada do puzzle: não fala da sala devolvendo a nota, de sino preso, de ordem nem de partitura. "Out there" e "Allá afuera" são o "lá fora"
    // dela (o mundo de antes, fora da Casa), como o "allá arriba" da p16. Medida: 8 / 9 / 10 linhas de 16 letras)
    body: CAP3
      ? [
          T('Cinco sinos. Um caiu e rachou.', 'Five bells. One fell and cracked.', 'Cinco campanas. Una se cayó y se rajó.'),
          T('Lá fora, sino era domingo.', 'Out there, bells meant Sunday.', 'Allá afuera, las campanas eran domingo.'),
          T('Decidi que hoje é domingo.', 'I decided today is Sunday.', 'Decidí que hoy es domingo.'),
        ]
      : [],
  },
  {
    id: 'p30',
    // onde: 'Arrepio (cap. 3, s7; a folha NO CAMINHO, F3): no chão, junto da parede leste, logo depois da entrada (`FOLHA` e `PAGE` em c3arrepio.ts)'
    // (força 1, E2; HISTORIA.md F3 e E3. Da 2ª passagem: a letra é da 1ª, que a Casa apagou dela («A Casa apagou tudo de novo», o relato); ela
    // escrevia a giz desde que o de capuz lhe deu um (cap. 2). É daqui que vem o nome da sala: o arrepio. A frase da parede para no meio, como as
    // dela, e o «não acenda» rima com a linha do capítulo (VOCÊ ACENDER DE NOVO): ela se avisou e acendeu de novo. O jogo nunca diz. ERRO ao alcance
    // do jogador, não dela: lida em Arrepio, onde um eco escreve na parede, parece que um eco escreveu a letra dela; os ecos só escrevem pontos (B4),
    // e letra de gente só gente escreve. Não fala do Escrivão nem do puzzle (nada de eco, pedra, resposta). Medida: 10 / 10 / 11 linhas de 16 letras)
    body: CAP3
      ? [
          T('Achei a minha letra numa parede.', 'I found my handwriting on a wall.', 'Encontré mi letra en una pared.'),
          T('Não lembro de ter escrito. Me deu um arrepio.', "I don't remember writing it. It gave me a chill.", 'No recuerdo haberlo escrito. Me dio un escalofrío.'),
          T('Diz: não acenda o', "It says: don't light the", 'Dice: no enciendas el'),
        ]
      : [],
  },
  {
    id: 'p31',
    // onde: 'Pendurada (cap. 3, s11; o segredo do enigmista, DESIGN.md §205): no fundo da fresta da cantaria entre o nicho A e o nicho B, que só se alcança com a cabine pendurada ali (`FRESTA` e `PAGE` em c3pendurada.ts)'
    // (força 0, E2: não fala do Escrivão. É daqui que vem o nome da sala, «Pendurada»: a 1ª linha (nos três: Pendurada, Dangling, Colgada). As luzes
    // do fundo são as que a legenda do jogador já viu ao entrar («Lá embaixo, umas luzes.»): ela viu primeiro, e leu outra coisa. ERRO PLANTADO, de
    // leve: não é cidade nenhuma, é o fundo da fenda (os braseiros das salas de baixo, aonde a cabine leva). «Procurei a minha rua» responde ao
    // pensamento da s8 («Nem sei onde eu moro.»): ela ainda lembra que tinha uma rua; ele, nem isso. O fio do capítulo (p28 a p31): a dona de casa
    // que recebe visitas, escolhe o domingo, acha a própria letra, procura a própria rua; o lá fora indo embora. Não para no meio (a p30 parou).
    // Nada do puzzle: nem cabine, nem eco, nem cesto, nem painel. Medida: 12 / 12 / 11 linhas de 16 letras)
    body: CAP3
      ? [
          T('Fiquei pendurada no escuro, nem sei quanto tempo.', "I was left dangling in the dark. I don't know how long.", 'Me quedé colgada en la oscuridad, no sé cuánto tiempo.'),
          T('As luzes lá de baixo pareciam uma cidade de noite.', 'The lights down below looked like a city at night.', 'Las luces de allá abajo parecían una ciudad de noche.'),
          T('Procurei a minha rua.', 'I looked for my street.', 'Busqué mi calle.'),
        ]
      : [],
  },
  {
    id: 'p32',
    // onde: 'No Fundo (cap. 3, s13; o segredo do enigmista, DESIGN.md §213): no vão escuro embaixo da laje caída do canto noroeste, o abrigo dela, com o toco de vela na boca (`FOLHA` e `PAGE` em c3nofundo.ts)'
    // (força 0, E2: não fala do Escrivão. É daqui que vem o nome da sala, «No Fundo»: o chão da fenda e o «no fundo» do peito, nos três (Deep Down /
    // En el Fondo, docs/NOMES_SALAS.md). O fio do capítulo (p28 a p31, a dona de casa e o lá fora indo embora): ela «arruma um canto», como quem
    // arruma a casa, e ainda espera alguém de fora. A vela: o toco com a cera escorrida está na boca do vão; ela tinha medo de acordar no escuro (a
    // Casa apaga tudo: o relato, a p5). Verdade de autor, que o jogo nunca diz: alguém vem, e é quem lê a folha (a resposta do jogador a solta,
    // HISTORIA.md B3). Nada do puzzle: nem eco, nem nicho, nem pedra contada, nem mentira. Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP3
      ? [
          T('Arrumei um canto embaixo da pedra caída.', 'I made myself a corner under the fallen stone.', 'Me armé un rincón debajo de la piedra caída.'),
          T('Deixo a vela acesa para não acordar no escuro.', "I leave the candle lit so I don't wake in the dark.", 'Dejo la vela encendida para no despertar a oscuras.'),
          T('No fundo, ainda acho que alguém vem me buscar.', "Deep down, I still think someone's coming for me.", 'En el fondo, todavía creo que alguien vendrá a buscarme.'),
        ]
      : [],
  },
  {
    id: 'p33',
    // onde: 'Sempre Embaixo da Luz (cap. 3, s14; a 2ª folha NO CAMINHO, F3): em cima do banco de pedra ao sul, de frente para a luz (`FOLHA` e `PAGE` em c3sempreembaixo.ts)'
    // (força 1, E2; HISTORIA.md F3 e E3. As duas primeiras linhas são as da bíblia (F3, «Uma voz repetiu...»); a 3ª diz O QUE ela disse, um bom
    // dia, e por isso a folha não cola na fala que o jogador acabou de ouvir no poço (`voce ler perg`): sem ela, «uma coisa que eu disse» ao lado
    // da voz do Escrivão viraria «ele repete as palavras dela» (força 2). A explicação fácil é o eco do poço (é o capítulo do eco: quem ouviu só
    // repete); relida depois da nota, a voz que repete a dela pode ser a dela. O fio do capítulo: o «Dei bom dia» da p28 (às visitas que não
    // respondem) volta aqui, devolvido, e só repetido; o humor seco de «Era só um bom dia». Nada do Escrivão por nome, nada da ponte. Medida:
    // 10 / 9 / 8 linhas de 16 letras)
    body: CAP3
      ? [
          T('Uma voz repetiu uma coisa que eu disse.', 'A voice repeated something I said.', 'Una voz repitió algo que dije.'),
          T('Eu estava sozinha quando disse.', 'I was alone when I said it.', 'Estaba sola cuando lo dije.'),
          T('Era só um bom dia.', 'All I said was good morning.', 'Era solo un buenos días.'),
        ]
      : [],
  },
  {
    id: 'p34',
    // onde: 'Encharcada (cap. 3, s16; o segredo do LANÇAR, DESIGN.md §215): no nicho alto e seco da gruta embaixo do passadiço sul, onde o eco do Contável lança o dado no pocinho (`PAGE` em c3encharcada.ts)'
    // (força 0, E2: não fala do Escrivão. A folha do segredo do LANÇAR (HISTORIA.md G4, a 1ª das três aparições): ela conta o que viu, sem a palavra
    // (LANÇAR se aprende pela demonstração, a borda do pocinho acendendo). É daqui que vem o nome da sala: «Saí encharcada» (Soaked / Empapada,
    // docs/NOMES_SALAS.md); ela entrou na água para ver, como quem acha a folha. «Lá fora, moeda no poço era pedido» tem a forma da p29 («Lá fora,
    // sino era domingo»): o lá fora dela lendo a Casa. ERRO PLANTADO, de leve: ela lê um poço dos desejos; é a lei de antes da pergunta (julgar era
    // lançar, G4), o eco de um julgamento, que se repete («Olha. Joga outra vez.»: quem viu só repete). Relida no fim, a ironia de autor: o pedido dela
    // (sair) é mesmo o que o lance faz (LANÇAR CASA solta todos); o jogo nunca diz, e a folha não empurra o final (não fala do dado dela nem de lançar
    // nada). Nada do puzzle: nem comporta, nem nível, nem água que sobe. «Pocinho», o diminutivo dela (risquinho, pontinhos). Medida: 12 / 13 / 13)
    body: CAP3
      ? [
          T('Um deles joga um dado num pocinho. Olha. Joga outra vez.', 'One of them throws a die into a little well. Looks. Throws again.', 'Uno de ellos tira un dado a un pocito. Mira. Vuelve a tirar.'),
          T('Lá fora, moeda no poço era pedido.', 'Out there, a coin in a well was a wish.', 'Allá afuera, una moneda en el pozo era un deseo.'),
          T('Fui ver de perto. Saí encharcada.', 'I went to look closer. Came out soaked.', 'Fui a mirar de cerca. Salí empapada.'),
        ]
      : [],
  },
  // ── CAPÍTULO 4 (docs/cap4/planta.md §7: 6 folhas, p35 e p40 no caminho; p36 a p39 em segredos). Fora só com `?cap4=0` (`CAP4`), como as do
  // capítulo 3 com a chave dele.
  {
    id: 'p35',
    // onde: 'Corda Bamba (a chave «Onde a Água Cai», cap. 4, s5, o respiro 1; C4.2): no chão do pórtico de lá, entre a ponte e a porta (`FOLHA` e `PAGE` em c4ondeaaguacai.ts)'
    // (força 0, E2: não fala do Escrivão. A de F4, com a 1ª linha refeita pelo narrador (21/12, docs/cap4/textos.md §11): «a frase mudou de dono»
    // era, palavra por palavra, a ideia da sala seguinte (s6, «a frase muda de dono»: a tábua noutro gancho fala de outro) e ficava no caminho,
    // logo antes dela. «Não era mais a mesma» guarda o que ela viveu nas s1 a s4 (a Troca de palavras) sem dizer de quem é a frase. A 2ª linha
    // fica: o fio do nome (p25 «só o nome tinha sumido», p26 «Sei que começava com»), agora perdido de vez, e o tema do capítulo, de quem é a
    // sentença. Nada do abismo, da água acesa nem do furo. Medida: 8 / 9 / 8 linhas de 16 letras)
    body: CAP4
      ? [
          T(
            'Troquei duas palavras de lugar e a frase não era mais a mesma.',
            "I swapped two words and the sentence wasn't the same anymore.",
            'Cambié dos palabras de lugar y la frase ya no era la misma.',
          ),
          T('Ninguém aqui tem nome. Nem eu.', 'No one here has a name. Not even me.', 'Aquí nadie tiene nombre. Ni yo.'),
        ]
      : [],
  },
  {
    id: 'p36',
    // onde: 'Arco do Triunfo (a chave «A Pedra Mais Velha», cap. 4, s9; C4.4, G4): no chão do nicho atrás da pedra de origem; o vão abre quando a
    // porta aceita, e a folha só aparece com o fogo trocado para a lâmpada do nicho (`PAGE` em c4pedramaisvelha.ts)'
    // (força 0, E2: não fala do Escrivão. A de HISTORIA.md G4, sem mudança: a 2ª das três aparições de LANÇAR (a lei perdida «JULGAR IGUAL LANÇAR
    // CONFIRMADO» está na parede, em cima dela). Meio errada, como a nota dela em LANÇAR («o dado vai embora?»): lançar é mesmo o dado indo, e ela
    // não lê a lei. Não empurra final nenhum (não diz lançar a Casa). Nada do puzzle da porta, dos registros, da pergunta nem do braseiro.
    // Medida: 9 / 8 / 8 linhas de 16 letras)
    body: CAP4
      ? [
          T(
            'Numa pedra escondida, um desenho: um risco que sobe e um dado.',
            'On a hidden stone, a drawing: a line going up and a die.',
            'En una piedra escondida, un dibujo: una raya que sube y un dado.',
          ),
          T('Acho que é o dado indo embora.', "I think it's the die going away.", 'Creo que es el dado yéndose.'),
        ]
      : [],
  },
  {
    id: 'p37',
    // onde: 'Vizinhos (a chave «Os Que Ficaram», cap. 4, s10; C4.5): no canto morto do beco atrás do muro do lema, que se entra pela ponta leste
    // do muro; da praça não se vê (`PAGE37` em c4osqueficaram.ts)'
    // (força 0, E2. O texto de docs/ROTEIRO_CENAS_4-7.md C4.5; só o fim da 1ª linha em inglês e espanhol ficou mais natural («the other does it»,
    // «la otra lo hace»; docs/cap4/textos.md §14). ERRO PLANTADO, de leve: DIZER e FAZER são símbolos diferentes, e a intuição dela, que são a
    // mesma coisa, é o que o lema diz. Quem a acha já lê FAZER (cap. 2) e vê onde ela erra. Combina com a nota dela em FAZER, «dizer com a mão?».
    // Os três símbolos são os do muro (o lema sem marca). Medida: 13 / 12 / 13 linhas de 16 letras)
    body: CAP4
      ? [
          T(
            'Numa parede, três símbolos e um desenho: uma mão escreve, a outra faz.',
            'On a wall, three symbols and a drawing: one hand writes, the other does it.',
            'En una pared, tres símbolos y un dibujo: una mano escribe, la otra lo hace.',
          ),
          T('O do meio eu sei, é o da balança.', 'The middle one I know. The scale.', 'El del medio lo sé, el de la balanza.'),
          T('Os outros dois, acho que são a mesma coisa.', "The other two, I think they're the same thing.", 'Los otros dos, creo que son lo mismo.'),
        ]
      : [],
  },
  {
    id: 'p38',
    // onde: 'Vizinhos (a chave «Os Que Ficaram», cap. 4, s10; C4.5): embaixo da mesa da família de H1, a 1ª casa para quem desce a escada
    // (`PAGE38` em c4osqueficaram.ts)'
    // (força 0, E2: não fala do Escrivão. O texto de docs/ROTEIRO_CENAS_4-7.md C4.5, sem mudança. CERTA (MUNDO §4: o nome de um Contável é o padrão
    // de pontos dele): prepara a conversa pelo giz da casa, onde fica, sem dizer o que escrever nem a herança da criança. O fio do nome (p25, p26,
    // p35): ela procura o dela no corpo e não acha. Medida: 12 / 12 / 12 linhas de 16 letras)
    body: CAP4
      ? [
          T('Os daqui têm pontinhos no braço, cada um de um jeito.', 'The ones here have dots on their arms, each one different.', 'Los de aquí tienen puntitos en el brazo, cada uno distinto.'),
          T('Acho que é o nome.', "I think it's the name.", 'Creo que es el nombre.'),
          T('Olhei os meus braços. Só pintas. Nome nenhum.', 'I checked my arms. Just freckles. No name.', 'Miré mis brazos. Solo lunares. Ningún nombre.'),
        ]
      : [],
  },
  {
    id: 'p39',
    // onde: 'Capacete (a chave «Entulho», cap. 4, s8; C4.3, D3): no chão do nicho do mural da estrela que caiu, atrás do monte do sudeste; o nicho
    // abre quando a cunha queima numa corrida sem queda (`PAGE` em c4entulho.ts)'
    // (força 0, E2: é pista da verdade do crime (B9, B12), não de quem escreve. O texto é o de docs/ROTEIRO_CENAS_4-7.md C4.3, sem mudança.
    // ERRO PLANTADO: ela lê um incêndio; ninguém acendeu nada, e o mural não mostra a casa acesa (a estrela é a lasca de cristal, a única cor). A
    // folha é o contrapeso do mural: um aponta para o Absolver, a leitura dela para o Cumprir; nenhum empurra. Ela não fala da luz fria nem da
    // água (B12: ela não liga as duas). Nada do puzzle: nem cunha, nem monte, nem óleo. Medida: 12 / 9 / 10 linhas de 16 letras)
    body: CAP4
      ? [
          T(
            'Um desenho antigo: gente olhando para cima, uma estrela caindo em cima de uma casa.',
            'An old drawing: people looking up, a star falling on a house.',
            'Un dibujo viejo: gente mirando hacia arriba, una estrella cayendo sobre una casa.',
          ),
          T('Acho que foi assim que começou o incêndio.', "I think that's how the fire started.", 'Creo que así empezó el incendio.'),
        ]
      : [],
  },
  {
    id: 'p40',
    // onde: 'Estufa (a chave «Verde», cap. 4, s14; C4.7): no chão, no caminho da saída (`SALA.folha` em c4verde.ts)'
    // (força 0, E2: não fala de quem apaga as marcas. O texto de docs/ROTEIRO_CENAS_4-7.md C4.7, sem mudança. «O risquinho com o ponto no meio» é
    // o CONFIRMADO como ela o descreve na p3. ERRO PLANTADO: muitas confirmações não fazem uma verdade (eram falsificadas, B2, B3). Prepara a virada
    // da s17, em que as linhas dele terminam noutra marca. Não fala da gruta, do cristal nem do céu (B12). Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP4
      ? [
          T('Uma parede de pedras escritas, até onde a luz chega.', 'A wall of written stones, up past the light.', 'Una pared de piedras escritas, hasta arriba.'),
          T('Todas acabam no risquinho com o ponto no meio.', 'All end in the little line with the dot in the middle.', 'Todas terminan en la rayita con el punto en medio.'),
          T('Então é verdade. Tantas não podem estar erradas.', "So it's true. That many can't be wrong.", 'Entonces es verdad. Tantas no mienten.'),
        ]
      : [],
  },
  // ── CAPÍTULO 5 (docs/cap5/planta.md §7: p41 a p44, todas em segredos; a nota, no caminho, é a 1ª desta lista). Só com `?cap5=1` (`CAP5`).
  {
    id: 'p41',
    // onde: 'Ferro-Velho (a chave «Ferrugem», cap. 5, s5): no vão da portinhola que o contrapeso levanta, na parede do sul (`SALA.folha` em c5ferrovelho.ts)'
    // (força 0, E2: não fala de quem escreve os títulos. docs/cap5/textos.md §6. ERRO PLANTADO: ninguém passou para escrever aquilo; foi escrito
    // ANTES (o «Já está escrito.» dele, na beira, lido ao contrário). A última linha é nova (23/12) e faz a pergunta que a sala seguinte responde:
    // quem passou antes saiu? «Alguém»/«they»/«Alguien» sem gênero. Nada do puzzle: a frase do roteiro dizia «em cima das portas lá de baixo», que
    // é, em português, o que as teclas ACIMA e ABAIXO ensinam aqui; saiu. Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP5
      ? [
          T(
            'Vi umas portas de longe. Já têm coisa escrita a giz.',
            "I saw some doors from a distance. There's chalk writing on them already.",
            'Vi unas puertas de lejos. Ya tienen algo escrito con tiza.',
          ),
          T('Ainda nem cheguei lá.', "I'm not even there yet.", 'Todavía no llegué.'),
          T('Alguém passou antes de mim. Espero que tenha saído.', 'Someone went before me. I hope they got out.', 'Alguien pasó antes que yo. Ojalá haya salido.'),
        ]
      : [],
  },
  {
    id: 'p42',
    // onde: 'Bem Encerado (cap. 5, s9)': segredo; o nicho no pé do patamar (`SALA.nicho` em c5bemencerado.ts; docs/cap5/textos.md §12.4: quem a pega
    // fica de frente para a pedra polida). (SÓ DEPOIS DA NOTA: antes seria fantasma. Nenhum vulto no reflexo, nunca. Medida: 5 / 6 / 7 linhas de 16 letras)
    body: CAP5
      ? [
          T('Na pedra lisa vi alguém de capuz atrás de mim.', 'In the smooth stone I saw someone hooded behind me.', 'En la piedra lisa vi a alguien con capucha detrás de mí.'),
          T('Virei. Era só eu.', 'I turned. It was only me.', 'Me di vuelta. Era solo yo.'),
        ]
      : [],
  },
  {
    id: 'p43',
    // onde: 'Parapeito (cap. 5, s12)': segredo; o vão no pé do púlpito (`SALA.vao` em c5parapeito.ts), que se abre quando a descida acende UM braseiro só
    // (docs/cap5/textos.md §15.2: o corpo dela sabe a descida que ela não lembra. Só depois da nota, a s6 vem antes. Medida: 7 / 9 / 9 linhas de 16 letras)
    body: CAP5
      ? [
          T('Desci a calha de olhos fechados.', 'I went down the chute with my eyes shut.', 'Bajé por la canaleta con los ojos cerrados.'),
          T('Encolhi os pés na hora certa.', 'Pulled my feet up at just the right time.', 'Encogí los pies en el momento justo.'),
          T('Nunca tinha descido ali. Acho.', "I'd never been down there. I think.", 'Nunca había bajado por ahí. Creo.'),
        ]
      : [],
  },
  {
    id: 'p44',
    // onde: 'Cinza Fria (cap. 5, s14)': segredo; o vão baixo da parede do sul (`SALA.vao` em c5cinzafria.ts), que se abre quando ardem as seis fogueiras
    // (docs/cap5/textos.md §16.1; só depois da nota: a s6 vem antes. É palpite dela, e por isso «deve», nunca «ele quer»: o jogo não confirma o que o dado
    // quer (HISTORIA.md B7). Não diz qual fim nem quem acendeu o quê. Relê a p12. «Deve» e não «acho»: a p43 acaba em «Acho.». Medida: 9 / 11 / 10 linhas de 16 letras)
    body: CAP5
      ? [
          T('Às vezes o dado me olha como quem espera.', "Sometimes the die looks at me like it's waiting.", 'A veces el dado me mira como quien espera.'),
          T('Deve querer que isto acabe.', 'It must want this to be over.', 'Debe de querer que esto termine.'),
          T('Não sei se para mim ou para ele.', "For me or for it, I can't tell.", 'No sé si para mí o para él.'),
        ]
      : [],
  },
  // ── CAPÍTULO 6 (docs/cap6/planta.md §7: p45 e p46, as duas no caminho). Só com `?cap6=1` (`CAP6`).
  {
    id: 'p45',
    // onde: 'Natureza-Morta (a chave «Retrato», cap. 6, s5): no caminho, ao pé do mural das três idades'
    // (docs/cap6/textos.md §8.1; só depois da nota. O achado de VIDA é o MURAL; a folha só o lê, com um «acho» que está certo. O fio da p11, o corpo que não sente
    // o tempo (HISTORIA.md B1). Do rascunho mudou a última linha: três «nem» seguidos são a forma da p46, no mesmo capítulo. Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP6
      ? [
          T(
            'Na parede, um símbolo e um desenho: a mesma pessoa pequena, grande, velha.',
            'On the wall, a symbol and a drawing: one person small, grown, old.',
            'En la pared, un símbolo y un dibujo: la misma persona chica, grande, vieja.',
          ),
          T('Acho que é vida.', "I think it's life.", 'Creo que es vida.'),
          T('A minha parou quando eu caí. Fome, sono, idade: nada.', 'Mine stopped when I fell. Hunger, sleep, age: nothing.', 'La mía se detuvo cuando caí. Hambre, sueño, edad: nada.'),
        ]
      : [],
  },
  {
    id: 'p46',
    // onde: 'Deu Branco (a chave «Nem Ninguém», cap. 6, s13)': no caminho, encostada na porta de saída, a única coisa da sala; fechado o caderno, a porta abre
    // (docs/cap6/textos.md §15; a última do caderno. O texto é o de HISTORIA.md F6, sem mudança. Todos já leram a nota (cap. 5, s6): sabem que ela chegou ao fim
    // e que não soube. A sala não tem estrato, eco, título nem legenda, para a folha ser verdade. Medida: 8 / 8 / 8 linhas de 16 letras)
    body: CAP6
      ? [
          T('Aqui não tem desenho, nem marca, nem ninguém.', 'There are no drawings here, no marks, no one.', 'Aquí no hay dibujos, ni marcas, ni nadie.'),
          T('Se eu chegar ao fim, vou saber a palavra?', 'If I reach the end, will I know the word?', 'Si llego al final, ¿sabré la palabra?'),
        ]
      : [],
  },
];

// as anotações dela no dicionário de símbolos (tinta sépia, desbotada; o jogador não apaga). Uma linha só, sem quebra: no máximo 18 letras.
// (o "acender" dela em inglês é "ignite", a palavra do léxico (tools/lexicon.mjs); se a pergunta do dado usar outra, as duas têm de ser a mesma.
// O "?" fica igual nos três: o tutorial do caderno manda escrever "embaixo do ? dela")
export const HER_NOTES: Record<string, { text: Tx; doodle?: 'brasa' }> = {
  acender: { text: T('acho que é acender', 'ignite, I think', 'encender, creo') },
  brasa: { text: T('?', '?', '?'), doodle: 'brasa' },
  // (docs/cap2/textos.md §1, item 14 aprovado: ela lê PENA como peso, erro pela metade. O caderno nunca corrige; a pergunta q13, sim, com
  // "peso" entre as erradas)
  pena: { text: T('o que pesa?', 'what weighs?', '¿lo que pesa?') },
  // (HISTORIA.md G4, a 3ª das aparições de LANÇAR: meio errada, como ela; lançar é mesmo o dado indo. Entra já com o capítulo 3, onde o glifo
  // aparece pela 1ª vez (s16, Encharcada): as anotações dela são de antes do jogador. Revisão de continuidade, DESIGN.md §220)
  lancar: { text: T('o dado vai embora?', 'the die leaves?', '¿el dado se va?') },
  // (narrador, 19/12: meio errada, como as outras; ela leu o glifo como um DIZER diferente e, sem saber, disse o lema. Não dá a solução do
  // segredo do Fio, só o palpite dela)
  fazer: { text: T('dizer com a mão?', 'say it by hand?', '¿decir a mano?') },
};
