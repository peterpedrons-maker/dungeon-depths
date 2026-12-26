# O som do capítulo 2, o Peso (fase 1: projeto e demonstração)

Feito pelo `sonoplasta`. Regras de sempre: **gravações reais** (CC0 do OpenGameArt; nenhum oscilador, nenhum ruído gerado), efeitos são
**coisa física** (pedra, ferro, corrente; nada "mágico", `DESIGN.md` §79 e §86), passos com **um som fixo por piso** (pé esquerdo e direito
em ordem fixa). A música do capítulo não é desta parte.

## O que o capítulo 2 pede ao ouvido

Mais fundo no dado: a catacumba é **mais baixa, mais pesada e úmida**; ferro azulado, ferrugem, correntes, contrapesos, o elevador de
contrapeso, placas e balanças (`HISTORIA.md` F2, `DIRECAO_DE_ARTE.md` §9). Em som, isso vira:

- um **ar mais grave** por baixo de tudo (não o vento lá fora, como no capítulo 1, mas água correndo do outro lado da pedra);
- **água**: pinga em qualquer canto (a pedra toda é úmida), às vezes uma gota grande em água funda, e perto das gotas a água **escorre**;
- o **ferro e as correntes** da Casa se mexendo em outras salas, de vez em quando e sempre longe;
- uma **reverberação de teto baixo**: menos cauda longa, mais reflexão de perto, e o eco abafado (pedra molhada não devolve o agudo);
- os **mecanismos do Peso**, claros e pesados, porque são o que o jogador precisa ouvir para entender o que se mexeu.

## 1. O quarto sonoro (o ambiente por capítulo)

Um parâmetro só: **o capítulo da sala** (`Room.chapter`, o campo que o cenógrafo já pôs em `types.ts`; padrão 1). O motor
(`scene.ts`, `ambientSound`) passa o capítulo ao som e `audio.ts` lê a tabela **`CHAPTER_ROOM` em `src/scene/ambience.ts`**:

| | capítulo 1 (como sempre foi) | capítulo 2 |
|---|---|---|
| o "ar" de sempre (o vento grave) | todo | 45% |
| o ar da catacumba funda (`c2_air`) | nenhum | um rio ouvido através da pedra, só o grave (abaixo de ~320 Hz), um pouco mais presente nas salas grandes |
| a água escorrendo (`c2_trickle`) | nenhuma | um fio na sala toda e, perto dos pontos de gota (`Ambience.drips`), sobe, clareia e vem do lado da gota |
| gotas sem ponto de gota | nunca | a pedra toda pinga (de 1,4 a 5 s), muitas lá longe |
| gotas grandes (`drip2`) | nunca | 35% das gotas, em água funda; todas um pouco mais graves |
| ferro e correntes lá longe | nunca | de 28 a 70 s, só em momento calmo: uma grade rangendo, uma corrente numa roldana, ou os dois |
| brilho da reverberação | aberto | abafado em 3,2 kHz |
| cauda longa / reflexão de perto | 1 / 1 | 0,82 / 1,3 (teto baixo, pilares grossos) |

- **No capítulo 1 nada muda**: os valores da linha 1 são os de antes, e os laços novos nem existem (só nascem quando pedidos, e param 4 s
  depois de calarem; conferido no navegador).
- Ao passar de uma sala de um capítulo para a de outro, a reverberação e o ar mudam devagar (~1,5 s).
- O ar e a água **quase não abaixam** quando uma porta abre ou o jogador erra (são graves e baixos, não cobrem nada); as gotas, o ferro longe
  e a Casa respirando seguem as regras de sempre (calma, pausa, o silêncio da música).
- Um capítulo novo é uma linha nova na tabela (o 3 já herda o 2 até ganhar a sua).
- Para ouvir no jogo antes de as salas existirem: **`?quarto=2`** põe o quarto do capítulo 2 em qualquer sala.

## 2. Os efeitos novos (registrados em `audio.ts`, ainda sem sala que os chame)

| nome (`play`) | o que é | duração | de quê |
|---|---|---|---|
| `plateDown` | a placa de pressão afunda: a laje desce raspando, assenta com peso, e lá embaixo a trava de ferro responde e um elo de corrente pula | 0,85 s | porta de pedra (bonebrah), baque de pedra (rubberduck), pedregulho (themightyglider), trava (bmaczero), guincho (bart) |
| `plateUp` | a placa volta: a trava solta, a laje sobe raspando, mais leve, e encosta | 0,75 s | estalo (bmaczero), arrasto (AntumDeluge), pedra (rubberduck) |
| `weightDown` | o contrapeso desce: a corrente corre na roldana cada vez mais depressa, o peso bate no fundo do poço (~2,2 s) e a corrente frouxa chacoalha | 2,95 s | guincho de corrente acelerando (bart), pedregulho, ferro batido (rubberduck), pancada funda, chacoalhar de metal (bart) |
| `weightUp` | o contrapeso sobe: a catraca estala devagar, a corrente range sob o peso e, no alto (~2,3 s), o ferro trava | 2,95 s | catraca (bart), guincho mais lento, arrasto, trava de ferro (rubberduck), trinco (Kenney) |
| `chainRun` | um puxão curto da corrente na roldana | 1,2 s | o laço `chain_run` |
| `liftStart` | o elevador de pedra parte: o freio de ferro solta, o tranco, a corrente estica, a pedra começa a raspar | 1,95 s | portão de ferro (themightyglider), ferro (rubberduck), guincho, porta de pedra |
| `liftStop` | o elevador chega: a corrente freia, a plataforma assenta com todo o peso (~0,8 s), a lingueta cai, pó, a corrente frouxa | 2,25 s | guincho freando, pedregulho, pedra, lingueta (rubberduck), chacoalhar (bart) |
| `scaleSettle` | a balança assenta: o travessão range no pino duas vezes (cada uma menor), as correntes dos pratos tilintam, o fiel encosta no batente | 1,9 s | madeira rangendo duas oitavas abaixo (rubberduck), tilintar (bart), ferro (rubberduck) |
| `heavyDrag` | pedra pesada arrastando, sem baque no fim (quem para a pedra é a sala) | 2,6 s | porta de pedra mais lenta (bonebrah), pedregulho rolando, arrasto, pedrisco |

E três chamadas contínuas, para o que dura o tempo que a sala quiser:

- **`sfx.chain(nível, lado)`**: a corrente correndo na roldana enquanto algo se move (0 = parada, 1 = depressa; mais depressa = mais alto
  e um pouco mais agudo). Chamar a cada quadro enquanto se move; 0 ao parar. Laço de 6 s.
- **`sfx.lift(nível)`**: o elevador andando (o ferro e a plataforma roncando, a corrente por cima). Laço de 9 s. A partida e a chegada são
  `liftStart` e `liftStop`.
- **`sfx.drag(segundos, volume)`**: a pedra pesada por um trecho de até 2,6 s.

Os mecanismos **não abaixam com nada** (são o que o jogador precisa ouvir); só a pausa e o mudo os calam. Contrapeso, elevador e pedra
pesada abrem espaço na música e baixam o ambiente, como a porta. Volumes medidos (pico do volume momentâneo, cada um sozinho, na régua dos
aprovados: porta −13,8, pilar −13,5, porta fechando −19,3, placa do capítulo 1 −20,6, erro −25,3): placa afunda −19,4, volta −21,0;
contrapeso desce −16,8, sobe −16,3; puxão de corrente −22,5; elevador parte −14,3, chega −17,3; balança −21,4; pedra pesada −15,9.

**O passo em pedra molhada**: piso novo **`'wet'`** (em `Surface` e `StepKind`): o sapato de couro na pedra (Fantozzi, as mesmas tomadas da
pedra) com a película de água por baixo (o estalo agudo do passo molhado do rubberduck, baixo), pé esquerdo e direito sempre na mesma ordem.
A **poça** continua o `'water'` de antes (`kit.puddle`).

## 3. A faixa de demonstração

`/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad/cap2/som_cap2_demo.mp3` (88 s, estéreo). Gravada
pelo **próprio motor de som do jogo** (`audioRender.ts`, os mesmos arquivos e as mesmas regras), sem música, no nível real do jogo
(−25,7 LUFS; no jogo, com a música tocando, o ambiente fica ~2,5 dB mais baixo que aqui):

| tempo | o que se ouve |
|---|---|
| 0 a 6 s | **o capítulo 1, para comparar**: pedra seca, o ar de sempre, passos em pedra |
| 6,5 s | **entra o capítulo 2**: o ar desce (o rio atrás da pedra), o eco abafa e encurta, a pedra começa a pingar |
| 8,5 a 12,5 s | passos em **pedra molhada** |
| 14,5 s | um **ferro rangendo** lá longe (às vezes seguido de uma corrente) |
| 16,5 a 21 s | chegando perto de onde **escorre e pinga** (à esquerda): a água sobe; passos molhados e, aos 19,7 s, três na **poça** |
| 23 s / 25,4 s | a **placa** afunda / volta |
| 28 s | o **contrapeso desce** (bate no fundo aos ~30 s) |
| 32,2 s | o **contrapeso sobe** (trava aos ~34,5 s) |
| 36 a 39,5 s | a **corrente correndo na roldana** (contínua, à direita: acelera e para) |
| 41 s | a **balança assenta** |
| 43,8 s | a **pedra pesada arrastando** (2,4 s) |
| 47,8 / 49 a 56,6 / 56,5 s | o **elevador** parte, anda e chega (assenta aos ~57,3 s) |
| 59,5 a 88 s | **um salão baixo e grande, úmido**, só o ambiente: passos molhados (61,5 s), ferro ou corrente lá longe (64,5 e 79,5 s), um puxão de corrente (68,5 s), a Casa respirando (72 s), as gotas e a água |

## 4. Fontes novas (todas CC0, OpenGameArt; licença conferida na página de cada uma)

- **Chain winch sounds**, bart: https://opengameart.org/content/chain-winch-sounds
- **68 Workshop Sounds**, bart: https://opengameart.org/content/68-workshop-sounds
- **100 CC0 metal and wood SFX**, rubberduck: https://opengameart.org/content/100-cc0-metal-and-wood-sfx
- **Door Open, Door Close Set**, qubodup: https://opengameart.org/content/door-open-door-close-set
- **Iron Door**, themightyglider: https://opengameart.org/content/iron-door
- **Mechanical Sounds**, bmaczero: https://opengameart.org/content/mechanical-sounds
- **Sea and river wave sounds** (o rio Vístula), randommind: https://opengameart.org/content/sea-and-river-wave-sounds
- **Water drops**, ceoxblackj: https://opengameart.org/content/water-drops
- E, dos pacotes que o jogo já tinha: os laços de água e o passo molhado do 100 CC0 SFX #2 (rubberduck), os passos do Fantozzi, os
  arrastos (AntumDeluge), a porta de pedra (bonebrah), o pedregulho (themightyglider), as quedas (rubberduck) e o trinco (Kenney).

Créditos em `public/audio/CREDITS.txt`; downloads em `tools/fetch_audio.sh` (5ª leva); recortes em `tools/build_audio.py` (5ª leva). Para
refazer só estes sons: `python3 -I tools/build_audio.py <pasta dos downloads> public/audio c2_air c2_trickle drip2 c2_chain_far c2_iron
step_wet_l step_wet_r plate_down plate_up weight_down weight_up chain_run lift_run lift_start lift_stop scale_settle heavy_drag`.

**Tamanho**: 17 arquivos, 0,52 MB (o maior é o ar, 106 KB, e a água, 94 KB, laços de 18 e 16 s a 48 kbps). O áudio inteiro foi de 3,60 para
4,13 MB (já contando os três instrumentos novos da música do capítulo 2). `AUDIO_VERSION` 10; cache `sentenca-v152`.

## 5. O que falta ligar quando as salas existirem

1. **`Room.chapter = 2`** em cada sala do capítulo (já escolhe o quarto inteiro).
2. **`ambience.drips`** onde a água pinga e escorre (o motor já põe a gota visível, §100); `size` como sempre, ou deixar o motor estimar.
3. **Pisos**: `kit.zone('wet', ...)` no chão úmido (ou a sala inteira `surfaceAt = () => 'wet'`), `kit.puddle` nas poças.
4. **Os efeitos**: acrescentar os nomes novos à lista de `Ctx.sfx` em `types.ts` (hoje ela aceita só os do capítulo 1) e chamar
   `ctx.sfx('plateDown')` etc. nos momentos certos.
5. **O contínuo**: expor `chain(nível, lado)`, `lift(nível)` e `drag(s)` no `Ctx` (duas linhas em `types.ts` e `scene.ts`; o lado é o
   mesmo `panOf` que o motor já usa para as gotas), e chamar a cada quadro enquanto o contrapeso, a grade ou o elevador se movem.
6. Os créditos novos na **tela de Créditos** (`Menus.tsx`, nos três idiomas), quando os sons entrarem no jogo (CC0 não exige, mas o jogo
   credita os autores de efeito).

## 6. Para o Pedro decidir

- **O ar do capítulo 2** é um rio de verdade, bem grave, atrás da pedra. É a camada de mais peso da faixa (~−38 dB sozinho). Se ficar
  presente demais junto da música nova, é um número em `CHAPTER_ROOM` (`air`).
- **As gotas grandes** (35% das gotas) e o **ferro longe** (de 28 a 70 s): mais ou menos raros?
- **O passo em pedra molhada** é uma camada fina por cima da pedra de sempre (o jogador anda nele o capítulo inteiro, então ficou discreto).
  Se quiser mais "água", dá para subir a película.
- Não deu para ouvir: tudo foi escolhido e calibrado por medida (nível, espectro, envelope) e pela comparação com os sons aprovados. A
  **convivência com a música do capítulo 2** (fagote, trompa e pizzicato graves, na mesma região do ar) não foi testada: a música ainda não
  está ligada.

## 7. O fim do capítulo 2: a Balança Grande (s18) e o fecho (06/12; `DESIGN.md` §162)

- **O 1º eco** (`sfx.echoSteps()`, chamado pela passagem de fecho 6,2 s depois do começo do tremor): os três últimos passos que o jogador deu até a
  porta voltam do salão, as mesmas gravações, no mesmo pé e no mesmo ritmo (10% mais espaçado), cada um mais longe; o último se repete 0,40 s depois (a
  assinatura do Eco na troca de face). Nunca um passo que ele não deu (força 0 sobre o Escrivão).
- **A placa subindo do chão** (`'plateRise'`, `plate_rise.mp3`, 1,65 s): o mecanismo solta embaixo, a laje sobe raspando pelo trilho de ferro e
  assenta aos 1,2 s com a lingueta. Pico do volume momentâneo −17,7 LUFS (entre a placa voltando, −20,6, e a porta, −13,4).
- **A pedra do altar:** a mesma do Tribunal, de propósito (o ritual se repete: DE NOVO).
- **O quarto do salão de 28 m** (`rooms/c2salaoSom.ts`; o campo novo `Ambience.quarto` muda o quarto do capítulo só nesta sala): a cauda longa
  inteira e menos reflexão de perto; o **eco do poço** (`shaft`: chão-teto-chão, 0,165 s, e parede-parede, 0,118 s, abafados e repetindo baixo); o
  ar lá em cima (um fio de vento grave, o ar da borda da galeria do Mirante; o ar frio da boca do atalho da s5, de perto); a gota da varanda na poça
  do canto do fundo; gotas mais longe e maiores; o ferro da Casa um pouco mais vezes (de 22 a 55 s).

**A faixa de demonstração:** `docs/cap2/som_fim_cap2_demo.mp3` (75 s, estéreo, −25 LUFS: o nível do jogo), gravada pelo próprio motor de som do jogo (`audioRender.ts`), sem
a música do jogo (só o «O Poço» do cartão, que entra no fecho como no jogo):

| tempo | o que se ouve |
|---|---|
| 0 a 10 s | **o salão como era** (o quarto do capítulo 2, «teto baixo»): seis passos de pedra |
| 10 a 26 s | **o salão agora**: seis passos (a cauda longa e o eco do poço); andando para o canto do fundo, a gota da varanda chega pela direita (16 a 22 s), três passos na poça (19,3 s); perto da boca do atalho da s5, o ar frio (22,5 a 25,5 s) |
| 27 s | a placa **antes** (`plateUp`) |
| 29,5 s | a placa **agora**, subindo do chão (`plateRise`) |
| 33,5 / 36,5 s | a pedra do altar racha / é empurrada e desce (sem mudança: a rima com o Tribunal) |
| 41 a 49 s | **o 1º eco sozinho**: quatro passos; 4,5 s depois, os três últimos voltam, cada um mais longe, e o último de novo |
| 50 a 75 s | **o fecho inteiro**, nos tempos do jogo: quatro passos até a porta (o primeiro na placa); a face do Eco na mão (52,2 s); a Casa pende (53,1 s); os passos voltam (59,3 s); o «O Poço» entra; o giz da linha 2 no cartão (63,8 s) |

## 8. Os sons que faltavam no capítulo 2 (08/12; `DESIGN.md` §180)

Antes de o capítulo ir para todos: cada evento do Peso que tocava um som emprestado (ou nenhum) ganhou o dele, no mesmo estilo (pedra, ferro,
corrente, corda; nada «mágico»), dos mesmos pacotes CC0. Nenhuma mudança de tempo, peso, colisão ou lógica: só a chamada do som no evento que já existia.

**O achado maior: o baque chegava 2,2 s atrasado.** O `weightDown` era «o contrapeso desce»: 2,2 s da corrente correndo e o baque só no fim. Mas as
salas o tocam **no instante do pouso** (16 lugares: a grade que fecha, o braseiro na areia, o cesto no prato, a pedra no fundo do poço, a roda no
batente): o jogador via a peça bater e ouvia 2,2 s de corrente e depois o baque. O arquivo agora é só o baque (as mesmas gravações, no mesmo nível);
a corrente correndo continua sendo o `chainRun`, que as salas já tocam quando a peça arranca.

| nome (`play`) | onde | o que é | arquivo |
|---|---|---|---|
| `gateSill` | s1 | a sapata de ferro da grade do par pousando na soleira: ferro em ferro, curto, as barras estremecendo e a chapa afundando no caixilho (por cima do baque da grade) | `gate_sill.mp3`, 0,7 s |
| `panMove` | s2 | o prato grande andando: o travessão geme no pino, a coluna corre na guia de ferro, o ferro todo ronca, as correntes | `pan_move.mp3`, 1,7 s |
| `panStop` | s2 | o prato (que é chão) bate no fim do curso com todo o peso; com `key` `'nivel'`, a balança parando nivelada (mais leve, com o assentar da balancinha) | `pan_stop.mp3`, 1 s |
| `stoneFall` | s5, s8, s9, s13, s14 | a pedra pendurada caindo na pedra. Duas tomadas (o baque cheio; pedra em cima de pedra, mais seca); as que caem quase juntas viram uma cascata que alterna as tomadas, cada uma menor; o estalo seco no ataque faz o X da s5 (duas barras a 70 ms) soar como dois baques | `stone_fall.mp3`, 2 × 0,9 s |
| `ropeSnap` | s5, s7, s8, s9, s12 a s15, s17, s18 | a corda que o fogo comeu arrebenta, no instante em que a peça começa a cair: dois estalos de fibra no fogo, a fibra rasgando, a corda cedendo, a ponta chicoteando | `rope_snap.mp3`, 0,5 s |
| `latchShut` / `latchOpen` | s11 (C8) | a lingueta da lousa velha trava a placa embaixo / solta (logo depois a placa sobe com o `plateUp` dela). Era o grampo da Ponte de Frases | `latch_shut.mp3`, `latch_open.mp3` |
| `troughTip` / `troughStop` | s6, s16 | a calha da gangorra sai do batente (a pedra raspa no eixo, 0,5 s) e bate no outro. Era a pedra arrastando inteira (2,6 s) tocada só quando ela já tinha parado | (trechos de `heavy_drag` e `stone_fall`) |
| `stoneSlide` | s14 | um pequeno descendo a calha do funil (0,4 s). Era a pedra arrastando inteira, 2,6 s, a cada pequeno | (trecho de `heavy_drag`) |

E:
- **A corrente das rodas correndo o caminho todo** (`ctx.chain(nível)`, novo e opcional no `Ctx`; `pesoRoda.ts` chama a cada quadro em que a roda anda;
  `Sfx.chainHold`): o laço `chain_run` que já existia, entrando devagar depois da partida. Antes, a partida (1,2 a 1,95 s) e depois silêncio até o
  freio: na s3 o píer anda 5 m, e na s9 a manivela leva a gaiola 8,8 m (~7 s). Vale para a s3, s8, s9, s13 e s15; a manivela da s9 também chama.
- **A pedra que cai NA placa** (s5, s13 e a pedra de baixo do Móbile) continua chamando `'plate'` (o dado reage a ele: o susto e a fala da placa), com
  `key` `'pedra'`: o motor toca o baque da pedra em vez da placa do capítulo 1 com o tímpano.
- **Duas placas no mesmo quadro** (uma barra de pedra caindo em cima de duas) tocam um `plateDown` só (dois iguais juntos dobravam o volume).
- **A lona da C8** pega fogo com o som do pano (o mesmo do cap. 1), não o do braseiro.

**O que ficou como estava** (já estava bom): o `chainRun` e o `weightDown` das grades (`makeGate`), a partida e o freio das rodas (`liftStart`,
`liftStop`), as balancinhas (`scaleSettle`), as placas (`plateDown`, `plateUp`), a porta, o `piece`, o erro, as quedas no prato (s12, s17, s18, que
continuam com o `weightDown`, agora no tempo certo), o elevador da s9 pela roda, o móbile (`pesoMovel`), o fim (s18).

**Volumes** (pico do volume momentâneo, cada um sozinho, pelo motor, no quarto do capítulo 2; a régua: placa afunda −19,5, corrente −22,5, balancinha
−21,4, peso batendo −18,1, grampo −18,7): soleira −19,3 (junto do peso batendo); prato andando −21,0; fim do curso −18,0, nivelada −21,5;
pedra caindo −19,1; corda −21,2; lingueta trava −19,3, solta −20,8; calha saindo −22,4, batendo −21,6; pequeno na calha −23,1.

**A faixa de demonstração:** `/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad/sons_cap2/sons_cap2_demo.mp3`
(a ordem dos sons está no `DESIGN.md` §180).

**Fontes:** as mesmas da 5ª leva (rubberduck, bart, qubodup, themightyglider, bmaczero, Kenney, AntumDeluge); três downloads novos da página das
travas (Mechanical Sounds, bmaczero, CC0: https://opengameart.org/content/mechanical-sounds): `rattle1.wav`, `lightclunk2.wav`, `squeakyclick2.wav`.
Créditos em `public/audio/CREDITS.txt`; downloads em `tools/fetch_audio.sh` (8ª leva); recortes em `tools/build_audio.py` (8ª leva). Para refazer:
`python3 -I tools/build_audio.py <pasta dos downloads> public/audio weight_down gate_sill pan_move pan_stop stone_fall rope_snap latch_shut latch_open`.
Sete arquivos novos, 55 KB; o áudio inteiro foi de 4,15 para 4,19 MB. `AUDIO_VERSION` 13 (o cache do `sw.js` não foi mexido: sobe no commit).
