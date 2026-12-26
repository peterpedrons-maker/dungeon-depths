# Capítulo 5 · Deslizar · a planta (APROVADA pelo Pedro, 23/12)

> **Aprovada em 23/12** (a seção do fim). Ao ser aprovada, nada do jogo tinha mudado: nenhuma sala, nenhum `planta_cap5.json`, nada em `src/`. A planta é desenhada e conferida
> por `tools/planta/planta_cap5.py`, que lê as dos capítulos 1 a 4 como estão, sem regravar nada:
> - `python3 tools/planta/planta_cap5.py --checar`: as conferências e o orçamento;
> - `python3 tools/planta/planta_cap5.py docs/cap5/planta_cap5.png`: o desenho (precisa do Pillow).
>
> **Os nomes das salas são provisórios** (só o lugar e o clima, nunca o que fazer); os de verdade são do `narrador`. Os tipos de puzzle são a ideia
> de cada sala; quem projeta e prova é o `enigmista`, uma sala por vez.

## 1. A ideia em uma frase

**Um abismo no meio de tudo.** O capítulo inteiro gira em volta de um buraco só, de 24 × 26 m e 36 m de altura, gasto por algo que escorregou ali
mil vezes. O jogador passa por ele **quatro vezes**, e cada vez ele é outra coisa:
1. **s4, a beira:** ele olha de cima. Tudo apagado. Lá embaixo estão as portas onde ele ainda não chegou, já com os títulos a giz («Já está
   escrito.»), as calhas e os braseiros sem fogo.
2. **s12, o parapeito:** oito salas depois, do lado oposto e 13 m abaixo, o **dado** desce primeiro, acendendo os braseiros. Dali as calhas não se
   veem inteiras: o caminho certo é o que ele viu da beira, na s4. A pista estava numa sala que parecia só vista.
3. **s13, o tobogã:** o Escrivão vai na frente; ele escorrega atrás, pelos fogos que o dado acendeu.
4. **depois do altar:** o elevador de pedra o devolve à beira. O mesmo buraco, agora aceso, e no fundo o portão do capítulo 6.

É a linha 5 («a sentença, então o fogo») virada lugar: primeiro o que está escrito, depois o fogo.

## 2. De onde se entra e por onde se volta

| ligação | onde | altura |
|---|---|---|
| a cidade → **s1** | o portão que já existe no cais de baixo da cidade (35; 50), 4 m de corredor; a água do canal entra junto | -98 |
| **o atalho** (abre por dentro, da s4) | da ponta da beira para a s1, 5,5 m, com uma escada em cada sala: da beira à cidade sem passar pela s2 e pela s3 | -104 → -99 |
| **o elevador de pedra** (abre no altar) | da s16, 24 m para cima, até a beira; ali o jogador reencontra o abismo | -128 → -104 |
| o tobogã, para cima | a beirada da calha é áspera e tem degraus gastos (16% de rampa): do fundo volta-se a pé, mesmo antes do altar. Ninguém fica preso embaixo | -128 → -117 |
| **o capítulo 6** (reservado) | dois lugares nas paredes do abismo: o **portão**, na linha da água, parede oeste (40; 100; -128), e uma **boca** mais alta, parede sul (45; 106; -121). A água sai pelo portão | |

- **Nenhum caminho novo cruza a divisa** das duas metades: tudo fica entre -92 e -132 m. Para voltar aos capítulos 1 a 3, a cidade e o elevador dela.
- O portão do capítulo 6 que estava reservado num terraço alto da cidade passa a ser a **volta** do capítulo 6 para a cidade (D4). A entrada é
  pelo fundo do abismo, porque ela tem de ser vista da beira com o título já escrito.
- **O elevador de pedra não é elevador de carregar o mundo:** é uma pedra que sobe dentro da mesma metade, como o da casa das máquinas.

## 3. O trajeto

| trecho | por onde | altura |
|---|---|---|
| o cais → **1** → **2** → **3** | três salas para o leste, as de ensinar a face | -98 → -104 |
| 3 → **4 A Beira** | 16 m de corredor para o sul e o oeste; a boca dele abre no vazio | -104 |
| 4 → **5** → **6** | pelo oeste. O corredor 5→6 é uma **varanda aberta para o abismo** (11 m) | -104 → -108 |
| 6 → **7** → **8** → **9** → **10** | a volta por fora, pelo sul | -108 → -114 |
| 10 → **11** → **12** | de volta para o abismo, pela parede em frente à beira | -114 → -117 |
| **13 O Abismo** | 64 m de calha colada nas paredes: leste, por baixo da beira, oeste, e o lago | -117 → -128 |
| 13 → **14** → **15** → **16** | o fundo, para o leste e o norte | -128 → -130 |
| 16 → a beira | o elevador de pedra | -128 → -104 |

Os corredores têm 4 m, menos três: o 3→4 (15,8 m), a varanda 5→6 (15,4 m) e o 11→12 (6 m).

## 4. As salas

| sala | nome provisório | caixa · chão | ideia do puzzle | o que ela derruba |
|---|---|---|---|---|
| 1 | Pedra Molhada | 15 × 16 · -99 | **dado, descoberta**: uma coisa acontece aqui, outra acontece do outro lado de uma grade | «eu tenho de estar lá» |
| 2 | Escorregão | 14 × 18 · -101 | **dado, a corrida**: dois rastros saem da mesma peça e o mais curto chega antes | «a ordem é a das minhas mãos» |
| 3 | Frio nos Pés | 16 × 18 · -104 | **dois lugares ao mesmo tempo**, com Peso e Eco; já difícil | o peso ajuda sempre (aqui ele segura a cadeia) |
| 4 | A Beira | 24 × 4,5 · -104 | respiro 1 | |
| 5 | Ferrugem | 16 × 18 · -106 | **máquina**: as calhas se escolhem num painel de glifos | |
| 6 | Água Parada | 20 × 18 · -109 | **cena, A NOTA**; sem puzzle, para nada concorrer com ela | |
| 7 | Boca Seca | 16 × 18 · -110 | **só língua** (giz): uma frase aceita dispara a outra | «cada frase vale sozinha» |
| 8 | Com Licença | 15 × 14 · -111 | **porta-puzzle**; o Escrivão espera ao lado da porta | |
| 9 | Bem Encerado | 16 × 17 · -113 | **máquina, o relógio**: um laço que se repete e conta em base 6 | «cada coisa acontece uma vez» |
| 10 | Encosta | 18 × 18 · -114 | respiro 2, a conversa a giz | |
| 11 | Quem Vem Lá | 18 × 22 · -116 | **os ecos como peça**, com Troca: o gesto de um eco entra na cadeia | |
| 12 | Parapeito | 17 × 12 · -117 | **o dado que desce o abismo** (a ideia do Pedro, 11/12); a pista é o que se viu da s4 | «a resposta está nesta sala» |
| 13 | O Abismo | 24 × 26 · -128 | **cena, o tobogã**; sem puzzle | |
| 14 | Cinza Fria | 16 × 18 · -129 | **giz, ENTÃO e Fogo**: a frase vem primeiro e o fogo obedece | |
| 15 | Quase Sem Som | 14,4 × 22 · -130 | **espelho**: parte da sala só existe no reflexo | «o que se vê é o que há» |
| 16 | Cinco Linhas | 16,4 × 22 · -132 | **porta-puzzle, a mais difícil**, com todas as faces; o altar | |

Doze puzzles, dois respiros e duas cenas. Depois das duas primeiras, nenhuma repete o tipo da anterior; três são máquinas ou espelho, duas são só
língua ou giz, e duas (s6 e s13) o jogador só vive.

## 5. O que se vê da beira (medido)

O jogo desenha até 40 m. Do parapeito da s4 (o olho a -102,4), as sete entradas ficam entre 21,7 e 31 m do melhor ponto, e nenhuma se esconde
embaixo da própria beira:

| o quê | distância | onde |
|---|---|---|
| s6, a porta no fim da varanda | 21,7 m | parede oeste |
| s8, uma janela alta da sala | 26,9 m | parede sul |
| s12, uma janela da sala | 28,3 m | parede sul |
| s13, a boca do tobogã | 29,3 m | parede sul |
| s14, a porta do fundo | 27,8 m | parede leste |
| o portão do capítulo 6 | 30,9 m | parede oeste, na água |
| a boca do capítulo 6 | 31,0 m | parede sul |

- As salas 5, 7, 9, 11, 15 e 16 **não** têm entrada no abismo: o título delas só se vê ao chegar. São sete títulos à vista, e não os do capítulo
  inteiro como dizia o roteiro (C5.1); sete bastam para a cena, e treze portas virariam uma lista.
- O que se vê também: a cascata do canal caindo da parede norte, o lago, os quatro braseiros apagados, as calhas. É a pista da s12: o `enigmista`
  confere que ela se lê da beira **e** que se pode voltar lá para olhar de novo (pelo atalho é longe; a varanda 5→6 mostra uma parte).
- Os outros lugares de parar e olhar: a varanda 5→6; o lago da s6, com o Escrivão refletido; a boca do tobogã; o abismo aceso, na volta.

## 6. A água

O canal da cidade cai do cais (-98), corre num sulco pela s1, passa sob a beira e **despenca na parede norte do abismo** até o lago (-128). O lago é
parado e espelha. A água sai pelo portão do capítulo 6. O som guia: a queda se ouve desde a s1 e some aos poucos nas salas de fora.

## 7. O orçamento inteiro, sala por sala

Fontes: `docs/CAPITULOS_4-7.md` §2 e `docs/ROTEIRO_CENAS_4-7.md` §2. **Dono** = quem faz quando a sala for feita.

| sala | o que cai nela | dono |
|---|---|---|
| 1 | o cartão «CINCO · A Ordem»; ecos que escorregam pelas calhas, sempre na mesma ordem | motor, cenógrafo |
| 2 | os mesmos ecos | cenógrafo |
| 3 | os mesmos ecos; **gema 1**, de sala | enigmista |
| 3 → 4 (corredor) | **pergunta** ENTÃO (a face) | narrador, motor |
| 4 | **respiro 1**; os sete títulos já escritos; «Já está escrito.»; ecos parados junto do lago, lá embaixo; **o atalho**; ao entrar, **o sino da cidade toca** (o filme da estrela, seção 8) | cenógrafo, narrador (os títulos), motor |
| 5 | **folha p41** (segredo, antes da nota); **achados** ACIMA e ABAIXO, nas chaves do painel | enigmista, narrador |
| 6 | **A NOTA** (E5) sobre o lago que espelha; o Escrivão, 1ª vez; «Você leu?»; «A letra dela.» e «Estava com ele.»; a folha «Autos» no caderno; o manto começa a soltar pó | narrador, cenógrafo, motor |
| 7 | **achado de IR** (obrigatório) e a **pergunta** IR | enigmista, narrador |
| 8 | o Escrivão, 2ª vez: não some; o dado: «EU LEMBRAR ELE»; **o Contador** conta os passos dele até catorze; três pensamentos | narrador, cenógrafo |
| 9 | **folha p42** (segredo, só depois da nota); **achado de MEMÓRIA**, o que falta para a frase do Contador no capítulo 6; ecos parados no polido | enigmista, narrador, cenógrafo |
| 9 → 10 (corredor) | **pergunta** LEMBRAR (era 8 → 9; mudada com o OK do Pedro em 23/12: MEMÓRIA, metade da palavra, só se ensina na s9) | narrador, motor |
| 10 | **respiro 2**: o Escrivão, 3ª vez, a conversa a giz; a palavra a que falta uma letra; três pensamentos | narrador, motor |
| 11 | **ecos como peça**; ao fundo, nunca peça, o eco dela com o dado na mão: «Ele estava lá.»; **achado de VIR** | enigmista, cenógrafo |
| 12 | **folha p43** (segredo) | enigmista |
| 13 | o Escrivão, 4ª vez, na frente pelo tobogã; **o Contador**: «Escorregar não tem passo.»; **gema 2**: a calha tem um desvio por onde só o dado passou | cenógrafo, narrador, enigmista |
| 14 | **achado de FOGO**, no caminho, com a frase antes do fogo; **folha p44** (segredo) | enigmista, narrador |
| 15 | **gema 3, a constelação C11**: só existe no reflexo | enigmista, cenógrafo |
| 16 | **o altar do Atravessar**: a linha 5; a face 6; «Agora são seis.» e «Não sobrou face lisa.»; o cartão de fecho; o elevador de pedra. O Escrivão não está | narrador, motor |
| cap. 1, O Fogo que Corre | **gema 4, o segredo de volta**: as canaletas viram calhas; o título dos autos de lá sempre foi SEGUIR | enigmista |
| a cidade (s10 do cap. 4) | **a 3ª história do Contador** (a estrela), antes da nota | narrador, motor |

**A conta**

| o quê | pedido | na planta |
|---|---|---|
| salas | 16 | 16 |
| respiros | 2 | s4, s10 |
| gemas | 4 | s3, s13, s15, e O Fogo que Corre |
| furos | 0 | 0 |
| folhas | 4 e a nota | p41 (s5), p42 (s9), p43 (s12), p44 (s14); a nota (s6) |
| Escrivão | 4 aparições | s6, s8, s10, s13 |
| perguntas do dado | 3 | ENTÃO, IR, LEMBRAR |
| achados de palavra | IR, VIR, FOGO, MEMÓRIA | s7, s11, s14, s9 (e ACIMA e ABAIXO na s5) |
| pensamentos | até 9 | 11 no roteiro (s4, s6, s8, s10, s11, s13): **o narrador corta dois** |
| ecos | espalhados | s1 a s4, s9, s11; nenhum na s6, na s8 nem na s10 |
| o Contador | 2 cenas e 1 filme | s8, s13; a cidade |

**O que segui onde os documentos não fecham**
1. **A gema da constelação** ficou na s15, e não no lago da s6 (que também espelha): nada concorre com a nota.
2. **O portão do capítulo 6** mudou da cidade para o fundo do abismo (seção 2).
3. **Os pensamentos passam da conta** em dois: corte do narrador antes da s4.
4. **O campo dos dados de pedra** (`ROTEIRO.md`, «cap. 5 ou 6») fica para o 6: este já tem o abismo.

## 8. O filme da estrela (a 3ª história do Contador): a ideia nova

A abertura já mostrou a estrela cair, o golpe e a frase crescendo de boca em boca. O mural da s8 do capítulo 4 mostra a queda outra vez. O que
ninguém viu ainda é **a manhã seguinte**. A proposta, mudo e a giz como os outros:
1. **O golpe, visto de baixo, de dentro de uma casa:** só o clarão na janela. É o único quadro que a abertura também tem, e dura um segundo.
2. **O balão chega antes das pessoas:** na praça já se diz `ACENDER CASA`. Ninguém ali viu nada.
3. **Os baldes.** A cidade inteira enche baldes no canal e sobe até a Casa, de mão em mão, para apagar o fogo.
4. **Lá em cima não há fogo nenhum.** Nem fumaça, nem preto na pedra. A fila para, com os baldes cheios.
5. **A luz fria** desce em pontinhos pela parede da Casa, entra nas trincas com a água e some para baixo. Uma criança encosta a mão: não queima.
6. **A volta.** Eles descem com os baldes cheios. Embaixo, o balão já é `ALGUÉM ACENDER CASA`, e ninguém pergunta por que os baldes voltaram cheios.
   Quem carregava olha para o balão, olha para o balde, e o esvazia no canal.

- **O que conta de novo:** a palavra veio primeiro e o fogo nunca veio. É a linha 5 do altar deste capítulo, contada antes, sem ninguém dizer.
- **O que não toca:** o Juiz, a pergunta em vez do dado e LANÇAR (capítulo 6). Nada do Escrivão.
- **É coerente com B12** (aprovada em 20/12): a luz fria não queima nada, e a manhã sem fogo já era a confirmação prevista para quem ouve a história.
  É opcional, como as outras duas; quem não ouvir continua só com o boato.
- **Quando toca:** o sino, ao chegar à beira (s4), a uma sala do atalho para a cidade e duas antes da nota. O roteiro e a leitura às cegas são do
  `narrador`, depois da aprovação.

## 9. Os furos, o mapa do caderno e a luz do fim

- **Os 21 furos** continuam 21 (1 + 2 + 3 + 4 + 5 + 6): o capítulo 5 não tem nenhum e não passa embaixo da boca de nenhum poço.
- **A coluna do UM fica livre.** O capítulo 7 é iluminado pelo furo do UM, através da grade do Poço, direto para baixo (D5). A ferramenta conferiu os
  cinco capítulos: de (9,45; 106,35) para baixo, uma coluna de 5 m de lado não encontra sala nem corredor. O capítulo 6 tem de respeitá-la também.
- **O mapa do caderno:** a escala não muda (1,231 px/m). Entra **uma aba nova**, «o abismo», com o capítulo inteiro sem nenhuma sala por cima de outra.
  A s1 (-98) e as salas fundas do capítulo 4 (-100) têm quase a mesma altura: a aba vem da sala, não da altura.

## 10. As conferências (todas passam)

`--checar` confere, em 3D: as salas do capítulo 5 contra as dos quatro capítulos e entre si; corredores que atravessam sala ou corredor, curtos,
longos, que voltam ou que não são planos; portas perto da quina; no mapa, salas que encostam e corredores por cima de sala; nada acima de -50; os
21 furos; a coluna do UM; as sete entradas vistas da beira (distância e ângulo); o tobogã (dentro do abismo, sempre descendo, rampa entre 6% e
25%, sem tampar porta nenhuma); a escala do caderno; e o orçamento.

## 11. O que não foi feito ou não foi testado

- **Nada foi montado no jogo.** As salas são caixas estimadas; quando o `enigmista` projetar cada uma, a caixa de verdade volta para a ferramenta.
- **O abismo não foi medido.** São 24 × 26 × 36 m vistos de quatro salas (s4, varanda, s12, s13): ele tem de ser uma peça só, compartilhada, como a
  fenda do capítulo 3. Antes da s4, uma sala de teste, como foi a da água. O espelho do lago é um por sala e se desliga na qualidade baixa.
- **O motor do Deslizar não existe** (`docs/REGRAS_FACES.md` §3.6, o maior das três faces): vem junto com a s1 e a s2.
- **A pista vista da beira** só se prova quando a s4 e a s12 existirem.

## Para o Pedro

Só o que muda a história ou o rumo. O resto está decidido e registrado acima.
1. **A forma do capítulo:** um abismo no meio, visto quatro vezes. Aprova?
2. **O filme da estrela:** «a manhã dos baldes» (seção 8). Aprova?
3. **O Deslizar segue as regras de `docs/REGRAS_FACES.md` §3**, com o ponto que estava guardado para você: **o Eco segura o rastro** quando o jogador
   recolhe o dado, e por isso podem existir dois rastros ao mesmo tempo. Três salas da planta (2, 3 e 9) contam com isso.

## APROVADA pelo Pedro (23/12)

- **A forma do capítulo:** aprovada (um abismo no meio, visto quatro vezes).
- **O filme da estrela:** aprovado («a manhã dos baldes», seção 8).
- **A regra do Deslizar:** aprovada: o Eco segura o rastro; no máximo dois rastros vivos (`docs/REGRAS_FACES.md` §3.1, regra 4; era o [PEDRO 5]).
