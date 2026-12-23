# O tema do Escrivão, e os sons raros do capítulo 1 (sonoplasta, 22/12)

Enquanto o Escrivão está à vista, a música da sala recua e entra o tema dele; ele some, o tema se desfaz e a música volta de onde estaria, sem corte.
O Pedro aprovou a primeira versão («Ficou otimo assim.»). Ela se perdeu com a máquina antes de ser enviada: **esta é uma versão nova, feita do mesmo
desenho, e não a mesma gravação.** O Pedro ouviu esta também e aprovou (22/12: «Sim, tudo aprovado»).

## O que se ouve

- **Um cravo** (FluidR3_GM, amostras reais), que é só dele: nenhuma outra música do jogo o usa. Quatro notas: a fundamental, a quinta, um meio-tom acima e
  um meio-tom abaixo dela. Para ali, sem resolver. O fim volta uma oitava abaixo, mais fraco.
- **O chão:** o contrabaixo parado, que sobe meio-tom e volta; um fio de cordas agudas por cima.
- O tom é o da música do capítulo, para as duas se cruzarem sem brigar.
- Trechos de 16 s: a pergunta inteira; a pergunta interrompida; dois toques graves; só o chão. Quem fica olhando ouve cada vez menos.

O que ele não pode ter (`HISTORIA.md` E2, E3): voz, respiração, harpa ou celesta (são do dado e da luz), o tema do jogo, nem grupo de CINCO toques.

## Como se liga

`ctx.temaEscrivao?.(modo)` a cada quadro em que ele está à vista. 0,7 s sem chamada e o tema se desfaz sozinho. Os modos (`ESC_MODO`, `src/scene/musicEscrivao.ts`):
`longe`, `sala`, `perto`, `fundo` (ele está ali, mas quem fala é a Casa: o cravo se cala) e `mudo` (a s12 do capítulo 4). O volume geral é `ESC_GAIN` (`audio.ts`).
Vai pelo canal da **música**. Voltou em menos de 25 s: entra só o chão, para a pergunta não se repetir. Quando o dado fala, ou soa algo que a sala precisa que se
ouça, o tema baixa à metade.

| onde | modo |
|---|---|
| a abertura (`engine/opening.ts`) | `longe` |
| Nichos (`respiro1.ts`), pela janela | `longe` |
| o escritório da Biblioteca (`biblioteca.ts`), diante da grade e olhando para ela | `sala` |
| a cena do giz (`bibGiz.ts`) | `sala`, `perto`, e `fundo` com o friso acendendo |
| Galeria (`respiro3.ts`) | `sala`, `perto` |
| A Balança que Fala (`c2cestos.ts`) | `sala` |
| A Varanda (`c3varanda.ts`) | `longe` |
| Sempre Embaixo da Luz (`c3sempreembaixo.ts`), só na travessia | `longe` |
| Sem Nome (`semnomeCena.ts`) | `mudo` |
| Água Parada (`notaCena.ts`) | `mudo` enquanto ele lê; depois `calado` (música nenhuma, nem o tema) até ele sumir |

**Não aparece** em Levadiças, Encharcada nem Todos Contra Mim.

## O portão da Chama Curta

Ferro só na **subida**, uma vez, quando ele começa a subir (a grade de «Pendurada», `latchOpen` com a chave `grade`). A **descida é muda de propósito**: avisaria que o
tempo acabou.

## Os objetos do capítulo 1: prontos, desligados

`src/scene/sonsCap1.ts`. Só ligar junto com os objetos (um banco que range sem banco é defeito). São `raros` (só em momento calmo, somem com a distância) e calam por
6 s depois de um gesto do jogador ou de um som da sala (`A_TOA`, `audioCap4.ts`): nenhum pode passar por resposta.

| sala | chave | de quanto em quanto | onde (local) |
|---|---|---|---|
| Na Fila (`vestibulo.ts`, variante 2) | `bancoRange`, `cordaRange` | 50 a 120 s, 70 a 160 s | (X0 + 0,3; −3), (−2,62; −2,15) |
| Atrás das Grades (`chamaCurta.ts`) | `correnteRange` | 70 a 160 s | (X1 − 0,4; −16) |
| idem | `trapos` | uma vez, com a subida do portão | (0; −5) |
| Os Banhos Secos (`respiro2.ts`) | `gotaSeca`, `tina` | 40 a 95 s, 70 a 160 s | (0; −23,5), (−8,25; −23,38) |

Se um objeto for posto em outro lugar, mudar a posição ali.
