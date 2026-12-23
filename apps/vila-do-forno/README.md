# Vila do Forno (nome provisório)

Demonstração jogável em pixel art isométrica: uma vila de ceramistas original, com doze personagens próprios (três pessoas, seis bichos e
três evoluções) e a **primeira batalha por turno**: três Desfeitos soltos na vila (Emaranho, Toco e o chefe Chaleirão). Textos só em português
e sem som por enquanto.

A história e o universo estão em `HISTORIA.md` (com todos os segredos do enredo).
O jogo é um RPG de batalhas por turno; as regras estão em `SISTEMA.md`.

## Rodar

    npm install
    npm run dev      # http://localhost:5198
    npm run build

Setas ou WASD andam · toque segura para andar · Espaço usa o poder · E evolui (Telhinho, Cobalto, Vitral, a partir do nível 7).
Encostar num Desfeito (marcado com «!», ou com uma seta na borda da tela) começa a luta; nela, clique ou use os números, e toque na cena para
acelerar. O progresso fica guardado no aparelho; «Recomeçar» apaga.

## Onde está cada coisa

- `src/vila.js`: o motor (chão andável, seguidor, evolução, poderes, pintura pixel a pixel com a profundidade do cenário). Em JavaScript.
- `src/regras.js`: as regras da luta, sem tela: materiais, golpes, Feitos, Desfeitos, itens, níveis. **Os números se mexem aqui.**
- `src/batalha.js`: a tela da luta (cena, partículas, fichas, menus, pistas, evolução, subir de nível e aprender golpe).
- `src/estado.js`: o que fica guardado no aparelho.
- `src/App.tsx`, `src/index.css`: a página.
- `public/vila.png` (o cenário, 720×680, ~230 cores), `fundo.png` (a profundidade em 16 bits, canais R e G), `sprites.png` (as folhas),
  `dados.json` (os obstáculos).
- `public/luta.png` e `desfeitos.png` (os sprites da luta e os Desfeitos), `praca.png` (o fundo da luta).
- `docs/`: fotos do elenco e dos poderes.

## Refazer a arte (dentro de `tools/`)

**Personagens** (Python com numpy e Pillow): `spr.py` é o "torno de sprites" (volumes → pixels, rampas de cor, contorno, olhos) e `gente.py`
tem cada personagem.

    python3 folha.py     # folha.png, para conferir depressa
    python3 folhas.py    # ../public/sprites.png, 80×80 por quadro, ~2 a 3 min
    python3 folhas.py desfeitos   # ../public/desfeitos.png
    ESC=2 python3 luta.py         # ../public/luta.png, 152×152 por quadro

Colunas: 0-7 passo, 8-11 parado, 12 piscando, 13 prepara o golpe, 14 golpe. Linhas: 8 direções por personagem, na ordem de `CAST`
(a mesma de `ELENCO` em `src/vila.js`).

**Cenário** (Blender 4, Cycles): `vila.py` modela a vila toda por código.

    blender -b --factory-startup -P vila.py -- 3 36 $PWD/f.exr   # escala, amostras, saída; ~5 min
    python3 post.py f.exr 3 f                                     # reduz, contorna e limita a paleta
    python3 empacota.py f                                         # vila.png, fundo.png e dados.json em ../public

**Conferência** (com `npm run dev` no ar): `node prova.cjs` aciona os doze poderes, a evolução e o toque; as fotos saem em `/tmp`.

**A luta:** `node simula.mjs` joga milhares de lutas sem tela e mostra quanto cada jeito de jogar vence (rode depois de mudar um número).
`node joga.cjs` joga as três lutas clicando; `node saidas.cjs` testa fugir, perder e vencer quebrando.
