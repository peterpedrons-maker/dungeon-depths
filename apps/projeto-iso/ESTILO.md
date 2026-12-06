# ESTILO: a base visual do próximo jogo dos Contáveis

Este projeto guarda **só o estilo visual** do mockup isométrico de «Sentença» (`apps/sentenca/docs/mockups/isometrico/`, aprovado pelo
Pedro em 03/12: "ficou muito bom"), para um jogo **totalmente diferente** no mesmo universo. Não há regra de jogo nenhuma aqui. O motor do
estilo fica em `src/estilo/` (módulos pequenos, sem nada da praça); a praça de demonstração em `src/cena/` só usa esse motor.
Nome provisório da pasta e do projeto: `contaveis` (o Pedro ainda escolhe o nome do jogo).

As fotos de referência estão em `docs/fotos/` (deviceScaleFactor 2): de dia, de dia com a câmera afastada (A Casa no horizonte), a Noite das
Constelações e o celular. Compare sempre com elas e com `mockup_iso_v2_1..4.png`.

## 1. Resolução e câmera

- A imagem interna tem **240 px de altura** (`?pix=` muda); a largura acompanha a proporção da tela (427 no 16:9, 519 no celular
  844×390). Ela é desenhada pequena e esticada para a tela **sem suavizar** (`image-rendering: pixelated`, `NearestFilter`), sem antialias,
  pixel ratio 1. O que é fino demais some; pense em **silhuetas e massas que leem a 5 m**.
- Câmera **ortográfica**, guinada de **45°** e mergulho de **35°** (a vista de Diablo). `viewH` = metros na altura da tela: **12** (`?view=`);
  afastada (Z) vai a 16,5. A câmera fica **presa à grade de pixels** (`CameraIso.posicionar`): andar não faz o mundo "nadar".
- A câmera olha do **sudeste para o noroeste**: vê as faces viradas para **+x (leste)** e **+z (sul)**. Monte as fachadas que importam
  nessas duas faces; as de trás nunca aparecem.
- Coordenadas da tela no chão: `u = (x − z)/√2` (para a direita), `v = −(x + z)/√2` (para o fundo). Andar: "cima da tela" = `FRENTE`,
  "direita" = `DIREITA` (`camera.ts`).

## 2. A paleta e a tabela 3D (LUT)

- Toda cor da imagem final é uma das **~80 cores** de `paleta.ts`. É a do mockup: a do capítulo 1 de Sentença mais os tons da superfície
  ao sol (arenitos, ocres, rosados do poente, verdes de oliva), sem os neons de Sentença.
- A cor mais perto é achada por uma **tabela 3D de 48³** (montada uma vez ao abrir, ~100 ms), com o verde pesando mais e o azul menos.
- Acrescente uma cor só se faltar de verdade (uma faixa lisa virando degrau feio): cada cor nova mexe na imagem inteira. `?nolut` mostra a
  imagem sem a paleta, para comparar.

## 3. Contorno e pontilhado (o pós-processo, `pos.ts`)

Na ordem: brilho barato (o que passa de 0,8 vaza 2 px), **ombro macio** por canal (a luz forte não estoura em creme), gama, **contorno**,
**pontilhado**, **paleta**.
- **Contorno pela profundidade**: só do lado de LÁ da borda (o pixel mais longe que os vizinhos), escurecendo para **45%**. A câmera
  ortográfica tem profundidade linear, então o limiar é em metros (**0,35 m**). Em Sentença (perspectiva) o mesmo contorno usa o inverso da
  distância e escurece para 32%.
- **Pontilhado ordenado** Bayer 4×4, **±1,5%** antes da paleta: as faixas viram trama em vez de degrau. Não aumente: a trama vira ruído.
- Não há (de propósito) oclusão de ambiente, névoa por sala, profundidade de campo nem ar quente sobre o fogo, que Sentença tem: se o jogo
  novo precisar, eles estão em `apps/sentenca/src/scene/engine/post.ts` (copie, não importe).

## 4. A luz do dia e da noite (`luz.ts`, `ciclo.ts`)

- **Duas luzes só**: o **sol** baixo e quente do sudoeste (o ÚNICO com sombra: mapa 2048, caixa de 40 m que anda com a câmera em passos de
  1 m) e o **hemisfério** (céu rosado-lilás em cima, chão quente embaixo: a sombra nunca é preta, é rosada).
- Luz pontual real só onde há fogo ou ouro aceso (um braseiro = uma `PointLight`). Poucas, sempre com motivo.
- **O dia que esquenta** (`dusk` 0→1): o sol desce, a sombra alonga, a luz vai de creme a laranja, a névoa e o céu esquentam. Padrão 0,35
  (`?dusk=`). No vídeo do mockup ele foi de 0 a 0,75 em 29 s.
- **A Noite das Constelações** (`night` 0→1, N alterna, uns 5 s para virar; `?night` começa de noite): o mesmo sol vira a luz fria das
  estrelas (azul, mais alta, fraca), o hemisfério cai para os azuis da noite, a cidade **apaga todo fogo** (um braseiro de cada vez, com
  fumaça), o brilho da água quase some, o bando de pássaros não voa, e quem brilha é o que é emissivo: o **ouro das verdades** (de 0,42 a
  0,82), o dado, as **estrelas com glifos**. No mockup os pontos da pele dos Contáveis também acendiam; voltam com o modelo deles.
- Material que deve brilhar mais de noite: `ciclo.brilho(material, dia, noite)`.

## 5. As cores 'sol' e 'ocre' (as texturas, `texturas.ts`)

Tudo procedural (canvas, pixel a pixel), sem arquivo de imagem:
- **'sol'**: o arenito pálido das fachadas ao sol ("lembra de longe o Egito antigo"); **'ocre'**: a pedra mais quente das casas de trás e
  dos terraços. Alterne as duas de casa para casa: é o que dá ritmo à fileira.
- **Tijolo** (32×16 px em fiadas desencontradas, aresta de cima clara e de baixo escura, lascas, rachaduras raras), **piso** (lajes de 32 px;
  o da praça tem 8×8 lajes por imagem para não se ver a repetição), **laje** (pedra lavrada: degraus, platibandas, vergas, capas de muro),
  **madeira** (veios verticais), **água**.
- **64 px por ladrilho e textura sempre em METROS**: `geoCaixa` acerta o UV de cada face pelo tamanho dela (1,2 m por ladrilho). Nada esticado.

## 6. As regras de material

- **Fundir o estático**: tudo o que não se mexe vai para um balde por material (`kit.sbox`, `kit.splane`, `kit.scil`, `kit.sgeo`) e sai
  numa malha só em `kit.fundir()` (chame UMA vez, no fim da montagem). Uma chamada de desenho por material.
- **Instanciar o repetido**: jarros e cestos são `InstancedMesh` (`Objetos.jarros`, `Objetos.cestos`).
- O que se mexe inteiro (uma planta que balança) é UMA malha por material (`porMaterial` em `objetos.ts`), não uma por peça.
- Tudo é `MeshLambertMaterial` (a luz do estilo é Lambert); o personagem também, com um pouco da própria cor como emissivo (lê na sombra).
- Formas de poucas faces com `flatShading`: a massa lê, o detalhe fino não.
- Hoje a praça custa **~110 a 140 chamadas de desenho por quadro** (contando a passada da sombra) e ~16 mil triângulos
  (`__contaveis.estado()` mostra). Para o celular, mantenha abaixo de ~150.

## 7. Verdade em ouro × boato a giz (`frases.ts`)

É a regra de leitura mais importante do mundo, e as duas escritas **nunca** se confundem:
- **`talhado` = VERDADE**: rebaixo leve em volta de cada glifo, sulco escuro na sombra e **ouro claro** por dentro, nítido; emissivo 0,42
  (mais de noite). Fica nas fachadas **ao sol**. Ouro brilhante é só da verdade: nada decorativo dourado.
- **`giz` = BOATO**: branco pálido, **falhado** (22% dos pixels faltam), com o pó em volta e escorrido embaixo; nunca dourado. Fica no
  **muro da sombra**, na altura da mão (boatos velhos mais altos e apagados, os de criança mais baixos).
- A textura é desenhada perto da densidade da tela (**22 px de glifo por metro**, `PPM`), sem mipmap, para o glifo não se desfazer.
- **Escrever aos poucos** (`escritaAosPoucos`): a frase é gravada toque a toque (cada `fillRect` do glifo é um toque de giz ou de cinzel, na
  ordem do traço: moldura, ligações, pontos); `revelar(n)` mostra os n primeiros, `onde(n)` diz onde está a mão. Na praça, um boato se
  escreve sozinho em laço só para mostrar o efeito; no jogo, alguém segura o giz.
- Os glifos vêm do léxico (`src/dados/lexicon.json`, CÓPIA do de Sentença; `glifosDe(id)`). Texto de parede novo é do roteirista: use só
  palavras do léxico.

## 8. Partículas (`particulas.ts`)

- **Um só sistema**: um `THREE.Points` com shader, 900 grãos num anel, uma chamada de desenho para tudo.
- Tamanho **na tela**, não em metros: **1 px** (pó, brasa, faísca, folha, respingo), **2 px** (baforada, fumaça perto), **3 px** (fumaça
  longe). Nada maior que 3 px.
- Sempre com causa e sempre pouca: o fogo solta brasa, o giz solta pó, o cinzel solta lasca, o sol baixo acende o pó no ar (só de dia), o
  vento leva folhas de oeste para leste, a verdade que acende solta faíscas de ouro. Efeitos prontos: `poDeGiz`, `lascas`, `faiscasDeOuro`,
  `baforada`, `brasa`, `fumaca`, `folha`, `poDourado`, `respingo`.

## 9. O céu e A Casa (`ceu.ts`)

- O longe é **pintado na tela** (numa câmera ortográfica nada diminui com a distância): o gradiente do fim de tarde, as **chapadas** de topo
  reto no horizonte, o **vale** em três camadas de morros na névoa, e de noite as **estrelas** (presas à tela) cintilando, com glifos
  escondidos nelas (LUZ, ALGUÉM, TEMPO, VIDA: a escrita veio das constelações).
- **A Casa**: um cubo escuro do tamanho de um mundo sobre o horizonte (duas faces, o topo, a quina acesa pelo poente). É o centro deste
  universo: **sempre lá, sempre longe, nunca perto**. Não a traga para a cena 3D.
- O horizonte fica preso ao MUNDO numa linha `v = horizonteV` e A Casa em `u = casaU`. Na praça: 11 e 14 (A Casa inteira com a câmera
  afastada no canto nordeste); no mockup eram 14 e 21, para a tomada final em cima do telhado. Ajuste para cada lugar novo.
- A névoa da cena (`Fog` 50 a 95 m) só desbota o muito longe e tem a cor da base do vale, para o chão distante emendar no céu.

## 10. O que mais o kit tem

- `kit.casa(...)`: a casa dos Contáveis de teto plano, com laje do teto, **platibanda** baixa, a **abertura no teto** para o céu (o escuro de
  dentro e o aro de pedra), janelas pequenas e altas, **porta** com soleira e verga, **escada externa** até o teto (com colisão).
- `kit.degrausZ`, `kit.frase`, `kit.box` (dinâmico).
- **Colisão por caixas** (`colisao.ts`): cada sólido tem a altura do topo; o chão de um ponto é o maior topo embaixo dele (`chao(x, z)`);
  sobe-se degrau de até 42 cm; topo 99 = parede. Raio de quem anda: 0,28 m.
- **Água** (`agua.ts`): a textura que corre e o brilho do sol (pixels que piscam), deitada (canal, bacia) ou em pé (bica, cascata).
- **Braseiro** (`braseiro.ts`), **pássaros com sombra** (`passaros.ts`: o bando e os pousados), **objetos** (`objetos.ts`: jarros, cestos,
  bancos, plantas em vasos, oliveira, qualquer coisa que balança), **sombra de contato** e **disco de brilho** (`efeitos.ts`).

## 11. O que é provisório

- **O Escrivão** (`escrivao.ts`, `public/models/escrivao.glb`, CÓPIAS de Sentença): só para ter alguém andando. Sem a roupa com peso (as
  molas do pano) e sem correr de verdade (é o passo acelerado). Quando o jogo novo tiver o seu protagonista, ele sai.
- **Os Contáveis** ficaram de fora: o Pedro achou o formato das figuras do mockup estranho. Quando voltarem, ganham modelo próprio, rig e
  roupa, com o mesmo cuidado do Escrivão (os pontos na pele numa grade de dado, a criança lisa, o velho coberto, brilhando de noite).
- O som, o roteiro automático do vídeo, o elevador de contrapeso e a balança do mercado não vieram (eram do mockup como cena, não do estilo).
- O nome do projeto (`contaveis`) e o título da página.

## 12. Como abrir e rodar

```
cd apps/contaveis
npm install
npx vite --port 5197 --strictPort      # http://localhost:5197/
npx tsc --noEmit -p .                  # tipos
npm run build                          # build de produção (base /dungeon-depths/contaveis/)
```

Controles: WASD/setas andar, Shift correr, **N** noite, **Z** afastar a câmera. No celular (na horizontal): o direcional no canto (empurrado
até a borda, corre) e os botões NOITE e LONGE. Parâmetros: `?pix=`, `?view=`, `?night`, `?dusk=`, `?nolut`, `?camat=x,z`, `?at=x,z`,
`?lang=pt|en|es`. Para testes: `window.__contaveis` (`estado()`, `noite(v)`, `ir(x, z, yaw)`, `avancar(seg)`, `continuar()`).

Os jogos do repositório não compartilham código: o que veio de Sentença foi **copiado** (o léxico, a fonte `mdd-pixel.otf`, o modelo do
Escrivão). Texto que o jogador lê vai nos três idiomas com `T('pt', 'en', 'es')` (`src/i18n.ts`).
