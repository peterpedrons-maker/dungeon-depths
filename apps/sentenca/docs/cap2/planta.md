# Capítulo 2 · a planta (do `cenografo`, APROVADA pelo Pedro)

> **APROVADA pelo Pedro** (DESIGN.md §126). No jogo (com `?cap2=1`) já estão as duas salas que existem, no lugar daqui, e o mapa em quatro abas com o poço dos furos; as outras salas entram quando forem feitas. A planta é desenhada e conferida por
> `tools/planta/planta_cap2.py`, que lê a do capítulo 1 e grava `src/scene/planta_cap2.json` (só as salas do capítulo 2 que já existem):
> - `python3 tools/planta/planta_cap2.py --checar`: as conferências e a prova do quadrado;
> - `python3 tools/planta/planta_cap2.py docs/cap2/planta_cap2.png`: o desenho sem as faces;
> - `python3 tools/planta/planta_cap2.py docs/cap2/planta_cap2_faces.png faces`: o desenho com as faces.
>
> Imagens: `docs/cap2/planta_cap2.png` (sem as faces, como no caderno) e `docs/cap2/planta_cap2_faces.png` (com as faces).
> Cada uma tem os quatro andares lado a lado, com o capítulo 1 em pardo, e embaixo o **trajeto em corte**: a altura do chão, sala por sala.

## 1. A ideia em uma frase

**O capítulo 2 é uma espiral em volta do SALÃO DE PESOS**, um poço largo ao norte do capítulo 1, que vai do 2º andar ao subsolo fundo.
- **A 1ª metade dá a volta POR BAIXO dele.** Ela desce do Tribunal pelo oeste, por baixo das salas do capítulo 1, contorna o salão no
  subsolo fundo e sobe até a Biblioteca.
- **A 2ª metade volta POR CIMA.** Da Biblioteca, o elevador leva ao 2º andar e o Mirante dá para o salão inteiro. Dali o caminho desce em
  espiral pelas paredes do salão até a Balança Grande, no fundo dele.
- **As quatro salas dos furos (4, 7, 11 e 14) ficam nos quatro cantos do salão.** No mapa, o 4 fica com a balança no meio.

## 2. O trajeto (o que o jogador faz)

| trecho | por onde | altura |
|---|---|---|
| Tribunal → **Poço de Carga (C)** | o corredor sai da porta do Tribunal para o norte e vira para o oeste; o poço desce 6,4 m | +2,5 → -3,9 |
| C → **1 A Placa** | o corredor de carga passa **por baixo do Vestíbulo**, a sala onde ele acordou (34 m, 8 s) | -3,9 |
| **2 Os Quatro Pratos** | por baixo da ponta oeste da Cisterna; a 2ª metade da sala fica 2,5 m abaixo da 1ª | -3,9 → -6,4 |
| **3 O Contrapeso** | ao norte da Cisterna, já fora do capítulo 1; os poços dele descem a -12 | -6,4 |
| **4 A Casa das Máquinas** | o canto noroeste do salão; o patamar fica 7,6 m acima do salão de baixo (a grande descida) | -6,4 → -14 |
| **5, 6, 7** | **a volta por baixo do salão**, no subsolo fundo: a 5 ao norte, a 6 a leste, a 7 no canto sudeste | -14 |
| **8 As Pontes Levadiças** e **8b o poço que sobe** | a 8 sobe 6 m indo para o sul, por baixo da Chama Curta; a escada do 8b sobe mais 6,5 m, entre a Biblioteca, a Balança e a Ponte de Madeira | -14 → -1,5 |
| **9 a Biblioteca** | pela **porta nova** (Átrio, parede leste, perto da entrada) → o **elevador** (canto do fundo, à direita) | -1,5 → +7,3 |
| **10 O Arquivo Alto** | 2º andar, por cima da Sala de Aula e da Balança do capítulo 1, pela **porta alta** (o fim da passarela alta da direita) | +7,3 |
| **11 O Mirante dos Pesos** | 2º andar, por cima da Chama Curta, a galeria na borda sul do salão | +7,3 |
| **12 a 17** | **a espiral desce** pelas paredes do salão: 12 a oeste (+2), 13 ao norte (-2), 14 no nordeste (-6), 15 a leste (-8), 16 ao sul (-8), 17 a oeste, embaixo (-12) | +2 → -12 |
| **18 A Balança Grande** | o fundo do salão | -16 |

## 3. As duas salas que já existem (aprovadas): só o lugar, o giro e o lado da porta

| sala | o que muda | o que fica |
|---|---|---|
| **O Poço de Carga** | **gira para o oeste** (`d: 'W'`, origem no plano em 27,40 · 99,70). Fica a noroeste do Tribunal, entre a Lousa (2 m) e o Tribunal (3,5 m). | a entrada na frente e a porta no fundo, como hoje: só gira. A escada, o patamar, a cena da passagem e a cinta dos capítulos ficam iguais (tudo é local à sala). |
| **A Placa** | **muda de lugar**: vai para o bolsão vazio a oeste, entre a Cisterna, o Vestíbulo e o Fio (origem 12,00 · 72,00). | o giro (`d: 'N'`, como hoje) e as portas, como hoje. |

- **O defeito corrigido:** A Placa fica a 6,6 m do Fio e a 2 m do Vestíbulo. Com o corte novo do mapa (seção 6), ela ainda passa para a aba
  do subsolo, onde não há nada perto.
- **O que se perde:** a vista «da s1, por uma grade, a roda grande da s4» (`puzzles.md` §4) não cabe mais, porque a s4 fica a mais de 100 m dali.

## 4. A face 4: a prova do quadrado

Os furos (no plano; o mapa do caderno usa a mesma escala nos dois eixos e só gira 90°, com o norte para a direita, então um quadrado no plano
é um quadrado no caderno):

| canto | sala | furo | andar |
|---|---|---|---|
| noroeste | s4 A Casa das Máquinas | (52, -28) | subsolo / subsolo fundo |
| nordeste | s14 O Móbile | (84, -28) | subsolo |
| sudeste | s7 A Balança Acesa | (84, 4) | subsolo fundo |
| sudoeste | s11 O Mirante dos Pesos | (52, 4) | 2º andar |

**Lados:** 32,000 · 32,000 · 32,000 · 32,000 m. **Diagonais:** 45,255 e 45,255 m (= lado × √2). **Ângulos:** 90,000° nos quatro cantos.
A tolerância da ferramenta é 5 cm e 0,1°; o desenho é exato.
- O **centro** do quadrado é o meio do salão de pesos: lá não há furo. O mais perto fica a 60 m, então a figura lê como 4, e não como 5.
- **Nenhum furo ilumina coisa de puzzle (a regra das fichas, `puzzles.md` §3.3).** Cada furo fica num canto da sala, a 2 m ou mais das paredes,
  e longe do meio. Ainda assim, quem desenhar a s7 e a s14 deixa a balança e o móbile longe dele.
  **No jogo (30/11, DESIGN.md §141):** o furo da s14 está em (84, -28), exato, a 6,9 m do móbile; a s14 entra numa galeria a -2 (o corredor
  do motor é plano e vem da porta da s13) e desce 4 m até o chão (-6, como aqui); o teto subiu de -1 para +1,5. O quadrado conferido no jogo: 32,000 m.
- **O poço de cada furo sobe livre até o céu.** Os furos da s4, da s7 e da s14 ficam em salas fundas: cada um é um poço estreito e comprido
  (o `narrowHole`). A ferramenta confere que nenhum deles passa por dentro de sala, corredor ou ponte dos andares de cima, e que nenhuma sala
  nova tampa um furo do capítulo 1.

**Como ele conversa com as faces 1, 2 e 3.** No capítulo 1, o 1 fica no canto sudoeste, o 2 a oeste e o 3 é a diagonal de noroeste a
sudeste que passa pelo meio da Biblioteca. Todos ficam do lado sudoeste dessa diagonal, ou em cima dela. O 4 fica sozinho, do outro lado:
- a 37 m da diagonal do 3;
- a 37 m do furo mais perto do capítulo 1.

No mapa todo, as faces aparecem em ordem e separadas: 1 e 2 embaixo, à esquerda; 3 cruzando o meio; 4 em cima, à direita (no caderno, que
gira, o 4 fica na ponta norte). O 4 é o maior desenho até agora (lado de 32 m, contra 15 m do par do 2 e 42 m da diagonal do 3), como pede
o §73 («maior e mais difícil de enxergar»).

**Por que não «em volta da Biblioteca»:**
1. o furo da face 3 está no Átrio. Um quadrado em volta da Biblioteca teria esse furo dentro dele, e a figura leria como um **5**, que é a
   face do capítulo 3;
2. em volta da Biblioteca não há um poço livre de cima a baixo para o salão de pesos: o capítulo 1 ocupa o térreo e o subsolo ali.

O salão fica no primeiro lugar livre ao lado. Do Átrio da Biblioteca até a borda do salão são 36 m, e o caminho pelo 2º andar passa por
duas salas.

## 5. Os andares do mapa

O mapa de hoje tem duas abas (T e S, com o corte em -4 m). Proponho **quatro**:

| aba | faixa | o que tem |
|---|---|---|
| **2º andar** | +5 m para cima | o Átrio da Biblioteca (alto), o Arquivo, o Mirante, o salão |
| **térreo** | -3,5 a +5 m (o corte desce meio metro, para A Placa, a -3,9 m, sair do térreo) | o capítulo 1 de cima, o Poço de Carga, a 12, a 13, o salão |
| **subsolo** | -11 a -3,5 m | o subsolo do capítulo 1, A Placa, a 2, a 3, a 4, a 14, a 15, a 16, o salão |
| **subsolo fundo** | abaixo de -11 m | a 3 e a 4 (embaixo), 5, 6, 7, 8, a 17 e o fundo do salão (18) |

- A aba de cada sala sai, como hoje, da altura do chão, da entrada e da porta (`realWorld` em `scene.ts`).
- O Poço de Carga, a 4, o 8b e o salão aparecem em mais de uma aba, como o fosso e a Escadaria aparecem hoje.
- **A escala do mapa não muda: 1,231 px/m, a mesma de hoje.** O capítulo 2 cresce para o norte, que é o comprido da página (o caderno
  deita o norte para a direita). Ele não passa da largura de hoje (x de 3,4 a 102,5).
- Nenhuma sala encosta noutra na mesma aba (a 1,5 m ou mais); nenhum corredor passa por cima do desenho de uma sala da mesma aba.

**Os furos entre andares (proposta para o motor).** Hoje cada furo aparece só na aba da sala dele. Proponho que o mapa também marque **o poço
do furo nas abas de cima**, como um anel sem céu dentro: ele passa por ali de verdade, até o céu.
- **2º andar:** aparecem os dez furos juntos, as faces 1, 2, 3 e 4 inteiras, cada uma no seu canto. É a «vista do alto».
- **Térreo:** as faces 1 a 3 cheias e três anéis do 4 (o do Mirante fica acima).
- **Subsolo:** a 4 e a 14 cheias e o anel da 7.

Sem essa regra, o quadrado nunca aparece inteiro numa aba só (as quatro salas ficam em andares diferentes) e só sai sobrepondo as abas de
cabeça. **[DECIDIR 2]**

## 6. A Biblioteca (s9): o que muda nela

| o quê | onde (no Átrio) | por quê |
|---|---|---|
| **a porta nova** (térreo) | parede leste, a 2 m da entrada, no canto vazio entre a Ala do Museu e a parede da frente (local x 6, z -0,05) | é onde a escada do 8b chega; o furo do Átrio fica a 2,6 m, e quem volta à Biblioteca entra na luz dele |
| **o elevador** | canto do fundo, à direita (local 4,6 · -24,5) | longe das nove mesas da C-Bib e do furo; **a conferir:** o escritório do Escrivão fica «ao fundo à direita», atrás de uma grade |
| **a porta alta** (2º andar) | parede leste, no fim da passarela alta da direita (local x 6, z -23), depois da Sala de Aula | sai por cima da ala, para o Arquivo |

Não mexi em nenhuma ala. **A conferir no 3D, antes de abrir as portas:** as quatro lamparinas de parede e o que mais estiver nesses dois
trechos da parede leste.

## 7. As oportunidades que a planta abre (para o enigmista e o Pedro desenharem as salas)

**Uma sala que vê outra de cima**
- **O Mirante (11)** vê o salão inteiro:
  - as portas de 12 a 16, cada uma numa altura (a da 16 sem título);
  - a Balança Grande lá no fundo, 23 m abaixo;
  - as grades da 5 e da 17 rente ao fundo, por onde ele já passou ou vai passar.
- **O Arquivo Alto (10) fica bem em cima da Balança do capítulo 1.** Uma grade no chão do Arquivo mostra a balança velha lá embaixo, onde o
  jogador já esteve, pouco antes de as balanças do capítulo 2 ficarem sérias.
- **A Lousa de Giz (13) fica bem em cima da Lousa de Pedra (5), com a mesma grade 3×3.** A Lousa de Giz pede as LINHAS; a de baixo, só os
  pontos. Uma grade no chão faria a de cima mostrar a de baixo.
  **No jogo (30/11, DESIGN.md §140):** a grade fica a -2, como aqui; a entrada fica a +2 (o corredor do motor é plano e vem da porta da
  Lacuna), numa galeria de onde se desce 4 m dentro da sala; o teto subiu de +2,5 para +5,5. A grade no chão para a s5 não foi feita (12 m abaixo).
- **A 15 fica em cima da 6.** A borda alta do Escrivão (a gema da s15) dá para o salão.

**Um poço que liga dois andares**
- o salão (do 2º andar ao subsolo fundo, 28 m);
- o Poço de Carga;
- a descida da Casa das Máquinas (7,6 m; o patamar sobre o salão de baixo, onde fica a C7);
- os poços da 3, a -12;
- o 8b, a escada que sobe para a Biblioteca.
- **Os poços dos furos:** o da 4 passa ao lado do corredor 12→13, no térreo. Uma fresta nesse corredor mostraria o facho caindo. É o que faz os
  furos «fazerem sentido»: o jogador vê, de outro andar, o mesmo facho que viu lá embaixo.

**Um corredor que passa por baixo de uma sala já resolvida**
- **C→1 passa por baixo do Vestíbulo**, a 1ª sala do jogo: passos e pó lá em cima.
- **A 2 fica embaixo da ponta da Cisterna.** A água da cisterna pinga na sala, uma umidade com causa (o poço d'água em si fica de fora:
  conferido).
- **A 2ª metade inteira passa POR CIMA da 1ª:** a 12→13 sobre a 4, a 13 sobre a 5, a 14 e a 15 sobre a 6, a 16 sobre a 7. O jogador anda por
  cima do que resolveu uma hora antes.

**Uma janela para o objetivo**
- **Uma grade na Lousa de Pedra (5) dá para o fundo do salão e para a Balança Grande.** É o objetivo do capítulo à vista, 13 salas antes,
  vindo de baixo.
- **O Mirante** mostra o caminho todo de uma vez, vindo de cima.
- **A grade da 17**, que as fichas já pedem.
  **No jogo (05/12, DESIGN.md §157):** a s17 é a caixa da estimativa (12 × 22 m, girada para o norte, origem em (49, -1)); entra-se numa galeria a -8
  (o corredor plano da porta da s16) e desce-se 4 m dentro dela até o chão (-12), como na espiral desde a s12; o teto subiu de -7,5 para -4,5. A
  **porta**, na parede leste em z -12 do plano, ficou **no chão, a -12** (a estimativa dizia -16, o fundo do salão): o corredor do motor é plano, e a
  s18 entra no salão a -12 e desce os 4 m dentro dele (a aba do mapa não muda: as duas alturas são do subsolo fundo; o caminho especial
  «o Ensaio → a Balança Grande» passou para -12). A **grade** fica no canto do fundo à direita (plano 55; -19,3, a -11 no mundo), num desvio, de
  frente para a parede oeste do salão, a 3 m dela; a Balança Grande (68, -12) fica a 29° da frente. **[s18]** a parede oeste do salão precisa de
  um vão em frente à grade para a vista; a s17 já declara a vista ao motor (`views`).

**Atalhos de volta (área livre)**
- **o elevador da Biblioteca**, nos dois sentidos depois de usado;
- **a escada de serviço do fundo do salão (18)**, que sobe pela parede até o Mirante (11) e de lá à Biblioteca;
- **a grade da 5 para o salão**, que abre por dentro depois da 18 e liga o fundo à volta de baixo;
- **o atalho secreto do capítulo 1** (Tribunal → Poço) continua possível: ele passa a 2,5 m do Poço de Carga, sem cruzar nada.

## 8. O que muda nas fichas (`puzzles.md`) por causa da planta

- **s2:** em duas alturas, com a grade do meio no degrau (a 2ª metade 2,5 m abaixo).
- **s3:** entra-se pela parede comprida, do sul, e sai-se pelo leste.
- **s4:** a grande descida do capítulo (7,6 m do patamar ao salão de baixo). É mais alta do que a sala-quadro `cap2estilo.ts`, que tem 1,4 m.
- **s5, s6 e s7:** a volta por baixo do salão, no mesmo nível.
- **s8:** sobe 6 m e termina na escada do 8b.

Fora isso:
- a ordem das 18 salas não muda;
- as formas seguem as fichas (os tamanhos da ferramenta são estimativas por elas);
- nenhuma regra, solução ou tempo de puzzle foi tocado.

O rascunho do §4 dizia que «s5 a s8 sobem para o norte». Aqui a 5, a 6 e a 7 contornam o salão no fundo, e a 8 é que sobe, indo para o sul.

## 9. As conferências (todas passam)

`--checar` confere, em 3D:
- salas que se cruzam (com o capítulo 1 e entre si);
- corredores que atravessam salas ou outros corredores;
- corredores que voltam para trás e portas encostadas na entrada seguinte;
- no mapa: salas que encostam (a menos de 1,5 m) e corredores por cima de salas da mesma aba;
- o furo a 1,5 m ou mais das paredes, e o poço dele livre até o céu;
- nenhuma sala nova tampando um furo do capítulo 1;
- o quadrado.

Também mede os corredores. O mais longo é o C→1, com 34 m (8 s andando, por baixo do Vestíbulo); depois vêm 8→8b (26 m), 3→4 (24,5 m) e
12→13 (24,5 m). O mais longo do capítulo 1 é a ponte, com 15 m.

Uma diferença aceita: o Mirante encosta no salão no mapa, de propósito, porque é a borda dele (um espaço só).

## 10. O que o Pedro decidiu: APROVOU TUDO (o salão vira o volume da s18; DESIGN.md §126)

1. **A forma:** a espiral em volta do salão de pesos, ao norte do capítulo 1 (e não em volta da Biblioteca, seção 4).
2. **Os furos entre andares no mapa:** o anel nas abas de cima (motor: `realWorld` e `drawHoles`). Sem ele, o 4 nunca aparece inteiro.
3. **Quatro abas no mapa e o corte do térreo em -3,5 m** (hoje é -4). Meio metro, só para A Placa sair do térreo.
4. **O Poço de Carga girado para o oeste e A Placa no bolsão do oeste.** Isso faz o corredor de 34 m por baixo do Vestíbulo e tira a vista
   da roda da s4 a partir da s1.
5. **A Biblioteca:** a porta nova no térreo, a porta alta no 2º andar e o elevador no canto do fundo à direita (conferir com o escritório e
   as lamparinas).
6. **O salão de pesos:** é o volume da s18 (a Balança Grande no fundo e a escada de serviço) ou um espaço à parte, sem número, como o Poço de
   Carga? No motor, ele precisa ser uma sala.
7. **Ficha da s4:** ela vira a grande descida do capítulo (7,6 m). O enigmista e o cenógrafo conferem a C7 com o patamar mais alto.
8. **O desvio opcional ao norte da Chama Curta** (capítulo 1) fica onde está: embaixo do Mirante e em cima da 16, sem cruzar nada. Ele pode
   virar uma janela para o salão.

## 11. O que não foi feito ou não foi testado

- Nada foi montado no jogo: as salas novas são caixas com o tamanho estimado pelas fichas. Quando cada uma existir, a posição do furo dentro
  dela sai da planta (e o quadrado é conferido de novo, com `__mdd.skyHoles()`).
- As alturas de teto das salas do capítulo 1 vêm de `salas.json`. Para a Biblioteca, usei o Átrio alto (até +15,8 m) e as alas baixas (até
  +3 m); para a Cisterna, o poço d'água até -2,5 m (é uma estimativa: ela pode ser mais funda).
- Não foi feito o desenho «como no caderno» (girado, com o norte para a direita, na escala de 1,23 px/m). A conta da escala está feita; o
  desenho, não.
