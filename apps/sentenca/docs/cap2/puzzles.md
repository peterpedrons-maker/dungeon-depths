# Capítulo 2 · Peso · «PENA IGUAL CRIME BOATO» · os puzzles (FASE 1, projeto do `enigmista`; **2ª rodada**, com as decisões do Pedro de 29/11)

> **Nada daqui está no jogo.** É o projeto das 18 salas, dos segredos e do que o motor precisa ganhar. Toda sala de puzzle tem verificador em
> `tools/verify_c2_*.mjs` (Node puro, termina com OK ou FALHOU). Os textos são do `narrador` (`docs/cap2/textos.md`); o som, do `sonoplasta`
> (`docs/cap2/som.md`); a arte e a planta, do `cenógrafo` (`src/scene/peso.ts`, `rooms/cap2estilo.ts`). Onde algo depende de outro, está marcado
> **[narrador]**, **[cenógrafo]**, **[motor]**; as decisões do Pedro estão na seção 6.
> **O que o Pedro decidiu (29/11):** as 18 salas, aprovadas; a gramática do Peso (1.2 e 1.4), aprovada como está; as 11 decisões da seção 6, todas
> como recomendadas (a 3 também: o erro mostra o lado); **a régua não precisa ir de 1 a 10** («pode subir um pouquinho já»); e **todo puzzle mistura
> o Peso e o Fogo**, menos as 2 ou 3 primeiras salas, que são só do Peso. Esta rodada aplica as duas últimas: a curva nova (0.1), as três salas de
> Peso refeitas para começar mais alto (s1, s2, s3), e as duas salas em que o Peso era só o «enviar» trocadas por salas em que ele entra na conta
> (s7, s10). As outras onze fichas de puzzle (s5, s6, s8, s9, s12 a s18) foram conferidas uma a uma (0.2) e já misturavam de verdade.
> Regras seguidas: a régua (`DESIGN.md` §17, que vale por conjunto de ferramentas, §91) só sobe da s3 em diante; s1 a s3 só Peso; da s5 em diante
> **toda** sala de puzzle pede o Peso e o Fogo **na dedução**; o giz chega na s9; o Eco no altar da s18 (`DESIGN.md` §84); o escuro é a punição (§49);
> nenhum puzzle empurra um final nem diz quem é o Escrivão (`HISTORIA.md` E2).

---

## 0. As 18 salas, de relance

| s | nome provisório | faces | nível | a ideia em uma linha | verificador |
|---|---|---|---|---|---|
| 1 | A Placa | Peso | **2** | o corredor ensina a placa; na sala as correntes cruzam: o dado vai na placa do outro lado da grade, posicionado pelo postigo dela | `verify_c2_placa` |
| 2 | Os Quatro Pratos | Peso | **3** | a 1ª metade mostra que o dado pesa como um GRANDE; a porta, travada, pede «IGUAL TRÊS PEQUENO»: o dado pesa junto com o pequeno preso no prato | `verify_c2_pratos` |
| 3 | O Contrapeso | Peso | **4** | o píer IGUAL fica em cima e é o único lugar que alcança o elevador; o dado nele ergue a ponte B, e recolhê-lo, de dentro, leva o jogador para cima | `verify_c2_contrapeso` |
| 4 | A Casa das Máquinas | (Peso + Fogo no segredo) | respiro 1 | área livre; a folha p20; o achado de E; a constelação C7 (gema) | `verify_c2_constelacoes` (C7) |
| 5 | A Lousa de Pedra | Peso + Fogo | 4 | escrever com peso: o fogo queima as cordas e as pedras caem nas placas; o dado é o último ponto, embaixo da pedra que não é dele (no jogo, `?cap2=1`) | `verify_c2_lousa_pedra` |
| 6 | As Gangorras | Peso + Fogo | 5 | o Fio de Fogo com calhas que viram: o peso decide para onde o fogo corre, e a que pende precisa do dado na mão para acender | `verify_c2_gangorras` |
| 7 | **A Balança Acesa** | Peso + Fogo | faixa 3 | **refeita (06/12, DESIGN §169):** sete braseiros pendurados; o Fogo derruba de dois jeitos (nas brasas cai ACESO, na corda à vista cai APAGADO); a balança pesa o que caiu, a lei conta o que arde; a porta não diz quantos (no jogo, `?cap2=1`) | `verify_c2_balanca_acesa` |
| 8 | **As Pontes Levadiças** | Peso + Fogo | faixa 3 | **refeita (06/12, DESIGN §170):** três pontes em contrapeso, cinco cordas em cadeia cada (a de cima leva as de baixo); o contrapeso da X e da Y fica numa caixa no alto com a ponte no fundo: ela só sobe passando do ponto, e se acerta pelo contrapeso que aparece; a Z fica IGUAL embaixo e sobe com o dado na volta; a placa julga «IGUAL TODOS» (no jogo, `?cap2=1`) | `verify_c2_levadicas` |
| 9 | A Volta à Biblioteca | Peso + Fogo (+ giz no fim) | 6 | o elevador de contrapeso até o 2º andar (queimar o PEQUENO, não o GRANDE); a cena do giz; o Museu que pesa nomes | `verify_c2_elevador` |
| 10 | **O Arquivo Alto** | Peso + Fogo + giz | faixa 3 | **refeita (06/12, DESIGN §167):** as frases que pesam: os boatos são doze tábuas de madeira nas bacias (pesam pelo tamanho); o Fogo queima a tábua e a tira do prato e da conta da lei; as frases ACENDER falam do próprio fogo; a lisa do CRIME (o giz lê); o boato verdadeiro tem de queimar (no jogo, `?cap2=1`) | `verify_c2_arquivo` |
| 11 | O Mirante dos Pesos | (as três no segredo) | respiro 2 | de cima, o salão de pesos; a Balança grande (o achado de PENA); a folha p24; a constelação C8 (gema; escondida embaixo de uma lona, refeita em 05/12) | `verify_c2_constelacoes` (C8) |
| 12 | A Lacuna | Peso + Fogo + giz | 7 | o giz escreve o NOME em «PEGAR PEDRA ▢ E PEDRA ▢»; o fogo acende a ordem e queima a corda que falta; o nome não é o peso | `verify_c2_lacuna` |
| 13 | A Lousa de Giz | Peso + Fogo + giz | 7 | o fogo derruba as pedras, o dado põe o último ponto, o giz risca as linhas: JULGAR (e a cruz MAIS é a armadilha) | `verify_c2_lousa_giz` |
| 14 | O Móbile | Peso + Fogo + giz | 8 | uma balança pendurada em outra; o fogo tira e põe pesos, «COLOCAR ▢ PEQUENO»: o número antes da coisa é quantidade | `verify_c2_movel` |
| 15 | A Balança que Fala | Peso + Fogo | faixa 3 | **refeita (06/12, DESIGN §166):** as cordas cruzadas: seis arcos com duas roldanas, uma coisa em cima de cada prato; a ALTURA pela regra da roda é a informação que falta (o CINCO não está em frase nenhuma); o leve recolhido só cai depois do par, no outro prato (no jogo, `?cap2=1`) | `verify_c2_cestos` |
| 16 | O Fio Pesado | Peso + Fogo + giz | 9 | escrever ESCREVER: o fogo põe os pontos (um braseiro de parede acende dois, por fora), o peso fecha as saídas e segura a que pende enquanto o fogo desce a parede, o giz risca a linha (no jogo, `?cap2=1`) | `verify_c2_fio_pesado` |
| 17 | O Ensaio | Peso + Fogo | faixa 4 | **refeita (06/12, DESIGN §165):** a Casa pesa duas vezes (as duas linhas da porta), a 1ª pesagem escolhida pela 2ª; três V, três coisas nos braços, o peso do QUATRO no fundo dele (no jogo, `?cap2=1`) | `verify_c2_ensaio` |
| 18 | A Balança Grande | Peso + Fogo + giz | faixa 4 | **no jogo (§160, §161):** a viga da PENA com dois pratos sobre a balança grande (tudo assenta); quatro cestos em V, o CINCO no braço do CRIME, duas pedras nos braços; a lisa do CRIME é o boato verdadeiro que falta (a lei DOIS); o altar do Eco (a linha 2, a face 1), a placa da porta e o fecho «DOIS · A Medida» | `verify_c2_balanca_grande` |

A régua, sala a sala: **2, 3, 4**, (R), 4, 5, 5, 6, 6, 6, (R), 7, 7, 8, 8, 9, 9, 10 (era 1, 2, 3, (R), 4, ...). A ordem dos tipos alterna espaço e lógica
(§91, item 1, ainda em aberto): espaço (1, 3, 8, 9, 16), escrever na grade (5, 6, 13), contas de peso (2, 12, 14), frases e balança (7, 10, 15,
17, 18). E o vocabulário inteiro do capítulo confere: `node tools/verify_c2_vocabulario.mjs` (seção 5).

### 0.1 A curva (2ª rodada): a mesma régua, começando mais alto
- **A escala é a mesma do §17**, com os mesmos números e as mesmas definições (1 = uma regra, a resposta à vista; 3 = duas regras juntas e é preciso
  deduzir; 4 a 5 = três camadas, planejar antes de agir; ...; 8 a 10 = combinações de tudo). Ela continua valendo **por conjunto de ferramentas**
  (§91): o 10 do capítulo 2 é o fim com Peso, Fogo e giz juntos, mais pesado que o Tribunal, que era o 10 só com o Fogo. Não criei uma régua nova
  nem continuei os números do capítulo 1 (11, 12...): a tabela só define até 10, e a s1 de uma ferramenta nova ganharia um número que não descreve a
  sala que o jogador vê.
- **O que muda é onde ela começa.** O capítulo 1 passou três salas no 1 e no 2 (o Poço, o Vestíbulo, a Lousa) porque o jogador não sabia nada. Quem
  sai do Tribunal já lê, já entende marcas, a lei da contagem e o Fogo. Uma sala de nível 1 («se puder ser vencida sem pensar, ainda é nível 1»)
  não ensina mais nada a ele: só gasta o tempo dele. Por isso **nenhuma sala do capítulo 2 fica no 1**.
- **Por que 2, e não mais, na s1.** A s1 é a 1ª vez que o dado pesa, e o jogador ainda está descobrindo o que o Peso faz (afunda? segura? passa por
  cima da grade? volta?). Uma sala de nível 3 ou mais na 1ª vez faria um erro de ideia parecer erro de leitura da física. O 2 é exatamente «uma
  regra e um detalhe não óbvio»: a regra no corredor, o detalhe (a corrente cruza) na sala. Daí a curva sobe um degrau por sala: **a s2 já pede
  dedução (3)** e **a s3 já pede planejar (4)**. O trecho só de Peso termina no 4, aonde o capítulo 1 só chegava na sala 7 (A Chama Curta).
- **Da s3 em diante só sobe** (§17): 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 8, 9, 9, 10. A s5 fica no 4 com a s3 porque é a 1ª sala que mistura as duas
  ferramentas (a camada nova é a mistura, não a lógica). O meio e o fim não mudam de número: as salas novas (s7, s10) foram projetadas para caber
  no lugar das antigas, no mesmo nível.
- **Em termos do capítulo 1**, para comparar: a s1 tem o tamanho da Lousa (sala 3, nível 2), a s2 o do Fio de Fogo (nível 3), a s3 o da Chama Curta
  (nível 4).

### 0.2 Todo puzzle mistura o Peso e o Fogo (a conferência pedida pelo Pedro)
A regra: o Fogo tem de ser parte da **dedução** (acender o braseiro do julgamento não conta), e, pelo mesmo critério, o Peso também (pôr o dado na
placa do julgamento não conta). Ficha por ficha:

| s | o que o Fogo decide | o que o Peso decide | a interação | veredito |
|---|---|---|---|---|
| 5 | quais cordas queimam (quais pedras caem em quais placas) | onde o dado é o último ponto | o fogo que queima a corda põe peso na placa | mistura |
| 6 | onde está a única ignição | quais gangorras virar e qual não virar | o peso decide para onde o fogo corre; a que pende obriga a ordem | mistura |
| 7 (antes) | quais três braseiros | nada: o dado na placa era o «enviar» | nenhuma | **trocada** (A Balança Acesa) |
| 7 (agora) | o que cai e COMO cai (aceso nas brasas, apagado pela corda): o peso e a verdade, por caminhos diferentes | o lado do dado e o peso dele (2) | a lei conta o que arde, a balança pesa o que caiu: o jeito de derrubar separa os dois conjuntos | mistura |
| 8 (antes) | qual corda queimar (ry, do lado da laje Y; rx e ry2, do contrapeso, matam a sala) | quais pontes segurar e em que ordem | o fogo muda o peso de uma ponte de vez | **refeita** |
| 8 (agora) | o corte de cada cadeia, e em que ordem (a laje antes do cesto: passar do ponto e acertar); o fogo ergue a X e a Y | o dado ergue a Z da entrada (a volta) e põe o julgamento na placa | o fogo muda o lugar da ponte, e o lugar decide o que o fogo e o dado alcançam (o contrapeso na caixa ou à vista) | mistura |
| 9 | queimar o PEQUENO e não o GRANDE | o dado de dentro da gaiola leva para cima | o fogo tira o peso certo para o dado vencer | mistura |
| 10 (antes) | quais três braseiros | nada: a placa era o «enviar» | nenhuma | **refeita** (a torção da s7) |
| 10 (agora) | quais tábuas queimam (o fogo tira o peso e a frase da conta, e muda a verdade das ACENDER) | o lado do dado; o peso de cada tábua (o tamanho) e o do CRIME (a lisa) | a contagem da lei e a balança se amarram pelo mesmo fogo | mistura |
| 12 | acender a ordem e queimar a corda do pequeno da direita (sem ela não dá) | o lado do dado | o fogo põe o peso que faltava | mistura |
| 13 | quais barras queimam (quais pedras caem) | onde o dado é o ponto | (como a s5, com o giz por cima) | mistura |
| 14 | quais cordas queimar (em cima soma, embaixo tira) e acender o COLOCAR | o prato do dado | o fogo põe e tira peso nas duas vigas | mistura |
| 15, 17, 18 | quais cestos caem (é a resposta) | o prato do dado (2 na conta) | o fogo escolhe os pesos, o dado fecha a soma | mistura |
| 16 | onde estão as duas ignições (F, o de parede, e o 2) | quais gangorras virar; segurar a que pende DEPOIS de acender | o peso fecha as saídas do fogo; o tempo do fogo dá o dado de volta para pesar | mistura |

Os respiros, a Biblioteca e as áreas livres ficam como estão; os segredos que já misturam: a C7 (Peso + Fogo), a C8 (as três), o elevador da s9.

### 0.3 Nada se repete sem subir (pedido do Pedro, 30/11; enigmista; DESIGN.md §142)
Um tipo de puzzle pode voltar, mas cada vez um pouco mais complexo. O capítulo se apoia em balanças (s2, s7, s10, s12, s14, s15), em cestos fechados
(s15, s17, s18) e na grade 3×3 (s5, C8, s13). **A escada dos cestos** (registro de 30/11; em 06/12 as três foram refeitas pela régua, cada uma com uma
ideia própria: a s15 lê a roda, §166; a s17 pesa duas vezes, §165; a s18 assenta duas vigas, §160; a tabela abaixo é a antiga):

| sala | a ideia nova | o que acrescenta à anterior | por que repetir a anterior não dá |
|---|---|---|---|
| **s15** (8) | o peso só se lê e se calcula juntando frases; o cesto vazio; a 2ª ignição que não pesa | (sobre a s14 e a s10) os pesos saem de igualdades entre cestos, não da vista nem de aceso/apagado | não há pedra à vista para contar (s14), e testar cada frase contra a escolha (s10) não dá pesos |
| **s17** (9) | supor e conferir: as frases de peso podem ser boatos, a lei UM decide; dois vazios fazem dois boatos dizerem o mesmo; o dado vai no CRIME | a s15 fechava juntando confirmadas; aqui elas deixam várias contas, e cada boato é uma hipótese | só com as confirmadas, nenhuma resposta garantida; «um vazio e um que feche, o dado na PENA» não nivela |
| **s18** (10) | um cesto pende sobre o prato do CRIME: o que cai lá conta contra; a resposta é uma diferença; o CRIME liso | tudo da s17 (boatos, a lei DOIS), cinco cestos, o lado de cada um | contando tudo na PENA (o hábito da s17), nenhuma resposta garantida; sem esfregar o CRIME, nenhuma |

**As 18 salas, de relance (o mecanismo, as ferramentas, a ideia nova):**
| s | mecanismo | ferramentas | a ideia nova |
|---|---|---|---|
| 1 | placa e grade com postigo, correntes cruzadas | Peso | o dado pesa; a placa certa é a do outro lado |
| 2 | balança travada | Peso | o dado pesa como um GRANDE; IGUAL volta ao meio; o dado soma com o que está no prato |
| 3 | corrente na roda | Peso | IGUAL fica; a Casa não pesa gente e leva quem está em cima |
| 4 | respiro; C7 | (Peso + Fogo, segredo) | a constelação cujo poste sobe pelo peso |
| 5 | grade de placas, cordas | Fogo + Peso | escrever com peso; o dado é o último ponto |
| 6 | Fio de Fogo com calhas que viram | Fogo + Peso | o peso decide para onde o fogo corre |
| 7 | balança com sete braseiros pendurados | Fogo + Peso | **(refeita, §169)** o Fogo derruba de dois jeitos: aceso (nas brasas) ou apagado (na corda, como as pedras da s5); a balança pesa o que caiu e a lei conta o que arde; a resposta pede um peso que não arda; o número antes da coisa é quantidade, na mesma parede que o nome |
| 8 | três pontes em contrapeso, cadeias de pedras, caixas do contrapeso | Fogo + Peso | **(refeita, §170)** passar do ponto de propósito e acertar com a ponte em cima (IGUAL fica onde está); a ponte em cima não é a ponte certa (a placa julga IGUAL TODOS); a Z não se acerta do outro lado (IGUAL embaixo e o dado na volta); a corda de cima leva as de baixo |
| 9 | elevador de contrapeso | Fogo + Peso (+ giz na cena) | tirar o peso certo para o dado vencer; subir de dentro |
| 10 | a balança da s7 com as tábuas de boato nas bacias | Fogo + Peso + giz | **(refeita, §167)** a frase é um objeto: pesa e queima; queimar tira do prato e da lei e muda a verdade das que falam do fogo; o giz LÊ o peso do CRIME; queimar o boato verdadeiro |
| 11 | respiro; C8 | (as três, segredo) | a constelação escondida: a lona que queima, a pista que só a frotagem mostra, a placa que trava (o dado é a pena) |
| 12 | balança e frase com casas | Fogo + Peso + giz | o giz ESCREVE um nome; a Casa faz o que a frase diz |
| 13 | grade de placas e roda | Fogo + Peso + giz | o giz risca as linhas; TIRAR um ponto |
| 14 | balança pendurada noutra e funil | Fogo + Peso + giz | o número antes da coisa é quantidade; uma viga sente tudo o que pende dela |
| 15 | cestos e pedras em cordas cruzadas por roldanas, sobre a balança | Fogo + Peso | **(refeita, §166)** a altura é a frase que falta (a regra da roda como leitura); o recolhido não se queima: pôr o leve num prato põe o par no outro |
| 16 | Fio de Fogo, gangorras, braseiros de parede com canaletas longas | Fogo + Peso + giz | **o tempo do fogo é ferramenta**: o mesmo dado acende e, enquanto o fogo desce a parede (6,5 s, à vista), pesa na que pende (na s6 não dava tempo; no Fogo que Corre o tempo era contra); **o peso fecha, não guia** (nenhuma canaleta da grade pode queimar: a linha é do giz, por cima do apagado); uma fonte fora da grade acende dois pontos. O jeito da s6 (montar antes e acender) não escreve com nenhum par, nenhuma montagem, nenhuma hora |
| 17 | cestos fechados com boatos | Fogo + Peso + giz | supor e conferir; o vazio faz dois boatos dizerem o mesmo; o dado no CRIME |
| 18 | cestos dos dois lados | Fogo + Peso + giz | o que cai no CRIME conta contra (uma diferença); o crime liso; o altar do Eco |

**Os pares que se repetem sem subir:** (1) ~~**a C8 depois da s13**: a C8 era a regra da s13 antiga~~ **resolvido (05/12, DESIGN.md §156):** a C8 nova não
repete a grade da s13; ela pede o que nenhuma lousa pedia (achar a lousa embaixo da lona, a placa que trava e faz do dado a pena, a pista que só a
frotagem mostra num lugar que não é tábua, e o lado de quem assistia); (2) **a gema `esc` e a s3**: a mesma lição de subir, sem nada novo; é camada 2 (notar), à vista; fica, e
se o Pedro quiser mais, a laje começa IGUAL e pede uma corda queimada antes (a s9). (3) **s16** (feita, 30/11; DESIGN.md §143): não é «a s6 com mais
calhas». Ela pede três coisas que a s6 não pedia (o tempo do fogo como janela para o dado pesar depois de acender; fechar as saídas em vez de
guiar o fogo; a fonte fora da grade), e o `verify_c2_fio_pesado` prova que o jeito da s6 não resolve. Os outros pares sobem (a tabela).

---

## 1. A gramática do Peso

### 1.1 O que o dado de Peso faz
O dado com a face 2 (o glifo IGUAL) **pesa como uma pedra GRANDE** (2). Não empurra, não levanta, não aperta botão: **pesa enquanto descansa**.
Recolhido, o peso some. Com outra face, não pesa nada que a Casa conte («Leve demais», a legenda que já existe em `fire.ts`). Um dado só: enquanto
ele pesa em algum lugar, o Fogo não existe (é preciso o dado na mão para acender). **Toda sala do capítulo vive dessa restrição.**

### 1.2 As quatro máquinas (cada uma tem uma regra só, e ela não muda no capítulo)
| máquina | onde | regra | o que se vê |
|---|---|---|---|
| **placa** | s1, s3, s5, s8, s13, C8, p21, p26 | afunda com **pedra ou o dado de Peso** parados nela; sobe quando saem. **Gente não afunda placa.** A exceção é a lousa velha da **C8**: a placa TRAVA (recolhido o dado, fica embaixo; pousado de novo, solta; DESIGN.md §156) | a laje desce 7 cm; a corrente da coisa ligada a ela corre (`plateDown`/`plateUp`) |
| **balança** (dois pratos num travessão com o eixo em cima) | s2, s7, s10, s12, s14, s15, s17, s18, o Museu | o lado mais pesado desce; **IGUAL assenta no meio** (é estável, volta ao meio); MAIS acende no prato que desce, MENOS no que sobe, IGUAL no fiel | o travessão balança e assenta (`scaleSettle`) |
| **corrente na roda** (laje ou gaiola de um lado, cesto ou outra laje do outro) | s3 (a ponte B e o elevador na mesma roda), s8, s9, s15 (o mirante do Escrivão), C7 | o lado mais pesado desce; **IGUAL fica onde está** (a catraca da roda segura; a roda tem IGUAL talhado, que acende) | a corrente corre na roda, o peso bate no fundo (`weightDown`/`weightUp`, `chainRun`, `liftStart`/`liftStop`) |
| **gangorra** (calha de pedra sobre um eixo) | s6, s16 | a ponta mais pesada desce e o óleo corre para ela; **vazia ou IGUAL, fica como está**; a que tem uma pedrinha presa numa ponta **pende** e volta quando o dado sai | a calha vira com um baque (`heavyDrag` curto) |

A diferença entre a balança (IGUAL volta ao meio) e a corrente (IGUAL fica) é física de verdade e se ensina cedo, cada uma na sua sala, sem
punição: a balança na s2, a corrente na s3. Nenhuma sala mistura as duas leituras na mesma peça.

### 1.3 O que o jogador lê
- **O tamanho é o peso.** Só dois tamanhos de pedra no capítulo: PEQUENO = 1, GRANDE = 2 (o «médio» da Balança do capítulo 1 não volta: as contas
  ficam inteiras e o olho não precisa medir). O dado = 2.
- **O número talhado numa pedra, num cesto ou num braseiro é o NOME, nunca o peso** (a armadilha da Balança do cap. 1, de Os Apelidos, da Lacuna e
  dos cestos; o verificador de cada sala prova que ler o número como peso dá errado à vista).
- **A gramática dos números** (`LINGUA.md`: verbo, número, coisa): o número **antes** da coisa é **quantidade** («COLOCAR DOIS PEQUENO», «DOIS
  IGUAL TRÊS PEQUENO»); o número **sozinho** ou **depois** da coisa é **nome** («PEGAR PEDRA DOIS», «UM E TRÊS IGUAL DOIS»). A s12 ensina o nome, a
  s14 a quantidade, a s15 junta as duas numa frase.
- **«a IGUAL b»** liga pesos: «a IGUAL GRANDE», «a IGUAL TRÊS PEQUENO», «a IGUAL b E PEQUENO» (um pequeno a mais), «a E b IGUAL c» (juntos). E é a
  palavra do «e»: ensinada por figura na s4 (e de novo na s5, o 2º relevo) e por efeito na s7.
- **CONFIRMADO, BOATO e a lei da contagem** valem como no capítulo 1 (o Tribunal).

### 1.4 O que é proibido (vale para todas as salas e segredos do capítulo)
1. **A Casa não pesa gente.** Nem placa, nem laje, nem prato, nem gangorra. Quem pisa não muda nada; quem está em cima de uma laje ou gaiola que se
   mexe vai junto (é assim que se sobe e se desce). Resposta à pendência do narrador: **a folha p19 vale** (seção 3.5).
2. **Nada de peso que não se lê.** Um peso escondido (o cesto fechado da s15 em diante) só existe com frases que o determinam; o verificador exige
   isso para todo peso de 1 a 9.
3. **Nenhuma balança que mede de graça num julgamento.** Onde a Casa julga um conjunto (a porta da s2, s7, s10, s14, s15, s17, s18), as peças ficam
   **travadas** (pinos de ferro, a catraca) até o dado de Peso descansar: ele é o «enviar» (a regra `commit` da sala de teste), mas nunca SÓ o
   enviar: o peso dele (2) e o prato onde ele pousa entram na conta (0.2). Balança solta, que responde na hora, só onde se ensina (a 1ª metade da
   s2, s12) e onde medir É o puzzle (o Museu). Motivo: a balança solta vira o oráculo que dispensa ler (medido na
   s18: seção 2, ficha 18).
4. **O erro mostra o porquê**, nunca só o «não»: a balança pende para o lado mais pesado antes do escuro (MAIS/MENOS acendem), o fogo que vaza se vê
   correndo no chão, a laje que pende cai na frente do jogador, a Casa conta os boatos (s7, s10, quando a balança ficou no meio).
5. **O escuro é a punição** (§49): 2,5 s, e a Casa repõe (as pedras sobem, as cordas esfriam, os cestos voltam). Cair num poço: escuro e a volta à
   entrada da sala (`ctx.toEntrance`, como na Ponte de Frases). **Nada irreversível sai da sala**: o que queimou ou caiu volta quando ele sai.
6. **Pedras penduradas sempre com corda e olhal à vista** (a regra do cenógrafo na Balança, §96): nada flutua, nada cai de lugar nenhum.

### 1.5 O que o motor precisa ganhar **[motor]**
Proposta de um módulo novo, **`src/scene/pesoFisica.ts`**, usado pelas salas do capítulo (o `fire.ts` fica para o que é fogo e frase). Nada disso
existe hoje, a não ser o que está marcado.
| peça | o que faz | existe? |
|---|---|---|
| `massas` | cada coisa pesável tem massa (PEQUENO 1, GRANDE 2, o dado 2 só com `ctx.die.face === 2` e `state === 'rest'`), nome talhado opcional, e onde está (prato, cesto, laje, placa, chão, poço) | não |
| `Balanca` | travessão com dois pratos; alvo = sinal da diferença; assenta no meio no IGUAL; `travada` até o julgamento; acende MAIS/MENOS/IGUAL (rótulos `p.fire`) | só a mola da Balança do cap. 1 (`balanca.ts`) |
| `Corrente` | laje/gaiola × cesto (ou duas plataformas) numa roda; desce o mais pesado, IGUAL fica (catraca); velocidade e batentes; **leva o jogador junto** (plataforma que se mexe: o `groundY` da sala passa a ler a altura da peça e o motor soma o deslocamento ao jogador parado nela; o dado parado nela vai junto). Na s3 já é o caminho principal (o elevador) | `groundY` existe; carregar o jogador, não |
| `Gangorra` | calha de 2 estados; IGUAL fica, PENDE volta; muda o sentido da canaleta do `firegrid.ts` | as canaletas existem (`firegrid.ts`); virar, não |
| `Placa` (generalizar a de `fire.ts`) | afunda com pedra **ou** o dado de Peso; `holdsDie` verdadeiro enquanto o dado está nela | existe para o dado (`onPlate`, `holdsDie`) |
| `holdsDie` geral | o dado parado em QUALQUER lugar de peso (prato, cesto, laje, gangorra, placa) não volta sozinho para a mão (hoje volta em 1,8 s fora da placa: `restReturn` em `scene.ts`) | parcial |
| `Corda` | o Fogo queima a corda (mira e ajuda de mira como na Balança, `fireAim`/`fireNear`); a pedra cai no prato, no cesto, no chão ou no poço | existe na Balança (`balanca.ts`) |
| braseiro pendurado (s7, s10) | um braseirinho numa corda que passa pela boca dele: aceso (o alvo do Fogo é o braseiro), a corda queima quando a cena do dado queimando termina e ele cai no prato **ainda aceso**; conta como braseiro aceso para as frases e como massa (o tamanho) para a balança; no escuro do erro volta ao alto, apagado | não (a corda e o braseiro existem separados) |
| grade com postigo (s1) | a grade de ferro ligada a uma placa por corrente (a ligação configurável, para cruzar); um postigo no peito por onde se POSICIONA o dado do outro lado; a mira e o arremesso não passam no resto da grade | `makeGate` (falta a mira só no postigo e a guarda do arremesso: ficha s1) |
| `Funil` + frase COLOCAR | frase acendível com uma casa lisa; o giz escreve um número (o glifo desenhado na grade 3×3 da casa); acesa, caem N pequenos; N maior que o funil: não faz nada e o giz desbota (é boato) | a frase acendível existe (`burnline.ts`); a casa lisa lida pelo giz, não |
| frase PEGAR PEDRA ▢ | a mesma casa lisa, mas o que se escreve é um NOME; acesa, a Casa ergue a pedra que tem esse nome (só se for exatamente uma) | não (a Lacuna guardada lia três pontos: `room2.ts`) |
| leitura do glifo a giz | reconhecer, numa casa lisa, o glifo desenhado (pontos e linhas na grade 3×3), com folga de traço | parcial na reserva (A Lacuna antiga) |
| linha de giz no chão | um risco de giz no chão de um braseiro (ou placa) a outro conta como linha do glifo; a Casa lê pontos + canaletas queimadas + riscos (s13, s16, C8) | não |
| giz que LÊ | esfregar uma tábua lisa mostra a frase (s10, s15, s18, p27) | existe (`rub` em `fire.ts`) |
| julgamento pelo dado | o dado de Peso descansando num prato (ou placa) dispara o julgamento: destrava, mostra o lado, abre ou apaga | existe como regra `commit` na placa (`fire.ts`) |
| erro que repõe | o escuro (`ctx.blackout`), e então tudo volta: pedras sobem, cestos sobem, cordas refeitas e frias por 4 s, funis cheios, giz das casas apagado | o escuro existe |
| canaleta longa com tempo | o fogo leva ~5 s para descer uma canaleta de parede (s16); **o relógio só começa quando a cena do dado queimando termina** (a 1ª vez de cada braseiro dura 1,5 s) | existe: `GridEdge.time` em `firegrid.ts` (s16: 6,5 s e 4 s) |
| constelação com poste que sobe | a tocha só conta na altura da viga; viga com canaleta (o friso do cap. 1, agora numa viga reta) | a constelação e o friso existem |
| o altar do Eco | `ctx.altar` reaproveitado com o marco do Eco e a face nova; o ECO talhado no fundo do nicho acende (`textos.md` §4) | existe (`ctx.altar`, §77) |
| sons | `plateDown`, `plateUp`, `weightDown`, `weightUp`, `chainRun`, `liftStart`, `liftStop`, `scaleSettle`, `heavyDrag` | gravados (`docs/cap2/som.md`), sem sala |

---

## 2. As 18 salas

Cada ficha: o que é, a forma, o que se lê, a **solução em passos** (pronta para o `PUZZLES.md`), por que é dedução, o custo de testar à força, o que
o erro ensina, as palavras exigidas e onde foram ensinadas, e o que o cenógrafo precisa construir. As frases em glifos são propostas: o `narrador`
revisa a forma final. **Os títulos dos autos** (uma palavra a giz no alto da entrada, `HISTORIA.md` D1) estão no fim da seção, como sugestão.

### s1 · A Placa · nível 2 · Peso · `verify_c2_placa.mjs` (2ª rodada: regra e torção; 3ª: o POSTIGO, conferida no jogo, `?cap2=1`)
- **A ideia.** A primeira coisa que o Peso faz no capítulo: segurar. Em duas partes, como uma fileira dentro da sala. O corredor ensina as regras de
  toda placa (só o dado de Peso afunda; o jogador não; ela só fica embaixo enquanto o dado está nela); a sala acrescenta um detalhe não óbvio: a
  corrente de cada placa **cruza** e levanta a grade do OUTRO lado.
- **O postigo (3ª rodada, no lugar do vão em cima).** O dado de Peso não voa alto: com a física dele (`PHYS[2]`: velocidade 6,5, gravidade 30) o
  centro do dado não passa de 2,19 m nem olhando reto para cima, e a trave da grade, com o raio do dado, pede 2,42 m. (Pelo chão ele vai longe:
  toca a ~2,5 m do olho e ainda rola.) E a mira do posicionar é reta (3,2 m). Por isso cada grade tem um **postigo**: uma janelinha sem barras no
  peito (de 0,86 a 1,5 m de altura, 68 cm de largura), por onde se **POSICIONA** o dado na placa do outro lado. As placas da sala ficam a 1,8 m das
  grades: pelo postigo, de um mesmo lugar, alcança-se até 82% da placa do outro lado.
- **A forma.** *Regra:* o corredor de entrada, curto e baixo: uma placa e uma grade de ferro; a corrente sobe pela parede, passa por uma roda e desce
  até o contrapeso da grade, num nicho à vista. *Torção:* a sala, com duas grades em fila (G1 e G2) e duas placas: pE antes de G1, pM entre as duas.
  As duas correntes sobem, **cruzam por cima do muro de G1** (que não chega ao teto; de frente para quem entra) e descem cada uma até o contrapeso
  da grade do outro lado: pE levanta G2, pM levanta G1.
- **O que se lê.** Sobre o arco do corredor e o de G2, «PLACA ABRIR PORTA CONFIRMADO»: PLACA acende quando a placa afunda, ABRIR quando a grade
  sobe, PORTA e CONFIRMADO quando ela chega em cima. A de G2 se vê de E por cima da trave de G1: quem põe o dado em pE vê a frase do fundo acender.
- **Solução.** *Corredor:* 1) Trocar para o Peso (face 2). 2) O dado na placa: a grade sobe. 3) Atravessar e recolher o dado do outro lado (a grade
  desce atrás: é o que ensina que o Peso SEGURA). *Sala:* 4) Diante de G1, **pelo postigo**, posicionar o dado na placa do meio (pM): G1 sobe.
  5) Entrar. 6) Recolher (G1 desce atrás). 7) De dentro, **pelo postigo de G1**, posicionar o dado na placa da entrada (pE): G2 sobe. 8) Sair (sem
  recolher; ou recolhendo depois de passar: resolvida, a Casa deixa G2 e a grade do corredor abertas).
- **Dedução?** Nível 2: uma regra e um detalhe não óbvio. O óbvio (o dado na placa mais perto, pE) levanta a grade do FUNDO, atrás de G1 fechada: o
  jogador vê qual grade subiu e segue a corrente com os olhos. O verificador lê as medidas do código e prova, com a geometria de verdade (o olho a
  1,6 m, o alcance, os muros, os arcos, as barras): que pelo postigo se alcança a placa do outro lado nos dois sentidos; que todo caminho passa por
  «pM de fora, entrar, recolher, pE de dentro»; que com as correntes retas a sala seria o corredor de novo; que **sem o postigo não há saída**; que
  o postigo não abre atalho (de fora, S, pE não se alcança; o postigo de G2 só alcança pM, que não muda nada lá).
- **A grade tem de segurar** (o que o verificador cobra do motor; no jogo de 29/11 ainda falha, ver «[motor]»): a mira só passa pelo postigo, não
  entre as barras; e o arremesso não atravessa a grade nem o muro dela.
- **Testar à força.** Quem pensa: 2 posicionamentos na sala. O óbvio primeiro (a placa mais perto, sem repetir): 4. Ao acaso: ~22 em média, de ~2 s
  cada, sem punição; e testar ensina, porque cada teste mostra qual grade subiu. Ninguém fica preso: os 11 estados alcançáveis (com o corredor)
  levam à saída, e de todos se volta ao começo do corredor (pC se alcança de E pelo postigo de GC).
- **O erro ensina.** A grade que sobe é a do fundo: o efeito aponta a corrente. Pisar na placa: nada. O dado de Fogo nela: «Leve demais» (e ele fica
  lá: a placa segura o dado de qualquer face, o jogador recolhe quando quiser). O dado de Peso arremessado contra a grade: bate e cai do lado de cá.
- **Palavras.** Nenhuma exigida (PLACA, ABRIR, PORTA acendem pelo efeito).
- **Recomendação (enigmista, 3ª rodada): o corredor ensina o postigo.** Hoje a placa do corredor fica ANTES da grade, e o postigo de GC não é usado:
  a sala pede duas coisas novas de uma vez (o postigo e o cruzamento). Com a placa do corredor 1,8 m ALÉM da grade (`P_C.z = G_C - 1,8`), o corredor
  pede o postigo (sem ele, do começo não se alcança placa nenhuma: provado numa variante do verificador) e a sala fica com uma coisa nova só, o
  cruzamento. O hábito que o corredor deixa («a placa atrás da grade abre a grade») funciona em G1 por acaso e falha em G2: a torção aparece por
  dentro, como numa fileira de The Witness. Pisar na placa (nada) passa a ser visto em pE.
- **Cenógrafo (a leitura).** Ver o parecer da 3ª rodada: as duas correntes inteiras da placa ao contrapeso, contínuas e com luz onde se cruzam; a
  corrente que CORRE inteira quando a placa afunda (as rodas girando no cruzamento); o contrapeso de G1 à vista da entrada (no celular, fora do canto
  do dado da mão); o postigo lido como passagem; pM à vista pelo postigo de G1, e pE à vista pelo postigo, de dentro.
- **[motor]** (1) A grade ganha uma superfície de mira invisível no plano dela, no arco todo MENOS o postigo (`pesoFisica.ts`, `makeGate`), como o
  cilindro do braseiro (`aimOnly`). (2) O arremesso confere as caixas entre o olho e a mão (`scene.ts`, `throwDie`): hoje a mão fica 0,6 m à frente
  do olho e, colado na grade ou no muro, o dado sai do outro lado (no jogo: de E, olhando um pouco para baixo, ele pousa em pM através das barras).
  A frase que acende palavra por palavra com o efeito já está no jogo.

### s2 · Os Quatro Pratos · nível 3 · Peso · `verify_c2_pratos.mjs` (2ª rodada: regra e torção)
- **A ideia.** Quanto o dado pesa e, na porta, que ele pesa **junto com o que já está no prato**. Ensina a balança (IGUAL volta ao meio), MAIS e
  MENOS, e o julgamento pelo dado (as peças travadas até o dado descansar: a regra 1.4 item 3 de todo o capítulo, aprendida aqui sem frase nenhuma).
- **A forma.** *A 1ª metade* (regra; a balança SOLTA, sem punição): quatro balancinhas em fila, com pedras presas no prato da esquerda (A um pequeno,
  B dois pequenos, C um grande, D um grande e um pequeno) e o prato da direita vazio, com o encaixe do dado; a grade do meio da sala com «IGUAL DOIS
  PEQUENO CONFIRMADO». *A 2ª metade* (torção; a porta, as balanças TRAVADAS por pinos de ferro): quatro balanças, e agora o prato do encaixe também
  tem pedra presa.

  | balança | esquerda | direita (o encaixe) | com o dado na direita |
  |---|---|---|---|
  | W | três pequenos | vazio | o dado sobe (2 contra 3) |
  | **X** | três pequenos | um pequeno preso | **no meio, com três pequenos do outro lado** |
  | Y | um grande e um pequeno | um pequeno preso | no meio, mas sem três pequenos (só IGUAL acende) |
  | Z | três pequenos | um grande preso | o dado desce (4 contra 3) |
- **O que se lê.** A grade do meio: «IGUAL DOIS PEQUENO CONFIRMADO». A porta: «IGUAL TRÊS PEQUENO CONFIRMADO». MAIS e MENOS nos pratos, IGUAL nos postes.
- **Solução.** 1) O dado de Peso no prato vazio da balança **B**: fica no meio e a grade do meio sobe. 2) Passar e recolher. 3) O dado no prato da
  direita da balança **X**, onde já há um pequeno preso: o dado e o pequeno pesam como três pequenos. Os pinos saem, a balança assenta, a porta abre.
- **Dedução?** Nível 3: duas regras juntas (o dado pesa 2, aprendido na 1ª metade; o que já está no prato pesa junto) e deduzir antes de pôr. As três
  balanças erradas são o espelho de três erros de ideia: W é «o dado pesa 3» (ou «onde estão os três pequenos»), Z é «o dado pesa 1», Y é «basta ficar
  no meio». Quem não conta a pedra presa junto com o dado não acha lugar nenhum. A armadilha da 1ª metade fica: na C (um grande) o dado também
  fica no meio, mas DOIS e PEQUENO não acendem.
- **Testar à força.** Na porta, 8 lugares, ~4,5 tentativas de ~10 s (o veredito, o escuro de 2,5 s, os pinos voltando); só nos 4 pratos de encaixe,
  2,5 na média. Barato de propósito (é a 2ª sala da ferramenta), mas cada erro apaga a luz.
- **O erro ensina.** Os pinos saem e a balança mostra o lado (MAIS no prato que desce, MENOS no que sobe), ou fica no meio só com o IGUAL aceso: o
  jogador vê qual palavra não é verdade. Depois o escuro (§49) e os pinos voltam. **O veredito é o pouso** (conferência no jogo, 30/11): a Casa
  decide com o que pesou quando o dado parou; recolher o dado no meio do julgamento não muda nada (antes, a X recolhida cedo pendia e dava erro:
  erro de execução com cara de erro de ideia; e cancelar em silêncio abriria uma espiada grátis: ver a W e a Z começarem a pender e fugir do escuro).
  Qualquer dos oito pratos julga (o da esquerda sempre pende): o prato da esquerda não é um lugar neutro para testar.
- **Palavras.** IGUAL, DOIS, TRÊS, PEQUENO (pelo efeito na sala; os números do cap. 1), CONFIRMADO (cap. 1).
- **Cenógrafo.** As duas metades separadas pela grade do meio; a pedra presa no prato do encaixe tão visível quanto as da esquerda (presa com uma
  cinta de ferro); os pinos de ferro da 2ª metade à vista (é o que diz «esta balança espera»); as pedras com o tamanho bem diferente (o grande é o
  dobro do pequeno); MAIS e MENOS legíveis a 4 m.

### s3 · O Contrapeso · nível 4 · Peso · `verify_c2_contrapeso.mjs` (3ª rodada: a geometria de verdade, com o alcance real do dado)
- **Por que mudou (30/11).** A 2ª rodada mandava «da entrada, arremessar o dado no elevador lá em cima», por cima de dois poços e de uma ilha. Com a
  física do Peso (`scene.ts`: `PHYS[2]`, 6,5 m/s, gravidade 30; `PLACE_RANGE` 3,2 m) isso não existe: o centro do dado sobe no máximo a **2,19 m**
  dos pés; até o mesmo nível o voo vai a **2,44 m** da mão parado e **4,0 m** correndo com Shift (a mão herda 0,6 da velocidade, 5,67 m/s), e depois
  rola menos de 1 m; posicionar alcança 3,2 m do olho, em linha reta. A ideia fica (o IGUAL fica, o que pende volta; subir de carona recolhendo o
  dado de dentro do elevador); muda o lugar de onde o elevador se alcança.
- **A ideia, em uma frase.** A laje A virou um **píer**: o dado no cesto a ergue do poço até a boca do poço do elevador, e é só da ponta dele (com o
  dado de volta na mão, porque o IGUAL segura o píer) que se põe o dado no elevador; o elevador desce, a laje B sobe, e quem entra nele e recolhe o
  dado sobe junto até a porta.
- **A planta (não mudou).** A caixa da planta aprovada (`planta_cap2.py`, sala 103): no plano, x 10 a 35,5 e z -10 a 1; entra-se pelo sul em
  x 14 e sai-se pelo leste em z -4,5, as duas a -6,4; os poços a -12; o teto a -2,4. Nada sai da caixa, nenhuma porta muda.
- **As medidas, em coordenadas LOCAIS** (x para leste a partir da entrada, no mundo x - 14; z +2 na parede da entrada e -9 no fundo, no mundo z + 1;
  y 0 = o chão da entrada, no mundo -6,4; a caixa vai de x -4 a 21,5; os poços a y -5,6; o teto a +4,0). As mesmas medidas estão no topo do verificador
  (`G`), e é dele que a sala deve copiar:

  | peça | x | z | y (em cima / embaixo) | o que é |
  |---|---|---|---|---|
  | ENTRADA (E) | -4 a 7 | +2 a -9 | 0 | o salão de entrada, de onde se vê a máquina inteira |
  | escadinha de serviço | 4 a 7 | +2 a +0,9 | 0 → -2,4 | 12 degraus de 0,2 × 0,25 m, descendo para leste, rente à parede sul; liga E e a ilha nos dois sentidos |
  | poço A | 7 a 14,5 | -1,6 a -9 | fundo -5,6 | o poço do píer e do cesto (ao norte do píer vai até x 14,5) |
  | **píer (laje A)** = um GRANDE | 7 a 12,35 | -1,62 a -3,9 | **0** / -5,0 | 5,35 × 2,3 m; encosta em E pelo oeste e na mureta pelo leste; em cima continua o chão de E |
  | grade alta do píer | 9,5 a 12,35 | -1,62 a -1,75 | +2,2 acima do píer (anda com ele) | grade de ferro na borda sul: barra o jogador e o dado (o pico do dado é 2,19) |
  | **cesto A** = dois PEQUENOS | 7,7 a 8,7 | -6 a -7 | fundo 0 / **-5,0** (o contrário do píer) | aberto, com as pedras por cima; borda 0,5 acima do fundo; a 0,7 m da borda de E |
  | mureta da boca do poço | 12,35 a 12,5 (e o lado norte, 12,35 a 14,5 × -4,0 a -4,15) | -1,5 a -4,15 | +0,7 | pedra; barra o jogador (sobe mais de 0,3), deixa passar a mira por cima |
  | **ELEVADOR** = um PEQUENO preso no piso | 12,5 a 14,5 | -1,5 a -4,0 | **0** (rente ao patamar) / -2,4 (rente ao pé) | 2 × 2,5 m; aberto para o leste em cima e para o sul embaixo |
  | PATAMAR da porta | 14,5 a 21,5 | -1,5 a -9 | 0 | a porta na parede leste, em (21,5; -3,5) |
  | placa da porta | 19,4 a 20,2 | -6,2 a -7,0 | 0 | «PLACA ABRIR PORTA CONFIRMADO» sobre a porta (a frase da s1) |
  | ILHA | 7 a 9,5 | +2 a -1,6 | -2,4 | embaixo de E e do píer; a escadinha chega nela |
  | poço B | 9,5 a 12 | -1,6 a +1,2 | fundo -5,6 | |
  | **laje B** = um GRANDE | 9,55 a 11,95 | -1,45 a +1,1 | -2,4 (ponte) / **-4,8** | na MESMA roda do elevador |
  | rebaixo de serviço | 9,5 a 12 | +1,2 a +2 | -3,0 (3 degraus de 0,2 na ponta oeste, até a ilha) | rente à parede sul, por dentro do poço B |
  | PÉ do poço | 12 a 21,5 | +2 a -1,5 | -2,4 | o elevador embaixo abre para ele |

  - **Corrente A:** o píer (2) × o cesto (2): IGUAL. O dado no cesto (4 > 2) ergue o píer; recolhido, o píer fica (a catraca; o IGUAL da roda acende).
  - **Corrente B:** a laje B (2) × o elevador (1), na mesma roda (a corrente B corre numa viga entre o poço do elevador e o poço B, à vista de E).
    Sozinhos, a laje B pesa mais: ela fica no fundo do poço B e o elevador em cima, rente ao patamar. O dado no elevador (3 > 2): ele desce até o pé e
    a laje B sobe e vira ponte. Recolhido, ele volta para cima e a laje B cai.
  - **Beiradas só de descer** (o motor sobe sozinho qualquer degrau; cada uma destas precisa de um `Rect` com altura do lado de baixo): E sobre a ilha
    (2,4 m, de z +0,9 a -1,6); a borda sul do píer em cima sobre a ilha (de x 7 a 9,5); o pé sobre o rebaixo (0,6 m, x 12, z +1,2 a +2); o rebaixo
    sob a laje B em cima (0,6 m); o pé sob o patamar (2,4 m, z -1,5, x 14,5 a 21,5); o pé e a ilha sob o píer e sob o elevador em cima (2,4 m).
    Muros que barram dos dois lados: a mureta (0,7) e a grade alta do píer (2,2).
  - **O poço:** o pé abaixo de -3,3 fora do píer, ou cair (mais de 0,3 m) dentro do poço A, mesmo em cima do píer embaixo, ou no cesto: é cair no
    poço, o escuro e a volta à entrada (`ctx.blackout`, `ctx.toEntrance`; o dado volta à mão e as correntes respondem a isso; nada mais se repõe).
    Descer **junto** com o píer não é cair (a p19). Descer junto com a laje B é cair (ela vai a -4,8, dentro do poço).
- **De onde se alcança cada coisa** (provado no verificador: posicionar célula a célula, de 10 em 10 cm, com a mira reta e os muros; o arremesso
  simulado com a física do Peso, de 30 em 30 cm, parado e correndo em três direções):
  - **o cesto em cima:** de E, posicionando, da borda (0,7 m; a mira passa por cima da borda do cesto).
  - **o elevador em cima:** **só da ponta do píer em cima**, por cima da mureta: posicionando do último ~1 m do píer (x 11,05 a 12,05 com o jogador
    encostado na mureta; a mira cai na metade de lá da plataforma), arremessando de até x 8,35. Com o píer embaixo, de lugar nenhum (E fica a 5,5 m
    da boca do poço). De baixo (ilha, laje B, pé, rebaixo) ele fica 2,4 m acima dos pés: nem o arremesso chega (o dado pousa a no máximo 1,97 m).
    Do patamar, sim, mas o patamar é o fim.
  - **a placa:** só do patamar (e do elevador em cima).
  - **o jogador:** o patamar não se alcança andando nem caindo de lugar nenhum: só subindo no elevador. Do píer não se pula no elevador (a mureta) nem
    no pé (a grade alta); pula-se na ilha. Da ilha ao pé, só pela laje B em cima; do pé se volta pelo rebaixo (só nesse sentido) à ilha e pela
    escadinha a E.
  - **A grade alta é necessária** (a 1ª versão do verificador tinha um guarda-corpo de 0,9 m): correndo da borda de E, um arremesso rasante quicava
    em cima do guarda-corpo, raspava a mureta e caía no elevador. Com 2,2 m o dado não passa.
- **Solução.** 1) Da entrada, o dado de Peso no **cesto**: o cesto desce e o **píer** sobe do poço até a boca do poço do elevador. 2) **Recolher**: o
  píer fica (o IGUAL da roda acende). 3) Andar até a ponta do píer e, por cima da mureta, **posicionar o dado no elevador**: 1 + 2 contra 2, ele desce
  até o pé e a **laje B** sobe. 4) Descer à ilha (pulando da borda sul do píer, ou pela escadinha de E). 5) Atravessar a laje B até o pé. 6) Entrar no
  elevador, onde está o dado. 7) **Recolher o dado**: o elevador sobe com o jogador até o patamar (e a laje B cai atrás). 8) O dado na **placa**.
- **Dedução?** Nível 4: planejar antes de agir, com três camadas. (1) *O lugar:* de E o elevador está longe demais, e só o píer leva perto; mas
  quem está no píer precisa do dado na mão, então o píer tem de ficar em cima sozinho (o IGUAL, que a 1ª ação ensina pelo efeito: o hábito da s1,
  «recolhido, volta», falha aqui de propósito). (2) *O contrapeso:* para chegar ao elevador é preciso mandá-lo para BAIXO (o peso o traz até o
  jogador), e o mesmo dado ergue a ponte B: um dado segura duas coisas porque elas são a mesma corrente. (3) *A carona:* o dado tem de ser
  recolhido de DENTRO do elevador; de fora ele sobe vazio. O verificador prova que tirar qualquer peça deixa a sala sem saída: sem o IGUAL (o cesto
  com um pequeno só); sem a carona; se a Casa pesasse gente (o píer afundaria com ele e o elevador com ele em cima nunca subiria). E que, se o
  elevador se alcançasse da ilha (sem o desnível de 2,4 m), um de cada vez bastaria e o IGUAL não faria falta: o lugar de onde se alcança é a pista.
  Com o cesto mais pesado que o píer, a sala viraria corredor (o píer já começaria em cima).
- **Testar à força.** 31 estados; 5 ações para quem pensa. Um agente cego (ação qualquer entre as que alcança) precisa de ~550 em média (mediana
  ~370); o que testa uma de cada vez, sem repetir, ~475. Sem punição além das quedas, mas cada ação custa de 5 a 15 s de caminhada e de corrente
  (~1 m/s). Não há chute: a sala é um caminho que só se abre entendendo cada corrente. Ninguém fica preso: dos 31 estados, todos chegam à porta.
- **O erro ensina.**
  - *Recolher do chão do pé* (para levar o dado à placa, o erro mais natural): o elevador sobe **vazio** e a laje B cai. O jogador vê o que o dado
    segurava e fica no pé; o rebaixo de serviço o devolve à ilha, a escadinha a E, e o píer ainda está em cima (IGUAL): da ponta, o dado de novo.
  - *Recolher em cima da laje B:* ela cai com ele no poço B: o escuro e a volta à entrada (o píer continua em cima).
  - *O dado aos pés, no píer em cima:* 2 + 2 > 2, o píer desce com ele até o fundo do poço A (a p19); recolhido, fica lá (IGUAL); a escadinha do
    nicho o devolve a E, e o cesto ergue o píer de novo.
  - *O dado no píer, de E:* o píer afunda (o dado vai junto); recolher, o cesto de novo. *Pisar no píer, no elevador, na laje B:* nada (a Casa não pesa
    gente). *Cair de E, do píer ou da ilha no poço:* o escuro e a volta à entrada; cair também devolve o dado à mão (conta como recolher).
- **Palavras.** Nenhuma nova (IGUAL na roda A, pelo efeito; PLACA, ABRIR, PORTA, CONFIRMADO na porta, da s1).
- **Cenógrafo (a leitura).** De E, à vista juntos: o píer no fundo do poço A, o cesto aberto com as duas pedras, a roda A com o IGUAL talhado, o
  elevador lá em cima rente ao patamar com o PEQUENO preso no piso, a corrente B indo dele por uma viga até a laje B no fundo do poço B (os dois lados
  da roda B legíveis juntos), e a porta com a frase. Da ponta do píer, a mureta baixa e a plataforma do elevador bem iluminada (a metade de lá é onde a
  mira cai); a grade alta do píer lida como «por aqui não», e a borda sul sem grade (x 7 a 9,5) como «por aqui se desce». O rebaixo de serviço e a
  escadinha legíveis como caminho de serviço (degraus gastos, corrimão de ferro). No celular: a plataforma do elevador e o PEQUENO visíveis da ponta
  do píer fora do canto do dado da mão. O furo de luz da sala (3.3) longe do elevador e do píer.
- **[motor]** Ver a lista 7 (s3): a `Corrente` na roda com catraca, a carona, o `holdsDie` das peças, os `Rect` que andam com as peças e as zonas de
  queda do poço.
- **Segredo:** a folha **p19** (3.5), no fundo do poço A, descendo com o píer.
- **O peitoril da mureta (30/11, relato do cenógrafo).** Do meio do píer (x 9,35 a 10,95), mirando o elevador, a mira batia na face da mureta a
  menos de 3,2 m, sem «Longe demais»: o dado nascia do lado do píer, caía nele e o píer descia 5 m com o jogador (o caminho da p19 por um erro de
  pontaria, que parecia erro de ideia; ninguém ficava preso, mas custava ~1 min e estragava o segredo). Agora essa face, com o píer em cima, é um
  peitoril: posicionar nela põe o dado no ALTO da mureta, que não é peça de corrente; ele volta sozinho à mão e nada muda. Arremessar continua
  físico (o dado que bate na mureta e cai no píer afunda o píer). Provado em `verify_c2_contrapeso.mjs`; conferido no jogo.

### s4 · A Casa das Máquinas · respiro 1 · área livre
- **O que é.** A sala-quadro do cenógrafo (`rooms/cap2estilo.ts`: o patamar alto com parapeito, a rampa de carga, os pilares grossos, a roda e o
  poço do contrapeso, o furo estreito, a poça) virada área livre, sem trava. **No caminho:** a folha **p20** («Carrego o dado no bolso do peito»).
- **O achado de E** (pedido do vocabulário: E é exigida na s7 e não existe no cap. 1): um relevo na parede do patamar, com dois braseiros acesos e
  o glifo E entre eles; embaixo, um aceso e um apagado, sem o E. **[narrador]** confere a figura; **[cenógrafo]** o relevo.
- **Segredo:** a constelação **C7** (gema 1 do capítulo), seção 3.2. **Furo** de luz: o furo estreito da sala-quadro é um dos 4 da face 4 (3.3).
- **Cenógrafo.** Os nove postes da C7 em grade no salão de baixo, vistos do patamar; as duas vigas com canaleta por cima das fileiras do fundo e da
  frente; os postes 0 e 8 afundados, com corrente e cesto à vista. A regra está em `src/scene/c7.ts` (`makeC7`, com o gancho `C7Hook` da sala;
  3.2, 2ª rodada).

### s5 · A Lousa de Pedra · nível 4 · Fogo + Peso · `verify_c2_lousa_pedra.mjs` (3ª rodada: a física de verdade; no jogo com `?cap2=1`, `rooms/c2lousapedra.ts`, DESIGN.md §130)
- **A ideia (a mesma).** Escrever com peso. No chão, placas numa grade 3×3 (afundada = ponto). Do teto pendem pedras em cordas, sozinhas ou numa
  BARRA de ferro com uma pedra em cada ponta. O Fogo queima a corda e as pedras caem nas placas e ficam; o dado de Peso afunda uma placa e é só
  ele que faz a Casa ler (é o último ponto: o Fogo precisa do dado na mão). «ACENDER N» diz quantas cordas (os soquetes contam; a N-ésima
  esfria as outras). A casa lisa ao lado do modelo copia ao vivo o chão. Fileira de três lousas: regra, torção, porta.
- **O que mudou na 3ª rodada (conferido contra o motor):**
  - **Cada casa tem um lugar só em cima.** A barra ocupa as duas pontas e o caminho entre elas (a casa do meio, numa barra longa; a junta ou
    a quina, numa curta), e duas coisas não se cruzam. As três lousas da 2ª rodada não cabiam: o «4» três vezes na lousa 2, o «4» e o «5» duas
    vezes na porta.
  - **A barra longa caída deita sobre a casa do meio**, na altura da pedra, e o dado não cabe embaixo. A resposta da lousa 2 da ficha velha (a
    barra 0-8 e o dado no centro) não existia.
  - **O alcance:** o jogador anda em cima das placas (gente não afunda placa). As pedras ficam a 2,1 m, acima da cabeça, e a corda começa a
    2,4 m. Com o arremesso de Fogo de verdade (8,5 m/s, g 16, a mão 26 cm abaixo do olho), a corda se alcança a até 3,2 m da mão, e
    posicionar na placa vizinha pede 2,4 m de mira (o limite é 3,2).
  - **A leitura:** o modelo e a cópia ficam lado a lado à esquerda do arco, porque à direita o dado da mão os cobre. Eles e a frase ficam
    abaixo da linha das pedras, de qualquer ponto da grade.
  - **PEDRA vai num pedestal**, não nas faces das pedras penduradas: com o glifo, uma pedra lia como um dado mostrando três.
- **O que se lê.** O modelo (DOIS, TRÊS, CINCO), «ACENDER UM / UM / DOIS», a cópia, os soquetes; PEDRA no pedestal da amostra.
- **As lousas** (casas 0 a 8; a 0 é o canto do fundo à esquerda):
  - **Lousa 1 (a regra):** DOIS, «ACENDER UM». Pendem a pedra no 0, a pedra no 4 e a barra 6-7. A resposta: queimar a pedra 0 e o dado no 8,
    onde nada pende.
  - **Lousa 2 (a torção):** TRÊS, «ACENDER UM». Pendem a barra 4-8, a pedra no 0 e a pedra no 2. A resposta: queimar a barra 4-8 e o dado
    no 0, embaixo da pedra sozinha.
  - **Porta:** CINCO, «ACENDER DOIS». Pendem a barra longa 0-2, a barra 4-6, a pedra no 8, a barra 5-7 e a pedra no 3. A resposta: queimar a
    barra 0-2 e a barra 4-6 e o dado no 8, embaixo da pedra sozinha.
- **Dedução.**
  - A conta: o dado é sempre um ponto, então as cordas dão os pontos do modelo menos um. Na lousa 2, uma corda para dois pontos tem de ser
    uma barra; na porta, duas cordas para quatro pontos, as duas barras inteiras no glifo.
  - A torção: a pedra sozinha em cima do glifo é o lugar do DADO (o hábito da lousa 1 a queima e sobram pontos demais para um dado).
  - Na porta, três grupos estão inteiros em cima do CINCO; só a conta escolhe.
  - As iscas fecham: a pedra do centro na lousa 1 («UM» lido pelo desenho), o modelo de ponta-cabeça, «DOIS» lido pelo desenho na porta, «o
    dado no centro». «ACENDER N» é necessária: com uma corda a mais, as pedras escreveriam o modelo sozinhas.
- **Testar à força.**
  - Ao acaso: 23, 23 e 54 combinações (a porta, ~8,5 min na média).
  - Queimando ao acaso e pondo o dado onde a cópia mais parece o modelo: 2, 2 e 5,5 tentativas (~1,7 min na porta).
  - Queimando só o que está inteiro no glifo, sem contar: 1, 1,5 e 2.
  - A grade 3×3 é pequena: o custo baixo é o preço de uma sala que ensina a mistura (o nível dela é o da s3). Cada erro custa o escuro e as
    pedras subindo.
- **O erro ensina.** A cópia pisca o desenho que ele fez, ao lado do modelo; depois o escuro, e as pedras voltam para cima.
- **Palavras.** ACENDER, UM, DOIS (cap. 1); PEDRA (rótulo, aqui).
- **O 2º achado de E** (06/12, DESIGN.md §169.2): a mesma tábua do relevo da s4 (`achadoRelief(..., 'e')`), menor (1,1 m), com o glifo E entre os
  dois braseiros acesos de cima, sem frase embaixo; na parede da esquerda da lousa 1, entre as duas tochas, virada para a sala. Não aponta para
  nada da sala (aqui o Fogo só queima cordas) e não tapa puzzle; o E chega à s7 com dois achados fortes. Força 0.
- **Cenógrafo.** A barra tem de ler «uma corda, duas pedras» de baixo e de longe (hoje é um ferro fino). A cópia vazia está escura demais no
  celular. A vista do salão pela grade da parede sul, quando a s18 existir.
- **Segredo:** nenhum (a p21 foi para a s7).

### s6 · As Gangorras · nível 5 · Fogo + Peso · `verify_c2_gangorras.mjs`
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2gangorras.ts`, `pesoGangorra.ts`; DESIGN.md §131; PUZZLES.md, Sala 31).** O que a ficha da 2ª
> rodada não aguentava no espaço e no motor, e o que mudou:
> - **A rede cruzava.** A canaleta fixa 1→3 passava por baixo do eixo da gangorra 0–4 (as duas diagonais do mesmo quadrado), e a 5→1 por baixo
>   do eixo da 2–4. Uma calha que vira não pode ter uma canaleta embaixo. As canaletas fixas foram refeitas nas bordas: 3→0, 6→3, 6→7, 7→4, 1→0.
> - **A 3ª camada do nível 5.** A ficha tinha uma isca só (a 1–2, que fica). Entrou uma 5ª gangorra, a **5–8**, que começa vazando do 8 para o
>   5 e tem de ser virada para ENTRAR no 8. A regra a entender é uma só: as calhas do desenho descem a partir da ignição, e as que encostam no
>   desenho por fora têm de descer PARA ele. «Virar tudo» vaza pela 1–2; «virar só as do desenho» vaza pela 5–8; «fogo no centro» não alcança o 8.
> - **A ordem importa.** Quando uma casa pega, a poça das calhas que descem PARA ela queima ali (o fogo não sobe) e a calha fica gasta, mesmo que
>   a outra ponta pegue depois. Uma conta sem ordem erra em 666 de 1440 casos; o verificador agora roda o motor quadro a quadro (a `FireGrid`).
> - **O dado escorregava.** O dado de Peso (gravidade 30, atrito 7) numa calha de 8,8° chega a 0,65 m/s, e o motor só o dá por parado abaixo de
>   0,45: ele descia até o eixo. A pedra da calha é áspera: abaixo de 1,2 m/s o dado para em cima dela (`clampDie` da sala).
> - **O tempo.** O fogo corre uma calha em 0,8 s; uma calha virada leva 0,5 s para bater no batente e 0,9 s para o óleo escorrer. Segurar a que
>   pende DEPOIS de acender não chega a tempo: o centro pega 0,9 s antes de ela assentar.
- **A ideia.** O chão do Fio de Fogo (cap. 1) de novo, mas cinco trechos são gangorras: o óleo corre para a ponta mais baixa e o dado numa ponta a
  faz descer. A gangorra IGUAL (eixo com IGUAL talhado) fica virada; a que PENDE (uma pedrinha presa numa ponta) volta quando o dado sai. E o fogo
  precisa do dado na mão.
- **A rede** (casas 0 a 8 linha a linha; a linha 0 é a do fundo, a da porta): canaletas fixas 3→0, 6→3, 6→7, 7→4, 1→0; gangorras 0–4, 2–4,
  1–2 e 5–8 (IGUAL) e 4–8 (PENDE, a pedra na ponta do 4). No começo: 0–4 e 2–4 descem para o 4, a que pende leva do 8 ao 4, a 1–2 do 1 ao 2, a
  5–8 do 8 ao 5.
- **O que se lê.** «ACENDER UM» e o glifo FAZER grande sobre o arco (a Casa lê pontos e linhas queimadas), com a cópia ao lado.
- **Solução.** 1) Virar a 0–4 (dado na ponta do 0, recolher), a 2–4 (dado na ponta do 2) e a 5–8 (dado na ponta do 8). 2) Pôr fogo no canto da
  frente à direita (8): o fogo desce pela que pende até o centro, e o centro o manda ao 0 e ao 2. A poça da 5–8 queima no 8, a da 1–2 no 2.
- **Dedução?** A lição do Fio («fogo no centro») só escreveria FAZER com a que pende virada para o 8: o dado teria de estar nela e na mão ao mesmo
  tempo. Como a sala começa, nenhuma ignição escreve FAZER.
- **Testar à força.** 144 combinações (16 montagens × 9 ignições), 72,5 tentativas na média ao acaso (~25 min); testando só os pontos do glifo,
  52 (~16 min); quem entendeu a que pende (o fogo no 8), 8,5 (~3 min); quem lê tudo, 1. Cada erro: a cópia pisca o que o fogo escreveu, o
  escuro, e no escuro a Casa repõe as calhas (virar de novo custa ~5 s cada).
- **Palavras.** ACENDER, UM (cap. 1); IGUAL (rótulo no eixo, que acende enquanto ela segura sozinha); FAZER é um desenho a copiar.
- **Cenógrafo.** Gangorra legível de longe: a calha inclinada, com a ponta baixa escura de óleo; a pedrinha presa da que pende bem visível.

### s7 · A Balança Acesa · faixa 3 · Peso + Fogo · `verify_c2_balanca_acesa.mjs` (refeita pela régua em 06/12; a 1ª versão substituiu «A Placa que Julga»)
> **4ª rodada (enigmista, 06/12: refeita pela régua, `docs/DIFICULDADE.md` §18; DESIGN.md §169; PUZZLES.md, Sala 32). A ficha abaixo (a 2ª e a
> 3ª rodada) fica como registro.** A régua pedia 1 em 1000 e a sala tinha 40 tentativas. A proposta da lista (§11.2, item 5: sem contagem e com dois
> pratos por lado, em duas vigas) repetiria a viga dupla da s18. Ficaram os braseiros pendurados, a lei e a porta sem contagem; no lugar das vigas:
> - **O Fogo derruba de dois jeitos.** Nas brasas, o braseiro acende e cai ACESO; na corda à vista, acima da argola (o gesto das pedras da s5), ela
>   arrebenta e ele cai APAGADO. A balança pesa o que caiu; a lei conta o que arde. A resposta pede um peso que não arda.
> - **Sete braseiros** (esquerda: UM, DOIS grande, CINCO, um pequeno sem nome; direita: QUATRO grande, um pequeno sem nome, TRÊS grande); a lei «TRÊS
>   BOATO IGUAL VERDADE»; boatos «DOIS E CINCO», «TRÊS E CINCO», «QUATRO E CINCO», «ACENDER CINCO BRASEIRO», «ACENDER TRÊS PEQUENO BRASEIRO» (o par
>   mínimo nome/quantidade agora na mesma parede); a cartela «IGUAL CONFIRMADO»; a porta sem frase e sem soquetes.
> - **Solução:** nas brasas o DOIS, o CINCO, o TRÊS e o QUATRO; a corda do pequeno sem nome da direita; o dado na esquerda (2 + 1 + 2 = 2 + 1 + 2).
> - **A régua:** 1 em 4374; ao acaso ~14,5 h; o testador ideal ~1,8 h; pensar ~15 min; só acendendo ou só pelas cordas, contradição; o elo mais fraco,
>   pular uma frase de quantidade (10 ou 11 tentativas). I 3, O 2, M 2, Inf 1, F 3: faixa 3.
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2balancaacesa.ts`, `pesoRoberval.ts`; DESIGN.md §132; PUZZLES.md, Sala 32).** O que a ficha da
> 2ª rodada não aguentava no motor, e o que mudou (a lógica e a resposta são as mesmas):
> - **A balança.** A de `makeScale` tem os pratos pendurados por varas que se juntam embaixo da ponta do travessão: o que cai de cima passaria
>   pelo cabide; e as massas dela são fixas. A sala usa uma **balança de pratos por cima** (Roberval: travessões embaixo, bacias de areia sempre
>   na horizontal, nada por cima), com a mesma regra, o ferrolho, MAIS e MENOS nos aventais e IGUAL na cartela.
> - **«ACENDER UM» era ambíguo.** A s5, a s6 e o Fio usam «ACENDER N» como quantidade; lido assim, a sala aceitava três conjuntos. O boato virou
>   **«ACENDER BRASEIRO UM»** (o número depois da coisa é nome), ao lado de «ACENDER TRÊS BRASEIRO» na porta (a quantidade antes). **[narrador]**
> - **A porta conta de verdade:** três soquetes; a 3ª ignição esfria os outros (sem a conta, quatro conjuntos passavam).
> - **O E:** o relevo refeito da s4 (o par apagado/apagado também sem E) derruba a leitura «mesmo estado», que deixava passar DOIS + CINCO +
>   GRANDE; o erro também a derruba (nenhum boato acende).
> - **A leitura:** o nome são os pontos talhados no corpo da cesta (uma plaqueta quadrada lia como face de dado); cestas e bacias maiores; a
>   moldura atrás da balança, lida de 2 m na frente dela por cima da cartela e por baixo dos braseiros; a chama na areia abaixa (alta, tapava a
>   moldura na conta). A ordem nas bacias: UM, DOIS, TRÊS à esquerda; QUATRO, GRANDE, CINCO à direita.
- **Por que mudou.** Na Placa que Julga o Peso só apertava o «enviar» (o dado na placa): o Fogo fazia a dedução sozinho e o Peso era enfeite. Aqui o
  fogo escolhe os pesos e o peso fecha a conta, e a sala continua ensinando o E e a lei.
- **A ideia.** Braseirinhos de ferro pendurados sobre os pratos de uma balança: aceso, o fogo come a corda e o braseiro **cai no prato**, ainda aceso.
  O que se acende é o que pesa. O dado de Peso entra na conta (2) e é ele que manda a Casa pesar.
- **A forma.** Uma balança grande, travada por pinos de ferro, com bacias de areia nos pratos. Sobre o prato da esquerda, três braseirinhos PEQUENOS,
  UM, DOIS e TRÊS (o número no aro); sobre o da direita, dois pequenos, QUATRO e CINCO, e um GRANDE sem número (o aro só tem o glifo GRANDE). Cada um
  pendurado numa corda que passa pela boca dele, à vista até a viga.
- **O que se lê.** A porta: «ACENDER TRÊS BRASEIRO» e, no fiel da balança, «IGUAL CONFIRMADO». Numa moldura ao lado: os boatos «ACENDER BRASEIRO UM»
  (3ª rodada; era «ACENDER UM») · «UM E GRANDE» · «TRÊS E QUATRO» · «TRÊS E GRANDE» e a lei «UM BOATO IGUAL VERDADE» (a da Lei Pequena).
- **Solução.** Acender **TRÊS, CINCO e o GRANDE** (caem nos pratos) e pôr o dado de Peso no prato da **ESQUERDA**: 1 + 2 = 1 + 2.
- **Dedução.** (1) *A balança:* três caem e o dado (2) entra; o único jeito de ficar no meio é o GRANDE cair, mais um de cada lado, com o dado na
  esquerda (seis jeitos). (2) Com o GRANDE caído, «ACENDER UM» e «UM E GRANDE» dizem a mesma coisa (como os dois boatos do Tribunal): a lei (um só)
  derruba as duas, o UM fica apagado. (3) «TRÊS E GRANDE» passa a dizer «o TRÊS caiu»: sem o TRÊS (só o DOIS à esquerda) nenhum boato seria
  verdade; com o TRÊS, ela é a verdadeira, e «TRÊS E QUATRO» tem de mentir: o CINCO. **É o peso que faz duas frases dizerem o mesmo**: a interação
  está dentro da dedução, não ao lado dela.
- **Armadilhas.** Sem a balança (só as frases): 9 conjuntos. «Boato é mentira» deixa 2; «boato é verdade», contradição. O dado pesando 1 ou 3, ou o
  GRANDE contando 1: outras respostas ou nenhuma (as regras do Peso entram na conta).
- **Testar à força.** 40 combinações; ao acaso, ~20 tentativas de ~22 s (~7 min). Quem entende só a balança e testa os seis que ficam no meio: 3,5 na
  média, 6 no pior caso (~2 min), e na ordem de quem testa sem ler (UM, DOIS, TRÊS com o QUATRO, depois com o CINCO) a resposta é a última. Quem lê
  tudo: 1. Chutar a última parte é possível, mas não é só sorte: a balança tem de ter sido entendida para chegar a seis.
- **O erro ensina.** Se a balança não fica no meio, os pinos saem e ela pende (MAIS e MENOS nos pratos): o erro é de peso. Se fica no meio, a Casa
  conta: os boatos verdadeiros daquele conjunto acendem um por um e o UM da lei pulsa (o efeito que ensina o E e a lei; não diz a resposta). Depois o
  escuro; no escuro a Casa repõe (os braseiros voltam ao alto, apagados, nas cordas refeitas).
- **Palavras.** E (figura na s4 e na s5, efeito aqui), ACENDER, TRÊS, BRASEIRO, UM, QUATRO, GRANDE (rótulo no aro), BOATO, IGUAL, VERDADE, CONFIRMADO.
- **Cenógrafo.** Os seis braseiros legíveis de onde se lê a moldura (o número no aro; o GRANDE visivelmente o dobro); a corda passando pela boca do
  braseiro (é o que diz «aceso, cai»); a balança de frente para a porta; o furo de luz longe dela (3.3).
- **[motor]** O braseiro pendurado (1.5, `Corda`): acender queima a corda quando a cena do dado queimando termina; o braseiro cai no prato e continua
  aceso; a balança travada até o dado; a contagem dos boatos no erro; a reposição no escuro.
- **Segredo:** a folha **p21** (3.5), num canto longe da balança.

### s8 · As Pontes Levadiças · faixa 3 · Fogo + Peso · `verify_c2_levadicas.mjs`
> **4ª rodada (enigmista, 06/12: refeita pela régua, `docs/DIFICULDADE.md` §19; DESIGN.md §170; PUZZLES.md, Sala 33). As fichas abaixo (a 2ª e a
> 3ª rodada) ficam como registro.** A régua pedia 1 em 1000 e a sala tinha 8 conjuntos. Ficaram a planta, os três lances, a volta e o nicho do cesto Z.
> - **Cinco cordas em cadeia por ponte** (a de cima leva as de baixo): X laje 2 + GRANDE·GRANDE, cesto PEQUENO preso + GRANDE·PEQUENO·PEQUENO; Y laje
>   2 + PEQUENO·GRANDE·GRANDE, cesto GRANDE e PEQUENO presos + PEQUENO·GRANDE; Z laje 2 + PEQUENO·GRANDE·PEQUENO e GRANDE·PEQUENO, cesto GRANDE e
>   PEQUENO presos, sem corda, no nicho. As da laje pendem de um mastro; as do cesto, de um braço embaixo dele.
> - **A caixa do contrapeso** (X e Y): com a ponte no fundo, o cesto fica numa caixa no alto (o dado não chega, o Fogo não vê). A ponte só sobe pelo
>   Fogo, passando do ponto; o cesto desce e aparece; acerta-se até IGUAL, com ela em cima.
> - **O julgamento:** o dado na placa; a lei «IGUAL TODOS CONFIRMADO» (as três iguais, não só em cima). Errado: a recusa.
> - **Solução:** X a corda de baixo da laje e a de baixo do cesto; Y a do meio da laje e a de cima do cesto; Z (da ilha 2) a do meio da cadeia da
>   esquerda e a de cima da da direita; voltar, o dado no cesto Z e recolher; o dado na placa.
> - **A régua:** 1 em 1728; ao acaso ~29 h; o testador que não lê a lei ~3 h (178 jeitos de chegar à placa); pensar ~15 min; o elo mais fraco, quem
>   entende tudo menos a conta e mede ponte por ponte (~17 min). I 3, O 2, M 2, Inf 2, F 3: faixa 3.
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2levadicas.ts`; DESIGN.md §133; PUZZLES.md, Sala 33).** O que a ficha da 2ª rodada não aguentava
> no motor e na planta, e o que mudou (a ideia, a ordem e a corda certa são as mesmas):
> - **«Dois níveis» não cabia na planta.** A sala sobe 6 m (de -14 a -8) em 26 m. Ficou em três lances: a entrada a 0, a ilha 1 de 0 a 2, a ilha 2
>   de 2 a 4, o patamar de 4 a 6. Cada ponte fica, em cima, rente aos dois lados do poço dela (X a 0, Y a 2, Z a 4), e cada ilha tem uma escada de
>   degraus de 0,2 m (o motor sobe sozinho). Os dois lados de cada poço ficam na mesma altura: nenhum se atravessa caindo ou correndo (provado).
> - **A pedra «dentro do cesto» não ficava mais leve.** Uma pedra pendurada DENTRO do cesto cai no cesto e continua pesando nele. Toda pedra que se
>   queima pende de um **braço de ferro** preso à peça, para fora dela, e cai no fundo do poço, que não é peça de corrente nenhuma (o contrário da
>   Lousa de Pedra, em que a pedra caía na placa e pesava). E a corda embaixo do MEIO do cesto ficava escondida pelo próprio cesto: o arco do Fogo
>   batia nele antes (provado com o arco de verdade, `arcTo`, e o cesto como caixa pendurada).
> - **A corda ry «por baixo da laje» não se via.** Com a laje no fundo do poço, o que pende embaixo dela fica embaixo dela. O braço da ry sai da
>   face ESQUERDA da laje Y: de cima da ilha 1 vê-se a pedra pendurada ao lado da ponte.
> - **O cesto Y era um GRANDE.** Agora é um PEQUENO preso e um PEQUENO pendurado (**ry2**), igual ao cesto X: a Y pesa 3 contra 2, e a ilha 1 tem
>   duas cordas da Y, uma de cada lado da conta. A pergunta deixa de ser «qual das duas cordas que eu vejo» (rx na entrada, ry na ilha) e vira
>   «de que lado se tira o peso»: da laje (ry, a Y fica IGUAL) ou do contrapeso (ry2: 3 × 1, e com o dado 3 × 3, a ponte nem sobe). As duas cordas
>   dos cestos (rx, ry2) são a mesma isca, e o erro de uma ensina a outra.
> - **O cesto Z no nicho.** O nicho fica no canto da entrada, à direita, atrás de quem entra; a corrente da Z sobe da laje até o teto e corre por ele,
>   de volta, até o nicho (três polias): da ilha 2, sem cesto à vista, segue-se a corrente com os olhos.
> - **O alcance de verdade.** O cesto Z só da entrada; o X da entrada e do pé da ilha 1; o Y do alto da ilha 1 e do pé da ilha 2; a placa só do
>   patamar; rx da entrada e da ilha 1; ry e ry2 da ilha 1 e da ilha 2, nunca da entrada. Cada cesto tem uma caixa de mira com soquete (como a C7): a
>   borda vazada barrava a mira e o dado ficava em cima dela.
> - **Números:** nenhum (a porta é a frase da s1); a regra do número-nome não entra.
- **A ideia.** A s3 com três poços e o Fogo. Algumas pedras pendem de uma corda (debaixo da laje ou dentro do cesto): queimada, cai no poço e aquele
  lado fica mais leve até a Casa repor (cair no poço: escuro e volta à entrada). A forma de O Mirante guardado: dois níveis.
- **A forma (3ª rodada).** ENTRADA (0), ILHA 1 (0 → 2), ILHA 2 (2 → 4), PATAMAR (4 → 6). Ponte X: laje GRANDE; cesto PEQUENO preso + PEQUENO no
  braço (corda rx) → IGUAL. Ponte Y: laje GRANDE + PEQUENO no braço da face esquerda (ry); cesto PEQUENO preso + PEQUENO no braço (ry2) → pende
  (3 × 2). Ponte Z: laje GRANDE; cesto PEQUENO, no nicho da entrada, com a corrente pelo teto → pende. Porta com placa, no alto do patamar.
- **Solução.** 1) Dado no cesto X, recolher (fica). 2) Atravessar X. 3) Da ilha 1, queimar ry. 4) Dado no cesto Y, recolher (fica). 5) Voltar pela X
  à entrada. 6) Dado no cesto Z. 7) Atravessar X, Y e Z. 8) Recolher (a Z cai atrás). 9) Dado na placa.
- **Dedução?** Toda saída queima exatamente ry; sem ela, a Y pende e o dado não segura Y e Z ao mesmo tempo. Tirar o peso do contrapeso (rx ou ry2)
  é o lado errado da conta. O cesto Z no nicho da entrada pede a volta (sem o nicho, a sala sairia sem fogo e sem voltar).
- **Testar à força (3ª rodada, `verify_c2_levadicas`).** Dos 8 conjuntos de cordas, só {ry} sai. Queimar rx ou ry2 mata a sala (56 + 42 estados,
  nenhum sai sem o escuro). Para a frente, sem voltar: sem saída. Testando um por um, ~3000 ações; quem só chuta as cordas, 4,5 tentativas (~6
  min); quem tem o hábito (a corda que vê primeiro), 1,5 escuro na média; quem lê os pesos, 1 (8 ações, ~2 min). A saída de uma sala morta é cair no
  poço (o escuro repõe tudo) ou Reiniciar a sala na pausa.
- **Palavras.** Nenhuma nova (IGUAL na cartela das rodas X e Y, pelo efeito; a frase da s1 na porta).
- **Cenógrafo.** A subida em três lances; o braço da ry e a pedra pendurada ao lado da laje Y, vistos da ilha 1; a corrente da Z correndo pelo teto
  até o nicho (é ela que manda voltar); o nicho no canto da entrada, que ninguém vê ao entrar (atrás de quem chega).

### s9 · A Volta à Biblioteca · nível 6 (o elevador) · `verify_c2_elevador.mjs`
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2elevador.ts`; DESIGN.md §134; PUZZLES.md, Sala 34).** O que a ficha não aguentava no motor e
> na planta, e o que mudou (a ideia, as massas e a resposta são as mesmas: queimar o PEQUENO e subir de dentro):
> - **O elevador saiu do canto do Átrio.** O `LIFT` da planta (local 4,6 · -24,5) cai em cima do escritório do Escrivão (`biblioteca.ts`, DX 4,1 ·
>   DZ -23,5). Ele foi para o poço ao lado da Biblioteca, no lugar do «8b» (S[109], 4 × 15,9 m, a leste das alas do Museu e da Aula): a sala 9 é
>   esse poço. Embaixo (-8), a entrada; a escada do 8b sobe 6,5 m até o **patamar** (-1,5, o térreo da Biblioteca: o lugar da porta nova fica ali,
>   livre, em frente a `DOOR_BIB`); a gaiola sobe do patamar ao **alto** (+7,3), onde fica a porta da sala, de frente para a passarela do Átrio (o
>   2º andar). A Biblioteca não mudou nesta rodada.
> - **«O cesto a ~3 m, pela grade do teto da gaiola» não cabia:** a corrente é uma só, então o cesto anda o mesmo que a gaiola (8,8 m) e não pode
>   ficar em cima dela. Ele fica **ao lado**, na frente da gaiola, 0,7 m acima do piso do patamar, do outro lado de uma mureta baixa: de dentro, por
>   cima da grade da frente (baixa), o dado se põe nele (1,95 m; o olho 0,4 m acima da borda, vê-se dentro). Com a gaiola no alto, o cesto fica no
>   fundo do poço do contrapeso, ao pé da entrada: é dali, da borda, que se queimam as cordas (é onde se chega primeiro).
> - **A manivela repõe a Casa inteira** (as pedras e a gaiola lá em cima). A da ficha só re-pendurava as pedras; com a gaiola embaixo segura pelo
>   IGUAL, o dado no cesto (3 + 2) a levantava: «queimar qualquer corda, manivela, subir» passava sem a dedução (o verificador mostra o caminho).
> - **A cartela do IGUAL** vai também na gaiola (a catraca dela, na viga da frente, por dentro): a da roda fica a 11 m do patamar, atrás da galeria
>   de cima, e só se lê de lá de cima. O erro acontece dentro da gaiola, de frente para a cartela.
> - **Os pesos da gaiola** ficam embaixo do piso dela: no começo, do patamar, olhando para cima (o GRANDE a ~10 px no celular, o PEQUENO a ~7);
>   com a gaiola no patamar, da borda do poço, por baixo da laje (~9).
> - **Os dois sentidos** saem da regra, sem peça nova: dentro da gaiola no alto, recolher o dado a traz de volta (a lição do Contrapeso); se ela
>   desceu vazia, a manivela do alto a repõe lá em cima, e o dado no piso dela a leva para baixo.
> - **A cena do giz não cabe nesta sala:** ela pede a galeria em volta do vão do Átrio, com o friso das frases (`textos.md` §2). Ela fica para o
>   2º andar da Biblioteca, entre a porta do alto desta sala e a porta alta do Arquivo (s10), junto com a passarela e a porta nova (DESIGN.md §134).
> - **Régua:** a lógica é curta (dois passos), o erro é barato (sem escuro, ~33 s) e mostra a conta. O 6 vem do espaço e da 1ª vez que o Fogo tira
>   peso para o Peso usar; é o 6 mais leve do capítulo (s8 e s10 pedem mais). Fica como a ficha pediu; se o Pedro quiser, ela pode ser lida como um
>   5 de hub, entre dois 6.
- **O que é.** O centro do mundo, de novo, como área livre, com uma coisa obrigatória (o elevador) e duas cenas: a do giz (2º andar) e o Museu que
  pesa nomes (térreo, opcional).
- **O elevador.** No canto do Átrio, uma gaiola pendurada numa roda lá no alto (no 2º andar); a corrente desce do outro lado até um cesto. A gaiola
  tem um GRANDE e um PEQUENO presos no fundo (3). O cesto tem um GRANDE pendurado embaixo dele numa corda (k1) e um PEQUENO noutra (k2): 3. IGUAL:
  a gaiola está lá em cima e não se mexe. A Casa não pesa gente.
- **Solução.** 1) Queimar a corda do **PEQUENO** do cesto (k2): o cesto fica com 2 e a gaiola (3) desce. 2) Entrar. 3) De dentro, o dado de Peso no
  cesto (à vista pela grade do teto da gaiola): 4 contra 3, ela sobe.
- **Dedução?** Queimar o GRANDE (o «tirar o peso grande») também traz a gaiola, mas o dado dá 1 + 2 = 3 contra 3: IGUAL, ela não sobe, e o IGUAL da
  roda acende: o erro mostra o porquê. Uma **manivela** ao pé do poço (E/AGIR, só com a gaiola embaixo) sobe as pedras caídas: área livre, sem
  escuro.
- **Testar à força.** 4 jeitos de queimar; o errado custa uma volta de manivela (~6 s).
- **A cena do giz** (2º andar): `textos.md` §2. Ela não tem puzzle e não trava nada depois do «Pegar o giz».
- **O Museu que pesa nomes** (térreo, opcional): seção 3.4.
- **Cenógrafo.** A gaiola, a roda e o cesto (o cesto a ~3 m, à vista e ao alcance do arremesso pela grade do teto da gaiola com ela embaixo); o
  2º andar acessível só pelo elevador (as escadas seguem desabadas, como no cap. 1); a mesa do escritório **sem o toco de giz** depois da cena.

### s10 · O Arquivo Alto · nível 6 · Peso + Fogo + giz · `verify_c2_arquivo.mjs` (2ª rodada: a torção da Balança Acesa)
> **4ª rodada (enigmista, 06/12: refeita pela régua, `docs/DIFICULDADE.md` §17; DESIGN.md §167; PUZZLES.md, Sala 35; no jogo, `rooms/c2arquivo.ts`).**
> O que vale agora é a 4ª rodada; o texto abaixo (2ª e 3ª) é a versão antiga, dos braseiros pendurados.
> - **A ideia: as frases que pesam.** Os boatos são **doze tábuas de madeira** em pé nas bacias da balança da s7 (nada pendurado), em duas estantes baixas de
>   duas filas; cada uma pesa pelo tamanho (PEQUENA 1, GRANDE 2). O Fogo **queima** a tábua: ela sai do prato e sai da conta da lei. As frases falam do
>   próprio fogo («ACENDER DOIS GRANDE» = exatamente duas GRANDES queimadas) ou do peso do CRIME (a pedra na bacia da esquerda; o peso só na **lisa**, que o
>   giz lê: «CRIME IGUAL DOIS GRANDE CONFIRMADO»). A lei «DOIS BOATO IGUAL VERDADE» conta as tábuas de pé; a cartela, «IGUAL CONFIRMADO».
> - **Solução:** esfregar a lisa (o CRIME pesa 4); queimar as duas GRANDES (uma é «CRIME IGUAL QUATRO PEQUENO», o boato verdadeiro) e, na esquerda, «CRIME
>   IGUAL QUATRO GRANDE», «ACENDER UM PEQUENO», «ACENDER TRÊS GRANDE» e «CRIME IGUAL TRÊS PEQUENO»; o dado de Peso na direita (4 + 1 + 1 = 4 + 2). As duas
>   «ACENDER DOIS GRANDE» são as verdades de pé.
> - **Pela régua:** 1 em 8192; o testador ideal ~11 h; pensar ~20 min; o elo mais fraco, quem não esfrega a lisa (~54 min); I 3, O 2, M 2, Inf 2, F 3:
>   faixa 3. As armadilhas e a geometria: `DIFICULDADE.md` §17 e o verificador.
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2arquivo.ts`; DESIGN.md §136; PUZZLES.md, Sala 35).** A lógica e a resposta são as mesmas; o que
> mudou para caber no motor e se ler:
> - **«ACENDER BRASEIRO TRÊS»** (a lisa) e **«ACENDER BRASEIRO UM»** (o boato): o número depois da coisa é nome (a nota do narrador, abaixo).
> - **A porta não conta mesmo:** qualquer conjunto, de nenhum a cinco, chega ao julgamento (64 tentativas possíveis, não 62). O julgamento espera o
>   dado voltar à mão depois de um erro (sem a conta da s7, o dado que ficava na bacia julgava de novo depois do escuro).
> - **As bacias maiores** (raio 1,1 m): dois GRANDES e um PEQUENO cabem atrás, o dado na frente.
> - **A lisa** fica à esquerda da moldura, no mesmo plano, com a moldura de frase confirmada à vista; a frase aparece escura no meio do giz
>   (frotagem). No erro em que ela não vale, a moldura dela pulsa.
> - **O ensino do giz que lê:** uma tábua da história, perto da entrada, gasta e meio esfregada por alguém (VOCÊ ACENDER à mostra).
> - **O segredo da p23:** a ala escura no canto do fundo à esquerda, o soquete frio na ponta da estante, a vaga vazia.
> - **O Fogo** acende o braseiro quando encosta na cesta ou na corda dele, a cada passo da física (a regra da s8).
- **Por que mudou.** O mesmo problema da s7 antiga: o Peso só julgava. Agora é a torção da s7 (fileira regra → torção), na 1ª sala com o giz, o giz
  que LÊ (esfregar uma tábua lisa mostra a frase).
- **A ideia.** A máquina da s7 com quatro mudanças: (1) os tamanhos se misturam (o peso de cada braseiro se lê nele); (2) a porta **não diz quantos**
  (quantos caem sai da conta); (3) a confirmada está numa tábua **LISA**; (4) o dado vai no **outro** prato (o hábito da s7 não serve).
- **A forma.** A balança travada, com os braseiros pendurados: sobre a esquerda, UM (GRANDE), DOIS (GRANDE) e TRÊS (PEQUENO); sobre a direita, QUATRO
  e CINCO (PEQUENOS). As frases em molduras talhadas perto da balança, longe das estantes (a tábua de história nunca é pista).
- **O que se lê.** A porta: só «IGUAL CONFIRMADO», no fiel. A confirmada, LISA: «ACENDER TRÊS». Boatos: «ACENDER UM» · «UM E QUATRO» · «DOIS E TRÊS» ·
  «TRÊS E QUATRO». Lei: «DOIS BOATO IGUAL VERDADE» (a do Tribunal).
  > **Para quando a sala for feita (o narrador, 30/11; a regra nova do `LINGUA.md`: número antes da coisa = quantidade, depois = nome):** «ACENDER
  > TRÊS» e «ACENDER UM» aqui são NOMES (o braseiro TRÊS aceso, o braseiro UM aceso), e lidas como quantidade dariam outra conta (a mesma
  > ambiguidade que a s7 teve com «ACENDER UM»). Devem virar **«ACENDER BRASEIRO TRÊS»** (a lisa) e **«ACENDER BRASEIRO UM»** (o boato), como na s7.
  > A lógica não muda; o `verify_c2_arquivo.mjs` passa a conferir as palavras de cada frase (como o da s7) quando a sala existir.
- **Solução.** 1) Esfregar o giz na tábua lisa: «ACENDER TRÊS». 2) Acender **DOIS, TRÊS e QUATRO**. 3) O dado de Peso no prato da **DIREITA**: 2 + 1
  = 1 + 2.
- **Dedução.** (1) O TRÊS cai (a lisa). (2) A balança, com o TRÊS caído: um GRANDE da esquerda (UM ou DOIS), um pequeno da direita (QUATRO ou CINCO) e
  o dado na direita; três caem, embora a porta não diga. (3) Com o TRÊS caído, «DOIS E TRÊS» diz «o DOIS caiu» e «TRÊS E QUATRO» diz «o QUATRO caiu».
  Com o UM seriam três verdadeiros (com o QUATRO) ou um (com o CINCO); com o DOIS e o QUATRO, dois: a lei.
- **Armadilhas.** Sem esfregar a lisa sobram 2 respostas (o giz é necessário). Sem a balança, 4 conjuntos. O número como peso (o TRÊS pesaria 3, a
  armadilha da Balança do cap. 1): contradição. O dado na esquerda (o hábito da s7): com o TRÊS caído, nada fica no meio. Os hábitos «boato é
  mentira» e «boato é verdade»: contradição.
- **Testar à força.** 62 combinações; ao acaso, ~31 tentativas de ~22 s (mais de 11 min). Quem entende só a balança: 8 que ficam no meio (4,5 na
  média); com a lisa lida, 4. Quem lê tudo: 1. O erro mostra a conta, como na s7.
- **A história** (`textos.md` §3): as tábuas da linha 1 com CONFIRMADO, a tábua mais velha (o achado de CRIME), a vaga vazia (folha p23). As frases
  do puzzle ficam em molduras de outra forma, perto da balança: a tábua de história nunca é pista.
- **Cenógrafo.** Os tamanhos legíveis lado a lado (o GRANDE o dobro do PEQUENO, como na s7); a tábua lisa reconhecível como lisa (a moldura sem nada
  dentro); a balança longe das estantes.
- **[motor]** A mesma máquina da s7; o `rub` da tábua lisa (existe em `fire.ts`).

### s11 · O Mirante dos Pesos · respiro 2 · área livre
- **O que é.** Uma galeria alta que dá para o **salão de pesos** lá embaixo, por onde passam as salas 12 a 16 (de cima se veem as portas delas; uma
  ainda sem título, a da s16, que o Escrivão escreve na s15, `HISTORIA.md` F2). **No caminho:** a **Balança grande** (o achado de PENA, `textos.md`
  §4) e a folha **p24**, perto dela.
- **Segredo:** a constelação **C8** (gema 2), camada 2: volta-se depois da s13 (3.2). **Furo:** um dos 4 da face 4.
- **Cenógrafo.** O mural da Balança grande longe de qualquer coisa de puzzle; a lousa de placas velha da C8 no salão de baixo, vista inteira do
  parapeito; os riscos de contagem a giz no parapeito (a pista da C8).

### s12 · A Lacuna · nível 7 · Fogo + Peso + giz · `verify_c2_lacuna.mjs`
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2lacuna.ts`; DESIGN.md §139; PUZZLES.md, Sala 37).** A lógica é a mesma (erguer as duas GRANDES
> pelo nome, a corda, o dado na direita); o que mudou para caber no motor e se ler:
> - **as GRANDES se chamam TRÊS e CINCO** (eram UM e QUATRO, os pontos de dentro de PEQUENO e GRANDE: quem esquecesse as laterais erguia uma
>   GRANDE por acaso); os PEQUENOS, UM, DOIS e QUATRO; em fila: UM, CINCO, DOIS, TRÊS, QUATRO;
> - **a corda da direita não tem frase** («ACENDER UM» leria «acender o UM»), e a pequena dela não tem nome;
> - **a Casa ergue por ganchos** num pórtico (nada flutua); com GRANDE ou PEQUENO, os ganchos de todas as que respondem estremecem e o giz some;
> - **a demonstração** no alto da escada: «PEGAR PEDRA [PEQUENO] CONFIRMADO» com uma pedra pequena sem nome, sozinha (a palavra vale quando há uma só);
> - **a sala desce:** entra-se a +7,3 numa galeria e a escada desce até o chão do puzzle (+2), como a planta pede;
> - **a p25 não foi feita aqui** (UM já é nome de pedra da balança, e a pedra sozinha sem nome virou a demonstração): proposta, na s13 ou s14.
- **A ideia.** A 1ª ORDEM que o jogador completa: uma frase talhada, CONFIRMADA, com duas casas lisas, «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO». O giz
  escreve nas casas; o Fogo acende a frase (soquete); acesa, a Casa FAZ o que ela diz: ergue do prato as pedras com esses NOMES. Casa que não nomeia
  exatamente uma pedra não faz nada e o giz dela desbota (é boato).
- **A forma.** Uma balança: no prato da ESQUERDA cinco pedras com o número talhado (o nome): um GRANDE «UM», um GRANDE «QUATRO», e três pequenos
  «DOIS», «TRÊS», «CINCO». O prato da DIREITA tem o encaixe do dado e, em cima, um PEQUENO numa corda («ACENDER UM»). IGUAL talhado no poste.
- **Solução.** 1) Escrever **UM** e **QUATRO** nas casas. 2) Acender a frase: a Casa ergue os dois grandes. 3) Queimar a corda do pequeno de cima da
  direita: ele cai no prato. 4) O dado de Peso no prato da direita: 1 + 1 + 1 = 1 + 2, IGUAL.
- **Dedução?** Escrever GRANDE não serve (há dois). Quem quer tirar «os de peso dois» escreve DOIS e vê subir uma pedra **pequena** (a que se
  chama dois). Sem a corda não dá: o Fogo entra duas vezes.
- **Testar à força.** 168 combinações; cada erro ~25 s (reescrever, acender, queimar, pesar), escuro, as pedras voltam e o giz é apagado.
- **Palavras.** PEGAR (cap. 1, o dado no Vestíbulo e a C-Bib), PEDRA (s5), E (s4, s7), os números e GRANDE/PEQUENO (cap. 1).
- **Segredo:** ~~a folha **p25** (3.5)~~ foi para a s13.

### s13 · A Lousa de Giz · nível 7 · Fogo + Peso + giz · `verify_c2_lousa_giz.mjs`
> **2ª rodada (enigmista, 30/11: no jogo, `rooms/c2lousagiz.ts`; DESIGN.md §140; PUZZLES.md, Sala 38).** A ficha abaixo virou a regra da C8
> (s11, um segredo), que entrou antes no jogo com a mesma máquina: queimar duas barras, o dado embaixo da pedra que não é dele, o giz nas duas
> linhas por cima das placas que ficam em cima. Para a s13 ser a versão do caminho, mais pesada e não repetida, a novidade é **tirar um ponto**:
> - **o centro já começa afundado:** um GRANDE na placa 4, preso a uma corrente numa roda (a da s3) que desce até um cesto em cima da placa 3, com
>   um PEQUENO dentro; em cima do cesto, uma PEQUENA numa corda. A cruz MAIS deixa de ser uma isca entre outras e vira o estado em que a sala
>   começa (o ponto do meio já está lá);
> - **a solução:** queimar a pequena de cima do cesto (2 = 2: IGUAL, nada mexe), o dado no cesto (desce, o centro sobe), recolher (IGUAL: o cesto
>   fica embaixo, o 3 vira ponto, o centro fica em cima), queimar a barra 5-7, a cruz a giz, o dado na placa 1 embaixo da pedra que não é dele;
> - **a s5 e a C8 dão o hábito que erra:** completar os quatro braços com o dado no 3, embaixo do cesto, escreve a cruz com o ponto do meio;
> - a Casa só lê com o dado numa placa livre (a s5), e por isso o dado no cesto não é o último ponto (o verificador mostra que, sem essa regra,
>   seriam duas respostas);
> - **a entrada no alto:** o corredor 12→13 é plano e chega a +2 (a porta da Lacuna); a sala entra numa galeria e desce 4 m até o chão da grade
>   (-2, o da planta). O teto da planta subiu de +2,5 para +5,5;
> - **o relevo de JULGAR** (o achado) fica na parede do fundo, à esquerda da porta; o quadro, à direita; **a p25** (3.5) na galeria da entrada.
- **A ideia.** A grade de placas da s5 de novo; agora as LINHAS: o giz risca no chão de uma placa a outra, e a Casa lê o risco como a canaleta
  queimada do Fio de Fogo (verbo = pontos e linhas; número = só pontos).
- **O que se lê.** «ACENDER DOIS» e, sobre o arco, o glifo **JULGAR** (o poste e o travessão de uma balança: as linhas 1-7 e 3-5, o centro vazio).
  Ao lado, um mural: uma balança com um dado num prato, e o glifo JULGAR embaixo: **o achado de JULGAR** (o `textos.md` §4 o punha na s18; ver a
  seção 3.6, item 5).
- **Solução.** 1) Queimar a barra 3-7 e a barra 1-7 (as duas põem pedra no 7). 2) O dado de Peso na placa 5. 3) Com o giz, riscar no chão 1-7 e
  3-5 (passando por cima da placa do meio, que fica em cima).
- **Dedução?** A cruz de PONTOS (1, 3, 4, 5, 7) é MAIS, a da Ponte de Madeira; a de LINHAS, com o centro vazio, é JULGAR: 7 jeitos de queimar dão os
  pontos de MAIS (a trinca do meio é a isca), e com as linhas por cima a Casa não lê nada.
- **Testar à força.** 150 combinações de cordas e dado, e as linhas por cima; cada erro: escuro, as pedras sobem, o giz do chão é apagado.

### s14 · O Móbile · nível 8 · Fogo + Peso + giz · `verify_c2_movel.mjs` (novo)
> **2ª rodada (enigmista, 30/11: no jogo, `rooms/c2movel.ts` e o motor `pesoMovel.ts`; DESIGN.md §141; PUZZLES.md, Sala 39).** A solução e as iscas
> são as de baixo; o que mudou para a conta fechar e se ler:
> - **o R começa vazio por dentro:** a pedra de baixo pende do prato e pesa nele (2); com o GRANDE preso da ficha, o R começaria com 4 e a sala
>   teria 4 respostas. A conta da ficha (R = 2) já era essa;
> - **a pedra de baixo pende na frente do avental**, de um braço de ferro da borda do prato (embaixo dele, o avental a escondia e o arremesso batia
>   na bandeja); as cordas de cima pendem de uma **trave fixa** atrás do móbile (é o que diz que a pedra de cima ainda não pesa);
> - **cada vez que a frase acende, a Casa faz** (o que cai fica até o escuro); um número que o funil não tem: os pequenos estremecem e o giz sai;
> - **a demonstração** fica ao pé da escada (a sala entra numa galeria a -2 e desce 4 m, como a s12 e a s13); acesa pelo jogador, com o UM a giz
>   velho; outro número por cima mostra outra quantidade, de graça;
> - armadilha nova: quem esquece que a pedra de baixo pesa não acha resposta (precisaria de COLOCAR 4).
- **A ideia.** Uma balança pendurada em outra, e a palavra nova COLOCAR. A viga de cima tem, na ponta esquerda, a viga de baixo (pratos P e Q) e, na
  direita, o prato R. Fica tudo nivelado quando P = Q e P + Q = R.
- **A forma.** P: dois GRANDE presos, e um GRANDE numa corda em cima. Q: um GRANDE preso, e um GRANDE numa corda em cima. R: um GRANDE preso, um GRANDE
  numa corda em cima, um GRANDE pendurado **embaixo** do prato numa corda (queimar = ele cai no chão), e um **funil** com três PEQUENOS à vista sobre
  ele, com «COLOCAR ▢ PEQUENO CONFIRMADO». Na entrada, a **demonstração**: um funil sobre um prato vazio, com «COLOCAR UM PEQUENO CONFIRMADO» já escrito
  e brasa no soquete: acesa, cai um pequeno (ensina COLOCAR e a quantidade, sem custo). As vigas ficam travadas até o dado de Peso descansar num prato.
- **O que se lê.** A porta: «IGUAL TODOS CONFIRMADO» (proposta; **[narrador]** confere). Um IGUAL talhado em cada eixo.
- **Solução.** 1) Queimar a corda de CIMA do Q (Q fica com 4). 2) Queimar a corda de CIMA do R (R fica com 4). 3) Escrever **DOIS** na casa do funil
  e acender a frase: caem dois pequenos no R (6). 4) O dado de Peso no prato **R**: 8. P = Q = 4, P + Q = R = 8; os pinos saem, as vigas assentam, os
  dois IGUAL acendem.
- **Dedução.** O P não se mexe com nada útil (4); então o Q tem de chegar a 4 e o R a 8. O Q só sobe com a corda de cima (+2) ou com o dado (+2). Com o
  dado no Q, o R precisa de 8 e, com o funil inteiro, só chega a 7: então a corda do Q, e o dado vai no R: 2 + 2 + 2 + DOIS = 8.
- **Armadilhas.** A corda de cima do P (o único prato que já está certo); a corda de baixo do R («queimar tudo»); o dado no Q (o mais leve: a 1ª
  impressão); escrever TRÊS («tudo o que o funil tem»). Quem chega da s12 com «número = nome» procura o pequeno chamado DOIS e não acha número
  nenhum nos pequenos do funil: a frase só tem uma leitura (e a demonstração da entrada já a mostrou).
- **Testar à força.** 192 combinações; ao acaso, ~96 tentativas de ~21 s (mais de 30 min). **O erro mostra qual viga e para que lado**: os pinos saem,
  as vigas pendem (MAIS/MENOS nos pratos), e só então o escuro (de 191 erros, 47 acertam só a de baixo e 4 só a de cima).
- **Palavras.** COLOCAR (demonstração, aqui), PEQUENO e os números (cap. 1), IGUAL, TODOS (cap. 1).
- **Cenógrafo.** As duas vigas e o prato R legíveis de um ponto só (o jogador precisa ver as três cargas juntas); cordas de cima e de baixo bem
  diferentes; o funil com as três pedras à vista; a demonstração perto da entrada e longe do móbile.

### s15 · A Balança que Fala · nível 8 · Fogo + Peso + giz · `verify_c2_cestos.mjs` (novo)
> **06/12: refeita pela régua nova (as cordas cruzadas: DESIGN.md §166; DIFICULDADE.md §16; PUZZLES.md, Sala 40).** O que segue é o registro das rodadas
> antigas (os quatro cestos em cima da PENA, «ACENDER DOIS», a lisa, o cesto vazio), que saíram do jogo.
> **3ª rodada (enigmista, 30/11: no jogo, `rooms/c2cestos.ts` e o motor `pesoCestos.ts`; DESIGN.md §142; PUZZLES.md, Sala 40).** A máquina, os
> cestos e a resposta (TRÊS e QUATRO, o dado na PENA) são os de baixo; mudaram as frases e os pesos, porque a ficha estava no nível da s14 ou abaixo:
> - **o cesto vazio:** o ferro não pesa no capítulo (s3, s9, o cesto aberto do segredo daqui); com o 0 na conta, a ficha deixava de ter uma resposta
>   só. Agora o vazio é a ideia: **«CRIME IGUAL TRÊS PEQUENO»** (3); moldura **«UM IGUAL QUATRO E PEQUENO»**, **«DOIS E TRÊS IGUAL GRANDE»** e, na
>   lisa, **«UM E TRÊS IGUAL DOIS»**; dentro, UM 2, DOIS 2, **TRÊS vazio**, QUATRO 1;
> - **a dedução:** pela lisa, DOIS = UM + TRÊS; em «DOIS E TRÊS IGUAL GRANDE», UM + dois TRÊS = 2; o UM tem pelo menos um pequeno (é o QUATRO e mais
>   um): o TRÊS está vazio, UM = DOIS = 2, QUATRO = 1. O QUATRO e o dado já pesam o CRIME, mas a porta pede DUAS ignições: a outra é o vazio;
> - **o que mudou na conta do atalho:** pesando às cegas, ~5,6 julgamentos (era 3; chutar é ~6,5); sem a lisa, ~3,6 (era 1: a lisa não fazia falta);
>   cada frase é necessária para TER CERTEZA (um critério mais forte que a unicidade estrita, agora no verificador para as três salas);
> - **a armadilha nova:** «todo cesto fechado tem alguma coisa dentro» não fecha (contradição); com uma corda só, a Casa não pesa e o soquete pisca.
> A ficha de antes fica abaixo como registro.
- **A ideia.** Pesos que não se veem: quatro cestos de ferro **fechados**, iguais por fora, cada um com o número talhado (o nome), pendurados em
  cordas sobre o prato PENA de uma balança grande. No prato CRIME, um cesto grande fechado, o próprio CRIME. **Só as frases dizem quanto pesam.** É a
  regra da fileira que fecha o capítulo (s15 regra, s17 torção, s18 reprise). E o momento de história: o Escrivão escreve, do alto, o título da
  porta da s16 (`HISTORIA.md` E3, força 1 prevista; sem fala).
- **O que se lê.** Porta: «ACENDER DOIS» (duas cordas) e «PENA IGUAL CRIME CONFIRMADO». Talhado no cesto do CRIME: «CRIME IGUAL DOIS GRANDE». Nas
  paredes (confirmadas): «DOIS IGUAL TRÊS PEQUENO» (numa tábua **lisa**: o giz lê) · «UM IGUAL QUATRO E PEQUENO» · «UM E TRÊS IGUAL DOIS». O
  travessão fica travado até o dado de Peso descansar num prato.
- **Solução.** 1) Esfregar o giz na tábua lisa. 2) Queimar as cordas dos cestos **TRÊS** e **QUATRO** (caem no prato da PENA). 3) O dado de Peso no
  prato da **PENA**: 1 + 1 + 2 = 4 = o CRIME.
- **Dedução.** DOIS pesa 3 (três pequenos). UM + TRÊS = DOIS = 3, e UM = QUATRO + 1 ≥ 2: UM = 2, TRÊS = 1, QUATRO = 1. Duas cordas + o dado = 4: só
  TRÊS e QUATRO com o dado na PENA. (Pesos únicos, para qualquer peso de 1 a 9.)
- **Armadilhas.** O número como peso (TRÊS = 3, QUATRO = 4) leva a «DOIS e QUATRO com o dado no CRIME»: a PENA sobe à vista. Ler «DOIS IGUAL TRÊS
  PEQUENO» como «o cesto TRÊS e mais um» dá contradição (a gramática da s14 se paga aqui).
- **Testar à força.** 12 combinações; ao acaso ~6,5 tentativas de ~21 s (~2 min). Quem não lê nada e usa o lado que a balança pende como uma
  balança de medir precisa de 3 julgamentos aqui (é a sala-regra: o atalho é barato de propósito e encarece nas próximas; ver s18).
- **O erro ensina.** O travessão destrava e pende (MAIS no prato que desce, MENOS no que sobe), e só então o escuro; os cestos sobem.
- **Palavras.** PENA (s11), CRIME (s10), IGUAL, E (s4, s7), GRANDE, PEQUENO e os números.
- **Segredo:** a gema 3, no alto de onde o Escrivão escreveu (3.1).

### s16 · O Fio Pesado · nível 9 · Fogo + Peso + giz · `verify_c2_fio_pesado.mjs` (novo)
> **2ª rodada (enigmista, 30/11: no jogo, `rooms/c2fiopesado.ts`; DESIGN.md §143; PUZZLES.md, Sala 41).** A ideia é a da ficha (ESCREVER; o fogo
> põe os pontos, o peso fecha as saídas e segura a que pende enquanto o fogo desce, o giz risca a linha); o que mudou para caber no espaço, se ler
> e não repetir a s6:
> - **a bica do F saiu** (era mais uma calha de guiar o fogo, a ideia da s6): F tem duas canaletas fixas, ao 3 e ao 6;
> - **a que pende é a 3-4, com a pedra no 4** (era a 6-7): quem segura de dentro da grade vê o fogo descendo a canaleta F→3 inteiro enquanto mira a
>   ponta da calha (com a 6-7, a canaleta corria às costas dele); a 6-7 virou IGUAL e vira para o 6;
> - **G dá o 2 e o 5** (era o 5 e o 8): a isca da simetria (F e G) acende um ponto do glifo e mais o 5;
> - **as fixas** são 1→0, 1→4, 0→3, 4→7, 4→8, 7→8 e 5→8 (a 4→6 saiu: o vão 4-6 é o chão do giz);
> - **os tempos**: F→3 6,5 s, F→6 4 s, G→2 e G→5 6,5 s; na grade, 0,8 s; o relógio do fogo para na cena do dado queimando e em toda cena ou
>   conversa;
> - **a solução**: o giz em 2-6; virar a 2-1 (ponta do 2) e a 6-7 (ponta do 6); a 2-5 fica; acender o 2 e F; enquanto o fogo de F desce, o dado na
>   ponta do 3 da 3-4. Uma resposta só em 632 610 casos (todos os pares, as duas ordens, a hora da 2ª ignição e todo estado das calhas, mesmo
>   mudando qualquer calha depois de acender); o jeito da s6 não escreve; ao acaso ~3 h, quem entendeu F e o 2 ~4 min, quem lê 1;
> - **a p26** (3.5) fica para depois: a folha ainda não está no caderno (`herpages.ts`), e o escuro da punição já existe aqui (o segredo cabe).
>   **No jogo (narrador, 05/12; DESIGN.md §143.8):** a p26 entrou no caderno e o segredo de 3.5 foi feito como projetado, perto da entrada (o nicho
>   fechado na parede esquerda, ao lado dos riscos dela; a laje que parece chão em (−4,3; −0,3); a cal no escuro do erro). Falta a conferência do
>   enigmista. A legenda virou «Fuligem até o teto.» (a do relógio saiu).
> A ficha de antes fica abaixo como registro.
- **A ideia.** Sala de ESPAÇO (não de frases), a reprise do Fio de Fogo, das Gangorras e da Lousa de Giz juntos. Escrever **ESCREVER** (o verbo do
  giz, os pontos 2, 3 e 6 e uma linha só, 2-6, que passa por cima do braseiro do meio sem tocá-lo).
- **A forma.** Nove braseiros em grade, canaletas que descem num sentido só e gangorras (2-1, 2-5 e 3-4, IGUAL; 6-7, que PENDE para o 7). Mais dois
  braseiros de PAREDE, fora da grade: F à esquerda, com uma canaleta LONGA rente à parede até o 3 e uma **bica** IGUAL que manda o óleo para o 0 ou
  para o 6; G à direita, que alimenta o 5 e o 8 (a isca). As canaletas da grade levam ~1 s; as de parede, ~5 s. A Casa lê a grade quando o fogo para
  de correr; o que fica fora dela (F, G) não é lido.
- **O que se lê.** «ACENDER DOIS» e o glifo ESCREVER grande sobre o arco (o título que o Escrivão acabou de escrever na s15 é o mesmo glifo,
  ver os títulos).
- **Solução.** 1) Virar a gangorra 2-1 (para o óleo entrar no 2), a 3-4 (para entrar no 3) e a bica de F (para o 6), cada uma com o dado na ponta
  certa e recolhendo. A 2-5 fica como está. 2) Acender o braseiro **2**. 3) Acender o braseiro de parede **F**: o fogo começa a descer pelas duas
  canaletas longas. 4) Enquanto ele desce (~5 s, a chama correndo rente à parede é o relógio que se vê), pôr o dado de Peso na ponta do 6 da
  gangorra 6-7: o 6 acende e não vaza para o 7. 5) Com o giz, riscar 2-6 no chão (antes ou depois). A Casa lê ESCREVER.
- **Dedução.** (1) A linha de ESCREVER é longa e passa pelo 4, que fica apagado: fogo nenhum a risca, é do giz; então **nenhuma canaleta da grade
  pode queimar**. (2) Três pontos com duas ignições: um braseiro de parede acende dois por fora da grade. (3) Toda saída de óleo dos três pontos tem
  de estar virada para eles. (4) A gangorra que pende não se segura ANTES de acender (o dado é preciso na mão), mas se segura DEPOIS: o fogo de F
  leva 5 s para chegar ao 6.
- **Armadilhas.** «Fogo no centro» (a lição do Fio) acende metade da grade; «virar tudo» (a 2-5 também) faz o 2 vazar para o 5; acender dois dos
  três pontos deixa o terceiro apagado; sem o dado na 6-7, o fogo de F chega ao 6 e escorre para o 7 e o 8, à vista.
- **Testar à força.** 1760 combinações (pares de ignição, quatro gangorras, segurar ou não); cada erro: escuro, 4 s de frio, e virar as gangorras de
  novo (3 idas). Testar uma gangorra por vez não responde nada sozinho.
- **Tempo justo.** A janela é a canaleta longa, que se vê acesa o tempo todo; o erro de execução (chegar tarde à 6-7) se vê como o fogo
  escorrendo para o 7, não como «ideia errada». **[motor]** O relógio só começa quando a cena do dado queimando termina. **[cenógrafo]** a gangorra
  6-7 a no máximo 3 m do F.
- **Palavras.** ACENDER, DOIS (cap. 1).
- **Segredo:** a folha **p26** (3.5). Sem furo de luz (o segredo pede o escuro inteiro).

### s17 · O Ensaio · nível 9 · Fogo + Peso + giz · `verify_c2_cestos.mjs` (novo)
> **3ª rodada (06/12, enigmista; DESIGN.md §165; docs/DIFICULDADE.md §15; PUZZLES.md Sala 42; `tools/verify_c2_ensaio.mjs`): a ficha abaixo saiu
> do jogo.** A sala foi refeita pela régua nova: a Casa pesa DUAS vezes na mesma balança («PENA E DADO IGUAL CRIME» e «PENA IGUAL CRIME E DADO»),
> as queimas não se desfazem entre as pesagens, três cestos em V e três coisas nos braços, e o peso do QUATRO só no fundo dele. 1 em 6750, faixa 4.
> **No jogo (enigmista, 05/12; `rooms/c2ensaio.ts`, a máquina `pesoCestos.ts` da s15; DESIGN.md §157; PUZZLES.md, Sala 42).** A ficha da 2ª rodada
> (abaixo) foi conferida de novo contra a s15 como ela está hoje e **ficou como estava**: as frases, os pesos e a resposta são os mesmos. O que a
> conferência acrescentou e o que a sala decidiu:
> - **O verificador agora LÊ a sala** (o bloco `SALA` de `c2ensaio.ts`, como na s15): o que a sala talha é o que se prova. Uma resposta só entre 12
>   (para todo peso de 0 a 9); toda frase e a lei necessárias para ter certeza; as armadilhas (o jeito da s15, «boato é mentira/verdade», o número
>   como peso, «TRÊS PEQUENO» lido como nome, «todo cesto tem alguma coisa») não dão a resposta.
> - **Medido de novo:** ao acaso ~6,5 tentativas (~2,3 min); pesando às cegas com o lado ~5,2; **novo:** quem lê só as confirmadas (o jeito da s15),
>   ou tudo menos a lei, e pesa: ~3,1 (os boatos e a lei fazem falta na prática, não só na prova). A s17 tem as mesmas 12 combinações da s15: o
>   degrau é o raciocínio (supor e conferir), não o tamanho; testar à força custa o mesmo que lá, perto de chutar.
> - **Uma armadilha que converte (registro, aceita):** quem lê «UM E TRÊS IGUAL TRÊS PEQUENO» com o número como nome (o hábito da s12) e usa a lei
>   certo chega a «UM e QUATRO com o dado na PENA»: a PENA desce (8 contra 4) e o erro mostra que o par pesa mais do que ele achava; o dado no
>   CRIME, na 2ª tentativa, resolve. Fica: a ideia nova da sala (a lei decidindo entre boatos que dizem o mesmo) ele já fez certo, e o erro ensinou
>   o resto pelo lado, sem sorte.
> - **A lei talhada** é «UM BOATO IGUAL VERDADE **CONFIRMADO**» (a marca, como a lei da s7 e da s10).
> - **A sala:** a caixa da planta (12 × 22 m, girada para o norte); a galeria a -8 e a escada da esquerda até o chão (-12); a balança no meio; a
>   moldura na parede da esquerda com a lei em cima, **as confirmadas numa coluna e os boatos na outra** (o lugar e a marca dizem a mesma coisa); a
>   porta na parede da direita, no chão (a planta dizia -16: a porta ficou a -12 e a s18 desce dentro do salão, como as salas da espiral; planta.md);
>   a **tábua da porta no fundo, alta, por cima do eixo** (na parede da direita ela ficava a 56° de quem põe o dado no prato do CRIME, fora da tela do
>   PC, e o piscar de «ACENDER DOIS» sumia; o verificador mede agora, dos dois pratos e do lugar de leitura, o ângulo, a linha por cima dos cestos e
>   embaixo da trave, e os pilares da trave). No canto do fundo à direita, atrás de um muro, o **desvio** com a **grade** para o salão (a vista é
>   declarada para o motor: quando a s18 existir, ela se desenha pela grade) e o segredo da **p27** (3.5).
> - **O título dos autos** fica sem: a sugestão DE NOVO é uma das palavras de final (`HISTORIA.md`, nenhum puzzle nem frase empurra um final) e o
>   narrador decide. O nome «O Ensaio», o subtítulo («Quatro cestos fechados.») e o inglês/espanhol são placeholders **[narrador]**.
>
> **2ª rodada (enigmista, 30/11; DESIGN.md §142.2).** A ficha de baixo quebrava com o cesto vazio (duas respostas) e quem lia só as confirmadas
> acertava na 1ª: era a s15 com mais frases. **A ficha nova** (provada no `verify_c2_cestos`):
> - **O que se lê.** Porta: «ACENDER DOIS» e «PENA IGUAL CRIME CONFIRMADO». No CRIME: «CRIME IGUAL DOIS GRANDE». Confirmadas: «UM E DOIS IGUAL UM»
>   · «TRÊS E QUATRO IGUAL UM». Boatos: «UM E TRÊS IGUAL TRÊS PEQUENO» · «TRÊS IGUAL PEQUENO» · «DOIS E TRÊS IGUAL PEQUENO». Lei: «UM BOATO IGUAL
>   VERDADE». (Pesos: UM 3, DOIS vazio, TRÊS vazio, QUATRO 3; CRIME 4.)
> - **Solução.** Queimar **UM** e **QUATRO** e o dado de Peso no prato do **CRIME**: 3 + 3 = 4 + 2.
> - **Dedução.** «UM E DOIS IGUAL UM»: o DOIS está vazio (a s15 ensinou que pode). Com ele vazio, «TRÊS IGUAL PEQUENO» e «DOIS E TRÊS IGUAL PEQUENO»
>   dizem a mesma coisa (como os boatos do Tribunal e da s7): os dois verdadeiros ou os dois falsos; a lei (um só) derruba os dois, e o verdadeiro é
>   «UM E TRÊS IGUAL TRÊS PEQUENO». Como «TRÊS E QUATRO IGUAL UM», o UM pesa pelo menos o TRÊS; com os dois somando 3, o TRÊS é vazio ou um pequeno,
>   e um pequeno a lei já derrubou: o TRÊS está vazio, UM = 3, QUATRO = 3. Duas cordas e o dado: o par pesa 6, o crime 4: **o dado vai no CRIME**.
> - **A ideia nova (sobre a s15):** supor e conferir com a lei (as confirmadas sozinhas deixam várias contas); o vazio fazendo dois boatos dizerem o
>   mesmo; o par mais pesado que o crime. **O jeito da s15 não serve:** só com as confirmadas, nenhuma resposta garantida; «um vazio e um que feche, o
>   dado na PENA» não nivela com nenhum dos dois vazios.
> - **Armadilhas.** «Boato é mentira»: nenhuma resposta; «boato é verdade»: outras duas; o número como peso: DOIS e QUATRO com o dado no CRIME (a
>   PENA sobe); «UM E TRÊS IGUAL TRÊS PEQUENO» lido com o número como nome: outra resposta, que a balança desmente; «todo cesto tem alguma coisa»:
>   contradição.
> - **Testar à força.** 12 combinações (~6,5 ao acaso); pesando às cegas, ~5,2 julgamentos. Quem lê: 1.
> A ficha de antes fica abaixo como registro.
- **A ideia.** A s15 com boatos e a lei da Lei Pequena: o ensaio do fim (o Pedro aprovou o ensaio Memória → Tribunal, §91). Quatro cestos fechados,
  o CRIME fechado.
- **O que se lê.** Porta: «ACENDER DOIS» e «PENA IGUAL CRIME CONFIRMADO». No CRIME: «CRIME IGUAL CINCO PEQUENO». Confirmadas: «UM E TRÊS IGUAL DOIS»
  · «DOIS IGUAL TRÊS PEQUENO». Boatos: «QUATRO IGUAL UM E PEQUENO» · «UM IGUAL PEQUENO» · «TRÊS IGUAL GRANDE». Lei: «UM BOATO IGUAL VERDADE».
- **Solução.** Queimar os cestos **UM** e **TRÊS** e o dado de Peso no prato da **PENA**: 2 + 1 + 2 = 5.
- **Dedução.** DOIS = 3, então UM + TRÊS = 3. Com isso, «UM IGUAL PEQUENO» e «TRÊS IGUAL GRANDE» dizem a mesma coisa (como os dois boatos do
  Tribunal): os dois verdadeiros ou os dois falsos. A lei (um só) os derruba: UM ≠ 1, então UM = 2, TRÊS = 1, e o verdadeiro é «QUATRO IGUAL UM E
  PEQUENO»: QUATRO = 3. Duas cordas e o dado = 5: UM e TRÊS com o dado na PENA, e só.
- **Armadilhas.** «Boato é mentira» e «boato é verdade» não decidem; o número como peso dá duas respostas erradas, que a balança desmente (uma
  desce, outra sobe).
- **Testar à força.** 12 combinações (~2 min ao acaso). Quem não lê e pesa com os erros: 5 julgamentos aqui (~2 min); 8 se a Casa não mostrasse o
  lado. Quem lê só as confirmadas e pesa: 1.
- **O que se vê.** De uma grade no fundo da s17, a Balança grande da s18 lá embaixo, inteira (o objetivo à vista antes de chegar; a frase lisa do
  CRIME não se lê dali).
- **Segredo:** a folha **p27** (3.5).

### s18 · A Balança Grande · nível 10 · Fogo + Peso + giz · `verify_c2_cestos.mjs` (novo) · o altar do Eco
> **No jogo (06/12, 4ª rodada; enigmista; DESIGN.md §160; PUZZLES.md, Sala 43):** `rooms/c2balancagrande.ts`, atrás de `?cap2=1`, depois da s17;
> `tools/verify_c2_balanca_grande.mjs` LÊ o bloco `SALA` dela (OK). A ideia aprovada fica (a viga dupla em T, os quatro V, o CINCO no braço do
> CRIME, as duas pedras nos braços, a lisa que é BOATO, a porta só com o estado final, o julgamento só sim ou não). **Mudou, para fechar o elo
> fraco** (pular a lisa deixava 12 tentativas, ~6 min): **a lisa agora diz a VERDADE** (as mesmas palavras, «CRIME IGUAL QUATRO GRANDE BOATO»; o
> CRIME pesa 8) e os três boatos da parede formam um triângulo (dois verdadeiros arrastam o terceiro): sem esfregar, a lei sobre os três dá
> **contradição** (não sobra nada para chutar; a conta pede a frase que falta), e a lisa lida como confirmada também. Frases novas: confirmadas
> «CRIME IGUAL UM E GRANDE» · «DOIS IGUAL QUATRO» · «UM IGUAL DOIS E TRÊS» · «TRÊS E CINCO IGUAL CRIME» (nas tábuas dos pilares); boatos «UM IGUAL
> TRÊS PEQUENO» · «DOIS IGUAL PEQUENO» · «CINCO E CRIME IGUAL QUATRO GRANDE» (nas tábuas gastas da parede da direita: nos cestos não se liam). Pesos
> UM 6, DOIS 1, TRÊS 5, QUATRO 1, CINCO 3, CRIME 8. **Solução:** esfregar a lisa; UM para A (a perna de B), DOIS para o CRIME (a de A), TRÊS para B
> (a do CRIME), QUATRO para o CRIME (a de B), queimar o CINCO e o GRANDE (o PEQUENO fica); o dado de Peso no prato do CRIME: 6 = 6, 12 = 12. Régua:
> 1 em 1944; o testador ideal ~11,8 h (846 tentativas de ~50 s) contra ~35 min de pensar (20 vezes); quem esquece a viga, 107 (~45 min); os 42
> chutes de padrão, nenhum. A unicidade vale sem teto de peso (resolvedor exato). A viga da PENA corre em z (`pesoMovel.ts`, `eixo: 'z'`, novo).
>
> **O altar do Eco e o fecho, no jogo (06/12, enigmista; DESIGN.md §161; `rooms/c2altareco.ts`):** como esta ficha (2ª rodada) e o §3.6 item 4
> pediam: a Casa aceita e a porta **não** abre; a pedra do altar racha; empurrada, a linha 2 a giz no tampo e o DE NOVO talhado no chão do nicho;
> «EU DENTRO» · «VOCÊ ESPERAR»; «Que crime?» ao ler a linha; o dado no nicho, a cena do motor (`ctx.altar`, marco `eco`, face 1); «DE NOVO» · «DE
> NOVO» · «VOCÊ ABRIR LIVRO», o caderno nas faces; «PLACA», e a placa **sobe do chão** (escondida durante o puzzle: com o Peso na mão, uma placa à
> vista seria uma peça a mais para testar); o Peso nela abre a porta; pela porta, o fecho (a balança oscila e volta ao IGUAL, o cartão «DOIS · A
> Medida» com a linha 2, o fim da demonstração). O verificador confere tudo isso no código (a parte 7). Nenhuma sala do capítulo 3.
>
> **3ª rodada (PROPOSTA do enigmista, 06/12, pela régua nova; aguarda o Pedro): `docs/DIFICULDADE.md` §12**, prova em
> `tools/verify_c2_balanca_grande.mjs` (rascunho, OK). Pela régua nova (`DESIGN.md` §158: a sorte ínfima é lei, nenhuma dica de mecânica, o erro
> reseta a sala), as duas fichas abaixo não entram (20 tentativas, a balança mostrando o lado). A nova: a Balança Grande com o prato do CRIME de um
> lado e a viga da PENA com dois pratos do outro (tudo assenta: A = B e A + B = CRIME); a lisa diz «CRIME IGUAL QUATRO GRANDE **BOATO**»; quatro
> cestos em V, um no braço do CRIME, duas pedras nos braços da viga; a porta só com o estado final; julgamento no escuro. Solução: esfregar a lisa;
> UM para A, DOIS para C, TRÊS e QUATRO para B, queimar o CINCO; o dado em A. 1944 tentativas (1 em 1944), ~4,8 h para o testador ideal.
>
> **2ª rodada (enigmista, 30/11; DESIGN.md §142.2).** A ficha de baixo era a s17 maior (o mesmo raciocínio com mais frases) e quebrava com o cesto
> vazio. **A ideia nova: um cesto pende sobre o prato do CRIME**; o que cai lá conta contra, e a resposta é uma diferença (um cesto em cada prato),
> não uma soma. **A ficha nova** (provada no `verify_c2_cestos`):
> - **A forma.** Cinco cestos fechados; UM a QUATRO sobre a PENA, **CINCO sobre o CRIME** (na mesma trave, do lado de lá do fiel). O CRIME fechado
>   com a frase **lisa**.
> - **O que se lê.** Porta: «ACENDER DOIS» e «PENA IGUAL CRIME CONFIRMADO». No CRIME, liso: «CRIME IGUAL DOIS GRANDE». Confirmadas: «DOIS IGUAL
>   PEQUENO» · «DOIS E CINCO IGUAL TRÊS» · «UM E CINCO IGUAL QUATRO». Boatos: «DOIS IGUAL CINCO» · «QUATRO IGUAL DOIS E GRANDE» · «QUATRO IGUAL
>   QUATRO PEQUENO» (o boato de que o nome é o peso) · «UM IGUAL TRÊS E PEQUENO». Lei: «DOIS BOATO IGUAL VERDADE». (Pesos: UM 2, DOIS 1, TRÊS 2,
>   QUATRO 3, CINCO 1; CRIME 4.)
> - **Solução.** 1) Esfregar o giz no CRIME: 4. 2) Queimar **QUATRO** (cai na PENA) e **CINCO** (cai no CRIME). 3) O dado no prato da **PENA**: 3 + 2
>   = 4 + 1. O travessão assenta e a pedra do altar racha (o resto como abaixo: o Eco, a linha 2).
> - **A dedução** (curta): DOIS = 1; TRÊS = 1 + CINCO; QUATRO = UM + CINCO. A lei DOIS sobre os quatro boatos só fecha com «DOIS IGUAL CINCO» e
>   «QUATRO IGUAL DOIS E GRANDE» verdadeiros: CINCO = 1, QUATRO = 3, UM = 2, TRÊS = 2. Com o CINCO do lado do crime, QUATRO (3) + o dado (2) = o
>   crime (4) + CINCO (1).
> - **O jeito da s17 não serve:** contando tudo na PENA, nenhuma resposta garantida, e nem com os pesos certos a resposta nivelaria assim.
> - **Testar à força.** 20 combinações (~10,5 ao acaso); pesando às cegas, ~9,2 julgamentos; sem a lisa, nenhuma resposta (pesando, ~3,6).
> - **[motor]** `makeCestos` ganha o lado de cada cesto. **[cenógrafo]** o cesto sobre o CRIME tem de se ler como do lado do crime. **[narrador]**
>   as frases acima são do enigmista (glifos já ensinados); a linha 2 continua só no altar.
> A ficha de antes fica abaixo como registro.
- **A ideia.** O fim do capítulo: cinco cestos fechados, o CRIME fechado com a frase **lisa** (o peso do crime, só o giz lê), três confirmadas, quatro
  boatos e a lei DOIS. A balança grande do mural da s11, em pedra e bronze.
- **O que se lê.** Porta: «ACENDER DOIS» e «PENA IGUAL CRIME CONFIRMADO». No CRIME, liso: «CRIME IGUAL QUATRO GRANDE». Confirmadas: «DOIS E CINCO
  IGUAL UM» · «UM IGUAL CINCO E PEQUENO» · «TRÊS IGUAL CINCO». Boatos: «CINCO IGUAL DOIS E PEQUENO» · «DOIS E CINCO IGUAL QUATRO» · «CINCO IGUAL
  QUATRO E PEQUENO» · «DOIS IGUAL QUATRO». Lei: «DOIS BOATO IGUAL VERDADE».
- **Solução.** 1) Esfregar o giz no cesto do CRIME: ele pesa 8. 2) Queimar as cordas dos cestos **UM** e **QUATRO**. 3) O dado de Peso no prato da
  **PENA**: 3 + 3 + 2 = 8. O travessão assenta, o IGUAL do fiel acende e, em vez de abrir a porta, **a pedra do altar racha** (o ritual do Tribunal,
  `DESIGN.md` §77; `textos.md` §5). Empurrar, pôr o dado, a cena do Eco, a linha 2 a giz no tampo.
- **Dedução.** As duas primeiras confirmadas dão DOIS = 1 (UM = DOIS + CINCO = CINCO + 1). Os boatos, com isso: «CINCO = 2», «QUATRO = UM», «CINCO =
  QUATRO + 1», «QUATRO = 1». O 2º e o 3º não podem ser verdade juntos; o 4º com o 2º daria CINCO = 0; o 4º com o 3º ou com o 1º arrasta um terceiro
  verdadeiro. Sobra: CINCO = 2 e QUATRO = UM = 3 (e TRÊS = CINCO = 2). Duas cordas e o dado = 8: UM e QUATRO com o dado na PENA.
- **Armadilhas.** Sem esfregar a lisa, nenhuma decisão segura; «boato é mentira» e «boato é verdade» não decidem; o número como peso dá «DOIS e
  QUATRO» ou «UM e CINCO» (as duas fazem a PENA subir à vista).
- **Testar à força.** 20 combinações; ao acaso ~10,5 tentativas de ~21 s (~4 min). **O atalho de quem não lê** (pesar com o lado que a balança
  pende a cada erro, o melhor jogador possível, supondo cestos de 1 a 3): 8 julgamentos nesta sala (~3 min); 15 se a Casa não mostrasse o lado.
  **[DECIDIR 3].**
- **Por que o CRIME é fechado** (correção desta rodada): na 1ª versão o CRIME tinha quatro GRANDE à vista; o verificador mostrou que o tamanho
  entregava a resposta a quem não lê (8 só se faz com dois cestos «cheios»; o atalho saía em ~4 julgamentos). Fechado, o peso do crime também só se
  lê, e a frase lisa amarra o giz ao fim do capítulo.
- **A saída** (a pendência do narrador): ver 3.6, item 4.
- **Palavras.** Todas já ensinadas; a linha 2 («PENA IGUAL CRIME BOATO») se lê inteira aqui.

### Os títulos dos autos (sugestão; o `narrador` decide; os respiros não têm)
| s | título | lê? | por quê |
|---|---|---|---|
| 1 | PLACA | lê (a frase da porta acende) | a 1ª coisa que o Peso faz |
| 2 | IGUAL | lê | (F2: títulos com IGUAL e PENA nas s1 a s3) |
| 3 | PENA | depois (s11) | a laje que pende, sem dizer de quê |
| 5 | PEDRA | lê (rótulo na sala) | |
| 6 | FAZER | depois | o glifo que a sala escreve |
| 7 | CONTAR | depois | a Casa conta os boatos no erro; a mania dela |
| 8 | PONTE | depois (cap. 5) | |
| 10 | CRIME | lê (a tábua mais velha) | |
| 12 | NOME | lê se viu o Museu | o nome não é o peso |
| 13 | ~~JULGAR~~ **MENOS** (narrador, 30/11) | lê (desde a s2) | tirar um ponto; JULGAR já é do Tribunal (`textos.md` §3) |
| 14 | ~~COLOCAR~~ **MAIS** (narrador, 30/11) | lê (desde a s2) | pôr pedras; COLOCAR repetiria a estela; par com o MENOS da s13 (`textos.md` §3) |
| 15 | DIZER (narrador, 30/11: fica) | depois (cap. 3; figura nos Banhos Secos) | a balança que fala; bate (`textos.md` §3) |
| 16 | ESCREVER | lê | é o que o Escrivão escreve, do alto, na s15 |
| 17 | ~~DE NOVO~~ **ANTES** (narrador, 05/12) | lê (cap. 1) | a sala de antes da Balança Grande; bate com «O Ensaio». DE NOVO é palavra de final e a palavra dela na parede lisa (`textos.md` §3) |
| 18 | ~~SENTENÇA~~ **AGORA** (narrador, 06/12) | lê (cap. 1) | par com o ANTES da s17 (o mesmo mural dos Nichos); SENTENÇA já é da Biblioteca (`textos.md` §3) |

---

## 3. Segredos

Dez segredos, como no capítulo 1 em proporção: **7 folhas dela** (p19, p21, p22, p23, p25, p26, p27) e **3 gemas**. Toda anomalia está à vista;
nenhum segredo trava nada; os dois no caminho (p20 na s4, p24 na s11) não são segredo.

### 3.1 As gemas (3; `gems.ts` ganha três ids do capítulo 2, as 4ª a 6ª do jogo, que fecham a face 3 do dado do caderno)
| gema | onde | camada | como | ferramentas |
|---|---|---|---|---|
| **c7** | s4, A Casa das Máquinas | 1 (notar) | a constelação C7 (3.2) | Fogo + Peso |
| **c8** | s11, O Mirante dos Pesos | 2 (voltar depois da s13; escondida: a lona) | a constelação C8 (3.2; refeita em 05/12, DESIGN.md §156) | as três |
| **esc** | s15, a borda alta de onde o Escrivão escreveu o título | 2 (a lição de subir da s3 e da s9) | uma laje em contrapeso sobe até a borda: laje GRANDE + PEQUENO contra cesto GRANDE (pende). O jogador PISA na laje, posiciona o dado no cesto, que fica ao lado, ao alcance (4 contra 3: ela sobe com ele). Lá em cima, a gema no nicho da parede, onde o giz dele ainda solta pó. Recolhido o dado, a laje desce; ou desce-se pulando (no jogo a borda ficou a 4,4 m, acima da galeria da entrada, a 3: o jogo não pune queda). **No jogo** (DESIGN.md §142.5; PUZZLES.md, Sala 40) | Peso |
A gema na borda do Escrivão não junta nada dela com ele (a gema não é dela): força 0. A folha p26 fica longe dali de propósito (3.5).

### 3.2 As constelações do capítulo 2 · `verify_c2_constelacoes.mjs` (novo)
A regra de sempre (rachaduras frias, o braseiro que sobe e fica, acendê-lo abre o nicho) e a evolução do `PUZZLES_PROPOSTAS.md` §3c: no capítulo 2 a
constelação pede o Peso e, depois do meio, o giz. O C7 do §3 («as colunas do Vestíbulo, com o Peso») muda de lugar: pôr postes com contrapeso no
Vestíbulo do cap. 1 mexeria na arte e na planta de uma sala pronta, e a máquina de peso é da arquitetura do cap. 2 **[DECIDIR 7]**.
- **C7 · s4 · IGUAL.** Nove postes de tocha em grade no salão de baixo, vistos do patamar; duas VIGAS com canaleta cruzam por cima da fileira do fundo
  (0-2) e da frente (6-8). Uma tocha só conta na altura das vigas. Os postes 0 e 8 estão afundados, cada um numa corrente com cesto: o do 0 é IGUAL
  (o dado no cesto o sobe e ele fica), o do 8 PENDE. A pista: as duas vigas paralelas são as duas barras do IGUAL, o glifo que o jogador vê na face
  do dado desde o altar; os dois postes afundados são a anomalia. **Solução:** dado no cesto do 0, recolher (fica em cima); acender as tochas 0, 2 e
  6; acender a do 8 lá embaixo; o dado no cesto do 8: o poste sobe com a chama, a viga da frente pega fogo, o braseiro sobe das rachaduras frias;
  recolher (o 8 desce, o braseiro fica) e acender o braseiro: o nicho abre com a gema. **Prova:** com as quatro tochas dos cantos, só os dois postes
  em cima escrevem; as vigas só desenham as linhas de uma palavra; o QUATRO (a resposta-hábito do cap. 1, os mesmos cantos) não se escreve aqui,
  porque a viga risca a linha.
  - **2ª rodada (contra o motor, 30/11; `src/scene/c7.ts`, a lógica; `rooms/c2maquinas.ts`, a cena):** as **massas** são as da s3: o poste
    afundado leva um GRANDE (2); o cesto do 0, um GRANDE (2 × 2: IGUAL, fica, a cartela IGUAL da roda acende); o do 8, um PEQUENO (2 × 1: pende;
    com o dado, 2 × 3, sobe). O dado de Peso no alto de um poste que anda pesa do lado dele (só o afunda). **Geometria** (a da sala): passo de 3 m;
    chama a 2,55 m na altura, a 1,25 m afundada (curso 1,3); o fundo da viga a 3,0 (o dado de Peso arremessado não passa de 2,41); o fundo do
    cesto a 0,9 m, borda 0,5. **Alcance real:** o Fogo (8,5 m/s, g 16) chega a uma chama a 2,55 m até ~5,0 m de distância, parado, e a uma a
    1,25 m até ~6,4: com passo de 3 m, as quatro dos cantos se acendem de pé ao lado do poste do meio (a 3,8 e 4,7 m); com 3,6 m, não davam. **O
    que mudou para caber no motor:** (1) o **cesto** ganha uma caixa de mira invisível com soquete (`C7Hook.basket`), como o cilindro do braseiro:
    com a borda a 1,4 m e o olho a 1,6, a mira batia na grade e o dado caía fora (o verificador prova que sem isso não se posiciona); (2) a tocha
    **conta enquanto a chama lambe a canaleta**, até 0,3 m abaixo da altura: IGUAL segura o poste 0 em qualquer ponto do curso, e quem recolhe o
    dado com o poste quase em cima não pode errar por centímetros que não se veem; (3) a Casa lê quando as **duas vigas estão cheias** (1,2 s
    depois de as quatro contarem). **Do patamar:** o guarda-corpo é vazado; a grade e as vigas se veem de logo embaixo. **Tempo:** da 1ª chama à
    leitura, ~14 s com a mão firme e ~25 s devagar, antes de a 1ª chama encolher (34 s). **Custo:** com um dado só, 40 960 estados alcançáveis e
    uma leitura só; ao acaso, mais de 5000 ações; só nos postes e cestos, ~2500; quem pensa, 9. Camada 1 (notar), gema 1 do capítulo; nada da
    história nela (força 0).
- **C8 · s11 · CONTAR** (camada 2). ~~A 1ª versão: uma lousa de placas à vista com pesos em cordas (a regra da s5) e o risco de giz como linha (a
  s13); a pista, riscos de giz no parapeito.~~ **Refeita em 05/12 (opção A do Pedro; DESIGN.md §156; PUZZLES.md, Sala 36):** escondida. No pátio,
  uma **lona velha** cobre a lousa 3×3 e as rachaduras frias; o **Fogo queima a lona**. As placas **travam** (o dado de Peso pousado afunda a placa;
  recolhido, ela fica; de novo, ela solta): o dado é a pena e escreve todos os pontos. O **giz** no chão, de placa a placa, é a linha. **A pista:** a
  capa do parapeito está **polida** onde as mãos apoiavam; o **giz esfregado** nela (a frotagem da s10) mostra o risco que as mãos gastaram, duas
  barras e um ponto. **Solução:** esfregar o polido (CONTAR); queimar a lona; pousar e recolher nas placas 0, 1, 5 e 6; riscar 0-6 e 1-7 (por cima
  da 3 e da 4); o dado na 7. **Prova:** a pista é a única fonte da palavra (as outras posições do desenho não são palavra); o hábito da s5 (o dado é o
  último ponto) faz um ponto só; encher as barras, só pontos, só giz, tudo: nada; ao acaso ~1 h, sem a pista 8 a 22 min (e só para quem entendeu o
  resto), quem leu 1 min. Gema `c8`, a mesma.
- A C-Bib (PEGAR, cap. 1) continua na Biblioteca como está.

### 3.3 Os furos de luz da face 4 (4)
Quatro furos redondos, um por sala, nas salas **s4, s7, s11 e s14**. **Pedido para a planta [cenógrafo]:** no mapa do caderno do capítulo 2, as
quatro têm de cair nos **quatro cantos de um quadrado** (a face 4), de preferência em volta da Biblioteca. Nenhum ilumina coisa de puzzle (na s7,
longe da balança e dos braseiros; na s14, longe do móbile). Fora da conta: a s16 (o segredo pede o escuro inteiro) e a s18. Os «furos estreitos» de
`peso.ts` (`narrowHole`) contam como furo redondo: só essas quatro salas os usam.

### 3.4 O Museu que pesa nomes (s9, térreo, opcional) · `verify_c2_elevador.mjs`
- **A regra.** Com o marco `peso`, cada pedestal do Museu ganha em cima uma balancinha (a balança, 1.2: IGUAL volta ao meio): num prato o objeto, no
  outro uma plaquinha com o nome talhado. **O nome pesa igual à coisa**: todos ficam no meio. Nos pratos, pequeno, o rótulo **COISA** (o do objeto)
  e **NOME** (o da plaquinha); no lintel da entrada, «**NOME IGUAL COISA CONFIRMADO**», com os pedestais em equilíbrio logo embaixo (a resposta à
  pendência do narrador: NOME e COISA se ensinam ali mesmo, por rótulo, e IGUAL por demonstração).
- **As duas exceções que se veem.** O pedestal **CHAVE vazio** (o dela) pende para o nome, sempre: nada o equilibra (o dado também não: pende para o
  outro lado). E o pedestal **DADO** está sem o dado de pedra: ele rolou e se partiu no chão, ao pé do pedestal, quando a Casa tremeu no altar do
  Tribunal **[cenógrafo]**: o prato do objeto vazio, o do nome pende.
- **Solução.** Pôr o SEU dado (Peso) no prato vazio do DADO: pesa como o dado de pedra, fica no meio; o Museu inteiro está no meio, menos a chave
  vazia, e o nicho da folha **p22** abre (a folha da chave, força 1). O puzzle não depende da chave vazia (é a exceção que se vê), como pede B10.
- **A laje das pegadas (VOCÊ, §113)** fica como está: não é pedestal e não pesa (a Casa não pesa gente).

### 3.5 As folhas dela em segredo (onde e como; os textos são do `textos.md` §1)
| id | onde | camada | a anomalia e o gesto |
|---|---|---|---|
| **p19** | s3, fundo do poço A | 1 a 2 | do alto, o reflexo de uma luz na água do fundo, embaixo da borda da entrada. Com a laje A em cima (o IGUAL), o jogador **pisa nela** (nada acontece: a Casa não pesa gente) e posiciona o dado aos pés: ela desce com ele até o fundo. Lá, o nicho com a folha («Pisei na pedra e nada. Pus o dado e ela desceu comigo.», `herpages.ts`) e uma escadinha de serviço que sobe até uma grade na parede da entrada, que só abre por dentro. O píer é a laje A da 3ª rodada da s3: a folha fica no nicho do pé da parede de E, junto da ponta oeste do píer embaixo, e a escadinha da p19 só sobe. O poço B não tem escadinha (cair nele é o escuro e a volta à entrada); quem fica no pé sai pelo rebaixo de serviço. Verificado em `verify_c2_contrapeso.mjs`. |
| **p21** | s7, num canto (no jogo: o canto da entrada à direita, parede leste; `verify_c2_balanca_acesa.mjs`, PUZZLES.md Sala 32) | 1 | duas placas lado a lado embaixo de um nicho fechado; numa delas, um **dado de pedra**, frio, sem rosto, afundando-a; a outra vazia. O dado de Peso na placa vazia, **do lado do de pedra**: o nicho abre (as duas placas juntas). As duas são as únicas placas da sala e ficam num canto longe da balança **[cenógrafo]**, para ninguém confundir. «Pus o meu do lado. Ficou quieto muito tempo.» Ensina, de graça, que duas placas juntas pedem dois pesos (semente para o Eco do cap. 3). |
| **p22** | s9, o Museu | 1 | 3.4. |
| **p23** | s10, a vaga vazia de uma estante | 1 | uma ala do Arquivo escura demais para ver, com um **soquete frio** na ponta da estante (a gramática do cap. 1: soquete frio = acendível, a Casa não anuncia). Aceso, a ala clareia e mostra a única vaga vazia entre as tábuas, com a folha nela. |
| **p25** | **s13** (no jogo: a galeria da entrada, parede oeste, à esquerda do batente; decidido pelo narrador, `textos.md` §1; PUZZLES.md Sala 38; `verify_c2_lousa_giz.mjs`) | 1 | uma frase talhada pequena, «PEGAR PEDRA ▢ CONFIRMADO», com a casa lisa manchada de um giz velho apagado (o nome que sumiu). Num pedestal, uma pedra pequena sozinha, com UM talhado (nenhuma outra pedra da s13 tem nome), sobre uma plaquinha, e o nicho da folha ao lado. Escrever UM (ou PEQUENO: é a única da frase) e acender: a Casa ergue a pedra, a plaquinha sobe e o nicho abre. |
| **p26** | s16, perto da entrada | 2 (errar de propósito, O Escuro do cap. 1) | no escuro de uma punição, a **cal** no chão contorna uma laje que parece chão: é uma placa. O dado de Peso nela: ela afunda e um nicho abre na parede ao lado. Longe da borda do Escrivão (3.1), para a folha de força 1 não ficar ao lado dele. |
| **p27** | s17, num desvio antes da grade que dá para a s18 (**no jogo**, 05/12: o desvio do canto do fundo à direita, atrás de um muro; a lisa e o soquete na parede do fundo, o nicho ao lado; `verify_c2_cestos.mjs`; PUZZLES.md Sala 42) | 1 a 2 | uma tábua lisa com soquete frio; esfregada com o giz, mostra «ABRIR PEDRA CONFIRMADO» (a lição da Antecâmara Fria: a moldura mostra a frase, a Casa obedece); acesa com o Fogo, a pedra do nicho corre (**sem esfregar, a pedra polida não pega**: o som do frio; o soquete é encaixe, posiciona-se o dado de Fogo nele). Ao lado, talhada em cima do nicho, a tábua «CONDENADO CRIME ?» (como a da Ala das Pedras): «Nem a pedra sabe. Ela também pergunta.» |

### 3.6 As respostas às pendências do narrador (`textos.md`)
1. **O lugar dos segredos e das gemas:** 3.1 e 3.5. Mudanças nas sugestões dele: p19 na s3 (ele sugeriu s2 ou s3); p21 na s7 (ele sugeriu s5 a s8);
   p25 na s13 (era a s12; o narrador decidiu, 30/11); p26 na s16; p27 na s17. As gemas: C7 (s4), C8 (s11), a borda do Escrivão (s15).
2. **O jogador em cima de uma placa não a afunda:** confirmado e virou regra do capítulo (1.4, item 1). Hoje já é assim no código (`onPlate` em
   `fire.ts` só olha o dado); `verify_c2_placa.mjs` prova a regra. A p19 vale.
3. **A frase do Museu:** «NOME IGUAL COISA CONFIRMADO», no lintel; NOME e COISA rotulados nos dois pratos de cada pedestal (3.4).
4. **A saída da s18 (o 3º balão do dado):** (**no jogo, 06/12, §161**: a placa sobe do chão quando o dado diz «PLACA», depois do caderno, como o
   §149 fez no Tribunal) proponho **«PLACA»**, como no Tribunal: depois do altar, a porta da s18 é a placa de sempre e o dado
   olha para ela. Motivo: o Eco é «repetir a última ação» (`HISTORIA.md` F3) e a regra dele ainda não está projetada; uma demonstração inventada agora
   amarraria o capítulo 3. Quando a gramática do Eco existir, a saída pode virar a demonstração de um passo dele (por exemplo, duas placas juntas, a
   p21 já planta a ideia) **[DECIDIR 8]**.
5. **JULGAR** foi para a **s13** (o mural ao lado da porta da Lousa de Giz, que já pedia uma figura da balança com o dado para o glifo copiado). O
   relevo da s18 que o narrador escreveu continua, como reforço, sem ser o achado **[narrador]**.
6. **PEDRA** tem rótulo no cap. 2 (as pedras da s5): a fala «eu pedra» do dado pode entrar.
7. **E** precisava de achado (não existe no cap. 1 e a s7 o exige): o relevo da s4 **[narrador]**.
8. **ECO** acende no fundo do nicho do altar da s18 (efeito), como o narrador propôs: no vocabulário, ECO passa ao cap. 2.

### 3.7 A régua de adivinhar cedo (E2)
Nenhum puzzle nem segredo deste projeto mostra algo dela junto do Escrivão. Entram na tabela E3, com a força: p22 (1, já prevista), p26 (1, já
prevista, e longe da borda dele de propósito), a cena da s15 (1, prevista). Nenhuma frase de puzzle diz quem é alguém, e nenhuma empurra um final
(nem NÃO, nem DE NOVO como verbo de frase, nem LANÇAR).

---

## 4. A ordem no mundo (rascunho para a planta do capítulo 2 **[cenógrafo]**)

- **Entrada.** A saída do Tribunal (sala 24, no térreo, x ≈ 40, z ≈ 118) hoje termina na luz do fim do capítulo. O capítulo 2 começa depois dela:
  uma escada de carga desce (o peso desce, §9 da direção de arte) a um **subsolo fundo**, abaixo do subsolo do cap. 1. A 1ª sala, A Placa, é a
  primeira com a cara do capítulo.
- **A 1ª metade (s1 a s8)** dá a volta por baixo do capítulo 1, de sul para leste: s1 a s3 em fila descendo; a s4, A Casa das Máquinas, é o meio da
  volta (é dela que saem as correntes que se ouvem longe, `som.md`); s5 a s8 sobem de novo para o norte. A s8 (as Pontes Levadiças) termina num
  poço que sobe.
- **A volta à Biblioteca (s9).** O poço da s8 sai no térreo da Biblioteca por uma porta que no cap. 1 estava fechada (a sugerir pelo cenógrafo,
  sem mexer nas alas que existem). O elevador no canto do Átrio leva ao 2º andar (a galeria em volta do vão, a cena do giz). A Biblioteca é o
  centro do mapa do cap. 2 como foi do cap. 1.
- **O 2º andar (s10, s11).** Do 2º andar sai o Arquivo Alto (sala própria, colada na galeria) e dele o Mirante dos Pesos, uma galeria alta sobre o
  **salão de pesos**: um poço largo ao lado da Biblioteca, de onde se veem as portas das salas 12 a 16, uma delas sem título.
- **A 2ª metade (s12 a s18)** desce pelo salão de pesos: s12, s13 e s14 em volta dele; a s15 tem a galeria alta de onde o Escrivão escreve o título
  da porta da s16, e essa porta é a mesma que se via sem título do Mirante; s16 e s17 descem; a s17 tem uma grade de onde se vê a Balança grande da
  s18 lá embaixo; a s18 é o fundo do capítulo.
- **O que se vê de onde (Outer Wilds: o objetivo à vista):** da s1, por uma grade, a roda grande da s4; do 2º andar, o vão do Átrio (cap. 1); do
  Mirante, o salão de pesos e a porta sem título; do chão da s15, a borda alta (a gema); da s17, a Balança grande.
- **Atalhos de volta** (área livre): o elevador da Biblioteca fica funcionando nos dois sentidos depois de usado (a manivela); da s18, uma escada de
  serviço volta ao salão de pesos.
- **A face 4 no mapa:** s4, s7, s11 e s14 nos cantos de um quadrado (3.3).

---

## 5. Os verificadores (rodados nesta rodada)

**2ª rodada (29/11).** **Refeitos:** `verify_c2_placa` (s1: o corredor e as correntes cruzadas), `verify_c2_pratos` (s2: a regra solta e a porta
travada), `verify_c2_contrapeso` (s3: o píer, o elevador na roda da laje B e o alcance real do dado, e a p19), `verify_c2_arquivo` (s10: a torção da Balança Acesa).
**Novo:** `verify_c2_balanca_acesa` (s7). **Saiu:** `verify_c2_placa_julga` (a s7 antiga). **Ajustado:** `verify_c2_vocabulario` (o que a s2, a s7
e a s10 exigem agora). Os outros dez não mudaram (no `verify_c2_movel`, só um comentário que citava a s7 antiga).

Resultado (`for f in tools/verify_*.mjs; do node $f; done`): **todos os 38 terminam em OK** (os 16 do capítulo 2 e os 22 de antes, inclusive o
`verify_i18n` e o `verify_vocabulario`). Nenhum arquivo do jogo foi tocado.

**3ª rodada (29/11, A Placa no jogo com `?cap2=1`).** `verify_c2_placa` refeito para o postigo: lê as medidas de `rooms/c2placa.ts`,
`pesoFisica.ts` e `scene.ts` e prova o alcance com a geometria de verdade. Termina em **FALHOU** até o motor ganhar as duas guardas da ficha s1
(a mira só no postigo; o arremesso que não atravessa a grade nem o muro); a lógica da sala (saída, passos obrigatórios, sem atalho, ninguém
preso) já passa. Os outros 37 verificadores terminam em OK.

Os números que importam, de cada verificador:
| sala | combinações | testar à força | quem lê |
|---|---|---|---|
| s1 | 2 placas, 11 estados | quem pensa 2; o óbvio 4; ao acaso ~22 de ~2 s, sem punição; ninguém fica preso | 1 |
| s2 porta | 8 lugares | ~4,5 tentativas de ~10 s, cada erro com escuro | 1 |
| s3 | 31 estados | 5 ações para quem pensa; cego ~550, um de cada vez ~475 (de 5 a 15 s cada); só as quedas punem; ninguém fica preso | 1 |
| s5 porta | 150 | mais de 10 min ao acaso | 1 |
| s6 | 72 | escuro + revirar a cada erro | 1 |
| s7 | 4374 (refeita, §169) | ~14,5 h ao acaso; o testador que sabe a física, 546 que assentam (~1,8 h); só acendendo ou só pelas cordas, contradição | 1 |
| s8 | 38 estados mortos com rx | queimar a corda errada mata a sala | 1 |
| s10 | 62 | mais de 11 min ao acaso; só pela balança, 8; com a lisa, 4 | 1 |
| s12 | 64 estados (420 escritas; 3ª rodada) | ~32 de ~27 s ao acaso (~15 min); medindo pelo lado do erro, ~17 | 1 |
| s13 | 150 | escuro e giz apagado | 1 |
| s14 | 192 | ~96 tentativas de ~21 s ao acaso | 1 |
| s15 | 12 | ~2 min ao acaso; pesar às cegas 3 | 1 |
| s16 | 1760 | escuro + 3 idas por erro | 1 |
| s17 | 12 | ~2 min ao acaso; pesar às cegas 5 (8 sem o lado) | 1 |
| s18 | 20 | ~4 min ao acaso; pesar às cegas 8 (15 sem o lado) | 1 |

---

## 6. Decisões do Pedro

### 6.1 Aprovadas (29/11)
1. ~~**As 18 salas**~~ **APROVADO** (sem contar corredores). A régua foi refeita nesta rodada (decisão 12).
2. ~~**A gramática do Peso** (1.2 e 1.4)~~ **APROVADO como está**: o dado pesa como um GRANDE; a balança assenta no meio no IGUAL e a corrente fica
   onde está; a Casa não pesa gente; julgamento só com as peças travadas.
3. ~~**O erro mostra o lado** na balança~~ **APROVADO** (s2, s7, s10, s14, s15, s17, s18): quem leu e errou uma conta vê por quê. Custo medido: quem
   não lê e usa a balança como medidor sai da s18 em ~8 julgamentos (~3 min); sem mostrar o lado seriam ~15.
4. ~~**O CRIME fechado** nas s15, s17 e s18~~ **APROVADO**, com o peso dele dito por frase (na s18, lisa: o giz lê o crime).
5. ~~**COLOCAR** na s14 e «número antes da coisa = quantidade»~~ **APROVADO** (s14 e s15).
6. ~~**ESCREVER** como o glifo da s16~~ **APROVADO**, e o título dela é o que o Escrivão escreve na s15.
7. ~~**A C7 sai do Vestíbulo** e vai para a s4; a C8 escreve CONTAR, não PENA~~ **APROVADO**.
8. ~~**A saída da s18**: a placa de sempre («PLACA»)~~ **APROVADO**; a demonstração do Eco fica para quando a regra dele for projetada.
9. ~~**JULGAR na s13**, **E** com achado na s4, **PEDRA** com rótulo na s5~~ **APROVADO**.
10. ~~**O Museu no cap. 2**~~ **APROVADO**: a balancinha sobre cada pedestal, NOME e COISA nos pratos, a frase no lintel e o dado de pedra caído.
11. ~~**Os furos da face 4** nas s4, s7, s11 e s14, num quadrado na planta~~ **APROVADO**.
12. **A régua não precisa ir de 1 a 10** («pode subir um pouquinho já»): **aplicado** (0.1). A mesma régua do §17, por conjunto de ferramentas,
    começando no 2: 2, 3, 4, (R), 4, 5, 5, 6, 6, 6, (R), 7, 7, 8, 8, 9, 9, 10. As s1 a s3 foram refeitas para subir.
13. **Todo puzzle mistura o Peso e o Fogo**, menos as 2 ou 3 primeiras salas: **aplicado** (0.2). As três primeiras são só do Peso (uma máquina
    cada: placa, balança, corrente). Duas fichas trocadas: a s7 (A Placa que Julga → A Balança Acesa) e a s10 (refeita como a torção dela).

### 6.2 Para o Pedro olhar (pequenas, consequência desta rodada; o enigmista recomenda as duas)
14. **A porta da s2 apaga a luz no erro.** Na 1ª rodada as três primeiras salas não puniam; agora a s2 precisa (é o nível 3 e é onde o julgamento
    pelo dado se aprende). A 1ª metade da s2, a s1 e a s3 continuam sem punição.
15. **A s7 e a s10 usam a mesma máquina** (os braseiros pendurados que caem nos pratos), como regra e torção. O tipo da sala é «frases e balança»,
    como as s15, s17 e s18: o capítulo fica com cinco salas desse tipo (eram cinco «frases e lei» na 1ª rodada; o §91 item 1 continua em aberto).

---

## 7. O que fica para os outros
- **[cenógrafo]** As formas de cada ficha; o subsolo fundo e o salão de pesos; a escadinha de serviço dos poços da s3; a borda alta da s15; a grade
  da s17 para a s18; o Museu (balancinhas, dado de pedra caído); a mesa do escritório sem giz; a planta do capítulo e o quadrado dos furos; a
  leitura no PC e no celular de: as pedras da s2 (tamanho), o móbile inteiro de um ponto (s14), a canaleta longa da s16 (o relógio), as tábuas lisas.
  **Da 2ª rodada:** o corredor e as duas grades da s1, com as correntes cruzando numa viga à vista e o vão em cima das grades; a s2 em duas metades
  (a pedra presa no prato do encaixe e os pinos da 2ª metade à vista); a s3 da 3ª rodada (a ficha: o píer, a mureta, a grade alta, o elevador na mesma roda
  da laje B, à vista de E; o rebaixo de serviço e a escadinha); a balança da s7 e da s10 com os braseiros pendurados (o número no aro, o GRANDE o dobro do PEQUENO, a corda
  passando pela boca), e na s10 as molduras do puzzle longe das estantes.
- **[narrador]** A forma final das frases das portas e paredes (todas aqui são propostas de glifos já do léxico: PLACA, ABRIR, PORTA, IGUAL, DOIS,
  TRÊS, PEQUENO, ACENDER, PEDRA, COLOCAR, PEGAR, E, CRIME, PENA, TODOS, os números, CONFIRMADO, BOATO, NOME, COISA); a porta da s14 («IGUAL TODOS»); o
  relevo de E (s4); os riscos de contagem da C8; os títulos (2, fim); o 3º balão do altar da s18. **Da 2ª rodada:** a porta da s2 («IGUAL TRÊS
  PEQUENO CONFIRMADO»); a porta da s7 («ACENDER TRÊS BRASEIRO» e, no fiel, «IGUAL CONFIRMADO») e os boatos dela; a s10 («IGUAL CONFIRMADO» no fiel;
  a lisa «ACENDER TRÊS»; os boatos); o nome «A Balança Acesa» (a s7 deixou de ser «A Placa que Julga», que segue sendo o nome da sala de teste
  `?lab=1`); a legenda do erro de peso e a da conta dos boatos, nos três idiomas.
- **[motor]** 1.5. A ordem sugerida, agora com as três primeiras salas na frente:
  1. **s1:** a `Placa` geral (afunda com o dado de Peso parado ou com pedra; `holdsDie`, o dado não volta sozinho dela); a **grade** ligada a uma
     placa por corrente, com a ligação configurável (para cruzar), subindo e descendo com o som (`plateDown`, `plateUp`, `chainRun`); a colisão do
     dado na grade só até a trave (o vão em cima deixa o arremesso passar, as barras não); o recolher que voa pelo vão; a frase que acende palavra
     por palavra com o efeito (PLACA ao afundar, ABRIR ao subir, PORTA em cima).
  2. **s2:** a `Balanca` SOLTA (massas nos pratos, o encaixe do dado, o alvo pelo sinal da diferença, assenta no meio no IGUAL; MAIS, MENOS e IGUAL
     acendendo; `scaleSettle`); a frase da grade do meio ligada ao estado da balança; a `Balanca` TRAVADA (pinos de ferro; o dado de Peso descansando
     num prato é o julgamento; mostra o lado; abre, ou o escuro de 2,5 s e os pinos voltam); pedra presa no prato do encaixe contando junto.
  3. **s3** (3ª rodada): a `Corrente` na roda (o lado mais pesado desce, IGUAL fica, com catraca, batentes e ~1 m/s; o IGUAL da roda acende quando
     a catraca segura); duas peças na mesma roda (a laje B e o elevador); a **carona** (o `groundY` da sala lê a altura do píer, do elevador e da laje
     B; subindo, o `vertical` já cola o jogador; descendo a 1 m/s ele desce colado, sem cair); as **massas** (o dado conta 2 só com a face 2 e em
     repouso; a gente não conta); o `holdsDie` do cesto, do píer, do elevador, da laje B e da placa (o dado parado neles não volta sozinho em 1,8 s) e o
     dado andando com a peça (como no prato da `makeScale`); os `Rect` com altura que **andam com as peças** (as bordas do píer, a grade alta, a laje
     B) e os fixos da ficha (as beiradas só de descer); a mureta e a grade alta como caixas do dado também (`kit.solid`); as **zonas de queda**
     (poço A, poço B, o cesto: `ctx.blackout` e `ctx.toEntrance`; descer junto com o píer não conta, cair nele embaixo conta); a escadinha da p19 com a
     grade que só abre por dentro; a placa da porta da s1. Conferir no `aimPoint` que o `doorZ` da sala é o fundo (-9) e que a exclusão do corredor
     da porta, na parede leste, não come a placa.
  4. depois: o braseiro pendurado que cai aceso (s7, s10); gangorra e canaleta que vira (s6); a casa lisa lida pelo giz (s12, s14); a linha de giz no
     chão (s13, s16).
- **[enigmista]** Quando as salas existirem: jogar a solução e os erros principais no navegador, medir os tempos (o 5 s da s16, os ~21 s por tentativa
  das salas de cestos e da s7/s10) e passar o bloco do `verify_c2_vocabulario.mjs` para o `verify_vocabulario.mjs`.
