# O sistema de jogo

**Decidido pelo Pedro**
- RPG por turno, longo, com parceiros; sem pensar em chefe final agora.
- No Novo Jogo: menina ou menino, com uma personalização simples. A abertura é uma cena no próprio gráfico do jogo.
- Três times prontos para escolher: ofensivo, defensivo e equilibrado. O time segue o jogador pelo mapa.
- **Três contra três, todos em campo.** A luta é **no próprio cenário**: todos somem por um instante e reaparecem em posição, e o que estiver na
  frente fica transparente. Nada de outra tela.
- Os bichinhos têm status, e **o mais rápido age primeiro**. Cada um tem golpes próprios e aprende outros com o nível.
- **Evoluiu, ficou evoluído para sempre.** Nada de evoluir no meio da luta.
- Os adversários são **bichinhos fofos**, não objetos.

O resto desta página são os detalhes, e pode mudar.

## A luta

- **Status:** Vida, Força, Defesa, Rapidez. A faixa «Vez» mostra quem age nas próximas vezes; golpes pesados demoram mais para a vez voltar.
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

| Time | Parceiros (elemento, papel) → evolução |
|---|---|
| Ofensivo | Vitral (Fogo, ataque) → Rosácea · Cobalto (Água, veloz) → Lazúli · Trisco (Céu, ataque) → Trovisco |
| Defensivo | Telhinho (Terra, protetor) → Fornalho · Capim (Água, cura) → Remanso · Nuvelo (Céu, controle) → Trovelão |
| Equilibrado | Bolota (Folha, força) → Carvalhão · Lumari (Luz, cura) → Luzerna · Tamico (Fogo, ataque) → Fogaréu |

Golpes novos nos níveis 3 e 5; a evolução é no nível 8, com um golpe próprio (umas 15 lutas).

## A estrada

Os grupos de três andam à vista, com o nível em cima. Campo: nível 1 a 3; barreiro, depois da ponte: 4 a 6; mata: 7 a 9. Eles voltam quando o time
descansa no lampião ou retorna de barco. Vencer dá experiência igual para os três e moedas para a loja do Tomé (fruta, chá, mel). O Brás recupera o
time de graça.

**Equilíbrio** (`tools/simula.mjs`): no mesmo nível, quem escolhe bem vence quase sempre com os três times; quem aperta ao acaso cai de ~90% no
nível 1 para ~60 a 70% no nível 7. Entrar num trecho dois níveis acima costuma dar derrota.

## Proposta: evolução em ramos (pedido do Pedro, falta ele aprovar o formato)

Cada parceiro teria **três formas possíveis**, conforme o jeito de treinar; a escolha é para sempre. Nada disto está no jogo ainda.

- **Treino:** a cada nível, o jogador dá um ponto a Força, Defesa ou Rapidez.
- **No nível 8**, o atributo mais treinado decide a forma: a **Brava** (Força), a **Guardiã** (Defesa) ou a **Ligeira** (Rapidez). Cada forma tem visual,
  golpe e papel próprios, e pode mudar de elemento.
- **Uma forma secreta** por parceiro, com condição especial (nunca ter cansado, um item raro, a amizade alta).
- **No menu**, a árvore mostra as formas como sombras, e a dica de cada uma.
- **Mais tarde (nível 20)**, uma segunda evolução em cima da primeira.

Arte: hoje há 9 evoluções, uma por parceiro. Três por parceiro pedem mais 18.

## Ideias guardadas (nada disto está no jogo)

Trazer novos parceiros para o time · emendas de ouro e esmaltes como equipamento · Ivo, o rival, com um time que cresce junto · a luta de Alva que vira
conversa · mestres que ensinam golpes.
