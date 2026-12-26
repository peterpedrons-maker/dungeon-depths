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
| s2 | 0,9 s de branco cheio, e **o ar corta-se em seco** (−38 para −86 dB num décimo de segundo): só os passos; a luz volta numa sala enorme (2,6 s). As sete linhas: o giz corre quando cada uma entra (nunca por cima da leitura da anterior); a voz que lia (o murmúrio do Sofá) lê-a **do alto da pedra clara**, a começar quando o 1º símbolo acende, um pedaço a cada 0,36 s; quando ela se solta, um sopro macio e uns grãos. Os pedaços da gravação foram igualados em força (`IGUAL`, até 5 dB): **nenhuma palavra pesa mais do que outra**, BOATO e CONDENADO incluídos. A parede abre em 2,4 s. Depois do pensamento a **cadeira vazia respira**: ar que sai devagar e um pó, três vezes, cada uma mais baixa; daí em diante só se vê |
| s3 | quase muda. O giz dele; a parede lê; a frase desbota em pó, sempre igual, sem som de erro. Na PERGUNTA, a manga desce depressa (a única pressa dela no jogo), os pés dela correm na mureta (no máximo cinco por segundo), o pano passa no beiral e a outra mão pousa e segura o peso, a mão fecha-se no giz, e tudo se cala, o fundo da Casa também, até ela apagar |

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
- **Secreto** (versão de 26/12, `docs/cap7/secreto.md`). Nem uma nota até ele arremessar; só o fundo da Casa. **No ar**, o começo do tema, uma vez por lugar, em roda (a harpa dá uma volta aos
  ouvidos em cada um), sempre um tom acima e na voz de outro capítulo: flauta, fagote, clarinete, corne-inglês, trompas no Juiz. No Escrivão a roda perde o peso, e o cravo diz a pergunta de
  sempre, que pára na quarta nota: um dó sustenido. A queda corta tudo. Pancadas; o UM para cima; **silêncio de verdade** (nem cauda, nem o fundo da Casa). Cada trinca acende uma nota, cada
  parede que cai abre um acorde. E lá fora está o **Lá maior: o dó sustenido da pergunta é a terceira dele.** O violoncelo diz o tema (ele); quando se vê quem espera, **a flauta responde**, a voz que no
  Absolver não vem. Seguem as duas pelos créditos, sem corte.

### As deixas do secreto (para quem faz a imagem)
**Os planos não mandam o nome deles, e não é preciso.** Por ordem: `le` (2 vezes), `mexe`, `salta`, `encaixa`, `caderno`, `dobra`, `mao.fecha`, `mao.lanca` (aos 5 s do plano, `LANCA7`; traz já o primeiro lugar),
`ar.lugar` (5 vezes: do segundo lugar ao Escrivão), `cai` (**só nas pancadas**, uma por cada `BATIDAS`; nunca à entrada do plano), `parte`, `para` (o silêncio começa aqui), `trinca` (uma por estalo, no dado e na
parede à vez), `cairdado`, `racha`, `parede` (3 vezes, quando ela **começa** a cair; a pancada vem 1,5 s depois, `CAI7` = `TOMBA`), `fora` (traz já o último plano). O número que elas trazem não se usa: o som conta as vezes.

## 5. O veredito e os créditos
**Uma peça só** (Pedro, 26/12: «se durante o veredito já começar a tocar a música dos créditos, ficaria melhor... seria impactante»). `veredito` traz a duração do cartão; as horas das palavras saem das mesmas
contas do desenho (`palavras7`: `CARD_LINE`, `wordMs`), por isso acompanham a velocidade do texto.
- **O nome entra (0,25 s):** a porta mais pesada do jogo, o timbale, um sino e o Lá mais fundo.
- **Uma nota por palavra, e é a pergunta do Escrivão:** VOCÊ (mi), CONDENADO (fá). A quarta nota, no jogo, parou sempre no ar. **Aqui é a palavra DELE, a pancada maior, e cada final responde com outra:**
  Cumprir desce ao mi (Lá maior), Repetir sobe ao fá sustenido (Ré maior), Absolver sobe ao sol (Dó maior).
- O acorde fica; nos últimos quatro tempos entra a dominante, já no passo dos créditos, e eles começam no tempo forte. Nada é cortado na passagem.

**Os créditos** duram agora o que as páginas somarem (`ROLO_S`, uns 37 s). Mudou a forma, não o andamento: meio tema no Lá do Poço (harpa); o tema no Ré, a passar de mão em mão (fagote, clarinete,
corne-inglês, violoncelo com flauta); dois tempos de nada, o sexto capítulo; e todos. Com mais páginas entra o tema inteiro ao princípio (até uns 50 s), e daí em diante mais uma quinta. As cores são as de
sempre, e **o último acorde continua a chegar com o último glifo**, uma nota por palavra (`fecho7`, igual).
No secreto não há cartão: os créditos seguem o amanhecer, as duas vozes juntas, e as últimas notas, em vez de voltarem para baixo, sobem. Acabam por si.

## 6. Conferido e por conferir
- **Os tempos da arte (26/12), contados no jogo, no navegador, sem erro de página.** Descida: o risco do Contador à entrada (1,45 s); os toques dele; o fim aos 0,70, 2,02, 2,47, 2,94, 3,39 e 4,00 s;
  o tema dela, 11,0 s, uma vez; o braseiro (0,70 ao pé dele, 0,28 a 5 m, 0,07 a 12 m, do lado certo); 27 blocos e as oito coisas. Juiz: o corte 0,9 s depois do branco cheio; as sete leituras 4,1 s
  depois do som de cada linha a entrar, que é quando o 1º símbolo acende (`vem`, 4,4 s); os sete sopros; as sete entradas na parede; a parede aos 47,3 s; a cadeira três vezes. Mão, as duas vezes: a manga, a corrida (dois
  passos, do meio da mureta), o corpo que se debruça.
- **No jogo:** as três salas (cada som soou quando devia, sem erro) e as deixas de Cumprir, Absolver e do secreto, com o pulo e os créditos. Os quatro finais correram inteiros, sem erro, com
  este som ligado. As deixas de Repetir só foram medidas na faixa gravada fora do navegador (o mesmo motor de som).
- **Falta:** o ouvido do Pedro; um celular de verdade (os créditos chegam a ter umas 45 notas a soar juntas); voltar a acertar qualquer plano cujos tempos mudem.
