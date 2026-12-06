# projeto-iso (nome provisório)

Uma **base de estilo** para um jogo isométrico em pixel art, sem tema e sem regra de jogo: imagem interna de 240 linhas, câmera
isométrica ortográfica, paleta fixa por tabela 3D, contorno e pontilhado, sol baixo com sombras compridas e a noite com estrelas, céu
pintado, texturas procedurais, água, fogo, partículas, pássaros, casas e objetos.

- `src/estilo/`: o motor do estilo (renderizador, câmera, pós-processo, luz, céu, texturas, kit de construção, água, partículas,
  braseiro, pássaros, objetos, o viajante provisório).
- `src/cena/`: a praça de demonstração e o personagem controlável.
- `ESTILO.md`: o guia do estilo para quem continuar. `docs/fotos/`: as fotos de referência.

```
npm install
npx vite --port 5197 --strictPort     # desenvolvimento
npm run build                         # para o site do repositório (/dungeon-depths/projeto-iso/)
npm run build:pagina                  # dist/ com caminhos relativos, abre de qualquer pasta
```

WASD/setas andar, Shift correr, N noite, Z afastar; no celular, direcional e botões na tela.
