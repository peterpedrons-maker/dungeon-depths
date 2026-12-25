# Capítulo 6 · Atravessar · a planta (APROVADA pelo Pedro, 24/12)

> **Aprovada em 24/12** (a seção do fim). Ao ser aprovada, nada do jogo tinha mudado: nenhuma sala, nenhum `planta_cap6.json`, nada em `src/`. A planta é desenhada e conferida por
> `tools/planta/planta_cap6.py`, que lê as dos capítulos 1 a 5 como estão, sem regravar nada:
> - `python3 tools/planta/planta_cap6.py --checar`: as conferências e o orçamento;
> - `python3 tools/planta/planta_cap6.py docs/cap6/planta_cap6.png`: o desenho (precisa do Pillow).
>
> **Os nomes das salas são provisórios** (só o lugar e o clima); os de verdade são do `narrador`. Os tipos de puzzle são a ideia de cada sala; quem
> projeta e prova é o `enigmista`, uma sala por vez.

## 1. A ideia em uma frase

**A última sala está atrás da primeira parede.** Na s1, por uma fresta de meio metro, o jogador vê uma parede inteira escrita, a coisa mais clara do
capítulo, a vinte passos. Entre ele e ela há uma lâmina lisa. Ele tem o NÃO na mão, a face que atravessa; arremessa, e o dado quica. O NÃO só
atravessa **o que foi dito**, e daquela pedra ninguém nunca disse nada. É a linha 6 («dizem que você não disse não») virada lugar: o que barra não é
uma frase, é o silêncio.

O capítulo é a volta inteira até o outro lado dela: norte, leste, sul e oeste, por fora e por baixo do abismo do capítulo 5. Um anel que quase fecha:
1. **s1:** ele vê o fim, e não passa.
2. **s2 a s14:** a volta. As lâminas e a escrita vão rareando, até a s13 e a s14, lisas e mudas.
3. **s15:** ele está dentro do que viu. Depois do último altar, as linhas da parede saem da pedra e viram degraus, a fresta se abre, e do outro
   lado está a s1. Vinte passos.

O capítulo 5 foi uma queda; este quase não desce (17 m em 15 salas). A forma repete o ciclo sem dizer: a gente dá a volta toda e chega onde estava.

## 2. De onde se entra e por onde se volta

| ligação | onde | altura |
|---|---|---|
| **o portão «PEQUENO»** → s1 | o que já existe na parede oeste do abismo (40; 100). A água do lago entra junto e some numa trinca da s1: **é o último som de água do jogo** | -128 |
| **o elevador da cidade** (abre na s5) | da s5, 35 m para cima, até o corredor que liga o cais à s1 do capítulo 5. É a volta do capítulo 6 para a cidade (D4) | -133 → -98 |
| **a boca «DENTRO»** (abre por dentro) | o alto da s11: dela se desce ao lago do abismo. É a boca que se via da beira no capítulo 5 | -121 |
| **a fresta** (abre no altar) | da s15 à s1, pelos degraus de escrita | -145 → -130 |
| **o capítulo 7** (reservado) | a porta do norte da s15, para a coluna do furo do UM. Por ela entra a luz do primeiro dia, que não se via desde o capítulo 4 | -145 |

- **Nenhum caminho cruza a divisa** das duas metades: tudo fica abaixo de -95 m.
- **O elevador não chega direto no cais** porque a parede leste dele tem a escada e a oeste tem a água; sai no corredor do portão, a 2 m do cais.
- **É uma pedra que sobe,** dentro da mesma metade, como a da s16 do capítulo 5: não carrega o mundo.

## 3. As salas

| sala | nome provisório | caixa · chão | ideia do puzzle | o que ela derruba |
|---|---|---|---|---|
| 1 | Papel em Pé | 14 × 18 · -130 | **dado, descoberta**: uma lâmina com frase se atravessa; a lisa, não | «riscar a porta abre a porta» |
| 2 | Por um Triz | 16 × 18 · -132 | **dado e Peso**: riscar o que segura uma coisa para ela cair onde importa | «recolhido o dado, tudo volta» |
| 3 | Boca Fechada | 16 × 18 · -133 | **só língua**: palavras que têm um NÃO dentro (SEM, FORA) | «NÃO é uma palavra separada» |
| 4 | A Mais Nova | 12 × 12 · -133 | **cena**: a sentença dela | |
| 5 | Retrato | 14 × 18 · -134 | respiro 1 | |
| 6 | Corrente de Ar | 12,5 × 20 · -136 | **os ecos como peça**: eles passam pelo que você riscou, e outros ficam presos | «só eu atravesso» |
| 7 | Letra Miúda | 15,5 × 18 · -138 | **máquina de leis**: elas brigam entre si, e só se riscam duas | «riscar a lei que me atrapalha» |
| 8 | Lá no Fundo | 19 × 20 · -139 | respiro 2 | |
| 9 | Vista Cansada | 16 × 18 · -141 | **luz e escuro**: a frase da porta só se lê onde o fogo não está | «a luz mostra» (o capítulo 1) |
| 10 | Mal Contado | 16 × 18 · -142 | **máquina com ENTÃO**: a corrente é da Casa; não se refaz, só se corta | «acrescentar resolve» |
| 11 | Pescoço Duro | 16 × 18 · -143, 26 m de altura | **labirinto em pé**: a lâmina que sai do caminho também solta o que segurava | «abrir um lado é de graça» |
| 12 | Papel de Seda | 16 × 13,5 · -144 | **a folha tem dois lados** e um risco só, com Troca | «o que risquei é o que estou lendo» |
| 13 | Nem Ninguém | 12 × 12 · -144 | respiro 3 | |
| 14 | Passo Curto | 14,6 × 15,5 · -144 | **cena**: frente a frente | |
| 15 | Vinte Passos | 14,6 × 16 · -145, 23 m de altura | **porta-puzzle, a mais difícil**, todas as faces; o último altar | |

Dez puzzles, três respiros e duas cenas. Só a s1 é de descoberta; da s2 em diante as faces se juntam. Todos os corredores têm 4 m.

**O cuidado do enigmista:** no NÃO o espaço é pequeno por natureza (duas riscadas, 56 estados com dez coisas; `REGRAS_FACES.md` §8.1). Toda sala
daqui precisa de sequência ou de outra face para a sorte não resolver.

## 4. Os lugares de parar e olhar

1. **A fresta** (s1): medida, 19 a 32 m até a parede do fundo (o jogo desenha até 40). O peitoril esconde a parte de baixo: vê-se a parede, não o altar.
2. **A tábua dela** (s4), sozinha numa câmara lisa.
3. **Ela ao fundo** (s8), a uns 20 m, escrevendo.
4. **A s11:** 26 m de lâminas em pé, a sala mais alta do capítulo; no alto, a luz do abismo entrando pela boca.
5. **O campo dos dados de pedra** (s10): os dados gigantes dos julgamentos antigos, vistos de uma passarela. Estava guardado no `ROTEIRO.md` para o
   capítulo 5 ou 6. Se a sala ficar pesada, sai da s10 e não some do jogo.
6. **O fim** (s15): a escada que nasce da escrita.

## 5. O orçamento inteiro, sala por sala

Fontes: `docs/CAPITULOS_4-7.md` §3 e `docs/ROTEIRO_CENAS_4-7.md` §3.

| sala | o que cai nela | dono |
|---|---|---|
| 1 | o cartão «UM ZERO · O Silêncio»; ecos ralos que atravessam as lâminas; a água some; a fresta | motor, cenógrafo |
| 2 | os mesmos ecos | cenógrafo |
| 3 | **achado de CONDENADO**, com figura (antes da s4), e de SEM e FORA | enigmista, narrador |
| 3 → 4 (corredor) | **pergunta** NÃO (a face) | narrador, motor |
| 4 | a sentença dela, confirmada linha por linha, menos a última; o dado quica; «A dela tem a marca.» | narrador, cenógrafo |
| 5 | **respiro 1**; o mural e **o achado de VIDA**; **folha p45**; «Foi a primeira coisa que me perguntaram.»; **o elevador da cidade**; o sino da 4ª história | cenógrafo, narrador, motor |
| 5 → 6 (corredor) | **pergunta** VIDA | narrador, motor |
| 6 | ecos como peça; **gema 1**, ecos e giz, no avesso de uma lâmina; ao resolver, o sino da 5ª história | enigmista, motor |
| 7 | **achados** FECHAR e QUEBRAR, nas leis | enigmista, narrador |
| 8 | **respiro 2**: o Contador fala uma vez sem número; o Escrivão ao fundo, 1ª vez; a 2ª conversa a giz; três pensamentos | narrador, motor |
| 8 → 9 (corredor) | **achado de SEMPRE**, um friso com figura nas duas paredes (a porta da s9 pede NUNCA = NÃO + SEMPRE) | enigmista, cenógrafo |
| 9 | **gema 2, a constelação C12**: feita dos pontos escuros, do que não está escrito | enigmista, cenógrafo |
| 10 | ecos parados; o campo dos dados de pedra | cenógrafo |
| 11 | **a mesa dela** (segredo, só arte), no alto, junto da boca; **achado de DENTRO**, que é o título da boca | enigmista, cenógrafo |
| 12 | **gema 3**, de sala; os últimos ecos do jogo | enigmista |
| 13 | **respiro 3**: a sala muda e a **folha p46**; nem pensamento | narrador, cenógrafo |
| 14 | o Escrivão, 2ª vez, frente a frente: «VOCÊ ESCOLHER ?»; «Pela primeira vez, da minha altura.» | narrador, motor |
| 15 | **o último altar**: a linha 6; o dado volta igual; «Voltou igual.»; o cartão de fecho; os degraus de escrita; a porta da luz | narrador, cenógrafo, motor |
| cap. 2, O Arquivo Alto | **gema 4, o segredo de volta** | enigmista |
| a cidade | a 4ª e a 5ª histórias do Contador | narrador, motor |

**A conta**

| o quê | pedido | na planta |
|---|---|---|
| salas | 15 | 15 |
| respiros | 3 | s5, s8, s13 |
| gemas | 4 | s6, s9, s12 e O Arquivo Alto |
| furos | 0 | 0 (os 21 continuam 21) |
| folhas | 2 | p45 (s5), p46 (s13) |
| Escrivão | 2 aparições | s8, s14 |
| perguntas do dado | 2 | NÃO, VIDA |
| achados de palavra | CONDENADO, VIDA | s3, s5 (e SEM, FORA, FECHAR, QUEBRAR, SEMPRE e DENTRO) |
| pensamentos | até 8 | 7: s4, s5, três na s8, s14, s15 |
| ecos | poucos; nenhum depois da s12 | s1, s2, s6, s10, s12 |

**As histórias do Contador** (`ROTEIRO.md`): a 4ª, o Juiz, espera na cidade assim que o elevador abre (s5). A 5ª, os cinco Escrivães, toca ao resolver
a s6, a uma sala do elevador, e **antes** da s8, onde o Contador conta até CINCO e aponta para ela. Quem não subir à cidade não perde nada do caminho.

**O que segui onde os documentos não fecham**
1. **Pensamentos na s8:** `CAPITULOS_4-7.md` diz nenhum; o roteiro de cenas, mais novo, escreveu três. Vale o roteiro.
2. **O portão num terraço alto da cidade,** reservado antes da planta do 5, vira o elevador da s5.
3. **As linhas da acusação não aparecem talhadas** nas lâminas, embora o quadro de arte (`?vitrine=cap6`) as use: seriam riscáveis, e o jogador
   treinaria a absolvição sem saber. O `narrador` escreve outras frases para os estratos.
4. **A mesa dela** ficou no alto da s11, na boca que já estava no jogo com o título DENTRO.

## 6. As conferências (todas passam)

`--checar` confere, em 3D: as salas contra as dos cinco capítulos e entre si, com 1 m de rocha ou mais na altura; corredores que atravessam sala ou
corredor, curtos, longos, que voltam ou que não são planos; portas perto da quina; no mapa, salas que encostam e corredores por cima de sala; os 21
furos; **a coluna do UM livre nos seis capítulos**; o que a fresta mostra e o que esconde; a boca do abismo dentro da s11; a escala do caderno (não
muda: 1,231 px/m, com **uma aba nova**); e o orçamento.

## 7. O que não foi feito ou não foi testado

- **Nada foi montado no jogo.** As salas são caixas estimadas; a caixa de verdade volta para a ferramenta quando o `enigmista` projetar cada uma.
- **O motor do NÃO não existe** (`REGRAS_FACES.md` §4.6, umas 400 linhas): vem junto com a s1 e a s2.
- **O custo de desenhar não foi medido.** A s1 mostra a parede da s15; a s11 e a s15 são altas. A visão pela fresta é uma peça só, desenhada de longe.
- **As salas 7 e 8 passam por baixo da 14 do capítulo 5** (2,5 e 3 m de rocha) e ao lado do reflexo da 15 de lá, que é uma cópia da sala construída para
  baixo do chão, até -140. A ferramenta conta com ele: a s8 fica a 1 m. Conferir na colisão quando a s8 entrar.
- **A trava do elevador da cidade** e a porta no corredor do cais mexem numa sala publicada: só entram com o capítulo, atrás da chave de teste.

## Para o Pedro

1. **A forma do capítulo:** uma volta inteira que termina do outro lado da primeira parede. Aprova?
2. **A regra do NÃO** (`REGRAS_FACES.md` §4.1): o dado risca **o que foi dito** (uma frase sem CONFIRMADO, uma coisa com nome, o que outra face fez) e
   quica no resto. A coisa riscada deixa de existir só enquanto o dado está nela; o que caiu por causa disso fica caído. Aprova? A planta inteira
   depende dela.
3. **Um retoque no capítulo 3, já publicado:** talhar FECHAR nas duas grades que hoje não abrem, para o NÃO as abrir na volta como atalho. Não toca em
   puzzle nenhum. Entra junto com o capítulo 6?

## APROVADA pelo Pedro (24/12)

«Eu gostei dos pontos que você deu aí. Eu acho que vai ficar bem legal assim, eu gostei bastante.»
- **A forma do capítulo:** aprovada (uma volta inteira que termina do outro lado da primeira parede).
- **A regra do NÃO:** aprovada (`docs/REGRAS_FACES.md` §4.1; eram os [PEDRO 3] e [PEDRO 4]).
- **FECHAR nas duas grades do capítulo 3:** aprovado; entra com o capítulo 6, atrás da chave de teste dele, sem tocar em puzzle nenhum ([PEDRO 6]).
