# Capítulo 5 · Deslizar · a arte (quadro de estilo, proposta do `cenografo`)

> Só para ver: `?vitrine=cap5` (`src/scene/rooms/cap5estilo.ts`; peças comuns em `src/scene/fundo.ts`). Fora do jogo, sem puzzle, nada salvo.
> Captura: `capitulos/cap5.png` na pasta de rascunho da sessão (1600×900, a vista `meio`).

**«O abismo polido».** Perto do centro a Casa já não foi construída nem escavada: foi **gasta**. Algo escorregou ali por tanto tempo que a rocha
ficou lisa como espelho. O quadro mostra, do alto da borda de uma calha natural polida (com os **dois sulcos** de quem desceu por ela mil vezes:
os trilhos da face, como relevo e não como peça de puzzle), a descida em curva até um **lago parado que espelha de verdade** (`Reflector` do
Three.js: o braseiro, a laje e ela aparecem de cabeça para baixo na água); na ponta da calha, a pedra redonda que desceu e parou. Do outro lado,
numa laje lisa, o braseiro aceso e **o Escrivão de pé** (o modelo de hoje, inteiro: o manto só se desfaz depois da nota), a coisa de mais cor do
quadro sem fazer nada; atrás dela, a fenda por onde se segue, com o **título a giz** em cima (os autos já escritos, F5 s4; as palavras postas
são só para ver o lugar, o texto é do narrador). Lâminas de rocha polida sobem do lago e somem no escuro; uma tocha numa delas, a meia descida.
**Paleta** (`PALETTE_CAP5`, 32 cores = 15 de pedra + as 17 que nunca saem): violeta frio do preto ao claro do polimento, e a pedra acesa pela
chama passa por um malva e três terracotas apagadas (sem elas a pedra violeta acesa caía no vermelho do fogo e fazia um anel vermelho em volta
de cada chama; ainda sobra um pouco, no fundo, atrás do braseiro). A direção pedia ~25: com as 17 da gramática (fogo, dourado, marfim, ela, cal)
não cabe; sobra pedra para 15. **Luz:** só fogo (braseiro e uma tocha), mais um preenchimento frio e fraco de cima, para o polido pegar o
violeta; nenhum furo (do 5 em diante não há). **Não testado:** desempenho do espelho no celular (o `Reflector` desenha a sala duas vezes; numa
sala de verdade, um espelho por sala, pequeno, e a opção de desligá-lo na qualidade baixa). [DECIDIR] o espelho de verdade (mais bonito, mais
caro) ou o reflexo falso da Cisterna do capítulo 1 (barato).

---

# A sala 4 («Fim do Mundo») e o abismo visto dela · 23/12

**A intenção.** Um lugar de parar. Quem entra pelo leste vê primeiro o vazio à esquerda, com o giz brilhando do outro lado; a pedra gasta leva até a borda. O frio sobe do abismo; o único fogo da
sala está no fim, em cima da escada do atalho.

## Os sete títulos
Na tela pequena do jogo (180 linhas numa janela de 960 × 540), um metro a 28 m dá uns 5 pixels. Com 1,25 m, o símbolo tinha 6. Agora os símbolos têm de 3 a 3,7 m (o de FICAR, 6,6 m, porque só risca o
terço do meio da célula), o traço quase não falha (`longe`, em `inscription.ts`), o giz não perde a cor na névoa e a pedra atrás é lisa e mais escura (`lousa`, em `abismo.ts`).

| boca | título | tamanho na tela, em pixels do jogo (largura × altura da célula) | de onde se lê |
|---|---|---|---|
| s6 | FICAR | 16 × 24 a 12 × 30 | da ponta leste até x -5; no extremo oeste fica de lado |
| s8 | ESPERAR | 15 × 17 a 21 × 21 | da borda inteira; o anel de FICAR fecha-se em 960 × 540 |
| s12 | ALGUÉM | 13 × 15 a 17 × 16 | da borda inteira |
| s13 | VIR | 11 × 13 a 17 × 16 | da borda inteira |
| s14 | POUSAR | uns 12 × 11 | **só da metade oeste** (x < 0): a leste, a própria calha tapa a porta e o título |
| portão do 6 | PEQUENO | 11 × 12 a 12 × 14 | da borda inteira; melhor do leste |
| boca do 6 | DENTRO | 12 × 12 a 15 × 13 | da borda inteira |

- **Dois ficam ao lado da boca, e não em cima.** O da s14, porque em cima a calha o escondia de quase toda a borda. O da boca do 6, porque ali passam as calhas do dado da s12
  (`tools/verify_c5_pista12.mjs` lê `TITULOS` e confere).
- As posições e os tamanhos moram em `TITULOS`; o traço e a célula, em `TRACO` e `CELULA` (`rooms/c5abismo.ts`).

## O fundo
- A névoa começa a 27 m e fecha a 39,2 (eram 19 e 38,5): o fundo está a 28.
- O lago é a mancha mais clara lá embaixo, com a linha da água desenhada na pedra; a calha é clara e quase cinza (no violeta cheio, o brilho caía no roxo que é só dela); o portão do 6 tem o fundo claro e as
  barras escuras contra ele. Só luz fria: os quatro braseiros continuam apagados.
- **Os pontos cor-de-rosa** eram duas coisas: as brasas apagadas, que têm um vermelho próprio, e a pedra acesa de perto, que passava do laranja. As brasas ficam sem brilho enquanto o fogo não
  acende, e o quente da rocha para entre a terracota e o ouro.
- **Os ecos:** três de pé na margem do leste e um sentado na ponta do monte, em pedra seca, de frente para a água. A oeste não há pedra seca. São um quarto maiores que gente; a s13, de perto, decide.

## A beira
- **O chão** tem a faixa gasta de porta a porta, que se abre até a borda, e três lugares onde mais se parou. **O fio d'água** brota do pé da parede, corre num rego e cai da borda, desfazendo-se.
- **Quem passou:** um banco de rocha com dois assentos gastos e uma manta enrolada; e uma pilha de quatro pedras na beira. Mais nada.
- **O atalho:** degraus claros no meio, a boca redonda como as do abismo e, por ela, a cantaria do corredor da cidade. A tampa da s1, por baixo, tem travessas, e a luz da sala passa pelas frestas enquanto está fechada.
- Os dois cantos têm um pilar de rocha, que fecha a junta com a parede do abismo.

## O que falta
- A porta do oeste acaba numa luz amarela chapada enquanto a s5 não existe: é o ponto mais claro da sala.
- As calhas do lado de lá da parede do oeste ficam atrás da queda para quem olha do leste da beira; do meio (x 0) para o oeste se veem inteiras.

## As calhas do dado (a pista da s12, em `abismo.ts`)
- **O traçado é o da ficha** (`docs/cap5/puzzles.md` §12, bloco CALHAS), copiado em `NOS` e `CALHAS`: se mudar lá, muda aqui. 60 cm de largura, a 30 cm da rocha, nunca a mais de 36 cm dela.
- **O que se lê a 30 m é a borda**, grossa e clara; o rego é escuro. Todas têm a mesma pedra, a mesma largura e o mesmo desgaste: nada diz qual é a certa. No sul e no canto, onde a luz da queda quase
  não chega, a pedra é mais clara por igual. É mais clara que a rocha e menos que o giz dos títulos.
- **A rocha em volta** é alisada e escurecida (`daPista`): nenhum sulco da rosca corre junto delas.
- **As três pontas partidas** acabam em dentes meio metro antes, com o último caco solto, meio caído. As três iguais.
- **A fresta** é um vão de 50 cm com o fundo preto. O cotovelo dela não se vê: é da sala do parapeito.
- **Os quatro braseiros** ficam em nichos de 1,3 × 1,05 m, no pé dos quais a calha passa. São tigelas de pedra clara: a coluna de ferro das outras salas, escura, sumia no vão. Apagados, não brilham.
- **A boca do tobogã** está fechada com pedra na face de dentro; na vitrine (`?vitrine=abismo`) continua aberta, para se andar nela.
- Nenhum aparelho de verdade foi medido.

---

# A sala 3 («Frio nos Pés») · 23/12

**A intenção.** A sala de pesar. A rocha é a mesma das duas primeiras, mais fria e com menos fogo; no fundo dela, uma balança do tamanho da parede. Quem entra vê primeiro a balança e as pedras; o
chão liso as espelha. As formas estão em `rooms/c5balanca.ts`; a sala, o puzzle e a física, em `rooms/c5frionospes.ts`.

## A balança
- **É uma coisa só com a porta:** um espigão de rocha desce até o arco e segura o eixo; o travessão de ferro é fundo no meio e fino nas pontas; em cada ponta, uma corrente, um quadro de ferro e o prato.
- **A palavra está no quadro**, com 0,98 m, e anda com o prato (eram 0,4 m, embaixo dele, no vão que o jogador precisa ver).
- **O nível se vê por coisas paradas:** a banqueta de pedra atrás de cada prato (no nível, a borda do prato e a dela são uma linha só) e o veio reto do espigão (no nível, o fiel de bronze o
  cobre; os dois estão quase encostados, para se cobrirem também de quem olha de lado, do patamar). Com um de
  diferença, os quadros ficam 0,62 m desencontrados. Nenhuma marca diz até onde se pode pender.

## As pedras
- **São o que há de bruto:** lascadas, cinzentas, todas do mesmo tamanho, enfiadas numa corrente. São a coisa mais clara da parede, e a rocha atrás delas é mais escura (`FUNDO`).
- **De uma à outra são 0,52 m** (eram 0,43): o vão de 14 cm é o que as separa a 16 m. A pedra de baixo de cada cacho está onde estava; o tempo de queda é o mesmo. São mais altas que largas, para
  sobrar parede entre um cacho e outro.
- **O sétimo cacho** está no mesmo lugar, um pouco mais escuro que os outros e sem luz. A curva do alto da parede do sul ficou menor (`altoS`), porque a rocha engolia a segunda pedra dele.

## O chão
- **Espelha a balança** (`espelho`, em `chao5`): o raio devolvido até o plano dos cachos, numa conta do shader, sem desenhar a sala outra vez. As pedras que caem caem também no reflexo. Na qualidade
  baixa não há espelho.
- **Os marcos dos pinos:** o nome de cada cacho está numa pedra baixa e inclinada, no mesmo lugar de antes. No graybox o número ficara de pé, meio enterrado no chão.
- **O pino** afunda na gola quando a luz chega, e a corrente do cacho, sem peso, foge para o teto.

## O frio e quem passou
- Duas tochas (eram quatro), nenhuma perto da balança; a luz da pedra é mais azul. O bafo do jogador sai a cada cinco segundos, pequeno e embaixo na vista.
- No canto do nordeste, um fogo morto na pedra nua, com uma manta e um pano dobrado. Um pano dos pés está posto a secar no parapeito da entrada.
- **Os ecos** descem pela calha da parede do leste, do norte para o sul, para o lado do abismo. A peça é a mesma da s1 e da s2, posta num grupo girado e espelhado.

## O que se mediu
- **Contar as pedras:** do patamar e do pé da corrente contam-se os seis cachos em 844 × 390, com 195 linhas de imagem; com 130 (a imagem mais grossa, quando o aparelho é lento) também, mas CRIME UM e DOIS
  quase se tocam vistos do patamar.
- **CRIME e PENA** leem-se dos dois lugares. **Os números dos marcos, não:** são pontos, e só se leem de uns 4 a 5 m. Quem está longe reconhece a palavra e tem de andar até o marco.
- **Desenhos por quadro:** no máximo 244 nas vistas medidas; o limite é 900.

## O que falta
- Os sons: feitos (`docs/cap5/som.md`). O bafo não soa.
- Nenhum aparelho de verdade foi medido.

---

# A sala 5 («Ferro-Velho», chave «Ferrugem») · 23/12

**A intenção.** O depósito das calhas gastas da Casa. Alguém montou uma máquina com o que sobrou, e ela ainda obedece. Quem entra vê do patamar a máquina inteira, acesa; o resto da sala fica na penumbra.
As formas e a matéria estão em `rooms/c5sucata.ts`; o puzzle, as posições e o movimento, em `rooms/c5ferrovelho.ts`. O bloco SALA não mudou.

## A matéria
- **Um material só para tudo** (`ferroVelho`): cada peça diz do que é feita (ferro, ferrugem, polido, madeira, preto, pano). Dali saem a quina lustrada, a ferrugem que escorre e o veio da madeira.
- **A cor separa as funções:** o que se mexe e leva bola é ferrugem, quente; o que segura é ferro frio e escuro; o que a mão, a corrente e a bola gastam é claro.
- **A cor volta sempre para duas rampas da paleta.** Solta, a ferrugem caía no laranja do fogo e no dourado da escrita, e o ferro claro no roxo que é só dela.
- **Sem `MeshPhong`:** com ele, a máquina custava quatro vezes mais por quadro no celular emulado. O lustro é cor.

## A máquina
- **As calhas moram em duas correntes sem fim**, uma de cada lado, entre rodas dentadas. A que a frase manda avança até a corrente da frente e anda com ela; as outras vão pela de trás, para o lado contrário.
- **O movimento** dura o mesmo de antes (1,9 s): ela se solta com um tranco, avança, anda, recua e assenta, com duas quicadas; cai pó de ferrugem das pontas da travessa. As correntes correm elo por elo; nenhuma estica.
- **As bolas** ficam em garras que se abrem um instante antes da queda. A que erra e é maior que a taça bate no aro e pula para os cacos; a menor passa direto.
- **As grades** têm travessas em U, para nenhuma bola as atravessar. Os vãos (0,20 e 0,35 m) são os mesmos; as travessas são 1 cm (estreita) e 1,5 cm (larga) mais grossas, porque no celular sumiam.
- **A manivela** gira enquanto a frase acontece; quando se recusa, dá um tranco curto e volta.
- **As trancas** ficavam dentro da pedra do arco e não se viam. Agora são três ferrolhos em cima da porta, cada um com o cabo que vem da taça dele.
- **O contrapeso** são três lingotes; a corrente dele enrola num tambor grande, e a da portinhola num pequeno, no mesmo eixo.

## O que estava fraco e foi consertado
- **A tecla ZERO:** o anel é mais fino, com o buraco preto, e aceso fica dourado sem o halo das outras (`anelDaTecla`, `anel`). Em 844 × 390 o buraco se vê aceso e apagado.
- **A tábua da frase** agora fica quase deitada, logo atrás das teclas. Do chão, veem-se a calha de baixo inteira e o pé da torre. As taças, a 1,12 m, continuam atrás da bancada para quem está no chão; no painel se veem.
- **A caixa de colisão atrás da bancada** saiu com a tábua: a passagem entre a bancada e a máquina ficou mais larga.
- **A portinhola** deixou de ter uma faixa clara de parede em volta e, embaixo dela, uma fresta clara. Há mais duas chapas parecidas encostadas ali perto.

## Em volta
- No oeste, chapas encostadas, uma roda partida e correntes em ganchos; no canto, o monte de cacos; no norte, um cavalete com calhas guardadas; no leste, lingotes; no teto, uma talha que mal balança.
- **Quem passou:** um lingote virado, com uma manta dobrada e uma vela gasta, de frente para a máquina; e o caminho gasto no chão, da escada à bancada, à alavanca e à porta.
- **A luz:** as duas tochas da parede da máquina foram para as paredes dos lados, fora do quadro do painel. Nenhuma luz nova com sombra.

## O que se mediu (emulado, a mesma máquina, antes e depois)

| vista | desenhos antes → depois | triângulos antes → depois | tempo por quadro, PC | celular |
|---|---|---|---|---|
| entrada | 387 → 382 | 37 mil → 108 mil | 99 → 100 ms | 48 → 38 ms |
| de frente | 275 → 272 | 30 mil → 80 mil | 106 → 91 ms | 37 → 29 ms |
| de perto | 172 → 165 | 26 mil → 66 mil | 104 → 80 ms | 26 → 26 ms |

Os tempos são de um navegador sem placa de vídeo, com a máquina ocupada: servem para comparar, não como medida do jogo.

## Os sons que faltam (para o `sonoplasta`)

| momento | onde (x, y, z) | o que é |
|---|---|---|
| a tecla afunda, a tecla volta | a tecla, (0, 1, -4,3) | ferro no soquete, curto |
| a manivela gira (1,9 s) | (-3,4, 1,1, -4,5) | catraca pesada, junto da frase |
| a manivela se recusa | o mesmo lugar | um tranco seco; hoje é o de uma tranca |
| a calha se solta (0 a 0,2 s) | (0, altura dela, -1) | o gancho que larga |
| as duas correntes correm (0,4 a 1,5 s) | (±4,26, 4, -1) | elos na roda; hoje é `chainRun` |
| a calha assenta (1,86 s) | (0, altura dela, -1) | peso no encaixe, e o pó que cai |
| o contrapeso chega ao dente (1,2 s por dente) | (-5, 4,6 menos 0,95 por dente, -0,55) | corrente curta e a pancada |
| a garra abre | em cima da bola, y 6,6 | um estalo, 0,14 s antes da queda |
| a bola rola | anda com ela | na chapa, contínuo; na grade, um toque por travessa |
| a bola bate no aro e pula | a taça, y 1,1 | o aro que soa |
| a bola cai nos cacos | (coluna, 0,4, -1,8) | chapa solta |
| a tranca sobe | (7,9, 3,9, -4) | ferrolho longo |
| a talha balança | (-4,7, 7, -12,6) | um rangido raro, quase nada |

## O que falta
- A parede do norte e a do leste são simples. É de propósito, para a máquina ser o que se vê.
- No celular, a placa da calha DOIS e a da sem nome quase se tocam na imagem mais grossa. Já era assim.
- Nenhum aparelho de verdade foi medido.

---

# A sala 6 («Água Parada») e a varanda 5→6 · 23/12

**A intenção.** A água encheu esta sala muitas vezes e parou aqui. Quem chega vê, do alto, uma luz só, a fenda escura embaixo dela e ele em pé na frente, duas vezes: em cima e na água.
A forma, a pedra e a luz estão em `rooms/c5aguaparadaArte.ts`; o que se pisa, as caixas e a cena, em `rooms/c5aguaparada.ts` e `rooms/notaCena.ts`. Posições, tempos e fases da cena não mudaram.

- **A pedra:** a volta da sala é uma malha só, de cantos redondos, cavada no nível da água e fechada em abóbada, com duas colunas gastas do lado norte. Seis linhas claras dão a volta: são as águas antigas.
- **A luz:** uma racha no alto do oeste. Ela cai na laje, volta da água para o teto e deixa o canto da entrada na penumbra. A única luz de verdade é curta, sem sombra, e serve para ele. Uma tocha só, na sacada.
- **O roxo vivo é só dele.** O claro da pedra é quase sem cor e para no lavanda: acima disso a paleta só tem o creme do fogo.
- **A fenda** é escura logo depois da boca, e mais larga no desenho do que na colisão: é ela que recorta a figura dele no celular.
- **O chão** tem um caminho mais claro, da escada à porta, que passa por onde a folha para.
- **Quem passou:** uma argola com um resto de corda, na coluna, no nível de uma água antiga; na beira, um côncavo de joelhos e uma cuia. Mais nada.
- **O reflexo** de verdade agora existe também no celular, só nesta sala (`Espelho`, 3º parâmetro, em `agua.ts`); na qualidade baixa, não.
- **A sala é girada no mundo:** o desenho da pedra passa por `uGiro` para as coordenadas dela. Sem isso, a luz e o caminho caem no lado errado.

## A varanda 5→6
Coube na planta sem mudar porta, caixa nem andar. A pedra já existia no abismo (`varandaGeo`); faltava o jogador andar nela. Está em `rooms/c5varanda.ts`:
- o corredor da porta da s5 acaba em 0,96 m (`curto`, em `kit.ts`) e o caminho passa a ser o da galeria (`pts`, em `connector.ts`);
- o abismo só se desenha com a porta aberta ou de dentro dela (`quando`, nas `views`); a s5 e a s6 só se veem uma da outra de dentro dela (`vistaSeguinte`);
- o dado que passa por cima do peitoril cai no abismo e volta para a mão. Ninguém cai;
- dali se leem títulos a giz já aprovados (ESPERAR, POUSAR) e o começo das calhas, como o `verify_c5_pista12` já contava.

## O que se mediu (emulado, PC, com o reflexo; desenhos / triângulos)

| vista | antes | depois |
|---|---|---|
| quem chega | 183 / 76 mil | 121 / 30 mil |
| da sacada | 127 / 13 mil | 119 / 29 mil |
| da margem, para ele | 51 / 11 mil | 44 / 27 mil |
| da margem, para a entrada | 312 / 107 mil | 124 / 110 mil |
| a varanda, da ponta sul para o norte (a pior) | não havia | 344 / 225 mil |

O celular emulado, com o reflexo ligado, dá os mesmos números; antes ele não foi medido. O tempo por quadro não foi medido.

## Os sons que faltam (para o `sonoplasta`)
- **A varanda:** o ar aberto e a queda d'água do abismo quando o jogador está nela (`VARANDA.dentro(x)`, x da s5). Hoje ela soa como a s5, com a queda abafada.
- Os passos na galeria: pedra gasta, sem as chapas da s5.

## O que falta
- Da entrada, no celular, ele tem uns 13 pontos de altura: lê-se a figura, não o gesto. O gesto se lê da margem, onde a cena acontece.
- Os cantos do sul são quase retos por causa das portas, e a parede do leste é a mais simples.
- Nenhum aparelho de verdade foi medido.

# A sala 7 («Boca Seca») · 23/12
**Para que servia:** a bica da Casa. A água saía de uma boca redonda no alto da parede do sul, caía numa bacia, corria por uma calha e sumia num ralo ao pé
do patamar. Ali se enchiam cântaros. Parou, e ninguém mexeu em nada. O puzzle e as colisões ficam em `rooms/c5bocaseca.ts`; a arte, em `rooms/c5bocasecaArte.ts`.

- **A boca** (o ponto focal): um túnel preto com aro de pedra clara, dentes de calcário e uma língua de calcário até o chão, onde a água descia. O único
  movimento é um fio de pó que cai dela. O nome da sala se lê da entrada, sem texto.
- **O seco:** a mesma pedra do capítulo, sem brilho e com menos violeta; cinco riscos de sal nas paredes (os níveis da água, cada um mais baixo);
  na bacia e na calha, lama partida e sal nas beiras. A bacia afunda 34 cm e a calha 17: anda-se por dentro, e o dado também.
- **A parede das pedras:** lisa, escura, sem sal (os riscos somem antes dela). Com a pedra no alto, o lugar dela é só preto.
- **As seis pedras:** lascadas nas beiras, cintas e duas correntes cada, que sobem com ela. O corpo é mais escuro que o das outras placas: é o que mantém
  aberto o miolo do ZERO, que se lê anel de perto e do meio da sala.
- **Fogo:** a lamparina do trilho e duas tochas. A do sul foi para x -2,9, longe das pedras.

# A sala 8 («Com Licença») · 23/12
**Para que servia:** uma antessala, onde se esperava a vez. Por isso o chão polido, a parede lisa do leste e a faixa gasta ao lado dela. Num canto, tocos de
vela de quem esperou. A arte fica em `rooms/c5comlicencaArte.ts`; a cena (`licencaCena.ts`) não mudou em lógica, fases nem tempos.

- **O chão** é uma malha só. As juntas são conta no material: 3 cm, e nunca menos de um pixel, para se contar casa a casa de longe. O polido devolve as pedras, os
  tocos, a pedra da porta e a janela (conta no material, sem desenhar a sala outra vez; na qualidade baixa, não há esse reflexo).
- **O que anda é claro e de quina reta; o que não anda** é toco de rocha da cor da parede.
- **A janela do norte** mostra o abismo por conta no vidro (a parede de lá e o fogo da sala 4, no lugar certo): nenhuma sala a mais se desenha. De fora ela já
  existia, com o ESPERAR; conferida da beira.
- **A parede do leste** é de lajes de 1,1 m, lisas, sem relevo. A que se abre tem o tamanho, o tom e a junta das vizinhas. Três coisas a denunciavam e saíram: a
  fresta em volta (o contorno do desenho a riscava de preto), a sombra na junta e a luz direta. Por isso **essa parede não recebe luz direta**: só a da janela.
- **Por dentro da laje:** um vão escuro com arco e três degraus que sobem. Só se desenha com ela aberta.
- **O rego gasto** vai de onde ele espera para o norte, fora do tabuleiro, e se desfaz aos poucos, sem ponta que mostre a laje.

## O que se mediu nas duas (emulado, PC; desenhos / triângulos)

| vista | antes | depois |
|---|---|---|
| s7, quem chega | 136 / 16 mil | 129 / 56 mil |
| s7, as seis pedras | 213 / 12 mil | 193 / 56 mil |
| s7, de perto | 137 / 9 mil | 121 / 49 mil |
| s7, de volta para a entrada | 199 / 27 mil | 197 / 59 mil |
| s8, quem chega | 80 / 9 mil | 69 / 12 mil |
| s8, ele | 47 / 6 mil | 35 / 8 mil |
| s8, a janela | 45 / 9 mil | 30 / 12 mil |
| s8, a porta | 139 / 11 mil | 127 / 52 mil |
| s8, para o oeste (a pior) | 228 / 17 mil | 211 / 63 mil |

As duas últimas da s8 incluem a sala 7, à vista pela porta. O tempo por quadro não foi medido.

## O que falta
- Nenhum aparelho de verdade foi medido. O reflexo da s8 é conta por pixel: se pesar no celular, é o primeiro a desligar.
- Os triângulos da s7 triplicaram ou mais (as pedras lascadas, as correntes e o chão com relevo). Dá para cortar nas correntes.
- s7, da entrada: as pedras ficam de lado e só se leem quando se entra.
- s8: da entrada ele aparece pequeno, meio tapado pela pedra da porta. Do meio da sala, os tocos do canto o tapam da cintura para baixo até ele andar.

---

# A sala 9 («Bem Encerado») · 23/12
**Para que servia:** é o relógio da Casa. Alguém parece cuidar dele: nada tem pó, o latão brilha, o fogo de cima está aceso. Não há pano, escova nem pegada: a legenda («Alguém cuida
disto.») é um palpite errado. A arte fica em `rooms/c5bemenceradoArte.ts`; o puzzle e as colisões, em `rooms/c5bemencerado.ts`.

- **Os tambores** (o ponto focal): a carcaça de ferro fecha tudo menos uma face, um mostrador claro com o número escuro. O claro é igual nos quatro, sempre, e se lê em qualquer luz; no escuro da
  Casa apaga-se com o resto. O ZERO é um anel com 31 cm de vão. Os números cresceram 15% (de 0,52 para 0,60 m) e os pontos ficaram mais separados. Antes, por trás e de cima, viam-se as outras faces.
- **A roda de seis dentes**, de latão, do lado de fora de cada um, gira com ele.
- **O martelo:** quando um tambor cai de CINCO em ZERO, um martelinho de latão em cima dele bate uma vez (também quando os tambores rodam sozinhos, na chegada e depois da recusa). É a mesma coisa que o som já dizia, no mesmo instante, para quem joga sem som. **Para o `enigmista` conferir.**
- **O chão:** lajes escuras de junta fina, enceradas. Devolve os tambores, a estela, as paredes e as chamas (conta no material; na qualidade baixa, só as chamas). As faixas são o mais claro dele.
- **A parede** é polida até 2,35 m, numa linha reta demais para uma mão. Dali para cima é a rocha das outras salas.
- **O parapeito do patamar** é vazado (era uma mureta cheia, que tapava a máquina de quem entrava). As caixas que seguram o jogador e o dado são as mesmas.
- **A luz:** uma coroa de latão com três chamas em cima da máquina, e uma tocha a mais, ao lado da porta. Os relevos passaram para a pedra escura, para o traço se ler.
- **As duas correntes** seguram (ou seguravam) a mesma pedra bruta da s2.
- **A frase da laje do nicho**, com seis símbolos, passava da quina do patamar mesmo com 0,25: ficou com 0,24 e 20 cm mais para o leste.

# A sala 10 («Sofá», chave «Encosta») · 23/12
**Para que servia:** para sentar. É o único lugar do capítulo em que o fogo aquece a pedra. A arte fica em `rooms/c5encostaArte.ts`.

- **O quente:** em volta do sofá a pedra é terracota; a uns 7 m volta ao violeta (conta no material). Nas outras salas do capítulo o fogo não faz isso: aqui faz de propósito.
- **O fogo de chão**, na frente da ponta do sul, no lugar da tocha que ficava em cima dele. Ilumina o sofá inteiro, de lado; a fila não tem luz própria nem fica mais clara que o resto. Fica fora do caminho da
  entrada à saída. Está aceso desde sempre: não é peça de puzzle.
- **O sofá:** uma folha só de pedra, com dez lugares gastos, nenhum igual ao outro (um é de criança). No chão, a faixa dos pés de quem se sentou.
- **A laje dele** é escura, sem moldura, de beira gasta, com a mancha do giz que a manga já apagou. É ela que faz a letra ler.
- **O teto** desce em curva de 3,3 m; a sala continua do mesmo tamanho.
- **Quem passou:** duas cuias no chão, perto do fogo, e uma manta no braço do norte (na 2ª rodada, de lã crua e clara). Mais nada.
- **As casas de pontos** são as mesmas da s7, sem mudança.
- **Em `sofaCena.ts`, só a aparência do giz dele:** o traço dos símbolos é mais grosso e quase sem falha (`longe: 3.4`), a palavra gasta vai de 5 para 7 de grossura, e os dois são mais brancos e menos laranja
  (`branco`). Tamanho, lugar, tempos e lógica: os mesmos.
- **Corrigido de passagem:** do lado do sul do patamar, o corpo do jogador entrava na pedra ao descer pelo degrau. Os lados do patamar e dos degraus agora seguram.

## O que se mediu nas duas (emulado, PC, 960 × 540; desenhos / triângulos)

| vista | antes | depois |
|---|---|---|
| s9, quem chega | 192 / 17 mil | 118 / 27 mil |
| s9, do patamar | 152 / 14 mil | 76 / 23 mil |
| s9, da alavanca | 217 / 14 mil | 180 / 33 mil |
| s9, os relevos | 157 / 14 mil | 157 / 22 mil |
| s9, de volta para a entrada (a pior; inclui a s8 pela porta) | 322 / 32 mil | 286 / 54 mil |
| s10, quem chega | 85 / 9 mil | 91 / 17 mil |
| s10, o sofá | 55 / 8 mil | 53 / 13 mil |
| s10, de perto | 39 / 6 mil | 35 / 10 mil |
| s10, de volta para a entrada (a pior) | 226 / 17 mil | 149 / 37 mil |

As da s10 são de antes de a s11 existir. Com ela atrás da porta aberta, quem chega vê 176 / 26 mil. O tempo por quadro não foi medido.

## A segunda rodada da s10 · 24/12 (o Pedro: «a qualidade só subir»)
- **Sentado, ele se lê sentado.** De frente, a túnica caía da cintura ao chão como um cone. Agora: os joelhos vão à frente e se abrem, a barra cai do joelho, os sapatos aparecem adiante, a luz bate em cima das coxas e
  o pano escurece do joelho para baixo, o banco se vê dos dois lados, e uma sombra no assento anda com ele. É a opção `pose.colo` (`scribe.ts`) com `makeScribeRig({ colo: true })`, que só esta cena liga.
- **Deslizando,** os pés e a saia vão com ele. Antes ficavam para trás, e a saia subia para cima do banco com os sapatos soltos no chão; a chave esticada de lado era disso. Para escrever, quem se vira para a
  parede é o tronco (`pose.peito`); as pernas ficam.
- **O pano:** `verify_escrivao_pano.mjs` ganhou a cena `sofa` e duas poses paradas. Todas as outras cenas dele deram os mesmos números de antes, linha por linha.
- **A laje dele** é uma lousa usada: beira gasta que pega a luz, pó juntado embaixo, restos de traço, e um toco de giz no alto do encosto. O meio fica escuro e limpo, que é onde a resposta se lê.
- **A manta** virou lã crua, clara e fria, com pregas, listras e franja, amontoada no assento. Regra: nada vermelho no banco além da chave dele.
- **De longe** a roupa dele clareia (a partir de 5 m), e o vulto sai da parede.
- **A meia-lua na 4ª casa** era a sombra dele, parada onde ele esteve: o mapa de sombra só se refazia quando o jogador ou o dado se mexiam. `Emitter.mexe` (`kit.ts`, `lights.ts`) deixa a sala pedir a sombra de novo.
- **O fogo da s10** só pede sombra com o jogador na sala. Da s9, ele disputava a vaga com uma tocha, e a cada troca o quadro ia de 287 para 489 desenhos.
- **s9:** os catorze degraus são dois desenhos.

| vista (960 × 540, emulado, desenhos / triângulos; a s11 já existe) | antes | depois |
|---|---|---|
| s10, quem chega | 176 / 26 mil | 192 / 43 mil |
| s10, o sofá | 96 / 17 mil | 108 / 33 mil |
| s10, de perto | 69 / 14 mil | 78 / 30 mil |
| s10, as casas | 86 / 15 mil | 92 / 31 mil |
| s10, a saída | 155 / 21 mil | 171 / 39 mil |
| s10, de volta para a entrada | 149 / 37 mil | 138 / 37 mil |
| s9, de volta para a entrada | 286 / 54 mil | 275 / 54 mil |

Quase todo o aumento da s10 é da s11, que cresceu atrás da porta: com ela escondida, quem chega vê 96 / 17 mil. Enquanto ele desliza, a sombra se refaz até sete vezes por segundo, e esses quadros sobem para uns
175 desenhos e 127 mil triângulos (o mesmo que já acontecia com o jogador andando).

## O que falta
- O som do fogo de chão da s10 (o martelo da s9 bate junto com o som da queda, que o `sonoplasta` já fez).
- s9: a vista de volta para a entrada tem 275 desenhos. Uns 75 são da s8, atrás da porta: para chegar a 200 é preciso o motor não desenhar a sala do outro lado de uma porta tão longe.
- s9: de perto e de frente, a corrente que segura a pedra passa na frente de FORTE; do patamar e de lado, lê-se.
- s10: da entrada, no celular, o sofá é pequeno: lê-se o lugar quente e o fogo, não o gesto dele.
- Nenhum aparelho de verdade foi medido.

---

# A sala 11 («Casa Cheia», chave «Quem Vem Lá») · 24/12
**Para que servia:** para morar. Cinco pessoas, cada uma com a sua ocupação, e a casa em volta delas. A arte fica em `rooms/c5quemvemlaArte.ts`; o puzzle e as colisões, em `rooms/c5quemvemla.ts`.

- **O que há na casa:** a mesa posta com dois bancos compridos e a prateleira de louça; o tear e o cesto de lã; a arca com as mantas dobradas; a sapateira; a estante; quatro camas cavadas na parede do oeste, com colchão,
  travesseiro e manta jogada; os casacos pendurados nas costas do biombo.
- **O chão:** calçada bruta e escura; a faixa polida é o mais claro dele. Distinguem-se da entrada.
- **As pedras com as palavras** são escuras na frente e claras na volta inteira (os lados, a quina, o pé), todas iguais: é o contorno que as separa da parede. Na frente, sem moldura: a cabeça redonda leva o número do lugar, o corpo leva o que ela diz. A chama do «já se leu» arde em cima da cabeça.
- **O biombo:** a face de quem chega é um painel escuro, com IR e VIR e as figuras; os casacos ficam só do outro lado.
- **A porta:** duas colunas e uma verga de pedra clara.
- **A luz:** ver «A segunda rodada», logo abaixo.
- **O teto:** três arcos de pedra, com as mísulas acima da cabeça de quem anda.
- **O vermelho é só dela:** madeira, couro e pano, no escuro, caíam no vermelho da paleta. Agora voltam ao violeta (`noEscuro`).

**Quem anda não atravessa mais pedra nenhuma.** Os lugares, as paradas, os caminhos e a velocidade são os mesmos; mudaram três objetos (**para o `enigmista` conferir**):

| objeto | antes | agora |
|---|---|---|
| pedra do lugar 1 | (5,2; −13,2), virada para o sul | (7,3; −13,7), virada para o oeste |
| pedra do lugar 4 | (−2,3; −5,9) | (−2,9; −5,6) |
| alavanca | (−0,95; −8,75) | (1,6; −9,0) |

Os bancos de quem se senta foram para o lado do lugar, fora dos caminhos; a figura se senta neles e, ao sair, volta ao ponto de partida (só o desenho). Medido com as caixas da sala, nos 30 caminhos com as 25 combinações de vaga:
nenhuma pedra é atravessada, e nenhum banco é tocado. A folga usada é de 16 cm. Sobram três roçares, todos só com gente já no lugar: a pedra do lugar 3 (15 cm em vez de 16), a alavanca (entre 1 e 4 e entre 4 e 5) e a quina do cesto (entre 0 e 2 e entre 4 e 5).

## A segunda rodada da s11 («ainda parece um salão grande e vazio»)
- **O coração:** uma lareira na parede do leste, com a mesa na frente, a panela no gancho e a lenha ao lado. O fogo fica numa grelha alta, para se ver da entrada por cima do biombo. É a única luz de verdade nova, e a mais forte da sala.
- **Uma luz baixa em cada lugar:** sete lamparinas de barro (na estante, na parede, em cima da sapateira, num pé de ferro, em cima da arca, nas camas e na guarda do patamar). São conta no material (`LAMPADAS`, `casaQuente`, `naCasa`), não gastam luz do motor. Perto delas a pedra
  é terracota; longe, volta ao violeta. Estão sempre acesas e nunca em cima de uma pedra, para não parecerem a chama do «já se leu». Saíram duas tochas de parede.
- **O chão:** oito tapetes gastos, pintados no piso (sem altura e sem desenho a mais), ásperos: a faixa polida continua a única coisa lisa. Dentro dos quadros do meio, um cavalo de rodas com três cubos e um cesto com um gato de pano; perto das camas, um berço.
- **As paredes:** um varal com roupa, dois panos de listras, uma prateleira comprida no sul com réstias, xales em cima da sapateira, e os riscos de altura das crianças na quina das camas (em alturas irregulares, escuros: não parecem conta do Contador).
- **Os móveis** cresceram: a estante, a sapateira, o tear e a arca.
- **A guarda do patamar** tem a beira gasta, um xale largado e uma caneca.
- **Na qualidade baixa** somem as panelas da lareira, os cubos, as réstias e os brilhos das lamparinas.

# A sala 12 («Lugar na Janela», chave «Parapeito») · 24/12
**Para que servia:** para olhar. Alguém vinha sempre à mesma ponta do peitoril. A arte fica em `rooms/c5parapeitoArte.ts`; o puzzle e as colisões, em `rooms/c5parapeito.ts`.

- **A galeria** é a pedra do abismo, vista de dentro: fria, em meia luz (`pedraDaGaleria`). A moldura fica em silhueta, e o claro é lá fora. Antes, a luz estourava em lilás e verde na pedra perto do jogador.
- **O vão da janela estava tapado no leste.** A aba escondida da boca do tobogã atravessava a janela por dentro da parede e cobria uns 50 cm do vão, no lado de onde a descida se vê melhor. Era isso que a espremia. Foi cortada nas duas
  malhas: na da galeria e na do abismo (`naParedeFina`, em `abismo.ts`). A janela, o peitoril e o que a ficha prova continuam iguais: a conta dos verificadores já supunha o vão inteiro.
  **Visto da beira (s4) e da varanda, a única diferença é essa lasca de pedra que sumiu de dentro da janela.**
- **O lugar:** na ponta do leste do peitoril, uma manta de listras que pende para dentro, uma caneca, uma vela que acabou, e a pedra riscada por quem não tinha pressa. É dali que a parede do oeste se vê inteira.
- **O dado na descida:** na parede do oeste, com o Fogo, ele leva uma luz quente e deixa brasas na calha, que se apagam em 5,5 s. Na parede do sul, que da janela não se vê, não há luz nem brasa. **Para o `enigmista` conferir.**
- **O vão da beira**, em cima da cascata, era um retângulo preto (a s4 não está montada). Ganhou um fundo pintado, com o fogo que arde lá, e uma boca de gruta: três voltas de rocha irregular, cada uma mais funda e mais escura, com pedras caídas nos cantos. Só existe para quem está na galeria.
- **O lago** é a mesma peça da s4 e da varanda. Ganhou uma folha em cima da água (`florDoLago`, em `abismo.ts`): espuma onde a cascata bate, anéis que se partem, escuro no fundo, a margem rasa e clara e, com um braseiro aceso, o quente dele na água. Vale das três vistas; nas outras duas a mudança é pequena.
- **As gotas** caem da beira de cima da janela e se perdem no fundo.
- **O púlpito** tem guarda de capa redonda, corrimão de pedra na escada, degraus gastos no meio e uma bacia na fresta. **A boca do tobogã** é uma porta de pedra com dois sulcos.
- **A calha pequena** tem o corte das do abismo; as pontas partidas acabam em dentes, com os cacos no chão.
- **As lousas:** a mesma laje escura, com beiral de giz de ponta a ponta. Nada nelas conta nem separa as casas.
- **O canto de quem ficou:** uma cama baixa com a manta como ficou, o baú com a luz e o jarro, tábuas com louça e um pano grande no oeste, o barril na quina do arco, velas gastas no banco e dois tapetes. Quatro lamparinas, do mesmo jeito das da s11 (`LAMPADAS12`).
- **A sala:** um banco comprido de frente para a calha, dois arcos no teto, um lustre, e o chão gasto da escada ao arco. A luz do braseiro pequeno alcança 6 m, para não passar pela parede até a galeria.

## O que se mediu nas duas (emulado, PC, 960 × 540; desenhos / triângulos)

| vista | antes | depois |
|---|---|---|
| s11, quem chega | 83 / 6 mil | 115 / 30 mil |
| s11, o leste | 39 / 4 mil | 33 / 20 mil |
| s11, a porta (a pior) | 131 / 18 mil | 142 / 48 mil |
| s12, a parede do norte | 71 / 48 mil | 120 / 67 mil |
| s12, da janela, no meio | 50 / 85 mil | 59 / 97 mil |
| s12, do púlpito, de costas para a fresta (a pior em desenhos) | 313 / 135 mil | 195 / 122 mil |

A pior vista caiu porque a s11 deixou de ser desenhada para quem está na galeria (`vistaSeguinte`, em `c5quemvemla.ts`): de lá, a porta entre as duas não se vê. Só o abismo, que já existia, desenha 65 mil triângulos por quadro (é desenhado duas vezes). O tempo por quadro não foi medido.

## O que falta
- s12: a galeria passa dos 60 mil triângulos (já passava): só o abismo pesa 65 mil.
- s12: ao lado da boca do tobogã, na galeria, aparece uma faixa de tijolo que não é da arte da sala. Surgiu quando o abismo (s13) passou a ter entrada de verdade; conferir com quem está nela.
- s12: do meio da janela, a descida continua no lado esquerdo: é onde a parede dela está. Ela só vai para o meio do quadro na ponta do leste.
- s11: de longe, ela é pequena.
- Nenhum aparelho de verdade foi medido.

# s13 «Frio na Barriga» (O Abismo): a boca do tobogã e o Contador · 24/12
O Pedro, da foto da boca: o «mural» está «bem abaixo dos demais». O boneco era um palito e a parede, um borrão de pinceladas.
- **O muro da boca** (`src/scene/abismoMuro.ts`): na parede do leste, um trecho que os Contáveis lavraram: uma laje lisa e escura (a textura dos murais do jogo, com a serra de giz em cima e embaixo), pilares de blocos, verga com chave, soleira com um toco de giz, e fiadas de cantaria que a rocha engoliu pelas beiras. É do lugar: fica depois da cena, e se vê também das outras salas. A beirada continua livre (o muro para em 1,76 m do meio da calha; anda-se até 1,62).
- **O Contador** é o de sempre (os riscos da contagem, com o traço de dois pontos, porque se vê a 6 m), com corpo e gesto: conta com a mão erguida, três dedos para os três pontos. O corte passa por cima, os pontos viram pó, fica o ZERO; a mão erguida se desfaz e os dois braços se riscam de novo, abertos: não há o que contar. O corpo é puxado para a altura da cabeça e o ZERO sai rolando na ponta do risco.
- **O risco é giz NA pedra:** cada ponto dele é achado na superfície (blocos, fendas, costelas dos arcos). Ele agora sai do próprio corpo, 40 cm antes do que estava na ficha, para o ZERO não sumir no caminho. A hora em que acaba é a mesma.
- **A pedra do abismo** ganhou camadas de verdade (`src/scene/pedra5.ts`): estratos com degrau, beiço claro e sombra embaixo, fendas, lascas, e relevo que a luz pega. Vale para o abismo inteiro, visto de todas as salas.
- **A luz do fogo cai em degraus** (cada um com metade da luz do de dentro), que seguem a pedra, e tem dono: alcança 6,5 m, e não mais 30. Uma bacia no pilar do muro é a fonte do quente dali. O fogo na pedra clara para no ouro.

# As calhas do dado e o painel do oeste (s12, vistos também da s4 e da varanda) · 24/12
O pedido: pareciam «canos lisos de massinha», e o fogo virava manchas. Tudo em `src/scene/abismoCalhas.ts`, a partir dos pontos da ficha (`parapeitoRegra.js`), que não mudaram.
- **O canal:** blocos de cerca de 1 m, com junta. A beira de fora é grossa e clara, e é UMA linha que se lê, de frente e de cima; o rego é escuro; a beira de dentro fica na meia luz. 59 cm de alto, 45 para fora da rocha (as chapas, até 50).
- **O que as prende:** mãos-francesas a cada metro e meio, nunca a menos de 1,3 m de uma ponta partida nem onde outra calha passa logo embaixo.
- **As onze bifurcações** têm a mesma chapa com ponta de diamante, presa na beira de fora; as dobras, um dado de pedra liso. **Nada diz o caminho certo:** o corte, o tom e o gasto são os mesmos em todas, e as lascas caem de quatro em quatro blocos, na ordem da lista.
- **O painel** atrás das do oeste: cantaria escura, um friso de ondas gasto e uma cornija com blocos perdidos. Onda, e não gente: uma fila de figuras se contaria. Ele deixa livres o título do portão e a faixa da beirada. A fuligem em cima dos quatro nichos é igual, acesos ou não.
- **O fogo:** a luz alcança 6,5 m e cai em degraus; a pedra acesa vai da terracota ao areia (antes, ouro esverdeado). A chama tem 2,2 vezes o tamanho da de uma cesta, e a bacia perdeu o brilho que estourava.
- **De longe** (13 a 27 m), a beira clara clareia mais um pouco e perde o violeta: da s4 ela tem dois pontos de largura.
- **A galeria:** a pedra dela ganhou de volta as juntas e os degraus que a meia luz apagava, e a ombreira da janela é de pedras assentadas. A tira laranja vinha do alcance do fogo.
- **Na boca do tobogã:** o muro andou 90 cm para o norte e quem nasce ali olha 5 graus para a direita: o Contador cabe inteiro. O risco é fino e falha na pedra; o ZERO cresce e se abre na ponta. A sala da frente (s14) não se desenha mais de lá de cima.

# A sala 15 («Pé Ante Pé», chave «Quase Sem Som») · 24/12
**A intenção:** o quadro mais calado do capítulo. Quem chega vê, entre duas colunas, um círculo inteiro: metade é pedra, metade é água. Tudo em `c5quasesemsomArte.ts`; o bloco SALA não mudou.
- **O círculo:** um arco de 7 m de raio nasce da água na parede do leste e guarda as lanternas e a linha. O reflexo o fecha. Os arcos cegos das outras paredes fazem o mesmo, pequenos.
- **O fundo da linha:** uma laje só, lisa e escura. Os quatro filetes finos nas alturas de comparar continuam onde estavam.
- **As lanternas:** chapa de ferro furada; a luz sai pelo número. Cada uma acende a pedra atrás dela, na altura dela, e as do reflexo na altura das do reflexo. Saíram as três luzes frias sem fonte.
- **A água:** aos pés se vê a laje do fundo; de longe, só o espelho. Um fio de brilho anda devagar, nunca por cima da linha refletida. Uma gota cai a cada 11 s no canto do noroeste. Nada ondula.
- **O reflexo é o mesmo material:** a conta da luz usa a altura sem sinal. Toda peça nova se copia sozinha. O título ESPELHO é escrito pela sala antes da cópia, e aparece nos dois mundos.
- **Os quatro ecos não se viam:** eram desenhados antes das paredes do reflexo, que os apagavam. Consertado: agora se veem, de cabeça para baixo.
- **As estrelas** têm forma de estrela. Do anel do meio, cada uma continua a cair dentro do anel dela.
- **Quem passou:** um par de sapatos ao pé da guarda, um pano dobrado e um toco de vela em cima dela.

# A sala 16 («Nó na Garganta», chave «Cinco Linhas») · 24/12
**A intenção:** a porta é o centro e o resto se cala. Tudo em `c5cincolinhasArte.ts`; o bloco SALA não mudou.
- **A porta:** dois pilares com bacias de fogo, três arcos que recuam em cima da verga, e as cinco linhas em faixas escuras e lisas.
- **Os copos vazios:** pedra clara, bojudos, com um vão de 11 cm entre eles. A primeira versão tinha um nicho preto atrás de cada copo, e de longe só se contavam os nichos. No celular (844 × 390), da alavanca em diante contam-se os cinco; da entrada, a 13 m, eles quase se juntam.
- **As oito placas:** iguais de propósito (mesmo tom, mesma quina, nenhuma lasca), numa faixa escura. O sulco acende só em volta da luz que corre.
- **O altar:** o de sempre, dentro de um arco, com tocos de vela gastos ao pé.
- **O poço:** a pedra sobe com uma lamparina no canto; o contrapeso desce numa calha e cruza com ela no meio; a cada 3 m, uma fiada saliente; entre 15 e 19 m, uma fresta para a queda d'água do abismo. O poço só se desenha com a porta dele aberta.
- **A laje do corredor da beira** (`c5frionospes.ts`): era uma mancha lisa. Agora é do corredor: a mesma pedra, com as juntas no mesmo lugar, rente à parede.

## A segunda rodada da s16, a chegada · 24/12 (a porta já estava boa de perto; a primeira vista ainda era «uma sala de tijolo comum»)
- **O pórtico.** No fim do patamar, dois pilares grossos do chão ao arco. Ficam no escuro: quem chega vê a porta, acesa, por dentro deles. Da entrada, o vão mostra a porta inteira; quem puxa a alavanca já passou dele.
- **A fachada.** Em cima dos pilares da porta, um arco grande com outro dentro e cinco vãos cegos. As duas bacias de fogo ficam na frente dela, maiores.
- **O teto.** Uma abóbada só, de parede a parede (a nascença a 4,0 m, o alto a 8,8 m do nível de cima), com três nervuras. A última coroa a fachada.
- **A luz.** Saíram a tocha do leste mais perto da porta e a bacia do patamar, que competiam. O fogo das duas bacias cai em degraus na fachada, na abóbada e no chão diante da porta.
- **Os copos.** A prateleira ficou escura e os copos um pouco mais estreitos (raio 0,104; o passo, 0,34, é do puzzle e não mudou): da entrada, em 844×390, contam-se os cinco de cada linha, vazios.
- **O alto do elevador.** A ligação com a s3 ganhou um `quando` (`Room.links`, `types.ts`; `engine/world.ts`): do poço vê-se o corredor, e a s3 só se desenha para quem está na soleira.
- **Versão leve** (qualidade baixa e celular): fiadas 1,45 vez mais altas, pedras 1,6 vez mais compridas, arcos com menos aduelas.

# A gema 4: a volta a «O Fogo que Corre» (cap. 1) · 24/12
Arquivo próprio, `c5gema4Arte.ts`. **Só existe com a face 5**: sem ela a sala não chama nada dele. Conferido foto com foto, com o tempo parado.
- **As canaletas** são calhas de pedra com beira. As doze são um desenho só (eram uns 360). O fogo corre no rego; a luz do rastro acende as beiras de violeta, e por isso o caminho se vê da entrada, de baixo.
- **Os braseiros** têm lenha nova na cesta; o que queimou fica sem ela, até a sala se refazer. Encostados na parede da entrada, a lenha empilhada e dois potes de óleo.
- **A frase, duas matérias.** O que a Casa talhou está em lajes lavradas com moldura, uma cornija por cima de tudo. No meio, a parede velha ficou à mostra com o SEGUIR a giz: fosco, azulado, torto, sobre o tijolo escurecido. A Casa talhou em volta e não tocou nele.
- **O nicho** tem guarnição da mesma pedra nova.

## O que se mediu nas duas (emulado, PC, 960 × 540; desenhos / triângulos)

| vista | antes | depois |
|---|---|---|
| s15, quem chega | 84 / 7 mil | 91 / 46 mil |
| s15, a parede | 63 / 4 mil | 66 / 29 mil |
| s15, o leste | 151 / 13 mil | 138 / 47 mil |
| s15, o norte | 213 / 22 mil | 128 / 45 mil |
| s15, de costas, para a entrada (a pior dela) | não medido | 243 / 59 mil |
| s16, quem chega (2ª rodada) | 94 / 54 mil | 90 / 45 mil |
| s16, quem chega, celular · qualidade baixa | não medido | 91 / 38 mil · 92 / 36 mil |
| s16, a porta (2ª rodada) | 58 / 41 mil | 56 / 34 mil |
| s16, de costas, com a porta da s15 aberta (2ª rodada) | 146 / 64 mil | 142 / 56 mil |
| s16, o alto do elevador e a saída a pé para o corredor (2ª rodada) | 228 / 71 mil | 90 / 24 mil |
| gema 4, quem entra | 784 / 93 mil | 438 / 93 mil |
| gema 4, do meio | 545 / 76 mil | 534 / 104 mil |

Os números da s15 já contam o reflexo. Caíram os desenhos porque a s16 só se desenha com a porta da s15 aberta (`vistaSeguinte`), e o reflexo não se desenha para quem já está longe da soleira.

## Os sons que faltavam (feitos em 24/12: `docs/cap5/som.md`)
- s15: a gota (cai em (−3,4; −18,2), a cada 11 s; o anel abre quando ela toca a água).
- s16: o contrapeso, ao cruzar com a pedra (a uns 12 m); a queda d'água pela fresta (15 a 19 m).

## O que falta
- Uma vista passa do teto (200 desenhos, 60 mil triângulos): a s15 de costas, porque a s14 se desenha pela entrada (falta uma `vistaSeguinte` em `c5cinzafria.ts`).
- «O Fogo que Corre» já passava muito do teto antes (é sala do capítulo 1): a volta tirou desenhos, mas do meio dela ficou com mais triângulos.
- A qualidade baixa e o celular tiram conta do shader, mas os triângulos são os mesmos.
- Nenhum aparelho de verdade foi medido, nem o tempo por quadro na subida do elevador.
- **O verde no pilar da varanda** (já existia): a luz da mão, de perto, estourava a pedra fria e caía no verde da paleta, que é o da cal. A pedra do abismo agora para no lavanda claro.
- **Quem já desceu não desenha a s12** pela janela dela (`views`, em `c5parapeito.ts`): lá debaixo ela é a pintura de `c5abismoArte.ts`. O trecho final da descida cai de ~350 para ~125 desenhos; na descida inteira, nenhum quadro passa de 140.

# O resto da s13 («Frio na Barriga», chave «O Abismo») · 24/12
- **A subida lisa ao lado da calha** era uma mancha lavanda chapada em quase todo quadro. Agora tem veios compridos que correm com a descida e nódoas onde a água seca (`CALHA_GASTA`, `abismo.ts`, só de dentro da s13 e de perto). O fundo, onde estão as três palavras, não mudou.
- **Os fios que pingam do beiral** afinam e somem a menos de 4 m do olho: quem escorrega atravessa a cortina, e um deles virava uma faixa lisa de cima a baixo.
- **A janela da s12 vista de baixo** era um clarão amarelo. É uma galeria de verdade: paredes, vergas do teto e dois pilares na pedra do abismo, e no fundo a parede com o vão aceso, em três degraus de terracota (`c5abismoArte.ts`). Diante da boca (`janelaDeBaixo`, `c5abismo.ts`) quem se vê é a s12 mesma.
- **As calhas do dado vistas da s4, acesas**, brilham mais: a luz sobe só nas beiras claras delas e só de longe (`tQ` e `claraA`). A parede continua no escuro. De longe, o quente não cai mais no vermelho.
- **A s12 vista da janela** não mudou: o canto do alto é a rocha do próprio abismo, onde ela dobra para dentro, e refazer a malha dela mexeria nas quatro salas.

# A sala 14 («Terra Firme», chave «Cinza Fria») · 24/12
**A intenção:** um forno velho. Depois do abismo, um lugar baixo, seco e pesado, onde muita gente se aqueceu. Tudo em `c5cinzafriaArte.ts`; o bloco SALA não mudou.
- **Nada de tijolo.** As paredes são rocha cavada em degraus deitados que ondulam, sem junta, com cinza pousada nas beiras. A primeira volta era de lajes empilhadas e ainda parecia parede de blocos. Só em volta da porta do leste há cantaria: ali começa a cidade, que é a da s15.
- **A abóbada** nasce a 3,98 m e fecha a 6,3 (o teto da ficha é 9): lajes compridas e quatro costelas sobre mísulas, onde se prendem as vigas. O dado bate nela. No fecho, uma fresta comprida por onde a fumaça saía e entra o único frio (comprida, e não redonda: furo redondo é do mapa).
- **O rastro do fogo não mente.** A fuligem na abóbada e a cinza no chão nascem da conta do puzzle (`TEMPOS_ANTES`): maiores quanto mais tempos a fogueira ardeu, pequenas em UM. Em cima e em volta de DOIS a pedra está limpa.
- **As três marcas** são três massas: um monte claro e liso; tocos pretos partidos ao meio, com pouca cinza; toras castanhas inteiras, com as pontas claras. O cavalete é um garfo de ferro por acha e se conta nos três estados.
- **As pedras com nome** são blocos cintados de ferro, na corrente de elos (o que passa da roldana não se desenha). A corda é torcida; o toco acaba em carvão.
- **Quem se aqueceu ali:** bancos de pedra no canto do sudoeste e no norte, mantas, tigelas, um jarro, uma capa no gancho, três esteiras, pegadas na cinza, a pá e o balde de quem varria. Nenhuma lenha solta: lenha castanha quer dizer uma coisa só.
- **O halo das chamas** é liso só nesta sala: o comum é um pontilhado de 24 quadros feito para tochas ao longe, e no achado, a um metro e meio do olho, virava um xadrez na parede.
- **O fogo que corre** ilumina a pedra em degraus (três fogueiras de cada vez, a pira e o achado).
- **Quem desenha quem:** a s13 não se desenha para quem está na s14 de costas para a porta (`DE_COSTAS_NA_S14`); a s15, só com a porta aberta; a s14, vista da s15, só de cima do patamar.
- **A faixa verde** da foto antiga era a laje da tranca da s13, estourada pela luz da mão. A porta do fundo da s14 dá na s15 e não tem faixa.

| vista (emulado; desenhos / triângulos) | antes | depois |
|---|---|---|
| s14, quem chega | 415 / 182 mil | 120 / 41 mil |
| s14, um passo atrás, no patamar | 526 / 209 mil | 122 / 41 mil |
| s14, o conjunto | 170 / 33 mil | 93 / 40 mil |
| s14, porta aberta, de frente para a s15 | não medido | 244 / 85 mil |
| s14, quem chega, celular em qualidade baixa | não medido | 123 / 37 mil |
| s15, de costas, para a entrada | 243 / 59 mil | 56 / 37 mil |
| s13, a descida inteira, o pior quadro | cerca de 350 / 237 mil | 139 / 198 mil |
