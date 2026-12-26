# Capítulo 7 · O veredito · a arte (quadro de estilo, proposta do `cenografo`)

> Só para ver: `?vitrine=cap7` (`src/scene/rooms/cap7estilo.ts`; peças comuns em `src/scene/fundo.ts`). Fora do jogo, sem puzzle, nada salvo.
> Captura: `capitulos/cap7.png` na pasta de rascunho da sessão (1600×900).

**«O centro», a sala do Juiz.** Nada construído e nada escavado (§9): uma **concha lisa sem quina nem junta**, em que o chão sobe em curva e vira
parede (em planta, um trecho reto no meio, porque a marca enorme não pode dobrar com a parede, e curvas dos lados que voltam para trás de quem
entra), alta de perder de vista. **Uma luz só, a do poço**, que cai de muito alto num disco branco no chão, com a poeira só dentro do feixe. Na
parede, as **duas marcas do Juiz**, CONFIRMADO e BOATO, com uns 4 m de desenho (o painel tem 9 m: os símbolos ocupam menos da metade da célula),
feitas com a **frase acendível de verdade** (`makeBurnLine`): BOATO apagado no sulco marfim fosco; CONFIRMADO aceso no dourado da escrita (a voz
dele é a marca que acende; escolhi CONFIRMADO porque foi a primeira coisa que ele talhou, B2; no jogo, qual acende é do final). Nenhum corpo,
nenhum rosto, nenhum movimento além da luz (§10.1). Acima de cada marca, uma fuligem larga e macia (as vezes que ela acendeu; de longe quase não
se vê, só onde a luz pega). No chão, uma **trilha mais clara**, gasta pelos pés de todos os que vieram antes, da entrada até a luz (o único sinal
de gente no centro). **Paleta** (`PALETTE_CAP7`, 25 = 8 cinzas + 17): sem pedra; oito degraus de cinza até o branco do poço. **Para depois:** a
cena das sete linhas passando diante dele (F7) pede animação (uma linha dourada que corre pela parede e assenta); não fiz no quadro. Ideia
guardada e **não** usada, com risco: a sala do centro como o avesso do dado (as faces com os pontos como côncavos lisos enormes) entregaria de
graça a ideia que o final secreto pede que o jogador tenha sozinho (G3). **Não testado:** celular.

**O Juiz como personagem (quadro de teste, `?vitrine=juiz`, `src/scene/rooms/juiz.ts`; capturas em `juiz/` na pasta de rascunho).** Para ele não
ser uma voz que vem do nada, ganhou **um lugar**: uma **cátedra** (o assento de tribunal), alta demais para gente (degraus de 1 m, o assento a
5,6 m), **vazia**, da mesma pedra lisa da concha e sem junta nenhuma (o chão que subiu nesta forma: continua "nada construído"); o espaldar é
uma **estela de topo redondo** (a pedra da lei, onde a primeira sentença foi talhada). Escolhi a cátedra e não uma lápide solta porque o
assento vazio é um corpo que falta: lê "há alguém aqui" à primeira vista, coisa que uma estela sozinha não diz, e é a forma do ofício dele
(julgar); a estela no espaldar guarda o lado da lápide e da lei. As duas marcas ficam **na frente dos braços**, CONFIRMADO à esquerda e BOATO à
direita (as duas mãos de quem julga), com a fuligem de todas as vezes subindo por cima, só até o topo do braço. Nada é cúbico, nada tem pontos:
a cátedra não pode lembrar um dado (G3). **Respira:** a cada 9 s o assento vazio se enche devagar de uma luz **marfim** e o losango da boca clareia
(inspira 3,6 s, segura, expira 3,6 s); no fim do sopro, um pouco de pó sobe da borda do assento. Marfim, frio e lento, de propósito: o pulso
laranja num soquete é "acendível" na gramática do jogo, e isto não pode se confundir com aquilo. **Fala:** a boca sem rosto é um **losango
talhado** no espaldar, logo acima do assento (o mesmo losango que, pequeno, abre as frases da Casa: ele é a origem dessa escrita; sem ponto no
meio, que leria como olho). Quando ele fala, o losango acende em dourado, a luz sobe por uma haste, abre-se para os dois lados num risco talhado
e a linha é **talhada ao vivo** em cima dele, símbolo a símbolo (a frase acendível de sempre, `makeBurnLine`, a 0,34 s por símbolo, mais pesada
que o fogo do jogador), com um ponto de luz que talha na ponta e o pó da pedra caindo dela; depois a luz assenta, apaga **sem** a fuligem do erro
(aquela é a Casa recusando) e a pedra se fecha: ele fala sempre do mesmo lugar. A linha do quadro (`voce acender casa boato`, a 1ª da acusação)
é provisória; o texto é do `narrador`. **Os outros:** três ecos de pontos (`ecos.ts`) em volta do lugar do acusado, virados para a cátedra, de
cabeça baixa no silêncio, erguem a cabeça quando ele fala, cada um no seu tempo (um de pé, um ajoelhado, um com o caderno); o Escrivão, longe,
numa mureta alta da concha (8,6 m), debruçada como no Poço e de cabeça baixa: não olha para ele (no cap. 7 o desgaste do manto quase não se vê de
longe; pus só um pouco de pó de giz caindo da barra). Para as capturas: `__juiz = { speak, breath }` congela o momento. **Riscos e notas:** o
olho junta as duas marcas e o losango numa fileira; no quadro lê como trono, não como rosto, mas vale reconferir quando a sala for feita. O
pontinho gasto do marfim vira um ponto vermelho dentro do glifo aceso na paleta do cap. 7 (a paleta não tem marrom). De passagem, os ecos não
cintilavam (o relógio do shader era uma cópia): corrigido em `ecos.ts` com `share`. **Não testado:** desempenho medido no celular (só abri uma
vez a 844×390 com toque: roda).

**A melhorada do Juiz (pedido do Pedro; capturas em `juiz2/` na pasta de rascunho, todas de baixo, na altura do olho, do lugar do acusado ou
de trás dele).** Quatro pontos. **A escala:** as câmeras saíram da altura do assento e foram para o chão (1,6 m), e os ecos agora ficam no pé
dos degraus: um de pé, colado no 1º degrau, é a régua (um corpo de gente ao lado de um degrau de 1 m e de um assento a 5,6 m). **A forma:** o
espaldar virou uma **estela que sobe até sumir** (até 41 m, estreitando de ±4,7 para ±3,85 m), com uma laje mais larga e mais baixa atrás dela
(a silhueta em degraus contra a concha); a pedra escurece para cima (o poço não chega lá), e a luz que o disco devolve **sobe pela estela** num
degradê somado, que clareia no sopro (marfim) e quando ele fala (dourado). Os braços deixaram de ser almofadas: cada um é um **talude** (largo no
pé, estreito em cima, pelo lado de fora), de frente reta (a marca), quina chanfrada e uma rampa que sobe até encostar na estela (braço e espaldar
uma pedra só), com um contraforte mais baixo, também em talude, por fora; o assento ganhou uma laje grossa que sobra na frente (a linha de sombra
diz "assento"). Nada cúbico, nada de pontos, nenhum rosto (as marcas ficam abaixo da boca, a frase acima: não fecham olhos e boca). **A frase:**
talhada de uma borda à outra da estela (o símbolo com ~1 m, antes 0,86 m numa estela de 6,8 m; agora a linha tem ~8 m), mais alta (o risco a
10 m, a haste da boca até ele com 1,75 m e mais grossa): a fala sai do losango, sobe e se abre na pedra. **Ela e os ecos:** a mureta que
flutuava virou uma **varanda talhada na concha**: a pedra incha em volta de uma fenda alta de topo em arco, desce afinando por baixo da mísula
até sumir na parede (piso, mísula e fenda são uma peça), e dentro da fenda há a luz fria da passagem de onde ela veio, de modo que a silhueta
dela se lê contra ela; o peitoril baixou para 0,72 m (de baixo, o corpo dela aparece) e a luz fraca dela desceu para achar o manto e a mísula.
Os ecos ganharam um brilho (`gain` em `ecos.ts`, opcional; o cap. 3 continua igual), mais pontos (270 a 300) e uma sombra de contato; quando
ele fala, eles **acendem** (o brilho quase dobra) e erguem o rosto para a estela, cada um no seu tempo. Mantidos: a respiração de 9 s, o
losango, o pó, a paleta do cap. 7. **Não testado:** desempenho medido no celular (abri uma vez a 844×390 com toque: roda e os ecos leem
ainda melhor, os pixels são maiores).

**Ideia do Pedro para depois (10/12):** quando o Juiz fala, a luz sobre o trono se MEXE junto com a fala, em pulsos irregulares no ritmo de cada símbolo talhado, como uma boca abstrata, sem virar rosto. Fazer quando a sala do Juiz for construída (cap. 7). **Feita em 26/12, com a leitura das sete linhas («Cadeira Cativa», abaixo).**

---

## As salas (26/12): «Sem Corrimão» e «Cadeira Cativa»

Código: `rooms/c7descidaArte.ts` (a pedra), `rooms/c7descidaCena.ts` (o Contador e o Escrivão), `rooms/c7juizArte.ts` (a concha e as linhas), `rooms/c7escrita.ts` (a escrita a giz comum às
duas). A planta, as passagens e as caixas em que se bate continuam em `c7descida.ts` e `c7juiz.ts`.

**«Sem Corrimão».** *O patamar* é a pedra do Poço do primeiro dia: a coluna de luz entra por um furo redondo no teto, atravessa outro no chão, com um aro raso e sem mureta, e segue por um tubo
que clareia para baixo. *A ida*, seis trechos com arcos entre eles, e em cada um menos cor: a cantaria morna com o braseiro e a porta de madeira; os lintéis grossos com a balança, as correntes
e o contrapeso; as frestas azuis e um eco que escuta; a caverna com os cristais, um arco sozinho e a casa de alguém; a rocha polida com a gota; as folhas de pedra em pé, uma já só contorno.
*A volta* é uma galeria de cantaria que se solta: cada bloco acorda na junta, larga o símbolo que tem na face e escurece; por trás correm as seis linhas dele, e os degraus de escrita pisam-se.
As contas são da placa (um número só, até onde ele já andou), e o que se desfez não se refaz. *As oito coisas* ficam de pé sozinhas quando o muro delas se vai, e a 2 m dele cada uma vira a
palavra que é. A cor tem paleta própria (71, em `fundo.ts`), que se mistura com a do capítulo da metade da ida para baixo.

**O Contador** vai no muro do nascente e conta um passo a cada 0,6 m, para os 35 caberem no muro inteiro; se o jogador corre, dá dois de uma vez. **O Escrivão** está num vão por cima da porta: a
escada é paralela à linha de vista, e por isso ele se vê de qualquer degrau. Para lá de 34 m (o jogo só desenha 40) ele e a claridade dele são trazidos para perto, na direção e no tamanho
certos; a luz ao fundo da volta faz o mesmo (`perto7`).

**«Cadeira Cativa».** A concha, a cátedra e a respiração aprovadas no §210, com a luz no meio da sala, as duas marcas iguais e apagadas, e duas bocas cortadas na mesma pedra. A do poente está fechada pela
própria pedra e abre-se da altura em que a última linha entrou, para cima e para baixo. Os três ecos partilham um banco da mesma pedra. A chegada é um branco que cresce pela distância à luz (a
mesma conta nas duas salas, `brancoEm`), 0,9 s de branco, o escuro, e a luz que volta.

*As sete linhas passam pela estela* (pedido do Pedro, 26/12: passavam baixas e soltas, e não se percebia a relação com a cadeira). Cada uma sai da boca por onde ele entrou, sobe pela esquerda, assenta na pedra clara do
espaldar por cima do risco do §210 (`RULE_Y`), acende símbolo a símbolo com o traço de luz de qualquer palavra talhada (`makeWordGlow`), fica inteira acesa, apaga, solta-se a giz e entra na parede do lado. Vem em duas
filas (as primeiras palavras em cima), com símbolos de 2,15 m, iguais nas sete: numa fila só teriam metade do tamanho e não se liam no telefone. No ar é uma fita só, com a fila de baixo à frente.

*A leitura.* A luz por cima da cadeira dá um pulso por símbolo, de força e duração desiguais (por semente), e o losango clareia com ela, como quem lê em silêncio. A força média é a mesma em todas as linhas: nenhuma palavra
pesa mais do que outra, para não ser pista da parede final. Ele não fala (as duas marcas ficam apagadas), os ecos não levantam a cabeça, e a respiração só volta depois de tudo. O código é da sala (`c7juizArte.ts`,
`FilaDaEstela` em `c7escrita.ts`); o quadro do §210 não mudou.

| `TEMPO7` | s | o quê |
|---|---|---|
| `nada` | 2 | na luz, antes da 1ª linha |
| `passo` | 6 | de uma linha à seguinte |
| `vem` | 4,4 | da boca à estela |
| `simbolo` | 0,36 | cada símbolo a acender (quatro ou cinco por linha) |
| `inteira` | 1,2 | a linha toda acesa |
| `apaga` | 0,9 | apaga, ainda na pedra |
| `vai` | 3,8 | da estela à parede do lado |
| `abre` / `pensa` | 2,4 / 1,5 | a parede abre-se; o pensamento dele |

Ao todo, cerca de 50 s até a última entrar. A seguinte já vem no ar quando a outra parte. Sair pára tudo onde está, e voltar retoma.

**Para os finais:** `concha7`, `bocaLisa7`, `mudos7` e `pedraLisa7` montam-se sozinhos em qualquer grupo; `LinhaQuePassa` põe uma frase a giz a andar por um caminho.

**O que barra na descida** mede-se na própria pedra: `arteDescida7` lê as malhas da ida e, de 0,4 em 0,4 m, faz as caixas do jogador e do dado com o que sai do muro (cristais, molduras, cintas, rocha). Quem
mexer nas peças não precisa de refazer caixas à mão. O braseiro está num nicho do muro do poente, fora da linha entre a porta e a boca da ida.

**«A Parede Lisa»** (`rooms/c7paredeArte.ts`). A pedra lisa e mais nada: dois muros altos, o chão gasto no meio, e ao fundo a parede em que se escreve, que acaba aos 2,1 m numa mureta com ela atrás, ao alcance do braço dela. O
enquadramento, a pedra e a paleta (64) são os do plano dos finais, que começa aqui. A luz vem da entrada, pelas costas: a sombra dele cai na pedra em que ele escreve; outra, fraca, desce do alto pela pedra e morre para os lados.
A mureta tem um beiral fino (sai 5 cm, 10 cm de alto) e a sombra dele, e o chão devolve um pouco da parede. O cubo claro que mostra onde o dado vai pousar não aparece nas três salas (`Room.semMira`): na pedra lisa parecia uma mancha. *A casa vazia* é a mesma pedra, com o
quadrado e as nove covinhas riscados fino (`pedraDaCasa`). *O giz* é branco-frio nesta sala (`ctx.chalk.tinta`); o que a parede lê fica dourado, símbolo a símbolo, a frase incluída, e cai em pó branco: igual para
tudo o que se escreva. *Os montinhos* são pó de giz (`monteDePo`), iguais em tudo menos no acaso.

**A mão dela** (`rooms/maoDela.ts`). É o corpo aprovado inteiro (`scribeRig.ts`), sem peça nenhuma a mais e sem nada que estique: corre até à casa, dobra a cintura sobre o beiral, o ombro direito desce, a outra
mão segura-se no alto da mureta, e o braço chega à pedra porque ela está ao alcance dele. (A 1ª versão tinha a mureta a 3,1 m e uma manga solta que se esticava até lá; o Pedro reprovou-a, com razão.)

| medida | valor | de onde vem |
|---|---|---|
| ombro–cotovelo, cotovelo–punho, punho–pontas | 27,8 cm, 26,7 cm, cerca de 26 cm | do `escrivao.glb` |
| ombro, de pé e debruçado (acima do chão dele) | 1,38 m; de 0,99 m (pontos) a 0,75 m (o mais baixo) | medido na pose |
| alto da mureta (`SALA.mureta.y`) | 2,10 m | o ombro debruçado menos o braço, com o cotovelo dobrado, dá o giz a 1,62–1,79 m |
| chão dele | 1,35 m: `CINTURA` = 0,75 m abaixo do alto | a mureta dá-lhe pela cintura |
| meio do corpo | `RECUO` = 0,33 m atrás da face da parede | a barriga encosta à pedra |
| mureta e beiral | 17 cm de espessura; `BEIRAL` = 5 cm para fora, `GROSSO` = 10 cm de alto | o braço desce por fora, sem tocar a moldura da casa |

O corpo fica 42 cm à direita da casa: vê-se a cara, o braço e a mão, e a frase fica livre. Abaixo de 1,68 m (`ALCANCE`; a fila de baixo) ele não chega: debruça-se até ao limite, faz o gesto no ar, o giz do jogador não sai
da mão dele, e a palavra apaga-se. A mão pára à flor da pedra (medida nos pontos dela, em cada quadro). A luva é a mesma, com mais luz só nesta sala. O giz dela fica pousado no beiral enquanto a mão desce. Os cinco dedos
abrem-se um de cada vez: nesta cópia do corpo cada um tem os seus ossos (`makeScribeRig({ dedos: true })`); a forma da mão não muda. A pose ganhou campos opcionais (`curva`, `tomba`, `parapeito`, `punho`, `cotovelo`,
`cadaDedo`, `direto`; `scribe.ts`), que mais nenhuma sala usa. Enquanto ela o segura, o giz do jogador sai do canto da tela (`Room.gizFora`). Fica na pedra uma mancha clara.
