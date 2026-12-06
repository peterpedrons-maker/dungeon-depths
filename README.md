# Jogos

Monorepo com jogos independentes, cada um em `apps/<nome>/`. Veja [CLAUDE.md](./CLAUDE.md) para as regras de trabalho e a convenção
usada ao adicionar um novo jogo.

## Jogos publicados

- **«Sentença»** (`apps/sentenca/`): puzzle de masmorra 3D em primeira pessoa, pixel art (Three.js + React + TypeScript, PWA, em
  português, inglês e espanhol). O jogador, condenado por uma sentença escrita numa língua inventada, aprende a lê-la; o dado na mão é o
  companheiro e cada face é uma mecânica. Capítulo 1 completo; capítulo 2 em construção (atrás de `?cap2=1`).
  Jogar: https://peterpedrons-maker.github.io/dungeon-depths/sentenca/
  - estado e próximos passos: [`apps/sentenca/ROTEIRO.md`](./apps/sentenca/ROTEIRO.md)
  - o catálogo do que existe no jogo: [`apps/sentenca/docs/VISAO_GERAL.md`](./apps/sentenca/docs/VISAO_GERAL.md)
  - as decisões e o porquê: [`apps/sentenca/DESIGN.md`](./apps/sentenca/DESIGN.md)

Os jogos antigos (dungeon-depths, reino-e-masmorras, ricochete) foram removidos de `apps/` e continuam no histórico do git.

## Rodando localmente

Cada jogo é um projeto Vite isolado:

```sh
cd apps/sentenca
npm install
npm run dev          # o jogo em http://localhost:8083/
npm run verificar    # tipos e todos os verificadores (com -- --tudo: também o build, a colisão das salas e a cena da gema)
```

## Deploy

Um único workflow (`.github/workflows/deploy.yml`) builda todas as pastas em `apps/*` e publica no GitHub Pages a cada push na `main`.
Não precisa editar o workflow ao adicionar um jogo novo.
