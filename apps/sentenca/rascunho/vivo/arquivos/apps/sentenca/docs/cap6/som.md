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
- **A exceção da s15:** a sala diz `ambience: { get semMusica() { return !altarAceso; } }`; quando der `false`, a música pode voltar. Ainda não há música composta para
  esse momento: hoje tocaria a do capítulo 5.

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

## 11. Em aberto
- **O tema do Escrivão nas s8 e s14.** Ele não obedece à regra da música: se uma sala o chamar, toca, como nas salas 10 e 15 do capítulo 5. Decidir quando essas salas existirem: o
  tema de sempre, uma versão mais nua, ou nada.
