# As passagens que esperam · as regras (do `enigmista`; aprovadas pelo Pedro em 29/11)

> **No jogo desde 29/11, como PROMESSA** (o cenógrafo: `src/scene/passagem.ts`, `rooms/biblioteca.ts`, `rooms/respiro4.ts`). No jogo de hoje (só
> o capítulo 1) **só a P1 pode abrir**, e só depois do altar do Tribunal; a P2, a P3 e a P4 pedem o giz (cap. 2), e a regra da P3 (o funil,
> COLOCAR, o julgamento) ainda não está no código. As regras, as soluções e a prova (`node tools/verify_passagens.mjs`; o que ele acusa está no
> §8). A cara da promessa, a parede que abre e o lugar exato são do `cenógrafo` (`arte.md`); as palavras, os desenhos das câmaras e as folhas são
> do `narrador` (`textos.md` §6). Onde depende de outro: **[cenógrafo]**, **[narrador]**, **[motor]**, **[cap. 3]**. As decisões estão no fim.
> **O que mudou na entrada no jogo (29/11):** a P3 foi para o corredor de ENTRADA da Biblioteca e a P4 para a galeria alta da Escadaria (§5); a P1
> já abre no fim do cap. 1 e guarda a p28 (§1); o giz errado não desbota, fica (o motor não apaga giz; o jogador apaga); a laje da P1 fica aberta
> (sem a argola de dentro). E o leitor do giz precisa de correção antes de o giz entrar (§7, item 5).
>
> Regras seguidas: nenhuma promessa dentro de um puzzle nem no que um puzzle precisa ver, alcançar ou acertar; nenhuma no caminho obrigatório;
> o erro nunca trava nem pune forte (são opcionais); uma solução só, por dedução; nenhuma resposta é marca nem verbo de final (a lacuna nunca
> cai no lugar da marca, de acordo com o `textos.md` §3.0); nenhuma pista sobre quem é o Escrivão (força 0 em tudo); as contas fixas não mudam.

---

## 0. As quatro, de relance

| | nome | onde fica a promessa (no jogo) | tipo | abre quando | guarda | nível |
|---|---|---|---|---|---|---|
| **P1** | A Laje Pesada | Biblioteca, Átrio, canto da entrada à esquerda: um cômodo de pedra embaixo da passarela, a porta para o Átrio, a placa na frente | placa que só o Peso afunda | o altar do Tribunal (marco `peso`): **já no fim do cap. 1**, voltando; pela volta natural, na s9 do cap. 2 | câmara de **EU** + **p28** | 1 |
| **P2** | O Mural sem Nome | Biblioteca, Ala das Pedras: o 5º mural com figura, virando o canto na parede do fundo da ala (ao lado de SENTENÇA), e a porta ao lado | lacuna a giz: o nome da figura | cap. 2, s9 (o giz) | câmara de **VER** + **p29** | 2 |
| **P3** | O Funil Parado | o corredor de ENTRADA da Biblioteca (do Pano para ela), trecho reto, parede oeste | duas lacunas a giz numa ORDEM, «▢ ▢ PEQUENO CONFIRMADO», + Fogo + Peso | cap. 2, s14 (COLOCAR) | câmara de **CONTAR** + **p30** | 4 |
| **P4** | A Porta dos Seis | A Escadaria, a galeria do patamar alto: a portinha dos seis pontos de bronze, agora a pedra lavrada das passagens; as duas lacunas na parede fixa, à direita dela | duas lacunas a giz: um número que a língua dos caps. 1 e 2 não escreve | cap. 3, s10 (o Contador e a base 6) | câmara de **ALGUÉM** + **p31** (da cota do cap. 3) | 3 |

O ritmo: **três no capítulo 2** pela volta natural (duas na volta à Biblioteca, uma na 2ª metade) e **uma no capítulo 3**; a P1 também já abre
no fim do capítulo 1 para quem volta do Tribunal com o Peso (opcional: é o primeiro "voltar com o que é novo" do jogo). Os tipos não se repetem. A P1 é a
ferramenta nova sozinha. A P2 é a ferramenta nova com uma palavra que já se sabe. A P3 é uma palavra que se aprende depois e pede as três
ferramentas juntas. A P4 é um número que só o capítulo 3 ensina. Cada uma ensina algo diferente sobre as promessas: que a Casa guarda coisas
para depois, que a ferramenta que falta aparece desenhada, que às vezes falta saber e não ter, e que às vezes o que falta é a própria língua.

---

## 1. P1 · A Laje Pesada · placa · nível 1

**A promessa (cap. 1).** No canto da entrada do Átrio, à esquerda de quem entra, embaixo da passarela, um cômodo de pedra cuja frente tem a cara
das promessas (`arte.md` §2) e, no chão à frente dele, uma **placa**: a mesma laje com a borda de bronze da placa da porta do Tribunal. Fica fora
do retângulo das mesas e longe da grade do escritório (C-Bib), sem chama. No capítulo 1 nada a afunda: o jogador pisa e nada acontece; o dado
de Fogo bate seco nela, **sem legenda** ([DECIDIR 3]: decidido assim no jogo).

**Abre quando.** Com o **Peso**, que chega no altar do Tribunal (`DESIGN.md` §77). O jogador acaba de ver ali uma placa igual abrir a porta, e é
aí que a promessa ganha sentido. Como o caminho de volta fica livre, ela **já pode abrir no fim do capítulo 1** (entre o altar e a porta do
Tribunal, o jogador pode voltar à Biblioteca pela Escadaria e pela passarela do Átrio). É opcional; quem não volta acha um buraco no caderno (a
p28 está no índice do capítulo 1) e o caminho o traz de volta na **s9** do capítulo 2 (ele chega pelo térreo antes de subir no elevador).

**A regra (no jogo).** Abre com o dado de **face 2 (Peso) parado na placa** (`biblioteca.ts`, a mesma condição das placas do jogo: `state ===
'rest' && face === 2`). Gente não afunda placa; o dado de Fogo não afunda. Não há pedra solta na Biblioteca. **Aberta, fica aberta** (marco `p1`,
salvo): não precisa do dado em cima nem da argola de dentro que eu tinha proposto, e ninguém fica preso.

**Solução.** 1) Face 2 (Peso). 2) Posicionar (ou arremessar) o dado na placa: a laje desce e fica embaixo. 3) Entrar.

**Por que é única** (verificador): das tentativas possíveis (o jogador em cima, o dado de Fogo, o dado de Peso), só o dado de Peso abre. No
capítulo 1, nenhuma.

**Como se deduz.** Não há o que deduzir: é a s1 de novo, e o jogador já aprendeu ali o que uma placa quer. O que a P1 ensina é a própria
promessa: a parede com aquela cara guarda alguma coisa, e voltar com o que é novo a abre.

**Custo de chutar.** Nada a chutar. Com o Peso, um gesto; sem ele, nenhum gesto abre. **O erro:** não há.

**Guarda.** A câmara de **EU** e a folha **p28** (`textos.md` §6.3). EU aberta antes da cena do giz faz o jogador chegar lá em cima sabendo quem
diz `eu escrever sentenca`. Até ali, EU só aparece em fala (canal fraco), e a câmara é o 1º ensino forte. A cena do giz continua sendo o ensino
do caminho (por demonstração, `verify_c2_vocabulario`); a câmara está em `verify_vocabulario.mjs` (CAMARAS) como figura do cap. 1, fora da conta.
A p28 entrou em `HER_PAGES` depois da última do capítulo 1 (`herpages.ts`): o índice do cap. 1 conta 19 + a nota. Não quebra conta nenhuma:
o total segue 49 (§7); só muda o capítulo em que ela pode ser achada mais cedo (**[narrador]** o `HISTORIA.md` H4 e I1 ainda dizem "cap. 2").

---

## 2. P2 · O Mural sem Nome · lacuna a giz · nível 2

**A promessa (cap. 1).** Na Ala das Pedras há uma fileira de murais com figura: ESCREVER, LER, ESCRIVÃO e SENTENÇA, cada um com o desenho em
cima e a palavra talhada embaixo. O **5º mural, igual**, fica virando o canto, na parede do fundo da ala, logo depois de SENTENÇA (no jogo: a
parede de fora não tinha lugar para ele). A figura é um **toco de giz deitado, sozinho**: sem mão, sem risco, sem parede. Embaixo, no lugar da
palavra, está **a lacuna** (a pedra polida). Ao lado, a porta da promessa, que corre de lado.

**Abre quando.** Com o **giz**, que chega na s9, no 2º andar da Biblioteca (`DESIGN.md` §84). A volta natural pelo térreo depois da cena do
giz é um pedido à planta (§5).

**A regra.** A fileira ensina sozinha: cada figura vem com o seu nome. O nome de um objeto é o rótulo talhado nele, e o giz tem o rótulo dele
no Museu dos Nomes (cap. 1). Escrever na lacuna o nome da coisa desenhada abre: a Casa lê quando o jogador para de riscar (0,8 s) e a porta corre.
Um glifo errado: **nada acontece, e o giz fica** (o motor não apaga giz; o jogador apaga e escreve de novo). Eu tinha proposto que desbotasse;
ficar é aceitável (o jogador vê o que escreveu ao lado da figura), mas falta um sinal de "li" (§7, item 5).

**Solução.** 1) Pegar o giz (s9). 2) Escrever **GIZ** na lacuna. 3) Entrar.

**Por que é única.** Entre os 56 glifos de um símbolo que o jogador já viu na s9, só GIZ é o rótulo do objeto desenhado (o Museu dá um rótulo
por coisa). As armadilhas fecham:
- **ESCREVER** é o que o giz FAZ, e o mural dele está na mesma ala. GIZ e ESCREVER têm o mesmo risco (6-2): a moldura os separa, e a moldura é
  a de coisa. Quem lê pelo desenho do glifo e esquece a moldura erra, e o erro ensina a família. (O leitor do giz do jogo nunca lê ESCREVER
  escrito à mão como GIZ: conferido no verificador.)
- **PEDRA** (o giz é pedra-sabão, e PEDRA se aprende na s5): no Museu o rótulo do giz é GIZ.
- **DADO**: é a outra coisa que ele carrega, e tem o seu próprio rótulo no Museu.
- **ESCRIVÃO**: não cabe numa lacuna (são dois símbolos), e o mural dele está ao lado.

**Como se deduz.** No capítulo 1 o jogador **já sabe a resposta**: o Museu rotula o giz, e o escritório mostra um toco de giz em cima da mesa,
atrás da grade. Falta a ferramenta. É a porta de Metroidvania com o desenho do poder que falta, sem nenhuma palavra que explique.

**Custo de chutar.** Ao acaso, ~29 tentativas (~4 min). Tentando só as coisas (com moldura), 15 opções, ~8 tentativas. Quem lê a figura acerta
na 1ª. **O erro:** nada acontece; o giz fica. **[motor]**, opcional: o glifo errado acende de leve no lugar onde ele "mora" (ESCREVER no mural
da fileira, PEDRA nas pedras), para o erro mostrar por que errou.

**Guarda.** A câmara de **VER** e a folha **p29** (`textos.md` §6.3). Ela chega antes da primeira mentira do dado (cap. 3, s12: `eu ver voce
acender conf`) e é o 1º ensino forte de VER. O achado do caminho continua faltando, e isso não é desta passagem (ver §7, pendências). A p29 só
aparece na câmara quando o cap. 2 a puser em `HER_PAGES` (hoje espera em `HER_PASSAGENS`).

---

## 3. P3 · O Funil Parado · lacunas a giz + Fogo + Peso · nível 4

**A promessa (cap. 1).** No **corredor de entrada da Biblioteca** (o que vem do Pano), trecho reto, parede oeste: a pedra lavrada das
passagens, a frase à direita dela e, à esquerda, numa prateleira de pedra, uma balancinha de pratos (a balança do cap. 2: IGUAL assenta no meio)
**travada por pinos** de ferro à vista. Mudou de lugar porque o corredor da Biblioteca para a Balança desemboca direto no puzzle da Balança: uma
balancinha com pedras numeradas logo antes dele o confundiria.
- **Prato da ESQUERDA** (de quem olha a parede): três pedras **presas por grampos** (a Casa não as ergue): um GRANDE com **TRÊS** talhado (19 cm),
  um PEQUENO com **CINCO** (12 cm) e um PEQUENO com **QUATRO** (11 cm). São nomes, não pesos.
- **Prato da DIREITA:** vazio. Em cima dele, um **funil** com **quatro pedras PEQUENAS sem número**, à vista. **[cenógrafo]** hoje as do funil têm
  ~6 cm e parecem um terceiro tamanho (seixo); a conta 2 + 2 = 4 depende de elas serem PEQUENAS iguais às do prato: o mesmo tamanho antes de a
  regra entrar (cap. 2).
- **Na parede:** «**▢ ▢ PEQUENO CONFIRMADO**», com um soquete embaixo. No cap. 1 nada reage (o dado não acende a frase vazia), sem punição.
  **[motor] defeito:** a frase está escrita com o id `'confirmado'`, que não existe no léxico, e a marca não aparece (`biblioteca.ts:766`; o id é
  `'conf'`). Sem a marca, a frase vista no cap. 1 é «▢ ▢ PEQUENO», e a regra de que a lacuna nunca fica no lugar da marca deixa de se ver.
- O corredor não estreita: a prateleira deixa 1,38 m livres.

**Abre quando.** Na **s14** (O Móbile), que mostra o funil e **COLOCAR** por demonstração («COLOCAR UM PEQUENO CONFIRMADO»: cai um pequeno) e
ensina que o número ANTES da coisa é quantidade. Antes disso o jogador já tem as três ferramentas, desde a s9, mas não tem o verbo: COLOCAR
nunca foi avistado antes da s14, então nem copiando dá para escrevê-lo. É a passagem que ensina que às vezes falta saber, e não ter.

**A regra.**
1. Com as duas casas escritas, o Fogo acende a frase e a Casa **cumpre a ordem** (o funil da s14): caem N pequenos no prato da direita. Se o
   verbo não for uma ordem que a Casa cumpra ali, ou N não couber no funil, a frase não age (nada acontece; o giz fica).
2. O travessão só é julgado com o **dado de Peso parado num prato** (a regra do julgamento do cap. 2, s7). IGUAL: os pinos saem, o fiel assenta,
   a parede corre. Senão, o travessão pende (MAIS no prato que desce), escuro de 2,5 s (§49), e a Casa repõe (as pedras sobem ao funil). O giz
   das casas fica (o motor não apaga giz): o jogador vê o que escreveu ao lado do travessão que pendeu, o que até ajuda a conta.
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
| PEGAR DOIS | a ordem da s12 | as pedras estão presas: a frase não age |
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

**Guarda.** A câmara de **CONTAR** e a folha **p30** (`textos.md` §6.3). Ela paga dois títulos que ficam avistados sem se ler (A Lousa no cap. 1,
a s7 no cap. 2) e chega antes do Contador (cap. 3, s10). A p30 espera em `HER_PASSAGENS` até o cap. 2.

**No jogo de hoje:** só a promessa (a pedra lavrada, a frase, o soquete, a balancinha travada, as pedras com nome, o funil). A regra inteira
(COLOCAR, o funil que solta, o julgamento do travessão pelo dado, o escuro e a reposição) entra com o cap. 2, junto da s14.

---

## 4. P4 · A Porta dos Seis · lacunas a giz · nível 3

**A promessa (cap. 1).** É a portinha dos seis pontos de bronze da Escadaria (`PUZZLES.md`, sala 19: "abre num capítulo posterior"), agora a
pedra lavrada das passagens. **Mudou de lugar:** saiu do canto do patamar alto (z = −7,25) para a **galeria do patamar alto** (a mesma parede
esquerda, z = −5), onde cabe a câmara atrás; fica a 1,9 m da porta de saída, que se vê ao passar e não se tapa. As **duas lacunas lado a lado**
ficam **à direita dela, na parede fixa** (o giz não anda com a laje que afunda). Os relevos de CASA e SALA ficam no chão do poço, longe.

**Abre quando.** No **cap. 3, s10**, quando o Contador conta as marcas de giz em base 6, «… CINCO · UM ZERO · UM UM …» (`HISTORIA.md` F3). É a
1ª vez que o ZERO aparece. **[cap. 3]** Se o projeto do cap. 3 mudar isso, a P4 muda junto.

**A regra (no jogo, `respiro4.ts`).** A Casa lê as duas casas como um número de dois algarismos, **valor = esquerda · 6 + direita** (a da
esquerda é a mais perto da porta), e **acende um ponto de bronze a cada 0,4 s, tantos quanto ele vale**. Se passa de seis, os seis piscam e
apagam. Se falta, os acesos se apagam. Com seis, os seis ficam acesos e a portinha afunda. A Casa só lê com as duas casas escritas e só
algarismos (ZERO a CINCO); qualquer outro glifo: nada. **O giz fica no erro** (não desbota; o jogador apaga): bom para aprender, porque o número
escrito e a contagem ficam lado a lado. ZERO ZERO vale zero: nenhum ponto acende, e isso hoje parece "não li" (§7, item 5).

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

**Guarda.** A folha **p31** e a câmara de **ALGUÉM** (decidido: `textos.md` §6.2). A p31 é uma das 5 em segredo do cap. 3 (não muda o total) e
espera em `HER_PASSAGENS` até o cap. 3. Força 0 no texto; o lugar é força 1 (`textos.md` §6.6). A porta que ensinou o ZERO mostra ALGUÉM, e com os
dois o jogador lê NINGUÉM (ALGUÉM + ZERO, cap. 3). ALGUÉM
também é a palavra da linha 4 da acusação (`trocar alguem voce boato`, cap. 4) e a do boato original (a pedra de origem do cap. 4). A câmara
adianta; o achado do caminho do cap. 4 continua necessário. **[narrador]** o vulto sem rosto, sem capuz, sem caderno e sem chave.

---

## 5. Os lugares (no jogo, pelo cenógrafo; o verificador confere cada um no código)

| | onde está | o que não podia | conferido | a volta natural que falta |
|---|---|---|---|---|
| P1 | Átrio, canto da entrada à esquerda, embaixo da passarela: o cômodo de pedra com a porta para o Átrio e a placa na frente | ficar no retângulo das mesas ou na linha de vista da grade do escritório (C-Bib); ter chama | fora das mesas, longe da grade, sem chama; abre só com face 2 parada na placa | nenhuma: na s9 ele chega pelo térreo (e no fim do cap. 1 já pode voltar) |
| P2 | Ala das Pedras: o 5º mural virando o canto, na parede do fundo da ala, e a porta ao lado; a câmara atrás, fora da ala | tapar as tábuas da ala (CONFIRMADO, «CONDENADO CRIME ?») | a tábua do índice foi para mais perto da passagem do Átrio; GIZ abre | **depois da cena do giz, uma passagem pelo térreo** (o Museu que pesa nomes, ou a saída do 2º andar descendo pelo térreo) |
| P3 | o corredor de ENTRADA da Biblioteca (do Pano), trecho reto, parede oeste | o Átrio; a Sala de Aula (a lousa (c) «PEQUENO IGUAL ▢»); o Museu; qualquer sala de puzzle, a Balança inclusive (e o corredor que desemboca nela) | no corredor do Pano para a Biblioteca, não no da Balança; o corredor fica com 1,38 m livres | **depois da s14, o caminho passa por ali** (a 2ª metade do cap. 2 ainda não tem planta: uma porta do salão de pesos que dê nesse corredor, ou o caminho de volta passando por ele) |
| P4 | A Escadaria, a galeria do patamar alto (z = −5), na parede esquerda; as lacunas à direita, na parede fixa | tapar os relevos de CASA e SALA; tapar a porta de saída | os relevos ficam no chão do poço; a porta de saída fica a 1,9 m; a casa da esquerda (a mais perto da porta) é o algarismo de cima | **a planta do cap. 3** passar pela Escadaria (ou pela passarela do Átrio, que é a saída dela) depois do Contador |

O corredor da P3 é caminho obrigatório do cap. 1: passar AO LADO de uma promessa é bom (é assim que ela se vê); ela só não pode tapar nem
estreitar o caminho, nem parecer o puzzle seguinte. Ali, antes da Biblioteca, o jogador ainda não conhece PEQUENO nem a balança: a balancinha
travada é só uma coisa estranha que fica na memória, e a Biblioteca (área livre) fica entre ela e a Balança. **[cenógrafo]** os pinos que
travam os pratos têm de se ler (sem eles, um travessão parado com peso só de um lado contradiz a Balança que vem depois).

As câmaras não têm furo redondo de luz (são 21 no jogo, fixos). A luz delas é a fresta alta.

---

## 6. Onde eu e o narrador divergimos (e onde concordamos)

- **As palavras.** Concordo com **EU, VER e CONTAR** (`textos.md` §1) e as pus na P1, na P2 e na P3, na ordem em que fazem falta: EU antes da
  cena do giz, VER antes do cap. 3, CONTAR antes do Contador. Na 4ª ele propõe **CONDENADO** (ou **FOGO** de reserva), e eu proponho **ALGUÉM**:
  ela casa com o ZERO que a P4 pede (dá NINGUÉM), chega no cap. 3, antes da linha 4, e não abre cedo a primeira frase do dado, que ele mesmo
  marcou como delicada. Decidido: ALGUÉM (`textos.md` §6.2).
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
- **As folhas p28, p29 e p30** cabem na P1, na P2 e na P3, e a p31 na P4: decidido assim (`textos.md` §6).

---

## 7. As contas fixas, as pendências e o que o motor precisa ganhar

**Gemas, furos e folhas.** Nenhuma passagem guarda gema: as **21** ficam (3, 3, 3, 4, 4, 4). Nenhuma câmara tem furo: os **21** furos ficam. As
9 folhas do cap. 2 (p19 a p27) não saem do lugar que o `docs/cap2/puzzles.md` lhes deu. As folhas das passagens: **p28, p29 e p30 a mais**, e a
**p31** é uma das 5 em segredo do cap. 3. Total: **46 + 3 = 49** (`HISTORIA.md` H4). Por capítulo, pela volta natural: 18, 12, 7, 6, 4, 2. Pelo
mais cedo em que já se pode achar: 19, 11, 7, 6, 4, 2, porque a P1 abre no fim do cap. 1 e a p28 está no índice do cap. 1 (`HER_PAGES`: 19 + a
nota). Isso não quebra conta nenhuma: a regra "toda folha do índice existe e pode ser achada no jogo de hoje" vale (a p28 pode), e as outras três
esperam em `HER_PASSAGENS` até o capítulo delas. **[narrador]** H4 e I1 ainda dizem que a p28 é do cap. 2.

**Pendências (fora deste pedido, mas a regra K2 do Pedro pede):** as câmaras adiantam e reforçam; não são o achado do caminho, porque são
opcionais. Por isso estão em `verify_vocabulario.mjs` (CAMARAS) como figura, no capítulo em que abrem, mas **fora da conta do ensino**: uma
palavra exigida por um puzzle tem de ter o seu achado no caminho. Continuam faltando achados no caminho de **VER** (antes do cap. 3, s12), de
**ALGUÉM** (antes da linha 4, cap. 4) e, se alguma linha ou título precisar, de **CONTAR** e **FOGO**.

**[motor]** O que já está feito (29/11): as promessas que leem o estado (o marco `peso`, a face 2 parada), os marcos salvos `p1` a `p4`, a
lacuna a giz com a leitura (`readGlyph`), a contagem dos seis pontos, a parede que abre e a câmara, a p28 em `HER_PAGES` e a p29 a p31 em
`HER_PASSAGENS`, as câmaras em `verify_vocabulario.mjs`. O que falta:
1. **Defeito, já:** `biblioteca.ts:766`, a frase da P3 usa o id `'confirmado'`, que não existe no léxico (`glyphsOf` devolve nada e a marca não
   se desenha). Trocar por `'conf'`. É o único item que deixa o verificador em FALHOU, e se vê no cap. 1.
2. P3: o funil e a frase-ordem COLOCAR, a balança travada com o julgamento pelo dado (a regra `commit`), MAIS no prato que desce, o escuro e a
   reposição (cap. 2, com a s14). Antes, as pedras do funil do tamanho das PEQUENAS do prato (**[cenógrafo]**).
3. Opcional: o glifo errado acende de leve onde ele "mora" (P2); o balão do dado com a palavra na 1ª vez (o gancho do VOCÊ das pegadas).
4. A legenda «Leve demais» na placa da P1 só depois do marco `peso`, se o Pedro quiser (hoje não há legenda nenhuma, e está bom).
5. **O leitor do giz (`passagem.ts`, `readGlyph`), antes de o giz entrar no cap. 2.** Conferido com giz escrito do jeito de gente (um quadradinho
   de 4,2 cm a cada 2 cm de arrasto; um clique é UM quadradinho), na cópia do verificador e no próprio jogo (o `readGlyph` de verdade, no
   navegador, deu os mesmos resultados):
   - o **UM de um clique** não é lido (pede 10 pontinhos), e um clique já É o glifo (o ponto do UM tem 3,4 cm; o quadradinho, 4,2);
   - **DOIS a CINCO de cliques** também não (2 a 5 pontinhos): o erro que conta os pontos (CINCO UM = 31, os seis piscam) não acontece;
   - o **UM "enchido em círculos"** (2 cm de raio, um ponto cheio para quem vê) é lido como **ZERO**: o desempate olha os pontinhos, não o que se
     vê (o quadradinho tapa o buraco). UM ZERO escrito assim vira ZERO ZERO, nenhum ponto acende, e parece que a ideia estava errada;
   - o **ZERO** só é lido entre ~4 e ~5,5 cm de raio: um anel de 7 cm vira VER, um "O" de 10 cm vira TODOS;
   - o **GIZ** só é lido no tamanho exato (±10% ou 2 cm fora do meio já falham às vezes; ±20%, quase sempre).
   A correção que eu sugiro (medida na cópia, com ±20% de tamanho e até 2,8 cm fora do meio: ZERO de 3,5 a 8 cm de raio 100%; DOIS a CINCO de
   cliques 100%; UM de clique 100% até 2 cm do meio (a 2,8 cm, não: UM e AGENTE só diferem pela posição do ponto); UM cheio de círculos lido UM;
   GIZ 100%; nenhum glifo lido como ZERO por engano; ESCREVER nunca vira GIZ):
   a) aceitar a partir de 1 pontinho (o `dots.length < 10` sai; a leitura já espera a pausa de 0,8 s);
   b) **o ZERO antes de comparar:** é ZERO se há 6 pontinhos ou mais, o centro deles fica a menos de 12 px do meio da lacuna, o mais longe fica a
      menos de 1,3 · S (a distância entre dois pontos da grade, 27 px), o mais perto fica a mais de 0,55 do mais longe **e a mais de meio
      quadradinho de giz + 1 px** (o buraco se VÊ), e a volta é inteira (nenhum vão de ângulo maior que 60° entre dois pontinhos vizinhos: assim
      IGUAL e ABRIR, que são dois traços, não viram ZERO). Para saber o meio quadradinho, `readGlyph` recebe o tamanho da lacuna (0,021 m ÷ (size
      ÷ CELL) px);
   c) **comparar com o desenho encaixado:** para cada glifo, se a caixa do desenho e a do glifo passam de 30 px, levar o desenho para a caixa do
      glifo (mesma escala nos dois eixos, presa entre 0,75 e 1,35, o centro no centro) antes da nota; senão, como está;
   d) depois de comparar, se o melhor for ZERO (sem anel que se vê), é UM.
   E um **sinal de "li"**: quando a Casa lê um glifo de verdade (nota ≥ 0,7) e ele não abre, a moldura da lacuna dá um brilho curto e um estalo
   de pedra (P2; na P4 a contagem já é o sinal, menos no ZERO ZERO); quando não lê, nada. Sem isso, "a Casa leu e não é" fica igual a "a Casa
   não leu". (Menor: a leitura dispara com qualquer traço de giz na sala, porque `onChalkPause` olha a revisão do giz todo; a P4 repete a contagem
   errada sem que as casas mudem. Ler só quando os pontinhos das lacunas mudarem.)

---

## 8. A prova

`node tools/verify_passagens.mjs` lê a planta (`src/scene/planta.json`), os títulos dos autos (`src/story/autos.ts`), as listas de vocabulário
dos dois capítulos e as câmaras (`verify_vocabulario.mjs`, `verify_c2_vocabulario.mjs`), sem copiá-las, e monta a linha do tempo do que o
jogador tem e sabe a cada sala. Para cada passagem, ele prova:
1. que no capítulo 1, antes do altar, nenhuma tentativa abre, nem testando tudo; e que no jogo de hoje só a P1 pode abrir, depois do altar;
2. que ela só abre depois da chave, e que o 1º momento em que alguma tentativa abre é o mesmo em que se deduz;
3. que há uma solução só, por força e por dedução, e que cada armadilha dá erro ou nenhuma resposta;
4. quanto custa chutar;
5. que o lugar não é puzzle nem tapa o caminho obrigatório, que nenhuma resposta é marca ou verbo de final, que o erro não trava, que as contas
   fixas batem (21 gemas, 21 furos, 49 folhas, também por capítulo com a `HISTORIA.md` H4) e que o ritmo é três no cap. 2 e uma no cap. 3, nunca
   mais de duas na mesma volta;
6. que o código bate com a regra: a condição da placa, a câmara e a folha de cada uma, a frase, as pedras e o funil da P3, o lugar e a ordem das
   casas da P4, a conta `esquerda · 6 + direita`, as folhas em `HER_PAGES` e `HER_PASSAGENS`, os marcos salvos;
7. o leitor do giz, numa cópia do `readGlyph` (com um alarme se o original mudar), com giz escrito do jeito de gente.

Ele também confere as frases do `textos.md` §3. **Hoje termina em FALHOU por um item só**, o id `'confirmado'` da frase da P3 (§7, item 1), com
9 avisos: as três voltas naturais (§5), a linha da p28 na `HISTORIA.md`, o tamanho das pedras do funil, e quatro do leitor do giz (§7, item 5).
Trocado o id, termina em OK. Os outros verificadores continuam em OK.

---

## 9. As soluções (no `PUZZLES.md`, "As passagens que esperam")

- **P1 · A Laje Pesada** (Biblioteca, canto da entrada do Átrio; abre com o Peso, já no fim do cap. 1). Face 2 e o dado parado na placa da frente
  da parede de pedra lavrada: a laje desce e fica aberta. Guarda a câmara de EU e a p28.
- **P2 · O Mural sem Nome** (Biblioteca, Ala das Pedras; abre com o giz, cap. 2). O 5º mural tem um toco de giz desenhado e a lacuna embaixo:
  escrever **GIZ** (o rótulo do giz no Museu). ESCREVER, PEDRA e DADO: nada acontece. Guarda a câmara de VER e a p29.
- **P3 · O Funil Parado** (o corredor do Pano para a Biblioteca; abre depois da s14 do cap. 2). Escrever **COLOCAR** e **DOIS** em «▢ ▢ PEQUENO
  CONFIRMADO», acender a frase (caem dois pequenos no prato da direita) e pôr o dado de Peso no prato da **direita**: 2 + 2 = 4 = a esquerda
  (GRANDE «TRÊS» + PEQUENO «CINCO» + PEQUENO «QUATRO»). Errar: o travessão pende, escuro, a Casa repõe as pedras. Guarda a câmara de CONTAR e a
  p30.
- **P4 · A Porta dos Seis** (Escadaria, galeria do patamar alto; abre no cap. 3, depois do Contador). Escrever **UM** na casa da esquerda (a mais
  perto da porta) e **ZERO** na da direita (seis em base 6). Errar: os pontos contam o número escrito (passou: piscam; faltou: apagam); o giz
  fica. Guarda a câmara de ALGUÉM e a p31.

---

## Decisões

Decidido pelo Pedro em 29/11 ("pode pôr"; `textos.md` §6): **1** as quatro passagens, os tipos e quando abrem (com a P3 e a P4 nos lugares novos
do §5, e a P1 já abrindo no fim do cap. 1); **2** as folhas a mais, p28 a p30, e a p31 da cota do cap. 3 (total 49); **3** a placa da P1 sem
legenda (é como está no jogo); **4** a portinha dos seis da Escadaria para a P4; **6** ALGUÉM na 4ª câmara; **7** L1, L2, B1 e B2 fora.

Em aberto:
5. **O erro da P3 mostra o lado** (MAIS no prato que desce, como no [DECIDIR 3] do cap. 2) **ou só o escuro**. Com o lado, quem não faz a conta
   acha em 2 a 3 julgamentos; sem ele, em ~6,5. A P3 segue o que for decidido no cap. 2.
8. **A planta do cap. 2 passar de novo pelo térreo da Biblioteca depois do giz (P2) e pelo corredor da P3 depois da s14** (§5). É o que torna
   a volta natural, sem desvio. Se não der, as duas continuam opcionais e o jogador volta quando quiser (o elevador funciona nos dois sentidos).
