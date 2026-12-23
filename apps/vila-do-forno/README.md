# Vila do Forno (nome provisório)

Demonstração jogável em pixel art isométrica: uma vila de ceramistas original, com doze personagens próprios (três pessoas, seis bichos e
três evoluções). Ainda não há inimigos nem batalha: os poderes são só visuais. Textos só em português por enquanto.

A história e o universo estão em `HISTORIA.md` (com todos os segredos do enredo).
O jogo é um RPG de batalhas por turno; as regras propostas estão em `SISTEMA.md`.

## Rodar

    npm install
    npm run dev      # http://localhost:5198
    npm run build

Setas ou WASD andam · toque segura para andar · Espaço usa o poder · E evolui (Telhinho, Cobalto, Vitral).

## Onde está cada coisa

- `src/vila.js`: o motor (chão andável, seguidor, evolução, poderes, pintura pixel a pixel com a profundidade do cenário). Em JavaScript.
- `src/App.tsx`, `src/index.css`: a página.
- `public/vila.png` (o cenário, 720×680, ~230 cores), `fundo.png` (a profundidade em 16 bits, canais R e G), `sprites.png` (as folhas),
  `dados.json` (os obstáculos).
- `docs/`: fotos do elenco e dos poderes.

## Refazer a arte (dentro de `tools/`)

**Personagens** (Python com numpy e Pillow): `spr.py` é o "torno de sprites" (volumes → pixels, rampas de cor, contorno, olhos) e `gente.py`
tem cada personagem.

    python3 folha.py     # folha.png, para conferir depressa
    python3 folhas.py    # ../public/sprites.png, 80×80 por quadro, ~2 a 3 min

Colunas: 0-7 passo, 8-11 parado, 12 piscando, 13 prepara o golpe, 14 golpe. Linhas: 8 direções por personagem, na ordem de `CAST`
(a mesma de `ELENCO` em `src/vila.js`).

**Cenário** (Blender 4, Cycles): `vila.py` modela a vila toda por código.

    blender -b --factory-startup -P vila.py -- 3 36 $PWD/f.exr   # escala, amostras, saída; ~5 min
    python3 post.py f.exr 3 f                                     # reduz, contorna e limita a paleta
    python3 empacota.py f                                         # vila.png, fundo.png e dados.json em ../public

**Conferência** (com `npm run dev` no ar): `node prova.cjs` aciona os doze poderes, a evolução e o toque; as fotos saem em `/tmp`.
