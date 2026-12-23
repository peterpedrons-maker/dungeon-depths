# O som do capítulo 5, o Deslizar (sonoplasta, 23/12)

> **APROVADO pelo Pedro em 23/12** (a faixa de 48 s: o gesto, a cadeia, as salas 1 e 2). Não mexer sem pedido dele.

Regras de sempre: **gravações reais** (CC0 do OpenGameArt e os instrumentos do FluidR3_GM), som de coisa física. Aqui a pedra é lisa e molhada: **nada raspa** (nenhum
arrasto de pedra entrou). O som diz **quando** e **de que lado** uma peça aconteceu, nunca se era a hora dela. A música do capítulo não é desta parte (toca a do 4). Só com `?cap5=1`.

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

## Para depois

- **Os ecos que escorregam na calha:** calados, como os outros ecos. Se passarem por cima do jogador, cabe o mesmo laço, abafado.
- **A música do capítulo.**
- **A beira (s4):** ver a lista no fim da parte dela.
