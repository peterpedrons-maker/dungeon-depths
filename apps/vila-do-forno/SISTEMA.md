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
- **A tela da luta:** o time fica sempre no canto de baixo, à esquerda (rosto, vida e fôlego dos três), e os comandos à direita; no alto, de quem é a vez. O adversário leva nome
  e vida no pé, e um balão na frente do rosto com o que vai fazer e em quem. No mapa, as mesmas três fichas ficam no mesmo canto. (O Pedro já recusou duas versões: a de seis
  fichas nos cantos com painel grande, e a de tudo miúdo espalhado.)
- **Ao pegar uma luta** (referência do Pedro: Breath of Fire 3): todos se viram uns para os outros e somem, a câmera **desliza** até um lugar bom, sem corte, e cada time **entra pelo
  seu lado**. Ficam em duas fileiras inclinadas, bem afastadas, encarando-se. No mapa, os grupos param e olham para quem chega perto.
- **Na luta, um time fica de frente para o outro.** Música, efeitos sonoros e uma interface de RPG, com ícones.
- **O time é um só, do começo ao fim.** Escolhe-se no começo e viaja-se com ele: evolui, treina, veste. **Ninguém captura bicho do mato** (não é um jogo de coleção).
- **Os Feitos que desafiam:** bem mais para a frente, alguns Feitos muito fortes, **na última fase**, ficam parados em cantos do mundo. Fala-se com um deles, ele aceita uma luta
  e, se o jogador vence, ganha **aquele Feito na primeira forma**, que passa a poder entrar no time. É assim, e só assim, que o time muda.
- **Há equipamentos.**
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

**O elemento é só um empurrãozinho (decisão do Pedro): dano 10% maior ou 10% menor.** Quem é bem mais fraco não ganha de quem é mais forte por causa do elemento, como
acontece em Pokémon. O que decide é nível, treino, equipamento e estratégia. O "acertou em cheio" agora vem da força do golpe, não do elemento.

### O nível é a base, mas não decide sozinho (decisão do Pedro)

- Cada nível dá pouco mais da metade do que dava em atributos. O resto vem de **cuidar**: o treino escolhido, o equipamento, a evolução (+15%) e o **Laço**, que deixa tudo até 12% melhor.
- O Laço sobe vencendo juntos, com fruta e com carinho no menu, e desce quando o Feito cansa.
- A conta que guia: um contra um, um Feito bem cuidado e **3 níveis abaixo** ganha de um largado em uns 60% das vezes; **6 níveis abaixo**, quase nunca.
- `tools/afina.mjs` acha a força dos adversários em cada altura; `tools/simula.mjs` confere.

### Cada golpe tem a sua cena (pedido do Pedro)

- Todo Feito tem um golpe simples, de corpo, e as habilidades dele. **Cada um dos 87 golpes tem animação, efeito e som próprios**: cabeçada, garras, bicadas, rolar,
  saltar e cair em cima, rasante, língua, mordida, abraço, sopro, girar, dançar... A tabela é `CENAS`, em `src/golpes.js`. **Golpe novo só entra com a cena dele**:
  `tools/golpes.cjs` reprova o que não tiver ou que repetir a de outro.
- **Os membros agem:** quem bate ergue e desce a pata (ou o braço), quem morde abre a boca, quem sopra enche o peito, e todos correm com as pernas até o adversário. São 49 poses de gesto
  por Feito, em `acoes2.png` (`acoes2`, em `tools/folhas.py`); o giro usa os oito lados do corpo, e quem passa depressa deixa um vulto. Quem leva um golpe forte é jogado para trás.
- **Músicas de luta:** luta comum (`luta`), chefe (`chefe`) e, para quem é muito importante na história, uma só dele. O mascarado já tem a sua (`ivo`), e o Tiritão usa a de chefe.

### Depois da vitória (pedido do Pedro)

O herói e o time se juntam no meio e comemoram, e abre o **resumo**: a experiência de cada um, com a barra enchendo e o selo de quem subiu de nível, as moedas e o que se achou.
O primeiro toque termina a contagem; o segundo segue. Depois vêm o treino e a evolução, como antes.

**O que se acha** (`achados`, em `regras.js`), numa luta comum: fruta 24%, chá 14%, mel 5% e, raro (7%), uma peça simples de equipamento que combina com o nível.
O chefe e o mascarado não sorteiam nada: têm o prêmio deles, na conversa que vem depois.

## Os times

| Time | Parceiros (elemento, papel) e a evolução óbvia |
|---|---|
| Ofensivo | Vitral (Fogo, ataque) → Rosácea · Cobalto (Água, veloz) → Lazúli · Trisco (Céu, ataque) → Trovisco |
| Defensivo | Telhinho (Terra, protetor) → Fornalho · Capim (Água, cura) → Remanso · Nuvelo (Céu, controle) → Trovelão |
| Equilibrado | Bolota (Folha, força) → Carvalhão · Lumari (Luz, cura) → Luzerna · Tamico (Fogo, ataque) → Fogaréu |

Cada um pode virar outras três das nove formas, conforme o treino e o convívio. Golpes novos nos níveis 3 e 5, e o golpe da forma ao evoluir (a partir do
nível 8, umas 15 lutas).

## Os equipamentos (no jogo)

Cada Feito tem três lugares: **cabeça**, **corpo** e **amuleto**. Cabeça e corpo mudam os números; o amuleto muda o jeito de lutar. Põe-se no menu, em **Equipar**, que mostra
quanto cada atributo sobe ou desce antes de trocar. Tudo em `EQUIPOS` (`src/regras.js`).

| Onde | Peças |
|---|---|
| Tomé, na Vila | Chapéu de palha, Gorro de lã, Lenço xadrez, Colete de juta, Sino de barro (40 a 80 moedas) |
| Pinho, em Nogueiral | Faixa de corrida, Capacete de noz, Coroa de flores, Cinto de tora, Capa de folhas, Pena leve, Espelhinho (110 a 170) |
| Baús escondidos, dois por lugar | Pena leve e Gorro (estrada) · Raminho de hortelã e 60 moedas (Nogueiral) · **Emenda de ouro** e 90 moedas (as Raízes) |
| Vitórias | Lenço azul (o mascarado) · Cachecol do Tiritão |

Amuletos: o **Sino** dá 2 de fôlego no começo; a **Pena** adianta a primeira vez; o **Espelhinho** corta pela metade o primeiro golpe; a **Hortelã** cura um pouco a cada vez; a
**Emenda de ouro** segura o Feito com 1 de vida, uma vez por luta.

## Os Feitos que desafiam (a fazer, mais para a frente)

- São os seis **Guardiões** (um por elemento, `MUNDO.md`) e mais alguns pelo mundo. Ficam parados, à vista, com o nível em cima: dá para achar cedo e voltar muito depois.
- A luta só começa se o jogador falar com ele e aceitar. Perder não custa nada além de acordar na vila.
- Vencido, ele vai embora e deixa o Feito na **primeira forma**, no nível 1. Com mais de três Feitos, escolhe-se quem viaja numa casa da vila (a definir: qual).
- O recém-chegado precisa alcançar os outros sem virar trabalho: ganha experiência em dobro até chegar perto do nível do time (proposta).

## A estrada

Os grupos de três andam à vista, com o nível em cima. Campo: nível 1 a 3; barreiro, depois da ponte: 4 a 6; mata: 7 a 9. Eles voltam quando o time
descansa no lampião ou retorna de barco. Vencer dá experiência igual para os três e moedas para a loja do Tomé (fruta, chá, mel). O Brás recupera o
time de graça.

## A dificuldade

**Pedido do Pedro:** lutas divertidas e desafiadoras; no começo, nada de dificuldade; conforme o jogo avança, ela tem de aparecer. A regra que seguimos: **difícil no automático, vencível com
cabeça.** `tools/simula.mjs` joga cada trecho de três jeitos e acusa se sair da meta (time descansado, no nível do lugar, com o equipamento que se costuma ter ali; `sem`
no fim da linha mede sem equipamento: quem pensa ainda vence de 82 a 100%):

| Trecho | Quem pensa | Quem só bate forte | Quem aperta qualquer botão |
|---|---|---|---|
| Campo, 1–3 | 100% | 100% | 95% |
| Barreiro, 4–6 | 100% | 94 a 98% | 71 a 89% |
| **O mascarado**, 5–7 | 99% | 40 a 82% | 25 a 27% |
| Mata, 7–9 | 99% | 90% | 60 a 70% |
| Nogueiral, 10–13 | 99% | 83 a 90% | 68 a 71% |
| As Raízes, 14–16 | 99% | 81 a 87% | 65 a 72% |
| **Tiritão**, no nível 17 | 100% | 67% | 69% |

- **Quem pensa** se protege quando o balão avisa um golpe forte, cura na hora certa e derruba primeiro quem ameaça.
- **O que endurece com o nível:** os números deles (`TABELA`, em `regras.js`), a frequência dos golpes fortes, e a esperteza: escolhem quem está fraco e quem leva mais dano.
- **O mascarado** usa sempre o time que leva vantagem sobre o do jogador, no mesmo nível, com cura e proteção. Dele não se foge. Perdeu, acorda na vila e pode tentar de novo.
- **Toda luta acaba:** depois de muitas vezes, curar rende cada vez menos.
- **Lutas em 2×:** o botão no canto, durante a luta. Fica guardado.

## Quantos Feitos existem e como evoluem

Em **`BICHOS.md`**: os 100 (aprovado), até três evoluções, a nota de cada caminho, a régua dos tamanhos, as regiões e os chefes.

## Ideias guardadas (nada disto está no jogo)

Ivo, o rival, com um time que cresce junto · a luta de Alva que vira
conversa · mestres que ensinam golpes.
