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
- Os sons (`sonoplasta`): o pino que afunda; a corrente que foge para o teto; o cacho no ar e a batida no ferro (uma, duas, cinco pedras; várias juntas soam juntas); o ranger do travessão; o prato que
  encosta no chão; os elos da corrente do meio, na descida e na subida; o bafo, se couber.
- Nenhum aparelho de verdade foi medido.
