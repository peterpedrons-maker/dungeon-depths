# Roteiro das cenas de história: capítulos 4 a 7 (narrador, 16/12)

> **O que é:** todas as cenas de história dos capítulos 4 a 7, na ordem em que o jogador as encontra. Para cada uma: a sala-tipo (o número
> aproximado, como na tabela E3), o que se vê, o que o jogador pode fazer, as falas em glifos (ids do léxico) com a leitura nos três idiomas, os
> pensamentos e as folhas (pt, en, es), a força de cada pista (`HISTORIA.md` E2) e o que a cena paga ou prepara. Nada aqui é puzzle (é do
> `enigmista`), arte (do `cenografo`) nem planta: quando uma cena precisa de algo deles, está marcado **[ENIGMISTA]**, **[CENÓGRAFO]**,
> **[PLANTA]**, **[MOTOR]**.
> **De onde vem:** `HISTORIA.md` (B, C, E, F, G), `LINGUA.md`, o léxico, `docs/CAPITULOS_4-7.md` (o rumo e o orçamento), `docs/REGRAS_FACES.md`,
> `docs/REVISAO_HISTORIA_CAP1-3.md` (as pontas) e **as decisões do Pedro de 16/12**, que mandam aqui:
> 1. a revelação (a nota) continua no capítulo 5;
> 2. no capítulo 4, um **encontro** com o Escrivão no caminho: ele encara o jogador, estende a mão e pede o dado; entregar ou não; se entregar, fala
>    mais; uma palavra na língua do jogador escapa no meio dos glifos (seção 1, C4.6);
> 3. depois da revelação, o Escrivão aparece mais vezes, mas não vira companheiro (seção 0.2);
> 4. o Contador volta em cada capítulo com uma pequena história própria (seção 0.3);
> 5. os quatro finais (G) ficam como estão;
> 6. os furos do capítulo 4 parecem muito fundos: a despedida do céu (seção 0.7).
>
> **A leitura** das falas em glifos é para os autores: **nunca vai para a tela**. Na tela, o mundo só fala em glifos; só os pensamentos, as folhas e
> a interface vêm em português, inglês e espanhol (`DESIGN.md` §98).
> **Medidas das folhas:** 13 linhas de 16 letras, com a quebra de `src/book/font.ts` (`wrap`) e uma linha em branco entre parágrafos; a medida
> vai como «pt / en / es».

---

## 0. O que vale para os quatro capítulos

### 0.1 A palavra que escapa (o arco)
Ela está perdendo a língua dela (B4, B6, a nota: «A mão escreve sozinha. Perco uma letra por»). **A mão ainda lembra uma palavra que a cabeça
já não segura.** Por isso o escape é involuntário, raro, sempre a mesma palavra, e diminui a cada capítulo. A palavra segue o idioma escolhido
pelo jogador.

| cap. | onde | o que escapa | o que ela faz | força |
|---|---|---|---|---|
| 4 | s12, o encontro (C4.6) | a palavra inteira: **«cuidado» · «careful» · «cuidado»**, dentro do balão de glifos | vê, apaga com a manga (o mesmo gesto com que apaga o CONFIRMADO das tábuas) | 1 (dentro da cena de força 3) |
| 5 | s10, a conversa a giz (C5.8), depois da nota | a palavra sem a última letra: **«cuidad» · «carefu» · «cuidad»**, a giz na parede | olha e não reconhece; não apaga. Agora ela também lê sem entender | depois da nota |
| 6 | s8, a última conversa a giz (C6.5) | nenhuma letra: a mão começa uma curva e a fecha num ponto (um ponto de dado) | olha o ponto | depois da nota |
| 7 | | nada | só glifos; na mureta, não escreve | |
| final secreto | o chão do Poço (G3) | a folha de **letra firme**, em português inteiro | | (já decidido) |

**As três candidatas e a recomendação** (pedido do Pedro: que na hora pareça só estranheza, que relida depois da nota doa, e que sozinha não diga
que ele é ela):
1. **«cuidado» · «careful» · «cuidado»: a recomendada.** Na hora: o Escrivão sabe a nossa língua? (a explicação fácil: há séculos escreve e lê
   sentenças de gente de fora; «leram algo comprido para mim»). Relida depois da nota: ela, que já caiu nos mesmos lugares e errou na parede
   lisa, avisando quem vem atrás; e, na versão em que ele entrega o dado, devolvendo o dado que foi dela com um «cuidado». Guarda a ambiguidade de
   E1 (cuidado de quem protege ou de quem ameaça: nunca se diz se ela traiu ou protegeu). Não aparece em nenhuma folha dela, não tem gênero nas três
   línguas, não empurra final nenhum, e as formas gastas (cap. 5, «cuidad») são legíveis nos três idiomas.
2. **«finalmente» · «at last» · «por fin».** Dói mais: relida, é a p32 («No fundo, ainda acho que alguém vem me buscar») do avesso: quem chegou foi
   ele. A explicação fácil existe (no cap. 2 o Escrivão escreveu `eu esperar voce`). Mas cola numa folha dela e soma com a chave: passa perto da
   força 3 sozinha.
3. **«devagar» · «slow down» · «despacio».** A mais segura e a que menos dói (relida, ecoa a calha do cap. 5, a p43). Fica de reserva se nos testes
   adivinharem com a 1.

**Descartadas, e por quê:** «bom dia» (cola na p28 e na p33); «desculpa» (a p12 diz «Pedi desculpa», ao dado; seria força 3 ou 4); «nome» (o fio
dela: p25, p26, p35); «escrevi» (completa o relato, «não acredite em tudo o que eu»: força 4 ou 5); «respira» (o apelido dela para os Nichos é
«Onde Dá para Respirar»: palavra dela, força 3 ou 4); «obrigada» (o português marca o gênero de quem fala: força 4).

### 0.2 Onde o Escrivão aparece (e onde não)
Depois da nota ela para de sumir e é vista mais vezes, mas **não segue o jogador**: aparece em portas, esperas, conversas e num trecho em que vai na
frente, sempre num lugar fixo da sala, e some entre uma aparição e outra.

| cap. | sala | o que faz | fala |
|---|---|---|---|
| 4 | s12, o Arquivo na rocha | apaga com a manga; senta; encara; pede o dado (o encontro) | C4.6 |
| 5 | s6, a laje sobre o lago | a nota escorrega até ele; espera a leitura | `voce ler perg` |
| 5 | s8, uma porta | espera; deixa ele chegar perto; vai embora andando (o Contador atrás) | (o dado: `eu lembrar ele`) |
| 5 | s10, respiro | a 1ª conversa a giz | as respostas de F5 |
| 5 | s13, o tobogã | vai na frente pelo caminho principal | |
| 6 | s8, respiro (ao fundo) | sentada contra uma lâmina, escrevendo; o Contador aponta para ela; a 2ª e última conversa a giz | as respostas de F5 |
| 6 | s14, o limiar liso | frente a frente, na altura dele; escreve e sai do caminho | `voce escolher perg` |
| 7 | s1, a boca de cima | na mureta, olhando para baixo; não escreve | |
| 7 | s3, a parede lisa | na mureta logo acima da parede, ao alcance do braço | (a mão no giz; o giz que cai) |

**Não aparece:** caps. 4 (fora da s12), 5 s1 a s5, s7, s9, s11 (lá passa o **eco** dela, não ela), s12, s14 a s16 (nem no altar do NÃO: a presença
dela ali leria como um empurrão para o Absolver); cap. 6 s1 a s7 (a s4 é a tábua dela, sem ela), s9 a s13, s15; cap. 7 s2.

### 0.3 O Contador: uma pequena história em cada capítulo
Ele fala em números (os pontos da cabeça, `contador.ts`; a cabeça é sempre o número que ele está dizendo) e, uma vez no jogo, em palavras. Nunca fala
do Escrivão antes do cap. 6. Humor seco, manso, nunca vem atrás do jogador.

| cap. | sala | a história | o que a cabeça diz |
|---|---|---|---|
| 3 | s10 (feito) | conta os passos do jogador; diz o número dele e fica contente com a conta redonda | `n1 n0 n0 n0` |
| 4 | s10, a cidade | **conta os moradores.** Nunca fecha a conta: quando chega a um a menos da conta redonda, um eco é chamado e some; ele recomeça. Até que olha em volta e conta a si mesmo: fecha, fica contente. Um eco some de novo; ele recomeça | `n5 n5` → (toca o próprio peito) `n1 n0 n0` |
| 5 | s8 e s13 | **conta os passos dela, atrás dela.** Na s8, desenhado na parede polida, segue os passos dela pela parede até ela sair de vista. Na s13 ela desce o tobogã: escorregar não tem passo; a cabeça cai para zero, ele coça os pontos, e desce a calha atrás dela, desenhado num risco comprido | `n1` … `n2 n2` (para no limite da parede) · `n0` |
| 6 | s8 | **conta os Escrivães.** A única frase sem número; conta nos dedos de um a cinco e, no cinco, toca o próprio peito; aponta para o fundo: ela | `eu escrivao mem` · `n1 n2 n3 n4 n5` · `n1 n0` |
| 7 | s1, o alto da descida | **para de contar.** Conta os primeiros passos do jogador, como no cap. 3; na borda onde a Casa começa a se desfazer em frase, para, olha para baixo e apaga a própria cabeça com a mão de cinco riscos. Fica ali, sem número | `n1 n2 n3` … (apaga) |

Na s8 do cap. 5, a conta dos passos dela **não pode parar em `n1 n0`** (seis): é o número dela na cena do cap. 6. Para onde a parede acaba,
num número qualquer (`n2 n2`, catorze).

### 0.4 O dado diante dela (E4)
| quando | o que o dado faz | força |
|---|---|---|
| caps. 1 a 3 (feito) | olha para o Escrivão como olha para um braseiro; nada mais | 1 |
| cap. 4, s12 | olha muito tempo; fica quieto (sem balão, sem cochilo, sem vaguear o olhar); na mão dela, olha para o rosto dela, não para a face que ela examina; quando ela vai, fica calado até a sala seguinte. Nunca fala dela. Não pula para a mão dela nem se esconde: quem o entrega é o jogador | 3 |
| cap. 5, s6 | antes da leitura, o mesmo olhar do cap. 4; depois, quieto | (a nota) |
| cap. 5, s8 | uma vez só: `eu lembrar ele` | 4 (depois da nota) |
| cap. 5, s8 em diante, sempre que ela está perto (s8, s10, s13; cap. 6 s8, s14; cap. 7 s1, s3) | olhar fixo nela, recua um pouco na mão, quieto enquanto ela estiver perto | depois da nota |
| cap. 5, s11 | o eco dela passa com um dado na mão: o dado olha e fica quieto | depois da nota |
| cap. 6, s4 | diante da tábua dela: olha muito tempo, quieto (ela não está; é a sentença dela) | depois da nota |

### 0.5 Os ecos espalhados (Pedro, 15/12)
Andando, parados, sentados, nos puzzles e nos respiros. **Nunca falam do Escrivão** e **nenhum fica perto dele no cap. 4**; nenhum perto da pedra
de origem (quem escreveu o boato nunca se revela, MUNDO §24).

| cap. | onde | o que fazem |
|---|---|---|
| 4 | s2 (ou outra das primeiras), a obra parada | um Contável assenta pedras num muro que nunca sobe: põe a última, ela some, ele recomeça (ambiente; força 0) |
| 4 | s6 a s8, s15 a s16 | ecos como peça (dois ecos trocados de lugar trocam de frase: a frase muda de dono) **[ENIGMISTA]** |
| 4 | s10, a cidade | parados, andando, sentados à mesa da família, em volta da mesa de lance vazia; de tempos em tempos um some no meio do gesto (C4.5) |
| 4 a 6 | a Biblioteca | um eco a mais por capítulo, cada um lendo mais (IDEIAS 20); nenhum fala dela |
| 5 | s1 a s5 | vultos que escorregam pelas calhas, sempre na mesma ordem (a face do capítulo) |
| 5 | uma sala polida (a da C11) | ecos parados que só aparecem no reflexo |
| 5 | s11 | o eco dela (o vulto de Cinzas), com o dado na mão, ao fundo; nunca peça (C5.9) |
| 6 | s1 a s12 | poucos e ralos, de menos pontos (a escada das formas); passam através das lâminas. **Nenhum depois da s12** |
| 7 | s2 | os três mudos de Temos Visita (os Escrivães 2 a 4), na sala do Juiz (D6) |

Onde houver eco, a conversa pelo giz vale (o eco lê e responde com pontos, gesto ou apontando); na cidade, ela é a gema 3.

### 0.6 A voz dele
- **A regra nova (Pedro, 16/12): o jogo não tem vozes, então o jogador reage por pensamento nas cenas com personagens**, para criar conexão
  com eles: o Escrivão, o Contador, os ecos que conversam e o dado reagindo a ela. Os pensamentos de enchimento (lugar, clima) diminuem; os de
  reação a personagem aumentam: **um a três por cena de personagem**, curtos, no tom de sempre (constata, desconfia, de vez em quando pergunta).
  Fica valendo a P4 da revisão para o resto: cerca de um pensamento a cada duas salas fora dessas cenas. Nenhum no passo-chave de um puzzle.
- **A força continua mandando.** Antes da nota, a reação dele só reconhece a **figura** (o de capuz do Poço, «Ele de novo.»): força 0. Nada de «é
  ela», nada que junte o Escrivão com as folhas. Depois da nota, a reação constata o que vê, sem dizer o que ela é.
- **Pronome para o Escrivão:** antes da nota, «ele» / «he» / «él», como já está no jogo («Ele de novo.» · «Him again.» · «Otra vez él.»): é o que
  o jogador acredita (desorienta, força 0). Do cap. 5 em diante, nenhum pronome para ela (fora o «Estava com ele.» da nota, já decidido): as
  reações vêm sem sujeito («Desta vez não sumiu.») e, em inglês, com a ação no lugar do sujeito. **Cuidado com «ela» se referindo a uma coisa
  feminina** perto do Escrivão («Foi ela que…», falando da mão): leria como «era ela». Evitar.
- **Formas gastas, que não voltam:** «Nem…», «Agora X sou eu», «… até o teto», «Nove …», «alto demais / longe demais».

### 0.7 Os furos do capítulo 4: a despedida do céu (decisão do Pedro, 16/12)
**Para a planta e o `cenografo`.** Os seis furos da face 6 são os últimos 6 dos 21 e a última luz de fora até o fim do jogo (no cap. 7, a luz é a
do Poço, vista do fundo: D5). Têm de parecer **muito fundos**:
- **tubos longos:** bem mais compridos que os do cap. 3 (lá, 30 a 50 m; aqui, o dobro ou mais, o que a planta deixar), de rocha bruta, com um ou
  dois anéis de pedra molhada no meio do caminho para dar a medida da altura;
- **um disco de céu pequeno:** visto de baixo, menor que os do cap. 3 (uma moeda no fim do tubo), de um branco-azulado frio e parado; sem sol, sem
  nuvem que se mexa;
- **luz fina e fria:** um feixe estreito, quase sem força, com poeira flutuando; no chão, uma mancha pálida de um metro, se tanto. O furo **não
  ilumina a sala** (quem ilumina é o fogo do jogador e o verde-cobre dos cristais) e não ilumina puzzle (H2);
- **cada vez menor:** na ordem em que o caminho principal passa por eles, cada furo parece um pouco mais fundo que o anterior; o último é o menor;
- **o som** (para o `sonoplasta`): um vento muito longe, lá em cima, quase nada;
- **onde (sugestão da história; o mapa manda):** um sobre a praça da cidade (a mesa de lance embaixo da luz de fora, s10), um sobre a pedra de origem
  (s9); **nenhum no Arquivo** (s12).
- **Um pensamento, no último furo do caminho principal** (de preferência na s14 ou na s16): «O céu, cada vez menor.» · «The sky, smaller every
  time.» · «El cielo, cada vez más pequeño.» Constata a luz (o fio da p16: «A luz ia ficando pequena lá em cima»), sem contar nem dizer «furo».

---

## 1. Capítulo 4 · Troca · «TROCAR ALGUÉM VOCÊ BOATO» · O Nome · 17 salas

### C4.0 · a abertura · caminho
- **Vê-se:** o cartão «QUATRO · O Nome» por cima da imagem (`chapters.ts`, já existe). A caverna com obra solta.
- **Falas, pensamentos:** nenhum. As salas 1 a 4 ensinam a Troca, sem história (F0).
- **Perguntas do dado:** MENTIRA (corredor s1→s2) e EM VEZ DE (depois da s3 ou s4). Seção 5.

### C4.1 · s2 (ou outra das primeiras) · a obra parada · caminho, ambiente
- **Vê-se:** num tablado solto no meio da rocha, o eco de um Contável assentando pedras num muro baixo; põe a última, ela some, ele recomeça.
- **O jogador:** olha; pode escrever a giz perto dele (o eco lê e mostra o gesto de assentar).
- **Pensamento** (quando o eco responde ao giz com o gesto):

  | pt | en | es |
  |---|---|---|
  | Ainda está construindo. | Still building. | Sigue construyendo. |

- **Força:** 0. **Prepara:** «a obra que ia nascer e parou» (o quadro do cap. 4); a cidade da s10.

### C4.2 · s5, respiro 1 · a folha p35 · caminho
- **Vê-se:** a folha no chão do respiro.
- **A folha (já escrita, F4):**

  | pt | en | es |
  |---|---|---|
  | Troquei duas palavras de lugar e a frase não era mais a mesma. / Ninguém aqui tem nome. Nem eu. | I swapped two words and the sentence wasn't the same anymore. / No one here has a name. Not even me. | Cambié dos palabras de lugar y la frase ya no era la misma. / Aquí nadie tiene nombre. Ni yo. |

  Medida: 8 / 9 / 8. **Força:** 0. A 1ª linha refeita em 21/12 (`docs/cap4/textos.md` §11: «mudou de dono» era a ideia da s6). **No jogo.**
- **Paga:** o fio do nome (p25, p26). **Prepara:** a s9 (a frase que muda de dono) e o tema do capítulo.

### C4.3 · s8 · o mural da estrela que caiu · segredo (D3)
- **Vê-se:** num nicho escondido, um mural antigo e apagado: Contáveis olhando para cima, uma estrela caindo sobre uma casa. A casa **não aparece
  acesa** (MUNDO §25 e «Para o jogo»).
- **A folha p39, ao lado:**

  | pt | en | es |
  |---|---|---|
  | Um desenho antigo: gente olhando para cima, uma estrela caindo em cima de uma casa. / Acho que foi assim que começou o incêndio. | An old drawing: people looking up, a star falling on a house. / I think that's how the fire started. | Un dibujo viejo: gente mirando hacia arriba, una estrella cayendo sobre una casa. / Creo que así empezó el incendio. |

  Medida: 12 / 9 / 10. **Erro plantado:** ela lê um incêndio; ninguém acendeu nada (B9). A folha equilibra o mural: um aponta para o Absolver
  (ninguém acendeu), a leitura dela aponta para o Cumprir (houve fogo). Nenhum empurra.
- **Força:** 0 para o Escrivão (é pista da verdade do crime, não de quem escreve). **Prepara:** os finais (o crime existe porque foi dito).

### C4.4 · s9 · a pedra de origem · caminho (e o segredo da lei perdida)
- **Vê-se:** de longe, pelo arco sozinho, a pedra mais velha da Casa, gasta: `alguem acender casa perg` («ALGUÉM ACENDER CASA ?»). Um braseiro ao
  lado. Por cima, um furo fundo (sugestão, 0.7). Nenhum eco por perto.
- **O jogador:** com a Troca, põe VOCÊ no lugar de ALGUÉM (a frase de onde o VOCÊ sai passa a dizer ALGUÉM: o puzzle é do `enigmista`,
  `REGRAS_FACES.md` 2.5, item 5). A marca PERGUNTA não troca.
- **Falas:** nenhuma; a frase da pedra é a fala.

  | glifos | pt | en | es |
  |---|---|---|---|
  | `alguem acender casa perg` | Alguém acendeu a Casa? | Did someone light the House? | ¿Alguien encendió la Casa? |
  | `voce acender casa perg` (depois da troca) | Você acendeu a Casa? | Did you light the House? | ¿Encendiste la Casa? |

- **Pensamento, quando a sala aceita** (não na troca: seria dica):

  | pt | en | es |
  |---|---|---|
  | Quase a minha linha. | Almost my line. | Casi mi línea. |

  Constata a semelhança com a linha 1 («VOCÊ ACENDER CASA BOATO») e a diferença da marca, sem dizer qual.
- **O segredo atrás da pedra:** a lei perdida `julgar igual lancar conf` («JULGAR IGUAL LANÇAR CONFIRMADO»: julgar é lançar; a 2ª demonstração de
  LANÇAR, G4) e a folha **p36** (já escrita, G4):

  | pt | en | es |
  |---|---|---|
  | Numa pedra escondida, um desenho: um risco que sobe e um dado. / Acho que é o dado indo embora. | On a hidden stone, a drawing: a line going up and a die. / I think it's the die going away. | En una piedra escondida, un dibujo: una raya que sube y un dado. / Creo que es el dado yéndose. |

  Medida: 9 / 8 / 8. **Sem gema aqui** (LANÇAR e as gemas, as duas metades do secreto, vêm de buscas diferentes).
- **Força:** 0. **Paga:** a pergunta do Juiz (B2), vista. **Prepara:** a linha 4 (s17) e o final secreto.

### C4.5 · s10, respiro 2 · a cidade dos que ficaram · caminho (D1)
- **Vê-se:** primeiro de cima, depois de dentro: pedaços de uma cidade dos Contáveis refeitos na caverna. Casas com a abertura no teto, paredes
  claras de escrever, a mesa da família no meio de cada casa, e a **praça de lance** com a mesa de pedra vazia embaixo de um furo. Uns 35 ecos (a
  maioria de longe, pontos de luz nas janelas e nas ruas; perto, os da praça e de duas casas): escrevem na mesa da família, cumprem uma receita,
  olham para cima. De tempos em tempos um some no meio do gesto (chamado) e o laço dele recomeça. Ninguém lança nada na praça: a mesa espera.
  **Silêncio:** só o som da escrita (MUNDO §10).
- **Verdade de autor (D1):** são os Contáveis chamados que **cumpriram e ficaram** (os dados de pedra, a Galeria: B11). O eco de cada um repete o
  último dia comum lá fora, até o chamado: o sumiço é a hora em que o VOCÊ o alcançou.
- **O jogador:** anda, olha, escreve a giz perto de um eco: escrevendo NOME ou QUEM, o eco mostra os pontos do braço dele (o nome de um Contável é o
  padrão dele). Um eco lê o que ele escreve e o leva a um canto escondido: a **gema 3** (eco e giz) **[ENIGMISTA]**.
- **O achado de palavra aqui, e um eco:**
  - **ELE**: na mesa da família de uma das casas, o padrão de um ao lado do padrão do outro, com uma figura que aponta (MUNDO §12). Léxico 3 → 4.
    Precisa estar lido antes do «EU LEMBRAR ELE» (cap. 5, s8).
  - **O lema, como eco** (19/12): num muro da praça, `dizer igual fazer`, com a figura (uma mão escreve, a outra faz). **Não é mais o achado de
    FAZER:** a palavra é ensinada no cap. 2 (o relevo do alto do elevador, s9; `docs/PENSAMENTOS_CAP1-3.md` §4) e fica no capítulo 2 do léxico.
    Quem chega à praça já lê o lema, e vê os ecos fazendo o dia inteiro.
- **O Contador (decisão 4):** desenhado no muro claro de uma casa virada para a praça. Conta os moradores: a cabeça sobe de um em um enquanto ele
  olha a cidade. Quando chega a `n5 n5` (trinta e cinco), um eco some no meio do gesto; a cabeça cai para `n5 n4`, o desenho se agita (um risco
  borrado de irritação), ele recomeça. Depois de umas voltas, para em `n5 n5`, olha em volta, baixa a cabeça para o próprio peito (os grupos de
  cinco riscos) e toca nele: `n1 n0 n0` (trinta e seis). Fica contente, o braço para cima, como no cap. 3. Um eco some; ele recomeça.

  | cabeça | pt | en | es |
  |---|---|---|---|
  | `n5 n5` | trinta e cinco | thirty-five | treinta y cinco |
  | (toca o peito) `n1 n0 n0` | trinta e seis | thirty-six | treinta y seis |

  A piada é a do cap. 3 (a conta redonda) e a de quem esquece de contar a si mesmo. **Verdade de autor:** ele também ficou. Força 0; nada dela.
- **As duas histórias do Contador** (23/12; o roteiro: `docs/cap4/historias_contador.md`): a 1, a Casa sendo feita e por quê (o sino toca depois da s11); a 2, uma
  pessoa entregue à Casa (o sino toca depois do altar da s17). As linhas em glifos, os números da conta e os pensamentos do sino estão em `src/story/c4contador.ts`.
- **Pensamentos:**

  | quando | pt | en | es |
  |---|---|---|---|
  | a primeira vista, de cima | Uma cidade inteira, e ninguém fala. | A whole town, and nobody's talking. | Una ciudad entera, y nadie habla. |
  | quando ele toca o próprio peito e fica contente | Esqueceu de contar a si mesmo. | He forgot to count himself. | Se olvidó de contarse. |
  | quando os ecos de uma casa respondem ao giz mostrando o braço | Responderam com o braço. | They answered with their arms. | Contestaron con el brazo. |

  Nenhum pensamento quando um eco some (o silêncio narra). (21/12, `docs/cap4/textos.md` §14: o 1º e o 4º revistos no jogo.)
- **As folhas da cidade (segredos):**
  - **p37** (perto da s10, num beco atrás do muro do lema; ela lê o lema pela metade. O texto não muda; desde 19/12 o jogador já lê FAZER
    quando a acha, e por isso vê onde ela erra):

    | pt | en | es |
    |---|---|---|
    | Numa parede, três símbolos e um desenho: uma mão escreve, a outra faz. / O do meio eu sei, é o da balança. / Os outros dois, acho que são a mesma coisa. | On a wall, three symbols and a drawing: one hand writes, the other does it. / The middle one I know. The scale. / The other two, I think they're the same thing. | En una pared, tres símbolos y un dibujo: una mano escribe, la otra lo hace. / El del medio lo sé, el de la balanza. / Los otros dos, creo que son lo mismo. |

    Medida: 13 / 12 / 13. **Erro plantado, de leve:** DIZER e FAZER são símbolos diferentes; a intuição dela, que são a mesma coisa, é o que o lema
    diz. Força 0. Combina com a anotação dela no dicionário, em FAZER: «dizer com a mão?» (`HER_NOTES`, 19/12).
  - **p38** (dentro de uma das casas, embaixo da mesa da família):

    | pt | en | es |
    |---|---|---|
    | Os daqui têm pontinhos no braço, cada um de um jeito. / Acho que é o nome. / Olhei os meus braços. Só pintas. Nome nenhum. | The ones here have dots on their arms, each one different. / I think it's the name. / I checked my arms. Just freckles. No name. | Los de aquí tienen puntitos en el brazo, cada uno distinto. / Creo que es el nombre. / Miré mis brazos. Solo lunares. Ningún nombre. |

    Medida: 12 / 12 / 12. Certa (MUNDO §4). O fio do nome, sem tocar no Escrivão. Força 0.
- **Força da sala:** 0. **Prepara:** ELE (cap. 5); o Cumprir (os que ficaram), sem empurrar (a cidade é bonita e é um laço que não acaba).

### C4.6 · s12 · o Arquivo na rocha e o encontro · caminho · **a cena do capítulo**
**Recomendação:** o encontro pedido pelo Pedro acontece **no próprio Arquivo**, como a 2ª metade da cena que já estava prevista. Assim o capítulo
tem uma aparição só, e a força 3 (o teto) fica numa cena só, em vez de duas cenas de força 3 que somariam. A cena fica no trecho da entrada do
Arquivo, **fora do espaço do puzzle**; não trava nada e não ensina nada da sala **[ENIGMISTA, PLANTA]**.

**O lugar:** paredes de nichos subindo no escuro até onde a luz não chega; centenas de tábuas `… voce condenado conf` (os que cumpriram; CONDENADO
fica avistado, não ensinado), algumas com DE NOVO no lugar da marca, umas poucas que terminam em PERGUNTA. Nenhum furo. Nenhum eco. **Nenhum risco
de cinco nem contagem a giz em lugar nenhum da sala** (P1).

**1. A chegada (sempre).** De lado, de perto, o Escrivão passa a manga nas tábuas da fileira de baixo: o CONFIRMADO sai, o resto da linha fica. O
dado olha e não desvia.

| pt | en | es |
|---|---|---|
| Apaga só a marca. | Only the mark comes off. | Borra solo la marca. |

Quando ele chega a uns seis metros, ela para, baixa o braço e se vira. Senta no degrau de pedra ao pé da parede de nichos (ou fica de pé no
canto, contra a parede: **[CENÓGRAFO]**, o que o rig fizer melhor), de frente para ele, e **o encara**: os dois olhos quadrados acesos, parados.
Sentada, o manto abre sobre o joelho e **a chave no cinto fica à vista**, pegando a luz verde dos cristais (a 1ª vez clara, K2). O dado: o
olhar longo, quieto (0.4).

| pt | en | es |
|---|---|---|
| O que será que ele quer? | What does he want? | ¿Qué querrá? |

(Ideia do Pedro, na voz do jogo. A pergunta da cena; «ele», como no «Ele de novo.» do cap. 3.)

Se ele não chegar perto, ela continua sentada, olhando, até ele sair da sala. Nada se perde.

**2. «Ouvir».** Com ele a uns dois metros, com o dado na mão, aparece a ação **«Ouvir» · «Listen» · «Escuchar»** (ver 8.1: por que não
«Conversar»). Ela estende a mão aberta, a palma para cima, na direção do dado.

| quem | glifos | pt | en | es |
|---|---|---|---|---|
| ela | `voce dar dado perg` | Você me dá o dado? | Will you give me the die? | ¿Me das el dado? |

É o avesso de `eu dar dado`, a 2ª frase dela no Poço: o glifo DAR, avistado na abertura, se lê aqui pela 1ª vez, ensinado pelo gesto (a mão que
pede e o dado que passa). A escolha aparece na pedra:

| | pt | en | es |
|---|---|---|---|
| sim | Entregar o dado | Hand over the die | Entregar el dado |
| não | Ficar com ele | Keep it | Quedármelo |

**3A. Se ele entrega (ela fala mais).**
1. O dado sai da mão dele em arco, como no Posicionar, e pousa na palma dela (**ninguém toca ninguém**: o único toque dela fica para a pergunta
   proibida, G4). Na mão dela o dado olha para o rosto dela e fica quieto. Não pula, não se esconde, não muda de cara (no máximo `curioso`).
   O reconhecimento (ideia do Pedro: ele reconhece **a figura** do Poço, não quem ela é; força 0):

   | pt | en | es |
   |---|---|---|
   | A mesma mão que soltou o dado, lá no poço. | The same hand that dropped the die, back at the well. | La misma mano que soltó el dado, allá en el pozo. |

   (Nunca «Foi ela que…» falando da mão: leria como «era ela».)
2. Ela o gira devagar, face por face: as quatro com glifo e as duas ainda lisas (as faces 5 e 6, `faceMarks` 'blank'). Para numa face lisa. Encosta
   a ponta do dedo nela, como quem lê pontos. Fica um tempo.

   | quem | glifos | pt | en | es |
   |---|---|---|---|---|
   | ela | `eu escrever antes` | Eu escrevi antes. | I wrote it before. | Lo escribí antes. |

3. Põe o dado **no degrau de pedra** entre os dois (não na mão dele: o mesmo gesto do giz deixado na mureta, cap. 2). «Pegar o dado» (o de
   sempre). Ela aponta o caminho à frente.

   | quem | glifos | pt | en | es |
   |---|---|---|---|---|
   | ela | `eu esperar voce depois` **+ a palavra** | Eu espero você depois. (cuidado) | I'll wait for you later. (careful) | Te espero después. (cuidado) |

   **A palavra escapa:** depois do último glifo, a mão continua e escreve **«cuidado» · «careful» · «cuidado»** (0.1). Ela vê; um instante; passa
   a manga e a palavra vira um borrão; o balão fica com os glifos.
4. Ela se levanta e vai **pelo caminho principal, à frente** (some na curva da galeria seguinte; não é vista de novo no capítulo).

**3B. Se ele fica com o dado (ela fala menos).**
1. Ela segura a mão estendida mais um instante, fecha os dedos e baixa a mão. Inclina o capuz uma vez, de leve. Nada de mágoa.

   | pt | en | es |
   |---|---|---|
   | Só baixou a mão. | Just lowered the hand. | Solo bajó la mano. |

   | quem | glifos | pt | en | es |
   |---|---|---|---|---|
   | ela | `eu esperar` **+ a palavra** | Eu espero. (cuidado) | I'll wait. (careful) | Espero. (cuidado) |

   **A palavra escapa** do mesmo jeito, e ela a apaga com a manga.
2. Ela se levanta e entra **entre os nichos**, para o escuro, como sumia nos caps. 1 a 3.

Se ele for embora com a mão dela estendida (sem escolher), vale a 3B.

**4. Depois (as duas versões).** O dado fica calado até a sala seguinte. Um pensamento:

| pt | en | es |
|---|---|---|
| Essa eu li. Ou achei que li. | That one I could read. Or thought I did. | Esa la pude leer. O eso creí. |

A única palavra do jogo que ele leu sem aprender, e já apagada: a dúvida é a do Pedro («Ele disse… ou foi impressão minha?»), com o humor seco
dele. Relida depois da nota, dói.

**Os pensamentos da cena:** quatro na versão que entrega («Apaga só a marca.», «O que será que ele quer?», «A mesma mão…», «Essa eu li…») e
quatro na que não entrega (com «Só baixou a mão.»). É a cena de personagem do capítulo; nenhum deles junta o Escrivão com ela.

**O que a cena paga e prepara.**
- Paga: o `eu dar dado` do Poço (DAR se lê); o `eu esperar voce` do cap. 2 (ela esperou); a chave do Museu (B10; a p22 diz «A chave está comigo.»,
  D2).
- Prepara o cap. 5 **sem entregar**: `eu escrever antes` → s4, «Já está escrito.» (os autos do resto do caminho escritos antes de ele chegar; e,
  depois da nota, o caderno que ela escreveu antes dele); `eu esperar voce depois` → s8, ela espera numa porta; ir à frente pelo caminho → s13, o
  tobogã; o olhar do dado na mão dela → s8, `eu lembrar ele`; «cuidado» → s10, «cuidad».
- Se ele não entrega, nada se perde do caminho: só `eu escrever antes`, o caminho à frente e metade de uma frase.

**A força (o teto do capítulo: 3).**

| o que | força sozinha | a outra explicação |
|---|---|---|
| a manga no CONFIRMADO | 1 | o Escrivão mexe nos autos que são dele |
| a chave no cinto, à vista | 3 | uma chave dos Contáveis; o Escrivão guarda coisas da Casa |
| o olhar longo do dado e o silêncio | 3 | foi ele quem deu o dado no Poço |
| ela examina o dado e a face lisa (só 3A) | 2 | o escrivão confere em que ponto está o processo |
| `eu escrever antes`, `eu esperar…` | 0 | é o que um Escrivão diz (cap. 2) |
| «cuidado» | 1 | séculos escrevendo e lendo sentenças de gente de fora |
| os pensamentos (a pergunta, a mão do Poço, a dúvida) | 0 | só reconhecem a figura de antes; não juntam nada |

Nada aqui só se explica se ela for o Escrivão (isso seria força 4). **Se nos testes adivinharem nesta sala**, sai, nesta ordem: a parede da
Varanda (P1); a p22 (E2); a face lisa da 3A (ela gira o dado e devolve sem parar em face nenhuma); e por último a palavra passa para depois da nota
(o cap. 4 fica sem escape; o cap. 5 recebe a palavra inteira).

### C4.7 · s14, respiro 3 · a folha p40 · caminho
- **Vê-se:** a folha no caminho, antes das duas últimas salas. Num segredo da mesma sala (ou perto), a constelação C10 e a gema **[ENIGMISTA]**.
- **A folha** (1ª passagem dela; o fio da p4 e da p17):

  | pt | en | es |
  |---|---|---|
  | Uma parede de pedras escritas, até onde a luz chega. / Todas acabam no risquinho com o ponto no meio. / Então é verdade. Tantas não podem estar erradas. | A wall of written stones, up past the light. / All end in the little line with the dot in the middle. / So it's true. That many can't be wrong. | Una pared de piedras escritas, hasta arriba. / Todas terminan en la rayita con el punto en medio. / Entonces es verdad. Tantas no mienten. |

  Medida: 12 / 13 / 13. «O risquinho com o ponto no meio» é o CONFIRMADO como ela o descreve na p3 («little line», «rayita con el punto en
  medio»). **Erro plantado:** muitas confirmações não fazem uma verdade (eram falsificadas, B2, B3). Não fala de quem apaga. Força 0.
- **Prepara:** a comparação da s17 (as dele terminam em outra marca).
- **O furo:** se o último furo do caminho principal for aqui, o pensamento de 0.7 («O céu, cada vez menor.»).

### C4.8 · s17 · o altar do Deslizar e a virada · caminho
- **Vê-se:** a pedra do altar se abre; por dentro, a giz, na mesma letra das outras, **as quatro linhas juntas**, uma embaixo da outra: as três já
  lidas e a nova. Todas terminam em BOATO. (O motor do altar já tem opções: `c2altareco.ts`.)

  | glifos | pt | en | es |
  |---|---|---|---|
  | `trocar alguem voce boato` (a linha 4) | Dizem: em vez de alguém, você. | They say: instead of someone, you. | Dicen: en vez de alguien, tú. |

- **Pensamentos** (já escritos, F4):

  | pt | en | es |
  |---|---|---|
  | Nenhuma linha minha tem a marca. | None of my lines has the mark. | Ninguna de mis líneas tiene la marca. |
  | Só dizem. | They only say it. | Solo lo dicen. |

- O dado volta com a face 5 (ENTÃO). **No caderno, a face 5:**

  | pt | en | es |
  |---|---|---|
  | Agora são cinco. | Now there are five. | Ahora son cinco. |
  | Esse eu já tinha visto. | I'd seen this one before. | Este ya lo había visto. |

  O glifo SEGUIR estava avistado desde o cap. 1, no alto da entrada d'O Fogo que Corre (os autos, D3). Constata, não diz onde: o fio do cap. 5
  (a palavra veio antes) começa aqui.
- O cartão de fecho «QUATRO · O Nome» com a linha 4. **Momento sem texto:** o mapa do caderno, ao fim do capítulo, tem as seis faces e os 21
  pontos. Ninguém diz nada.
- **Força:** 0. **Paga:** «Que crime?» (cap. 2) e «Nem lembro da primeira vez.» (cap. 3). **Prepara:** a parede lisa (a dele é a primeira
  sentença que pode ser negada) e o cap. 6 (a dela tem a marca).

### C4.9 · a volta · o Museu dos Nomes · segredo (D2)
- **Antes do Arquivo** (pela escada de serviço da s10 do cap. 3, o atalho até a Biblioteca): o Museu dos Nomes com o Peso dá a folha **p22**, a
  da chave (o texto já escrito, F2): «O museu pesa as coisas com o nome delas. Deu igual em todas. / Menos na chave. A chave está comigo.» É ela
  que faz da chave no cinto, na s12, a força 3 prevista. **Depois do cap. 4**, o mesmo Museu com a Troca dá a **gema 2** (o segredo de volta); o
  pedestal vazio da CHAVE continua pendendo em qualquer arranjo.
- **Força:** a p22 é a pista que sai primeiro se adivinharem cedo (E2).

---

## 2. Capítulo 5 · Deslizar · «SENTENÇA SEGUIR FOGO BOATO» · A Ordem · A NOTA · 16 salas

### C5.0 · a abertura · caminho
- O cartão «CINCO · A Ordem». O abismo polido. As salas 1 a 3 ensinam o Deslizar, sem história; nelas, ecos que escorregam pelas calhas sempre na
  mesma ordem. **Pergunta do dado:** ENTÃO, depois da s3.

### C5.1 · s4, respiro 1 · os autos já escritos · caminho
- **Vê-se:** da borda do abismo, lá embaixo, as entradas das salas do resto do capítulo e do 6, com os títulos a giz **já escritos**, na letra dos
  autos. **[PLANTA]**: os autos do cap. 6 precisam existir já na planta do cap. 5.
- **Pensamento** (já escrito, F5):

  | pt | en | es |
  |---|---|---|
  | Já está escrito. | Already written. | Ya está escrito. |

- **Paga:** `eu escrever antes` (cap. 4, para quem entregou o dado). **Prepara:** a nota (outra ordem: primeiro condenada, depois Escrivão).
- **FOGO precisa de achado no caminho antes da s16** (a linha 5), de preferência numa cena em que a frase vem antes do fogo **[ENIGMISTA]**.

### C5.2 · s5 · a folha p41 · segredo (antes da nota)
| pt | en | es |
|---|---|---|
| Em cima das portas lá de baixo já tem coisa escrita a giz. / Ainda não cheguei lá. / Alguém passou antes de mim. | Over the doors down there, something's already written in chalk. / I haven't got there yet. / Someone went through before me. | Sobre las puertas de allá abajo ya hay algo escrito con tiza. / Todavía no llegué. / Alguien pasó antes que yo. |

Medida: 11 / 12 / 11. **Erro plantado:** ninguém passou: foi escrito antes. Força 0 (não fala de quem escreve).

**(Refeita em 23/12, e é a que está no jogo: `docs/cap5/textos.md` §6. «Em cima» e «de baixo» diziam o que as teclas ACIMA e ABAIXO ensinam na sala.)**

### C5.3 · s6 · A NOTA · caminho (E5, sem mudança)
**(A cena em definitivo, com os tempos: `docs/cap5/textos.md` §7.)**
- **Vê-se:** o Escrivão numa laje alta sobre o lago que espelha; o jogador numa rampa lisa embaixo. Antes da leitura, o dado olha como no cap. 4.
  Ela larga alguma coisa; um papel escorrega pela pedra polida até ele (a face do capítulo fazendo a cena).
- **O jogador:** «Pegar a folha». O caderno abre sozinho e a folha entra no buraco logo depois do relato: «não acredite em tudo o que eu / escrevi.»
- **A nota** (já em `herpages.ts`, E5): «escrevi. / Na parede lisa não lembrei a palavra. Pus o risquinho com os dois pontos em cima. / A Casa
  aceitou. A mão escreve sozinha. Perco uma letra por»
- Ele fecha o caderno. Ela ainda está lá e escreve:

  | glifos | pt | en | es |
  |---|---|---|---|
  | `voce ler perg` | Você leu? | Did you read it? | ¿Lo leíste? |

  Vai embora. **Pensamentos** (já escritos): «A letra dela.» · «Her handwriting.» · «La letra de ella.» / «Estava com ele.» · «He had it.» · «La
  tenía él.»
- **Nada escapa aqui** (a nota é a prova; nada concorre com ela). **Força: 5.**
- **Depois da nota:** a folha «Autos» no caderno (as duas colunas, os nomes dela em sépia à esquerda, os títulos em glifo à direita, de todas as
  salas já visitadas; sem título explicativo). O manto começa a soltar pó de giz, de leve (B4).

### C5.4 · s7 · IR · caminho
- **IR** ganha achado no caminho (é a metade de LANÇAR = IR + DADO: o caminho de quem não achou os segredos, G4) e a pergunta do dado na sala do
  achado **[ENIGMISTA]**. Nenhuma pergunta sobre LANÇAR.

### C5.5 · s8 · ela espera numa porta · caminho
- **Vê-se:** ela de pé ao lado de uma porta, parada. **Não some** quando ele chega perto. Pela 1ª vez ele chega a um passo dela.

  | pt | en | es |
  |---|---|---|
  | Desta vez não sumiu. | No vanishing, this time. | Esta vez no desapareció. |

- **O dado, uma vez só:**

  | quem | glifos | pt | en | es |
  |---|---|---|---|---|
  | o dado | `eu lembrar ele` | Eu me lembro dele (dela). | I remember him (her). | Lo (la) recuerdo. |

  Depois, a reação de 0.4 (olhar fixo, recua, quieto). **[TRAD]** ELE não tem gênero; o jogo não traduz. A reação do jogador ao dado (constata o
  dado, não diz de quem ele se lembra):

  | pt | en | es |
  |---|---|---|
  | Nunca vi o dado tão quieto. | Never seen the die this still. | Nunca vi al dado tan quieto. |

  **(Cortado em 23/12: `docs/cap5/textos.md` §3.)**

- Ela entra pela porta e vai andando. **O Contador (decisão 4):** num canto da parede polida ao lado da porta, o desenho de giz se risca, chega,
  e acompanha os passos dela pela parede, contando: `n1`, `n2` … até onde a parede acaba, e para ali com a cabeça no último número (`n2 n2`,
  catorze; nunca `n1 n0`). Fica olhando para onde ela foi.

  | pt | en | es |
  |---|---|---|
  | Agora conta outros passos. | Now he counts other steps. | Ahora cuenta otros pasos. |

  («he» é o Contador, um homem, B5.) **Pergunta do dado:** LEMBRAR, no corredor s9→s10 (Pedro, 23/12).
- **Paga:** `eu esperar voce depois` (cap. 4); «Ele nunca mentiu para mim» (p12) começa a se reler.

### C5.6 · s9 · a folha p42, a do capuz · segredo (só depois da nota)
| pt | en | es |
|---|---|---|
| Na pedra lisa vi alguém de capuz atrás de mim. / Virei. Era só eu. | In the smooth stone I saw someone hooded behind me. / I turned. It was only me. | En la piedra lisa vi a alguien con capucha detrás de mí. / Me di vuelta. Era solo yo. |

Já escrita (F5). Medida: 6 / 7 / 8. Antes da nota seria fantasma; depois, presságio.

### C5.7 · s10, respiro 2 · a conversa a giz · caminho (opcional dentro da sala)
- **Vê-se:** ela sentada contra a parede, escrevendo. Ao lado, um trecho liso.
- **O jogador:** pode escrever a giz na parede, perto dela; ela responde a giz, lacônica (F5). **Nenhuma resposta empurra um final.**

  | ele escreve | ela responde | leitura (pt / en / es) |
  |---|---|---|
  | `voce escrivao perg` | `voce ler` | Você lê. / You read. / Tú lee. (desvia) |
  | `voce lembrar perg` | `eu esquecer` | Eu esqueço. / I forget. / Olvido. |
  | `voce condenado perg` | apaga com a manga, sem escrever | |
  | `eu ajudar voce` | nada; fica um pouco mais | |
  | o que não é glifo (letras, desenho) | olha muito tempo; encosta a mão no giz; não lê | |

- **A voz:** quando ela escreve a 1ª resposta, murmura junto do traço (o som da língua, `LINGUA.md`). Pensamento (CAP4-7, ponta 2):

  | pt | en | es |
  |---|---|---|
  | Eu conheço essa voz. | I know that voice. | Conozco esa voz. |

- **Quando ele escreve letras ou desenho** e ela olha sem ler (a inversão do jogo):

  | pt | en | es |
  |---|---|---|
  | Não sabe ler o que eu escrevo. | Can't read what I write. | No sabe leer lo que escribo. |

- **A palavra, gasta:** quando ele se afasta da parede (fim da conversa), a mão dela escreve embaixo da última resposta **«cuidad» · «carefu» ·
  «cuidad»**. Ela olha, não reconhece, não apaga. Fica na parede.

  | pt | en | es |
  |---|---|---|
  | Faltou uma letra. | A letter's missing. | Le falta una letra. |

  Constata; quem liga com «Perco uma letra por» é o jogador.
- **Paga:** «cuidado» (cap. 4); «Leram algo comprido para mim» (a voz). **Prepara:** «Era isto que a voz lia.» (cap. 7).

### C5.8 · s11 · o eco dela · caminho
- **Vê-se:** ao fundo de uma sala de puzzle, longe das peças (nunca peça), passa de novo o vulto de Cinzas, de caderno na mão, **com um dado na
  mão**. O dado do jogador olha e fica quieto.
- **Pensamento** (CAP4-7, ponta 3):

  | pt | en | es |
  |---|---|---|
  | Ele estava lá. | It was there. | Él estaba ahí. |

  «Ele / It / Él» é o dado. Paga «Ele não estava lá.» (cap. 3): a mentira do dado era o VOCÊ, não a presença.

### C5.9 · s12 · a folha p43 · segredo
> **Texto reescrito (24/12): vale o de `docs/cap5/textos.md` §15 e `herpages.ts`.** O de baixo explicava o ciclo; ficou só para o registro.
| pt | en | es |
|---|---|---|
| Desci a calha de olhos fechados. / Sabia onde ela parava antes de parar. / Já desci aqui. Não lembro quando. | I went down the chute with my eyes shut. / I knew where it stopped before it stopped. / I've been down here before. I don't remember when. | Bajé por la canaleta con los ojos cerrados. / Sabía dónde paraba antes de que parara. / Ya bajé por aquí. No recuerdo cuándo. |

Medida: 10 / 12 / 11. As duas passagens, concretas (o «de novo» do relato). Nada do puzzle.

### C5.10 · s13 · o tobogã · caminho
- **Vê-se:** ela no alto de um tobogã de pedra polida, pelo caminho principal. Olha para trás uma vez (para ele) e desce. Não mostra solução: ela
  só desce o caminho que ele também vai descer.
- **O Contador:** desenhado na parede da calha, atrás dela, contando os passos. Ela escorrega: não há passo. A cabeça cai para `n0`; ele coça os
  pontos com a mão de riscos, olha para baixo, e desce atrás dela pela parede, num risco comprido que se apaga.

  | cabeça | pt | en | es |
  |---|---|---|---|
  | `n0` | zero | zero | cero |

- **Pensamento:**

  | pt | en | es |
  |---|---|---|
  | Escorregar não tem passo. | Sliding has no steps. | Resbalar no tiene pasos. |

  **(Cortado em 23/12: `docs/cap5/textos.md` §3.)**

### C5.11 · s14 · a folha p44 · segredo
> **Texto revisto (24/12): vale o de `docs/cap5/textos.md` §16.1 e `herpages.ts`.** O de baixo ficou só para o registro.
| pt | en | es |
|---|---|---|
| Às vezes o dado me olha como quem espera. / Acho que ele quer que acabe. / Não sei se pra mim ou pra ele. | Sometimes the die looks at me like it's waiting. / I think it wants this to be over. / I don't know if over for me or for it. | A veces el dado me mira como quien espera. / Creo que quiere que esto termine. / No sé si para mí o para él. |

Medida: 9 / 11 / 10. O dado quer pousar (B7); relê a p12. Não diz qual fim, não fala de lançar.

### C5.12 · s16 · o altar do Atravessar · caminho
- A linha 5 a giz:

  | glifos | pt | en | es |
  |---|---|---|---|
  | `sentenca seguir fogo boato` | Dizem: a sentença, então o fogo. | They say: the sentence, then the fire. | Dicen: la sentencia, luego el fuego. |

- Ela **não** está aqui. O dado volta com a face 6 (NÃO). **No caderno, a face 6:**

  | pt | en | es |
  |---|---|---|
  | Agora são seis. | Now there are six. | Ahora son seis. |
  | Não sobrou face lisa. | No blank face left. | No queda ninguna cara lisa. |

  A p15 («aqui o seis não existe») fica desmentida sem ninguém dizer; a face lisa lembra a que ela tocou (cap. 4, 3A).
- O cartão de fecho «CINCO · A Ordem» com a linha 5.

---

## 3. Capítulo 6 · Atravessar · «VOCÊ NÃO DIZER NÃO BOATO» · O Silêncio · 15 salas

### C6.0 · a abertura · caminho
- O cartão «UM ZERO · O Silêncio» (o número dela no capítulo dela, sem ninguém dizer). As lâminas com escrita em estratos. As salas 1 a 3 ensinam o
  NÃO, sem história; ecos ralos que passam através das lâminas. **CONDENADO** ganha achado com figura aqui (léxico 7 → 6) **[ENIGMISTA]**.
  **Pergunta do dado:** NÃO, depois da s3.

### C6.1 · s4 · a sentença dela · caminho
- **Vê-se:** numa câmara lisa, uma tábua sozinha, a mais nova das que terminam em pergunta. As linhas dela com CONFIRMADO, intactas. A última:
  `voce condenado perg`. O dado olha muito tempo, quieto.
- **O jogador:** tenta riscar uma linha com o NÃO: o dado quica (o NÃO não atravessa o confirmado).
- **Pensamento** (já escrito, F6):

  | pt | en | es |
  |---|---|---|
  | A dela tem a marca. | Hers has the mark. | La de ella tiene la marca. |

  O mais perto que o jogo chega de «era ela».

### C6.2 · s5, respiro 1 · VIDA · caminho
> **24/12:** o fim da folha e o pensamento mudaram. Vale `docs/cap6/textos.md` §8.1; o texto abaixo é o rascunho.
- **Vê-se:** um mural com figura: a mesma pessoa pequena (lisa), grande, velha (os pontos aparecendo com a idade, MUNDO §12), e o glifo VIDA. É o
  achado (canal forte); a folha p45, ao lado, só o lê. **Recomendo o mural** em vez de um desenho na folha: as folhas não levam imagem hoje (o
  motor teria de ganhar isso).
- **A folha p45:**

  | pt | en | es |
  |---|---|---|
  | Na parede, um símbolo e um desenho: a mesma pessoa pequena, grande, velha. / Acho que é vida. / A minha parou quando eu caí. Nem fome, nem sono, nem idade. | On the wall, a symbol and a drawing: one person small, grown, old. / I think it's life. / Mine stopped when I fell. No hunger, no sleep, no age. | En la pared, un símbolo y un dibujo: la misma persona chica, grande, vieja. / Creo que es vida. / La mía se paró cuando caí. Ni hambre, ni sueño, ni edad. |

  Medida: 12 / 13 / 13. Certa. O fio da p11 (o corpo que não sente o tempo; B1).
- **Com VIDA, «VOCÊ VIVER ?» se lê** (VIVER = IGUAL + VIDA). **Pensamento**, depois da folha:

  | pt | en | es |
  |---|---|---|
  | A primeira pergunta: se eu estava vivo. | The first question: was I alive. | La primera pregunta: si yo estaba vivo. |

  Sem sujeito (nem «ele» nem «ela»). **Pergunta do dado:** VIDA, no corredor s5→s6.

### C6.3 · s8, respiro 2 · o Contador e ela ao fundo · caminho
> **24/12:** a cena, pronta para montar, está em `docs/cap6/textos.md` §10 (o pensamento nº 1 mudou, e há duas respostas novas). O texto abaixo é o rascunho.
- **Vê-se:** o Contador numa lâmina perto da entrada. Ao fundo, longe, ela sentada contra uma lâmina, escrevendo.
- **O Contador, a última conta** (E3, a confirmação): pela 1ª e única vez a cabeça não é número. Os pontos se refazem em glifos, um por vez (todo
  glifo cabe na grade 3 × 3 da cabeça, `LINGUA.md`):

  | cabeça | pt | en | es |
  |---|---|---|---|
  | `eu escrivao mem` | Eu fui Escrivão. | I was a Scribe. | Yo fui Escribano. |
  | `n1 n2 n3 n4 n5` (nos dedos; no cinco, toca o próprio peito) | um, dois, três, quatro, cinco | one, two, three, four, five | uno, dos, tres, cuatro, cinco |
  | `n1 n0` (aponta para o fundo) | seis | six | seis |

  ESCRIVÃO é composta (ESCREVER + AGENTE): a cabeça mostra os dois glifos seguidos. Paga a p23 («duzentas e poucas»), o 216 do cap. 3, a p15 (o
  seis), a p14 (o de capuz que escrevia a sentença dela, hoje o Contador).
- **Pensamentos** (a conta continua sendo do jogador: as reações não fazem a soma nem dizem quem é o seis):

  | quando | pt | en | es |
  |---|---|---|---|
  | quando a cabeça vira glifo, pela 1ª vez | Ele falou. Sem número. | He spoke. No numbers. | Habló. Sin números. |
  | quando ele aponta para o fundo e o jogador olha | Continua escrevendo, lá no fundo. | Still writing, back there. | Sigue escribiendo, allá al fondo. |

- **A 2ª e última conversa a giz:** ele pode ir até ela, ao fundo; as mesmas frases de C5.7. Quando ele se afasta, a mão dela começa uma curva (o
  começo de uma letra) e a fecha num ponto. Ela olha o ponto. Nada de letra (0.1).

  | pt | en | es |
  |---|---|---|
  | Desta vez, só um ponto. | Only a dot, this time. | Esta vez, solo un punto. |

### C6.4 · s11 · a mesa dela · segredo (arte, sem texto novo)
- Perto do centro, a mesa onde ela escreve agora. Ela não está. Folhas em que tentou escrever «escrevi» / «wrote» / «escribí» (segue o idioma do
  jogo) muitas vezes, cada uma mais quebrada, as últimas já virando glifo. Sem gema e sem folha contável.

### C6.5 · s13, respiro 3 · a última folha · caminho
- **Vê-se:** a sala lisa e muda (sem estratos, sem eco, sem nada). A folha.

  | pt | en | es |
  |---|---|---|
  | Aqui não tem desenho, nem marca, nem ninguém. / Se eu chegar ao fim, vou saber a palavra? | There are no drawings here, no marks, no one. / If I reach the end, will I know the word? | Aquí no hay dibujos, ni marcas, ni nadie. / Si llego al final, ¿sabré la palabra? |

  Já escrita (F6). Medida: 8 / 8 / 8. Sem pensamento. Depois da nota, o jogador sabe que ela não soube.

### C6.6 · s14 · o limiar liso · caminho
- **Vê-se:** ela de pé, na altura dele, frente a frente, no meio do caminho. O dado: a reação de 0.4.

  | glifos | pt | en | es |
  |---|---|---|---|
  | `voce escolher perg` | Você escolhe? | Is it your choice? | ¿Eliges tú? |

  Escreve e sai do caminho (para o lado, contra a parede). **É o limite:** nada além. O pensamento vem antes da fala, quando ele chega perto (trocado em
  25/12: era «Pela primeira vez, da minha altura.», e em Com Licença, no cap. 5, ela já esteve no mesmo chão):

  | pt | en | es |
  |---|---|---|
  | Somos da mesma altura. | We're the same height. | Somos de la misma altura. |

### C6.7 · s15 · o último altar · caminho
- A linha 6 a giz:

  | glifos | pt | en | es |
  |---|---|---|---|
  | `voce atravessar dizer atravessar boato` | Dizem que você não disse não. | They say you didn't say no. | Dicen que no dijiste que no. |

- O dado entra e volta igual (as seis faces já estão nele). **Pensamento:**

  | pt | en | es |
  |---|---|---|
  | Voltou igual. | It came back the same. | Volvió igual. |

  Constata a diferença (o primeiro altar que não muda nada), para não parecer defeito. O caminho para o centro se abre. O cartão de fecho «UM ZERO ·
  O Silêncio» com a linha 6.

---

## 4. Capítulo 7 · O veredito · «VOCÊ CONDENADO ▢» · 3 salas

> **26/12:** o capítulo inteiro, com os quatro finais, está em `docs/cap7/textos.md`. O texto abaixo é o rascunho.

### C7.0 · a abertura
- O cartão «UM UM · O Veredito».

### C7.1 · s1 · a descida · caminho
- **O Contador para de contar:** na última parede inteira, no alto da descida, ele conta os primeiros passos do jogador (`n1`, `n2`, `n3`…), como
  no cap. 3. Onde a parede começa a se desfazer em frase, ele para, olha para baixo e passa a mão de cinco riscos na própria cabeça: os pontos
  somem. Fica ali, desenhado, sem número. Não desce.

  | pt | en | es |
  |---|---|---|
  | Parou de contar. | He stopped counting. | Dejó de contar. |

- **A Casa vira frase (D7):** enquanto ele desce, a Casa lembra as formas dos capítulos, em ordem, cada vez mais pobres de cor, e se desfaz em
  escrita (`docs/casa_frase.md`).
- **Lá no alto, na mureta, ela olhando para baixo:** a primeira imagem do jogo ao contrário. Não escreve. O dado olha para cima, fixo.

  | pt | en | es |
  |---|---|---|
  | Como no primeiro dia. | Like the first day. | Como el primer día. |

- O cap. 7 passa a ter dois pensamentos de personagem aqui, «Era isto que a voz lia.» na s2 e os dos finais (a regra de 16/12 vale sobre o
  «no máximo 3» de `CAPITULOS_4-7.md`).

### C7.2 · s2 · o Juiz · caminho
- **Vê-se:** sem corpo, só CONFIRMADO e BOATO acesos na parede do centro (B4). As sete linhas passam diante dele, uma a uma, sozinhas (o Juiz não
  talha nada: D8). Os três mudos de Temos Visita, os Escrivães 2 a 4, sentados (D6).
- **Pensamento** (CAP4-7, ponta 2):

  | pt | en | es |
  |---|---|---|
  | Era isto que a voz lia. | This is what the voice was reading. | Esto era lo que leía la voz. |

### C7.3 · s3 · a parede lisa · caminho
- `voce condenado` + o quadro vazio, e espaço embaixo. Sem ajuda. Os quatro finais (G1 a G4), **sem mudança**.
- **Onde ela está:** na mureta logo acima da parede, ao alcance do braço, para que a mão dela desça e segure o giz se ele escrever PERGUNTA, e para que
  o giz dela caia e quebre se ele escrever LANÇAR **[CENÓGRAFO]**.
- **O arco da palavra que escapa fecha no final secreto:** a folha de letra firme no chão do Poço («Acordei embaixo da luz. / Desta vez ninguém leu
  nada para mim.»), o português inteiro de volta. Nenhum texto dos finais muda.

---

## 5. As perguntas do dado (caps. 4 a 6)
Na numeração livre seguinte (a q18, SEMPRE/NUNCA do cap. 3, continua reservada). As opções vão no idioma do jogo, sem explicação (K1). **Nunca
uma pergunta sobre LANÇAR.** (A **q27** já tem dono e é do capítulo 2: FAZER, no corredor depois da Lousa de Giz, `docs/PENSAMENTOS_CAP1-3.md`
§4.5; a próxima livre daqui é a q28.)

| id | palavra | quando | certa | erradas (pt) | en | es |
|---|---|---|---|---|---|---|
| q19 | `mentira` | cap. 4, corredor s1→s2 | mentira | boato, verdade, dúvida | falsehood · rumor, truth, doubt | mentira · rumor, verdad, duda |
| q20 | `trocar` (a face) | cap. 4, depois da s3 ou s4 | em vez de | igual, de novo, depois | instead of · equal, again, after | en vez de · igual, otra vez, después |
| q21 | `escolher` | cap. 4, depois da sala do achado | escolher | pegar, trocar, dar | choose · take, swap, give | elegir · tomar, cambiar, dar |
| q22 | `seguir` (a face) | cap. 5, depois da s3 | então | depois, e, em vez de (23/12: era «antes») | then · after, and, instead of | entonces · después, y, en vez de |
| q23 | `ir` | cap. 5, na sala do achado | ir | vir, cair, voltar | go · come, fall, return | ir · venir, caer, volver |
| q24 | `lembrar` | cap. 5, corredor s8→s9 | lembrar | ver, saber, esquecer | remember · see, know, forget | recordar · ver, saber, olvidar |
| q25 | `atravessar` (a face) | cap. 6, depois da s3 | não | nunca, sem, fora | not · never, without, outside | no · nunca, sin, fuera |
| q26 | `vida` | cap. 6, corredor s5→s6 | vida | morte, tempo, dia | life · death, time, day | vida · muerte, tiempo, día |

As armadilhas são da família de cada palavra (as outras marcas dentro da ⊓; as outras faces; as duas metades de ESCOLHER = PEGAR + TROCAR; as
compostas com NÃO). A forma exata do `MEAN` em `quiz.ts` fica para quando o capítulo for ao código.

---

## 6. As decisões pendentes de `CAPITULOS_4-7.md` (D1 a D8)
Pela regra das decisões de detalhe (Pedro, 30/11): aplicada a recomendação de cada uma; as que mudam a história, a planta ou o rumo ficam como
**proposta para o Pedro**.

| | a decisão | como ficou |
|---|---|---|
| D1 | a cidade dos que ficaram (cap. 4, s10) | **a cidade existe** (a decisão 4 do Pedro, 16/12, põe o Contador nela). **Proposta para o Pedro: quem são os moradores**: os Contáveis chamados que cumpriram e ficaram; cada eco repete o último dia comum lá fora, até o chamado (C4.5). É material novo de história |
| D2 | a folha da chave (p22) | **aplicada:** o Museu dos Nomes, na Biblioteca, com o Peso, achável pela escada da s10 do cap. 3, antes do Arquivo; o mesmo Museu com a Troca dá a gema 2 do cap. 4 (C4.9). Só repõe o que F2 já previa |
| D3 | o mural da estrela que caiu e a p39 | **aplicada:** o Pedro aprovou o mural em 02/12 (MUNDO §25 e «Para o jogo») e deixou o lugar com o narrador; fica no segredo da s8 do cap. 4, com a p39 lendo errado (C4.3). Força 0 para o Escrivão |
| D4 | nada se fecha até a parede lisa (do cap. 7 dá para subir e buscar gemas; um atalho de volta por planta) | **proposta para o Pedro** (mexe nas plantas). Recomendo sim: sem isso, quem chega ao cap. 7 sem as 21 gemas perde o final secreto para sempre |
| D5 | a luz do cap. 7 é o furo do UM; a sala do Juiz embaixo do Poço na planta; não é um 22º furo | **proposta para o Pedro** (mexe na planta). Recomendo sim: fecha o laço do começo e a conta dos 21 |
| D6 | os três ecos da sala do Juiz são os três mudos | **aplicada** (só diz quem são os três do quadro do cenógrafo; não muda nada decidido; fecha em parte a L1) |
| D7 | a Casa que vira frase | **aplicada:** o prenúncio nos estratos do cap. 6 (menos na s13 e na s14, lisas e mudas) e a transformação na descida do cap. 7 (C7.1), como recomendou o cenógrafo |
| D8 | o Juiz só tem as duas marcas | **aplicada** (é o que B4 já dizia); a linha talhada da sala do trailer fica só no trailer |

**As decisões novas deste roteiro (detalhe; aplicadas, registradas em `HISTORIA.md` K4):** o encontro do cap. 4 dentro do Arquivo (C4.6); a palavra
«cuidado» e o arco dela (0.1); a ação «Ouvir»; o Contador em cada capítulo, com as cenas de 0.3; as aparições dela depois da nota (0.2); os textos
das folhas p37 a p41 e p43 a p45; os pensamentos novos; as perguntas q19 a q26. **E a regra do Pedro de 16/12** (0.6): nas cenas de personagem o
jogador reage por pensamento.

---

## 7. A tabela E3, capítulos 4 a 7 (atualizada; a mesma vai em `HISTORIA.md`)
| cap. (sala aprox.) | onde | o que se vê | fala (glifos) | força |
|---|---|---|---|---|
| 4 (10) | a cidade | o Contador conta os moradores; nada dela | (cabeça) `n5 n5` · `n1 n0 n0` | 0 |
| 4 (12) | o Arquivo na rocha: **o encontro** | apaga com a manga o CONFIRMADO; senta e encara; **a chave à vista**; o dado olha muito tempo e fica quieto; «Ouvir»: pede o dado. **Entregou:** segura o dado, olha uma face lisa, põe o dado no degrau, vai à frente pelo caminho. **Não:** baixa a mão, some entre os nichos. Nas duas, escapa «cuidado» e ela apaga | `voce dar dado perg` · (entregou) `eu escrever antes` · `eu esperar voce depois` + «cuidado» · (não) `eu esperar` + «cuidado» | **3** (o teto) |
| 5 (6) | a laje sobre o lago | **a nota** escorrega até ele; ela espera a leitura | `voce ler perg` | **5** |
| 5 (8) | numa porta | espera; não some. O dado: `eu lembrar ele`. Ela vai; o Contador conta os passos dela pela parede | (o dado) `eu lembrar ele` | depois da nota |
| 5 (10) | respiro | a 1ª conversa a giz; «Eu conheço essa voz.»; a mão escreve «cuidad» e ela não reconhece | as respostas de F5 | depois da nota |
| 5 (11) | uma sala de puzzle | o eco dela, com o dado na mão, ao fundo; «Ele estava lá.» | | depois da nota |
| 5 (13) | o tobogã | vai na frente; o Contador atrás dela, sem passos para contar (`n0`) | | depois da nota |
| 6 (4) | a sentença dela | ela não está; a tábua dela; o NÃO quica; «A dela tem a marca.» | | depois da nota |
| 6 (8) | o Contador; ela ao fundo | `eu escrivao mem` · `n1 n2 n3 n4 n5` (no cinco, o próprio peito) · `n1 n0` (aponta para ela); a 2ª conversa a giz; a curva que vira ponto | (cabeça) | confirmação |
| 6 (11) | a mesa dela (segredo) | «escrevi» se desfazendo em glifo; ela não está | | depois da nota |
| 6 (14) | o limiar liso | frente a frente; escreve e sai do caminho | `voce escolher perg` | (o limite) |
| 7 (1) | a boca de cima | na mureta, olhando para baixo; não escreve. O Contador para de contar e apaga a própria cabeça | | espelho |
| 7 (3) | a parede lisa | na mureta acima da parede; a mão no giz (PERGUNTA); o giz que cai (LANÇAR) | | os finais |

Os pensamentos de reação do jogador nessas cenas (0.6) são todos força 0 antes da nota e não mudam a coluna.

---

## 8. O que a interface e o motor precisam **[MOTOR]**

### 8.1 O encontro do cap. 4 (C4.6)
1. **O Escrivão como coisa de interagir**, numa sala só: a ação aparece a ~2 m, com ela sentada e de frente, com o dado na mão (não com o dado fora
   nem com o eco no mundo segurando algo do jogador); uma vez por jogo.
   **O nome da ação: «Ouvir» · «Listen» · «Escuchar».** O Pedro sugeriu «Conversar»; recomendo «Ouvir» porque o jogador nunca fala em voz alta
   (A3, B8: absolver é a primeira vez que ele diz alguma coisa), e porque a voz dela é o som do giz (`LINGUA.md`). Se o Pedro preferir
   «Conversar» · «Talk» · «Hablar», a cena não muda.
2. **Os gestos dela** (rig, `scribeRig.ts`): sentar no degrau (ou o canto de pé); encarar; estender a mão aberta; girar um dado entre os dedos;
   encostar a ponta do dedo numa face; pôr o dado na pedra; apontar o caminho; passar a manga (já existe no Arquivo); levantar e sair por dois
   caminhos (à frente / entre os nichos).
3. **A escolha na pedra:** a mesma pedra da pergunta do dado (§221), com duas opções grandes (mouse, toque e controle; pedido do Pedro de 15/12:
   alvo fácil), sem tempo. Ir embora com a mão dela estendida vale como «Ficar com ele».
4. **O dado sai da mão:** em arco, como no Posicionar, para a palma dela; enquanto está com ela, o HUD fica sem dado e a troca de face não
   funciona; ela o põe no degrau e «Pegar o dado» o devolve. Se o jogo fechar no meio, o dado volta para a mão ao carregar (nunca se perde).
   O dado arremessado nela, fora da cena, quica como em qualquer coisa (sem reação especial).
5. **O dado vivo** (`dielife.ts`): o olhar longo e o silêncio de 0.4 (sem balão, sem cochilo, sem vaguear) durante a cena e até a sala seguinte.
6. **A palavra que escapa, dentro do balão de glifos:** um item novo na fala do Escrivão, um `Tx` no meio dos ids (algo como `{ escapa:
   T('cuidado', 'careful', 'cuidado') }`), mostrado no idioma da hora (`tx`). Desenho **[CENÓGRAFO]**: na mesma tinta dos glifos dela, traçado
   letra a letra como os glifos se traçam, letra de forma meio torta; **nunca** a letra sépia do caderno dela (seria força 4 ou 5: a letra dela
   na boca do Escrivão), **nunca** a letra dos pensamentos nem a das anotações do jogador (§101: ele acharia que a anotação é dele). Fica ~1,2 s,
   o braço dela passa a manga, e a palavra vira um borrão; o balão fica com os glifos e o borrão. A palavra **não** vai para o caderno (não é
   glifo), não se anota, não tem etiqueta.
   Para o `sonoplasta`: o giz dela, nas letras, arrasta em vez de bater pontos (a mão faz curvas que a língua não tem). Nada de murmúrio no cap. 4
   (a voz é reconhecida no cap. 5).
7. **Salvar:** um marco da escolha (`c4_dado`: entregou, ficou, não ouviu). Nada muda com ele por enquanto; fica para o caso de o Pedro querer um eco
   disso mais tarde.
8. **Tempo de tela:** a versão que entrega dura ~15 s; a que não entrega, ~8 s. Nenhuma fala corre por cima de outra (§30).

### 8.2 O resto
- **O Contador:** a cabeça com glifos em vez de números (cap. 6: a grade 3 × 3 já é a do número); a cena registra no caderno os glifos que ele
  «diz», como as falas. Andar de parede em parede entre salas (caps. 4, 5, 7) e o risco comprido descendo a calha (cap. 5). O gesto de apagar a
  própria cabeça (cap. 7).
- **A palavra gasta na parede (cap. 5, s10):** a mão dela escreve «cuidad» a giz na parede, no idioma da hora, e fica até ele sair da sala (a
  história só pede que dê para ver e reler; quanto tempo o giz dura é do motor).
- **A conversa a giz** (caps. 5 e 6): reconhecer as cinco frases e «o que não é glifo» (L4: continua cortável).
- **As folhas:** p37 a p41 e p43 a p45 entram em `herpages.ts` com a sala delas (textos acima, já medidos).
- **Os pensamentos novos** (`ctx.say`, `book3d.ts` `FACE_THOUGHT` 5 e 6), nos três idiomas acima.
- **Os cartões** já existem (`chapters.ts`).

---

## 9. Pendências
- **Léxico** (nenhuma palavra nova; só capítulos que mudam com os achados): DAR 4 (o achado é o gesto da s12, ou um anterior do `enigmista`); ELE 3
  → 4 (a cidade); FAZER fica no 2 (19/12: o achado passou para o cap. 2, s9); FOGO 1 → 5; IR 5; CONDENADO 7 → 6; VIDA 6. ABAIXO não foi usada no encontro (ficaria uma 2ª palavra nova na cena).
  Cada capítulo ganha o seu `verify_c4_vocabulario` (e seguintes) quando for ao código.
- **[ENIGMISTA]:** o lugar exato da cena do Arquivo fora do puzzle; os achados de DAR (se vier antes da s12), ESCOLHER, FOGO, IR, CONDENADO e VIDA; as
  gemas (C10, C11, C12 e as outras); os ecos como peça.
- **[CENÓGRAFO]:** os furos fundos (0.7); o Escrivão sentado e a chave à vista na s12; a letra da palavra que escapa; a cidade e os 35 ecos (a
  maioria como pontos de longe); o Contador na parede polida e na calha; o mural da estrela; o mural de VIDA; a mureta da s3 do cap. 7.
- **[PLANTA]:** os seis furos da face 6 com a prova e a ordem «cada vez menor»; os autos do cap. 6 já na planta do cap. 5; o atalho de volta de cada
  capítulo (e D4, D5, se o Pedro aprovar).
- **Para o Pedro:** D1 (quem são os da cidade), D4 (nada se fecha até a parede lisa), D5 (a luz do cap. 7 é o furo do UM). E, só para ele saber (é
  detalhe, já aplicado): o encontro acontece no Arquivo; a ação se chama «Ouvir»; a palavra é «cuidado».

---

## 10. As reações nas cenas do Escrivão já existentes (capítulos 1 a 3): FEITO (19/12)
**No jogo desde 19/12. O documento delas é `docs/PENSAMENTOS_CAP1-3.md`** (a cena, o arquivo, o momento, a condição e o porquê de cada linha). A
lista que estava aqui (16/12) foi conferida cena a cena no código, e quatro das seis propostas mudaram; ficam só as linhas finais. Todas são
força 0 (reconhecem a figura, não juntam o Escrivão com as folhas dela) e nenhuma cai no passo-chave de um puzzle.

| cap. (sala) | a cena | o pensamento (pt · en · es) | quando | o que mudou da lista de 16/12 |
|---|---|---|---|---|
| 1 (1) | O Poço | «Era comigo.» · «That was meant for me.» · «Era conmigo.» | depois das três falas, antes de o braço sair com o dado | era «Não entendi nada. Mas era comigo.»: a 1ª metade repetia a tela |
| 1 (5) | a janela dos Nichos | «O de lá de cima.» · «The one from up there.» · «El de allá arriba.» | com ele inteiro à vista, antes de o capuz virar | era «Olhou para cá.»: o capuz virando já se vê; faltava o reconhecimento |
| 1 (11) | o escritório da Biblioteca | «Sabia que eu vinha.» · «He knew I was coming.» · «Él sabía que yo venía.» | quando a lamparina apaga | era «De costas, escrevendo.»: descrevia a tela |
| 1 (15) | a Galeria | «Não gosta que cheguem perto.» · «Doesn't like anyone getting close.» · «No le gusta que se acerquen.» | quando ele some | era «Estava sentado bem aqui.»: ele escreve de pé, debruçado, e a frase levava o olho ao banco do 5º risco (P1) |
| 2 (9) | o 2º andar da Biblioteca | **nada a acrescentar** («Desta vez, perto.», «A Casa inteira é uma frase…», «Deixou para mim.») | | igual |
| 2 (15) | A Balança que Fala | «Sempre um passo na frente.» · «Always a step ahead.» · «Siempre un paso por delante.» | quando ele termina o título e vai | igual |
| 3 (5) | A Varanda | **nada a acrescentar** («Ele de novo.») | | igual |
| 3 (14) | Sempre Embaixo da Luz | «Não esperou.» · «Didn't wait.» · «No esperó.» | quando ele some no portal, só se o jogador olhou para a ponte | era «Ouvi antes de ver.»: falava do som, colada na p33, e a subiria de 1 para 2 |

**As formas que estas linhas gastam, e não voltam nos caps. 4 a 7:** «Era comigo.», «Sabia que…», «Sempre um passo…», «Não esperou.». O que
elas deixam para os caps. 4 e 5: «Não gosta que cheguem perto.» e «Não esperou.» (a cobrança de `eu esperar voce`) pagam-se na s8 do cap. 5, onde
ela espera numa porta e deixa ele chegar («Desta vez não sumiu.»); «O de lá de cima.» guarda a palavra «poço» para o cap. 4 («A mesma mão que
soltou o dado, lá no poço.»).

**Os ecos que conversam no cap. 3** (Arrepio, s7, e os outros com giz) já têm «Uma resposta.» e «Pelo menos alguém responde.»; não precisam de
mais. **O Contador** (s10) já tem «Parece contente de me ver.».
