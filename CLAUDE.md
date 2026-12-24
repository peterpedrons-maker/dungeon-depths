# Monorepo de jogos

Este repositório hospeda **múltiplos jogos independentes**, cada um em sua própria pasta
sob `apps/`. Cada jogo é um projeto Vite completo e isolado: seu próprio `package.json`,
`node_modules`, config de build, etc. Eles não compartilham código entre si.

## Convenção para adicionar um novo jogo

1. Crie `apps/<slug-do-jogo>/` com um projeto Vite + React + TypeScript próprio
   (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/`).
2. No `vite.config.ts` do novo jogo, defina o `base` de produção como
   `/dungeon-depths/<slug-do-jogo>/` (o nome do repositório continua `dungeon-depths`
   por motivos históricos — o site publicado mora sob esse caminho).
3. **Não edite o workflow de deploy.** `.github/workflows/deploy.yml` já faz build de
   toda pasta dentro de `apps/*` automaticamente e publica cada uma em seu próprio
   subcaminho. O jogo `dungeon-depths` é o `ROOT_APP` e continua servido na raiz do site
   (para não quebrar o link já compartilhado); qualquer outro jogo fica em
   `/dungeon-depths/<slug-do-jogo>/`.
4. Rode `npm install` dentro da pasta do novo jogo antes de testar localmente.

## Jogos atuais

- `apps/dungeon-depths/` — twin-stick survivor-like, tema masmorra. Publicado na raiz do site.
- `apps/reino-e-masmorras/` — RPG single-player de masmorras em fantasia medieval, com
  menus/texto e um painel visual simples de combate estilo plataforma 2D. Publicado em
  `/reino-e-masmorras/`.
- `apps/vale-dos-clas/` — estratégia medieval num vale hexagonal: construa sobre um
  grid de hexágonos (Canvas 2D, renderização própria com sombreado/brilhos/partículas),
  colete madeira/pedra/comida/ouro, recrute tropas e ataque acampamentos neutros pra
  expandir o território. Sem backend, save em `localStorage`. Publicado em
  `/vale-dos-clas/`.
- `apps/arena-guerreiro/` — cena de teste em Three.js: arena isométrica com um guerreiro
  animado por esqueleto (SkinnedMesh montada em código + clipes de poses-chave em
  `src/game/clips.ts`, ossos longos divididos em 2 + camada de articulação/molas em `src/game/articulation.ts`, dedos,
  cabelo e capa com física), 5 classes (Guerreiro com montante de 2 mãos, Paladino com espada + escudo, Bárbaro, Caçadora, Mago) com
  sistema de equipamentos (`src/game/gear.ts`: aparência base + 1 peça por slot — arma, escudo, cabeça, peito, ombros, mãos,
  pernas, pés, costas — que muda o modelo; painel na tecla B, salvo em `localStorage`; armas/escudos/capas em
  níveis com desenho próprio, do inicial ao de fim de jogo — armas e escudos em `src/game/rig.ts`), combos de chão/aéreos e 4 skills cada, e render
  pixel art (visual de fantasia colorida estilizada; cel shading com sombra colorida, contorno colorido, rosto com expressões
  em `src/game/face.ts`, impact frames e linhas de velocidade). Publicado em `/arena-guerreiro/`.
- `apps/valdera/` — protótipo do MMO oldschool "Valdera", nascido da arena-guerreiro (mesmo
  personagem, combate e render pixel art). Design completo em `apps/valdera/DESIGN-MMO.md`.
  Lógica do jogo separada do desenho: `src/sim/` é TypeScript puro sem Three.js (personagem,
  atributos, combate, drop, inventário em grade, IA dos monstros, dados em `src/sim/data/`),
  pronto pra ir pro servidor depois; `src/game/` só desenha. Etapa 1: Vale do Trigal (lobos,
  javalis, ursos), nível/XP, atributos, drop no chão, mochila e equipamento. O mapa (320 × 320 m:
  estradas, rio, lago, áreas com nome e zonas de monstros) é definido em `src/sim/data/vale.ts`;
  o chão é pintado em blocos sob demanda (`src/game/world.ts`), o cenário é low-poly
  (`src/game/props.ts`), a vegetação é feita de cartões de folha com um atlas pintado por código (`src/game/flora.ts`), a grama
  densa em volta da câmera roda toda na GPU (`src/game/grass.ts`), construções e marcos ficam em `src/game/village.ts` (posições em
  `LANDMARKS` no `vale.ts`, que também define biomas e canteiros de flores), gente em `src/game/npcs.ts` e bichos mansos em
  `src/game/critters.ts` (os dois só enfeite, sem regra de jogo), a água (rio com correnteza, lago parado, raso pisável) é um shader
  em `src/game/water.ts` e a colisão usa a grade de `src/sim/collision.ts`. Relevo só visual (`src/sim/terrain.ts`, em TS e GLSL). Personagens: corpo e roupas esculpidos em
  `src/game/gear.ts` (malha com borda nítida entre materiais e braços abertos na escultura, `src/game/sculpt.ts`), rosto pintado
  projetado na cabeça (`src/game/face.ts`), passada/descanso/esquivas por curvas (`src/game/gait.ts`), arma guardada fora de
  combate (`Rig.stow` / `Player.updateStow`) e capa por modelo de vento (`CapeWind` em `src/game/jiggle.ts`).
  Texturas de foto CC0 em `src/assets/tex/`. Visual liso (sem pixel art; sombreado em degradê), câmera em 3ª pessoa estilo WoW
  (gira/inclina/zoom, fica no ângulo que o jogador deixou), qualidade automática se o jogo ficar lento, céu com nuvens e serra em
  volta do vale (`src/game/sky.ts`), minimapa e mapa (M). Save em `localStorage`. Publicado em
  `/valdera/`.
- `apps/valdera-classico/` — **MUDOU DE CASA: continua em `peterpedrons-maker/Valdera` (publicado em https://peterpedrons-maker.github.io/Valdera/). Não trabalhe mais nesta cópia.** Protótipo do Valdera no estilo dos MMOs clássicos em quadrados (câmera fixa de cima, tudo anda de
  quadrado em quadrado). Nasceu de uma cópia do `apps/valdera` (mesmo mapa, modelos, itens e fórmulas), mas é um app separado.
  As regras ficam em `src/sim/tiles.ts` (TypeScript puro, sem Three.js: ocupação de quadrados, A*, alvo e golpe automático, IA,
  corpos com saque, renascimento), 5 classes (`data/classes.ts`): habilidades (prontas até o nível 40), caminhos e treino em `src/sim/data/skills.ts` (Guerreiro e Paladino) e `skills-outras.ts` (Caçadora, Bárbaro e Mago), moradores/lojas/missões em `src/sim/data/people.ts`, refino/encaixes/gravação em `src/sim/craft.ts`, acessórios e materiais em `src/sim/data/extras.ts`, armazém da conta em `src/sim/vault.ts` (balcões em `src/ui/Craft.tsx`).
  `src/game/Game.ts` só desenha e lê a entrada (teleobjetiva quase ortográfica, dia e noite, recorte do que tapa o personagem),
  a colisão sai do próprio desenho (`src/game/solid.ts`: o que é sólido na altura do corpo fecha o quadrado; enfeite pisável leva `userData.soft`),
  golpes do jogador: gesto em `src/game/coreo.ts` (coreógrafo: passos → corpo inteiro a 40 poses/s) com `coreo-<classe>.ts`, efeito em `golpes-heroi.ts` (peças em `fx-heroi.ts`) e som em `sons.ts`, um de cada por habilidade (VISUAL.md, seção 12),
  `src/game/shots.ts` desenha o que voa e o que fica fincado (flechas, magias, totem, armadilha), roupas da Caçadora, do Bárbaro e do Mago em `src/game/gear-outras.ts`, a segunda arma de cada classe (daikatana, maça, machados gêmeos, besta, varinha com orbe) em `src/game/armas.ts`,
  `src/game/hero.ts` é o personagem e `src/game/doll.ts` o mesmo personagem fora do mundo (retrato e janela de equipamento). Interface em
  `src/ui/` (`kit.tsx` peças, `Hud.tsx` o que fica na tela, `Windows.tsx` janelas, `Skills.tsx` a de habilidades) montada em `src/App.tsx`: molduras esculpidas por
  `tools/interface.py`, ícones fotografados dos modelos por `tools/icones.mjs` (rodar de novo ao criar item, monstro ou morador). **Regras do personagem (atributos, treino, habilidades, ritmo, números): siga `REGRAS.md`**. **Plano do nível 1 ao 100 (faixas de equipamento, regiões, monstros, masmorras, ordem de trabalho): siga `MUNDO.md`; monstros por mapa em `BESTIARIO.md`**. **Coleta, reforço e runas (desenho, ainda não construído): `OFICIOS.md`**. Monstros dos mapas: dados em `src/sim/data/bestiario.ts` (raros incluídos), golpes e manias em `src/sim/bicho.ts`, corpos em `src/game/bichos/` (bichos e coisas) e `src/game/pessoas.ts` (gente e mortos-vivos, com `gear-inimigos.ts`), poças e efeitos no jogador em `src/game/perigo.ts`. Chefes: dados e fases em `src/sim/data/chefes.ts`, uma pose por golpe em `src/game/bichos/chefes-gente.ts` e `chefes-feras.ts` (estes também com o corpo); os humanos vestem o corpo do personagem (`src/game/corpo-heroi.ts`, figurino em `figurinos.ts`, armas em `armas-chefes.ts`), objetos dos golpes em `src/game/golpes-fx.ts`. Escultura dos bichos (pele em degradê, pelo, pena, cristal, braço aberto): `src/game/bichos/esculpe.ts`, `pelo.ts`, `pele.ts`; receita em VISUAL.md, seção 5. Feras do Vale em `src/game/bichos/vale.ts`. Marca de cada raro em `src/game/bichos/enfeites.ts` (bichos) e no fim de `pessoas.ts` (gente). O mesmo item veste diferente por classe: `src/game/gear-classe.ts`. Roupas do nível 12 ao 40: moldes em `src/game/oficina.ts`, trajes (conjuntos e faixas) em `src/game/trajes.ts`; armas de faixa, masmorra e covil por tema em `src/game/oficina-armas.ts`; conjuntos e bônus em `src/sim/data/conjuntos.ts`. **Mapas ao ar livre**: Vale (`data/vale.ts` + `src/game/world.ts` + `village.ts`), Estrada Velha (`data/estrada.ts` + `src/game/estrada.ts` + `estrada-marcos.ts`, em z < −200) e Morro dos Ogros (`data/morro.ts` + `src/game/morro.ts` + `morro-marcos.ts`, em −840 < z ≤ −560) e Baixada dos Corvos (`data/baixada.ts` + `src/game/baixada.ts` + `baixada-marcos.ts`, em z ≤ −840), na mesma malha; todos menos o Vale são montados só na primeira visita. Corpos de monstro são esculpidos num Worker por ordem de pressa (`src/game/escultor.ts`); `Game.adianta` pede os do mapa atual ao chegar. **Mapa novo**: dados em `src/sim/data`, caminhos com `tracado.ts`, passagens em `passagens.ts`, uma linha na tabela de `src/game/terras.ts`; peças comuns em `src/game/mapa.ts`, relevo de todos em `src/sim/terrain.ts` (TS e GLSL). **Todo mapa é feito de spots de caça** (`src/sim/data/spots.ts`: ninhos fixos, bônus, líder; regra em REGRAS.md, "Spots"). **Todo lugar conta uma história** (regra em MUNDO.md): nada entra no cenário sem motivo; textos dos marcos em `src/sim/data/notas.ts`. **Mina do Corvo** (masmorra 14–18): planta feita à mão e história em `src/sim/data/mina.ts`, desenho das peças em `src/game/mina.ts`, montada por `caves.ts`/`cave.ts` (estilo `mina`). **Celeiro Abandonado** (masmorra de garimpo 17–20): mesma receita em `src/sim/data/celeiro.ts` e `src/game/celeiro.ts`. **Fortim Abandonado** (masmorra de desafio 25–28, no Morro: cada chefe uma vez por dia, `desafio` em `monsters.ts` e `folgou` em `tiles.ts`): `src/sim/data/fortim.ts` e `src/game/fortim.ts`, com o 1º andar a céu aberto (estilo `patio` em `cave.ts`). **Campo de Prova** (tela de início → `src/ui/Prova.tsx`, personagem montado por `src/sim/prova.ts`, nunca vai pro save) pra lutar com qualquer monstro em qualquer nível. **Visual: siga `VISUAL.md`** — texturas próprias pintadas por
  `tools/texturas.py` (→ `src/assets/surf/`, usadas por `src/game/surface.ts`, com relevo), casas/telhados/muros montados com o kit
  `src/game/kit.ts`, chão em camadas (`paintGround` + `GROUND_GLSL`) e barrancos (`PLATEAUS` no `vale.ts`, parede em `src/game/cliffs.ts`). Personagens de desenho animado elegante
  (cabeça ≈ 1/4,5 da altura, formas grandes e limpas, cor quase chapada): um corpo base e um esqueleto só, e cada peça de `src/game/gear.ts`
  esculpida por cima, com desenho próprio por faixa (aventureiro, bronze, ferro); perspectiva fixa, com o corpo inclinado pra câmera e giro
  livre ao andar (`src/game/stance.ts`). Heróis da tela de início fotografados por `tools/capa.mjs`. Cavernas com andares: mapas, escadas, zonas e chefes em `src/sim/data/caves.ts` (mesma malha, x ≥ 400), desenho em
  `src/game/cave.ts`, bichos novos em `src/game/creature.ts`. Tela de início em `src/Start.tsx`; estúdio de modelos em `tools/estudio.html`. Save próprio em `localStorage`. Publicado em `/valdera-classico/`.

## reino-e-masmorras: KIT-DE-ARTE.md

`apps/reino-e-masmorras/KIT-DE-ARTE.md` é o arquivo com todos os prompts de arte
(sprites de inimigos/chefes/classes, cenas, mapas, ícones, etc.) do jogo, mais um
índice no topo do arquivo listando cada item com status (✅ pronto/integrado,
🕓 prompt escrito aguardando arte, 🎨 arte existe mas não foi integrada, ⛔ prompt
ainda não escrito).

**Toda vez que uma tarefa que tocar esse arquivo (ou adicionar conteúdo que precisa
de arte nova) for concluída, mande o arquivo pro usuário via SendUserFile** — ele
usa isso pra saber o que ainda falta gerar. Ao adicionar prompts novos, sempre
atualize o índice no mesmo commit (nova linha com status, e `<a id="...">` acima
do heading correspondente se for uma seção nova) — o índice não pode ficar
desatualizado.
