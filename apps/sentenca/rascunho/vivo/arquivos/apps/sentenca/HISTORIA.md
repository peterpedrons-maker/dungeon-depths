# «Sentença»: a história (bíblia)

> **Documento oficial da história**, aprovado pelo Pedro em 29/11 (proposta do `narrador`, versão 2). Substitui o rascunho v1.
> Tem duas metades que não se misturam:
> - **Parte A, o que o jogador vê:** a premissa como chega na tela, sempre por demonstração.
> - **Partes B em diante, material dos autores. O jogo nunca diz isto.** A parte B é a verdade inteira; as partes C a H dizem o que entra no jogo
>   e por quê (linhas, títulos, cenas, folhas). Serve para que cada pista tenha um porquê. Nenhuma explicação daqui vira fala, legenda ou
>   pensamento: aparece só em fatos (um objeto, um gesto, uma frase que já existia e muda de sentido quando relida).
>
> A história fica **em camadas**: quem só quer zerar e fazer os puzzles nunca é travado por ela. Todo texto que entra no jogo vai em português,
> inglês e espanhol (`DESIGN.md` §98); onde a tradução pede cuidado, **[TRAD]**. Itens **[DECIDIR]** esperam o Pedro. O que falta fazer no código
> está no fim, em "Para quando formos ao código".

---

## Parte A. O que o jogador vê

### A1. Em uma frase
Você foi **lançado, como um dado**, dentro de uma Casa que é ao mesmo tempo o seu julgamento e a frase que o condena, escrita numa língua que você
não lê. Para sair, é preciso aprender a ler essa frase até o fim e **escrever a palavra que falta**.

### A2. O mundo
- **Os Contáveis** foram um povo que só falava com pontos de dado. Para eles **dizer era fazer**: uma frase só era verdadeira se o dado a
  **confirmasse**. Uma frase sem confirmação era boato.
- **A Casa** é a sentença deles: cada sala é uma palavra, cada porta uma pausa. Quem entra "cumpre a pena" aprendendo a ler.
- **A língua** é feita do dado: pontos, linhas e molduras (`LINGUA.md`). Todo o mundo fala nela. Só os humanos (o jogador e os outros condenados)
  escrevem em português.

### A3. Quem é você
- **Sem nome.** Lembra de duas coisas: de ter sido **lançado** (de cair, não de ter sido carregado) e de uma voz lendo algo comprido, numa língua
  que não entendeu. **Não lembra do crime.** Nunca fala em voz alta.
- Ganha um **dado** logo no começo (o Escrivão o solta pelo poço). O **giz** (todo condenado recebe um) só chega **no meio do capítulo 2**, no
  2º andar da Biblioteca: o Escrivão, de perto pela primeira vez, o **deixa na mureta** e vai; ele não o põe na mão do jogador (o único toque
  dela fica para a pergunta proibida, G4). Decidido pelo Pedro: duas ferramentas novas não chegam juntas (`DESIGN.md` §84, §135).

### A4. O dado: o Boato
- É **o boato sobre você**: a acusação que ninguém confirmou. Por isso te segue para todo lado: ele é *sobre* você.
- Companheiro e ferramenta. Fala em glifos, só por balão, e **pode mentir**: usa a marca CONFIRMADO em frases falsas, e o jogador aprende a
  desconfiar. A primeira mentira é no capítulo 3.
- **Nunca morre.** Queima no fogo e renasce na mão. Só quer uma coisa: **pousar**, ser confirmado.

### A5. Os personagens
| quem | quando aparece | como o jogador o conhece |
|---|---|---|
| **O Escrivão** | de longe no cap. 1 (4 vezes: o Poço, a janela dos Nichos, o escritório da Biblioteca, a Galeria); de perto no meio do cap. 2, quando deixa o giz; no cap. 4, no Arquivo, encara o jogador e pede o dado (o encontro, 16/12); cada vez mais perto no cap. 5, depois da nota; frente a frente no cap. 6; na mureta no cap. 7 | Escreve a giz. Ensina **fazendo**: escreve uma frase e a sala a obedece. Fala em glifos, com o tique VOCÊ ... PERGUNTA. Escreveu a sentença do jogador e **deixou de fora a marca de confirmação**. |
| **A que veio antes** | as folhas dela pelo caminho, em português; a nota, no cap. 5 | Outra condenada. Errou o final. Suas folhas são as dicas: às vezes certas, às vezes não. |
| **O Contador** | cap. 3 (um respiro) e, desde 16/12, uma pequena história em cada capítulo: conta a cidade dos ecos (4), conta os passos dela (5), fala sem número (6), para de contar (7) | Um eco que só fala em números. Ensina a base 6. Humor seco. |
| **O Juiz** | cap. 7 | Sem corpo: só as marcas CONFIRMADO e BOATO acesas na parede do centro. |
| **Os ecos mudos** | cap. 3; os três de Temos Visita voltam na sala do Juiz (cap. 7) | Vultos de pontos de luz que repetem um gesto antigo. |
| **Os ecos** (Pedro, 15/12) | espalhados do cap. 3 em diante: andando, parados, sentados, nos puzzles, nos respiros (a cidade do cap. 4) | Leem o giz e respondem com pontos, gesto ou apontando. Nunca falam do Escrivão. |

Quem eles são de verdade está na parte B (B4 e B5).

### A6. Como começa: o poço (decidido e implementado, `DESIGN.md` §12, §29, §32, §33)
A primeira sala tem um **buraco redondo no teto, com luz lá em cima**, alto demais para alcançar. Não há porta atrás de você: ninguém te trouxe, você
foi **jogado**. Isso liga com o tema (você é um dado lançado) e dá o final de graça: a luz do começo é o destino. (Descartadas: acordar com a porta de
trás trancada; acordar numa cela.)
1. Tela preta, um baque surdo, poeira. A luz entra. Ele acorda **sem nada**.
2. A porta está trancada. Um barulho no poço; ele vai até lá e vê, no alto, o **Escrivão**, que diz `VOCÊ VIVER ?` · `EU DAR DADO` · `VOCÊ LER` e
   solta o dado lá de cima.
3. O dado, pego, fala: `VOCÊ · CONDENADO · BOATO` ("dizem que você está condenado"). (Caído, antes de ser pego, ele só acorda e diz `EU CAIR` ·
   `VOCÊ AJUDAR EU ?`, `DESIGN.md` §33: a "primeira frase" de K1 é a primeira na mão.) O jogador **não entende nada**, mas os símbolos vão para o
   caderno.
- Essas frases são ilegíveis de propósito (`LINGUA.md`). «VOCÊ VIVER ?» se lê no cap. 6, quando se aprende VIDA; relida no fim, a frase do dado
  diz que ele foi acusado e que ninguém nunca confirmou.

### A7. Como a premissa é revelada cedo (palavras-chave)
O jogador não precisa de tudo, só de poucas palavras logo de início. Elas viram **puzzle do começo** (não opcionais): **VOCÊ, EU, ESCREVER, LER,
SENTENÇA**.
1. Os primeiros puzzles ensinam números e ACENDER.
2. No meio do capítulo 2 (o primeiro encontro de perto, no 2º andar da Biblioteca, `DESIGN.md` §84 e §135), **o Escrivão aparece** escrevendo a
   giz no trecho liso do friso: `EU · ESCREVER · SENTENÇA`. O giz não brilha (giz é boato): a frase dele fica fria.
3. Em seguida escreve `VOCÊ · LER · SENTENÇA` com a marca de pergunta e, embaixo, menor, `EU · ESPERAR · VOCÊ`. Deixa o giz na mureta e vai.
4. Quem brilha é a Casa: o friso talhado em volta da galeria, com **os títulos dos autos** das salas já passadas, acende em ordem até onde o
   Escrivão está e fica escuro além dele (`docs/cap2/textos.md` §7, item 1). O jogador pensa: *"(A Casa inteira é uma frase. E eu estou dentro
   dela.)"*
- Pronto: ele sabe que está preso a uma sentença, que ler é o caminho, e que o Escrivão é um aliado estranho. **Sem explicação, só demonstração.**

### A8. Começo, meio e fim
**Começo (cap. 1, Fogo).** O poço, o Vestíbulo, o Escrivão de longe, o caderno dela. O jogador aprende a ler números e ACENDER. O capítulo fecha no
Tribunal: o altar embaixo da lei do IGUAL se abre, o dado entra e volta com o **Peso** (`DESIGN.md` §77); por dentro da pedra, a giz, a primeira
linha da acusação.

**Meio (caps. 2 a 6).** Cada face do dado é um capítulo e um altar (Peso, Eco, Troca, Deslizar, Atravessar), e cada altar mostra uma linha da
acusação. As folhas dela mostram erros e destinos; os ecos ensinam a lei; o Boato mente e diz a verdade. **A virada (fim do cap. 4):** nenhuma
linha da sentença dele tem a marca de confirmação. Ele está condenado por um boato. **A nota (cap. 5):** uma folha dela cai das mãos do Escrivão.

**Fim (cap. 7, o veredito).** Ele chega **pelo alto, sob a mesma luz do poço do começo**. A sala do Juiz: **parede lisa, sem ajuda**. Ele escreve a
última palavra de memória.

### A9. O tom e a economia (decidido)
**Ler sem entender.** O jogador lê e pensa como quem está diante de algo que não compreende: constata o que vê, quase sem explicar, e só de vez em
quando faz uma pergunta a si mesmo (o Pedro pediu menos indagações). O caderno começa pelo **relato de "a que veio antes"** (duas páginas logo
depois do índice: data perdida, "a Casa apagou tudo de novo", "acordei embaixo da luz", "leram algo comprido para mim", "não acredite em tudo o
que eu", e para). Nada explica o jogo: nem o caderno, nem as legendas das salas, nem os pensamentos.

**Economia:** o personagem fala pouco, só nos momentos críticos, em frases curtas e assertivas, sem redundância. O subagente `narrador`
(`.claude/agents/narrador.md`) guarda essas regras.

---

## Parte B. A verdade dos autores (o jogo nunca diz isto)

### B0. A verdade em dez frases
1. A Casa é um **dado** gigante, feito pelos Contáveis para julgar: o acusado é **lançado** dentro dele, anda da face até o centro lendo a própria
   sentença, e no centro o dado **pousa**.
2. Um dia correu um boato: **«ALGUÉM ACENDER CASA»**. Não havia acusado. A lei mandava **lançar** o dado. O Juiz, em vez disso, **perguntou** à
   Casa: «ALGUÉM ACENDER CASA ?». Foi o primeiro erro, e é o erro que todos repetem.
3. A Casa só sabe responder pegando um **VOCÊ**. Trocou ALGUÉM por VOCÊ. Desde então toda sentença é aquela mesma, endereçada a outro.
4. **Regra do ciclo (gramatical):** quem fecha a própria sentença com uma **pergunta** não pousa; a pergunta vai para um VOCÊ novo, e quem perguntou
   fica para escrevê-la: vira o **Escrivão**. O anterior é solto e vira **eco**.
5. Os Escrivães antigos **falsificavam** CONFIRMADO em todas as linhas. Com as linhas "confirmadas", ninguém podia dizer NÃO: **NÃO não atravessa o
   que está confirmado.**
6. **Ela** passou pela Casa duas vezes (Repetiu uma). Na segunda, na parede lisa, **perguntou**. Virou a sexta Escrivã ("UM ZERO", o número que não
   tem glifo).
7. Como Escrivão, a mão dela escreve sozinha. Ela só conseguiu segurar o último traço: na sentença do jogador **não pôs CONFIRMADO**. É a primeira
   sentença da Casa que pode ser negada.
8. O jogador é alguém de fora alcançado por um VOCÊ **sem nome**: a sentença leva só o "você" de uma pessoa. Por isso ele não tem nome nem passado.
9. **O crime existe porque a sentença foi dita** (o crime é a sentença se cumprindo). Ninguém acendeu a Casa antes do boato; depois dele, todo
   condenado acende a Casa para atravessá-la. Os três finais da gramática são verdadeiros, cada um num sentido.
10. Os três finais respondem à **pergunta dela** e a soltam. Só o final secreto, «LANÇAR CASA», responde à **pergunta do Juiz**: faz o que devia ter
    sido feito no começo de tudo, e solta todos.

### B1. Os Contáveis e a Casa
- Os Contáveis falavam com pontos de dado. Para eles dizer era fazer, e uma frase só valia quando o dado a confirmava. Diante de um dado ninguém
  mente; por isso o **acaso** era o único juiz honesto. A lei deles, perdida: **«JULGAR IGUAL LANÇAR»** (julgar é lançar).
- A Casa é o tribunal e o instrumento: um dado do tamanho de um mundo. Os pontos das faces são **furos** (21; o Poço é o do UM). As **gemas** são os
  pontos que caíram para dentro quando o dado virou casa. Um dado sem os pontos não pode ser lançado; com os 21, pode.
- O julgamento: o acusado cai pelo furo, anda da borda ao centro lendo a sentença, e no centro o dado pousa.
- Dentro de um lance, o tempo do corpo não passa: ninguém tem fome nem sede (p11). O sonho da mão fechada que sacode (p13) é a Casa sendo sacudida:
  ela nunca parou de rolar desde a pergunta do Juiz.

### B2. A pergunta de origem e o Juiz (o 1º Escrivão)
- O boato «ALGUÉM ACENDER CASA» não tinha acusado. O Juiz não lançou: **perguntou**. A Casa trocou ALGUÉM por VOCÊ (linha 4 da acusação).
- **O primeiro VOCÊ** (Pedro, 24/12): o homem da manta listrada da história 3, que tocou a pedra fria, sabia que não houve fogo e repetiu a palavra. Vê-se na 4ª história do Contador
  (`docs/cap6/historia4.md`); não se diz em texto.
- **O 2º Escrivão** (Pedro, 26/12): é esse mesmo homem. O manto já estava no banco quando ele chegou, no lugar que o Juiz deixou; de onde veio não se diz. Vê-se na 5ª história do Contador, «Tamanho Único» (`docs/cap6/historia5.md`), com o 3º (altíssimo, de botas), o 4º (uma mulher muito pequena) e o 5º (largo, o Contador).
- Para que valesse, o Juiz escreveu a sentença e **talhou CONFIRMADO** onde ninguém confirmou nada: a primeira mentira de um povo para quem dizer era
  fazer. **O Juiz foi o primeiro Escrivão.**
- Os Contáveis foram chamados um a um como VOCÊ. Quando não sobrou nenhum, o VOCÊ começou a alcançar gente de fora.
- Hoje o Juiz é um eco no centro da Casa que só tem as duas primeiras palavras do seu povo: **CONFIRMADO e BOATO**.

### B3. A regra do ciclo
| Como o condenado fecha a última linha («VOCÊ CONDENADO ▢») | O que acontece |
|---|---|
| CONFIRMADO, NÃO ou DE NOVO | a sentença dele pousa (ou é relançada); ele sai do ciclo |
| uma **pergunta** | não pousa: «VOCÊ CONDENADO ?» vai a um VOCÊ novo; quem perguntou vira o Escrivão; o Escrivão anterior vira eco |
| «LANÇAR CASA» (só com as 21 gemas) | não responde à sentença dele: lança a Casa inteira, como a lei mandava. A pergunta do Juiz é respondida pelo acaso; todo o ciclo pousa |

- Resposta a sentença **falsificada** cumpre a pena de quem respondeu, mas não solta ninguém. Por isso o ciclo durou tanto.
- A resposta do jogador é a primeira a uma sentença **honesta**: solta ela nos três finais da gramática. Mas só a dela. A pergunta do Juiz continua
  aberta; só o «LANÇAR CASA» a fecha.

### B4. As camadas: perder a língua e perder a forma (a escada das formas, ideia do Pedro)
Quem fica na Casa perde a forma junto com a língua, e o que sobra vira **escrita**. **Regra: quanto mais antigo, menos corpo e mais escrita.**

| camada | quem | o que ainda fala | o que ainda tem de corpo |
|---|---|---|---|
| 1 · condenado | o jogador (e ela, antes) | a própria língua e os glifos que aprendeu | humano inteiro (o jogador nunca se vê) |
| 2 · Escrivão | **ela** (6ª) | só glifos; o português vai embora uma letra por vez (a nota) | corpo ainda humano (o manto, as mãos, o andar), mas o rosto já foi: escuro, com dois olhos quadrados acesos, já um glifo. Nos capítulos finais, **só depois da nota**, o manto pode começar a se desfazer em pó de giz, de leve |
| 3 · eco solto | **o Contador** (5º) | só números | uma figura feita de riscos de contagem e pontos de dado, sempre incompleta, que se refaz quando conta |
| 3 · ecos mudos | os Escrivães 2º a 4º | nada: repetem um gesto antigo | vultos de pontos de luz |
| 4 · eco antigo | **o Juiz** (1º) | só as duas marcas | nenhum: só CONFIRMADO e BOATO acesos na parede do centro; a voz dele é a marca que acende |
| 5 · silêncio | (depois do Juiz) | nada | nada. No final secreto, o Juiz chega aqui: se cala |

- A escada é verdade da história, ao lado das camadas da língua. A parte visual detalhada é do cenógrafo (`DIRECAO_DE_ARTE.md`).
- O pó de giz no manto é uma dica forte (força 4 na escada de dicas, E2): **nunca antes da nota.**

### B5. Os seis Escrivães
| nº | quem | o que é hoje |
|---|---|---|
| 1 | o Juiz (Contável) | eco das duas marcas, no centro (cap. 7) |
| 2 a 4 | condenados que perguntaram | ecos mudos, no coro de ecos do cap. 3 |
| 5 | um homem, **o de capuz da p14**, que escrevia a sentença dela | **o Contador** |
| 6 | **ela** | o Escrivão que o jogador vê |

O sexto é o número que a língua não escreve num glifo só (p15: "acho que aqui o seis não existe"). Na base 6 do Contador, ela é UM ZERO.

### B6. Quem é ela
- Uma mulher de fora, sem nome (o VOCÊ não leva nomes).
- **1ª passagem:** caiu, leram para ela "algo comprido" (o Escrivão nº 5), recebeu o dado, aprendeu mal (p3, p4, p6, p15, p17), deixou folhas onde
  as escrevia ("se alguém achar isto"). Tirou a chave do Museu (B10). A sentença dela tinha CONFIRMADO em todas as linhas (falsificado), e ela
  acreditou ("o que está talhado não mente", p4). Na parede lisa escreveu **DE NOVO**. Foi honesto e não adiantou: relançou a mesma sentença falsa.
- **2ª passagem:** "A Casa apagou tudo de novo. Acordei embaixo da luz. Sempre embaixo da luz." O relato é desta volta. Ela já lia melhor e viu os
  próprios erros: "não acredite em tudo o que eu". Deixou o caderno no Poço (até a §183 do `DESIGN.md`, no Vestíbulo) e seguiu sem ele, mas antes
  arrancou algumas folhas em branco e as levou: nelas escreveu as folhas da 2ª passagem (a p30, cap. 3) e, por último, a nota, «na folha seguinte»
  (revisão de continuidade, `DESIGN.md` §220; nenhum texto do jogo muda). Na parede lisa, sem o caderno, diante de linhas
  que não conseguia negar e de um crime de que não se lembrava, **perguntou**. Continuou a frase do relato na folha seguinte enquanto a língua ia
  embora: a **nota** (E5).
- **O erro dela não é nenhum dos finais. É não ter escolhido.** Repetir é escolher lançar de novo; perguntar é pedir que outro escolha.
- **Por que deixou a marca de fora:** protegeu, e precisou. A marca falsa a prendeu; ela não quis prendê-lo do mesmo jeito. E só uma sentença
  honesta pode ser respondida, a única coisa que a solta. O jogo nunca diz qual das duas pesa mais.
- O que faz como Escrivão: escreve a giz (não talha nada), deixa os autos dele em cima das portas, apaga com a manga os CONFIRMADO falsos das
  sentenças antigas, conta os condenados em riscos de cinco. Carrega a chave do Museu e a página que não lê mais.
- **A palavra que escapa (16/12):** a mão ainda lembra uma palavra que a cabeça já não segura. No meio dos glifos, sem querer, escreve
  «cuidado» / «careful» / «cuidado», no idioma de quem lê (cap. 4, no encontro; ela apaga com a manga); no cap. 5, a mesma palavra sem a última
  letra, que ela já não reconhece; no cap. 6, só uma curva que vira ponto; no cap. 7, nada. A folha de letra firme do final secreto fecha o arco
  (`docs/ROTEIRO_CENAS_4-7.md` 0.1).
- **Nunca dizer "era ela"**, em pensamento, legenda ou folha. "A dela tem a marca." (cap. 6) é o mais perto que o jogador chega. O título fica
  "o Escrivão" / "the Scribe" / "el Escribano"; a revelação não usa gramática (a folha cabe no buraco do caderno).

### B7. O dado (o Boato)
- O dado **é o BOATO** da última linha («VOCÊ CONDENADO BOATO»). Quer pousar: ser trocado por uma resposta.
- **O dado do jogador era o dela**: a pergunta dela foi mandada adiante com o boato junto. "Pesa como se me conhecesse" é literal. A p12 é o mesmo
  dado. Invisível até a nota; depois, «EU LEMBRAR ELE» e a reação dele a ela (E4).
- **Mente** porque é boato: todo boato quer ser verdade. Primeira mentira no cap. 3.
- O melhor amigo do jogador quer a condenação dele, porque só assim descansa.

### B8. O que é o jogador
- Alguém de fora, alcançado por um VOCÊ sem nome. As duas lembranças (a queda; uma voz lendo algo comprido) são o nascimento dele na Casa: a voz é
  **ela** lendo a sentença que escrevia para ele.
- Ele nunca fala em voz alta. A acusação registra isso (linha 6). Absolver é a primeira vez que ele diz alguma coisa; «LANÇAR CASA», a primeira vez
  que ele fala como a Casa fala (verbo primeiro: uma ordem).

### B9. O crime
- Ninguém acendeu a Casa antes do boato. Depois dele, todo condenado acende a Casa para atravessá-la. O dado comemora o primeiro fogo com «VOCÊ
  ACENDER CONFIRMADO» (já no jogo): é o boato tentando se confirmar.
- O glifo ACENDER é neutro: pôr fogo e dar luz são a mesma palavra. O crime é, na raiz, um problema de leitura.
- **Cumprir** é verdade: ele acendeu a Casa. **Absolver** é verdade: quando disseram, ninguém tinha acendido. **Repetir** é verdade: a sentença nunca
  foi lançada. **«LANÇAR CASA»** não responde se ele fez: tira a pergunta das mãos de gente e a devolve ao acaso, como a lei mandava.

### B10. A chave do Museu (ela pegou)
- **O que é:** uma chave dos Contáveis, de um tempo em que portas abriam com chave. Na Casa nada mais abre assim: tudo abre com frase. Por isso "não
  abre nada". Ela a pegou do pedestal CHAVE do Museu dos Nomes na 1ª passagem e nunca devolveu. Como Escrivão, a usa no cinto (já está no modelo do
  Escrivão desde o cap. 1).
- **O pedestal fica vazio** o jogo inteiro: não se acha a chave. Ela só volta ao pedestal no final Cumprir.
- **No jogo:** cap. 1, o pedestal vazio com o nome CHAVE (já existe); cap. 2, a folha dela no Museu (F2); cap. 4, o Escrivão de perto com a chave
  à vista; finais, a tabela G2.
- **O Museu no cap. 2 (pedido de história; o puzzle é do `enigmista`):** "o museu pesa as coisas com o nome delas". Com o Peso, cada pedestal vira
  uma balança entre o objeto e o nome talhado: a coisa e o nome pesam igual (dizer é fazer, em peso). O pedestal vazio da CHAVE nunca se equilibra:
  é o único com nome e sem coisa, e pende sempre. O puzzle não depende dele (é a exceção que se vê). A recompensa é a folha dela sobre a chave.
  Planta, para o cap. 4, que um nome sem dono desequilibra tudo.
- **Achado ao registrar (no jogo de hoje):** o Museu tem **dois** pedestais CHAVE: um com uma chave (o mural de encaixe da Sala de Aula ensina o nome
  por ele) e o vazio. Ver "Decisões em aberto", item 1.

### B11. Coisas do capítulo 1 que a verdade explica (sem mudar nada)
- Os furos e ela parada embaixo deles (p8, p7, p18): a luz de fora; ela esperava, sem saber, um lance.
- A pedra que brilha e não serve em porta nenhuma (p10): um ponto do dado. Serve no dado, não na Casa.
- Os dados de pedra (o da Lousa, o do Museu): dados que pousaram, de condenados que cumpriram.
- A Galeria (camas, mesas, "marcas de giz, centenas"): onde viveram os que cumpriram. As tábuas de pedra do Arquivo são as sentenças deles.
- «CONDENADO CRIME ?» na Ala das Pedras: nem a Casa sabe o crime.
- A legenda do Tribunal, "Todas as frases falam de alguém.": ALGUÉM é a palavra do boato original. (No Tribunal duro, `?duro=1`, a legenda é
  "Alguém foi julgado aqui.": o mesmo ALGUÉM, que nunca foi julgado, foi trocado por VOCÊ; `DESIGN.md` §163.2. O Tribunal duro é o padrão desde
  08/12, §182: a legenda antiga só aparece com `?cap2=0`.)
- "Leram algo comprido para mim" e a voz que o jogador lembra: o Escrivão da vez lendo a sentença enquanto a escreve.
- A porta do Poço, "Trancada.": a primeira porta. Nenhuma porta da Casa abre com chave; todas abrem com frases.

### B12. A luz fria: o que sobrou da estrela (**APROVADA pelo Pedro**, 20/12: a verdade, as pistas e gemas e cristal separados)
Ideia do Pedro (20/12): do capítulo 4 em diante, a luz fria das salas (antes um líquen) vira um **líquido que brilha frio**, que escorre e junta,
e que **seca em cristal facetado** nos lugares altos; «o cristal em luz faz até sentido… pode colocar algum tipo de lore… que faz parte da
estrela que caiu». O visual é do `cenografo` (`DIRECAO_DE_ARTE.md` §4.2b). Aqui ficam só a verdade dos autores e onde ela aparece; **o jogo nunca
a diz**. O que cai em cada sala do capítulo 4: `docs/cap4/textos.md` §10.

**A verdade**
1. **É a luz da estrela que caiu** (MUNDO §25, §32). Na Noite das Constelações ela bateu no canto de cima da Casa (o clarão do prólogo, quadro 2)
   e não pôs fogo em nada. A luz dela, que não queima, entrou com a água pelas trincas e foi descendo por dentro da pedra. Nunca parou de descer,
   como a Casa nunca parou de rolar (B1).
2. **É fria porque é do céu.** Na Casa há duas luzes: a que alguém acende (o fogo, quente: o verbo ACENDER, o crime) e a que ninguém acendeu (o
   céu, fria: o disco branco-azulado dos furos, e esta). A estrela brilha e não acende; como as estrelas, se vê e não ilumina o chão. Por isso o
   fogo continua a única luz quente, e por isso ela é a prova muda de B9: a luz daquela noite era fria. É a mesma ambiguidade de ACENDER (pôr
   fogo e dar luz são a mesma palavra): a estrela deu luz à Casa e não pôs fogo. Fica como releitura; **na mecânica, a luz fria nunca acende
   nada** (nenhum braseiro, nenhuma escrita, nenhum soquete), senão o boato viraria verdade ao pé da letra e o Absolver perderia o chão.
3. **Líquido embaixo, cristal em cima.** Escorre com a água e junta onde a água para (as poças, o canal, o rio do abismo); onde pinga do alto e
   seca antes de cair (as abóbadas, as bocas das trincas, a borda dos poços dos furos), endurece em cristal. Opcional, para a arte: seca mais
   depressa onde enxerga o céu, por isso há mais cristal perto dos furos (que nunca ficam sobre puzzle, H2).
4. **Por que só do capítulo 4 em diante:** ela desce. Em cima passou fina demais para brilhar, e a luz dos furos a apagava; no fundo, no templo
   antigo, ela se junta. E é ali que o céu dos furos vai sumindo (a despedida do céu): **o céu que some lá em cima é o céu que caiu aqui embaixo.**
   A «luz que substitui o céu» (`docs/cap4/arte.md`) é céu. Coerência de autor, sem mudar a planta: a estrela bateu do lado noroeste, o único
   canto do mundo sem nada em cima, onde a água entra pela fenda alta da s5.
5. **Quem sabe.**
   - **Os Contáveis** sabiam. Na manhã seguinte acharam a Casa sem fogo nenhum e a luz fria correndo para dentro da pedra (o fim da história 3 do
     Contador). Para eles uma estrela é sempre alguém: trataram a luz como um morto que caiu. Os chamados pela Casa nunca viraram estrela (MUNDO
     §31); uma estrela veio até eles. Os que ficaram, sem céu, fizeram com o cristal um céu embaixo (a constelação C10 da s14).
   - **Ela** não sabe. Lê o mural como incêndio (p39) e não liga a água à estrela. Nenhuma folha dela fala da luz fria.
   - **O Escrivão:** nada. Nenhum gesto com o líquido ou com o cristal (a força 3 do capítulo 4 é só do Arquivo, que fica sem cristal).
   - **O Contador** conta, na história 3 (cap. 5). **O dado** olha o cristal como olha um braseiro, nada mais.

**O nome.** Nenhum na tela. Nos documentos, proposta: **«o sereno»** (o orvalho que cai de noite; caiu numa noite, do céu; «sereno» também é
espanhol; em inglês, «night dew»). Reserva: «a luz caída».

**A palavra.** Nenhuma nova. A estrela não tem palavra no prólogo («fica só no desenho») e continua assim: é o que o povo que aprendeu a escrever
com o céu não soube escrever (MUNDO §17). Se um dia uma história precisar: **ESTRELA = ALGUÉM + LUZ** (um ser, moldura ⊔, como PAI = ALGUÉM +
VELHO; MUNDO §32: uma estrela é sempre alguém), palavra de história, capítulo 5, ensinada pelo desenho da história 3. A graça escondida: o boato
«ALGUÉM ACENDER CASA» começa pela metade da palavra estrela. **Não entra sem o Pedro.**

**Onde o jogador desconfia e onde confirma** (a camada do crime, não a do Escrivão: força 0 na escada E2 em todas as linhas; entram na E3 quando
aprovadas)

| quando | onde | o que se vê | quanto diz |
|---|---|---|---|
| cap. 4, a descida (P) | o poço da cabine | os primeiros fios de luz fria nas trincas, quando a luz muda | nada: ambiente |
| cap. 4, s5 (respiro 1) | Onde a Água Cai | a cachoeira acesa ao lado do feixe do 1º furo, no vapor: as duas luzes frias no mesmo tom. A estrela ainda caindo, em água | coincidência, para quem repara |
| cap. 4, s8 (segredo) | o mural da estrela (D3) | a estrela do mural é a única cor do desenho: uma lasca do cristal encravada na cabeça dela (nunca na Casa, sem raios, sem chama). Ao lado, a p39 lê «incêndio» | a ligação, mostrada e não dita, com o erro dela por cima |
| cap. 4, s14 (respiro 3) | a gruta dos cristais | a C10: os cristais arrumados como estrelas, um «que vaga» fora do lugar (o maior; MUNDO §8) | a ligação, para quem resolve |
| cap. 5, o 2º sino | a história 3 do Contador | o mesmo clarão do prólogo; no último quadro, de manhã, nenhum fogo, e a luz descendo em pontilhado pela parede da Casa até a água, o povo olhando para baixo | a confirmação, para quem ouve |

- Só a s5 está no caminho obrigatório, e como ambiente. **Nenhum pensamento diz «estrela» nem liga as duas luzes.** A s14 não ganha pensamento
  (apontaria que os cristais são estrelas: seria dica da C10).
- Legenda candidata para o último quadro da história 3 (rascunho; a história inteira passa pela leitura às cegas quando for escrita):
  `frio luz ficar abaixo mem` («a luz fria ficou embaixo»). FRIO (2), LUZ (1), FICAR (3), ABAIXO (5), MEMÓRIA (4): uma só talvez desconhecida.
  Nada de «nenhum fogo» em palavra: o desenho mostra pela falta, e a p39 continua o contrapeso (nenhum final empurrado).

**As gemas não são o cristal** (risco alto de confusão; juntar as duas é decisão do Pedro, e a recomendação é não juntar)
- **O risco:** as duas são pedras frias, facetadas, que brilham sozinhas; a p10 («Achei uma pedra que brilha sozinha») fala da gema; e a C10 da
  s14 põe uma gema no meio dos cristais.
- **A verdade separa:** a gema é um ponto do dado (B1), da Casa, de antes da estrela; é contada (21) e serve para lançar. O cristal é o céu que
  caiu, sem conta, e não serve para nada. **O cristal é o que começou a pergunta (o boato); a gema é o que a responde (o lance).** Juntar as duas
  mudaria B1 e G3.
- **As regras** (arte e `enigmista`): a gema é ciano (a de hoje, `gemscene.ts`), lapidada (coroa e pavilhão), pisca, é sozinha, fica num nicho
  de pedra lavrada e se pega; o cristal é verde-cobre, bruto (prismas e cachos), nunca pisca, sempre em grupo, nasce da rocha e nunca se pega.
  Nenhum cristal na cor ou no corte da gema; nenhuma gema dentro de um cacho nem crescendo dele; nenhum cristal num nicho. Na s14, a gema da C10
  aparece num nicho lavrado, longe dos cachos: a única pedra lapidada entre as brutas. Nenhum texto chama o cristal de «pedra que brilha».

**Nos finais:** nada muda (K4: os quatro finais ficam como estão); a luz fria continua no fundo em todos. Guardado, **não recomendado agora**: no
secreto, quando a Casa para no UM, a luz fria do fundo subir pelo furo do UM, como uma estrela que volta (mexeria no G3, já decidido).

---

## Parte C. A acusação em sete linhas

Uma linha por capítulo, na palavra da face; os capítulos contam a **acusação**. É o "algo comprido" que leram para ele, escrito a **giz** pelo
Escrivão (giz é boato). Cada linha termina na sua marca.

| linha | glifos (ids) | o que diz | capítulo | onde o jogador a lê no caminho principal |
|---|---|---|---|---|
| 1 o ato | `voce acender casa boato` | dizem que você acendeu a Casa | 1 · Fogo | altar do Tribunal, fim do cap. 1 |
| 2 a medida | `pena igual crime boato` | dizem que a pena pesa o mesmo que o crime | 2 · Peso | altar do Eco, fim do cap. 2 |
| 3 as testemunhas | `voce acender denovo boato` | dizem que você acendeu de novo | 3 · Eco | altar da Troca, fim do cap. 3 |
| 4 o nome | `trocar alguem voce boato` | dizem: em vez de alguém, você | 4 · Troca | altar do Deslizar, fim do cap. 4 |
| 5 a ordem | `sentenca seguir fogo boato` | dizem: a sentença, então o fogo | 5 · Deslizar | altar do Atravessar, fim do cap. 5 |
| 6 o silêncio | `voce atravessar dizer atravessar boato` | dizem que você não disse não | 6 · Atravessar | o último altar (sem face nova), fim do cap. 6 |
| 7 o veredito | `voce condenado` + **quadro vazio** | você, condenado, ▢ | 7 | a parede lisa |

- Nas sentenças **antigas** (Arquivo, caps. 2 e 4) as mesmas linhas terminam em CONFIRMADO (falsificado). Na dele, em BOATO. A virada é uma comparação
  que o jogador faz.
- Linhas 1 e 2 juntas: o crime é acender a Casa; a pena é igual ao crime; atravessar a Casa É acender a Casa.
- A linha 7 é a frase do dado na sala 1 com o quadro vazio no lugar do BOATO. O dado é a marca que falta (e, no final secreto, ele mesmo entra no
  quadro).
- **Gramática dos finais (`LINGUA.md`):** um verbo no lugar da marca vale para a frase inteira («... NÃO» = a frase riscada; «... DE NOVO» = a frase
  outra vez). «LANÇAR CASA» não vai no quadro: é uma **frase nova**, com verbo primeiro, como as ordens do mundo.
- O último altar do cap. 6 não dá face (as seis já estão no dado): o dado entra e volta igual, e o caminho até o centro se abre. É o primeiro altar
  que não muda nada no dado, de propósito: o dado está inteiro como ferramenta; só falta ele ficar inteiro como Casa (as gemas).

**O que cada capítulo conta da sua parte:**
- **1, o ato:** ele acende o capítulo inteiro e, no fim, lê que é disso que o acusam.
- **2, a medida:** a Balança e o Peso; o Museu que pesa nomes; no 2º andar da Biblioteca, as tábuas antigas com CONFIRMADO.
- **3, as testemunhas:** ecos que repetem; o dado testemunha e mente; o Contador conta quantos vieram antes.
- **4, o nome:** a pergunta de origem talhada; a troca de ALGUÉM por VOCÊ; o Arquivo das sentenças; a virada.
- **5, a ordem:** os autos do resto do caminho já escritos; a nota (cedo); depois dela, o Escrivão que acompanha.
- **6, o silêncio:** a sentença dela, que NÃO não atravessa; o Contador fala; a mesa dela; «VOCÊ ESCOLHER ?».

---

## Parte D. Os nomes das salas

### D1. Como funciona
Cada sala tem **dois nomes**, e os dois são dela:
- **(a) o apelido em português** (os nomes atuais), de quando era condenada. Na tela, o cartão do nome passa a vir **na letra dela** (a sépia do
  caderno). A primeira coisa escrita que ele lê no jogo, «Embaixo da Luz» (o Poço), é dela: minutos depois o relato diz «Acordei embaixo da luz».
- **(b) o título dos autos, em glifos**, a giz, no alto da **entrada** de cada sala: escrito por ela já como Escrivão, para o processo **dele**. Uma
  palavra só. Os respiros não têm título (são as pausas).

As duas listas são a mesma pessoa antes e depois de perder o português. Quando batem, ela tinha entendido; quando não, o título corrige o que ela leu
errado. **Por que a giz:** giz é boato (`PUZZLES_PROPOSTAS.md` §6, item 2). Os autos dele são boato, como as linhas dele. Talhar seria confirmar; ela
não talha nada.

### D2. Como se revela (sem explicar)
1. Cap. 1: glifos a giz no alto das entradas, avistados; quase nada se lê.
2. Alguns se leem cedo e discordam do nome: em cima d'"A Lei Pequena" está só **UM**.
3. No mapa do caderno, o título já visto aparece pequeno embaixo do nome dela. Sem legenda.
4. Cap. 2: ele vê o Escrivão, ao longe, escrevendo um título em cima de uma porta à frente. É a primeira vez que vê os autos sendo feitos.
5. Cap. 5: os títulos das salas que ele ainda não alcançou já estão escritos lá embaixo. "Já está escrito."
6. Depois da nota, o caderno ganha as **duas colunas lado a lado** (a folha "Autos", F5). Ninguém diz que são da mesma pessoa.

### D3. As 24 salas do capítulo 1
**lê** = já se lê no cap. 1; **depois** = palavra de capítulo posterior, de propósito: fica avistada e se lê mais tarde. Títulos não travam nada.
(Revisão do enigmista, 29/11: FOGO, LUZ e CAIR passaram para "depois" porque nenhum achado do cap. 1 os ensina; VOCÊ só se ensina em fala, pelo
Escrivão no Poço e pela pergunta do dado na Cisterna. Decidido pelo Pedro: VOCÊ ganha um achado, a laje das pegadas no Museu dos Nomes da
Biblioteca, `DESIGN.md` §113.)

| nº | apelido dela (pt) = chave | na tela (12/12) | título | id | bate? | por quê | lê? |
|---|---|---|---|---|---|---|---|
| 1 | O Poço | **«Embaixo da Luz»** | VOCÊ | `voce` | | o réu; no aro do furo do teto | lê (fala) |
| 2 | O Vestíbulo | **«Na Fila»** | LER | `ler` | não | a 1ª sala em que a escrita muda e é preciso ler de novo; a última ordem do Escrivão («VOCÊ LER»). Era LIVRO, quando o caderno ficava aqui (até a §183 do `DESIGN.md`; 10/12) | lê (fala; figura na Biblioteca) |
| 3 | A Lousa | **«Acho Que Entendi»** | CONTAR | `contar` | não | a contagem, a mania dela | depois (2) |
| 4 | O Fio de Fogo | **«Contra Mim»** | FOGO | `fogo` | não | ela nomeou de onde olhava; os autos, o corpo do delito (FAZER entregaria o segredo) | depois (ainda sem achado no cap. 1) |
| 5 | Os Nichos e a Cisterna | **«Onde Dá para Respirar»** | (pausa) | | | respiro | |
| 6 | A Casa Escreve | **«Tique-Taque»** | ORDEM | `ordem` | quase | ela viu a lousa andar sozinha, em laço; os autos, a ordem | lê |
| 7 | A Chama Curta | **«Atrás das Grades»** | TEMPO | `tempo` | não | ela nomeou a grade da entrada; os autos, o que a abre | lê |
| 8 | O Que a Casa Confirma | **«As Gêmeas»** | BOATO | `boato` | não | ela nomeou a sala em duas; os autos registram o boato | lê |
| 9 | Os Banhos Secos | manter | (pausa) | | | respiro | |
| 10 | O Pano | **«Gosto de Poeira»** | PEDRA | `pedra` | não | ela nomeou o que está por cima; os autos, o que está por baixo | depois (2) |
| 11 | A Biblioteca | **«Livros que Não Sei Ler»** | SENTENÇA | `sentenca` | não | ela nem lia os livros; os autos dizem o que eram: o arquivo das sentenças | lê |
| 12 | A Balança | **«Pesar»** | PENA | `pena` | quase | o instrumento × o que se pesa; ecoa a p1 | depois (2) |
| 13 | A Ponte de Madeira | **«Lembrei de Cair»** | CAIR | `cair` | **sim** | a ponte cai; o condenado caiu | depois (só em fala; sem achado no cap. 1) |
| 14 | A Ponte de Frases | **«Não Olhe para Baixo»** | VERDADE | `verdade` | não | ela nomeou a ponte; os autos, o que a sustenta | lê |
| 15 | A Galeria dos Condenados | **«Aqui Morou Gente»** | (pausa) | | | respiro | |
| 16 | A Sombra | **«Quem Está Aí?»** | LUZ | `luz` | não | a sombra × o que a faz | depois (ainda sem achado no cap. 1) |
| 17 | O Escuro | **«A Toca»** | VER | `ver` | **não** | no escuro é que se vê a cal | lê (fala) |
| 18 | A Lei Pequena | **manter (é o erro dela)** | UM | `n1` | **não** | ela leu "pequena"; os autos dizem UM. Paga a p6 e a p17 | lê |
| 19 | A Escadaria | **«Janelas de Mentira»** | (pausa) | | | respiro | |
| 20 | O Fogo que Corre | **«Jardim de Pedra»** | SEGUIR | `seguir` | não | sequência: a palavra do Deslizar, plantada | depois (5) |
| 21 | O Claustro do Vento | **«Quase Lá Fora»** | ECO | `eco` | não | o vento leva o fogo como o boato leva a palavra | depois (3) |
| 22 | A Antecâmara Fria | manter | (pausa) | | | respiro | |
| 23 | A Memória da Casa | **«Trevo sem Sorte»** | MEMÓRIA | `memoria` | não | ela nomeou os caminhos; os autos, o que a Casa guarda (antes «sim»: o nome ensinava a sala dura) | depois (3) |
| 24 | O Tribunal dos Rumores | **na tela em pt: "O Tribunal dos Boatos"** (decidido; a chave e o en/es ficam) | JULGAR | `julgar` | não | "boato" é a palavra dela em todas as folhas | lê (frase) |

**Os nomes na tela (06/12, pedido do Pedro; `DESIGN.md` §164):** os apelidos que ensinavam a mecânica ou a solução ficaram mais abstratos na tela
(o lugar, o que se vê de entrada); a coluna «apelido dela» continua sendo a CHAVE da sala no código.
**Os nomes na voz dela (12/12, aprovados pelo Pedro; `docs/NOMES_SALAS.md`, `DESIGN.md` §186):** na tela, os nomes passaram a ser o que ela
escreveria no diário (um apelido, uma impressão do corpo, uma piada contra o medo, um pedaço de uma folha), nos três idiomas (`src/story/roomnames.ts`);
as chaves não mudaram. Ficaram Os Banhos Secos, A Lei Pequena, A Antecâmara Fria e O Tribunal dos Boatos (cap. 1), O Móbile e O Ensaio (cap. 2).
Com eles, no capítulo 1 bate Lembrei de Cair (CAIR) e quase batem Tique-Taque (ORDEM) e Pesar (PENA); Livros que Não Sei Ler (SENTENÇA) deixou de
bater (ela nem lia; os autos dizem o que eram) e Acho Que Entendi (CONTAR) deixou de ser «quase». No capítulo 2 bate O Ensaio (ANTES), quase bate
A Estreia (AGORA), e Dezesseis Casas (PEDRA) deixou de bater; os outros, não. Os nomes do capítulo 3 estão na lista e na planta (`docs/cap3/planta.md`).

Índice do capítulo 1: VOCÊ · LER · CONTAR · FOGO · ORDEM · TEMPO · BOATO · PEDRA · SENTENÇA · PENA · CAIR · VERDADE · LUZ · VER · UM · SEGUIR · ECO ·
MEMÓRIA · JULGAR. Os capítulos 2 a 6 seguem a mesma regra (uma palavra por sala de puzzle, os respiros sem título); as listas se fazem quando as salas
existirem.

**Os autos dos capítulos 2 e 3 (completos na revisão de 15/12, `DESIGN.md` §220; `src/story/autos.ts`).** Capítulo 2: ABAIXO (A Placa) · COISA (Os
Quatro Pratos) · ACIMA (O Contrapeso) · PEDRA (A Lousa de Pedra: a única repetição dos autos, aceita, com O Pano; é aqui que a palavra passa a se ler)
· FAZER · ACENDER · VOLTAR · POÇO · CRIME · NOME · MENOS · MAIS · DIZER · ESCREVER · ANTES · AGORA. Capítulo 3: MEDO (Vertigem) · QUEM (Temos Visita) ·
SILÊNCIO (Sem Resposta) · DIA (Domingo) · LONGE (Do Lado de Lá) · FRIO (Arrepio) · SEMPRE (Ninguém em Casa) · PONTE (Pela Metade) · NOITE (Pendurada) ·
VELHO (Cinzas) · ESPERANÇA (No Fundo) · NINGUÉM (Sozinha) · ÁGUA (Encharcada) · LEI (Todos Contra Mim); os respiros e a descida sem título. Todos força
0; de fora ficaram NÓS (sobre os ecos mudos, os Escrivães 2 a 4) e ESQUECER (sobre a letra que ela não lembra de ter escrito), que subiriam a pista.
Os do capítulo 3 ficam nas salas e no mapa do caderno, fora do friso da Biblioteca (que continua com os capítulos 1 e 2).

**Os autos do capítulo 4 (as salas 1 a 4; narrador, 20/12; `docs/cap4/textos.md` §9).** PRENDER (Emparedada) · NOVO (Desculpe o Transtorno) ·
QUEBRAR (Dominó) · OS CONTÁVEIS (Torcicolo) · MUNDO (Cobertura, s6; 21/12, `textos.md` §12) · CHÃO (Tropeço, s7) · SOM (Capacete, s8; 21/12, `textos.md` §13). Mesmo critério, todos força 0, fora do friso; os das salas 9 a 17 entram com as salas (os respiros
s5, s10 e s14 sem título).

**Os autos do capítulo 5 (narrador, 23/12; `docs/cap5/textos.md` §2).** IR (s1) · TRILHO (s2) · SENTIR (s3) · FORTE (s5) · FICAR (s6) · ESPERAR (s8) · ALGUÉM (s12) · VIR (s13) ·
POUSAR (s14); s4 e s10 sem título. Vieram com as salas: OUVIR (s7) · BOM (s9) · AMIGO (s11) · ESPELHO (s15) · PORQUE (s16; `textos.md` §§9, 12, 14 e 17). No segredo de volta do capítulo (O Fogo que Corre, a gema 4), a Casa talha uma lei em volta do SEGUIR a giz
que ela tinha deixado (`textos.md` §18; força 0). E dois do capítulo 6, já à vista da beira: PEQUENO (o portão) e DENTRO (a boca da
parede sul).

---

## Parte E. O Escrivão ao longo do jogo

### E1. O princípio
- **Desorientação justa:** a p14 ("o de capuz escreve de costas") e a folha do giz do cap. 2 ("o de capuz me deu um giz") fazem o jogador crer num
  ser só, antigo. É o mesmo manto com outra pessoa dentro.
- Toda dica antes da nota tem outra explicação. A nota é a prova, e não depende de gramática: **a folha cabe no buraco do caderno e completa a frase
  do relato.**
- O **tique** do Escrivão: começa por VOCÊ e termina em pergunta (já no jogo). Muda de sentido depois do cap. 4 e da nota.
- **Depois da nota, o jogo trabalha em cima dela** (pedido do Pedro): ela deixa de sumir, o dado a reconhece, o caderno dá as duas listas, o jogador
  pode escrever para ela, e o cap. 6 mostra a sentença dela e a mesa dela.
- **Nenhuma fala dela empurra um final** (nem NÃO, nem CONFIRMADO, nem DE NOVO, nem LANÇAR). «VOCÊ ESCOLHER ?» é o limite.

### E2. A escada de dicas e a regra de adivinhar cedo (vale para TODOS os subagentes)
Força de uma pista sobre quem é o Escrivão:

| força | o que é | exemplo |
|---|---|---|
| 0 | nada, ou desorienta (faz crer num Escrivão só, antigo) | o escritório da Biblioteca; a folha do giz |
| 1 | um detalhe que só ganha sentido relido depois da nota; sozinho, não aponta para ninguém | o 5º risco fresco na Galeria; os riscos de cinco no eco |
| 2 | um hábito ou gesto dela repetido pelo Escrivão, com outra explicação fácil | (nenhuma prevista) |
| 3 | um objeto ou fato dela junto do Escrivão, com outra explicação possível | a chave no cinto, de perto; as tábuas que terminam em pergunta; o dado olhando muito tempo |
| 4 | algo que só se explica se ela for o Escrivão | o manto virando pó de giz; o dado dizendo que a conhece |
| 5 | a prova | a nota |

**A regra (pedido do Pedro):** nenhuma pista sobre a identidade do Escrivão antes da nota pode ser mais forte do que esta escada prevê. **Caps. 1 a
3: só as pistas da tabela E3** (força 1 no máximo). **Cap. 4: força 3 no máximo.** Força 4 nunca antes da nota; a nota é a única 5. Vale para texto,
arte, som, animação e puzzle: toda pista nova entra na tabela E3, com a força, antes de ir para o jogo. Se nos testes adivinharem, sai primeiro a
folha da chave do Museu (cap. 2); a chave no cinto fica.

**A soma (revisão de continuidade, 15/12, `DESIGN.md` §220).** Os **riscos de cinco** são a única **força 2 acumulada** antes da nota, aceita: o
Escrivão contando em riscos de cinco (o 5º risco fresco na Galeria, cap. 1; a parede que repete os riscos dele na Varanda, cap. 3) e as contagens
dela (o banco do Ensaio, que para antes do 5º; os riscos ao lado da vela no Fio Pesado; «Conto tudo», p18, p23) somam «um hábito dela repetido pelo
Escrivão». Fica porque contar em riscos de cinco é coisa de todo preso (a explicação fácil). **Restrição:** nenhum risco de cinco (nem contagem a giz)
perto do Escrivão no capítulo 4; o teto dele é gasto pela cena do Arquivo (força 3). Com as seis pistas de força 1 dos caps. 1 a 3 (Galeria, a s15 do
cap. 2, p26, Varanda, p30, p33), o capítulo 4 não soma nenhuma força 1 nova perto dele. Se nos testes adivinharem, a primeira a sair é a da Varanda
(a parede repete outro traço dele, um glifo dos autos).

### E3. A linha do tempo
| cap. (sala aprox.) | onde | o que se vê | fala (glifos) | força |
|---|---|---|---|---|
| 1 (1) | O Poço (existe) | na mureta, de baixo; solta o dado. Pensamento, depois das três falas: «Era comigo.» (força 0; `docs/PENSAMENTOS_CAP1-3.md`) | `voce viver perg` · `eu dar dado` · `voce ler` | 0 |
| 1 (5) | janela dos Nichos (existe) | anda na galeria do outro lado; vira o capuz um instante. Pensamento, antes de o capuz virar: «O de lá de cima.» (só o reconhece; força 0) | | 0 |
| 1 (11) | escritório da Biblioteca (existe) | escreve de costas, como a p14; a lamparina apaga. Pensamento, quando a lamparina apaga: «Sabia que eu vinha.» (força 0; desorienta junto com a p14) | | 0 (desorienta) |
| 1 (15) | Galeria (existe) | de pé, debruçado no banco do fundo, escreve; some; deixa uma marca de giz fresca: o 5º risco de um grupo de cinco. Pensamento, quando ele some: «Não gosta que cheguem perto.» (fala dele, não do banco nem do risco; força 0, não sobe a cena) | | 1 |
| 2 (9) | 2º andar da Biblioteca | **de perto**; escreve a premissa e dá o giz | `eu escrever sentenca` · `voce ler sentenca perg` · `eu esperar voce` | 0 (promessa de reencontro) |
| 2 (15) | um salão de pesos, do alto (A Balança que Fala, na borda alta) | escreve um título a giz (ESCREVER) em cima de uma porta à frente e vai; a legenda da sala, ao mesmo tempo, é «Iguais por fora.» (dos cestos; relida depois da nota, do manto; conferida com a máquina nova da s15, as cordas cruzadas, em 06/12: continua 1, DESIGN.md §166.2). Pensamento, quando ele termina o título e vai: «Sempre um passo na frente.» (fala do caminho, não do que ele escreve; força 0, não sobe a cena) | | 1 |
| 2 (16) | O Fio Pesado, segredo perto da entrada (longe da borda do Escrivão, que é da s15) | a folha p26, «Digo o meu nome em voz alta quando acordo, para não perder. / Sei que começava com»: sozinha, o VOCÊ sem nome, como o jogador; relida depois da nota («Perco uma letra por»), o português indo embora. Nada dela junto do Escrivão (no jogo, 05/12) | | 1 |
| 3 (5) | a galeria longa de eco (A Varanda) | do outro lado, escrevendo; o Eco repete o último traço: riscos de cinco. Pensamento do jogador: «Ele de novo.» (só o reconhece de antes; força 0, não sobe a cena) | | 1 |
| 3 (7) | Arrepio, a folha p30 (não é o Escrivão; está aqui pela regra de toda pista nova) | «Achei a minha letra numa parede. Não lembro de ter escrito.»: relida depois da nota, a letra dela que ela não lembra de ter escrito, e o Escrivão que escreve a giz nas paredes; antes, a explicação fácil é a 1ª passagem dela («de novo», o relato). A legenda da sala, «Corrente de ar.», desfaz o arrepio a seco | | 1 |
| 3 (14) | um poço de eco | só a voz: o eco de uma fala dele chega antes dele (`voce ler perg`), e ele passa lá em cima. Pensamento, quando ele some no portal (só se o jogador olhou para a ponte): «Não esperou.» (força 0; não fala da voz, para não encostar na p33) | | 0 |
| 3 (14) | Sempre Embaixo da Luz, a folha p33 (não é o Escrivão; está aqui pela regra de toda pista nova) | «Uma voz repetiu uma coisa que eu disse. Eu estava sozinha quando disse. Era só um bom dia.»: sozinha, o eco do poço; o «bom dia» a separa da fala dele que acabou de ecoar ali (sem ele, seria força 2). Relida depois da nota, a voz que repete a dela pode ser a dela. O pensamento «Nem parou.», quando ele some, saiu na revisão de 15/12 (§220); desde 19/12 o lugar dele é de «Não esperou.» (a linha de cima), que não fala de voz nem de som, de propósito | | 1 |
| 4 (10) | a cidade (não é o Escrivão; o Contador, pela decisão de 16/12) | o Contador conta os moradores; um eco é chamado e ele recomeça; conta a si mesmo e fecha a conta. Nada dela | (cabeça) `n5 n5` · `n1 n0 n0` | 0 |
| 4 (12) | o Arquivo na rocha: **o encontro** (16/12; `docs/ROTEIRO_CENAS_4-7.md` C4.6) | de perto, de lado, **apaga com a manga** o CONFIRMADO das tábuas antigas; senta e **encara** o jogador; a chave à vista; o dado olha muito tempo e fica quieto. «Ouvir»: ela estende a mão e pede o dado. **Entregou:** segura o dado, olha uma face lisa, o põe no degrau (não na mão dele), vai à frente pelo caminho. **Não entregou:** baixa a mão, some entre os nichos. Nas duas, escapa «cuidado» no idioma do jogador, e ela apaga. Pensamentos de reação, força 0 («O que será que ele quer?», «A mesma mão que soltou o dado, lá no poço.», «Essa eu li. Ou achei que li.») | `voce dar dado perg` · (entregou) `eu escrever antes` · `eu esperar voce depois` + «cuidado» · (não) `eu esperar` + «cuidado» | **3** (o teto; nenhuma outra pista perto dela no capítulo) |
| 5 (4) | A Beira (não é o Escrivão; está aqui pela regra de toda pista nova) | os sete títulos a giz já escritos nas bocas do abismo (`docs/cap5/textos.md` §2). Três deles, de cima para baixo: ESPERAR · ALGUÉM · VIR. VIR só se lê na s11; relidos depois da nota, ao lado da p32 («alguém vem me buscar») | | 1 |
| 5 (6) | a laje sobre o lago que espelha | antes da nota, na mesma cena: com a folha na mão (3), ele a vira de cabeça para baixo e a desvira, sem conseguir ler (2). Solta-a olhando para o jogador: **a nota** escorrega até ele. Ele espera a leitura; no balão, a marca PERGUNTA fica por último, sozinha. Ao sair, o primeiro pó de giz cai na água. A cena inteira: `docs/cap5/textos.md` §7 | `voce ler perg` | **5** |
| 5 (8) | numa porta | espera; não some quando ele chega perto. O dado: `eu lembrar ele`. Ela vai; o Contador conta os passos dela pela parede (para em `n2 n2`, nunca em `n1 n0`) | | depois da nota |
| 5 (10) | respiro | primeira conversa a giz (F5); «Eu conheço essa voz.»; a mão escreve «cuidad» e ela não reconhece | | depois da nota |
| 5 (11) | uma sala de puzzle | o eco dela com um dado na mão; «Ele estava lá.» | | depois da nota |
| 5 (13) | um tobogã de pedra | vai na frente pelo caminho principal; ele segue. Não é dica de puzzle: ela só desce. O Contador atrás dela: escorregar não tem passo (`n0`) | | depois da nota |
| 6 (4) | a sentença dela | ela não está; está a tábua dela | | |
| 6 (8) | o Contador; ela ao fundo | `eu escrivao mem` · `n1 n2 n3 n4 n5` (no cinco, toca o próprio peito) · `n1 n0` (aponta para ela, ao fundo); a 2ª e última conversa a giz; a mão dela faz uma curva que vira ponto | | confirmação |
| 6 (14) | o limiar liso | frente a frente; escreve e sai do caminho | `voce escolher perg` | |
| 7 (1) | a boca de cima | na mureta, olhando para baixo, como na abertura; não escreve. O Contador, no alto da descida, para de contar e apaga a própria cabeça | | espelho |
| 7 (3) | a parede lisa | na mureta logo acima da parede: a mão no giz (PERGUNTA), o giz que cai (LANÇAR) | | os finais |

### E4. O dado reage a ela (ideia do Pedro)
- **Antes da nota:** só reações pequenas que pareçam curiosidade. O dado vivo já olha para o que interessa (braseiros, portas); para o Escrivão olha do
  mesmo jeito, nada mais (força 1). No cap. 4, no Arquivo, um olhar mais longo e um silêncio quando ela vai (força 3); se o jogador o entrega
  (o encontro, 16/12), na mão dela ele olha para o rosto dela e fica quieto: não pula para ela, não se esconde, não muda de cara (no máximo
  curioso). Nunca fala dela.
- **Depois da nota:** no cap. 5 (s8), uma vez só, `eu lembrar ele` («EU LEMBRAR ELE»). Mais à frente, **sempre que o Escrivão aparece de perto**, uma
  reação animada: o olhar fixo nela, recuar um pouco na mão, ficar quieto (sem balão, sem cochilo, sem vaguear o olhar) enquanto ela estiver perto.
- **[TRAD]** ELE é ele/ela no glifo; não se traduz e não tem gênero.

### E5. A cena da nota (capítulo 5, sala ~6 de 16)
**Onde:** pedra polida "quase espelho". O Escrivão numa laje alta; o jogador numa rampa lisa embaixo. A nota **desliza** até ele: a face do capítulo
fazendo a cena. Vem logo depois de ele ver os autos já escritos (a sentença veio antes do fogo); a nota mostra outra ordem: primeiro condenada,
depois Escrivão. Cedo no capítulo, para que sobrem ~10 salas do cap. 5 e as 15 do cap. 6 trabalhando em cima.

1. Ele larga alguma coisa. Um papel escorrega e para perto do jogador. "Pegar a folha" (o de sempre).
2. O caderno abre sozinho (`diary.newPage`) e a folha entra no **buraco logo depois do relato**, vazio desde o cap. 1. A frase que parava em "não
   acredite em tudo o que eu" continua.
3. Ele lê e fecha o caderno. O Escrivão ainda está lá. Escreve `voce ler perg`. Vai embora.
4. Dois pensamentos.

(23/12, detalhe do narrador, `docs/cap5/textos.md` §7: o caderno abre no relato e **vira a página** até o buraco; no último parágrafo falta **uma letra só**, o «t» de «letra» /
«letter» / «letra»; a porta da sala fica fechada até ele sair, para ninguém seguir sem a nota.)

**A nota** (sépia; o último parágrafo desbota e falta letra, efeito de desenho). Cabe nos três idiomas (13 linhas de 16):

| pt | en | es |
|---|---|---|
| escrevi. | wrote. | escribí. |
| Na parede lisa não lembrei a palavra. Pus o risquinho com os dois pontos em cima. | At the smooth wall I forgot the word. I drew the little line with two dots on top. | En la pared lisa olvidé la palabra. Puse la rayita con dos puntos arriba. |
| A Casa aceitou. A mão escreve sozinha. Perco uma letra por | The House took it. My hand writes alone. I lose a letter a | La Casa la aceptó. La mano escribe sola. Pierdo una letra por |

- **[TRAD]** "escrevi. / wrote. / escribí." costura o relato: "não acredite em tudo o que eu / everything I / todo lo que yo". Se o relato mudar, a
  nota muda.
- "o risquinho com os dois pontos em cima" é a PERGUNTA descrita como ela descreve glifos (p3). **[TRAD]** "risquinho / little line / rayita" igual
  à p3; em pt e es "dois pontos" também é ":", o contexto resolve.

**Os pensamentos:**
| pt | en | es |
|---|---|---|
| A letra dela. | Her handwriting. | La letra de ella. |
| Estava com ele. | He had it. | La tenía él. |

**[TRAD]** Em espanhol, nunca "Su letra" (ambíguo). "Estava com ele / He had it / La tenía él" é de propósito; fora isso, evitar pronome para o
Escrivão depois da nota.

---

## Parte F. Os capítulos

### F0. O orçamento (decidido: capítulos 1 a 6 com 15 a 20 salas, o 7 com 3)
| cap. | face | salas | respiros | folhas dela | gemas | furos | Escrivão | momentos de história no caminho principal |
|---|---|---|---|---|---|---|---|---|
| 1 | Fogo | 24 (feito) | 5 + Biblioteca | 18 | 3 | 6 | 4 (de longe) | (novos) a linha 1 no altar; os títulos a giz |
| 2 | Peso | 18 | 2 + a volta à Biblioteca | 9 | 3 | 4 | 2 | o giz e a premissa (s9); o Arquivo alto (s10); a linha 2 (s18) |
| 3 | Eco | 17 | 3 | 7 | 3 | 5 | 2 | a galeria de eco (s5); o Contador (s10); a mentira do dado (s12); a linha 3 (s17) |
| 4 | Troca | 17 | 3 | 6 | 4 | 6 | 1 (de perto: o Arquivo e o encontro) | a pedra de origem (s9); a cidade e o Contador (s10); o Arquivo e o encontro (s12); a virada (s17) |
| 5 | Deslizar | 16 | 2 | 4 + a nota | 4 | 0 | 4 (cada vez mais perto) | os autos já escritos (s4); **a nota (s6)**; ela espera e o Contador conta os passos dela (s8); a conversa a giz (s10); ela vai na frente (s13); a linha 5 (s16) |
| 6 | Atravessar | 15 | 3 | 2 | 4 | 0 | 2 | a sentença dela (s4); o Contador e a 2ª conversa (s8); «VOCÊ ESCOLHER ?» (s14); a linha 6 (s15) |
| 7 | veredito | 3 | 0 | 0 | | | 2 | a descida (o Contador para de contar; ela na mureta); o Juiz; a parede |
| | | **~110** | | **46 + relato + nota** | **21** | **21** | | |

- **Ritmo de cada capítulo:** começo (3 a 4 salas que ensinam a face nova, sem história), um respiro com uma folha dela, o meio (o encontro do
  capítulo), mais um respiro, o fim (a sala mais difícil e o altar com a linha). Pelo menos três momentos de história no caminho obrigatório por
  capítulo; nenhum deles trava um puzzle.
- **As folhas dela rareiam** conforme se desce (18, 9, 7, 6, 4, 2): ela escrevia menos, e a mão humana some da arte junto. A maior parte fica em
  segredos; no caminho principal, uma ou duas por capítulo.
- **Capítulo 7 curto (3 salas).** O fim é uma leitura e uma escrita, não um puzzle; a arte pede "nada construído". A tensão está em chegar lá já
  sabendo tudo.

### F1. Capítulo 1 · Fogo · «VOCÊ ACENDER CASA BOATO» (o ato) · 24 salas
Fica como está (`CLAUDE.md`, `PUZZLES.md`). Acréscimos só de história: a linha 1 no altar do Tribunal e os títulos a giz (D3). Nenhum texto das 18
folhas muda.

### F2. Capítulo 2 · Peso · «PENA IGUAL CRIME BOATO» (a medida da pena) · 18 salas
- **Tema:** o que pesa o mesmo. A pena é igual ao crime. O nome e a coisa pesam igual.
- **s1 a s3:** só Peso (`DESIGN.md` §84). Títulos com IGUAL e PENA. Sem história.
- **s4, respiro 1:** folha dela, no caminho (rascunho):

  | pt | en | es |
  |---|---|---|
  | Carrego o dado no bolso do peito. Pesa mais quando eu durmo. | I carry the die in my breast pocket. It weighs more when I sleep. | Llevo el dado en el bolsillo del pecho. Pesa más cuando duermo. |
- **s5 a s8:** Fogo e Peso juntos.
- **s9, a volta à Biblioteca** (o centro do mundo; elevador de contrapeso ao 2º andar): o Escrivão **de perto**, `eu escrever sentenca`, `voce ler
  sentenca perg`; as portas já vistas acendem; dá o giz; `eu esperar voce`. É a premissa (A7). No térreo, opcional, o **Museu que pesa nomes**
  (B10), com a folha da chave de recompensa.
- **s10, o Arquivo alto** (2º andar): tábuas de pedra com a linha 1 terminando em **CONFIRMADO**. (O puzzle, refeito em 06/12: doze tábuas de
  madeira com frases em BOATO nas bacias da balança, de peso e de fogo, e a lisa «CRIME IGUAL DOIS GRANDE CONFIRMADO»; força 0, fora da tabela E3:
  não falam de quem escreve; `DESIGN.md` §167.2.) Pensamento (só se ele viu a linha 1 no Tribunal):

  | pt | en | es |
  |---|---|---|
  | A mesma frase. Aqui, outra marca. | The same sentence. A different mark here. | La misma frase. Aquí, otra marca. |
- **s11, respiro 2:** de cima, o salão de pesos das próximas salas; uma das portas lá embaixo ainda não tem título (é a que ele verá ser escrita em
  s15). A folha do caminho (p24, força 0) erra de leve: ela acha que no prato da balança vai "o que a gente fez" e não sabe o que vai no outro;
  o mural de PENA, ao lado, mostra o vulto com a pedra (PENA) num prato e o CRIME no outro. O caderno não corrige; a parede, sim.
- **s12 a s17:** Fogo, Peso e giz. Em s15, o Escrivão escreve, do alto, o título de uma porta à frente. Na s17 (O Ensaio, a antessala do salão), a
  contagem a giz no banco do fundo é **dela**, da 1ª passagem: esperou ali contando, e a contagem para antes do quinto risco. Nada diz; força 0
  (velha, sem risco fresco; o fresco é o do Escrivão na Galeria). O título dos autos é ANTES, não DE NOVO (a palavra dela na parede lisa, B6).
- **s18, o altar do Eco:** a linha 2, a giz. PENA se ensina neste capítulo (mural com a Balança grande).
  Na balança da sala (A Balança Grande; autos AGORA, par com o ANTES da s17), o CRIME é um cesto fechado cujo peso só se sabe por um boato que só o giz
  lê, «CRIME IGUAL QUATRO GRANDE BOATO», e o boato é **verdade**: o B9 em miniatura (o crime existe porque foi dito). Ele iguala a pena ao crime
  com as mãos (a porta: CONFIRMADO) e logo lê a mesma frase com BOATO no altar; o «Que crime?» vem daí: sabe quanto pesa, não o que é. Os boatos da
  parede, dois falsos, seguram o equilíbrio (nenhum final empurrado). Narrador, 06/12 (`docs/cap2/textos.md`, s18).
- **Folhas (9):** 2 no caminho; 7 em segredos. Entre elas:

  | | pt | en | es |
  |---|---|---|---|
  | o giz (desorienta; p25, s13, A Lousa de Giz) | O de capuz me deu um giz. Escrevi o meu nome na parede. / No outro dia, só o nome tinha sumido. | The hooded one gave me chalk. I wrote my name on the wall. / The next day, only the name was gone. | El de capucha me dio una tiza. Escribí mi nombre en la pared. / Al otro día, solo el nombre ya no estaba. |
  | a chave (recompensa do Museu) | O museu pesa as coisas com o nome delas. Deu igual em todas. / Menos na chave. A chave está comigo. | The museum weighs things against their names. All came out equal. / Except the key. The key is with me. | El museo pesa las cosas con su nombre. Dio igual en todas. / Menos la llave. La llave la tengo yo. |
- **Gemas 3, furos 4** (a face 4).

### F3. Capítulo 3 · Eco · «VOCÊ ACENDER DE NOVO BOATO» (as testemunhas) · 17 salas
- **Tema:** o boato é eco. Quem "viu" só repete.
- **s1 a s4:** o Eco: o dado posto num lugar e recolhido deixa ali um eco que continua fazendo o que ele fazia (segura o peso, mantém o fogo),
  enquanto o dado vai para outro lugar; um eco por vez (decidido pelo Pedro, 30/11; `DESIGN.md` §7c). Os primeiros ecos:
  os **ecos mudos** (os Escrivães 2 a 4), vultos de pontos de luz que repetem um gesto antigo.
- **s5, respiro 1, a galeria longa de eco:** o Escrivão do outro lado, escrevendo; o Eco faz a parede repetir o último traço dele: riscos de cinco.
- **s6 a s9:** puzzles. Folha no caminho, **p30** (2ª passagem dela; s7 «Arrepio», no chão logo depois da entrada; narrador, 13/12, `DESIGN.md` §203):

  | pt | en | es |
  |---|---|---|
  | Achei a minha letra numa parede. / Não lembro de ter escrito. Me deu um arrepio. / Diz: não acenda o | I found my handwriting on a wall. / I don't remember writing it. It gave me a chill. / It says: don't light the | Encontré mi letra en una pared. / No recuerdo haberlo escrito. Me dio un escalofrío. / Dice: no enciendas el |

  É dela que vem o nome da sala (o arrepio; os nomes das três línguas batem: Arrepio, A Chill, Escalofrío). **A verdade de autor:** a letra é da 1ª
  passagem dela, escrita a giz (o de capuz lhe deu um no cap. 2), e a Casa apagou a lembrança («A Casa apagou tudo de novo», o relato). Ela se avisou
  («não acenda o») e acendeu de novo: rima com a linha do capítulo, VOCÊ ACENDER DE NOVO; o jogo nunca diz. **O erro ao alcance do jogador** (não
  dela): lida em Arrepio, onde um eco escreve na parede pela 1ª vez, parece que um eco escreveu a letra dela; mas os ecos só escrevem pontos (B4) e
  letra de gente só gente escreve. **Força 1** (E3): sozinha aponta para ela já ter passado por ali (o relato diz «de novo»), não para o Escrivão.
  Medida: 10 / 10 / 11 linhas.
- **s10, respiro 2, o Contador:** um eco que só fala em números, humor seco; a figura de riscos de contagem e pontos de dado, sempre incompleta, que
  se refaz quando conta (B4). Conta os passos do jogador, conta os erros, ensina a base 6 contando as marcas de giz. Quando o jogador entra, ele conta
  até o número dele: `n1 n0 n0 n0` («UM ZERO ZERO ZERO», 216, seis vezes seis vezes seis: um dado de dados) e fica contente com a conta redonda.
  Ninguém diz que é o número de condenados.
- **s11 a s13:** em s12, **a primeira mentira do dado:** o Eco repete o que aconteceu ali antes: a silhueta de uma condenada antiga, de caderno na
  mão, acendendo um braseiro. O dado: `eu ver voce acender conf`. Não foi ele. A p12 vira engano aqui. Pensamento:

  | pt | en | es |
  |---|---|---|
  | Ele não estava lá. | It wasn't there. | Él no estaba ahí. |

  **[TRAD]** "it" para o dado; em espanhol, «Él» (sem o pronome, «No estaba ahí» se lia «eu não estava lá»; revisão de 15/12).
  No jogo (narrador, 14/12; `DESIGN.md` §212): a porta da s12 diz «EU VER», sem marca (a Casa vê e não confirma); o dado copia e põe o
  CONFIRMADO. **Verdade de autor:** o dado estava lá, na mão dela (o dado de pontos do eco); a mentira é o VOCÊ, e «Ele não estava lá.» é a leitura
  errada do jogador (paga-se depois da nota). No corredor 12→13, a pergunta do dado é sobre **MENTIR** (o verbo, com os achados dos caps. 1 e 2),
  não sobre o conceito MENTIRA, que ainda não tem achado. **Na s13 não entra** (narrador, 14/12, `DESIGN.md` §213: na sala do eco que mente, a
  palavra avisaria que alguém mente, e isso é metade do puzzle); **fica para a s17**: no altar, «CONFIRMADO» ao lado de «VERDADE» e «BOATO» ao
  lado de «MENTIRA», o par que se deduz pela moldura ⊓.
- **s14, respiro 3, um poço de eco:** a voz do Escrivão chega antes dele (`voce ler perg` em eco), e ele passa lá em cima.
- **s15 a s16:** puzzles. Segredo: o eco de um Contável **antes da pergunta**, lançando um dado num pocinho, com o glifo LANÇAR na borda (1ª
  aparição de LANÇAR, por demonstração; G4).
- **s17, o altar da Troca:** a linha 3. **Os textos (narrador, 14/12; `DESIGN.md` §217):** legenda «Todos sentados. Menos eu.» (o de pé num
  tribunal); no aceite, quando as sete se viram e apontam, «Agora me olham.» (o avesso do «Nem me olham.» da s2); ao ler a linha 3, **«Nem lembro da
  primeira vez.»** (a afirmação que responde ao «Que crime?» da linha 2; a leitura dele erra: ninguém acendeu a Casa antes do boato, B9, e a
  «primeira vez» foi o capítulo 1, à vista); no caderno, a face 4: «Agora são quatro. / Outra pedra, outro símbolo.». A frase da porta, «TODOS VER
  VOCÊ ACENDER BRASEIRO ▢», fica sem marca, como o «EU VER» da s12 (a Casa não confirma testemunho; o BOATO vem no altar). Força 0 (nada do Escrivão).

  | pt | en | es |
  |---|---|---|
  | Todos sentados. Menos eu. | Everyone seated. Except me. | Todos sentados. Menos yo. |
  | Agora me olham. | Now they look at me. | Ahora me miran. |
  | Nem lembro da primeira vez. | I don't even remember the first time. | Ni me acuerdo de la primera vez. |
  | Agora são quatro. / Outra pedra, outro símbolo. | Now there are four. / Another stone, another symbol. | Ahora son cuatro. / Otra piedra, otro símbolo. |
- **Folhas (7):** 2 no caminho; 5 em segredos. Uma delas:

  | pt | en | es |
  |---|---|---|
  | Uma voz repetiu uma coisa que eu disse. Eu estava sozinha quando disse. | A voice repeated something I said. I was alone when I said it. | Una voz repitió algo que dije. Estaba sola cuando lo dije. |

  A 1ª em segredo, **p28** (s2 «Temos Visita», embaixo do banco do fundo; narrador, 13/12; força 0, não fala do Escrivão). É dela que vem o nome
  da sala. Erro plantado de leve: ela acha que os ecos «vieram ver»; eles não olham para ninguém (o pensamento do jogador ali: «Nem me olham.»).
  São três sentados, os Escrivães 2 a 4 (B5): a sala mantém três.

  | pt | en | es |
  |---|---|---|
  | Temos visita. / São três, nos bancos. Feitos de pontinhos de luz. / Dei bom dia. Não sei se era dia. / Acho que vieram ver. | We have company. / Three of them, on the benches. Made of little dots of light. / I said good morning. Don't know if it was. / I think they came to watch. | Tenemos visita. / Son tres, en los bancos. Hechos de puntitos de luz. / Dije buenos días. No sé si era de día. / Creo que vinieron a ver. |

  A 2ª em segredo, **p29** (s4 «Domingo», dentro do quinto sino, o rachado, caído no canto; narrador, 13/12; força 0, não fala do Escrivão). É
  dela que vem o nome da sala: sino, lá fora, era domingo. Ela conta (os quatro da viga e o caído). Sem calendário, escolhe o dia: responde ao
  relato («Não sei mais que dia é») e à p28 («Não sei se era dia»). Verdade de autor, que o jogo nunca diz: ela escolhe o dia e não escolhe a
  sentença (B6). Nada do puzzle (nem a nota devolvida, nem o sino preso, nem a partitura). Medida: 8 / 9 / 10 linhas.

  | pt | en | es |
  |---|---|---|
  | Cinco sinos. Um caiu e rachou. / Lá fora, sino era domingo. / Decidi que hoje é domingo. | Five bells. One fell and cracked. / Out there, bells meant Sunday. / I decided today is Sunday. | Cinco campanas. Una se cayó y se rajó. / Allá afuera, las campanas eran domingo. / Decidí que hoy es domingo. |

  **Os textos das salas 6 a 8 e da ponte (narrador, 13/12; `DESIGN.md` §203):** legendas «Agora o lado de lá sou eu.» (s6), «Corrente de ar.»
  (s7), «Vizinhança tranquila.» (s8); pensamentos «Agora a luz está perto. O chão, não.» (no meio da ponte sobre o poço; responde ao da s1),
  «Uma resposta.» (s7, a 1ª vez que o eco responde: a s3 era «Sem Resposta») e «Nem sei onde eu moro.» (s8, diante da janela da casa: sem
  passado, B8).
  A 3ª em segredo, **p31** (s11 «Pendurada», no fundo da fresta entre os nichos A e B, que só se alcança com a cabine pendurada ali; narrador,
  13/12, `DESIGN.md` §208; força 0, não fala do Escrivão nem do Contador, que na 2ª passagem dela ainda não existia). É dela que vem o nome da sala.
  Erro plantado de leve: as luzes do fundo da fenda não são cidade nenhuma. «Procurei a minha rua» responde ao «Nem sei onde eu moro.» da s8. O fio
  das folhas do capítulo: visitas (p28), o domingo (p29), a própria letra (p30), a própria rua (p31); o lá fora indo embora. Medida: 12 / 12 / 11.

  | pt | en | es |
  |---|---|---|
  | Fiquei pendurada no escuro, nem sei quanto tempo. / As luzes lá de baixo pareciam uma cidade de noite. / Procurei a minha rua. | I was left dangling in the dark. I don't know how long. / The lights down below looked like a city at night. / I looked for my street. | Me quedé colgada en la oscuridad, no sé cuánto tiempo. / Las luces de allá abajo parecían una ciudad de noche. / Busqué mi calle. |

  A 4ª em segredo, **p32** (s13 «No Fundo», no vão embaixo da laje caída do canto noroeste, o abrigo dela com o toco de vela; narrador, 14/12,
  `DESIGN.md` §213; força 0, não fala do Escrivão). É dela que vem o nome da sala: «no fundo», o chão da fenda e o do peito (Deep Down, En el
  Fondo). O fio: a dona de casa arruma um canto e ainda espera alguém de fora. Verdade de autor, que o jogo nunca diz: alguém vem, e é quem lê
  (a resposta do jogador a solta, B3). Nada do puzzle. Medida: 12 / 13 / 13. Na mesma sala: legenda «Lá em cima, as luzes.» (o avesso da s11) e o
  pensamento na 1ª resposta de um eco, «Pelo menos alguém responde.» (o fio de «Sem Resposta» e «Uma resposta.»; a ironia, um deles mente, só depois).

  | pt | en | es |
  |---|---|---|
  | Arrumei um canto embaixo da pedra caída. / Deixo a vela acesa para não acordar no escuro. / No fundo, ainda acho que alguém vem me buscar. | I made myself a corner under the fallen stone. / I leave the candle lit so I don't wake in the dark. / Deep down, I still think someone's coming for me. | Me armé un rincón debajo de la piedra caída. / Dejo la vela encendida para no despertar a oscuras. / En el fondo, todavía creo que alguien vendrá a buscarme. |

  A 2ª folha **no caminho**, **p33** (s14 «Sempre Embaixo da Luz», em cima do banco, de frente para a luz; narrador, 14/12, `DESIGN.md` §214;
  **força 1**, na tabela E3). As duas primeiras linhas são as da bíblia (acima); a 3ª diz o que ela disse, um bom dia, para a folha não colar na
  fala que o jogador acabou de ouvir no poço (`voce ler perg`): sem ela, «uma coisa que eu disse» ao lado da voz do Escrivão viraria «ele repete as
  palavras dela» (força 2). A explicação fácil é o eco do poço; relida depois da nota, a voz que repete a dela pode ser a dela. O «Dei bom dia» da
  p28 volta, devolvido e só repetido. É dela que vem o nome da s15, «Sozinha». Medida: 10 / 9 / 8.

  | pt | en | es |
  |---|---|---|
  | Uma voz repetiu uma coisa que eu disse. / Eu estava sozinha quando disse. / Era só um bom dia. | A voice repeated something I said. / I was alone when I said it. / All I said was good morning. | Una voz repitió algo que dije. / Estaba sola cuando lo dije. / Era solo un buenos días. |

  A 5ª em segredo, **p34** (s16 «Encharcada», no nicho alto e seco da gruta do segredo do LANÇAR, G4; narrador, 14/12, `DESIGN.md` §215; força 0).
  Ela conta o que viu sem a palavra (LANÇAR se aprende pela demonstração). É dela que vem o nome da sala («Saí encharcada»). A forma da p29 («Lá
  fora, sino era domingo»). **Erro plantado, de leve:** ela lê um poço dos desejos; é o eco de um julgamento da lei de antes da pergunta (julgar era
  lançar), que se repete. Verdade de autor, que o jogo nunca diz: o pedido dela, sair, é o que o lance faz (LANÇAR CASA). A folha não empurra o final
  (nada do dado dela, nada de lançar nada). Medida: 12 / 13 / 13.

  | pt | en | es |
  |---|---|---|
  | Um deles joga um dado num pocinho. Olha. Joga outra vez. / Lá fora, moeda no poço era pedido. / Fui ver de perto. Saí encharcada. | One of them throws a die into a little well. Looks. Throws again. / Out there, a coin in a well was a wish. / I went to look closer. Came out soaked. | Uno de ellos tira un dado a un pocito. Mira. Vuelve a tirar. / Allá afuera, una moneda en el pozo era un deseo. / Fui a mirar de cerca. Salí empapada. |

  **Os textos das salas 14 a 16 (narrador, 14/12; `DESIGN.md` §214 a §216):** legendas «Tudo acaba aqui embaixo.» (s14: a água, a luz, os pedaços
  da ponte e ele), «Saíram todos.» (s15: o fio da casa do capítulo, conversa com o nome; era «Ninguém em casa.», o nome da s8 na tela, trocada na revisão de
  15/12) e «Úmido até os ossos.» (s16: o clima no corpo, como o
  nome); pensamentos «Nem parou.» (s14; saiu na revisão de 15/12, §220: o «Nem…» já tinha aparecido demais no capítulo; desde 19/12, no mesmo
  ponto, «Não esperou.», a reação pedida pela regra de 16/12: E3 e `docs/PENSAMENTOS_CAP1-3.md`) e «Desta vez, a luz
  veio.» (s15, quando a porta sobe, depois de aceito: o fio da luz, «Luz, lá no fim. Longe demais.» e «Agora a luz está perto. O chão, não.»).
  **Os textos das salas 9 a 11 (narrador, 13/12; `DESIGN.md` §208):** legendas «Nem cá, nem lá.» (s9), «Deixaram a luz acesa.» (s10), «Lá
  embaixo, umas luzes.» (s11); pensamentos «Acaba no meio. Como as frases dela.» (s9, na ponta do pilar, diante do vão), «Parece contente de me
  ver.» (s10, quando o Contador acaba de dizer o número dele: a leitura errada do jogador, ele fica contente com a conta) e «O estômago ficou lá em
  cima.» (s11, a 1ª descida da cabine com ele dentro). Nenhum pensamento no passo-chave de um puzzle (o eco no ar, a cabine pendurada): seria dica.
  **Os textos das salas 1 a 5 (narrador, 13/12; `DESIGN.md` §196):** legendas «O vento vem de baixo.», «Uma sala de espera.», «Silêncio de
  tribunal.», «Sinos sem igreja.», «Vista para o escuro.»; pensamentos «Luz, lá no fim. Longe demais.» (s1) e «Ficou uma cópia.» (s1, quando nasce o 1º eco, com o tutorial guiado; `DESIGN.md` §219), «Nem me olham.» (s2, perto dos
  bancos), «Calado, como eu.» (s3, a 1ª testemunha que a luz mostra: mudas como ele, B8), «Ele de novo.» (s5, com o Escrivão já riscando do outro
  lado; força 0, não muda a força 1 da cena) e «Daria para ficar aqui.» (s5, no banco da frente, diante do vão: os que ficaram, B4; o jogo nunca diz).
- **Gemas 3, furos 5.**

### F4. Capítulo 4 · Troca · «TROCAR ALGUÉM VOCÊ BOATO» (o nome) · A VIRADA · 17 salas
- **Tema:** de quem é a sentença. Ninguém aqui tem nome.
- **s1 a s4:** a Troca (trocar duas palavras de uma frase talhada, ou o estado de duas coisas).
- **s5, respiro 1:** folha no caminho:

  | pt | en | es |
  |---|---|---|
  | Troquei duas palavras de lugar e a frase não era mais a mesma. / Ninguém aqui tem nome. Nem eu. | I swapped two words and the sentence wasn't the same anymore. / No one here has a name. Not even me. | Cambié dos palabras de lugar y la frase ya no era la misma. / Aquí nadie tiene nombre. Ni yo. |

  (A 1ª linha foi refeita em 21/12: «a frase mudou de dono» era a ideia da s6, logo depois; `docs/cap4/textos.md` §11. No jogo, só com `?cap4=1`. A sala se
  chama, na tela, «Corda Bamba», e tem o achado de MEDO: a palavra no marco da ponte e o dado que a diz no meio da coluna.)
- **s6 a s8:** puzzles.
- **s9, a pedra de origem:** numa ruína isolada na rocha, a pedra mais velha da Casa: `alguem acender casa perg`. A Troca deixa pôr VOCÊ no lugar de
  ALGUÉM: a frase vira a dele. Segredo atrás dela: a lei perdida, `julgar igual lancar conf` («JULGAR IGUAL LANÇAR CONFIRMADO»), a 2ª aparição de
  LANÇAR, e a folha dela que a descreve (G4).
- **s10, respiro 2: a cidade dos que ficaram** (a ideia do Pedro, «um respiro pode ser uma pequena cidade de ecos»): ecos de Contáveis repetindo o
  dia a dia, a mesa de lance vazia embaixo de um furo, o achado de ELE e o lema `dizer igual fazer` no muro da praça (eco: FAZER já foi ensinado no
  cap. 2, s9; K2). **O Contador conta os moradores** (decisão do Pedro, 16/12):
  nunca fecha a conta, porque um eco é chamado e some; até que conta a si mesmo (`n5 n5` → `n1 n0 n0`). Quem são os moradores (os Contáveis
  chamados que cumpriram e ficaram) é **proposta para o Pedro** (D1). Roteiro: `docs/ROTEIRO_CENAS_4-7.md` C4.5.
- **s11 a s13:** em s12, **o Arquivo na rocha:** centenas de tábuas «... VOCÊ CONDENADO CONFIRMADO» (os que cumpriram), algumas com DE NOVO, umas
  poucas que terminam em **pergunta**. O Escrivão está lá apagando com a manga os CONFIRMADO das linhas antigas. A chave no cinto. O dado olha muito
  tempo (força 3, o teto do capítulo).
  **O encontro (decisão do Pedro, 16/12; roteiro C4.6), no mesmo lugar, para a força 3 ficar numa cena só:** ela para, senta ao pé da parede de
  nichos e encara o jogador; perto, a ação «Ouvir»; ela estende a mão e pede o dado (`voce dar dado perg`: o avesso do `eu dar dado` do Poço). Ele
  escolhe entregar ou não. **Entregando**, ela segura o dado, gira, encosta o dedo numa face ainda lisa, diz `eu escrever antes`, põe o dado no
  degrau (nunca na mão dele: o único toque dela é o da pergunta proibida, G4), diz `eu esperar voce depois` e vai à frente pelo caminho. **Não
  entregando**, baixa a mão, diz só `eu esperar` e some entre os nichos. Nas duas, a mão escreve «cuidado» no idioma do jogador, e ela apaga com a
  manga. Nada do caminho principal depende da escolha.
- **s14, respiro 3.**
- **s15 a s16:** puzzles.
- **s17, o altar do Deslizar:** a linha 4. Com as quatro linhas juntas, a virada. Pensamentos:

  | pt | en | es |
  |---|---|---|
  | Nenhuma linha minha tem a marca. | None of my lines has the mark. | Ninguna de mis líneas tiene la marca. |
  | Só dizem. | They only say it. | Solo lo dicen. |
- **Folhas (6):** 2 no caminho; 4 em segredos. Os textos de p35 a p40 estão no roteiro (C4.2 a C4.7).
- **Gemas 4, furos 6.** **Os seis furos parecem muito fundos** (decisão do Pedro, 16/12): tubos bem mais longos que os do cap. 3, um disco de céu
  pequeno e frio, luz fina que não ilumina a sala, cada um mais fundo que o anterior no caminho. É a despedida do céu: depois deles, só a luz do
  Poço vista do fundo, no cap. 7. Direção para a planta e o cenógrafo: roteiro, 0.7.

### F5. Capítulo 5 · Deslizar · «SENTENÇA SEGUIR FOGO BOATO» (a ordem) · A NOTA · 16 salas
- **Tema:** o que vem antes. A palavra veio antes do ato. E ela veio antes do Escrivão.
- **s1 a s3:** o Deslizar (trilhos, a ordem: A dispara B).
- **s4, respiro 1, os autos já escritos:** de cima do abismo polido se veem, lá embaixo, as entradas das salas do resto do capítulo e do 6, com os
  títulos a giz **já escritos**. Pensamento:

  | pt | en | es |
  |---|---|---|
  | Já está escrito. | Already written. | Ya está escrito. |
- **s5:** puzzle.
- **s6, A NOTA** (E5).
- **Depois da nota (s7 a s16), o que muda:**
  - **O Escrivão para de sumir.** Em s8 ela espera numa porta e deixa ele chegar perto. Em s13 vai na frente por um tobogã de pedra, pelo caminho
    principal (nunca mostra solução). Ela é vista mais vezes neste trecho do que no jogo inteiro até aqui. O manto pode começar a soltar pó de giz,
    de leve (B4). **Mas não vira companheira** (Pedro, 16/12): aparece em lugares fixos (s6, s8, s10, s13; no cap. 6, s8 e s14; no cap. 7, s1 e
    s3) e some entre eles; não segue o jogador. Nem no altar do NÃO (s16): a presença dela ali leria como empurrão para o Absolver.
  - **O Contador atrás dela** (Pedro, 16/12): na s8, desenhado na parede, conta os passos dela até onde a parede acaba (num número qualquer, nunca
    `n1 n0`, o número dela no cap. 6); na s13, ela escorrega pelo tobogã, e escorregar não tem passo: a cabeça dele cai para `n0`, e ele desce a
    calha atrás dela.
  - **O dado a reconhece** (E4): em s8, `eu lembrar ele`, uma vez só; dali em diante, a reação animada sempre que ela está perto.
  - **O caderno ganha as duas colunas:** uma folha "Autos" nova, sem título explicativo, com os nomes dela em sépia à esquerda e os títulos em glifo
    à direita, das salas já visitadas. Reler o jogo vira coisa que se faz.
  - **A conversa a giz (opcional; pede motor; cortável):** em s10 (respiro 2) e no cap. 6, perto dela, o jogador pode escrever na parede e ela
    responde a giz, lacônica. Poucas frases reconhecidas:

    | ele escreve | ela responde |
    |---|---|
    | `voce escrivao perg` | `voce ler` (desvia) |
    | `voce lembrar perg` | `eu esquecer` |
    | `voce condenado perg` (a pergunta dela) | apaga com a manga, sem escrever nada |
    | `eu ajudar voce` | nada; fica um pouco mais |
    | qualquer coisa que não seja glifo (letras, desenho) | olha muito tempo; encosta a mão no giz; não lê |

    A última é a inversão do jogo inteiro: agora é ela quem lê sem entender. **Nenhuma resposta empurra um final.** No fim da conversa da s10, a mão
    dela escreve «cuidad» / «carefu» / «cuidad» (a palavra do cap. 4 sem a última letra) e ela não a reconhece; na 2ª conversa (cap. 6, s8), só
    uma curva que vira ponto (B6, «A palavra que escapa»).
  - **A folha do capuz** (segredo, só depois da nota; antes seria fantasma, depois é presságio):

    | pt | en | es |
    |---|---|---|
    | Na pedra lisa vi alguém de capuz atrás de mim. / Virei. Era só eu. | In the smooth stone I saw someone hooded behind me. / I turned. It was only me. | En la piedra lisa vi a alguien con capucha detrás de mí. / Me di vuelta. Era solo yo. |
  - **O que o jogador relê:** «VOCÊ VIVER ?» do poço (VIDA se ensina no cap. 6: a primeira frase dela para ele vira "você está vivo?"), a marca de
    contagem na Galeria, a chave, "Leram algo comprido para mim", a p14.
- **s11 a s15:** puzzles.
- **s16, o altar do Atravessar:** a linha 5. O dado volta com NÃO.
- **Folhas (4 + a nota):** a nota (caminho), a do capuz (segredo), mais duas. (São quatro e a nota: p41 a p44; textos no roteiro, C5.2 a C5.11.)
- **Gemas 4, furos 0.**

### F6. Capítulo 6 · Atravessar · «VOCÊ NÃO DIZER NÃO BOATO» (o silêncio) · 15 salas
- **Tema:** o que nunca foi dito. NÃO. E o que NÃO não alcança.
- **s1 a s3:** o Atravessar (negar o efeito de outra face, passar pelo que é intangível).
- **s4, a sentença dela:** numa câmara lisa, uma tábua sozinha, a mais nova das que terminam em pergunta. As linhas dela com CONFIRMADO, intactas: ela
  apaga as dos outros e não consegue apagar as dela. O jogador tenta atravessar uma linha com o NÃO: nada. NÃO não atravessa o que está confirmado.
  Sem explicar, o jogo mostra por que o Absolver dele funciona e o dela não funcionaria. Pensamento:

  | pt | en | es |
  |---|---|---|
  | A dela tem a marca. | Hers has the mark. | La de ella tiene la marca. |
- **s5, respiro 1:** VIDA no caminho (a palavra; o puzzle é do `enigmista`). Com ela, «VOCÊ VIVER ?» se lê.
- **s6 a s7:** puzzles.
- **s8, respiro 2, o Contador uma última vez:** `eu escrivao mem` («EU ESCRIVÃO MEMÓRIA»: "fui Escrivão; não sou mais"), a única vez que a CABEÇA dele é palavra e não número (nas histórias da cidade ele já conta com palavras)
  que ele diz no jogo (a cabeça dele vira glifo: todo glifo cabe na grade 3 × 3 dos pontos). Depois conta nos dedos, UM a CINCO, toca o próprio
  peito no cinco, e aponta para o fundo: `n1 n0`. Lá está ela, sentada, escrevendo. Ali fica a 2ª e última conversa a giz.
- **s9 a s12:** puzzles. Segredo em s11: **a mesa dela** (onde ela escreve agora, perto do centro): folhas em que tentou escrever "escrevi" muitas
  vezes, cada uma mais quebrada, as últimas já virando glifo. Sem texto novo: é o desenho da palavra da nota se desfazendo (arte). **[TRAD]** a
  palavra desenhada segue o idioma do jogo: "escrevi", "wrote", "escribí".
- **s13, respiro 3:** última folha dela (caminho):

  | pt | en | es |
  |---|---|---|
  | Aqui não tem desenho, nem marca, nem ninguém. / Se eu chegar ao fim, vou saber a palavra? | There are no drawings here, no marks, no one. / If I reach the end, will I know the word? | Aquí no hay dibujos, ni marcas, ni nadie. / Si llego al final, ¿sabré la palabra? |
- **s14, o limiar liso:** ela frente a frente, na altura dele: `voce escolher perg`. Sai do caminho.
- **s15, o último altar:** sem face nova; a linha 6. O caminho para o centro se abre.
- **Folhas (2):** as duas no caminho.
- **Gemas 4.**

### F7. Capítulo 7 · O veredito · 3 salas
- **A descida:** ele chega por cima, sob a luz. No alto, na mureta, ela olhando para baixo: a primeira imagem do jogo ao contrário. Ele agora lê.
  **O Contador para de contar** (Pedro, 16/12): no alto da descida, conta os primeiros passos do jogador, como no cap. 3; onde a Casa começa a se
  desfazer em frase, para e apaga a própria cabeça com a mão de cinco riscos. Fica, sem número. A Casa que vira frase (D7): prenúncio nos estratos
  do cap. 6, a transformação aqui.
- **O Juiz:** um eco sem corpo, só as duas marcas acesas na parede do centro (B4). As sete linhas passam diante dele, uma a uma: o "algo comprido"
  da lembrança dele, legível. O Juiz não talha frase nenhuma (D8, 16/12). Na sala, os três mudos de Temos Visita, os Escrivães 2 a 4 (D6, 16/12).
- **A parede lisa:** sem ajuda. CONFIRMADO, NÃO ou DE NOVO no quadro; ou «LANÇAR CASA» embaixo. O Juiz responde com o que tem: CONFIRMADO
  (Cumprir), BOATO (Absolver), silêncio (Repetir). No secreto, ele se cala para sempre.

---

## Parte G. Os finais

### G1. Três finais da gramática e um secreto
Os três finais nascem da gramática, não de um menu: o jogador escreve a última palavra no quadro da linha 7. Um quarto, **secreto**, é uma frase nova
embaixo. **Todos os finais são verdadeiros.** O secreto é o mais completo (o Pedro aceita: muitos jogos fazem assim), mas não é "o certo": não diz se
o jogador fez, custa achar tudo, e os três da gramática continuam completos sem ele.

### G2. O que cada final significa
| | O jogador | O Boato | Ela | A Casa | A chave |
|---|---|---|---|---|---|
| **Cumprir** (CONFIRMADO) | fica e cumpre: a pena é igual ao crime (linha 2); guarda o fogo da Casa | **pousa**: a face vira CONFIRMADO, ele fecha os olhos e vira pedra, como os dados de pedra da Lousa e do Museu | solta; senta, larga o giz. Os dois ficam juntos, e agora ele lê o que ela escreve | para de rolar para ele; ninguém mais cai **por esta sentença** | ela a devolve ao pedestal do Museu: cada coisa com o seu nome |
| **Absolver** (NÃO) | sai pelo poço, livre | vira um dado comum: perde o rosto e a voz | o que a Casa fez dela se desfaz com a Casa; o manto cai vazio. Fica a nota, no caderno | é atravessada (riscada) e se desfaz | cai do manto vazio; ele a leva para fora. Não abre nada lá também |
| **Repetir** (DE NOVO) | cai pelo poço outra vez, sabendo ler | volta com ele, ainda boato | solta de escrever; é ela quem lança o dado na mureta, agora um lance de verdade. «VOCÊ VIVER ?» se lê | é lançada pela primeira vez **para ele** | no cinto dela, na mureta, como na abertura; agora ele repara |
| **LANÇAR CASA** (secreto) | nunca é julgado: nem confirmado, nem absolvido. Cai pelo poço com a boca vazia e acorda embaixo da luz | sai sozinho da mão e entra no quadro vazio da linha 7: o dado preenche a frase com ele mesmo. Pousa com a Casa, sem marca nenhuma. Não cai dado pelo poço | lá em cima, o giz dela cai e quebra: ela para de escrever. Com a Casa pousada, o que a sentença tirou volta: ela escreve português de novo. Não está na mureta | pousa pela primeira vez desde o Juiz, com o UM para cima. Os ecos (o Juiz, o Contador, os mudos) se calam. Os títulos a giz desbotam | no chão do Poço, ao lado de uma folha nova dela, de letra firme |

- Cada final da gramática dá uma coisa e tira outra: Cumprir é sacrifício e paz; Absolver é liberdade e perda; Repetir é fidelidade à dúvida e
  recomeço. Nenhum é o "ruim". O secreto é o **maior**, porque corrige a raiz em vez de responder à folha.
- **Por que Cumprir não para a Casa toda:** a pergunta do Juiz continua aberta. Para ele, nada mais cai; mas a Casa ainda é uma pergunta. Ninguém no
  jogo diz isso; está aqui para o final secreto ter razão de existir.

### G3. O final secreto «LANÇAR CASA» (absorve o antigo epílogo das 21 gemas)

> **26/12, A CENA MUDOU (ideia do Pedro, aprovada por ele; `docs/cap7/secreto.md` manda sobre o que está aqui embaixo):** o jogador **arremessa** o dado das gemas; com ele no ar, tudo gira; ele pára no **UM**, trinca e quebra, e a Casa com ele:
> as paredes caem para fora, em cruz, e amanhece. **Já não há queda no Poço.** No chão, o manto dobrado, a chave, a folha (a mesma) e pegadas; no alto da encosta, a pessoa que escreveu as folhas, livre, espera por ele. É o único final em que os
> dois saem. O UM para cima, o SEIS embaixo e nunca mostrado, e as 21 gemas continuam iguais.

> **26/12 (Pedro: quatro símbolos eram passo demais):** na parede escreve-se só **LANÇAR** (IR, DADO). O nome do final, entre os autores, fica; escrever LANÇAR CASA continua a valer.
- **O que pede:** as **21 gemas** (o dado do fundo do caderno inteiro) **e** a palavra **LANÇAR** (achada nos segredos; G4). CASA o jogador já sabe:
  está no caminho principal. E a ideia, que ninguém **diz**: a Casa é um dado e pode ser lançada. Que ela é um dado, os desenhos mostram (a abertura, os filmes do cap. 4, os furos, as faces no mapa, as gemas); que falta lançá-la, ninguém dá.
- **Sem as gemas:** ele escreve «LANÇAR CASA», a Casa não responde, o giz desbota (é boato) e a parede volta a esperar. Nada trava: ele ainda pode
  escrever uma das três.
- **Com as gemas e sem a palavra:** ele vê um dos três finais (pedido do Pedro).
- **A dica das gemas:** quando a 21ª gema entra, a cena da gema termina com o dado inteiro do fundo do caderno balançando uma vez, como quem quer
  rolar. Demonstração; ninguém diz nada. (feito em 26/12, `DESIGN.md` §313)
- **A cena:** ele escreve; o dado sai da mão e entra no quadro vazio; lá em cima, o giz dela cai e quebra; o dado do fundo do caderno sai do livro, a
  cruz se dobra e vira um cubo, ele racha, a luz vaza pelos 21 furos; ele rola e **para no UM**; a câmera entra no furo do UM, que é o Poço do começo;
  branco; o jogador cai dentro do poço de novo. **A boca está vazia** (decidido pelo Pedro): nem Escrivão na mureta, nem «VOCÊ VIVER ?», nem dado
  caindo. **Esta queda ninguém escreveu.** Ele acorda embaixo da luz. Silêncio.
- **UM para cima, SEIS embaixo (decidido).** Num dado, faces opostas somam sete: com o UM para cima (o Poço aberto para a luz, o laço com o começo), o
  SEIS fica contra o chão. **É no seis que a Casa pousa.** O seis é o número que a língua não escreve e é o número dela, a sexta Escrivã: ela é o
  que fica embaixo, o chão em que tudo finalmente descansa. Ninguém mostra o seis: quem conhece dados sabe; quem leu a p15 e ouviu o Contador contar
  até UM ZERO sente. (O plano antigo, SEIS para cima, "o veredito cai fora da língua", foi trocado: um veredito que ninguém lê seria outra pergunta.)
- **O último plano (decidido):** antes de subir para a luz, a câmera para no chão, ao lado dele: a chave e uma folha dela, de letra firme, sem nada
  desbotado. Nenhum pensamento, nenhuma fala. Depois, a luz redonda lá em cima, em silêncio.

  | pt | en | es |
  |---|---|---|
  | Acordei embaixo da luz. | I woke under the light. | Desperté debajo de la luz. |
  | Desta vez ninguém leu nada para mim. | This time no one read me anything. | Esta vez nadie me leyó nada. |

  Ecoa o relato ("Acordei embaixo da luz", "Leram algo comprido para mim") e diz, sem dizer, que ela passou por ali antes dele, livre, com a língua de
  volta. Cabe na página (6, 6 e 5 linhas).
- **Não:** a primeira frase do dado ficar legível (é o que o Repetir faz) nem uma frase nova que diga a escala em glifos (o dado explicaria o que a cena
  acabou de mostrar). Propostas antigas guardadas: ele acordar no ponto exato onde o dado caiu; uma sombra passando pela luz do furo.
- **Diferença para o Repetir:** o Repetir é o julgamento recomeçando (ela lança o dado na mureta); o secreto é a mesma queda sem ninguém lá em cima.

### G4. LANÇAR, CASA e a pergunta proibida
- **As palavras no léxico:** `lancar` = IR + DADO (composta, de história); `casa` = SALA + MUITOS (composta, de história). As duas existem. Nenhuma
  palavra nova é necessária.
- **CASA não é segredo:** está no caminho principal (a frase da Escadaria no cap. 1 e a linha 1 no Tribunal). O segredo é **LANÇAR**, e a ideia de
  lançar a Casa.
- **Onde se aprende LANÇAR** (três vezes, todas fora do caminho principal; os puzzles são do `enigmista`):
  1. cap. 3, s15 (segredo): o eco de um Contável lançando um dado num pocinho, com LANÇAR na borda (demonstração: canal forte);
  2. cap. 4, s9 (segredo atrás da pedra de origem): a lei perdida «JULGAR IGUAL LANÇAR CONFIRMADO»;
  3. a folha dela ao lado da lei, e a nota dela no dicionário de símbolos, em LANÇAR (meio errada, como ela: lançar é mesmo o dado indo):

     | | pt | en | es |
     |---|---|---|---|
     | a folha | Numa pedra escondida, um desenho: um risco que sobe e um dado. / Acho que é o dado indo embora. | On a hidden stone, a drawing: a line going up and a die. / I think it's the die going away. | En una piedra escondida, un dibujo: una raya que sube y un dado. / Creo que es el dado yéndose. |
     | a nota em LANÇAR | o dado vai embora? | the die leaves? | ¿el dado se va? |

  IR (cap. 5) e DADO (cap. 2) o jogador conhece; quem não achou nada pode até compor LANÇAR sozinho. É justo: o final é de conhecimento.
- **Na parede lisa:** «LANÇAR CASA» tem verbo primeiro, como as ordens do mundo. Não vai no quadro da linha 7: é uma frase nova, abaixo. Os três
  finais respondem à sentença; este dá uma ordem à Casa.
- **A pergunta proibida e o secreto convivem assim (decidido):** se ele escreve PERGUNTA, a mão dela desce e segura o giz. É a única vez que ela o
  toca. A Casa aceitaria; ela não deixa ele repetir o erro dela. Se ele escreve LANÇAR, ela não segura: **solta o próprio giz**, que cai lá de cima e
  quebra. As duas coisas tiram a decisão das mãos de quem foi julgado. A diferença: a pergunta passa o peso para a próxima pessoa (o erro dela, o do
  Juiz); lançar devolve ao acaso, como a lei mandava, e solta todos. Ela impede a primeira e larga tudo diante da segunda. Ninguém explica; a mão
  dela é a explicação.
- **Nenhuma fala do Escrivão aponta para LANÇAR.**

### G5. Depois de um final
- **"Continuar" depois de um final volta à parede** (decidido; para bem depois): o jogo salva antes da parede, e o jogador pode escrever outra palavra
  sem refazer o jogo.
- **Não é o New Game Plus.** O New Game Plus continua sendo outra ideia do Pedro, para depois, para qualquer final.

---

## Parte H. Gemas, furos e as folhas dela

### H1. As gemas
São **21** no jogo todo, a soma das faces de um dado (1+2+3+4+5+6): **3, 3, 3, 4, 4, 4** por capítulo (caps. 1 a 6). Cada uma vai para um furo do
**dado aberto em cruz** talhado no fundo do caderno (a parte dura de dentro da capa de trás). Elas enchem o dado **em ordem**, não por sala: a 1ª fecha
a face 1; a 2ª e a 3ª, a face 2; da 4ª à 6ª, a face 3; e assim até a 21ª (`src/story/gems.ts`). No capítulo 1 são três: a da Cisterna (sala 5), a da
Ala do Papel (sala 11) e a da constelação C6 (sala 21). Os outros 11 segredos do capítulo guardam **folhas arrancadas dela** (p8 a p18). As 21 são a
metade do final secreto (G3).

### H2. Os furos
Em todo o jogo há exatamente **21 furos redondos de luz** nos tetos: os pontos do dado. **Só os redondos contam** (frestas, pátios e o claustro não).
Ficam nos capítulos 1 a 4, a casca do dado: faces 1, 2 e 3 no cap. 1 (o Poço sozinho, que é o furo do UM; o par Lousa e Fio; a diagonal Cisterna,
Biblioteca e Banhos), a 4 no cap. 2, a 5 no cap. 3, a 6 no cap. 4; nenhum nos caps. 5 a 7, o fundo. As faces só aparecem no mapa do caderno
(`DESIGN.md` §73). Ninguém diz isso no jogo, nem as folhas dela: ela só fica parada embaixo da luz do teto sem saber por quê (p8), conta tudo por
mania, as luzes lá em cima também (p7), e um dia para de contar (p18). (Pedido do Pedro: nada de ela mandar contar os furos; tudo ambíguo e
discreto.)

### H3. As folhas dela no capítulo 1
- São **18**: p1 a p7 e, nos segredos que não guardam gema, p8 a p18 (`src/story/herpages.ts`). A ordem do caderno é a do caminho da Casa, da sala 3
  à sala 20: ela escrevia por onde passava. **Nenhum texto delas muda** com a história nova.
- **Fios que atravessam as folhas**, sempre de leve e sem resolver nada: a luz do teto (p8, p7, p18; ninguém diz "furos" nem manda contar), uma pedra
  que brilha e não serve em porta nenhuma (p10), o corpo que não sente sede nem fome (p11), o sonho dentro de uma mão fechada (p13), "o de capuz" que
  escreve "sobre mim" (p14: é o 5º Escrivão, hoje o Contador; "dele"/"his" certos, era um homem), a lembrança de cair de muito mais alto, com a luz
  redonda ficando pequena (p16).
- **Erros plantados** (além da p4, "o que está talhado não mente", e da p6, PEQUENO = UM, que o título UM da Lei Pequena paga):
  - p12, "Ele nunca mentiu para mim": pavio longo (é o mesmo dado que o jogador carrega); vira engano quando o dado mentir pela primeira vez (cap. 3).
  - p15, "aqui o seis não existe": nenhuma parede escreve o seis num glifo só, mas ele existe (a portinha dos seis pontos da Escadaria; na base 6 do
    Contador, UM ZERO; e é o número dela, B5).
  - p17, "um boato é igual à verdade": ela lê o UM de «UM BOATO IGUAL VERDADE» como artigo; é o número (exatamente um boato é verdade, como a câmara
    onde a folha está acabou de mostrar). Somado ao erro da p4, ela conclui que o que leram para ela é verdade, e para no meio da frase.
- **O relato** (as duas páginas do começo) é da 2ª passagem e a última coisa que ela escreveu no caderno ainda preso (depois, só nas folhas em
  branco que arrancou e levou: as da 2ª passagem e a nota, B6), depois que "a Casa apagou tudo de novo": por
  isso ali ela volta a "contar tudo", depois de ter parado na p18. **A nota**, que o continua, é a última coisa que ela escreveu em português (até o
  final secreto). O buraco da nota fica logo depois do relato, vazio até o cap. 5.

### H4. As folhas pelo jogo
18, 9, 7, 6, 4 + a nota, 2: **46 folhas, mais o relato e a nota.** Rareiam porque ela escrevia menos. Os textos já escritos estão nas fichas (F2 a F6).

---

## Parte I. Segredos e camadas
Como nos Metroidvanias: dá para chegar ao fim sem ver quase nada. A profundidade é opcional: salas secretas, a língua inteira, as folhas completas, o
passado do Escrivão. Quem só passa correndo acha um final. Quem lê tudo acha o porquê. Quem acha as 21 gemas e a palavra LANÇAR acha o final secreto.
A história nunca trava um puzzle.

## Parte J. Duração e ritmo
- **Meta decidida: 6 a 8 horas, sem teto rígido**, com ~110 salas (capítulos 1 a 6 com 15 a 20 salas, o 7 com 3). Se o cap. 1 levar de 1h a 1h30,
  a estimativa dá 7 a 9 h; se passar das 8 nos testes, os capítulos 5 e 6 são os primeiros a descer para 15 (a história deles cabe; o que cai são
  puzzles de prática).
- O capítulo 1 inteiro é **só o Fogo**; o **Peso** chega no fim dele, no altar do Tribunal (`DESIGN.md` §77). Novas faces chegam por capítulo e nunca
  todas de uma vez (`DESIGN.md` §13).

---

## Parte K. Decisões tomadas

### K1. Da revisão de coerência (narrador, com o Pedro)
- **A primeira frase do dado** é uma só: `VOCÊ · CONDENADO · BOATO` ("dizem que você está condenado"), ilegível no começo, legível no fim.
- **Ela erra:** a folha "O que está talhado não mente." é um erro plantado; O Boato Verdadeiro (hoje em reserva; no jogo, a Ponte de Frases, onde
  frases talhadas mentem) e o Tribunal mostram que o talhado também pode ser boato.
- **CONFIRMADO nas portas** só depois de a sala 8 (O Que a Casa Confirma) ensinar a marca; as portas antes dela não a têm.
- **O quiz** não traduz: as opções são só palavras ("confirmado", "boato"), sem a explicação entre parênteses.
- **O objeto é o "caderno"** em todo texto do jogo e da interface (nunca "diário" ou "livro" na tela).
- **De quem é o caderno se descobre lendo:** antes do relato nada diz "ela" (o índice mostra "Folhas"); só depois de ler "Dizem que estou condenada."
  o jogador sabe que era de uma mulher, condenada, e o índice passa a dizer "Dela".
- **A R5 (A Antecâmara Fria) é a sala 22 do capítulo 1**, entre O Claustro do Vento (21) e A Memória da Casa (23): ela existe para ensinar o que a
  sala seguinte pede (soquete frio → escuro → a moldura vazia mostra em cal uma frase CONFIRMADA e a Casa obedece). (No plano de 18 puzzles de
  `PUZZLES_PROPOSTAS.md` ela aparece "entre as salas 16 e 17": é a mesma posição, na numeração do plano.)

### K2. Da história completa (29/11)
- Ela é o Escrivão, em ciclo; virar Escrivão é perder o português; a nota cai no cap. 5 (sala ~6 de 16) e o jogador a pega.
- O erro dela foi a pergunta. As duas passagens dela (Repetiu na 1ª, perguntou na 2ª).
- Os Escrivães antigos falsificavam CONFIRMADO; NÃO não atravessa o confirmado.
- A acusação em sete linhas (C) e a regra "verbo no lugar da marca vale para a frase inteira" (`LINGUA.md`).
- "O crime é a sentença se cumprindo": verdade dos autores, nunca dita.
- O dado é o dela; só «EU LEMBRAR ELE», depois da nota, revela.
- O Contador é o 5º Escrivão (o de capuz da p14); o Juiz é o 1º. O Contador conta até `n1 n0 n0 n0` (216).
- A chave está com ela; o pedestal do Museu fica vazio; o Museu do cap. 2 pesa nomes; a chave volta ao pedestal só no Cumprir.
- Três finais da gramática + o final secreto «LANÇAR CASA», que absorve o epílogo das 21 gemas (o epílogo não vem mais depois de qualquer final);
  quem tem as gemas sem a palavra vê um dos três. O secreto é o mais completo; todos são verdadeiros.
- No secreto: UM para cima, SEIS embaixo; a folha de letra firme e a chave no chão do Poço; a boca do poço vazia.
- A conversa a giz (opcional, cortável); a pergunta proibida (a mão dela segura o giz) e o giz que ela solta no secreto.
- Nunca dizer "era ela".
- "O Tribunal dos Boatos" só na tela em português.
- PENA se ensina no cap. 2; VIDA no cap. 6.
- "Continuar" depois de um final volta à parede (para bem depois; não é o New Game Plus).
- O dado reage a ela (E4); a escada das formas (B4); a regra de adivinhar cedo (E2).
- Capítulos 1 a 6 com 15 a 20 salas, o 7 com 3, ~110 salas, 6 a 8 h.
- A história em camadas: nunca trava quem só quer zerar.
- **Os dois pedestais CHAVE do Museu ficam como estão** (Pedro, 29/11): um com a chave (o mural de encaixe ensina o nome por ele) e o vazio. Eram
  duas chaves iguais; a que falta é a dela. No Museu do cap. 2, a cheia se equilibra e a vazia pende (mesmo nome, uma com dono, outra sem).
- **Na cena do giz (cap. 2, 2º andar da Biblioteca), o cinto do Escrivão fica fora do quadro** (Pedro, 29/11: a chave ali seria uma dica forte
  demais para tão cedo): o manto ou a estola cobrem a chave, e ela só aparece clara no cap. 4 (força 3). Vale para toda cena antes do cap. 4: a
  chave no cinto nunca em close nem pegando luz (já é regra do `DIRECAO_DE_ARTE.md` §10.4).
- **Toda palavra que a história usa tem um achado que a ensina** (Pedro, 29/11). Uma linha da acusação ou um título só "conta" se o jogador puder
  aprender a palavra ANTES de lê-la, por um canal forte (mural com figura, rótulo num objeto, demonstração, ou um papel dela com desenho, como "o
  risquinho com o ponto no meio"). O jeito: um **achado no caminho** (um papel, um mural, um objeto rotulado) que não muda nenhum puzzle, e o
  capítulo da palavra no léxico passa a ser o do achado. Os títulos a giz que só se leem depois (marcados "depois" em D3) continuam valendo:
  ficam avistados e se leem quando a palavra chega. A lista:

  | palavra | onde a história a usa primeiro | o achado que a ensina | léxico (hoje → novo) |
  |---|---|---|---|
  | CASA (= SALA + MUITOS) | a linha 1, no altar do Tribunal (cap. 1) | no cap. 1, antes do Tribunal: junto da frase que já tem CASA na Escadaria (R4), um mural ou papel com a figura de muitas salas formando uma casa; ensina SALA junto (e MUITOS, se ainda não foi) | 5 → 1 (SALA 5 → 1; MUITOS 4 → 1, se preciso) |
  | PENA | a linha 2 (altar do fim do cap. 2); título da Balança (cap. 1, "depois") | no cap. 2: o mural com a Balança grande (já previsto em F2) | 7 → 2 |
  | CRIME | a linha 2 (cap. 2); já aparece como frase na Biblioteca (cap. 1) | no cap. 2: no Arquivo alto, uma tábua com figura | 7 → 2 |
  | JULGAR | título do Tribunal (cap. 1, "depois"); a lei perdida (cap. 4) | no cap. 2 ou 3: um mural com a balança e o dado | 7 → 2 ou 3 |
  | LANÇAR (= IR + DADO) | os segredos dos caps. 3 e 4; o final secreto | as três demonstrações já previstas (F7) | 2 → 3 (o capítulo em que se vê pela 1ª vez) |
  | VIDA | «VOCÊ VIVER ?» se lê no cap. 6 | o achado no caminho do cap. 6 (já previsto) | 6 (fica) |
  | FAZER | título das Gangorras (cap. 2, s6; "depois": a porta agora pede DIZER, `DESIGN.md` §174.2) | **o relevo `dizer` · `igual` · `fazer` no alto do elevador (cap. 2, s9, A Volta à Biblioteca)**, da série dos relevos do capítulo: um braseiro aceso no meio, o vulto que fala de um lado, o que estende o braço do outro; rótulos sem marca e sem moldura, como o mural da PENA. Reforço: a pergunta do dado `q27`, no corredor depois da s13. Não é folha (canal fraco, e o orçamento do cap. 2 está cheio). O segredo do Fio (cap. 1, opcional) continua mostrando o glifo antes; o lema no muro da praça e a p37 (cap. 4) são o eco, não o ensino (19/12, `docs/PENSAMENTOS_CAP1-3.md` §4) | 2 (fica) |
  | FOGO | título de O Fio de Fogo (cap. 1, "depois"); a linha 5, no altar do cap. 5 | cap. 5, s14, no patamar da entrada: a pedra com a palavra, que acende primeiro; o fogo pega depois, na tigela (`docs/cap5/textos.md` §16.4) | 1 → 5 |

  Quem decide o lugar exato de cada achado é o `enigmista` (e o `narrador` escreve os papéis), conferindo com `tools/verify_vocabulario.mjs`.

### K3. Fechadas da lista antiga
1. ~~O poço é a abertura?~~ **Sim.**
2. ~~O dado mente desde quando?~~ **No cap. 3** (s12, a silhueta dela no Eco).
3. ~~O Escrivão traiu ou protegeu?~~ **Para os autores: protegeu, e precisou** (B6). O jogo nunca diz.
4. ~~Quem são os outros NPCs?~~ **O Contador (5º Escrivão) e o Juiz (1º)**; "a que veio antes" é o próprio Escrivão; os ecos mudos são os 2º a 4º.
5. ~~O que muda na volta do epílogo?~~ **A boca do poço vazia**, agora no final secreto. ~~A ordem do epílogo com a queda do Repetir~~ deixou de
   existir: o secreto é um final próprio.

### K4. Os capítulos 4 a 7 (Pedro, 16/12; o roteiro inteiro em `docs/ROTEIRO_CENAS_4-7.md`)
**Do Pedro:**
- **A revelação continua no cap. 5** (a nota, E5).
- **O encontro do cap. 4**, no caminho: o Escrivão encara o jogador, estende a mão e pede o dado; entregar ou não, na pedra; se entregar, ela fala
  mais; se não, menos, e nada do caminho se perde. Uma palavra na língua do jogador escapa no meio dos glifos, involuntária, e o escape diminui nos
  capítulos seguintes (ela está perdendo a língua). Entregar o dado rima com a abertura (foi ela quem o soltou no Poço).
- **Depois da revelação, ela não vira companheira:** aparece mais vezes (portas, esperas, conversas a giz, o tobogã), em lugares fixos, e some entre
  eles (o roteiro, 0.2).
- **O Contador em cada capítulo, com uma pequena história:** conta os moradores da cidade (4), conta os passos dela, atrás dela (5), conta os
  Escrivães até UM ZERO (6), para de contar (7).
- **Os quatro finais (G) ficam como estão.**
- **O ritmo de «a Casa é um dado, e eu estou dentro dele» (Pedro, 23/12: «está bom nesse ritmo»).** Não é a virada do jogo: vem aos poucos, só em desenho, nunca em palavra. A abertura
  já desenha a Casa como dado, mas não diz que o jogador está dentro (ele cai longe dela); os caps. 1 a 3 só dão pistas; a 1ª história do cap. 4 diz por que fizeram o dado; a 2ª, no
  fim do 4, mostra gente posta ali dentro. O que se guarda para depois é outra coisa: quem é o Escrivão (cap. 5), o erro do Juiz e o ciclo (**cap. 6**) e o LANÇAR CASA (final secreto).
  **A história do Juiz (perguntou em vez de lançar) fica no cap. 6, não no 5:** depois de ver a Casa rolar, ela quase entrega o final secreto. Nada no cap. 5 deve adiantá-la.
- **Os furos do cap. 4 parecem muito fundos:** tubos longos, um disco de céu pequeno, luz fina e fria; a despedida do céu.
- **O jogador reage por pensamento nas cenas com personagens** (o jogo não tem vozes; a reação cria conexão): o Escrivão, o Contador, os ecos que
  conversam e o dado diante dela. Um a três pensamentos curtos por cena de personagem; os de enchimento (lugar, clima) diminuem, e fora dessas cenas
  continua valendo cerca de um a cada duas salas (P4 da revisão de 15/12). **A força continua mandando:** antes da nota, a reação só reconhece a
  figura (força 0: «O que será que ele quer?», «A mesma mão que soltou o dado, lá no poço.»), nunca «é ela»; depois da nota, sem pronome para
  ela. As cenas já existentes dos caps. 1 a 3 onde uma reação caberia estão listadas no roteiro, seção 10, **para depois** (o jogo não mudou).

**Detalhe, pela regra de 30/11 (recomendação do narrador, aplicada):**
- O encontro acontece **dentro do Arquivo** (s12), como a 2ª metade da cena que já estava prevista: uma aparição só no capítulo e a força 3 numa
  cena só. Fora do espaço do puzzle.
- **A palavra que escapa é «cuidado» · «careful» · «cuidado»** (alternativas guardadas: «finalmente» / «at last» / «por fin»; «devagar» /
  «slow down» / «despacio»). Descartadas: «bom dia» (p28, p33), «desculpa» (p12), «nome» (p25, p26, p35), «escrevi» (completa o relato),
  «respira» (o apelido «Onde Dá para Respirar»), «obrigada» (gênero). O arco: inteira no cap. 4 (ela apaga), sem a última letra no cap. 5 (ela não
  reconhece), uma curva que vira ponto no cap. 6, nada no cap. 7; a folha de letra firme do final secreto fecha. Na tela, na tinta dos glifos dela,
  **nunca na letra sépia do caderno** nem na do jogador.
- **A ação se chama «Ouvir» · «Listen» · «Escuchar»** (e não «Conversar»: o jogador nunca fala em voz alta, B8; a voz dela é o som do giz).
- O dado entregue vai para a palma dela e volta **no degrau de pedra**, nunca na mão dele (o único toque dela é o da pergunta proibida, G4).
- O Contador fala por glifo uma vez só (cap. 6), com a cabeça; a conta dos passos dela no cap. 5 nunca para em `n1 n0`.
- As decisões D1 a D8 de `docs/CAPITULOS_4-7.md`: aplicadas D2 (a p22 no Museu, antes do Arquivo), D3 (o mural da estrela e a p39, no segredo da
  s8 do cap. 4; o mural já era aprovado, MUNDO §25), D6 (os três mudos no Juiz), D7 (prenúncio no cap. 6, a Casa vira frase na descida do 7), D8 (o
  Juiz só tem as duas marcas). **Propostas para o Pedro:** D1 (quem são os da cidade: os Contáveis chamados que cumpriram e ficaram, cada eco
  repetindo o último dia lá fora até o chamado), D4 (nada se fecha até a parede lisa) e D5 (a luz do cap. 7 é o furo do UM; a sala do Juiz embaixo
  do Poço).
- Os textos das folhas p37 a p41 e p43 a p45 (medidos), os pensamentos novos e as perguntas do dado q19 a q26 (roteiro, seções 1 a 5).

**Decisões do Pedro (16/12, respostas a D1, D4 e D5):**
- **D1, a cidade dos ecos: APROVADA.** Os moradores são os outros condenados, que cumpriram e ficaram; cada eco repete o último dia dele. É o
  respiro do capítulo 4.
- **D4, nada se fecha: APROVADA, e com uma estrutura de HUBS.** Até o jogador chegar ao Juiz e decidir, qualquer parte do jogo continua
  acessível. Mas nada de ligar tudo direto à Biblioteca (ficaria forçado). Dois centros:
  - a **Biblioteca** é o centro dos capítulos 1, 2 e 3 (como já é: o térreo no meio do cap. 1, o contrapeso no cap. 2, o alçapão do cap. 3);
  - a **cidade dos ecos** é o centro dos capítulos 4, 5 e 6: fica perto de uma entrada do cap. 4 e tem um acesso à Biblioteca (um elevador ou
    parecido, a decidir na planta do cap. 4); os capítulos 5 e 6 ligam de volta à cidade, não à Biblioteca.
  As plantas dos capítulos 4, 5 e 6 nascem com essas ligações.
- **D5, a luz do capítulo 7 pelo furo do UM: o Pedro aponta o problema** — o chão do Poço é sólido, a luz não passaria. A saída que ele propõe: o
  chão do Poço ter uma **GRADE** (um ralo de ferro, «como um esgoto») por onde a luz desce até lá embaixo. Proposta do coordenador: uma grade
  redonda no meio do chão do Poço, embaixo do disco de luz, com a pedra em volta; o jogador acorda ao lado dela; no capítulo 7, de baixo, a coluna
  de luz atravessa a grade até a sala do Juiz. Feita já agora, ela vira um prenúncio desde o primeiro minuto. **Aguarda o «pode» do Pedro** (muda a
  sala de abertura, a tela inicial e a cena do dado caindo).

**As duas histórias do Contador no capítulo 4 (23/12; Pedro: «no mesmo estilo que a abertura»; o roteiro: `docs/cap4/historias_contador.md`):**
- **1, a Casa:** os crimes pequenos cabiam no dado; um grande partiu a cidade ao meio, e eles fizeram a Casa. **2, um homem entregue à Casa:** ela rola uma noite, pousa, e a
  cidade o tira com uma corda. Nunca se mostra se foi ele nem o que a Casa respondeu.
- **Detalhe novo, do narrador:** a ideia da Casa vem de um menino que segura o dado contra o morro; é o mesmo homem da história 2 (a faixa na testa). O jogo não diz.
- **A boca do poço tem três versões:** um vulto (a abertura), a cidade inteira (a história 2), ninguém (o final secreto, G3).
- Força 0 (E2): nada do Escrivão, do Juiz, da estrela nem do boato. LANÇAR não se lê; o gesto se vê.

### K5. O capítulo 7 e os finais, em cena (narrador, 26/12; `docs/cap7/textos.md`)
Os finais de G não mudam. O que se acrescentou, pela autorização do Pedro de 26/12 (`CLAUDE.md`, «ATÉ O FIM DO JOGO»):
- **As salas:** Sem Corrimão, Cadeira Cativa, De Cara para a Parede. A terceira não tem legenda. Não há 6ª história do Contador: ele conta até `n5 n5`, um a menos da conta redonda, e apaga a cabeça.
- **Como se vê que ela ficou livre:** larga o giz e **a mão não volta** para a parede. Nenhum final a mostra feita de pontos: virar eco é o que sucede a quem responde a uma sentença falsa.
- **Uma frase do dado por final:** `eu pousar` (Cumprir), `voce ir` (Absolver), `eu vir depois` (Repetir); no secreto, nada. Antes disso, cala-se o capítulo todo.
- **Os pensamentos dos finais:** «Fico.», «É de manhã.», «Sim.»; no secreto, nenhum. Na PERGUNTA, «Não pesa nada. E não solta.».
- **Cumprir:** ela escreve na cinza `eu escrever mem` («escrevi», a palavra em que o relato parou). **Absolver:** a chave segura a página da nota. **Repetir:** ela pousa o giz, sacode o dado e lança.
- **`lancar casa conf`** também vale: a marca cai primeiro. Sem as 21 gemas, a frase desbota como qualquer outra, sem sinal nenhum.
- **As duas marcas do Juiz** têm a mesma luz até a resposta. **O cartão de fecho** vem depois do final, com a palavra dele; no secreto, não vem. **Os créditos** sobem por cima de um mural a giz de cada final e acabam em `voce ler conf` (menos no secreto).

## Parte L. Decisões em aberto
1. **Os ecos mudos e o Juiz na escada das formas.** Os mudos (2º a 4º) são mais novos que o Juiz e já não falam; o Juiz, mais antigo, ainda tem as duas
   marcas. Proposta para os autores: as marcas ficaram com ele porque foram as primeiras palavras do povo dele e a mentira que ele talhou (B2); a
   forma segue a regra (pontos soltos têm menos corpo que a figura do Contador; o Juiz não tem nenhum). Basta?
2. **O New Game Plus** (ideia do Pedro, para depois, qualquer final).
3. **Os títulos dos capítulos 2 a 6**, quando as salas existirem (uma palavra por sala de puzzle).
4. **A conversa a giz** depende do motor; se não couber, corta-se e fica o resto (ela que não some, o dado que a reconhece, as duas colunas, o
   cap. 6).
5. Os puzzles de história que são do `enigmista`: o Museu que pesa nomes (cap. 2), os três segredos de LANÇAR (caps. 3 e 4), a demonstração de que
   NÃO não atravessa o confirmado (cap. 6, s4), a palavra VIDA no caminho do cap. 6, a gramática da parede lisa.
6. **A luz fria e a estrela (B12, APROVADA pelo Pedro em 20/12: a verdade, as pistas, gemas e cristal separados; resolvido).** Para o Pedro: a verdade (a luz da estrela, fria porque é do céu, desce com a água); a
   lasca de cristal na estrela do mural da s8; a C10 como o céu que os que ficaram refizeram, com «a que vaga» (com o `enigmista`); o último
   quadro da história 3; o nome de autor «o sereno»; gemas e cristal separados (recomendado); a palavra ESTRELA fora do jogo (recomendado).

---

## Para quando formos ao código
Passagem entre capítulos (29/11, `DESIGN.md` §122, aprovada pelo Pedro, opção B): os capítulos se chamam pelas partes da acusação (`src/story/chapters.ts`); a Casa pende no fim de cada capítulo (o tremor e o prumo: uma pista fraca do eixo do final secreto, ao lado da p13, em G3); o marco `passagem1` vem com a etapa 2.
Feitos (29/11, a passada do capítulo 1, `DESIGN.md` §111): 1, 2, 4, 5 (CASA e SALA no cap. 1, com o achado da Escadaria; PENA, CRIME, JULGAR e
LANÇAR já com o capítulo novo no léxico, os achados deles vêm com os capítulos 2 e 3), 6, 7, 8, 15 e 15b (a chave do modelo do Escrivão é parte
da malha e não dá para esconder, mas nas cenas do cap. 1 ela fica pequena e escura demais para ler). O resto continua em aberto. Em ordem de
prioridade:
1. **`src/story/herpages.ts`:** a folha `nota` entra **em primeiro** em `HER_PAGES` (texto de E5, pt/en/es), para o buraco dela ficar logo depois do
   relato desde o começo, vazio até o cap. 5; o último parágrafo desbotando e com letra faltando.
2. **`herpages.ts`, comentários:** p14 → "(o 'de capuz' é o Escrivão ANTERIOR, o 5º, que escrevia a sentença DELA; hoje é o Contador. 'Dele'/'his'
   certos: era um homem. O texto não muda)"; p12 → acrescentar "(é o mesmo dado que o jogador carrega; a mentira chega no cap. 3)".
3. **`herpages.ts`, `HER_NOTES`:** mais tarde, `lancar`: "o dado vai embora?" / "the die leaves?" / "¿el dado se va?".
4. **`src/story/roomnames.ts`:** `'O Tribunal dos Rumores': T('O Tribunal dos Boatos', 'The Court of Rumors', 'El Tribunal de los Rumores')` (a chave
   fica; só o pt da tela muda).
5. **Léxico (`tools/lexicon.mjs`) e os achados que ensinam as palavras** (K2, a tabela): CASA e SALA para o cap. 1 (com o achado na Escadaria,
   que precisa existir ANTES da linha 1 no altar do Tribunal, item 6), PENA e CRIME para o 2, JULGAR para o 2 ou 3, LANÇAR para o 3; cada achado novo
   entra no `tools/verify_vocabulario.mjs`.
6. **A linha 1 no altar do Tribunal** (`tribunal.ts`): a giz, por dentro da pedra que sobe ou no fundo do nicho: `voce acender casa boato`. Sem
   pensamento; o dado olha para ela. Não acrescenta segundos à cena.
7. **Os títulos a giz** no alto das entradas (D3; no Poço, no aro do furo), e no mapa do caderno, pequenos, embaixo do nome.
8. **O cartão do nome da sala na letra dela** (a sépia do caderno).
9. **A folha "Autos"** no caderno depois da nota: as duas colunas.
10. **A reação do dado a ela** (`src/scene/dielife.ts`, E4): curiosidade discreta antes da nota; `eu lembrar ele` uma vez; depois, olhar fixo, recuar
    na mão e ficar quieto quando ela está perto.
11. **A conversa a giz** (F5): reconhecer as cinco frases perto dela e "qualquer coisa que não seja glifo".
12. **A parede do fim:** o quadro da linha 7 e uma frase abaixo («LANÇAR CASA»); a mão dela que segura o giz na PERGUNTA; o giz dela que cai e quebra no
    LANÇAR.
13. **"Continuar" depois de um final volta à parede** (salvar antes dela).
14. **O final secreto:** a abertura sem o Escrivão (a boca vazia), o dado parando no UM, a chave e a folha de letra firme no chão do Poço; o dado do
    fundo do caderno balançando uma vez quando a 21ª gema entra.
15. **A marca fresca da Galeria** como o 5º risco de um grupo de cinco.
15b. **A chave no cinto antes do cap. 4:** conferir as cenas do cap. 1 com o Escrivão de perto (a abertura do poço, a janela dos Nichos) para a
   chave do modelo não ficar legível nem pegar luz; na cena do giz do cap. 2, o cinto fora do quadro.
16. **Documentos que ainda falam do plano antigo** (fora desta revisão): `DESIGN.md` linha ~848 e `PUZZLES.md` (Museu, "o objeto está em outra parte
    da Biblioteca: fica para o capítulo 2"), o comentário do pedestal vazio em `biblioteca.ts`, e o `CLAUDE.md` ("com as 21, um epílogo depois de
    qualquer final"): trocar pelo pedestal que fica vazio e pelo final secreto.
17. **Os capítulos 4 a 7** (16/12): o que a interface e o motor precisam para as cenas do roteiro está em `docs/ROTEIRO_CENAS_4-7.md` §8 (o
    encontro do cap. 4: a ação «Ouvir», a escolha na pedra, o dado que sai da mão e volta pelo degrau, a palavra que escapa dentro do balão; a cabeça
    do Contador com glifos; a palavra gasta na parede; a conversa a giz; as folhas e os pensamentos novos).
