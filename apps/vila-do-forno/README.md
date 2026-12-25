# Vila do Forno (nome provisório)

RPG de bichinhos em pixel art isométrica, original (personagens, mundo, regras e arte próprios). Já tem: menu inicial, criação do personagem
(menina ou menino, nome, pele, cabelo, roupa), cena de abertura com os personagens andando sozinhos, três times para escolher, a vila, a Estrada
do Barreiro e lutas por turno de **três contra três no próprio cenário**. Textos só em português.

A história e o universo: `HISTORIA.md` (com os segredos do enredo). As regras: `SISTEMA.md`. Quantos bichos vão existir, como
evoluem e a régua dos tamanhos: `BICHOS.md`.

## Rodar

    npm install
    npm run dev      # http://localhost:5198
    npm run build    # para uma página avulsa: npx vite build --base=./

No computador, setas ou WASD andam e Shift corre; no celular, um **direcional** nasce onde o polegar encosta (no fim do curso, corre) e o botão de agir fica à direita · Espaço ou o botão dourado conversa · M abre o menu · na luta, clique ou use os números. O jogo se guarda
sozinho no aparelho.

## No ar

https://peterpedrons-maker.github.io/dungeon-depths/vila-do-forno/ · **Pedido do Pedro:** atualizar sempre este link, a cada versão testada, sem atrapalhar em nada o
«Sentença». É só `bash tools/publica.sh` (com `ensaio`, só confere): ele leva apenas esta pasta para a branch principal, depois de montar tudo numa cópia limpa.

## Onde está cada coisa

- `src/regras.js`: as regras, sem tela: elementos, golpes, parceiros, times, bichinhos do mato, itens, níveis. **Os números se mexem aqui.**
- `src/mundo.js`: os lugares, quem anda neles, as conversas, a abertura (`mundoDeCima`, `madrugada` e `abertura`), o duelo com o mascarado (`duelo`), os grupos da estrada, o lugar da luta (`arena3x3`) e a pintura
  pixel a pixel. Ninguém é pintado por cima do que está na frente: quem passa atrás de uma
  árvore, casa ou barraca continua atrás, e **ela some inteira, ficando só o pé** (`pecas`, `refaz`). Volta quando a pessoa sai de trás.
  De um lugar para o outro se vai **andando** (`passagens`). Uma peça com `nome` é um portão: aberto, some de vez, com os obstáculos dele. Lugar com `escuro` é pintado à luz de quem anda, das piras e dos cogumelos.
- `src/tons.js`: as cores das variantes. A figura 131 é a 31 no tom 1; a paleta muda, e a folha é a mesma.
- `src/batalha.js`: a luta por cima do cenário, com a câmera mais perto (`enche`, `cheia` e `postos`, em `mundo.js`; a classe `lutando` no CSS): as animações em `ANIM`, golpes, partículas, as etiquetas de cada bicho ( a fila das vezes, as escolhas, a evolução).
- `src/mapa.js`: a aba Mapa (as regiões, os lugares, as nuvens e o zoom). O plano do mundo: `MUNDO.md`.
- `src/som.js`: a música de cada lugar (continua de onde parou), a da luta, as vinhetas (a música abaixa enquanto tocam), o ambiente e os efeitos. Só liga no
  primeiro toque na tela, porque os navegadores exigem. Volumes em Menu → Som e o botão no canto do palco.
- `src/ui/`: os ícones (`icones.png`, usados por `ico('nome')`) e as molduras, feitos por `tools/icones.py`.
- `src/janelas.js`: a criação do personagem e o menu (Time, Caminhos, Mochila, Mapa, Personagem, Elementos, Som). `src/ui.js`: o painel de botões. `src/estado.js`: o
  que fica guardado. `src/inicio.js`: carrega as imagens.
- `public/`: `vila`, `estrada`, `nogueiral` e `raizes` (os dois últimos só se carregam quando a viagem chega perto; `.png` o cenário, `_fundo.png` a profundidade, `.json` os obstáculos, `_chao.png` onde dá para andar,
  `_tras` o chão sem nada alto e `_pecas` cada árvore, casa, poste e barraca separados, com a profundidade), as folhas de
  sprites (`gente`, `feitos1` a `3`, `mato`, `mato2`, `mato3`, `gente2`: andar, correr e respirar em 8 direções; `acoes`: as poses da luta, uma linha por Feito), `mundo.png` e `nuvens.png` (o mapa-múndi), `retratos.png` e `tintas.json` (as cores da personalização).

- `src/golpes.js`: a coreografia de cada golpe (o movimento do corpo e o efeito); `src/formas.js`: as formas que os efeitos desenham. A comemoração do herói é a folha
  `public/festa.png` (`python3 folhas.py festa`), e o resumo da vitória é `resumo`, em `batalha.js`.

## Refazer a arte (dentro de `tools/`)

**Personagens** (Python com numpy e Pillow): `corpo.c` é o **escultor** (precisa do `gcc`; compila sozinho): funde os volumes de um bicho num corpo só. `spr.py` transforma o corpo em pixels, e
`gente.py` tem cada personagem e a lista `FOLHAS`. **Corpo inteiriço (pedido do Pedro):** o tronco é uma fila de volumes que se fundem (`lombo`), as pernas e os braços nascem dele
(`quatro`, `dois`, `bracos`, com joelho, canela, pata e dedos), e barriga, meia ou máscara é **pintura na pele** (`r.P`), nunca outra bola encostada. `r.membro()` junta as peças de um mesmo
membro, para uma perna não grudar na outra; `liga` diz quanto duas peças se fundem. **Gestos** (`GESTO`): `mao`, `braco`, `asa`, `cab`, `boca` e `encolhe` mexem os membros numa pose de luta.

    python3 folha.py capim remanso        # folha.png, para conferir depressa
    python3 folhas.py                     # todas as folhas, ~5 min; ou só uma: python3 folhas.py mato
    python3 passos.py                     # o tamanho do passo de cada um (rode depois de refazer as folhas): dá o ritmo das pernas
    python3 efeitos.py                    # os desenhos das skills (fogo, água, gelo, raio...), ~3 s
    ESC=2 python3 folhas.py retratos      # os retratos grandes
    ESC=2 python3 rostos.py               # depois dos retratos: acerta o recorte dos rostos (ui.js) e a altura de cada um na luta (regras.js)
    python3 folhas.py junta mato2         # só as poses de luta dessa folha (com ESC=2, só os retratos), sem refazer as outras

**Som** (Python com numpy, ffmpeg): `musica.py` tem as partituras, compostas para o jogo, e as toca com amostras de instrumentos (baixa sozinho as que faltam);
`sons.py` monta os efeitos e os ambientes com as gravações CC0 listadas em `public/som/CREDITOS.txt`, descompactadas em `<pasta>/x`.

    python3 musica.py /tmp/som luta       # uma música só; sem nome, todas (~40 s)
    python3 ouve.py /tmp/som              # confere compassos, choques de notas, equilíbrio e a emenda da volta
    python3 sons.py /tmp/som              # todos os efeitos e ambientes
    python3 icones.py                     # os ícones e as molduras da interface

Na luta os Feitos ficam **um de frente para o outro**: as poses de `acoes.png` saem quase de perfil (`LADO`, em `folhas.py`).

**Cenários** (Blender 4, Cycles): `vila.py`, `estrada.py`, `nogueiral.py`, `raizes.py`, `torre.py` (com `torre_dentro.py`) e `candeia.py` (o brejo e a cidade: `bash lugar.sh brejo candeia` refaz os dois, com as peças) modelam tudo por código. A escala é de
36 pixels por metro (`PPM` em `vila.py`, `src/mundo.js` e `src/inicio.js`, sempre iguais): uma pessoa tem ~1,8 m, uma porta 2,06 m e uma
árvore da estrada ~4 a 5 m.

    blender -b --factory-startup -P estrada.py -- 2 36 $PWD/e.exr && python3 post.py e.exr 2 e && python3 empacota.py e estrada

Cada coisa alta é também uma **peça** solta, que o jogo tira da frente de quem passa. Depois de refazer um cenário, refaça as peças: `sem` é o lugar sem
nada alto (mas com as sombras), `chao` é sem as sombras também, e `g0` a `g4` são as peças em grupos onde nenhuma cobre a outra (`lista` diz quantos grupos há).

    blender -b --factory-startup -P estrada.py -- 2 24 $PWD/t.exr sem  && python3 post.py t.exr 2 t
    blender -b --factory-startup -P estrada.py -- 2 10 $PWD/u.exr chao && python3 post.py u.exr 2 u
    for g in 0 1 2 3 4; do blender -b --factory-startup -P estrada.py -- 2 10 $PWD/p_g$g.exr g$g && python3 post.py p_g$g.exr 2 p_g$g; done
    python3 pecas.py estrada e t u p      # «sem dono» e «fora do lugar» têm de dar quase zero; coisa alta nova leva a marca `alto` em vila.py

Mudou um lugar em `src/mapa.js`? Rode `node lugares.mjs` antes de refazer a maquete. O mapa-múndi: `mundo.py` (`-- 2 40 $PWD/m.exr`, depois `post.py` e copiar para `../public/mundo.png`); com `nuvens` no fim ele desenha as nuvens, que `nuvens.py` recorta.

**O interior das casas** (`casas.py`): nove salas abertas na frente, como casa de boneca. `bash casas.sh` refaz todas (ou `bash casas.sh tome ola`); cada uma vira
`public/casa_<nome>.*`. O que há dentro de cada casa, quem mora nela, as portas que abrem e o que as trancadas respondem ficam em `src/casas.js`. Uma casa nova: a sala
em `casas.py`, a entrada em `CASAS` e a porta em `PORTAS`. Quem vive só dentro de casa (Dona Filó, Seu Damião) está na folha `gente2`.

**Conferência:** `node simula.mjs` (ou `1`, `2`, `3` e `4` ao mesmo tempo, em uns 15 segundos) joga milhares de lutas sem tela e mede o equilíbrio (rode depois de mudar um número); `node afina.mjs` acha os números dos adversários para as metas de dificuldade;
`node fases.mjs` confere a fase das criaturas em cada lugar, as de uma forma só, as variantes e o que cada uma deixa; `node formas.cjs`, o nível da base e o de cada forma, ganhar e trocar; `node evolui.mjs` confere os caminhos da evolução; `python3 mede.py`, a régua dos tamanhos; `node comitiva.cjs`, se os companheiros guardam distância;
`node mapa.cjs` abre a aba Mapa em vários momentos; `node duelo.cjs` encontra o mascarado com os três times, perde, volta e vence; `node segue.cjs` passeia sozinho e confere se os companheiros seguem sem travar; `node pisa.cjs` confere que ninguém flutua (o pé de cada figura na linha do chão, em todos os quadros); `node peso.cjs` mede os quadros por segundo das skills mais cheias, também num celular simulado; `node estrategia.cjs` abala, derruba, bate em quem caiu e confere a prévia da fila e a 2ª fase do chefe; `node equipar.cjs [pc|pe]` prova os amuletos, compra, veste, tira e abre os seis baús; `node casas.cjs [pc|pe|dt]` entra em todas as casas, olha tudo e bate nas trancadas; `node viagem.cjs` faz a viagem a Nogueiral pelos botões e mede se tudo se alcança a pé;
`node torre.cjs barco`, `torre` e `volta` (podem rodar ao mesmo tempo) jogam a Torre Afundada, das encomendas à Candeia-Mãe acesa, e medem o que se alcança a cada registro;
`node solidos.cjs` refaz o mapa do que é sólido (rodar depois de redesenhar um lugar); `node anda.cjs` mede se o andar é liso e se ninguém atrapalha o herói;
`node limites.cjs` confere que ninguém pisa em água funda, no vazio ou fora do cenário, em nenhum lugar (mapas em `/tmp/lim_*.png`: verde = por onde se anda);
`node brejo.cjs` faz a viagem a Candeia (as três lamparinas, o portão, as conversas, a loja, as casas, os segredos) e mede o que se alcança;
`node raizes.cjs` atravessa a masmorra inteira, das piras ao chefe, e mede o que se alcança a cada portão;
`node golpes.cjs`, os 99 golpes um por um (fotos em `/tmp/gp_*.png`); `node vitoria.cjs`, a comemoração e o resumo em quatro telas; `node som.cjs`, se a música, as vinhetas e os efeitos tocam na hora certa; `node direcional.cjs`, o direcional do celular; `node telas.cjs`, a luta em onze tamanhos de tela (nada da interface cobre ninguém); `node visao.cjs` (e `node visao.cjs pe`, no celular), se em cada luta de cada lugar dá para ver todo mundo; `node some.cjs`, se o que está na frente some e depois volta igual. Com `npm run dev` no ar,
`node joga.cjs comeco`, `lutas`, `nogueiral` e `celular` jogam pelos botões, do menu à evolução; as fotos saem em `/tmp`.
