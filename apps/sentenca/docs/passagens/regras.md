# As passagens que esperam · as regras (proposta do `enigmista`, para o Pedro aprovar)

> **Nada daqui está no jogo.** As regras, as soluções e a prova (`node tools/verify_passagens.mjs`, que termina em OK). A cara da promessa, a
> parede que abre e o lugar exato na planta são do `cenógrafo` (`arte.md`); as palavras, os desenhos das câmaras e as folhas são do `narrador`
> (`textos.md`). Onde depende de outro: **[cenógrafo]**, **[narrador]**, **[motor]**, **[cap. 3]**. As decisões do Pedro estão no fim.
>
> Regras seguidas: nenhuma promessa dentro de um puzzle nem no que um puzzle precisa ver, alcançar ou acertar; nenhuma no caminho obrigatório;
> o erro nunca trava nem pune forte (são opcionais); uma solução só, por dedução; nenhuma resposta é marca nem verbo de final (a lacuna nunca
> cai no lugar da marca, de acordo com o `textos.md` §3.0); nenhuma pista sobre quem é o Escrivão (força 0 em tudo); as contas fixas não mudam.

---

## 0. As quatro, de relance

| | nome | onde fica a promessa (cap. 1) | tipo | abre quando | guarda | nível |
|---|---|---|---|---|---|---|
| **P1** | A Laje Pesada | Biblioteca, Átrio, parede esquerda entre a entrada e a passagem da Ala das Pedras | placa que só o Peso afunda | o altar do Tribunal (marco `peso`); na prática, ao voltar à Biblioteca (cap. 2, s9) | câmara de **EU** | 1 |
| **P2** | O Mural sem Nome | Biblioteca, Ala das Pedras, um 5º mural na fileira dos murais com figura | lacuna a giz: o nome da figura | cap. 2, s9 (o giz) | câmara de **VER** | 2 |
| **P3** | O Funil Parado | um corredor do cap. 1 junto da Biblioteca por onde a 2ª metade do cap. 2 passe (ver §5) | duas lacunas a giz numa ORDEM, «▢ ▢ PEQUENO CONFIRMADO», + Fogo + Peso | cap. 2, s14 (COLOCAR) | câmara de **CONTAR** | 4 |
| **P4** | A Porta dos Seis | A Escadaria, patamar alto: a portinha de seis pontos de bronze que já existe | duas lacunas a giz: um número que a língua dos caps. 1 e 2 não escreve | cap. 3, s10 (o Contador e a base 6) | câmara de **ALGUÉM** e uma folha dela (da cota do cap. 3) | 3 |

O ritmo: **três no capítulo 2** (duas na volta à Biblioteca, uma na 2ª metade) e **uma no capítulo 3**. Os tipos não se repetem. A P1 é a
ferramenta nova sozinha. A P2 é a ferramenta nova com uma palavra que já se sabe. A P3 é uma palavra que se aprende depois e pede as três
ferramentas juntas. A P4 é um número que só o capítulo 3 ensina. Cada uma ensina algo diferente sobre as promessas: que a Casa guarda coisas
para depois, que a ferramenta que falta aparece desenhada, que às vezes falta saber e não ter, e que às vezes o que falta é a própria língua.

---

## 1. P1 · A Laje Pesada · placa · nível 1

**A promessa (cap. 1).** No Átrio, numa parede sem estante nem mesa, um trecho com a cara das promessas (`arte.md` §2) e, no chão à frente dele,
uma **placa**: a mesma laje com a borda de bronze da placa da porta do Tribunal e da s1. No capítulo 1 nada a afunda. O jogador pisa e nada
acontece. O dado de Fogo bate seco nela, **sem legenda** ([DECIDIR 3]).

**Abre quando.** Com o **Peso**, que chega no altar do Tribunal (`DESIGN.md` §77). O jogador acaba de ver ali uma placa igual abrir a porta, e
é aí que a promessa ganha sentido. O caminho o traz de volta na **s9** (a volta à Biblioteca: ele chega pelo térreo antes de subir no elevador).

**A regra.** A placa do capítulo 2 (`docs/cap2/puzzles.md` §1.2): afunda com pedra ou com o dado de Peso parado nela, e sobe quando eles saem.
Gente não afunda placa. Não há pedra solta na Biblioteca. Enquanto o dado está nela, a laje da parede fica embaixo. Por dentro da câmara, uma
argola (E/AGIR) baixa a laje de novo, para ninguém ficar preso se recolher o dado lá dentro.

**Solução.** 1) Face 2 (Peso). 2) Posicionar o dado na placa: a laje desce. 3) Entrar.

**Por que é única** (verificador): das tentativas possíveis (o jogador em cima, o dado de Fogo, o dado de Peso), só o dado de Peso abre. No
capítulo 1, nenhuma.

**Como se deduz.** Não há o que deduzir: é a s1 de novo, e o jogador já aprendeu ali o que uma placa quer. O que a P1 ensina é a própria
promessa: a parede com aquela cara guarda alguma coisa, e voltar com o que é novo a abre.

**Custo de chutar.** Nada a chutar. Com o Peso, um gesto; sem ele, nenhum gesto abre. **O erro:** não há.

**Guarda.** A câmara de **EU** (`textos.md` §1.1, de acordo com o narrador). EU aberta antes da cena do giz faz o jogador chegar lá em cima
sabendo quem diz `eu escrever sentenca`. Até ali, EU só aparece em fala (canal fraco), e a câmara é o 1º ensino forte. A cena do giz continua
sendo o ensino do caminho (por demonstração, `verify_c2_vocabulario`). Folha a mais, se o Pedro quiser: a **p28** do narrador ([DECIDIR 2]).

---

## 2. P2 · O Mural sem Nome · lacuna a giz · nível 2

**A promessa (cap. 1).** Na Ala das Pedras há uma fileira de murais com figura: ESCREVER, LER, ESCRIVÃO e SENTENÇA, cada um com o desenho em
cima e a palavra talhada embaixo. A fileira ganha um **5º mural igual** com a cara das promessas. A figura é um **toco de giz deitado, sozinho**:
sem mão, sem risco, sem parede. Embaixo, no lugar da palavra, está **a lacuna** (a pedra polida emoldurada). **[cenógrafo]** redistribui a
fileira (a tocha da ala continua a 1,6 m ou mais das escritas).

**Abre quando.** Com o **giz**, que chega na s9, no 2º andar da Biblioteca (`DESIGN.md` §84). A volta natural pelo térreo depois da cena do
giz é um pedido à planta (§5).

**A regra.** A fileira ensina sozinha: cada figura vem com o seu nome. O nome de um objeto é o rótulo talhado nele, e o giz tem o rótulo dele
no Museu dos Nomes (cap. 1). Escrever na lacuna o nome da coisa desenhada abre: a laje do mural corre. Um glifo errado **desbota** em ~2 s (giz
é boato) e a lacuna fica limpa.

**Solução.** 1) Pegar o giz (s9). 2) Escrever **GIZ** na lacuna. 3) Entrar.

**Por que é única.** Entre os 56 glifos de um símbolo que o jogador já viu na s9, só GIZ é o rótulo do objeto desenhado (o Museu dá um rótulo
por coisa). As armadilhas fecham:
- **ESCREVER** é o que o giz FAZ, e o mural vizinho já é o dele. GIZ e ESCREVER têm o mesmo risco (6-2): só a moldura os separa, e a moldura é
  a de coisa. Quem lê pelo desenho do glifo e esquece a moldura erra, e o erro ensina a família.
- **PEDRA** (o giz é pedra-sabão, e PEDRA se aprende na s5): no Museu o rótulo do giz é GIZ.
- **DADO**: é a outra coisa que ele carrega, e tem o seu próprio rótulo no Museu.
- **ESCRIVÃO**: não cabe numa lacuna (são dois símbolos), e o mural dele está ao lado.

**Como se deduz.** No capítulo 1 o jogador **já sabe a resposta**: o Museu rotula o giz, e o escritório mostra um toco de giz em cima da mesa,
atrás da grade. Falta a ferramenta. É a porta de Metroidvania com o desenho do poder que falta, sem nenhuma palavra que explique.

**Custo de chutar.** Ao acaso, ~29 tentativas (~4 min). Tentando só as coisas (com moldura), 15 opções, ~8 tentativas. Quem lê a figura acerta
na 1ª. **O erro:** desbota. **[motor]**, opcional: o glifo errado acende de leve no lugar onde ele "mora" (ESCREVER no mural vizinho, PEDRA nas
pedras), para o erro mostrar por que errou.

**Guarda.** A câmara de **VER** (`textos.md` §1.2, de acordo). Ela chega antes da primeira mentira do dado (cap. 3, s12: `eu ver voce acender
conf`) e é o 1º ensino forte de VER. O achado do caminho continua faltando, e isso não é desta passagem (ver §7, pendências). Folha a mais, se o
Pedro quiser: a **p29** do narrador, que fala justamente de uma palavra que faltava na pedra ([DECIDIR 2]).

---

## 3. P3 · O Funil Parado · lacunas a giz + Fogo + Peso · nível 4

**A promessa (cap. 1).** Uma balancinha de pratos (a balança do cap. 2: IGUAL assenta no meio) **travada por pinos** de ferro à vista.
- **Prato da ESQUERDA:** três pedras **presas por grampos** (a Casa não as ergue): um GRANDE com **TRÊS** talhado, um PEQUENO com **CINCO** e um
  PEQUENO com **QUATRO**. São nomes, não pesos.
- **Prato da DIREITA:** vazio. Em cima dele, um **funil** com **quatro pedras PEQUENAS sem número**, à vista.
- **Na parede:** «**▢ ▢ PEQUENO CONFIRMADO**», com um soquete. No cap. 1 o soquete aceita o Fogo e a frase não acende ("a frase vazia não diz
  nada"), sem punição.

**Abre quando.** Na **s14** (O Móbile), que mostra o funil e **COLOCAR** por demonstração («COLOCAR UM PEQUENO CONFIRMADO»: cai um pequeno) e
ensina que o número ANTES da coisa é quantidade. Antes disso o jogador já tem as três ferramentas, desde a s9, mas não tem o verbo: COLOCAR
nunca foi avistado antes da s14, então nem copiando dá para escrevê-lo. É a passagem que ensina que às vezes falta saber, e não ter.

**A regra.**
1. Com as duas casas escritas, o Fogo acende a frase e a Casa **cumpre a ordem** (o funil da s14): caem N pequenos no prato da direita. Se o
   verbo não for uma ordem que a Casa cumpra ali, ou N não couber no funil, a frase não age e o giz desbota.
2. O travessão só é julgado com o **dado de Peso parado num prato** (a regra do julgamento do cap. 2, s7). IGUAL: os pinos saem, o fiel assenta,
   a parede corre. Senão, o travessão pende (MAIS no prato que desce), escuro de 2,5 s (§49), e a Casa repõe (as pedras sobem ao funil, o giz das
   casas some).
3. Um dado só: não dá para acender a frase com o dado parado no prato. A ordem dos gestos sai da própria regra.

**Solução.** 1) Com o giz: **COLOCAR** e **DOIS** nas casas. 2) Acender a frase com o Fogo: caem dois pequenos à direita. 3) Face 2 e o dado
de Peso no prato da **direita**: 2 + 2 = 4 = a esquerda (GRANDE 2 + PEQUENO 1 + PEQUENO 1). IGUAL, a parede corre.

**Por que é única** (verificador: uma entre 6728 combinações de dois glifos e um lado). Com o dado na esquerda nada iguala (6 contra no máximo
4). Com o dado na direita, só DOIS. As armadilhas:

| o que se escreve | de onde vem o erro | o que acontece |
|---|---|---|
| COLOCAR UM | copiar a demonstração da s14 | pende para a esquerda |
| COLOCAR TRÊS | contar as pedras da esquerda e não ver o tamanho | pende para a direita |
| COLOCAR QUATRO | esquecer que o dado pesa um GRANDE (s2) | pende para a direita |
| COLOCAR TODOS | "tudo o que o funil tem" | pende para a direita |
| dado na esquerda | não ver que a esquerda já é a mais pesada | pende para a esquerda |
| ler os NOMES como peso | TRÊS + CINCO + QUATRO = 12 | nenhuma resposta: não cabe numa casa nem no funil |
| PEGAR DOIS | a ordem da s12 | as pedras estão presas: a frase não age, o giz desbota |
| ACENDER DOIS | o hábito do cap. 1 | não há braseiro ali: a frase não age |

Nenhum atalho por coincidência: nenhuma pedra se chama DOIS, e são três pedras, não duas.

**Como se deduz.** O funil e a frase são os da s14, e COLOCAR é o verbo do funil. O dado pesa como um GRANDE (s2), e um GRANDE pesa dois
pequenos (a Balança do cap. 1 e a s2). Os números talhados são nomes (s12). O dado é o "enviar" (s7). A esquerda pesa 4. Na esquerda o dado não
iguala nunca, então ele vai para a direita, onde caem as pedras: 2 + N = 4, e N = DOIS.

**Custo de chutar.** Antes da s14 é impossível. Na s14, às cegas, são 6728 combinações. Quem sabe só o verbo tem 12 (~6,5 tentativas de ~30 s,
~3 min) se a Casa só apagasse a luz. Com o lado à vista, quem não faz a conta e só sobe ou desce o número acha em 2 a 3 julgamentos (~90 s).
Deixei barato de propósito: a passagem é opcional, o erro ensina a conta e segue a decisão do cap. 2 sobre mostrar o lado (`docs/cap2`,
[DECIDIR 3] de lá). O lado à vista não vira oráculo do VERBO: sem COLOCAR, o travessão nem chega a ser julgado. Se o Pedro escolher "só o
escuro" no cap. 2, a P3 segue a mesma escolha ([DECIDIR 5]).

**Guarda.** A câmara de **CONTAR** (`textos.md` §1.3, de acordo). Ela paga dois títulos que ficam avistados sem se ler (A Lousa no cap. 1, a s7
no cap. 2) e chega antes do Contador (cap. 3, s10). Folha a mais, se o Pedro quiser: a **p30** do narrador ("Li esta frase no primeiro dia e não
entendi nada. Hoje entendi.") é exatamente esta passagem ([DECIDIR 2]).

---

## 4. P4 · A Porta dos Seis · lacunas a giz · nível 3

**A promessa (cap. 1).** É a portinha que **já existe** no patamar alto da Escadaria: seis pontos de bronze, fechada (`PUZZLES.md`, sala 19:
"abre num capítulo posterior"). Ela ganha embaixo **duas lacunas lado a lado** e a cara das promessas ([DECIDIR 4]). **[cenógrafo]** as lacunas
não tapam os relevos de CASA e SALA ao lado.

**Abre quando.** No **cap. 3, s10**, quando o Contador conta as marcas de giz em base 6, «… CINCO · UM ZERO · UM UM …» (`HISTORIA.md` F3). É a
1ª vez que o ZERO aparece. **[cap. 3]** Se o projeto do cap. 3 mudar isso, a P4 muda junto.

**A regra.** A Casa lê as duas casas como um número de dois algarismos e **acende, um por um, tantos pontos de bronze quanto ele vale**. Se passa
de seis, os seis piscam. Se falta, os acesos se apagam. Em qualquer erro o giz desbota. Com seis, os seis ficam acesos e a portinha abre. A Casa
só lê com as duas casas escritas.

**Solução.** Escrever **UM** na casa da esquerda e **ZERO** na da direita (UM ZERO = seis).

**Por que é única.** Entre os pares de algarismos, só UM ZERO vale seis. As armadilhas e o que o erro mostra:
- CINCO UM ("somar") vale 31, UM CINCO vale 11, TRÊS TRÊS vale 21: os seis piscam (passou).
- ZERO UM (a ordem ao contrário) vale um: um ponto acende e apaga.
- No cap. 2, com os algarismos que se têm (UM a CINCO), **o menor número de dois algarismos é UM UM = 7**: os seis sempre piscam. O erro
  aponta para um algarismo menor que UM, que só o Contador vai mostrar. A promessa fica mais forte a cada erro, em vez de virar chute.

**Como se deduz.** Contar os pontos dá seis. A língua não escreve seis num glifo só (é o erro plantado da p15 dela, "aqui o seis não existe", e
esta porta o paga). O Contador mostra que, depois de CINCO, vem UM ZERO.

**Custo de chutar.** No cap. 2 o jogador vê 59 glifos e, com eles, 3481 pares; nenhum é certo, porque falta o ZERO. Só com números são 64
pares, e nenhum serve. No cap. 3, ao acaso, são 3600 pares; só com algarismos, 36 (~18 tentativas, ~4 min). Quem conta os pontos acerta na 1ª.

**Guarda.** Uma **folha dela** e a câmara de **ALGUÉM**. A folha sai das 5 em segredo do cap. 3, que ainda não têm lugar, e o total continua 46.
**[narrador]** força 0, sem falar do seis nem de "sexta": o seis é o número dela (`HISTORIA.md` B5). ALGUÉM é minha sugestão, e aqui eu
**divirjo do narrador** (§6): a porta que ensinou o ZERO mostra ALGUÉM, e com os dois o jogador lê NINGUÉM (ALGUÉM + ZERO, cap. 3). ALGUÉM
também é a palavra da linha 4 da acusação (`trocar alguem voce boato`, cap. 4) e a do boato original (a pedra de origem do cap. 4). A câmara
adianta; o achado do caminho do cap. 4 continua necessário. **[narrador]** o vulto sem rosto, sem capuz, sem caderno e sem chave.

---

## 5. Os lugares, para o cenógrafo (o que eu preciso; o lugar exato é dele)

| | candidato | o que não pode | a volta natural que falta |
|---|---|---|---|
| P1 | Átrio, parede esquerda, entre a entrada e a passagem da Ala das Pedras (z de −3 a 0), com a câmara no canto livre do lado de fora | ficar no retângulo das mesas ou na linha de vista da grade do escritório (C-Bib); ter chama (no Átrio, acender é o puzzle) | nenhuma: na s9 ele chega pelo térreo |
| P2 | Ala das Pedras: o 5º mural da fileira da parede de fora (x = −11,5), com a câmara atrás | tapar as tábuas da ala (CONFIRMADO, «CONDENADO CRIME ?») | **depois da cena do giz, uma passagem pelo térreo** (por exemplo, o Museu que pesa nomes, que é opcional, ou a saída do 2º andar descendo pelo térreo) |
| P3 | um corredor de ligação do cap. 1 junto da Biblioteca **por onde a 2ª metade do cap. 2 passe** (s12 a s16 ficam no salão de pesos "ao lado da Biblioteca", `docs/cap2` §4) | o Átrio (C-Bib, nenhuma chama nova); a Sala de Aula (a lousa (c) «PEQUENO IGUAL ▢» e esta balança se confundiriam); o Museu (as balancinhas do cap. 2); qualquer sala de puzzle (a Balança do cap. 1 inclusive) | **depois da s14, o caminho passa por ali** (por exemplo, uma porta do salão de pesos que dá nesse corredor) |
| P4 | A Escadaria, patamar alto, embaixo da portinha dos seis | tapar os relevos de CASA e SALA | **a planta do cap. 3** passar pela Escadaria (ou pela passarela do Átrio, que é a saída dela) depois do Contador |

As câmaras não têm furo redondo de luz (são 21 no jogo, fixos). A luz delas é fresta, vela ou brasa (`arte.md` §4 já usa fresta).

---

## 6. Onde eu e o narrador divergimos (e onde concordamos)

- **As palavras.** Concordo com **EU, VER e CONTAR** (`textos.md` §1) e as pus na P1, na P2 e na P3, na ordem em que fazem falta: EU antes da
  cena do giz, VER antes do cap. 3, CONTAR antes do Contador. Na 4ª ele propõe **CONDENADO** (ou **FOGO** de reserva), e eu proponho **ALGUÉM**:
  ela casa com o ZERO que a P4 pede (dá NINGUÉM), chega no cap. 3, antes da linha 4, e não abre cedo a primeira frase do dado, que ele mesmo
  marcou como delicada. Se for FOGO, também serve: paga o título do Fio de Fogo e a linha 5. **[narrador]** decide; marquei [DECIDIR 6].
- **As frases do `textos.md` §3**, conferidas no verificador com a mesma régua:
  - **L1 «ABRIR ▢ CONFIRMADO» = PORTA.** Na s9 há uma leitura só já demonstrada pelo jogo: a cal da R5 («ABRIR PORTA CONFIRMADO»). Mas a s17
    demonstra «ABRIR PEDRA CONFIRMADO» (o segredo da p27), e a promessa é uma parede de pedra. Quem volta depois da s17 tem duas respostas
    boas. Ficou de fora como passagem; a ideia (o jogador já sabe a resposta no cap. 1 e só falta a ferramenta) é a da P2, onde a figura escolhe
    uma resposta só.
  - **L2 «ACENDER ▢ BRASEIRO CONFIRMADO»** diante de três braseiros: são 6 números, ~3,5 tentativas (~30 s) ao acaso. É contar, nível 1. Vale como
    promessa, não como passagem que custa pensar. O número que pede pensar ficou na P4.
  - **B1 «ACENDER PEDRA CONFIRMADO».** Se a pedra aceita o Fogo no cap. 1, quem joga fogo em tudo abre sem ler. Se não aceita até ele aprender
    PEDRA, a Casa estaria lendo a cabeça dele. As duas saídas quebram uma regra. A "frase que só se entende depois" ficou na P3, em que a
    palavra que falta é a única coisa que trava (o verbo nem se escreve antes da s14).
  - **B2 «ACENDER DE NOVO BRASEIRO CONFIRMADO» + Eco.** Depende da regra do Eco, que ainda não existe (`docs/cap2/puzzles.md` §3.6, item 4).
    Fica guardada para a 5ª passagem, quando o Eco for projetado.
  - **"A lacuna nunca fica no lugar da marca"** (§3.0): de acordo, e o verificador confere nas três frases com lacuna.
- **As folhas p28, p29 e p30** cabem certinho na P1, na P2 e na P3 se o Pedro quiser folhas a mais ([DECIDIR 2]).

---

## 7. As contas fixas, as pendências e o que o motor precisa ganhar

**Gemas, furos e folhas.** Nenhuma passagem guarda gema: as **21** ficam (3, 3, 3, 4, 4, 4). Nenhuma câmara tem furo: os **21** furos ficam. As
9 folhas do cap. 2 (p19 a p27) não saem do lugar que o `docs/cap2/puzzles.md` lhes deu. Só a P4 guarda uma folha, tirada das 5 em segredo do
cap. 3, e o total segue **46**. Se o Pedro quiser folhas a mais, as do narrador entram na P1, na P2 e na P3 e o total vai a 49 ([DECIDIR 2]).

**Pendências (fora deste pedido, mas a regra K2 do Pedro pede):** as câmaras adiantam e reforçam; não são o achado do caminho, porque são
opcionais. Continuam faltando achados no caminho de **VER** (antes do cap. 3, s12), de **ALGUÉM** (antes da linha 4, cap. 4) e, se alguma linha
ou título precisar, de **CONTAR** e **FOGO**. O verificador confere que nenhum puzzle obrigatório dos caps. 1 e 2 depende das palavras das
câmaras.

**[motor]** (só a lista; ninguém implementa agora):
1. Promessas nas áreas livres que leem o estado do jogo: o marco `peso`, o giz, a s14 feita, o Contador do cap. 3. Cada passagem aberta fica
   salva no espaço de jogo (como gemas e folhas).
2. A placa fora do `fire.ts` (a `Placa` do `pesoFisica.ts`, `docs/cap2` §1.5) com `holdsDie`, e a legenda «Leve demais» só depois do marco
   `peso` (nos três idiomas, `T()`).
3. A lacuna a giz: `inscription.ts` com `words` nulo, a leitura do glifo desenhado com folga de traço (`docs/cap2` §1.5), o julgamento quando
   o glifo (P2) ou as duas casas (P3, P4) ficam completos, e o desbotar. Opcional: o glifo errado acende de leve onde ele "mora".
4. P3: o funil e a frase-ordem COLOCAR, a balança travada por pinos com o julgamento pelo dado (a regra `commit`), pedras presas por grampos
   (PEGAR não as ergue), MAIS no prato que desce, o escuro e a reposição. Tudo isso já está na lista do cap. 2.
5. P4: os seis pontos de bronze acendendo em contagem (o valor das duas casas em base 6), piscando se passar.
6. A parede que abre e a câmara (`arte.md` §3 e §4), `ctx.seen` no glifo e, opcional, o balão do dado com a palavra na 1ª vez (o gancho do VOCÊ
   das pegadas, `DESIGN.md` §113).
7. A folha da P4 em `herpages.ts` (id `p` + número, `isPage`).
8. Quando entrarem no jogo, cada câmara entra no `verify_vocabulario.mjs` como `figura` no capítulo em que abre.

---

## 8. A prova

`node tools/verify_passagens.mjs` lê a planta (`src/scene/planta.json`), os títulos dos autos (`src/story/autos.ts`) e as listas de
vocabulário dos dois capítulos (`verify_vocabulario.mjs`, `verify_c2_vocabulario.mjs`), sem copiá-las, e monta a linha do tempo do que o
jogador tem e sabe a cada sala. Para cada passagem, ele prova:
1. que no capítulo 1 nenhuma tentativa abre, nem testando tudo;
2. que ela só abre depois da chave, e que o 1º momento em que alguma tentativa abre é o mesmo em que se deduz;
3. que há uma solução só, por força e por dedução, e que cada armadilha dá erro ou nenhuma resposta;
4. quanto custa chutar;
5. que o lugar não é puzzle nem caminho obrigatório, que nenhuma resposta é marca ou verbo de final, que o erro não trava, que as contas fixas
   não mudam e que o ritmo é três no cap. 2 e uma no cap. 3, nunca mais de duas na mesma volta.

Ele também confere as frases do `textos.md` §3. Termina em **OK**, com 3 avisos para o cenógrafo (as voltas naturais do §5). Os outros 38
verificadores continuam em OK.

---

## 9. As soluções, prontas para o `PUZZLES.md` (quando entrarem no jogo)

- **P1 · A Laje Pesada** (Biblioteca, Átrio; abre com o Peso). Posicionar o dado de Peso na placa da frente da parede de pedra lavrada: a laje
  desce. Por dentro, uma argola a baixa de novo. Guarda a câmara de EU.
- **P2 · O Mural sem Nome** (Biblioteca, Ala das Pedras; abre com o giz). O 5º mural tem um toco de giz desenhado e a lacuna embaixo: escrever
  **GIZ** (o rótulo do giz no Museu). ESCREVER, PEDRA e DADO desbotam. Guarda a câmara de VER.
- **P3 · O Funil Parado** (corredor junto da Biblioteca; abre depois da s14). Escrever **COLOCAR** e **DOIS** em «▢ ▢ PEQUENO CONFIRMADO»,
  acender a frase (caem dois pequenos no prato da direita) e pôr o dado de Peso no prato da **direita**: 2 + 2 = 4 = a esquerda (GRANDE «TRÊS»
  + PEQUENO «CINCO» + PEQUENO «QUATRO»). Errar: o travessão pende, escuro, a Casa repõe. Guarda a câmara de CONTAR.
- **P4 · A Porta dos Seis** (Escadaria, patamar alto; abre no cap. 3, depois do Contador). Escrever **UM** e **ZERO** nas duas casas embaixo
  dos seis pontos de bronze (seis em base 6). Errar: os pontos contam o número escrito e o giz desbota. Guarda uma folha dela e a câmara de
  ALGUÉM.

---

## [DECIDIR] (o que é do Pedro)

1. **As quatro passagens** (§0): os lugares, os tipos e quando abrem. São três no cap. 2 (P1 e P2 na volta à Biblioteca, P3 depois da s14) e uma
   no cap. 3 (P4).
2. **Folhas.** Dentro do orçamento: só a P4 guarda folha, tirada das 5 em segredo do cap. 3, e o total segue 46. A mais: as p28, p29 e p30 do
   narrador na P1, na P2 e na P3, e o total vai a 49.
3. **A placa da P1 no cap. 1 sem legenda.** O dado de Fogo bate seco. «Leve demais · Só o dado pesado afunda a placa» explicaria com texto e
   anunciaria o Peso antes do altar. Recomendo a legenda só depois do marco `peso`.
4. **A portinha dos seis pontos da Escadaria para a P4.** É a semente do SEIS que já existe e já promete abrir mais tarde. Se você a quiser
   guardada para outra coisa (o final secreto põe o SEIS embaixo), a P4 vai para uma parede nova com seis pontos de bronze, com a mesma regra.
5. **O erro da P3 mostra o lado** (MAIS no prato que desce, como no [DECIDIR 3] do cap. 2) **ou só o escuro**. Com o lado, quem não faz a conta
   acha em 2 a 3 julgamentos; sem ele, em ~6,5. A P3 segue o que for decidido no cap. 2.
6. **A palavra da 4ª câmara:** ALGUÉM (eu), CONDENADO ou FOGO (o narrador). As outras três (EU, VER, CONTAR) são de comum acordo.
7. **As frases L1, L2, B1 e B2 do narrador** (§6): L1 e L2 não entram como passagem (L1 tem duas respostas depois da s17; L2 é chute de 6). B1
   quebra uma regra de qualquer jeito. B2 espera o Eco.
8. **A planta do cap. 2 passar de novo pelo térreo da Biblioteca depois do giz (P2) e pelo corredor da P3 depois da s14** (§5). É o que torna
   a volta natural, sem desvio. Se não der, as duas continuam opcionais e o jogador volta quando quiser (o elevador funciona nos dois sentidos).
