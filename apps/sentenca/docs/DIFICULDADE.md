# A régua de dificuldade de «Sentença» (3ª versão: justo e muito difícil)

> **Do `enigmista`, 06/12, a pedido do Pedro (2ª rodada do mesmo dia).** Substitui a régua do `DESIGN.md` §17 e a 1ª versão deste arquivo. O
> resumo fica no `DESIGN.md` §158. **Nenhuma sala do jogo mudou**: a auditoria (seção 11) e a s18 nova (seção 12) esperam o Pedro aprovar a lista.
> A prova da s18 nova: `node tools/verify_c2_balanca_grande.mjs` (rascunho, sem sala; OK).
> **06/12: o Pedro aprovou tudo como recomendado** (as leis, os números, a s18 nova, as listas, e as ajudas de execução FICAM). **O motor das leis L2 e
> L3 está feito** (`DESIGN.md` §159): a recusa da Casa e o inventário da seção 7 tirado, no cap. 2 sempre e no cap. 1 com `?duro=1`.

## 0. O que o Pedro pediu

- **1ª conversa (05/12):** os puzzles estão fáceis e óbvios, sempre o mesmo tipo; «mesmo eu vendo a solução, me parece fácil»; o jogador tem de
  pensar O QUE fazer com as mecânicas, como no The Witness.
- **2ª conversa (06/12):** «No The Witness, se o jogador chega num puzzle e não sabe resolver, ele fica preso nele. Ele não consegue resolver por
  sorte; a chance de resolver por sorte é ínfima.» «Não adianta ficar sempre começando muito fácil e dificultando: a cada capítulo o jogo fica mais
  complexo e não dá tempo de aprofundar.» «Tem de ser muito difícil. Eu não quero um jogo fácil. Tem de ser justo e difícil.»
- **Sobre as dicas:** «esse negócio de ficar piscando, mostrando quando o jogador faz um erro, é a pior parte. O único tipo de dica que o jogo tem
  que dar é sobre os glifos. Se o jogo já ensinou (ou pelo menos tentou ensinar) uma palavra, um glifo, não tem que pegar leve depois.»
- **Sobre o erro:** «se o jogador tenta fazer um puzzle e não consegue, reseta todo o progresso da sala: as coisas voltam pro lugar, o fogo volta,
  tudo apaga. Pode até aparecer algum tipo de mensagem na tela.»

## 1. As leis (sem elas a sala não vai para o jogo; não entram na nota)

### L0 · Justo
A informação existe e está ao alcance de quem procura; solução única provada num verificador; toda pista necessária; dedução, não sorte; nada que
só se descubra por acaso (o escondido segue uma forma que o jogo já ensinou a ler: o escuro, o giz, a vista de cima); a língua ensinada antes;
três idiomas; tempo com âncora que se vê; o que se precisa ver e alcançar se vê de onde se está (PC e celular).

### L1 · A sorte é ínfima (números)
Toda sala de puzzle declara e o verificador mede:
- **p1**, a chance de acertar ao acaso numa tentativa (1 / o número de tentativas diferentes que a sala aceita julgar);
- **T acaso**, o tempo médio chutando, com cada tentativa custando **a montagem inteira** (a L3 reseta a sala a cada erro);
- **T ideal**, o tempo do **melhor testador possível que não lê**: ordena as tentativas pelas hipóteses que cada uma aceita e usa toda resposta
  que a sala dá (com a L2, a única resposta é «não»);
- **T pensar**, o tempo de um jogador bom, que fez tudo antes e não conhece a solução.

| tipo de sala | p1 no máximo | T ideal no mínimo | T pensar |
|---|---|---|---|
| **introdução de uma face nova** (no máximo 2 por face) | 1 em 100 | 3 × T pensar | 5 a 10 min |
| **toda outra sala de puzzle** (e todo segredo) | 1 em 1000 | 5 × T pensar | 10 a 25 min |
| **fim de capítulo** | 1 em 1000 | 8 × T pensar, e mais de 3 h | 25 a 45 min |

Com p1 ≤ 1/1000, a chance de acertar em até dez chutes fica abaixo de 1 %.
**Salas de espaço** (um caminho de ações, como O Contrapeso): p1 é a chance de um plano ao acaso chegar à saída, e T acaso é o andarilho cego do
verificador (`verify_c2_contrapeso`: ~550 ações). Elas cumprem a lei quando o andarilho custa 5 vezes o pensar.
**Ferramentas para chegar aí** (o Pedro): espaços grandes (escolhas encadeadas, ordem, posição, várias etapas julgadas só no fim); várias condições
ao mesmo tempo (duas vigas que têm de assentar juntas: com UMA soma só, o espaço grande não tem resposta única, a não ser no extremo «tudo para um
lado», que se chuta; medido: seção 12.6); erro caro (a L3); julgamento sem retorno parcial (a L2); estados que não se desfazem dentro da tentativa.

### L2 · Nenhuma dica de mecânica
**A única ajuda que o jogo dá é sobre os glifos** (o caderno, o dicionário, o rabisco do dado, a palavra que acende quando o significado acontece,
as perguntas do dado). Sobre as mecânicas, depois de ensinadas (ou de o jogo ter tentado ensinar), nada:
- **o julgamento diz só «sim» ou «não»**: a balança não pende para mostrar o lado, MAIS e MENOS não acendem no erro, a Casa não conta os boatos, a
  lei e a lisa não pulsam, a cópia não pisca o que se escreveu, nenhuma frase é citada, nenhuma legenda diz o porquê («A balança pendeu.» sai);
- **nada pede o que falta**: o soquete não pisca, a lâmpada não acende por passo certo, os ganchos não estremecem para mostrar quais pedras
  respondem, a cópia não acompanha ao vivo;
- **nenhuma legenda explica a mecânica** («Leve demais · Só o dado pesado afunda a placa» sai).
**O que fica** (não é dica de solução): a resposta física do mundo a uma ação que o jogador fez (o cesto cai onde cai, o fogo corre por onde corre,
a placa afunda, a corrente corre), o estado da máquina sempre à vista (a catraca segurando, a lingueta da placa travada), as âncoras de tempo (a
chama que encolhe; é lei) e as ajudas de EXECUÇÃO, que não dizem nada da solução (a mira que clareia a corda, o fantasma de onde o dado vai pousar,
«Longe demais»). **[DECIDIR]** se o Pedro quiser, as ajudas de execução também saem; o enigmista recomenda que fiquem (sem elas, erro de mão vira
erro de ideia, o que a L0 proíbe).
**A ÚNICA EXCEÇÃO (Pedro, 08/12; `DESIGN.md` §183):** no Poço, o 1º braseiro do jogo **respira** (a brasa acende e apaga devagar, e o ponto onde o
dado vai fica levemente marcado) até o jogador pôr o dado nele pela primeira vez; depois, nunca mais (nem num salvo carregado). Só no Poço, só esse
braseiro, só a 1ª vez. O caderno caído no Poço respira com o mesmo pulso até ser pego (não é mecânica de puzzle: é o achado do caderno). Nenhuma
outra sala ganha pulso, brilho ou marca de onde pôr o dado.
O inventário de tudo o que sai, sala por sala: seção 7.

### L3 · O erro reseta a sala (como no The Witness)
O desenho inteiro: seção 6. Em uma linha: **o jogador pede o julgamento num gesto claro; se a Casa recusa, apaga a luz, e no escuro TUDO o que ele
montou volta ao começo; uma mensagem diz que a Casa recusou e a sala voltou, nunca por quê.**

## 2. As medidas

Cinco notas de 0 a 3 (a soma é a nota) e o tempo T.
- **I · A ideia.** Que hipótese das salas anteriores cai; que uso novo de uma mecânica é preciso enxergar. Teste: a 1ª hipótese de um jogador bom
  resolve? Então I = 0. (0 nenhuma · 1 um detalhe que se vê na hora · 2 uma suposição que cai, ou um uso novo · 3 duas ideias, ou uma que muda o
  que a mecânica é.)
- **O · A não-obviedade.** Quatro testes; cada «sim» puxa para baixo: (a) copiadas as paredes num papel, sai a resposta? (b) toda peça é usada do
  jeito que parece pedir? (c) a regra está escrita (quantos, o que vale, o que fazer)? (d) a pergunta é só «qual combinação?» (0 os quatro «sim» · 1
  um «não» · 2 o objetivo se lê, o como não · 3 é preciso descobrir o que a sala É).
- **M · A interação.** (0 uma mecânica, ou duas em fila · 1 um recurso para dois usos, a ordem resolve · 2 uma muda o efeito da outra · 3 um laço,
  ou o estado de uma sala lido noutra.)
- **Inf · A informação.** (0 uma parede · 1 espalhada na sala · 2 atrás de um estado ou de um ponto de vista: o escuro, o giz, de cima, depois de
  uma peça cair · 3 entre salas, ou mudando com o estado.)
- **F · A força bruta**, pela L1: 0 T ideal < T pensar · 1 T ideal ≥ T pensar · 2 T ideal ≥ 3 × T pensar · 3 T ideal ≥ 5 × T pensar e p1 ≤ 1/1000.
- **T · O tempo de pensar.** Fora da nota. **T alto com nota baixa = «trabalhosa, não difícil»** (a conta é longa e não há nada para entender: o
  «óbvio» do Pedro).

## 3. As faixas

| faixa | nota | mínimos | para quê |
|---|---|---|---|
| 2 | 7 a 9 | I ≥ 2, O ≥ 2, F ≥ 2 | as introduções de uma face (no máximo duas) |
| 3 | 10 a 12 | I ≥ 2, O ≥ 2, M ≥ 2 ou Inf ≥ 2, F = 3 | **toda sala de puzzle** depois das introduções |
| 4 | 13 a 15 | I ≥ 2, O ≥ 2, M + Inf ≥ 4, F = 3 | o fim do capítulo e os segredos de gema mais fundos |
| 5 | 15 | 3 em cada uma das cinco; todas as faces que o jogador tem, provadas necessárias; sorte ≤ 1 em 10 mil; 45 a 75 minutos a pensar | uma por ato, no máximo: a porta que fecha uma metade do jogo (a s15 do capítulo 6, 26/12) |

Abaixo da faixa 2 (nota 6 ou menos, ou sem os mínimos) a sala **não entra no jogo**. A faixa é a mais alta cuja nota e cujos mínimos a sala cumpre.
Os números de 1 a 10 do §17 deixam de ser usados.

## 4. A curva: não recomeça a cada capítulo

- **Quando uma face chega:** uma ou duas salas de introdução, e nem essas triviais. Ensinar pela própria descoberta, como o The Witness ensina um
  símbolo num painel curto e cobra no seguinte: a sala mostra a mecânica funcionando de um jeito, e a saída pede outro uso dela (faixa 2, p1 ≤
  1/100).
- **Depois, todas no alto** (faixa 3), e o fim do capítulo na faixa 4. A dificuldade não desce quando a ferramenta muda: o capítulo 3 já começa
  cobrando Peso com giz e Peso com Eco.
- **O capítulo 1 entra na mesma régua.** Ele está publicado; a seção 11.3 diz o que subir, por prioridade, e o Pedro decide. As introduções do Fogo
  são o Poço e o Vestíbulo (também ensinam a ler); da Lousa em diante, faixa 3.
- **Os respiros e os hubs** não têm puzzle obrigatório; o que houver neles (segredos, o elevador) segue as leis.
- **Repetir um tipo** pode, mas a 2ª vez derruba a hipótese que a 1ª deixou.

## 5. O que todo verificador mede (além do que já media)

1. Solução única e pistas necessárias.
2. **A ideia:** o hábito das salas anteriores, rodado como estratégia, não chega à resposta (contradição, nenhuma resposta, ou várias igualmente
   garantidas: «a leitura não decide»).
3. **A L1:** N, p1, c (o custo da montagem inteira), T acaso, T ideal, e **quem pensou pela metade** (o que sobra para chutar se ele esquece uma
   ideia).
4. **A L2:** nenhuma resposta da sala além de «sim/não» entra no T ideal (se uma sala precisar de outra resposta física, o verificador a conta).
5. **A L3:** o que volta no reset (o verificador confere que a sala tem um estado inicial único e que o reset leva a ele).

## 6. A lei do reset, desenhada para o jogo inteiro

### 6.1 O que é «tentar»
Um **gesto de julgamento** que o jogador conhece e faz de propósito, sempre o mesmo dentro de um capítulo:
- **Peso:** o dado de Peso descansando no prato (ou na placa) de uma máquina travada (já é o «enviar» do capítulo, aprendido na s2);
- **Fogo:** a última ignição que a porta conta (o último braseiro da ordem, a N-ésima corda), a moldura que fecha um número, pisar na última fileira
  da Ponte de Frases;
- **giz:** acender a frase com a casa escrita (a Lacuna).
**Montar não é tentar.** Queimar cordas, virar gangorras, escrever, pôr e tirar o dado fora do prato julgado: nada disso reseta. Cair num poço
também não é tentar: o jogador volta à entrada e a sala fica como estava (é um erro de pé, não de ideia), a não ser nas salas em que a queda é o
próprio julgamento (a Ponte de Frases).

### 6.2 O que volta e o que não volta
| volta ao começo | não volta |
|---|---|
| cordas refeitas, cestos e pedras pendurados de novo, braseiros apagados e o óleo cheio, placas em cima, gangorras como começaram, pontes e lajes no lugar, frases apagadas, **o giz que o jogador ESCREVEU** (casas, linhas no chão), o dado na mão (com a face que tinha) | o caderno e as anotações dele, os glifos aprendidos, as folhas e gemas achadas, as salas já resolvidas, os segredos abertos, **o que o giz LEU** (a lisa esfregada continua legível) |
**Por que a lisa lida fica:** o reset tira o progresso, não o conhecimento. Esfregar é ler, como olhar uma parede; no The Witness o ambiente não se
apaga quando o painel falha. Obrigar a esfregar de novo seria só tarefa, não dificuldade. O que o giz escreveu é tentativa e volta.

### 6.3 A mensagem
Uma legenda curta, igual em todo o jogo, que diz só que a Casa recusou e a sala voltou ao começo, **nunca o porquê**. O texto é do `narrador`, nos
três idiomas (sugestão de sentido: «A Casa recusou.» · «Tudo voltou ao lugar.»). Sai a legenda de hoje que explica («A balança pendeu.» etc.).

### 6.4 Como encaixa no escuro (§49) e no motor
- **O reset acontece no escuro.** O escuro da Casa já é a punição do jogo inteiro: a luz apaga (~2,5 s), e é no escuro que tudo volta. Nada se vê
  voltando (a sala acende já no começo). O frio dos braseiros depois do erro (`lock.penalty`, 4 a 12 s) **sai**: era castigo de tempo, e o reset já
  é o custo.
- **Onde mora o estado hoje:** cada sala tem a sua reposição (`fail()` e a reposição no escuro de `pesoCestos.ts`, `pesoMovel.ts`,
  `pesoRoberval.ts`, as das salas `c2*.ts`; `failLines` e o frio em `rooms/fire.ts`; a `FireGrid`). **A proposta [motor]:** um contrato só. Toda
  sala entrega ao motor `estadoInicial()` e `reset()`; o julgamento chama `ctx.recusa()`, e o motor faz o escuro, chama o `reset()` da sala inteira
  (não o de um puzzle), mostra a mensagem e devolve o dado. O `skip()` das salas resolvidas continua igual.
- Os segredos dentro de uma sala têm estado próprio: o reset da sala não fecha um nicho já aberto nem desfaz uma constelação resolvida.

### 6.5 Na conta da força bruta
Cada tentativa errada custa **refazer a montagem inteira**: o c de cada sala é o tempo da montagem completa da resposta (andar, todas as cordas, o
giz, o dado) mais o escuro. É esse c que entra em T acaso e T ideal.

## 7. O inventário das ajudas de mecânica (para tirar)

### 7.1 No motor (valem para várias salas)
| arquivo | a ajuda | sai? |
|---|---|---|
| `rooms/fire.ts` | `lock.penalty`: os braseiros FRIOS de 4 a 12 s depois do erro | sai (vira o reset) |
| `rooms/fire.ts` | `cite()` e `judgeFail`: a Casa cita as confirmadas que a escolha nega (a Ponte de Frases, §94) | sai |
| `rooms/fire.ts` | `rule.hints`: a lâmpada da porta a cada passo certo (todas as salas já usam `hints: false`) | sai a opção |
| `rooms/fire.ts`, `pesoFisica.ts`, `pesoRoda.ts`, `pesoGangorra.ts`, `pesoMovel.ts`, `pesoRoberval.ts`, `c7.ts`, `rooms/c2placa.ts` | a legenda «Leve demais · Só o dado pesado afunda a placa» | sai |
| `pesoCestos.ts` | `pede`: os soquetes da porta que faltam piscam com o dado no prato; o travessão PENDE e MAIS/MENOS acendem antes do escuro; a legenda «A balança pendeu.» | sai tudo |
| `firegrid.ts` | a cópia ao vivo (opção) | sai |
| `rooms/fire.ts` (os glifos que reagem: BRASEIRO ao acender, CONFIRMADO ao abrir) | ensino de glifo | **fica** |
| `rooms/fire.ts` (TEMPO pulsa com a chama morrendo) | âncora de tempo (L0) | **fica** |

### 7.2 Capítulo 1, sala por sala
| sala | arquivo | a ajuda de hoje | o que fazer |
|---|---|---|---|
| A Lousa (3) | `rooms/chapter1.ts` | o glifo BOATO pisca quando se escreve TRÊS | fica como a mensagem do reset (é o glifo dizendo «recusado», ensino da marca) |
| A Ponte de Frases (14) | `rooms/chapter1c.ts`, `fire.ts` | a abertura e o erro citam as confirmadas que a mentira nega, por 6 s | sai a citação no erro (a abertura, que ensina a ponte, pode ficar sem citar) |
| A Sombra (16) | `rooms/chapter1b.ts` | um desenho que não é número não é julgado: dá para testar braseiro por braseiro, olhando a moldura | é a mecânica (a luz projeta), mas abre o teste de graça: a sala sobe (11.3) |
| salas de ordem (Casa Escreve, Lei Pequena, Claustro, Memória, Tribunal, Confirma) | `chapter1.ts`, `chapter1b.ts`, `tribunal.ts` | o frio de 6 a 12 s | vira o reset |
| A Placa do altar (24) | `fire.ts` | «Leve demais» | sai |

### 7.3 Capítulo 2, sala por sala
| sala | arquivo | a ajuda de hoje | o que fazer |
|---|---|---|---|
| s1 A Placa | `rooms/c2placa.ts` | «Leve demais» | sai (a frase que acende palavra por palavra é ensino de glifo: fica) |
| s2 Os Quatro Pratos | `rooms/c2pratos.ts` | a balança julgada pende e mostra o lado; só o IGUAL acende quando ficou no meio sem o resto | sai o lado e a leitura parcial (a 1ª metade, solta, é a própria mecânica sendo ensinada: fica) |
| s5 A Lousa de Pedra | `rooms/c2lousapedra.ts` | a cópia ao vivo do chão; a cópia pisca o desenho no erro | saem as duas |
| s6 As Gangorras | `rooms/c2gangorras.ts` | a cópia pisca o que o fogo escreveu | sai |
| s7 A Balança Acesa | `rooms/c2balancaacesa.ts`, `pesoRoberval.ts` | pende com MAIS/MENOS; «A balança pendeu.»; a Casa conta os boatos verdadeiros e o UM da lei pulsa | sai tudo |
| s9 O elevador | `rooms/c2elevador.ts` | no erro, a cartela IGUAL acende (diz que empatou) | sai do erro (o IGUAL foi ensinado na s3) |
| s10 O Arquivo Alto | `rooms/c2arquivo.ts` | pende; conta os boatos; o DOIS da lei pulsa; a moldura da lisa pulsa | sai tudo |
| s12 A Lacuna | `rooms/c2lacuna.ts` | pende; «A balança pendeu.»; os ganchos de todas as pedras que respondem ao nome estremecem | sai tudo (fica: a Casa não ergue nada e o giz desbota, que é a regra do boato) |
| s13 A Lousa de Giz | `rooms/c2lousagiz.ts` | a cópia pisca no erro | sai |
| s14 O Móbile | `rooms/c2movel.ts`, `pesoMovel.ts` | as vigas pendem mostrando qual e para que lado; «O móbile pendeu.»; os pequenos estremecem quando o funil não tem tantos | sai tudo |
| s15 A Balança que Fala | `rooms/c2cestos.ts`, `pesoCestos.ts` | os soquetes piscam; pende; «A balança pendeu.» | sai tudo |
| s16 O Fio Pesado | `rooms/c2fiopesado.ts` | a cópia pisca no erro | sai (o fogo que escorre é a física: fica) |
| s17 O Ensaio | `rooms/c2ensaio.ts`, `pesoCestos.ts` | os soquetes piscam; pende; legenda | sai tudo |
| ficam (execução, não solução) | `pesoCestos.ts` e salas (`fireNear`), `rooms/c2contrapeso.ts` («Longe demais»), o fantasma do posicionar | a mira, o alcance | ficam (L2, «o que fica»; **[DECIDIR]**) |

## 8. Como nasce a ideia sem texto (o que os cinco jogos fazem, na nossa língua)

- **The Witness:** a fileira ensina pelo que aceita e recusa; a torção mostra que a regra deduzida era mais estreita; a resposta está no ambiente;
  duas regras juntas têm uma consequência que nenhuma tinha. E **a sorte é ínfima** porque o espaço de caminhos é enorme e o painel só diz sim ou não.
- **Baba Is You:** as regras são objetos; o fixo se mexe; a saída é mudar o que a regra diz.
- **The Talos Principle:** poucas ferramentas, cada sala pede um uso que a ferramenta não anunciava.
- **Outer Wilds:** só o saber faz progredir; o sistema visto num lugar resolve outro.
- **Toki Tori 2:** sem texto, poucos verbos com vários efeitos; voltar sabendo mais.

**Seis jeitos de usar frase sem que ela vire a resposta:** (1) a frase que só faz sentido depois de um estado (embaixo do prato, no fundo do
cesto); (2) a frase que contradiz o que se vê; (3) a regra aprendida pela recusa (só «não», a L2); (4) a frase como objeto (a frase de madeira
queima e sai da conta da lei e do prato); (5) a frase que é boato do próprio mundo (a lisa do CRIME); (6) a porta diz o estado final, nunca a receita.

**Os vícios do capítulo 2:** a porta que diz quantos; as colunas que separam confirmadas de boatos; a cópia ao vivo; o soquete que pisca; a
balança que mede; a Casa que conta; toda peça usada como parece pedir; espaços de 12 a 192 tentativas; uma soma só por julgamento.

## 9. O banco de ideias (Fogo, Peso e giz) e o Eco

- **o que pende do prato já pesa** (s14): queimar o cesto do braço TIRA; o do teto, PÕE;
- **o cesto em V**: a perna queimada decide o prato (balança para o outro lado);
- **duas vigas que assentam juntas** (o Móbile): duas condições ao mesmo tempo, o que dá resposta única num espaço grande;
- **o IGUAL que segura** (s3, s13): o dado põe um estado e sai, e fica livre;
- **o fogo como relógio** (s16); **o peso que muda o alcance do fogo** (C7);
- **o giz que lê o que o peso apagou** (o polido da C8); **a frase de madeira** (queimá-la tira a frase da lei e o peso do prato);
- **a vista de cima** (o patamar, o Mirante, a grade da s17, a grade do Arquivo sobre a Balança do cap. 1).
**O Eco** tira a restrição de um dado só (o eco continua fazendo o que o dado fazia): o espaço de cada sala cresce por um fator grande (qual ação
vira eco × onde × quando), o que ajuda a L1, e pede restrições novas que se veem (o eco desbota, repete só a última ação, fica onde nasceu). Regra
para o capítulo 3: o eco da ação óbvia não resolve; o da ação que ninguém pensaria em repetir, sim.

## 10. A ficha de régua (toda ficha nova preenche)

```
- Tipo: introdução da face / sala / fim de capítulo / segredo
- A ideia (I = _): a hipótese que cai: ...; o uso novo: ...
- Obviedade (O = _): (a) papel: _; (b) toda peça como parece: _; (c) regra escrita: _; (d) «qual combinação?»: _
- Interação (M = _) · Informação (Inf = _): onde está cada pista e de onde se vê
- A sorte (L1): N = _, p1 = 1 em _, c = _ s (a montagem inteira); T acaso _; T ideal _; quem pensa pela metade: _
- L2: as respostas que a sala dá (só sim/não); L3: o gesto de julgamento e o que volta
- T pensar: _ min · Nota _ → faixa _
```

## 11. A auditoria (pela régua nova)

### 11.1 Capítulo 2
N = tentativas que a sala julga; c = a montagem inteira; T pensar estimado. Todas as ajudas da seção 7 já contadas como tiradas.

| sala | N · p1 | T acaso / T pensar | I O M Inf F | faixa | veredito |
|---|---|---|---|---|---|
| s1 A Placa | ~11 estados; 1 em 4 | 1 min / 2 min | 1 1 0 1 0 | — | **refazer** (introdução 1) · **feito (07/12, §20): espaço, 29 estados; plano ao acaso 1 em ~104 mil; andarilho 64 min / 8 min; 3 2 2 1 3, faixa 3** |
| s2 Os Quatro Pratos | 8 · 1 em 8 | 1 min / 2 min | 1 0 0 0 0 | — | **refazer** (introdução 2) · **feito (07/12, `DESIGN.md` §172): espaço, 139 estados; plano ao acaso 1 em ~4,6 bilhões; andarilho centenas de horas, quem mapeia ~2 h / 8 min; 2 2 2 1 3, faixa 3** |
| s3 O Contrapeso | espaço: ~550 ações · plano ao acaso < 1 em 100 | 1,5 h / 8 min | 3 2 1 1 3 | 2 | **sobe** · **feito (07/12, `DESIGN.md` §178): espaço, 148 estados; as duas rodas IGUAIS e a placa num vão a meia altura, só de dentro do elevador parado no meio; plano ao acaso 1 em ~127 mil; andarilho ~4,4 h / 15 min (um por um 2,8 h; quem mapeia ~56 min, o elo mais fraco); 3 2 2 2 3, faixa 3** |
| s4 · C7 | 40 960 estados | horas / 15 min | 2 2 2 2 3 | 3 | **fica** |
| s5 A Lousa de Pedra | 54 · 1 em 54 | 9 min / 3 min | 1 1 1 0 1 | — | **refazer** · **feito (07/12, `DESIGN.md` §173): o ditado numa lousa 4×4 (TRÊS, CINCO, TODOS em três paredes, cada um lido de frente para a dele; as pedras ficam; o X encadeado pelo elo); 1 em ~3 × 10¹⁰; quem não lê ~7,6 h só na 1ª palavra / 12 min; quem entendeu tudo e não planeja ~1,6 min (o elo mais fraco); 3 2 2 1 3, faixa 3** |
| s6 As Gangorras | 144 · 1 em 144 | 25 min / 8 min | 2 1 2 0 1 | — | **sobe** · **feito (07/12, `DESIGN.md` §174): acender para gastar (oito gangorras, três com pedra; a porta só com DIZER, sem número; o julgamento na placa); 2048 · 1 em 2048 (com os nove braseiros 1 em 115 488); ~10 h / 12 min, o testador ideal ~7 h; quem acertou as calhas e não sabe a ordem ~5 min (o elo mais fraco); 3 2 2 1 3, faixa 3** |
| s7 A Balança Acesa | 40 · 1 em 40 | 7 min / 6 min | 1 0 1 0 0 | — | **refazer** · **feito (06/12, §18): 4374 · 1 em 4374, 14,5 h / 15 min, 3 2 2 1 3, faixa 3** |
| s8 As Pontes Levadiças | 8 conjuntos de cordas · 1 em 8 | 6 min / 6 min | 2 1 2 2 0 | — | **refazer** · **feito (06/12, §19): 1728 · 1 em 1728, 3 h / 15 min, 3 2 2 2 3, faixa 3** |
| s9 O elevador | 4 · 1 em 4 | 30 s / 1 min | 1 1 2 1 0 | — | **refazer** (passagem sem puzzle, ou puzzle pela lei) · **feito (07/12, `DESIGN.md` §179): passagem pela manivela; o caminho sem ela (1 em 3) fica sem recompensa e abaixo da régua, à espera do Pedro** |
| s10 O Arquivo Alto | 64 · 1 em 64 | 12 min / 6 min | 1 0 1 1 0 | — | **refazer** · **feito (06/12, §17): 8192 · 1 em 8192, 11 h / 20 min, 3 2 2 2 3, faixa 3** |
| s11 · C8 | ~1 h ao acaso | 1 h / 15 min | 2 2 2 3 3 | 4 | **fica** |
| s12 A Lacuna | 420 escritas · 1 em 420 | 1,5 h / 8 min | 2 1 2 0 2 | — | **sobe** · **feito (07/12, `DESIGN.md` §177): dois nomes repetidos (UM pequeno e grande, CINCO e CINCO), três casas, a Casa cumpre a ordem inteira casa por casa (a pedra pega não responde mais) ou nada; 21 952 · 1 em 21 952; ~97 h / 15 min, quem não lê ~6,4 h; o elo mais fraco, quem copia as palavras que vê e acende de graça, ~22 min; 3 2 2 1 3, faixa 3** |
| s13 A Lousa de Giz | 150 · 1 em 150 | 40 min / 10 min | 2 2 2 1 2 | — | **sobe** · **feito (07/12, `DESIGN.md` §175): sem «ACENDER DOIS», a 2ª roda (um GRANDE na placa 1, o cesto Q no ar em cima do canto 2) e a pedra que cai no que está embaixo dela; 2208 · 1 em 2208; ~12,7 h / 14 min, quem não lê o modelo ~1,6 h; o elo mais fraco, quem entendeu as rodas e não faz a conta, ~6,5 min; 3 2 2 1 3, faixa 3** |
| s14 O Móbile | 192 · 1 em 192 | 35 min / 8 min | 2 1 2 0 2 | — | **sobe** · **feito (07/12, `DESIGN.md` §176): um 2º funil, pendurado no Q (cinco pequenos, a ordem numa laje da trave): COLOCAR dele tira do Q e põe no R; o dado vai no P; uma pedra de baixo sai e a outra fica; 2304 · 1 em 2304; ~11,8 h / 15 min; quem não vê que o funil pende do Q não acha resposta (paridade); o elo mais fraco, quem faz só a viga de baixo, ~5 min; 3 2 2 2 3, faixa 3** |
| s15 A Balança que Fala | 12 · 1 em 12 | 3 min / 8 min | 2 0 1 1 0 | — | **refazer** · **feito (06/12, §16): 3456 · 1 em 3456, 31 h / 20 min, 3 2 2 2 3, faixa 3** |
| s16 O Fio Pesado | 1760 · 1 em 1760 | 3 h / 15 min | 3 2 3 1 3 | 4 | **fica** |
| s17 O Ensaio | 12 · 1 em 12 | 3 min / 10 min | 1 0 1 0 0 | — | **refazer** · **feito (06/12, §15): 6750 · 1 em 6750, 58 h / 35 min, 3 3 2 2 3, faixa 4** |
| s18 (antiga) | 20 · 1 em 20 | 4 min / 10 min | 1 0 1 1 0 | — | **refazer** (a nova: seção 12, faixa 4) |

**Ficam:** C7, C8 e a s16 (só tirando as ajudas da seção 7). **Todo o resto sobe ou é refeito**: 15 das 18 salas não cumprem a L1 (o espaço é
pequeno) e as de balança dependiam do lado que pende.

### 11.2 As propostas, por prioridade (com o trabalho)
O trabalho em sessões de agente (enigmista + motor; arte; texto). **O motor comum primeiro: as leis L2 e L3** (o contrato `reset()`, `ctx.recusa()`,
a mensagem, tirar as ajudas da seção 7): 2 sessões, e vale para os dois capítulos.

1. **s18, refazer** (seção 12). Motor (a viga da PENA com dois pratos sobre a balança grande, o cesto em V, o braço, o julgamento no escuro): 3
   sessões; arte do salão: 2; texto: meia.
2. **s17, refazer: o ensaio das amarrações.** **[Feito em 06/12, de outro jeito: seção 15. Ficou o V e o braço (o ensaio do que a s18 cobra); no lugar da viga dupla, que faria a s17 ser a s18 menor, a Casa pesa DUAS VEZES na mesma balança.]** A sala ensina o que a s18 cobra, sem ser fácil: quatro cestos (dois em V, um em cada braço) e a viga
   da PENA com dois pratos, só confirmadas, o CRIME à vista; a porta só com o estado final. Ideia (I = 2): queimar o cesto do braço TIRA; o V cai do
   outro lado; as duas vigas assentam juntas. N = 9 × 4 × 3 = 108 já não basta: entram as duas pedras à vista nos braços da viga (N = 432) e o
   julgamento duplo (o CRIME e uma segunda viga): **a provar, alvo N ≥ 1000**. 2 sessões; arte: 1.
3. **s15, refazer: a balança que fala, com a viga dupla.** **[Feito em 06/12, de outro jeito: seção 16. A «confirmada no fundo de um cesto» já era da s17; no lugar dela, a informação que falta está na ALTURA das coisas penduradas (a roda), e a 2ª condição virou a amarra da corda: o leve recolhido só cai depois do par, no outro prato.]** Fica a ideia (o cesto vazio, a ignição que não pesa); entra uma 2ª condição (a viga da PENA
   com dois pratos, ou dois CRIMES) para que a resposta única exista num espaço grande; uma confirmada no fundo de um cesto (só se lê depois que ele
   cai, e o reset o pendura de novo: ler custa uma tentativa). Alvo N ≥ 1000. 1,5 sessão; arte: 1.
4. **s10, refazer: as frases que pesam.** **[Feito em 06/12: seção 17. Ficou a ideia (as tábuas de boato nos pratos, a queima que tira o peso e a frase da conta, a lisa do CRIME); no lugar das duas vigas (a s18), a 2ª condição é a própria lei, contada nas tábuas de pé, e as frases falam do próprio fogo.]** As frases de boato são tábuas de madeira em pé nos pratos; queimar uma tira a frase da conta da lei E o
   peso dela do prato; a lisa do CRIME (o giz lê); duas vigas. N = subconjuntos de 6 a 8 tábuas × o prato do dado (~500 a 1500). **A provar.** 2 a 3
   sessões; arte: 1.
5. **s7, refazer: a regra dos braseiros pendurados, sem contagem e com dois pratos por lado** (os braseiros caem em quatro pratos de duas vigas
   que assentam juntas; a porta não diz quantos). Alvo N ≥ 1000. 1,5 sessão. **[Feito em 06/12, de outro jeito: seção 18. Ficaram os braseiros
   pendurados, a lei e a porta sem contagem; no lugar das duas vigas (a s18), o Fogo derruba de dois jeitos (aceso nas brasas, apagado pela corda) e a
   lei conta o que ARDE enquanto a balança pesa o que CAIU: dois conjuntos. Os dois pratos por lado serviam às vigas e saíram.]**
6. **s8, refazer: as pontes com as cordas encadeadas.** Hoje 8 conjuntos de cordas; com pedras que pendem de pedras (queimar a de cima derruba as
   duas, a de baixo só a de baixo: a lição da Balança do cap. 1) e cinco cordas por ponte, os conjuntos passam de 1000, e a volta à entrada continua.
   2 sessões; arte: 1. **[Feito em 06/12: seção 19. Ficaram as cadeias, as cinco cordas por ponte e a volta; só as cadeias davam uma conta por ponte
   («qual corte deixa IGUAL?»), à vista e óbvia. A ideia veio do contrapeso guardado numa caixa no alto (a ponte só sobe passando do ponto, e se
   acerta pelo contrapeso que aparece) e do julgamento na placa: «IGUAL TODOS», não «em cima».]**
7. **s1 e s2, refazer como as duas introduções do Peso** (alvo p1 ≤ 1/100, a provar). s1: o corredor mostra a placa; a sala tem três grades e quatro
   placas, as correntes cruzadas e os postigos, e a última grade só se abre de um lugar que só se alcança pelo caminho certo (plano ao acaso abaixo
   de 1 em 100). **[s1 feita em 07/12: seção 20. Ficaram o corredor, as três grades, as quatro placas, os postigos e a última grade aberta só com proveito
   de um lugar (a galeria) que só se alcança pelo caminho certo. Provado que, com um dado só e as grades comuns, a sala não tem dificuldade (o espaço é
   de ~30 estados, sem armadilha nenhuma com as placas todas necessárias): entrou a ideia de que a grade também pesa (o par das soleiras cruzadas).]** **[s2 feita em 07/12, `DESIGN.md` §172: como pedido (a balança grande é o chão; nivelada é ponte); o pilar do meio, que não mexe, é de onde se troca o dado; grades do fosso ao teto e o curso de 1,5 m para o alcance real do dado não abrir atalho. O item 7 está feito.]** s2: a 1ª metade, solta, ensina a balança (é a própria mecânica, sem julgar); com um dado só, uma colocação nunca chega a 1 em 100 (são
   no máximo doze pratos), então a 2ª metade vira **uma sala de espaço com balanças**: os pratos grandes são o chão de passagem (a balança no meio é
   a ponte nivelada), o dado nivela uma, o jogador passa, e é preciso escolher a ordem de pôr e recolher para chegar à porta (plano ao acaso abaixo
   de 1 em 100, como se mede na s3). 1 sessão cada.
8. **s5, refazer**: três lousas viram uma, maior (4 × 4), sem «ACENDER N», sem cópia; as barras encadeadas. 1 sessão. **[Feito em 07/12, `DESIGN.md` §173: como pedido, e o que faltava para ser difícil veio do lugar: o ditado de três palavras na mesma lousa (as pedras caídas ficam: planeja-se de trás para a frente) e cada quadro numa parede, lido de frente para ela. As barras encadeadas são um X: o elo solta só a de baixo.]**
9. **s6, s13 e s14, subir o espaço** (cada uma 1 sessão): s6 com duas gangorras a mais e duas ignições sem número na porta (de 144 para ~2300) **[s6 feita em 07/12, `DESIGN.md` §174: as duas ignições sem número, julgadas na placa; com FAZER a ordem dos fogos não decidia nada (todo par de pontos vizinhos é linha), e a porta passou a DIZER, que tem a coluna sem linha: o 1º fogo é para GASTAR uma calha. Três gangorras a mais, não duas: a 3ª pedra fecha a corrida de dois fogos entrando juntos no centro]**; s13
   sem «ACENDER DOIS» e com uma 2ª roda (de 150 para ~1200) **[s13 feita em 07/12, `DESIGN.md` §175: como pedido. A 2ª roda deu a ideia: um GRANDE em cima do ponto 1, que já parece certo, e tem de SAIR para o dado ter onde ficar; o contrapeso dele é um cesto no ar embaixo da pedra de um canto, que por isso se queima. O curso da 1ª roda ficou curto (embaixo do cesto não cabe o dado), senão a 1ª roda parada no meio dava outra resposta]**; s14 com o número do funil livre (0 a 5) e um 2º funil no Q (de 192 para ~2300) **[s14 feita em 07/12, `DESIGN.md` §176: o 2º funil é o de número livre (cinco pequenos) e fica PENDURADO no Q (um poste preso na borda do prato), vertendo no R: o que pende do prato já pesa, e COLOCAR dele muda peso de lugar (as duas vigas sentem). Despejar no Q, de um funil de fora, só somava uma incógnita e a resposta única ficava no extremo «tudo para o R». O do pedestal ficou com três; a 5ª corda (a pedra de baixo do Q) leva o espaço a 2304. A ordem dele numa laje presa na frente da trave, logo atrás dele]**.
10. **s12, subir**: dois nomes repetidos (só se ergue depois de mudar o mundo para o nome ter um sentido só) e uma 2ª casa no PEGAR (de 420 para
    ~3000 escritas). 1 sessão. **[Feito em 07/12, `DESIGN.md` §177: como pedido; o mundo que muda é o da própria frase (a pedra que a Casa já pegou
    não responde mais), e o 2º nome repetido é o que nada separa (os dois CINCO ficam). A 3ª casa deu 2744 escritas. Com a leitura casa por casa à
    vista, acender de graça e guardar o que subiu achava a ordem em ~2 min: a Casa passou a cumprir a ordem INTEIRA ou nada (a L2 das salas de ordem)]**
11. **s3, subir**: a placa da porta do lado de baixo, alcançável só de dentro do elevador DESCENDO (o dado tem de ir junto e voltar a pesar): o
    andarilho passa de 5 × o pensar. 1 sessão. **[Feito em 07/12, `DESIGN.md` §178, de outro jeito: ao pé da letra não fecha (com um pequeno só no elevador, quem está nele
    embaixo nunca tem o dado na mão: recolhido, ele já sobe; provado no verificador). Com DOIS pequenos (a roda B IGUAL, como a A) o elevador para
    onde o dado sai dele, mesmo andando; a placa ficou num vão a meia altura do poço, e é parando o elevador ali (recolher no meio da subida ou da
    descida) que se chega a ela. A porta fica aberta e sobe-se com o dado na laje B.]**
12. **s9**: a gaiola sobe pela manivela (passagem sem puzzle obrigatório); o puzzle da gaiola vira segredo, pela lei. Meia sessão. **[Feito em 07/12, `DESIGN.md` §179: a passagem pela manivela (de fora chama, de dentro leva; provado de todo estado). O caminho sem a manivela ficou, com a solução única (k2), mas sem recompensa (não há folha nem gema livre) e abaixo da L1 dos segredos (1 em 3): a decisão é do Pedro; uma proposta para ele virar segredo de verdade no §179]**

### 11.3 Capítulo 1 (publicado): o que subir, por prioridade
| prioridade | sala | hoje | o que subir |
|---|---|---|---|
| 1 | **todas** | o frio depois do erro; a citação da Ponte de Frases; «Leve demais» | as leis L2 e L3 (o motor comum): sai o frio e a citação, entra o reset com a mensagem |
| 2 | O Tribunal (24) | 120 ordens (1 em 120); trabalhoso, não difícil | seis braseiros (720 ordens) e um apelido que só se resolve noutro lugar (a vista do altar, ou a Memória): alvo 1 em 1000 e uma ideia. **Feito com `?duro=1`, de outro jeito** (seção 14: o veredito e o eco da lei, 1 em 15 360) |
| 2 | A Memória da Casa (23) | 24 ordens | cinco braseiros (120) e a confirmada escondida numa sala anterior (a Antecâmara mostra outra coisa no escuro): alvo 1 em 1000 com a escolha do que acender. **Feito com `?duro=1`, de outro jeito** (seção 14: a memória do último fogo, 1 em 5040) |
| 3 | A Lei Pequena (18) | 24 ordens | cinco braseiros e a lei sobre quatro boatos |
| 3 | A Sombra (16) | 31 conjuntos, testáveis de graça | o desenho de um não-número também julga (reset), e dois furos móveis na tela (a posição): alvo 1 em 1000 |
| 3 | O Fogo que Corre (20) | ~72 (par × hora) | três ignições e uma canaleta escolhida pelo jogador |
| 3 | O Escuro (17) | ~340 números | quatro lousas (~2400) |
| 4 | O Claustro do Vento (21) | ordem 120 × o estandarte × o vento (~1 em 600) | perto; um sexto braseiro passa. **Feito com `?duro=1`** (seção 14) |
| 4 | A Lousa, o Fio, a Casa Escreve, a Chama Curta, a Confirma, o Pano, a Balança, a Ponte de Madeira | de 24 a 126 | um a um, quando o Pedro quiser: cada uma pede espaço maior (uma lousa maior, mais braseiros, ordem em vez de conjunto) |
| fica | A Ponte de Frases (14) | 1296 (1 em 1296) | fica, sem a citação (vira faixa 3) |
| fica | O Poço e o Vestíbulo | introdução do Fogo e da leitura | ficam (são as duas introduções) |

## 12. A s18 nova: A Balança Grande (faixa 4)

> **NO JOGO (06/12, 4ª rodada; `DESIGN.md` §160; `rooms/c2balancagrande.ts`).** O texto abaixo é a 3ª rodada (a proposta aprovada). Na sala, a ideia
> é a mesma; mudaram as frases e os pesos para fechar o elo fraco de §12.5 (pular a lisa deixava 12 tentativas): **a lisa diz a verdade** (as
> mesmas palavras; o CRIME pesa 8) e os três boatos da parede formam um triângulo, então sem esfregar a lei dá **contradição**. A seção 12.9 tem a
> versão do jogo; o verificador (`tools/verify_c2_balanca_grande.mjs`) agora lê a sala.

> **PROPOSTA, aguarda o Pedro.** `node tools/verify_c2_balanca_grande.mjs`: OK. Mantém o altar do Eco depois, a linha 2 «PENA IGUAL CRIME BOATO» no
> altar, a frase lisa que só o giz lê (no cesto do CRIME), a vista pela grade da s17 e do Mirante, e a planta (o salão, a entrada a -12 na parede
> oeste, a descida de 4 m, a escada de serviço).

### 12.1 A sala
Entra-se num patamar 4 m acima do chão e desce-se. **A Balança Grande**: num braço, o prato do **CRIME** (C); no outro, pendurada, a **viga da
PENA** com dois pratos, **A** e **B** (o Móbile da s14, em grande). A Casa só aceita quando **tudo assenta**: A igual a B, e A com B igual ao CRIME.
O dado de Peso descansando num dos três pratos é o pedido de julgamento.
- **O CRIME:** um cesto grande, fechado, no prato C, com a **lisa**.
- **Cinco cestos fechados** com o nome talhado, presos de dois jeitos, à vista (de baixo com atenção, claros do patamar e da grade da s17):
  - **em V** (duas cordas, cada uma para um gancho em cima de um prato; queimada uma perna, o cesto balança e assenta no prato da outra; as duas,
    cai no chão): **UM** entre A e B, **DOIS** entre A e C, **TRÊS** e **QUATRO** entre B e C;
  - **CINCO no braço do prato C** (já pesa no CRIME; queimado, cai fora).
- **Duas pedras à vista** nos braços da viga da PENA: um GRANDE no braço de A, um PEQUENO no de B (já pesam; queimadas, caem fora).
- **A porta:** «PENA IGUAL CRIME CONFIRMADO» e «IGUAL TODOS CONFIRMADO» (a do Móbile): o estado final, nada de quantos.

### 12.2 O que se lê (espalhado)
- **A lisa**, esfregada: «CRIME IGUAL QUATRO GRANDE **BOATO**».
- **Os boatos, gastos, nos próprios cestos:** no DOIS, um embaixo do outro, «DOIS IGUAL CINCO PEQUENO BOATO» e «DOIS IGUAL QUATRO E PEQUENO BOATO»;
  no QUATRO, «QUATRO IGUAL TRÊS PEQUENO BOATO».
- **As confirmadas, com moldura, uma em cada coluna da armação:** «DOIS E QUATRO IGUAL CRIME» · «UM E CINCO IGUAL DOIS» · «TRÊS E CINCO IGUAL
  QUATRO» · «UM IGUAL CINCO E PEQUENO» (todas CONFIRMADO).
- **A lei, em cima do altar** (a do Tribunal, no mesmo lugar: o ritual de novo): «DOIS BOATO IGUAL VERDADE CONFIRMADO».
- Palavras já lidas: CRIME, PENA, IGUAL, E, UM a CINCO, GRANDE, PEQUENO, BOATO, CONFIRMADO, VERDADE, TODOS.

### 12.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. **Esfregar o giz na lisa do CRIME:** «CRIME IGUAL QUATRO GRANDE BOATO» (o peso do crime é um boato; a lei conta quatro boatos).
2. **Deduzir os pesos:** UM 3, DOIS 5, TRÊS 2, QUATRO 4, CINCO 2, o CRIME 9 (a lisa mentia).
3. **Montar:** queimar a perna de B do **UM** (vai para A); a perna de A do **DOIS** (vai para C); a perna de C do **TRÊS** e a do **QUATRO** (vão
   para B); a corda do **CINCO** (sai do CRIME). As duas pedras ficam.
4. **O dado de Peso no prato A:** A = 2 + 3 + 2 (o dado, o UM, o GRANDE do braço) = 7; B = 2 + 4 + 1 (TRÊS, QUATRO, o PEQUENO) = 7; C = 9 + 5 = 14.
   Tudo assenta e a pedra do altar racha (o ritual do Tribunal: empurrar, o dado no nicho, a cena do Eco, a linha 2 a giz).

### 12.4 Como se deduz
1. **A lisa é boato**, e entra na lei com os outros três.
2. **O triângulo:** com «DOIS E QUATRO IGUAL CRIME», a lisa (8), «DOIS IGUAL CINCO PEQUENO» (5) e «QUATRO IGUAL TRÊS PEQUENO» (3) se amarram (5 + 3
   = 8): quaisquer dois tornam o terceiro verdadeiro. Como são exatamente dois verdadeiros, o par não cabe no triângulo: **«DOIS IGUAL QUATRO E
   PEQUENO» é verdade**, e um só do triângulo.
3. **A 1ª paridade:** se fosse a lisa, DOIS + QUATRO = 8 com DOIS = QUATRO + 1: 2 × QUATRO + 1 = 8, impossível.
4. **A 2ª paridade:** se fosse «QUATRO IGUAL TRÊS PEQUENO», DOIS = 4; «UM E CINCO IGUAL DOIS» e «UM IGUAL CINCO E PEQUENO» dão 2 × CINCO + 1 = 4,
   impossível.
5. **Então DOIS = 5**: QUATRO 4, CRIME 9, CINCO 2, UM 3, TRÊS 2 («TRÊS E CINCO IGUAL QUATRO»).
6. **A montagem:** antes do fogo, C pesa 11 (o 9 e o CINCO), A 2 e B 1 (as pedras). Precisa-se A = B e A + B = C, com o dado (2) num dos três. Das
   1944 tentativas, uma só assenta.

### 12.5 Pela régua
- **Tipo:** fim de capítulo. **I = 3:** a frase do CRIME é boato; queimar não é pôr no prato de baixo (o braço tira, o V vai para o outro lado);
  duas condições ao mesmo tempo (a viga da PENA); a porta não diz quantos. **O = 3:** nem o papel nem a soma bastam; as peças não se usam como
  parecem (o DOIS, sobre o CRIME, vai PARA o crime; o CINCO, no crime, sai). **M = 2**, **Inf = 2.** **F = 3.** **Nota 13 → faixa 4.**
- **L1 (medida):** N = 1944, **p1 = 1 em 1944** (dez chutes: 0,5 %). c ≈ 50 s (a montagem inteira, refeita a cada reset). **T acaso ~13,5 h; T
  ideal ~4,8 h** (o testador sobre-humano, que ordena as 1944 pelas hipóteses de peso, precisa de ~349 tentativas); **T pensar ~35 min**: o ideal
  custa 8 vezes o pensar, o acaso 23.
- **Quem pensa pela metade:** quem esquece a viga da PENA (só fecha A + B = CRIME) tem 83 tentativas para chutar (~35 min); quem não esfrega a lisa
  e faz todo o resto, 12 (~6 min): **o elo mais fraco** (registrado; é um chute de quem já fez quase toda a dedução, o que o §91 aceita).
- **L2:** o julgamento é **no escuro**: a luz apaga quando o dado descansa; certo, ela volta com tudo assentado e o altar racha; errado, ela volta
  com a sala no começo e a mensagem do reset. Nada pende, nada acende, nada conta.
- **L3:** o gesto é o dado no prato (A, B ou C); voltam as cordas, os cestos, as pedras e o dado; a lisa esfregada continua lida.

### 12.6 Por que a viga dupla (a medida que decidiu)
Com UMA soma só (só PENA contra CRIME), um espaço grande quase nunca tem resposta única, e quando tem é no extremo («tudo para o lado da PENA»), que
qualquer um chuta primeiro (medido: cinco cestos em V com duas pedras, 1944 tentativas: só 0,03 % a 1,4 % dos pesos dão resposta única, todas no
extremo). Com duas condições (A = B e A + B = C), 8 % a 10 % dos pesos dão resposta única, e as respostas ficam espalhadas pelo meio do espaço. É a
lição do Móbile (s14) cobrada no fim, junto com a dos cestos (s15, s17) e a do giz que lê (s10).

### 12.7 As armadilhas (todas no verificador)
A lisa como confirmada: 11 tentativas igualmente garantidas (a leitura não decide); sem esfregar: nenhuma garantida; «boato é mentira/verdade»:
nenhuma; o número como peso: 9 assentariam, nenhuma é a resposta; o número como nome: nenhuma garantida; ignorar os braços: a conta manda outra
coisa; ignorar a viga: 83 sem como escolher; as duas cordas das s15 e s17: nenhuma com duas assenta (a resposta pede cinco); o V ao contrário: a
1ª queima mostra para onde ele balança (antes de qualquer julgamento: é a física, não dica).

### 12.8 Para os outros
- **[motor]** a viga da PENA pendurada no braço da balança grande (a de `pesoMovel.ts`, grande); o cesto em V; o braço que solta; o julgamento no
  escuro e o reset (seção 6); os pesos dos cestos de 2 a 5 (dentro, pedras).
- **[cenógrafo]** a amarração legível de cima e, com atenção, de baixo; as forcas dos braços do mesmo ferro dos pratos; os ganchos dos V à vista; os
  boatos gastos nos cestos (o DOIS com dois); as quatro colunas; a lei em cima do altar; tirar o pano da grade da s17 (§157.5).
- **[narrador]** as frases (a forma final, o «CRIME ... BOATO» da lisa: minha leitura é que prepara o altar sem adiantá-lo); a mensagem do reset
  (seção 6.3), nos três idiomas; nada de pensamento no puzzle.

### 12.9 A 4ª rodada, no jogo (06/12)
- **Frases:** confirmadas «CRIME IGUAL UM E GRANDE», «DOIS IGUAL QUATRO», «UM IGUAL DOIS E TRÊS», «TRÊS E CINCO IGUAL CRIME» (nas tábuas dos quatro
  pilares); boatos «UM IGUAL TRÊS PEQUENO», «DOIS IGUAL PEQUENO», «CINCO E CRIME IGUAL QUATRO GRANDE» (gastos, na parede da direita); a lisa «CRIME
  IGUAL QUATRO GRANDE BOATO»; a lei «DOIS BOATO IGUAL VERDADE CONFIRMADO». Pesos: UM 6, DOIS 1, TRÊS 5, QUATRO 1, CINCO 3, CRIME 8.
- **A dedução:** das confirmadas sobram o CRIME e o DOIS; os boatos da parede dizem «CRIME 5», «DOIS 1» e «CRIME = 6 − DOIS»: quaisquer dois
  arrastam o terceiro. A lei (dois) não cabe neles: a lisa é verdade (CRIME 8) e só um da parede; «CRIME 5» contradiz a lisa, «CRIME = 6 − DOIS» dá
  DOIS negativo; fica «DOIS 1». A unicidade vale para pesos inteiros ≥ 0 de qualquer tamanho (o verificador resolve sem teto).
- **A solução:** esfregar a lisa; UM para A, DOIS para o CRIME, TRÊS para B, QUATRO para o CRIME, queimar o CINCO e o GRANDE (o PEQUENO fica); o
  dado no prato do CRIME: A 6, B 6, CRIME 12.
- **L1:** N = 1944, p1 = 1 em 1944; o testador ideal ~846 tentativas (~11,8 h a ~50 s), ao acaso ~13,5 h, contra ~35 min de pensar (20 vezes, mais
  de 3 h). **Quem pensa pela metade:** sem esfregar a lisa, contradição (nada para chutar); quem deduz que falta um boato verdadeiro e não acha a
  lisa, 149 tentativas, a certa por volta da 87ª (~1,2 h); quem esquece a viga da PENA, 107 (~45 min): o elo mais fraco agora, e só para quem fez
  toda a dedução dos pesos; quem ignora a lei, ~2,6 h. Os 42 chutes «de padrão» (todo V pela mesma regra) não contêm a resposta.
- **I = 3** (a frase do CRIME é o boato que falta, e verdadeiro; queimar não é pôr no prato de baixo; duas condições ao mesmo tempo; a porta não diz
  quantos), **O = 3**, **M = 2**, **Inf = 2** (a lisa atrás do giz; as frases em três lugares), **F = 3**: nota 13, faixa 4.

## 13. O que o Pedro decide
1. As três leis (L1 com os números, L2, L3) e a curva.
2. O motor comum (L2 e L3) primeiro, nos dois capítulos.
3. A lista do capítulo 2 (11.2) e a do capítulo 1 (11.3).
4. A s18 nova (seção 12).
5. Se as ajudas de execução (a mira, o fantasma, «Longe demais») ficam (o enigmista recomenda que fiquem).

## 14. O fim do capítulo 1 duro (06/12, com `?duro=1`; `DESIGN.md` §163)

> Pedido do Pedro: «deixar bem difícil mesmo as duas ou três últimas salas» do capítulo 1. As três ficam atrás da chave `DURO`; sem ela, o capítulo 1
> publicado não muda. Dados: `src/scene/rooms/duro_cap1.json`. As soluções: `PUZZLES.md`, salas 21, 23 e 24, «com ?duro=1».
> As propostas da seção 11.3 para a Memória e o Tribunal (cinco e seis braseiros, a confirmada numa sala anterior, o apelido resolvido noutro lugar)
> deram lugar a ideias mais fortes, uma por sala, que crescem uma da outra; a do Claustro é a da tabela (um braseiro a mais), com uma ideia nova.

### 14.1 As fichas
```
- O Claustro do Vento (21) · sala (a 1ª das três) · node tools/verify_duro_claustro.mjs
- A ideia (I = 2): a hipótese que cai: «queimo o boato mentiroso». Dois boatos são provados pelas confirmadas e dois se negam: já são três verdades; a lei
  (dois) pede tirar UMA verdade, a do par que deixa uma ordem só. O PEQUENO é um braseiro sem número (não o apelido do CINCO).
- Obviedade (O = 2): (a) papel: não (é preciso testar cada queima); (b) toda peça como parece: não (o PEQUENO); (c) regra escrita: em parte («UM BOATO»);
  (d) «qual combinação?»: em parte.
- Interação (M = 2): o vento decide o que queima, a queima muda o que a lei conta · Informação (Inf = 1): galerias, gaiolas, fonte, porta.
- A sorte (L1): N = 720 × 32 = 23 040, p1 = 1 em 23 040, c = 55 s; T acaso ~176 h; T ideal (lendo a porta: um estandarte sozinho) ~27 h;
  quem pensa pela metade: achou o par e os provados e não testou os dois lados do par: 10 tentativas (~6 na média), o elo mais fraco.
- L2: só sim/não (sem «a Casa pendurou tudo de novo»); L3: a 6ª ignição; voltam os estandartes, os fogaréus e os braseiros.
- T pensar: 25 min · Nota 10 → faixa 3
```
```
- A Memória da Casa (23) · fim de capítulo · node tools/verify_duro_memoria.mjs
- A ideia (I = 3): a hipótese que cai: «o quadro vazio mostra UMA frase» (a Antecâmara ensinou). Aqui ele mostra, no escuro, a memória do ÚLTIMO
  braseiro aceso (uma por braseiro, com a marca dela); vazio se nada está aceso. As memórias com BOATO contam na lei. GRANDE e PEQUENO sem número.
- Obviedade (O = 3): é preciso descobrir o que o quadro É; nem o papel (as memórias não estão à vista) nem a soma bastam.
- Interação (M = 2): a ordem em que se acende muda o que o quadro diz · Informação (Inf = 3): muda com o estado; ler as sete custa uma recusa.
- A sorte (L1): N = 5040, p1 = 1 em 5040, c = 45 s; T acaso = T ideal (nada ordena as ordens sem ler) ~31 h;
  quem pensa pela metade: pulou a 7ª memória: 9 a 70 ordens (mais caro que a recusa que a lê); só o que está à vista: 2520; a lei só nos boatos à vista:
  contradição; o quadro como frase fixa: não decide.
- L2: só sim/não; L3: a 7ª ignição; voltam os braseiros e a memória do quadro.
- T pensar: 30 min · Nota 14 → faixa 4
```
```
- O Tribunal (24) · fim de capítulo (o último) · node tools/verify_duro_tribunal.mjs
- A ideia (I = 3): duas hipóteses caem: «a lei conta só os boatos dos braseiros» (o eco da lei é um boato verdadeiro e é um dos dois) e «a Casa só quer
  a ordem» (ela quer o veredito: as verdades acesas, «ACENDER VERDADE»). E uma confirmada só no escuro da recusa, num quadro vazio.
- Obviedade (O = 3): (a) não; (b) não (o eco parece repetir a lei e não contar); (c) não (a lei não diz que se conta); (d) não.
- Interação (M = 2): o veredito e a ordem julgados juntos; a recusa que lê o quadro · Informação (Inf = 2): o quadro só no escuro.
- A sorte (L1): N = 120 × 128 = 15 360, p1 = 1 em 15 360, c = 55 s; T acaso ~117 h; T ideal (lendo a porta e a lei: duas frases acesas) ~19 h;
  quem pensa pela metade: não conta o eco: nunca é aceito (preso até rever a ideia); acha a ordem e não entende o veredito: 21 vereditos (~10 min);
  nunca olha o quadro: 3 ordens (mas a 1ª recusa é o escuro dele).
- L2: só sim/não; L3: a 5ª ignição; voltam as frases acesas e os braseiros (o altar só racha no certo).
- T pensar: 45 min · Nota 13 → faixa 4
```

### 14.2 A curva das três
Cada uma derruba uma hipótese que a anterior deixou: o Claustro ensina que a lei se conserta tirando uma verdade (e que uma qualidade pode ser o nome de
um braseiro sem número); a Memória, que o quadro do escuro muda com o que se fez e que a lei conta também o que só o escuro mostra; o Tribunal, que a lei
conta até o boato sobre ela mesma, que a Casa quer o veredito e não só a ordem, e junta o quadro e o escuro da recusa. O Tribunal é o mais longo de pensar
e o que soma tudo; pela nota, a Memória e o Tribunal ficam na faixa 4.

## 15. A s17 nova: O Ensaio (faixa 4; 06/12; `DESIGN.md` §165; `node tools/verify_c2_ensaio.mjs`)

> Pedido do Pedro (06/12, a lista aprovada da seção 11.2, item 2): refazer a s17 pela régua, como penúltima do capítulo (os limiares de fim de
> capítulo: 1 em 1000, 8 vezes o pensar e mais de 3 h), com uma ideia nova e sem repetir o tipo de outra sala. A proposta da seção 11.2 (quatro
> cestos e a viga da PENA com dois pratos) fazia a s17 ser a s18 menor, com a mesma ideia (duas condições ao mesmo tempo, em duas vigas). Ficou o
> que a s18 precisa que se ensaie (o cesto em V e o braço); a 2ª condição veio do TEMPO, não de uma 2ª viga: a Casa pesa duas vezes, na mesma
> balança, e as queimas não se desfazem entre as pesagens. A ideia da seção 11.2 para a s15 («uma confirmada no fundo de um cesto: ler custa uma
> tentativa») veio para cá; a s15, quando for refeita, precisa de outra.

### 15.1 A ficha
```
- O Ensaio (s17) · fim de capítulo (a penúltima) · node tools/verify_c2_ensaio.mjs
- A ideia (I = 3): caem «o ensaio não conta» (a Casa pesa duas vezes, as duas valem), «pesa-se na ordem da porta» (a resposta pesa primeiro a linha
  de baixo: de cima para baixo não há resposta), «queimar põe no prato de baixo» (o V vai para o OUTRO prato; o que pende do braço já pesa e, queimado,
  sai) e «tudo está nas paredes» (o peso do QUATRO só no fundo dele, quando cai e capota: ler custa uma tentativa). O uso novo: a 1ª pesagem
  escolhida pela 2ª (as queimas não se desfazem).
- Obviedade (O = 3): (a) papel: não (o fundo não está à vista, e a conta pede entender a máquina); (b) toda peça como parece: não (o V, o braço, o
  QUATRO é informação); (c) regra escrita: não (a porta diz dois estados, não a ordem nem o como); (d) «qual combinação?»: não (uma sequência de
  dois estados encaixados).
- Interação (M = 2): as queimas da 1ª pesagem decidem o que a 2ª pode ser; o Fogo põe peso de um lado (o V) ou tira (o braço); o dado muda de prato
  · Informação (Inf = 2): no CRIME, na moldura, na porta e no FUNDO do QUATRO (atrás de um estado: ele caído e capotado).
- A sorte (L1): N = 2 ordens × 5 por V × 3 por coisa de braço = 6750, p1 = 1 em 6750, c = 65 s (as duas pesagens); T acaso ~61 h; T ideal ~58 h
  (o testador que conhece a máquina e não lê acha a certa por volta da 3225ª de 3537 possíveis: as hipóteses de peso a põem entre as últimas);
  quem pensa pela metade: não lê o fundo do QUATRO, ~37 tentativas (~40 min, o elo mais fraco, e só depois de toda a dedução; ler custa uma);
  acha que o ensaio não conta, 246 tentativas (~2,2 h); pesa de cima para baixo, nenhuma resposta (preso até largar a ordem); não sabe que o braço
  pesa, nenhuma tentativa assenta.
- L2: a 1ª pesagem só acende o soquete da linha (o estado da máquina: anotou; não diz se assentou); com as duas, só sim ou não. L3: o gesto é o dado
  de Peso parado num prato (cada pouso é uma pesagem; a Casa julga quando as duas linhas estão anotadas); voltam as pernas, as cordas, os cestos, o
  QUATRO de pé, as anotações e o dado; fica o que se leu.
- T pensar: 35 min · Nota 13 → faixa 4
```

### 15.2 Os números (o verificador)
- **Pesos:** UM 2, DOIS 8, TRÊS 1, QUATRO 9, CRIME 4 (GRANDE 2, PEQUENO 1, o dado 2). Frases: no CRIME «CRIME IGUAL DOIS GRANDE»; na moldura «UM
  IGUAL TRÊS E PEQUENO», «UM E TRÊS IGUAL TRÊS PEQUENO», «DOIS IGUAL CRIME E CRIME»; no fundo do QUATRO «QUATRO IGUAL DOIS E TRÊS» (todas
  CONFIRMADO). Cada uma é necessária (sem qualquer uma, nenhuma tentativa garantida).
- **A resposta:** 1ª pesagem (a linha de baixo, o dado no CRIME): o TRÊS no CRIME e o PEQUENO caído (9 = 9); 2ª (a de cima, o dado na PENA): mais o UM
  na PENA, o DOIS no CRIME e a GRANDE caída (13 = 13). O QUATRO fica pendurado nas duas.
- **Por que é difícil e justo:** cada linha sozinha assenta em 9 estados; só um par encaixa (o 2º carrega as queimas do 1º), e só na ordem de baixo
  para cima. A busca das estruturas (um script do enigmista, fora do repositório) pediu: resposta única, o QUATRO pendurado nas duas pesagens (ler
  custa uma tentativa), muitas pesagens soltas que assentam, pesos distintos, nada «derruba tudo», e o testador ideal o mais longe possível.
- **A geometria (no verificador):** cada V num plano só dele, longe do plano da viga (as pernas não cruzam a viga nem as de outro V, nem encostam
  nas correntes dos pratos); os lugares de cada prato não se sobrepõem; o que pende dos braços cai fora do prato; o QUATRO capotado não encosta em
  nada; o fundo se lê de pé a 1 m (23 px no PC, 12 no celular); toda corda tem um trecho ao alcance do Fogo.

### 15.3 O que isto muda na s18 e na lista
- **A s18** continua com nota 13: o V e o braço deixam de ser novidade lá (a s17 os ensaia), e ficam como ideias dela a lisa que é o boato verdadeiro
  que falta (o triângulo) e as duas condições ao mesmo tempo (a viga da PENA); as duas ainda são suposições que caem (I ≥ 2). É o ensaio
  Memória→Tribunal que o Pedro aprovou (§91), no capítulo 2.
- **A s15** (a próxima da lista): «a confirmada no fundo de um cesto» já é da s17; a refação dela precisa de outra 2ª condição e de outra informação
  escondida. **Feita (06/12): seção 16.**

## 16. A s15 nova: as cordas cruzadas (faixa 3; 06/12; `DESIGN.md` §166; `node tools/verify_c2_cestos.mjs`)

> Pedido do Pedro (06/12, a lista aprovada da seção 11.2, item 3): refazer a s15 pela régua, com outra informação escondida (a do fundo do cesto foi para a
> s17) e uma ideia que não repita a s17, a s18 nem outra sala do capítulo; a gema, o segredo, o Escrivão, a planta e a legenda «Iguais por fora.» ficam.

### 16.1 A ficha
```
- A Balança que Fala (s15, na tela «A Balança dos Cestos») · sala · node tools/verify_c2_cestos.mjs
- A ideia (I = 3): caem «só as frases dizem o peso» (a ALTURA de cada coisa pela regra da roda: o pesado embaixo, o leve recolhido na boca, IGUAL no
  meio; o CINCO não está em frase nenhuma, o TRÊS só a roda diz, e é ele que fecha a conta das frases), «queimar a corda põe aquele cesto no prato» (o
  recolhido não tem corda à vista; só cai depois do par, e o par cai no OUTRO prato) e «as pedras são só contrapeso» (pesam e caem como qualquer coisa).
  O uso novo: a regra da roda (s3, s8, s9, o segredo daqui) como LEITURA, e não como elevador.
- Obviedade (O = 2): (a) papel: não (dois pesos não estão escritos em lugar nenhum); (b) toda peça como parece: não (a pedra é contrapeso e peso; a roda
  é a frase que falta; a corda que não se queima); (c) regra escrita: não (a porta diz só o estado final); (d) «qual combinação?»: no fim, sim, mas
  amarrada pelas cordas.
- Interação (M = 2): a roda (Peso) decide o que o Fogo pode queimar; a queima muda a roda (a outra ponta desce e fica à vista); o dado pesa e escolhe o
  prato · Informação (Inf = 2): na ALTURA das coisas (o estado da máquina, à vista e não escrito), na laje do CRIME e na moldura.
- A sorte (L1): N = 4 × 3 × 3 × 3 × 4 × 4 × 2 = 3456, p1 = 1 em 3456, c = 50 s (até sete cordas e o dado); T acaso ~24 h; T ideal ~31 h (o testador que vê
  as alturas e não lê acha a certa por volta da 2211ª de 2891 possíveis); quem pensa pela metade: não leu «TRÊS E DOIS IGUAL QUATRO GRANDE», ~138
  tentativas (~1 h 55 min, o elo mais fraco); não usa as alturas, ~1863; usa a ordem e não o nível, ~857.
- L2: só sim ou não (a balança só destrava quando aceita). L3: o gesto é o dado de Peso parado num prato; voltam as cordas, cada coisa no lugar que a roda
  dá, a balança travada, o dado na mão; o segredo e o Escrivão ficam.
- T pensar: 20 min · Nota 12 → faixa 3 (no alto: a s16 e as duas do fim vêm acima)
```

### 16.2 Os números (o verificador)
- **A máquina:** seis cordas, da de dentro para a de fora (em cima do CRIME | em cima da PENA): GRANDE | GRANDE (no meio) · DOIS | GRANDE (o DOIS embaixo) ·
  PEQUENO | GRANDE (a GRANDE embaixo) · UM | QUATRO (o QUATRO embaixo) · GRANDE | CINCO (no meio) · TRÊS | GRANDE (no meio). Pesos: UM 2, DOIS 6, TRÊS 2,
  QUATRO 3, CINCO 2, CRIME 12 (GRANDE 2, PEQUENO 1, o dado 2).
- **As frases:** «CRIME IGUAL DOIS E DOIS» (a laje do CRIME); «QUATRO IGUAL PEQUENO E UM», «DOIS E UM IGUAL QUATRO GRANDE», «TRÊS E DOIS IGUAL QUATRO GRANDE»
  (a moldura; todas CONFIRMADO). QUATRO é nome numa frase e quantidade nas outras duas: a lição da s14, cobrada na mesma parede.
- **A resposta:** a GRANDE da 1ª, a da 3ª e a da 6ª, o QUATRO e o CINCO na PENA; o PEQUENO da 3ª (só depois da GRANDE dele) no CRIME; o dado na PENA: 13 a 13.
- **Por que é difícil e justo:** sem as alturas, o UM e o CINCO ficam livres e nada é garantido; sem qualquer frase, também não; com tudo, uma montagem só
  assenta (as cordas iguais pedem uma ponta só; o leve não cai sozinho). O testador, mesmo vendo as alturas, não tem as magnitudes: a certa fica entre as
  últimas. A regra que se lê está no canto da entrada (a laje do segredo embaixo do cesto) e na própria máquina (a corda das duas GRANDE no meio, a da
  GRANDE embaixo do PEQUENO).
- **A geometria (no verificador):** as coisas dentro dos pratos, longe do estribo, do CRIME e do lugar do dado; os arcos aninhados (nenhum tubo cruza um
  arco); as alturas (o pé de quem está embaixo acima do prato que sobe; o recolhido rente à boca, sem corda à vista); o Fogo alcança a corda de baixo de
  até ~2,7 m e a do meio de pé rente ao prato; os nomes, de 1,2 m na frente do prato, com 31 px no PC e 16 no celular.

### 16.3 O que isto muda na lista
- **A escada dos cestos** (s15, s17, s18; `docs/cap2/puzzles.md` §0.3) virou três ideias diferentes na mesma família de balança: a s15 lê a roda e amarra
  as duas pontas da corda; a s17 pesa duas vezes; a s18 assenta duas vigas e acha o boato verdadeiro que falta. O que as três têm em comum é só a balança
  CRIME/PENA e o dado como o último peso.
- **A próxima da lista (11.2):** a s10 (as frases que pesam: as tábuas de madeira que o Fogo queima). Cuidado para ela não usar a roda como leitura (é da
  s15 agora) nem o fundo de um cesto (é da s17).

## 17. A s10 nova: as frases que pesam (faixa 3; 06/12; `DESIGN.md` §167; `node tools/verify_c2_arquivo.mjs`)

> Pedido do Pedro (06/12, a lista aprovada da seção 11.2, item 4): refazer a s10, a 1ª sala com o giz, com uma ideia que não repita a s15 (a roda), a
> s17 (as duas pesagens, o V, o braço, o fundo do cesto) nem a s18 (as duas vigas, a lisa que é o boato verdadeiro); a planta, as ligações, o nome, a
> legenda «Tábuas até o teto.», a história e o segredo da p23 ficam.

### 17.1 A ficha
```
- O Arquivo Alto (s10) · sala · node tools/verify_c2_arquivo.mjs
- A ideia (I = 3): caem «a frase é texto na parede» (os boatos são tábuas de madeira nos pratos: pesam e queimam), «o fogo põe peso» (s7: aqui ele
  tira), «a lei fala do começo» (ela conta as tábuas DE PÉ no julgamento), «as frases não mudam» (as ACENDER falam do próprio fogo: cada queima muda a
  verdade das que ficam) e «o boato verdadeiro fica» (o único que concorda com a lisa tem de queimar: é queimando a verdade que duas mentiras viram
  verdade). O uso novo: o Fogo edita o texto (Baba Is You), e a lisa do CRIME é o giz que LÊ, na 1ª sala do giz.
- Obviedade (O = 2): (a) papel: não sem a lisa, e as regras (a tábua pesa, a queimada sai da conta, ACENDER conta as queimadas) não estão escritas; (b)
  toda peça como parece: não (a tábua que parece leitura é peso e combustível; a verdadeira sai); (c) regra escrita: não (a porta diz só IGUAL, a lei só
  o número); (d) «qual combinação?»: no fim, sim (quais queimar e o prato do dado), mas amarrada pela contagem que muda.
- Interação (M = 2): o Fogo muda o Peso (tira) e muda a lei (tira a frase e muda a verdade das outras); o dado fecha a soma e escolhe o prato
  · Informação (Inf = 2): o peso do CRIME só na lisa (atrás do giz); as frases espalhadas em doze tábuas, em duas bacias e duas filas.
- A sorte (L1): N = 2^12 × 2 = 8192, p1 = 1 em 8192, c = ~29 s (até seis queimas e o dado; a lisa lida fica); T acaso ~33 h; T ideal ~11 h (o testador
  que vê os tamanhos e não lê acha a certa por volta da 1374ª de 4598 candidatas); quem pensa pela metade: não esfrega a lisa, ~112 tentativas (~54
  min, o elo mais fraco, e só depois de toda a dedução); lê a lisa e ignora a lei, ~343 a ~380 (~2,6 h); acha a lei e ignora a balança, ~444 (~3,6 h);
  acha que a queimada conta, que ACENDER não muda ou que as tábuas não pesam: nenhuma resposta (preso até largar a ideia).
- L2: só sim ou não (a balança só destrava quando aceita; nada pende, nada conta, nada acende antes). L3: o gesto é o dado de Peso parado numa bacia
  com nenhuma tábua queimando; voltam as doze tábuas inteiras, a balança travada e o dado na mão; fica a lisa lida, a ala da p23 e a folha.
- T pensar: 20 min · Nota 12 → faixa 3 (no alto, com a s15)
```

### 17.2 Os números (o verificador)
- **A sala:** a bacia da esquerda com o CRIME (4) e seis pequenas; a da direita com duas GRANDES (atrás) e quatro pequenas. As frases (todas BOATO):
  esquerda, na frente «ACENDER DOIS GRANDE» · «CRIME IGUAL QUATRO GRANDE» · «ACENDER UM PEQUENO», atrás «ACENDER TRÊS GRANDE» · «ACENDER DOIS GRANDE» ·
  «CRIME IGUAL TRÊS PEQUENO»; direita, atrás «CRIME IGUAL QUATRO PEQUENO» (GRANDE) · «CRIME IGUAL DADO» (GRANDE) · «ACENDER DOIS PEQUENO», na frente
  «ACENDER DOIS PEQUENO» · «ACENDER TRÊS PEQUENO» · «ACENDER DOIS PEQUENO». A lisa: «CRIME IGUAL DOIS GRANDE CONFIRMADO». A lei: «DOIS BOATO IGUAL VERDADE
  CONFIRMADO».
- **A resposta:** queimar as duas GRANDES e as quatro pequenas da esquerda que não dizem «ACENDER DOIS GRANDE»; o dado na direita: 4 + 1 + 1 = 1 + 1 + 1 +
  1 + 2. As duas «ACENDER DOIS GRANDE» são as verdades de pé.
- **Por que é difícil e justo:** guardar o boato verdadeiro de pé não tem resposta (a paridade da balança fecha cada caso, `PUZZLES.md`); «queimar o que
  mente agora» (o hábito do cap. 1) não tem; «a queimada continua contando», «ACENDER sempre mentira» e «as tábuas não pesam» não têm; «pelo menos duas»
  (135), «o peso queimado» (154), «o número como peso» (43) e «sem a lisa» (223) não decidem; «ACENDER TRÊS GRANDE» nunca vale (só há duas GRANDES); os
  16 chutes de padrão não contêm a resposta. A resposta não está no extremo (a lição de §12.6): a 2ª condição é a contagem das de pé, que o fogo muda.
- **Como se chegou:** com dez tábuas o meio-pensador que só faz assentar achava a resposta em 30 a 65 tentativas (o teto, medido); com doze e o lado do
  CRIME só de pequenas, mais de 900 pesagens assentam; um recozimento das frases, com os pesos fixos, pediu a resposta única com o boato verdadeiro
  queimado e as leituras erradas sem resposta ou sem decidir. O achado da busca: numa resposta única, cada grupo de tábuas iguais (tamanho e prato) se
  divide exatamente pela verdade.
- **A geometria (no verificador):** as tábuas, os degraus e o CRIME dentro das bacias, sem encostar; o dado posicionado assenta atrás da estante; as
  frases (7 cm de símbolo) se leem de pé na frente da bacia (8,2 px no celular na pior, a de trás por cima da da frente), o rótulo CRIME por cima da
  fila de trás; cada tábua queima de 424 a 611 de 1650 lugares, e de pé na frente da bacia dela (a trava da mira só queima a mirada); a lisa se esfrega
  da frente da bacia da esquerda, por cima dela, sem nada na frente.

### 17.3 O que isto muda na lista
- **A família de balança do capítulo** fica com uma ideia por sala: a s10 queima as frases (o texto é a peça), a s15 lê a roda, a s17 pesa duas vezes,
  a s18 assenta duas vigas e acha o boato verdadeiro que falta. A s10 ensina o que a s18 cobra no fim (a lisa do CRIME e a lei), sem a mesma ideia.
- **A próxima da lista (11.2):** a s7 (os braseiros pendurados, sem contagem e com dois pratos por lado). Cuidado para ela não queimar frases (é da
  s10 agora) nem usar a roda como leitura (s15). **Feita (06/12): seção 18.**


## 18. A s7 nova: a queda acesa e a queda apagada (faixa 3; 06/12; `DESIGN.md` §169; `node tools/verify_c2_balanca_acesa.mjs`)

> Pedido do Pedro (06/12, a lista aprovada da seção 11.2, item 5): refazer a s7 pela régua; a proposta («sem contagem e com dois pratos por lado»,
> duas vigas) era ponto de partida, mas a viga dupla é a ideia da s18; a 2ª condição tinha de ser outra, sem repetir a s10 (as frases que pesam e
> queimam), a s15 (a altura pela roda) nem a s17 (duas pesagens, o V, o braço, o fundo). A s7 vem antes do giz: Peso e Fogo só.

### 18.1 A ficha
```
- A Balança Acesa (s7) · sala · node tools/verify_c2_balanca_acesa.mjs
- A ideia (I = 3): caem «o fogo só acende» (na corda à vista, como as pedras da s5, ele derruba sem acender: o braseiro cai APAGADO), «o que cai,
  arde» (a resposta precisa de um peso que não arda), «ACENDER n conta as ignições» (aqui é quantos ardem no julgamento; o CINCO da estrela não é
  o «ACENDER CINCO») e «a porta diz quantos». O uso novo: o jeito de derrubar escolhe o que entra em cada condição.
- Obviedade (O = 2): (a) papel: não (a regra da corda não está escrita; só quem sabe que pela corda ele cai apagado acha conta que feche); (b) toda
  peça como parece: não (o pequeno sem nome da direita, que nenhuma frase cita, é a peça que cai sem arder; o CINCO, um pequeno no meio da esquerda, é o centro de tudo);
  (c) regra escrita: em parte (a lei sim; o que ela conta e o que a balança pesa, não); (d) «qual combinação?»: no fim, sim, amarrada pela estrela.
- Interação (M = 2): o Fogo decide o peso e a verdade, de dois jeitos diferentes; o dado fecha a soma e escolhe a bacia · Informação (Inf = 1): a
  moldura, os nomes nos corpos e os tamanhos, à vista do lugar de leitura.
- A sorte (L1): N = 3^7 × 2 = 4374, p1 = 1 em 4374, c = ~24 s (até seis quedas e o dado); T acaso ~14,5 h; T ideal ~1,8 h (o testador que sabe a
  física e não lê testa as 546 que assentam, sem nada que as ordene); quem pensa pela metade: só derruba acendendo, ou só arrebenta cordas:
  contradição (preso até achar); lê a quantidade como nome: 42 (~9 min); ignora a lei: 546; pula uma frase de quantidade: 10 ou 11 (~2 min, o elo
  mais fraco, e só depois de toda a outra dedução).
- L2: só sim ou não (a balança só destrava quando aceita; nada pende, nada conta, nada acende antes). L3: o gesto é o dado de Peso parado numa bacia,
  nada caindo; voltam os sete pendurados e apagados nas cordas refeitas, a balança travada e o dado na mão; fica o segredo da p21.
- T pensar: 15 min · Nota 11 → faixa 3
```

### 18.2 Os números (o verificador)
- **A sala:** esquerda UM (P), DOIS (G), CINCO (P), um pequeno sem nome; direita QUATRO (G), um pequeno sem nome, TRÊS (G). Boatos: «DOIS E CINCO»,
  «TRÊS E CINCO», «QUATRO E CINCO», «ACENDER CINCO BRASEIRO», «ACENDER TRÊS PEQUENO BRASEIRO»; a lei «TRÊS BOATO IGUAL VERDADE CONFIRMADO»; a cartela
  «IGUAL CONFIRMADO».
- **A resposta:** nas brasas o DOIS, o CINCO, o TRÊS e o QUATRO; pela corda o pequeno sem nome da direita; o dado na esquerda: 2 + 1 + 2 = 2 + 1 + 2.
- **Por que é difícil e justo:** a estrela pede o CINCO aceso; as duas de quantidade nunca ajudam (cada combinação delas com a estrela arrasta a outra);
  ardem os quatro ou os sete, e os sete não assentam; a balança pede então um peso que não arda. As duas ideias travam a dedução sem elas
  (contradição, nada a chutar), e a leitura da quantidade como nome não decide (42).
- **Como se chegou:** buscas (scripts do enigmista, fora do repositório). Largadas pelo caminho: a água nas bacias (o aceso que cai na água apaga: a
  balança quase nunca pinava o resto), os braseiros em gaiola acesos pelo prato que sobe (repetia a C7 e dava 9 estados), seis braseiros (a resposta
  única existia, mas o testador ficava a ~4 vezes o pensar). Com sete, a busca exaustiva (frases de 4 e 5 num catálogo de 27, a lei de 1 a 3) achou
  uma família só que passa em tudo: a estrela com as duas de quantidade e a lei TRÊS.
- **A geometria (no verificador):** os sete nas bacias (raio 1,1 m), atrás, longe do poste, a frente livre para o dado; de pé rente a cada bacia, o
  Fogo alcança as brasas dos sete e de 16 a 39 cm da corda acima da argola; a corda começa acima do toque das brasas (com a mira, só o mirado
  conta); a moldura (três linhas) se lê do lugar de leitura com os sete caídos e acesos, por baixo dos pendurados (a 2,4 m); os nomes com 8,2 px no
  celular no mais longe; o furo, a p21 e o posicionar como antes.

### 18.3 O que isto muda na lista
- **A família de balança do capítulo** fica com uma ideia por sala: a s7 separa o que arde do que pesa (o jeito de derrubar), a s10 queima as frases (o
  texto é a peça e o fogo tira), a s15 lê a roda, a s17 pesa duas vezes, a s18 assenta duas vigas e acha o boato verdadeiro que falta.
- **A próxima da lista (11.2):** a s8 (as pontes com as cordas encadeadas). Cuidado para ela não derrubar «aceso ou apagado» (é da s7 agora).
  **Feita (06/12): seção 19.**

## 19. A s8 nova: passar do ponto e acertar (faixa 3; 06/12; `DESIGN.md` §170; `node tools/verify_c2_levadicas.mjs`)

> Pedido do Pedro (06/12, a lista aprovada da seção 11.2, item 6): refazer a s8 pela régua; a proposta (pedras que pendem de pedras, cinco cordas por
> ponte, conjuntos > 1000, a volta) era ponto de partida, sem repetir a s7 (o Fogo na corda ou nas brasas), a s15 (cordas cruzadas, a altura pela roda),
> a s10 (tábuas que pesam e queimam), a s17 (duas pesagens) nem a s18 (duas vigas). A s8 vem antes do giz: Peso e Fogo só. A planta, a volta, o nicho
> do cesto Z, o nome e a legenda ficam.

### 19.1 A ficha
```
- As Pontes Levadiças (s8) · sala (de espaço e de conta) · node tools/verify_c2_levadicas.mjs
- A ideia (I = 3): caem «a ponte em cima é a ponte certa» (a Casa julga IGUAL TODOS na placa: a ponte que passou do ponto sobe e se atravessa, e
  não está igual; sem o IGUAL aceso, as duas parecem a mesma), «IGUAL primeiro, depois o dado» (a s3, a 1ª versão: na X e na Y o contrapeso está
  numa caixa no alto, longe do dado e do Fogo; a ponte só sobe deixando a laje leve DEMAIS, e IGUAL fica onde está: acerta-se com ela em cima, pelo
  contrapeso que desce e aparece) e «toda ponte se acerta assim» (a Z não tem corda no cesto: passada do ponto, não tem conserto; fica IGUAL
  embaixo e o dado a ergue, da entrada). O uso novo: errar o peso de propósito para mudar o lugar da ponte, e só então acertar. As cadeias (a corda
  de cima leva as de baixo) são a lição do cap. 1, cobrada na conta.
- Obviedade (O = 2): (a) papel: não (o peso dos contrapesos da X e da Y só se vê depois que a ponte sobe, e a ordem não está no papel); (b) toda peça
  como parece: não (a corda de cima leva as de baixo; a caixa não é enfeite; a Z não se acerta como as outras); (c) regra escrita: em parte (IGUAL
  TODOS diz o estado final, não o como); (d) «qual combinação?»: no fim, sim, amarrada pela ordem e pelo lugar de cada queima.
- Interação (M = 2): o Fogo muda o peso e, com ele, o lugar da ponte; o lugar decide o que o Fogo e o dado alcançam (o contrapeso na caixa ou à
  vista); o dado ergue a Z e põe o julgamento · Informação (Inf = 2): o contrapeso da X e da Y atrás de um estado (só com a ponte em cima); a Z
  espalhada (a laje da ilha 2, o cesto na entrada); a lei no fundo, longe.
- A sorte (L1): N = 12 × 12 × 12 = 1728 cortes, p1 = 1 em 1728, c = ~119 s (a montagem inteira com a volta, e a recusa); T acaso ~29 h; T ideal ~3 h (o
  testador que sabe a física e não lê a lei atravessa e pede à Casa: 178 jeitos de chegar à placa); o andarilho cego não sai em 20 000 ações; quem
  pensa pela metade: lê a lei e entende tudo menos a conta, e MEDE ponte por ponte (o dado na laje leva a ponte certa ao fundo para sempre, então
  cada medida certa custa um recomeço): ~17 min (o elo mais fraco); lê as cadeias como cordas soltas: 6 · 6 · 3 jeitos de IGUAL, não decide; «IGUAL
  primeiro» na X: preso até passar do ponto; «em cima basta»: recusado na 1ª placa.
- L2: só sim ou não (a cartela IGUAL das rodas não acende antes do aceite; nada aponta qual ponte). L3: o gesto é o dado de Peso parado na placa, com
  tudo quieto; voltam as quinze pedras nas cordas refeitas, as três pontes no fundo, a placa, a porta, o dado na mão e o jogador à entrada.
- T pensar: 15 min · Nota 12 → faixa 3
```

### 19.2 Os números (o verificador)
- **A sala:** X laje 2 + GRANDE·GRANDE, cesto PEQUENO preso + GRANDE·PEQUENO·PEQUENO (6 contra 5); Y laje 2 + PEQUENO·GRANDE·GRANDE, cesto GRANDE e
  PEQUENO presos + PEQUENO·GRANDE (7 contra 6); Z laje 2 + PEQUENO·GRANDE·PEQUENO e GRANDE·PEQUENO, cesto GRANDE e PEQUENO presos, sem corda (9 contra
  3). As cadeias da laje pendem de um mastro de 3,6 m; as do cesto, de um braço embaixo dele. Os cestos da X e da Y ficam numa caixa de pedra com a
  ponte no fundo (de 1,5 a 4,64 m e de 3,4 a 6,21 m, com tampa e o furo da corrente).
- **A resposta:** X: a corda de baixo da laje e a de baixo do cesto (4 = 4); Y: a do meio da laje e a de cima do cesto (3 = 3); Z: a do meio da cadeia da
  esquerda e a de cima da da direita (3 = 3, embaixo); o dado no cesto Z, da entrada, e recolher; o dado na placa. 9 ações com o dado, ~110 s.
- **Por que é difícil e justo:** em cada ponte um só corte deixa IGUAL (e na X e na Y ele pede tirar do cesto, que só aparece com a ponte em cima, e os
  cortes da laje sozinhos fazem a ponte passar do ponto: é o único caminho); toda corda fora da solução, queimada, mata a sala (12 961 de 14 508
  estados sem saída sem o escuro); a Z só sobe com o dado na entrada depois das cordas da ilha 2 (a volta). As pistas são necessárias: sem as caixas,
  a sala sairia sem passar do ponto; sem a lei, a Casa aceitaria 179 jeitos; sem as cadeias, cada ponte teria vários IGUAIS.
- **Como se chegou:** a busca das cadeias (scripts do enigmista, fora do repositório) pedia, por ponte, um corte só que deixa IGUAL, com o cesto no
  corte (X e Y) ou sem corda no cesto e «queimar tudo» passando do ponto (Z), e as cordas soltas sem decidir. A 1ª tentativa (só as cadeias) dava uma
  conta por ponte, toda à vista, e a própria ponte dizia se estava igual (o dado a erguia e, recolhido, ela ficava ou caía): o testador ficava perto do pensar. O julgamento exato na placa (e a cartela que não acende
  antes) e a caixa do contrapeso tiraram a medida de graça.
- **A geometria (no verificador):** o Fogo nas quinze cordas com o arremesso do motor (a mão, o arco ao meio da pedra, a ajuda de mira a 60 quadros e
  sem ajuda, as caixas, as pedras); cada corda da solução se queima de 10,8 a 31 m² da zona dela (e de 158 a 667 células sem ajuda nenhuma); com a
  ponte no fundo, nenhuma corda dos cestos da X e da Y se queima nem se vê, e o dado não chega neles (nem arremessado); as cordas da Z só da ilha 2
  (e do patamar); o cesto Z só da entrada; a placa só do patamar; a lei com 8,5 px no celular do alto da ilha 2.

### 19.3 O que isto muda na lista
- **As salas de espaço do capítulo** ficam com uma ideia cada: a s3 (IGUAL fica, o elevador leva), a s8 (passar do ponto e acertar; a caixa do
  contrapeso; a placa que julga IGUAL TODOS), a s9 (tirar o peso certo; subir de dentro). A s8 continua sem frase de peso: tudo à vista ou atrás de um
  estado, e a única escrita da conta é a lei.
- **«IGUAL TODOS CONFIRMADO»** aparece primeiro aqui (era a porta da s14): na s14 ele volta, com o mesmo sentido (as máquinas todas iguais).
- **A próxima da lista (11.2):** s1 e s2 (as duas introduções do Peso). A s5 depois.
- **[07/12]** **A próxima da lista (11.2):** a s1 foi feita (seção 20). Faltam a s2 e a s5.

## 20. A s1 nova: a grade também pesa (introdução do Peso, faixa 3; 07/12; `DESIGN.md` §171; `node tools/verify_c2_placa.mjs`)

> Pedido do Pedro (06/12, a lista aprovada da seção 11.2, item 7): refazer a s1 como a 1ª introdução do Peso (p1 ≤ 1/100, a provar): o corredor mostra
> a placa; a sala tem três grades e quatro placas, as correntes cruzadas e os postigos; a última grade só se abre de um lugar que só se alcança pelo
> caminho certo. Justo e muito difícil, sem dica de mecânica, sem repetir as outras salas do capítulo. A planta (a caixa, as portas, nenhum furo), o
> corredor de 34 m, o Poço de Carga e a passagem 1→2 não mudaram.

### 20.1 Por que as grades comuns não bastavam (a medida que decidiu)
Com um dado só, que volta para a mão de qualquer lugar, o estado da sala é só «onde está o jogador e onde está o dado»: com três grades e quatro
placas, no máximo ~30 estados. A busca (scripts do enigmista, fora do repositório) percorreu todas as salas desse tipo (quatro formas de ligar os
compartimentos, o alcance de cada placa por qualquer conjunto de postigos, as correntes em qualquer ligação, com e sem a grade-contrapeso de outra):
**nenhuma tem armadilha com as quatro placas necessárias**, e o andarilho cego sai em ~250 ações das melhores, que ainda eram «trabalhosas, não
difíceis» (toda placa ao alcance de todo lugar). Faltava ESTADO, e ele tinha de nascer das regras que já existem: a placa afunda com o que pesa, e a
grade de ferro pesa.

### 20.2 A ficha
```
- A Placa (s1) · introdução da face (a 1ª do Peso) · sala de espaço · node tools/verify_c2_placa.mjs
- A ideia (I = 3): caem «a grade só fica aberta com o dado na placa» (a lição do corredor: G1 fica aberta quando o dado sai), «abrir uma grade não
  fecha outra» (o par: G1 sobe, G3 desce) e «a placa da porta se usa de onde se vê» (Pc, à vista pela janela, abre G3 e fecha G1: de E é inútil, só
  serve de dentro da galeria). O uso novo: a grade fechada é peso (pisa na soleira), e o par guarda o estado da sala.
- Obviedade (O = 2): (a) papel: não sem o par, que não está escrito (só se vê acontecer); (b) toda peça como parece: não (a soleira é placa; Pc de E é
  a armadilha; Pb, no fundo da galeria, é a volta); (c) regra escrita: não (só «PLACA ABRIR PORTA CONFIRMADO»); (d) «qual combinação?»: não, é uma ordem.
- Interação (M = 2): o par é um laço (cada grade fechada segura a outra aberta); um dado só para três grades, e o par o libera · Informação (Inf = 1):
  espalhada (as seis correntes no teto, as placas em três lugares, a galeria pela janela).
- A sorte (L1, sala de espaço): 29 estados; o plano de 14 ações ao acaso sai 1 vez em ~104 mil (com 28 ações, 1 em 456); o andarilho cego ~940 ações
  (~64 min, 8 vezes o pensar); testando «um por um» (o da s3) ~747 (~51 min, 6,3 vezes); quem mapeia os 29 estados sem ler as correntes ~89 ações (~6
  min): o elo mais fraco (mapear exige já tratar o par como estado, que é a metade da ideia; num espaço de 30 estados, mapear e pensar custam o mesmo).
  Quem pensa pela metade: não vê que Pc se alcança de dentro da galeria, ou não acha Pb: preso (nada a chutar).
- L2: nenhuma resposta além da física (a placa afunda, a corrente corre, a grade sobe ou desce). L3: a sala não tem julgamento: é de espaço e não tem
  estado sem saída (provado: de todos os 29 se sai e se volta ao corredor); não há o que a Casa recusar, e o único «sim» é passar G3. O contrato do
  motor existe (`recomecar`, `estado`: as placas em cima, G3 aberta, as outras fechadas) e é o «Reiniciar a sala».
- T pensar: ~8 min · Nota 11 → faixa 3 (acima do mínimo de uma introdução, a faixa 2; a curva não recomeça)
```

### 20.3 Os números (o verificador)
- **A sala:** o corredor (GC em z -3,6, pC em -5,4) e o salão: o muro 1 em z -12 (G1 em x -2,0; a janela em x 3,3), o muro 2 em x 0,6 (G2 em z -14,9, a
  grade girada), o muro 3 em z -18 (G3 em x -2,2). As placas: Pa (0,8; -9,3) → G2; Pb (3,65; -16,95) → G2; Pc (3,65; -13,0) → G3; Pd (-1,0; -13,8) → G1. O
  par: G1 e G3, começa com G3 aberta.
- **A resposta:** pC, passar, recolher; Pd (G1 sobe, G3 desce), recolher; Pa; E → A → B; recolher; Pc (G3 sobe, G1 desce), recolher; Pb; B → A → S. Cinco
  colocações na mesma ordem em todo caminho mínimo; 13 estados por que todo caminho passa; sem qualquer uma das cinco placas, não há saída; sem o par,
  não há saída (G1 e G2 teriam de estar abertas juntas, e o dado é um só).
- **A geometria (no verificador, o raio do motor):** o alcance de cada placa exatamente o da ficha, com G1 ou G3 aberta; o que não se alcança fica a pelo
  menos 0,17 m além do alcance (a menor: Pc de A, pelo postigo de G2; o jogador não chega mais perto); o que se alcança, de um lugar só, com pelo menos
  57% da placa à mão. O dado de Peso não voa por cima de nada (2,19 m contra 2,42 da trave) e bate no ferro de toda grade fechada e da janela; pela
  grade aberta do par não há atalho (a placa que fecha uma grade do par nunca fica do outro lado dela).
- **Os hábitos:** o do corredor gira sem sair; «a porta primeiro» gira sem sair.

### 20.4 O que isto muda na lista
- **O par das soleiras** é a ideia da s1 e não volta como tal: a C8 (a placa que trava) guarda estado de outro jeito (a própria placa); a s3 (a catraca
  da roda), a s8 (o contrapeso na caixa) e a s9 também são de espaço, com outras regras.
- **A próxima da lista (11.2):** a s2 (a 2ª introdução: a balança como chão de passagem). Cuidado para ela não repetir o par (estado guardado por duas
  peças que se seguram) nem a grade girada como novidade.

