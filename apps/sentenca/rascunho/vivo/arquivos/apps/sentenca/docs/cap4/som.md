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

A cena não existe ainda. O som está pronto: `ctx.sfx('sino', 'c6', onde)` = seis badaladas de longe, uma a cada 2,6 s (`c2` a `c12`).

## Um defeito achado

Na s2, com o jogo pausado na hora em que a grade ia andar, o som do batente repetia a cada quadro. Corrigido (`dt > 0`).
