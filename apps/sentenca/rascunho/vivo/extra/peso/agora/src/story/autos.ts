// OS AUTOS DO PROCESSO (HISTORIA.md, parte D): cada sala de puzzle tem, além do nome que ELA deu (o apelido em português, roomnames.ts), um
// TÍTULO em glifo, uma palavra só, escrito a giz no alto da entrada, pelo lado de dentro. Foi ela quem escreveu, já como Escrivão, para o
// processo dele. Os respiros não têm título: são as pausas ("cada sala é uma palavra, cada porta uma pausa").
// Nada no jogo explica isto: os títulos são avistados (vão para o caderno), quase nenhum se lê no capítulo 1, e no mapa do caderno o título já
// visto aparece em sépia no meio da sala. Às vezes os dois não batem (A Lei Pequena: os autos dizem só UM; é o erro dela).
// A chave é o nome da sala em português (o mesmo de roomnames.ts); o valor, o id da palavra no léxico.
// (Os nomes na tela são os da voz dela, aprovados pelo Pedro em 12/12: docs/NOMES_SALAS.md, DESIGN.md §186; antes, §164. O «bate / não bate» das
// notas abaixo foi escrito com os nomes antigos. Com os de hoje: batem Lembrei de Cair (CAIR) e O Ensaio (ANTES); quase, Pesar (PENA),
// Tique-Taque (ORDEM) e A Estreia (AGORA); Livros que Não Sei Ler (SENTENÇA) e Dezesseis Casas (PEDRA) deixam de bater, e Acho Que Entendi
// (CONTAR) deixa de ser «quase»; o resto não bate. A tabela em dia: HISTORIA.md D3)
export const ROOM_AUTOS: Record<string, string> = {
  'O Poço': 'voce', // (no aro do furo do teto, não em cima de porta: o Poço não tem entrada)
  // (era LIVRO, quando o caderno ficava aqui; desde a §183 ele fica no Poço e o Vestíbulo não tem livro. LER: a última ordem do Escrivão na
  // abertura, «VOCÊ LER», e a 1ª sala em que a escrita muda e é preciso ler de novo. Não diz quantos nem quais. O índice abre com VOCÊ · LER, a
  // fala dele de volta, sem ninguém dizer; e ecoa «CONDENADO LER SENTENÇA» da Galeria. Lê-se desde o Poço (fala) e tem figura na Biblioteca.
  // Força 0 na escada E2: liga o Escrivão aos títulos, o que o cap. 2 já mostra (ele escrevendo um título), não a ela. O Poço fica com VOCÊ:
  // é o 1º do índice e o dado já diz LIVRO ali. Narrador, 10/12; DESIGN.md §183)
  'O Vestíbulo': 'ler',
  'A Lousa': 'contar',
  'O Fio de Fogo': 'fogo',
  'A Casa Escreve': 'ordem',
  'A Chama Curta': 'tempo',
  'O Que a Casa Confirma': 'boato',
  'O Pano': 'pedra',
  'A Biblioteca': 'sentenca',
  'A Balança': 'pena',
  'A Ponte de Madeira': 'cair',
  'A Ponte de Frases': 'verdade',
  'A Sombra': 'luz',
  'O Escuro': 'ver',
  'A Lei Pequena': 'n1',
  'O Fogo que Corre': 'seguir',
  'O Claustro do Vento': 'eco',
  'A Memória da Casa': 'memoria',
  'O Tribunal dos Rumores': 'julgar',
  // capítulo 2 (HISTORIA.md D3, F2; a sugestão do enigmista em docs/cap2/puzzles.md, «Os títulos dos autos»). A Casa das Máquinas é respiro.
  // (as três primeiras, revisão de continuidade, DESIGN.md §220: PLACA e IGUAL repetiriam a frase e a máquina da sala, e PENA já é da Balança do
  // cap. 1. ABAIXO e ACIMA abrem o capítulo do Peso como um par, o que desce e o que sobe, e só se leem no cap. 5, quando já não ajudam; COISA, o
  // que vai nos pratos, lê-se desde o rótulo do Museu, s9, e não diz prato, peso nem lado. Força 0 na escada E2: falam da sala)
  'A Placa': 'abaixo', // (quase bate: ela nomeou o porão)
  'Os Quatro Pratos': 'coisa', // (não bate: ela viu uma mesa; os autos, o que se põe nela)
  'O Contrapeso': 'acima', // (não bate: ela viu o moinho; os autos, o lado que sobe)
  // (PEDRA, aqui e no Pano do cap. 1, é a ÚNICA repetição dos autos, aceita na revisão de §220: é aqui que a palavra passa a se ler)
  'A Lousa de Pedra': 'pedra', // (bate: ela entendeu; e é aqui que o PEDRA do Pano, no cap. 1, passa a se ler, pelo rótulo do pedestal)
  // (não bate: ela nomeou a máquina; os autos, o ato. Desde a sala refeita (07/12, DESIGN.md §174 e §174.2) a porta pede DIZER e o título deixou
  // de repetir a porta: a porta pede DIZER, os autos registram FAZER. «Dizer era fazer» (HISTORIA.md A), sem ninguém dizer; os dois glifos
  // diferem por uma linha só (0–4 no FAZER, 4–5 no DIZER). No mapa do caderno, FAZER (s6) · DIZER (s15) · ESCREVER (s16). Lê-se com os outros
  // títulos (cap. 5); antes, só quem achou o segredo do Fio (cap. 1, o mesmo glifo, «Dizer é fazer.») o reconhece. Não ajuda no puzzle: não diz
  // ordem, calha nem gasto, e o modelo com a cópia é o DIZER da porta. DIZER fica de fora: já é o título da Balança que Fala (o critério da Lousa
  // de Giz); ACENDER é da Balança Acesa, FOGO do Fio, ORDEM da Casa Escreve (e entregaria a sala). Narrador, 07/12. Força 0 na escada E2)
  'As Gangorras': 'fazer',
  // (o verbo da linha 1, «VOCÊ ACENDER CASA», em cima de uma balança: o ato posto no prato, a medida da linha 2 sem dizê-la. Na sala refeita
  // (06/12, DESIGN.md §169 e §169.2) o que se acende e o que se pesa se separam: a lei conta o que arde, a balança o que caiu. O título continua
  // cabendo (é o verbo das frases da moldura) e não ajuda: lido como «o que cai, arde», reforça a suposição que a sala derruba. Lê desde o cap. 1.
  // CONTAR, a sugestão da ficha, já é o título da Lousa e não tem achado no cap. 2)
  'A Balança Acesa': 'acender',
  // (não bate: ela nomeou as pontes; os autos, o que a sala obriga a fazer. O título fica no alto da entrada, por dentro: quem se vira para
  // procurar aonde vai a corrente da ponte Z o vê. Só se lê no cap. 5, quando já não ajuda: de volta, é uma piscadela, não uma dica. PONTE, a
  // sugestão da ficha, só repetiria o apelido. Força 0 na escada E2: diz o caminho da sala, não aponta para ninguém. Conferido com a sala refeita,
  // 06/12, DESIGN.md §170.2: a Z ainda pede a volta à entrada, e a corrente dela ainda leva o olhar de volta à parede da entrada, onde fica o título)
  'As Pontes Levadiças': 'voltar',
  // (não bate: ela nomeou a gaiola, que é o que se vê; os autos, o poço que a leva, como no Pano a pedra embaixo do pano. Ele subiu de um poço
  // no começo de tudo e sobe de outro até o Escrivão, que espera lá em cima. Só se lê no cap. 6, quando POÇO chega; força 0 na escada E2:
  // fala do lugar, não de quem escreve. ACIMA, a alternativa, só se lê no cap. 5 e repetiria a direção do VOLTAR da sala anterior)
  'A Volta à Biblioteca': 'poco',
  // (não bate, e lê: ela nomeou o lugar; os autos, o que ele guarda, como no Pano. CRIME se aprende na própria sala, na tábua mais velha, e o
  // título fica no alto da entrada, por dentro: lê-se ao voltar dela. A sala fica em cima da Balança do cap. 1, cujo título é PENA: a linha 2,
  // «PENA IGUAL CRIME», empilhada na planta, sem ninguém dizer. Narrador, 30/11. Força 0 na escada E2: fala dos que vieram antes, não de quem
  // escreve. Conferido com o puzzle novo, as frases que pesam (06/12, DESIGN.md §167.2): a pedra do CRIME na bacia já tem o rótulo, e o peso
  // dela só a lisa diz; o título não ajuda nem atrapalha)
  'O Arquivo Alto': 'crime',
  // (O Mirante dos Pesos, s11, é respiro: sem título, como A Casa das Máquinas. O que se escreve a giz ali são os títulos das portas do salão,
  // vistos de cima, e a da s16 ainda sem nenhum, HISTORIA.md F2)
  // (bate: ela nomeou a casa que falta; os autos, o que vai nela. O que a sala obriga a escrever, e lê-se desde o rótulo do Museu, s9. É o fio
  // do nome do capítulo (o Museu, a p25 da s13, a p26). PEGAR e PEDRA, as alternativas, só repetiriam a frase da estela. Narrador, 30/11.
  // Força 0 na escada E2: fala do que se escreve, não de quem escreve)
  'A Lacuna': 'nome',
  // (não bate: ela nomeou o instrumento; os autos, o que a sala pede, que é tirar: a 1ª sala em que um ponto tem de SAIR do glifo. Embaixo do
  // título, à esquerda do batente, a casa com o nome dela esfregado e a p25 ("só o nome tinha sumido"): a medida do capítulo como subtração, sem
  // ninguém dizer. Lê-se desde a s2 (MENOS no prato que sobe). JULGAR, a sugestão da ficha, já é o título do Tribunal e repetiria o modelo e o
  // relevo da própria sala; GIZ só repetiria o apelido. Não ajuda no puzzle: o modelo já mostra o centro vazio, e MENOS não diz qual ponto nem
  // como (o IGUAL). Narrador, 30/11. Força 0 na escada E2: fala da sala e do nome que se perde, não de quem escreve)
  'A Lousa de Giz': 'menos',
  // (não bate: ela viu um brinquedo; os autos, o que se pôs nos pratos. Faz par com o MENOS da sala anterior: tirar um ponto, pôr uma pedra, a
  // medida do capítulo como conta, sem ninguém dizer. Lê-se desde a s2 (MAIS no prato que desce). COLOCAR, a sugestão da ficha, só repetiria a
  // estela e a demonstração (o critério da Lacuna e da Lousa de Giz). Não ajuda no puzzle: não diz em que prato nem quanto. Narrador, 30/11.
  // Força 0 na escada E2: fala do que se faz na sala, não de quem escreve)
  'O Móbile': 'mais',
  // (bate: ela ouviu a balança falar; os autos registram o que se diz. Os cestos não se abrem: o peso só se sabe dito, pelas frases e pela altura
  // em que a roda deixa cada coisa (a s15 refeita, as cordas cruzadas, DESIGN.md §166). Lê-se no cap. 3 (já tem figura na estela dos Banhos Secos,
  // a que fala, «CONTÁVEIS DIZER CONFIRMADO»): avistado agora, relido depois; não diz que a altura fala, nem corda, nem prato. No mapa do caderno,
  // ao lado do ESCREVER da s16, que o Escrivão escreve nesta sala: o dito e o escrito, a giz. DENTRO, ACIMA e ABAIXO entregariam o puzzle (e só se
  // leem nos caps. 5 e 6); LER é a palavra da fala dele. Não ajuda no puzzle. Narrador, 30/11; conferido com a máquina nova, 06/12 (§166.2).
  // Força 0 na escada E2: fala da sala, não de quem escreve)
  'A Balança que Fala': 'dizer',
  // (bate, e não é sugestão: é o título que o Escrivão escreve a giz, do alto da s15, em cima da porta desta sala, a mesma porta que se via SEM
  // título do Mirante, HISTORIA.md F2. É também o glifo que a sala pede no chão (o modelo sobre o arco da porta do fundo): o que ele escreveu na
  // entrada é o que o jogador escreve dentro. Lê-se desde o cap. 1. Força 1, a prevista para a cena da s15 (E3); a sala não acrescenta nada a
  // ela. Enigmista, 30/11; o narrador confere)
  'O Fio Pesado': 'escrever',
  // (bate: ela nomeou o ensaio; os autos, o que ele é, a sala de ANTES da Balança Grande. Lê-se desde o cap. 1 (figura nos Nichos e na Casa
  // Escreve). Não ajuda no puzzle (a s17 refeita, §165; conferido pelo narrador, §165.2): a sala tem duas pesagens e a ordem importa, mas ANTES não
  // diz qual linha da porta vem antes, nem que corda nem que prato; que há um antes e um depois a tábua de duas linhas já mostra, e quem lê ANTES
  // como "a de cima primeiro" cai na mesma armadilha de quem não leu nada. DE NOVO, a sugestão da ficha,
  // fica de fora por dois motivos: é palavra de final (repetir) e foi a palavra que ela escreveu na parede lisa na 1ª passagem (HISTORIA.md B6); o
  // Escrivão escrevendo a palavra dela seria uma pista de força 2, que os caps. 1 a 3 não admitem (E2). Relido no cap. 5, quando os autos já estão
  // escritos antes do fogo, ANTES ganha outro peso, sobre a sentença e não sobre quem escreve. Narrador, 05/12. Força 0 na escada E2)
  'O Ensaio': 'antes',
  // (não bate: ela nomeou o tamanho; os autos, o momento. Faz par com o ANTES do Ensaio: as duas palavras vêm do mesmo mural dos Nichos (cap. 1,
  // ANTES · AGORA · DEPOIS; AGORA é a mão acendendo o braseiro), e no mapa do caderno a antessala e a balança leem ANTES · AGORA, o ensaio e a vez.
  // Lê-se desde o cap. 1. Relido no cap. 5, quando os autos já estão escritos antes do fogo, um AGORA escrito antes de ele chegar pesa outra coisa.
  // SENTENÇA, a sugestão da ficha, já é o título da Biblioteca (o critério da Lousa de Giz, que deixou JULGAR para o Tribunal); IGUAL e PENA
  // esperam a Placa, Os Quatro Pratos e O Contrapeso; GRANDE só repetiria o apelido; TODOS repetiria a porta. Não ajuda no puzzle: sem número nem
  // coisa, não diz corda nem prato. Narrador, 06/12. Força 0 na escada E2: fala do momento, não de quem escreve)
  'A Balança Grande': 'agora',
};

// OS AUTOS DO CAPÍTULO 3 (revisão de continuidade, DESIGN.md §220; HISTORIA.md D3). Uma palavra por sala de puzzle; os respiros (A Varanda, Fique à
// Vontade, Sempre Embaixo da Luz) e a descida (Até a Rocha) não têm. Critério de sempre: nenhuma repete outro título, nenhuma é palavra de final
// (DE NOVO, CONFIRMADO, NÃO, LANÇAR), nenhuma diz o que a sala pede, e todas são força 0 na escada E2 (de fora ficaram NÓS, sobre os ecos mudos,
// que são os Escrivães 2 a 4, e ESQUECER, sobre a letra que ela não lembra de ter escrito: as duas subiriam a pista). Quase todas se leem só mais
// tarde, quando já não ajudam. FORA do friso da Biblioteca (friso.ts): o friso continua com os capítulos 1 e 2.
export const AUTOS_CAP3: Record<string, string> = {
  Vertigem: 'medo', // (quase bate: a vertigem; lê-se no cap. 4)
  'Temos Visita': 'quem', // (não bate: ela recebeu visitas; os autos perguntam quem são)
  'Sem Resposta': 'silencio', // (bate com a legenda, «Silêncio de tribunal.»; não diz quem fala nem quanto)
  Domingo: 'dia', // (quase bate: o dia que ela escolheu, p29)
  'Do Lado de Lá': 'longe', // (quase bate: o lado de lá; não diz janela nem linha; lê-se no cap. 5)
  Arrepio: 'frio', // (bate com o arrepio e com a legenda, «Corrente de ar.»)
  'Ninguém em Casa': 'sempre', // (não bate: ela viu a rua vazia; os autos, os vizinhos que fazem o mesmo para sempre)
  'Pela Metade': 'ponte', // (não bate: ela viu a metade; os autos, a ponte inteira; lê-se no cap. 5)
  Pendurada: 'noite', // (não bate: ela viu a cidade de noite, p31)
  Cinzas: 'velho', // (não bate: ela viu as cinzas; os autos, o que é antigo)
  'No Fundo': 'esperanca', // (bate com a p32, «ainda acho que alguém vem me buscar»; lê-se no cap. 6)
  Sozinha: 'ninguem', // (bate com o nome e com a legenda, «Saíram todos.»)
  Encharcada: 'agua', // (quase bate; lê-se no cap. 6)
  'Todos Contra Mim': 'lei', // (não bate: ela viu todos contra ela; os autos, a lei que os senta ali; lê-se no cap. 7)
};
Object.assign(ROOM_AUTOS, AUTOS_CAP3);

// OS AUTOS DO CAPÍTULO 4 (narrador, 20/12; docs/cap4/textos.md §9; HISTORIA.md D3). As chaves são as da planta (docs/cap4/planta.md). Mesmo
// critério: nenhum repete título do jogo, nenhum é palavra de final, nenhum diz o que a sala pede, todos força 0 na escada E2. Os respiros (s5,
// s10, s14) não têm. FORA do friso da Biblioteca, como os do capítulo 3. (Só com ?cap4=1: as salas só existem lá; as próximas entram com elas)
export const AUTOS_CAP4: Record<string, string> = {
  'Pedra Solta': 'prender', // (bate com «Emparedada»; lê-se no cap. 7)
  'A Obra Parada': 'novo', // (quase bate: a obra nova que não nasce; o «Desculpe o Transtorno» dela)
  'Colunas Deitadas': 'quebrar', // (não bate: ela viu um dominó; os autos, o que se quebrou; lê-se no cap. 6. ÚLTIMO e PRIMEIRO entregariam a pilha)
  'A Nave': 'contaveis', // (não bate: ela sentiu o pescoço; os autos dizem de quem era o templo. Lê-se desde o cap. 1; GRANDE e IGUAL ajudariam)
  'Por Cima das Casas': 'mundo', // (quase bate com «Cobertura»: o que se vê lá de cima. Lê-se no cap. 5. De fora: LUGAR, VAZIO e OUTRO (as ideias da sala), DAR (opção da q21, logo depois), CASA (a do final secreto); docs/cap4/textos.md §12)
  'O Pátio Partido': 'chao', // (bate com «Tropeço»: o chão que desceu. Lê-se desde o cap. 1. De fora: ESPELHO, OPOSTO, OUTRO, IGUAL, DENTRO e FORA (entregariam a leitura dos dois lados), DOIS, PEDRA e PORTA (as frases da sala); docs/cap4/textos.md §13)
  Entulho: 'som', // (bate com a legenda, «Algo range lá em cima.», e faz par com o SILÊNCIO de Sem Resposta. Lê-se desde o cap. 3. De fora: FOGO, ACENDER, QUENTE, FORTE e FRACO (a madeira e a pedra), CAMINHO (o óleo), SEGREDO (o nicho), CASA e ALGUÉM (o mural); docs/cap4/textos.md §13)
  'A Pedra Mais Velha': 'primeiro', // (quase bate: a pedra de antes de todas; o «Arco do Triunfo» dela é o monumento. Lê-se desde o cap. 2. De fora: DÚVIDA (a PERGUNTA dentro da moldura: a marca proibida), ACASO e JULGAR (o segredo, a lei perdida), CULPA (empurraria o Cumprir), QUEM (já é de Temos Visita), ALGUÉM, VOCÊ e NINGUÉM (as pessoas dos registros), FOGO e ACENDER (o braseiro); docs/cap4/textos.md §14)
  'Portas Iguais': 'caminho', // (não bate: ela viu uma rua sem saída; os autos, um caminho. Lê-se no cap. 5. De fora: PORTA, IGUAL e NOME (a verga; NOME já é da Lacuna), PEDRA, FOGO, LIVRO e CHÃO (as placas), PERTO (a armadilha), OUTRO e VAZIO (as casas); docs/cap4/textos.md §15)
  'Sem Nome': 'palavra', // (não bate: ela viu um arquivo; os autos, o que ele guarda. Lê-se desde o cap. 3; não ajuda: a sala junta pelo que se diz, não pelas palavras. De fora: CONDENADO (só avistado aqui), MORTE, CULPA (empurraria o Cumprir), SEGREDO, QUEM e ESCOLHA (perto da cena); docs/cap4/textos.md §15)
  'Debaixo do Templo': 'parede', // (não bate: ela viu uma garagem; os autos, a cantaria. Lê-se desde o cap. 2. De fora: PEDRA, IGUAL, FORTE, FRACO, CAIR, LONGE e ÚLTIMO (a viga e a conta dela), ABAIXO (já é d'A Placa); docs/cap4/textos.md §16)
  'Embaixo do Rio': 'escuro', // (não bate: ela viu uma goteira; os autos, a galeria. Lê-se desde o cap. 1. De fora: OUVIR, DIZER, SOM, ECO, BOATO, MENTIR, SEGUIR, LEMBRAR e OUTRO (a fila), ANTES, IGUAL e DEPOIS (a verga), QUEM e as pessoas (a frase), ÁGUA (já é de Encharcada); docs/cap4/textos.md §17)
  'Céu Pequeno': 'ultimo', // (narrador, docs/cap4/textos.md §16.2; conferido pelo enigmista: a sala não tem ordem nem fila)
  'Quatro Linhas': 'altar', // (idem: nada da porta nem das linhas; fica em cima da entrada, na parede oposta à porta, e ALTAR não está em linha nem bloco nenhum dela: não muda a conta)
};
Object.assign(ROOM_AUTOS, AUTOS_CAP4);

// OS AUTOS DO CAPÍTULO 5 (narrador, 23/12; docs/cap5/textos.md §2). As chaves são as da planta (docs/cap5/planta.md). As salas s6, s8, s12, s13 e s14
// têm o mesmo título na parede do abismo, em cima da boca de cada uma (rooms/c5abismo.ts): foi lido da beira antes de se chegar. A s4 e a s10 são
// respiros e não têm. FORA do friso da Biblioteca, como os dos capítulos 3 e 4. (Só com ?cap5=1; as próximas entram com as salas)
export const AUTOS_CAP5: Record<string, string> = {
  'Pedra Molhada': 'ir',
  Escorregão: 'trilho',
  'Frio nos Pés': 'sentir',
  'Água Parada': 'ficar',
  'Boca Seca': 'ouvir', // (narrador, docs/cap5/textos.md §9; conferido pelo enigmista: OUVIR não é palavra da sala, e nenhuma pista dela é um som)
  'Com Licença': 'esperar', // (§2.1; conferido pelo enigmista: a solução não é esperar, e a palavra não está na sala)
  Parapeito: 'alguem', // (textos.md §2.1; conferido pelo enigmista: não está em nenhuma frase da sala e não diz para onde olhar)
  'Bem Encerado': 'bom', // (narrador, docs/cap5/textos.md §12.1; conferido pelo enigmista: BOM não é palavra da máquina nem da resposta)
  'Quem Vem Lá': 'amigo', // (narrador, docs/cap5/textos.md §14.1: a resposta de quem bate, «Quem vem lá? Amigo.»; não está em nenhuma pedra, na verga nem na resposta. Ainda sem achado)
  'O Abismo': 'vir', // (narrador, docs/cap5/textos.md §16.2: o VIR grande, a giz, por cima da boca, já é o título desta sala; o motor não risca outro)
  'Cinza Fria': 'pousar', // (narrador, docs/cap5/textos.md §2.1; não está em nenhuma frase da sala nem diz a ordem do fogo)
  'Quase Sem Som': 'espelho', // (narrador, docs/cap5/textos.md §17.2: não bate: ela ouviu o silêncio; os autos, o chão. Não está em frase nenhuma da sala, não diz que o reflexo é outro lugar, e virada no chão não vira outra palavra. Ainda sem achado)
  'Cinco Linhas': 'porque', // (narrador, docs/cap5/textos.md §17.3: quase bate: a palavra presa na garganta dela; os autos começam um motivo e param. Não é palavra da porta, das placas nem da linha 5. Ainda sem achado)
  Ferrugem: 'forte', // (FORTE não está no painel da máquina; de fora: ACIMA, ABAIXO e tudo o que ela pede)
};
Object.assign(ROOM_AUTOS, AUTOS_CAP5);

// OS AUTOS DO CAPÍTULO 6 (narrador, 24/12; docs/cap6/textos.md §4). FORA do friso, como os dos capítulos 3 a 5. (Só com ?cap6=1; as próximas entram com as salas)
export const AUTOS_CAP6: Record<string, string> = {
  'Papel em Pé': 'pequeno', // (já está a giz no portão do abismo; não é palavra da porta nem das lâminas)
  'Por um Triz': 'livro', // (conferido pelo enigmista: não está em nenhuma frase da sala)
  'Boca Fechada': 'pensar', // (conferido pelo enigmista: não está em nenhuma frase da sala, e DENTRO, a metade dele, não entrega nada: docs/cap6/puzzles.md §4.7)
  'A Mais Nova': 'outro',
  // (a s5, «Retrato», é respiro: sem título)
  'Letra Miúda': 'poder', // (não é palavra de nenhuma lei do banco: docs/cap6/textos.md §9.1. A s8, «Lá no Fundo», é respiro: sem título)
  'Corrente de Ar': 'com', // (a reserva, se na sala COM parecer mandar andar junto dos ecos: 'perto'; docs/cap6/textos.md §4)
  'Vista Cansada': 'quente', // (conferido: não está em nenhuma frase da sala nem na lousa; tools/verify_c6_vistacansada.mjs)
  'Mal Contado': 'grande', // (conferido: não está na porta, nos cochos nem nas lâminas; tools/verify_c6_malcontado.mjs)
  'Pescoço Duro': 'dentro', // (o mesmo da boca do abismo, que dá para o alto dela; não é palavra da porta. A s3 o ensina; docs/cap6/textos.md §13)
  'Papel de Seda': 'depois', // (fecha ANTES e AGORA, do cap. 2; não é palavra das folhas, da porta nem do nicho; docs/cap6/textos.md §14)
  // (a s13, «Nem Ninguém», é respiro, e a s14, «Passo Curto», é lisa e muda: as duas sem título; docs/cap6/textos.md §§4, 15 e 16)
  'Vinte Passos': 'para', // (não é palavra da porta, dos arcos nem da parede; não se lê ainda; docs/cap6/textos.md §17.6)
};
Object.assign(ROOM_AUTOS, AUTOS_CAP6);

// O CAPÍTULO 7 (docs/cap7/textos.md §1): só a sala do Juiz tem título, por cima da boca por onde se entra (JULGAR + quem faz). As outras duas, nenhum
export const AUTOS_CAP7: Record<string, string> = { 'O Juiz': 'juiz' }; // i18n-ok (chave da planta)
Object.assign(ROOM_AUTOS, AUTOS_CAP7);
