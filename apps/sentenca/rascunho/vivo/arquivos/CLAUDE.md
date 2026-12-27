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

- `apps/sentenca/` — **«Sentença»**: puzzle de masmorra 3D em primeira pessoa, pixel art (Three.js + React + TypeScript, PWA, três idiomas).
  O jogador, condenado por uma sentença escrita numa língua inventada (os Contáveis), aprende a lê-la; o dado na mão é o companheiro e cada face
  é uma mecânica; na ordem dos capítulos: Fogo, Peso, Eco, Troca, Deslizar, Atravessar (no dado são as faces 3, 2, 1, 4, 5 e 6); sem combate; mundo ligado estilo Metroidvania; 7 capítulos, ~110 salas.
  O jogo inteiro publicado, os 7 capítulos e os quatro finais (https://peterpedrons-maker.github.io/dungeon-depths/sentenca/), sem chave na URL (o 3 desde 15/12, `?cap3=0` volta ao jogo de antes; o 4 desde 23/12, `DESIGN.md` §280, `?cap4=0` volta ao jogo que acaba no 3; o 5, o 6 e o 7 desde 27/12, `DESIGN.md` §308, `?cap5=0`, `?cap6=0` e `?cap7=0`; todas só para teste): o capítulo 1 na versão dura (as leis L2/L3 e as três últimas salas duras) é o padrão, e o capítulo 2 vai até o altar do Eco e o fecho 2→3 (`DESIGN.md` §182; `?cap2=0` volta ao jogo antigo, só para teste).
  Onde está cada coisa:
  - **estado e próximos passos:** `apps/sentenca/ROTEIRO.md` (comece por aqui);
  - **o catálogo completo do que existe no jogo** (salas, motor, interface, som, arte, abertura, caderno, testes, publicação):
    `apps/sentenca/docs/VISAO_GERAL.md`;
  - **decisões e o porquê:** `apps/sentenca/DESIGN.md` (índice «como é hoje» no começo); a história: `HISTORIA.md`; a língua: `LINGUA.md`;
    a arte: `DIRECAO_DE_ARTE.md`; as soluções: `PUZZLES.md`; o capítulo 2: `docs/cap2/`;
  - **código:** `src/scene/scene.ts` é o motor (o `createScene`, dono do estado e do laço); os subsistemas grandes em `src/scene/engine/`
    (pós-processo, abertura, mundo, luz, leitura, passagem, perguntas, entrada, movimento, tela inicial, carregamento, o laço `frame`, o som e a cor do
    lugar, o dado (HUD e física), tamanho e qualidade, salvamento, `__mdd`; `DESIGN.md` §145–146); uma sala por arquivo em `src/scene/rooms/` (as fora do jogo em `rooms/reserva/`); verificadores
    em `tools/verify_*.mjs` (os que pedem servidor: `verify_colisao`, `verify_gema`, `verify_desempenho`).
  - **antes de commitar:** `npm run verificar -- --tudo` (dentro de `apps/sentenca/`: o tsc, o build, todos os `tools/verify_*.mjs`, inclusive
    `verify_i18n`, a colisão de todas as salas e a cena da gema; sem `--tudo`, só o tsc e os verificadores sem servidor), e subir o cache do
    `public/sw.js` quando o jogo mudar.

## Onde estamos (sentenca)

**O estado do projeto, o plano dos capítulos e os próximos passos ficam em `apps/sentenca/ROTEIRO.md`** (uma página; atualizar a cada commit
de sala ou decisão). O `DESIGN.md` é o diário do projeto: comece pelo índice «como é hoje» no começo dele.

## REGRA ACIMA DAS OUTRAS (sentenca): o MAPA vem antes de qualquer sala

Pedido do Pedro: **em todo capítulo novo, a primeira coisa a fazer, antes de gerar qualquer sala, é a PLANTA (o mapa)**. O mapa faz parte da lore
do jogo: os furos redondos de luz (21 no jogo todo, um por sala) desenham as faces do dado no mapa do caderno (cap. 1 = faces 1, 2 e 3; cap. 2 =
4; cap. 3 = 5; cap. 4 = 6; `DESIGN.md` §73), e tudo tem de caber. Por isso, nesta ordem:
1. a planta do capítulo inteiro (`tools/planta/`, como `planta_cap1.py`), com todas as salas, os andares, os corredores, os atalhos e o que se vê
   de onde, encaixada nas plantas dos capítulos anteriores;
2. os furos do capítulo no lugar certo, com a PROVA numérica de que desenham a face dele no mapa (sem se misturar com as faces anteriores e sem
   iluminar puzzle), e a conta dos 21 conferida;
3. a aprovação do Pedro, com a imagem da planta;
4. só então as salas, uma por uma.
Nenhuma sala de capítulo novo entra no jogo fora da planta aprovada (no máximo como teste atrás de uma chave, como foi o `?cap2=1` do capítulo 2).
O porquê (Pedro): um trabalho de cada vez, sem refazer sala depois; e, pensando o mapa primeiro (o nome de cada sala, os corredores, onde fica
cada coisa, o trajeto do jogador, onde ele desce e sobe), as salas nascem do mapa e ficam mais elaboradas (uma vê a outra de cima, um poço liga dois
andares, uma janela mostra o objetivo), em vez de puzzles soltos ligados depois. As duas salas do capítulo 2 feitas antes da planta ficam como estão.

## NÃO ESQUECER NADA DO CAPÍTULO (sentenca): o orçamento entra na planta e é conferido antes de fechar

Pedido do Pedro (15/12), depois de o capítulo 3 ficar com 1 de 3 gemas: **«não pode esquecer mais daqui pra frente, senão tem que ficar
voltando pra refazer coisas»**. Por isso, em todo capítulo:
1. **a planta já traz o orçamento inteiro, sala por sala**, segundo `docs/CAPITULOS_4-7.md` e `HISTORIA.md` F0: as gemas (3, 3, 3, 4, 4, 4;
   `src/story/gems.ts`), a constelação do capítulo, os furos da face dele, as folhas dela, as aparições e pistas do Escrivão (com a força), as
   perguntas do dado, os achados de palavra (LANÇAR incluído), os segredos de volta (atalhos e o que só uma face nova abre num capítulo velho),
   os ecos espalhados e os momentos de história. Nada «decidir depois» fica sem dono e sem sala;
2. **cada sala, ao ser entregue, diz o que do orçamento ela já cumpriu** (e o `ROTEIRO.md` mantém a conta);
3. **antes de tirar a chave de teste de um capítulo**, conferir a conta inteira (`node tools/verify_orcamento.mjs`; um capítulo novo ganha a conta da planta dele lá) e dizer ao
   Pedro o que está feito e o que falta, sem esconder nada.

**Os ecos daqui em diante (Pedro, 15/12):** ficam espalhados pelo mundo, não num lugar só: andando, parados, sentados, nos puzzles e nos
respiros (um respiro pode ser um lugar cheio deles, como uma pequena cidade de ecos). A conversa pelo giz vale onde houver eco.

## O MUNDO EM DUAS METADES (sentenca): a divisa entre os capítulos 3 e 4

Decisão do Pedro (16/12): para o jogo não pesar mais a cada capítulo, o mundo se divide em **duas metades** (capítulos 1 a 3 e capítulos
4 a 7), e o jogo monta **só a metade em que o jogador está**. Regras:
1. **Só dois pontos de cruzamento**: a **passagem 3→4** (uma descida/elevador) e o **elevador entre a cidade dos ecos e a Biblioteca**. Nenhum
   outro caminho cruza a divisa; a planta do capítulo 4 já nasce com isso.
2. **O carregamento é a viagem** (como os elevadores de Metroid Prime): nunca uma tela de «carregando». Durante a viagem, a metade de trás é
   solta e a da frente é montada aos poucos (primeiro as salas perto da chegada), com a imagem lisa; se o aparelho for lento, o elevador
   para no meio (tranco, correntes, máquina) e segue quando estiver pronto. O cartão do capítulo pode vir durante a descida.
3. **O motor** (antes de a 1ª sala do capítulo 4 entrar no jogo): montar uma metade só; guardar por NOME de sala o que foi resolvido na
   outra; o mapa do caderno mostra as duas metades sem elas estarem montadas (`src/scene/mapa_metades.json`:
   rode `node tools/bake_mapa.mjs` quando entrar sala nova ou uma mudar de lugar ou de tamanho; `DESIGN.md` §275). Dentro de cada metade, as salas longe continuam dormindo no
   celular (`DESIGN.md` §227).

## ATÉ O FIM DO JOGO, SEM PEDIR AUTORIZAÇÃO (sentenca)

Pedido do Pedro (26/12): «Quando você acabar de fazer as salas, quero que já faça os finais, e tudo mais, não precisa me pedir autorização de nada. Vai fazendo tudo até ficar
pronto.» Por isso, daqui em diante (o resto do capítulo 6, o capítulo 7, os finais, o epílogo, o fecho dos capítulos 5 a 7):
1. **não parar à espera de aprovação** (planta, puzzle, arte, texto, som, filme, tirar a chave de teste de um capítulo): decidir pela recomendação do agente e pelo que ele já aprovou, registrar, publicar e
   seguir. Mostrar o que ficou pronto (imagem, vídeo, faixa, link), sem pergunta que trave o trabalho; se ele pedir uma mudança, ela passa à frente;
2. **as regras de qualidade continuam todas**: o mapa antes das salas (com a prova dos furos e o orçamento inteiro), o `enigmista` com o verificador dele, os três idiomas, as conferências, nunca baixar o nível;
3. **continua a precisar da palavra dele** só o que não é fazer o jogo: reescrever a história do git ou mudar o repositório para privado, apagar trabalho, gastar dinheiro, contas e senhas, anunciar fora do jogo.

## Decisões de detalhe (sentenca)

Pedido do Pedro (30/11): nas decisões de detalhe que os agentes levantam (nomes, subtítulos, títulos dos autos, um texto de parede, um ajuste de
luz), **siga a recomendação do agente** e registre a decisão no documento dela; só pergunte ao Pedro o que muda a história, um puzzle já
aprovado, a planta ou o rumo do jogo.

Pedido do Pedro (15/12): **o puzzle pode ser difícil, a MECÂNICA nunca.** «O jogador quer fazer alguma coisa e consegue.» Toda peça de
puzzle que se toca tem alvo fácil no mouse, no toque e no controle: peças pequenas ou juntas (contas, cravos, teclas, casas) usam a lousa-painel
(o zoom do §184, com navegação pelo direcional), nunca mira fina de longe. Quem projeta a sala (`enigmista`) e quem a desenha (`cenografo`)
conferem isso antes de entregar.

Pedido do Pedro (06/12): **não gravar vídeos de solução de puzzle** (os longos ficam ruins de entender e custam muito tempo). A solução vai por
TEXTO, passo a passo, na resposta e no `PUZZLES.md`. Nos testes, no máximo uma ou duas capturas quando ajudam a mostrar uma mudança visual.
E os **nomes de sala e as legendas que entregam a mecânica ficam abstratos** (só o lugar e o clima, nunca o que fazer).

Pedido do Pedro (08/12): **nada de passadas inteiras pelo jogo** (jogar e rejogar capítulos de ponta a ponta, gravar). Cada sala já é conferida
quando é feita (verificador, colisão, `--tudo`); quem joga do início ao fim é o Pedro, e ele avisa o que achar. Diga o que foi conferido e publique.

Pedido do Pedro (10/12): **ajuste pequeno não roda a conferência completa.** Para um ajuste pequeno (um texto, um detalhe de interface, um verificador,
o salvamento de um campo), basta `npm run verificar` sem `--tudo` (o tsc, o build e os verificadores sem servidor) e o verificador da sala mexida;
o `--tudo` fica para sala nova ou refeita, mudança no motor, na colisão ou em muitas salas de uma vez.

Pedido do Pedro (13/12): **sala nova também não roda a conferência do jogo inteiro.** Basta saber que a sala em questão está feita e funcionando:
o verificador dela (o puzzle), a colisão dela, o tsc, o build e os verificadores sem servidor. E **o capítulo 3 vai de duas em duas salas**: a cada
par pronto, mostrar ao Pedro com um **link de teste** para ele andar nelas (não precisa resolver), antes de seguir para o próximo par.

Pedido do Pedro (22/12): **nunca perder trabalho.** A máquina reinicia sem avisar e apaga o que não foi enviado (em 22/12 perdeu-se um dia de
trabalho dos agentes assim). Por isso: (1) no começo de toda sessão que for mexer no jogo, ligar a cópia automática
(`PASTA_EXTRA=<scratchpad> setsid nohup apps/sentenca/tools/salva_rascunho.sh --sempre >> /tmp/rascunho.log 2>&1 &`): a cada 30 minutos (decisão do Pedro, 22/12: cada envio conta no limite de 100 montagens por dia da demo na Vercel; `docs/DEMO_VERCEL.md`) ela manda
o que mudou para `apps/sentenca/rascunho/vivo/` no GitHub, sem publicar o jogo (e recusa dado pessoal ou chave); conferir o `/tmp/rascunho.log`;
(2) publicar cada parte assim que ela passa nos testes, em vez de juntar várias; (3) quem publica segura a trava (`flock /tmp/rascunho.lock`), para
o último commit do envio ser o do jogo; (4) depois de um reinício, olhar primeiro `apps/sentenca/rascunho/`.

Pedido do Pedro (26/12): **o corpo do Escrivão (ou de qualquer personagem) nunca estica nem se deforma** para alcançar uma coisa. Se o braço não chega, muda-se o lugar, a altura ou a pose
do corpo inteiro; o comprimento do braço, da manga e da mão é sempre o do modelo aprovado. Conferir de perto, de longe e de lado antes de mostrar.

## Subagentes do projeto

- **`narrador`** (`.claude/agents/narrador.md`): roteirista/narrador de «Sentença». Use para escrever e revisar pensamentos do jogador,
  falas do dado e do Escrivão em glifos, o diário de "a que veio antes", textos de parede e o arco da história, seguindo `HISTORIA.md`,
  `LINGUA.md` e o léxico. Só mexe em texto (não em puzzles, tempos de cena ou gráficos).
- **`cenografo`** (`.claude/agents/cenografo.md`): level designer e diretor de arte de «Sentença». Use para dar vida aos ambientes
  (arquitetura, luz, desgaste, objetos que contam história, partículas e movimento, circulação, composição e acabamento) e para revisar salas com
  olho de arte e de level design, seguindo `DIRECAO_DE_ARTE.md` e o `DESIGN.md`. Testa no navegador (PC e celular). **Não quebra puzzles**: não muda
  soluções nem o que o jogador precisa ver, alcançar ou acertar; não escreve textos (isso é do `narrador`). Também roda como **chat separado**
  (uma sessão própria, com o Pedro conversando direto com ele), na branch `claude/cenografo`; como subagente, não faz commit.
- **`sonoplasta`** (`.claude/agents/sonoplasta.md`): designer de som de «Sentença». Use para avaliar e melhorar efeitos sonoros e som
  ambiente (passos por piso, fogo, portas, o dado, a escrita que acende, vento nos lugares abertos, fogo crepitando, gotas, o "quarto" de cada
  sala), sempre com GRAVAÇÕES REAIS (CC0 do OpenGameArt e os instrumentos do FluidR3_GM), registrando créditos e scripts reprodutíveis, e entrega
  uma faixa de demonstração para o Pedro ouvir. Não mexe na música, nos textos nem nos puzzles; como subagente, não faz commit.

- **`enigmista`** (`.claude/agents/enigmista.md`): o agente de puzzle de «Sentença». Projeta puzzles novos e CONFERE todo puzzle feito ou corrigido
  antes de ir para o jogo: solução única provada num verificador em `tools/verify_*.mjs`, dedução e não sorte (mede o custo de testar à força,
  acender tudo, chutar), o que o erro ensina, ensino da língua, régua de dificuldade (`DESIGN.md` §17), janelas de tempo com âncora visível.
  Não mexe em arte, texto nem som; como subagente, não faz commit. **Pedido do Pedro: todo puzzle que for feito ou corrigido passa por ele.**

## Convenção para puzzles (sentenca)

Sempre que criar ou alterar um puzzle: **explique ao usuário como resolvê-lo** na resposta e
registre a solução em `apps/sentenca/PUZZLES.md`. E passe o puzzle pelo subagente **`enigmista`** (projetar e conferir), com o
verificador dele em `tools/verify_*.mjs`.

**Dificuldade (pedido do Pedro, 05/12): os puzzles têm de ser DIFÍCEIS DE VERDADE e não óbvios.** Num jogo de puzzle a dificuldade é a maior
parte: o jogador tem de parar e pensar O QUE tem de fazer com as mecânicas (como no The Witness), não só fazer a conta do que a parede diz. Cada
sala precisa de uma ideia nova (uma suposição a largar, um uso novo de uma mecânica, mecânicas que mudam uma à outra), sem repetir o mesmo tipo
de puzzle, com a informação nem sempre toda à vista na mesma parede. **Justo e muito difícil:** como no The Witness, quem não entende fica
preso; a chance de resolver por sorte tem de ser ínfima, e testar à força custa muito mais que pensar. A curva não recomeça a cada capítulo:
quando uma face nova chega, no máximo uma ou duas salas de descoberta, e logo a dificuldade volta lá para cima (peso com giz, peso com eco...).
**Nenhuma dica de mecânica** (nada pisca o que falta, a balança não mostra o lado, o erro não diz por quê): a única ajuda é o ensino dos
glifos; palavra ensinada, nada de pegar leve depois. **O erro reseta a sala** (como no The Witness): num momento claro de julgamento, se errou,
tudo volta ao lugar, o fogo volta, tudo apaga, com uma mensagem clara na tela de que a Casa recusou (sem dizer por quê). A régua: `apps/sentenca/docs/DIFICULDADE.md`
(em escrita pelo `enigmista`).

**Variedade (pedido do Pedro, 11/12): do capítulo 3 em diante, puzzles mais diferentes** (os caps. 1 e 2 ficam como estão): máquinas com painel
de glifos (a língua como interface), salas só de língua, a porta como puzzle, os ecos e o Contador como peças, lugares cinematográficos, e o dado
como centro mas não em 100% das salas. O banco de ideias: `apps/sentenca/docs/IDEIAS_PUZZLES.md` (o `enigmista` escolhe dali ao projetar cada sala).

## Convenção para textos (sentenca): TRÊS IDIOMAS

Pedido do Pedro: **tudo que entra no jogo existe em português, inglês e espanhol** (`DESIGN.md` §98). Todo texto que o jogador lê
(interface, avisos de ação, legendas e subtítulos de sala, pensamentos, o caderno, as folhas dela, os textos, as perguntas do dado, os
créditos) é um `Tx` feito com `T('pt', 'en', 'es')` (`src/i18n.ts`; `tx(...)` escolhe o idioma na hora de mostrar, `useLang()` nos
componentes React). Os **glifos** dos Contáveis não mudam (são a língua do mundo); o nome do jogo («SENTENÇA») e da editora («Cinco Riscos»)
também não. Os **nomes de sala** continuam em português como chave (planta, saves, gemas, perguntas) e se traduzem só na tela
(`src/story/roomnames.ts`, `roomTitle`); uma sala nova ganha a linha dela lá. O jogador escolhe o idioma na 1ª tela (antes da abertura da
editora, com o do aparelho já marcado) ou em Configurações → Idioma; `?lang=pt|en|es` fixa. **Antes de commitar, rode também
`node tools/verify_i18n.mjs`**: ele acha texto solto em português nos arquivos do jogo (o que não é texto, marque com `// i18n-ok`). Texto
novo dos subagentes vem nos três idiomas; na dúvida de tom, o `narrador` revisa os três.

Os jogos antigos (dungeon-depths, reino-e-masmorras, ricochete) foram removidos de `apps/` e
continuam no histórico do git.
