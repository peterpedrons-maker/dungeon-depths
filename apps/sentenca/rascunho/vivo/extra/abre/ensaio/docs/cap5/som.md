# O som do capítulo 5, o Deslizar (sonoplasta, 23/12)

> **Aprovados pelo Pedro em 23/12:** os sons das salas 5 («Ferro-Velho») e 6 («Água Parada»). Não mexer sem pedido dele.

> **Aprovados pelo Pedro em 23/12:** os sons das salas 7 («Boca Seca») e 8 («Com Licença») e os da cena do Escrivão na s8 (a faixa de 65 s). Não mexer sem pedido dele.

> **APROVADO pelo Pedro em 23/12** (a faixa de 48 s: o gesto, a cadeia, as salas 1 e 2). Não mexer sem pedido dele.

Regras de sempre: **gravações reais** (CC0 do OpenGameArt e os instrumentos do FluidR3_GM), som de coisa física. Aqui a pedra é lisa e molhada: **nada raspa** (nenhum
arrasto de pedra entrou). O som diz **quando** e **de que lado** uma peça aconteceu, nunca se era a hora dela. A música do capítulo tem a parte dela, no fim. Só com `?cap5=1`.

## Onde está cada coisa

- **As misturas:** `src/scene/audioCap5.ts`: `deslizar` (o gesto e a cadeia) e `cap5` (as salas: `ctx.sfx('cap5', chave, onde)`).
- **Quem chama o gesto:** `src/scene/engine/entao.ts`: `sfx.entao(evento, lado, rastro)`, e a cada quadro `sfx.entaoCorre` (o dado correndo) e `sfx.entaoLuz` (a luz correndo). Uma sala nova do
  Deslizar já soa sem escrever nada; ela só dá o som do que as peças dela fazem.
- **O lugar:** a linha 5 de `CHAPTER_ROOM` (`ambience.ts`) e `Room.ambience` de cada sala.
- **Os arquivos:** seis `c5_*.mp3` (84 KB), 22ª leva de `tools/build_audio.py`, sem download novo; a beira trouxe mais dois (50 KB), 23ª leva; a s3, mais dois (43 KB), 24ª leva. Decodificam com os do capítulo 4, só na metade de baixo do mundo.

## O gesto

| evento | o que soa |
|---|---|
| `pousa` | a pedrinha do dado em pedra molhada: começou um rastro |
| `sai` e o laço | um toque que o solta, e o deslizar: água em filme e um corpo liso por baixo. Segue o dado de um lado ao outro e cala com ele |
| `para` | um toque macio, e a água que o alcança |
| `nao` | dois toques surdos, presos. Sempre iguais: não diz por quê |
| `apaga` | a água se fecha por cima da luz (0,8 s, o tempo do desenho) |

## A cadeia: ouvir a ordem

- `parte`: uma harpa baixa quando a luz sai da primeira peça. Enquanto ela corre, um fio de vidro quase inaudível, do lado em que está; some quando ela morre ou chega ao fim.
- `chega` (uma peça aconteceu): pedra, vidro e uma nota de celesta, 0,3 s, do lado da peça. É o único som forte da cadeia.
- `passa` (um marco): uma gota só, 17 dB abaixo. Conta o caminho sem se confundir com uma peça.
- **Cada rastro tem a nota dele, sempre a mesma:** o do dado, Lá; o que o eco segura, Mi, uma quarta abaixo. Dois que correm juntos se separam pelo ouvido. A nota não sobe com a ordem:
  subir soaria como «está indo bem».
- **A luz que morre numa peça já ligada não soa:** nada aconteceu.
- **Não cansa:** depois de seis chegadas em 12 s (um laço de placas), elas baixam até 5 dB. E a cadeia só soa na sala em que o jogador está (o eco pode segurar um rastro na sala de trás).
- **Medido** nas duas soluções, acima de 700 Hz: cada chegada salta 25 a 37 dB sobre o que soava; na s2 as cinco vêm a 0,8 s ou mais uma da outra, as do norte 10 a 14 dB mais fortes à
  esquerda e as do sul 10 a 16 dB mais fortes à direita (de quem olha para o leste).

## As salas

| chave | sala | o que é |
|---|---|---|
| `alavanca` | s1, s2 | ferro: a lingueta solta, o braço cai e trava aos 0,35 s. Era o som de uma placa de pedra |
| `brasa` | s1 | a chama pegando, curta, do lado do braseiro. A mesma para todos |
| `palavra` | s2 | a brasa no talho da laje, quase nada. A mesma para todas |
| `portao` | s1 | corrente e lingueta, 1,8 s, com a porta de sempre |
| `pedra` | s2 | a corrente pega o peso, a pedra descola do molhado e pinga; aos 1,6 s o elo morde |

- **s2:** o som da porta soa agora quando ela começa a abrir (com a pedra já em cima), não junto com a pedra. O tempo da cena não mudou.
- **Se a sala mudar de duração** (o braço, 0,35 s; a pedra, 1,6 s; o portão, 1,8 s), refazer o som.
- `ctx.sfx('spread')` não tem lado: numa peça da cadeia, use uma chave de `cap5`. E nunca `ignite` (queima o dado e apaga o rastro).

## O lugar

- **O quarto do capítulo:** um fio de água escorrendo em toda parte, gotas (metade delas longe, lá embaixo), nenhuma máquina, a pedra lisa que devolve claro e de perto; por trás, o vazio.
- **s1:** a água nos dois sulcos (some a 8 m) e a queda do abismo, só o grave, vinda do sul.
- **s2:** nenhuma água dentro; a queda, mais perto. Quem anda para o sul a ouve crescer.
- **Passos:** pedra molhada no chão, pedra e degrau no patamar.
- **Volume:** o ambiente fica entre −34 e −37 LUFS, 7 dB ou mais abaixo de um passo.

## A beira, s4 (23/12; APROVADA pelo Pedro em 23/12: «Estao todos bons»; não mexer sem pedido dele)

A sala mais aberta do capítulo até aqui, e um respiro: o lugar fala sozinho.

| o que | como soa |
|---|---|
| o ar do abismo | a fonte nova `sopro`: o vento de sempre a pouco mais de meia velocidade, grave, na linha da borda. Enche e esvazia devagar; perto da borda clareia. Uma rajada rara |
| a queda | a cachoeira que sai da pedra debaixo dos pés, ouvida de onde bate, 24 m abaixo. Junto da parede a borda a tapa e fica o grave; na borda ela se abre (`ouveQueda`) |
| o fio d'água | a fonte `bica` ao longo do rego, da parede à borda |
| `c5gole` | «A água demora a cair.»: a cada 7 a 13 s um gole passa pela quina da borda, e 2,2 s depois bate no lago, longe. Só num momento calmo, e nunca com o sino |
| a tocha da escada | o fogo de sempre: o motor já a fazia soar, e foi só conferida (0,5 na escada, 0,03 no meio da beira) |
| `tampa` (s1) | a madeira descola, a tranca pula nos grampos, as pranchas gemem; aos 1,3 s encosta, aberta, na gola de pedra. **Se a tampa mudar de duração, refazer** |
| o dado que cai | no lago, `dadoAgua`; na pedra, `longe5`. A sala diz a cada passo do voo que ele está lá embaixo (`dadoFundo`), e aí as batidas, o rolar e o parar dele não soam mais na mão do jogador. O motor do dado não mudou |
| o sino (`a3`) | o mesmo do capítulo 4. Com três badaladas ou mais, o vento e as águas ficam baixos até a última, e nenhuma rajada passa por cima |

- **Medido:** o ambiente vai de −36 LUFS junto da parede (o das salas 1 e 2) a −32 no meio e −28 na borda. Na borda ele passa do limite de 7 dB abaixo de um passo, mas é quase todo grave: de
  900 a 4000 Hz, onde o passo mora, fica uns 9 dB abaixo dele (nos silêncios da música, o ambiente todo sobe mais 2,5 dB). Cada badalada entra 9 a 13 dB acima do vento (350 a 900 Hz). O lago responde ao gole 5 a 9 dB acima do ambiente.

**O que ficou fraco**
- **O sopro quase não existe no alto-falante do celular:** 60% dele está abaixo de 150 Hz. Ali a beira se conta pela queda e pelo fio.
- **O gole não se vê:** o fio desenhado corre sempre igual. Se incomodar, ou o desenho engrossa junto, ou o gole sai.
- **O dado na pedra é o mais abafado dos sons novos:** perto de uma rajada, pode sumir.
- **O controle ainda vibra e o dado ainda é leve na mão** quando ele bate lá embaixo: isso é do motor do dado.
- (A tampa tinha perdido o que vinha junto com o som de porta. Devolvido em 23/12: o controle treme e o dado reage, em `engine/roomctx.ts`; o salvamento, em `scene.ts`.)

## Frio nos Pés, s3 (23/12; APROVADA pelo Pedro em 23/12: «Sons aprovados»; não mexer sem pedido dele)

A sala não tinha som próprio: usava a placa, o contrapeso e a alavanca de outras salas. Agora soa o que se vê mexer: ferro e pedra. **Nenhum som diz se a conta fechou.**

| chave de `cap5` | o que é |
|---|---|
| `pino` e `foge` | o pino afunda na gola, do lado dele; a corrente sem peso foge para o teto em cima do prato, cada vez mais depressa (0,45 s, o tempo da queda) |
| `cacho1`, `cacho2`, `cacho3`, `cacho5` | as pedras no prato de ferro: uma é um toque só; duas e três, dois toques colados (o de três, mais grave); cinco, cinco toques em 0,17 s e o quadro que estremece |
| `pende` e `assenta` | o travessão range quando sai do lugar e assenta quando para. **É o mesmo assentar nivelado ou pendido**, 8 dB abaixo do ranger |
| `encosta` | o prato no chão: chapa em pedra, seco, 0,03 a 0,05 s antes da recusa |
| `corrente` e `correnteVolta` | a do meio: os elos correm e ela estica, presa em cima; e volta sozinha, 10 dB mais baixa |

- **Vários cachos no mesmo instante** (`junta`): o segundo e o terceiro entram 12 e 27 ms depois e mais baixos, e a chapa grande soa mais uma vez, mais funda, por baixo. CRIME e PENA vêm um de cada lado.
- **Três luzes que chegam juntas:** a terceira soa bem mais baixa. As três somavam 6 dB, e a luz ficava mais forte que as pedras. Só muda com três no mesmo instante, o que não há nas soluções da s1 e da s2.
- **O sétimo cacho** não faz nada antes de a luz chegar ao pino dele; daí em diante soa como os outros.
- **O quarto:** o ar do capítulo sem a água (nenhum fio, gota rara e quase sempre longe) e a pedra devolvendo claro. Do abismo só um resto, perto da porta. Uns 2 dB mais quieto que a s1 e a s2.
- **Se a queda (0,45 s) mudar, refazer `foge`.** Os sons só tocam com o jogador na sala. Recomeçar a sala não soa: a recusa já tem o som dela.
- **Medido** (pico momentâneo, LUFS): uma pedra −22, duas −19, três −18, cinco −15; CINCO, DOIS e UM juntas −14, com o pico em −2,7 dB (sem corte). A porta dá −10.

**O que ficou fraco**
- **O prato no chão e a recusa quase se fundem:** são 2 ou 3 quadros entre os dois. Separá-los pede atrasar a recusa, que é tempo da sala.
- **O grave das cinco pedras some no celular:** 40% do golpe está abaixo de 150 Hz. Ali o tamanho se conta pelos cinco toques.
- **Duas e três pedras são a mesma gravação**, em duas alturas.
- **O som não baixa com a distância:** só muda de lado. Um cacho a 10 m soa como um a 3 m.

## Ferro-Velho, s5 (23/12; APROVADA pelo Pedro)

Ferro sobre ferro, seco. Soa o que se vê mexer, e **nada diz se a frase está certa**: a tecla, a manivela, a calha e o dente soam iguais em qualquer frase.

| chave de `cap5` | o que é |
|---|---|
| `tecla`, `teclaSobe` | a tecla de ferro desce, seca; sobe, 12 dB mais baixa |
| `emperra` | a manivela que não gira: a lingueta bate e volta |
| `calhaAnda`, `calhaAssenta` | a manivela e a corrente correndo (1,9 s); a calha encaixa, grave |
| `dente` | o contrapeso cai um dente, do lado dele |
| `portinhola` | um ranger por baixo da máquina, 20 dB abaixo dela, **igual nos quatro dentes**. Nada marca que ela abriu |
| `garra`, `chapa0..2`, `grade0..2`, `taca0..2`, `aro0..2`, `sucata0..2` | a bola solta e onde ela bate. O número é o tamanho: a grande é mais grave e 6 a 7 dB mais forte que a pequena |
| `rola<tamanho><piso>` | a bola correndo, chamada a cada quadro: `c` chapa lisa; `g` e `l`, as duas grades, um toque por barra. Cala 0,1 s depois da última chamada |
| `tranca` | o ferro sai do arco da porta |

- **O quarto:** nenhuma água, gota rara e longe, e de vez em quando o ferro do monte da entrada cede (`c5ferro`, em `lugar4`): o canto mais longe da portinhola, e só com a máquina parada.
- **A porta, a alavanca, a folha do segredo e a recusa** são as de sempre.
- **Se mudar, refazer:** a calha andando (1,9 s), as barras das grades (0,114 e 0,186 s por barra, a 2,1 m/s).
- **Medido** (momentâneo, LUFS): tecla −28, manivela −22, calha assenta −21, dente −21; bolas batendo de −30 a −16; rolando de −36 a −27; ferro velho −32 a −40, mais 3 dB na sala. A porta dá −10; uma pedra da s3, −22.

### O que ligar em `c5ferrovelho.ts`

Tudo é `ctx.sfx('cap5', chave, posição, volume)`; volume 1 quando não digo outro. Fora `toca`, `nega` e `cumpre`, só com `ctx.here()`.

| onde | quando | chave | posição | troca |
|---|---|---|---|---|
| `toca(id)` | depois de a frase mudar | `tecla` se `id` ficou na frase; senão `teclaSobe` | (x da tecla, 1, −4.3), x = `(BC.teclas.indexOf(id) - 4) * -BC.passo` | `maquina`/`tecla` |
| `nega()` | sempre | `emperra` | (x da `manivela`, 1, −4.3) | `latchShut` |
| `cumpre()` | sempre | `calhaAnda` | (0, 4, `TR.z`) | `chainRun` |
| `cumpre()` | junto, se `!solved` | `portinhola` | (`PH.x`, 0.5, 0) | |
| `update`, `mov` | `passou(0.98)` | `calhaAssenta` | (0, 4, `TR.z`) | `latchShut` do 0.95 (tirar) |
| `update`, `mov` | onde `frase.s = frase.p = frase.r = null` | `teclaSobe`, uma vez | (0, 1, −4.3) | |
| `update`, `pesoK` | quando `Math.floor(pesoK + 0.2)` sobe | `dente` | (`CP.x`, 2, `CP.z`) | |
| `update`, queda | `quedaT` cruza `voos[k].trechos[0].t0 - 0.14` | `garra` | `b.casa` | |
| `poeBolas` | trecho rolando (`i % 3 === 1`, não `cai`), **todo quadro** | `rola` + `b.tam` + `'cgl'[calha.vao]` | `b.m.position` | |
| `poeBolas`, batidas | cai numa calha | (`vao` 0: `chapa`; 1 ou 2: `grade`) + `b.tam` | `w.b` | a linha `panStop`/`stoneFall`/`maquina` |
| idem | último trecho, certa | `taca` + `b.tam` | `w.b` | idem |
| idem | fora da calha, `w.b.y > 0.9`, não é o último | `aro` + `b.tam` | `w.b` | idem |
| idem | o resto | `sucata` + `b.tam`; volume 0.55 se `w.pulo` | `w.b` | idem |
| `update`, trancas | `trancas[k].k` vai sair de 0 | `tranca` | (`TZ.x`, `TZ.y`, `trancas[k].z`) | |

`ambience`: manter `size` e a `fonte` da queda, e somar

```ts
quarto: { trickle: 0, trickleNear: 0, dripBase: 0.05, dripEvery: [9, 24], dripFar: 0.8, windTone: 0.6, verbLP: 6000, nearK: 1.1 },
raros: [{ som: 'c5ferro', cada: [40, 95], x: X0 + 1.4, y: 1, z: Z0 + 1.4, r: 40, v: 1.4, quando: () => !mov && (!puxada || solved) }],
```

**O que ficou fraco**
- **A tecla é o som mais baixo que o jogador provoca** (−28): três seguidas e a manivela por cima pediam pouco.
- **A bola pequena rolando** some debaixo das outras duas; ouve-se quando corre sozinha.
- **A bola certa e a errada soam diferente porque caem em lugares diferentes** (taça ou sucata), à vista. Não há som de acerto antes da porta.
- **`panStop` e `stoneFall` levavam junto o que o motor faz com eles.** Conferir, ao ligar, se o controle ainda deve tremer na batida.

## Água Parada, s6 (23/12; ligada; APROVADA pelo Pedro)

Silêncio manda. Só há música enquanto ele lê, parado (o tema dele, no modo `mudo`); da folha solta até ele sumir, **nenhuma** (modo novo, `calado`).

| o que | como soa |
|---|---|
| `folhaCorre`, `folhaPara` | papel no ar, 4,4 s (o tempo da queda); pousa na pedra |
| `papel` | a mão pega: a folha do caderno |
| o giz dele (`voz: 'lago'` na fala) | só os toques do giz na pedra, baixos e com o eco da sala. Nenhum traço corrido: raspava |
| `escPasso` | os passos dele até a fenda, 3 dB mais altos que antes: sumiam a 10 m |
| `c5porta` (`lugar4`) | trinco, pedra que rola e encosta, 3,2 s, longe. Toma o lugar da porta de sempre, que é a Casa aceitando: aqui ninguém acertou nada. O salvamento que vinha com ela está em `engine/roomctx.ts` |
| `c5gota` (`lugar4`) | uma gota funda, a cada 20 a 48 s, atrás da parede do norte |

- **A gota só cai depois que a porta abriu.** O roteiro (`textos.md` §7.2) diz «nem um som de água» enquanto ele está lá, e uma gota no lago abriria um anel que não se vê.
- **O anel de pó na água é mudo.**
- **Se a queda da folha (4,4 s) ou a porta (3,2 s) mudarem, refazer.**
- **Medido** (momentâneo, LUFS): folha no ar −29, papel −31, giz −32, passo dele −35, porta −24, gota −33 (na sala, até 2 dB mais). O ambiente fica em −38 a −41, uns 4 dB abaixo das salas 1 e 2.

**O que ficou fraco**
- **A gota e os passos dele** podem sumir no celular em lugar barulhento.
- **A porta é quase toda grave** (59% abaixo de 150 Hz): no alto-falante do celular fica o trinco e um resto da pedra.

> Os quatro arquivos novos (`c5_ferro`, `c5_bola`, `c5_rola`, `c5_folha`; 94 KB) são a 26ª leva, sem download novo. `AUDIO_VERSION` subiu para 31; **o cache de `public/sw.js` ainda precisa subir**.

## A varanda 5→6 (23/12; ligada; APROVADA pelo Pedro em 23/12)

O ar do abismo e a queda longe, com as gravações da beira (`sopro` e `queda`), sem arquivo novo. Está em `somDaVaranda` (`rooms/c5varanda.ts`), e a s5 o usa no `ambience` dela.

- **O lugar manda.** Da porta da s5 para dentro, nada mudou. Dali o abismo cresce até o meio da galeria; do segundo pilar para o norte ele se fecha, e na porta da s6 o pedido já é zero.
- **Some antes da porta de propósito:** as fontes levam uns 0,7 s para calar, e a galeria se atravessa em 3 s. Quem se debruça no peitoril do norte ainda o ouve um pouco.
- **Nenhuma rajada nem gole:** podiam cair em cima da entrada da s6. O ferro velho da s5 (`c5ferro`) também não soa com o jogador na varanda.
- **Os passos** já eram os de pedra. Nada a trocar.
- **Medido** (momentâneo, LUFS, só o ambiente, andando no jogo): s5 −35 a −39; parado no peitoril −28 a −32; sem parar, pico de −32; ao entrar na s6 −39, e o dela é −38 a −42. Na entrada
  o resto do sopro está uns 6 dB abaixo do ar da s6; um segundo depois, 18.

**O que ficou fraco**
- **Sem parar, o abismo dura uns 2 s.** Ele se mostra a quem para e olha.
- **A queda fica 2 a 8 dB abaixo do ar:** ouve-se mais quando o sopro esvazia. No celular é o contrário: some o grave do sopro e fica ela.
- **O dado que cai do peitoril** ainda não tem o som de quem cai longe, que a beira tem (`dadoFundo`).
- **O gongo de sala nova não toca na s6** (`quieta` na sala, 23/12): soava a −14 LUFS, uns 3 s, em cima do silêncio que ela pede. Nas outras salas, igual.

## A 3ª história do Contador, «Balde de Água Fria» (23/12; à espera do ouvido do Pedro)

Da família das duas primeiras (`docs/cap4/som.md`, «Os filmes do Contador»): mesma orquestra gravada, mesma sala, nenhum relógio próprio (cada som de plano é uma deixa). A música está em
`src/scene/musicConto.ts` (`historia3`), os efeitos em `audio.ts` (`contoFx`, os `c3…`). O roteiro e os tempos: `historia_estrela.md`, seção 9.

**O tema não é uma melodia, é uma palavra** (`PALAVRA`): três notas que descem depressa e um salto, um compasso só, em Sol menor. Passa de um instrumento ao outro como o balde de mão em mão.

| ato | planos | o que se ouve |
|---|---|---|
| 0 | 1 e 2 | um grave só. No clarão, nada (nem o eco): só quem dorme, respirando. Com o baque, a mesma nota meio-tom acima; ele segura o ar. Cada porta diz uma nota da palavra. O balão não tem som |
| 1 | 3 a 5 | o compasso dos baldes: 1,5 s, e o balde muda de mãos no 2 e no 4. No canal entra um instrumento por balde; na fila, a palavra vai de clarinete a trompa a flauta; na subida, cada compasso um degrau acima |
| 2 | 6 e 7 | sete batidas correndo, e aos 28,10 s a frase acaba num sol só, sem acorde, que morre sozinho. Água pingando, o pássaro, os baldes no chão. Depois vento e um grave; nas mãos abertas, a palavra desce em vez de saltar |
| 3 | 8 e 9 | a celesta, um ponto por nota: a palavra caindo, cada volta mais baixa. Na rocha as notas se afastam e passam à harpa; a última, com a última gota, é a mais grave do filme |
| 4 | 10 a 12 | a palavra lenta, só na harpa. Na praça ela já tem uma nota a mais na frente (ALGUÉM) e fala por cima de si mesma, cinco batidas contra quatro; aos 60,20 s, numa voz só, na boca dele. Ela ergue o balde: uma flauta, que ninguém para para ouvir |
| 5 | 13 | a harpa sozinha. A água espalha as notas; elas voltam na ordem, e aos 72,80 s a frase chega ao Sol menor inteiro (`fecho`): um ataque, ~8 s de ressonância por cima da parede |

> **Ligados nos planos** (23/12, `contosvivos.ts`).

**A lista dos sons, para os planos (`sons` em `contosvivos.ts`), com o `ato` de cada um:**

| plano | ato | sons |
|---|---|---|
| 1 | 0 | `[[0, 'c3dorme'], [1.3, 'c3clarao'], [2.6, 'c3baque'], [3.05, 'c3senta']]` |
| 2 | 0 | `[[1.75, 'c3porta'], [2.6, 'c3porta'], [3.4, 'c3porta'], [4.35, 'c3sai']]` |
| 3 | 1 | `[[0.25, 'c3mergulha'], [0.75, 'c3ergue'], [1.0, 'c3mergulha'], [1.15, 'c3poe'], [1.35, 'c3ergue'], [1.6, 'c3mergulha'], [1.7, 'c3poe'], [1.85, 'c3ergue'], [2.15, 'c3poe'], [2.15, 'c3mergulha'], [2.6, 'c3puxa'], [3.4, 'c3remendo']]` |
| 4 | 1 | `[[0, 'c3fila'], [0.38, 'c3passa'], [1.12, 'c3passa'], [1.88, 'c3passa'], [2.62, 'c3passa'], [3.38, 'c3passa'], [4.12, 'c3passa'], [4.88, 'c3passa'], [5.62, 'c3passa']]` |
| 5 | 1 | `[[0, 'c3sobem']]` |
| 6 | 2 | `[[2.6, 'c3param'], [3.55, 'c3passaro'], [5.0, 'c3chao'], [5.25, 'c3chao'], [5.5, 'c3chao'], [5.75, 'c3chao']]` |
| 7 | 2 | `[[0, 'c3vento'], [1.1, 'c3encosta'], [1.3, 'c3tira'], [2.2, 'c3deixa'], [4.4, 'c3palmas']]` |
| 8 | 3 | `[[0.3, 'c3fio'], [1.9, 'c3mao'], [2.2, 'c3larga'], [3.2, 'c3ri'], [4.6, 'c3ombro']]` |
| 9 | 3 | `[[0, 'c3corre'], [2.3, 'c3trinca'], [5.0, 'c3gruta'], [6.6, 'c3some']]` |
| 10 | 4 | `[[0, 'c3volta']]` |
| 11 | 4 | `[[0, 'c3praca'], [4.2, 'c3fala']]` |
| 12 | 4 | `[[0.8, 'c3cheio'], [1.6, 'c3passam'], [3.6, 'c3baixa']]` |
| 13 | 5 | `[[0.8, 'c3ajoelha'], [1.6, 'c3despeja'], [4.5, 'c3vazio'], [5.8, 'c3inteiros']]` |

- **O ato 5 tem de existir** (`ato: 5` no plano 13): é ele que cala a praça.
- **Só efeito** (tirar não mexe na música): `c3dorme`, `c3senta`, `c3mergulha`, `c3ergue`, `c3poe`, `c3puxa`, `c3remendo`, `c3passa`, `c3passaro`, `c3chao`, `c3tira`, `c3larga`, `c3ri`, `c3corre`, `c3gruta`,
  `c3volta`, `c3passam`, `c3ajoelha`. Os outros carregam um trecho da partitura.
- **Os planos 3, 4 e 5 (4,5 + 6 + 4,5 s) são compassos inteiros da música**, e a parada (25,50 + 2,60) é a oitava batida. Se uma dessas durações mudar, refazer. Uma deixa que atrase até 0,15 s
  (aparelho lento) entra assim mesmo (`folga`).
- `c3sobem` leva também a corrida do começo do plano 6: os passos param um a um entre 0,55 e 1,10 s dele.
- `c3passaro` vem 0,45 s antes do pouso (4,0 s do plano 6): são as asas.
- **Nenhum fogo**, nada raspado. O único fogo que se ouve é o dos braseiros da parede de verdade, antes e depois do filme, como nas outras duas.

**Medido** (motor de verdade, `HISTORIA=3 node tools/conto_audio.mjs <saida> musica,efeitos,tudo`):

| | música | efeitos | juntos | pico |
|---|---|---|---|---|
| história 1 | −26,7 | −35,7 | −26,4 | −12,2 dB |
| história 2 | −27,0 | −37,9 | −26,8 | −9,1 dB |
| história 3 | −27,2 | −39,7 | −27,0 | −11,8 dB |

- **O final:** depois do último ataque o volume desce no máximo 2,0 dB a cada 0,25 s até −50 dB, sem degrau (3,1 e 2,3 nas outras, medidas do mesmo jeito), e o som some por volta de 82 s, 7,5 s depois do fim do filme.
- **Um defeito achado:** o grave que ressoa se renova a cada 1,3 s, e em certas notas uma volta cancela a outra: a cauda pulsava, com quedas de 4 dB. Aqui o intervalo foi escolhido para cada nota
  (`ressoa`, o último parâmetro). As histórias 1 e 2 têm o mesmo, mais fraco; ficam como foram aprovadas.
- **As outras faixas saem iguais:** prólogo e histórias 1 e 2, antes e depois, diferença máxima de 1 ou 2 unidades em 32 768 (arredondamento). O som das salas do capítulo 5 não foi gravado de novo: o
  código e os arquivos dele não mudaram.
- Os planos 30 % mais longos, 20 % mais curtos, com planos pulados, o último pulado e Esc: a música nunca fica sem fim.

**Os arquivos:** cinco `baldes_*.mp3` (217 KB), 25ª leva de `tools/build_audio.py`; três downloads novos, CC0. Decodificam com os do capítulo 4, só na metade de baixo.

**O que ficou fraco**
- **Os planos 1, 2 e 7 são quase só grave:** no alto-falante do celular sobra pouco, a respiração, as portas e o vento.
- **O riso** é de gente adulta, mais agudo: passa por criança porque é curto e baixo.
- **O pássaro** são batidas de pano (a gravação de asas que achei parte de outra, de licença não conferida; ficou de fora).

## Boca Seca, s7 (23/12; ligada; APROVADA pelo Pedro em 23/12)

A única sala seca do capítulo: ferro, corrente, brasa e pó. Nada diz se uma frase serve, nem por que a luz morreu.

| chave de `cap5` | o que é |
|---|---|
| `argola`, `solta` | a argola bate na porta; no trilho, a trava solta o gancho e a alça balança |
| `letra0`, `letra1` | uma palavra lida: uma brasa no talho, a mesma para todas. A primeira de cada linha é 3,5 dB mais forte: ouve-se ler. Depois da primeira pedra, todas descem até 4 dB |
| `laje` | as duas correntes pegam o peso, a pedra sobe (1,2 s) soltando pó, os elos mordem. Sem água: a da s2 pinga |
| `trilho`, `chega` | a roda pequena no ferro, com as juntas do trilho (chamada a cada quadro); o batente, e a alça ainda balança |
| `morre` | a chama treme e some (0,9 s), o ferro estala. Sempre a mesma |
| `trilhoP`, `pequena`, `pega` | o achado de IR: a lamparina pequena, mais aguda, some e abafa com a distância; apaga-se lá, sem ferro, porque não é um erro; a chama nova pega no lugar dela |

- **O quarto:** nenhuma gota, nenhum fio, quase nada do vazio, a cauda curta e sem brilho. A cada 35 a 85 s ela cede (`c5seco`, em `lugar4`: pó, uma corrente, pedra longe), só com a luz parada.
- **A porta** e a recusa são as de sempre.
- **Se mudar, refazer:** a pedra subindo (1,2 s), a luz morrendo (0,9 s). O resto segue o jogo.
- **Medido** (momentâneo, LUFS): palavra −31 e −35, trilho −30, a pequena −34 (perto), chega −28, pedra −19, luz que morre −23. O lugar, −41 a −44: o mais quieto do capítulo.

## Com Licença, s8 (23/12; ligada; APROVADA pelo Pedro em 23/12)

| chave de `cap5` | o que é |
|---|---|
| `sai0` | a mão solta a pedra |
| `polida0`, `polida1`, `polida2` | ela escorrega (chamada a cada quadro): um corpo grave e liso, com um filme de água por cima. O número é o tamanho: leve, grande, a da porta |
| `passa<de><para>` | **o baque que passa:** a que chega bate, clara, e cala na hora; 70 ms depois responde a que sai, na altura dela |
| `para<n>` | ela bate na rocha ou no meio-fio e acabou: surdo, sem o claro. É assim que se ouve que nada passou |
| `treme<n>` | a mão bate e ela não sai |
| `vao` | a pedra da porta assenta uma laje para o leste, a soleira sobe em dois dentes, o ar do corredor entra, e o violoncelo de toda porta que a Casa abre |

- **`vao` faz tudo o que `door` faz fora do som** (treme o controle, o dado reage, o pó, o salvamento): `engine/roomctx.ts`. A porta de sempre arrasta pedra, e aqui ninguém arrasta nada.
- **«Tentar abrir»** agora bate a argola e a pedra da porta treme, antes da recusa.
- **O quarto:** o mais claro do capítulo, gota rara e longe; pela janela do norte, a queda e, perto dela, o ar que sobe.
- **Medido** (momentâneo, LUFS): escorregar −24 a −27, passa −17 a −20, para −21 a −24, treme −26 a −30, vão −15 (a porta de sempre, −10). O lugar, −39 no sul e −33 junto da janela.

### A cena (`licencaCena.ts`; nenhum tempo mudou)

- **O pé e o giz:** o pé subiu 4 dB e o giz, de perto, desceu 3. O pé soa a −30 LUFS, o giz a −34 ou menos, em outra faixa. Entre um passo e outro o volume cai uns 15 dB (medido no 7º e no 8º): contam-se os catorze.
- **O tema cala de fato:** ele agora começa a se desfazer quando o Escrivão se vira, 2,3 s antes do primeiro passo. No primeiro passo está 34 dB abaixo do que era; no segundo, 45. A música volta 1 s depois de a cena acabar.
- **Nada entra no meio da conta:** com ele andando, nenhuma gota solta nem respiro da Casa (`Ambience.silencio`, novo e opcional).
- **A laje dele** (`c5lajeAbre`, `c5lajeFecha`): era a porta da s6, de 3,2 s, por cima dos passos 13 e 14. Agora dura o que se vê: abre em 1,1 s, baixa e grave; fecha em 1,2 s, encosta, e o trinco cai do lado de lá.
- **O Contador** se risca 2,5 dB mais baixo e se desfaz 8 dB mais alto: o pó sumia por baixo do lugar.

**O que ficou fraco (s7 e s8)**
- **Ninguém ouviu ainda.** O que está aqui foi medido.
- **A lamparina pequena** quase some quando chega a TRÊS, a 12 m. É de propósito, mas no celular pode sumir antes.
- **A pedra que treme** é quase toda grave: no celular fica só a batida da mão.
- **O escorregar da leve e o da grande** são a mesma gravação em duas alturas. Quem os separa é o baque.
- **Uma pedra da s8 não baixa com a distância:** só muda de lado. O mesmo na lamparina grande.
- **O gongo de sala nova** toca nas duas salas. Se atrapalhar a entrada na s8, com ele ali, basta `quieta`, como na s6.

> Os cinco arquivos novos (`c5_lamparina`, `c5_trilho`, `c5_laje`, `c5_polida`, `c5_baque`; 106 KB) são a 27ª leva, sem download novo. `AUDIO_VERSION` 32.

## Bem Encerado, s9 (23/12; ligada; **aprovada pelo Pedro, 23/12**)

Um lugar cuidado: seco, claro, de perto. **Todo dente soa igual e toda queda também:** nada diz se um número está certo, nem no fecho nem no nicho.

| chave de `cap5` | o que é |
|---|---|
| `dente0` a `dente3` | o tambor vira um dente (A, B, C, D): pedra polida num encaixe de ferro, 0,15 s, sem agudo. Duas tomadas, sempre alternadas. Cada tambor tem a altura dele: A e D, que se alternam na volta, fazem um tique e um toque |
| `cai0` a `cai3` | de CINCO em ZERO: o trinco solta e, 90 ms depois, o tambor cai no fundo, grave, e balança. Ouve-se pelo ritmo (dois tempos) e pela altura |
| `alavancaRelogio`, `alavancaSobe` | a alavanca de sempre mais a trava que ela solta; e ela subindo sozinha quando a luz morre sem recusa |
| `lajeNicho` | a laje desce lisa (1,6 s) e assenta. Sem corrente e sem água |
| `c5forte`, `c5fraco` (em `lugar4`, raros) | a corrente que segura geme, esticada; a partida mexe uns elos leves no chão. Calam com o relógio andando |
| `c5lustra` (em `lugar4`, raro) | do outro lado da pedra, alguma coisa macia passa no chão, reta, e vai embora. Nenhum vaivém de mão: não aponta ninguém |

- **Com o relógio andando, quem conta é o dente.** A luz chega até sete vezes por segundo: a nota dela desce até 10 dB, só nesta sala. O dente desce até 4 dB depois de muitos; a queda nunca desce.
- **Os tambores rolando** (a memória que se perde) usam os mesmos sons, mais baixos, e o que passa por ZERO cai.
- **Junto do nicho, nada solto soa** (`textos.md` §12.4): quem pega a folha não ouve nada atrás de si.
- **Se mudar, refazer:** a laje do nicho (1,6 s). O resto segue o jogo.
- **Medido** (momentâneo, LUFS): dente −30, queda −23, alavanca −24, laje −21, FORTE −29, FRACO −33, a volta embalada −25. O lugar, −43.

## Sofá, s10 (23/12; ligada; **aprovada pelo Pedro, 23/12**)

O quarto mais quieto e mais seco do capítulo (medido: −45, contra −41 a −44 da s7). Nenhum tempo da cena mudou.

| chave de `lugar4` | o que é |
|---|---|
| `c5murmura` | um símbolo lido (0,45 s). A leitura é uma gravação só, de 18 pedaços, tocada em ordem: cai um pouco a cada três. Boca fechada, perto de 150 Hz, onde cabem homem e mulher |
| `c5murmuraEscreve` | a mesma voz, 4 dB mais baixa, junto do giz enquanto ele escreve |
| `c5gizPonto` | o giz da s6, de perto: só bate; a cada três, um toque mais cheio |
| `c5gizCurva` | **a palavra que a mão escreve sozinha:** o mesmo giz, sem bater nenhuma vez, corre de letra em letra (0,55 s cada). Escuro: 2 % acima de 3 kHz, para não arranhar |
| `c5maoNoGiz` | a mão encosta no que está riscado e desce um palmo: pele e pó |
| `c5manga`, `c5mangaLonga` | uma passada da manga; duas, quando ele apaga a frase dele na chegada (1,45 s) |
| `c5pano`, `c5assento` | ele solta o peso do banco; e a túnica correndo na pedra, chamada a cada quadro, na velocidade dele |
| `c5gizPousa` | o giz posto no banco: encosta, tomba, fica. Mais baixo quando ele o pega de volta |

- **É a voz que o capítulo 7 cobra** («Era isto que a voz lia.»): não trocar `c5_murmurio.mp3` nem o ritmo de 0,45 s.
- **De onde vem:** uma pessoa cantarolando de boca fechada, sem a melodia, na cadência de alguém que lia de verdade um texto comprido. Do leitor só entra o ritmo das sílabas e um fio de ar.
- **O tema dele** toca no modo `mudo`, como na s6, e cala (`calado`) da leitura até ele voltar ao lugar, e na palavra inteira.
- **Com ele ali, nada solto soa,** nem a Casa respira.
- **Acrescentado à cena, só som:** o murmúrio ao escrever, o laço do assento, a manga longa da chegada, o giz pego de volta.
- **Se mudar, refazer:** 0,45 s por símbolo (a voz), 0,55 s por letra (o giz corrido), 1,45 s (a manga longa).
- **Medido** (momentâneo, LUFS): murmúrio −31, lendo; giz −33; giz corrido −34; manga −29; assento −30; mão no giz −37; giz pousado −35.

**O que ficou fraco (s9 e s10)**
- **Ninguém ouviu ainda.** O que está aqui foi medido.
- **O murmúrio** é o mais arriscado: em seis frases, a altura e o ritmo estão certos, mas pode soar mais cantado do que lido. Se incomodar, o caminho é mais ar e menos voz.
- **Uma pergunta comprida repete a gravação** depois de 18 símbolos (três ou quatro leituras).
- **O segredo da s9 roda até alguém recolher o dado:** são uns sete toques por segundo sem parar. Os volumes descem, mas é o ponto a ouvir com calma.
- **`c5lustra`** é quase toda grave: num celular some.
- **A mão no giz** é quase nada, de propósito; no celular pode não se ouvir.

> Os quatro arquivos novos (`c5_relogio`, `c5_correntes`, `c5_murmurio`, `c5_assento`; 128 KB) são a 28ª leva, com dois downloads novos, os dois CC0. `AUDIO_VERSION` 33.

## Sofá, s10: o fogo de chão (24/12; ligado; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

- O fogo do chão não soava porque a luz dele é clara, e o motor só ouvia fogo laranja. Agora uma chama pode dizer quanto se ouve (`Emitter.ouve`, em `kit.ts`; `lights.ts`): esta, 0,55.
- É o crepitar de sempre, baixo: no meio da sala é quase nada, e ao lado dele −37 LUFS. Nada mais mudou na s10.

## Casa Cheia, s11 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

Uma casa seca e usada, com gente ocupada. **Ninguém fala:** a única voz do capítulo é a do Escrivão. Nenhum som diz quem falta nem que pedra está errada.

| chave | o que é |
|---|---|
| `anda<pessoa><pé>` | o passo de um eco: pé macio, sem salto, com um fio de areia. Cada pessoa tem os dois pés dela, sempre os mesmos. O do jogador é claro e estala; este é escuro |
| `le11` | a pedra se lê: a chama pequena pega. Sempre a mesma |
| `alavanca`, a troca das palavras | as de sempre (a do capítulo 5 e a da Troca), já aprovadas |
| `maos` + a porta | cinco mãos na pedra, quase juntas, e a porta de sempre |
| `foi` | cada um se desfaz em pó, um depois do outro |
| `c5pagina`, `c5pano11`, `c5pedrinhas`, `c5tear`, `c5cuia` (em `lugar4`, raros) | quem lê vira a página; quem espera ajeita a roupa; quem está curvado põe pedrinhas em fila; a lançadeira de um tear; uma cuia no chão. Cada som vem do lugar daquela pessoa |

- **Cinco não viram barulho:** dois pés no mesmo instante são um só, e quanto mais gente anda, mais baixo cada passo. O volume cai com a distância.
- **Com a alavanca embaixo,** a gente ocupada cala e a Casa não respira: só se ouve quem anda.
- **Medido** (momentâneo, LUFS): passo perto −26 (o do jogador, −27), três vindo de longe −30 a −38, a pedra que se lê −28, as ocupações −33 a −38. O lugar, −41.

## Lugar na Janela, s12 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

| chave de `cap5` | o que é |
|---|---|
| `lousa` | uma casa vira: dois toques de giz, os mesmos para ACIMA e ABAIXO |
| `fresta`, `frestaFecha` | a pedra que tapa a saída sobe, ou desce. A do púlpito se ouve da lousa, longe |
| `calha`, `no`, `paraP`, `tomba` | a calha pequena: o dado rolando, a quina da bifurcação, o braseiro, o tombo no chão |
| `larga` | ele sai da mão no púlpito; a música e o lugar abrem espaço até o fim |
| `calha` + `calhaL` | o mesmo rolar, perto e longe: some pela fresta em 1,6 s e passa a vir do abismo, mais baixo, mais escuro, com o eco |
| `noL`, `paraL` | as bifurcações da parede que se vê, e ele parando no fundo |
| `pega1` a `pega4` | **a descida cresce:** a cada braseiro o fogo pega longe e o abismo responde com uma voz a mais: o violoncelo; o contrabaixo; as cordas; o coro e um sino. Não resolve: quem resolve é a porta |
| `ressoa` | por baixo, a rocha do abismo ronca mais a cada fogo |
| `boca`, `vaozinho` | a pedra do tobogã sobe e o ar passa (com a porta de sempre); a laje da folha desce |

- **O erro soa igual em todos os casos.** Até os 4,2 s o rolar vem sempre do mesmo lugar e **sem nenhuma bifurcação**: se elas soassem debaixo da janela, contava-se onde ele errou e quantas palavras são de lá. Depois,
  1,5 s de nada, e a água, sempre no mesmo ponto (o som da beira, `dadoAgua`).
- **`pega` conta quantos estão acesos, não qual.** É o que se vê da janela.
- **Os braseiros do abismo** pegavam fogo com o som de um braseiro ao lado, e o dado reagia como se fosse ele. Agora só soam longe.
- **O lugar:** na sala, o abismo é um grave atrás da pedra; na galeria a queda se abre e o vento cresce até a janela. Enquanto o dado desce, nada solto soa.
- **Se mudar, refazer:** a porta da fresta (0,4 s), a boca (2,2 s), o vão da folha (1,2 s). A descida segue `parapeitoRegra.js`.
- **Medido** (momentâneo, LUFS): o rolar −27 a −30; os quatro braseiros −24, −22, −21, −19; a água −25; a galeria −29, a sala −35 ou menos.

**O que ficou fraco (s10 a s12)**
- **Ninguém ouviu ainda.** O que está aqui foi medido.
- **O rolar longe é escuro:** no alto-falante do celular pode ficar só o eco e os braseiros.
- **O 4º braseiro já soa como chegada** 3,7 s antes de a boca abrir. Se tirar a força da porta, é só baixar o coro e o sino.
- **`c5pagina` e `c5pedrinhas`** são os mais baixos da casa cheia.
- **As pessoas não têm som quando esperam,** paradas longe do lugar delas.

> Os três arquivos novos (`c5_gente`, `c5_calha`, `c5_descida`; 67 KB) são a 29ª leva, sem download novo. `AUDIO_VERSION` 34.

## Frio na Barriga, s13 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

O corpo do jogador é o som da sala. O som segue a velocidade de verdade, quadro a quadro (`rooms/c5abismoSom.ts`). Antes, soava o dado na calha.

| chave de `cap5` | o que é |
|---|---|
| `senta13` | o fundo da calha o leva: o corpo desce, o pano assenta, a água cede |
| `corpo13`, `rego13`, `ar13` | três laços juntos: o pano pesado na pedra, a água que ele empurra, o ar no ouvido. Crescem com a velocidade e baixam quando ele freia. Na curva, o peso vai para o lado de fora |
| `curva13` | na curva fechada, a água sobe a parede e cai de volta |
| `lago13` | ele entra na água rasa e para |
| `sobe13` | ele se agarra à beirada: pano e uma sola molhada |
| `eleSenta13`, `ele13` | **o Escrivão:** senta-se e vai na frente, com o mesmo pano da s10. Pano e pedra, nenhuma voz. Some por trás da queda |
| `conta13` | **o Contador:** ele se faz em batidas surdas de giz; os três pontos, três toques |
| `corta13` | um toque só, cheio, corta os três; o pó cai, e o anel se fecha |
| `risco13` | ele se deita e corre pela parede: o giz corrido da s10, mais escuro, sem pulso. Nenhum traço arranha |
| `lousa`, `punho13`, `nicho13` | a casa da tranca (os dois toques da s12); a argola, igual abra ou não; a laje do nicho, por baixo do som de segredo de sempre |

- **O lugar:** a queda cresce até se passar por trás dela, e ali a calha enche; o vento é mais forte no alto. Enquanto ele desce, ou com o Escrivão ali, nada solto soa, e a música baixa até o lago.
- **As palavras do fundo da calha não têm som nenhum:** nada avisa que há o que ler.
- **O tema do Escrivão não toca:** ele fica à vista uns quatro segundos antes de partir.
- **Se mudar, refazer:** nada; tudo segue `escorregaRegra.js` e as fases da cena.
- **Medido** (momentâneo, LUFS): a boca −32; a descida −22 a −25; atrás da queda −20; o lago −18; o Contador −30, contra −32 do lugar.

## Terra Firme, s14 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

Seco e baixo: −45 parado, contra −32 da boca do abismo. Só junto da porta da entrada ainda se ouve um resto da queda.

| chave de `cap5` | o que é |
|---|---|
| `palavra14`, depois `fogo14` | **o achado:** a palavra acende (uma nota de harpa, um sopro de coro) e, 1,3 s depois, o fogo pega. Um é luz, o outro é chama |
| `letra0`, `letra1` | a frase da parede arde palavra por palavra, como as pedras da s7 |
| `pequena` | a frase se apaga sem caminho: a luz pequena da s7, que não é som de erro |
| `desfaz14`, `pira14` | a luz chega ao FOGO: a pira pega, e tudo volta (1,8 s): correntes recolhendo e o pó ao contrário |
| `acende14`, `apaga14` | uma fogueira pega; e, no tempo dela, acaba sozinha, encolhendo |
| `corda14` | a corda se parte e a corrente corre |
| `naLenha14` | a pedra na lenha crua: madeira oca, as achas pulam |
| `noFogo14` | no fogo: o baque, a chama esmagada, a brasa que chia |
| `naCinza14` | na cinza: fofo, quase sem golpe, e o pó |
| `naPedra14` | em cima da outra pedra: pedra na pedra. Um quarto som, porque duas caem no mesmo lugar |
| `vaozinho`, a porta | a laje da folha (a da s12) e a porta de sempre |

- **Nada diz se a ordem está certa.** Toda fogueira pega e se apaga igual, tenha duas achas ou três. A pedra diz só em que chão caiu, que é o que se vê.
- **As fogueiras crepitam** até o outro lado da sala (`ouve`, em `chama`).
- **O vão da folha** soltava o pó da porta e fazia o dado olhar para ela. Agora não: ele tem o som dele.
- **Se mudar, refazer:** a volta (1,8 s) e o vão (1,2 s). O resto segue o jogo.
- **Medido** (momentâneo, LUFS, de perto): lenha −19, fogo −18, cinza −21, pedra −22; a fogueira que pega −19, a que acaba −27.

**O que ficou fraco (s13 e s14)**
- **Ninguém ouviu ainda.** O que está aqui foi medido.
- **O corpo e a água** são gravações de outras coisas, juntas: o pano no banco e um rego. O risco é soar mais a vento que a escorregar.
- **Atrás da queda d'água** o corpo quase some por baixo dela.
- **O Contador** é baixo de propósito; no celular, com a queda, pode sumir.
- **`naCinza14` e `naLenha14`** são os dois a comparar com calma: se a cinza soar dura, é tirar o golpe.

> Dois arquivos novos (`c5_lago`, `c5_cinza`; 68 KB), 30ª leva, sem download novo. `AUDIO_VERSION` 35.

## Pé Ante Pé, s15 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

A sala mais calada do jogo: nenhuma música, nenhum fio de água, só um resto de ar. O que se ouve é quem anda.

| chave | o que é |
|---|---|
| piso `raso` (`step_raso_l`, `_r`) | o pé num palmo de água parada: entra devagar, a sola acha a pedra, a água se fecha. Não chapinha. O patamar e a escada seguem secos |
| `c5gota15` | uma gota sozinha, e o salão a repete; soa quando a gota que se vê toca a água |
| `dado15` | o dado entra na água, por cima do quique dele; uma vez por arremesso |
| a Troca, e `fundo15` | trocar entre duas das cinco casas: a Troca de sempre e, 0,7 s depois, as duas pedras assentam outra vez, graves e abafadas, no reflexo |
| a Troca sozinha | com o nicho que só existe em cima: nada soa embaixo |
| a Troca apagada (`fundo`) | com o nicho que só existe no reflexo: em cima nada; só a versão de debaixo da água |
| `estrelas15`, `secret`, `vaozinho` | a constelação se fecha (quatro notas de celesta e uma de harpa) e o nicho se abre 0,7 s depois |
| a recusa, a porta, a gema | as de sempre |

- **Nada diz se a linha está certa.** O som conta em que mundo as pedras andaram, que é o que se vê. O quique (dois nichos) é o de toda Troca recusada.
- **Medido** (momentâneo, LUFS): passo na água −31 (na pedra, −28); Troca −13, a do reflexo −23, a apagada −20; gota −30; dado na água −21. O lugar ficou abaixo de −43, medido antes de eu baixá-lo mais um pouco.

## Nó na Garganta, s16 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

O dado é a palavra. Cada placa lida soa igual; o que muda é o que a porta faz.

| chave de `cap5` | o que é |
|---|---|
| `placa16` | o dado para na placa lisa e a palavra fica nela. Igual para as cinco faces |
| `alavanca`, `solta16` | a alavanca, e a luz que se solta no sulco |
| `le16` | a luz lê uma placa |
| `denovo16` | em DE NOVO, a mesma leitura e o eco dela: a luz volta ao começo |
| `chama16`, `apagam16` | mais uma chama na linha; a sexta, que apaga todas |
| `troca16` | duas linhas trocam: dois sopros que se cruzam |
| `iguala16` | a linha fica como a de cima: um sopro só, largo |
| `barra16` | a barra desce um dente |
| `pequena` | a luz morre: a da s7, que não é som de erro |
| `chega16` | a luz chega à porta. O que a Casa acha vem depois |
| `laje16` | a porta das cinco linhas desce no chão (2,4 s) |
| `altarGlow` com `f6` | o ritual de sempre; os três sinos e a celesta, as mesmas notas, agora **descem** |
| `elevSai16`, `elev16` + `elevPedra16`, `elevPara16` | o elevador de pedra: sai, corre (dois laços que seguem a velocidade dele) e assenta. Quem espera longe ouve menos |
| `corredor16` | na 1ª subida, 5 m antes do alto: a laje do corredor da s3 sai do caminho |

- **Uma palavra que não muda nada** (IGUAL na 1ª linha, trocar duas linhas iguais) só acende a placa: é o que se vê.
- **A porta que desce** não é a da saída: o pó, o olhar do dado e o salvamento foram ligados a ela (`laje16`, `engine/roomctx.ts`).
- **O elevador** soava com a tampa do atalho, que fazia o dado e o controle reagirem como a uma porta. Agora não.
- **Se mudar, refazer:** a laje (2,4 s). A leitura, o elevador e o altar seguem o jogo.
- **Medido** (momentâneo, LUFS): placa −26, leitura −31, chama −27, troca −29, iguala −25, chega −30.

**O que ficou fraco (s15 e s16)**
- **Ninguém ouviu ainda.** O que está aqui foi medido.
- **A resposta certa** repete o mesmo desenho quatro vezes (21 leituras em 10 s). É a palavra DE NOVO, mas pode cansar.
- **A luz correndo** e o abafado do reflexo quase somem num celular.
- **A laje do corredor** já não está lá quando se ganha a face: o som é a única notícia dela.

> Dois arquivos novos (`step_raso_l`, `step_raso_r`; 8 KB), 31ª leva, sem download novo. `AUDIO_VERSION` 36.

## A volta a «O Fogo que Corre», a gema 4 (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

Sala do capítulo 1. Só soa diferente com o Deslizar no dado e a sala já resolvida: sem isso, nenhuma linha nova toca.

**Antes, o Deslizar ali era mudo.** O motor só carrega as gravações das faces novas do capítulo 4 em diante. Agora a sala pede só as oito de que precisa (`VOLTA_FILES`, `AmbientState.deslizar`), e as solta ao sair.

| quando | o que é |
|---|---|
| o dado sobe a calha (`sobe17`) | a gravação da calha da s12, grave e abafada |
| desce (`desce17`) | a mesma, mais leve e clara |
| contorna o braseiro no tampo | o deslizar de sempre |
| passa da pedra lisa à calha, e de volta (`labio`) | a quina do dado na borda |
| para na plataforma (`plataforma`) | a parada de sempre, e a pedra oca embaixo |
| a luz do rastro corre | o fio de vidro de sempre, a tônica e as chegadas |
| o fogo corre nas canaletas | o crepitar das trilhas do capítulo 4, a frente mais perto; só na volta |
| os nove ardem juntos (`nove17`, `vaozinho`, `secret`) | o ar da sala pega de uma vez, largo e baixo; a pedra do nicho corre |

- **Nada diz se a jogada está certa.** Subir e descer soam diferentes porque se veem diferentes; toda calha, toda parada e todo braseiro soam iguais. O fogo e a luz se distinguem: um crepita, a outra é vidro.
- **Os sons seguem o jogo**, sem tempo fixo. Só a pedra do nicho (1,2 s) é uma gravação inteira.

## O que faltava nas salas 15 e 16 (24/12; ligado; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

- **s15, a gota:** soava a cada 45 a 110 s, longe da gota que se vê. Agora é a mesma gravação, na hora e no lugar em que ela toca a água (a cada 11 s). A mais de uns 10 m, quase nada.
- **s16, o contrapeso** (`contra16`, `cruza16`): ferro na calha dele, que cresce, passa pela pedra a uns 12 m e some; no cruzamento, a corrente dele estremece. Vale subindo e descendo.
- **s16, a fresta:** a queda d'água do abismo, abafada, de 15 a 19 m, do lado oeste.

- **Medido** (momentâneo, LUFS, de perto): calha −26 a −27 e deslizar no liso −27; parada na plataforma −22; os nove −23; contrapeso −25; a queda, quase no nível do elevador (−25).
- **Fraco:** a luz subindo é baixa (−43, a de sempre) e some por baixo do crepitar. O fogo que corre só se ouve a menos de 9 m: da entrada, só o da frente. A gota a cada 11 s é regular; se incomodar, é espaçar a gota que se vê (arte), e o som vai junto.

> Nenhum arquivo novo. `AUDIO_VERSION` continua 36.

## A música do capítulo, «Degrau por Degrau» (24/12; ligada; APROVADO pelo Pedro em 24/12: não mexer sem pedido dele)

`src/scene/music5.ts`. Só toca em sala do capítulo 5, portanto só com `?cap5=1` (até aqui tocava a do 4). Fá menor, mais uma quinta abaixo. Uma frase é **uma descida só**, de 2min14, com o fim dela.

| tempo | o que se ouve |
|---|---|
| 0:00 | o tema do jogo inteiro, uma vez, na flauta grave |
| 0:14 | o chão desce um degrau por acorde; do tema fica só o fim, três notas que caem, um degrau mais embaixo a cada vez. Antes de cada canto a harpa escorrega e solta a voz (o ENTÃO) |
| 0:56 | **o abismo:** a harpa cai de ponta a ponta e o chão acaba. Ficam um fio de cordas, o sopro da garrafa e o coração (tímpano) |
| 1:10 | o contrabaixo acha o chão, mais embaixo. Quem canta agora é o violoncelo, com o coro de boca fechada |
| 1:38 | o último degrau; o único acorde que puxa para casa |
| 1:52 | o fá, uma oitava abaixo do começo. O violoncelo diz o tema inteiro, sozinho |
| 2:06 | o fim: duas notas, a harpa e o tímpano |

- **Sem arquivo novo:** só instrumentos que o jogo já carrega em todo capítulo.
- **Onde cala** (`Ambience.semMusica`, campo novo): **s10 e s15**. Ao entrar a música some em uns 4 s; depois de sair, só volta 14 s mais tarde, no mínimo. Com o Escrivão à vista ela recua para o tema dele, como nas outras.
- **O tema do Escrivão** segue em Dó menor neste capítulo, como o Pedro aprovou. É a quinta de Fá: as duas convivem.
- **`HISTORIA.md` E2:** nada nela lembra o Escrivão (sem o cravo, sem a pergunta dele, sem voz cantando o tema).
- **Medido:** −20 LUFS a peça inteira (a do 4, −19,4 no primeiro minuto); o abismo fica uns 12 dB abaixo do resto.
- **Fraco:** o chão é muito grave antes do abismo e some num celular, onde a descida fica por conta das três notas do canto. E uma porta resolvida encerra a música, como em todo capítulo: o fim se ouve quando o jogador demora.

## O silêncio dos instrumentos (24/12)

As notas que se apagam sozinhas (celesta, pizzicato, marimba, tímpano, sinos e duas da harpa) carregavam silêncio no fim. Ele saiu: **178 KB a menos**.
- **Sem codificar de novo:** até o corte, cada amostra é a mesma, conferida uma a uma. O que saiu está 58 dB ou mais abaixo do pico da nota.
- **A música não muda:** ela contava com a duração das notas. O motor guarda a duração de antes (`NOTA_DUR`, `audio.ts`).
- **Tamanho:** a pasta foi de 6,97 para 6,86 MB, já com os sons das salas 13 e 14. Para voltar aos 5 MB seria preciso codificar os instrumentos mais leves, e isso se ouve: só com o Pedro.

## Para depois

- **Os ecos que escorregam na calha:** calados, como os outros ecos. Se passarem por cima do jogador, cabe o mesmo laço, abafado.
- **A beira (s4):** ver a lista no fim da parte dela.
