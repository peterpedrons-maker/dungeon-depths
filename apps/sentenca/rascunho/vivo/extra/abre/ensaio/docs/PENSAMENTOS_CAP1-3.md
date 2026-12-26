# Pensamentos de reação nos capítulos 1 a 3 e o achado de FAZER (narrador, 19/12)

> **O que é:** duas entregas de texto da leva de antes do capítulo 4 (`ROTEIRO.md`, «Ideias e pendências guardadas»):
> 1. o jogador reage por pensamento em cada cena do Escrivão dos capítulos 1 a 3 (pedido do Pedro, 16/12);
> 2. o achado que ensina FAZER no capítulo 2 (`DESIGN.md` §174.2; `HISTORIA.md` K2).
>
> **Estado (19/12): aceita inteira e entrando no jogo.** Os seis pensamentos já estão no código, como na tabela da seção 2; o relevo de FAZER
> está com o `cenografo`; a `q27`, o `MEAN` e a anotação dela estão sendo ligados pelo coordenador. Os documentos da seção 6 já foram
> atualizados pelo narrador (`HISTORIA.md` E3, K2, F4 e F3; `ROTEIRO_CENAS_4-7.md`; `cap2/textos.md`; `REVISAO_HISTORIA_CAP1-3.md`); `DESIGN.md`
> e `ROTEIRO.md` ficam com o coordenador. As seções abaixo guardam o texto da proposta como foi escrita (por isso falam no futuro).
> **Substitui** a lista do fim de `docs/ROTEIRO_CENAS_4-7.md` (§10): conferi cada cena no código e quatro das seis propostas de lá mudaram
> (seção 3).
> **A legenda do segredo do Fio** (a observação do fim da seção 7): recomendação do narrador, trocar «Dizer é fazer.» por «O fogo escreveu
> alguma coisa.» · «The fire wrote something.» · «El fuego escribió algo.» (não traduz o lema; a mesma forma da legenda das tochas, «As tochas
> escreveram alguma coisa.», e arma a folha p9 que está no nicho: «Não sei o que eu disse.»).

---

## 0. Onde os pensamentos moram hoje

**Não há um arquivo só de texto.** Cada pensamento é um `T('pt', 'en', 'es')` escrito na própria cena, dentro de um
`ctx.say([{ who: 'thought', text: T(...) }], { block })` (nas salas) ou `dialogue.say(...)` (no motor). `src/story/texts.ts` só tem uma página de
exemplo. A única cena com constantes no alto do arquivo é a do giz (`SAY_EU`, `SAY_CASA`, `SAY_GIZ` em `src/scene/rooms/bibGiz.ts`). Por isso a
tabela da seção 2 dá, para cada linha, o arquivo, a função e o ponto exato.

As cenas do Escrivão que existem de verdade nos capítulos 1 a 3 (conferido em `src/scene/rooms` e `src/scene/engine`): oito.

| # | cap. (sala) | cena | arquivo · função |
|---|---|---|---|
| 1 | 1 (1) | O Poço: ele na mureta, três falas, solta o dado | `src/scene/engine/opening.ts` · `updateScribeDrop` |
| 2 | 1 (5) | a janela dos Nichos: passa na galeria do outro lado, vira o capuz | `src/scene/rooms/respiro1.ts` · `buildRespiro1`, `update` |
| 3 | 1 (11) | o escritório da Biblioteca: escreve de costas; a lamparina apaga | `src/scene/rooms/biblioteca.ts` · `buildBiblioteca`, `update` |
| 4 | 1 (15) | a Galeria: escreve debruçado no banco do fundo; some | `src/scene/rooms/respiro3.ts` · `buildRespiro3`, `update` |
| 5 | 2 (9) | o 2º andar da Biblioteca: a cena do giz | `src/scene/rooms/bibGiz.ts` · `cenaDoGiz` |
| 6 | 2 (15) | A Balança que Fala: na borda alta, escreve um título e vai | `src/scene/rooms/c2cestos.ts` · `buildC2Cestos`, `update` |
| 7 | 3 (5) | A Varanda: do outro lado da fenda, riscando | `src/scene/rooms/c3varanda.ts` · `buildC3Varanda`, `update` |
| 8 | 3 (14) | Sempre Embaixo da Luz: a fala em eco, e ele atravessa a ponte lá em cima | `src/scene/rooms/c3sempreembaixo.ts` · `buildC3SempreEmbaixo` |

---

## 1. O arco

Lidas em fila, as reações contam uma relação em três tempos, sem ninguém dizer que é uma relação:

- **estranhamento** (o Poço): alguém fala com ele numa língua que ele não lê. «Era comigo.»
- **reconhecimento** (o resto do capítulo 1): é o mesmo, ele sabe de mim, e não se deixa alcançar. «O de lá de cima.» · «Sabia que eu vinha.» ·
  «Não gosta que cheguem perto.»
- **uma confiança desconfiada** (capítulos 2 e 3): ele chega perto e deixa uma coisa; depois, está sempre adiante; depois, passa e não espera.
  «Desta vez, perto.» · «Deixou para mim.» · «Sempre um passo na frente.» · «Ele de novo.» · «Não esperou.»

E entrega o capítulo 4 no ponto certo: «O que será que ele quer?» (o Arquivo, `ROTEIRO_CENAS_4-7.md` C4.6).

Três pares que o arco arma, de graça:
- «Era comigo.» (cap. 1) → «Deixou para mim.» (cap. 2, já no jogo): do que foi dito a ele ao que foi deixado para ele;
- «Não gosta que cheguem perto.» (cap. 1) → «Desta vez, perto.» (cap. 2, já no jogo): a frase do giz passa a ter de onde vir;
- «Não esperou.» (cap. 3) → ela espera numa porta (cap. 5, s8, «Desta vez não sumiu.»), e o `eu esperar voce` do giz fica cobrado no meio.

**Regras que todas seguem:** uma frase, até seis palavras, uma ideia; constata ou desconfia, nunca explica; nenhuma pergunta nova (o Poço já tem
«…Tem alguém aí?»); nenhuma nomeia mecânica, glifo, giz, risco ou voz; pronome «ele» / «he» / «él» só onde a língua pede (antes da nota é o que
o jogador acredita: desorienta, força 0); nenhuma das formas gastas («Nem…», «Agora X sou eu», «alto demais»…). **Todas são força 0** na escada
E2: só reconhecem a figura de capuz, não juntam o Escrivão com as folhas dela.

---

## 2. As linhas, cena por cena

| # | cena | o pensamento (`T('pt', 'en', 'es')`) | o momento | a condição | força |
|---|---|---|---|---|---|
| 1 | O Poço | **novo:** `T('Era comigo.', 'That was meant for me.', 'Era conmigo.')` | logo depois das três falas dele, antes de o braço sair com o dado | nenhuma (faz parte da abertura; quem pula a abertura pula a fala) | 0 |
| 2 | a janela dos Nichos | **novo:** `T('O de lá de cima.', 'The one from up there.', 'El de allá arriba.')` | ~1,2 s depois de a câmera prender no capuz (ele já está inteiro à vista), antes de o capuz virar | só na 1ª passagem (a que tem a mini cena) | 0 |
| 3 | o escritório da Biblioteca | **novo:** `T('Sabia que eu vinha.', 'He knew I was coming.', 'Él sabía que yo venía.')` | quando a lamparina apaga e ele some (meio segundo depois, com o escuro já assentado) | só quando ele some porque o jogador chegou à grade; **não** quando some porque a cena do giz começou lá em cima (`onShow`) | 0 |
| 4 | a Galeria | **novo:** `T('Não gosta que cheguem perto.', "Doesn't like anyone getting close.", 'No le gusta que se acerquen.')` | quando ele acaba de sumir (o jogador a uns 6 m, ainda andando para o fundo) | nenhuma | 0 |
| 5 | a cena do giz | **fica como está:** «Desta vez, perto.» · «A Casa inteira é uma frase. E eu estou dentro dela.» · «Deixou para mim.» | | | 0 |
| 6 | A Balança que Fala | **novo:** `T('Sempre um passo na frente.', 'Always a step ahead.', 'Siempre un paso por delante.')` | quando ele termina o título, vira e começa a andar para o arco (~6 s depois de o jogador entrar) | só com o jogador na sala; se a legenda da sala ainda estiver na tela, espera ela sair | 0 (a cena continua 1) |
| 7 | A Varanda | **fica como está:** «Ele de novo.» | | | 0 |
| 8 | Sempre Embaixo da Luz | **novo:** `T('Não esperou.', "Didn't wait.", 'No esperó.')` | quando ele some no portal do outro lado da ponte | só se o jogador olhou para a ponte durante a travessia | 0 |

### 2.1 O Poço · «Era comigo.»
- **Onde:** `opening.ts`, `updateScribeDrop`, `case 5`: a quarta linha do mesmo `dialogue.say([...])` das três falas dele, depois de
  `['voce', 'ler']`: `{ who: 'thought', text: T('Era comigo.', 'That was meant for me.', 'Era conmigo.') }`. Fica dentro da cena (a fala para o
  jogo, como as outras da abertura).
- **Por quê:** ele perguntou «…Tem alguém aí?» e a resposta veio numa língua que ele não lê. Ele não entende o que foi dito, só para quem foi. É
  a primeira ligação com quem escreve. A cena fica com três pensamentos (antes, no meio, depois: «Sumiu.»), o teto.
- **Saiu «Não entendi nada.»** (a lista de 16/12 tinha «Não entendi nada. Mas era comigo.»): a tela já mostra que não se entende.
- **[TRAD]** o inglês e o espanhol não usam «falar»: a voz dele é giz, não fala (`LINGUA.md`). Se «Era conmigo.» soar regional, a reserva é
  «Era para mí.».

### 2.2 A janela dos Nichos · «O de lá de cima.»
- **Onde:** `respiro1.ts`, no `update`, dentro do bloco `if (scribeCine >= 0) { ... }`: uma vez, quando `scribeCine` passa de 1,2:
  `ctx.say([{ who: 'thought', text: Tr('O de lá de cima.', 'The one from up there.', 'El de allá arriba.') }], { block: false })` (o arquivo
  importa `T` como `Tr`). Precisa de uma variável local para dizer só uma vez.
- **Por quê:** é o reconhecimento. De longe, pela grade, o jogador novo não tem certeza de que é o mesmo vulto: o pensamento diz o que a imagem
  não diz, e deixa o capuz virando falar sozinho (por isso saiu «Olhou para cá.», que repetia o gesto). Ele não tem nome para o lugar onde
  acordou; usa as palavras dele mesmo («Luz, lá em cima. Alto demais.», a abertura), e os três idiomas ecoam essa frase («up there», «allá
  arriba»).
- **Guarda** «poço» para o capítulo 4 («A mesma mão que soltou o dado, lá no poço.»), que assim não chega repetida.

### 2.3 O escritório da Biblioteca · «Sabia que eu vinha.»
- **Onde:** `biblioteca.ts`, no `update`, no bloco «o Escrivão no escritório», dentro do `if (lp.x > OX0 - 0.6 && ...)` que apaga a lamparina
  (ao lado de `ctx.sfx('burnout')`): `ctx.say([{ who: 'thought', text: Tr('Sabia que eu vinha.', 'He knew I was coming.', 'Él sabía que yo venía.') }], { block: false })`,
  de preferência meio segundo depois. **Não** pôr no `onShow` da cena do giz (lá ele some sem o jogador ver).
- **Por quê:** ele está de costas, atrás da grade, e some no instante em que o jogador chega. O que o jogador constata é o estranho da cena:
  de costas, e soube. Saiu «De costas, escrevendo.» (descrevia a tela; e pedia um gatilho novo, antes de a lamparina apagar).
- **Não aponta a página da mesa** (a pista da constelação da Biblioteca): fala dele, não do que está em cima da mesa.
- **Relida:** prepara «Já está escrito.» (cap. 5). Com a p14, achada ali mesmo («Acho que escreve sobre mim.»), o jogador e ela passam a ter a
  mesma impressão do de capuz: é o engano previsto em E1 (um Escrivão só, antigo). Força 0.
- **[TRAD]** em espanhol o «Él» é obrigatório («Sabía que…» sozinho se lê «eu sabia»: o mesmo caso de «Él no estaba ahí.», `DESIGN.md` §220).

### 2.4 A Galeria · «Não gosta que cheguem perto.»
- **Onde:** `respiro3.ts`, no `update`, no bloco do Escrivão, dentro do `if (scribeK > 1.5) { scribeGone = true; ... }` (ao lado de
  `chalkMark.visible = true`): `ctx.say([{ who: 'thought', text: T('Não gosta que cheguem perto.', "Doesn't like anyone getting close.", 'No le gusta que se acerquen.') }], { block: false })`.
- **Por quê:** o jogador andou a galeria inteira com ele à vista, e a seis metros ele se endireita e some. É o padrão percebido, com o humor
  seco dele. Fala **dele**, não do banco.
- **Saiu «Estava sentado bem aqui.»** por dois motivos: no jogo ele não está sentado (escreve de pé, debruçado no banco, `DESIGN.md` §114); e um
  pensamento disparado junto do banco leva o olho para o banco, onde fica o 5º risco fresco, a única força 2 acumulada antes da nota (E2, «A
  soma»). Agora o pensamento vem de longe, e o risco continua sendo achado de quem for olhar.

### 2.5 A cena do giz · nada a acrescentar
Já tem três reações, o teto, e são o modelo da regra. Com as linhas novas do capítulo 1, as duas dele ganham peso sem mudar uma letra:
«Desta vez, perto.» responde à Galeria; «Deixou para mim.» responde ao Poço.

### 2.6 A Balança que Fala · «Sempre um passo na frente.»
- **Onde:** `c2cestos.ts`, no `update`, no bloco «o Escrivão», na passagem de `'vira'` para `'anda'` (`if (k >= 1) escFase = 'anda'`), só se
  `here`: `ctx.say([{ who: 'thought', text: T('Sempre um passo na frente.', 'Always a step ahead.', 'Siempre un paso por delante.') }], { block: false })`.
  Não dispara quando a sala é restaurada já com ele ido (`scribeGone()` direto).
- **Por quê:** é a desconfiança dentro da confiança. Ele deixou o giz; agora o jogador repara que, aonde chega, ele já esteve e já escreveu.
  Não diz **o que** ele escreve nem que é um título. Prepara «Já está escrito.» (cap. 5).
- **Não toca no puzzle:** sai uns seis segundos depois da entrada, do alto da galeria, antes de qualquer gesto; não fala de cesto, corda, altura
  nem conta. Reverte o «Sem pensamento no Escrivão» de `docs/cap2/textos.md` (s15, 30/11), pela regra de 16/12.
- **A força da cena continua 1** (a legenda «Iguais por fora.»): o pensamento fala do caminho, a legenda fala dos cestos; antes da nota, as duas
  não se somam. Relido depois da nota, é o tema do capítulo 5 (ela veio antes).

### 2.7 A Varanda · nada a acrescentar
«Ele de novo.» é a reação. Um segundo pensamento cairia em cima dos riscos de cinco (E2).

### 2.8 Sempre Embaixo da Luz · «Não esperou.»
- **Onde:** `c3sempreembaixo.ts`, no `upd.push(...)` da cena, no `if (x < ESC.xOut) { fase = 'foi'; ... }` (onde está o comentário do «Nem
  parou.»): `ctx.say([{ who: 'thought', text: T('Não esperou.', "Didn't wait.", 'No esperó.') }], { block: false })`, só se `here` e só se o
  jogador olhou para cima com ele visível durante a travessia (uma variável nova, marcada na fase `'atravessa'` quando `ctx.aim().d.y > 0.4` e
  `a > 0.5`). Sem ter olhado, a sala fica calada.
- **Por quê:** ele perguntou lá de cima, olhou para baixo um instante e seguiu. A reação é de quem já espera alguma coisa dele: no capítulo 2
  ele escreveu `eu esperar voce`, e ESPERAR se lê desde a s16 de lá. O pensamento cobra a promessa sem citar glifo nenhum.
- **Por que volta um pensamento aqui:** a revisão de 15/12 tirou «Nem parou.» (o tique «Nem…» e um capítulo falante demais, P4). A regra de 16/12
  veio depois e pede reação nas cenas de personagem. «Não esperou.» não tem o tique e não descreve a tela (parar ele não parou, isso se vê;
  esperar é o que o jogador queria dele).
- **Saiu «Ouvi antes de ver.»** (a lista de 16/12): falava do som, e a folha p33 está no banco a poucos passos («Uma voz repetiu uma coisa que
  eu disse.»). Um pensamento sobre ouvir, colado nela, empurraria a p33 de 1 para 2 (a voz dele e a voz que ela ouviu). «Não esperou.» não
  fala de som.

---

## 3. O que mudou da lista de 16/12 (`ROTEIRO_CENAS_4-7.md` §10)

| cena | lá | aqui | por quê |
|---|---|---|---|
| O Poço | «Não entendi nada. Mas era comigo.» | «Era comigo.» | a primeira metade repetia a tela |
| Nichos | «Olhou para cá.» | «O de lá de cima.» | o capuz virando já se vê; faltava o reconhecimento |
| escritório | «De costas, escrevendo.» | «Sabia que eu vinha.» | descrevia a tela; a nova é a desconfiança, e entra sem gatilho novo |
| Galeria | «Estava sentado bem aqui.» | «Não gosta que cheguem perto.» | ele não senta; e a antiga levava o olho ao banco do 5º risco |
| a cena do giz | nada | nada | |
| s15 do cap. 2 | «Sempre um passo na frente.» | igual | |
| Varanda | nada | nada | |
| s14 do cap. 3 | «Ouvi antes de ver.» | «Não esperou.» | a antiga encostava na p33 (2.8) |

---

## 4. O achado de FAZER no capítulo 2

### 4.1 A decisão
**Um relevo com figura, da série dos relevos do capítulo 2, no alto do elevador da s9 («A Volta à Biblioteca»), com os rótulos
`dizer` · `igual` · `fazer`. Reforço: uma pergunta do dado depois da s13. Nenhuma folha nova.**

Em 07/12 eu tinha sugerido o lema numa folha dela. Reli e mudei de ideia:
1. **folha é canal fraco.** As folhas não têm desenho (só texto, 13 linhas de 16), ela chuta e erra, e o caderno nunca corrige: uma folha não
   ensina palavra sozinha, quem ensina é a parede ao lado (a p3 e a p24 funcionam assim). O achado de K2 pede canal forte;
2. **o orçamento de folhas do capítulo 2 está cheio:** nove, oito no jogo e a p22 (a da chave) reservada para o Museu;
3. **as outras palavras de história do capítulo já são ensinadas por relevos da mesma família** (E na s4 e na s5, CRIME na s10, PENA na s11,
   JULGAR na s13 e na s18; `src/scene/achados.ts`). O jogador já sabe ler um relevo desses; FAZER entra na série.

### 4.2 Onde
**s9, `rooms/c2elevador.ts`: o ALTO do poço do elevador (a galeria de cima, +7,3 no mundo), na parede leste, bem em frente à porta da gaiola**
(local: x = `X1`, z ≈ −12, o meio a ~1,55 m do piso de cima; ~1,3 m de largura, porque a faixa ali tem 1,6 m). É a primeira coisa que ele vê
quando a gaiola chega e a grade abre: de frente, parado, a um passo. Dali são três metros até a porta do 2º andar da Biblioteca.

Por que ali:
- **é passagem, não puzzle.** Desde o §179 a s9 se atravessa pela manivela; o relevo fica na galeria de cima, longe do cesto, das cordas e da
  roda (o caminho sem a manivela, que é o segredo da sala, fica intocado);
- **é depois da s6.** Antes da s6 o lema mexeria nela: quem tivesse acabado de ler que DIZER é igual a FAZER teria um motivo para copiar o FAZER
  a giz da entrada em vez do DIZER da porta, e a Casa recusaria. A armadilha de hoje foi conferida como justa sem esse empurrão (§174.2);
- **é a dobradiça do capítulo.** A porta ao lado dá na cena do giz. Ele lê «dizer é igual a fazer», atravessa a porta e vê o Escrivão **dizer** a
  giz (frio, não acende) e a Casa **fazer** (o friso acende, com o FAZER da s6 entre os títulos); duas salas depois, na Lacuna, é ele quem escreve,
  acende, e a Casa ergue a pedra. A segunda metade do capítulo inteira é a demonstração do relevo;
- **não é o Mirante** (s11): lá já moram o mural da PENA, a p24 e a constelação C8, que pede copiar um glifo numa lousa; um glifo novo ao lado
  dela confundiria o segredo. **Não é o Arquivo Alto** (s10): outra tábua «X IGUAL Y» numa sala que julga frases com IGUAL viraria peça do puzzle.

### 4.3 O quê: a figura e as palavras
**Glifos (ids do léxico, todos já existem):** `dizer` · `igual` · `fazer`. Rótulos talhados embaixo de cada parte da figura, **sem marca e sem
moldura**, como no mural da PENA (`pena` · `igual` · `crime`): IGUAL embaixo do meio (o `words: ['igual']` do `achadoRelief`), DIZER embaixo do
vulto da esquerda, FAZER embaixo do da direita (dois `kit.inscribe`, como em `c2mirante.ts`). Lido da esquerda para a direita, é o lema.
Uma palavra desconhecida só (FAZER). Nada em português na parede.

**A figura** (para o `cenografo`; um tipo novo `'fazer'` em `achados.ts`, no traço dos outros): **um braseiro aceso no meio e um vulto de cada
lado, virados para ele.** É o relevo do pátio dos Nichos («CONTÁVEIS ACENDER BRASEIRO»: gente em volta de um braseiro, o braço estendido para o
fogo, `respiro1.ts`) com um dos lados trocado:
- **o da esquerda fala:** os três traços saindo da boca, o mesmo desenho da estela dos Banhos Secos («CONTÁVEIS DIZER CONFIRMADO») e da tábua do
  CRIME; os braços caídos junto do corpo. Os traços apontam para o fogo;
- **o da direita faz:** a boca fechada, o braço estendido para o fogo, igual às figuras dos Nichos;
- **um fogo só**, no meio, para os dois. Os mesmos vultos de traço (cabeça quadrada, corpo de linha) dos dois relevos que ele já viu, para o
  reconhecimento ser imediato.

Regras de sempre dos relevos: cal fosca, nada dourado, nada que acenda; longe de braseiro de verdade, placa e soquete; a luz é a da sala.

### 4.4 Por que o jogador deduz FAZER dali
1. Ele conhece duas das três palavras por canal forte: **DIZER** (a estela dos Banhos Secos, com este mesmo vulto que fala; e a porta da s6, que
   ele copiou com fogo) e **IGUAL** (a palavra mais vista do jogo).
2. Ele conhece os **dois desenhos**: o que fala (Banhos Secos) e o que estende o braço para o fogo (Nichos). O relevo só os põe lado a lado,
   diante do mesmo fogo: pela boca ou pela mão, o braseiro está aceso do mesmo jeito.
3. Sobra uma palavra, embaixo do vulto que usa a mão. Não é ACENDER (o triângulo, que ele lê desde a primeira sala, e que não está ali). É o
   que a mão faz e que dá no mesmo que dizer: **fazer**.
4. E o glifo ajuda: FAZER é o DIZER com um traço mudado de lugar (0–4 no lugar de 4–5). Lado a lado, pela primeira vez, as duas palavras se
   mostram parentes. Quem lembrar da s6 (DIZER enorme na porta, FAZER pequeno a giz na entrada) fecha a conta sozinho.
5. **O que ele vê acontecer junto da palavra:** antes, a mão dele na manivela e a gaiola subindo; logo depois, o Escrivão escrevendo e a Casa
   acendendo; na Lacuna, o giz dele, o fogo, e a pedra que a Casa ergue. Nenhuma fala explica; a ordem das salas explica.

### 4.5 O reforço: a pergunta do dado (`src/story/quiz.ts`)
A pergunta é o único lugar em que alguém diz se ele acertou, e conta como canal forte. Proposta:

```ts
// FAZER, no corredor depois da Lousa de Giz: o achado é o relevo do alto do elevador (s9); até aqui ele já viu a Casa fazer o que o giz diz
// (a Lacuna). «dizer» é o glifo vizinho (um traço de diferença) e a outra metade do lema; «acender» é o que os dois vultos do relevo fazem;
// «escrever» é o outro verbo da mão (o giz)
{ id: 'q27', word: 'fazer', right: 'fazer', wrong: ['dizer', 'acender', 'escrever'], when: { room: 'A Lousa de Giz', at: 'after' } },
```
e, no `MEAN`: `fazer: T('fazer', 'do', 'hacer')`, `escrever: T('escrever', 'write', 'escribir')` (`dizer` e `acender` já existem).
- **O id:** a q18 está reservada (cap. 3) e as q19 a q26 são dos capítulos 4 a 6 (`ROTEIRO_CENAS_4-7.md` §5); `q27` é o primeiro livre. A
  posição na lista é junto das do capítulo 2.
- **O lugar:** o corredor depois da s13 está vago (as outras do capítulo: depois da s10, s12, s14 e s16). Depois da s9 não: cairia em cima da
  cena do giz.
- **Em inglês «do»**, não «make»: é o sentido do lema («Saying is doing.», a legenda do segredo do Fio).

### 4.6 Opcional: a anotação dela no dicionário (`HER_NOTES`, `src/story/herpages.ts`)
```ts
fazer: { text: T('dizer com a mão?', 'say it by hand?', '¿decir a mano?') },
```
16 / 15 / 14 letras (o limite é 18). Meio errada, como as outras («o que pesa?», «o dado vai embora?»): ela leu o glifo como um DIZER diferente,
e sem saber disse o lema. Combina com a p37 do capítulo 4 («Os outros dois, acho que são a mesma coisa.»). Aparece desde que o glifo é visto (a
plaquinha do balcão do Fio, cap. 1): não dá a solução do segredo de lá, só o palpite dela. Força 0 (não fala do Escrivão). É detalhe; pode
ficar de fora sem prejuízo do achado.

### 4.7 O que não muda
- **Nenhum puzzle:** a s6 fica como está (porta DIZER, título FAZER a giz); a s9 não ganha regra, peça nem luz de puzzle.
- **O léxico:** `fazer` já está no capítulo 2 em `tools/lexicon.mjs`. Com o achado na s9, **fica no 2** (o roteiro de 16/12 previa passar para
  o 4).
- **O capítulo 4:** o lema no muro da praça e a folha p37 continuam, agora como **eco** e não como ensino: quem chega à cidade já lê FAZER, vê
  os ecos fazendo o dia inteiro, e lê o palpite dela na p37 sabendo que ela errou pela metade. O texto da p37 não muda.
- **Os autos:** FAZER continua o título da s6. Com o relevo, o par «a porta pede DIZER, os autos registram FAZER» passa a ser legível por quem
  voltar à s6, e no mapa do caderno, bem antes do capítulo 5.

### 4.8 Conferido
- `node tools/verify_vocabulario.mjs`: OK (capítulo 1; nada da proposta toca nele).
- `node tools/verify_c2_vocabulario.mjs`: OK como está hoje. Numa **cópia fora do projeto** (o verificador não foi editado) acrescentei o relevo
  na s9 (`figura: fazer, dizer` + `rotulo: dizer, igual, fazer`), a pergunta depois da s13 e a linha do achado: continua OK, com «achado de
  FAZER: s9 (figura)». Antes da s9 o jogador já viu DIZER duas vezes por canal forte (a estela dos Banhos Secos e a porta da s6) e IGUAL
  dezenove vezes; FAZER, nenhuma na conta do verificador (o segredo do Fio e o título a giz da s6 não entram nela).
- Frase de três símbolos, uma desconhecida, sem marca por ser rótulo de figura (o mesmo caso do mural da PENA). Sujeito, verbo e ordem: não é
  ordem nem fala, é rótulo.

---

## 5. O que precisa de código para entrar

**Os pensamentos (seis linhas; nenhuma mexe em tempo de cena, puzzle ou gráfico):**
1. `engine/opening.ts`, `updateScribeDrop`, `case 5`: uma quarta linha no vetor do `dialogue.say` (2.1).
2. `rooms/respiro1.ts`: uma variável local e um `ctx.say(..., { block: false })` quando `scribeCine > 1.2` (2.2).
3. `rooms/biblioteca.ts`: um `ctx.say(..., { block: false })` no ramo que apaga a lamparina pela chegada do jogador (2.3).
4. `rooms/respiro3.ts`: um `ctx.say(..., { block: false })` onde `scribeGone` vira `true` (2.4).
5. `rooms/c2cestos.ts`: um `ctx.say(..., { block: false })` na passagem `'vira'` → `'anda'`, com `here` (2.6).
6. `rooms/c3sempreembaixo.ts`: uma variável «viu a travessia» e um `ctx.say(..., { block: false })` em `fase = 'foi'` (2.8).

Para conferir ao implementar (`DESIGN.md` §30, nada se sobrepõe):
- a 6ª linha da lista (s15) sai uns 6 s depois da legenda da sala: se as duas puderem ficar juntas na tela, atrasar o pensamento;
- na s14, o pensamento só sai depois de o balão da fala em eco ter sumido (ele sai uns 20 s depois, no fim da travessia: deve bastar);
- as cenas 2, 3 e 4 valem uma vez por sessão (as variáveis delas são locais, como o «Ele de novo.» da Varanda). Se um dia houver um marco salvo
  por cena, passam a valer uma vez por jogo;
- `node tools/verify_i18n.mjs` e `npx tsc --noEmit -p .` depois de entrar.

**FAZER:**
1. `src/scene/achados.ts`: o tipo `'fazer'` em `AchadoKind` e o desenho (4.3). **[cenógrafo]**
2. `rooms/c2elevador.ts`: a chamada do `achadoRelief` na parede leste do alto, com `words: ['igual']`, e os dois rótulos `dizer` e `fazer`
   (o molde é o bloco «O MURAL» de `c2mirante.ts`); a caixa e o retângulo de colisão que o relevo devolve; conferir a luz (os dois lampiões da
   porta) e `verify_colisao` da sala. **[cenógrafo]**
3. Uma olhada do **[enigmista]**: o relevo não pode ler como pista do caminho sem a manivela (não tem balança, pedra, corda nem cesto; o IGUAL
   dele não tem moldura e não acende, ao contrário dos da gaiola e da roda), e `verify_c2_elevador` tem de continuar igual.
4. `src/story/quiz.ts`: a pergunta `q27` e as duas entradas do `MEAN` (4.5).
5. `src/story/herpages.ts`: a anotação em `HER_NOTES`, se for entrar (4.6).
6. `tools/verify_c2_vocabulario.mjs`: na s9, `...m('figura', 'fazer', 'dizer'), ...m('rotulo', 'dizer', 'igual', 'fazer')`; na s13 ou na s14
   (o arquivo usa as duas convenções para a pergunta do corredor), `...m('pergunta', 'fazer')`; em `HIST`,
   `['fazer', 's9', 'a pergunta depois da s13 e os autos']`.
7. `public/sw.js`: subir o cache quando entrar.

---

## 6. O que muda nos outros documentos quando isto entrar

- **`HISTORIA.md` E3** (a regra pede a tabela antes do jogo; tudo força 0, nenhuma coluna de força muda):
  - 1 (1), O Poço: acrescentar «Pensamento: «Era comigo.» (depois das falas; força 0)».
  - 1 (5), Nichos: «Pensamento: «O de lá de cima.» (só o reconhece; força 0)».
  - 1 (11), escritório: «Pensamento, quando a lamparina apaga: «Sabia que eu vinha.» (força 0; desorienta junto com a p14)».
  - 1 (15), Galeria: «Pensamento, quando ele some: «Não gosta que cheguem perto.» (fala dele, não do banco nem do risco; força 0)».
  - 2 (15): «Pensamento, quando ele vai: «Sempre um passo na frente.» (força 0, não sobe a cena)».
  - 3 (14), o poço de eco: trocar «a sala fica sem pensamento» por «Pensamento, quando ele some no portal: «Não esperou.» (força 0; não fala
    da voz, para não encostar na p33)».
- **`HISTORIA.md` K2**, a linha de FAZER: o achado passa a ser «o relevo `dizer` · `igual` · `fazer` no alto do elevador (cap. 2, s9), com a
  pergunta depois da s13; o muro da praça e a p37 (cap. 4) são o eco»; léxico «2 (fica)». E em F4 (s10, a cidade): «os achados de ELE e de
  FAZER» vira «o achado de ELE e o lema na praça».
- **`docs/ROTEIRO_CENAS_4-7.md`:** §10 aponta para este documento; em C4.5, o lema da praça deixa de ser o achado («Léxico 2 → 4» sai); em §9,
  «FAZER 2 → 4 (a cidade)» sai; em §5, a nota de que a `q27` é do capítulo 2.
- **`docs/cap2/textos.md`:** §4 ganha a linha de FAZER na tabela dos achados; a seção da s15 troca «Sem pensamento no Escrivão» pela linha
  nova; a seção da s6 troca «FAZER perdeu o achado» por «o achado é o relevo da s9».
- **`DESIGN.md`** §174.2 (a pendência fecha) e uma seção nova; **`ROTEIRO.md`**, os dois itens de «Ideias e pendências guardadas».
- **`docs/REVISAO_HISTORIA_CAP1-3.md`** P4: nota de que a s14 voltou a ter um pensamento, e por quê.

---

## 7. Para o Pedro (o que muda a história ou o rumo)

1. **A s14 do capítulo 3 volta a ter um pensamento.** Em 15/12 saiu «Nem parou.» e a sala ficou calada de propósito; a regra de 16/12 pede
   reação nas cenas do Escrivão. Proponho «Não esperou.» (2.8). Se o Pedro preferir a sala calada, o arco fecha em «Ele de novo.» e nada mais
   muda.
2. **O achado de FAZER passa do capítulo 4 (como estava no roteiro de 16/12) para o capítulo 2**, e o da praça vira eco (4.7). É o que o pedido
   de 19/12 diz; registro porque muda uma linha do roteiro dos capítulos 4 a 7.

Detalhe, só para ele saber (segue a recomendação, pela regra das decisões de detalhe): quatro das seis linhas da lista de 16/12 foram trocadas
(seção 3); o relevo fica no alto do elevador e não no Mirante; a anotação dela em FAZER é opcional.

**Uma observação fora do pedido:** a legenda do segredo do Fio (cap. 1, `rooms/fio.ts`) diz «Dizer é fazer.» em português, na tela. É o único
lugar do jogo em que o lema aparece traduzido. Com o relevo da s9 ensinando o mesmo sem tradução, vale decidir se a legenda fica.
