# O prólogo

> **COMO É HOJE (22/12, pedido do Pedro): um FILME a giz, de tela cheia, com balões de glifos.** Os quatro quadros parados e as legendas do roteiro
> de 19/12 (mais abaixo) deram lugar a ele; o que o roteiro diz da história e das proibições continua valendo, com as três mudanças da tabela
> «o que mudou». O código: `src/ui/conto/prologovivo.ts` (a lista de planos) e `DESIGN.md` §261.

## Os planos (30, ~2 min 13; com a parede no começo e no fim, ~2 min 30)

| ato | planos | balões |
|---|---|---|
| a parede | os braseiros a giz pegam fogo; o giz risca a cidade no mural; o desenho cresce até tomar a tela | |
| 0 · a cidade viva | a descida do céu até o «balcão» de onde o jogador a verá no capítulo 4; a praça e o sino; a família à mesa (a estrela pisca na janela) | |
| 1 · a lei | dois puxam a mesma cabra; a mão sacode o dado; o dado no ar; ele bate na laje, quica e para no UM; quem perdeu entrega a corda, os dois se cumprimentam, cada um vai para o seu lado | EU · EU |
| 2 · a estrela | a criança aponta; a estrela enorme; todos a seguem; ela desce para a Casa, sem nunca passar por ela antes (a Casa fica fora do quadro até lá); O GOLPE, de perto e devagar (a lasca, os blocos, as rachaduras); a onda, um paredão de poeira que engole a cidade e abre as nuvens; o silêncio, com a luz fria escorrendo para dentro das rachaduras | VER |
| 3 · o boato | de boca em boca, e a cada boca maior; a praça inteira cochicha | CASA · ACENDER CASA · ALGUÉM ACENDER CASA |
| 4 · a mão que para | alguém, de costas, pega o dado; o punho sobe, sacode e PARA; devolve o dado à laje, no UM; levanta a cabeça para a Casa | (nenhum) |
| 5 · a chuva | a mesma cabra, a mesma mesa, e ninguém joga o dado: a corda arrebenta, os dois caem e vão embora de costas; o céu se fecha e começa a chover; de muito perto, uma mulher em pé na rua ergue o rosto, a chuva cai sobre ela, os olhos se fecham, e a água lava o giz | EU · EU · VOCÊ |
| 6 · o tempo passa | a palavra cai sobre os moradores da praça, um por um, e eles se desfazem em giz; o céu gira, as janelas se apagam, as casas caem, o badalo cai, o dado some da mesa; na mesa da família, a criança some primeiro, depois os dois, e a candeia se apaga; a praça em ruínas: a palavra procura, não acha ninguém, e vai embora | VOCÊ (um para cada um) |
| 7 · a queda | muito depois, longe dali: uma pessoa de fora, de costas, num caminho, a Casa pequena no horizonte; os balões nascem de todos os lados, sem ninguém falando; o chão se abre; o poço visto de baixo; só a luz redonda, pequena | VOCÊ (oito vezes) |
| a parede | a luz redonda vira um risco no mural; o vento apaga o fogo; o preto; a cena de acordar | |

**O que mudou do roteiro de 19/12 (decisões do Pedro, 22/12):**
- o dado é jogado UMA vez, no ato da lei (o lance deixou de ser segredo do prólogo: mostra que a lei funcionava e que todos saíam em paz);
- há uma mão no dado, no ato 4: é o Juiz, mas **ninguém diz quem é** (nenhum capuz, nenhum sinal; na história ele aparece sem nome);
- **o tempo passa** (Pedro, 22/12, 2ª rodada: sem isto, o jogador parecia cair na época em que a cidade estava viva): é a verdade de `HISTORIA.md` B2 («os
  Contáveis foram chamados um a um como VOCÊ; quando não sobrou nenhum, o VOCÊ começou a alcançar gente de fora»), só mostrada, nunca dita. O rabicho dos
  balões aponta para a Casa. A praça termina como o jogador a verá no capítulo 4 (sem badalo, a mesa vazia, a cadeira da criança vazia);
- as legendas (com as marcas MEMÓRIA e BOATO) saíram; as palavras agora são de quem fala, em balões, poucas, de uma a três palavras.

**O que continua proibido:** fogo na Casa (só o clarão, a pedra quebrada e a luz fria); capuz em quem quer que seja; o SEIS (o dado nunca mostra a face
de baixo); porta na Casa; quem empurra na boca do poço; o motivo de aquela pessoa ter sido a escolhida; o Escrivão.

---

# O roteiro dos quatro quadros (narrador, 19/12; histórico)

> **O que é:** o roteiro do prólogo aprovado pelo Pedro em 18/12 (`ROTEIRO.md`, «O PRÓLOGO EM MURAL e OS MURAIS DOS FINAIS»): 30 a 45 s, mudo,
> só em glifos, no sistema de desenho do Contador (`src/ui/conto/`, formas de `src/scene/muralgiz.ts`), antes do poço, na 1ª vez que o jogo
> começa; pode ser pulado; depois mora na seção «Conversas» do caderno (`src/story/conversas.ts`, `DESIGN.md` §232).
> **Estado: roteiro, só texto. Nada aqui está no jogo.** Não mexi em código nem em outro documento.
> **As três decisões da seção 7 foram respondidas pelo Pedro em 19/12, todas como recomendado:** a estrela ENTRA (só o clarão, sem fogo e sem
> palavra); a Casa é desenhada como DADO (UM em cima, DOIS na frente, TRÊS no lado) e a queda é pela boca redonda de luz; a legenda do quadro 3
> é o boato de origem inteiro (`alguem acender casa boato`). O resto está decidido e registrado aqui.

---

## 0. A ideia em quatro linhas

Quatro quadros, ~40 s. A história que o prólogo conta é a de **antes dele**: um povo que lia o céu, uma Casa, uma luz que caiu, uma frase
que correu de boca em boca, e uma queda. Quem não lê vê uma lenda riscada a giz e cai dentro dela. Quem relê no caderno descobre que a frase
que correu é a mesma que o acusa, com outra pessoa no lugar dele.

As legendas, juntas (são tudo o que o prólogo «diz»):

| quadro | glifos (ids) | leitura (só para os autores; nunca vai para a tela) |
|---|---|---|
| 1 | `contaveis ler escuro mem` | os Contáveis liam o escuro |
| 2 | `todos ver casa mem` | todos viram a Casa |
| 3 | `alguem acender casa boato` | dizem que alguém acendeu a Casa |
| 4 | `voce agora` | você, agora |

**As marcas do fim contam a história sozinhas:** MEMÓRIA, MEMÓRIA, BOATO, e nada. A última frase não tem marca, como a linha 7 da acusação
(«VOCÊ CONDENADO ▢»): o jogo inteiro é ir escrever a marca que falta.

**O que o prólogo não é:** não é o «algo comprido» que leram para ele. Aquilo são as sete linhas da acusação, que só passam legíveis na sala
do Juiz («Era isto que a voz lia.», cap. 7). O prólogo é mais velho que ele e termina onde a lembrança dele começa: na queda.

---

## 1. Os quadros

A caixa é a do conto: 120 × 50 unidades, o chão em y = 44, a moldura de dente de serra (`moldura`, `keep`) que fica entre um quadro e outro.
Tudo é **noite** até o último quadro: nenhum sol, nenhuma lua, nenhuma forma redonda grande antes do quadro 4 (a única roda do prólogo é a
boca de luz do fim).

### Quadro 1 · o céu lido · 9 s
- **Desenha:** a linha do chão (`ground`); três casas baixas de adobe (`house`), uma com escada de mão no telhado; cinco pessoas-ampulheta
  (`person`, h ≈ 9): duas no chão com um braço erguido apontando para cima, uma no telhado, um adulto de mão dada com uma criança (h ≈ 5).
  Em cima, ocupando mais da metade do quadro, o céu: uns dezoito pontos de giz (`dot`), e três grupos deles ligados por riscos finos (`w: 1`).
- **A ordem do traço:** o chão, as casas, as pessoas; por último as estrelas, uma por uma (o giz batendo ponto a ponto é o som da língua),
  e os riscos finos que as ligam.
- **Não pode:** os grupos ligados não formam nenhum glifo do léxico, nenhuma grade 3 × 3, nenhuma face de dado, nenhuma constelação dos
  puzzles (têm só «cara de escrita»); ninguém de capuz; ninguém maior que os outros; nenhuma figura de saia destacada.
- **Legenda:** `contaveis ler escuro mem`.

### Quadro 2 · a luz · 9 s
- **Desenha:** o mesmo chão, agora com uma casa só no canto esquerdo e três pessoas pequenas. No meio para a direita, **a Casa**: o cubo
  grande em perspectiva (`house3d`, s ≈ 20), muito maior que as casas, com pontos nas três faces à vista: **UM em cima, DOIS na frente, TRÊS
  no lado** (as três faces do capítulo 1 no mapa do caderno), o lado riscado (`hatch`). Do alto à esquerda, uma estrela: um ponto maior com um
  rabo comprido, curvo e tracejado, descendo até o canto de cima da Casa; onde ela encosta, cinco ou seis **riscos retos e curtos** (os raios
  do `sun`, finos). As pessoas com os dois braços para cima; uma correndo (`lean`). Ficam algumas estrelas no céu.
- **A ordem do traço:** a Casa primeiro, devagar e grossa; as pessoas; o rabo da estrela de uma vez, o risco mais rápido do prólogo; os raios.
- **Não pode:** fogo. Nenhuma língua de chama (`lingua`, `braseiro`), nenhuma fumaça, nenhum sombreado de «aceso» na Casa: só o clarão no
  canto (`HISTORIA.md` B9; MUNDO §25: «a Casa pareceu acesa»; a regra do mural da estrela: «a Casa não aparece acesa»). Nenhuma face com
  seis pontos (ninguém mostra o seis, G3). Nenhuma porta na Casa. Ninguém apontando para outra pessoa.
- **Legenda:** `todos ver casa mem`. A estrela não tem palavra: fica só no desenho.

### Quadro 3 · o boato · 10 s
- **Desenha:** a praça. No meio, a mesa de lance: uma laje baixa em dois pés, e em cima dela um dado pequeno (`smallDie`), **pousado, reto,
  parado**. Em volta, sete ou oito pessoas em dois grupos frouxos, inclinadas umas para as outras (`lean`), com os riscos de fala (`fala`)
  entre elas, de par em par: A para B, B para C, C para D. A cabeceira da mesa, o lugar de quem lançaria, fica **vazia**. No canto direito, o
  pé da Casa entra no quadro (duas arestas e um ponto), escura, sem raios. Três ou quatro estrelas em cima.
- **A ordem do traço é o quadro:** a mesa e o dado primeiro; depois as pessoas, da esquerda para a direita, e cada risco de fala só depois do
  anterior. A frase anda pela praça; o dado não se mexe.
- **Não pode:** o dado no ar, uma mão no dado, um arco de lance (`hop`) ou poeira de pouso (`puff`): o lance é o segredo (G4) e é a 2ª
  história do Contador. Ninguém acusado (ninguém no meio da roda, ninguém apontado: o boato não tinha acusado). Ninguém escrevendo nem
  talhando. Nenhuma tábua, nenhuma marca desenhada, nenhum risco de contagem, nenhum número. Nenhuma figura que leia como juiz.
- **Legenda:** `alguem acender casa boato`. É a forma exata da linha 1 da acusação, com ALGUÉM no lugar de VOCÊ.

### Quadro 4 · a queda · 9 s
- **Desenha:** o quadro anterior some em pó. Dois riscos compridos de cima a baixo, quase paralelos: um poço em corte. No alto, entre eles,
  **a boca: um círculo** (`circle`, r ≈ 5), com riscos curtos de luz descendo dela. No meio do poço, uma pessoa-ampulheta de cabeça para
  baixo, braços e pernas abertos (h ≈ 8), com dois ou três tracinhos de velocidade por cima. Embaixo, a linha do chão, ainda longe.
- **O fim (os últimos 2 s):** tudo se apaga em pó, menos o círculo (`keep`), que fica sozinho no preto e encolhe um pouco («A luz ia ficando
  pequena lá em cima. Redonda.», p16). Preto. O baque. A abertura de sempre: a poeira, e a luz entrando pelo furo do teto, **no lugar onde
  estava o círculo de giz**.
- **Não pode:** ninguém na boca do poço (nem de capuz, nem mão que empurra: «Caí? Ou me jogaram?» continua sendo pergunta, e o Escrivão só
  aparece na cena seguinte, de verdade). Ninguém esperando embaixo. Nenhum dado caindo junto. Nenhum caderno, chave ou giz. Quem cai não tem
  saia nem marca nenhuma: é qualquer um.
- **Legenda:** `voce agora`. Sem marca. Sugestão para quem risca: depois do AGORA, o pó do giz anda até o lugar onde a marca ficaria, para um
  instante, e não escreve nada.

**Duração:** 9 + 9 + 10 + 9 = 37 s de traço, mais as passagens: ~40 s.

### O que não aparece em quadro nenhum (a lista inteira)
O Escrivão ou qualquer vulto de capuz; o Juiz; alguém escrevendo, talhando ou lendo em voz alta; a marca PERGUNTA (em desenho ou em legenda);
a marca CONFIRMADO; o dado sendo lançado; fogo na Casa; o seis; as gemas; riscos de cinco e números (são do Contador e dela); uma fila de
gente (o ciclo); uma pessoa trocada por outra (a Troca); uma figura de mulher destacada; palavras dentro do desenho. E nenhuma legenda com
LANÇAR, PERGUNTA, CONDENADO, ESCRIVÃO, SENTENÇA, EU ou TROCAR.

---

## 2. As legendas, palavra por palavra

Voz: a da parede. Afirmação, sujeito primeiro (`LINGUA.md`); a marca fecha a frase. Nenhuma é ordem, nenhuma é fala de gente.

| palavra (id) | onde está | onde o jogador a aprende | capítulo |
|---|---|---|---|
| `contaveis` | Q1 | o relevo do pátio dos Nichos (figura); as estelas dos Banhos Secos | 1 |
| `ler` | Q1 | o mural da Biblioteca (figura) | 1 |
| `escuro` | Q1 | O Escuro (efeito) | 1 |
| `mem` (a marca MEMÓRIA) | Q1, Q2 | **nenhum achado nos caps. 1 a 3** (o léxico diz 3, provisório); a 1ª história do Contador a usa em toda linha | 4 |
| `todos` | Q2 | a Biblioteca (figura); A Memória da Casa (efeito) | 1 |
| `ver` | Q2 | Sem Resposta (demonstração; a pergunta q15) | 3 |
| `casa` | Q2, Q3 | os relevos da Escadaria (figura); a linha 1 no Tribunal | 1 |
| `alguem` | Q3 | Do Lado de Lá (figura e rótulo; a pergunta q16) | 3 |
| `acender` | Q3 | a primeira sala (efeito) | 1 |
| `boato` (a marca) | Q3 | O Que a Casa Confirma (efeito) | 1 |
| `voce` | Q4 | a laje do Museu (rótulo); a linha 1 | 1 |
| `agora` | Q4 | o mural ANTES · AGORA · DEPOIS dos Nichos (figura) | 1 |

- **Doze palavras, nenhuma nova no léxico; nove do capítulo 1, duas do 3, e uma só que espera o capítulo 4** (a marca MEMÓRIA, uma
  desconhecida por frase, e da família das marcas: mesmo sem ler, ele vê que é «uma marca como CONFIRMADO»).
- **Símbolos na tela:** 6, 5, 5 e 2 (LER, ESCURO e CASA são compostas). Cabem numa linha e no limite das folhas das Conversas.
- **O quadro 4 tem duas palavras, de propósito** (o pedido era três a cinco): uma terceira seria a marca, e a falta dela é o que a frase diz.
- **Nenhuma exigência:** o prólogo não pede leitura de ninguém, como a abertura (`LINGUA.md`, «A abertura é ilegível de propósito»). Não entra
  nas listas `exige` dos verificadores; sem LANÇAR, sem FOGO e sem LUZ (as duas últimas ainda não têm achado).
- **Não repete as legendas do Contador** («VIVER TODOS CONTÁVEIS MEMÓRIA», «CONTÁVEIS FAZER UM GRANDE CASA MEMÓRIA», «CASA JULGAR ALGUÉM
  MEMÓRIA», «CASA DIZER VERDADE CONFIRMADO»): nenhum verbo em comum.

---

## 3. A leitura às cegas

**Quem só vê o desenho (o 1º minuto):** gente de um povo antigo olhando as estrelas; uma estrela cai numa coisa enorme, quadrada e cheia de
pontos; gente cochichando em volta de uma mesa com um dado em cima; alguém caindo num buraco, e a luz ficando lá em cima. Corte: ele está no
fundo desse buraco. Entende: «aconteceu uma coisa há muito tempo, e eu caí dentro dela». Não sabe se a estrela pôs fogo, o que cochicham, nem
por que ele. Fica com quatro imagens e uma fileira de símbolos que não lê, como tudo no começo.

**Quem relê no fim do capítulo 1** já lê quase tudo de Q1, Q3 (menos a primeira palavra) e Q4. O ganho já aparece: «… ACENDER CASA BOATO» é a
linha que ele acabou de ler no altar do Tribunal, e aqui ela começa com outra palavra.

**Quem relê no fim do capítulo 3** lê tudo menos a marca das duas primeiras: «Os Contáveis liam o escuro ▪. Todos viram a Casa ▪. Dizem que
alguém acendeu a Casa. Você, agora.» Entende:
- a frase que o acusa é mais velha que ele, e nasceu falando de **alguém**;
- era boato desde o começo (a mesma marca das três linhas que ele já tem);
- a última frase não tem marca.

Não sabe: o que a marca ▪ quer dizer; o que foi a luz; por que ele; quem transformou um boato numa sentença.

**O que só fecha depois:**
- **capítulo 4:** a marca MEMÓRIA (a 1ª história do Contador): as duas primeiras frases eram passado. O mural da estrela e a folha p39
  (segredo): o quadro 2 de novo, parado, com ela lendo «incêndio». A pedra de origem, «ALGUÉM ACENDER CASA ?»: a frase do quadro 3 com **outra
  marca**; alguém trocou o boato por uma pergunta. A linha 4 («em vez de alguém, você»): o «VOCÊ AGORA» do quadro 4;
- **capítulo 6** (era o 5; Pedro, 23/12): o Juiz que perguntou em vez de lançar (a história do Contador): o dado parado na mesa do quadro 3 e a cabeceira vazia eram
  o assunto. (No capítulo 5 fica a linha 5, «a sentença, então o fogo»): o clarão do quadro 2 não era incêndio;
- **capítulo 7:** a parede lisa, «VOCÊ CONDENADO ▢»: o «VOCÊ AGORA» sem marca era a mesma falta. E, para quem tem as gemas e a palavra, a
  Casa do quadro 2 é um dado com o UM para cima, e a queda do quadro 4 é um lance que ninguém fez.

**A força (`HISTORIA.md` E2).** Para quem não lê: **0**. Relido antes da nota: **0** (não há Escrivão, nem ela, nem quem escreve). Relido
depois da nota: continua 0 para a identidade dela (ela não está no prólogo); o que ele paga é a outra camada, a do crime e a da Casa, que não
está na escada E2. Nenhuma legenda empurra final: o quadro 3 é um boato, não diz se era verdade.

---

## 4. Como ele liga

### Com o começo do jogo
- **A última imagem é a primeira do jogo:** o círculo de giz do quadro 4 fica sozinho no preto e vira o furo de luz do teto do Poço. A luz
  redonda lá em cima é a mesma do relato dela («embaixo da luz»), da p16, do capítulo 7 e do final secreto.
- **A última palavra do prólogo e as primeiras do mundo:** `voce agora` → o Escrivão, um minuto depois, `voce viver perg` → o dado na mão,
  `voce condenado boato`. O mundo só fala com ele começando por VOCÊ, desde antes de ele acordar.
- **O primeiro pensamento continua valendo:** «Caí? Ou me jogaram?». O quadro 4 mostra a queda e não mostra mão nenhuma.
- **Para o `sonoplasta` (sugestão):** o giz que risca o prólogo continua riscando no preto por uns dois segundos depois de o círculo sumir, e
  para no baque. É a outra lembrança dele, «uma voz lendo algo comprido» (a voz, nesta língua, é giz), que até hoje não aparece em lugar
  nenhum da tela (`REVISAO_HISTORIA_CAP1-3.md`, ponta 2). «Mudo» fica: nenhuma voz, nenhuma palavra.

### Com as seis histórias do Contador (`ROTEIRO.md`, «AS HISTÓRIAS EM ORDEM»)
O prólogo dá um instante de cada coisa; o Contador desenha a história inteira depois. O traço é o dele: quem chegar à praça no capítulo 4
reconhece a mão, e ninguém precisa dizer.

| quadro | antecipa | o que o prólogo mostra | o que fica para o Contador |
|---|---|---|---|
| 1 | a história 1 (a cidade no dia a dia) | os mesmos telhados, de noite, com todos olhando para cima | a cidade de dia, os ofícios, a Casa sendo feita |
| 2 | a história 3 (a estrela que cai) e o mural secreto do cap. 4 | o instante do clarão | a noite inteira, e o que o povo achou depois |
| 3 | a história 3 (nasce o boato) e, pelo avesso, a 2 (o dado lançado na praça) e a 4 (o Juiz pergunta) | a mesma mesa, o dado parado, a cabeceira vazia | o lance que funcionava; quem perguntou |
| 4 | a história 2 (alguém lançado dentro da Casa) e a 4 (a Casa pega um VOCÊ) | uma queda sem lance | a queda como julgamento; a troca |

As histórias 5 (o ciclo) e 6 (o Juiz e o Contador) não têm nada no prólogo, de propósito.

**Duas notas para quando as histórias forem escritas:**
- a história 3 não usa `alguem acender casa boato` como legenda (é a do quadro 3); conta o que o prólogo calou: quem viu e quem disse;
- na lista do `ROTEIRO.md` a história 3 diz que a estrela «incendeia» a Casa. Pela bíblia ninguém acendeu nada antes do boato (B9; MUNDO §25:
  «pareceu acesa»). O prólogo desenha um clarão; a história 3 tem de desenhar o mesmo clarão, ou o prólogo e ela se contradizem.

---

## 5. No caderno e no jogo (decidido aqui)

- **O nome na lista das Conversas:** `T('Antes da Luz', 'Before the Light', 'Antes de la Luz')`. Rima com o nome do Poço na tela («Embaixo da
  Luz» · «Under the Light» · «Debajo de la Luz») e com a s14 do capítulo 3 («Sempre Embaixo da Luz»); não diz o que há lá.
- **O capítulo dele na lista:** o número ZERO em glifo (`n0`), antes do UM. Se a linha pedir um nome, como os outros capítulos:
  `T('O Boato', 'The Rumor', 'El Rumor')` (os capítulos levam o nome da parte da acusação que contam; antes da acusação só havia o boato).
- **Quatro trechos, um por quadro** (sugestão de ids: `prol-a` a `prol-d`), cada um com o desenho pronto no lugar do quadro e a legenda como
  fala. O desenho do caderno é o quadro terminado, sem a animação.
- **Quem pula também recebe:** pular corta a animação, não a memória; os quatro trechos entram no caderno do mesmo jeito. Senão, justo quem
  pulou nunca descobriria que o jogo contou tudo.
- **Os glifos do prólogo não entram no dicionário quando ele toca:** ele ainda não tem caderno, e doze símbolos a mais mudariam a primeira
  página do dicionário e o passeio guiado. Entram quando a folha «Antes da Luz» for aberta (ler é ver), ou quando ele os vir no mundo.
- **Quando toca:** depois de «Novo jogo», antes do preto do Poço; nunca em «Continuar». A única tela de texto é o aviso de pular que o conto
  já tem.
- **Ninguém desenha:** nenhuma mão, nenhum vulto ao lado do mural. Só o giz.

**O que isso pede de quem implementa** (só a lista; nada feito): os quatro quadros em `src/ui/conto/` (um arquivo irmão de `historia1.ts`);
tocar o conto antes da abertura; a entrada de capítulo 0 em `conversas.ts` e na lista (`book/pages.ts`); o nome e o título acima; o círculo
do quadro 4 alinhado com o furo do Poço no 1º plano da abertura; o som.

---

## 6. O que muda nos outros documentos quando entrar (só a lista; não editei nenhum)

- **`HISTORIA.md`**
  - A6 («Como começa: o poço»): um passo 0, o prólogo, e a ligação do círculo com o furo.
  - A7 (as palavras-chave): a nota de que o prólogo dá a premissa em desenho sem trocar a ordem do ensino.
  - E3: uma linha «0 · antes do Poço · o prólogo», força 0 (sem Escrivão), com a lista do que não aparece.
  - B11 ou C: «ALGUÉM ACENDER CASA BOATO» passa a ter um lugar no jogo antes da pedra de origem; a linha 1 e a legenda do quadro 3 são a
    mesma frase com outro sujeito.
  - G3: «a ideia, que ninguém dá: a Casa é um dado» ganha a ressalva de que o desenho a mostra (como a 1ª história do Contador), sem dizer.
  - K (decisões): as três da seção 7, com a resposta do Pedro; e as decididas aqui.
- **`LINGUA.md`**: em «A abertura é ilegível de propósito», o prólogo; a marca MEMÓRIA vista desde o 1º minuto e lida no cap. 4.
- **`docs/ROTEIRO_CENAS_4-7.md`**
  - C4.3 (o mural da estrela): passa a ser a 2ª vez que a imagem aparece; a p39 continua lendo «incêndio».
  - C4.4 (a pedra de origem): quem releu o prólogo já conhece a frase; o que a pedra traz de novo é a marca PERGUNTA no lugar de BOATO.
  - C4.5 e as histórias: as legendas do prólogo na lista das que não se repetem; o clarão da história 3.
  - C7 (a parede lisa): «VOCÊ CONDENADO ▢» responde a «VOCÊ AGORA».
  - §8 (motor): as Conversas ganham o capítulo 0.
- **`docs/CAPITULOS_4-7.md`** (D3, a estrela) e **`docs/mundo/MUNDO.md`** («Os murais contam a história em sequência»): a estrela deixa de
  aparecer só no cap. 4.
- **`docs/REVISAO_HISTORIA_CAP1-3.md`**, ponta 2: se o som do giz no preto entrar, a lembrança da voz passa a ter um lugar.
- **`ROTEIRO.md`** e **`DESIGN.md`**: do coordenador.

---

## 7. Para o Pedro

1. **A estrela aparece no prólogo.** Hoje ela só existe num mural secreto do capítulo 4 (D3), como pista da verdade do crime. No prólogo todo
   mundo a vê no 1º minuto, sem palavra e sem fogo, só o clarão. **Recomendo que sim:** é a imagem mais forte dos quatro quadros, e nada nela
   diz se a Casa queimou. Sem ela, o quadro 2 fica só «todos olham a Casa».
2. **A Casa aparece como dado, com o UM em cima, e a queda entra pela boca do UM.** Na 1ª história do Contador o Pedro já decidiu que a Casa
   desenhada como dado fica («quem descobre aqui procurou e merece»). No prólogo ninguém procurou: está na frente de todos. **Recomendo que
   sim:** no 1º minuto é só um desenho, e o final secreto continua pedindo as 21 gemas e a palavra. A alternativa é uma casa grande e lisa,
   com um buraco no telhado.
3. **A legenda do quadro 3 é o boato de origem inteiro, «ALGUÉM ACENDER CASA BOATO».** Quem reler no fim do capítulo 3 fica sabendo, um
   capítulo antes da pedra de origem, que a frase nasceu falando de alguém. **Recomendo que sim:** é a releitura que mais rende no meio do
   jogo, e a pedra ainda traz o que importa (a pergunta). Se o Pedro quiser guardar ALGUÉM para o capítulo 4, a legenda de reserva é
   `todos dizer n1 boato` («todos disseram um boato»), só com palavras do capítulo 1.
