# A régua de dificuldade de «Sentença» (2ª versão)

> **Proposta do `enigmista` (06/12), a pedido do Pedro.** Ela substitui a régua do `DESIGN.md` §17 como **medida** (os números de 1 a 10
> continuam como apelido; a tradução está na seção 3). O resumo fica no `DESIGN.md` §158. **Nada de sala mudou**: a auditoria (seção 9) e a ficha
> nova da s18 (seção 10) esperam o Pedro aprovar a lista do que refazer. A prova lógica da s18 nova está no rascunho
> `tools/verify_c2_balanca_grande.mjs` (não está ligado ao jogo).

## 0. Por que existe

O Pedro, jogando o capítulo 2 (05/12): os puzzles estão fáceis e óbvios; parece sempre o mesmo tipo de coisa; «mesmo eu vendo a solução, me
parece fácil porque é muito óbvio»; «o jogador tem que chegar a pensar o que ele tem que fazer. E não só isso, o jogador tem que ter dificuldade
mesmo, real». O modelo é The Witness: você conhece as mecânicas; o difícil é entender O QUE tem de fazer com elas.

O diagnóstico (aprovado pelo Pedro):
1. **A parede diz o que fazer.** As frases são as regras e os dados da conta; lida a parede, sobra uma conta.
2. **Tudo o que está na sala é parte da resposta.** A pergunta é sempre «qual combinação?», nunca «como eu uso isto?».
3. **As mecânicas se somam, mas não se misturam.** O Fogo queima, o Peso pesa, uma depois da outra; quase nunca uma muda a regra da outra.
4. **A sala ajuda demais e o espaço é pequeno.** A balança mostra o lado, o soquete que falta pisca, o erro explica; 12 combinações, 2 minutos
   testando à força.
5. **A régua do §17 não media isso.** Ela media passos de dedução, solução única e custo de chutar; não media a obviedade nem a ideia.

## 1. O que continua lei (não entra na nota: sem isto, a sala não vai para o jogo)

- **Uma solução só**, provada num verificador (`tools/verify_*.mjs`), e **toda pista necessária**.
- **Dedução, não sorte** (§18, §91): chutar uma parte pode, mas nunca só sorte.
- **Justo:** a informação existe e está à vista para quem procura. Difícil não é escondido sem pista; é escondido **numa forma que se aprendeu a ler**.
- **A língua ensinada antes** (`verify_vocabulario`, `verify_c2_vocabulario`), **três idiomas** em todo texto (§98).
- **O escuro é a punição** (§49); **punir com mais tempo parado não é solução** (o Pedro).
- **Tempo com âncora que se vê**; erro de execução não pode parecer erro de ideia.
- **Leitura:** o que se precisa ver, distinguir e alcançar se vê de onde se está, no PC e no celular.

## 2. As seis medidas

Cada puzzle recebe uma nota de 0 a 3 em cinco medidas (I, O, M, Inf, F) e uma estimativa de tempo (T).

### I · A ideia (o «aha»)
**A pergunta:** que suposição o jogador traz das salas anteriores e precisa largar? Que uso novo de uma mecânica ele precisa enxergar?
**O teste da primeira hipótese:** um jogador bom, que fez tudo antes, olha a sala e forma a 1ª hipótese. Se ela resolve, I = 0.

| nota | o que é | exemplo do capítulo 2 |
|---|---|---|
| 0 | nenhuma: a sala repete o que já se sabe com números novos (sala de **prática**) | s17: a lei sobre boatos que dizem o mesmo, a mesma da Lei Pequena, do Tribunal e da s7 |
| 1 | um detalhe novo numa regra conhecida, que se vê na hora | s1: a corrente cruza (o efeito aponta a corrente) |
| 2 | uma suposição antiga que cai, ou um uso novo de uma mecânica | s6: o fogo não vai no centro; a que pende já está virada para o 8 |
| 3 | duas ideias, ou uma que muda o que o jogador acha que a mecânica é | s3: recolhido, o dado NÃO volta tudo (o IGUAL fica) e a Casa leva quem está em cima; s16: acender e DEPOIS pesar, enquanto o fogo desce |

**Sala de prática (I ≤ 1) só no começo do capítulo** (as 2 ou 3 primeiras de uma ferramenta nova) e nos respiros.

### O · A obviedade (a nota é a NÃO-obviedade: 0 = óbvio)
Quatro testes; cada «sim» puxa a nota para baixo:
- **(a) o teste do papel:** copiadas as paredes num papel, sai a resposta sem olhar a sala?
- **(b) toda peça é parte da resposta, do jeito que ela parece pedir?** (o braseiro pendurado está ali para cair no prato, e cai)
- **(c) a regra está escrita** (a parede diz quantos, o que vale, o que fazer)?
- **(d) a pergunta da sala é «qual combinação?»** (e não «o que é isto?», «como eu uso isto?», «o que a Casa quer?»)

| nota | o que é |
|---|---|
| 0 | os quatro «sim»: lida a parede, sobra uma conta (s7, s10, s15, s17 como estão) |
| 1 | um «não»: uma peça com papel que não se vê de cara, ou a quantidade sai da conta |
| 2 | o objetivo se lê, mas o COMO não: as peças têm usos que a sala não anuncia; uma regra se descobre pelo que a Casa aceita ou recusa |
| 3 | o jogador precisa descobrir o que a sala É (o que a frase da porta quer dizer, ou que a frase da porta mente) |

### M · A interação entre as mecânicas
| nota | o que é | exemplo |
|---|---|---|
| 0 | uma mecânica só, ou duas em fila, cada uma no seu canto | s7: o fogo escolhe, o peso fecha a soma |
| 1 | um recurso só para dois usos: o mesmo dado precisa pesar e acender, e a ordem resolve | s5: o dado é o último ponto, o fogo tem de vir antes |
| 2 | uma mecânica muda o efeito da outra | a corda queimada muda o peso (s8); o peso decide para onde o fogo corre (s6); o peso sobe a tocha até a viga (C7) |
| 3 | um laço (cada uma muda a outra) ou o estado de uma sala lido noutra | s16: o fogo é o relógio do peso, e o peso fecha as saídas do fogo |

Exemplos que o capítulo 2 ainda não usou (o banco de ideias, seção 7): o giz que muda o que se lê DEPOIS de pesar (a frase embaixo do prato só
aparece quando ele sobe); a frase de madeira que o fogo queima e que, queimada, sai da conta da lei e tira o peso dela do prato; o estado de uma
sala lido de outra (a balança do cap. 1 vista pela grade do Arquivo; a Balança Grande vista do Mirante e da s17).

### Inf · A informação
| nota | o que é |
|---|---|
| 0 | tudo na mesma parede, de um lugar só |
| 1 | espalhada na sala: é preciso andar e olhar em volta |
| 2 | escondida atrás de um estado ou de um ponto de vista: só de cima, só no escuro, só esfregada com o giz, só depois de uma peça cair |
| 3 | entre salas (uma sala já passada, uma vista de outra sala) ou mudando com o estado |

A planta aprovada já dá os canais (`docs/cap2/planta.md` §7): uma sala vê a outra de cima, um poço liga andares, uma janela mostra o objetivo.

### F · A força bruta (medida, não opinião)
Para cada puzzle o verificador mede três números:
- **N**, o tamanho do espaço (as tentativas diferentes), e **c**, o custo de cada uma em segundos (andar, acender, pesar, o escuro e a Casa repondo);
- **T acaso** = (N + 1) / 2 × c;
- **T esperto** = o melhor testador que NÃO lê: usa toda a resposta que a sala dá (o lado da balança, o soquete que pisca, a cópia ao vivo, a
  contagem dos boatos) e tenta primeiro o que mais hipóteses aceitam (o `atalho` do `verify_c2_cestos.mjs`, a ordem do escuro do
  `verify_c2_balanca_grande.mjs`).

| nota | regra (T pensar = a medida T, abaixo) |
|---|---|
| 0 | T esperto < T pensar / 2: testar é mais rápido que pensar |
| 1 | T esperto < T pensar |
| 2 | T esperto ≥ T pensar |
| 3 | T esperto ≥ T pensar **e** T acaso ≥ 2 × T pensar, ou testar à força é inviável (horas) |

(O testador esperto é sobre-humano: ordena todas as tentativas pelas hipóteses de peso que cada uma aceita. Por isso ele é a régua de baixo, e o
acaso, mais perto de quem testa de verdade, a de cima.)

**O quanto a sala ajuda é parte de F.** Toda resposta da sala que mede alguma coisa (o lado que pende, o soquete que falta) vira informação para
quem testa: o verificador a conta. A s18 mostrou o tamanho disso: com o lado à vista, o testador esperto resolve em ~14 julgamentos (~7 min); no
escuro, em ~56 (~29 min).

**«O erro mostra o porquê» continua lei, mas o porquê é da IDEIA, não uma medida.** Bons exemplos: a Ponte de Frases cita as confirmadas que a
mentira nega (§94); a cal no escuro marca o que pesa em cada prato (a s18 nova). Mau exemplo: a balança que pende para o lado mais pesado, numa sala
cuja dificuldade é achar os pesos (ela vira balança de medir).

### T · O tempo de pensar esperado
Um jogador bom, que fez tudo antes, que NÃO conhece a solução, lendo e pensando (sem contar andar). Estimado pelo enigmista e conferido quando o
Pedro (ou um passeio às cegas) jogar.

## 3. A nota, as faixas e as metas

**A nota** = I + O + M + Inf + F (0 a 15). **A faixa** sai da nota, com mínimos:

| faixa | nota | mínimos | T pensar | o apelido no §17 |
|---|---|---|---|---|
| **P** (prática) | 0 a 3 | — | 1 a 3 min | 1 a 2 |
| **1** (fácil) | 4 e 5 | I ≥ 1 | 3 a 5 min | 3 |
| **2** (média) | 6 a 8 | I ≥ 1, O ≥ 1 | 5 a 10 min | 4 a 5 |
| **3** (difícil) | 9 a 11 | I ≥ 2, O ≥ 2, M ≥ 2 ou Inf ≥ 2, F ≥ 2 | 10 a 20 min | 6 a 8 |
| **4** (fim de capítulo) | 12 a 15 | I ≥ 2, O ≥ 2, M + Inf ≥ 4, F = 3 | 20 a 40 min | 9 e 10 |

**A faixa é a mais alta cuja nota a sala alcança E cujos mínimos ela cumpre** (uma sala de nota 9 sem nenhuma interação nem informação espalhada
fica na faixa 2). **T fora da faixa avisa:** T alto com nota baixa quer dizer **trabalhosa, não difícil** (a conta é longa, mas não há nada para
entender: o «óbvio» de que o Pedro fala); T baixo com nota alta quer dizer que a ideia é boa mas se vê de cara.

A régua continua valendo **por conjunto de ferramentas** (§91): o fim do capítulo 2 é mais pesado que o Tribunal porque soma Peso e giz.

## 4. A curva por capítulo

- **Capítulo 1 (só o Fogo): ensina, fica quase como está.** Prática até a Lousa; as faixas sobem até o Tribunal (seção 9.3).
- **Capítulo 2:** s1 a s3 podem ser prática (a ferramenta nova); **s5 a s9**, faixa 1 ou mais, com pelo menos duas salas de faixa 2 ou mais;
  **do meio em diante (s10 a s15), toda sala de puzzle com I ≥ 2** e faixa 2 ou mais; **s16 e s17, faixa 3**; **s18, faixa 4** (o ponto mais difícil
  do capítulo).
- **Capítulos 3 a 6:** as 2 primeiras salas de cada face nova, faixa 1 ou 2; da 3ª em diante, faixa 2 ou mais; do meio em diante, faixa 3 com
  ideia nova em toda sala; o fim, faixa 4. **Nada de faixa P depois da 3ª sala de um capítulo.**
- **Repetir um tipo pode** (Pedro, 30/11), **mas a 2ª vez tem de derrubar a hipótese que a 1ª deixou** (não só ficar maior).

## 5. Como medir no verificador (o que todo verificador novo imprime)

1. A solução única e as pistas necessárias (como hoje).
2. **A ideia:** o hábito das salas anteriores, rodado como estratégia, NÃO leva à resposta (contradição, nenhuma resposta, ou várias igualmente
   garantidas: «a leitura não decide»).
3. **F:** N, c, T acaso e **T esperto, com e sem cada ajuda da sala** (o lado, o soquete, a cópia, a contagem), para o Pedro ver o preço de cada
   ajuda.
4. **Quem lê pela metade** (só as confirmadas; sem a lisa; sem a lei) e testa: quantas tentativas.
5. A faixa que a ficha declara e as notas que a sustentam (o verificador não dá nota a O e I sozinho: isso é do enigmista, na ficha).

## 6. Como nasce a ideia sem texto (os cinco jogos, traduzidos para os Contáveis)

### O que cada um faz
- **The Witness.** Uma fileira de painéis ensina uma regra só pelo que aceita e recusa; a torção mostra que a regra que o jogador deduziu era mais
  estreita do que a verdadeira. A resposta muitas vezes está no ambiente (a sombra, o reflexo, o que se vê de um ponto), não no painel. A
  dificuldade vem de juntar duas regras que, juntas, têm uma consequência que nenhuma tinha sozinha.
- **Baba Is You.** As regras são objetos no chão. O «aha» é perceber que o que parecia fixo (a regra, a palavra, a parede) também se mexe; a
  saída quase nunca é o alvo óbvio, é mudar o que a regra diz.
- **The Talos Principle.** Poucas ferramentas, e cada sala pede um uso que a ferramenta não anunciava (a caixa como degrau, o conector passando por
  outro, o gravador para estar em dois lugares). Quase nada sobra; o que está na sala é usado, mas não do jeito que parece pedir.
- **Outer Wilds.** O único progresso é saber. A resposta de um lugar depende de entender um sistema visto noutro (de longe, por um telescópio, numa
  ruína que se visitou antes). Nenhum texto diz o que fazer; os textos dizem o que ALGUÉM fez.
- **Toki Tori 2.** Sem texto; dois verbos que afetam as criaturas de vários jeitos; o puzzle nasce de combinar efeitos que o jogador conhecia
  separados. Mundo aberto: voltar a um lugar sabendo mais.

### O que isso vira em «Sentença» (onde as frases SÃO parte do jogo)
A frase não pode ser o enunciado. Seis jeitos de usar frase sem que ela vire a resposta:
1. **A frase que só faz sentido depois de um estado.** Talhada embaixo do prato, só se lê quando ele sobe; no fundo do cesto, só depois de ele cair;
   a verdade de «QUATRO IGUAL DOIS» muda quando uma corda queima. (O jogador precisa agir para ler, e agir custa.)
2. **A frase que contradiz o que se vê.** «PLACA ABRIR PORTA» numa placa que abre a grade do fundo (a corrente cruza); um cesto enorme que «IGUAL
   PEQUENO» (está quase vazio: o tamanho não é o peso). A contradição é a pista.
3. **A regra que se aprende pela recusa.** A Casa recusa e mostra o porquê da IDEIA (cita a confirmada que a escolha nega; marca com cal o que pesa
   onde), nunca uma medida.
4. **A frase como objeto (Baba).** Uma frase de madeira queima e sai da conta; a pedra que cai cobre uma palavra; a frase talhada no cesto cai com
   ele. Mudar o mundo muda o que está escrito.
5. **A frase que é boato do próprio mundo.** A frase do CRIME, que nas s15 e s17 era o dado da conta, na s18 termina em BOATO.
6. **A porta diz o estado final, nunca a receita.** «PENA IGUAL CRIME»; não «ACENDER DOIS». Quantos, onde e como saem da conta.

### Os vícios que deixaram o capítulo 2 óbvio (o que evitar)
- a porta que diz quantos («ACENDER N») e a moldura que separa as confirmadas dos boatos em colunas (o lugar já diz a marca);
- a cópia ao vivo do que se está escrevendo (s5); o soquete que falta pisca (s15, s17); a balança que mostra o lado onde achar os pesos é o puzzle
  (s10, s15, s17); a Casa que conta os boatos no erro (s7);
- toda peça usada do jeito que parece pedir (o braseiro pendurado cai no prato; o cesto sobre a PENA cai na PENA);
- o espaço pequeno: 12 combinações e 2 minutos (s15, s17).

## 7. O banco de ideias com Fogo, Peso e giz (e o que o Eco multiplica)

**Com as ferramentas do capítulo 2:**
- **o que pende do prato já pesa** (s14): queimar a corda de um cesto no braço do prato TIRA peso; o mesmo fogo, no cesto do teto, PÕE;
- **o cesto em V** (duas cordas, uma para cada prato): a perna que se queima decide o prato (o cesto balança para o OUTRO lado);
- **o IGUAL que segura** (a roda com catraca, s3, s13): o dado põe um estado e sai; o estado fica; o dado está livre para outra coisa;
- **o fogo como relógio** (s16): acender e, enquanto o fogo corre, pesar; uma vela de óleo num prato fica mais leve enquanto queima;
- **o peso que muda o alcance do fogo** (C7): a coisa que sobe com o peso chega aonde o fogo pega;
- **o giz que lê o que o peso apagou**: a pedra polida onde algo pesou séculos (o polido da C8) mostra a forma, esfregada;
- **a frase de madeira**: queimá-la tira a frase da conta da lei e o peso dela do prato, na mesma ação;
- **a vista de cima** (o patamar, o Mirante, a grade da s17, a grade do Arquivo sobre a balança do cap. 1): o que de baixo é um emaranhado de
  cordas, de cima é uma amarração legível.

**O Eco (capítulo 3) multiplica tudo isso.** Hoje quase toda sala do capítulo 2 vive de uma restrição: um dado só (pesar OU acender). O Eco a tira:
o eco continua fazendo o que o dado fazia. Isso abre o espaço de cada sala por um fator grande (qual ação vira eco × onde × quando) e, por isso,
pede restrições novas que se veem: o eco desbota (o tempo, com âncora), repete só a ÚLTIMA ação (a ordem importa), fica no lugar onde nasceu.
Combinações que o capítulo 3 pode cobrar: o eco do Peso segura um prato enquanto o dado queima a corda do outro; o eco do Fogo reacende o mesmo
braseiro depois que o óleo acabou (o relógio que se repete); o eco do giz? (riscar uma vez e o risco voltar). **Regra para o capítulo 3:** em toda
sala do meio em diante, o eco da ação óbvia não resolve, e o da ação que ninguém pensaria em repetir, sim.

## 8. A ficha de régua (o formulário que toda ficha nova preenche)

```
- A ideia (I = _): a hipótese que cai: ...; o uso novo: ...
- Obviedade (O = _): (a) papel: sim/não; (b) toda peça como parece: sim/não; (c) regra escrita: sim/não; (d) «qual combinação?»: sim/não
- Interação (M = _): ...
- Informação (Inf = _): onde está cada pista e de onde se vê
- Força bruta (F = _): N = _, c = _ s; T acaso _ min; T esperto _ min (com cada ajuda: _); quem lê pela metade: _
- T pensar: _ min
- Nota _ → faixa _ (a curva pede _ aqui)
```

## 9. A auditoria do capítulo 2 (s1 a s18, C7 e C8)

### 9.1 A tabela
Notas pela régua nova. F vem dos verificadores (`docs/cap2/puzzles.md` §5 e cada ficha); T pensar é estimativa do enigmista.

| sala | a ideia | I | O | M | Inf | F | nota → faixa | a curva pede | veredito |
|---|---|---|---|---|---|---|---|---|---|
| s1 A Placa | a corrente cruza | 1 | 1 | 0 | 1 | 0 | 3 → P | P | **fica** (prática do Peso) |
| s2 Os Quatro Pratos | o dado soma com o que está no prato | 1 | 0 | 0 | 0 | 0 | 1 → P | P | **fica** (prática) |
| s3 O Contrapeso | o IGUAL fica; a Casa leva quem está em cima; recolher de dentro | 3 | 2 | 1 | 1 | 2 | 9 → 2 | P | **fica** (a melhor do começo; o modelo de «ideia»; faixa 2 só porque é uma ferramenta, à vista) |
| s4 · C7 (gema) | o peso sobe a tocha até a viga | 2 | 2 | 2 | 2 | 3 | 11 → 3 | segredo | **fica** |
| s5 A Lousa de Pedra | a pedra sozinha em cima do glifo é o lugar do dado | 1 | 1 | 1 | 0 | 0 | 3 → P | 1 | **sobe um pouco** |
| s6 As Gangorras | o fogo vem do 8, pela que pende já virada | 2 | 1 | 2 | 0 | 1 | 6 → 2 | 1+ | **fica** |
| s7 A Balança Acesa | o peso faz duas frases dizerem o mesmo | 1 | 0 | 1 | 0 | 0 | 2 → P | 1+ | **sobe um pouco** |
| s8 As Pontes Levadiças | de que lado da conta se tira o peso; voltar | 2 | 1 | 2 | 2 | 2 | 9 → 2 | 1+ | **fica** (faixa 2: os pesos se veem, O = 1) |
| s9 O elevador | tirar o pequeno, não o grande | 1 | 1 | 2 | 1 | 0 | 5 → 1 | passagem | **fica** (conta como passagem, não como sala de ideia) |
| s10 O Arquivo Alto | o giz LÊ; o dado no outro prato | 1 | 0 | 1 | 1 | 0 | 3 → P | 2, I ≥ 2 | **refazer** |
| s11 · C8 (gema) | a lona esconde; a placa trava (o dado é a pena); o polido | 2 | 2 | 2 | 3 | 3 | 12 → 4 | segredo | **fica** |
| s12 A Lacuna | dizer é fazer: a Casa faz a ordem escrita | 2 | 1 | 2 | 0 | 1 | 6 → 2 | 2, I ≥ 2 | **sobe um pouco** (opcional) |
| s13 A Lousa de Giz | tirar um ponto (o centro sai pela corrente que segura) | 2 | 2 | 2 | 1 | 2 | 9 → 3 | 2, I ≥ 2 | **fica** |
| s14 O Móbile | a viga de baixo pesa inteira na de cima; número antes = quantidade | 2 | 1 | 2 | 0 | 1 | 6 → 2 | 2, I ≥ 2 | **sobe um pouco** |
| s15 A Balança que Fala | o cesto vazio; a ignição que não pesa | 2 | 0 | 1 | 1 | 0 | 4 → 1 | 2, I ≥ 2 | **sobe** |
| s16 O Fio Pesado | acender e DEPOIS pesar; o peso fecha; a fonte de fora | 3 | 2 | 3 | 1 | 3 | 12 → 4 | 3 | **fica** (o modelo de interação) |
| s17 O Ensaio | supor e conferir (a mesma lei de antes) | 1 | 0 | 1 | 0 | 0 | 2 → P | 3 | **refazer** |
| s18 (a ficha antiga) | o cesto sobre o CRIME conta contra | 1 | 0 | 1 | 1 | 0 | 3 → P | 4 | **refazer** (a ficha nova: seção 10, nota 12 → 4) |

**O retrato:** o capítulo tem salas fortes (s3, s8, s13, s16 e as duas constelações) e um bloco fraco que é exatamente o que o Pedro sentiu: as
cinco salas de «frases e balança» (s7, s10, s15, s17 e a s18 antiga) são a mesma sala, com a parede como enunciado, a balança medindo e 12 a 62
combinações. Três delas estão no meio e no fim, onde a curva pede mais.

### 9.2 As salas a mexer, em ordem de prioridade (com a proposta e o trabalho)

1. **s18 · A Balança Grande: refazer** (prioridade máxima: é o fim e ainda não existe; refazer agora custa só a ficha). A ficha nova está na seção
   10, provada no rascunho. **Trabalho:** motor (o cesto em V que balança para o outro prato, os cestos nos braços dos pratos, o julgamento no
   escuro com a cal nos braços) e a sala: 2 a 3 sessões do enigmista; arte do salão: 2 sessões do cenógrafo; textos: meia sessão do narrador.
2. **s17 · O Ensaio: refazer como o ensaio da máquina da s18.** A ideia nova (I = 2): **o que pende do braço do prato já pesa, e queimá-lo TIRA**
   (a hipótese das s15 e s17 de hoje, «queimar = pôr no prato de baixo», cai), e **o cesto em V cai no prato do OUTRO lado da perna queimada**. Só
   confirmadas, o CRIME talhado à vista (não liso), a porta sem «ACENDER N» (quantas sai da conta), quatro cestos (dois em V, um em cada braço):
   72 tentativas. É a sala-regra das amarrações; o erro ainda mostra o lado (é onde se aprende). A s18 depois cobra o resto (o CRIME boato, a lei,
   o escuro). Por que não é óbvia: a parede dá os pesos, mas não diz o que cada queima FAZ; a resposta põe peso no CRIME e tira peso do CRIME na
   mesma tentativa. **Trabalho:** 1 a 2 sessões do enigmista (reaproveita o motor da s18), 1 do cenógrafo (os braços e as cordas em V na sala que
   já existe); os textos ficam (o nome, a legenda, ANTES).
3. **s10 · O Arquivo Alto: refazer como «as frases que pesam».** A ideia (I = 2 a 3, Baba Is You): no Arquivo das sentenças, as frases de boato são
   **tábuas de madeira em pé no prato da PENA**, cada uma com o seu peso (o tamanho); **queimar uma tábua tira a frase da conta da lei E o peso
   dela do prato, na mesma ação**. A porta: «PENA IGUAL CRIME CONFIRMADO»; a lei na parede; a tábua de pedra do CRIME, lisa (o giz LÊ, a lição da
   sala). A Casa julga a balança E a lei sobre as tábuas que sobraram. Por que não é óbvia: a pergunta deixa de ser «qual conjunto nivela?» e vira
   «quais frases eu apago para que o que sobra seja verdade E pese o crime?»; queimar uma frase verdadeira pode ser preciso (pelo peso), e a lei
   tem de continuar valendo depois. A grade no chão sobre a Balança do cap. 1 (a planta) fica como vista. **A provar** num verificador novo (a
   conta: frases × pesos × lei). **Trabalho:** 2 a 3 sessões do enigmista (mecânica nova: tábua que queima e pesa), 1 a 2 do cenógrafo (a arte do
   Arquivo fica quase toda), meia do narrador.
4. **s15 · A Balança que Fala: sobe.** Fica a ideia (o cesto vazio, a ignição que não pesa). Muda: (a) **cinco cestos** (20 tentativas, eram 12);
   (b) **uma confirmada talhada no FUNDO de um cesto**: só se lê depois que ele cai (a frase que só faz sentido depois de um estado; a informação
   custa uma tentativa, e o jogador escolhe QUAL cesto vale a pena derrubar para ler); (c) **o soquete não pisca** (a porta já diz quantos).
   Nota esperada 7 → faixa 2. **Trabalho:** 1 sessão do enigmista, meia do cenógrafo.
5. **s7 · A Balança Acesa: sobe um pouco.** É a regra do tipo e pode ser fácil, mas sem as duas ajudas que dão a resposta: **a Casa para de contar
   os boatos no erro** (era quase um oráculo: diz quais boatos a escolha faz verdadeiros) e **a porta não diz «ACENDER TRÊS»** (quantos sai da
   balança). Nota esperada 4 → faixa 1. **Trabalho:** meia sessão.
6. **s14 · O Móbile: sobe um pouco.** **O erro mostra só a viga de cima** (hoje mostra as duas e o lado de cada uma; de 191 erros, 47 já acertam a
   de baixo) e **a pedra de baixo do R se vê da galeria** (de cima), não da frente do móbile. Nota esperada 8 → faixa 2. **Trabalho:** meia sessão.
7. **s5 · A Lousa de Pedra: sobe um pouco.** **A cópia deixa de ser ao vivo** (pisca só no erro, como na s6) e **a lousa da porta não diz
   «ACENDER DOIS»** (as duas primeiras dizem: é a regra). Nota esperada 4 a 5 → faixa 1. **Trabalho:** meia sessão.
8. **s12 · A Lacuna: sobe um pouco (opcional).** **Dois nomes repetidos** (um GRANDE e um PEQUENO, os dois chamados DOIS): «PEGAR PEDRA DOIS» não
   faz nada enquanto houver dois (a demonstração já ensina que a palavra vale quando há uma só); o jogador tem de **mudar o mundo antes** (queimar a
   corda que tira um deles do prato) para a frase passar a ter um sentido só. **Trabalho:** 1 sessão.

**Ficam:** s1, s2 (prática), s3, s6, s8, s9 (passagem), s13, s16, C7 e C8.
**A escada dos cestos depois disso:** s15 (o vazio e a frase no fundo) → s17 (as amarrações: o braço tira, o V escolhe o prato) → s18 (o CRIME é
boato, sem «quantos», no escuro). Cada degrau derruba a hipótese do anterior.

### 9.3 Uma olhada no fim do capítulo 1
| sala | I | O | M | Inf | F | faixa | parecer |
|---|---|---|---|---|---|---|---|
| A Sombra (16) | 2 | 2 | 1 | 1 | 1 | 2 | fica: o braseiro que reacende uma casa já acesa é um «aha» de verdade |
| O Escuro (17) | 3 | 3 | 0 | 2 | 2 | 3 | fica: «errar de propósito» é a melhor ideia do capítulo |
| A Lei Pequena (18) | 1 | 0 | 0 | 1 | 2 | 1 | fica (ensina a lei; a parede é o enunciado, mas é a 1ª vez); trabalhosa, não difícil |
| O Fogo que Corre (20) | 2 | 2 | 1 | 1 | 2 | 2 | fica |
| O Claustro do Vento (21) | 2 | 2 | 2 | 1 | 2 | 3 | fica: o vento como relógio do fogo |
| A Memória da Casa (23) | 1 | 0 | 0 | 2 | 2 | 1 | **a mais fraca pela régua nova** (trabalhosa, não difícil): o soquete do escuro é a lição da Antecâmara, uma sala antes, e o resto é a parede. Poderia subir (a confirmada escondida em outra sala, por exemplo); prioridade baixa, o Pedro já aprovou o ensaio (§91) |
| O Tribunal (24) | 1 | 1 | 0 | 1 | 2 | 1 | fica, mas a régua nova diz o que ele é: **trabalhoso, não difícil** (nota 5, T ~20 min: a parede é o enunciado e o caso é longo). É o fim de um capítulo que ensina e o Pedro aprovou o ensaio (§91); o capítulo 2 não deve terminar assim |

Nenhuma precisa mudar para o capítulo 2 andar; a Memória é a única candidata, se sobrar tempo.

## 10. A s18 nova: A Balança Grande (faixa 4, o ponto mais difícil do capítulo)

> **PROPOSTA, aguarda o Pedro.** Prova lógica: `node tools/verify_c2_balanca_grande.mjs` (OK). Mantém o que é da história: o altar do Eco
> depois, a linha 2 «PENA IGUAL CRIME BOATO» no altar, a frase lisa que só o giz lê (no cesto do CRIME), a vista pela grade da s17 e a do Mirante.
> A planta não muda (o salão de pesos, a entrada a -12 na parede oeste, a descida de 4 m dentro do salão, a escada de serviço).

### 10.1 A sala
O fundo do salão de pesos: entra-se num patamar 4 m acima do chão (a porta da s17) e desce-se pela escada. **A Balança Grande** no meio: o prato do
CRIME à esquerda, o da PENA à direita, o travessão travado até o dado de Peso descansar num prato (a regra do capítulo).
- **O CRIME:** um cesto grande, fechado, no prato dele. Na face dele, a **lisa** (a pedra polida das s10 e s15).
- **Cinco cestos fechados**, com o nome talhado, presos de três jeitos (a **amarração**, à vista; legível de baixo com atenção, clara do patamar
  da entrada e pela grade da s17):
  - **UM**, no **braço de ferro do prato da PENA** (a forca que sobe da borda do prato; o cesto pende dela, por fora do prato, como a pedra de baixo
    do Móbile): já pesa na PENA;
  - **CINCO**, no **braço do prato do CRIME**: já pesa no CRIME;
  - **DOIS, TRÊS e QUATRO**, **em V**: duas cordas, uma para um gancho em cima de cada prato. Queimada a perna do CRIME, o cesto balança e assenta no
    prato da PENA; queimada a da PENA, no do CRIME; as duas, cai no chão entre os pratos.
- **A porta:** «PENA IGUAL CRIME CONFIRMADO». Sem «ACENDER N».

### 10.2 O que se lê (espalhado em volta da balança)
- **A lisa** (no cesto do CRIME), esfregada: «CRIME IGUAL TRÊS GRANDE **BOATO**».
- **Os boatos, gastos, talhados nos próprios cestos:** no UM, «UM IGUAL CINCO PEQUENO BOATO»; no QUATRO, um embaixo do outro, «QUATRO IGUAL
  PEQUENO BOATO» e «QUATRO IGUAL DOIS GRANDE BOATO».
- **As confirmadas, com moldura, uma em cada coluna da armação da balança** (dá-se a volta para ler): «UM E QUATRO IGUAL CRIME CONFIRMADO» ·
  «QUATRO E CINCO IGUAL DOIS CONFIRMADO» · «DOIS IGUAL TRÊS CONFIRMADO» · «UM IGUAL DOIS CONFIRMADO».
- **A lei, em cima do altar** (como no Tribunal, a mesma lei no mesmo lugar: o ritual de novo): «DOIS BOATO IGUAL VERDADE CONFIRMADO».
- Todas as palavras já se leem (CRIME s10, PENA s11, IGUAL, E, UM a CINCO, GRANDE, PEQUENO, BOATO, CONFIRMADO, VERDADE). **[narrador]** confere a
  forma e se «CRIME ... BOATO» na lisa prepara o altar sem adiantá-lo (minha leitura: prepara; é a medida do crime que é boato, e a linha 2 do
  altar diz o mesmo da pena).

### 10.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. **Esfregar o giz na lisa do cesto do CRIME:** «CRIME IGUAL TRÊS GRANDE BOATO». O peso do crime é um boato: entra na conta da lei.
2. **Ler tudo:** as quatro confirmadas nas colunas, os três boatos nos cestos e a lei em cima do altar (quatro boatos, contando a lisa; dois são
   verdade).
3. **Deduzir os pesos:** UM 5, DOIS 5, TRÊS 5, QUATRO 4, CINCO 1, o CRIME 9 (a lisa mentia).
4. **Ver a amarração:** o UM pende do braço da PENA, o CINCO do braço do CRIME; DOIS, TRÊS e QUATRO em V. Antes de qualquer fogo, o lado do CRIME
   pesa 10 e o da PENA 5.
5. **Queimar quatro cordas:** a do **CINCO** (cai no chão: o CRIME perde 1); a perna do CRIME do **DOIS** e a do **TRÊS** (caem na PENA); a perna da
   PENA do **QUATRO** (cai no CRIME). **Não** queimar o UM (ele já pesa na PENA).
6. **O dado de Peso no prato do CRIME:** PENA 5 + 5 + 5 = 15; CRIME 9 + 4 + 2 = 15. O travessão assenta, o IGUAL acende e a pedra do altar racha (o
   resto como no Tribunal: empurrar, o dado no nicho, a cena do Eco, a linha 2 a giz no tampo).

### 10.4 Como se deduz
1. **A lisa é boato.** Quem chega das s15 e s17 trata a frase do CRIME como o dado da conta; aqui ela é uma das quatro que a lei conta.
2. **Os dois boatos do QUATRO se contradizem** (um PEQUENO, ou dois GRANDE): no máximo um é verdade.
3. **O triângulo.** Com «UM E QUATRO IGUAL CRIME», a lisa (6), «UM IGUAL CINCO PEQUENO» (5) e «QUATRO IGUAL PEQUENO» (1) se amarram: 5 + 1 = 6,
   então **quaisquer dois deles tornam o terceiro verdadeiro**. Como são exatamente dois verdadeiros, o par não cabe no triângulo: um é do triângulo
   e o outro é **«QUATRO IGUAL DOIS GRANDE»**. O QUATRO pesa 4 (e «QUATRO IGUAL PEQUENO» é falso).
4. **Lisa ou UM?** Se a lisa fosse verdade, o CRIME pesaria 6 e o UM 2 (6 − 4); o DOIS também 2 («UM IGUAL DOIS»); mas «QUATRO E CINCO IGUAL DOIS»
   pede 4 + CINCO = 2: impossível. Então o UM pesa 5, o CRIME 9, o DOIS e o TRÊS 5, o CINCO 1.
5. **A combinação.** O CRIME começa com 10 (o 9 e o CINCO no braço), a PENA com 5 (o UM no braço). Das 216 tentativas (três V de três jeitos, dois
   braços de dois, o dado em dois pratos), uma só nivela: tirar o CINCO, mandar o QUATRO e o dado para o CRIME (13 + 2), o DOIS e o TRÊS para a
   PENA (5 + 10).

### 10.5 Pela régua (a ficha de régua)
- **A ideia (I = 3):** caem três hipóteses das s15 e s17: a frase do CRIME é dado (é boato); queimar põe peso no prato de baixo (o braço TIRA; o V
  vai para o outro lado); a porta diz quantos (não diz). E uma ideia de contas que o capítulo não tinha: o triângulo de boatos (quaisquer dois fazem
  o terceiro) contra a lei. A resposta PÕE peso no CRIME para empatar (o QUATRO e o dado), o contrário do instinto de «aliviar o condenado».
- **Obviedade (O = 2):** (a) o papel não basta: as frases dão pesos, mas não o que cada queima faz; (b) as peças não são usadas como parecem (o
  UM, pendurado no prato da PENA, fica sem fogo; o CINCO, pendurado no do CRIME, é queimado para SAIR); (c) nada diz quantos; (d) a pergunta é «o que cada corda faz?» antes de «qual
  combinação?».
- **Interação (M = 2):** o Fogo muda o peso de três jeitos (pôr de um lado, pôr do outro, tirar); o giz é a porta da lógica (sem a lisa, nenhuma
  resposta); o Peso fecha.
- **Informação (Inf = 2):** a lisa (o giz), os boatos nos próprios cestos, as confirmadas nas quatro colunas, a lei no altar, a amarração clara
  só de cima (o patamar, a grade da s17).
- **Força bruta (F = 3 no limite, com o julgamento no escuro):** N = 216, c ≈ 31 s. Ao acaso ~56 min (≥ 2 × 25); o testador esperto, no escuro,
  ~56 tentativas (~29 min, ≥ 25). **Com o lado à vista no erro (como nas s15 e s17), ~14 julgamentos (~7 min): F cairia para 0** (seção 10.7). A
  margem é pequena; se o Pedro quiser folga, as pernas dos V ficam altas e só se alcançam do patamar da entrada (cada tentativa sobe e desce a
  escada: o testador esperto passa de ~45 min). Não é punição: quem pensou faz o mesmo caminho uma vez.
- **T pensar:** ~20 a 25 min (ler e esfregar ~4; o triângulo e o caso ~8 a 10; a amarração ~3, a 1ª queima mostra para onde o V balança; a
  combinação ~4).
- **Nota 12 → faixa 4.** O ponto mais difícil do capítulo, acima da s16.

**Se a s17 for refeita como o ensaio das amarrações** (seção 9.2, item 2), o braço e o V chegam aqui já conhecidos e a s18 cobra a combinação: o
CRIME boato, a lei sobre o triângulo, os três jeitos de queimar na mesma tentativa, sem «quantos» e no escuro. A nota fica em 11 a 12 (I = 2 a 3).

### 10.6 As armadilhas (todas no verificador)
- **A lisa lida como confirmada** (o hábito): os pesos saem outros e a leitura deixa **5 tentativas igualmente garantidas**: quem nota que sobra
  mais de uma sabe que leu algo errado (e a Casa recusa qualquer uma delas).
- **Sem esfregar a lisa:** nenhuma resposta garantida. **«Boato é mentira» e «boato é verdade»:** nenhuma.
- **O número como peso:** 5 tentativas nivelariam; nenhuma é a resposta.
- **O número antes da coisa lido como nome** («QUATRO IGUAL DOIS GRANDE» como «o QUATRO pesa o cesto DOIS e mais um grande»): contradição,
  nenhuma decisão ou várias tentativas igualmente garantidas, conforme a frase (o verificador roda as três).
- **Ignorar os braços** (queimar o UM o «poria» na PENA): a conta manda queimar o UM em vez do CINCO; com os pesos de verdade a PENA sobe.
- **As duas cordas das s15 e s17:** nenhuma tentativa com duas cordas nivela; a resposta pede quatro.
- **O V ao contrário:** a 1ª queima mostra para onde o cesto balança, antes de qualquer julgamento (o mundo ensina, sem punir).

### 10.7 O erro, o escuro e o porquê **[DECIDIR: o Pedro]**
**A proposta: a Balança Grande julga no escuro.** Quando o dado descansa, a Casa apaga as luzes do salão (2 s): é ali que ela pesa de verdade.
Certo: a luz volta com o travessão no meio, o IGUAL aceso, e a pedra do altar racha. Errado: a luz volta com tudo reposto, **sem mostrar o lado**.
**O porquê fica, mas é da ideia:** (1) cada queima mostra o que faz ANTES do julgamento (o V balança e assenta, o cesto do braço cai fora do prato);
(2) **no escuro do erro, a cal marca os braços dos pratos e as cordas presas neles** (o que pesa em cada prato antes do fogo: a ideia que mais se
erra); (3) a lisa e as marcas estão sempre lá. É o modelo do Tribunal (o fim do capítulo 1 também não respondia por passo).
**Por que:** com o lado à vista, a balança vira o medidor (~14 julgamentos, ~7 min para quem não lê; F = 0); no escuro, ~29 min mesmo para o
testador ideal e ~56 ao acaso (F = 3). Isto muda a decisão 3 de 29/11 («o erro mostra o lado») só para a s18 (e para a s15 em diante, se o Pedro
quiser estender).

### 10.8 Para os outros
- **[motor]** o cesto em V (duas cordas, a queima de uma perna faz o cesto balançar e assentar no prato do outro lado; as duas: cai no chão);
  o cesto no braço do prato (pesa com o prato; queimado, cai fora); o julgamento no escuro com a cal nos braços; a Casa repondo tudo no escuro; o
  peso dos cestos de 1 a 5 (dentro, pedras: um GRANDE e um PEQUENO e assim por diante; só as frases dizem).
- **[cenógrafo]** a amarração legível de cima (patamar e grade da s17) e, com atenção, de baixo; as forcas dos braços como parte do prato (o mesmo
  ferro, a mesma pátina); as cordas em V com os dois ganchos à vista; os boatos gastos nos cestos (o QUATRO com dois); as quatro colunas com
  moldura; a lei em cima do altar; tirar o pano da grade da s17 (§157.5).
- **[narrador]** as frases (forma final, o «CRIME ... BOATO» da lisa); a legenda e o título (SENTENÇA, sugestão antiga); nada de pensamento no
  puzzle; o «Que crime?» do altar continua.
- **Verificador:** quando a sala existir, o rascunho passa a ler o bloco `SALA` dela (como o `verify_c2_cestos` lê a s15 e a s17) e ganha a
  geometria (o alcance do Fogo nas pernas e nos braços, posicionar nos pratos, o que se lê de onde).

## 11. O que o Pedro decide
1. **A régua nova** (seções 2 a 5) e **a curva** (seção 4).
2. **A lista do que refazer** (seção 9.2): refazer s18, s17 e s10; subir s15; subir um pouco s7, s14, s5 e (opcional) s12.
3. **A s18 nova** (seção 10) e **o julgamento no escuro** nela (10.7): muda a decisão 3 de 29/11 só ali (ou da s15 em diante).
