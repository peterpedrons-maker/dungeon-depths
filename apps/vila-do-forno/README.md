# Vila do Forno (nome provisório)

RPG de bichinhos em pixel art isométrica, original (personagens, mundo, regras e arte próprios). Já tem: menu inicial, criação do personagem
(menina ou menino, nome, pele, cabelo, roupa), cena de abertura com os personagens andando sozinhos, três times para escolher, a vila, a Estrada
do Barreiro e lutas por turno de **três contra três no próprio cenário**. Textos só em português e sem som por enquanto.

A história e o universo: `HISTORIA.md` (com os segredos do enredo). As regras: `SISTEMA.md`. Quantos bichos vão existir, como
evoluem e a régua dos tamanhos: `BICHOS.md`.

## Rodar

    npm install
    npm run dev      # http://localhost:5198
    npm run build    # para uma página avulsa: npx vite build --base=./

Setas, WASD ou o dedo na tela andam · Shift (ou o dedo longe do personagem) corre · Espaço ou o botão dourado conversa · M abre o menu · na luta, clique ou use os números. O jogo se guarda
sozinho no aparelho.

## Onde está cada coisa

- `src/regras.js`: as regras, sem tela: elementos, golpes, parceiros, times, bichinhos do mato, itens, níveis. **Os números se mexem aqui.**
- `src/mundo.js`: os lugares, quem anda neles, as conversas, a abertura (`abertura`), os grupos da estrada, o lugar da luta (`arena3x3`) e a pintura
  pixel a pixel. Ninguém é pintado por cima do que está na frente: quem passa atrás de uma
  árvore, casa ou barraca fica atrás, e nela se abre um buraco redondo (`furo`), por onde se vê o que há do outro lado.
- `src/batalha.js`: a luta por cima do cenário (as animações em `ANIM`, golpes, partículas, fichas, a fila das vezes, as escolhas, a evolução).
- `src/janelas.js`: a criação do personagem e o menu (Time, Mochila, Personagem, Elementos). `src/ui.js`: o painel de botões. `src/estado.js`: o
  que fica guardado. `src/inicio.js`: carrega as imagens.
- `public/`: `vila` e `estrada` (`.png` o cenário, `_fundo.png` a profundidade, `.json` os obstáculos, `_chao.png` onde dá para andar,
  `_tras.png` e `_tras_fundo.png` o que há atrás das coisas altas, para o buraco), as folhas de
  sprites (`gente`, `feitos1` a `3`, `mato`: andar, correr e respirar em 8 direções; `acoes`: as poses da luta, uma linha por Feito), `retratos.png` e `tintas.json` (as cores da personalização).

## Refazer a arte (dentro de `tools/`)

**Personagens** (Python com numpy e Pillow): `spr.py` é o "torno de sprites" (volumes → pixels) e `gente.py` tem cada personagem e a lista `FOLHAS`.

    python3 folha.py capim remanso        # folha.png, para conferir depressa
    python3 folhas.py                     # todas as folhas, ~5 min; ou só uma: python3 folhas.py mato
    ESC=2 python3 folhas.py retratos      # os retratos grandes

**Cenários** (Blender 4, Cycles): `vila.py` e `estrada.py` modelam tudo por código. A escala é de
36 pixels por metro (`PPM` em `vila.py`, `src/mundo.js` e `src/inicio.js`, sempre iguais): uma pessoa tem ~1,8 m, uma porta 2,06 m e uma
árvore da estrada ~4 a 5 m.

    blender -b --factory-startup -P estrada.py -- 2 36 $PWD/e.exr && python3 post.py e.exr 2 e && python3 empacota.py e estrada

O que há atrás das coisas altas sai de mais duas imagens do mesmo lugar: `sem` (sem as coisas altas, mas com a sombra delas) e `chao` (sem a sombra também):

    blender -b --factory-startup -P estrada.py -- 2 36 $PWD/t.exr sem  && python3 post.py t.exr 2 t
    blender -b --factory-startup -P estrada.py -- 2 10 $PWD/u.exr chao && python3 post.py u.exr 2 u
    python3 empacota.py t estrada_tras e u      # sempre depois de refazer o cenário; coisa alta nova leva a marca `alto` em vila.py

**Conferência:** `node simula.mjs` joga milhares de lutas sem tela e mede o equilíbrio (rode depois de mudar um número);
`node evolui.mjs` confere os caminhos da evolução; `python3 mede.py`, a régua dos tamanhos; `node comitiva.cjs`, se os companheiros guardam distância;
`node buraco.cjs`, se o buraco abre para quem está escondido. Com `npm run dev` no ar,
`node joga.cjs comeco`, `lutas` e `celular` jogam pelos botões, do menu à evolução; as fotos saem em `/tmp`.
