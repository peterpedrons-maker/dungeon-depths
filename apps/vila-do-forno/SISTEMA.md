# O sistema de jogo

**Decidido pelo Pedro**
- RPG por turno, longo, com parceiros; sem pensar em chefe final agora.
- **É um RPG tradicional**, com história de verdade (`HISTORIA.md`): cena de abertura, trama, personagens interessantes e muita criatividade.
- No Novo Jogo: menina ou menino, com uma personalização simples. A abertura é uma cena no próprio gráfico do jogo.
- Três times prontos para escolher: ofensivo, defensivo e equilibrado. O time segue o jogador pelo mapa.
- **Três contra três, todos em campo.** A luta é **no próprio cenário**: todos somem por um instante e reaparecem em posição, e o que estiver na
  frente (a árvore, a casa) some inteiro e deixa só o pé, sem que ninguém seja pintado por cima. Nada de outra tela.
- Os bichinhos têm status, e **o mais rápido age primeiro**. Cada um tem golpes próprios e aprende outros com o nível.
- **Evoluir não faz crescer:** mais forte, mais bonito e mais detalhado, do mesmo tamanho.
- **Evoluiu, ficou evoluído para sempre.** Nada de evoluir no meio da luta.
- Os adversários são **bichinhos fofos**, não objetos.
- **Tudo em tela cheia:** andando, o cenário ocupa a tela, com o objetivo num canto, o time no outro e o botão de agir só quando há com quem. Na conversa a câmera
  sobe, para quem fala não ficar atrás do painel.
- **Na luta, nada tapa ninguém:** árvore, casa ou barraca que cubra um pedaço de qualquer um some, e ninguém é posto atrás de cerca ou cesto.
- **A tela da luta:** o cenário ocupa a tela inteira; a vida fica no pé de cada bicho, o plano do adversário num balão em cima dele, e embaixo só uma barra fina
  de comandos, que some durante os golpes (o Pedro achou ruim a versão com seis fichas nos cantos e o painel grande).
- **Na luta, um time fica de frente para o outro.** Música, efeitos sonoros e uma interface de RPG, com ícones.
- **Vai-se a todo lugar andando.** O mapa-múndi só guia; transporte mais rápido, talvez, bem mais para a frente.

O resto desta página são os detalhes, e pode mudar.

## A luta

- **Status:** Vida, Força (golpes de corpo), Defesa, Rapidez e Saber (skills e cura). As carinhas no alto mostram quem age nas próximas vezes; golpes pesados demoram mais para a vez voltar.
- **O adversário avisa** o golpe e o alvo antes de agir. É daí que vem a estratégia: proteger quem vai apanhar, atrasar quem ia bater, derrubar antes.
- **Fôlego** (0 a 6): o golpe simples devolve 2, os fortes gastam de 1 a 6. Proteger devolve 2 e corta o dano pela metade.
- **Golpes** num só, nos três, num amigo ou no time inteiro: dano, cura, escudo, chamar os golpes para si, atrasar, ofuscar, acelerar.
- Quem fica sem vida **cansa** e senta; ninguém se machuca. Se os três cansam, o time acorda na vila.

| Elemento | Vence | Perde para |
|---|---|---|
| Fogo | Folha, Luz | Água, Terra |
| Água | Fogo, Terra | Folha, Céu |
| Folha | Água, Céu | Fogo, Luz |
| Terra | Céu, Fogo | Água, Luz |
| Céu | Luz, Água | Terra, Folha |
| Luz | Terra, Folha | Fogo, Céu |

Forte: dano × 1,5. Fraco: × 0,67.

## Os times

| Time | Parceiros (elemento, papel) e a evolução óbvia |
|---|---|
| Ofensivo | Vitral (Fogo, ataque) → Rosácea · Cobalto (Água, veloz) → Lazúli · Trisco (Céu, ataque) → Trovisco |
| Defensivo | Telhinho (Terra, protetor) → Fornalho · Capim (Água, cura) → Remanso · Nuvelo (Céu, controle) → Trovelão |
| Equilibrado | Bolota (Folha, força) → Carvalhão · Lumari (Luz, cura) → Luzerna · Tamico (Fogo, ataque) → Fogaréu |

Cada um pode virar outras três das nove formas, conforme o treino e o convívio. Golpes novos nos níveis 3 e 5, e o golpe da forma ao evoluir (a partir do
nível 8, umas 15 lutas).

## A estrada

Os grupos de três andam à vista, com o nível em cima. Campo: nível 1 a 3; barreiro, depois da ponte: 4 a 6; mata: 7 a 9. Eles voltam quando o time
descansa no lampião ou retorna de barco. Vencer dá experiência igual para os três e moedas para a loja do Tomé (fruta, chá, mel). O Brás recupera o
time de graça.

## A dificuldade

**Pedido do Pedro:** lutas divertidas e desafiadoras; no começo, nada de dificuldade; conforme o jogo avança, ela tem de aparecer. A regra que seguimos: **difícil no automático, vencível com
cabeça.** `tools/simula.mjs` joga cada trecho de três jeitos e acusa se sair da meta (time descansado, no nível do lugar):

| Trecho | Quem pensa | Quem só bate forte | Quem aperta qualquer botão |
|---|---|---|---|
| Campo, 1–3 | 100% | 100% | 95% |
| Barreiro, 4–6 | 100% | 90 a 98% | 74 a 90% |
| **O mascarado**, 5–7 | 99% | 20 a 60% | 14 a 24% |
| Mata, 7–9 | 100% | 90% | 72 a 77% |
| Nogueiral, 10–13 | 97% | 80% | 64% |
| As Raízes, 14–16 | 97% | 75 a 82% | 58 a 68% |
| **Tiritão**, no nível 17 | 100% | 68% | 57% |

- **Quem pensa** se protege quando o balão avisa um golpe forte, cura na hora certa e derruba primeiro quem ameaça.
- **O que endurece com o nível:** os números deles (`TABELA`, em `regras.js`), a frequência dos golpes fortes, e a esperteza: escolhem quem está fraco e quem leva mais dano.
- **O mascarado** usa sempre o time que leva vantagem sobre o do jogador, no mesmo nível, com cura e proteção. Dele não se foge. Perdeu, acorda na vila e pode tentar de novo.
- **Toda luta acaba:** depois de muitas vezes, curar rende cada vez menos.
- **Lutas em 2×:** o botão no canto, durante a luta. Fica guardado.

## Quantos Feitos existem e como evoluem

Em **`BICHOS.md`**: os 100 (aprovado), até três evoluções, a nota de cada caminho, a régua dos tamanhos, as regiões e os chefes.

## Ideias guardadas (nada disto está no jogo)

Trazer novos parceiros para o time · emendas de ouro e esmaltes como equipamento · Ivo, o rival, com um time que cresce junto · a luta de Alva que vira
conversa · mestres que ensinam golpes.
