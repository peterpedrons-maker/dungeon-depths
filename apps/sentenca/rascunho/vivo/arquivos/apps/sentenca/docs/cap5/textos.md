# Capítulo 5 · Deslizar · os textos (narrador)

> Só texto. No jogo, atrás de `?cap5=1`: os nomes e títulos das salas já feitas, «Já está escrito.», a pergunta ENTÃO e a folha p41 (seção 6). Fontes: `docs/cap5/planta.md` (aprovada em 23/12), `docs/NOMES_SALAS.md` (o critério), `docs/cap4/textos.md`, `HISTORIA.md` F5 e E2.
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

---

## 6. A folha p41 (s5, «Ferro-Velho») · em definitivo · 23/12, em `src/story/herpages.ts`

| pt | en | es |
|---|---|---|
| Vi umas portas de longe. Já têm coisa escrita a giz. / Ainda nem cheguei lá. / Alguém passou antes de mim. Espero que tenha saído. | I saw some doors from a distance. There's chalk writing on them already. / I'm not even there yet. / Someone went before me. I hope they got out. | Vi unas puertas de lejos. Ya tienen algo escrito con tiza. / Todavía no llegué. / Alguien pasó antes que yo. Ojalá haya salido. |

Medida: 12 / 13 / 13 linhas de 16 letras. Só com `?cap5=1`; a portinhola da sala já a procura pelo id.

- **Mudou do roteiro (C5.2):** saiu «em cima das portas lá de baixo». A frase dizia, em português, o que as teclas ACIMA e ABAIXO da máquina ensinam na mesma sala.
- **Entrou a última linha.** «Alguém passou antes de mim» é o erro dela (ninguém passou: foi escrito antes). «Espero que tenha saído» é a pergunta que a sala seguinte responde.
- **Ao lado do «Já está escrito.» dele (s4):** os dois viram a mesma coisa e tiraram conclusões diferentes. Nenhum dos dois é corrigido.
- **Relida depois da nota:** ela também passou antes de alguém. **Força 0:** não fala de quem escreve.

---

## 7. A sala 6, «Água Parada»: A NOTA · em definitivo · 23/12

**O que a cena tem de deixar:** a folha que faltava no caderno estava com o de capuz. O resto é conclusão de quem joga; ninguém a diz.
**O tom:** quase nada acontece, e tudo devagar. Nenhum puzzle, nenhum eco, nenhuma pergunta do dado, nenhuma palavra que escapa.

### 7.1 O lugar (o que a cena pede; o desenho é do `cenografo`)
- Entra-se pelo leste, 3 m acima do chão. Dali se vê **o lago inteiro**, e o Escrivão aparece primeiro **de cabeça para baixo, na água**; depois, em cima, ele.
- **A laje dele:** na parede do oeste, uns 3 m acima da água e fora do alcance. Atrás dela, uma fenda escura por onde ele sai.
- **A língua de pedra polida:** desce da laje até a margem do sul, passando por cima do canto do lago. É por ela que a folha escorrega. Já está gasta: não é novidade nem peça.
- **Onde a folha para:** um ponto fixo da margem, no caminho da porta do sul, a uns 10 m da laje. De quem está ali, a laje e o reflexo cabem na mesma tela.
- **A porta do sul está fechada** e não tem frase nem «Tentar abrir». Abre no fim da cena (7.2, passo 10).
- **Nada na sala pode parecer uma parede lisa de escrever.** A nota fala da «parede lisa» (capítulo 7), e o jogador a procuraria aqui. Polidos, só o chão, a laje e a língua.
- **Com o espelho desligado** (qualidade baixa) a cena vale igual: ele se vê direto na laje. O anel na água (passo 9) é desenho e fica.

### 7.2 A cena, passo a passo

Na última coluna, «dele» é do jogador.

| nº | s | o que se vê e o que se ouve | o jogador | a câmera |
|---|---|---|---|---|
| 0 | | Ele está de pé na laje, imóvel, uma folha na mão. Nem um som de água. Legenda: «Nem uma onda.» O dado olha para ele, como no capítulo 4 | anda e olha à vontade; nada tem hora | dele |
| 1 | 3,2 | O jogador chega à margem do sul, com a legenda já fora da tela. A câmera vira até ele e se fecha nele (0,8). O Escrivão aproxima a folha do rosto, **vira-a de cabeça para baixo e a desvira**, e baixa a mão | parado | **da cena** (23/12; era dele, e de longe não se via que era um papel: 7.7), com as faixas |
| 2 | 5,0 | Olha para o jogador e **abre os dedos** (0,6). A folha cai na língua (0,8), escorrega, dá uma volta e meia, perde força e para na margem (3,6). Só papel na pedra | parado | **da cena**: segue a folha da mão até o chão; a lente abre conforme ela chega perto |
| 3 | | A folha no chão. O Escrivão continua lá, olhando | livre; **«Pegar a folha»** | dele |
| 4 | 0,6 | A folha some do chão | parado | dele |
| 5 | 5,4 | O caderno abre sozinho **no relato**, nas duas páginas do começo, e fica (0,9 + 2,5). A última linha é «não acredite em tudo o que eu». **A página vira** (0,6). Do outro lado, o buraco de sempre; a folha entra nele e a fita a prende (1,4), já com o texto inteiro | assiste | **o caderno** |
| 6 | | A nota | lê, volta a página, folheia, fecha quando quiser | o caderno, dele |
| 7 | 1,0 + 5,4 | O caderno fecha. O Escrivão ainda está lá, de mãos vazias. O giz dele, e o balão: `voce` `ler` (1,4), uma pausa (0,6), `perg` (0,8). Os três ficam (1,4); os dois primeiros apagam e **a última marca fica sozinha** (1,2) | sem andar; olha em volta | dele; só se o Escrivão estiver fora da tela, vira até ele (0,8) |
| 8 | 2,0 | Silêncio. Ele espera uma resposta. **Nenhum botão aparece** | livre | dele |
| 9 | 4,5 | Vira-se e sai andando pela fenda; no lago, o reflexo vai junto. Da barra do manto cai um pouco de pó branco, o primeiro do jogo, e a água faz **um anel só**, que se abre e some | livre | dele |
| 10 | 1,2 + uns 6 + 0,8 | Com ele fora de vista: «A letra dela.» Um respiro de 0,8. «Estava com ele.» Depois, longe, a porta do sul abre: foi aberta pelo outro lado | livre | dele |

- **A conta:** cerca de 34 s correm sozinhos; a câmera sai da mão dele por uns 14 s (os passos 1, 2 e 5), mais 0,8 se ele estiver olhando para o outro lado. A leitura não tem relógio.
- **O gesto do passo 2 não se explica.** Ele olha para o jogador ao abrir os dedos: foi de propósito. Se era dar, devolver ou confessar, não se diz.
- **O passo 7 na tela é só glifo.** Os autores: Você leu? · Did you read it? · ¿Lo leíste?
- **O dado:** olha para ele até o passo 2. Depois, quieto até a sala seguinte: sem balão, sem cochilo, sem cara nova. `eu lembrar ele` é da s8.
- **A força (`HISTORIA.md` E2):** 5, a única. O passo 1 é 2 e a folha na mão dele é 3, ambos segundos antes da prova e dentro do teto. O pó só no passo 9: antes da nota, nunca.
- **A s8 continua inteira.** Aqui ele está longe, não se alcança, e vai embora como sempre. «Desta vez não sumiu.» é de quando ele deixa chegar perto.

### 7.3 A nota (E5): conferida, sem mudança
Está em `herpages.ts` (`nota`), a primeira depois do relato, e aparece em todo o jogo como buraco.

| pt | en | es |
|---|---|---|
| escrevi. | wrote. | escribí. |
| Na parede lisa não lembrei a palavra. Pus o risquinho com os dois pontos em cima. | At the smooth wall I forgot the word. I drew the little line with two dots on top. | En la pared lisa olvidé la palabra. Puse la rayita con dos puntos arriba. |
| A Casa aceitou. A mão escreve sozinha. Perco uma letra por | The House took it. My hand writes alone. I lose a letter a | La Casa la aceptó. La mano escribe sola. Pierdo una letra por |

- **Cabe:** 13 / 13 / 13 linhas. **Costura** com o relato nos três. O «risquinho» é o mesmo da p3 («little line», «rayita»).
- **O desenho do último parágrafo:** a sépia vai de cheia a uns 40%, linha a linha. E **falta uma letra só: o «t» de «letra» · «letter» · «letra»** (em inglês, o segundo), com o lugar
  vazio e um fantasma de uns 12%. A mesma letra, na mesma palavra, nos três idiomas. O texto guardado continua inteiro; quem tira a letra é o desenho da página, sempre que ela aparece.
- Uma letra basta. Duas já parecem defeito, e a s10 («Faltou uma letra.») precisa de que a primeira tenha sido vista.

### 7.4 Os dois pensamentos (nº 2 e 3 da conta de 9)

| pt | en | es |
|---|---|---|
| A letra dela. | Her handwriting. | La letra de ella. |
| Estava com ele. | He had it. | La tenía él. |

Um de cada vez, sem travar, só com ele fora de vista. Nenhum outro na sala.

### 7.5 A folha «Autos» no caderno
- **Quando:** no fim do passo 10, sem aviso, som nem botão pulsando.
- **Onde:** logo antes do mapa, que já mostra o nome e o título de cada sala. Sem título na página e sem linha no índice.
- **Como se acha:** na primeira vez que ele abre o caderno depois da cena, o caderno abre nela. Se houver folha, face ou cópia nova, elas passam na frente, e ela espera a vez seguinte.
- **As colunas:** à esquerda, os nomes dela, em sépia, no idioma da hora; à direita, o título em glifo, no lápis dele (foi ele quem copiou da porta). Só as salas já visitadas, na ordem do caminho.
- **O lado direito vazio:** nos respiros, que não têm título, e nas salas em que ele nunca olhou o título (a regra do mapa). Uma linha em branco separa os capítulos.
- **Nenhum pensamento, nenhuma tradução.** Que as duas colunas são da mesma pessoa, quem diz é ele, se quiser.

### 7.6 Quem anda para longe, volta depois ou pula

| ele faz | acontece |
|---|---|
| para na entrada ou volta antes de descer | o Escrivão espera na laje, sem prazo. A cena só começa na margem |
| vai embora com a folha no chão | a folha e o Escrivão ficam onde estão. Na volta, igual: ela não cai outra vez |
| passa por cima da folha | a porta do sul está fechada. A folha é a única coisa no caminho |
| fecha o caderno na hora, sem ler | a cena segue igual: a pergunta é a mesma, e agora é a sério |
| pula o passo 2 | a folha já está parada na margem. **Pegar não se pula** |
| pula o passo 5 | o caderno já está aberto na nota. Pular não fecha o caderno |
| pula os passos 7 a 9 | o Escrivão já foi e a porta abre; os dois pensamentos vêm mesmo assim |
| sai da sala durante os passos 8 a 10 | os dois pensamentos vêm onde ele estiver, no primeiro momento calmo. A porta abre |
| joga o dado nele, ou escreve a giz | o dado quica como em qualquer coisa; o giz fica sem resposta (a conversa é da s10) |
| fecha o jogo antes de pegar | volta com a folha no chão, se ela já tinha caído, e ele na laje |
| fecha o jogo depois de pegar | a nota está no caderno. Ao entrar na sala, a cena segue do passo 7 |
| volta depois de tudo | a laje vazia, a água sem uma onda, a porta aberta. Nada se repete |

**A porta fechada é decisão minha.** Sem ela, dava para passar por cima da folha, e o que vem depois conta com a nota: `eu lembrar ele` (s8) e a p42 (s9) antes dela seriam pista forte demais.
Não é puzzle: ele sai, e a porta se abre pelo lado de lá.

### 7.7 A leitura às cegas
Fiz eu, fingindo não ler nenhum glifo nem lembrar do começo do jogo; depois (23/12), duas vezes, um agente que não conhece a história, só com as imagens (gente de verdade ainda não leu).

**A de fora, 1ª vez:** entendeu a folha, a mão que escreve sozinha e que o jogador vai pelo mesmo caminho. Não entendeu que a coisa clara na mão dele era um papel, nem viu a folha sair
da mão («poderia ter caído»). **O que mudou:** a câmera da cena vira até ele e se fecha já no passo 1; a folha ficou mais clara e não some mais na pedra durante a descida; a lente a segue até o chão.

**A de fora, 2ª vez:** «ela olha para mim, estende o papel e solta. Para mim foi de propósito.» Desconfiou que ele fosse a mulher do caderno e desistiu sozinha com «Estava com ele.» Está certo assim.

**O que ele entende:** o de capuz esperava por mim com uma folha. Tentou ler, não conseguiu, e a soltou na minha direção. É a folha que faltava no caderno dela. Ela se esqueceu de uma
palavra, pôs um sinal no lugar, a Casa aceitou, e agora a mão escreve sozinha e as letras vão embora. Ele me mostra um sinal igual ao que ela descreveu, espera, e vai.
**O que não entende, e está certo:** onde fica a parede lisa, e que palavra faltou. São do capítulo 7.

| o que lia errado | o que mudei |
|---|---|
| «escrevi.» sozinho não dizia nada: o relato foi lido horas antes, e a frase cortada fica **na folha anterior** do caderno, fora da vista | o caderno abre no relato e a página vira (passo 5) |
| «o de capuz roubou a folha dela» era a única leitura | ele tenta ler e não consegue (passo 1), e solta de propósito, olhando para o jogador (passo 2) |
| o balão eram três rabiscos quaisquer | a última marca vem depois de uma pausa e fica sozinha: um risquinho com dois pontos em cima, o que ele acabou de ler (passo 7) |
| «Perco uma letra por» lia-se como frase cortada, não como perda | a letra que falta, dentro da palavra «letra» |
| «parede lisa» seria a parede polida desta sala | nada aqui parece parede de escrever (7.1) |
| «Estava com ele.», com ele ainda na laje, soava a acusação dita na cara | os pensamentos só vêm depois que ele sai |

**O que ainda pode sobrar:** «ele pegou a folha dela» continua possível, e fica. É a leitura que as salas 8, 10 e 11 desfazem aos poucos.

### 7.8 Para quem monta
- **Os textos da cena**, para `src/story/c5textos.ts`:
  ```ts
  export const C5_NOTA = {
    legenda: T('Nem uma onda.', 'Not a ripple.', 'Ni una onda.'),
    fala: ['voce', 'ler', 'perg'], // não se traduz na tela
    letra: T('A letra dela.', 'Her handwriting.', 'La letra de ella.'),
    comEle: T('Estava com ele.', 'He had it.', 'La tenía él.'),
  };
  ```
  O nome da sala vai para `roomnames.ts` (`'Água Parada': T('Água Parada', 'Still Waters', 'Aguas Mansas')`) e o título para `AUTOS_CAP5` (`'Água Parada': 'ficar'`).
- **Os glifos:** `voce`, `ler` e `perg` se leem desde o capítulo 1, e a frase inteira já foi ouvida no 3 (s14). FICAR é do 3. Nenhuma palavra nova.
- **Dois automatismos de hoje atrapalham**, e a folha `nota` tem de ficar fora deles: `App.tsx` pensa sozinho «Outra folha dela.» ou «A letra dela de novo.» a cada folha achada (gastaria
  o pensamento antes da hora), e pegar uma folha toca o som da gema (`sfx('gem')`). Aqui, só papel.
- **O caderno que abre sozinho** no relato, vira a página e recebe a folha não existe: hoje ele abre direto na folha, e só quando o jogador aperta.
- **O balão que apaga os dois primeiros símbolos** também não. Reserva: os três ficam, com a pausa antes do último.
- **O marco** da cena (para salvar) entra só no passo 9. Antes disso vale o que está no caderno: com a `nota` e sem o marco, a cena recomeça no passo 7.
- **O som** (`sonoplasta`): silêncio de propósito. O papel na pedra, o giz dele, um pingo quase inaudível no anel, a porta ao longe. A música cala ao entrar e volta na s7.
- **Os tempos** são de papel; ninguém os viu correr.

---

## 8. A sala 8, «Com Licença»: ele espera · em definitivo · 23/12

**O que a cena tem de deixar:** ele não foge mais, e o dado o conhece. Ninguém diz de onde.
**O tom:** uma visita que não se sabe receber. O jogador nunca perde o controle: sem faixas, sem câmera, sem trava. Por isso não há o que pular.

**Mudou do roteiro (C5.5): ele não sai pela porta da sala.** Ela é o puzzle. Se saísse por ali, ou a abria para o jogador, ou só podia ir embora depois da solução. Ele sai por uma
passagem dele, e a cena não precisa da porta para nada.

### 8.1 O lugar (o que a cena pede; o desenho é do `cenografo`)
- **Onde ele espera:** de pé, do lado da porta mais longe da entrada, a uns 2,5 m do batente. De quem entra, a porta e ele cabem na mesma tela. Olha para a entrada.
- **A parede do Contador:** polida, uns 6 m livres, a três ou quatro passos dele. Pela planta, a do leste, do canto do sul para o norte.
- **A passagem dele:** no fim dessa parede, da largura dele. **Fechada, é uma laje igual às outras**, com uma junta fina: sem moldura, título, frase nem aviso de ação.
- **O gasto do chão** é mais fundo entre onde ele espera e a passagem: alguém andou ali muito tempo, de um lado para o outro. É a legenda da sala, e ninguém aponta.
- **O pó:** um pouco de giz no chão, onde ele estava parado. Fica depois que ele vai.
- **Ele só existe na sala depois do marco `nota5`.** Da beira e da varanda, a janela da s8 continua escura.

**O que a cena pede do puzzle (para o `enigmista`)**
1. Nenhuma peça nem superfície de escrever a menos de 2 m dele, no caminho dele ou na parede do Contador.
2. Nenhuma resposta com 14, com 22 ou com DOIS DOIS: é o último número que o Contador diz.
3. A sala não pede para esperar (já estava na §2.1, por causa do título).

### 8.2 A cena, passo a passo
Na coluna do jogador, tudo é «livre».

| nº | s | o que se vê e o que se ouve | o jogador |
|---|---|---|---|
| 0 | | Ele espera, sem prazo, virado para a entrada. Só o capuz se mexe: segue o jogador, **e nunca olha para a porta nem para peça nenhuma**. O dado olha para ele. Legenda: «Pedra gasta de tanto passo.» | anda, olha, mexe na porta |
| 1 | 0,6 | **O gatilho:** o jogador a 1,8 m dele, sem legenda, balão, painel nem caderno na tela. Nada acontece. É a primeira vez que nada acontece | |
| 2 | 2,9 | **«Desta vez não sumiu.»** | |
| 3 | 0,8 | Silêncio. O dado recua um pouco na mão, sem tirar os olhos dele | |
| 4 | 7,9 | O balão do dado, **uma vez no jogo inteiro**: `eu` `lembrar` `ele` (4,3 para escrever, 3,6 à vista). No último símbolo, o capuz desce do rosto do jogador para o dado, e fica | |
| 5 | 1,2 | O balão some. Ele ainda olha para o dado. Nenhuma resposta | |
| 6 | 0,8 | Vira-se para a parede. No canto dela, o Contador se risca, **ainda sem cabeça** | |
| 7 | 9,9 | Ele anda **catorze passos** (0,7 cada). A cada pé no chão, um toque de giz, e a cabeça do Contador diz o número. Do quarto em diante, o Contador anda atrás dele, pela parede. **No quarto: «Agora conta outros passos.»** | |
| 8 | 3,2 | A laje, que se abriu no décimo segundo passo, fecha atrás dele: trinco, pedra | |
| 9 | 4,0 + 1,2 | (desde o último passo) A parede acaba. O Contador para com `n2 n2`, virado para onde ele foi. Depois se desfaz em pó | |

- **A conta:** `n1` · `n2` · `n3` · `n4` · `n5` · `n1 n0` · `n1 n1` · `n1 n2` · `n1 n3` · `n1 n4` · `n1 n5` · `n2 n0` · `n2 n1` · `n2 n2`. **O sexto passa como os outros**: ele já vem andando, sem pausa nem gesto. `n1 n0` é do capítulo 6.
- **Sem cabeça no passo 6** porque o zero sozinho é a graça da s13.
- **O Contador se desfaz** porque um número parado na parede de um puzzle vira pista. A sala fica limpa.
- **Uns 30 s ao todo.** Os tempos do balão mudam com a velocidade do texto: os passos esperam o fim de cada fala, não o relógio.
- **O dado** fica calado até sair da sala: sem balão, sem cochilo, sem cara nova. As faces e o arremesso funcionam como sempre.
- **O capuz que desce para o dado** é a única resposta dele. Nenhuma mão estendida: repetiria o pedido do capítulo 4.
- **Autores** (nunca na tela): Eu me lembro dele. · I remember him. · Lo recuerdo.

### 8.3 Os dois pensamentos (nº 4 e 5 da conta de 9)

| pt | en | es | o gatilho exato |
|---|---|---|---|
| Desta vez não sumiu. | No vanishing, this time. | Esta vez no desapareció. | 0,6 s depois do gatilho (passo 1) |
| Agora conta outros passos. | Now he counts other steps. | Ahora cuenta otros pasos. | o Contador bate `n4`, **com ele na tela**; se não estiver, no primeiro número em que estiver, até o `n2 n2` se desfazer. Se nunca o vê, não vem |

Sem travar, um de cada vez. O segundo não volta depois: sem o Contador à vista, não quer dizer nada.

### 8.4 Quem anda para longe, volta depois ou resolve antes

| o jogador faz | acontece |
|---|---|
| não chega perto | ele espera. A cena não começa sozinha com a porta fechada |
| vai mexer na porta com ele ali | nada muda. Ele acompanha o jogador com o capuz, e só |
| **resolve a porta antes** | ele não reage e continua à espera. Com a porta aberta, a cena começa quando o jogador chega a 1,8 m dele **ou pisa na soleira**, 2 s depois do som da porta |
| erra, e a Casa recusa | a sala volta; ele, o Contador e a conta não. No escuro, tudo para onde está |
| abre o caderno, a pausa ou um painel | tudo espera, e segue de onde parou |
| está sem o dado na mão, ou com o giz | os passos 1 e 2 vêm; o 3 espera o dado voltar |
| se afasta entre os passos 2 e 6 | ele fica onde está. Só se vira para ir quando o jogador está na sala e o tem na tela |
| **fica na frente dele** | ele para a um passo e espera; o Contador também, com o número que tinha. Ninguém empurra ninguém |
| vai atrás até a passagem | vê-o entrar e a laje fechar. Ele enche o vão: não dá para passar junto |
| joga o dado nele | quica, como em qualquer coisa |
| sai da sala no passo 7 | a cena se conclui sem ele |
| volta depois de tudo | o pó no chão, a laje fechada, a parede limpa. Nada se repete |

**Os marcos (para salvar)**

| marco | quando entra | ao recarregar |
|---|---|---|
| nenhum | | ele espera; a cena começa do começo |
| `licenca5dado` | o balão do dado aparece | ele espera no mesmo lugar. Com o jogador a 1,8 m, segue do passo 5: nem o pensamento nem o dado se repetem |
| `licenca5` | o 14º passo | não há ninguém |

**Quem atravessa correndo.** Ao entrar na s9 com `licenca5dado`, entra também `licenca5`: ele já foi. Sem `licenca5dado`, ele continua à espera na s8. Se nem assim o jogador voltar, a cena se fecha
quando ele entra na s10, onde ele já está sentado; e `eu lembrar ele` passa para lá, na primeira vez em que os dois ficam perto.

### 8.5 A leitura às cegas
Fiz eu, sem ler LEMBRAR. **Falta a de alguém de fora.**

**O que ele entende:** o de capuz, que sempre some, ficou. O dado disse alguma coisa com EU e com ELE, olhando para o capuz, e se calou. O capuz olhou para o dado. Aí foi embora sem pressa, e o homem
de giz, que contava os meus passos, agora conta os dele.

| o engano possível | o que faço com ele |
|---|---|
| «claro que o dado o conhece: foi ele que o jogou no poço» | fica. É a explicação fácil, e é verdade. A s11 («Ele estava lá.») a alarga |
| ELE seria o Contador | o dado fala antes de o Contador aparecer |
| «a porta que ele usou é a saída» | a laje não tem frase nem aviso, e a cena mostra que é dele. **É o que mais quero ver testado** |
| «catorze é a resposta da porta» | o número se desfaz, e o puzzle não usa nem 14 nem 22 |
| «tenho de esperar, está escrito ESPERAR» | nada na sala muda com o tempo |
| «ele está guardando a porta» | ele sai do caminho antes ou depois da solução, tanto faz |

### 8.6 Para quem monta
- **Os textos**, para `src/story/c5textos.ts`:
  ```ts
  export const C5_LICENCA = {
    legenda: T('Pedra gasta de tanto passo.', 'Stone worn down by footsteps.', 'Piedra gastada de tanto paso.'),
    naoSumiu: T('Desta vez não sumiu.', 'No vanishing, this time.', 'Esta vez no desapareció.'),
    dado: ['eu', 'lembrar', 'ele'], // uma vez no jogo; não se traduz na tela
    outros: T('Agora conta outros passos.', 'Now he counts other steps.', 'Ahora cuenta otros pasos.'),
    conta: [['n1'], ['n2'], ['n3'], ['n4'], ['n5'], ['n1', 'n0'], ['n1', 'n1'], ['n1', 'n2'], ['n1', 'n3'], ['n1', 'n4'], ['n1', 'n5'], ['n2', 'n0'], ['n2', 'n1'], ['n2', 'n2']],
  };
  ```
- **O nome** em `roomnames.ts`: `'Com Licença': T('Com Licença', 'Excuse Me', 'Con Permiso')`.
- **Já existe:** o Escrivão que anda, encara e espera, e o passo de 0,7 s (`notaCena.ts`); o som da porta de pedra (`c5porta`); `ctx.dieLook`, `ctx.dieTalk`, `ctx.calaDado`.
- **Não existe:**
  1. **o Contador que anda ao lado de alguém dizendo números de dois algarismos.** O que anda (`makeContadorVivo`) segue um laço e mostra um algarismo; o de dois (`makeContadorConta`) não anda;
  2. o recuo pequeno do dado na mão (hoje só o do fogo, com susto);
  3. um corpo em que o jogador esbarra, e que para quando ele está na frente;
  4. a laje que abre e fecha.
- **`semPergunta` da sala** tem de valer enquanto ele estiver ali. Sem isso, com a porta resolvida e o jogador parado, o motor faz a pergunta do dado no meio da cena.
- **O balão** é fala, não pedido: entra em «Conversas» (`{ id: 'licenca', cap: 5, lugar: 'Com Licença', depois: false, parts: [{ id: 'licenca-a', falas: [['eu', 'lembrar', 'ele']] }] }`). O quadro: ele, visto por cima do dado.
- **O som** (`sonoplasta`): nenhuma música enquanto os passos contam. O pé e o giz caem juntos.
- **Os tempos** são de papel; ninguém os viu correr.

---

## 9. O título da sala 7 · 23/12
Os outros dois já existem: **FICAR** (s6, já em `autos.ts`) e **ESPERAR** (s8, §2.1). Faltava o da s7.

| sala | nome | título (id) | bate? | lê-se | por quê |
|---|---|---|---|---|---|
| s7 | Boca Seca | OUVIR (`ouvir`, PEGAR + SOM) | não: ela sentiu a boca; os autos, o ouvido | deduz: PEGAR (cap. 1) e SOM (cap. 3) | é a sala em que a água deixa de se ouvir. Dois símbolos, nenhuma outra sala o usa |

- **De fora:** IR (é a palavra da sala, e já é o título da s1); DIZER, ESCREVER, SEGUIR e SILÊNCIO (já são títulos; o último é também o tema do capítulo 6); PENSAR (DIZER + DENTRO: o que não se
  diz é do capítulo 6); SABER (tem o CONFIRMADO dentro).
- **Condição, para o `enigmista`:** OUVIR não é palavra da sala, e nenhuma pista dela é um som. Se for, a reserva é **QUENTE** (`quente`).
- **Para ligar,** em `AUTOS_CAP5`: `'Boca Seca': 'ouvir'` e `'Com Licença': 'esperar'`.

---

## 10. As perguntas IR e LEMBRAR · prontas para `src/story/quiz.ts`
Quatro significados embaralhados e «não sei», como sempre.

### 10.1 IR (q23), no corredor 7→8

| | pt | en | es | quem escolhe |
|---|---|---|---|---|
| certa | ir | go | ir | |
| errada | vir | come | venir | viu que alguma coisa se move, e não de quem se afasta |
| errada | voltar | return | volver | viu a sala voltar ao começo, depois de um erro |
| errada | então | then | entonces | lembra da sala (uma frase dispara a outra), e não da palavra |
| | não sei | I don't know | no sé | |

- **Os quatro glifos são o mesmo desenho virado:** uma seta com os mesmos quatro pontos. IR aponta para cima, VIR para baixo, VOLTAR para a esquerda, ENTÃO para a direita. As armadilhas são quem olhou a seta e
  não o lado.
- **ENTÃO** é a mais forte e é justa: foi a pergunta anterior, e o glifo está na face do dado.
- **Mudou do roteiro:** saiu «cair», que ninguém escolhe para uma seta que sobe.

**Já pode ter sido entendida? Só se a s7 obrigar.** O motor pergunta a quem já *viu* o glifo, e IR está visto desde o título da s1, onde ainda não se lê. **Condição para o `enigmista`:** ninguém sai da s7
sem ter usado IR, e no achado a coisa se **afasta** de quem lê. Se ela também puder chegar, «vir» deixa de ser erro.

### 10.2 LEMBRAR (q24)

| | pt | en | es | quem escolhe |
|---|---|---|---|---|
| certa | lembrar | remember | recordar | |
| errada | ver | see | ver | leu só a primeira metade, que conhece desde o capítulo 3. E o dado olhava mesmo para ele |
| errada | saber | know | saber | leu «eu o conheço». SABER é VER com a outra marca, e está na tela na mesma hora: «VOCÊ SABER ?» |
| errada | esquecer | forget | olvidar | entendeu que é sobre o passado, e virou o sentido |
| | não sei | I don't know | no sé | |

- As quatro são as do roteiro. ESQUECER reaparece na s10, na resposta dele.
- **Só vem para quem ouviu o dado:** nenhuma outra cena, porta ou parede do caminho usa LEMBRAR.
- **O glifo está na capa do caderno,** em ouro, desde o começo (`src/book/bookart.ts`). Para o motor não conta como visto. Quem o reconhecer na boca do dado ganha isso sozinho; ninguém aponta.

**Já pode ter sido entendida? No corredor 8→9, só em parte.** LEMBRAR é VER + MEMÓRIA. VER é do capítulo 3. **MEMÓRIA não está ensinada no caminho:** hoje só aparece nas histórias do Contador, que são
opcionais, e o achado dela é na **s9**, uma sala depois da pergunta. Sem as histórias, chega-se lá por exclusão.

**DECIDIDO (Pedro, 23/12): a pergunta fica no corredor 9→10.** Muda um campo. A palavra foi ouvida uma sala antes, a metade que faltava acaba de ser ensinada, e na s10 ele responde `eu esquecer`, que é LEMBRAR com o
contrário. Também deixa de haver pergunta em dois corredores seguidos.

### 10.3 Para colar
```ts
{ id: 'q23', word: 'ir', right: 'ir', wrong: ['vir', 'voltar', 'então'], when: { room: 'Boca Seca', at: 'after' } }, // i18n-ok (chaves)
{ id: 'q24', word: 'lembrar', right: 'lembrar', wrong: ['ver', 'saber', 'esquecer'], when: { room: 'Bem Encerado', at: 'after' } }, // i18n-ok (chaves)
```
No `MEAN` entram cinco; `ver`, `saber` e `então` já estão lá:
```ts
ir: T('ir', 'go', 'ir'),
vir: T('vir', 'come', 'venir'),
voltar: T('voltar', 'return', 'volver'),
lembrar: T('lembrar', 'remember', 'recordar'),
esquecer: T('esquecer', 'forget', 'olvidar'),
```

---

## 11. A prova de coerência das salas 7 e 8

### 11.1 O que cada pista entrega

| pista | entrega | não entrega | força (`HISTORIA.md` E2) |
|---|---|---|---|
| ele não some | mudou alguma coisa depois da folha | o quê | depois da nota |
| `eu lembrar ele` | o dado já o conhecia | de quando; que o dado foi dele | 4, só depois da nota |
| o capuz desce para o dado | ele entendeu, ou reconheceu | qual dos dois | depois da nota |
| o Contador atrás dele | alguém conta os passos dele, como os do jogador | quem é o Contador; o número dele | 0 |
| o pó e o gasto do chão | esperou muito, e se desfaz | por quem | 4 (o pó), só depois da nota |
| OUVIR | a água que se calou | | 0 |
| ESPERAR | há alguém à espera | | 0 (a frase com ALGUÉM e VIR já está contada: 1) |
| as perguntas IR e LEMBRAR | o sentido de uma palavra | | 0 · depois da nota |

**Antes da nota, nada:** a s6 não deixa passar sem ela, e ele não aparece na janela.

### 11.2 O que não se antecipa
- **LANÇAR** (IR + DADO): nenhuma opção é «lançar» ou «jogar», e a pergunta IR não fala do dado. O glifo aparece perto dele na tela, como em toda pergunta; não se aponta.
- **O Juiz:** nada.
- **O capítulo 6:** o Contador não para em `n1 n0`, não conta nos dedos, não toca o peito e não aponta. Ninguém diz `eu escrivao mem`. Nenhum título fala de silêncio nem de dentro.
- **A s10 e a s13:** ele não escreve, não murmura, e nada escapa da mão dele. O Contador não mostra o zero sozinho.
- **Nenhum final:** nem NÃO, nem CONFIRMADO, nem DE NOVO.

### 11.3 Conferido
- Três idiomas em tudo o que se lê; nenhuma opção repete outra em nenhum dos três.
- Todos os glifos existem. O balão tem uma palavra nova só (LEMBRAR); ELE é da cidade (cap. 4).
- Os pensamentos do capítulo continuam nove.

### 11.4 O que ainda pede alguém de fora
1. **A laje dele:** alguém tenta abri-la, achando que é a saída?
2. **`eu lembrar ele`:** sem ler LEMBRAR, dá para sentir que o dado falou **dele**?
3. **O Contador:** percebe-se que ele conta os passos, e de quem, antes do pensamento dizer?
4. **A pergunta IR,** quando a s7 existir: quem erra com «então» acha o erro justo?

---

## 12. A sala 9, «Bem Encerado»: o que não depende do puzzle · em definitivo · 23/12
O puzzle (a máquina que se repete) é do `enigmista` e está em projeto. Nenhum pensamento nesta sala.

### 12.1 O nome, a legenda e o título

| | pt | en | es |
|---|---|---|---|
| nome (fica) | Bem Encerado | Freshly Waxed | Recién Encerado |
| **legenda (vale esta, no lugar da §1)** | Alguém cuida disto. | Someone takes care of this place. | Alguien cuida esto. |
| título dos autos | BOM (`bom`) | | |

- **Por que a legenda muda:** «Nem a poeira fica.» repete a forma da s6 («Nem uma onda.»), que está na lista das gastas. A nova é um palpite errado dele: ninguém cuida, é a máquina que passa e lustra. Se o Pedro
  preferir a antiga, ela continua valendo.
- **O título:** quase bate: ela gostou do chão; os autos anotam que está BOM. Um símbolo só, nenhuma outra sala o usa e ele não se lê ainda (não tem achado). **Força 0.**
- **De fora:** TEMPO, SEMPRE, VOLTAR e CONTAR (já são títulos); QUANDO (tem a PERGUNTA dentro); DE NOVO (final); TODOS, OUTRO, AGORA, ANTES e DEPOIS (diriam a volta); MEMÓRIA (é o achado da sala);
  ESPELHO (guardado para a s15); PERDER («Perco uma letra por», logo antes da s10, seria apontar).
- **Condição para o `enigmista`:** BOM não é palavra da máquina, e nada nela se mede em bom ou mau. A reserva é **ACHAR** (`achar`).

### 12.2 O achado de MEMÓRIA: dois relevos iguais, menos um
A série dos relevos da Casa (`src/scene/achados.ts`): a mesma tábua de pedra, o mesmo vulto. **Um par, lado a lado, na altura dos olhos, no caminho da saída:**

| | o desenho | embaixo |
|---|---|---|
| à esquerda | um vulto sentado num banco, talhado inteiro | `alguem` `conf` |
| à direita | o mesmo banco, vazio. O vulto só em pontos fundos, sem traço | `alguem` `mem` |

- **Como se aprende:** muda uma coisa no desenho e uma na frase. Aqui há alguém; aqui **houve** alguém. ALGUÉM e CONFIRMADO já se leem.
- **É a marca** (`mem`), e não a palavra dentro da moldura (`memoria`): é ela que está em LEMBRAR, em ESQUECER e na frase do Contador no capítulo 6 (`eu escrivao mem`, «fui»). As duas têm o mesmo desenho.
- **O par também separa duas palavras vizinhas:** SABER é VER + CONFIRMADO; LEMBRAR é VER + MEMÓRIA.
- **Dois enganos que o jogador descarta sozinho:** ANTES e NINGUÉM têm glifo próprio, já ensinado.
- **O que os relevos não podem ter:** número, seta, volta, relógio, nem luz da máquina por cima. Não são pista, e ninguém deve procurar ali a ordem de nada.

### 12.3 O par FORTE e FRACO: cabe
A ideia é do `enigmista` (`puzzles.md` §5.9): duas correntes iguais no teto. Uma segura uma pedra, com `forte`; a outra partiu, a pedra está no chão, com `fraco`.
- **Por que aqui:** FRACO é FORTE com a marca do contrário. ESQUECER, que ele lê na sala seguinte, é LEMBRAR com a mesma marca. A s9 ensina as duas metades da resposta da s10.
- **Paga** o título da s5, «Ferro-Velho», que é FORTE.
- **Condição:** as correntes não são da máquina, e nenhuma frase dela usa as duas palavras. Se não houver espaço, o par vai para o corredor 8→9.

### 12.4 A folha p42 (segredo, só depois da nota) · conferida, sem mudança

| pt | en | es |
|---|---|---|
| Na pedra lisa vi alguém de capuz atrás de mim. / Virei. Era só eu. | In the smooth stone I saw someone hooded behind me. / I turned. It was only me. | En la piedra lisa vi a alguien con capucha detrás de mí. / Me di vuelta. Era solo yo. |

Medida: 5 / 6 / 7 linhas de 16 letras. É a mais curta do capítulo, e fica curta.

**O lugar que ela pede**
- Quem se abaixa para pegar a folha fica **de frente para a pedra polida, de costas para a sala**. É a posição de quem a escreveu.
- No reflexo, só a sala vazia. **Nunca um vulto, uma sombra ou um som atrás dele**, nem uma vez. Quem se vira não encontra ninguém, e é essa a folha.
- Nenhum eco parado nesse pedaço do polido. Longe dos relevos e das correntes.
- **Só existe com a nota no caderno.** O caminho já garante (a porta da s6); a condição é para os links de teste.
- **«Pedra lisa»** é o chão e as paredes daqui. A «parede lisa» da nota é outra, a do capítulo 7: nada de casa de giz perto da folha.
- **Sem pensamento.** Antes da nota seria fantasma; depois, é ele quem junta.

### 12.5 A pergunta LEMBRAR (q24): justa
**Sim, com o relevo no caminho.** Na s8 ele ouviu a palavra; aqui aprende a metade que faltava; a pergunta vem no corredor 9→10. Nenhuma opção muda (§10.2).

| opção errada | o que a sala lhe dá para a descartar |
|---|---|
| ver | falta a segunda marca, que ele acabou de aprender |
| saber | termina na outra marca do par |
| esquecer | não há a marca do contrário, que o par das correntes mostra |

- **Condição:** ninguém sai da s9 sem passar pelos dois relevos.
- **Quem não ouviu o dado na s8** não recebe a pergunta (§10.2). Se `eu lembrar ele` acontecer na s10 (§13.5), ela fica para depois, no primeiro corredor livre.

### 12.6 Para colar
Em `src/story/herpages.ts`, depois da `p41`:
```ts
{
  id: 'p42',
  // onde: 'Bem Encerado (cap. 5, s9)': segredo; o lugar: docs/cap5/textos.md §12.4 (quem a pega fica de frente para a pedra polida)
  // (SÓ DEPOIS DA NOTA: antes seria fantasma. Nenhum vulto no reflexo, nunca. Medida: 5 / 6 / 7 linhas de 16 letras)
  body: CAP5
    ? [
        T('Na pedra lisa vi alguém de capuz atrás de mim.', 'In the smooth stone I saw someone hooded behind me.', 'En la piedra lisa vi a alguien con capucha detrás de mí.'),
        T('Virei. Era só eu.', 'I turned. It was only me.', 'Me di vuelta. Era solo yo.'),
      ]
    : [],
},
```
Em `src/story/c5textos.ts`:
```ts
// s9, «Bem Encerado» (§12)
export const C5_ENCERADO = {
  legenda: T('Alguém cuida disto.', 'Someone takes care of this place.', 'Alguien cuida esto.'),
  relevos: [['alguem', 'conf'], ['alguem', 'mem']], // o achado de MEMÓRIA; os glifos não se traduzem
  correntes: [['forte'], ['fraco']],
};
```
E: `'Bem Encerado': T('Bem Encerado', 'Freshly Waxed', 'Recién Encerado')` em `roomnames.ts`; `'Bem Encerado': 'bom'` em `AUTOS_CAP5`; a q24 da §10.3 em `quiz.ts`.
**No léxico,** passam para o capítulo 5, o do achado: `mem`, `memoria`, `lembrar`, `esquecer`, `forte` e `fraco`.

### 12.7 As duas frases da máquina: falta a marca do fim · 23/12
Revisão pedida depois de a sala ficar pronta (`puzzles.md` §9). **Pede-se o mesmo; muda só o fim de cada uma.** Ainda não está no arquivo da sala.

| onde | estava | fica | símbolos |
|---|---|---|---|
| a verga da porta | `todos` `igual` `memoria` `seguir` `abrir` `porta` | `todos` `igual` `memoria` `seguir` `abrir` **`conf`** | 6, como antes |
| a laje do segredo | `todos` `igual` `n4` `seguir` `abrir` | `todos` `igual` `n4` `seguir` `abrir` **`conf`** | 6 (eram 5) |

- **Por quê:** depois da sala 8 do capítulo 1, toda frase de porta termina numa marca (`LINGUA.md`), e a verga da s7 («PORTA IGUAL CINCO PEDRA CONFIRMADO») e a da s8 já o fazem. Sem ela, a frase parece cortada.
- **PORTA sai da verga** para não passar de seis símbolos. A frase está em cima da porta, como a outra está em cima da laje: cada uma diz ABRIR do que tem embaixo. E as duas ficam iguais, menos uma palavra.
- **O resto está certo:** TODOS antes de IGUAL (é o que se afirma, não uma ordem); ENTÃO sem SE, como na s1 e na s7; `memoria` com a moldura, e não a marca `mem`, porque é o nome da estela.
- **As palavras:** todas ensinadas antes, menos MEMÓRIA, uma só. A estela tem-na por título, com os números embaixo, e os relevos dão-lhe o sentido.
- **Um engano possível no segredo:** «TODOS IGUAL QUATRO» lido como «ao todo são quatro», que é o número de tambores. Fica: não manda fazer nada errado, e a verga, na mesma forma, mostra que TODOS são os números dos tambores.

---

## 13. A sala 10, «Sofá»: a conversa a giz · em definitivo · 23/12

**O que a cena tem de deixar:** dá para escrever para ele, e ele lê. O que ele já não lê é a minha língua, nem a palavra que a própria mão escreve.
**O tom:** duas visitas num sofá, sem assunto. O modelo é a cena do giz da Biblioteca, virada: lá ele escrevia e o jogador lia. Aqui é o jogador quem escreve.
**O jogador nunca perde o controle:** sem faixas, sem câmera, sem trava, sem balão. As respostas ficam na parede. Nada se pula, e a sala inteira pode ser atravessada sem parar.

**Nenhuma dica de mecânica.** Ele descobre que pode escrever ali por três coisas que já conhece: a fila de casas de pontos, onde escreveu em Arrepio, na cidade e em Boca Seca; o giz, que está com ele desde o
capítulo 2; e um gesto: o de capuz **apaga o que escrevia, chega para o lado e olha para a parede vazia**. Dá lugar na parede como se dá lugar no sofá. Nenhum pensamento, aviso ou fala diz isso.

### 13.1 O lugar (o que a cena pede; o desenho é do `cenografo`)
- **O sofá:** um banco de pedra comprido, encostado numa parede, com o encosto gasto e largo, na forma de muita gente. Sugestão: a parede do leste, de frente para a entrada. A saída fica à esquerda dele, a uns 5 m.
- **A fila:** por cima do encosto, **seis casas de pontos** iguais às da s7, uma ao lado da outra (uns 3,2 m), na altura dos olhos. O banco não atrapalha o braço: de pé diante dele, alcançam-se todas.
- **A parede dele:** à direita da fila, 1,5 m de pedra lisa, sem casas. Só ele escreve ali; o giz do jogador não pega nela.
- **Sentado, o capuz não tapa** nenhuma casa nem as respostas, para quem está de pé a 1,5 m.
- **Ele desliza pelo assento, sem se levantar.** Senta-se no meio, e depois na ponta da direita, embaixo da parede dele.
- **O pó:** onde ele se senta e por onde desliza fica giz no assento. É o que sobra depois.
- **Nada aponta a fila:** nem luz própria, nem aro aceso com ela vazia. Nenhum eco na sala e nenhum outro lugar de escrever.

### 13.2 A chegada
Na coluna do jogador, tudo é «livre».

| nº | s | o que se vê e o que se ouve |
|---|---|---|
| 0 | | Ele está sentado no meio do sofá, de lado para a parede, e risca nas casas do meio `eu` `escrever` `sentenca`: a primeira frase que escreveu diante do jogador, na Biblioteca. O último símbolo sai com o jogador já na sala. Não levanta a cabeça. Legenda: «Ninguém com pressa.» |
| 1 | 0,8 | **O gatilho:** o jogador a 3 m do sofá, sem legenda, balão, painel nem caderno na tela. A mão para. O capuz se vira para ele. O dado recua um pouco na mão e não tira os olhos dele |
| 2 | 1,8 | Passa a manga nas três casas. A frase vira pó, e o pó cai no assento |
| 3 | 2,4 | Desliza até a ponta. Sobra sofá |
| 4 | 1,6 | O capuz olha a fila vazia; depois, o jogador. As mãos no colo, com o giz. **Espera, sem prazo** |

- **6,6 s ao todo.** Dali em diante, a cada 12 s mais ou menos, o capuz vai do jogador à fila e volta. Nada mais insiste.
- **O dado** fica quieto enquanto ele estiver ali: sem balão, sem pergunta, sem cochilo, sem cara nova.

### 13.3 A conversa

**Enquanto o jogador escreve,** o capuz segue a ponta do giz. O aro de cada casa acende fraco quando ali se lê uma palavra, como na s7.
**A vez dele** começa quando há giz na fila, ninguém risca há 1,2 s e o jogador **olha para ele**, dá um passo para trás ou guarda o giz. Se nada disso acontecer, 5 s depois do último risco.
**Ele lê** da esquerda para a direita, 0,45 s por símbolo, e murmura junto. Casas vazias não contam.

| o que ele escreve | o que o de capuz faz | s |
|---|---|---|
| `voce escrivao perg` | Lê. Um silêncio (0,9). Escreve na parede dele, sem parar: **`voce` `ler`** | 1,8 + 0,9 + 3,2 |
| `voce lembrar perg` | Lê. Um silêncio mais comprido (1,6). Escreve `eu` e as duas partes de LEMBRAR. **A mão para (1,2).** Põe no fim o risquinho do contrário: **`eu` `esquecer`** | 1,8 + 1,6 + 4,6 |
| `voce condenado perg` | Lê. Um silêncio (1,2). Desliza até a primeira casa e volta apagando com a manga, do VOCÊ até a PERGUNTA. **Antes da PERGUNTA a manga para (0,6).** Apaga-a também. Não escreve nada | 2,3 + 1,2 + 6,0 |
| `eu ajudar voce` | Lê. Põe o giz no assento, ao lado. Fica de mãos vazias, com o capuz na frase, 6 s. Não responde e não a apaga. Só pega o giz outra vez se o jogador escrever outra coisa | 1,8 + 7,0 |
| **letras ou desenho** (nenhuma casa se lê) | O capuz vai ao começo do risco e não anda. Volta ao começo. Olha muito tempo (5,0). Desliza até ele e **encosta a mão no giz** (2,2). Olha os dedos brancos (1,0). Volta para a ponta. Sem murmúrio: não há o que ler | 8,2 + o caminho |
| qualquer outra coisa em glifos, com sentido ou sem | Lê até o fim, murmurando. Olha para o jogador (1,5). As mãos continuam no colo. Não escreve | 0,45 por símbolo + 1,5 |
| glifos com uma casa que não se lê | Lê até ela e para. O capuz se inclina para a casa e fica. Consertada, a leitura recomeça | |

- **Antes de cada resposta** ele apaga a anterior com a manga (0,8). Se a resposta é a que já está na parede, só vira o capuz para ela.
- **A frase do jogador fica** até ele apagar ou escrever por cima (menos a de CONDENADO). Assim se troca uma palavra só e se pergunta outra vez.
- **Ele nunca acena, nega, aponta nem abre a mão** (menos o gesto da §13.7, e só com a fila vazia: sem pergunta escrita, não responde a nada). Qualquer gesto desses, diante de uma pergunta livre, seria um sim ou um não: a «VOCÊ CONDENADO ?», a «LANÇAR CASA», a «VOCÊ ELE ?».
- **Ler sem responder e não saber ler têm de parecer diferentes:** num caso o capuz corre a frase e há murmúrio; no outro, ele não sai do primeiro risco e tudo é silêncio.

**As frases que valem como as da tabela** (senão, só acertaria quem adivinhasse a forma). Na dúvida, manda a de cima:

| grupo | vale também |
|---|---|
| CONDENADO | qualquer frase em que CONDENADO ou CONDENAR apareça, com qualquer marca, de qualquer pessoa |
| LEMBRAR | qualquer frase com VOCÊ e LEMBRAR, ou VOCÊ e ESQUECER |
| ESCRIVÃO | VOCÊ e ESCRIVÃO; VOCÊ e QUEM, em qualquer ordem, com ou sem a marca |
| AJUDAR | EU … VOCÊ, com AJUDAR ou só com COM |

**O que as respostas dizem** (só para os autores; na tela, só glifos):

| glifos | pt | en | es |
|---|---|---|---|
| `voce ler` | Você sabe ler. | You can read. | Tú sabes leer. |
| `eu esquecer` | Eu esqueço. | I forget. | Olvido. |

- **`voce ler`** é a terceira frase do Poço, agora como desvio. ESCRIVÃO e LER começam pelo mesmo ESCREVER: entre a pergunta e a resposta muda um sinal pequeno.
- **`eu esquecer`** ensina-se sozinha: até a pausa, está escrito EU LEMBRAR. O último risco vira a frase.
- **Duas palavras da tabela já estão no caderno do jogador,** em «Conversas»: `voce condenado boato` e `eu ajudar voce` é o que o dado disse no Vestíbulo. Quem folhear tem de onde copiar.

### 13.4 O fim: a palavra, e quem vai embora
**O gatilho:** a chegada já aconteceu (passo 4), ele não está lendo nem escrevendo, e o jogador está a mais de 4,5 m do sofá. Vale também para quem não escreveu nada. Uma vez no jogo.

| nº | s | o que se vê e o que se ouve |
|---|---|---|
| 5 | 0,8 | Vira-se para a parede dele e ergue o giz |
| 6 | 3,3 | **O giz arrasta em curva**, em vez de bater pontos: é o som que faz quem saía se virar. Embaixo do lugar das respostas: **«cuidad» · «carefu» · «cuidad»** |
| 7 | 1,2 | A mão fica no ar, no lugar da letra seguinte. Desce sem a escrever |
| 8 | 2,0 | O capuz vai ao começo da palavra e não anda |
| 9 | 1,6 | **Encosta a mão no giz**, igual ao que fez com as letras do jogador. As mãos voltam ao colo. Não apaga |

- **8,9 s.** Se o jogador voltar para perto no meio, a palavra se conclui, e a conversa continua como antes. A palavra não se repete nem sai do lugar.
- **O desenho da palavra:** o mesmo traço da que escapou no capítulo 4. **Nunca** a letra sépia do caderno, a dos pensamentos nem a das anotações do jogador. Depois da última letra, o espaço de uma, vazio.
- **Desta vez, quem vai embora é o jogador.** Enquanto ele estiver na sala, o de capuz fica sentado. Ninguém comenta.
- **Onde ele fica depois:** com o jogador fora da sala, ele já não está. No sofá, o pó; na parede, a palavra, para sempre (e a última resposta, até o jogo ser recarregado). Quando o jogador o vê outra vez, está no alto do tobogã (s13).
- **«Fica um pouco mais», ao pé da letra:** se a última frase foi `eu ajudar voce`, quem volta à s10 ainda o encontra sentado, de mãos vazias, com o capuz na frase. É o único caso. Vai na saída seguinte, ou quando o
  jogador entra na s12.

### 13.5 Os três pensamentos (nº 6, 7 e 8 da conta de 9)

| nº | pt | en | es | o gatilho exato |
|---|---|---|---|---|
| 6 | Eu conheço essa voz. | I know that voice. | Conozco esa voz. | uma vez, 0,6 s depois da **primeira vez em que ele murmura**: no fim da resposta; se não houver resposta, no fim da leitura |
| 7 | Não sabe ler o que eu escrevo. | Can't read what I write. | No sabe leer lo que escribo. | uma vez, 0,6 s depois de ele olhar os dedos |
| 8 | Faltou uma letra. | A letter's missing. | Le falta una letra. | uma vez: depois do passo 9, com a palavra no meio da tela por 0,8 s, a menos de 7 m. Quem não olhou então, quando olhar |

- Sem travar, um de cada vez. Nenhum outro na sala: nem sobre as respostas, nem sobre a manga, nem sobre ele continuar ali.
- **O nº 6 mudou um pouco:** o murmúrio acompanha também a leitura, e não só a resposta. A lembrança do jogador é de alguém que **leu** algo comprido. E assim quem só escreve frases fora da tabela também a ouve.

**A conta de 9, conferida:** s4 1 · s6 2 · s8 2 · s10 3 · s11 1 = **9**. A s9 e a s13 têm zero. Os dois cortes que a planta pedia já estavam feitos (§3); não há outro a fazer. No jogo estão cinco (s4, s6, s8); com
estes três, oito. Falta o da s11, «Ele estava lá.». Quem não escreve nada vê só o nº 8.

### 13.6 Quem passa direto, volta depois ou faz outra coisa

| o jogador faz | acontece |
|---|---|
| não chega perto | ele não levanta a cabeça. Espera até o jogador entrar na s12; depois, o sofá está vazio, só com o pó |
| chega perto e não escreve | ele espera. Ao se afastar, a palavra |
| escreve antes de ele acabar de chegar para o lado | ele termina de deslizar e então lê |
| escreve no chão ou noutra parede | nada; ele só lê a fila |
| para no meio de uma palavra | a leitura para na casa torta; nada se perde, e ele recomeça quando houver risco novo |
| apaga tudo | ele olha a fila vazia. Espera |
| tenta apagar o que ele escreveu | o giz dele não sai com a mão do jogador |
| repete a mesma frase | ele lê outra vez, sem pressa. A resposta é a mesma |
| abre o caderno ou a pausa | tudo espera, e segue de onde parou |
| joga o dado nele | quica, como em qualquer coisa |
| tenta sentar | não há ação de sentar; com ele ali, não se sobe no banco |
| sai da sala no meio dos passos 5 a 9 | a cena se conclui sem ele: a palavra fica, e o nº 8 vem quando ele voltar e olhar |
| volta depois de tudo | o sofá vazio, o pó, a palavra. As casas ainda aceitam giz; ninguém lê |

**Quem deixou a s8 pela metade** (sem `licenca5dado`, §8.4): entre os passos 3 e 4, com o dado na mão, o balão `eu lembrar ele`, uma vez. O capuz desce para o dado, como lá, e volta. Entra o marco `licenca5dado`.

**Os marcos (para salvar)**

| marco | quando entra | ao recarregar |
|---|---|---|
| nenhum | | ele escreve no meio do sofá; tudo do começo |
| `sofa5` | o passo 4 | ele está na ponta, a fila vazia ou com o giz do jogador, à espera |
| `sofa5voz`, `sofa5letras`, `sofa5faltou` | cada pensamento | não se repete |
| `sofa5ajuda` | a última frase foi a de AJUDAR (sai se o jogador escrever outra que se leia) | |
| `sofa5palavra` | a última letra | a palavra está na parede. Ele também, se faltar o próximo |
| `sofa5fim` | ele se foi (13.4) | não há ninguém |

A última resposta não precisa ser salva: sem ela, a parede volta só com a palavra. Se o idioma mudar, a palavra muda com ele.

### 13.7 A leitura às cegas
Fiz eu, fingindo não ler LEMBRAR nem ESQUECER e não lembrar da nota. **Falta a de alguém de fora**, e nesta sala ela vale mais do que nas outras: o que se testa é se alguém escreve.

**O que ele entende:** o de capuz estava sentado, escrevendo. Quando cheguei, apagou, chegou para o lado e ficou olhando para a parede e para mim. Escrevi. Ele leu em voz baixa, e eu já tinha ouvido aquilo. Respondeu
pouco. As minhas letras ele não lê. Quando fui saindo, escreveu uma palavra na minha língua, pela metade, e olhou para ela do jeito que olhou para as minhas.
**O que não entende, e está certo:** de onde ele sabe aquela palavra, e por que foge da pergunta.

| o engano possível | o que faço com ele |
|---|---|
| «ele quer que eu me sente» | fica. Quem vai se sentar chega à fila |
| não perceber que é para escrever | três sinais, e mais nenhum. **É o que mais quero ver testado.** Se falhar com gente de fora, o conserto é do lugar (a fila mais à vista), não de uma frase |
| «ele não respondeu, então escrevi errado» | o aro acende, e o capuz corre a frase inteira com o murmúrio. Na primeira versão isso não existia, e ler e não ler pareciam a mesma coisa |
| «apagou a minha frase porque a resposta é não» | a manga leva tudo, da primeira à última palavra, e hesita na PERGUNTA. Na primeira versão ele apagava de trás para a frente, e «VOCÊ CONDENADO» ficava sozinha na parede por dois segundos: parecia um veredito. Virei o sentido |
| «cuidad» é um defeito do jogo | a mão parada no lugar da letra que falta, e o nº 8 |
| em espanhol, «cuidad» existe (a ordem «cuidad», na Espanha) ou parece «ciudad» | o espaço vazio e «Le falta una letra.» |
| «ele fala a minha língua» | ele faz com a própria palavra o que fez com as letras do jogador. Quem não escreveu letras vê só metade disso, e basta |
| «há uma frase certa que abre alguma coisa» | a saída está aberta desde o começo, e nenhuma resposta muda nada na sala |

**A leitura de fora (23/12, quatro capturas, sem nada ser contado):** a pessoa escreveria (sairia sem tentar: 7%). «Ele parou, foi para a ponta e me encara: agora é você.» A primeira
coisa que tentaria é **copiar a frase que ele apagou**. O que incomodou: ele parado demais depois de dar lugar, e parecendo de pé. Dois consertos na cena, sem sinal novo:
- o olhar à fila vazia (o 3º sinal) ganhou a mão: ele a estende para a fila e o capuz volta ao jogador. Repete a cada ~9 s enquanto a fila estiver vazia;
- `eu escrever sentenca`, igual, ganhou reação (`copia`): ele lê, vai até ela, pousa a mão no último símbolo e fica um tempo olhando quem a copiou. Não responde nem apaga.

### 13.8 A prova de coerência

| o que se vê | entrega | não entrega | força (`HISTORIA.md` E2) |
|---|---|---|---|
| apaga `eu escrever sentenca` e dá lugar | quem escrevia agora lê | por quê | depois da nota |
| `voce ler` | ele se esquiva | de quê | 0 |
| `eu esquecer` | falta-lhe memória | o que esqueceu | depois da nota |
| a manga em `voce condenado perg` | essa pergunta ele não quer ali | que foi a dele; o que se deve responder | depois da nota |
| fica com `eu ajudar voce` | aceitou alguma coisa | o quê; como se ajuda | depois da nota |
| não lê letras; não lê a própria palavra | «Perco uma letra por», acontecendo | de quem era a língua: ninguém diz | depois da nota |
| «Eu conheço essa voz.» | foi essa a voz que leu para ele | quem é | depois da nota |

**O que não se antecipa**
- **Nenhum final.** Não há resposta para CONFIRMADO, NÃO, DE NOVO nem LANÇAR: são «qualquer outra coisa». Quem escrever LANÇAR CASA é lido e olhado como quem escreveu PEDRA; nem o dado reage.
- **A pergunta proibida** (capítulo 7) continua inteira: aqui a manga apaga depois; ele não segura a mão nem o giz do jogador, e ninguém toca em ninguém.
- **O Juiz, e que a Casa é um dado:** nada.
- **O capítulo 6:** a mão não faz curva que vira ponto, ele não olha nos olhos nem pergunta nada, e o Contador não está.
- **A mesa dele** (cap. 6, s11): aqui ele não tenta «escrevi».
- **Nenhum pronome** para ele nos três pensamentos, em nenhuma das línguas.
- **As palavras:** ESQUECER é a única nova. O jogador só *precisa* das que já viu; ESCRIVÃO, AJUDAR e CONDENADO estão no caderno desde o capítulo 1.

### 13.9 Para quem monta
- **Os textos**, para `src/story/c5textos.ts`:
  ```ts
  // s10, «Sofá» (chave «Encosta»): a conversa a giz (§13). As respostas ficam na parede, sem balão
  export const C5_SOFA = {
    legenda: T('Ninguém com pressa.', 'Nobody in a hurry.', 'Nadie con prisa.'),
    escrevia: ['eu', 'escrever', 'sentenca'], // o que ele apaga ao chegar o jogador
    desvia: ['voce', 'ler'], // a ESCRIVÃO e a QUEM
    esquece: ['eu', 'esquecer'], // a LEMBRAR; a mão para 1,2 s antes do último símbolo (`oposto`)
    gasta: T('cuidad', 'carefu', 'cuidad'), // a de C4_ESCAPA sem a última letra; o texto está certo assim
    voz: T('Eu conheço essa voz.', 'I know that voice.', 'Conozco esa voz.'),
    letras: T('Não sabe ler o que eu escrevo.', "Can't read what I write.", 'No sabe leer lo que escribo.'),
    faltou: T('Faltou uma letra.', "A letter's missing.", 'Le falta una letra.'),
  };
  ```
- **A regra da leitura, em ordem** (serve também para o capítulo 6, s8). `s` = os símbolos lidos, sem as casas vazias; `tem(x)` = os símbolos de `x`, seguidos, estão em `s`:
  ```ts
  // nenhuma casa se lê → 'letras' · alguma não se lê → 'torta' (para nela)
  // tem('condenar') → 'apaga' (condenado = condenar + resultado)
  // tem('voce') && tem('lembrar') → 'esquece' (esquecer = lembrar + oposto)
  // tem('voce') && (tem('escrivao') || tem('alguem') && tem('perg')) → 'desvia' (quem = alguem + perg)
  // tem('eu') antes de tem('voce') && tem('com') → 'fica' (ajudar = dar + com)
  // o resto → 'le'
  ```
- **O nome** em `roomnames.ts`: `Encosta: T('Sofá', 'The Couch', 'El Sofá')`. Sem título dos autos: é respiro.
- **«Conversas»:** dois trechos, cada um só se ele o disse: `{ id: 'sofa', cap: 5, lugar: 'Encosta', depois: false, parts: [{ id: 'sofa-a', sala: 'Encosta', falas: [['voce', 'ler']] }, { id: 'sofa-b', falas: [['eu', 'esquecer']] }] }`. Como não há balão, a cena
  chama o registro. A palavra e o que o jogador escreveu não entram. O `sala` do primeiro é preciso: `voce ler` também é do Poço.
- **Já existe:** as casas de pontos com aro (`c5bocaseca.ts`), a leitura delas (`gizPontos.js`), o Escrivão sentado, a manga, o traço da palavra que escapa (`Escapa.tsx`, no balão) e o som do giz em letras (`letra0`…).
- **Não existe:**
  1. **ler os sinais pequenos.** `lerPontos` recusa AGENTE, O CONTRÁRIO e FEITO, sem os quais não há ESCRIVÃO nem CONDENADO. Cada um numa casa, sem moldura: conferi por programa, e nenhum se confunde com outra palavra;
  2. **ler os anéis.** ECO, FICAR, DENTRO, VAZIO, POÇO e ZERO têm anel e hoje não se leem: `eu esperar voce` daria «torta». Contar o anel como ponto. Aí cada um fica igual a outra palavra (ECO e VOCÊ, FICAR e CONFIRMADO); no empate vale a
     outra, e nenhuma resposta muda por isso;
  3. ele deslizar sentado, e o murmúrio que acompanha símbolo a símbolo;
  4. o giz dele numa parede do mundo, símbolo a símbolo e em letras, no idioma da hora;
  5. a mão que encosta num ponto da parede escolhido na hora.
- **`semPergunta` da sala** enquanto ele estiver ali.
- **Os tempos** são de papel; ninguém os viu correr.

### 13.10 O som (`sonoplasta`)
- **O murmúrio é o som mais importante do capítulo:** baixo, de boca fechada, sem nenhuma palavra que se adivinhe, junto do raspar do giz e nunca sozinho (`LINGUA.md`). Sem idade e **sem dizer se é homem ou mulher**. É a mesma voz que o capítulo 7
  cobra («Era isto que a voz lia.»): guardar a gravação e o ritmo.
- **Dois giz:** nos glifos ele bate pontos e puxa retas; na palavra, arrasta em curva, como no capítulo 4.
- **Pequenos, de perto:** a manga na pedra, o pano que desliza no assento, o giz pousado no banco (`eu ajudar voce`), a mão no giz, o pó que cai.
- **A música:** o tema dele, baixo, enquanto espera. Cala quando ele começa a ler e volta uns 2 s depois da resposta. Do passo 5 ao 9, nada.
- **O quarto:** o mais quieto e mais seco até aqui. Dali para a frente o abismo volta.

### 13.11 Uma ideia que ficou de fora
**DECIDIDO pelo Pedro (23/12): fica SEM resposta.** Ele lê e não responde, como hoje.

**`voce nome perg`** («qual é o teu nome?») é o que muita gente vai escrever, e hoje cai em «qualquer outra coisa»: ele lê e não responde. A resposta `eu esquecer` serviria, e encosta na p26 («Sei que começava com»). Mas aproxima as duas pessoas
mais do que tudo o que está decidido. Não entrou; é do Pedro.

---

## 14. A sala 11, «Casa Cheia» (chave «Quem Vem Lá») · no jogo · 23/12
A sala é a de `docs/cap5/puzzles.md` §11. A legenda da §1 fica: **«Todos ocupados.» · «Everyone's busy.» · «Todos ocupados.»** Os textos estão em `C5_CHEIA` (`src/story/c5textos.ts`).

### 14.1 O título dos autos: AMIGO (`amigo`)
- **Por quê:** é a resposta de quem bate a uma porta. «Quem vem lá?» «Amigo.» Não bate com o nome dela: ela viu a casa cheia; os autos, quem está nela.
- **Relido depois:** no canto do fundo, ela está sozinha com o dado na mão. O título não diz qual dos dois é o amigo. **Força 0:** não fala de quem escreve.
- **Não ajuda no puzzle:** não está em pedra nenhuma, nem na verga, nem na resposta; não diz quem anda, quem chama nem quando.
- **Ainda não se lê:** AMIGO é palavra de história e não tem achado, como TRILHO (§2.2). O jogador reconhece a moldura de ALGUÉM.
- **De fora:** ESPERAR (é a ideia, e já é da s8); TEMPO, SEGUIR e VOLTAR (já usados); VIR, IR, TODOS, PORTA e os números (a sala); OUTRO e COM (diriam que um leva a leitura do outro); ELE e NÓS (apontam para ela).

### 14.2 O pensamento nº 9, o último da conta
**«Ele estava lá.» · «It was there.» · «Él estaba ahí.»** Fica como estava.
- **«Ele / It / Él» é o dado.** É a frase de Cinzas (cap. 3) sem o «não», palavra por palavra nas três línguas: «Ele não estava lá.» · «It wasn't there.» · «Él no estaba ahí.» **Se uma mudar, muda a outra.**
- **O engano possível:** em português e espanhol, «ele» também é como o jogador chama o Escrivão. Aqui ele não está na sala, e quem se vê é uma mulher com um dado na mão. Dizer «O dado estava lá.» tiraria a dúvida e o eco da outra frase.
- **Quando:** depois da nota, ele a viu por mais de 1,2 s, ela saiu da vista, passaram 0,6 s. Só nesta sala, sem conversa, caderno nem recusa em andamento. Não para o jogo. **Uma vez**, com o marco `dela5` salvo.

### 14.3 Rótulos
- **«Puxar a alavanca» · «Pull the lever» · «Tirar de la palanca»**, como nas outras alavancas do capítulo (era «Baixar» e «Bajar»).
- «Tocar a pedra» e «Clique/Toque numa palavra» ficam: são os do capítulo 4.

### 14.4 As frases em glifos
| onde | símbolos | leitura |
|---|---|---|
| verga | `todos vir seguir abrir conf` | todos vêm, então abre |
| pedra da porta | `vir n2 conf` | que venha o do dois |
| pedra do 3 | `ir porta conf` | vá à porta |
| as outras | `ir n` · `vir n` | |

Certas. A afirmação começa pelo sujeito (TODOS) e as ordens, pelo verbo. O número depois do verbo é nome, não quantidade, e a porta termina na marca. A única palavra nova é VIR, que o biombo mostra antes de qualquer pedra.

---

## 15. A sala 12, «Lugar na Janela» (chave «Parapeito») · no jogo · 23/12
A sala é a de `docs/cap5/puzzles.md` §12.9. O título, ALGUÉM, é o da §2.1. A legenda da §1 fica: **«O abismo, de frente.» · «The abyss, head-on.» · «El abismo, de frente.»** Diz o que se vê e não manda voltar à beira.
**Nenhum pensamento aqui**, nem depois de muitos erros: qualquer frase apontaria para a beira.

### 15.1 Rótulos
- **A lousa:** «Tocar a lousa» · «Touch the board» · «Tocar la pizarra»; «Clique/Toque numa casa» · «Click/Tap a cell». Em inglês estava «slab» e «square»; no resto do jogo é «board» e «cell».
- **O dado:** «Soltar o dado» · «Let go of the die» · «Soltar el dado». Em inglês estava «Let the die go», que soa a libertá-lo. Nunca «lançar» · «throw» · «cast».
- **A folha:** «Pegar a folha», como em todo o jogo.

### 15.2 A folha p43 (segredo, só depois da nota)

| pt | en | es |
|---|---|---|
| Desci a calha de olhos fechados. / Encolhi os pés na hora certa. / Nunca tinha descido ali. Acho. | I went down the chute with my eyes shut. / Pulled my feet up at just the right time. / I'd never been down there. I think. | Bajé por la canaleta con los ojos cerrados. / Encogí los pies en el momento justo. / Nunca había bajado por ahí. Creo. |

Medida: 7 / 9 / 9 linhas de 16 letras.
- **O que mudou:** a versão do roteiro (C5.9) dizia «Já desci aqui. Não lembro quando.». Explicava o ciclo. Agora o corpo dela sabe, e ela nega. O conteúdo é o mesmo: as duas passagens.
- **«Ali», e não «aqui»:** a folha está na s12, e a descida é a da s13.
- **«Ela parava» saiu:** a calha é que parava, mas parecia outra pessoa.
- **Não ajuda no puzzle:** nada de direção, de quantas vezes, nem de braseiro. E só se acha com a descida do segredo já feita.
- **Não adianta nada do capítulo 6.** **Força 1**, depois da nota: fala das duas passagens dela, como a p30, e não de quem escreve.

### 15.3 As frases em glifos
| onde | símbolos |
|---|---|
| arco e vão pequeno | `acender n1 brasa seguir abrir conf` |
| boca do tobogã | `acender n4 brasa seguir abrir conf` |

Certas: ordem pelo verbo, o número antes da coisa é quantidade, seis símbolos, a marca no fim, nenhuma palavra nova. ACIMA e ABAIXO vêm da s5.

### 15.4 Falta
- **AMIGO** sem achado: decidir com TRILHO, antes do capítulo em que os títulos se leem.
- **O dado do jogador diante dela (s11):** o roteiro (C5.8) pede que ele olhe e fique quieto, e a sala ainda não faz isso. É o que deixa claro quem é «Ele».
- **Dois lugares com a p43 antiga:** `docs/ROTEIRO_CENAS_4-7.md` C5.9 e a linha dela em `docs/CAPITULOS_4-7.md`. Vale a daqui.

---

## 16. As salas 13, «Frio na Barriga» (chave «O Abismo»), e 14, «Terra Firme» (chave «Cinza Fria») · 24/12
As salas são as de `docs/cap5/puzzles.md` §§13 e 14. **Nenhum pensamento em nenhuma das duas.** A conta do capítulo continua em nove (§13.5): s4 1 · s6 2 · s8 2 · s10 3 · s11 1.

### 16.1 A folha p44 (segredo da s14, só depois da nota)

| pt | en | es |
|---|---|---|
| Às vezes o dado me olha como quem espera. / Deve querer que isto acabe. / Não sei se para mim ou para ele. | Sometimes the die looks at me like it's waiting. / It must want this to be over. / For me or for it, I can't tell. | A veces el dado me mira como quien espera. / Debe de querer que esto termine. / No sé si para mí o para él. |

Medida: 9 / 11 / 10 linhas de 16 letras (cabem 13).
- **O que mudou do roteiro (C5.11):** a 1ª linha é a mesma.
  - **«Acho que ele quer» virou «Deve querer».** A p43, a folha anterior no caderno, acaba em «Acho.»; aqui a mesma palavra gastava aquele fim. Continua palpite: «Ele quer que acabe.», seco, confirmaria o que o jogo nunca confirma (`HISTORIA.md` B7).
  - **«pra» virou «para».** É assim em todas as outras folhas dela («nunca mentiu para mim»).
  - **O inglês:** «I don't know if over for me or for it» era o português com palavras inglesas.
- **O fio das quatro:** na p41 ela fala de alguém que passou antes; na p42, de alguém atrás dela, e era ela; na p43, do corpo que sabe o que ela nega; na p44, do dado, que sabe o que ela não sabe. Cada uma está mais perto dela que a anterior.
- **Relê a p12** («Ele nunca mentiu para mim.»). E o título desta sala é POUSAR, o que o dado quer: ninguém aponta.
- **Não diz** qual fim, nem quem acendeu as fogueiras, nem nada do Juiz, de lançar ou da Casa. **Não ajuda no puzzle:** só se acha com as seis já acesas. **Força:** depois da nota.

### 16.2 O título da s13: VIR (`vir`), em `autos.ts`
> **Feito no motor (24/12):** a sala marca o VIR grande como título (`c5abismo.ts`), e `world.ts` não risca outro. O que se segue fica para o registro.

**A regra:** as salas s6, s8, s12 e s14, que têm o título a giz no abismo, têm o mesmo nos autos (§2.1). A s13 segue a regra. Só os respiros (s4 e s10) ficam sem; ela é cena, como a s6, que tem FICAR.
Sem isso, faltaria o glifo dela no mapa e na folha «Autos», ao lado de «Frio na Barriga», como se fosse um respiro.

**A diferença:** nas outras, o giz do abismo fica do lado de fora. Nesta, a parede do abismo já é o lado de dentro: o VIR grande está em cima da entrada, onde o motor escreve os títulos. Ele não sabe disso e
risca **outro VIR**, de meio metro, logo abaixo, no arco da boca (visto no jogo).

**O que falta no motor** (`autosDa`, em `src/scene/engine/world.ts`, depois do primeiro `return`; testado só na página, sem mudar o arquivo: fica um VIR só, ele se lê do começo da calha e entra na conta dos títulos):
```ts
const ja = bare(room.name) === 'O Abismo' && room.inscriptions.find((x) => x.chalk && x.words.join() === word); // i18n-ok (chave)
if (ja) {
  ja.autos = true; // (o VIR grande já é o título: não se risca outro)
  return;
}
```

### 16.3 Nomes, legendas e rótulos: conferidos, sem mudança

| onde | pt | en | es |
|---|---|---|---|
| s13, nome | Frio na Barriga | Butterflies | Vacío en el Estómago |
| s13, legenda | O chão fica para depois. | The floor comes later. | El suelo queda para después. |
| s14, nome | Terra Firme | Dry Land | Tierra Firme |
| s14, legenda | As pernas ainda tremem. | My legs are still shaking. | Todavía me tiemblan las piernas. |
| a tranca | Tocar a lousa; Clique/Toque numa casa | Touch the board; Click/Tap a cell | Tocar la pizarra; Haz clic en/Toca una casilla |
| o punho | Tentar abrir | Try to open | Intentar abrir |
| o nicho da s13 | Pegar a gema | Take the gem | Tomar la gema |
| o vão da s14 | Pegar a folha | Take the page | Tomar la hoja |

- **«Tocar a lousa»** é o aviso de qualquer painel do jogo. Fica: não aponta para a lousa da s12, onde está a resposta da tranca.
- **Sem rótulo:** a tigela, as casas de giz e os anéis, como em todas as salas. Um rótulo na tigela diria que é ali que se põe o dado.
- **A legenda da s13:** o corte da §3 foi o do pensamento. A legenda é a da §1 e continua no jogo. Tirá-la também é decisão nova.

### 16.4 O achado de FOGO, na s14
- **No caderno, o mesmo que IR, VIR, ACIMA, ABAIXO e MEMÓRIA:** o glifo entra nos símbolos quando ele o olha, sem tradução, sem anotação dela e sem pensamento. Quem já o tinha avistado (o trapo e o título de O Fio de Fogo, cap. 1) já o tem lá, e não há aviso novo.
- **No léxico, FOGO passa do capítulo 1 para o 5,** o do achado, como mandam `HISTORIA.md` K2 e `docs/CAPITULOS_4-7.md` 5.6. Nada antes pede que se leia: em «Portas Iguais» (cap. 4) a placa só se compara pelos pontos.
- **Prepara a linha 5:** no chão, o rastro de ENTÃO vai do anel SENTENÇA ao anel FOGO. É o começo de `sentenca seguir fogo boato`, feito com o dado antes de ser lido no altar.

### 16.5 As frases em glifos (do puzzle, não mudam)
| onde | símbolos |
|---|---|
| verga | `fogo igual antes seguir abrir conf` |
| vão baixo | `acender todos brasa seguir abrir conf` |

Certas: a afirmação começa pelo sujeito, a ordem, pelo verbo; seis símbolos, a marca no fim. FOGO é a única palavra nova, e o patamar a mostra antes.

**Feito (24/12):** o VIR da boca do tobogã é o título de O Abismo (`ins.autos` em `c5abismo.ts`), e o motor não escreve outro por cima (`autosDa`, em `engine/world.ts`). A legenda da s13, «O chão fica para depois.», fica: o que se cortou foi só o pensamento.

---

## 17. As salas 15, «Pé Ante Pé» (chave «Quase Sem Som»), e 16, «Nó na Garganta» (chave «Cinco Linhas») · 24/12
As salas são as de `docs/cap5/puzzles.md` §§15 e 16. **Nenhum pensamento em nenhuma das duas**, nenhuma folha. A conta do capítulo fecha em nove.

### 17.1 Nomes, legendas e rótulos: conferidos, sem mudança

| onde | pt | en | es |
|---|---|---|---|
| s15, nome | Pé Ante Pé | Tiptoe | De Puntillas |
| s15, legenda | Até respirar faz barulho. | Even breathing is loud. | Hasta respirar hace ruido. |
| s15, a linha | Tocar a parede; Clique/Toque num número | Touch the wall; Click/Tap a number | Tocar la pared; Haz clic en/Toca un número |
| as portas | Tentar abrir | Try to open | Intentar abrir |
| a gema 3 | Pegar a gema | Take the gem | Tomar la gema |
| s16, nome | Nó na Garganta | Lump in the Throat | Nudo en la Garganta |
| s16, legenda | Só os meus passos. | Just my own footsteps. | Solo mis pasos. |
| s16, a alavanca | Puxar a alavanca | Pull the lever | Tirar de la palanca |
| o altar | Empurrar a pedra; Pôr o dado | Push the stone; Place the die | Empujar la piedra; Poner el dado |
| o cartão de fecho | A Ordem | The Order | El Orden |
| a tela do fim | Continua no capítulo seis | To be continued in chapter six | Continúa en el capítulo seis |
| o caderno, a face 6 | Agora são seis. / Não sobrou face lisa. | Now there are six. / No blank face left. | Ahora son seis. / No queda ninguna cara lisa. |
| os jogos salvos | Capítulo 5 | Chapter 5 | Capítulo 5 |

- **«Clique num número»** serve para a parede e para o reflexo, e não fala dos nichos vazios: usá-los é a descoberta da sala.
- **Sem rótulo:** os nichos da linha, os nove anéis, as placas, a laje e o elevador. Um rótulo na placa diria que o dado ali é palavra.
- **«El Orden»** é a ordem das coisas; «La Orden» seria a ordem que se dá.
- **O altar** é o de sempre: o dado diz `eu dentro`, `voce esperar`, e na volta `atravessar`. A linha 5 fica a giz, sem tradução.

### 17.2 O título da s15: ESPELHO (`espelho`)
- **Fica o que estava guardado.** Não bate com o nome: ela ouviu o silêncio; os autos olharam o chão.
- **Não ajuda:** não está em frase nenhuma da sala, e ainda não se lê (não tem achado). Lido, reforça o engano que a sala derruba, o de que o reflexo copia.
- **Virado no chão, não vira outra palavra** (conferido por programa): não cria pista falsa.
- **Força 0.** Ao lado da p42, é só o chão onde ela se viu.
- **De fora:** OUTRO, IGUAL e OPOSTO (a ideia); ACIMA, ABAIXO e VERDADE (a verga); VER e ESCREVER (a gema); SILÊNCIO (é de Sem Resposta, e o tema do capítulo 6). A reserva é **PERTO** (`perto`).

### 17.3 O título da s16: PORQUE (`porque`)
Faltava: é sala de puzzle, e só os respiros ficam sem.
- **Por quê:** quase bate. Ela tem uma palavra presa na garganta; os autos começam um motivo e param nele. É a última palavra dos autos no capítulo, e nada vem depois.
- **Não ajuda:** não é palavra da porta, das placas, da linha 5 nem de face nenhuma. Não se lê ainda. **Força 0;** não empurra um final.
- **De fora:** DADO e PALAVRA (a ideia; a 2ª já é de Sem Nome); PENSAR e DENTRO (o que não se diz é do capítulo 6); MENTIRA (em cima das linhas da acusação, seria um veredito); SEGREDO (faria procurar um que não há). A reserva é **PARA** (`para`).

### 17.4 O altar da s16: silêncio
**Nenhum pensamento.** A cena já diz tudo: cinco linhas, a palavra antes do fogo, e a última face lisa do dado que se escreve.
- O que caberia, «a sentença veio antes», ele já pensou na beira: «Já está escrito.» Aqui ele lê a acusação dizer o mesmo.
- O que ele tem a dizer vem no caderno, um instante depois, e basta: «Agora são seis.» «Não sobrou face lisa.»
- Os altares dos capítulos 2, 3 e 4 têm pensamento; o do 1 não. O do 5 volta a calar-se, e a seguir vem «O Silêncio».
- **Não se tira nenhum dos nove.** O Escrivão também não aparece (`HISTORIA.md` F5).

### 17.5 BOATO virado é MEMÓRIA: deixar para o jogador
**Recomendação: nada no jogo.** Nem folha, nem relevo, nem pensamento, nem gesto do dado.
- **É bom demais para ser dito.** O que dizem, virado, é o que foi. Quem achar sozinho leva a história inteira; quem ouvir de alguém leva uma curiosidade.
- **Apontado, vira empurrão.** «Foi verdade» embaixo da acusação puxa para um dos finais, e fala dela mais alto do que está combinado.
- **Não é um caso só.** EU virado é ALGUÉM, e a p42 já conta isso sem saber: na pedra lisa ela viu alguém; virou-se, e era só ela. ESCOLHA virada é LIBERDADE. A lista está em `LINGUA.md`.
- **O jogo já deu a chave:** nesta sala, ACIMA virado é ABAIXO, e a porta obriga a ver isso. Quem quiser vira as outras.
- **A acusação inteira não se lê virada** (CONDENADO não vira palavra nenhuma): não há um segundo veredito escondido, e ninguém deve sugerir que há.
- **Um cuidado:** nenhum BOATO, MEMÓRIA, EU ou ALGUÉM nas paredes da s15. Ali seriam pista falsa.

### 17.6 As folhas p41 a p44 bastam, e o fecho
**Bastam.** São as quatro do orçamento e a nota. As quatro ficam em segredos, e o capítulo se entende sem elas. As s15 e s16 ficam sem folha de propósito: depois de «Não sei se para mim ou para ele.» ela se cala, e só volta a escrever no capítulo 6 (p45).

**O fecho abre bem para o 6:**
- **O som baixa sala a sala,** sem ninguém dizer: «Até respirar faz barulho.», «Só os meus passos.», a palavra presa na garganta, o altar sem pensamento. O capítulo seguinte se chama «O Silêncio».
- **A última face** é a que nega, e o jogador ainda não a usou.
- **O elevador o deixa junto da beira,** de onde se veem os dois títulos do 6: PEQUENO, que ele lê, e DENTRO, que o dado acaba de dizer no altar.
- **Nada adianta** o Juiz, lançar, ou a Casa. «Não sobrou face lisa» fala do dado na mão, e só. O UM ZERO da gema 2 é conta, sem nome de ninguém.

### 17.7 As frases em glifos (do puzzle, não mudam)
| onde | símbolos | nota |
|---|---|---|
| verga da s15 | `acima e abaixo dizer verdade seguir abrir conf` | oito símbolos; a regra é «até uns seis». Fica: são duas frases curtas, e todas as palavras já foram ensinadas |
| nicho da gema 3 | `escrever seguir abrir conf` | |
| verga da s16 | `todos dizer verdade seguir abrir conf` | |
| linha 5 | `sentenca seguir fogo boato` | FOGO, da s14 |

### 17.8 Falta
- **O título ESPELHO não tem reflexo.** O motor o risca (em cima da entrada, a 4,25 m) depois de a sala já ter copiado as paredes para baixo do chão: haveria uma diferença entre os dois mundos que não é da ficha (`puzzles.md` §15.9). Visto no
  código, não na tela. O conserto é o da s13: a própria sala escreve o título, **antes** do `espelha`, em `c5quasesemsom.ts` (ainda não testado):
  ```ts
  const tit = makeInscription(kit.group, { words: ['espelho'], x: X0 + 0.025, y: PAT.y + 3.25, z: SALA.mundo.entrada.z, nx: 1, nz: 0, size: 0.5, age: 0.2, seed: 990, chalk: true }, []);
  tit.chalk = tit.autos = true;
  kit.inscriptions.push(tit);
  ```
- **As falas do altar em «Conversas».** Os altares dos capítulos 1, 2 e 3 entram; o do 5 ainda não (o do 4, já publicado, também não). A entrada está pronta, mas pede o quadro `atravessar-a.png` (`tools/conversas_quadros.mjs`):
  `{ id: 'atravessar', cap: 5, lugar: 'Cinco Linhas', depois: false, parts: [{ id: 'atravessar-a', sala: 'Cinco Linhas', falas: [['eu', 'dentro'], ['voce', 'esperar'], ['atravessar']] }] }`
- **Achados:** AMIGO, TRILHO, ESPELHO e PORQUE ainda não se ensinam. Não travam nada; decidir junto, antes do capítulo em que os títulos se leem.

---

## 18. A gema 4, em O Fogo que Corre («Jardim de Pedra», cap. 1, s20) · 24/12
A ficha é a de `docs/cap5/puzzles.md` §17. Só existe com a face 5 e a sala já resolvida. **A frase fica como está**, e nenhum texto novo entra.

### 18.1 A frase
`acender n1` · **`seguir`** (o título, a giz) · `acender todos tempo conf`

- **A ordem está certa.** Duas ordens curtas, cada uma com o verbo na frente, e ENTÃO no meio. O número logo depois de ACENDER é quantidade: os braseiros desta sala não têm nome.
- **São sete símbolos,** um a mais que a regra. Fica: lê-se em duas metades, e a marca fecha. Sem o segundo ACENDER, «UM ENTÃO TODOS» parecia uma lista.
- **TEMPO no fim é «ao mesmo tempo»,** e é assim que o jogador o conhece: «ACENDER QUATRO BRASEIRO TEMPO», em A Chama Curta, e «ACENDER DOIS BRASEIRO TEMPO», nesta mesma sala. Nas duas, o glifo pulsa quando uma chama está morrendo.
- **De fora:** AGORA (diria «já», e pediria pressa); IGUAL TEMPO (IGUAL também é pesar; mais um símbolo); COM (não faz parte de nenhuma lei do capítulo 1).
- **Não entrega a mecânica:** não fala do dado, das canaletas nem de subir. Diz a condição (um só) e o que se quer ver (todos juntos).

### 18.2 As palavras
ACENDER, UM, TODOS, TEMPO e CONFIRMADO são do capítulo 1. ENTÃO é a própria face 5: quem não a tem não vê a frase. Nenhuma palavra nova.

### 18.3 Quem escreveu o resto: a Casa
**Só o SEGUIR é giz. O resto é talhado,** como as leis das portas, e assim já está no código. Não passar a giz.
- **Não foi o Escrivão.** Giz é boato; talhar é confirmar, e ela não talha nada (`HISTORIA.md` D1). Uma lei com CONFIRMADO não pode ser dela, nem ela deixa pistas de puzzle.
- **O que se vê, sem ninguém dizer:** ela escreveu uma palavra; a Casa fez a lei em volta, e a palavra cabe no lugar. É o «Já está escrito.» deste capítulo, numa sala do primeiro.
- **Ninguém vê acontecer.** A frase já está lá quando ele volta, como os braseiros cheios. Sem som, sem luz e sem pensamento: «Esse eu já tinha visto.», no caderno, é o fio até aqui.
- **Força 0.** Pode ser achada antes da nota, e não diz de quem é o giz.

### 18.4 Rótulos
Nenhum é novo. O nicho usa o de sempre: «Pegar a gema» · «Take the gem» · «Tomar la gema». O nome e a legenda da sala são os do capítulo 1. Nada diz que o dado sobe.
