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
- **A mancha do furo** saía laranja porque a textura de `kit.lightPool` já é da cor da chama. `manchaFria` (`c4kit.ts`) é a versão fria, hoje em todos os furos do capítulo que tinham a antiga.
- **`velas.ts`:** 3 brotos na s13; nenhum na s14.

## §s15 «Embaixo do Rio» · a arte (22/12)

`rooms/c4rioArte.ts`. **O lugar:** uma galeria de serviço cavada por baixo do rio, que alguém teve de escorar.
- **O escoramento anda no passo da fila:** uma viga a cada 1,75 m, sempre entre um banco e outro, com poste do lado da rocha e mísula do lado dos ecos. As tábuas faltam onde a água passou.
- **A água** fica toda do lado oeste e no meio: três goteiras com poça, um rego rente à rocha até o ralo, limo. A luz fria treme no chão e na rocha, nunca nas lajes.
- **A parede dos ecos** fica reta e limpa entre a cintura e as mísulas (4,3 m): a fila e as lajes se leem de uma ponta à outra. Os ecos têm mais pontos e mais brilho.
- **O banco** tem a frente inclinada, com o nome numa placa clara de pontos fundos: lê-se de pé. O tamanho é o de antes.
- **Mais vida (22/12, pedido do Pedro).** As peças novas das três salas vêm de `rooms/c4vida.ts` (uma malha para tudo o que tem cor ou balança, outra para a água miúda). Aqui:
  - uma **calha** de tábua, pendurada por corda em duas varas entre as vigas, pega o que cai no meio da galeria e o leva a um **barril**, que transborda no rego;
  - **balde** e pote embaixo das goteiras (a gota bate na água deles), na goteira do meio chove; a **água do rio** desce pela rocha em quatro veios escuros; raízes pelos buracos das tábuas;
    peixes cegos no rego;
  - as coisas **de quem escorou o teto**: a escora meio serrada no cavalete, a escada na viga por fechar, as cunhas, as escoras de reserva, os sacos, a lanterna no poste (com mariposas).
  - Tudo do lado oeste e nos cantos, baixo; a parede dos ecos não mudou, e nenhum eco novo. Os brotos de cristal do pé da parede saíram: roubavam a vez da lanterna da porta.

## §s16 «Céu Pequeno» · a arte (22/12)

`rooms/c4rodasArte.ts`. **O lugar:** a última galeria. Na parede oeste, quatro **janelas tapadas** com pedra; a luz do céu é só o furo.
- **A silhueta diz o que a roda é:** a de pedra é um disco cheio com furos redondos; a de madeira tem quatro raios largos, vãos abertos e a cruz de ferro (é a que queima); as presas têm face
  de ferro. As setas são chatas e claras; a garra é de ferro claro e frio, com cadeado.
- **Os dentes** encaixam com folga; numa volta de três eles batem, e isso é do puzzle.
- **Nada se atravessa:** roda, tambor, seta e cabo têm cada um o seu plano (`PLANO`). O cabo da porta entra na parede por uma boca de ferro. O da tranca desce no canto e puxa a barra **de lado** (antes
  subia reto do meio da parede); encurta com ela, como o do prato.
- **A corda do prato** é clara e torcida, para se ver do outro lado da galeria.
- **Mais vida (22/12, pedido do Pedro).** A galeria tem agora três lugares, cada um com a sua luz:
  - **O furo.** O feixe é três vezes mais forte, com penumbra e mais poeira. Em volta da mancha (o meio fica livre: o jogador entra na luz), potes com broto virado para ela, os de fora secos;
    hera e musgo só daquele lado da parede; o banco, a esteira e os banquinhos de quem esperava a vez. Dois ecos tomam luz: um sentado, o rosto para cima; outro de joelhos, a mão no feixe.
  - **A torre** de sobras, ao lado do feixe: alguém quis chegar ao furo e parou a três metros do teto. O pano na ponta da vara balança.
  - **A bancada**, entre duas janelas tapadas, com lanterna: uma tábua na morsa (nada redondo), o painel das ferramentas, os cavacos; um eco trabalha nela.
  - **O norte:** a roda de andar (3,9 m), quebrada, que movia a casa antes do prato. **Ao pé de quem desce:** as tábuas e as varas de quem vinha consertar. Junto da máquina, só os barris de
    graxa e o estrado rente ao chão. Traves e correntes em laço no alto (nada na ponta: não é gancho).
  - **Nada parece peça de reserva:** o que sobrou de roda é quase o dobro das do quadro, partido, meio coberto por uma lona, no canto do sudoeste, a 8 m do quadro e fora da vista de quem o olha.
  - **A chegada** (e a volta da recusa) é virada para a máquina: as rodas à direita, na altura dos olhos, com os cabos que saem delas; o furo à esquerda, no fundo. Antes olhava para a parede oeste.
- **Verde de planta não é verde de cristal:** à luz do furo, os decalques de hera e musgo caíam no verde do cristal; as folhas daqui são de malha e escuras.

## §s17 «Quatro Linhas» · a arte (22/12)

`rooms/c4linhasArte.ts`. **O lugar:** o salão mais alto da obra, a escada num corte entre dois paredões, o altar no alto.
- **Perto da porta não entrou nada:** nenhum arco, marca, prego ou fileira no muro dela; só base e capitel nas pilastras das pontas, que já existiam. Cada coisa a mais poderia ser contada.
- **Os três jeitos de escrever** se distinguem pela pedra: a laje escureceu; o talhado mora num encaixe raso; o bloco que gira é claro e tem um vão preto atrás; a casa do giz é a de sempre.
- **O salão:** pilastras de parede inteira, arcos cegos nas outras três paredes, uma nervura de lado a lado e outra por cima do muro (de baixo se vê que a sala continua).
- **A escada:** dois arcos escoram os paredões, com 2,5 m livres ou mais, e uma cinta sobe com os degraus.
- **O altar** fica numa abside de cantaria com a coroa de cristal por cima: a única luz fria do capítulo posta num lugar de propósito.
- **Mais vida (22/12, pedido do Pedro).** *Aqui se vinha ler a porta.*
  - **Da entrada vê-se a cena inteira:** os **bancos de pedra** em dois arcos de frente para a porta, partidos num ponto e noutro, com o caminho gasto no meio; o adro de lajes claras no pé dela; os
    ecos sentados, de costas, ainda lendo (um deles, uma criança).
    Os vãos entre os bancos têm mais de 2,5 m, e o assento, 46 cm: o arremesso aos braseiros e às palavras passa por cima.
  - **As tiras** de pano nas cordas entre os capitéis: cada uma, alguém que veio. Trapos desiguais, sem marca, nunca bandeirinha.
  - **As duas fontes** nos arcos do norte: a do oeste corre (um eco lava as mãos nela), a do leste secou e o cristal cresceu na bacia. As luzes frias do salão moram nelas, no cacho da chave de cada arco.
  - No arco do oeste, o degrau das **coisas deixadas** (velas gastas, só a cera: o fogo aqui é do puzzle; sandálias, tigelas, os bastões de quem desceu sem eles); no do leste, a cama de quem ficou dias; no do norte, as talhas de água.
  - Em cima: vasos dos dois lados do altar, um banco, o carrinho de água que veio da rua do canal.
  - **O muro da porta continua sem nada**, e a menos de 3,5 m da laje só há chão.
- **`velas.ts`:** nenhum broto nas três (na s15 e na s16 as luzes novas tomaram o lugar deles).
- **A mancha fria** (`manchaFria`) entrou também nos furos da s9 e da s10.

**O que soa nas três (22/12).** Ligados: a gota no balde da s15 (`balde`, no instante em que o anel abre na água) e as quatro batidas do eco na bancada da s16 (`bancada`, no gesto dele). O resto
(o barril, o rego, o pote, as vigas, as correntes, os panos, a fonte) entrou no mesmo dia: a tabela está em `docs/cap4/som.md`.

## §s10 «Os Que Ficaram» · o Contador conta a cidade, e os ecos que somem (22/12)

`rooms/c4conta.ts` (a cena) e `makeContadorConta` em `rooms/contador.ts` (o desenho). As histórias a giz e as badaladas ficam para depois.
- **O muro:** a frente de uma casa. Ele se desenha em cantaria escura (o giz velho sumia na pedra clara), numa moldura de pedra clara; ao lado, uma janela acesa cuja luz corre rente à pedra.
- **O desenho é o do capítulo 3**, 1,35 vez maior (a cabeça a 2,2 m): lê-se a 14 m, da porta de H2. Não anda; ao mudar de gesto, só os riscos que mudam se apagam em pó e se riscam de novo.
- **A cabeça tem os algarismos lado a lado**, em escada. No cap. 3 ele os diz um depois do outro; aqui, contando de um em um, `5 5` e `5 4` em sequência não se liam como queda. Os dois anéis de
  trinta e seis ficam em alturas bem diferentes: nunca dois olhos.
- **O laço (~37 s):** conta de 1 a 35, correndo no começo e pisando no fim; um eco some; ele aponta para aquele lado, o ponto do meio do último algarismo **despenca** (o cinco vira quatro), os punhos, um
  risco borrado. Duas vezes. Na 3ª para, olha em volta, os riscos do peito ficam frescos um a um, toca neles: `1 0 0`, os braços para cima. Um eco some e todos os pontos caem. Descansa 6 s
  na 1ª volta, 18 s nas outras.
- **Quando corre:** começa com o jogador a menos de 17 m, olhando para ele; para a mais de 21 m, no balcão, e com o jogo em pausa. A pintura, no máximo 24 por segundo, só com algo se mexendo.
- **O pensamento** `peito`: uma vez, a menos de 13 m e olhando; senão espera a volta seguinte. Os algarismos entram como avistados (`ctx.seen`).
- **Quem some** (`Eco.some`, ecos.ts): os 4 da praça e os das janelas, **nunca os 8 das casas**. Os pontos se soltam, sobem um palmo e apagam em 1,7 s; 4,2 s depois ele volta, no começo do gesto. Um de
  cada vez, o mais perto do meio da tela. Fora da conta, de 45 a 75 s, só à vista e em silêncio. M1 deixou de sumir a cada 16 s: agora espera a vez.
- **São 35 de verdade:** com A1 (quem atravessa a praça) eram 36 e a conta dele saía errada. A1 é um dos 23 de longe, que desceu: 22 nas janelas.
- **O som:** só o giz dele (`ecoFala`: `bate`, `diz0` a `diz5`, `anel`, `po`). O sumiço não tem som próprio.
- **Custo:** 2 chamadas de desenho a mais por quadro na praça (281 para 283 na ponte). A janela entra no lote das outras; os ecos de longe continuam um desenho só.
- **Testes:** `__conta.para = true` segura a cena; `__conta.vai(s)` anda `s` segundos.

## §18 «O Museu dos Nomes» de volta, e o corredor do elevador · a arte (22/12)

`rooms/bibMuseuArte.ts` (só com `?cap4=1`; sem ele a Biblioteca é a publicada, malha por malha). Paleta do capítulo 1.
- **O pedestal é uma máquina discreta:** base em degraus, dois montantes, dois trilhos de ferro onde a lápide corre, os tirantes que encurtam quando ela sobe, o prato com cinta de latão. O mesmo
  desenho para os oito. Cada peça sai de **um bloco só** da textura (`deUmBloco`): uma junta no meio de uma peça pequena lia como racha.
- **O plinto do Átrio** é o mesmo pedestal com a frente fechada: nunca teve nome.
- **As contas:** três fiadas de pedra escura, uma por linha, com beiral e peitoril. O algarismo ficou 2,2 vezes maior e em coluna; o anel do ZERO tem o miolo aberto e a cal inteira. Lê-se da
  passagem do Átrio (7 m). **Sem moldura** (é a do CONFIRMADO) e **sem casa em volta do número** (um ponto num quadrado é a palavra COISA).
- **A lápide que sobe:** solta pó da fresta quando começa a andar (vale para qualquer pedestal); atrás dela a folha, em pé numa soleira do vão, se solta, tomba um pouco para a frente e se aquieta; o papel
  clareia com a subida. Nenhuma luz nova.
- **O corredor do elevador:** três quadros de madeira escoram o teto, e a luz é a de um lampião na parede (antes, uma luz sem dono queimava a costela do teto). Um caixote, dois sacos e uma corda do lado
  de lá; passagem livre de 1,7 m. Nada escrito.
