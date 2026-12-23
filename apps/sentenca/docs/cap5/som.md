# O som do capítulo 5, o Deslizar (sonoplasta, 23/12)

> **APROVADO pelo Pedro em 23/12** (a faixa de 48 s: o gesto, a cadeia, as salas 1 e 2). Não mexer sem pedido dele.

Regras de sempre: **gravações reais** (CC0 do OpenGameArt e os instrumentos do FluidR3_GM), som de coisa física. Aqui a pedra é lisa e molhada: **nada raspa** (nenhum
arrasto de pedra entrou). O som diz **quando** e **de que lado** uma peça aconteceu, nunca se era a hora dela. A música do capítulo não é desta parte (toca a do 4). Só com `?cap5=1`.

## Onde está cada coisa

- **As misturas:** `src/scene/audioCap5.ts`: `deslizar` (o gesto e a cadeia) e `cap5` (as salas: `ctx.sfx('cap5', chave, onde)`).
- **Quem chama o gesto:** `src/scene/engine/entao.ts`: `sfx.entao(evento, lado, rastro)`, e a cada quadro `sfx.entaoCorre` (o dado correndo) e `sfx.entaoLuz` (a luz correndo). Uma sala nova do
  Deslizar já soa sem escrever nada; ela só dá o som do que as peças dela fazem.
- **O lugar:** a linha 5 de `CHAPTER_ROOM` (`ambience.ts`) e `Room.ambience` de cada sala.
- **Os arquivos:** seis `c5_*.mp3` (84 KB), 22ª leva de `tools/build_audio.py`, sem download novo. Decodificam com os do capítulo 4, só na metade de baixo do mundo.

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

## Para depois

- **Os ecos que escorregam na calha:** calados, como os outros ecos. Se passarem por cima do jogador, cabe o mesmo laço, abafado.
- **A música do capítulo.**
- **As próximas salas:** a queda tem de crescer até a beira (s4), onde aparece inteira; ali ela deixa de ser só o grave.
