# Os puzzles de COMPLETAR A FRASE (proposta do enigmista, para o Pedro aprovar)

Pedido do Pedro: falta um tipo de puzzle, o de **completar a frase**, em que o jogador preenche a lacuna com glifos que **já avistou**. Ele quer
esse tipo **mais vezes, sem nunca repetir**: cada vez com uma variação. O primeiro já está no jogo, A Ponte de Frases (sala 14, `DESIGN.md` §121).
Este documento é só proposta. Nada abaixo está implementado, salvo a sala 14 e A Lacuna (s12 do capítulo 2), que já estava projetada.

## A regra da série
- A lacuna é **uma pedra polida emoldurada** dentro de uma frase talhada (a mesma do giz, `inscription.ts`, `words` com `null`). O jogador sempre
  sabe onde falta a palavra.
- As opções são **sempre palavras já avistadas** (conferir com `verify_vocabulario.mjs`), e as erradas são **da mesma família**: um número no lugar
  de outro, IGUAL no lugar de ANTES, BOATO no lugar de CONFIRMADO.
- **Completar é afirmar**, e a Casa julga a frase completa com o que se lê na sala. É a gramática de «dizer é fazer»: a frase completa age.
- **Cada volta muda uma coisa só**, por um destes eixos:
  1. o que entra na lacuna (número, relação, marca, verbo);
  2. com que ferramenta se escreve (Fogo, Peso, giz);
  3. quantas lacunas e como elas se prendem uma à outra;
  4. o que a Casa quer da frase (verdade, mentira, ou que ela mande fazer algo).
- **Contra o chute:** k opções por lacuna e um julgamento só no fim. A queda (ou a recusa) diz que houve erro, nunca onde. Medir sempre o
  testador que não lê; a meta é ele precisar de dezenas de tentativas.

## As voltas
| # | Variação (o que muda) | Onde | Nível (§17) | Ferramenta |
|---|---|---|---|---|
| 1 | **Completar com número e com ANTES/DEPOIS**: uma lacuna por frase, três opções, as frases têm de ficar verdadeiras dados os fatos confirmados | cap. 1, **sala 14 A Ponte de Frases** (FEITO) | 6 | Fogo (acender a opção a escreve na lacuna) |
| 2 | **Completar a MARCA**: a lacuna é a última palavra, CONFIRMADO ou BOATO. A frase está certa, mas o jogador decide se ela é dado ou rumor, e a resposta muda o que vale nas outras frases (o que é CONFIRMADO vira pista para o resto) | cap. 1, **sala 18 A Lei Pequena** (variante: a lei «UM BOATO IGUAL VERDADE» fica como está e uma das frases do mezanino perde a marca) | 8 | Fogo |
| 3 | **A lacuna que muda o sentido**: uma lacuna onde as duas opções são verdadeiras, mas dizem coisas diferentes que a sala executa: «ACENDER ▢ BRASEIRO» com DOIS ou TRÊS, ou ANTES/DEPOIS numa ordem que a sala faz acontecer | cap. 1, **sala 23 A Memória da Casa** (variante: o quadro vazio do soquete frio vira uma frase com lacuna, e a cal no escuro mostra só as opções) | 9 | Fogo, com o escuro |
| 4 | **Completar com Peso**: a lacuna fica numa balança. «PEDRA ▢ PEDRA», e a palavra que aparece (GRANDE, PEQUENO, IGUAL) é a que o travessão mostra quando se põe o dado de Peso num prato. Escrever é pesar | cap. 2, **s5 A Lousa de Pedra** (a 1ª sala de Fogo + Peso) ou s6 As Gangorras | 4 a 5 (no cap. 2 a régua recomeça com a ferramenta nova) | Peso |
| 5 | **Completar com o giz, duas lacunas**: «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO». A frase é uma ORDEM e a Casa a cumpre | cap. 2, **s12 A Lacuna** (já projetada em `docs/cap2/puzzles.md`) | 7 | giz + Fogo + Peso |
| 6 | **Duas lacunas que dependem uma da outra**: «▢ GRANDE IGUAL ▢ PEQUENO» (quantos de cada). A primeira escolha limita a segunda, e só um par fica verdadeiro na balança da sala; chutar uma lacuna sozinha não diz nada | cap. 2, **s15 A Balança que Fala** (variante dos cestos) | 8 | giz + Peso |
| 7 | **A frase que se completa errada de propósito**: a porta diz «▢ BOATO» e a Casa só abre com a frase completa FALSA (é preciso saber a verdade para mentir certo). Faz par com O Escuro (errar de propósito) | cap. 2, **s17 O Ensaio** | 9 | giz + Peso |

## Por que nenhuma volta repete
- **1 → 2:** a lacuna sai do conteúdo e vai para a marca. Muda o que se decide: deixa de ser o que é verdade e passa a ser o que é dado.
- **2 → 3:** as duas opções são verdadeiras. A escolha deixa de ser julgada e passa a ser executada: a sala faz o que a frase diz.
- **3 → 4:** a ferramenta nova escreve, e a palavra vem da física (o travessão), não de uma lista de glifos.
- **4 → 5:** a ferramenta é o giz, a lacuna dobra e a frase vira uma ordem.
- **5 → 6:** as lacunas se amarram uma à outra (o espaço de escolha não se separa por lacuna).
- **6 → 7:** o objetivo se inverte. O jogador precisa da verdade para mentir certo.

## O que cada uma precisa (para quando o Pedro aprovar)
- **2 e 3:** só o que a sala 14 já usa (`lock.judge: 'room'`, as opções como frases acendíveis de um glifo, a lacuna escrita pelo fogo). Um verificador
  novo por sala, com o testador que não lê.
- **4:** uma lacuna que mostra a palavra do travessão (o fiel da Balança já aponta GRANDE, PEQUENO e IGUAL; §96).
- **5 a 7:** o giz na lacuna (já previsto em `inscription.ts` e na s12) e a leitura do que o giz escreveu (`[motor]` no `docs/cap2/puzzles.md` §1.5).
- **Texto:** nenhuma frase nova da história. As frases de cada sala vêm das palavras que ela já ensina; o `narrador` revisa as legendas.
