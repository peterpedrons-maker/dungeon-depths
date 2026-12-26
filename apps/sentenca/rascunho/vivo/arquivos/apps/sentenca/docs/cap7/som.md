# Capítulo 7, «O Veredito», e os quatro finais: o som

Sonoplasta, 26/12. Atrás de `?cap7=1`. **Falta o ouvido do Pedro:** tudo isto foi medido, ninguém ouviu ainda.
Onde está: `src/scene/audioCap7.ts` (as misturas das três salas), `src/scene/rooms/c7som.ts` (o ar delas e quando cada coisa soa), `src/scene/audioFim7.ts` (os sons e o ar dos finais),
`src/scene/music7.ts` (a música dos finais e dos créditos), `src/scene/audio.ts` (`final`, `fundo7`). Uma gravação nova só: `c7_respira.mp3` (20 KB; `tools/build_audio.py`, 34ª leva). O áudio
inteiro passa de 6,98 para 7,00 MB. `AUDIO_VERSION` 39.

## 1. A ideia
O capítulo não tem música, e a pedra vai-se embora com o som dela. O que fica é giz, uma voz que lê, e o **fundo da Casa**: o ar grave que esteve ligado no jogo inteiro. Seis capítulos de
perguntas e um calado; a primeira nota é a resposta dele. Nenhum som das salas diz se uma palavra serve ou não serve.

## 2. As três salas
| onde | o que se ouve |
|---|---|
| s1, o patamar | a coluna de luz é a garrafa soprada da música «O Poço», sempre a mesma nota. O Contador **risca-se na parede** quando se entra (uma corrida de giz, do tamanho do desenho); bate um toque de giz a cada 0,6 m, até 35. No passo que ele não conta: baixa a cabeça (0,7 s), a mão passa quatro vezes (2,0; 2,45; 2,95; 3,4 s), e os pontos caem em pó na segunda |
| s1, a ida | cada trecho tem o ar do capítulo dele, e uma vez, muito longe, a mecânica desse capítulo (fogo, peso, eco, troca, deslizar; no sexto, nada). Cada trecho soa menos que o anterior. O braseiro do nicho crepita a quem passa. Quando se dá com ela na mureta, **o tema dela, ao longe**, uma vez só (11 s, a metade do volume de sempre), e cala |
| s1, a volta | a galeria desfaz-se do fundo para ele: um toque de giz (a junta que acorda) e, meio segundo depois, o corpo de uma pedra que larga a parede, longe e abafado primeiro, ao pé dele a meio, e atrás no fim. Um a cada metro e pouco, nunca a compasso; aos 27 m já não há mais. Oito coisas, a 2,3 m, soam uma última vez ao que são e ficam palavra em 1,2 s. **O passo passa de laje a giz** entre os 11 e os 19 m, onde os degraus se soltam. As paredes deixam de devolver o som, e dos 37 aos 21 m da luz o fundo da Casa sobe com o branco |
| s2 | 0,9 s de branco cheio, e **o ar corta-se em seco** (−38 para −86 dB num décimo de segundo): só os passos; a luz volta numa sala enorme (2,6 s). As sete linhas passam, e a voz que lia (o murmúrio do Sofá) lê cada uma, um pedaço por símbolo. A parede abre em 2,4 s. Depois do pensamento a **cadeira vazia respira**: ar que sai devagar e um pó, três vezes, cada uma mais baixa; daí em diante só se vê |
| s3 | quase muda. O giz dele; a parede lê; a frase desbota em pó, sempre igual, sem som de erro. Na PERGUNTA, a manga desce depressa (a única pressa dela no jogo), os pés dela correm na mureta, a mão fecha-se no giz, e tudo se cala, o fundo da Casa também, até ela apagar |

Os tempos da mão (`c7mao_1`, `c7mao_2`) são os da mão dela, `rooms/maoDela.ts` (`fecha`). 1ª vez: a manga aos 0; fecha 1,0; esfrega 3,6 e 4,23; os dedos 5,08 a 5,55; sobe 5,7. Da 2ª em diante: fecha 0,3;
esfrega 1,1 e 1,73; os dedos 2,54 a 2,77; sobe 2,85. Se ela mudar, muda aqui. Os outros sons das três salas saem do relógio da própria cena, ou da mesma conta do desenho.
Três coisas novas no motor: `corta` na mesa (o ar do lugar cala-se em seco), o tema do Escrivão a metade só no capítulo 7 (`escTick`), e o `giz` do passo.

## 3. Como os finais falam com o som
`q.som('nome')` nos planos chama `sfx.final(id, nome, força)`. Cada nome pode trazer três coisas: um som, um trecho de música e o ar do lugar. A música não tem relógio próprio: vai de deixa em
deixa, por isso não se desencontra num aparelho lento. Quem segura para pular manda `pula`: o que estava a tocar some e o último plano entra com o som dele. A tela dos créditos
manda `rolo` (com quantos segundos vai durar), `glifo`, `palavra0..2` e `fim`. O tema do Escrivão não toca nos finais: a pergunta dele está escrita dentro da música de cada um.

## 4. A música de cada um
- **Cumprir (Lá).** Uma nota grave comprida. O ponto desce um degrau, e a música também (fá, mi). A pergunta do Escrivão, no cravo, pára onde sempre parou, e essa última nota cai com o giz
  pousado. Duas sombras: o violoncelo, e uma segunda voz que se põe ao lado. A Casa inteira outra vez: a única hora em que é grande. Na cinza, a pergunta torna e, pela primeira vez,
  **assenta**. Acaba em Lá maior.
- **Absolver (acaba em Dó maior).** «Voltou Igual»: a escada corre com o risco; com o dia, o tema a duas vozes, flauta e violoncelo. No manto a flauta sobe sozinha; na subida vai sempre um
  passo à frente dele. Lá fora a música cala-se. No caderno o violoncelo diz o tema, e onde ela respondia não vem ninguém. Acaba.
- **Repetir (acaba em Ré maior).** «O Poço». O Juiz não faz som. O tema escreve-se por cima de si próprio, cada vez mais depressa, e cai. No fundo, a mesma pergunta do primeiro dia; ele diz
  «Sim.», e a nota que nunca se resolvia sobe. A mão sacode, lança, e o tema acaba num acorde aberto. No preto, só o dado, **cortado antes de parar**.
- **Secreto.** Nenhuma música. O fundo da Casa cresce devagar até se ouvir como uma nota; sobe quando ela racha; desce a cada batida; e acaba quando ela pára. Depois, silêncio de verdade, e a
  respiração dele.

## 5. Os créditos
Uma peça só, com três cores. É a viagem inteira: o tema do jogo no tom de cada capítulo e na voz dele (harpa, fagote, clarinete, corne-inglês, violoncelo com flauta), e o que cada um trouxe
fica a tocar por baixo dos seguintes. No capítulo 6, silêncio. E depois todos. A cor: Cumprir tem o cravo e desce até ao Lá maior; Absolver tem o coro e vai dar ao Dó; Repetir belisca as cordas
e vai dar ao Ré. Os créditos duram agora entre 90 e 106 s em qualquer tela (antes iam de 68 s no PC a 116 s no celular), a peça estica ou encolhe para acabar com eles, e **o último acorde só chega com o último glifo**, uma nota por palavra. Quem apressa os créditos ouve o mesmo fecho.
No secreto: o vento, o dia, um pássaro de vez em quando, e uma vez a harpa sozinha com o tema, que em vez de voltar para baixo sobe.

## 6. Conferido e por conferir
- **EM PAUSA (26/12, acerto aos tempos da arte):** a descida e o Juiz estão acertados no código e medidos na faixa gravada fora do navegador; **falta contá-los no jogo**. A mão da PERGUNTA
  vai ser refeita: os tempos de `c7mao_1` e `c7mao_2` acima são os da mão de 26/12, 13h, e voltam a ser acertados quando a nova chegar.
- **No jogo:** as três salas (cada som soou quando devia, sem erro) e as deixas de Cumprir, Absolver e do secreto, com o pulo e os créditos. Os quatro finais correram inteiros, sem erro, com
  este som ligado. As deixas de Repetir só foram medidas na faixa gravada fora do navegador (o mesmo motor de som).
- **Falta:** o ouvido do Pedro; um celular de verdade (os créditos chegam a ter umas 45 notas a soar juntas); voltar a acertar a mão da s3 e qualquer plano cujos tempos mudem.
