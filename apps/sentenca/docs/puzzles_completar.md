# Os puzzles de COMPLETAR A FRASE (proposta do enigmista, para o Pedro aprovar)

Pedido do Pedro: falta um tipo de puzzle, o de **completar a frase**, em que o jogador preenche a lacuna com glifos que **já avistou**. Ele quer
esse tipo **mais vezes, sem nunca repetir**: cada vez com uma variação.

O primeiro está no jogo: A Ponte de Frases, sala 14, "a ponte que se acende" (`DESIGN.md` §121.4, escolhida pelo Pedro). Fora ela e A Lacuna (s12
do capítulo 2, já projetada), tudo aqui é proposta.

## A regra da série
- **A lacuna** é uma pedra polida emoldurada dentro de uma frase talhada (a mesma do giz: `inscription.ts`, `words` com `null`). O jogador sempre
  sabe onde falta a palavra.
- **As opções** são sempre palavras já avistadas (conferir com `verify_vocabulario.mjs`), e as erradas são da mesma família: um número no lugar de
  outro, TODOS no lugar de um número, PEQUENO no lugar de GRANDE.
- **Completar é afirmar**, e a Casa julga a frase completa contra o que se vê e se lê na sala. É a gramática de «dizer é fazer».
- **Cada volta muda uma coisa só.** Os eixos:
  1. o que entra na lacuna;
  2. com que ferramenta se escreve;
  3. quantas lacunas, e como elas se prendem;
  4. o que a Casa quer da frase.
- **Nunca de novo o que a sala 8 já pede.** O Pedro recusou duas voltas por isso: montar uma ordem com ANTES/DEPOIS, e só a marca. Lição: o
  conteúdo das frases vem do que se OLHA na sala, não de uma ordem de números.
- **Contra o chute:** várias opções por lacuna e um julgamento só, no fim. A queda (ou a recusa) diz que houve erro, nunca onde. Medir sempre o
  testador que não lê; a meta é ele precisar de dezenas de tentativas, no mínimo.

## As voltas
| # | Variação (o que muda) | Onde | Nível (§17) | Ferramenta |
|---|---|---|---|---|
| 1 | **A frase que muda o que conta.** Várias lacunas: número e tamanho. As frases contam os braseiros acesos da sala, e escrever o tamanho acende um braseiro daquele tamanho. A escolha numa fileira muda o número que as outras precisam dizer | cap. 1, **sala 14 A Ponte de Frases** (FEITO, §121.4) | 7 | Fogo (o glifo de número se acende; o tamanho é um par de braseiros de verdade) |
| 2 | **Completar a marca, com o conteúdo junto: verdade não é certeza.** A frase tem duas lacunas, o conteúdo e a marca. CONFIRMADO só no que a sala prova, e BOATO no que ela não decide, mesmo que seja verdade. É mais do que "só a marca", que o Pedro achou igual à sala 8 | cap. 1, **sala 18 A Lei Pequena** (variante) | 8 | Fogo |
| 3 | **Completar de memória.** As opções só aparecem em cal, no escuro, e a lacuna é preenchida com a luz acesa: o jogador escolhe pelo que lembrou ou anotou no caderno | cap. 1, **sala 23 A Memória da Casa** (variante: o quadro vazio do soquete frio vira uma frase com lacuna) | 9 | Fogo, com o escuro |
| 4 | **Completar com Peso.** A lacuna fica numa balança: «PEDRA ▢ PEDRA», e a palavra que aparece (GRANDE, PEQUENO, IGUAL) é a que o travessão mostra quando se põe o dado de Peso num prato. Escrever é pesar | cap. 2, **s5 A Lousa de Pedra** (a 1ª sala de Fogo + Peso) ou s6 As Gangorras | 4 a 5 (no cap. 2 a régua recomeça com a ferramenta nova) | Peso |
| 5 | **Completar com o giz, duas lacunas, a frase como ordem.** «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO», e a Casa cumpre a ordem | cap. 2, **s12 A Lacuna** (já projetada em `docs/cap2/puzzles.md`) | 7 | giz + Fogo + Peso |
| 6 | **As lacunas medidas na balança.** «▢ GRANDE IGUAL ▢ PEQUENO», escritas a giz: a balança da sala é o juiz, e a primeira escolha limita a segunda | cap. 2, **s15 A Balança que Fala** (variante dos cestos) | 8 | giz + Peso |
| 7 | **A frase completada errada de propósito.** A porta diz «▢ BOATO» e a Casa só abre com a frase FALSA: é preciso saber a verdade para mentir certo. Faz par com O Escuro (errar de propósito) | cap. 2, **s17 O Ensaio** | 9 | giz + Peso |

## Por que nenhuma volta repete
- **1 → 2:** da contagem do que se vê para a pergunta "isto se sabe?", que é a lição de VERDADE dita do jeito mais forte.
- **2 → 3:** a resposta deixa de estar à vista na hora de escrever: é preciso lembrar (o caderno vira parte do puzzle, §18).
- **3 → 4:** a ferramenta nova escreve, e a palavra vem da física (o travessão), não de uma lista de glifos.
- **4 → 5:** a ferramenta é o giz, a lacuna dobra e a frase vira uma ordem que a Casa cumpre.
- **5 → 6:** as lacunas se amarram por uma conta que a balança da sala mede (a 1 já amarra lacunas, mas pela contagem de braseiros; aqui o juiz
  é o peso).
- **6 → 7:** o objetivo se inverte. O jogador precisa da verdade para mentir certo.

## O que cada uma precisa (para quando o Pedro aprovar)
- **2 e 3:** só o que a sala 14 já usa: `lock.judge: 'room'`, os glifos acendíveis de um glifo só, a lacuna escrita pelo fogo e os pares de braseiros
  (`makeBrazier` com `lightK`). Um verificador novo por sala, com o testador que não lê.
- **4:** uma lacuna que mostra a palavra do travessão (o fiel da Balança já aponta GRANDE, PEQUENO e IGUAL; §96).
- **5 a 7:** o giz na lacuna (já previsto em `inscription.ts` e na s12) e a leitura do que o giz escreveu (`[motor]` no `docs/cap2/puzzles.md` §1.5).
- **Texto:** nenhuma frase nova da história. As frases de cada sala vêm das palavras que ela já ensina; o `narrador` revisa as legendas.
