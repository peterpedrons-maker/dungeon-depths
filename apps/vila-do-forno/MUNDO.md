# O mapa do mundo

Original, feito em maquete no gráfico do jogo (`tools/mundo.py`; no jogo, `src/mapa.js`). Um jogador, sem outros jogadores: o mundo se abre aos poucos, como nos RPGs de PlayStation 1.

**Pedido do Pedro:** mapa próprio · vários ambientes · **cada região com uma cidade principal e várias outras coisas** · um **continente afastado**, a que só se
chega **navegando**, talvez com um Feito que tenha essa habilidade.

**Aprovado pelo Pedro:** este mundo, com os 115 lugares. E uma regra: **o mapa-múndi serve só para o jogador se guiar.** Ele percorre tudo **andando**, de um mapa
para o outro (`passagens`, em `src/mundo.js`): tocar numa região do mapa mostra o que há nela, e nunca leva até lá. Um transporte mais rápido pode se abrir bem mais para
a frente; até lá, não. O barco do Cais Velho é só a travessia de um trecho de água, na beira do cais, e não um atalho.

**O desenho.** Dois continentes e um punhado de ilhas. Na **ilha do Forno-Mãe**, a montanha fica no centro e aparece desde o primeiro mapa; a viagem dá a volta
inteira nela e, de Bigorna, volta à vila e **fecha o círculo**. Aí se abre o mar, e **Lonjura**, do outro lado. O fim é voltar e subir a montanha.
O que não se conhece fica debaixo de nuvens, que se afastam quando se chega.

## Quantos lugares por região

**Pedido do Pedro:** mais lugares por região, com o Digimon World 3 como medida de **quantidade** (só isso: nomes, lugares e desenho são nossos), e lugares que
se veem cedo e só se abrem perto do fim. O que se achou, contando as listas da [Wikimon](https://wikimon.net/Category:Digimon_World_3_locations) pelo resumo da busca
(as páginas não abrem daqui, então pode faltar algum): Leste 11, Oeste 10, Sul 14 e Norte pelo menos 9; o Central não foi achado. Ou seja, **uns 10 por setor**, com uma cidade em cada.
O nosso: **10 por região**, em 11 regiões e o mar.

<!-- lugares -->
| Região | Cidade | Lugares | Masmorra | Segredo | Trancado, para voltar no fim |
|---|---|---|---|---|---|
| Costa do Barro | Vila do Forno | Cais Velho, Estrada do Barreiro, Cava de Barro, Mata do Alto, Praia dos Cacos, Campo de Trigo | Olaria Alagada | — | Forno Velho, Gruta da Maré |
| Nogueiral | Nogueiral | Mata Funda, Trilha dos Tocos, Lago das Nozes, Serraria Parada, Campo de Samambaias | As Raízes | Roda de Cogumelos | Copa da Nogueira, Tronco do Guardião |
| Candeia | Candeia | Ponte das Lamparinas, Cais dos Sapos, Brejo Baixo, Taboal, Vila Afogada | Torre Afundada | Poço dos Vaga-lumes | Casa sem Porta, Santuário da Luz |
| Vidraça | Vidraça | Mar de Dunas, Oásis, Cânion das Cores, Feira do Vento Quente, Caminho dos Ossos | Torre dos Vitrais | Estufa Perdida | Relógio de Areia, Santuário do Fogo |
| Alta Lã | Alta Lã | Pasto das Nuvens, Lago Gelado, Teleférico, Passo do Vento, Bosque Branco | Ninho da Nuvem | Gruta de Gelo | Castelo de Gelo, Santuário do Céu |
| Bigorna | Bigorna | Porto de Ferro, Pedreira, Minas Fundas, Trilhos Velhos, Praia da Ferrugem | A Grande Forja | Navio Encalhado | Cofre da Guilda, Poço sem Fundo |
| O Forno-Mãe | Cinzal | Campo de Cinzas, Escada das Brasas, Rio de Lava, Ponte de Basalto, Seis Piras | Galerias do Sopro, O Coração | — | Nascente do Fogo |
| Corália | Corália | Praia das Palmeiras, Recife Raso, Mangue Torto, Lagoa das Arraias, Jardim de Anêmonas | Palácio Submerso | Concha Gigante | Fossa Azul, Santuário da Água |
| Ventania | Ventania | Capim Alto, Escarpa do Eco, Campo das Pipas, Ninhal, Ponte de Corda | Moinho-Rei | Pedras no Ar | Ilha no Céu, Olho do Furacão |
| Breu | Breu | Floresta sem Sol, Rio que Brilha, Campo de Esporos, Vila dos Olhos, Mina dos Ecos | O Fundo | Gruta dos Cristais | Espelho Negro, Santuário da Terra |
| Primeira | Primeira | Selva Velha, Cachoeira dos Nomes, Jardim das Colunas, Mercado Soterrado, Mirante dos Ídolos | Templo do Primeiro Fogo | Biblioteca de Barro | Porta do Primeiro Nome, Escada Invisível |
| As ilhas do mar | — | Ilha do Farol, Ilha-Casco, Rota das Baleias | — | As Três Pedras, Ilha da Roda | Ilha que Some |

**Total: 115** (11 cidades, 59 lugares, 12 masmorras, 11 segredos, 22 trancados).
<!-- fim -->

A lista mora em `src/mapa.js`; `node tools/lugares.mjs` refaz esta tabela e a lista que a maquete usa. Os nomes fora das duas primeiras regiões são proposta.

**Tamanhos.** Nem todo lugar é um mapa grande como Nogueiral: por região, uns 3 grandes (a cidade, um campo, a masmorra), uns 4 médios e uns 3 pequenos, de uma tela só.

**Níveis:** Costa 1–10 · Nogueiral 10–17 · Candeia 17–24 · Vidraça 24–30 · Alta Lã 30–36 · Bigorna 36–42 · *o mar se abre* · Corália 42–47 · Ventania 47–52 · Breu 52–57 ·
Primeira 57–62 · Forno-Mãe 62–70 · os trancados, 60 em diante.

## Os trancados

- **A regra:** o jogador os encontra cedo, vê que há algo ali e entende **o que falta**, sem ter como abrir. Ficam no mapa com um cadeado, e a dica embaixo.
- **O que abre:** uma habilidade de viagem, uma peça de outro continente, ou o fim da história.
- **O que há dentro:** os seis **Guardiões**, um por elemento (Folha em Nogueiral, Luz em Candeia, Fogo em Vidraça, Céu em Alta Lã, Água em Corália, Terra em Breu), chefes opcionais,
  a 3ª evolução de alguns Feitos e os quatro segredos sem elemento.
- **Já dá para achar três deles andando:** a Gruta da Maré (na beira da vila), o Forno Velho (na mata da estrada) e a Copa da Nogueira (atrás da árvore grande, em Nogueiral).

## Habilidades de viagem (proposta)

Alguns Feitos, além de lutar, abrem caminho. Quem está no time ajuda; nenhuma passagem da história depende de um só Feito, sempre de um elemento ou de uma fase.

| Habilidade | Quem | Onde se aprende | O que abre |
|---|---|---|---|
| **Empurrar** (já no jogo) | qualquer evoluído | Estrada | troncos e pedras |
| **Alumiar** | os de Luz | Candeia | cavernas e a noite de Breu |
| **Derreter** | os de Fogo | Vidraça | gelo de Alta Lã |
| **Escavar** | os de Terra | Bigorna | minas e atalhos |
| **Navegar** | um Feito-tartaruga com vela no casco, novo, que se ganha em Bigorna | o mar | Lonjura e as ilhas |
| **Planar** | os de Céu | Ventania | abismos, e voltar a lugares antigos por cima |

## O que já está no jogo

A Vila do Forno (com o Cais Velho), a Estrada do Barreiro (com a Cava de Barro e a Mata do Alto) e Nogueiral (com a Trilha dos Tocos, a Mata Funda e a masmorra **As Raízes**, com o primeiro chefe), **Candeia** (o Brejo Baixo e a cidade) e a aba **Mapa** do menu, com as nuvens. O Feito navegador só aparece
desenhado no mapa; ainda não é um bicho do jogo.

**As Raízes** (`tools/raizes.py`): entra-se a pé pela porta no fundo da Mata Funda. É escura, e a luz vem de quem anda, dos cogumelos e das **três piras**: acender uma dá luz à sala e
**afasta as raízes** que fecham um caminho, em sequência, até o ninho do **Tiritão**, a salamandra que bebia o calor do forno. Grupos do nível 14 ao 16; o chefe, no 17,
com dois Tiriticos. Vencer acende o forno de Nogueiral de vez. No fundo, um túnel alagado dá para o brejo: é a saída para **Candeia**.

**Candeia** (`tools/candeia.py` e `tools/candeia_cidade.py`; `bash tools/lugar.sh brejo candeia` refaz tudo). Anoitece o tempo todo: água, chorões, taboas, vaga-lumes e lanternas. São dois mapas ligados a pé.
- **Brejo Baixo:** nove ilhas ligadas por passarelas, com o Taboal, o Cais dos Sapos e a **Ponte das Lamparinas**, que só se abre com as **três lamparinas** acesas (de Anselmo, de Nina e de Cira). Grupos do nível 17 ao 20.
  Segredo: o **Poço dos Vaga-lumes**, a que se chega pisando nas vitórias-régias. Do outro lado da água, fechado, o **Santuário da Luz**.
- **Candeia:** a cidade de palafitas em volta da **Candeia-Mãe**, a lamparina gigante que é o forno daqui. A venda do Girino, a casa da Dona Cira (que cuida do time) e a do Seu Anselmo se abrem. Em volta, a **Vila Afogada**, com
  grupos do nível 20 e 21. Do mirante se vê a **Torre Afundada**, a próxima masmorra, ainda fechada; do cais, a **Casa sem Porta**.
