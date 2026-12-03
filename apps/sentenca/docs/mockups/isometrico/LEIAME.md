# Mockup isométrico (ideia de jogo para depois de «Sentença»)

Pedido do Pedro (03/12): ver como seria um jogo de puzzle e aventura no mesmo universo, em terceira pessoa com câmera isométrica (estilo
Diablo), no auge dos Contáveis. Não faz parte do jogo; fica guardado para continuar depois (`ROTEIRO.md`, "Ideias"; o mundo em `docs/mundo/MUNDO.md`).

**A cena:** um canto de cidade dos Contáveis no fim da tarde: a praça de lance (mesa de pedra com o dado), a lei «JULGAR IGUAL LANÇAR» talhada
(verdade), «ALGUÉM ACENDER CASA» a giz num muro na sombra (boato), um mecanismo de peso (alavanca, glifo ABRIR que acende, plataforma que sobe
com contrapeso), balança, canal de água, oliveira, portas, a cidade lá embaixo. O Escrivão (o `escrivao.glb` do jogo) anda, corre e pula.

**Reaproveitado de «Sentença»:** o pós-processo de pixel (`src/scene/engine/post.ts`, com uma paleta nova de pedra clara), as texturas
(`src/scene/textures.ts`), os glifos (`src/book/font.ts` e o `lexicon.json` de verdade) e o rig do Escrivão (`src/scene/scribeRig.ts`).

**Fingido:** não há animação de correr nem de pular (corre o passo acelerado; o pulo congela um passo); colisão simples por caixas; sem o pano
do manto. Um jogo de verdade precisaria de animações próprias, física, câmera que lide com paredes na frente, os puzzles de escrita e
otimização para celular.

**Para abrir:** dentro de `apps/sentenca/` (precisa do `npm install` do jogo, pelo three), rode `python3 -m http.server 8765` e abra
`http://localhost:8765/docs/mockups/isometrico/` (com `?auto` roda o passeio automático). Controles: WASD/setas andar, Shift correr, Espaço
pular, E mecanismo.

As imagens `mockup_iso_1..3.png` estão aqui; os vídeos (grandes demais para o git) ficaram fora do repositório.
