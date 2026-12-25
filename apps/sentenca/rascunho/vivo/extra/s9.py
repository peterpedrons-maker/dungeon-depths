p='docs/cap6/textos.md'
s=open(p,encoding='utf8').read()
a=s.index('No código: os nomes, o título da s7 e os textos (`C6_LEIS`')
b=s.index('\n',a)
s=s[:a]+'No código: os nomes, o título da s7 e os textos (`C6_LEIS` e `C6_VARAL`, em `src/story/c6textos.ts`). As duas salas já se jogam em forma simples (`c6letramiuda.ts`; `c6fundo.ts` e `varalCena.ts`), com estes textos.'+s[b:]
a=s.index('### 9.2 Como se aprendem FECHAR'); b=s.index('---\n\n## 10. A sala 8')
novo='''- **O rótulo da alavanca:** «Puxar a alavanca» / «Pull the lever» / «Tirar de la palanca», como em todas as alavancas do capítulo 5. Em espanhol, «Tirar» sozinho também é «jogar fora»; «tirar de» só pode ser puxar.

### 9.2 Como se aprendem FECHAR e QUEBRAR
Nenhuma figura: **a lei age diante dele.** Quando a Casa vai cumprir uma lei, a linha dela clareia, e só então a coisa acontece. É assim que ele sabe qual frase fez o quê.
**A primeira leitura a Casa faz sozinha,** quando ele chega ao chão, e tudo acaba como começou: ele vê as cinco leis cumpridas antes de mexer em qualquer uma.

| palavra | o que ele vê | por que não se confunde |
|---|---|---|
| **FECHAR** | A linha `fechar todos porta` clareia, e as portinholas abertas batem | PORTA e TODOS já se leem, e só falta uma palavra. ABRIR está no mesmo quadro: são dois riscos em pé, afastados; FECHAR, os mesmos dois, encostados |
| **QUEBRAR** | As pedras já estão nas placas. A linha `quebrar todos pedra` clareia, uma racha em degrau corre por elas, e elas se partem | A racha tem a forma do glifo. **Sem martelo:** com ele, a palavra seria BATER. E a pedra já estava parada: se rachasse ao chegar, seria CAIR |

**O que isto paga:** FECHAR nas duas grades do capítulo 3, e o título QUEBRAR de Dominó (cap. 4).

### 9.3 As leis e a porta, como ficaram no jogo
O quadro, de cima para baixo (é a ordem em que a Casa lê). **As leis são a máquina:** trocar uma palavra muda o puzzle e a prova (`docs/cap6/puzzles.md` §8; `tools/verify_c6_letramiuda.mjs`).

| nº | glifos (ids) | leitura | sem o NÃO de dentro |
|---|---|---|---|
| 1 | `abrir porta sem fogo` | Abra a porta sem fogo. | abra a porta com fogo |
| 2 | `quebrar todos pedra` | Quebre todas as pedras. | |
| 3 | `quebrar pedra com fogo` (debaixo da portinhola do quadro) | Quebre a pedra com fogo. | |
| 4 | `fechar todos porta` | Feche todas as portas. | |
| 5 | `colocar pedra acima porta sem fogo` | Ponha a pedra em cima da porta sem fogo. | ponha a pedra em cima da porta com fogo |

**A porta da sala:** `todos placa com pedra seguir abrir porta conf` (Todas as placas com pedra, então abra a porta).

Revisão das frases (24/12): nenhuma troca.
- **A 3 tem duas leituras,** «a pedra que está com fogo» e «quebre-a usando fogo». As duas apontam para a mesma pedra.
- **PORTA, nas leis, são as portinholas** (as três da máquina e a do quadro); na verga, é a porta da sala. Quem lê a 1 pode esperar que a saída, que também não tem fogo, se abra. A primeira leitura mostra que não. Ajuda se quadro e
  máquina parecerem uma peça só, longe da saída (pedido ao `cenografo`).
- **A frase da porta tem 8 símbolos,** mais que os 6 de costume. Todas as palavras já foram ensinadas, e ela fica à vista o tempo todo.
- **Do banco de dez leis que esteve aqui** ficaram a 2 e a 4; as outras três são do `enigmista`. Continua fora de qualquer lei: DADO, VOCÊ, CASA, ESCOLHER, LANÇAR, SENTENÇA, CONDENADO e NUNCA (SEMPRE ainda não tem achado).

'''
s=s[:a]+novo+s[b:]
s=s.replace("(que é também a reserva da s10: só uma das duas).\n- **O rótulo","(que é também a reserva da s10: só uma das duas).\n- **O rótulo")
open(p,'w',encoding='utf8').write(s)
