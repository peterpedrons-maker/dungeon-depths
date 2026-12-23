# O som do capítulo 4, a Troca (sonoplasta, 22/12)

Regras de sempre: **gravações reais** (CC0 do OpenGameArt e os instrumentos do FluidR3_GM), som de coisa física, passos com um som fixo por piso. O
som confirma o que se **vê**, nunca o que falta nem se está certo (`DESIGN.md` §230). A música não é desta parte. Tudo só com `?cap4=1`.

## Onde está cada coisa

- **As misturas:** `src/scene/audioCap4.ts`. Dois nomes para as salas: `ctx.sfx('cap4', chave, onde)` (as peças e as máquinas; conta como «a sala acabou
  de soar», o que faz o resolvido tocar) e `ctx.sfx('lugar4', chave, onde, volume)` (o lugar e o Escrivão; não conta e não acorda o dado).
- **O gesto da Troca:** `Sfx.troca(evento, ladoA, ladoB)` em `audio.ts`, chamado por `engine/troca.ts`.
- **O peso do que chegou:** a sala devolve `som: [emA, emB]` no `trocar` dela (`null` = lugar vazio, ou uma palavra: o gesto basta).
- **O lugar:** `Room.ambience.fontes` (o que soa o tempo todo num ponto, ou numa linha com `ate`: `queda`, `canal`, `rio`, `brilho`, `bica`), `Room.ambience.raros` (o que soa de vez em
  quando, só em momento calmo e quando a sala deixa, `quando`) e a linha 4 de `CHAPTER_ROOM` (`ambience.ts`). Os três servem para os capítulos 5 a 7.
- **Os arquivos:** treze `c4_*.mp3` (235 KB), `tools/build_audio.py`, 18ª leva. Um pacote novo (os vidros de Vehicle, CC0).

## Memória e tamanho

Os treze são baixados com os outros (para o jogo offline), mas só são **decodificados** com o jogador numa sala do capítulo 4 em diante, ou na cabine que
leva a ela, e saem da memória quando ele volta para cima (`c4Tick`; ~5 MB decodificados). `public/audio` foi de 5,48 para 5,70 MB, e a 5,81 com a 19ª leva (o cravo, 107 KB).

## A Troca

A mesma pedra em **duas alturas**, do começo ao fim:
- **marcar:** os dois riscos de giz do ✕ e a pedra alta, sozinha (metade de um som);
- **trocar:** a pedra corre de um lugar ao outro duas vezes ao mesmo tempo, uma de cada lado e uma delas de trás para a frente; cruzam-se no meio e
  assentam, a baixa e a alta (o par fechado). Os lados são os das duas casas na tela. Por baixo, duas notas de harpa quase inaudíveis;
- **desfazer:** a borracha e a pedra baixa, abafada;
- **o quique:** o dado bate e a pedra não anda. Sempre igual: não diz por quê.

Por cima do gesto, o corpo do que chega: `pedra`, `pedrona`, `pedrinha`, `banco`, `gancho`, `fardo`, `madeira`, `roda`, `tabua`, `cristal`, `fogo`.

## Sala por sala

| sala | o que mudou | o lugar |
|---|---|---|
| todas | a Troca | o ar da caverna, muito baixo; gota rara e longe; nenhuma máquina |
| s1 | as pedras, o tambor, a lanterna do ensino | grãos caindo longe |
| s2 | os ganchos; a grade na corrente (`gradeSobe`, `gradeCai`) | o eco assenta a pedra dele, uma por volta do gesto, só de perto |
| s3 | os fustes erguidos (`fuste`) | grãos |
| s4 | GRANDES, PEQUENAS e ganchos | no fim da nave, a cachoeira atrás da pedra |
| s5 | (era muda) | **a cachoeira**, mais forte na coluna, e o grave do rio embaixo |
| s6 | tábuas e pedras | quem conta bate na pedra; pela laje sobem o canal e alguém escrevendo |
| s7 | as estelas; a laje na corrente | grãos |
| s8 | vigas de madeira ou de pedra; o óleo correndo (`oleo`), a madeira queimando (`queima`), o monte (`monte`) | a escora range, rara, do meio da sala (não aponta nenhuma) |
| s9 | o fogo que passa; o entulho atrás da pedra | o vento no alto do furo |
| s10 | **o sino:** o dado de Peso na placa da parede, uma badalada seca | o canal ao longo dele, a queda no cais, o abismo longe pelo arco, a escrita ao longe, o furo |
| s11 | as placas; as casas que abrem (`casas`) | o canal e a escrita, abafados, do lado da praça |
| s12 | a tábua que sai e a que entra; **a cena do Escrivão** | nada: só as tochas, os passos e o poço que os devolve (`QUARTO_MUDO`) |
| s13 | tambores e fardo; a viga (`viga`), sem lado; os ferros (`ferros`) | a pedra carregada estala, rara; o furo |
| s14 | o cristal, os riscos (`risco0` a `3`), o céu que se apaga (`ceuApaga`) | o brilho dos cristais, a gota, um tinido, o furo |
| s15 | o banco com o eco; a frase passando (`passa`) | o rio em cima do teto, a queda atrás da pedra, as gotas; o balde, o pote, a calha no barril, o rego, uma viga que range |
| s16 | as rodas de pedra e de madeira; a corda (`corda`), a máquina andando (`rodas`) e travando (`trava`) | o brilho no norte, o furo; as correntes do teto, o pano da torre |
| s17 | os blocos (`bloco`), o fogo trocado, a porta que desce (`laje`) | no alto, o canal atrás da porta; embaixo, a fonte do oeste e as tiras |

- **s15:** `passa` são três toques de giz iguais em todos os lugares: não dizem se uma palavra mudou.
- **s16:** `c4_rodas.mp3` tem os tempos de `c4ceupequeno.ts` (a barra para em 1,5 s, o prato assenta em 3,4 s). Se a cena mudar de duração, refazer o arquivo.
- **s13:** `c4_viga.mp3` também: 0,75 s de gemido e a queda já no escuro.

## O Escrivão (HISTORIA.md E2)

Só pano, bota e dado; nem voz nem respiração. A bota é a **mesma** da ponte de «Sempre Embaixo da Luz» (`esc_passo`), nunca o passo do jogador nem o da ronda de
«Cinzas». O passo segue o ciclo da animação (um a cada 0,742 s a 0,807 m/s). O dado na palma é couro; no degrau, pedra pequena (era o `piece`, que alegrava o dado no
meio do silêncio dele). **A palavra que escapa:** `write` com a chave `letra0`, `letra1`… (o giz arrasta em curva, um traço por letra, no volume da escrita de sempre) e
`borra` (a manga no papel).

O **tema** dele (a música que entra quando ele aparece) está em `docs/som_escrivao.md`; na s12 é o modo `mudo`.

## A 19ª leva (22/12): o Museu, a obra, o Contador, o fogo na trilha

Nenhum pacote novo: gravações das levas 1, 2 e 5. Tudo por `lugar4` (não conta como «a sala acabou de soar»), menos a trilha.
- **O Museu dos Nomes** (`bibMuseu.ts`, `museu.mp3`): a lápide corre nos trilhos (`lapideCorre`) e para (`lapidePara`); a peça trocada pousa (`peca`); a folha sai do vão
  (`folha`). **A peça soa igual para todas, e a lápide igual nos dois sentidos:** o peso é a pergunta do Museu e o som não a responde. Antes, o prato que chegava
  tocava `scaleSettle`, o som de balança assentando.
- **s2, o eco da obra** (`c4obraparada.ts`): na resposta ao giz, ergue-se (`obraErgue`), a pedra aparece nas mãos (`obraPedra`) e se desfaz (`obraSome`).
- **s10, o Contador** (`c4conta.ts`): o fôlego antes de recomeçar (`folego`). É pó de giz que se solta e volta, não um sopro de gente. Os ecos continuam sumindo em silêncio.
- **O fogo na trilha** (`trilha.ts`, `Sfx.trilha`): o laço de fogo de sempre, mais depressa e sem o grave, só enquanto a frente anda, no lugar dela e até 9 m. Vale em
  toda sala com caminho de fogo, dos quatro capítulos. Não avisa que chegou. Cala por 2,4 s depois do `oleo` da s8, que já traz o fogo dele.
- **O balde** (`c4_balde.mp3`, chave `balde`) e **a bancada** (chave `bancada`, uma batida por chamada): ligados na s15 e na s16.

## O que faltava na s15, na s16 e na s17 (22/12)

Nenhum arquivo novo: `AUDIO_VERSION` não mudou. Tudo é lugar (`fontes`, `raros` e `lugar4`): não conta como resposta da sala.

| sala | o som | onde (local) | até | de quanto em quanto | feito de |
|---|---|---|---|---|---|
| s15 | a calha no barril (`bica`) | (−2,5; 0,68; −8,9) | 8 m | sempre | `c2_trickle`, mais grave |
| s15 | o rego (`canal`) | a linha x −3,24, do norte ao ralo | 5,5 m | sempre | `agua_corre` |
| s15 | a gota no pote (`pote`) | (−0,92; 0,25; −4,02) | 7 m | 5,7 s, com o anel na água | `c4_balde`, mais agudo |
| s15 | uma viga range (`travessa`) | sem lugar | a galeria | 60 a 140 s | `creak`, `conta`, `porta_casa` |
| s16 | as três correntes (`corrente`) | (−2,5; 3,5; −7,9), (0,3; 4,2; −26), (−1,4; 5,4; −2) | 9 m | 70 a 200 s cada | elos soltos de `chain_run` |
| s16 | o pano da torre (`panoAlto`) | (−2; 7,6; −21) | 13 m | 45 a 110 s | `swap1`, `swap2`, `gust` |
| s17 | a fonte (`bica`) | (−7,85; −7,38; −19,85) | 10 m | sempre | `c2_trickle`, mais agudo |
| s17 | as tiras (`tiras`) | (−3,6; −1,5; −19,4) e (4,5; −1,5; −19,4) | 11 m | 60 a 150 s cada | `swap1`, `swap2` |

- **O barril está em z −8,9**, não em −9,8: a arte devolve a posição (`arteRio`) e o som anda com ela.
- **O laço da bica** muda de altura em até 4 %, devagar: quem fica ao lado não ouve os 16 s voltarem.
- **Nenhuma dica:** `pote`, `travessa`, `corrente`, `panoAlto` e `tiras` calam por 6 s depois de um gesto ou de um som da sala (`A_TOA`). As correntes são elos soltos: a corrente
  *correndo* é da máquina.
- **O altar da s17:** a fonte não chega à porta nem à escada; as tiras calam desde que a porta cede até a face nova falar (`quando`).
- **O pano não é o do Escrivão:** gravação da Kenney tocada mais aguda e curta; a túnica dele é a mesma família, mais grave (`c4_pano`).

## O sino do Contador

- `ctx.sfx('sino', 'a1' | 'a2', onde, v)`: o que **chama** para a história 1 ou 2 (`c4historia.ts`): uma ou duas badaladas inteiras. O volume diz também de onde: `0,55` = de
  outra sala (só o corpo do bronze, mais caverna que sino); `0,9` = já na cidade (o golpe do badalo aparece).
- `'c2'` a `'c12'`: tantas badaladas de longe, uma a cada 2,6 s. `'c1'` é outra coisa: a badalada seca da placa da parede.

## Os filmes do Contador (23/12)

**A história 1** tem música própria (`src/scene/musicConto.ts`) e efeitos próprios (`audio.ts`, `contoFx`). As portas são as do prólogo: o mundo calado, a faixa `pro`, o giz e o
fogo da parede. A tela manda os eventos por `ctx.conto` → `Sfx.conto(n, ev, k)`, e os sons dos planos por `proFx`.

**A música.** Fá maior, o relativo do Ré menor do prólogo: é dia. Clarinete, pizzicato, trompa e corne-inglês são só daqui; o resto da orquestra é a do prólogo.
- **O tema do menino** (`TEMA`): lá, dó, ré; dó, lá, sol. Seis notas, e a última não fecha a frase. Ato 2: a flauta sozinha, depois do silêncio. Ato 3: o canto de quem puxa a
  corda, no grave, um compasso por puxão; depois trompa, cordas e coro, um a um. Na luz, corre depressa. Ato 4: a cidade inteira.
- **A sombra** muda uma nota só, o lá vira lá bemol (`TEMA_SOMBRA`), e, quando cobre o dado, a frase enfim acaba: sol, fá, em Fá menor (o último acorde, abaixo).
- Ato 1: o mesmo começo da cantiga da rua dos dois lados, em Fá e em Si, cada vez mais perto; param sem resolver.
- Não usa o tema do jogo, o do Escrivão nem o cravo.

**Não há relógio.** A partitura é uma lista de **deixas** (`deixaConto`): cada mudança de ato e quase todo som de plano chama o seu trecho, que sabe segurar mais uns segundos. Os
trechos com `espera` entram na batida seguinte (0,65 s). Conferido com os planos 30 % mais longos, 25 % mais curtos, com planos pulados e com Esc.
- **As deixas são os NOMES da lista.** Trocar o segundo de um som não estraga nada. Tirar um destes nomes tira um trecho da música: `jarro`, `c1rola`, `c1quina`, `c1para`, `balao` (o 1º do
  ato 1), `c1cacoGrande`, `c1cala`, `c1corda`, `c1martelos`, `c1batida`, `c1luz`, `c1criancas` (no ato 4) e `c1sombra`.
- `c1corda` a cada 2,6 s cai no compasso da música. É o tempo de hoje; se mudar, a corda e o canto se desencontram.
- `c1cala` corta também a cauda da reverberação: é silêncio mesmo.
- Os sons compridos (a rua, o murmúrio, os martelos, as crianças) saem quando a deixa seguinte chega (`CONTO_VIVE`).

**Os volumes** (LUFS, medidos no motor, contra o prólogo aprovado):

| | música | efeitos | juntos |
|---|---|---|---|
| prólogo | −26,7 | −30,6 (com o golpe da estrela) | |
| história 1 | −26,9 | −35,9 | −26,6 |

**No celular:** as seis gravações novas (180 KB) estão com as do capítulo 4, decodificadas só na metade de baixo. Os quatro instrumentos de capítulo decodificam no véu e na parede, ~5 s antes
da primeira nota, e são soltos no fim.

**O fim de um filme é um ÚLTIMO ACORDE, nunca um corte** (o Pedro, 23/12: no fim, a música «perde o volume de uma forma bem estranha»; `c1sombra` fechava a música, os efeitos e a
reverberação em 0,07 s). A deixa com `fecho: true` (`c1sombra`, `c2preto`) toca um ataque só, que ressoa ~7 s (harpa, sino, tímpano e a sala; cordas, vozes e flauta morrendo sozinhas,
`ressoa`) por cima da volta ao muro, e some já com a cidade de volta. Nada o solta, nem `contoVolta` nem `fim`; só quem pula com Esc. Se o último plano for passado antes da deixa,
ele toca na volta à parede. Os sons compridos afastam-se abafando (`CONTO_LONGE`). Medido em janelas de 0,25 s: a maior queda depois do último ataque é de 3,0 dB na história 1 (era 23) e 2,6 na 2.

**A história 2, «Noite em Claro»** (`historia2`; efeitos `c2…` em `contoFx`). O mesmo tema, que quase nunca chega ao fim: a seca o interrompe; o homem o pergunta no corne-inglês e
ninguém responde; a rua o leva em Fá menor até a Casa; na faixa, a harpa e a flauta dizem a outra metade, sem sombra; na vigília, a cidade o canta de boca fechada; a Casa assenta e ele
sobe claro. A festa é a cantiga da rua da história 1. Na colher ele volta com o lá bemol, e o preto da boca o acaba num Fá sem terça; o lá bemol vem depois, sozinho, no alto.

| plano | s | ato | sons (segundo do plano) |
|---|---|---|---|
| 1 a água | 4,5 | 0 | 0 `c2canal` · 2,8 `c2comporta` · 3,4 `c2pes` |
| 2 a seca | 4,0 | 0 | 0 `c2seca` |
| 3 a comporta arrebentada | 4,5 | 1 | 0,2 `c2passos` (o último passo, 1,8 s depois) |
| 4 ele mostra a tábua | 4,0 | 1 | 0,8 `c2eu` (o balão) · 2,0 `c2pilar` (a tábua encosta) |
| 5 eles apontam | 4,0 | 1 | 0,6 `c2ele` · 1,4 `c2eles` · 2,2 `c2racha` |
| 6 a subida | 3,5 | 2 | 0 `c2sobem` |
| 7 a faixa | 4,0 | 2 | 0,4 `c2pano` · 1,7 `c2no` · 3,1 `c2dedo` |
| 8 a tábua na boca | 5,5 | 2 | 0 `c2tabua` · 3,3 `c2aceno` · 3,8 `c2maos` (nenhum som) |
| 9 a corda, a quina | 5,5 | 3 | 0,1 `c2puxam` (os puxões, 0,5 e 1,5 s depois) · 2,1 `c2trava` · 3,0 `c2quina` · 4,0 `c2cai` |
| 10 dentro | 5,5 | 3 | 0 `c2dentro` (os tombos em 0,1, 1,5, 2,9 e 4,3) · 0,8, 2,2 e 3,6 `c2boca` (estrelas, chão, estrelas) |
| 11 a vigília | 5,5 | 3 | 0 `c2espera` |
| 12 assenta | 5,5 | 3 | 0 `c2aurora` · 0,6 `c2quina` · 2,3 `c2assenta` · 3,0 `c2passaros` |
| 13 a boca, a corda | 5,5 | 4 | 1,8 `c2cabecas` · 3,6 `c2desce` |
| 14 a água de volta | 4,0 | 4 | 0,6 `c2encaixa` · 1,4 `c2volta` |
| 15 a festa, a colher | 6,0 | 4 | 0 `c2festa` · 2,6 `c2colher` |
| 16 até o preto | 3,5 | 4 | 0 `c2longe` · 1,7 `c2preto` |

- `c2canal`, `c2comporta`, `c2pes`, `c2sobem`, `c2no`, `c2passaros` e `c2longe` são só efeito (ou a saída dele); os outros carregam um trecho da partitura: não tirar.
- `c2festa` entra 2,6 s depois de `c2volta` e `c2colher` 2,6 s depois de `c2festa` (quatro batidas); fora disso esperam a batida seguinte. `c2preto` também espera a batida.
- Conferido com os planos 18 % mais longos, 15 % mais curtos, com o último plano pulado e com Esc. Volumes: música −27,1 LUFS, juntos −27,0; os efeitos ficam abaixo da música
  (acima de 150 Hz), menos nos tombos por dentro e na água que volta, onde chegam perto dela.
- Três gravações novas (150 KB, dos pacotes que já havia): `conto_festa`, `conto_passaros`, `conto_casa`. A casa rolando é uma bola de boliche e pedras bem mais lentas, só o grave: nada raspa.

**As faixas** se refazem com `node tools/conto_audio.mjs` (os tempos são os que a LISTA1 tiver; com `HISTORIA=2`, os da LISTA2 ou, enquanto ela for rascunho,
os da tabela acima).

## Um defeito achado

Na s2, com o jogo pausado na hora em que a grade ia andar, o som do batente repetia a cada quadro. Corrigido (`dt > 0`).
