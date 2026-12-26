# Capítulo 6 · Atravessar · a arte (quadro de estilo, proposta do `cenografo`)

> **A sombra de quem joga (26/12, pedido do Pedro: «tem que melhorar bastante»):** refeita no jogo inteiro com um corpo de gente que anda (`src/scene/corpo.ts`) e, nas
> salas 13 e 14, com o recorte de verdade dele e do Escrivão (`src/scene/silhueta.ts`; `DESIGN.md` §303). A luz e o resto das duas salas não mudaram.

> **A arte da s12 «Papel de Seda» (tela «Última Chamada») APROVADA pelo Pedro (25/12, «Ficou ótimo»): não mexer.** Os sete tons quentes só desta sala ficam.

> **Sala 11 aprovada pelo Pedro em 25/12** («Ficou ótimo, só tenha certeza das escadas não estarem bugadas»). As escadas foram simuladas a 60, 30 e 20 quadros (ninguém preso, sem pulo); os três lances da rocha ficam menos íngremes (enigmista).

> **A arte da s6 «Corrente de Ar» e do elevador da s5 APROVADA pelo Pedro (24/12, «está ótimo»): não mexer.** O mural da s5, refeito, aprovado em 25/12: não mexer.

> **A arte das salas 7 «Letra Miúda» e 8 «Lá no Fundo» APROVADA pelo Pedro (25/12): não mexer sem pedido dele.**

> **APROVADO pelo Pedro (24/12):** a arte das salas 1 e 2 e do portão (v415) e a das salas 3 e 4 (v416). Não mexer sem pedido dele.

> Só para ver: `?vitrine=cap6` (`src/scene/rooms/cap6estilo.ts`; peças comuns em `src/scene/fundo.ts`). Fora do jogo, sem puzzle, nada salvo.
> Captura: `capitulos/cap6.png` na pasta de rascunho da sessão (1600×900).

**«A casca do centro».** Uma fenda entre **lâminas de rocha finas como página** (16 a 45 cm de espessura, 12 a 29 m de altura), em duas camadas:
as de dentro soltas, com vãos, inclinadas para o meio (no alto a fenda quase fecha); as de trás mais altas e retas, aparecendo pelos vãos. Não há
fogo, não há céu, não há ninguém (§9). **A escrita é a luz:** linhas brancas da cal (a escrita comum, que brilha um pouco; nunca o dourado da
escrita acesa nem o marfim das acendíveis) correm pelas faces das lâminas como estratos, como se a rocha, tão perto do centro, já fosse feita de
frase; cada uma acende só o seu pedaço de pedra e o pó do chão embaixo dela. No fundo, uma lâmina atravessada corta o caminho com uma fresta
estreita, e pela fresta se vê uma parede inteira de linhas: é para lá que se vai (o ponto de fuga e a luz mais forte do quadro). No pé de uma
lâmina, as lascas de outra que quebrou. As linhas são as cinco primeiras da acusação (Parte C, do narrador), só como desenho. **Paleta**
(`PALETTE_CAP6`, 26 = 9 + 17): seis cinzas neutros e o branco da escrita em três degraus; testei um tom de pedra morna e saiu (a luz branca na
pedra cinza caía nele e sujava o capítulo de marrom). Isto prepara a casa-que-vira-frase (`docs/casa_frase.md`): no 6 a rocha já tem escrita
nos estratos; no 7 a Casa inteira vira frase. **Cuidado para as salas de verdade:** a s13 (a folha "aqui não tem desenho, nem marca, nem
ninguém") e a s14 (o limiar liso) devem ficar **sem** essas linhas, lisas e mudas (o texto dela tem de ser verdade). **Não testado:** celular.

---

# O portão PEQUENO, «Folha de Rosto» (s1) e «Loja de Louça» (s2) · 24/12

Código: `src/scene/rooms/c6arte.ts` (o que é do capítulo todo), `c6papelempeArte.ts`, `c6porumtrizArte.ts`, `c6portaoArte.ts`, `src/scene/naoArte.ts` (o risco). Nenhuma regra, posição, frase nem caixa
de colisão mudou: os blocos `SALA` ficaram como estavam.

## O que vale para o capítulo inteiro (`c6arte.ts`)
- **A luz é a escrita, na conta (`Luz6`).** Cada linha de frase é um trecho de luz somado no shader de toda pedra da sala, com lado (a lâmina tapa a luz para trás). Riscada a frase, a luz dela apaga junto.
  As `kit.light` que sobraram são fracas e só servem ao dado, à mão, às placas e às letras. `new Luz6(n)`: `n` = quantas linhas cabem (16 na s1, 24 na s2); `extra` = a luz própria da sala, em GLSL.
- **A pedra (`pedra6`)** parte-se em folhas em pé, com relevo, e sai sempre em cinza. O claro para em `#a8a6a0`: um degrau acima, a paleta cai no marfim, que é a cor das frases acendíveis. `emCinza` faz o
  mesmo com as letras, cuja borda caía no dourado. O banho de cor do capítulo 1 valia também no 6 e deixava a pedra rosada: agora o 6 tem o dele, neutro (`GRADES[6]`).
- **O que não é (`Desfaz`, `pontosDoQueNaoE`).** A pedra abre-se numa onda que parte de onde o dado entrou (0,95 s); ficam a beira dela num fio de pontos, poucos pontos onde passavam as lascas, a frase
  apagada e o rego vazio no chão. Na volta a onda fecha-se em 0,5 s. À espera (alguém dentro), os pontos adensam. O mesmo para a pedra de uma placa e para as prateleiras (`pedraQueSome`).
- **O risco (`naoArte.ts`)** nasce no dado e corre para os dois lados em 0,3 s, afinando; grãos de luz em volta do dado, para o cubo preto se ler. O do eco é o mesmo traço, falhado e mais fraco.
- **Peças para as próximas salas:** `paredeDeFolhas`, `lascas`, `blocoBruto`, `corredor6` (veste o corredor entre salas), `ecoRalo`, `graos`, `noQuadro` (corta a sala vizinha que não se vê).
  `lamina(...)` e `frase(...)` em `c6kit.ts` recebem a luz da sala; sem ela, ficam no desenho simples de antes.

- **O contraste (2ª rodada).** O quadro vive nos degraus de baixo (`#0e0e10` a `#36363b`); o claro é só da escrita e do que ela toca. A luz de uma frase cai depressa (a dois metros já é escuro) e escorre pela pedra,
  em manchas: nunca um círculo. O portão, no abismo, guarda a luz larga (`macia`).
- **Os estratos (`veios`).** Linhas claras, deitadas, tortas, que engrossam e se apagam, correm pelas lâminas com frase e pelas paredes, como no quadro de estilo. Não têm glifo, nunca passam na altura da frase
  e nunca são brancas nem retas (o risco do NÃO é). A lâmina lisa não tem nenhum. Somem com a lâmina riscada.
- **A textura** é de lascas de quina reta, em metros (4 × 8 m por ladrilho). A de antes era quase cinco vezes mais alta que larga, e por isso parecia esticada; de perto lembrava madeira.

## O portão e o corredor
Três degraus de pedra saem da água, mais baixos no meio, onde se pisa. A grade tem barras em ponta e cravos, nas mesmas medidas da que havia. No fundo da boca, uma parede de cantaria com um arco estreito, e
por ele se lê a primeira frase do capítulo, branca, antes de se entrar. No abismo a pedra do 6 sai violeta (`tinge6`): a paleta de lá não tem cinza, e o cinza caía no marrom do fogo.

## s1 · Folha de Rosto
**A intenção.** Entrar numa página. A escada desce entre a rocha e uma folha de 16 m; cada cela tem só a luz da frase dela. A parede do oeste é a única lisa, sem lasca, sem veio e sem frase, e o corte nela é a
única coisa mais clara que as frases.
- **A lâmina lisa** é pedra polida: veios largos e fracos, em pé, que se torcem juntos, e um brilho de quem a olha de lado. Nenhuma frase a acende (era a luz de uma que fazia nela um disco). Junto do corte ela é quase
  preta, e a grossura pega a luz de fora.
- **A fresta.** O corte continua com meio metro, e o peitoril e o alto continuam retos (o que ele esconde continua escondido). Para fora, a goela abre-se dos lados, e quem encosta vê muito mais largo. Ela é preta junto da
  lâmina e clareia até onde a rocha acaba; entre ela e a parede há uma névoa parada (um desenho).
- **A parede do fundo da s15** (x -25,6; 19 a 32 m): fiadas de pedra com saídas de 10 a 90 cm, a de cima fazendo sombra na de baixo, uma linha de escrita em cada (as oito frases com CONFIRMADO de
  `textos.md` §3.7), e a luz dela no teto e nas paredes daquela câmara. Um desenho só. **A imagem vai 9 m além da ponta norte
  da câmara da planta (z -14 em vez de -5)**, para encher o corte de quem está no peitoril, e some no escuro em cima. Quando a s15 existir, é trocar isto pela sala de verdade (ou guardar como a vista de longe).
- **A réstia** entra pela fresta, em leque, bate no chão da cela e na lâmina do oeste; com essa lâmina riscada, segue até a seguinte.
- **A água** desce por uma racha da parede do norte, corre transparente sobre as lajes e some numa trinca preta. Não chega às lâminas.
- **A mísula**: três camadas de pedra, dentro da caixa de antes; a pedra em cima dela é clara, para se ler do chão. O contrapeso desce de uma corrente de elos.

## s2 · Loja de Louça
**A intenção.** Tudo aqui está por um fio: folhas finas em pé, prateleiras que nada segura além do que está escrito nelas.
- **O feixe:** a luz da racha vê-se no ar, em fios que mal se mexem (doze véus, um desenho), e bate na torre, nas prateleiras, nas pedras e na calha. O fundo do poço, atrás delas, é escuro, e as paredes também.
- **A luz própria:** uma racha no teto, funda (a parede de dentro dela clareia até o branco), que corre do patamar até a torre, some por cima da parede que corta a sala e segue do outro lado até a porta. É irregular
  e fica no teto, para não se confundir com o risco do NÃO. A alcova tem teto e fica na penumbra, com a luz dos dois nomes. Não usei cristal: o verde-cobre não está na paleta do capítulo.
- **A torre:** verga, peitoril e ilhargas de pedra; as prateleiras sem apoio nenhum. **A pequena** é clara e bruta; **a grande**, escura, em esquadro, com duas cintas de ferro.
- **A calha:** canal de pedra polida com duas abas (fora da passagem das pedras) e cintas, em cima de um eixo e de dois cavaletes; a corrente vem da placa UM pela alcova e acaba na roda do eixo.
- **As grades** têm moldura, travessas e cravos. **A porta:** as três linhas numa laje lisa e mais escura, com moldura.
- **A porta norte.** A s3 entrou no jogo enquanto eu trabalhava, e o corredor já dá nela. Sem a s3 na planta, o corredor acaba numa folha lisa com um claro frio dos lados (`fechoS2`), e não na luz amarela.

## Os ecos ralos
Dois por sala, de pontos poucos e fracos, que atravessam a sala de ponta a ponta sem desviar das lâminas, param e somem; entre uma passada e outra, 14 a 22 s sem ninguém. Nenhum passa pela lâmina lisa (s1), pela
lâmina do vão nem perto da mísula: não apontam para a solução.

## O custo (960 × 540; desenhos · mil triângulos)
| vista | antes da arte | 1ª rodada | 2ª rodada |
|---|---|---|---|
| s1, da entrada | 285 · 115,3 | 111 · 10,1 | 110 · 11,8 |
| s1, o meio | 279 · 4,5 | 128 · 9,9 | 129 · 11,6 |
| s1, a mísula | 39 · 0,5 | 44 · 11,0 | 45 · 12,4 |
| s1, na fresta, todas de pé | 13 · 0,3 | 18 · 7,8 | 19 · 9,5 |
| s1, na fresta, duas riscadas | não medido | 20 · 7,8 | 22 · 9,5 |
| s1, através das duas riscadas | não medido | 87 · 12,6 | 88 · 14,3 |
| s1, olhando de volta para o abismo | não medido | 70 a 132 · 69 a 71 | 72 a 97 · 69 a 71 |
| s2, da entrada | 121 · 2,9 | 135 · 24,2 | 122 · 25,3 |
| s2, do patamar, de lado (a mais pesada) | não medido | não medido | 183 · 25,8 |
| s2, o vão riscado, com a porta à vista | não medido | 109 · 24,3 | 110 · 25,6 |
| s2, dentro da alcova | 135 · 2,4 | 142 · 23,0 | 134 · 24,5 |
| s2, o fundo | 210 · 3,8 | 168 · 23,6 | 149 · 24,6 |
| abismo, o portão aberto, de perto | 354 · 125,1 | 228 · 146,7 | 230 · 150,1 |

A queda na s1 vem de cortar as salas vizinhas que não se veem (`vistaSeguinte`, `quando` na ligação do portão). **O portão passa do teto** (200 e 60 mil): o abismo sozinho, com o portão fechado, já tem 126,7 mil
triângulos; o portão, o corredor e a s1 vista dele somam uns 23 mil. Quem olha da s1 para trás também paga o abismo.

## O que falta
- A parede do fundo ainda se lê, de longe, mais como blocos claros com escrita do que como pedra com relevo: a imagem tem uns 270 pontos de altura, e a fresta ocupa um terço dela.
- A chegada da s1 continua de frente para uma folha, a dois metros: a pedra melhorou, mas o quadro é raso até se riscar a primeira.
- Desempenho num celular de verdade: só vi o tamanho dele (844 × 390), com desenho por software. O laço das linhas de luz (16 e 24 por ponto da pedra) é o que eu mediria primeiro.
- As placas do chão são as do jogo inteiro, sem versão em pedra de folhas.
- Na fresta, no celular, as linhas da parede do fundo lêem-se como linhas de escrita, e não símbolo a símbolo.

---

# «Bico Calado» (s3) e «Quarto de Hóspedes» (s4) · 24/12

Código: `c6bocafechadaArte.ts`, `c6amaisnovaArte.ts`. Os blocos `SALA`, as frases, as posições, os alvos e a colisão ficaram como estavam. Ecos ralos: a planta não os pede nestas duas, e não há.

## s3 · Bico Calado
**A intenção.** Três casas de pedra dentro de uma sala escura, cada uma com a boca aberta e a luz do que está escrito lá dentro a sair por ela.
- **As três casas** distinguem-se pela mão que as fez, e só por isso: a UM em blocos assentados em fiada, a DOIS em folhas em pé, a TRÊS em lajes finas deitadas. O jeito não quer dizer nada sobre o que está nelas.
- **As nove frases são a luz.** Cada casa tem a sua (`Luz6` própria: a de uma não atravessa a parede da outra), e pelo vão sai uma língua de luz no chão. Riscada uma frase, a casa e a língua escurecem um pouco.
- **O NÃO de dentro da palavra** não tem luz, relevo nem brilho próprios: é da mesma imagem talhada que o resto. Quando sai, desfaz-se em grãos que caem, fica a marca escura dele, e uma onda de luz corre pela palavra que sobrou.
- **Os relevos.** SEM: uma pessoa de mãos vazias, e um livro no chão, longe dela; sem o NÃO, o livro está aberto nos braços dela. FORA: uma casa com telhado e o escuro da porta, e a pessoa ao lado; sem o NÃO, ela está à porta.
- **CONDENADO,** a giz: a balança do relevo de JULGAR (a pessoa num prato, a tábua no outro) por cima da cela.
- **A lousa:** moldura de pedra, um trilho por coisa com três paradas, a coluna de cada sala com o nome em cima. A laje e os trilhos não recebem a luz das frases (`parada`): ela fazia uma mancha clara em que o trilho do
  GIZ sumia, e a diferença parecia pista. Os quatro trilhos, as doze paradas e as quatro palavras têm agora o mesmo tom, com as pedras em qualquer casa. Nenhuma marca de certo ou errado.
- **O giz do capítulo** (`gizCinza`): a cor dele caía no marfim, que é das frases acendíveis. Agora vai do cinza claro direto para o branco.
- **O corredor 3→4** veste-se em folhas de pedra, e ao fundo dele se vê a tábua acesa.

## s4 · Quarto de Hóspedes
**A intenção.** O silêncio também é visual. Uma câmara lisa, em placas grandes, sem nada, e uma tábua que é a única luz. Depois de duas salas cheias de escrita, o vazio é a cena.
- **A luz** é a da tábua, como a de uma janela: cai no chão em volta e quase não chega às paredes. No chão polido há um reflexo fraco dela, só o claro, sem letras.
- **A frente** é pedra polida, sem veio que se note. **As costas** são rocha bruta, por acabar: só quem dá a volta as vê.
- **A linha gasta** é pedra raspada: mais clara que o polido, áspera, as pontas desfiadas e a borda torta de quem raspou à mão. Contínua: nada nela se conta. A luz é a da linha inteira, não a da marca que sobrou.
- **A última linha,** a giz, lê-se da distância normal, num cinza claro e sem brilho, um degrau abaixo das talhadas.
- **A saída.** Dava num corredor sem sala: ia dar no escuro, com uma parede que não se via. Até a s5 existir, o corredor é de placas lisas e acaba numa folha lisa, com um claro frio nas beiras. Com a s5 na planta, o fecho some sozinho.

## O custo (1920 × 1080; desenhos · mil triângulos; a contagem não muda com o tamanho)
| vista | antes da arte | agora |
|---|---|---|
| s3, da entrada | 140 · 2,6 | 149 · 19,9 |
| s3, a casa DOIS, do vão | não medido | 42 · 12,0 |
| s3, a lousa | 115 · 2,5 | 59 · 12,1 |
| s3, os relevos | 37 · 0,7 | 48 · 15,7 |
| s3, a porta e o condenado | 114 · 2,7 | 64 · 15,6 |
| s3, a porta aberta, com a s4 ao fundo | não medido | 110 · 13,3 |
| s3, do fundo da casa TRÊS para a entrada, com a s2 aberta | 316 · 44,7 | 191 · 38,1 |
| s3, do meio, olhando a s2 | 223 · 38,8 | 129 · 32,5 |
| s3, do patamar, à porta da s2 | 188 · 35,9 | 107 · 29,7 |
| s3, encostado ao fundo do norte, olhando para trás (a mais pesada de 99 pontos) | 317 | 222 |
| s4, da entrada | 65 · 1,4 | 67 · 1,7 |
| s4, a tábua de perto | 61 · 0,9 | 64 · 1,3 |
| s4, atrás da tábua | 205 · 3,1 | 49 · 1,2 |
| s4, dos cantos do fundo, com a s3 à vista | não medido | 166 e 170 · 20,4 |
| s4, à porta, olhando a s3 | não medido | 137 · 19,4 |

Da s4 a s3 desenha só o que se pode ver pelo corredor (`soDeDentro`), e nada enquanto a tábua tapa a porta (`DA_TABUA`).

**A s2 vista de fora (`soPelaPorta`, em `c6porumtrizArte.ts`).** Da s3 e do corredor, a vista passa pelo arco da s3, pela porta da s2 e pelo vão da rocha. A cada quadro, uma peça da s2 que nenhum raio do olho alcança por essas
aberturas (com 12 cm de folga) não se desenha. Só o desenho: colisão, alvos e placas não olham para isto. Com o jogador na s2, tudo se desenha. Ficam sempre: as pedras que andam, a calha, a lâmina do vão, os ecos, a porta e as
malhas da altura da sala. **Provado** desenhando o mesmo quadro duas vezes, com e sem o corte, e comparando os pontos crus: 0 diferentes nos três lugares pedidos, em 99 posições em grade, em 150 na travessia, em 39 no corredor e
andando pela porta nos dois sentidos (52 quadros). Em 170 posições ao acaso, 5 pontos em 9,8 milhões: ali é o desenho por software que deixava uma peça furar uma parede maciça à frente dela, e o corte tira esse erro.

## O que falta (s3 e s4)
- Encostado ao fundo do norte da s3, olhando para trás com a s2 aberta: 216 a 222 desenhos, um pouco acima do teto de 200 (eram 317). O que sobra é quase todo da própria s3.
- Da entrada da s3, as três fachadas são escuras: a diferença entre elas só se lê bem a meio da sala.
- No celular, a esta altura de imagem, os glifos mais cheios da tábua fecham-se de longe; a dois ou três metros leem-se. Os nomes das salas, na lousa, também só se leem bem de perto ou no painel.
- Celular de verdade: não medido (o laço das linhas de luz corre 16 vezes por ponto na s3, 8 na s4).

# «Natureza-Morta» (s5, chave «Retrato») e «Horário de Visita» (s6, chave «Corrente de Ar») · 24/12

Código: s5 em `c6retratoMural.ts` (a conta do relevo, sem three.js) e `c6retratoArte.ts`; s6 em `c6correnteArte.ts`; o corte das vizinhas em `c6corte.ts`. O acréscimo no comum (`c6arte.ts`) é neutro:
`Luz6.pars` e `Luz6.mais`, para uma sala declarar um uniforme próprio. Os blocos `SALA`, as regras e as colisões não mudaram.

## s5 · Natureza-Morta
**Intenção:** um lugar onde nada anda. O olho entra, atravessa o escuro e pára na única coisa clara: três nichos e uma palavra.
- **O mural.** A mesma pessoa três vezes, de frente, em três nichos IGUAIS, e em pé nas três. A mesma roupa, do mesmo tamanho: na pequena, a gola cai de um ombro, a manga passa da mão e dobra-se, a barra arrasta-se para um lado;
  na grande assenta; na velha volta a sobrar. O mesmo gesto, a mão no peito. **O mesmo rosto:** o cabelo de risca ao meio, a cair até o queixo, com um remoinho no alto que nunca assentou, e o nariz direito; na pequena, a cabeça é
  grande para o corpo (quatro e pouco de altura) e os olhos também; na velha, o cabelo está branco e as pálpebras pesam. Os pontos do corpo vão ficando: nenhum na pequena, 16 na grande, 26 na velha, e no rosto ficam na testa, nas faces
  e no queixo, longe dos olhos e da boca. Aos pés das três, a mesma jarra, a mesma tigela e o mesmo copo, que não mudam. Relevo de verdade (3,4 cm), com luz de lado que vem da palavra. Uma pessoa só, sem sol, lua nem ninguém deitado:
  nada ali ensina DIA, TEMPO ou MORTE.
- **O elevador.** O poço tem idade: folhas, lajes finas, rocha bruta com um veio, um banco escuro, cantaria, a parede da cidade com duas janelas acesas. O cinza fica embaixo; o quente aparece nos últimos treze metros. As correntes
  têm elos e correm com a laje e com o contrapeso.
- **O vão do cais.** Moldura de duas ombreiras e verga; dentro, o corredor em cantaria quente e, no fundo, o contrapeso e as correntes. O corredor do cais punha uma mancha de umidade nessa parede: com a laje fora, ela
  ficava no ar, no meio do vão; `vesteCid6` tira-a (`c4osqueficaram.ts`, só com o capítulo 6). E as paredes do
  corredor de cima acabavam no mesmo plano da do cais, com outra pedra: a um palmo da moldura a textura trocava. Agora recuam 4 cm para dentro dela, e a parede é a de sempre, pedra por pedra.

## s6 · Horário de Visita
**Intenção:** uma fila de corredores com uma pedra no meio, e gente dos dois lados com a mão nela. A primeira obrigação é ler onde cada um está.
- **De que lado está cada um.** Quem não tem pedra entre ele e o olho é um corpo: uma silhueta escura e inteira, cheia de luzes, com o chão aceso à frente dos pés, para onde olha. Quem está atrás de uma pedra é só
  luz: pontos sem chão, mais fracos a cada pedra no meio (1, 2, 3 ou mais), e nunca somem. A luz de cada um pára na lâmina: não passa para o outro lado. Vale igual para todos e todas: não marca lâmina «presa» nenhuma.
- **Andando ou à espera.** Quem espera tem a mão na pedra, à altura do peito; quem anda tem os braços soltos. O chão tem três trilhas gastas e uma cova dos dois lados de cada lâmina.
- **O encontro.** A mão que estava na pedra acha a outra mão; só depois as duas cabeças baixam, perto. A luz dos dois junta-se numa mancha só no chão. Sem abraço.
- **O canto do que não vai.** A lâmina baixa tem a pedra das outras. A luz de quem está sentado passa por cima dela, e é isso que se vê de fora. Os dois lugares do giz ficam livres.
- A escrita daqui brilha 30% menos na pedra do que nas outras salas, para a gente não sumir contra ela. O desenho não depende do texto de nenhuma lâmina.

## O corte das vizinhas (`c6corte.ts`)
`pelaPortaX`: de uma sala vista de fora, só se desenham as peças que a janela da porta deixa ver. `semCostas`: um glifo de costas para o olho não gasta desenho. E, enquanto a lâmina comprida da s6 é, quem está para lá dela não
desenha a s5. Só o desenho. **Provado** desenhando o mesmo quadro com e sem o corte: 0 pontos diferentes em 56 posições na s6 (resolvida, tudo aberto) e 54 na s5.

## O custo (desenhos · mil triângulos)
| vista | custo |
|---|---|
| s5, da entrada | 90 · 21,1 |
| s5, o mural | 22 · 12,8 |
| s5, o corredor do elevador | 27 · 8,3 |
| s5, a subir | 29 a 33 · 24 a 29 |
| s5, a pior de 54 posições, com a s6 à vista | 132 (sem o corte, 179) |
| o vão, visto do corredor do cais | 115 · 129,8 (fechado, 108 · 108,7; a sala do cap. 5 e a cidade são quase tudo) |
| s6, da entrada | 105 · 8,0 |
| s6, do sul | 88 · 7,3 |
| s6, resolvida, um par, com a s5 e a s7 à vista | 298 · 22,2 (cerca de 90 são da s7) |
| s6, resolvida, a porta | 262 · 15,5 (cerca de 170 são da s7) |
| s6, resolvida, o canto do noroeste, a pior de 56 posições | 363 · 23,2 (sem a s7, cerca de 195) |

## O que falta (s5 e s6)
- **A s7 vista da s6.** Com a porta da s6 aberta, a s7 (ainda em forma simples) soma 90 a 170 desenhos e a vista passa de 200. Quando ela tiver arte, leva o corte dela, como a s2 e a s5 (`c6corte.ts` serve de modelo; a porta dela é no norte).
- **O corredor 4→5.** Os primeiros metros, do lado da s4, são o vestido genérico, em pedra lisa. A s4 está aprovada e não foi tocada: basta uma linha nela, `dressCorridor: corredor6()`.
- **De muito perto** (menos de um metro e meio), um eco é uma nuvem escura com luzes, e não uma figura. A partir de dois metros é gente.
- **Da entrada da s6**, em quina, a lâmina comprida ocupa quase todo o quadro: vê-se gente do outro lado, mas a fila de corredores só se entende depois de a passar.
- **O vão do cais** lê-se com as cores do capítulo 5 enquanto o jogador está no corredor do cais, e com as do 6 ao entrar no de cima: o marrom vira cinza e ocre nessa passagem.
- Celular de verdade: não medido. O laço das linhas de luz corre 14 vezes por ponto na s6 e 10 na s5, mais seis luzes de gente na s6.

# «Letra Miúda» (s7) e «Roupa no Varal» (s8, chave «Lá no Fundo») · 25/12

Código: `c6letramiudaArte.ts` e `c6fundoArte.ts`. No comum, dois acréscimos neutros: em `c6kit.ts`, uma lâmina aceita forma e pedra próprias; em `c6corte.ts`, o corte das vizinhas serve para portas nos dois eixos, e uma
peça que se mexe declara a caixa de onde nunca sai (`userData.corte`).

## s7 · Letra Miúda
**Intenção:** uma casa de máquinas. As leis são uma peça da máquina, e não um papel pregado ao lado dela.
- **Uma peça só.** Um embasamento, pilares com cintas de ferro e uma verga única passam por cima do quadro e dos três poços. O quadro são cinco lajes, de ponta a ponta. Da alavanca à máquina corre um rego no chão. Por cima, uma
  boca escura com um eixo e oito rodas dentadas, que rodam enquanto a Casa lê, e cinco hastes, uma por lei, que descem quando a lei se cumpre.
- **Nada denuncia a escolha.** A linha riscada só se vê riscada. As rodas, as hastes e a luz andam igual com a lei certa e com a errada, até o ponto em que a leitura pára.
- **A pedra que racha.** As duas metades encaixam em degrau, no mesmo desenho do glifo.
- **Luz.** Um poço só é quente, o do fogo. O resto é frio e desce de cima, para o fundo de cada poço se ver.
- **Colisão acrescentada:** duas caixas, só para o dado, tapam os vãos dos lados do quadro. A quinta linha passava da beira dele e ficava no ar. Os tempos, a regra e o bloco `SALA` não mudaram.
- **Por cima do quadro** (só para o dado, com as medidas do desenho: `vergaS7`): a verga, o eixo com as rodas, o friso, e a fenda das hastes, no plano do quadro. O dado atravessava-os. Entre uma peça e outra não cabe um dado, e nenhuma
  faz beirada: em 60 mil lançamentos simulados com a física do jogo, nenhum pousou em cima. A pontaria da lei 1, inteira e no NÃO dela, dá o mesmo de antes nos dez lugares medidos.

## s8 · Roupa no Varal
**Intenção:** o respiro. Entra-se num quintal de roupa estendida, e a primeira pessoa que se encontra é ele, que aponta.
- **As lâminas são lençóis.** As pregas só cavam a caixa que já lá estava, e são planas onde há escrita ou casas de giz. Cordas, pregadores, roupa miúda no alto, o tanque com água, a tábua de esfregar, a pedra de bater e pilhas
  de roupa dobrada. A luz vem de través, para as pregas se lerem.
- **As lâminas dos dois** são planas só onde se escreve; por cima e por baixo têm pregas, e uma bainha cosida embaixo. A dele está mais na sombra do que as outras: o giz dele lê-se desde a porta, sem luz a mais.
- **O caminho.** Quem andava direto até o meio via-a antes de ele apontar. Nenhuma lâmina alta resolvia sem tapar o vão entre os dois. Resolve-se com duas peças: o tanque, baixo (0,8 m), que se vê por cima e obriga a dar a volta
  diante dele; e a «fronha», uma folha ao lado da V3, que a tapa a quem segue para a saída. Nem ele nem ela têm luz a mais, e nenhuma distância da cena mudou.
- **Medido** numa grade de lugares: antes, 3.628 lugares a mais de 3,3 m dele de onde ela se via sem se ter passado por ele; agora 18, todos a menos de 4,3 m, diante dele. O vão dele até ela é o mesmo (58 %).
  `verify_c6_fundo.mjs` ganhou esta prova, e conta as duas peças novas em todas as outras.
- **Colisão acrescentada** (bloco `SALA`: `tanque` e `fronha`) e as caixas das pilhas de roupa.
- **O giz da resposta** foi testado com entrada de verdade, e a mão a tremer até 9 mm: `tools/verify_c6_giz.mjs` (mouse, toque e controle).

## O corte das vizinhas
- **A s6 vista de trás** (autorizado; `c6corrente.ts`, só o desenho): a porta do sul dela tem o mesmo corte das outras (`pelaPorta`), e as marcas das palavras de uma lâmina riscada cortam-se uma a uma (`marcasPelaPorta`, em
  `c6corte.ts`). Os ecos e as lâminas nunca se cortam: são calculados e desenhados como antes.
- **A exceção de raspão.** Uma marca vista quase de fio não se corta: o avanço de profundidade da escrita (`polygonOffset`) cresce sem limite nesse ângulo e põe um ou outro ponto dela por cima da parede. É um defeito antigo;
  ficou, para a imagem ser a mesma.
- **Provado** a 1280 × 720, com as sombras DESLIGADAS, desenhando o mesmo quadro com e sem o corte. 0 pontos diferentes em:
  - a s6 por dentro, 240 posições: nada riscado, L1 riscada (16 delas com três ecos a andar), a comprida riscada, e resolvida. Também contra a árvore de peças de antes dos cortes;
  - a s6 vista da s7, com a porta aberta: 600 posições e olhares sorteados, 27 logo depois de resolver, 90 com a s6 como estava à chegada;
  - a s6 vista da s5: 54 posições com ela resolvida, 54 com L1 riscada (11 com três ecos a andar), 54 com a comprida riscada;
  - a s7 vista da s6 (81), a s8 vista da s7 (75), a s7 vista da s8 (75), já com os últimos retoques das duas.
- **A prova estava incompleta: faltavam as sombras.** Uma peça escondida também deixa de fazer sombra. Com sombras médias, a s7 resolvida dava até 637 pontos numa posição vista da s8. Saiu assim na v418.
- **Resolvido sem escolher entre a sombra e os desenhos** (`src/scene/corteSombra.ts`): o three escolhe o que vai desenhar antes de refazer os mapas de sombra; a peça cortada volta só durante esse passo. A sombra fica certa e a
  peça não custa desenho. Vale em qualquer nível de sombra. (No celular o padrão é «baixas», uma chama com sombra, e não «desligadas».) As lâminas altas da s7 continuam fora do corte, por um ponto que passava por uma junta da pedra.
- **Provado outra vez, com sombras médias, sala resolvida, 0 pontos:** s7 vista da s8 (75) e da s6 (81), s8 vista da s7 (75) e da s9 (72), s2 vista da s3 (87 fechada, 87 aberta), s5 vista da s6 (56), s4 e s5 (54), s9 vista da s8 (62) e da
  s10 (58), s10 vista da s9 (67). Com sombras desligadas: s7 vista da s6 (81) e da s8 (75). A s6 vista da s7 (90) só dá o ponto antigo da s5.
- **Duas portas, dois cortes:** a s9 tem uma porta para a s8 e outra para a s10; só conta a do lado de quem olha. Sem isso, da s8, a porta da s10 escondia parte do friso (21 pontos numa posição).
- **O corredor 6→7: tentado e desfeito.** Com a s6 resolvida, 0 pontos em 153 posições (de 251 desenhos no máximo para 203). Com nada riscado, 18 das 153 davam diferença (até 264 pontos). A regra era desfazer ao primeiro ponto.
- **Dois pontos antigos, da s5:** uma posição no corredor 6→7 e uma no corredor 5→6 dão 1 ponto diferente cada. São peças da s5, pelo corte dela que já existia (`c6retrato.ts`), e não pelo novo. Não foi mexido.

## O custo (desenhos · mil triângulos)
| vista | custo |
|---|---|
| s7, da entrada | 150 a 167 · 27 |
| s7, da alavanca | 83 a 107 · 25 a 27 |
| s7, o quadro | 55 a 71 · 22 |
| s7, a olhar para o norte, com a s6 aberta atrás | 189 na pior de 42 posições (era 230) |
| s6 resolvida, a olhar para a s7, 46 posições | até 249, 30 delas acima de 200 (sem o corte, até 310; na v418, com a sombra errada, 202) |
| s6 resolvida, o canto da entrada (z = −17), a pior de 8 posições | 275 (sem o corte, 347; na v418, 234) |
| s8, da porta | 113 · 48 |
| s8, diante dele, com o vão | 116 · 48 |
| s8, ela | 47 · 27 |
| s8, o canto do sudeste, a mais pesada | 129 · 57 |
| s7 aberta, a olhar para a s8, a pior de 75 posições | 207 |
| soleira entre a s7 e a s8, a olhar para trás | 205 a 235 (eram 285 a 311); cerca de 134 são da própria s7 |
| corredor entre a s6 e a s7, a olhar para o norte | até 251: ali o jogo conta o jogador dentro da s6, e ela desenha-se inteira |

## O que falta (s7 e s8)
- **A soleira entre a s7 e a s8** continua um pouco acima de 200, pelo que se vê da própria s7. **O corredor entre a s6 e a s7** também: o corte foi tentado e desfeito. **A s6 resolvida, a olhar para a s7**, idem, desde que a sombra da máquina ficou certa.
- **Da porta da s8**, o que mais brilha é a frase do lençol do meio, e não ele. Ele lê-se, e mexe-se; e o tanque obriga a passar por ele.
- Celular de verdade: não medido.

## O friso de SEMPRE (corredor da s8 para a s9)
Código: `c6sempreArte.ts` (o relevo e a luz); o lugar, a palavra e a colisão, em `c6sempre.ts`. De `c6retratoMural.ts` usam-se as formas e o desenho da luz.
- **A figura é a segunda.** A primeira (alguém a andar ao pé de uma pedra que se gasta, num friso de pontas partidas) estava bem talhada, mas lida às cegas deu CRESCER, ATRÁS e MAIS. A nova passou às cegas em esboço (SEMPRE em 1º, 55%).
- **Cinco quadros inteiros.** Em todos, a mesma pessoa bate o mesmo pilão, sem mudar em nada; atrás dela, a mesma árvore passa de nua a brotos, a cheia, a perder as folhas, e a nua outra vez.
- **O assunto é a pessoa, e vê-se pelo relevo e pelo tom:** ela e o pilão saem até 5 cm e são o mais claro da laje; a árvore tem 1 cm, e um terço do tom. À volta da pessoa o campo foi rebaixado, e a árvore não lhe toca.
- **Um molde só** para os cinco: a mesma altura de pedra, a mesma luz. Uma túnica curta e cabelo curto; sem manto, nada que lembre o Escrivão.
- **O pilão** reconhece-se pela boca larga e escura, a cintura fina, e a vara de cabeça grossa segura com as duas mãos.
- **Os galhos são os mesmos nos cinco quadros.** Os brotos são pares de folhinhas abertas (nem flor, nem fruto); a queda tem a copa rala, meia despida, folhas no ar e um monte no chão, sem uma bola.
- **O que não mudou:** a laje, a caixa do dado, a palavra e o lugar dela, os dois lados do corredor.

## s9 · Vista Cansada
> A arte da s9 e da s10: aprovada pelo Pedro em 25/12 (v419).
Código: `c6vistacansadaArte.ts`; a sombra e a cal, em `src/scene/sombraLuz.ts`. O bloco `SALA`, a regra (`sombraRegra.js`), as colisões, os tempos e os textos não mudaram; o biombo corre nos mesmos 0,8 s.
**Intenção:** um salão de leitura com as janelas muradas. A luz é a dos fogos, e o que importa é o que eles não alcançam.
- **A sombra lê-se de que fogo vem.** Cada fogo pinta a pedra com a sua luz, que perde força com a distância e respira com a chama; onde dois se cruzam, a sombra tem dois tons, e cada uma aponta para o fogo dela.
- **A cal** é o verde da paleta (`#7fffb0`), chapada e sem brilho. Antes caía no dourado, que é a cor da escrita acesa.
- **O que estourava:** a pedra perto do fogo ia a branco e a vermelho, e a porta e a lousa também. Agora a luz não passa pelas luzes de verdade do motor: é a da regra, com um teto. Nada na sala é vermelho.
- **As duas faixas irmãs.** A da porta e a do leste têm a mesma pedra alisada, a mesma altura, o mesmo peitoril e o mesmo remate, e nada mais na sala tem. Não há nelas risco, marca nem desenho.
- **Os biombos** são lisos, com sapata de ferro; os trilhos veem-se de ponta a ponta. O frio lê-se como braseiro apagado: brasas frias, sem fuligem nova por cima.
- **O que está alto fica encostado às paredes:** janelas, folhas e vigas. Nada novo entre um fogo e as paredes do oeste e do leste acima de 1,45 m.
- **O fio de luz sobre a constelação** (z −13,09 a −13,00) foi fechado pelo `enigmista` em 25/12: a lâmina do norte passa agora 10 cm para lá do fogo f1 (docs/cap6/puzzles.md §10.5).
- **O risco do vão da porta** (3 a 4 cm), do fogo do leste entre o 2º biombo e a lâmina do sul até ao vão da porta, era só de imagem: na
  pedra, o que tapa conta meio centímetro mais (`FOLGA`, em `sombraLuz.ts`). A cal e a regra não mudaram.
- **A frase da lâmina do norte cabe na pedra:** o espaço entre as palavras é um valor opcional da lâmina (`vao`, 0,2 em vez de 0,55 símbolo). As letras têm o tamanho das outras, com uns 18 cm de margem.

## s10 · Mal Contado
Código: `c6malcontadoArte.ts`. O bloco `SALA`, a regra, o relógio de 12 s, as colisões e os textos não mudaram.
**Intenção:** o lugar grande do capítulo. Uma passarela entre uma máquina que conta mal e um campo de dados de pedra maiores do que uma pessoa.
- **O campo.** Dados tombados, meio enterrados no pó, com as covas cavadas e as faces opostas a somar 7. A parede do norte passou a três pilares, e o campo segue mais 3,4 m para lá, até um claro frio com silhuetas (a colisão da parede
  continua onde estava). Só pedra: nada os compara com coisa nenhuma.
- **O que se conta.** As pedras dos cochos são o mais claro do pátio, em roda, sem se taparem. A calha tem beiras baixas, para não esconder o que o cocho diz.
- **O que se segue.** Cada rastro é um rego aberto no chão até às três placas; de cada placa sai uma vareta até ao braço, e o braço tem uma garra em cada ponta, no cocho de onde tira e no cocho a que leva.
- **O peso** está numa coluna com oito dentes e cai um dente a cada clique, nos últimos 0,25 s de cada 1,5 s. Bate no sino, fica 0,5 s no chão e **sobe à vista em 0,7 s** (de 0,5 a 1,2 s depois do sino), a tempo da batida seguinte.
- **As frases das três lâminas cabem na pedra:** letra de 0,42 m e 0,15 símbolo entre as palavras, iguais nas três (`tamanho` e `vao`, opcionais por lâmina; sem eles, 0,5 e 0,55, como em todas as outras). Margem de 17 a 18 cm.
- **A porta** dá para um fecho frio enquanto a s11 não existe.

## O custo da s9 e da s10 (desenhos · mil triângulos)
| vista | custo |
|---|---|
| s9, da entrada | 117 · 26,9 |
| s9, a porta | 70 · 18,5 |
| s9, a parede do leste | 23 · 17,8 |
| s9, o meio | 50 · 21,6 |
| s9, a frase certa, de perto | 64 · 18,5 |
| s9, a frase certa, de longe | 148 · 66,1 |
| s9, a constelação | 24 · 18,5 |
| s9, aberta para a s10, a pior de 67 posições | 236 (sem o corte, 345; 5 posições passam de 200, todas a olhar da ponta do leste para a porta do oeste, com a s8 e a s10 à vista) |
| s10, da entrada | 100 · 38,3 |
| s10, o campo, da passarela | 47 · 49,5 |
| s10, o pátio | 60 a 92 · 37,5 a 52,1 |
| s10, o campo visto do oeste, com a porta da s9 | 104 · 56,1 |
| s10, a pior de 58 posições, com a s9 à vista | 172 |
| s8 vista da s9, a pior de 72 posições | 181 (sem o corte, 280) |

**A sombra ponto a ponto, no celular.** Medido a 844 × 390, sombras baixas, desenho por software (o custo de uma passada da cena):
| | s9 na forma simples | s9 agora | s6, s7 e s8 |
|---|---|---|---|
| a passada toda | 16 a 20 ms | 41 a 47 ms | 59 a 81 ms |
| só a sombra e a luz dos fogos | 2 a 4 ms | 6 a 11 ms | |

Não ficou mais barata do que era: antes a conta cobria só o chão e as duas faixas, e escurecia; agora é ela que ilumina a sala toda, no lugar das luzes do motor. Baixou-se o que dava sem mudar a regra: percorrem-se só os fogos que
ardem e o que tapa agora, nada onde a pedra está de costas para o fogo, e uma divisão por fogo em vez de uma por caixa (de cerca de 11 para 9 ms). A sala fica, mesmo assim, abaixo das vizinhas.

## s11 · Pescoço Duro
Código: `c6pescocoArte.ts` (a pedra, a luz, o castelo, as lajes, a corrente, a mesa), `c6pescocoDentro.ts` (a figura), `c6boca.ts` (a escada do lado do abismo). O bloco `SALA`, a regra, as colisões e os textos não mudaram.
**Intenção:** um castelo de cartas de pedra, visto de baixo e subido por dentro. O olho tem de separar três coisas a qualquer distância: a **rocha** (cortada em blocos, escura), a **carta** (lisa, clara, com filete) e a **escrita**.
- **O que é carta.** Lâminas e lajes são as únicas com a beira da frente clara: de baixo, é esse fio que desenha o castelo. Só a laje tem filete em volta; a lâmina não (moldura em volta de frase quer dizer confirmada).
- **A luz** vem de uma racha no teto e entra pela frente de cada andar. É calculada na pedra e segue as lajes: onde uma caiu, a luz desce por ali. A luz de uma frase fica no andar dela.
- **A laje tombada** abre em doze pedaços tortos, com lascas nos degraus; a que se parte solta-se pedaço a pedaço e deixa cacos encostados ao fundo, fora do caminho. O pó dura três segundos.
- **Os três lances da rocha** (refeitos a 25/12, com o traçado de 12 degraus). Cada degrau tem a quina partida e gasta, mais no meio, onde se pisa; por baixo, um ventre só em rampa, bruto. A beira do buraco é pedra lascada. Leem-se pela beira: quina mais clara que o piso, piso mais claro que o espelho, sombra onde o piso encontra o degrau seguinte. É a luz do alto a descer pelos buracos, contada só dentro da pedra dos lances (`LANCES`): os andares, as lâminas e as paredes não mudaram. O de cima do leste fica um pouco abaixo dos outros, porque o andar dele é o mais escuro.
- **A corrente** corre da argola do alto, pelo teto, até à caixa de ferro por cima da porta. Os elos do alto são abertos e a argola é mais clara: é o que a mão puxa.
- **A figura de DENTRO.** Casa, pote e ovo em corte: invólucro no meio-tom, vão escuro, conteúdo claro. No pote, um monte de grão, que não se conta.
- **A mesa dela** (canto sudoeste do alto). Da beira veem-se só uns papéis claros na parede. De perto, a palavra da nota, que se desfaz de folha em folha até ao glifo. Segue o idioma; nenhuma palavra nova.
- **A escada da boca** é a pedra do abismo, em vinte pedaços de beira partida, com o entulho dos dois lados do pé.
- **O corte.** A figura e a mesa só se desenham de perto do alto; o entulho, só depois de haver; de fora, o que é alto corta-se pela janela da porta (`deForaS11`).
- **Em `c6arte.ts`:** `Luz6` ganhou `antes` e `tapa`, vazios em todas as outras salas (o shader delas não muda).

| vista | desenhos · mil triângulos (960 × 540) | celular (844 × 390) |
|---|---|---|
| da entrada | 73 · 45,8 | 74 |
| o castelo, do poço | 78 · 55,7 | 78 |
| a porta, com a s10 aberta | 142 · 86,0 | 164 |
| a subida | 118 · 84,5 | 126 |
| os andares | 31 a 56 · 48 a 57 | 31 |
| do alto, o poço inteiro (a pior medida) | 201 · 81,6 | 205 |
| a galeria e a figura | 25 a 29 · 47 a 50 | 27 a 29 |
| a mesa | 22 · 31,5 | 22 |
| a boca aberta, com o abismo | 61 · 113,1 | 80 |
| a s11 vista da s12 (só a parte dela) | 28 a 34 (eram 39 a 44) | |

Os triângulos da tabela, menos os da entrada, do alto, da figura e da mesa, são de antes do corte do entulho e do alto: agora são menos.

## s12 · Papel de Seda
Código: `c6papeldesedaArte.ts`. O bloco `SALA`, a regra, as colisões e os textos não mudaram.
**Intenção:** um quarto de pedra quieto, com cinco folhas de pé. A folha acesa é o que mais brilha na sala, e é para ela que se olha; o que chega dela às paredes e ao chão é morno e baixo.
- **A folha** (refeita a 25/12: em dois castanhos chapados parecia couro). A mesma pedra dos dois lados, de beira lascada. Com fogo atrás, a luz nasce onde está a chama e cai em sete tons até à beira escura, pontilhados de um para o outro no próprio material; o último dedo, onde a pedra é um fio, volta a deixar passar luz. Os veios e as fibras são mais escuros contra a luz. A mancha mais clara está na linha entre o olho e a chama, por isso anda com quem anda, e treme de leve. As folhas longe do braseiro ficam mais apagadas. Em volta do talho a pedra é mais limpa e nunca passa do laranja, para a letra se ler igual em todas. Sem fogo atrás, é cinza.
- **A paleta** é a do capítulo com sete tons a mais (`PALETTE_SEDA`, `fundo.ts`, chave 63): três entre a brasa e a chama, quatro de pedra morna. Só nesta sala (`Room.paleta`); as outras não mudam. É a exceção à regra de a paleta não mudar por sala.
- **O talho.** Com fogo atrás, o de cá e o de lá são o mesmo desenho, com a mesma força, e onde se sobrepõem fica o mais claro dos dois (não a soma). A tinta não se desenha por baixo, para o de cá não ganhar contorno.
- **A luz dos fogos é conta:** passa pelos vãos, quase nada através das folhas, e desenha a fila no chão e nas paredes. Riscada uma folha, a luz entra por ali. Onde bate, a pedra aquece; para cima dos 4 ou 5 m volta ao cinza. Vista da 11, fica toda cinza (a paleta de lá não tem os tons mornos). Nenhuma luz de verdade toca a pedra.
- **As figuras da viga,** no acabamento da laje de DENTRO (s11): altura de verdade, borda partida, campo picado. Cinco livros abertos, de páginas curvas, numa sala em corte de pedra em fiadas, com a porta num canto; um dado de quinas roladas entre duas mesas de tábua com veio (a face de um ponto; as outras lisas). A luz delas é a mesma com fogo e sem ele. Dos dois lados, cantaria picada com o filete liso em volta.
- **O quarto:** a parede em folhas de rocha, um degrau partido em volta a uns 5 m, os estratos claros por cima dele (sem texto), o pé húmido, os riscos da água; no teto, quatro nervuras com lajes entre elas.
- **Riscada,** a folha abre-se em onda, a partir de onde o dado entrou, em uns sete décimos de segundo, e deixa a beira em pontos, como as lâminas. O talho some logo no primeiro quadro.
- **O que se gastou:** o chão, mais claro onde se fica em pé dos dois lados da fila e onde se dá a volta.
- **Os ecos** têm quase o dobro dos pontos, para se lerem como gente parada. O lugar e o gesto são os mesmos.

| vista | desenhos · mil triângulos (PC) | celular (844 × 390) |
|---|---|---|
| do patamar | 60 · 40,2 | 67 |
| a fila, da entrada | 49 · 38,2 | 50 |
| a fila, do fundo | 93 · 66,9 | 104 |
| do canto sudeste (a pior) | 140 · 68,0 | 144 |
| uma folha riscada, do fundo | 107 · 68,4 | |

É a passada da cena, sem a do dado e da mão (mais uns 37, na conta do enigmista). Da porta da 11 aberta, a olhar para a s12: 99 a 105.

## s13 · Nem Ninguém e s14 · Passo Curto · as duas lisas (26/12)

> **A arte da s14 APROVADA pelo Pedro (26/12, «Está. Ficou ótima.»): não mexer sem ele pedir.** **A da s13, APROVADA (26/12, «Ficou bom»), depois do retoque:** igual.
Código: `c6brancoArte.ts` (as duas). Os blocos `SALA`, a cena, os textos e as colisões não mudaram.
**Intenção:** a Casa ficou sem palavras. Depois da s12, quente e cheia de letra, uma sala que é uma folha em branco. **A imagem da s13:** um choque de branco, e uma estrada de luz que corre o chão todo até a porta, a única coisa escura. Quem pisa nela vê a própria sombra chegar lá antes. **A da s14:** duas sombras do mesmo tamanho, lado a lado.
- **Uma pedra só,** polida, sem junta, estrato nem marca. O chão sobe e vira parede (raio 0,35 m), a parede vira a outra e vira teto (0,5 m). As arestas que há são as das portas e a da janela. Junto das portas a curva desfaz-se, para o vão cair a direito.
- **A luz** vem de um lado só, de uma lâmina de pedra translúcida rente à parede (o dado quica nela, como na parede). Na s13 é uma página em pé ao lado da entrada (3,15 × 5 m), nas costas de quem chega: a luz entra rasa (cai 0,17 m por metro), corre o chão e acaba numa página inteira, com a porta dentro. O ar dentro dela vê-se um pouco (conta no material: quanto do olhar passa por dentro da luz). Na s14 é quase toda a parede do sul, e a beira de cima da luz na parede do fundo fica à altura dos dois. Anda devagar (uns dois minutos por volta) e nunca muda de lugar.
- **As sombras são conta:** o raio de cada ponto até à janela, cortado por ele, pelo jogador e pelo dado. Só o corpo dele de pé: a mão erguida não faz sombra.
- **O reflexo** no chão é a caixa da sala (paredes, portas, janela, ele), na conta do material, e desmancha-se com a distância. Nenhuma passada a mais.
- **A porta** é uma laje escura e lisa, sem o encaixe pintado, sem lâmpadas no aro e sem a pedra da chave. É a única coisa escura da s13, e a folha, a única de cor de papel: a pedra nunca chega ao creme. A folha é maior que as outras dela (0,26 × 0,36 m) e tem um vinco ao meio: com 0,19 × 0,26, do outro lado da sala era um quadradinho.
- **A paleta** é a do 6 com seis cinzas a mais e sem o cinza morno (`PALETTE_BRANCO`, chave 64), só nestas duas; a s13 tem ainda dois claros e o papel na sombra (chave 65). A segunda exceção à regra, depois da s12.
- **Sem quinas (só a s13):** a 2,6 m de cada quina a pedra começa a virar-se para a outra, na conta da luz, e a sombra de contato e o contorno do motor não tocam nela (`Room.lisa`: a pedra desenha-se com alfa 0, e o pós-processo salta-a; quem está nela continua a tê-los). A s14 ficou como o Pedro a aprovou: a conta dela, letra por letra, e a sombra do motor.
- **O pó dele** (s14): uma mancha rala sem forma. Em anel parecia uma marca.
- **A poeira no ar:** poucos grãos, só dentro da luz, quase parados.
- **As luzes de verdade** ficaram como estavam: só servem a ele, ao dado e à mão.

| vista | desenhos (PC) | celular (844 × 390) |
|---|---|---|
| s13, da entrada | 36 | 36 |
| s13, dentro da luz | 32 | 32 |
| s13, a folha | 31 | 31 |
| s13, a porta aberta | 53 | |
| s13, a olhar para trás, com a s12 | 100 | 100 |
| s14, da entrada, com a s15 à vista | 131 | 131 |
| s14, frente a frente | 126 | 127 |
| s14, do canto do sudoeste (a pior) | 161 | 161 |

Na s14, uns 100 são da s15 em forma simples, que se desenha pela porta aberta; sozinha, ficava entre 25 e 55.
- **O aro** solta-se da parede por uma sombra feita na conta do material (no celular não há a de contato do motor). A parede da entrada e a soleira da saída têm uma folha por cima, 3 a 5 mm à frente: pelas emendas com o corredor viam-se pontos escuros.
- **Os pontinhos** que a parede da s15 deixava por cima da parede da s14 saíram com a arte da s15 (ver lá).
- **As Conversas:** `limiar-a` e `varal-a` a `varal-d` feitos com `tools/conversas_quadros.mjs`, como os outros.

## s15 · Vinte Passos (na tela «Fim da Linha») · a última (26/12)
**Para que servia:** a parede onde a Casa escreveu tudo o que confirmou, do chão ao teto, e a porta que se compõe com pedras soltas. **O que manda no olho:** a porta; depois, a parede acima; depois, a luz lá no alto.
`c6vintepassosArte.ts` (a sala), `c6parede.ts` (a parede escrita), `c6vintepassosFim.ts` (os lances). A luz e a pedra são as do capítulo (`Luz6`, `pedra6`).

- **A inversão.** Na parede, a pedra é escura e a letra é cal. Nas sete pedras da porta é ao contrário: pedra clara, letra em sulco escuro, como os tipos de quem compõe uma página, contra um fundo de ferro quase preto. É a única coisa clara da
  sala, da entrada e da escada. O traço muda com o símbolo (o dado de pontos leva o mais fino, senão os pontos fecham-se), e cada símbolo ocupa a pedra. Posições e tamanho das pedras: os mesmos.
- **A parede é talhada:** a luz vem de cima, a beira de cima do sulco faz sombra e a de baixo pega luz. O que está perto é claro e lê-se; a mais de uns 15 m é textura. A idade (a cal que saiu em lascas) é um ruído só, corrido, igual para todas: nenhuma
  fileira é mais clara, maior ou mais gasta. A s1 continua com o material dela, sem mudar.
- **A lâmina de luz.** O corte que dá para a s1 deita uma faixa em pé na parede do oeste, dos 9 m ao teto. É a mesma conta (`luz15`) na pedra e na escrita. Quando a fresta alarga, a faixa alarga com ela. Não toca nas fileiras de baixo, onde está a resposta.
- **Às escuras de verdade.** O motor repunha a cada quadro o brilho da cal, e a verga do 1º arco e os dois CONFIRMADO da moldura apareciam acesos quando deviam estar apagados. `apagavel()` corta a luz no próprio material: agora só se vê o sulco.
- **O entaipado:** a ombreira que havia, e dentro do vão pedra de todo o tamanho, sem fiada, cada uma com a sua fundura; duas lascas no pé.
- **A guarda** é um corrimão de ferro só, do 1º arco ao alto, com varões e três cabeças nos cantos. No 2º lance os varões são mais raros: é dali que se lê a porta. Medido: seis ou sete pedras à vista em 52 de 54 posições; na pior, 5 (eram 50 e 4).
- **O altar** é o único do jogo sem parede atrás, e a única coisa desta sala que ninguém escreveu: a pedra clara e lisa das sete da porta. Sem ouro nas frestas: a luz branca do capítulo.
- **O fecho.** Cada fileira sai com o pó da junta dela; a fresta abre porque as pedras que a tapam entram na parede; e a porta do norte deita um leque de luz no chão que acaba no altar, com a sombra dele atrás. O corredor atrás dela vai do cinza ao branco.
- **Os pontinhos na s14** eram de duas coisas, achadas escondendo peça por peça: a parede escrita (os topos das fileiras vistos de raspão) e uma letra dos arcos. Agora, de fora, só se desenha o que a porta da entrada deixa ver (na parede, no material; nas outras
  peças, `pelaPorta`). Em oito poses da s14 com a saída aberta, nenhum.
- **As manchas vermelhas e laranja** eram os cinzas do material comum a cair nas cores do fogo da paleta. Com a pedra do capítulo, só há laranja na chama.

| vista | desenhos (PC) | celular (844 × 390) |
|---|---|---|
| da entrada | 94 | 94 |
| a olhar para cima | 31 | 33 |
| do 2º lance | 89 | 92 |
| do alto da escada | 78 | 79 |
| fileiras a sair, do chão | 33 | 34 |
| porta da luz e altar | 58 | 58 |
| do último patamar, para baixo | 125 | 130 |
| **do último patamar, a s1 pelo corredor (a pior)** | **144** | **173** |

Triângulos: 15 a 37 mil.

## O que falta (s9 e s10)
- **Aparelho de verdade:** a sombra ponto a ponto só foi medida em software.
- **De dentro da s9, com a porta da s10 aberta,** ao pé da parede do sul, veem-se três salas de uma vez, e cinco posições passam dos 200 desenhos.

## As frases das lâminas cabem na pedra (25/12)
O espaço entre as palavras é o de toda a escrita da Casa (0,55 símbolo), e a letra vai até 0,5 m: numa lâmina curta, a frase passava das pontas e ficava no ar. Cada lâmina aceita agora `vao` (o espaço) e `tamanho` (a letra), só quando
precisa. Nenhuma lâmina mudou de comprimento.
- **Primeiro o espaço, depois a letra.** Assim as lâminas que se leem juntas ficam com a mesma letra, sem mexer nas vizinhas: d1 e d2 (s2) com 0,2, como a d3 em 0,5 m; e4 (s3) com 0,1; D3 (s7) com 0,05; a do norte da s9 com 0,2.
- **Só onde o espaço não chega:** a d4 (s2) tem 1,33 m de pedra e já tinha a letra menor de todas; desceu de 0,34 para 0,30 m, com 0,05 de espaço. As três da s10 têm 0,42 m e 0,15.
- **A conta** está em `src/scene/laminaFrase.js`, a mesma para quem escreve (`c6kit.ts`) e para quem confere (`tools/verify_c6_frases.mjs`, sem servidor): 10 cm de pedra de cada lado, em todas as lâminas com frase do capítulo. Uma sala nova
  entra sozinha.
- **As que cabiam justas:** a C1 (s2) e a D4 (s7) ganharam `vao` 0,3 (15 e 20 cm de cada lado; a letra é a mesma). A V2 (s8), com 5 cm, ficou como estava: é a única exceção do verificador.

## O que falta (s11)
- **Do alto, a olhar o poço todo,** a s10 e a s11 juntas dão 201 a 205 desenhos.
- **Aparelho de verdade:** a sala só foi medida em software; o shader da luz percorre 24 linhas de luz.
- **A grade** quase não se vê contra o escuro dos andares, do poço: lê-se de perto.

## O que falta (s12)
- **Aparelho de verdade:** só medida em software.
- **As mesas, no celular:** a essa distância o veio da madeira não se vê; ficam o volume e o contorno.
- **A folha mais longe do fogo** fica quase só em dois tons escuros.
- **Ao entrar pela porta da 11,** a pedra morna aparece de uma vez, com a troca de paleta.

## O que falta (s15)
- **As letras da porta, do 2º lance (feito, 26/12):** eram 9 a 10 pontos por pedra no celular. Agora, com ele parado e a mira na porta, o campo de visão fecha em meio segundo até a pedra mais longe ter 16,5 pontos de altura, e volta (0,3 s) ao andar ou ao desviar os olhos. É o `Room.campo` (`types.ts`, `frame.ts`), que a sala responde a cada quadro (`c6vintepassos.ts`, `LE`): conta com as linhas que a imagem tem agora, por isso fecha mais num celular lento e quase nada no PC. Mexe só no campo: a mira, a auto-mira (em graus) e o alcance não mudam. Da metade de cima do 2º lance as pedras veem-se de esguelha, e aí o que falta é largura: lê-se do patamar, do 1º lance e do começo do 2º.
- **O corrimão** passa por cima de uma pedra da porta em parte do 2º lance; um passo resolve.
- **Aparelho de verdade:** só medida em software.

## A gema 4 · a volta a «O Arquivo Alto» (cap. 2, só com `?cap6=1` e o NÃO; 26/12)

`src/scene/rooms/c2arquivoVoltaArte.ts` (as formas); a regra, as medidas e o que se toca continuam em `c2arquivoVolta.ts`. A paleta é a da sala, a do capítulo 2.
- **A intenção:** é uma peça de arquivo como as outras, uma tábua de pedra, só que do tamanho de uma porta. Vê-se de longe que desce; de perto, porquê.
- **A laje:** uma pedra só, sem juntas, de quinas quebradas, mais clara e mais fria que os trilhos. Riscada a prumo nas beiras, onde roça. Em cima dela, uma beira de pó claro, que escorre pela frente: é o que se vê da balança, contra a viga.
- **Os trilhos:** três blocos cada um, juntas calçadas de ferro. No alto, uma lingueta de ferro cai no dente quando a laje assenta, e segura-a. Os dentes são chatos por baixo e inclinados por cima.
- **O que se mexe:** a cada entalhe, pó da cabeça e dos trilhos (um desenho, 2,4 s).
- **O nicho:** a gema pousa em tábuas do arquivo, com duas de pé atrás. A tábua de madeira tem o veio das doze; a arder, tem chama e luz, e deixa cinza. A luz da gema é 30 % da de sempre: entre dois trilhos, a pedra estourava em branco. Nenhuma luz ali antes de a tábua sair.
- **No pé da estela:** duas pilhas baixas de tábuas, em cima do pé dela, com a barreira delas (16 cm; longe da laje e do caminho).
- **Papéis:** nenhum. O arquivo dos Contáveis é de pedra e madeira; papel, nesta Casa, só o dela.
- **A passarela da Biblioteca** (`bibGiz.ts`): os 66 cm ao lado da mureta do giz são o único caminho para o Arquivo, por isso não se taparam, alargaram-se: com o Atravessar, a ponta da mureta está partida e a passagem tem 89 cm. Sem a chave, é a de sempre.
- **O custo:** a peça toda são 22 desenhos. Da balança, 195 a 230 (PC) e 220 (celular). Das costas da estela, 810 a 1.280: uns 740 são da Biblioteca, que o motor desenha quando se olha dali para a entrada. Já era assim na sala publicada, e não se mexeu nisso.
