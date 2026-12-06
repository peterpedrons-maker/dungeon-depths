# ESTILO: a base visual isométrica

Este projeto guarda **só um estilo visual e o motor gráfico dele**, sem tema e sem regra de jogo, para servir de ponto de partida a um jogo
novo (qualquer tema). Nome provisório: `projeto-iso`. O motor fica em `src/estilo/` (módulos pequenos, sem nada da cena); a praça de
demonstração em `src/cena/` só usa esse motor e mostra tudo o que ele faz.

As fotos de referência estão em `docs/fotos/` (deviceScaleFactor 2): PC de dia, PC de dia com a câmera afastada, PC de noite afastada,
celular de dia e celular de noite. Mudou alguma coisa no motor? Compare com elas.

(De onde veio: o estilo saiu de um estudo isométrico feito dentro do jogo «Sentença», `apps/sentenca/docs/mockups/isometrico/`; nada do
tema dele ficou aqui.)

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

- Toda cor da imagem final é uma das **~80 cores** de `paleta.ts`: escuros e violetas frios, terras, castanhos e ocres do sol, arenitos,
  ocres de pedra, o fogo, a água, os dourados, verdes de folha, os azuis da noite e os rosados do poente. Sem neons.
- A cor mais perto é achada por uma **tabela 3D de 48³** (montada uma vez ao abrir, ~100 ms), com o verde pesando mais e o azul menos.
- Acrescente uma cor só se faltar mesmo (uma faixa lisa virando degrau feio): cada cor nova mexe na imagem inteira. Um tema novo pode trocar
  a paleta inteira (é só a lista). `?nolut` mostra a imagem sem a paleta, para comparar.

## 3. Contorno e pontilhado (o pós-processo, `pos.ts`)

Na ordem: brilho barato (o que passa de 0,8 vaza 2 px), **ombro macio** por canal (a luz forte não estoura em creme), gama, **contorno**,
**pontilhado**, **paleta**.
- **Contorno pela profundidade**: só do lado de LÁ da borda (o pixel mais longe que os vizinhos), escurecendo para **45%**. A profundidade da
  câmera ortográfica é linear, então o limiar é em metros (**0,35 m**).
- **Pontilhado ordenado** Bayer 4×4, **±1,5%** antes da paleta: as faixas viram trama em vez de degrau. Não aumente: a trama vira ruído.
- Ficou de fora (pode vir depois): oclusão de ambiente, névoa por região, profundidade de campo, ar quente sobre o fogo.

## 4. A luz do dia e da noite (`luz.ts`, `ciclo.ts`)

- **Duas luzes só**: o **sol** baixo e quente do sudoeste (o ÚNICO com sombra: mapa 2048, caixa de 40 m que anda com a câmera em passos de
  1 m) e o **hemisfério** (céu rosado-lilás em cima, chão quente embaixo: a sombra nunca é preta, é rosada).
- Luz pontual real só onde há fogo (um braseiro = uma `PointLight`). Poucas, sempre com motivo.
- **O dia que esquenta** (`dusk` 0→1): o sol desce, a sombra alonga, a luz vai de creme a laranja, a névoa e o céu esquentam. Padrão 0,35
  (`?dusk=`).
- **A noite** (`night` 0→1, N alterna, uns 5 s para virar; `?night` começa de noite): o mesmo sol vira a luz fria da noite (azul, mais alta,
  fraca), o hemisfério cai para os azuis, o brilho da água quase some, o bando de pássaros não voa, aparecem as estrelas, e quem brilha é o que
  é emissivo: **metade das janelas acende** (o material `janela` do kit), o fogo ganha uma poça de luz no chão.
- Material que deve brilhar mais de noite: `ciclo.brilho(material, emissivoDeDia, emissivoDeNoite)`.

## 5. As cores 'sol' e 'ocre' (as texturas, `texturas.ts`)

Tudo procedural (canvas, pixel a pixel), sem arquivo de imagem:
- **'sol'**: o arenito pálido das fachadas ao sol; **'ocre'**: a pedra mais quente das casas de trás e dos terraços. Alterne as duas de casa
  para casa: é o que dá ritmo à fileira. Um tema novo pode acrescentar temas de cor em `TEMAS`.
- **Tijolo** (32×16 px em fiadas desencontradas, aresta de cima clara e de baixo escura, lascas, rachaduras raras), **piso** (lajes de 32 px;
  o da praça tem 8×8 lajes por imagem para não se ver a repetição), **laje** (pedra lavrada: degraus, platibandas, vergas, capas de muro),
  **madeira** (veios verticais), **água**.
- **64 px por ladrilho e textura sempre em METROS**: `geoCaixa` acerta o UV de cada face pelo tamanho dela (1,2 m por ladrilho). Nada esticado.

## 6. As regras de material

- **Fundir o estático**: tudo o que não se mexe vai para um balde por material (`kit.sbox`, `kit.splane`, `kit.scil`, `kit.sgeo`) e sai
  numa malha só em `kit.fundir()` (chame UMA vez, no fim da montagem). Uma chamada de desenho por material. Crie cada material UMA vez e
  reuse (material novo = balde novo).
- **Instanciar o repetido**: jarros e cestos são `InstancedMesh` (`Objetos.jarros`, `Objetos.cestos`).
- O que se mexe inteiro (uma planta que balança, cada parte do personagem) é UMA malha por material, não uma por peça (`porMaterial` em
  `objetos.ts`, `fundirPecas` em `viajante.ts`).
- Tudo é `MeshLambertMaterial` (a luz do estilo é Lambert); o personagem com um pouco da própria cor como emissivo (lê na sombra).
- Formas de poucas faces com `flatShading`: a massa lê, o detalhe fino não.
- Hoje a praça custa **~135 a 160 chamadas de desenho por quadro** (contando a passada da sombra) e ~15 mil triângulos
  (`__iso.estado()` mostra). Para o celular, não deixe passar de ~160.

## 7. Partículas (`particulas.ts`)

- **Um só sistema**: um `THREE.Points` com shader, 900 grãos num anel, uma chamada de desenho para tudo.
- Tamanho **na tela**, não em metros: **1 px** (pó, brasa, faísca, folha, respingo), **2 px** (baforada, fumaça perto), **3 px** (fumaça
  longe). Nada maior que 3 px.
- Sempre com causa e sempre pouca: o fogo solta brasa, a água respinga onde cai, o vento leva folhas de oeste para leste, o sol baixo acende o
  pó no ar (só de dia), quem corre levanta pó. Efeitos prontos: `brasa`, `fumaca`, `folha`, `poDourado`, `respingo`, `baforada`, `poFino`,
  `lascas`, `faiscas`.

## 8. O céu (`ceu.ts`)

- O longe é **pintado na tela** (numa câmera ortográfica nada diminui com a distância): o gradiente do fim de tarde, as **chapadas** de topo
  reto no horizonte, o **vale** em três camadas de morros na névoa, e de noite as **estrelas** (presas à tela) cintilando, com algumas
  estrelas fortes.
- O horizonte fica preso ao MUNDO numa linha `v = horizonteV` (na praça, 11: com a câmera afastada no canto nordeste, as chapadas aparecem por
  cima dos tetos). Ajuste para cada lugar novo. Se o tema pedir um marco no horizonte (uma montanha, uma torre), o lugar dele é este shader.
- A névoa da cena (`Fog` 50 a 95 m) só desbota o muito longe e tem a cor da base do vale, para o chão distante emendar no céu.

## 9. O que mais o kit tem

- `kit.casa(...)`: a casa de **teto plano**, com laje do teto, **platibanda** baixa, uma **abertura no teto** (o escuro de dentro e o aro de
  pedra), janelas pequenas e altas (metade acende de noite), **porta** com soleira e verga, **escada externa** até o teto (com colisão).
- `kit.degrausZ` (escada maciça com colisão), `kit.box` (dinâmico).
- **Colisão por caixas** (`colisao.ts`): cada sólido tem a altura do topo; o chão de um ponto é o maior topo embaixo dele (`chao(x, z)`);
  sobe-se degrau de até 42 cm; topo 99 = parede. Raio de quem anda: 0,28 m.
- **Água** (`agua.ts`): a textura que corre e o brilho do sol (pixels que piscam), deitada (canal, bacia) ou em pé (bica, cascata).
- **Braseiro** (`braseiro.ts`: chama de cubinhos, brasas, luz, poça de luz de noite, `apagar()`/`acender()`), **pássaros com sombra**
  (`passaros.ts`: o bando e os pousados), **objetos** (`objetos.ts`: jarros, cestos, bancos, plantas em vasos, oliveira, qualquer coisa que
  balança), **sombra de contato** e **disco de brilho** (`efeitos.ts`).

## 10. O personagem provisório (`viajante.ts`)

Um viajante genérico feito só de caixas, sem arquivo de modelo: capuz, capa curta que voa para trás, túnica fria (contrasta com a pedra
quente), lenço vermelho (o ponto de cor que o olho acha), rolo de manta nas costas, botas escuras. Uns 34 px de altura na tela. Andar,
correr (o passo acelerado, inclinado), parado (respira, olha em volta) e no ar, tudo animado por código. As cores mudam por `criarViajante({...})`.
Quando o jogo tiver o seu protagonista, ele sai; a interface (`group`, `animar(dt, { speed, air })`) é a que o `Jogador` espera.

## 11. O que é provisório

- O viajante, a praça e o nome `projeto-iso` (pasta, `base`, título da página).
- Sem som, sem interface além da dica de controles, sem regra de jogo.

## 12. Como abrir, rodar e publicar

```
cd apps/projeto-iso
npm install
npx vite --port 5197 --strictPort      # http://localhost:5197/
npx tsc --noEmit -p .                  # tipos
npm run build                          # build do site do repositório (base /dungeon-depths/projeto-iso/)
npm run build:pagina                   # build relativo (base ./): o dist/ abre de qualquer pasta
```

`npm run build:pagina` é o mesmo que `npm run build -- --base=./`. Todo caminho do `dist/` sai relativo (`./assets/...`; a fonte entra
pelo CSS e vai para `assets/` com o resto), então dá para copiar o `dist/` para qualquer pasta de qualquer servidor. Conferir:
`cd dist && python3 -m http.server 8000` e abrir `http://localhost:8000/` (ou copiar para uma subpasta e abrir a subpasta). Abrir o
`index.html` direto pelo disco (`file://`) não funciona: o navegador bloqueia módulos JavaScript fora de um servidor.

Controles: WASD/setas andar, Shift correr, **N** noite, **Z** afastar a câmera. No celular (na horizontal): o direcional no canto (empurrado
até a borda, corre) e os botões NOITE e LONGE. Parâmetros: `?pix=`, `?view=`, `?night`, `?dusk=`, `?nolut`, `?camat=x,z`, `?at=x,z`,
`?lang=pt|en|es`. Para testes: `window.__iso` (`estado()`, `noite(v)`, `ir(x, z, yaw)`, `avancar(seg)`, `continuar()`).

Os jogos do repositório não compartilham código: a fonte pixel (`src/assets/fonts/mdd-pixel.otf`) é uma cópia. Texto que o jogador lê vai
nos três idiomas com `T('pt', 'en', 'es')` (`src/i18n.ts`).
