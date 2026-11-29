# As passagens que esperam · a arte (cenógrafo, proposta para o Pedro aprovar)

> A cara da promessa, da câmara e da parede que abre, os lugares na planta e as regras de cenário. As regras de cada passagem são do enigmista
> (`regras.md`), as palavras, os desenhos pedidos e as folhas são do narrador (`textos.md`). **Nada daqui está no jogo**: só a sala de exemplo,
> fora da lista de salas.

## 1. Como ver
| endereço | o que mostra |
|---|---|
| `?vitrine=passagem` | a sala de exemplo (`src/scene/rooms/passagemEstilo.ts`): a parede da promessa fechada; **E** perto da lacuna abre (só nesta sala) |
| `?vitrine=passagem&aberta=1` | a mesma sala com a câmara já aberta |

As palavras da sala de exemplo são de mentira (a frase «ABRIR ▢» e a câmara de CAMINHO, com duas portas e o rastro de pés), só para ver a
parede inteira. As de verdade vêm do `textos.md`.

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
  moldura) e, **logo abaixo, o desenho** no estilo dos relevos da Escadaria (CASA e SALA): traço de cal com a sombra do sulco, figuras simples,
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
