# Mockup isométrico (ideia de jogo para depois de «Sentença») — v2

Pedido do Pedro (03/12): ver como seria um jogo de puzzle e aventura no mesmo universo, em terceira pessoa com câmera isométrica (estilo
Diablo), no auge dos Contáveis. Não faz parte do jogo; fica guardado para continuar depois (`ROTEIRO.md`, "Ideias"; o mundo em
`docs/mundo/MUNDO.md`). Na v2 (pedido do Pedro: "mais vivo") o espaço ficou coerente, a praça ganhou gente, som e efeitos, e o fim do vídeo
cai na Noite das Constelações.

## A cena

Uma **praça ao ar livre no alto de um morro**, no coração de uma cidade dos Contáveis, no fim da tarde (sem o muro que cortava a cena na v1):

- no centro, a **praça de lance**: o tablado, a mesa de pedra, o dado, o glifo CONFIRMADO talhado no tampo, a lousa com CASA NOVO BOM ? e dois braseiros;
- em volta, ao norte e a oeste, **casas de teto plano** com platibanda baixa e a **abertura no teto** para ver o céu (MUNDO §28), portas, janelas
  pequenas, uma escada externa até o teto; ao sul e a leste o platô acaba num muro de arrimo e a **cidade de baixo** desce o morro (a câmera vê por
  cima dos tetos, com as aberturas); uma escada desce para lá;
- a **verdade talhada em ouro** nas fachadas ao sol: a lei «JULGAR IGUAL LANÇAR» na casa da lei (em cima da fonte), VERDADE PEDRA, um nome talhado;
- os **boatos a giz** no muro da sombra (as fachadas viradas para leste): «ALGUÉM ACENDER CASA», BOATO ?, EU DAR TRÊS ?, AMIGO BOM;
- a **fonte e o canal**, com duas pontes, e a **cascata** onde o canal cai pelo muro de arrimo para a cidade de baixo;
- o **elevador de contrapeso** (os engenheiros do peso): a plataforma de pedra num poço, a alavanca com o glifo ABRIR na própria plataforma, o pórtico
  de madeira com três roldanas e a pedra do contrapeso que desce enquanto a plataforma sobe até o telhado;
- **A Casa** ao longe: um cubo escuro enorme sobre o horizonte, atrás das chapadas, na névoa do vale;
- a balança do mercado, bancos, jarros, cestos, plantas, duas oliveiras, a mesa da família com um pano esticado.

## Os Contáveis (13 figuras)

Humanoides de pele morena, **careca** (o crânio também é página), numa túnica sem manga até o joelho que deixa rosto, braços e canelas à mostra
(MUNDO §27). Os **pontos ficam numa grade, como os de um dado**: a **criança é lisa** (quase nenhum), o **adulto tem alguns**, o **velho fica quase
coberto**, e nos velhos os pontos vizinhos se ligam em riscos (a pele vira escrita). O filho da família herda pedaços do padrão do pai e do avô
(§12). Os pontos são emissivos: brilham pouco de dia e acendem na noite. Ninguém fala com a voz: a "voz" deles é o som da escrita.

1. **o escritor** escreve um boato novo a giz no muro da sombra (EU DAR TRÊS ÁGUA ?, uma promessa, §19), **traço a traço** (cada toque do giz é
   um ponto do glifo, na ordem da moldura, das linhas e dos pontos), com o braço seguindo o giz, o pó caindo e o risco do giz; quando acaba, olha,
   apaga com a mão e recomeça;
2. **o canteiro** talha uma verdade nova numa fachada (ÁGUA CAMINHO NOVO CONFIRMADO): cinzel na esquerda, maço na direita, lascas a cada golpe;
   cada glifo pronto brilha um instante;
3. **o velho da praça de lance** (o juiz que não julga: lança, §14) pega o dado, sacode, lança; o dado quica, rola e pousa; a PERGUNTA da lousa vira
   CONFIRMADO, o glifo do tampo acende com um brilho macio, sobem faíscas de ouro; ele abre a mão para a mesa;
4. **três que assistem** (dois adultos e uma criança) seguem o dado com a cabeça e levantam a mão quando confirma;
5. **a criança que joga dado** sentada no chão (só criança pode jogar por diversão, §30): joga, o dadinho quica, ela olha, pega de volta;
6. **a família à mesa** (pai, avô e filho): pai e avô escrevem em lousas, um de cada vez, e o filho olha quem escreve;
7. **quem carrega água**: o jarro no ombro, desce o canal até a fonte, enche (respingos), volta;
8. **o leitor do céu** no telhado olha para cima e aponta;
9. **quem passa**: sobe a escada da cidade de baixo com um cesto na cabeça, atravessa a praça e volta.

Na noite, ninguém mais trabalha: todos param e **olham o céu**.

## Efeitos

Pó de giz, lascas de pedra, faíscas de ouro, brasas dos braseiros, respingos, folhas e pó levados pelo vento, o pó dourado no sol baixo (um só
sistema de pontos de 1 a 3 px); o brilho do sol piscando no canal e na cascata; o bando de pássaros que cruza a praça (com sombra) e três pousados
na platibanda da casa da lei; a fumaça das cozinhas lá embaixo; sol baixo e quente com sombras compridas, esquentando ao longo do vídeo; o brilho do
CONFIRMADO; o glifo ABRIR que acende. **A Noite das Constelações** (MUNDO §21): o sol se põe, a cidade apaga os braseiros um a um (fumaça, o som da
chama sugada), a luz fica fria, aparecem as estrelas e, nelas, glifos (LUZ, ALGUÉM, TEMPO, VIDA: a escrita veio das constelações, §8); os
Contáveis olham para cima e os pontos da pele deles brilham.

O visual é o mesmo da v1: a imagem interna de 240 px de altura, a paleta fixa por tabela 3D, o contorno pela profundidade e o pontilhado de
`src/scene/engine/post.ts`. O que não se mexe é fundido numa malha por material (uma chamada de desenho cada); jarros e cestos são instâncias.

## Som (só gravações reais)

Tudo vem dos CC0 que o jogo já usa, lidos direto de `apps/sentenca/public/audio/sfx/` (nada copiado; créditos completos em
`public/audio/CREDITS.txt`). O som é posicional (o volume cai com a distância até o centro da câmera; o pan segue o lado da tela) e liga no 1º
clique ou tecla. Sem música.

| no mockup | arquivo | origem (OpenGameArt, CC0) |
|---|---|---|
| vento e rajadas | `wind`, `gust` | Storm Arwen 2022 — Tsorthan Grove |
| o canal, a fonte, a cascata | `c2_trickle` | 100 CC0 SFX #2 — rubberduck (laços de água corrente) |
| os braseiros; apagando na noite | `fire`, `burnout` | Fire Staff Sound Effects — LEGIT Audio |
| o giz do escritor e da família | `chalk1`, `chalk2` | Drawing with chalk |
| o escritor apagando o muro | `erase` | Pencil sounds |
| o cinzel batendo | `latch` (agudo) + `bounce4` | RPG Sound Pack — Kenney; 75 CC0 breaking/falling/hit sfx — rubberduck |
| o dado lançado, quicando, rolando, pousando | `throw1`, `bounce1-3`, `put1`, `put2`, `roll` | RPG Sound Pack — Kenney; rubberduck; Bowling ball rolling — qubodup |
| o CONFIRMADO | `plate2`, `locked`, `gong` (bem baixo e grave) | 100 CC0 SFX — rubberduck |
| o dadinho da criança | `bounce2-4` (agudos) | rubberduck |
| os passos (Escrivão e quem carrega água) | `step_stone_l/r` | Fantozzi's Footsteps — Fantozzi / qubodup |
| a alavanca | `creak`, `plate1`, `plate2` | rubberduck |
| a plataforma subindo, a corrente, o contrapeso, a parada | `rise`, `chain_run`, `weight_down`, `lift_stop`, `settle` | Stone door — bonebrah; Chain winch sounds — bart; 68 Workshop Sounds — bart; rubberduck |

Não há gravação de pássaros no acervo do jogo, então os pássaros são só visuais.

## Fingido

As figuras dos Contáveis são caixas animadas à mão (passo, sentar, olhar o céu), com a mão levada por IK (o `twoBoneIK` do rig do Escrivão,
`rig.js`); não reaproveitam o `escrivao.glb` porque o capuz e o manto dele esconderiam os pontos. A Casa, as chapadas, o vale e as estrelas são
pintados na tela por um shader (o horizonte fica preso ao mundo como se estivesse a uns 14 m atrás da praça), porque numa câmera ortográfica nada
"longe" diminui. O dado do velho tem uma física simples (quiques e atrito) e assenta na face mais virada para cima. Colisão por caixas. Não há
animação de correr nem de pular do Escrivão (corre o passo acelerado). O dia não passa de verdade: no roteiro a noite cai no fim; à mão, N liga e
desliga.

## Para abrir

Dentro de `apps/sentenca/` (precisa do `npm install` do jogo, pelo three), rode `python3 -m http.server 8765` e abra
`http://localhost:8765/docs/mockups/isometrico/`. Com `?auto` roda o passeio do vídeo. Controles: WASD/setas andar, Shift correr, Espaço pular,
E puxa a alavanca (em cima da plataforma), N noite, Z afastar a câmera; clique para ligar o som. Para depurar: `?paused`, `?camat=x,z`, `?view=m`
(metros na altura da tela), `?lineup` (criança, adulto e velho em fila), `?night`.

**O vídeo** (`docs/videos/mockup_iso_v2.mp4`, fora do git): `?auto&paused`, `window.__seek(t)` quadro a quadro a 30 fps (passo fixo de 1/60 s),
uma foto por quadro, e o som renderizado por `window.__renderAudio(seg)` (a mesma simulação num `OfflineAudioContext`, devolve um WAV), juntados no
ffmpeg. As imagens `mockup_iso_v2_1..4.png` (deviceScaleFactor 2) estão aqui; as da v1 (`mockup_iso_1..3.png`) ficam para comparar.

Arquivos: `main.js` (cena, roteiro, laço, pós-processo, céu), `npc.js` (os Contáveis), `audio.js` (o som), `tex.js` (texturas, glifos, escrita
aos poucos, pele, estrelas), `rig.js` (o Escrivão).


## Opinião do Pedro (03/12)
Aprovado: "ficou muito bom". Os NPCs ficaram com formato estranho; quando voltarmos, fazer os Contáveis com o mesmo cuidado do Escrivão (modelo próprio, rig, roupa). Fica guardado até «Sentença» terminar.
