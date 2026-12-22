# Os objetos das salas (12 salas, de três em três)

Pedido do Pedro, 22/12: mais objetos espalhados e mais vida nas salas que pedem. Aqui fica, sala por sala, **o objeto e o motivo** dele. As peças ficam em
`src/scene/rooms/quemPassou.ts` (a classe `Passou`, que soma à `Vida` do `c4vida.ts` o banco, a trouxa, a capa, a corda da fila, a tarimba, a toalha, a
tina, as marcas de parede); o lugar de cada uma, em `src/scene/rooms/cap1Props.ts`.

**Regras de todas:** barro, linho cru e madeira velha, foscos, abaixo da linha das inscrições; nenhuma palavra, ponto, contagem ou moldura; nada redondo
sobre um pé (é braseiro), nenhum pano vermelho ou bordado (é o que queima), nenhum papel (é folha dela). Tudo encostado em parede ou coluna, 1,2 m livres da
entrada à saída, e caixa de colisão no que tem mais de um palmo.

## Leva 1 (capítulo 1)

### Sala 2 · O Vestíbulo («Na Fila»): uma fila de verdade
Quem esperou dias a vez, na parede de frente para a porta. O último tramo (os dois braseiros, a frase, a luz da fresta) ficou **vazio de propósito**.

| Onde | O que entrou | Por quê |
|---|---|---|
| 1º tramo, à esquerda, embaixo da tocha | dois bancos de tábua, o comprido com um pé trocado por pedras | é o lugar de esperar, e já se remendou |
| a parede atrás deles | cinco marcas de encosto, uma mais baixa | tanta gente sentou que as costas encardiram a pedra; a baixa é de alguém pequeno |
| em cima e embaixo dos bancos | trouxa, manta dobrada, tigela, sandálias (as pequenas sob a marca baixa) | guardar o lugar com uma coisa |
| a 2 m da parede | três postes e a corda frouxa; a última ponta solta no chão | diz «fila» já da entrada; alguém desistiu de esperar |
| canto esquerdo da entrada | três trouxas no chão, a régua de pregos, uma capa (a barra balança), uma sacola | o que ninguém voltou para buscar |
| canto direito da entrada | pote grande num calço de pedra, a concha, o banquinho com tigelas emborcadas | a água de quem esperava |
| 2º tramo, à esquerda | esteira, manta dobrada, bilha, uma marca de quem ficou em pé | a fila durava noites |
| o banco de pedra (já existia) | trouxa, manta caindo da beira, sandálias no chão | o último saiu às pressas quando foi chamado |

### Sala 7 · A Chama Curta («Atrás das Grades»): os dois lados do portão
Deste lado, quem visitava; do outro, quem ficava. O centro, os dois labirintos e a corrida do fundo até a entrada ficaram limpos (tudo a menos de 80 cm da
parede; nada perto do óleo nem dos braseiros). A parede esquerda do meio para o fundo continua nua: ali corre o labirinto falso.

| Onde | O que entrou | Por quê |
|---|---|---|
| antecâmara, à direita | banco gasto, duas marcas de encosto, manta dobrada, cesto coberto por um pano | quem vinha ver os seus trazia comida e esperava |
| antecâmara, à esquerda | banquinho caído, trouxa | a visita que acabou mal |
| no portão | oito trapos desbotados atados nas barras, em três magotes, dois deles do lado de lá (balançam e sobem com ele) | cada um, a promessa de voltar |
| no pé do portão | a tábua com duas tigelas deste lado, uma tigela do outro | a refeição que passava pelas barras |
| parede esquerda, embaixo da tocha | tarimba de corrente feita: colchão, manta, trouxa, bilha, sandálias | o último que ficou |
| parede direita | três tarimbas: a dobrada e arrumada (esteira enrolada, manta e sandálias embaixo), a que a corrente largou (a manta e a bilha no chão), a de palha rasgada com o balde, embaixo da tocha do fundo | uma por pessoa, e cada uma acabou de um jeito |
| o teto | três vigas de pedra sobre as três colunas | as colunas seguravam um teto liso; agora seguram alguma coisa, e o corredor ganha ritmo |

### Sala 9 · Os Banhos Secos: a água foi embora no meio de um dia comum
Tudo está onde os banhistas deixaram, e a pedra guarda até onde a água ia.

| Onde | O que entrou | Por quê |
|---|---|---|
| as três piscinas | a linha d'água (a crosta clara e o encardido embaixo); na funda, só em três paredes | a parede das duas frases fica limpa |
| o fundo da rasa e o da média | ralo redondo de fendas, com a mancha da última água | por onde ela saiu; diferente do ralo quadrado da funda, que é do segredo |
| a fonte | o escorrido seco embaixo da bica; na borda da bacia, uma toalha, uma tigela, um balde pequeno | dali vinha a água; é o que se vê já do alto da escadaria |
| patamar da entrada | sandálias em fila numa tábua (uma falha), tamancos do outro lado | ninguém descia calçado |
| vestiário (ao pé do patamar, à esquerda) | banco, roupa dobrada, tornos com capa e toalha, cesto | onde se trocava de roupa |
| à direita da escadaria | três cântaros, um tombado, um balde | a água trazida para a última enxaguada |
| parede do oeste | três toalhas nos tornos (balançam pouco) | rentes: a passagem ali é estreita |
| dentro da piscina rasa | banquinho e balde virado | alguém sentou para esperar a água voltar |
| câmara do oeste | bacia, bilha, toalhas, escova, tamancos | a do asseio, arrumada. **O banco do fundo fica vazio: ali está a folha dela** |
| câmara do leste | baldes largados, pano endurecido, escova e tamancos pelo chão | a da pressa |
| atrás da fonte | o lava-pés: cocho de pedra, três bicas (uma sem o cano), toalha, balde, banquinho | a parede mais nua da sala ganha uma função |
| canto do fundo, à esquerda | a tina grande de lado, a secar, e uma pequena | silhueta grande para o canto morto |

**O som dos objetos (sonoplasta, 22/12).** Nenhum arquivo novo; as misturas estão em `audioCap4.ts` (`lugar4`), os pontos e os tempos em `src/scene/sonsCap1.ts`, e as salas os pedem em `Room.ambience.raros`.

| Sala | Som | De quanto em quanto tempo |
|---|---|---|
| Vestíbulo | o banco da fila cede (`bancoRange`); a corda torce no poste (`cordaRange`) | 50 a 120 s; 70 a 160 s |
| Chama Curta | a corrente que cedeu, na ponta do fundo da tarimba caída (`correnteRange`, a do capítulo 4, mais baixa) | 70 a 160 s |
| Chama Curta | os trapos roçam nas barras (`trapos`), junto do ferro da grade (`grade`) | quando o portão começa a subir; a descida é muda de propósito (avisaria que o tempo acabou) |
| Banhos Secos | uma gota na pedra seca do lava-pés (`gotaSeca`); a tina estala (`tina`) | 40 a 95 s; 70 a 160 s |

Os raros só tocam em momento calmo, somem a 10 ou 13 m do objeto, e calam por 6 s depois de um gesto do jogador (`A_TOA`, `audio.ts`): nenhum passa por resposta do puzzle.

**O cuidado com as sombras de contato:** o que se encosta numa parede faz a sombra dele passar para fora dela, e isso crescia a planta da sala (o `footprint` do motor,
que diz em que sala o jogador está; o `verify_colisao` acusou nos Banhos). `Passou.acaba([x0, z0, x1, z1])` corta essas sombras no limite da sala: passar sempre os limites.

**A madeira:** embaixo da tocha a paleta leva a tábua nua ao vermelho dos panos que queimam. Ela foi puxada para o cinza, e a tarimba nua (a caída) fica longe das tochas.

**Refeito em 22/12:** o trabalho se perdeu num reinício e foi reposto do registro. O Vestíbulo e os Banhos são o texto original; os objetos da Chama Curta (`propsGrades`)
foram escritos de novo por este quadro.

**O que não entrou:** tábua de senha (qualquer tábua com marca, no começo do jogo, lê como escrita); riscos de contagem na Chama Curta (a sala pede QUATRO);
bacias sobre pé (leem como braseiro); qualquer coisa na piscina funda.
