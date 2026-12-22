# Capítulo 4 · Troca · a arte (quadro de estilo, proposta do `cenografo` para o Pedro ver)

> Nenhuma sala do jogo mudou: a sala-quadro fica fora da lista (`?vitrine=cap4`, `src/scene/rooms/cap4estilo.ts`) e a paleta proposta só é
> registrada quando ela é montada. Captura: `cap4.png` na pasta de rascunho da sessão (`.../scratchpad/capitulos/`), ao lado das dos caps. 1, 2 e 3.

**«A pedra de origem».** O quadro propõe o capítulo 4 como **caverna com obra solta**: uma cúpula de rocha bruta (o `rockDome` de
`src/scene/rocha.ts`), chão de rocha, penedos caídos e, no meio do nada, **um tablado de lajes com a borda partida e um arco sozinho de pé**
(a chave escorregou um dedo: não há parede que o segure; um resto de tímpano em degraus num lado só, a obra que ia nascer e parou). A única cor do
lugar é o **verde-cobre**: cristais em feixes no pé das paredes e dos penedos (cada feixe com uma luz fraca e o brilho dele no ar) e veios que
afloram nos penedos e no chão; a única luz quente é **o fogo que o jogador acendeu**, um braseiro ao lado da **pedra mais velha da Casa**, vista
pelo arco, com a frase talhada e gasta «ALGUÉM ACENDER CASA ?» (F4, s9; as palavras são as da história, não inventei nenhuma). No fundo, cavado na
rocha, o **arquivo**: noventa nichos em fileiras, cada um com uma tábua igual, alguns vazios, e **ninguém tem nome** (F4, s12, sem o Escrivão:
ela fica para a sala de verdade, onde a chave no cinto é a dica mais forte e precisa de câmera pensada). A face nova, **a Troca**, está nas duas
estelas da frente: a alta tem talhado ALGUÉM, a larga tem VOCÊ, e **cada uma está em pé na marca clara que a outra deixou nas lajes** (a alta numa
marca larga demais; a larga em cima de uma marca estreita), com os **riscos de arrasto** das duas se cruzando no meio do tablado; no arquivo, duas
tábuas também trocaram de nicho (uma alta saindo de um nicho baixo, uma baixa sobrando num nicho alto). Quem olha de longe vê só o arco e o fogo;
quem chega perto descobre que as coisas trocaram de lugar e de nome. **Paleta proposta (38 cores):** a rocha em oito cinzas-terra quase sem cor;
cinco tons mornos para a pedra perto da chama; cinco verdes-cobre (do veio apagado ao cristal aceso); o fogo, o dourado, o marfim, as cores dela, a
cal e o branco de sempre. A direção pedia ~30; os mornos a mais são os mesmos do cap. 3 (sem eles o brilho da chama vira xadrez vermelho).
**[DECIDIR]** se este é o clima do capítulo; e se as estelas com VOCÊ/ALGUÉM entregam cedo demais a pedra de origem (dá para tirar as palavras e
deixar só as marcas trocadas).

**Atualização (20/12, `DESIGN.md` §239.2):** a paleta saiu da sala-quadro e foi registrada para o capítulo (`src/scene/palettes.ts`,
`PALETTE_CAP4`, 43 cores): esta, mais os quatro tons da água (da sala de teste da água) e o claro da pedra gasta do templo. O verde-cobre é
também o LÍQUEN de luz fria (a luz que substitui o céu). A regra de luz do capítulo 4 em diante está em `DIRECAO_DE_ARTE.md` §4.2b.

## §s11 «Portas Iguais» (a tela: Rua sem Saída) · a arte (22/12)

`rooms/c4portasArte.ts` (chamada antes do `B.flush`); a sala guarda só o que é do puzzle. **O lugar:** a última rua da cidade dos ecos; dali em diante é rocha.
- **As portas iguais:** as quatro têm o arco de meio ponto, as aduelas, a chave, as impostas e a **folha da porta do fim** (a mesma pintura, na mesma proporção). Só a do
  fim tem a runa e a **argola** (é a que julga): nas casas, nunca. O vão de colisão é o de antes.
- **A placa é da porta:** uma moldura só passa por cima das duas e desce na ponta da placa.
- **O giz velho** é um rabisco de vaivém amarelado, com o pó caído, contra o disco branco e cheio do ponto talhado (`gizVelho`, `c4casaPontos.ts`).
- **Quem se foi:** o tear parado no meio do pano (P1), a roda do oleiro e as bilhas (P2), o berço e o cavalinho no peitoril (P4), camas feitas; no beco, um carrinho carregado que
  ninguém puxou; o tanque da rua, seco, com o rego que vinha da pedra do teto; varais acima de 4 m (a lei da verga se lê por baixo). Só P3 tem cama desfeita e mesa posta.
- **A luz:** a casa de quem ficou é a única acesa; nas vazias a lanterna é só a gaiola (antes o vidro parecia aceso). As velas (4) só no tanque, no beco, no largo e nas pontas
  da rua: **nunca numa fachada**, onde a luz escolheria uma das quatro placas (`velas.ts`).
- **As tintas** dos panos são mais carregadas que as da praça: a luz fria come o vermelho e a mesma tinta saía cinza.

## §s12 «Sem Nome» (a tela: Arquivo Morto) · a arte (22/12)

`rooms/c4semnomeArte.ts`. **O lugar:** um poço de 18 m forrado de nichos; a Casa não para de julgar, e o Arquivo não para de crescer.
- **A altura se mede:** um arco de pedra de parede a parede (sobre mísulas a 8 m) que da entrada emoldura a estante inteira; os nichos agora também na parede sul, dos dois lados
  da entrada, sobre uma cornija a 4,1 m; a rocha em folhas onde não há nichos.
- **A obra no alto**, à direita da estante: a cantaria nova pela metade, com o andaime e a escada de mão. **A bancada de talhar** no canto da entrada (o maço, os cinzéis, as lascas,
  as tábuas lisas esperando). A mesa de triagem, o carrinho, a escada comprida no trilho de ferro (parede oeste), as tábuas partidas no pé dos nichos.
- **A passarela** virou madeira (o tabuado, as traves, o parapeito de tábuas fechadas) sobre a escada e o patamar de pedra; o parapeito cheio tem o lugar e a altura de sempre.
- **Regras:** toda tábua desta arte é lisa ou está de bruços; nenhum risco de cinco nem contagem; sem cristal, água, eco nem vela; só tocha (uma a mais, a da bancada; a de baixo da
  passarela desceu 40 cm). O trecho da cena (parede leste, z -8,6 a -0,9), o caminho do Escrivão até a porta e a frente da estante ficaram livres.
- **Proposta para o narrador:** a tábua da bancada poderia ter só a primeira palavra do veredito (VOCÊ), parada no meio. Hoje é lisa.

## §s13 «Debaixo do Templo» · a arte (22/12)

`rooms/c4subsoloArte.ts`. **O lugar:** o templo inteiro pesa aqui.
- **As fundações:** quatro pilares que se abrem no pé como raiz; de cada um sai uma viga-mestra de pedra que cruza a sala por cima da cabeça, até a parede sul. Entre eles, arcos
  cegos tapados com a obra mais antiga (fiadas grossas que acabam em degrau), um deles escorado com madeira. Arcos de descarga na parede sul e em cima da passagem.
- **A viga é uma pedra só.** Era cantaria com juntas, e junta se confundia com corte da régua. Os cortes estão mais largos, e as cintas dos ganchos (duas tiras) deixam o corte à vista:
  antes tapavam o das casas -5, -4, +2 e +3. Os lugares são os mesmos.
- **As peças:** os tambores têm caneluras (são fustes do templo), com o raio e a altura de sempre. O fardo é amarrado com corda que dá a volta inteira, encostada nas pedras, e sobe até
  a argola; antes eram barras de ferro soltas no ar. A romana ficou com a vara clara e os cortes escuros.
- **O pó cai de três pontos da viga, juntos, iguais e simétricos em volta do meio:** nenhum lado se entrega.
- **A água fria** desce pelos arcos cegos e seca em cristal na beira da obra antiga, a mais de 1,5 m das casas.

## §s14 «Verde» · a arte (22/12)

`rooms/c4verdeArte.ts`. **O lugar:** uma bolha na rocha, com obra de gente só no patamar, na laje do céu e na parede do nicho.
- **A casca:** as paredes se fecham para dentro com a altura; rente ao céu do chão o pé fica no plano de sempre. A rocha é própria (`gruta`): lascas largas, sem as juntas em pé dos
  estratos, que aqui liam como parede de blocos. Uma coluna natural no leste, pontas no teto.
- **O cristal segue a água:** uma veia desce a parede oeste até a poça, outra passa por cima do fundo, um lustre no teto. Nenhum é maior que a que vaga, nenhum pisca, nenhum desenha
  forma; 2,2 m do meio do céu e 2,4 m do nicho.
- **A laje do céu:** lisa, escura, sem junta nem racha, embaixo da moldura e dos colares; a beira do sul é roída (é por onde se chega).
- **A poça** (raio 1,75 m) embaixo do furo espelha a gruta; no PC, na qualidade alta, com reflexo de verdade até 6 m. Seixos na beira, três goteiras, musgo baixo e fosco.
- **A mancha do furo** saía laranja porque a textura de `kit.lightPool` já é da cor da chama. `manchaFria` (`c4kit.ts`) é a versão fria; a s9, a s10 e «Céu Pequeno» ainda usam a antiga.
- **`velas.ts`:** 3 brotos na s13; nenhum na s14.
