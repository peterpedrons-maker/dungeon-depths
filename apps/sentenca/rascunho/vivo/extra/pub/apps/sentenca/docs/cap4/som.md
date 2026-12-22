# O som do capítulo 4, a Troca (sonoplasta, 22/12)

Regras de sempre: **gravações reais** (CC0 do OpenGameArt e os instrumentos do FluidR3_GM), som de coisa física, passos com um som fixo por piso. O
som confirma o que se **vê**, nunca o que falta nem se está certo (`DESIGN.md` §230). A música não é desta parte. Tudo só com `?cap4=1`.

## Onde está cada coisa

- **As misturas:** `src/scene/audioCap4.ts`. Dois nomes para as salas: `ctx.sfx('cap4', chave, onde)` (as peças e as máquinas; conta como «a sala acabou
  de soar», o que faz o resolvido tocar) e `ctx.sfx('lugar4', chave, onde, volume)` (o lugar e o Escrivão; não conta e não acorda o dado).
- **O gesto da Troca:** `Sfx.troca(evento, ladoA, ladoB)` em `audio.ts`, chamado por `engine/troca.ts`.
- **O peso do que chegou:** a sala devolve `som: [emA, emB]` no `trocar` dela (`null` = lugar vazio, ou uma palavra: o gesto basta).
- **O lugar:** `Room.ambience.fontes` (o que soa o tempo todo num ponto: `queda`, `canal`, `rio`, `brilho`), `Room.ambience.raros` (o que soa de vez em
  quando, só em momento calmo) e a linha 4 de `CHAPTER_ROOM` (`ambience.ts`). Os três servem para os capítulos 5 a 7.
- **Os arquivos:** doze `c4_*.mp3` (223 KB), `tools/build_audio.py`, 18ª leva. Um pacote novo (os vidros de Vehicle, CC0).

## Memória e tamanho

Os doze são baixados com os outros (para o jogo offline), mas só são **decodificados** com o jogador numa sala do capítulo 4 em diante, ou na cabine que
leva a ela, e saem da memória quando ele volta para cima (`c4Tick`; ~5 MB decodificados). `public/audio` foi de 5,48 para 5,70 MB.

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
| s15 | o banco com o eco; a frase passando (`passa`) | o rio em cima do teto, a queda atrás da pedra, as gotas |
| s16 | as rodas de pedra e de madeira; a corda (`corda`), a máquina andando (`rodas`) e travando (`trava`) | o brilho no norte, o furo |
| s17 | os blocos (`bloco`), o fogo trocado, a porta que desce (`laje`) | no alto, o canal atrás da porta |

- **s15:** `passa` são três toques de giz iguais em todos os lugares: não dizem se uma palavra mudou.
- **s16:** `c4_rodas.mp3` tem os tempos de `c4ceupequeno.ts` (a barra para em 1,5 s, o prato assenta em 3,4 s). Se a cena mudar de duração, refazer o arquivo.
- **s13:** `c4_viga.mp3` também: 0,75 s de gemido e a queda já no escuro.

## O Escrivão (HISTORIA.md E2)

Só pano, bota e dado; nem voz nem respiração. A bota é a **mesma** da ponte de «Sempre Embaixo da Luz» (`esc_passo`), nunca o passo do jogador nem o da ronda de
«Cinzas». O passo segue o ciclo da animação (um a cada 0,742 s a 0,807 m/s). O dado na palma é couro; no degrau, pedra pequena (era o `piece`, que alegrava o dado no
meio do silêncio dele). **A palavra que escapa:** `write` com a chave `letra0`, `letra1`… (o giz arrasta em curva, um traço por letra, no volume da escrita de sempre) e
`borra` (a manga no papel).

## O sino do Contador

A cena não existe ainda. O som está pronto: `ctx.sfx('sino', 'c6', onde)` = seis badaladas de longe, uma a cada 2,6 s (`c2` a `c12`).

## Um defeito achado

Na s2, com o jogo pausado na hora em que a grade ia andar, o som do batente repetia a cada quadro. Corrigido (`dt > 0`).
