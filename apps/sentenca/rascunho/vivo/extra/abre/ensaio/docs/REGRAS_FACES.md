# As regras das faces 4, 5 e 6: Troca, Deslizar e Atravessar

> Do `enigmista`, 15/12, antes da planta do capítulo 4. **Nada implementado**: nenhuma sala e nenhuma linha de código mudaram. O modelo de precisão
> é o das regras do Eco (`DESIGN.md` §192, o topo de `src/scene/engine/eco.ts`). O que muda algo já decidido está marcado **[PEDRO n]** e reunido na
> seção 10; o resto é decisão de regra do enigmista (como as do Eco foram, «dentro do que o Pedro decidiu»), e o Pedro pode trocar qualquer uma.
> Quando o motor de cada face for feito, ela ganha o verificador de regras dela (`tools/verify_troca.mjs`, `verify_entao.mjs`, `verify_nao.mjs`, no
> molde do `verify_eco.mjs`: lê o código e roda o modelo das regras numa bateria de seqüências).

## 0. O chão (o que já estava decidido)
- **`DESIGN.md` §7c (Pedro):** Troca · EM VEZ DE · «troca de lugar o estado de duas coisas, ou duas palavras numa frase talhada (mudando o que ela
  manda)»; Deslizar · ENTÃO · «define a ordem (A dispara B)»; Atravessar · NÃO · «nega: apaga o efeito de outra face ou torna algo intangível ("não
  acender" = apagar)». No dado: 4, 5 e 6. O §7e esboça os desenhos (Troca: as duas coisas borram e trocam; Deslizar: o dado corre deixando um rastro;
  Atravessar: o dado fica translúcido e atravessa).
- **`HISTORIA.md`:** F4 (s9, a pedra de origem «ALGUÉM ACENDER CASA ?»: a Troca põe VOCÊ no lugar de ALGUÉM; a linha 4 «TROCAR ALGUÉM VOCÊ BOATO»);
  F5 (os trilhos; a nota que desliza; a linha 5 «SENTENÇA SEGUIR FOGO BOATO»: a sentença, então o fogo); F6 (s4: o NÃO não atravessa as linhas
  CONFIRMADO dela); G (nada empurra um final); E2 (força 0 em tudo aqui: nenhuma regra mostra o Escrivão).
- **`LINGUA.md`:** EM VEZ DE + duas coisas; SE (frase) ENTÃO (frase); NÃO antes de uma palavra (NUNCA, FORA, SEM) ou, no lugar da marca, vale para a
  frase inteira (a frase riscada); **NÃO não atravessa o confirmado**; a moldura diz a família; o número antes da coisa é quantidade, depois é nome.
- **O Eco (§192):** o gesto de toda face é escolher e agir; o eco faz o que o dado fazia; um eco no mundo; não é salvo; só as salas feitas para ele ecoam.
- **A régua (`docs/DIFICULDADE.md`):** L1 (sorte ínfima), L2 (nenhuma dica de mecânica), L3 (o erro reseta a sala; montar não é tentar).
- **Os quadros de arte** (`docs/cap4/arte.md`, `cap5`, `cap6`): a caverna com obra solta e as coisas que trocaram de lugar e de nome; o abismo
  polido com as calhas de dois sulcos; as lâminas de rocha com a escrita em estratos.

## 1. O sistema: as seis faces como a gramática
Cada face se comporta como a palavra dela na língua. É isso que torna as regras adivinháveis sem texto: o jogador que lê a língua já sabe a aridade
de cada face (quantas coisas ela pede) e onde ela entra na frase.

| face | glifo | na língua | o que o dado faz | onde o gesto age | quanto dura | o eco dela |
|---|---|---|---|---|---|---|
| 3 Fogo | ACENDER | verbo + coisa | acende o que toca | o dado lá fora | acontecimento (caps. 1 e 2) ou enquanto (vigília, cap. 3) | mantém a vigília |
| 2 Peso | IGUAL | verbo + coisa | pesa 2 | o dado lá fora | enquanto está lá | pesa 2 |
| 1 Eco | DE NOVO | verbo no lugar da marca | o ato do dado continua | a face na mão, sobre o dado lá fora (recolher) | até o próximo eco | (nada) |
| **4 Troca** | EM VEZ DE | verbo + **duas** coisas | troca o que há em duas casas | o dado lá fora, **dois toques** | **acontecimento** | não tem (o dado não para) |
| **5 Deslizar** | ENTÃO | frase ENTÃO frase | liga A a B: quando A acontece, B dispara | o dado lá fora, **posto e empurrado** | **enquanto o dado está na ponta** | segura o rastro |
| **6 Atravessar** | NÃO | NÃO + coisa; no lugar da marca | o que foi dito deixa de ser | o dado lá fora, **cravado** na coisa | **enquanto o dado está nela** | segura a riscada |

**Os princípios comuns** (valem para as três; cada um entra no verificador de cada face):
- **C1 · Só onde a sala foi feita para ela.** Como o `eco: true` (§192, regra 6): a sala declara `troca`, `entao`, `nao` e as coisas em que cada
  face age. Toda sala do capítulo da face em diante é feita com ela; nas de antes, o dado com a face é um dado comum (quica, para, recolhe-se) e
  nenhum puzzle já resolvido pode ser desfeito. A exceção são os segredos de volta declarados (seção 7).
- **C2 · O alvo tem forma.** Tudo em que uma face age se reconhece pela forma, sem tentar: a palavra talhada, o colar de um encaixe, o braseiro, o
  chão polido e os anéis dos marcos, a frase talhada (e se ela tem ou não CONFIRMADO, que se lê). A auto-mira (§184) mira tudo o que a face
  **poderia** tocar pela forma, não só o que ela aceita: quem diz «não» é o dado quicando, nunca a mira.
- **C3 · O giz não é alvo de face nenhuma.** O giz é do jogador e dela (os autos, as linhas da acusação nos altares): nenhuma face o troca, liga ou
  risca. Protege a história (as linhas só se respondem na parede lisa, a giz, `HISTORIA.md` G) e o puzzle (a Troca só move as palavras que existem;
  com o giz, viraria escrever qualquer coisa).
- **C4 · O confirmado não se mexe.** Nem a Troca nem o NÃO mexem numa frase com CONFIRMADO: o dado quica nela. O ENTÃO pode fazer uma frase
  confirmada acender (é lê-la), nunca mudá-la. **[PEDRO 1]**
- **C5 · O dado faz enquanto está lá; o eco faz no lugar dele.** O ENTÃO e o NÃO são como o Peso: valem enquanto o dado está parado ali; recolhido,
  acabam; recolhido com o DE NOVO na mão, o eco continua (um eco no mundo, como sempre, §192 regra 4). A Troca é um acontecimento, como o Fogo dos
  caps. 1 e 2: o que trocou fica trocado.
- **C6 · Quem vence.** O riscado não é, e isso vale sobre tudo (o peso do eco numa placa riscada não conta), menos sobre o confirmado, em que o NÃO
  nem entra. Pesos somam (o dado e o eco). Uma troca acontece num quadro só, e o que vem depois (um disparo, um peso) já encontra a coisa trocada. Um
  disparo só passa por peça que não está riscada e que muda de estado.
- **C7 · Montar não é tentar (L3).** A marca pendente da Troca, os rastros, as riscadas e o eco voltam ao começo na recusa e na tecla R; o que foi
  trocado volta com o `recomecar()` da sala. Nada disso é salvo (como o eco); só o estado final de uma sala resolvida (`skip()`). O julgamento
  continua um gesto à parte (seção 8.3).
- **C8 · A marca de cada face no mundo é o glifo dela acontecendo.** O ✕ da Troca é EM VEZ DE; o fio do rastro corre como SEGUIR; o risco do NÃO é
  o traço de ATRAVESSAR. É «a palavra que acende quando o significado acontece» (o ensino de glifo, a única ajuda que a L2 permite), e por isso essas
  formas não podem ser usadas em ícone nenhum (`INTERFACE.md` §6, as formas proibidas: o ✕ já está lá).

---

## 2. Troca (face 4 · EM VEZ DE)

### 2.1 As regras
1. **Dois toques.** O dado com a face EM VEZ DE em cima, arremessado ou posto, toca uma **casa** (2.1, regra 2): ela fica **marcada** (um ✕ de luz na
   cor da face, sobre ela) e o dado volta sozinho para a mão (~0,6 s, como o de Fogo renasce nos caps. 1 e 2: esta face não para em lugar nenhum). O
   segundo toque, em outra casa da mesma espécie e da mesma sala: as duas **trocam o que têm**, o ✕ some e o dado volta. Tocar de novo a casa marcada
   desfaz a marca. Com uma marca pendente, tocar uma casa que não troca com ela (regra 3) faz o dado quicar ali, sem trocar; a marca fica. Tocar o que
   não é casa: o dado é um dado comum (fica onde parou, recolhe-se como sempre); a marca fica.
   - **Uma marca por vez no mundo.** Ela vive até o 2º toque, até ser desfeita, até a recusa ou até o jogador sair da sala.
   - **Por que esse gesto:** TROCAR pede duas coisas (EM VEZ DE + duas coisas); o gesto é o de toda face (escolher e tocar), duas vezes. O dado volta
     sozinho porque não há nada para segurar entre os toques, e assim a mão fica livre e o gesto não depende de recolher (nem cria eco por engano).
2. **As casas: três espécies**, todas com forma (C2) e todas declaradas pela sala:
   - **a. Casa de palavra:** cada palavra TALHADA de uma frase sem CONFIRMADO (o motor já faz cada palavra num painel próprio, `inscription.ts`). A
     palavra composta é uma casa só (NINGUÉM, LANÇAR); o número de dois algarismos (UM ZERO), também. As duas casas podem estar na mesma frase ou em
     frases diferentes.
   - **b. Casa de coisa:** um encaixe à vista que segura uma coisa solta (o pedestal com colar, o nicho, o gancho, o encaixe de um braseiro portátil,
     a marca no chão de uma estela, como no quadro do cap. 4). A coisa vai com tudo o que é dela (acesa, o óleo, o peso, **o nome talhado nela**); o
     nome talhado **na casa** (no pedestal) fica. Uma casa vazia vale: trocar com o vazio é mudar a coisa de lugar.
   - **c. Casa de fogo:** um braseiro fixo ou uma lamparina: o que ele tem é o fogo, com o tempo que falta. Aceso com apagado: o fogo muda de lugar.
     Aceso com aceso: trocam os tempos (o que estava acabando vai para lá). O braseiro de vigília (`c3kit.ts`, arde só com o dado ou o eco) não é casa
     de fogo: o fogo dele é do dado.
3. **Troca só o que é da mesma espécie; palavras, da mesma família.** Palavra com palavra, coisa com coisa (do mesmo encaixe: o colar diz o que cabe),
   fogo com fogo. Entre palavras, a família é a da moldura (`tools/lexicon.mjs`): número com número, coisa com coisa, ser com ser, verbo com verbo,
   qualidade, conceito, posição, ligação. ALGUÉM e VOCÊ são seres: a s9 (a pedra de origem) cabe. Assim a frase continua bem formada (a ordem verbo,
   número, coisa, marca não se quebra), e a moldura, que o jogo mostra desde o capítulo 1, vira regra de mão: o quique numa palavra de outra família é
   ensino de glifo (L2).
4. **Não troca:**
   - a **marca** da frase (CONFIRMADO, BOATO, PERGUNTA, MEMÓRIA): é o dado falando, não a frase; quem entra no lugar da marca é um verbo (o DE NOVO e o
     NÃO). Uma frase nunca vira confirmada por troca, e a pedra de origem nunca vira «ALGUÉM ACENDER CASA BOATO». **[PEDRO 2]**
   - nenhuma palavra de frase com CONFIRMADO (C4), nem o giz (C3);
   - uma palavra com o vazio: a frase não fica com buraco (o buraco viraria lacuna, e o giz escreveria qualquer palavra nela);
   - o eco (do dado ou mudo) e o próprio dado: não estão em casa. Uma casa em que está o eco fica **segurada**: não troca (quica);
   - a casa com o jogador em cima ou dentro (a Casa não tira o chão de ninguém, como na recusa);
   - casas de salas diferentes; a arquitetura (paredes, portas, grades, pontes: não estão em casa); o jogador.
5. **É um acontecimento.** O que trocou fica trocado (até outra troca ou a recusa). A frase nova vale na hora: a ordem que a Casa cumpre muda o que a
   Casa faz no mesmo instante (o Móbile e a Lacuna já são a Casa cumprindo uma ordem escrita, §176 e §177); a condição de uma porta é lida como
   estiver no julgamento. **A Troca não tem eco**: o dado não para numa casa.
6. **O que a sala vê:** `ctx.troca` (cada troca: as duas casas e o que há em cada uma agora); a sala aplica (a ordem nova, o peso novo, o fogo novo).

**Decisões do Pedro (20/12):** (a) **sem teletransporte**: a Troca não troca o jogador com o dado nem com nada (a ideia das «pegadas
talhadas» saiu); o movimento fica com o Atravessar (face 6). (b) Confirmado o que já estava na regra 1: a marca **não tem tempo** (fica até o 2º
toque, até ser desfeita, até a recusa ou até ele sair da sala) e **não atravessa salas** (as duas casas são da mesma sala); os segredos de volta
com a Troca são casas das salas antigas (o Museu dos Nomes), não marcas levadas de uma sala para outra.

### 2.2 Com as outras faces
- **Fogo:** o fogo vai aonde o dado não chega (a casa de fogo); trocar o fogo para baixo de uma escrita a acende (a lei do cap. 1: a escrita só aparece
  à luz). Um braseiro aceso por troca é aceso de verdade (conta numa lei que conta braseiros).
- **Peso:** a coisa pesada troca de lugar sem ser carregada, e **os dois lados mudam no mesmo quadro**: uma balança que tombaria no meio de um
  carregamento nunca passa pelo estado do meio. O dado de Peso não troca (não é casa).
- **Eco:** segura a casa em que está (não troca). Se a coisa embaixo do eco muda por uma troca ao lado (não na casa dele), o eco continua no ponto dele
  e faz o que faz no que estiver ali (§192 regra 3).
- **giz:** as palavras talhadas de uma frase com uma lacuna escrita a giz são casas; a do giz não é.
- **ENTÃO (cap. 5):** o rastro é do **lugar** (a parada), não da coisa: trocar a coisa ou o fogo de uma parada muda o que acontece ali. Tirar o fogo de
  um braseiro da cadeia o deixa pronto para acontecer de novo (a cadeia «recarrega»).
- **NÃO (cap. 6):** uma casa riscada não é: não troca; uma frase riscada não tem palavras a trocar enquanto o dado estiver nela.

### 2.3 Casos-limite
- **Trocar com um eco:** não (o eco não é coisa em casa); a casa em que ele está fica segurada.
- Trocar duas palavras iguais: troca (nada se vê mudar; vale).
- O 1º toque e o jogador muda de face, arremessa outra coisa, anda pela sala: a marca fica. Sai da sala: some.
- A troca no escuro da recusa: não acontece (a recusa já está desfazendo tudo).
- Uma troca e um disparo do ENTÃO no mesmo quadro: a troca primeiro.
- O número que troca de posição muda de papel: «ACENDER DOIS BRASEIRO» e «BRASEIRO QUATRO» viram «ACENDER QUATRO BRASEIRO» e «BRASEIRO DOIS» (a
  quantidade virou quatro; o nome do braseiro virou DOIS). É a gramática, não uma exceção.

### 2.4 Como se usa e o que a interface mostra
- O gesto é o de sempre (arremessar ou posicionar, RT/LT no controle); nenhum botão novo.
- **No mundo:** o ✕ de luz na casa marcada; a troca (0,5 s): as palavras afundam na pedra e sobem trocadas, as coisas borram e trocam, o fogo passa de
  um braseiro ao outro como uma brasa num arco; o quique, quando não troca, com o som da face.
- **Na tela:** a plaquinha da face 4 (§218; o glifo já existe no dado, §217); o material próprio é do cenógrafo (sugestão: o verde-cobre do capítulo,
  com os dois traços do ✕ em dois tons, para não depender só da cor). **A marca pendente não vai para a tela** (como o eco, §218: o estado da sala
  se vê na sala).

### 2.5 Os puzzles que ela abre (nenhum repete os caps. 1 a 3)
1. **A frase que doa** (a língua como interface, no jeito do Baba Is You): ordens sem marca que a Casa cumpre na hora e nenhuma palavra nova, só as
   que existem; **cada troca muda duas frases**, e a doadora também manda (ela segura a ponte em que se está, ou fecha a grade da volta). A ordem das
   trocas e os estados do meio são o puzzle. Cai: «a troca mexe só na frase que eu quero». (O giz do cap. 2 preenchia lacunas; aqui não há lacuna.)
2. **O nome vai à coisa, ou a coisa ao nome:** coisas com nome (o número depois da coisa) e a porta pede cada uma no seu nome; dá para mover as coisas
   (casa de coisa) ou os nomes (casa de palavra); umas coisas não se alcançam, uns nomes estão em frase confirmada (presos), uns nomes estão NA coisa
   (vão com ela); só uma mistura serve. Liga o «nome sem dono» do Museu (`HISTORIA.md` B10).
3. **Pesar sem carregar** (Troca + Peso): pedras em ganchos-casa altos ou do outro lado de um vão; a troca é simultânea nos dois pratos, e o dado não
   pode estar num prato quando troca (volta à mão). Cai: «para equilibrar, tenho de levar o peso», e a balança que tomba no meio do carregamento.
4. **A quantidade e o nome:** os números trocando de posição entre frases (quantidade numa, nome na outra); a mesma palavra muda de papel ao mudar de
   frase. Uma sala só de língua, com consequência no mundo.
5. **A frase dele** (a s9, a pedra de origem): pôr VOCÊ no lugar de ALGUÉM custa, porque a frase de onde VOCÊ sai passa a dizer ALGUÉM (a que abria para
   você agora abre para alguém); achar o VOCÊ que se pode perder. A linha 4 feita com as mãos, como a linha 3 no cap. 3 (força 0).

**A sala de descoberta (s1, faixa 2), o esboço:** dois braseiros com o nome num marco (BRASEIRO UM, BRASEIRO DOIS), um aceso pela Casa. A 1ª porta se
lê à luz do braseiro de baixo dela: trocar o fogo é o uso que se vê (e o 1º gesto que todo mundo faz com uma face nova, o arremesso, já marca). A saída
pede «ACENDER BRASEIRO UM», e o UM está atrás de uma grade onde nem o dado nem o fogo chegam: a troca de fogo não serve; o marco do UM está na frente da
grade, e trocar os **nomes** (UM e DOIS, números) faz do braseiro alcançável o UM. A sala mostra a face funcionando de um jeito e a saída pede o outro
(`DIFICULDADE.md` §4). A conta, no verificador dela, com a planta.

### 2.6 O custo de motor
- **Novo `engine/troca.ts`** (~350 linhas, do tamanho do `eco.ts`): o estado dos dois toques, o ✕, a validação (a espécie, a família lida de
  `lexicon.json`, o confirmado, a casa segurada, a mesma sala, o jogador em cima), a volta do dado, a chamada à sala, as três animações genéricas.
- **`types.ts`:** `Room.troca?: boolean`, `Room.casas?(): Casa[]` (id, espécie, família, ponto, raio, `conteudo()`, `segurada()`), `Ctx.troca`.
- **`inscription.ts`:** trocar os glifos de dois painéis (cada palavra já é um painel com textura própria: custo pequeno) e avisar a sala; o caderno
  não muda (as palavras são as mesmas).
- **`die.ts`:** o toque da face 4 numa casa (como o encaixe e a mira de fogo), a volta sozinha, `PHYS[4]` (hoje as faces 4 a 6 caem na física do Eco;
  sugestão: meio-termo, como o Fogo). **`painel.ts`/auto-mira:** as casas como alvos com a face 4 na mão. **Recusa:** limpa a marca.
- **Verificador:** `tools/verify_troca.mjs` (as regras 1 a 6 e os casos-limite).

---

## 3. Deslizar (face 5 · ENTÃO)

### 3.1 As regras
1. **Posto, depois empurrado.** O dado com a face ENTÃO, arremessado ou posto numa **parada**, fica parado nela: é o começo do rastro (um anel de luz
   embaixo dele). Com ele parado ali e o ENTÃO também na mão, **AGIR mirando outra parada empurra o dado**: ele **desliza** até ela (2,5 m/s, sem
   quicar) e para; o caminho fica aceso: o **rastro**. Empurrado de novo, o rastro cresce (A → B → C...). AGIR sem mirar uma parada, ou com outra face na
   mão, é o recolher de sempre (com o DE NOVO, o eco: regra 4). Não se empurra o dado em voo, sendo posto ou voltando.
   - **Por que esse gesto:** ENTÃO liga duas coisas numa ordem; o dado as liga correndo de uma à outra, e o caminho que ele fez é a ordem (o §7e: «o
     dado corre por um trilho deixando um rastro»). Mirar o destino tira a física do acaso: o mesmo empurrão dá sempre o mesmo rastro (o verificador
     enumera; erro de mão não vira erro de ideia).
2. **Só desliza no polido.** O dado desliza no chão polido (reto, até a parada mirada) e nas calhas (seguindo a calha; nas bifurcações, para onde a
   agulha aponta; numa calha o empurrão nem precisa de mira: o dado desce até a próxima parada dela). Em pedra áspera ele não sai do lugar. **Para na
   primeira parada do caminho** (não se pula uma peça). Se no caminho há outra coisa (parede, borda, degrau, buraco, uma coisa solta), ele não sai.
   - **As paradas:** as **peças** que a sala declara (braseiro, placa, sino, laje de máquina, alavanca, frase acendível, eco mudo) e os **marcos**
     (anéis talhados no polido, que só passam o acontecimento adiante: servem para dobrar o rastro e alongá-lo). Tudo discreto, para a conta fechar.
   - O polido é do lugar (o capítulo 5 é «o abismo polido», `docs/cap5/arte.md`): a regra nasce do chão, não de um aviso.
3. **A, então B.** Quando uma peça do rastro **acontece**, um pulso de luz sai dela pelo rastro, na mesma velocidade em que o dado deslizou (a âncora de
   tempo: o pulso se vê correndo), e ao chegar **dispara** a próxima: ela faz o verbo dela; se com isso ela acontece, o pulso segue.
   - **Peça de estado** (braseiro, laje, alavanca, frase): acontece ao passar de desligada a ligada (o braseiro pega fogo, a laje sobe, a alavanca vira, a
     frase acende); disparada, liga (acende, sobe, vira; a frase acesa é dita, e se é uma ordem que a Casa cumpre, a Casa cumpre). **O que já está
     ligado não acontece de novo** e o pulso para ali (a mesma lei do tribunal do cap. 3: o que já arde não se vê acontecer).
   - **Peça de instante** (a placa sem peso, o sino, o eco mudo): acontece toda vez (a placa afunda, o sino toca, o eco faz o gesto); disparada, dá um
     baque (a placa afunda ~0,6 s e volta), toca, faz o gesto uma vez. A placa com peso em cima está ligada: não dá baque e segura o pulso.
   - **Qualquer causa vale:** a mão, outra face, o eco, a Casa, uma troca, outro rastro.
   - **Uma peça em dois lugares** (no mesmo rastro ou nos dois): o pulso sai de cada lugar dela para o seguinte. **Um laço vale** (dois rastros em roda,
     ou o rastro que volta a uma placa): com peças de instante, é um relógio no tempo do rastro; com peças de estado, para sozinho.
4. **Dura enquanto o dado está na ponta.** O rastro vive enquanto o dado está parado na última parada; recolhido, apaga em ~0,7 s (um pulso no meio do
   caminho some sem disparar). **O eco do ENTÃO:** recolher na ponta com o DE NOVO na mão deixa o eco ali, e ele segura o rastro inteiro (o eco lembra o
   rastro, não só o ponto); o dado fica livre. No máximo dois rastros vivos: o do dado e o do eco. Um eco novo em outro lugar apaga o rastro do velho.
   **Decidido pelo Pedro (23/12): vale assim.**
5. **Não faz:** não dispara a porta nem o gesto de julgamento (a Casa julga quando o jogador pede: 8.3); não leva nada do dado (o dado de ENTÃO é leve e
   não acende: numa placa, não pesa; num braseiro, não acende; só desenha a ordem); não desliza em pedra áspera, não sobe degrau, não pula peça; não
   atravessa salas; não liga palavras (uma frase é uma parada inteira); a peça riscada pelo NÃO nem recebe nem passa.
6. **O que a sala vê:** `ctx.entao` (as paradas de cada rastro vivo e os disparos). A sala só dá, em cada peça, `ativa()` e `disparar()`.

### 3.2 Com as outras faces
- **Fogo:** a cadeia acende braseiros longe, em ordem, sem o jogador. Acender a 1ª com o Fogo pede o dado na mão: o rastro precisa do eco (ou a 1ª
  acontece por outra causa: a alavanca puxada com a mão, a Casa, uma troca de fogo). Braseiros acesos não acontecem de novo: **cada corrida de fogo é
  uma vez só** (para repetir, a recusa, ou tirar o fogo com a Troca).
- **Peso:** as placas dão baques; uma máquina de dente (catraca, contador) conta os baques. O peso que fica (o dado ou o eco de Peso, uma pedra) liga a
  placa e segura o pulso: o peso vira o «freio» da cadeia.
- **Eco:** segura o rastro (regra 4). O eco **não é parada**: o dado desliza através dele. O eco de Peso numa placa, ou o de Fogo numa vigília, deixam
  a peça ligada, e a cadeia para nela.
- **giz:** a frase completada a giz e aceita pela Casa (acesa) acontece: «a sentença, então o fogo» com as próprias mãos (a linha 5; o jogo não diz).
- **Troca:** 2.2 (o rastro é do lugar; trocar o fogo recarrega).
- **NÃO (cap. 6):** o dado de NÃO num trecho do rastro o corta (o pulso não passa ali); numa peça, ela não acontece e não passa; no eco que segura um
  rastro, o rastro para enquanto o eco estiver riscado.

### 3.3 Casos-limite
- **Deslizar uma ordem que inclui o eco:** o eco não entra na ordem (não é parada; o dado passa por ele). Se o eco segura uma peça ligada (Peso numa
  placa, Fogo numa vigília), a cadeia para ali.
- Dois rastros que se cruzam no chão: nada acontece no cruzamento (só as paradas contam).
- **Dois pulsos que chegam à mesma peça no mesmo instante são um só** (ela acontece uma vez): sem isto, um rastro que volta sobre si dobraria os
  pulsos a cada volta. (23/12, visto no motor.)
- **O rastro acende sem queimar o dado:** a peça que pega fogo pela cadeia usa `light(true, true)` e `ctx.sfx('spread')`; o `ignite` é do dado que
  queima, e o devolve para a mão (apagava o rastro no meio; visto na s1, 23/12).
- Duas causas no mesmo quadro: os pulsos andam pelo tempo; empate no mesmo quadro se resolve pela ordem do rastro (o verificador fixa).
- O jogador sai da sala: o dado volta sozinho e o rastro dele apaga; o do eco fica até o próximo eco.
- A recusa: os dois rastros apagam, o dado volta, o eco se desfaz (C7).
- O dado da ponta em cima de uma placa e a placa recebe um pulso: ela dá o baque (o dado de ENTÃO não pesa e não a segura).

### 3.4 Como se usa e o que a interface mostra
- **Empurrar** é AGIR (E; o A do controle; no celular, o botão de recolher, que ganha a 2ª linha «EMPURRAR», como o «DEIXA O ECO» do §219). O aviso de
  ação, com o dado de ENTÃO parado, o ENTÃO na mão e a mira numa parada: **«Empurrar» · «Push» · «Empujar»** (sem conferir se o caminho está livre:
  quem responde é o dado, que não sai).
- **No mundo:** o dado deslizando deixa o rastro (pontos de luz rentes ao chão, na cor da face, com um fluxo lento de A para B: a direção se lê sem
  glifo); o anel embaixo do começo; o pulso, mais claro, correndo quando algo acontece; os marcos como anéis talhados no polido.
- **Na tela:** a plaquinha da face 5 (o glifo ENTÃO no dado é novo, `faceglyph.ts`; o material, do cenógrafo: sugestão, o violeta polido do capítulo
  com um rastro de reflexo). O rastro não vai para a tela.

### 3.5 Os puzzles que ela abre (nenhum repete os caps. 1 a 3)
1. **Onde eu não estou:** duas coisas que têm de acontecer juntas, ou com o jogador em outro lugar (de pé numa placa longe, atrás de uma grade que
   fecha): a cadeia faz por ele. Cai: «eu tenho de estar lá». Até aqui tudo acontecia pela mão; o eco só segura, não faz acontecer.
2. **A corrida:** dois rastros que saem da mesma peça (o do dado e o do eco); quem chega primeiro é o mais curto, e os marcos alongam; a porta lê a
   ordem dos acontecimentos. Cai: «a ordem é a ordem em que eu ligo» (a do cap. 1, das mãos). A ordem vira geometria e tempo.
3. **O abismo** (a ideia 17 do Pedro): o dado desce as calhas do abismo, com agulhas de glifo nas bifurcações, montando a cadeia sem ver o caminho
   inteiro (as calhas só aparecem à luz de cada braseiro que a cadeia já acendeu); a frase da beira diz a ordem. Inf 2 a 3.
4. **A sentença, então o fogo** (giz + ENTÃO): frases completadas a giz disparam frases; a Casa cumpre leis em seqüência, e cada lei cumprida muda o que
   a seguinte encontra. A língua como programa (a linha 5, nunca dita).
5. **O relógio:** um laço de placas faz um baque no tempo do rastro; uma catraca (ou o Contador, contando em base 6, `IDEIAS_PUZZLES.md` 14) pede N
   baques enquanto o jogador faz outra coisa. Cai: «cada coisa acontece uma vez» (a lei da borda), que vale só para as peças de estado.

**A sala de descoberta (s1, faixa 2), o esboço:** uma alavanca perto da entrada, um chão polido e, do outro lado de uma grade que o jogador não passa,
um braseiro; o dado desliza por baixo da grade (o polido segue), e puxar a alavanca acende o braseiro longe (o uso que se vê). A saída pede dois
braseiros numa ordem, e o caminho reto da alavanca passa primeiro pelo errado: o rastro tem de dobrar num marco (ou começar no outro braseiro).

### 3.6 O custo de motor (o maior dos três)
- **Novo `engine/entao.ts`** (~600 linhas): o empurrão (a ação, a prioridade do AGIR), o deslizar (movimento por script, reto no polido ou pela
  polilinha da calha, a 2,5 m/s; para na primeira parada; não sai se o caminho não está livre), o desenho do rastro, a lista de paradas, o barramento
  de acontecimentos (borda, pulsos com tempo, laços, empates), a posse do rastro (o dado ou o eco), o corte pelo NÃO; a recusa e o recolher limpam.
- **`types.ts`:** `Room.entao?: boolean`, `Room.polido?` (retângulos) e `Room.calhas?` (polilinhas com agulhas), `Room.paradas?(): Parada[]` (id, ponto,
  tipo estado/instante/marco, `ativa()`, `disparar()`), `Ctx.entao`.
- **Os kits** ganham `ativa`/`disparar`: os braseiros (`rooms/fire.ts`, `c3kit.ts`), as placas (`pesoFisica.ts`: o baque), os sinos (o kit de Domingo),
  as frases acendíveis.
- **`eco.ts`:** o eco passa a lembrar **o ato** do dado (o rastro que segurava; serve também ao NÃO): uma mudança pequena no `EcoNow`.
- **`die.ts`/`input.ts`:** o empurrão antes do recolher; `PHYS[5]` (sugestão: cai e fica, leve). **Auto-mira:** as paradas, com a face 5 na mão.
- **Verificador:** `tools/verify_entao.mjs`.

---

## 4. Atravessar (face 6 · NÃO)

### 4.1 As regras
1. **Um toque que fica.** O dado com a face NÃO, arremessado ou posto, ao tocar uma coisa **riscável** entra nela até o meio e fica **cravado**
   (translúcido, com um risco de luz que corta a coisa de lado a lado). Enquanto ele está ali, a coisa **não é**: não vale, não pesa, não arde, não é
   sólida, não segura, não manda. Recolhido, ela volta a ser. Cravado numa frase, ele fica no fim dela (no lugar da marca, sem tirá-la), e o risco corre
   da primeira palavra até ele: é o «... NÃO» da frase riscada, sem escrever nada. **[PEDRO 4]**
   - O dado se crava na **primeira** coisa riscável que toca no voo. Tocar o que não é riscável: é um dado comum (quica, para, recolhe-se). Tocar uma
     frase com CONFIRMADO: **quica** (o NÃO não atravessa o confirmado, ao pé da letra).
   - **Por que esse gesto:** NÃO pede uma coisa só; o dado é o próprio risco, e vale enquanto está ali, como o Peso pesa enquanto está na placa. Um dado,
     uma riscada; com o eco, duas.
2. **Riscável é o que foi dito.** Na Casa dizer é fazer; o NÃO desdiz. **[PEDRO 3]**
   - **a. Uma frase talhada sem CONFIRMADO.** Riscada, ela não diz nada: é como se não estivesse escrita. A ordem que a Casa cumpria para; **o que a
     frase segurava, solta, e vai para onde o peso manda** (o contrapeso à vista, como no cap. 2); o que ela sustentava (a lâmina cujo estrato é a frase,
     no quadro do cap. 6) não é (atravessa-se). **A porta cuja frase está riscada não abre**: uma frase riscada não fica verdadeira nunca.
   - **b. Uma coisa com nome talhado nela** (o nome é uma frase de uma palavra): a coisa não é: o jogador e o dado passam por ela, não pesa, e o que
     estava em cima dela cai.
   - **c. O efeito de uma face** (o que um dado disse): o fogo de um braseiro (apaga, e enquanto riscado não acende: «não acender» é apagar, Pedro); o
     peso numa placa ou num prato (a placa não conta o que tem: sobe); um eco, o do dado ou um mudo (para de fazer o que faz, sem se desfazer); um rastro
     do ENTÃO (o pulso não passa ali).
   - **Não é riscável:** a rocha e a obra sem escrita (ninguém disse a parede: o NÃO não atravessa o que nunca foi dito); o CONFIRMADO (C4); o giz (C3:
     o giz se apaga com a mão, não se risca); o jogador; o próprio dado.
3. **Dura enquanto o dado está cravado.** Uma riscada do dado; com o eco, duas: recolher com o DE NOVO na mão deixa o eco cravado ali, e ele segura a
   riscada (o eco lembra O QUE estava riscando, 3.6).
4. **O que volta não volta em cima de ninguém.** Se o jogador (ou uma coisa) está dentro do que volta a ser sólido quando o dado sai (ou o eco se
   desfaz), a coisa espera translúcida até ficar livre, e então volta. Riscar o chão de baixo de si é cair (a queda de sempre: volta à entrada, não é
   tentativa, a menos que a sala diga que é o julgamento).
5. **O que aconteceu por causa dela fica.** A riscada se desfaz; o efeito físico, não: a pedra que caiu pelo chão riscado continua lá embaixo quando o
   chão volta. O que a frase soltou fica onde o peso o levou, até alguém o levar de volta.
6. **O que a sala vê:** `ctx.nao` (o que está riscado agora, pelo dado e pelo eco).

### 4.2 Com as outras faces
- **Fogo:** apagar sem esperar (a primeira vez no jogo que o jogador apaga um fogo que quer); a escrita que só aparece à luz some enquanto; a cal, que
  se lê no escuro (O Escuro, cap. 1), aparece. Um braseiro riscado não acende por Fogo, por rastro nem por troca.
- **Peso:** tirar o peso sem tirar a pedra; riscar o chão de uma pedra para ela cair onde o jogador não alcança (e ficar lá: regra 5).
- **Eco:** o eco do NÃO segura uma riscada. **Negar um eco** (o dado cravado nele): o eco para de fazer enquanto (o peso dele não conta, o fogo dele
  apaga, o rastro dele para, a casa dele deixa de estar segurada), e volta a fazer quando o dado sai; ele não se desfaz (desfazer é outro eco).
- **Troca:** a casa riscada não troca; a frase riscada não tem palavra a trocar enquanto riscada.
- **ENTÃO:** o corte (3.2). Com os dois rastros e as duas riscadas, a cadeia se edita por subtração.
- **giz:** nada (C3).

### 4.3 Casos-limite
- **Riscar o eco quando o dado sai para fazer outro eco:** recolher o dado de NÃO com o DE NOVO na mão faz nascer o eco do NÃO ali, e o eco velho
  (o que estava riscado) se desfaz pela regra do «um por vez»: o novo fica riscando um vazio. Não é armadilha: é o que as regras dizem, e o
  verificador confere.
- Riscar a frase da porta: a porta não abre (a hipótese que cai na sala de descoberta).
- Riscar uma frase que termina em BOATO, PERGUNTA ou MEMÓRIA: riscada (nenhuma delas é confirmada); a marca fica à vista.
- O dado cravado numa lâmina e o jogador sai da sala: o dado volta, a lâmina volta (ninguém dentro).
- Riscar uma coisa que está num prato: o prato não a conta; o que estava em cima dela cai no prato (e conta).

### 4.4 Como se usa e o que a interface mostra
- O gesto é o de sempre (arremessar ou posicionar); nenhum botão novo. Recolher, com alguém dentro, recolhe (a coisa espera: regra 4).
- **No mundo:** o dado translúcido cravado; o risco de luz atravessando a coisa (na cor da face, nunca o dourado da escrita acesa nem a cal); o que
  não é: o sólido vira contorno de pontos, o fogo vira brasa morta com um fio de fumaça, a placa sobe, a frase escurece com o risco; o quique no
  confirmado, com uma faísca.
- **Na tela:** a plaquinha da face 6 (glifo novo no dado; o material, do cenógrafo: sugestão, o branco-cinza da escrita do cap. 6 com o traço de lado a
  lado). Nada mais.
- **A física do arremesso** (`PHYS[6]`, sugestão): voa reto e cai pouco, para o atravessar ler como atravessar.

### 4.5 Os puzzles que ela abre (nenhum repete os caps. 1 a 3)
1. **As lâminas:** um labirinto de lâminas com estratos de frase (o quadro do cap. 6); as confirmadas não se atravessam; o dado e o eco são duas
   passagens abertas por vez, e o que volta atrás de quem passou (com a espera de segurança) decide a ordem. Cai: «o NÃO abre caminho», porque riscar a
   frase de uma lâmina também solta o que ela segurava (a ponte do outro lado).
2. **A lei riscada:** um quadro de leis sem marca que a Casa cumpre (e que brigam entre si); risca-se no máximo duas; o que a Casa faz com as que sobram
   é o mundo que a porta lê. Cai: «riscar a lei que me atrapalha». Não é o boato/verdade do cap. 1: aqui não se julga se a frase é verdade, escolhe-se o
   que desdizer.
3. **O peso que não pesa:** riscar o peso de uma placa sem tirar a pedra, e riscar o chão de uma pedra para ela cair onde importa; a riscada se desfaz e
   a queda fica. Cai: «recolhido o dado, tudo volta» (regra 5).
4. **O corte** (NÃO + ENTÃO): uma cadeia que é da Casa (calhas e rastros fixos da sala) faz a coisa errada; não se pode refazê-la, só cortar; com dois
   cortes (o dado e o eco), escolher onde, e quando um corte tem de sair para o pulso passar. A máquina editada por subtração.
5. **Apagar para ver** (o hábito do cap. 1 ao avesso): a Casa mantém tudo aceso por leis; a frase da porta só se lê em cal, no escuro, e o escuro só
   existe onde duas riscadas o fazem; ler a frase aos pedaços, de par em par. (Um tipo do cap. 1 que volta, mas derrubando a hipótese dele: lá, a luz
   mostrava; aqui, é o escuro feito à mão. `DIFICULDADE.md` §4, «repetir um tipo».)

**A sala de descoberta (s1, faixa 2), o esboço:** no caminho, uma lâmina com uma frase sem marca: o dado se crava, a lâmina vira contorno, passa-se (o
uso que se vê; recolhido do outro lado, ela volta). A porta da saída fica atrás de uma grade que uma placa segura fechada, e na placa há uma pedra
pesada fora do alcance; a frase da porta, à vista, convida o hábito («riscar a porta»): riscada, a porta não abre. O que abre é riscar o **peso** da
placa (o efeito de outra face): a grade cai. As duas metades da face numa sala só: a frase e o efeito.

### 4.6 O custo de motor
- **Novo `engine/nao.ts`** (~400 linhas): o cravar (a primeira riscável no voo; o quique no confirmado), o «não é» (a sala e os kits), a espera de
  segurança, o recolher que desfaz, o eco que segura; a recusa limpa.
- **`die.ts`:** o filtro de colisão da face 6 (entrar na caixa riscável em vez de quicar; quicar no confirmado), `PHYS[6]`.
- **`types.ts`:** `Room.nao?: boolean`, `Room.riscaveis?(): Riscavel[]` (id, volume, `confirmado`, `riscar(on)`), `Ctx.nao`. As salas já devolvem
  `rects()` e `boxes` que mudam (grades, lajes); a coisa riscada sai dos dois enquanto riscada.
- **Os kits:** o braseiro riscado (fire.ts, c3kit.ts), a placa que não conta (`pesoFisica.ts`), o eco riscado (`ecoEm` diz que ele não faz), o rastro
  cortado (`entao.ts`).
- **Verificador:** `tools/verify_nao.mjs`.

---

## 5. A tabela das interações (quem age em quem)
| a face → em | Fogo (o aceso) | Peso (o que pesa) | o eco | o giz | uma casa trocada | um rastro | uma riscada |
|---|---|---|---|---|---|---|---|
| **Troca** | move o fogo (casa de fogo) | move a coisa pesada, os dois pratos no mesmo quadro | não troca; segura a casa | não é casa | (troca de novo) | o rastro fica no lugar | casa riscada não troca |
| **ENTÃO** | acende em cadeia (uma vez só) | baques; o peso que fica freia | segura um rastro; não é parada | a frase aceita dispara | dispara o que estiver na parada | dois no máximo; laços | a peça riscada não passa |
| **NÃO** | apaga enquanto | tira o peso enquanto; derruba pelo chão riscado | para o eco enquanto | não se risca | (não desfaz trocas) | corta enquanto | (uma de cada: dado e eco) |

## 6. As perguntas do pedido, respondidas
- **Troca com um eco?** Não: o eco não é coisa em casa, e a casa em que ele está fica segurada (2.1, regra 4). Riscado o eco, a casa solta (4.2).
- **Negar um eco?** Sim: o dado de NÃO cravado no eco o faz parar de fazer, sem desfazê-lo; tirado o dado, ele volta a fazer (4.2). O eco do NÃO num
  eco não existe (um eco por vez: 4.3).
- **Deslizar uma ordem que inclui o eco?** O eco não é parada: o dado passa por ele e a ordem não o inclui. Ele entra na ordem indiretamente: segurando
  uma peça ligada (que para a cadeia) ou segurando o rastro inteiro (3.3).
- **O eco das novas faces?** Troca: não há (o dado não para). ENTÃO: o eco segura o rastro. NÃO: o eco segura a riscada. O DE NOVO continua sendo a
  única face que age com a face na mão sobre o dado lá fora.
- **E o capítulo 7?** A parede lisa é giz (C3): nenhuma face age no quadro. Cada marca dos finais teve o seu capítulo de prática (o DE NOVO no 3, o
  NÃO no 6, o CONFIRMADO o jogo inteiro), e o dado de NÃO nunca escreve NÃO numa frase (risca, regra 1): nenhuma regra empurra um final.

## 7. O que muda nas salas velhas (e os segredos de volta)
**Por padrão, nada** (C1): nos caps. 1 a 3, o dado com a face 4, 5 ou 6 é um dado comum (a Troca não marca, o ENTÃO não empurra, o NÃO quica), como o
DE NOVO nos caps. 1 e 2 (§192, regra 6). Nenhum puzzle resolvido se desfaz e nenhum verificador antigo muda.
**Os segredos de volta** (estilo Metroidvania; do cap. 4 dá para voltar à Biblioteca, `IDEIAS_PUZZLES.md` 20): cada um é uma peça nova e pequena,
declarada só para ele, que não toca o estado de puzzle nenhum, e entra com a planta do capítulo da face (os candidatos abaixo não estão aprovados):
- **Troca:** o **Museu dos Nomes** (Biblioteca): os nomes talhados nos pedestais e as coisas; «um nome sem dono desequilibra tudo» (`HISTORIA.md` B10,
  plantado para o cap. 4). Restrição de história: o pedestal vazio da CHAVE continua pendendo em qualquer arranjo (a chave só volta no final Cumprir);
  depende da decisão em aberto sobre o 2º pedestal CHAVE (`HISTORIA.md` L, item 1).
- **ENTÃO:** **O Fogo que Corre** (cap. 1, sala 20; os autos dele dizem SEGUIR, plantado para o cap. 5, `HISTORIA.md` D3): as canaletas como calhas;
  *(feito: `docs/cap5/puzzles.md` §17; ali o empurrão leva o dado canaleta abaixo **e acima**, detalhe do enigmista: quem o move é o empurrão, não o peso)*;
  **a capa polida da C8** (cap. 2, Mirante): um polido em que o dado desliza (a gema `c8` já é de lá; o segredo novo daria uma folha, não gema);
  **Domingo** (cap. 3): o quinto sino, o caído, como peça (sem tocar a partitura do puzzle).
- **NÃO:** **as grades «para depois» do cap. 3** (a escada de serviço da s14 até a ponte; o portão da escada de serviço na ponte 5→6): talhar nelas, já,
  **FECHAR** sem marca (palavra do cap. 6: avistada e não lida até lá, como a abertura ilegível de propósito, `LINGUA.md`); no cap. 6 o NÃO risca, a
  grade se abre enquanto, e uma lingueta do outro lado a prende aberta (o atalho fica). **[PEDRO 6]** **O Escuro** (cap. 1, sala 17): riscar fogo para
  ver uma cal que só o escuro mostra.

## 8. A régua: a sorte, os oráculos e o julgamento
### 8.1 O que cada face faz com a sorte (L1)
- **Troca:** o espaço é o das permutações alcançáveis (cinco palavras de uma família: 120 arranjos; duas famílias de três: 36). Toda troca se desfaz
  trocando de novo: o testador cego anda à vontade se o julgamento for barato. A conta tem de vir da montagem cara (alcançar as casas, os estados do
  meio que fecham caminho) e do julgamento à parte.
- **ENTÃO:** o espaço é o das seqüências de paradas (oito paradas: 109 600 rastros de um; com dois rastros, ~1,2 × 10¹⁰). O espaço sobra; o cuidado é o
  oráculo (8.2).
- **NÃO:** o espaço é pequeno por natureza (no máximo duas riscadas ao mesmo tempo: dez riscáveis dão 56 estados). Toda sala de NÃO precisa de
  seqüência (sala de espaço, medida pelo andarilho) ou do espaço de outra face.

### 8.2 Os oráculos a vigiar (a consequência física que dispensa pensar)
- **Troca:** a ordem que a Casa cumpre na hora mostra o que cada troca faz. Isso é a mecânica e ensina a palavra; a sala não pode ser «achar o que
  cada palavra faz»: o puzzle é o plano (a doadora, a ordem das trocas). O quique da família é ensino de glifo (L2 permite).
- **ENTÃO:** rodar a cadeia mostra a ordem. Por isso as peças de estado são de uma vez só (cada corrida é uma tentativa), e a porta lê o que aconteceu
  (a história dos acendimentos), não o que se vê no fim.
- **NÃO:** riscar e recolher é de graça; o que uma riscada faz se vê na hora (é o ensino). A dificuldade fica em quais duas, em que ordem, e no que fica
  depois (a regra 5).

### 8.3 O gesto de julgamento
Montar (trocar, empurrar, riscar) nunca é tentar. **Recomendação: «Tentar abrir» na porta** nos capítulos 4 a 6, o gesto que o cap. 3 já usa (s6, s12,
s17): a Casa lê a frase da porta como ela estiver e o mundo como estiver, e aceita ou recusa (L3). Uma sala de ENTÃO pode declarar que a **corrida** é o
julgamento (a porta julga quando a última peça da ordem acontece, como a última ignição do cap. 1); aí a corrida é de uma vez só e a recusa reseta.

### 8.4 A curva
Pela §4 da régua: uma ou duas salas de descoberta por face (faixa 2, os esboços acima), e logo faixa 3 com as faces juntas (Troca com Peso e Eco no cap.
4; ENTÃO com Fogo, Peso, Eco e Troca no 5; NÃO com tudo no 6). A hipótese que cada face derruba logo de saída: **Troca**, «a palavra que falta se
escreve» (o giz do cap. 2): aqui nenhuma palavra é nova, e cada troca muda duas frases; **ENTÃO**, «a ordem é a das minhas mãos» (o cap. 1); **NÃO**,
«riscar a porta abre».

## 9. O custo de motor (o resumo)
| o quê | novo | mexe em | tamanho | verificador |
|---|---|---|---|---|
| Troca | `engine/troca.ts` | `die.ts` (o toque, a volta), `inscription.ts` (trocar painéis), `types.ts`, auto-mira, recusa | médio (~350 linhas + as animações) | `verify_troca.mjs` |
| ENTÃO | `engine/entao.ts` | `die.ts`/`input.ts` (o empurrão), `eco.ts` (o ato), os kits (braseiros, placas, sinos, frases), `types.ts`, auto-mira | grande (~600 linhas + os adaptadores) | `verify_entao.mjs` |
| NÃO | `engine/nao.ts` | `die.ts` (o filtro de colisão), `eco.ts` (o ato), os kits, `rects`/`boxes` das salas, `types.ts`, auto-mira | médio (~400 linhas) | `verify_nao.mjs` |
| comum | | `scene.ts` (`PHYS[4..6]`), `faceglyph.ts` (os glifos 5 e 6 no dado), `facechip.ts` (as plaquinhas 4 a 6), `progress.ts` (os marcos `deslizar`, `atravessar`; o `troca` já existe), o altar (`c2altareco.ts`, já com opções), o caderno (as faces), `FACE_THOUGHT` 5 e 6 (narrador), os sons (sonoplasta), «Empurrar» nos três idiomas | pequeno | |
Se o Pedro quiser, cada face ganha o tutorial guiado da 1ª sala, como o do Eco (§219), feito depois que a sala existir.
**Ordem de fazer:** a planta do capítulo 4 (regra acima das outras); depois o motor da Troca com as duas primeiras salas (como o Eco, §192); o ENTÃO e o
NÃO só com as plantas dos capítulos 5 e 6. O ajuste no `eco.ts` (lembrar o ato) entra com o ENTÃO.

## 10. Para o Pedro (o que muda algo já decidido)
**Decidido pelo Pedro (16/12): 1 e 2 como recomendado** (o CONFIRMADO tranca a Troca; a Troca não troca as marcas). O 5 foi decidido em 23/12 (planta do cap. 5) e o
**3, o 4 e o 6 em 24/12, como recomendado** (planta do cap. 6).
1. **O confirmado também tranca a Troca** (C4). Estende «NÃO não atravessa o confirmado» à Troca. Ganho: uma lei só para o que está talhado com a marca
   (não se mexe), e a s4 do cap. 6 (a sentença dela) deixa de ensinar uma regra nova e passa a mostrar o que a regra quer dizer para ela. Alternativa:
   a Troca mexe em confirmadas, e só o NÃO esbarra nelas.
2. **A Troca não troca as marcas** (2.1, regra 4). O §7c diz «duas palavras»; as marcas ficam de fora porque trocar um CONFIRMADO seria falsificar (o
   erro do Juiz, à mão do jogador) e trocar o PERGUNTA da pedra de origem por um BOATO desfaria a pergunta de origem no cap. 4. Alternativa: as marcas
   trocam entre frases sem CONFIRMADO (abre puzzles, e o narrador teria de vigiar a pedra de origem).
3. **O NÃO só risca o que foi dito** (4.1, regra 2): frases talhadas, coisas com nome e efeitos de face; a rocha e a obra sem escrita não. O §7c dizia
   «torna algo intangível»; isto diz o quê. Sem esta lei, o dado de NÃO atravessaria qualquer parede e quebraria toda sala.
4. **O NÃO risca a frase sem escrever NÃO** (a marca fica; o risco corta), e no cap. 6 toda frase talhada sem CONFIRMADO é riscável. Por isso **as
   linhas da acusação nunca podem ser talhadas** nos estratos do cap. 6 (o quadro de arte as usou como desenho): seriam riscáveis, e o jogador treinaria a
   absolvição nas próprias linhas. Elas continuam a giz (C3). Para o cenógrafo e o narrador.
5. **O rastro do ENTÃO dura enquanto o dado está na ponta** (3.1, regra 4), como o Peso e o NÃO; o eco segura um segundo. Alternativa: um rastro só, que
   dura até o próximo, como o eco (mais simples; perde a decisão «o eco segura o rastro ou a placa?», que é onde o capítulo 5 fica difícil). O enigmista
   recomenda «enquanto».
6. **FECHAR talhado já nas grades «para depois» do cap. 3** (seção 7), para os atalhos do cap. 6. É arte e uma palavra avistada; as salas do cap. 3
   ainda estão atrás do `?cap3=1`.

**Decidido pelo enigmista (regra das decisões de detalhe; o Pedro pode trocar):** os dois toques da Troca com a volta sozinha do dado; a família da
moldura como lei da troca de palavras; a casa vazia vale para coisas e fogo, não para palavras; o empurrão por AGIR com mira e as paradas discretas; a
velocidade do deslizar e do pulso (2,5 m/s); peças de estado e de instante; o dado de NÃO que se crava na primeira riscável; a espera de segurança; o
que aconteceu por causa de uma riscada fica; «Tentar abrir» como o julgamento recomendado; «Empurrar» · «Push» · «Empujar».
