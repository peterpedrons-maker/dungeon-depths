# Capítulo 2 · Peso · a arte (FASE 1, proposta do `cenografo` para o Pedro aprovar)

> O kit visual do capítulo 2 e a sala-quadro de estilo. **Nenhuma sala do jogo mudou**: a sala de estilo fica fora da lista (`?vitrine=cap2`),
> e a paleta nova só vale para salas com `Room.chapter = 2` (hoje, só ela). O capítulo 1 continua com a paleta de sempre (conferido com
> captura). A direção vem de `DIRECAO_DE_ARTE.md` §4.1 e §9; os pedidos ao cenógrafo vêm de `docs/cap2/textos.md` (narrador) e
> `docs/cap2/som.md` (sonoplasta). As decisões do Pedro estão no fim (seção 8).

---

## 1. A direção em uma frase

**O capítulo 1 é de ARCO; o 2 é de VERGA.** Pilar quadrado e grosso, viga reta de pedra, laje por cima, e o peso **à vista**: a viga que rachou
e levou um estribo de ferro, o pilar que levou uma cinta, a corrente que sai da parede, passa por uma roda e desce ao poço onde o contrapeso
espera. Mais baixo, mais escuro, molhado. A pedra é verde-cinza, o ferro é azulado, a ferrugem é marrom e apagada. O laranja do fogo, o
dourado da escrita acesa, o marfim das frases apagadas, o verde-limão da cal e as cores dela **não mudam**: a gramática dos puzzles tem a
mesma cara em todos os capítulos.

## 2. Como ver

| endereço | o que mostra |
|---|---|
| `?vitrine=cap2` | a sala-quadro de estilo, «a casa dos pesos» (`src/scene/rooms/cap2estilo.ts`) |
| `?vitrine=cap2&gram=1` | (só em desenvolvimento) a prova da gramática na parede da porta, a 2 m do braseiro: uma escrita comum, uma frase acendível apagada e a mesma acesa |
| `?vitrine=cap2&cap=1` | (só em desenvolvimento) a mesma sala com a paleta do capítulo 1, para comparar |
| `?quarto=2` | o som do capítulo 2 em qualquer sala (do sonoplasta) |

Capturas finais (PC 1280×720 e celular deitado 844×390), na pasta de rascunho da sessão
(`/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad/cap2/`): `final-pc-*.png` (entrada, parapeito,
poço, rampa, fundo, viga, braseiro, furo, canto, relevo, relevoAlto), `final-cel-*.png` (entrada, poço, fundo, canto, relevo, relevoAlto,
braseiro), `final-pc-achados.png` (os três desenhos da série de relevos lado a lado) e `final-cap1-lousa.png` (o capítulo 1, igual).

## 3. A paleta (`src/scene/palettes.ts`, 47 cores)

A LUT muda **por capítulo, nunca por sala** (`Room.chapter`; o motor monta a tabela no carregamento, `buildLut`, sem engasgo ao cruzar de um
capítulo para o outro). Dentro do capítulo variam a luz e a névoa.

| família | cores | por quê |
|---|---|---|
| pretos e a pedra úmida | 10, do `#000000` ao `#909c94` | o verde-cinza manda: é a cor do capítulo |
| o ferro azulado | 5, do `#1a2230` ao `#8698b4` | correntes, ferragens, contrapesos; e a luz fria dos furos estreitos (o céu do cap. 1 vira o azul do ferro) |
| o claro molhado e o branco | `#bcc6c0`, `#ffffff` | o brilho da água na pedra |
| a pedra acesa, a madeira, a ferrugem | 9 | a pedra acesa pela chama é **oliva** (`#7e7656`, `#ad9f78`), não marrom: perto da tocha o capítulo continua verde; a ferrugem é marrom e apagada |
| o fogo | 7 | nunca sai |
| o dourado da escrita acesa | 4 | nunca sai |
| o marfim das frases apagadas | `#d6cbb0` | nunca sai |
| ela | 6 (roxo e vermelho) | nunca saem; nos capítulos fundos ela vira, sem fazer nada, a coisa de mais cor do quadro |
| o limo e a cal | `#2c4a34`, `#7fffb0` | o verde-limão só aparece no escuro da Casa |

**O que saiu do capítulo 1:** o roxo-acinzentado da cripta, o marrom-arenito, o ciano e o azul do céu aberto, metade dos tons de madeira.

**Três ajustes desta rodada, achados nas capturas:**
1. **A ferrugem caía nos vermelhos do fogo.** Os tons de ferrugem do ferro (`#7a3e22`…) viravam `#a8321a`/`#5a1a10` perto da luz: riscos
   vermelho-vivos no corrimão e nos trilhos do poço, que liam como brasa (a gramática das rachaduras com brasas) ou como sangue. A ferrugem do
   ferro agora é marrom apagada (`peso.ts`, `ironTexture`) e cai nos marrons e no oliva da paleta.
2. **A porta de madeira ficava vermelha.** Sem os marrons escuros do capítulo 1, a madeira da porta na sombra caía no vermelho escuro dela
   (`#4a1020`) e a porta parecia pintada de sangue. Entrou **um** marrom escuro de madeira (`#382818`, puxado para o oliva): a porta voltou a
   ler como madeira. O preço: nas paredes acesas de longe aparece um pouco mais de marrom no pontilhado. Testei também dois marrons mais
   vermelhos (`#2a1a10` e `#442a18`, como no capítulo 1): a porta ficava perfeita, mas o fundo da sala puxava para o vermelho-tijolo e o
   capítulo perdia o verde. Decidido: o primeiro (seção 8).
3. **A gramática na LUT nova**: com `&gram=1` e `&cap=1` lado a lado, a escrita comum, a frase apagada e a acesa ficam iguais às do capítulo 1
   (o mesmo dourado, o mesmo marfim). Ressalva honesta: a 2 m de um braseiro, nas duas paletas, as três linhas ficam quentes demais para eu
   jurar que o marfim e a cal se distinguem pela cor; isso já é assim no capítulo 1 (a diferença vem do sulco e do brilho, não da cor).

A direção pedia ~42 cores; ficaram 47 (os de mais: o claro molhado, o marfim explícito, o marrom da madeira e os tons de pedra morna que
impedem a parede acesa de cair no dourado). Dá para tirar dois ou três sem dano visível se o Pedro quiser a paleta mais curta.

## 4. As peças (o kit)

Tudo no mesmo pixel e no mesmo relevo das peças de `arch.ts` (cantaria com mapa de altura, UV em metros, ~53 px por metro). As peças paradas
vão num **lote** (`Batch`): uma malha por material, poucas chamadas de desenho.

### `src/scene/peso.ts` (a arquitetura e a matéria do capítulo)

| peça | o que é | regra de uso |
|---|---|---|
| `pesoMats(seed)` | os materiais: parede escorrida, pedra lavrada, fuste dos pilares, lajes do teto, o monólito do contrapeso, o chão molhado (brilho frio), o ferro e o ferro na sombra | o brilho só no chão e nas poças: parede, viga e pilar são foscos (um reflexo em parede virada para o jogador vira borrão no pixel) |
| `pier` | o pilar grosso (plinto em dois degraus, fuste de blocos altos, cepo escalonado); `band` põe a cinta de ferro com rebites onde ele rachou | largura de 1,15 m; devolve caixa do dado, caixa do pé e retângulo do jogador |
| `stoneBeam` + `corbel` | a viga reta de pedra lavrada e a mísula escalonada na parede; `cracks` põe a rachadura e o estribo de ferro | o estribo só onde a viga rachou (o vão mais longo); nada pendurado na viga em cima de coisa de puzzle |
| `joists` | os barrotes do teto, com o furo livre (`skip`) | dá ritmo ao teto sem pendurar nada |
| `chainGeometry`, `catenary`, `ringBolt` | corrente em elos (uma malha só), a barriga da corrente frouxa, a argola chumbada | de longe a corrente é um tracejado claro-escuro, que é como ela se lê no pixel |
| `pulley` | a roda de ferro do contrapeso (gira) | |
| `counterweight` | o contrapeso: monólito de pedra lavrada com duas cintas de ferro, a orelha e as sapatas | **sem número, sem ponto, sem marca** (número e ponto são da língua e do dado); grande (70 cm ou mais) e preso a corrente: nunca confundir com peso de puzzle (ver seção 7) |
| `weightShaft` | o poço do contrapeso: buraco quadrado, meio-fio de pedra lavrada a 0,9 m (é o parapeito), trilhos de ferro | o dado que cai no poço vai ao fundo (`inside`, `floor`); ninguém cai |
| `tideLine` | a linha da umidade no pé das paredes, franja lisa com o fio de sal | nunca branco (branco é a cal das escritas); some perto do fogo |
| `seep` | o escorrido de uma junta do teto pela parede | sempre com causa: junta, rachadura, boca de ferro |
| `shallowPool` | a poça rasa: contorno irregular, a pedra encharcada em volta, a água lisa que pega o reflexo da chama | o piso vira `'water'` |
| `wetPatch` (novo) | o chão encharcado sem poça: a pedra mais escura e com o brilho frio da água, borda em degradê | o piso vira `'wet'` (o passo molhado do sonoplasta); ponha o meio dentro do canto de onde a água vem |
| `narrowHole` | o furo estreito: o mesmo aro dos 21 furos, mais fundo; facho fino e frio, poeira só dentro dele | nunca em cima de coisa de puzzle; quem usar marca em `Room.skyHoles` (o capítulo 2 tem os furos da face 4) |
| `pressurePlate` | a placa de pressão: **a mesma do construtor `fire.ts`** | gramática: mesma cara em todos os capítulos |

### `src/scene/achados.ts` (novo: os achados das palavras novas)

| peça | o que é | regra de uso |
|---|---|---|
| `achadoTexture(kind)` | os três desenhos da série (160 × 100 px, fundo transparente): **CRIME** (um vulto fala, a marca BOATO em cima da fala, os outros apontam; a tábua rachada), **PENA** (a balança de pratos nivelados: no da esquerda, o vulto curvado com a pedra nas costas; no da direita, a tábua do crime pequena), **JULGAR** (o poste e o travessão são o próprio glifo, a cruz com um ponto em cada ponta; num prato um vulto de pé, no outro uma tábua de sentença; atrás, um Contável feito de pontos com a mão no poste) | o mesmo vulto dos murais do capítulo 1 (cabeça quadrada, corpo de traço, sulco escuro com cal): a família se reconhece |
| `achadoRelief(kit, lote, mats, kind, {x, y, z, nx, nz, w, words})` | a tábua de pedra lavrada encostada na parede, com a capa por cima, o relevo na face e, se a sala passar, as palavras embaixo | **sem moldura em volta da palavra** (moldura talhada é a marca de CONFIRMADO); cal fosca, nunca dourado; longe de braseiro, placa e soquete; tocha a 1,6 m ou mais; as palavras vêm do narrador |
| `stoneDie(kit, x, y, z)` | o dado de pedra (os dados que pousaram): do tamanho do dado do jogador, pedra clara e gasta, pontos fundos, sem rosto, faces opostas somando sete | é a marca do segredo da p21; um só por sala, no chão ou numa prateleira, nunca perto de placa ou de alvo de arremesso |

## 5. A sala-quadro de estilo: «a casa dos pesos» (`src/scene/rooms/cap2estilo.ts`)

**Para que servia:** a casa das máquinas do peso. Um salão baixo e molhado onde a Casa subia e descia coisas: a corrente sai da parede, passa
pela roda e desce ao poço, onde o contrapeso espera pendurado. Entra-se por um patamar alto com guarda-corpo de ferro e desce-se pela rampa de
carga (o peso desce).

**O caminho do olho:** da entrada, por cima do guarda-corpo, o facho fino do furo entre os pilares; a porta no fundo com a placa na frente; o
contrapeso à esquerda e o calor do braseiro à direita. **Os pés:** o patamar, a rampa da direita, o salão.

**As camadas:**
1. *Arquitetura:* patamar sobre muro de arrimo com dreno, rampa de carga com frisos, quatro pilares grossos, duas vigas compridas (a da
   esquerda rachada, com estribo), a viga curta da roda, barrotes, lajes com um furo estreito, o poço do contrapeso.
2. *Luz:* cinco tochas (mais do que no capítulo 1), nas paredes, nenhum par de frente; o furo frio no meio; o braseiro no único canto seco.
3. *Desgaste com causa:* a linha da umidade (mais alta no canto do dreno, ausente perto do braseiro), os escorridos das juntas, a poça da viga
   rachada no patamar, o rastro de água para o poço, a fuligem acima das chamas.
4. *Objetos (poucos):* os contrapesos de reserva empilhados, um caído e partido com as lascas, a argola com a corrente frouxa, um rolo de
   corrente, os rastros de quem passou no canto do patamar.
5. *Movimento:* o contrapeso respira (sobe e desce dois dedos num ciclo de 11 s, alguém longe mexe no elevador) e a roda gira junto; gotas
   da viga da roda para dentro do poço, do furo para a poça, da viga rachada para o patamar.

**Novo nesta rodada:**
- **O canto molhado** (exemplo do piso `'wet'`): o canto entre a parede da esquerda e o muro de arrimo, para onde o patamar despeja pelo
  dreno. Duas manchas de chão encharcado (`wetPatch`), a linha da umidade subindo a 1,15 m ali, e, no encharcado, um **dado de pedra**.
- **O relevo de achado** (exemplo da série): a balança da PENA numa tábua na parede da esquerda, entre o canto molhado e os contrapesos de
  reserva, a 2,4 m da tocha mais perto; vê-se do patamar por cima do guarda-corpo e de perto no salão. As palavras embaixo (`pena igual
  crime`) são as do narrador, aqui só para ver a tábua inteira.
- **Os passos** (decisão do Pedro, seção 8): o chão é pedra seca; **ao lado da água** (até 0,8 m da borda de cada poça e nas manchas do canto
  do dreno) é úmido (`'wet'`, um passo abafado, sem som de água); **dentro da poça** é `'water'` (o pé na água). A placa decide antes.

## 6. O que fica para as salas do capítulo (regras)

- **Ritmo:** verga, não arco. Abóbada só onde a história pedir (uma sala antiga dos Contáveis, um respiro); o padrão é viga e laje.
- **Mais baixo:** pé-direito de 3 a 4,5 m nas salas de puzzle; o alto só no salão de pesos do respiro 2 (o mirante) e no poço do elevador.
- **Pilares de 1,15 m** com plinto: contam como obstáculo na circulação (o pé de escada a 2 m ou mais, passagens de 1,5 m livres, já
  descontado o plinto).
- **A água tem causa e o fogo seca:** limo, poça e linha da umidade longe dos braseiros e das tochas; perto deles, fuligem e pedra seca. O
  chão úmido (`'wet'`) só AO LADO da água (margem do córrego, borda de poça, canto onde a água escorre), as poças e o córrego raso são
  `'water'`; o resto é pedra (decisão do Pedro, seção 8).
- **Tochas:** mais do que no capítulo 1, nas paredes (na face estreita de um pilar o brilho sobra para o ar), nunca de frente uma para a
  outra, sempre a 1,6 m ou mais de qualquer escrita e acima dela. Em sala de constelação: nenhuma tocha a mais.
- **Ferro:** corrente, argola, estribo e cinta onde algo pesa ou rachou; nunca na frente do que se lê nem na trajetória de um arremesso.
- **Furos:** estreitos e raros (`narrowHole`), nunca em cima de coisa de puzzle; os do capítulo formam a face 4 no mapa (a conta é da planta).
- **Poucos móveis:** ferragens, contrapesos, correntes, caixotes de carga. Madeira velha e molhada.
- **Desempenho:** tudo parado num lote; a sala de estilo tem 5 tochas, o braseiro e a luz do furo (o motor empresta as luzes reais às mais
  fortes); sem sombra além da `shadowLight` da sala.

## 7. Pedidos e conversas

### Do narrador (`docs/cap2/textos.md`): como atendo

| pedido | como |
|---|---|
| a **mureta** que esconde o cinto do Escrivão na cena do giz (s9) | uma mureta de pedra lavrada (o mesmo meio-fio do poço, `weightShaft`, com capa larga) entre ele e o jogador, com o topo pelo menos 10 cm acima do cinto do modelo (medir com o Escrivão posto na cena; deve dar ~1,15 m) **ou** a câmera de cima para baixo, como pede o roteiro. O giz fica na capa da mureta, virado para o jogador. Faço quando a cena existir |
| a **mesa do escritório sem o toco de giz** depois da cena | é a Biblioteca (sala do capítulo 1): o toco some quando o marco `escrivao` estiver dado. Uma linha na `biblioteca.ts`, na hora da cena; não mexi agora |
| a **vaga vazia** numa estante do Arquivo alto (s10, a p23) | uma prateleira com as tábuas encostadas e um vão do tamanho de uma, com a marca mais clara na pedra onde a tábua ficava (a poeira não pegou ali): o olho acha o vão sem brilho nenhum. Faço com a sala |
| um **dado de pedra** num segredo da s5 à s8 (a p21) | `stoneDie` pronto (está no canto molhado da sala de estilo) |
| os **três relevos de achados** CRIME, PENA e JULGAR | `achadoRelief` + os três desenhos prontos (`final-pc-achados.png`); a PENA posta na sala de estilo |
| o **ECO talhado no fundo do nicho** do altar (s18) | a mesma luz de toda palavra talhada que acende (`makeWordGlow`, `firefx.ts`); faço com a sala |

### O que preciso do enigmista (`docs/cap2/puzzles.md`, ainda sendo escrito)
1. A planta de cada uma das 18 salas com o **intocável marcado**: placas, pesos de puzzle, alvos e trajetórias de arremesso, frases,
   soquetes, braseiros, elevadores, linhas de visão, tempos.
2. **Como é um peso de puzzle.** O contrapeso de cenário é grande, preso a corrente e sem marca; o de puzzle precisa de uma cara própria (na
   Balança do capítulo 1: o número em todas as faces). Quero combinar isso antes de pôr contrapesos de cenário perto de qualquer puzzle.
3. Onde ficam os **furos da face 4** e os **segredos** (p19 a p27, as gemas do capítulo), para o cenário dar as dicas justas e discretas.
4. Que peças de puzzle são de **madeira** (gangorras, levadiças, cestos): a madeira do capítulo é velha e molhada, e eu confiro na LUT.

### O que preciso do narrador
1. As decisões dos relevos (**[DECIDIR]** itens 7, 8 e 9 de `textos.md`): o texto final de cada tábua, e se o Contável do JULGAR segura um
   dado. O desenho já está pronto para as duas versões.
2. Se alguma inscrição de ambiente (nunca de puzzle) for bem-vinda no salão de pesos do respiro 2, eu proponho o lugar; o texto é dele.

## 8. Decidido pelo Pedro (29/11)

1. **A madeira:** o marrom oliva `#382818` (a sala segue verde). Já é o que está na paleta.
2. **A paleta com 47 cores:** fica como está.
3. **O chão molhado no som:** só onde há água de verdade, em dois níveis. **Ao lado da água** (a margem do córrego, a borda das poças, o canto
   do dreno) o passo é **úmido e abafado** (`'wet'`): pedra encharcada, sem som de água. **Pisando na água** (a poça, o córrego raso) é o som
   de água (`'water'`). Nada de sala inteira `'wet'`. A sala de estilo já segue isso; o som novo do `'wet'` é do sonoplasta (`som.md`).
4. **A casa dos pesos é a régua** do capítulo, por enquanto: as salas saem dela.

## 9. O que não foi feito ou não foi testado

- O som do passo `'wet'` não foi ouvido no navegador (o código do piso foi conferido; o som é do sonoplasta).
- Nada foi medido num celular de verdade (as capturas de celular são do navegador com tela de 844×390 e toque).
- A linha da umidade estica a textura na vertical quando passa de 0,7 m (no canto molhado, 1,15 m): no pixel quase não se nota, mas é a
  única peça do kit fora da regra de "nada esticado".
- As salas do capítulo não existem: tudo aqui é régua e peça.
