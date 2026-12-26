# Capítulo 3 · Eco · a arte (quadro de estilo, proposta do `cenografo` para o Pedro ver)

> Nenhuma sala do jogo mudou: a sala-quadro fica fora da lista (`?vitrine=cap3`, `src/scene/rooms/cap3estilo.ts`) e a paleta proposta só é
> registrada quando ela é montada. Captura: `cap3.png` na pasta de rascunho da sessão (`.../scratchpad/capitulos/`), ao lado das dos caps. 1, 2 e 4.

**«A galeria das testemunhas».** O quadro propõe o capítulo 3 como o lugar onde a obra **cede**: uma galeria comprida e alta (o pé-direito é o
do eco), com a parede da esquerda ainda de cantaria (pilastras, cornija, os bancos de pedra das testemunhas, o alto das fiadas caindo em degraus)
e a da direita já **rocha bruta** (o gerador novo `src/scene/rocha.ts`: folhas e massas deformadas por ruído contínuo, faces chapadas, UV em
metros, textura de lascas com estratos e rachaduras), com uma **escada escavada** subindo nela. Os arcos de reforço vão da pilastra a uma mísula
cravada na rocha; o terceiro caiu, e as aduelas estão no chão. A luz se divide sozinha: o **calor** das tochas fica do lado da obra; o lado da
rocha é o **azul do vazio**; no fundo, um furo da família dos 21 virou **poço comprido e estreito** (o céu é uma moeda lá em cima). A face nova
aparece nos **ecos mudos** (`src/scene/ecos.ts`, §10 da direção de arte: 120 a 250 pontos de um pixel na pele de um vulto, branco-palha frio,
cintilando, sem rosto, capuz nem roxo; de longe gente, de perto poeira), repetindo o que aconteceu ali, cada um no seu laço: **uma condenada de
caderno na mão acende um braseiro que hoje está frio**, uma testemunha **aponta** para ela, outra no fundo aponta também (quem viu só repete),
uma sentada no banco ergue a cabeça, outra olha o céu embaixo do poço (F3, s12 e o tema «as testemunhas», sem a fala do dado). Na parede, acima do
banco, a **contagem de giz** de quem esperou se repete cada vez mais apagada (o eco do último traço, F3 s5). **Paleta proposta (43 cores):** os
pretos viram azuis; a cantaria em dois cinzas quase neutros; seis tons mornos para a pedra perto da chama (sem eles a pedra acesa caía nos
vermelhos do fogo e o brilho da chama virava xadrez vermelho); o branco-palha dos ecos; um azul-claro só para o céu do poço (sem ele o céu caía
no roxo dela); o fogo, o dourado, o marfim, as cores dela e a cal de sempre. A direção pedia ~33: dá para cortar uns oito tons mornos se o Pedro
quiser a paleta mais curta, ao preço de a pedra acesa ficar mais "pintada". **[DECIDIR]** se este é o clima do capítulo; se for, as salas saem
dele (como as do 2 saíram da casa dos pesos). Para ver os gestos parados num instante: `window.__ecoT = 3` no console (só em desenvolvimento).

**O Contador (quadro de teste, `?vitrine=contador`, `src/scene/rooms/contador.ts`; proposta do `cenografo`, 10/12).** O cenário é o quadro
acima sem mudar nada; ele mora no fundo da galeria, no trecho livre da cantaria entre a última pilastra e a porta. É um desenho de **giz velho**
(o mesmo cinza-amarelado da contagem do banco, puxado um pouco para o cinza: mais amarelo, na luz da tocha, caía no dourado da paleta, que é da
escrita acesa), um pouco menor que uma pessoa: o tronco são **três grupos de cinco** empilhados, tombados para a direita como contagem feita à mão
(em pé e paralelos, liam como costelas); braços e pernas são riscos soltos, que não se tocam no cotovelo nem no joelho; e **falta sempre um risco**
(o quinto do grupo de baixo). A cabeça são os **pontos do número** que ele diz, no desenho dos números da língua, com o meio à altura do olho; o 4 e
o 5 ficam como a face de um dado um pouco de lado (a 3/4 da largura) e inclinada ~27°, a conta em que nenhum par de pontos fica a menos de 26° da
horizontal (num quadrado em pé, o par de cima lia como olhos; nenhum giro de quadrado passa de 22°); o 1, o 2 e o 3 ficam como na língua. Sem
contorno de cabeça, boca nem capuz. **Quando conta, se refaz**: o desenho novo se risca um traço por vez (0,15 s cada; o tronco conta de um em um, a
cabeça muda por último), cada risco nasce em giz fresco e envelhece em ~1 s, e o velho some por dissolução pontilhada na mesma ordem, soltando pó
que cai. **Para andar**, ele se desenha na superfície seguinte começando pelas pernas (aqui, a face da pilastra, as pernas passando por cima do
degrau da base) enquanto o da parede se desfaz das pernas para cima; na pilastra ele ergue a **mão de cinco riscos** e conta nos dedos, um dedo por
vez, com a cabeça acompanhando (o "conta nos dedos" do cap. 6). Feito num canvas pequeno por superfície (50 px por metro: mais fino, o traço some no
pixel do jogo), repintado só enquanto algo muda. Capturas em `.../scratchpad/contador/`. Nada do jogo muda sem a chave. A forma foi **aprovada
pelo Pedro (10/12)**, com um pedido: ele não fica parado na parede, **anda também pelo chão**. Ele ainda não fala de verdade (as falas são do
`narrador`).

**O Contador que anda (10/12; o quadro `?vitrine=contador` mostra isto; o anterior ficou em `&contador=parede`).** No trecho livre da cantaria
entre a última pilastra e a porta, o chão diante da parede e a parede são **uma folha só, dobrada na quina** (um canvas, dois planos costurados):
o desenho fica sempre "de pé" na folha, com a cabeça para o lado da parede. Longe dela, ele está **deitado no chão** (os pés perto de quem olha;
de pé, o jogador o vê encurtado, como um desenho no piso); andando até a parede, a parte de cima **dobra a quina e sobe** enquanto as pernas
ainda estão no chão (os grupos de cinco do tronco partidos pela quina), até ficar de pé na parede; para descer, o mesmo ao contrário. Escolhi a
**dobra**, e não o "redesenho começando pelas pernas na superfície nova": andando, o redesenho fazia o corpo sumir de um lado e aparecer do
outro (lia como salto, não como passo), e a dobra é a leitura que o olho já tem da sombra de alguém chegando a uma parede: o corpo nunca se
parte em dois desenhos, e a quina fica evidente sem nenhum efeito. O **andar** é animação de giz quadro a quadro: a cada passo (0,34 s andando,
0,21 a 0,26 s correndo) ele se redesenha um pouco adiante: as pernas riscadas de novo em giz fresco, do quadril ao pé, o tronco (sempre o mesmo
desenho, a mesma semente) muda de lugar de uma vez, e o desenho velho se desfaz atrás: o corpo num piscar, as pernas em ~0,5 s e os **pés
ficam como marcas de pó** que se apagam em ~2 s (o rastro); na parede o pó cai e se junta no pé dela. A **cabeça conta os passos** (1 a 5 e de
novo: é o número que ele está dizendo). O laço (9,5 s): anda pelo chão para a direita, sobe em diagonal para a parede, para (a cabeça volta ao
anel), **se agita** (o corpo torto, o braço para cima, o 5) e **corre** pela parede para a esquerda, tombado para a frente, e desce em diagonal
de volta ao começo. **Solto no ar** (só para comparar, `__contadorSolto = true` no console): o mesmo desenho de pé no meio da sala feito de
**pó de giz**, um ponto por grão (uns 40% dos grãos do risco), tremendo um pixel, um em cada seis se soltando e caindo devagar: a forma mal se
segura. Fica reservado a um momento forte do cap. 6. GIF e captura: `.../scratchpad/contador2/` (`contador_andando.gif`, `contador_solto.png`).

**A passada de detalhe (10/12, pedido do Pedro: «dá para melhorar ainda mais, mais detalhado»; a forma aprovada não mudou).**
- **O giz de verdade.** A folha passou de 50 para **80 px por metro** e o traço tem ~3 px (os mesmos ~4 cm de antes; mais fino, some de
  longe), o que dá lugar ao que faz o giz ser giz: o risco **aperta no começo** (um nó um pouco mais largo), alivia ao longo e **falha no fim**
  (a largura cai e o giz salta em degraus, não em chuvisco); o **miolo é claro e a borda, apagada e áspera**; um em cada cinco riscos leva uma
  **segunda passada** colada e torta que não chega ao fim; um ou outro risco do tronco levou um **borrão de dedo** (giz espalhado, sem
  brilho); cada risco larga uns **grãos de pó na ponta**. Os **pontos da cabeça são batidas de giz**: miolo cheio e esmagado (é o número,
  tem de ler), borda irregular, uns grãos espirrados para o lado de onde a mão veio e um rabinho do arrasto; o **anel** do zero aperta onde
  começa e quase fecha. O **giz velho é mais falhado que o fresco** (ao envelhecer, perde os grãos de menos giz). Testei a ideia de
  tirar emissão para a tocha "passar" mais por cima dele: o giz virou **dourado** na chama (a cor da escrita acesa, que não é dele), então
  a emissão ficou como estava; a tocha já passa por ele no Lambert.
- **O corpo mais rico** (sem perder a leitura de longe): **ombros e quadris** em riscos curtos por fora dos grupos; as **mãos** são três
  risquinhos em leque na ponta do antebraço (a de cinco só quando ele conta nos dedos); os **pés**, o risco e dois dedos; e os **grupos de
  cinco não são iguais** (em cada um, um risco torto e outro mais curto). O **quarto grupo pela metade não entrou**: o único lugar dele é o
  pescoço, e lá ele encosta nos pontos de baixo do 4 e do 5 (a cabeça deixa de ler).
- **O andar com os pés plantados.** Na folha, o chão dele é a linha do caminho (no chão, de lado; na diagonal, uma rampa); a cada passo o pé de
  apoio fica onde pousou e o outro passa num arco até o próximo apoio, e as pernas saem de uma conta de **duas peças** (coxa e canela, o
  joelho para a frente). **Três desenhos por passo** (dois correndo): o apoio (o corpo baixa), a passagem (sobe) e o meio; os **braços** vão
  ao contrário das pernas; a **cabeça vem um tique atrasada** (70% do caminho a cada desenho). Antes de subir a parede e antes de correr ele
  se **encolhe** (a antecipação: joelho dobrado, o corpo para trás, os braços para trás); ao parar, **assenta** (passa do ponto, volta,
  os pés se ajeitam, um sopro de pó). Só o desenho de apoio risca as pernas (num relance) e solta pó; o desenho velho some no ato (o
  "piscar" de antes, com três desenhos por passo, deixava dois troncos e duas cabeças na tela) e só as pernas ficam um instante, o borrão.
  O giz anda a **24 desenhos por segundo** (repinta e sobe a textura no máximo isso).
- **O rastro.** Cada pé que pousa deixa uma **marca** (o pé e os dedos em giz batido de leve, já falhado) com um **sopro de pó** para os
  lados, e a **pedra escurecida** em volta (um oval pontilhado, um pixel em quatro, nunca mancha chapada) que clareia em ~4 s. Na parede o pó
  **escorre** devagar, em fio, com um tremor de um pixel, e se junta num montinho na quina.
- **A relação com a pedra.** A folha lê o **mapa de relevo das mesmas texturas da sala** (a cantaria 731 na parede, as lajes 733 no chão, com
  o mesmo UV em metros): na **junta** o giz quase não pega, na **quina gasta, na racha e no poro** falha mais, na **face lisa** fica cheio e
  mais claro. Andando, o desenho passa por cima das juntas e elas o "mordem" sempre no mesmo lugar da pedra. Na cabeça a pedra pesa pouco: com
  a junta partindo o anel em dois arcos, o zero virava um rosto.
- **O solto no ar.** Sete riscos escolhidos ainda **seguram inteiros** (dois do grupo de cima e o que os corta, um do meio, um do de baixo, o
  antebraço e a canela direitos: a contagem ainda se reconhece), tremendo um pixel; o resto é **nuvem** de grãos de **tamanhos diferentes**
  (um, dois e, raro, três pixels, num atributo do shader dos pontos: um desenho só), afastados do risco e mais para baixo (o pó pesa),
  derivando devagar; um em cada oito se solta e cai girando; e das pontas de baixo (os pés, umas mãos, o fundo do tronco) o pó **cai em fios**
  até o chão, onde se junta num montinho.
- **Desempenho.** A folha virou textura de dados (sem passar por canvas: sobe só os bytes) e repinta a no máximo 24 q/s; o tempo da pintura
  fica em `__contadorMs` (desenvolvimento). Capturas: `.../scratchpad/contador3/` (`contador_andando.gif`, `contador_perto.png`,
  `contador_solto.png`).

**A conversa com o eco (11/12; `?vitrine=ecoconversa`, `src/scene/rooms/ecoconversa.ts`; teste visual da ideia 20 de `docs/IDEIAS_PUZZLES.md`).**
O cenário é o quadro acima sem mudar nada; a cena acontece no trecho livre da cantaria entre a última pilastra e a porta (o mesmo do Contador),
num laço roteirizado de 12 s, só para ver: o eco vem da porta, cumprimenta, olha o jogador escrever VOCÊ PERGUNTA com o giz do jogo (o `Chalk`
de verdade, os quadradinhos claros colados na parede), lê inclinado e responde ao lado, **escrevendo com a mão em pontos de luz** (EU ESPERAR,
palavras provisórias), aponta a porta, e a escrita dele **se desfaz em pó de luz** (cada ponto sai da parede, deriva e cai, na ordem da escrita).
Decisões de arte: (1) a escrita do eco é da **matéria dele** (o branco-palha `#dcdcc8`, cintilando e tremendo um pixel como ele; cada ponto
nasce aceso, maior, e assenta), em dois fios tremidos por traço para ter corpo, os pontos do glifo em tufos e o anel em quadrado de pontos;
**nunca dourado** (escrita acesa) nem verde-limão (cal); fica mais fina e mais fraca que o giz, o que parece certo: o jogador escreve com
matéria, o eco com o que sobrou dele. (2) O eco **fica sempre à direita do que escreve** (anda de lado atrás da mão), para nunca tapar a
própria frase. (3) Os gestos só leem com **pontos nos braços**: opção nova `limbs` no `makeEco` (3 = os braços pesam 3× na conta dos 250
pontos; os ecos do quadro não mudam) e o aceno com o braço **de lado**, não na frente do peito. (4) O cumprimento acontece **contra o escuro
da porta** (no meio da cantaria acesa o vulto some). Na vitrine (em desenvolvimento) a câmera é roteirizada e a mão do giz risca sozinha
(`__trailerCam`, `__handDraw`, `__noDieHand`: ganchos só de desenvolvimento; `&livre=1` solta a câmera); `__ecoConversa = { t }` congela o
instante. GIF e captura: `.../scratchpad/ecoconversa/` (`eco_conversa.gif`, `eco_responde.png`).
