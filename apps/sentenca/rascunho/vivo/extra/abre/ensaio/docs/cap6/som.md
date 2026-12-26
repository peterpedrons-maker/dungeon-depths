# Capítulo 6, «O Silêncio»: o som

> **APROVADO pelo Pedro (24/12):** os sons do Atravessar, do portão PEQUENO, das salas 1 a 4 e a nota do cartão. Não mexer sem pedido dele.

> **Decisão do Pedro (24/12): o capítulo 6 não tem música até o último altar (s15).** Uma nota só, longa e baixa, no cartão «UM ZERO · O Silêncio»;
> depois, só o som do lugar, sala por sala; a música volta no altar da s15. **O tema do Escrivão não toca na s8** (Pedro, 24/12); fica guardado para a s14. Vale para toda sala do capítulo.

Sonoplasta, 24/12. A face ATRAVESSAR (o NÃO), o portão PEQUENO e as salas 1 e 2, atrás de `?cap6=1`. Medido pela sonoplasta e aprovado de ouvido pelo Pedro.
Onde está: `src/scene/audioCap6.ts` (as misturas), `src/scene/audio.ts` (`nao`, `naoVoa`, `cap6`), `src/scene/ambience.ts` (o quarto do capítulo),
`engine/nao.ts` e as salas (as chamadas). Gravações: `tools/build_audio.py`, 32ª leva; créditos em `public/audio/CREDITS.txt`.

## 1. A ideia
O capítulo tira. Os sons são curtos, secos e graves, e o que fica depois deles é mais calado do que antes. Nada é raspado nem estridente. Nenhum som diz se
foi a coisa certa, nem por que o dado não entrou: cada um conta só o que se vê.

**Uma laje só, de três jeitos.** O que a face faz com uma coisa é sempre a mesma gravação: de trás para a frente e cortada (deixa de ser), para a frente e
inteira (volta a ser), começada e presa (espera). O ouvido aprende os três juntos.

## 2. A face (`sfx.nao`)
| o que acontece | o som | por quê |
|---|---|---|
| o NÃO se crava | um baque curto e cheio, sem cauda e quase sem sala; o ambiente se cala 1,6 s | entrou na coisa e não sai |
| a coisa deixa de ser | a laje ao contrário, que cresce e é cortada | o que falta é o silêncio. Se é só um sentido (um peso, uma frase), menos da metade do volume |
| volta a ser | a mesma laje, inteira, com a sala em volta | |
| espera (alguém ou algo dentro) | a mesma laje, que começa e fica presa: dois toques surdos | não chega ao fim |
| bate no CONFIRMADO | duas pedras duras, toque duplo, claro, e a sala devolve | é o único som claro da face |
| bate na rocha, no chão, na lâmina lisa | pedra oca e chata, com um fio do quique de sempre | cravar é grave e morre; isto é médio e quica |
| o eco segura a riscada | o mesmo cravar, fino e pálido, depois do som do eco que nasce | o eco lembra o que o dado riscava |

A recusa e o recomeçar devolvem tudo sem som próprio (quem fala é o erro, como sempre). Um jogo carregado também não soa.

## 3. O portão PEQUENO (`cap6` `portao`)
A grade de pedra descola do fundo, a corrente corre dentro da rocha, a água escorre das barras, e aos 2,6 s (o tempo da subida) ela trava. Por baixo, o
violoncelo de toda porta, uma terça mais fundo e mais baixo. O dado e o controle reagem como numa porta, e o jogo salva; o pó não cai mais na saída da
sala do abismo, que é outra.

## 4. Sala 1
- **A água** entra com o jogador e some na trinca: o fio (`canal`) e a queda dentro da pedra (`bica`, grave). É a última do jogo. Para lá da primeira lâmina ela
  fica com 40% e abafada; enquanto essa lâmina não é, não abafa nada.
- **O ar pela fresta** (`sopro`), só até 9 m.
- **Os passos dos ecos** saem dos ecos desenhados (`ecoRalo.passo`, `c6arte.ts`; `rooms/c6som.ts`), no instante em que o pé toca o chão, até 9 m e só do mais perto. Cada lâmina entre ele e quem ouve abafa.
- **O contrapeso** da placa: a corrente curta e o balanço do elo quando ele desce; só a corrente quando sobe.
- Pisar no fio de água soa a pedra molhada.

## 5. Sala 2 (`cap6`)
- **A calha** pende: o eixo solta, uns elos, ela encosta (0,6 s).
- **As pedras** são a mesma gravação em alturas diferentes. A pequena cai na calha, corre, para em cima da lâmina (a folha soa oca). A grande corre mais grave, com um
  arrasto surdo por baixo, e cai na placa DOIS com o dobro do tempo e o pó.
- **A cunha**: o baque no fundo do vão e uma mordida em cada parede; nada depois.
- **O lugar**: nem água nem ar. Só os passos dos ecos desenhados, como na s1; aqui a parede de rocha também abafa.

## 6. O quarto do capítulo
Até aqui ele herdava o do 5, com água escorrendo e pingando. Agora: nenhuma água, máquina nem caverna, um fio do vento, reverberação curta e sem brilho, e a «respiração» da
Casa não toca no capítulo 6.
**A regra da música** (`SEM_MUSICA`, `ambience.ts`; `engine/ambience.ts`): toda sala do capítulo 6 e todo corredor que dá nela calam a música. Nenhuma sala precisa dizer nada.
- **Entrar:** a música do abismo sai em uns 4 s, já no corredor do portão. **Voltar** ao abismo ou à cidade: uns 14 s de silêncio, e a música de lá começa uma frase nova.
- **A s15 não é exceção:** a música do altar tem a sua faixa (§17), e a regra continua a calar a de sempre. O motor agora garante isso no capítulo 6 inteiro, mesmo que a sala diga `semMusica: false`.

## 7. Medidas (LUFS momentâneo máximo, sozinhos)
Para comparar: a porta de sempre -10, um passo na pedra -28.

| som | LUFS | som | LUFS |
|---|---|---|---|
| cravar | -16 | portão PEQUENO | -16 |
| deixa de ser (com corpo / só um sentido) | -24 / -30 | calha | -26 |
| volta a ser | -22 | a pequena corre / para na lâmina / cai | -22 / -28 / -19 |
| espera | -23 | a cunha | -17 |
| CONFIRMADO | -23 | a grande corre / cai na placa | -17 / -12 |
| pedra nua, a 7 m/s (o quique comum: -24) | -27 | contrapeso desce / sobe | -33 / -36 |
| o eco segura | -27 | passo de um eco, no mesmo lugar | -40 |
| a nota do cartão | -23 | o assobio do recolher (de uma coisa riscada / sempre) | -18 / -8 |

O lugar (LUFS médio): a água da s1 de perto -39, a fresta de perto -38, o meio da s1 -44, a s2 -47 (as salas mais caladas do capítulo 5 ficam entre -43 e -47).
Áudio novo: 94,6 KB (três arquivos).

## 8. O que pode estar fraco
- No celular, a sala 2 parada é silêncio de verdade: o que resta nela está abaixo de 150 Hz.
- Os passos dos ecos podem não se ouvir com barulho em volta. É de propósito.
- A nota do cartão é grave: no alto-falante do celular fica bem mais fraca que no fone.

## 9. Ajustes de 24/12 (aprovado pelo Pedro em 24/12)
- **A nota do cartão** (`notaDoCartao`, `audio.ts`): um Lá grave só, no baixo e no violoncelo do FluidR3_GM, 7 s, que nasce do nada e acaba. As gravações têm 3 s, por isso são três
  arcadas da mesma nota, cada uma entrando enquanto a outra sai. Toca uma vez, junto com «UM ZERO · O Silêncio», e segue o volume da música (desligada, não toca).
- **O assobio do recolher** fica a 30% (10 dB a menos) só quando o dado sai de uma coisa riscada, com ou sem o eco (`naoLarga`, `engine/nao.ts`). Assim se ouve a coisa voltar ou
  esperar, na hora em que ela volta na tela. Em todos os outros recolhimentos ele é o de sempre.
- **A pedra grande** ganhou corpo entre 150 e 500 Hz (de 20% para 45% da energia dela). Continua com o dobro da duração e sem o estalo claro da pequena.

## 10. Salas 3 e 4 (24/12; aprovado pelo Pedro)
As seções 1 a 9 já estão aprovadas. Estas duas salas não têm arquivo novo: tudo sai das gravações que o jogo já tem (`audioCap6.ts`).

**Só um pedaço da frase** (`somePedaco`, `voltaPedaco`; o `Riscavel` diz `pedaco: true`). O cravar é o de sempre. Depois dele, em vez de a coisa ser cortada no silêncio, solta uma lasca:
a mesma gravação do «deixa de ser», com pouco mais que o dobro da altura e metade do tempo, e três fios de pó que escorrem por 1 s, com o desenho. A volta é um encaixe curto, um toque só.

**Sala 3, «Bico Calado»**
- **A lousa:** as quatro peças correm no mesmo trilho (0,23 s por parada) e cada uma para com a sua matéria. A mesa é madeira grossa; a chave, um toque de ferro pequeno; o giz encosta seco,
  sem riscar; o sino é um baque surdo de metal, sem badalar. Vão no mesmo volume (3 LUFS entre a mais alta e a mais baixa), em qualquer casa.
- **O dado largado** numa das três salinhas assenta com um toque grave, igual nas três.
- **Os relevos de SEM e FORA:** pedra pequena que corre e encosta. Na recusa mudam calados.
- **O lugar:** ar parado; dentro das salinhas ele cai mais 6 dB e a reverberação quase some. «Meus ouvidos zumbem»: só dentro delas, a cada 35 a 80 s, um fio de vidro de 4 s, quase
  no limite de se ouvir (`c6ouvido`). Não é um laço.

**Sala 4, «Quarto de Hóspedes»**
- **O lugar** é o mais calado do capítulo. Os passos têm um rabo de eco que desce até o silêncio em uns 3 s.
- **O dado na tábua** é o CONFIRMADO de sempre, igual em todas as linhas, com a cauda da câmara por cima.
- **Antes do pensamento** o ambiente cai: quando o dado bate (o pensamento vem 1,2 s depois), ou 1 s antes, para quem só olha. Nada toca com ele. Quem sai da sala e pensa na saída não tem essa queda.

| som | LUFS | som | LUFS |
|---|---|---|---|
| só um pedaço some / a frase inteira some | -32 / -30 | mesa / chave / giz / sino | -26 / -29 / -29 / -26 |
| o pedaço volta / a frase volta | -30 / -29 | o dado assenta | -31 |
| relevos | -35 | o fio do ouvido | -48 |

O ar parado, já assentado (LUFS médio): a s3 -56, dentro de uma salinha -62, a s4 -69.

**O que pode estar fraco:** o fio do ouvido some no celular e com barulho em volta; o pó do pedaço também é baixo. O dado que assenta é grave, e no celular fica fraco.

## 11. A 4ª história do Contador, «Perguntar Não Ofende» (música e sons APROVADOS pelo Pedro, 24/12; não mexer)
Da família das três primeiras: a mesma orquestra gravada, a mesma sala, e cada som de plano é uma deixa (nenhum relógio próprio). A música está em `src/scene/musicConto.ts`
(`historia4`), os efeitos em `audio.ts` (`contoFx`, os `c4…`). O roteiro: `historia4.md`.

**A frase** (`J`) são seis notas de quem se faz de inocente, que descem e param no SI, um degrau acima do LÁ, onde ela acaba. O degrau é o ponto da parede:

| plano | a nota | o grave | como soa |
|---|---|---|---|
| 2 (2,4 s) | si → lá | desce com ela, mi → lá | acabou, e é uma piada |
| 7 (1,4 s) | o si se parte em si bemol, à esquerda, e dó, à direita | nenhum | os dois pontos |
| 9 (1,8 s) | nenhuma | entra num si bemol: o chão mudou | outra mão |
| 12 (4,6 s) | si bemol → lá | fica no si bemol | acabou, e está errado |
| 14 (5,0 s) | si bemol → lá | desce enfim, si bemol → lá | acabou de verdade, em Lá menor |

| ato | planos | o que se ouve |
|---|---|---|
| 0 | 1 a 3 | a rua de dia, em Lá maior. O pé dela bate no contratempo, no passo do desenho (0,668 s). O livro escorrega no fagote, meio-tom a meio-tom, e um jeito de anca o põe no lugar. No 3, a frase recomeça e o livro no chão a corta; o fagote confessa em duas notas; ela ri, ele ri, e saem lendo em duas vozes |
| 1 | 4 a 6 | a mesma frase, mais de duas vezes mais lenta, uma voz por fila que chega. Quando as cabeças param no alto, só o si, que morre sozinho. A cidade puxa o ar e o segura; aos 5,2 s, um dado posto na pedra; no plano 6, nada |
| 2 | 7 a 9 | os dois pontos; as cabeças que se viram; vento, uma folha, um fio de pó; o grave de pedra |
| 3 | 10 e 11 | por cima dele, a frase do começo, no passo de quem vem contente; os calcanhares a cortam no degrau |
| 4 | 12 e 13 | três toques na laje e silêncio; o cinzel, uma vez; depois a frase desfeita, seis notas cada vez mais longe uma da outra |
| 5 | 14 | a harpa sozinha, com um fio daquele grave; aos 5,0 s, o acorde |

**A lista dos sons, para os planos (`sons` na `LISTA4`, `contosvivos.ts`):**

| plano | ato | sons |
|---|---|---|
| 1 | 0 | `[[0, 'c4rua'], [1.45, 'c4escapa']]` |
| 2 | 0 | `[[0, 'c4rola'], [1.2, 'c4quina'], [2.4, 'c4cai']]` |
| 3 | 0 | `[[1.62, 'c4livro'], [2.05, 'c4ri'], [3.05, 'c4leem']]` |
| 4 | 1 | `[[0.4, 'c4chegam'], [1.5, 'c4glifo'], [1.8, 'c4glifo'], [2.15, 'c4glifo'], [3.34, 'c4glifo']]` |
| 5 | 1 | `[[1.0, 'c4puxa'], [1.8, 'c4alto'], [5.2, 'c4posto']]` |
| 6 | 1 | nenhum |
| 7 | 2 | `[[1.4, 'c4parte'], [3.2, 'c4viram']]` |
| 8 | 2 | `[[0, 'c4vento'], [0.7, 'c4folha'], [3.4, 'c4fio'], [4.45, 'c4atras']]` |
| 9 | 2 | `[[1.8, 'c4voce'], [3.78, 'c4junta']]` |
| 10 | 3 | `[[1.3, 'c4recuam'], [3.33, 'c4vem']]` |
| 11 | 3 | `[[1.0, 'c4pousa']]` |
| 12 | 4 | `[[0.8, 'c4toca'], [1.28, 'c4toca'], [1.76, 'c4toca'], [4.4, 'c4degrau']]` |
| 13 | 4 | `[[0.55, 'c4po'], [2.42, 'c4manta'], [2.85, 'c4alivio'], [3.35, 'c4vao']]` |
| 14 | 5 | `[[0.62, 'c4dobra'], [2.4, 'c4olha'], [2.95, 'c4foge'], [5.0, 'c4fim']]` |

- Os tempos são os do desenho (`T1P`…`T14P`, `perguntar*.ts`). **No 10, `c4vem` tem de vir aos 3,33 s:** a frase anda no passo dele (dois pés por batida, 0,766 s) e leva 3,8 s até o
  degrau; os calcanhares a cortam lá, 1,0 s dentro do plano 11. Se um dos dois planos mudar de tempo, refazer.
- `c4junta` vem 0,42 s antes de os pontos se juntarem, e `c4degrau` 0,2 s antes de o ponto pousar: o som cai no instante certo.
- **Só efeito** (tirar não mexe na música): `c4rua`, `c4ri`, `c4leem`, `c4chegam`, `c4glifo`, `c4puxa`, `c4posto`, `c4folha`, `c4fio`, `c4atras`, `c4toca`, `c4manta`, `c4alivio`, `c4vao`,
  `c4dobra`, `c4foge`. Os outros carregam um trecho da partitura.
- **O fagote** só entra neste filme (`instDoConto`); os outros três usam a lista de sempre.
- A parede de abertura usa o giz de sempre, que segue o traço; a música põe ali só o si, sozinho.

**Medido** (`HISTORIA=4 node tools/conto_audio.mjs <saida> musica,efeitos,tudo`):

| | música | efeitos | juntos | pico |
|---|---|---|---|---|
| história 4 | −26,9 | −39,2 | −26,9 | −8,1 dB |
| as outras três | −26,7 a −27,2 | −35,7 a −39,7 | −26,4 a −27,0 | |

- **O final:** desce no máximo 2,0 dB a cada 0,25 s até −50 dB, sem degrau, e some uns 7 s depois do fim do filme.
- **Os silêncios:** nenhuma nota dos 22,3 aos 32,9 s; o si acaba perto dos 26 s. No plano 8, só vento, folha e pó.
- **Os filmes antigos e o prólogo saem iguais:** diferença máxima de 1 em 32 768 (as histórias 1 e 2 e o prólogo inteiros; da 3, a música).
- Planos 30 % mais longos, 20 % mais curtos, pulados, o último pulado e Esc: a música nunca fica sem fim.

**O arquivo:** `juiz_gente.mp3` (59 KB), 33ª leva de `tools/build_audio.py`; nada novo para baixar.

**O que pode estar fraco**
- **O grave dos planos 9 a 11** quase some no celular; ficam o toque e a frase, e o erro do plano 12 depende também dele (por isso a trompa, o violoncelo e as vozes o dobram mais acima).
- **A respiração** vem de uma pessoa só, em várias alturas: pode soar mais a sopro que a multidão.
- **O riso dele** é de uma gravação antiga, abafada.
- **O silêncio dos planos 5 e 6** é total: quem estiver sem fone pode achar que o som falhou. É o que o roteiro pede.

## 12. Salas 5 e 6 (24/12; sons APROVADOS pelo Pedro, 24/12; não mexer)
Sem música e sem arquivo novo: tudo sai das gravações que o jogo já tem (`audioCap6.ts`, `rooms/c6som.ts`; os três laços do elevador, em `CORRE5` de `audioCap5.ts`).

**Sala 5, «Natureza-Morta»**
- **O ar** é seco e de perto, como papel: reverberação curta e abafada (a da s4 é comprida e clara). De longe em longe (26 a 65 s) uma folha de rocha estala, ou uns grãos escorrem dela (`c6seco`).
- **O elevador da cidade** (`somDoElevador`, a cada quadro, com a altura da laje): a corrente estica e a laje acorda (`c6sai`); corre em dois laços escuros que seguem a velocidade dela
  (`c6ferro`, `c6laje`); no meio do poço o contrapeso cruza (`c6contra`, `c6cruza`); assenta, e a corrente ainda balança (`c6para`). Quem espera no outro andar a ouve chegar de longe.
- **A cidade chega com a altura:** a água dela, a caverna, alguém que escreve a giz, pés de areia. Entra a uns 10 m do alto, e a laje fica mais leve ali para ela aparecer; descendo, some. A
  água, a caverna e o giz são as mesmas gravações da cidade. Nenhum sino: ele é o sinal das histórias do Contador.
- **Na 1ª subida**, a laje do corredor se recolhe na parede (`elevAbre`, 1,3 s). O dado e o controle reagem como a uma porta.

**Sala 6, «Horário de Visita»**
- **A legenda, «Passos que não são meus.»:** parados, os seis não fazem som nenhum, e quem entra só os acha parados. Por isso os passos se ouvem **antes** de entrar, da porta do leste da s5 e no
  corredor: dois andam lá dentro, e param no instante em que se cruza a porta. Só enquanto ninguém andou na frente do jogador e a sala não está resolvida.
- **Os passos dos seis** saem de onde cada um está, no instante em que o pé toca o chão, até 21 m; ouvem-se os dois mais perto **dos que andam**. (Com a regra da s1, quem esperava parado mais
  perto calava quem andava.) Só soam depois de uma lâmina riscada: enquanto se pensa, nada.
- **Dois se acham no lugar de uma lâmina** (`acham`): o ar que se prende, dois panos que se encostam, o ar que se solta, e duas vozes baixas, uma quinta. É igual em todos os encontros.
- **O eco do canto** se ajeita a cada 38 a 85 s, até 7 m (`c6canto`). Os gestos de resposta dele são calados.
- **O ar encanado:** um fio por cima das lâminas, e um pouco mais por onde uma deixou de ser.
- As lâminas, a porta, a recusa e a gema usam os sons de sempre.

| som | LUFS | som | LUFS |
|---|---|---|---|
| a laje sai / corre / assenta | -19 / -27 a -33 / -21 | dois se acham | -28 |
| o contrapeso cruza | -24 | passo de um eco a 4 m / a 8 m, atrás de uma lâmina | -35 / -41 |
| a laje do corredor | -23 | passos antes de entrar | -33 |
| a folha de rocha | -39 | o eco do canto | -41 |

O ar parado (LUFS médio): a s5 -56; no alto do elevador -36; a s6 -52, e -47 ao lado de uma lâmina aberta. (O passo do jogador na pedra: -28.)

**O que pode estar fraco**
- **No celular,** a laje correndo e o ar encanado são graves e quase somem; o eco do canto também.
- **Os passos antes de entrar** duram pouco para quem passa correndo: o corredor tem 4 m.
- **O encontro** é o mais arriscado: as duas vozes podem soar a prêmio, e a sala não quer dizer que foi a coisa certa. Se incomodar, tirar só as vozes: ficam o ar e os panos.

## 13. Salas 7 e 8 (25/12; sons APROVADOS pelo Pedro, 25/12; não mexer)
Sem música, sem o tema do Escrivão e sem arquivo novo: só gravações que o jogo já tem (`audioCap6.ts`, `maquina6` e `lugar6`; `rooms/c6som.ts`).

**Sala 7, «Letra Miúda»: a máquina de leis** (chaves `lei...`)
- **A Casa lê uma linha:** um toque cheio na pedra, e a luz que corre pelas palavras. **A linha riscada:** o mesmo compasso, a pedra oca, e nada corre. Cada linha é um pouco mais grave que a de cima, e
  quem está de costas sabe em qual a Casa vai. A lei virada do avesso (SEM que diz COM) soa como qualquer lei que age.
- **O que a máquina faz** só soa quando algo se mexe: as portinholas batem uma depois da outra (a do quadro é menor e mais aguda); a pedra racha em três estalos e, 0,4 s depois, se desfaz; a que chega
  corre pela boca de trás; em cima da portinhola fechada, ferro oco; na placa, pedra seca no fundo do poço; se a placa já tem uma, bate e rola.
- **Para não cansar:** tudo curto e escuro. Puxando a alavanca várias vezes seguidas, a máquina vai baixando até 70%, e volta inteira depois de um minuto parada.
- **O ar:** recinto fechado, um fio de ar que desce das bocas, e o ferro morno que estala a cada 32 a 80 s, nunca durante a leitura. A tigela de fogo crepita como todo fogo do jogo.
- Saíram os sons emprestados, entre eles o `piece`, que é de passo certo e tocava quando a pedra rachava.

**Sala 8, «Roupa no Varal»: a cena**
- **O giz dela** (`gizDeLonge`): até 4,5 m é o do Sofá, igual. Dali para longe chega pela sala, mais baixo e mais escuro, e ainda se ouve da porta, a 19 m; com lâminas no meio, mais abafado. Só para quando ela
  lê, no ponto, e quando o jogador chega.
- **O Contador** é todo do giz da cabeça dele (`ecoFala`): os pontos batidos; um traço para cada palavra que fica na pedra; um toque igual para cada dedo; a mão no peito; os cinco que se apagam ao fechar; o
  braço que se estica, e que baixa. O toque dele é mais claro e mais cheio que o dela.
- **A conversa** usa os sons do Sofá (murmúrio, giz, manga, giz pousado, mão no giz).
- **O pano dela:** quando para, quando ergue a mão e não escreve, antes do ponto; e o capuz que se inclina para ele. O ponto é a curva do Sofá, e depois o giz calca, uma vez.
- **O lugar:** com os dois ali, nada soa além deles. Depois que se vão, falta o giz: só uma lâmina que assenta, a cada 35 a 90 s.

| som (s7) | LUFS | som (s8) | LUFS |
|---|---|---|---|
| a linha lida / a riscada | -28 / -34 | o giz dela: perto / pelo vão, 17 m / da porta | -32 / -36 / -40 |
| a alavanca | -26 | o Contador: ponto / traço / dedo | -31 / -30 / -32 |
| fecha / abre | -24 / -27 | peito / fecha a mão / braço | -38 / -40 / -39 |
| racha e se desfaz | -24 | o pano / o capuz | -37 / -43 |
| chega / em cima da portinhola / na placa / rola | -31 / -24 / -21 / -31 | a curva / o ponto calcado | -33 / -32 |

O ar parado (LUFS médio): a s7 -56 (sem o fogo); a s8 -67, quase o silêncio da s4. (O passo do jogador na pedra: -28.)

**O que pode estar fraco**
- **A linha riscada** é o som mais baixo da máquina: longe do quadro ou no celular, pode passar despercebida.
- **A pedra na placa e a que se desfaz** são graves; no celular ficam só os estalos.
- **A mão no peito, o braço e o capuz** quase somem no celular. É de propósito que sejam pequenos, e tudo o que contam também se vê.
- **O giz dela não para** enquanto se está longe: quem ficar muito tempo na sala o ouve o tempo todo. Se cansar, abaixar só o de longe.

## 14. Salas 9 e 10 (25/12; aprovados pelo Pedro em 25/12)

Nenhum arquivo novo: tudo é mistura do que o jogo já carrega (`cap6` e `lugar6` em `audioCap6.ts`; o ar em `rooms/c6som.ts`). Saíram os sons emprestados: o arrasto pesado no biombo, o
`piece` (som de passo certo) na lousa e nos cochos, a placa do capítulo 1 a cada braço (fazia o dado se assustar de 2 em 2 segundos) e o sino do Contador.

**Sala 9, «Vista Cansada»: o fogo é o assunto**
- **Cada braseiro no seu lugar** (`osFogos`): por cima do crepitar de sempre, que segue o fogo mais perto, cada um estala de onde está, sempre na altura dele. O que se cala deixa de estalar.
- **Riscado:** depois do som da face, a chama é engolida. **Volta:** pega de novo, menor que um braseiro que se acende. **O frio** acende com o som de sempre; quando a porta acaba de abrir, encolhe
  devagar e se apaga. No escuro da recusa, tudo muda sem som.
- **O biombo** (0,8 s): só o grave da pedra lisa (83% abaixo de 500 Hz), nenhum arrasto; o fim é que conta: ela encosta e o trilho responde. Igual nos três e em todas as paradas.
- **A lousa:** o tampão que sai solta e o furo soa oco; o que entra encosta. O nicho e a gema são os de sempre.

**Sala 10, «Mal Contado»: a máquina que anda sozinha**
- **O peso** é o relógio: um dente a cada 1,5 s, cada um um nada mais grave (de ouvido se sabe se falta muito). Baixo, mas no pátio inteiro e no campo.
- **O sino baixo** é o bronze rachado do capítulo 2, uma oitava abaixo e abafado: curto e torto. O do Contador é claro, longo e bem mais forte.
  Riscado, não é sino: só o peso que bate na pedra.
- **A luz:** os rastros da Casa não têm a harpa nem a celesta do rastro do dado; só a pedra da placa que a recebe, o do leste mais agudo, o do oeste mais grave (`deslizar`, `r` > 1). O fio de luz é o de sempre.
- **O braço** ergue e a pedra corre pela calha o tempo que ela leva; com o cocho vazio, o mesmo braço e nada na ponta. **No cocho**, um toque miúdo no meio das outras; **no campo**, ela cai longe, quica duas
  vezes e o lugar fica com ela.
- **Para não cansar:** da quarta batida em diante, tudo baixa aos poucos, até 70%; volta inteiro se ela ficou um minuto sem bater.
- **A Casa enche:** as oito pedras, dos dois lados. **A porta abre:** a corrente fica frouxa, o peso assenta onde estava, e mais nada bate.
- **O lugar:** alto, com um ar que passa por cima do campo; de longe em longe um dado grande assenta na terra, e um dos três parados se ajeita.
- São chaves do lugar (`lugar4`, `c6conta...`), e não respostas da sala: carregar um jogo logo depois de um dente não toca o resolvido.

| som (s9) | LUFS | som (s10) | LUFS |
|---|---|---|---|
| o biombo | -23 | o sino baixo (o do Contador: -14) | -25 |
| o fogo que se cala / volta / esfria | -27 | um dente do peso | -36 |
| um estalo de braseiro | -40 | a luz na placa | -32 |
| o tampão: sai / entra | -32 / -34 | o braço com pedra / vazio | -32 / -34 |
| | | a pedra no cocho / no campo | -32 / -27 |
| | | a Casa enche / a máquina para | -26 / -26 |

O ar parado: a s10 -49. A máquina toda, uma volta inteira: -32 em média, e uns -35 depois de baixar. (O passo na pedra: -28.)

**O que pode estar fraco**
- **O peso, no celular:** os dentes são baixos e graves; em lugar barulhento, conta-se pelo olho.
- **Os estalos dos braseiros** mostram o lado, não se está na frente ou atrás. Sem fone, no alto-falante do celular, quase não se distingue de qual vêm.
- **A máquina por 25 minutos:** a conta foi feita por medida, não por ouvido. Se cansar, abaixar primeiro o braço, depois os dentes.
- **O peso volta ao alto de repente** no desenho de hoje; a corrente que o ergue soa 0,5 s depois do sino. Se o cenógrafo o fizer subir, combinar o tempo (`contaSino`).

## 15. Salas 11 e 12 (25/12; aprovados pelo Pedro)

> **Aprovado pelo Pedro em 25/12** (salas 11 e 12, a faixa `cap6_salas_11_e_12.mp3`). Não mexer sem ele pedir.

Nenhum arquivo novo. Saíram os sons emprestados da s7 (a pedra que racha) e da s2 (a pedra no vão). As misturas estão em `audioCap6.ts`; o ar, em `rooms/c6som.ts` (`arDoCastelo`, `arDaSeda`, `asFolhas`).

**Sala 11, «Pescoço Duro»: o peso e a altura**
- **A laje que tomba** (0,9 s): geme, desce como uma ponte e bate com a ponta, com o som vindo de onde ela bateu; pedrinhas escorrem. É o maior baque da sala. Mais baixo de longe.
- **A que se parte** é outra coisa: três estalos, e os pedaços que caem cada vez mais fundo, no escuro. Nenhum baque inteiro, porque não fica laje nenhuma. Nem um nem outro diz se foi o certo.
- **A corrente** (`door` `corrente`): o puxão na mão, os elos que correm pelo teto, cada vez mais longe, e, 1,4 s depois, a porta de sempre, abafada, 22 m abaixo. O dado e o jogo reagem como em toda porta.
- **A boca:** a pedra desliza para fora, assenta em degraus (de 1,0 a 1,6 s, com o desenho), a última na água; a onda chega à outra margem. A escada fica.
- **O lugar muda com a altura:** no fundo, abafado e quase calado; subindo, a sala se abre e começa a ventar. Aberta a boca, entram por ela a queda d'água e o ar do abismo, no nível de lá (-32 contra -31): não
  há degrau ao atravessar. De baixo, de longe em longe, uma lâmina estala lá em cima.

**Sala 12, «Papel de Seda»: a pedra fina**
- **A folha riscada** é a laje de sempre, mais aguda, curta e leve (`Riscavel.fina`; `someFina` e `voltaFina`). O dado se crava com o som de sempre.
- **O fogo que passa para trás das folhas:** cada folha que está lá estala ao aquecer, na altura dela, sempre a mesma, e um fio de luz se abre e se vai. Igual com qualquer palavra e dos dois lados. Quando a luz sai,
  três toques menores, sem o fio. O fogo que a Troca leva tem o som da Troca; riscado e de volta, os da s9.
- **O lugar:** um fogo que estala devagar, e quatro que de longe em longe se ajeitam, com o mesmo pano das outras salas. Nada diz que são os últimos.

| som (s11) | LUFS | som (s12) | LUFS |
|---|---|---|---|
| a laje que tomba | -16 | a folha some / volta (a lâmina: -24 / -22) | -32 / -29 |
| a que se parte | -21 | as folhas acendem | -32 |
| a corrente e a porta (a porta de perto: -10) | -20 | a luz sai | -41 |
| a pedra da boca | -18 | | |
| uma lâmina estala no alto | -40 | | |

O ar parado: a s11 -61 no fundo, -43 no alto, -32 na boca aberta; a s12 -66, sem o fogo.

**O que pode estar fraco**
- **A corrente** adianta o desenho: a porta começa a abrir na hora, e o som dela chega 1,4 s depois. De cima não se vê; quem saltasse logo ouviria o fim dela.
- **No celular,** a laje que tomba perde o grave: ficam o golpe e as pedrinhas. A folha que some é curta e baixa.
- **O vento do alto** quase dobra quando a boca abre. É de propósito; se incomodar quem fica por ali, abaixar `naBoca`.

## 16. Salas 13 e 14 (26/12; falta o ouvido do Pedro)

Nenhum arquivo novo. As misturas estão em `audioCap6.ts` (`c6folha`, `c6lajeFunda`, `c6maoDesce`, `c6encosta`, `c6dadoRecua`) e em `audio.ts` (`vozAr`); o ar, em `rooms/c6som.ts` (`arDaFolha`, `arDoLimiar`).

**Sala 13, «Nem Ninguém»: o silêncio mais fundo do jogo**
- **É um lugar, e não o som desligado.** Do ar fica um resto que quase não se ouve. O silêncio aparece pelo passo: quatro paredes lisas devolvem o passo do jogador, claro e repetido, e ele se ouve demais.
  O passo é o de sempre, aprovado; muda só a volta dele (`quarto.passos`, novo, 12 aqui e 4 na s14; ausente = 1, e nenhuma outra sala mudou).
- **A folha** é só papel saindo do chão, sem as notas de achado.
- **A laje** desce em 1,4 s: a pedra lisa da s9 do capítulo 5, com o peso por baixo, e assenta. Sem corrente e sem o violoncelo das portas: a Casa não diz nada. O dado e o controle ficam quietos, e o jogo salva.
- Nada soa sozinho nesta sala, nunca.

**Sala 14, «Passo Curto»: a cena**
- **O giz no ar** (`voz: 'ar'` na fala) é o do Sofá, com um pouco menos de corpo: não há parede embaixo. Só bate, nunca risca. A mão não para, nem antes da última marca.
- **Os passos e o pano dele** são os de sempre: três passos em 1,9 m. **A mão que desce** é um pano, menor que a que se ergue.
- **As costas na parede:** pano e um toque macio na pedra.
- **O dado se encolhe:** um toque pequeno e surdo na mão, também quando se passa rente a ele.
- Nenhum som da cena abre espaço na música (`abre`): o tema entraria baixo e subiria depois.

| som (s13) | LUFS | som (s14) | LUFS |
|---|---|---|---|
| o passo do jogador | -28 | o giz no ar | -33 |
| a folha | -33 | os passos dele | -32 |
| a laje (a porta comum: -10) | -20 | a mão sobe / desce | -37 / -39 |
| | | as costas na parede | -32 |
| | | o dado se encolhe | -39 |

**O tema do Escrivão na s14, medido** (`?tema14=1`; ele não foi mexido)
- **Entra** quando a mão desce, sobe em 0,8 s, e a primeira nota do cravo cai 1,1 s depois do gesto, dentro dos 1,8 s.
- **Sai** quando o jogador deixa a sala: uns 0,8 s depois começa a se desfazer, sem corte, e em 3 s já não se ouve. Até a s15 há silêncio.
- **Toca uma vez só:** no jogo, quem saiu e voltou não o ouviu.
- **Nenhum degrau de volume** ao entrar nem ao sair. No meio, dos 9 aos 11 s, o contrabaixo fica uns 6 dB mais baixo: é a composição de sempre. Aqui se nota mais, porque não há nada em volta.
- **Ele cobre a cena:** fica uns 12 dB acima dos sons dela. O pano e as costas na parede somem, e dos três passos se ouve parte.
- **Recomendação do sonoplasta: sem o tema.** Ele apaga justamente os passos que dão nome à sala, e gasta, pouco antes, a volta da música no altar da s15. O narrador recomenda com (`textos.md` §16.8). O Pedro decide.

**O que pode estar fraco**
- **No celular,** o pano, a mão que desce e o dado que se encolhe podem sumir.
- **A volta dos passos na s13** é forte de propósito. Se parecer banheiro, baixar `passos` de 12 para 8 (`arDaFolha`).

## 17. A música do último altar, «Voltou Igual» (s15; 26/12; aprovada pelo Pedro)
> **A música do último altar APROVADA pelo Pedro (26/12, «A música está ótima!»): não mexer.**


A primeira música em quinze salas. Nenhum arquivo novo. A peça está em `src/scene/music6.ts`; o gancho, em `audio.ts` (`musicaDoAltar`).

**A ideia: a música faz o que a parede faz.** O altar não deu nada; a parede dá um caminho, e o caminho vai dar à sala 1.
- **Volta ao tom do capítulo 1.** Cada capítulo desceu uma quinta (Lá, Ré, Sol, Dó, Fá). Aqui, Lá outra vez.
- **A 1ª fileira é a nota do cartão,** o Lá mais grave. E a peça acaba nela, sozinha.
- **A escada:** uma nota de harpa por fileira, sempre a subir, até o mi. As do acorde ficam a soar, como as fileiras que ficam de fora.
- **A fresta alarga:** Fá maior com a sétima, claro e sem descanso, e o tema do jogo inteiro. Cantam a flauta e o violoncelo, juntos: na música do capítulo 5 eles se revezavam.
- **Os degraus:** o chão sobe um grau por acorde. No capítulo 5 descia. As três notas que lá caíam aqui sobem.
- **Voltou igual:** o tema volta duas vezes, com as mesmas notas; só o chão embaixo é outro. Na última, o violoncelo está sozinho.
- **Não é vitória nem aviso:** sem cadência, sem tímpano, sem subir de volume; o último acorde é uma quinta vazia, nem maior nem menor.
- **Não tocam os sinos nem a celesta,** que são do altar que dá, nem o cravo, que é do Escrivão.

**O gancho (para a sala)**
- `ctx.musicaDoAltar?.('fileira', i, n)`: no quadro em que a fileira `i` (de 0) de `n` sai. A nota toca nesse instante.
- `ctx.musicaDoAltar?.('abre')`: uma vez, quando a fresta começa a alargar. O resto toca sozinho.
- **De 12 a 20 fileiras:** com menos de vinte, a escada salta degraus e chega sempre ao mesmo mi. Não há relógio: fileiras mais depressa, mais devagar ou paradas não a desacertam.
- **Quem carrega o jogo** com tudo aberto não a ouve: não chamar nada.
- **Só soa no capítulo 6.** Quem sai dele a desfaz em uns 4 s. Acabada, fica o silêncio do capítulo; não repete.
- **Volume:** é o da música, sempre o mesmo pela escada, pela sala 1 e pela porta da luz. O narrador pedia que baixasse na sala 1; deixei igual, para não haver queda sem motivo.

**O altar, antes: não acrescentar nada.** Ficam os sons de pedra dos outros altares, iguais, e tira-se só o `altarGlow`. É por o resto ser igual que se ouve o que falta. O dado sai sem som próprio.

**Medido:** −21 LUFS, um pouco acima da música do capítulo 1 (−23). Da última arcada até −50 dB, nunca cai mais de 3 dB em 0,25 s; some em uns 10 s. Da 1ª fileira ao fim, 1min45.

**O que pode estar fraco**
- **Ela quase não muda de volume:** o que cresce é a altura e quem canta. Se parecer pouco para a espera, dar mais flauta e cordas no Dó.
- **No celular** some o Lá grave da 1ª fileira e do fim; fica a oitava de cima, na harpa e no violoncelo.
- **As fileiras** ganharam som de pedra, embaixo da nota (§18).

## 18. Sala 15, «Vinte Passos»: o puzzle (26/12; falta o ouvido do Pedro)
> **Os sons da s15: o Pedro respondeu «Pode» (26/12) à pergunta dos sons e da gema juntos; vale como aprovação dos dois.**


Nenhum arquivo novo. As misturas estão em `src/scene/audioCap6.ts`; quem as chama, `aPorta` e `arDosPassos` em `src/scene/rooms/c6som.ts`.

**A troca na porta: duas alturas que se cruzam**
- **Cada pedra que se move tem uma altura sua, sempre a mesma:** ESCURO a mais grave, depois FOGO, DIZER, TEMPO e SINO a mais aguda (326, 407, 506, 634 e 792 Hz, da mesma gravação).
- **A porta diz as duas, da esquerda para a direita, como estavam antes de trocar.** Levantam-se juntas, correm, e assentam uma depois da outra (0,17 s).
- **A mesma troca ao descer soa ao contrário** sem nenhuma conta especial: as pedras estão trocadas, e a ordem inverte-se sozinha.
- **O arco diz antes as mesmas duas alturas,** perto e leves; a porta responde de longe, com peso. Quem está de costas na escada ouve de onde veio.
- **Não é dica:** só diz quais pedras se moveram, e isso vê-se. Certa ou errada, soa igual.

**O resto da fila**
- **A pedra presa pelo Peso:** o arco fala igual; na porta, um baque só, surdo, sem as duas alturas. Não usa o som do erro.
- **O arco às escuras** não fala: só um toque de pedra muito baixo, quase nada.
- **O pulso do ENTÃO** é o de sempre. O arco entaipado fala quando ele chega.
- **A laje** cede sempre igual, e o ambiente baixa enquanto a Casa ouve. Depois: nada, a porta, ou a recusa de sempre.
- **A porta** desce para dentro do muro em 1,8 s: pedra lisa, o assento no chão, e o violoncelo de toda porta (`ctx.sfx('door', 'muro')`, com as reações de sempre).
- **A lamparina** acende com o som de sempre, e a pedra escrita do arco estala ao aquecer.

**Depois do altar:** cada fileira que sai é só um peso grave, 15 dB abaixo da nota dela; a fresta que alarga, uma pedra lisa e longe. Nenhum dos dois abaixa a música.

**O lugar:** 23 m, seco, sem música. O teto devolve os sons 0,13 s depois. Pela fresta entra um fio de ar, que se ouve mais ao subir. De longe em longe um grão solta-se do alto, nunca com a Casa a ouvir.

| som | LUFS | som | LUFS |
|---|---|---|---|
| a troca, ao pé da porta / do alto da escada | -16 / -19 | o arco fala | -34 |
| a pedra presa | -18 | o arco às escuras | -47 |
| a laje cede | -22 | a fileira / a nota dela | -37 / -23 |
| a porta (a comum: -10) | -13 | a fresta alarga | -29 |

**O que pode estar fraco**
- **As pedras têm um pouco de nota.** Se parecer xilofone, baixar `maq_tecla` e subir `pousa` em `pedras_`.
- **Duas alturas vizinhas** (DIZER e TEMPO) distinguem-se menos que as afastadas.
- **No celular** a pedra presa e a laje perdem o corpo grave.
- **O «resolvido» de sempre toca junto com a porta** e cobre parte da pedra lisa a descer. Os dois juntos chegam ao teto do volume por um instante, como na porta comum (e menos que nela).

## 19. A 5ª história do Contador, «Tamanho Único» (música e sons; 26/12; falta o ouvido do Pedro)
Da família das quatro primeiras: os mesmos instrumentos, a mesma sala, e cada som de plano é uma deixa. Nenhum arquivo novo. O filme está ligado ao jogo (o sino `a5` e o marco `visita6`).
A música está em `src/scene/musicConto.ts` (`historia5`); o giz, em `src/scene/gizConto5.ts`; os outros sons, em `audio.ts` (`contoFx`, os `c5…`); a lista por plano, em `src/ui/conto/filme5.ts` (`sons`).

**O giz: cada traço que se vê tem o seu som,** no instante dele, medido nos quadros. É o giz macio do Sofá: um toque quando a ponta encosta e, nos traços compridos, o giz a correr, escuro.

| quem | o giz dele |
|---|---|
| o 1º, que não se vê | certo, a compasso, igual ao de sempre |
| o 2º, na ponta dos pés | leve, um pouco mais agudo |
| o 3º, o alto | traços compridos e deitados, quase sem bater |
| a 4ª, pequena | picadinho, miúdo |
| o 5º, largo | grosso, grave, devagar |

- **Começa longe,** à direita, no plano 1; chega-se no 2; e cala-se a meio de um traço quando ele chega ao banco.
- **Cala-se sempre da mesma maneira:** no 3, ao segundo toque do 8, ao puxão do 11 e ao toque do 12. A música cala-se com ele.
- **O silêncio do 14** (6,3 s): calam-se o giz, a trompa e o eco da sala. Não há nada durante uns três segundos, até à harpa.

**A música: uma roda.** Uma valsa curta em Sol menor, quatro compassos, que acaba na nota em que começa.
- **O toque no ombro corta-a sempre no mesmo lugar,** no dó do terceiro compasso. **Quem a acaba é o manto:** enquanto passa de uns ombros para os outros soam dó, lá e fá sustenido, no instrumento de quem chega. O sol, onde ela acaba e recomeça, cai quando o giz torna a tocar na parede.
- **Um instrumento por Escrivão:** violoncelo, clarinete grave, corne-inglês (o jogo não tem oboé), trompa. A batida encurta: 0,48 s, 0,38 s, 0,24 s.

| planos | o que se ouve |
|---|---|
| 1 a 3 | só o giz, o pó, os pés e o banco |
| 4 e 5 | o violoncelo diz a roda quando o manto lhe cai nos ombros. Quando a mão foge, volta às três primeiras notas, e outra vez, e nunca passa delas |
| 6 e 7 | quase nada; no 6, dos 3 s em diante, só o giz e os passos dela. A bota cala tudo |
| 8 | a roda, no passo das botas; o toque |
| 9 e 10 | o clarinete; com os pontinhos, a celesta diz a mesma roda, fria e lenta, e não chega ao fim |
| 11 e 12 | corne-inglês e trompa, com os de antes por baixo |
| 13 | todos, a única vez que é grande; os cinco dedos caem nas batidas. Para na nota antes da última |
| 14 | a trompa sozinha, devagar, até ao fá sustenido. Falta uma nota |
| a parede | o Contador fecha a mão: a harpa dá o sol. Por baixo, muito baixo, o violoncelo e o contrabaixo ficam a ressoar com ela até se apagarem, uns 8 s |

**A nota da harpa:** o roteiro pedia-a sozinha. Sozinha é ela que toca; as cordas graves só ressoam por baixo, para o final ter corpo e não ser uma nota magra num celular.

**A sombra não tem dono:** três passos de qualquer pessoa, atrás de nós; o braço dela não se ouve. Nenhum cravo, nada do som do Escrivão, e o quinto conta nos dedos sem o som do Contador. A marca PERGUNTA não soa em lado nenhum.

**Os pés** dos planos 2, 6, 11 e 12 foram contados no desenho (`passada`): cada um soa quando pousa.

**Para gravar outra vez:** `HISTORIA=5 node tools/conto_audio.mjs <saida> tudo,musica,efeitos 1 filme`.

**No jogo:** a última nota vem 1,95 s depois de a parede voltar (`fecho`), quando o Contador fecha a mão na tela; se isso mudar no desenho, muda-se esse número. Na volta à cidade, a gota, a rajada e o respirar da Casa esperam 7 s ou mais, para não caírem em cima dela.

**O sino que chama (`a5`):** o mesmo da praça, cinco badaladas inteiras, uma a cada 2,6 s, cada vez um pouco mais baixas (-24 a -27 dB de outra sala, -20 a -23 na cidade). A última cai aos 10,4 s; a da cidade espera 14 s pela de fora, por isso nunca se misturam.

**Medido (gravação inteira, sem o ganho do vídeo):** juntos -27,7 LUFS, pico -10 dB; a música -27,8; os sons -35,4. O giz quase não tem nada acima de 4,5 kHz (1% ou menos).

**O que pode estar fraco:**
- nos planos 5, 7, 10 e 13 a música cobre parte do giz; num celular ele pode sumir;
- o giz do 2º é o mais claro dos cinco;
- os três segundos sem nada do 14 podem parecer uma falha a quem ouve sem fones;
- todos param de repente na passagem do 13 para o 14 (é o que o roteiro pede).

## 20. Em aberto
- **O tema do Escrivão na s14:** fica sem (26/12). As duas faixas estão feitas (§16), se o Pedro mudar de ideia.
