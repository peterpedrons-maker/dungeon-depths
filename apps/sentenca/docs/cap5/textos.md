# Capítulo 5 · Deslizar · os textos (narrador)

> Só texto; nada aplicado no jogo. Fontes: `docs/cap5/planta.md` (aprovada em 23/12), `docs/NOMES_SALAS.md` (o critério), `docs/cap4/textos.md`, `HISTORIA.md` F5 e E2.
> O filme da estrela está em `docs/cap5/historia_estrela.md`.

## 1. Os nomes e as legendas das 16 salas · 23/12

**O critério é o de sempre.** O nome é dela, presa, no diário: o corpo, uma piada contra o medo, a Casa tratada como casa. A legenda, embaixo, é dele: o lugar e o clima.
Nenhum dos dois diz o que fazer. As **chaves** continuam as da planta; aqui muda só o que aparece na tela (`src/story/roomnames.ts` e o `subtitle` de cada sala).

| s | chave (a planta) | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|---|
| 1 | Pedra Molhada | **Piso Molhado** | Wet Floor | Piso Mojado | A água veio comigo. | The water came with me. | El agua vino conmigo. |
| 2 | Escorregão | **Joelho Ralado** | Skinned Knee | Rodilla Raspada | Nada onde segurar. | Nothing to hold on to. | Nada de donde agarrarse. |
| 3 | Frio nos Pés | **Frio nos Pés** (fica) | Cold Feet | Pies Fríos | A pedra não esquenta. | The stone never warms up. | La piedra no se calienta. |
| 4 | A Beira | **Fim do Mundo** | World's End | Fin del Mundo | A água demora a cair. | The water takes its time falling. | El agua tarda en caer. |
| 5 | Ferrugem | **Ferro-Velho** | Scrapyard | Chatarra | O ar tem gosto de moeda. | The air tastes like pennies. | El aire sabe a moneda. |
| 6 | Água Parada | **Água Parada** (fica) | Still Waters | Aguas Mansas | Nem uma onda. | Not a ripple. | Ni una onda. |
| 7 | Boca Seca | **Boca Seca** (fica) | Dry Mouth | Boca Seca | Não ouço mais a água. | I can't hear the water anymore. | Ya no oigo el agua. |
| 8 | Com Licença | **Com Licença** (fica) | Excuse Me | Con Permiso | Pedra gasta de tanto passo. | Stone worn down by footsteps. | Piedra gastada de tanto paso. |
| 9 | Bem Encerado | **Bem Encerado** (fica) | Freshly Waxed | Recién Encerado | Nem a poeira fica. | Not even the dust stays. | Ni el polvo se queda. |
| 10 | Encosta | **Sofá** | The Couch | El Sofá | Ninguém com pressa. | Nobody in a hurry. | Nadie con prisa. |
| 11 | Quem Vem Lá | **Casa Cheia** | Full House | Casa Llena | Todos ocupados. | Everyone's busy. | Todos ocupados. |
| 12 | Parapeito | **Lugar na Janela** | Window Seat | Asiento de Ventanilla | O abismo, de frente. | The abyss, head-on. | El abismo, de frente. |
| 13 | O Abismo | **Frio na Barriga** | Butterflies | Vacío en el Estómago | O chão fica para depois. | The floor comes later. | El suelo queda para después. |
| 14 | Cinza Fria | **Terra Firme** | Dry Land | Tierra Firme | As pernas ainda tremem. | My legs are still shaking. | Todavía me tiemblan las piernas. |
| 15 | Quase Sem Som | **Pé Ante Pé** | Tiptoe | De Puntillas | Até respirar faz barulho. | Even breathing is loud. | Hasta respirar hace ruido. |
| 16 | Cinco Linhas | **Nó na Garganta** | Lump in the Throat | Nudo en la Garganta | Só os meus passos. | Just my own footsteps. | Solo mis pasos. |

### Por que cada um
**Os cinco que ficam**
- **Frio nos Pés:** o corpo dela, e em inglês é também perder a coragem. É o primeiro degrau de um fio (abaixo).
- **Água Parada:** o lugar da nota, e nada concorre com ela. O inglês e o espanhol trazem o provérbio de cada um: a água calma esconde alguma coisa. Quem não o conhece vê um lago.
- **Boca Seca:** medo, não sede (ela não sente sede, p11). Bom logo depois de tanta água.
- **Com Licença:** o fio das visitas (Temos Visita, Fique à Vontade). Ela não sabia quem estaria ali; a graça é só do jogador, como em Fique à Vontade.
- **Bem Encerado:** o polido visto por uma dona de casa. Nada do relógio nem do seis.

**Os onze que mudam**
- **Piso Molhado:** a placa, como Desculpe o Transtorno abriu o capítulo 4. «Pedra Molhada» só descrevia.
- **Joelho Ralado:** «Escorregão» era quase o nome da face (Deslizar) e repetia Tropeço. O joelho é o que sobra depois, e ri da placa da sala anterior.
- **Fim do Mundo:** o que se diz de um lugar longe demais, e o que se vê dali. «A Beira» só descrevia.
- **Ferro-Velho:** o bairro do capítulo 4 (Vizinhos, Rua sem Saída) ganha o dele. «Ferrugem» repetia a legenda da Lousa de Pedra (cap. 2), «Cheira a ferrugem.».
- **Sofá:** o respiro, na casa dela. «Encosta» só funciona em português.
- **Casa Cheia:** responde a Ninguém em Casa (cap. 3). «Quem Vem Lá» repetia Quem Está Aí? (cap. 1) e trazia a palavra VIR, que é o achado da sala.
- **Lugar na Janela:** a piada de viagem contra a altura. «Parapeito» só descrevia.
- **Frio na Barriga:** o que se sente numa descida dessas, sem dizer descida. «O Abismo» fica para a aba do mapa.
- **Terra Firme:** o alívio de chegar. «Cinza Fria» repetia Cinzas (cap. 3) e apontava o fogo, que é a peça.
- **Pé Ante Pé:** o silêncio no corpo dela. «Quase Sem Som» repetia a forma de Quase Lá Fora (cap. 1).
- **Nó na Garganta:** «Cinco Linhas» contava as linhas da porta (o mesmo motivo que tirou «Quatro Linhas» do capítulo 4). E é a palavra que não sai, na porta do capítulo do silêncio.

### O fio, sem ninguém dizer
O frio sobe pelo corpo dela. No capítulo 4 a legenda dizia «O frio sobe pela sola.»; aqui são os pés (s3), a barriga (s13) e, no fim, a garganta (s16).

### Cuidados
- **Força na escada (`HISTORIA.md` E2): 0 em todos.** Nenhum fala do Escrivão, do dado ou da nota.
- **Piso Molhado** é a placa sem a palavra «cuidado», a que escapa da mão do Escrivão (cap. 4, s12, e s10 daqui). A palavra não aparece em lugar nenhum da sala, e assim deve
  ficar: nada de escrever a placa inteira no cenário.
- **As legendas não apontam peças.** Nada de portas, títulos, calhas e braseiros (s4), da lembrança da beira (s12), do reflexo (s6 e s15) nem dos ecos como peça (s11).
- **«Fim do Mundo» e o que ele pensa ali** («Já está escrito.») não se repetem: o nome é o lugar, o pensamento é o que ele lê.

### O que as legendas pedem da sala
São caixas ainda; se a arte ou o som mudarem isto, a legenda muda junto.
- **s4:** a cascata se vê cair até o lago. **s5:** ferro de verdade, enferrujado. **s7:** a queda d'água já não se ouve.
- **s8:** a pedra do caminho gasta por pés. **s10:** um encosto largo, gasto na pedra, para o nome ter graça; sem ele, a reserva é o provisório, «Encosta» · «The Slope» · «La Ladera».
- **s16:** nenhum eco e ninguém por perto (já é assim na planta).

### Para quem aplica
- Uma linha por sala em `src/story/roomnames.ts`, com a chave da planta.
- Conferido por programa: nenhum dos 16 nomes repete outro do jogo, em nenhum dos três idiomas, e nenhuma legenda repete outra.

---

## 2. Os títulos a giz · 23/12

**Uma palavra cada um, e não três ou quatro.** Em todo o jogo o título dos autos é uma palavra só (`HISTORIA.md` D1; `src/story/autos.ts`), e é assim que ele aparece em cima da entrada
e no mapa do caderno. Uma frase aqui pareceria outra coisa. Com uma palavra, o glifo também pode ter o tamanho inteiro: nenhum passa de **dois símbolos**.

### 2.1 Os sete que se veem da beira

| boca | glifos (id) | leitura | lê da beira? | por que é verdade quando ele chega |
|---|---|---|---|---|
| s6, no fim da varanda | `ficar` | FICAR | **deduz**: é a metade de ESPERAR, que está à vista ao lado | a água não se mexe; e quem sempre some, desta vez, fica até ele ler |
| s8, a janela alta | `esperar` (FICAR + DEPOIS) | ESPERAR | **lê** (cap. 2, a q14) | há alguém parado ao lado da porta |
| s12, a janela larga | `alguem` | ALGUÉM | **lê** (cap. 3, a q16; a linha 4 do altar) | da beira, a janela está vazia. Quando ele chega, quem está nela é ele |
| s13, a boca do tobogã | `vir` | VIR | **não** (aprende na s11, duas salas antes de chegar) | ela olha para trás uma vez e desce |
| s14, a porta do fundo | `pousar` (VIR + CHÃO) | POUSAR | **metade**: CHÃO, do cap. 1 | acabou a descida: ele está no chão |
| o portão do capítulo 6 | `pequeno` | PEQUENO | **lê** (cap. 1) | lá de cima, pequeno é o portão. Na frente dele, pequeno é quem chega |
| a boca do capítulo 6 | `dentro` | DENTRO | **não** (cap. 6), mas já ouviu: o dado diz `eu dentro` ao entrar em cada altar | dali em diante ele está dentro da casca do centro |

- **Para o código:** `{ s6: 'ficar', s8: 'esperar', s12: 'alguem', s13: 'vir', s14: 'pousar', portao6: 'pequeno', boca6: 'dentro' }`, no lugar dos provisórios de
  `src/scene/rooms/c5abismo.ts`. Dos provisórios, JUIZ não pode ficar (adianta o capítulo 6), e ANTES, VER, CHÃO, FOGO e PEDRA já são títulos de outras salas.
- **Dois pares se ensinam sozinhos.** ESPERAR tem FICAR dentro; POUSAR tem VIR dentro. Os dois de cada par estão à vista ao mesmo tempo. E o desenho ajuda: VIR é uma seta para baixo, e
  POUSAR é a mesma seta com o chão ao lado.
- **De cima para baixo, na parede sul,** três deles formam frase: ESPERAR · ALGUÉM · VIR. Ela só se fecha na s11, depois da nota. Ninguém aponta.
- **Dentro da sala, o mesmo título** em cima da entrada, como em todas. Nas bocas s8 e s12, que são janelas, é assim que ele descobre de que sala era a janela.

**O que ficou de fora:** NÃO, CONFIRMADO, DE NOVO, LANÇAR e a PERGUNTA (palavras de final), e NUNCA, FORA e SEM (têm o NÃO dentro); JUIZ, CONDENADO, CASA e CHAVE; NÓS e ESQUECER; PEGAR
na s6 (poria o jogador a procurar a folha antes da cena); ESPELHO (na s6 repete o que se vê; guardar para a s15); ESCOLHER no portão (gastaria a fala da s14 do capítulo 6).

**Na s12, nada ajuda.** De fora: VER, LEMBRAR, LONGE, VOLTAR, OUTRO, ANTES, ACIMA e CAMINHO (mandariam olhar para a beira); DADO, IR, CAIR e FOGO (diriam a ação). ALGUÉM fala de quem
está na janela, e só.

**Para o `enigmista` conferir quando a sala existir** (se encostar, vale a reserva):

| boca | o que não pode acontecer no puzzle | reserva |
|---|---|---|
| s8 | a solução ser fazer uma palavra **esperar** (como na s2) | DAR (`dar`) |
| s12 | ALGUÉM ser palavra da frase | GRANDE (`grande`) |
| capítulo 6 | PEQUENO na sala do portão, ou DENTRO na sala da boca, ser a palavra pedida | GRANDE no portão; SALA (`sala`) na boca |

### 2.2 As salas 1, 2, 3 e 5
Os autos põem título em toda sala de puzzle; os respiros não têm. **Sem título: s4 e s10.** (Os das salas 7, 9, 11, 15 e 16 entram com elas.)

| sala | nome dela | título (id) | bate? | lê-se | por quê |
|---|---|---|---|---|---|
| s1 Pedra Molhada | Piso Molhado | IR (`ir`) | não: ela olhou o chão; os autos, quem vai | na s7 | o dado vai aonde ele não vai. IR abre o capítulo e VIR está na descida: a mesma seta, virada |
| s2 Escorregão | Joelho Ralado | TRILHO (`trilho`) | não: ela nomeou o tombo; os autos, onde foi | sem achado ainda | a faixa de pedra polida |
| s3 Frio nos Pés | Frio nos Pés | SENTIR (`sentir`, PEGAR + DENTRO) | sim | metade: PEGAR, cap. 1 | o frio é a única coisa que ela conta da sala |
| s5 Ferrugem | Ferro-Velho | FORTE (`forte`) | não: ela viu sucata; os autos, o ferro | sem achado ainda | o ferro continua de pé |

- Nenhum ajuda: os quatro só se leem depois da sala, ou nem isso. IR não se lê antes da s7, e na s1 o dado já é a única coisa que passa pela grade.
- **De fora:** OUTRO e DEPOIS (s1); E, COM, PEGAR, PEDRA, ABRIR e PORTA (s2); DOIS, ONDE, PRENDER e COLOCAR (s3); ACIMA, ABAIXO, TROCAR, ESCOLHER e CHAVE (s5).
- **Condição da s5:** FORTE não pode estar no painel de glifos; TRILHO pode (seria o achado dele).
- **Para ligar:** um bloco `AUTOS_CAP5` em `src/story/autos.ts`, e o mesmo filtro dos capítulos 3 e 4 em `src/story/friso.ts` (fora do friso da Biblioteca):
  `{ 'Pedra Molhada': 'ir', 'Escorregão': 'trilho', 'Frio nos Pés': 'sentir', Ferrugem: 'forte', 'Água Parada': 'ficar', 'Com Licença': 'esperar', Parapeito: 'alguem', 'O Abismo': 'vir', 'Cinza Fria': 'pousar' }`.
- Conferido por programa: as onze palavras existem no léxico, e nenhuma repete título de outra sala.

### 2.3 A leitura às cegas
Fiz eu, só com os glifos que o jogador já sabe. Falta a de alguém de fora.

**Da beira, na primeira vez.** Ele lê três: ESPERAR, ALGUÉM, PEQUENO. «Tem alguém esperando lá embaixo. E o portão do fundo é pequeno.» Se olhar com calma, tira FICAR de dentro de
ESPERAR. Em POUSAR reconhece CHÃO, na porta que está no chão. VIR e DENTRO ele não lê: a seta para baixo fica em cima da boca por onde se desce, e isso basta. **O que ele leva:** alguém
escreveu nas portas aonde ele ainda não foi. Não sai com regra nenhuma nem com ordem de fazer nada.

**Os enganos possíveis**
| engano | o que faço com ele |
|---|---|
| ALGUÉM: «tem gente naquela janela» | fica. É o que a sala desmente quando ele chega |
| ESPERAR: «tenho de esperar aqui» | dura pouco: não há nada na beira que mude |
| a seta de VIR: «é por ali» | é verdade, e a boca está do outro lado do vazio |
| PEQUENO: «há outro maior» | não há; o tamanho do portão, de perto, responde |

**Na volta, depois do altar.** Lê todos, menos DENTRO. FICAR, ESPERAR, ALGUÉM, VIR, POUSAR: agora parecem escritos por quem ficou esperando. É a releitura que se quer, e só existe depois
da nota.

**Força na escada:** cada título sozinho, 0. A frase ESPERAR · ALGUÉM · VIR, relida depois da nota ao lado da p32 («ainda acho que alguém vem me buscar»), é **força 1**: antes da nota não
aponta para ninguém. Está na tabela E3 da `HISTORIA.md`.

## 3. Os pensamentos do capítulo: de 11 para 9

**Saem dois:**
- **«Nunca vi o dado tão quieto.» (s8).** O dado acabou de dizer `eu lembrar ele` e ficou imóvel na mão. O pensamento descrevia isso e apontava para onde olhar. A cena fica com duas reações.
- **«Escorregar não tem passo.» (s13).** Explicava a graça: a cabeça do Contador cai para zero, e ele coça os pontos. Quem viu a s8 entende sem legenda. E ninguém lê escorregando.

| nº | sala | pt | en | es | quando |
|---|---|---|---|---|---|
| 1 | s4 | Já está escrito. | Already written. | Ya está escrito. | seção 3.1 |
| 2 | s6 | A letra dela. | Her handwriting. | La letra de ella. | com o caderno fechado, depois de `voce ler perg`, quando ela vai embora |
| 3 | s6 | Estava com ele. | He had it. | La tenía él. | logo em seguida |
| 4 | s8 | Desta vez não sumiu. | No vanishing, this time. | Esta vez no desapareció. | quando ele chega a um passo dela |
| 5 | s8 | Agora conta outros passos. | Now he counts other steps. | Ahora cuenta otros pasos. | quando o Contador passa do terceiro passo dela |
| 6 | s10 | Eu conheço essa voz. | I know that voice. | Conozco esa voz. | quando ela murmura junto da 1ª resposta |
| 7 | s10 | Não sabe ler o que eu escrevo. | Can't read what I write. | No sabe leer lo que escribo. | só se ele escreve letras ou desenha |
| 8 | s10 | Faltou uma letra. | A letter's missing. | Le falta una letra. | quando ele olha a palavra que ficou na parede |
| 9 | s11 | Ele estava lá. | It was there. | Él estaba ahí. | quando o eco dela sai de vista |

- **Por que o 5 fica:** é o que prepara a s13. O jogador precisa ter percebido de quem são os passos.
- **Por que o 8 fica:** sem ele, «cuidad» parece um erro do jogo.
- **A regra de 16/12** (uma a três reações por cena de personagem) vale em todas, menos na s13, que agora não tem nenhuma. Se o Pedro quiser uma ali, volta a dela e sai a 5.
- As duas linhas da face 6, no caderno, continuam fora desta conta, como na planta.

### 3.1 A s4, em definitivo: um pensamento só
**«Já está escrito.» · «Already written.» · «Ya está escrito.»** Uma vez, sem travar o jogador.
- **Quando:** ele está na borda, olhando para fora, com **pelo menos um título no meio da tela por 1,5 s**. Não ao entrar na sala, nem enquanto só olha a queda-d'água.
- **Se não olhar para nenhum:** depois de 8 s na borda, sai assim mesmo, desde que haja um título na tela.
- **Antes dele, silêncio:** a legenda da sala já sumiu, a pergunta ENTÃO já acabou, e o dado não fala.
- **Depois dele, o sino** (seção 5), nunca junto.
- Nada sobre a altura, o fogo apagado, o atalho ou o sino.

## 4. A pergunta ENTÃO · no jogo (`src/story/quiz.ts`, q22)
No corredor 3→4 (`'Frio nos Pés'`, `after`). O id **q22** estava reservado para ela no roteiro; por isso não é o q29.

| | pt | en | es |
|---|---|---|---|
| certa | então | then | entonces |
| errada | depois | after | después |
| errada | e | and | y |
| errada | em vez de | instead of | en vez de |

- **«depois»** é a armadilha forte, e é justa: DEPOIS tem glifo próprio, que o dado já perguntou no capítulo 1.
- **«e»** é o que lê quem viu as peças acenderem e não reparou na ordem. Está na frase da s2.
- **«em vez de»** é a face de antes.
- **Mudou do roteiro:** saiu «antes». Quem viu a luz correr uma vez já a descarta.

## 5. O sino da cidade: nenhum texto
**O som basta.** O jogador já ouviu esse sino duas vezes no capítulo 4, no caminho obrigatório (depois da s11 e depois do altar). Já sabe que ele está na cidade, que não tem badalo e que toca
quando há coisa nova. Um pensamento aqui só poderia repetir isso ou mandar voltar.

- **O que conta por ele é a direção.** As badaladas vêm **do vão do atalho**, na parede do norte, às costas de quem olha o abismo. Ele se vira para o som e vê a escada.
- **Três badaladas**, de longe. **Quando:** com «Já está escrito.» fora da tela há 3 s ou mais.
- **O dado** pode virar o olhar para o vão, sem balão.
- **O mapa** não precisa de marca. Aberto o atalho, o desenho mostra a beira ligada à s1, encostada na cidade. O mapa hoje não marca história nova, e não proponho que passe a marcar.
- **Na praça:** os ecos reunidos e «Ouvir», como nas outras duas. «Estão todos aqui.» não se repete.

**Dois cuidados para o motor**
1. `sinoChama` (`c4historia.ts`) não serve aqui como está. Só toca se a história da vez for a dele: quem ainda não ouviu a 1ª ou a 2ª não ouviria nada na beira. E, num jogo recarregado, traria
   de volta «O sino não tinha badalo.». Na beira o sino toca sempre, sem pensamento.
2. `src/story/conto.ts` só conhece as histórias 1 e 2; a 3ª entra com o filme, e a cidade as conta em ordem.

**Reserva, só se o Pedro jogar e não perceber o sino:** «Outra vez o sino.» · «That bell again.» · «Otra vez la campana.» Seria o décimo pensamento.
