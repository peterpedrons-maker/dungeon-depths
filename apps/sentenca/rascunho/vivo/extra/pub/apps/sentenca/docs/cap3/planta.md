# Capítulo 3 · Eco · a planta (PROPOSTA do `cenografo` para o Pedro aprovar)

> **Ainda não aprovada.** Nada do jogo mudou: nenhuma sala, nenhum `planta_cap3.json`, nenhum mapa. A planta é desenhada e conferida por
> `tools/planta/planta_cap3.py`, que lê as plantas dos capítulos 1 e 2 como estão (sem regravar nada):
> - `python3 tools/planta/planta_cap3.py --checar`: as conferências, a prova da face 5 e a conta dos 21;
> - `python3 tools/planta/planta_cap3.py docs/cap3/planta_cap3.png`: o desenho sem as faces;
> - `python3 tools/planta/planta_cap3.py docs/cap3/planta_cap3_faces.png faces`: com as faces e o **mapa do caderno** deitado como no jogo.
>
> (Precisa do Pillow. Nesta máquina, o `python3` de `/usr/local/bin` não tem; use `/usr/bin/python3`.)
>
> **As imagens:** `docs/cap3/planta_cap3.png` e `docs/cap3/planta_cap3_faces.png`. Cada uma tem quatro quadros lado a lado: o mundo visto de cima
> (caps. 1 e 2), o subsolo fundo (onde a descida começa), **as galerias** e **o fundo** (as duas abas novas). Embaixo vêm o trajeto em corte, sala
> por sala, e um **corte leste-oeste na boca do poço**, que mostra o que fica em cima de quê. A versão com as faces traz ainda o mapa do caderno.

## 1. A ideia em uma frase

**O capítulo 3 desce por uma FENDA.** Embaixo da metade leste do mundo, 30 m abaixo do capítulo 2, corre de norte a sul uma fenda natural na rocha:
10 m de largura e 93 m de comprimento, do fundo (-44 m) até o teto de rocha (-20 m). No fim dela, ao sul, a fenda se abre num **poço redondo** que
sobe até um furo de céu.
- As galerias das testemunhas foram construídas nas **bordas** da fenda. A obra cede para a rocha, como no quadro aprovado: cantaria de um lado,
  rocha do outro.
- **A 1ª metade anda pelas bordas, lá em cima** (-26 a -30). Ela desce pela margem oeste até o poço, atravessa a boca dele numa ponte e volta para o
  norte pela margem leste.
- **A 2ª metade desce pela parede da fenda e anda pelo FUNDO** (-44), por baixo de tudo o que o jogador já viu, até o poço. No fim, dá a volta nele
  lá embaixo.
- **Os cinco furos ficam em volta do poço, e o poço é o ponto do meio da face 5.**

É o avesso do capítulo 2: lá a 2ª metade passava POR CIMA da 1ª; aqui passa POR BAIXO. E rima com o tema: «quem viu só repete». Lá de baixo, o
jogador vê as galerias onde esteve, e os ecos nos bancos lá em cima repetem o que **ele** fez ali.

## 2. Onde o capítulo começa e como se liga ao resto

- **O começo: a porta da Balança Grande** (s18 do cap. 2, parede leste do salão, a -16 m, no plano em 78; -12). Hoje ela leva ao fecho 2→3 e à tela
  de fim. Com o capítulo 3, depois do cartão «DOIS · A Medida», vem a **descida (D, Até a Rocha)**: 3,5 m de corredor e uma escada de um lance
  só, rente à rocha, que desce 10 m indo para o sul, de -16 a -26. Ela passa por baixo da Balança que Fala (o poço do cesto dela fica ~1 m acima do
  teto da escada: conferido), da Balança Acesa e das Pontes Levadiças. É a peça 5 do molde da passagem (`docs/cap2/cena_entre_capitulos.md` §9: «uma
  escada escavada, da cantaria à rocha»). Em cima, cantaria do salão; embaixo, rocha. No pé da escada, o cartão «TRÊS · As Testemunhas»; a chegada
  abre do preto na s1, de frente para a fenda.
- **Tudo cabe EMBAIXO do mundo de hoje.** As salas do capítulo 3 ficam de -26 a -46 m, abaixo do ponto mais fundo dos caps. 1 e 2 (-18,5, os poços
  das Pontes Levadiças), dentro da caixa do mapa de hoje: x de 3,4 a 102,5 e y de -46 a 145,5. Antes ia até 143,1, e o eixo comprido ainda tinha
  folga. **A escala do mapa do caderno não muda: 1,231 px/m.**
- **A volta à Biblioteca (o lugar dos ecos).** Na s10, a sala do Contador, fica embaixo do poço do elevador do capítulo 2 (a Volta à Biblioteca, s9,
  cujo poço do contrapeso desce até -10,9). Dela sobe uma **escada de ferro** de 19 m até o fundo desse poço, e a gaiola leva à Biblioteca. É um
  **atalho** que abre por baixo. Com ele, a Biblioteca entra no capítulo 3 como lugar de volta, onde os ecos começam a se juntar (a ideia 20 de
  `docs/IDEIAS_PUZZLES.md`). **[DECIDIR 3]**
- **A saída para o capítulo 4:** a porta da s17 (o altar) sai para o **oeste**, a -44. A metade oeste do subsolo fica inteira para o capítulo 4 (as
  cavernas), e é lá que sobra o lugar da face 6 (seção 9).

## 3. O trajeto

| trecho | por onde | altura |
|---|---|---|
| s18 → **D, Até a Rocha** | a porta leste do salão; um lance só para o sul, da cantaria à rocha | -16 → -26 |
| D → **1 Vertigem** | a sala é a ponta norte da fenda: a borda sul dela é um balcão sobre o vazio | -26 |
| 1 → **2 Temos Visita** → **3 Sem Resposta** → **4 Domingo** | para o oeste e o sul, longe da fenda (as salas de ensinar, sem vista que distraia) | -26 → -28 |
| 4 → **5 A Varanda** | um corredor de 20 m; a galeria corre 47 m pela margem oeste da fenda, até o poço | -28 |
| 5 → **a ponte** → **6 Do Lado de Lá** | a ponte atravessa a boca do poço (18 m de vazio embaixo e o furo em cima, a 1,75 m dela) | -28 |
| 6 → **7 Arrepio** → **8 Ninguém em Casa** | para o norte, pela margem leste; da 6 e da 7 se vê a Varanda do outro lado | -28 |
| 8 → **9 Pela Metade** → **10 Fique à Vontade** | o vão atravessa a fenda pelo meio, numa ponte quebrada; a 10 fica na margem oeste (o atalho para a Biblioteca) | -28 → -30 |
| 10 → **11 Pendurada** | uma cabine desce rente à parede oeste da fenda, para o sul | -30 → -44 |
| 11 → **12 Cinzas** → **13 No Fundo** | pelo fundo, para o sul, por baixo da Varanda, de Do Lado de Lá e de Arrepio | -44 |
| 13 → **14 Sempre Embaixo da Luz** | o fundo do poço: em cima, a ponte cortando a luz e o furo | -44 (o chão do poço, a -46) |
| 14 → **15 Sozinha** → **16 Encharcada** | a volta no poço, no fundo: sudeste e sudoeste | -44 |
| 16 → **17 Todos Contra Mim** (o altar da Troca) | para o norte, por baixo da Varanda | -44 |
| 17 → o capítulo 4 | para o oeste | -44 |

Os corredores são curtos (3,5 a 7 m), menos dois: o 4→5 (20 m) e a ponte 5→6 (23,5 m, de propósito: é o lugar de parar e olhar). O mais longo do
capítulo 2 tinha 34 m.

## 4. As salas

Os nomes são os **da voz dela**, aprovados pelo Pedro em 12/12 (`docs/NOMES_SALAS.md`): o nome em português é também a **chave** da sala no
código, quando ela existir (a planta, os salvamentos, as gemas, as perguntas e os autos a procuram por ele), e a tradução vai para
`src/story/roomnames.ts` junto com a sala. Mudam se a sala mudar. O **tipo de puzzle** é uma linha tirada do banco
(`docs/IDEIAS_PUZZLES.md`); o projeto de verdade é do `enigmista`, sala por sala. Tamanhos em metros (leste-oeste × norte-sul).

| sala | nome (a chave) | andar · altura · tamanho | tipo de puzzle (proposta) | o que mais tem |
|---|---|---|---|---|
| D | Até a Rocha | subsolo fundo → galerias · -16 → -26 · 6 × 22,5 | **passagem** (a cena 2→3, sem puzzle) | o cartão «TRÊS · As Testemunhas»; o 1º eco no som (os passos voltam atrasados) |
| 1 | Vertigem | galerias · -26 · 28 × 14 | **dado (descoberta 1)**: o dado posto e recolhido deixa um eco que **segura o peso** enquanto ele vai a outro lugar | a 1ª vista da fenda |
| 2 | Temos Visita | galerias · -26 · 18 × 16 | **dado (descoberta 2)**: o eco mantém o fogo; **um eco por vez** (o novo apaga o velho). É a suposição a largar | os primeiros ecos mudos, sentados nos bancos; uma folha em segredo |
| 3 | Sem Resposta | galerias · -26 → -27 · 16 × 18 | **os ecos como peça** (ideia 19): o gesto que cada eco mudo repete (para onde aponta, o que acende, quantas vezes) é a informação que falta. Já difícil | depois dela, a pergunta do dado sobre VER |
| 4 | Domingo | galerias · -27 → -28 · 18 × 20 | **máquina** (ideia 3, os sinos): a partitura em glifos; a sala devolve as notas atrasadas, e a ordem tem de contar com a repetição | uma folha em segredo |
| 5 | A Varanda | galerias · -28 · 14 × 47,5, pé-direito 12 m | **respiro 1**, sem puzzle | **o Escrivão** do outro lado da fenda, escrevendo; o Eco faz a parede repetir o último traço dele: riscos de cinco (E3, força 1). **Furo** no fim da galeria (a face 5) |
| 6 | Do Lado de Lá | galerias · -28 · 14,5 × 25,5 | **só língua** (ideia 10, as testemunhas que mentem): os ecos repetem frases sobre um crime; cruzá-las com o que a sala mostra, sem o dado | **furo** no canto sudeste (o puzzle fica longe dele); a pergunta do dado sobre ALGUÉM/NINGUÉM, depois dela |
| 7 | Arrepio | galerias · -28 · 14,5 × 20 | **conversa com o eco pelo giz** (ideia 20, a preferida do Pedro): a 1ª vez que um eco lê o que o jogador escreve e responde; a resposta dele é a chave | **a folha no caminho** (F3): «Achei a minha letra numa parede...»; da sala se vê a Galeria do outro lado |
| 8 | Ninguém em Casa | galerias · -28 · 11,5 × 20 | **porta-puzzle** (ideia 18): o painel de ligar pontos na própria porta; as regras estão escondidas na sala (sombras, frases, o que os ecos repetem) | |
| 9 | Pela Metade | galerias · -28 (vazio até -44) · 10,5 × 20 | **dado no vazio** (Eco e Peso): a ponte quebrada só fica de pé enquanto alguém pesa a outra ponta; o eco do dado pesa lá enquanto o dado volta | **momento de parar e olhar**; a **constelação do capítulo** (gema): luzes nas duas paredes da fenda, que só se leem do meio da ponte |
| 10 | Fique à Vontade | galerias · -28 → -30 · 12 × 26 | **respiro 2**, sem trava. Opcional: **o Contador como peça** (ideias 8 e 14, o ábaco dele): fazê-lo chegar a um número | **o Contador** (conta os passos, «UM ZERO ZERO ZERO»; F3); **o atalho para a Biblioteca**; uma gema opcional (o ábaco) |
| 11 | Pendurada | galerias → fundo · -30 → -44 · 6,5 × 24 | **máquina** (ideia 5, a cabine): uma cabine com painel de glifos desce rente à parede da fenda; as paradas formam um labirinto vertical | **momento**: o vazio ao lado, as luzes do fundo embaixo; uma folha em segredo |
| 12 | Cinzas | fundo · -44 · 18 × 15,5 | **eco do passado** (ideia 19 com o Fogo): o Eco repete o que aconteceu ali, a condenada de caderno na mão acendendo um braseiro que hoje está frio; a ordem dela é a pista, mas uma coisa que ela acendeu não está mais lá | **a 1ª mentira do dado** (F3): `eu ver voce acender conf`; «Ele não estava lá.» A pergunta sobre MENTIRA vem depois |
| 13 | No Fundo | fundo · -44 · 18 × 10 | **conversa com os ecos, um mente** (ideias 20 e 10): três ecos respondem ao giz, um deles mente; descobrir qual | uma folha em segredo; de baixo se veem as galerias acesas |
| 14 | Sempre Embaixo da Luz | fundo · -44 (chão a -46) · 11 × 11, 24 m de altura | **respiro 3**, sem puzzle | **o Escrivão** (E3, força 0): a voz dele chega antes, em eco (`voce ler perg`), e ele passa lá em cima, **na ponte** por onde o jogador passou; **a 2ª folha no caminho**: «Uma voz repetiu uma coisa que eu disse...»; **o furo do meio** (a face 5) |
| 15 | Sozinha | fundo · -44 · 17,5 × 11 | **máquina** (ideia 1 do Pedro, a luz do furo até a porta): espelhos em pilares e um console de glifos levam a luz do furo até o disco da porta. **[DECIDIR 5]** | **furo** (a face 5) |
| 16 | Encharcada | fundo · -44 · 19,5 × 11 | **máquina** (ideia 2): a água do fundo, comportas em glifos; o nível boia, apaga braseiros baixos e pesa | **furo** (a face 5), no canto leste, longe das comportas; **o segredo do LANÇAR** (F3): o eco de um Contável antes da pergunta, lançando um dado num pocinho, com o glifo na borda, e uma folha |
| 17 | Todos Contra Mim | fundo · -44 · 14 × 25 | **porta-puzzle e o tribunal dos ecos** (ideias 18 e 19, com todas as faces): a sala mais difícil do capítulo; os ecos sentados são as testemunhas | **o altar da Troca e a linha 3** (F3) |

**A curva:** duas salas de descoberta (1 e 2); da 3 em diante, difícil. **A variedade** (regra do Pedro para o cap. 3 em diante):

| tipo | salas |
|---|---|
| dado e Eco | 1, 2, 9 |
| os ecos como peça | 3, 12, 17 |
| máquina com painel de glifos | 4, 11, 15, 16 |
| só língua | 6 |
| conversa com o eco pelo giz | 7, 13 |
| porta-puzzle | 8, 17 |
| o Contador | 10 (opcional) |

Nenhum tipo se repete em salas seguidas, e o dado fica de fora de 6, 7, 11 e 13.

## 5. Os momentos de parar e olhar (as estrelas no desenho)

1. **A boca da fenda** (s1): a fenda inteira, 93 m para o sul, e lá no fim o fio de luz do poço. É o objetivo do capítulo à vista, na 1ª sala.
2. **A galeria longa** (s5): a nave de 12 m de pé-direito à beira do vazio, o Escrivão escrevendo do outro lado e, no fim, a moeda de céu.
3. **A ponte sobre a boca do poço** (5→6): 18 m de escuro embaixo, a luz do furo caindo a 1,75 m da ponte, e lá no fundo o chão onde o jogador vai
   estar no fim.
4. **O vão** (s9): a ponte quebrada no meio da fenda; para o norte, o balcão da s1; para o sul, o escuro.
5. **A descida pela parede** (s11): a cabine rente à rocha, o vazio ao lado, as luzes do fundo subindo.
6. **O fundo do poço** (s14): olhar para cima, 24 m de poço e a luz; a ponte atravessa o feixe e ele passa nela.

## 6. O que se vê de onde, os poços, os atalhos

**Uma sala que vê a outra**
- **A Varanda (5) e Do Lado de Lá e Arrepio (6, 7)** se olham por cima da fenda. Primeiro o jogador vê o Escrivão do outro lado. Depois anda lá e
  vê a Varanda de onde veio, com os ecos sentados repetindo o que ele fez ali.
- **Do fundo (12, 13), para cima:** as galerias acesas, os balcões e a ponte. A 2ª metade inteira passa por baixo da 1ª: a 12 e a 13 ficam embaixo
  da Varanda e de Do Lado de Lá; a 17, embaixo da Varanda.
- **A ponte (5→6) vê o fundo do poço (14)**, e o fundo do poço vê a ponte.
- **Vertigem (1) vê a fenda até o poço**: é a janela para o objetivo, na 1ª sala.

**Os poços que ligam andares**
- a fenda (de -44 a -20);
- o poço do eco (de -46 ao furo, que sobe até o céu);
- a descida da s11;
- a escada do atalho da s10 (de -30 até -10,9, no poço do elevador do capítulo 2).

**Os atalhos**
- **a escada da s10 até a Biblioteca** (seção 2);
- **a escada de serviço do poço**, do fundo (s14) até a ponte: abre por dentro, depois da s14, e liga o fundo às bordas;
- **a cabine da s11**, que depois de usada sobe e desce nos dois sentidos.

**A fenda no motor (para quem fizer as salas):** a fenda não é uma sala. Ela é feita pelas salas que ficam DENTRO dela (a 9, a 11, a 12 e a 13) e pela
boca dela na s1; entre uma e outra, a fenda se estreita numa **costela de rocha** (2 a 4 m). As salas das bordas (5 a 8) se abrem para ela e
precisam ver a margem de lá: é a declaração de vista que a s17 do capítulo 2 já usa (`views`).

## 7. O orçamento do capítulo (HISTORIA.md F0), conferido

| o quê | F0 | na planta |
|---|---|---|
| salas | 17 | 17 (mais a descida D, uma passagem como o Poço de Carga) |
| respiros | 3 | s5 (a galeria de eco), s10 (o Contador), s14 (o poço de eco): os três de F3 |
| folhas dela | 7 (2 no caminho) | **no caminho:** s7 («Achei a minha letra numa parede...», F3) e s14 («Uma voz repetiu...», que é deste lugar). **Em segredos:** s2, s4, s11, s13 e s16 (a do LANÇAR) |
| gemas | 3 | (a) **a constelação** do capítulo, na s9 (Pela Metade); (b) **o ábaco do Contador** (s10, opcional); (c) **a gema da volta**: na Biblioteca, um segredo que só o Eco abre (o jogador volta pelo atalho). **Feitas as três (15/12, `DESIGN.md` §223):** `c9`; `abaco` (o Contador conta até o número dele a partir do ábaco); `volta` (a mesa de luz da Ala das Pedras, só depois do Eco) |
| furos | 5 | s5, s6, s14, s15 e s16: a face 5 (seção 8) |
| Escrivão | 2 | s5 (do outro lado, escrevendo: força 1, já na E3) e s14 (a voz, e ele passa na ponte: força 0, já na E3). Nada novo na tabela |
| momentos de história no caminho | 4 em F3 | a galeria de eco (s5), o Contador (s10), a mentira do dado (s12), a linha 3 (s17) |
| perguntas do dado (proposta) | | q15 VER (corredor 3→4); q16 ALGUÉM/NINGUÉM (corredor 6→7); q17 MENTIRA (corredor 12→13; no jogo, MENTIR, o verbo que já tem achado: DESIGN.md §212); q18 SEMPRE/NUNCA (ao chegar à s14, área calma). As palavras são do léxico do cap. 3; o `enigmista` e o `narrador` decidem |

## 8. A face 5: a prova (o quadrado com o ponto no meio)

Os furos, no plano. O mapa do caderno usa a mesma escala nos dois eixos e só gira 90°, com o norte para a direita: um quadrado no plano continua
quadrado no caderno.

| lugar | sala | furo | aba |
|---|---|---|---|
| noroeste | s5 A Varanda | (75,5; 115) | as galerias |
| nordeste | s6 Do Lado de Lá | (100,5; 115) | as galerias |
| sudeste | s15 Sozinha | (100,5; 140) | o fundo |
| sudoeste | s16 Encharcada | (75,5; 140) | o fundo |
| **o meio** | **s14 Sempre Embaixo da Luz** | **(88; 127,5)** | as galerias e o fundo |

**As medidas do quadrado:**
- lados: 25,000 · 25,000 · 25,000 · 25,000 m;
- diagonais: 35,355 e 35,355 m (= lado × √2);
- ângulos: 90,000° nos quatro cantos.

**O ponto do meio:** as diagonais se cruzam em (88,000; 127,500), e o furo do poço fica a **0,000 m** desse cruzamento. Do meio a cada canto são
17,678 m (= lado ÷ √2). A tolerância da ferramenta é 5 cm e 0,1°; o desenho é exato.

**Não se mistura com as outras faces:**
- nenhum furo dos capítulos 1 e 2 fica dentro do quadrado (nem a 3 m da borda);
- o furo de outra face mais perto é o dos Banhos (a ponta da diagonal da face 3), a **28,3 m**, 1,6 vez o espaçamento da própria face 5 (17,7 m);
- o quadrado da face 4 fica a 111 m.

**No caderno**, deitado, os furos ficam assim:
- o 1 e o 2 à esquerda, em cima;
- o 3 na diagonal do meio;
- o 4 à direita (o norte);
- o 5 à esquerda, embaixo (o sudeste do mundo), longe do 4.

O 5 fica em pé, do lado de lá da ponta do 3.

**Nenhum furo ilumina puzzle** (`puzzles.md` §3.3 do cap. 2, H2):
- os da s5 e da s14 ficam em respiros;
- o da s6 fica no canto sudeste da sala, a 2 m da parede leste e 4,5 m da sul;
- o da s16 fica no canto leste da sala, a 4 m das paredes.

Quem desenhar essas salas deixa o puzzle longe do furo. **A exceção proposta é a s15** (seção 10, [DECIDIR 5]).

**O poço de cada furo sobe livre até o céu**, uns 30 a 50 m, do teto da sala até a superfície. São os «poços compridos e estreitos, com um céu pequeno lá em cima» que a direção de arte pede
para este capítulo. A ferramenta confere, em 3D, que nenhum deles passa por dentro de sala, corredor ou ponte de nenhum capítulo, e que nada do
capítulo 3 tampa um furo antigo.
- Os cinco sobem pelo **bolsão do sudeste**, o único canto do mundo sem nada em cima, a leste do Claustro e da Memória e ao sul dos Banhos. O centro do
  furo da s5 fica a 2,3 m da parede do Claustro (o poço, a 0,8 m dela).
- Por isso o quadrado tem 25 m de lado, e não 32 como o da face 4: é o maior que cabe ali sem tampar nada e sem crescer o mapa. Ainda assim, é a
  primeira face com um ponto no meio, e cobre 25 × 25 m. **[DECIDIR 2]**

**No mapa do caderno:**
- **Nas abas de cima** (2º andar, térreo, subsolo e subsolo fundo), os cinco aparecem como anéis: o poço de cada um passando. A face 5 inteira fica
  junto das faces 1 a 4 no 2º andar.
- **Nas galerias:** três cheios (s5, s6, o poço) e dois anéis (os poços da s15 e da s16, que estão embaixo).
- **No fundo:** três cheios (o poço, s15, s16). A s5 e a s6 ficam na aba de cima.

Assim, a face 5 aparece inteira em toda aba acima do fundo, e nunca numa aba só com as cinco salas: é «maior e mais difícil de enxergar» (§73).

## 9. A conta dos 21

| face | onde | furos |
|---|---|---|
| 1 | cap. 1 (o Poço) | 1 |
| 2 | cap. 1 (a Lousa e o Fio) | 2 |
| 3 | cap. 1 (a Cisterna, a Biblioteca e os Banhos) | 3 |
| 4 | cap. 2 (s4, s7, s11, s14) | 4 |
| 5 | **cap. 3 (s5, s6, s14, s15, s16)** | **5** |
| **soma até aqui** | | **15** |
| 6 | cap. 4 (falta) | 6 |
| **total** | | **21** |

Os caps. 5 a 7 ficam sem furo (H2).

**Sobra lugar para a face 6?** Sim, e a ferramenta prova. Ela procura a maior face 6 que ainda cabe, com os seis poços livres de tudo (caps. 1 a 3),
dentro da caixa do mapa e longe das outras faces. Acha **duas fileiras de três furos**:
- os furos a 10,5 m um do outro, as fileiras a 21 m;
- o centro em (15,5; -30), no **bolsão do noroeste**, embaixo de nada;
- o furo de outra face mais perto fica a 27,4 m.

É a metade oeste do mundo, a que esta planta deixa livre para o capítulo 4. No mapa do caderno, ela aparece em cinza, com «(6?)». Não é decisão:
só mostra que a conta fecha.

## 10. Decisões para o Pedro

1. **A forma: a fenda e o poço**, embaixo da metade leste do mundo (a 1ª metade nas bordas, a 2ª no fundo, a volta no poço).
2. **A face 5 com 25 m de lado**, no bolsão do sudeste (o único lugar com cinco poços livres até o céu sem crescer o mapa). A alternativa é um
   quadrado de 32 m: ele passa da borda leste de hoje, e a escala do mapa cai uns 6% para tudo.
3. **O atalho da s10 para a Biblioteca:** pede uma **grade no fundo do poço do contrapeso** da Volta à Biblioteca (a s9 do capítulo 2, uma sala
   pronta), que abre por baixo. É a única mudança numa sala já feita.
4. **A gema da volta:** uma das três gemas do capítulo fica **na Biblioteca** (um segredo que só o Eco abre, achado na volta pelo atalho). A
   alternativa é uma gema num segredo do próprio capítulo (a s13, por exemplo).
5. **A s15 com a luz do furo (a ideia 1 do Pedro)** faz do furo a peça do puzzle, contra a regra «nenhum furo ilumina puzzle». Proponho a exceção,
   porque a ideia é dele e não entrega a face. A alternativa é a s15 virar o projetor de sombras (ideia 6), e a luz do furo ir para o capítulo 4.
6. **Duas abas novas no mapa do caderno:** as galerias (de -34 a -20) e o fundo (abaixo de -34); o subsolo fundo passa a ir de -20 a -11. Nenhuma
   sala dos capítulos 1 e 2 muda de aba (nada deles fica abaixo de -18,5). No motor: `flOf` e `HIGH` em `engine/world.ts` e os rótulos em
   `book/pages.ts` (proposta: S3 e S4, B3 e B4 em inglês), nos três idiomas.
7. **Os tipos de puzzle** (seção 4): o `enigmista` confere sala por sala. (Os nomes já estão decididos: os da voz dela, aprovados em 12/12.)

## 11. As conferências (todas passam)

`--checar` confere, em 3D:
- as salas do capítulo 3 contra as dos capítulos 1 e 2 e entre si (as da fenda podem estar dentro dela);
- os corredores que atravessam salas ou outros corredores (a ponte 5→6 atravessa a boca do poço de propósito);
- os corredores curtos (menos de 3,2 m) e os que voltam para trás;
- no mapa: salas da mesma aba que encostam (menos de 1,5 m) e corredores por cima de sala da mesma aba;
- cada furo a 1,5 m ou mais das paredes, com o poço livre até o céu;
- nenhum furo antigo tampado;
- o quadrado e o ponto do meio da face 5, as outras faces longe;
- a escala do mapa;
- a conta dos 21 e a reserva da face 6.

A planta do capítulo 2 continua sem problema nenhum (a ferramenta avisa se ela mudar), e nenhum arquivo do jogo foi gravado.

## 12. O que não foi feito ou não foi testado

- **Nada foi montado no jogo.** As salas são caixas com tamanhos estimados pelo tipo de puzzle. Quando o `enigmista` projetar cada uma, a caixa de
  verdade volta para a ferramenta, e o quadrado é conferido de novo (`__mdd.skyHoles()`), como no capítulo 2.
- **A descida D** é uma estimativa em três trechos, com o teto descendo junto com o chão. O lugar de verdade do poço do cesto da Balança que Fala
  (~1 m acima do teto da escada) e do corredor 6→7 do capítulo 2 tem de ser conferido no 3D quando ela for feita.
- **As alturas de teto** das salas (-16 a -22 nas bordas, -34,5 a -36 no fundo) são estimativas. Os poços dos furos sobem uns 30 a 50 m: é preciso ver
  no jogo se a moeda de céu ainda lê lá de baixo (no capítulo 2, o furo mais fundo saía de -9,6, a Balança Acesa).
- **O desempenho** de uma fenda de 93 m vista das bordas não foi medido. A proposta é que só as salas vizinhas fiquem desenhadas, com a costela de
  rocha entre elas cortando a vista.
- **A cena 2→3** (a descida e o cartão) não foi escrita: é do `narrador` e do motor, a partir do molde.
