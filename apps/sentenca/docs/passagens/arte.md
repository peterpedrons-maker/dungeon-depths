# As passagens que esperam · a arte (cenógrafo, proposta para o Pedro aprovar)

> A cara da promessa, da câmara e da parede que abre, os lugares na planta e as regras de cenário. As regras de cada passagem são do enigmista
> (`regras.md`), as palavras, os desenhos pedidos e as folhas são do narrador (`textos.md`). **Agora no jogo** (`DESIGN.md` §161,
> `src/scene/passagem.ts`); a sala de exemplo continua fora da lista de salas. Mudou ao entrar: a P3 foi para o corredor de ENTRADA da
> Biblioteca (o da Balança desembocava no puzzle da Balança); a portinha da P4 foi do canto do patamar alto para a galeria (ali cabe a câmara,
> e as lacunas ficam na parede fixa); o glifo fica em cima do desenho; P1 e P4 afundam, P2 e P3 correm de lado.

## 1. Como ver
| endereço | o que mostra |
|---|---|
| `?vitrine=passagem` | a sala de exemplo (`src/scene/rooms/passagemEstilo.ts`): a parede da promessa fechada. Nesta sala o jogador já tem o **giz** (Tab/Q troca): ele **escreve PORTA na lacuna à mão** e o selo afunda |
| `?vitrine=passagem&aberta=1` | a mesma sala com a câmara já aberta |

A frase da sala de exemplo é a L1 do narrador, «ABRIR ▢ CONFIRMADO» (falta PORTA), e a câmara é a de VER (`textos.md` §1.2); quais frases e
quais câmaras entram de verdade, e onde, é do `regras.md` (o enigmista preferiu outras frases: a L1 tem duas respostas depois da s17).

## 1b. A chave é ESCREVER (pedido do Pedro: "escrever com o giz", não escolher o glifo)
- A lacuna é a pedra polida de sempre (`inscription.ts`, `words` com `null`), do tamanho de uma célula de glifo: na sala de exemplo, a frase
  tem 40 cm por símbolo, e a lacuna ~52 cm, para dar para desenhar à mão.
- O jogador risca com o giz (o giz livre do jogo, `chalk.ts`). Quando ele para de riscar (0,8 s sem traço novo), a Casa lê a pedra
  (`readGap` em `passagemEstilo.ts`): compara os pontos de giz com **todos os glifos de um símbolo da língua** e fica com o mais parecido (a
  nota é a média de "o traço cobre o glifo" e "o traço fica no glifo", com 9 px de folga, um terço da distância entre dois pontos da grade).
  Só abre se o mais parecido for a palavra esperada, com nota 0,7 ou mais.
- **Testado no navegador** (riscando com `__mdd.stroke`): PORTA certinho, PORTA tremido, menor e deslocado, e PORTA maior e deslocado abrem;
  SALA, CASA, LIVRO, CHAVE (a mesma moldura com traços a mais) e ABRIR não abrem. Antes da comparação com todos os glifos, SALA, CASA, LIVRO e
  CHAVE passavam por PORTA. **Não testado:** a mão de uma pessoa de verdade, no PC e no celular (o traço de quem desenha com o dedo).
- No erro, nada acontece (o giz fica; o jogador apaga e tenta de novo). O que o erro mostra é do enigmista.
- O giz só está ligado nesta sala de exemplo e na sala de teste (`CHALK_OK` em `scene.ts`); no jogo, ele chega no capítulo 2.

## 2. A cara da PROMESSA (sempre a mesma, em todo o jogo)
O jogador tem de aprender sozinho, sem texto: "esta parede tem alguma coisa; ainda não sei abrir". Para isso a promessa tem sempre os mesmos
quatro sinais, e **nada mais no jogo** usa esses quatro juntos:
1. **Outra pedra.** No meio do tijolo, um trecho de **blocos grandes de pedra lavrada** (3 × 5, de 47 × 46 cm), assentados **sem argamassa**,
   em tons um pouco diferentes, saindo 1 cm da parede, com uma verga de pedra em cima. É outra mão, outra época.
2. **O fio de luz nas juntas.** Por algumas juntas (inteira em cima e de um lado, falhando nas outras) passa uma luz fria e pálida: tem um
   espaço atrás. (A luz é desenhada dentro da junta: a fresta de 3 cm sozinha vira contorno escuro no pós-processo.)
3. **O sopro.** Poeira fina sai das juntas e corre para fora (`fineDust`), e de perto se ouve o ar passando (`windNear`). No escuro de castigo
   da Casa, o fio de luz das juntas continua aceso: é a luz de outro lugar.
4. **A frase ao lado**, talhada na altura de ler (1,3 a 2,0 m), com o que falta: uma **lacuna** (a pedra polida emoldurada que o giz vai
   preencher), uma palavra que ainda não se lê, ou um soquete/placa que pede a ferramenta seguinte (regra do enigmista).

**O que a promessa nunca faz:** não brilha em dourado (é a cor da frase acesa), não tem moldura talhada em volta da frase (é a marca de
CONFIRMADO), não tem tocha apagada perto (pareceria puzzle de acender), não fica dentro de sala de puzzle nem no que um puzzle precisa ver,
alcançar ou acertar. Proposta (ainda não feita): o dado da mão olhar para ela de vez em quando, como olha para portas, sem falar nada.

## 3. A parede que abre
- O selo **afunda no chão de uma vez**, como uma laje (2,2 s, devagar no começo), com o chão tremendo de leve (`ctx.shake`) e o som do segredo
  (`'secret'`, a laje pequena correndo; o sonoplasta pode fazer um mais pesado para as passagens).
- O fio de luz e o sopro somem quando ele começa a descer; a câmara se acende aos poucos.
- Aberta, ela **fica aberta** (é salvo, como as gemas e as folhas) e o vão é um caminho como outro qualquer (o dado passa, o jogador passa).

## 4. A CÂMARA de significado (o pedido do Pedro)
- Pequena (1,6 × 4 m na sala de exemplo), com a luz fria de uma fresta alta no fundo, sem tocha: um lugar quieto.
- Na parede do fundo, uma **laje lisa de pedra lavrada** com o **glifo talhado em cima** (o mesmo talhe com cal de toda escrita da Casa, sem
  moldura) e, **logo abaixo, o desenho** com o mesmo vulto e o mesmo talho dos relevos do capítulo 2 (`achados.ts`: `vulto`, `carve`; o 1º
  desenho, de duas portas, ficou mal feito, palavras do Pedro, e foi refeito assim): traço de cal com a sombra do sulco, figuras simples,
  sem escrita dentro do desenho e sem pontos em grade (a forma da língua). O traço do desenho é um marfim mais apagado que o da escrita, para
  não puxar para o dourado da frase acesa na paleta.
- Olhar o glifo manda a palavra ao caderno, como toda inscrição; o desenho é o que a ensina (canal forte `figura` do `verify_vocabulario`).
- **Observação:** nos murais da Biblioteca e na Escadaria a ordem é a figura em cima e a palavra embaixo. O Pedro pediu o glifo em cima e o
  desenho embaixo; fiz assim. Se preferir a mesma ordem dos murais, é trocar duas alturas.
- Quando a passagem guarda uma **folha dela** em vez de uma palavra, a câmara tem o lugar da folha (uma pedra-banco com a folha em cima, como
  os nichos de segredo) e o mesmo glifo/desenho pode ficar ou não (decisão do narrador).

## 5. Onde, na planta (o que eu confiro antes de construir)
- A câmara precisa de **espaço atrás da parede**: entre salas, encostada num corredor, ou dentro da sala (um caixote de alvenaria encostado na
  parede, como na sala de exemplo, quando não há espaço livre do outro lado). Eu confiro na `planta.json` que a câmara não entra em outra sala
  nem em outro corredor.
- Melhor no caminho que se refaz: a **Biblioteca** (o centro, onde o giz chega), os **corredores de ligação** (agora com tochas e seteiras:
  a promessa vira o único trecho de pedra lavrada do corredor) e os **respiros**. Os lugares exatos saem do `regras.md`.
- Atalhos: quando a passagem é um atalho (o "atalho secreto ao Poço" da planta, por exemplo), a câmara vira um corredor novo, e a planta
  ganha a ligação (`tools/planta/planta_cap1.py`).

## 6. Desempenho
A promessa é poucas caixas, uns fios de luz sem iluminação real e a poeira fina; a câmara tem uma luz fria fraca (entra no rodízio como as
outras). Nada que pese.

## 7. [DECIDIR] (o que é do Pedro)
1. **A cara da promessa** (pedra lavrada sem argamassa, fio de luz nas juntas, sopro com poeira, a frase ao lado): aprovada como a marca de
   todas as passagens?
2. **Glifo em cima e desenho embaixo** (como pedido) ou **desenho em cima e glifo embaixo** (como os murais e a Escadaria)?
3. **A parede afunda no chão** ou **corre para o lado** (como uma porta de correr de pedra)?
