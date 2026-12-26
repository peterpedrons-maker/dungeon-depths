# Capítulo 6 · gema 4 · o segredo de volta em «O Arquivo Alto» (cap. 2, s10, na tela «Duzentas e Poucas»)

> **APROVADO (26/12):** o Pedro autorizou mexer na sala do capítulo 2, atrás da chave («Pode»). A ideia C e o ponto fraco do §5 (1 em 12, só para quem já teve a ideia) ficam aceites.

**FEITO.** O que está aqui é o porquê; o que está no jogo, com as medidas finais, é a ficha: `docs/cap6/puzzles.md` §18. Os números do §5 já são os do verificador (`tools/verify_c6_gema4.mjs`): três deles mudaram em relação ao rascunho aprovado, e estão marcados.

## 1. As ideias

| ideia | por que sim ou não |
|---|---|
| **A · Uma tábua de BOATO na estante, com a gema atrás** (a leitura direta de `CAPITULOS_4-7.md`, linha 247) | **Não chega sozinha.** Atirar o dado a cada tábua até uma ceder resolve em poucos minutos. A L1 pede 1 em 1.000 a todo segredo. |
| **B · Riscar a pedra do CRIME**, e a balança sem ele | **Não.** Dar prêmio por negar o crime empurra o final do NÃO. |
| **C · O caminho até a resposta velha** | **Escolhida.** Usa a balança, a lei e as tábuas que ele já conhece, e larga uma suposição: a de que a resposta era só o fim. |

## 2. A escolhida: o caminho até a resposta velha

**O que ele já sabe do cap. 2:** a lei da estela, «DOIS BOATO IGUAL VERDADE CONFIRMADO»; o CRIME, que pesa dois GRANDES; e a resposta, seis tábuas em cinza
e o dado de Peso no prato da direita.

**O que agora entende:** uma tábua riscada não pesa e não conta, mas também não é cinza. E o dado cravado não pesa. A lei passa a poder cumprir-se em
estados que antes não existiam.

**A regra**
1. Um **descanso** é o dado parado na balança: o de Peso num prato, como sempre, ou o de NÃO cravado numa tábua.
2. A cada descanso **com cinza nova** desde o anterior, uma laje de pedra desce um de **quatro entalhes**. Desce esteja certo ou errado, e a trave continua travada, como hoje.
3. No quarto, a Casa julga os quatro juntos: em cada um, os pratos iguais e exatamente duas verdades de pé. Um errado, e é a recusa de sempre: tábuas de pé, laje em cima.
4. O dado quica na lei, na lisa e nas tábuas da história, que são CONFIRMADO: a regra da s4 num lugar velho. O CRIME tem nome e risca-se, mas o descanso sai errado, porque a lisa confirma quanto ele pesa.

**A solução** (tábuas da esquerda, da frente para trás: E0 a E5; da direita: D6 e D7 grandes, D8 a D11 pequenas)

| descanso | queimar | o dado | os pratos | as duas verdades |
|---|---|---|---|---|
| 1 | E1 | NÃO em E0 | 8 e 8 | «ACENDER UM PEQUENO», «CRIME IGUAL QUATRO PEQUENO» |
| 2 | E2 e E3 | NÃO em D8 | 7 e 7 | «ACENDER TRÊS PEQUENO» e a do CRIME |
| 3 | D7 | NÃO em E0 | 6 e 6 | as mesmas |
| 4 | E5 e D6 | Peso no prato da direita | 6 e 6 | as duas «ACENDER DOIS GRANDE»: **a resposta velha** |

Variam só tábuas equivalentes; a forma é uma só. A armadilha está no 2º descanso: há 240 maneiras de o acertar com três cinzas, e só 12 deixam chegar ao quarto (o rascunho dizia 60).

## 3. Onde fica, e como se desconfia
- **O nicho:** nas costas da estela da lei, por onde se passa a caminho da tábua mais velha. A laje de quatro entalhes tapa-o. Por baixo dela há uma tábua de BOATO, como as doze, que se risca ou se queima: é a «gema atrás de um boato».
- **A desconfiança:** ele deixou seis tábuas em cinza e encontra **as doze de pé**, com a porta ainda aberta. Nas costas da estela, uma laje com entalhes. Nada pisca e nada o diz.
- **Não se toca** na vaga vazia nem na folha p23 («Cabe mais uma»): são da próxima sentença.

## 4. A sala velha fica igual
- Só acorda com `?cap6=1`, o NÃO no dado, a s10 resolvida e ele fora da sala. Faltando uma, nem a laje existe e o NÃO quica.
- A porta fica aberta e a s10 resolvida, aconteça o que acontecer. O julgamento novo é separado do velho.
- **Sem o NÃO não se chega:** só com o dado há um único descanso certo em toda a sala, o velho. Faltam três.
- Recusa, ou sair a meio: as doze de pé. Gema apanhada: ficam as seis cinzas da resposta velha.

## 5. A sorte e a força bruta

| quem | chance ou custo |
|---|---|
| equilibra os quatro descansos e não lê a lei | 324 filas certas em 122 milhões: **1 em 377 mil** (o rascunho, sem o CRIME riscado, dizia 260 mil) |
| o mesmo, queimando sempre o mínimo | 496 800 filas niveladas (o rascunho dizia mais de 800 mil) antes da primeira certa |
| lê a lei, não prevê | **1 em 480**; queimando sempre o mínimo, 1 em 17 |
| **já adivinhou que o fim é a resposta velha**, e daí só equilibra | **1 em 10: cerca de 9 tentativas de 1 min** (o rascunho dizia 1 em 12: contava uma paragem sem cinza, que a regra não conta) |

**O ponto fraco é a última linha:** fica fora da L1. Esse jogador já teve a ideia da sala, mas pode acabar por tentativa. Faixa 4, por estimativa; pensar, 12 a 15 min.

**Duas versões que caíram:** com cada descanso certo confirmado na hora, resolvia-se sem ler em uns 17 min. Com três descansos em vez de quatro, em uns 6.

**O que pode parecer arbitrário:** a «cinza nova». Sem ela, o 1º descanso repetido com outra tábua valia por todos. Quem repete vê a laje não descer, e não perde nada.

## 6. O caminho de volta
s5 «Retrato», o elevador da cidade → a cidade → o elevador da Biblioteca (um dos dois cruzamentos permitidos) → o Átrio → a gaiola da s9 → a passarela alta → o Arquivo.
**Andado: 1 min 20 s desde a s5 e 2 min desde a s12**, se a porta nova do Átrio estiver aberta. Hoje está fechada para quem chega pela cabine: `puzzles.md` §18.8. As portas da s12 à s5 passam-se todas para trás.
Depois da s12 o jogo só desce, por isso nada na s13 à s15 pode lembrar esta gema.

## 7. A prova
- **`tools/verify_c6_gema4.mjs`:** a forma única; nada sem o NÃO; cada pista necessária (a lei, a lisa, o peso, a cinza nova); os números do §5, com o CRIME riscado incluído, que o rascunho deixou de fora.
- **`tools/verify_c6_gema4_jogo.mjs`:** a solução com teclado; a armadilha; a recusa; sair a meio; salvar e carregar; a sala sem a chave e sem o NÃO, igual à de hoje.
- **`verify_c2_arquivo.mjs`** passa sem mudar uma linha. Colisão da sala, e as costas da estela vistas no PC e no celular.
- **Link:** `?cap6=1&ir=arquivo6`.

## 8. As contas a acertar
- **`src/story/gems.ts`:** a 4ª gema do capítulo 6 (`id: 'arquivo'`, `room: 'O Arquivo Alto'`). `GEMS_PER_CHAPTER` já diz 4.
- **«Você achou todas as gemas escondidas»:** a tela conta as que estão em `GEMS`. Hoje diz «todas» com três; com a 4ª na lista corrige-se sozinha. Por isso ela entra **antes** de o capítulo abrir.
- **`tools/verify_orcamento.mjs`:** a linha da gema 4, e a conta por capítulo, que hoje para no 4 (`3, 3, 3, 4`), estendida ao 5 e ao 6.
- **`docs/cap6/puzzles.md` e `PUZZLES.md`:** a ficha e a solução. Nenhum texto novo: a tábua do nicho repete uma frase da balança.

## 9. O que se decidiu
As três perguntas (a ideia C, o ponto fraco e mexer numa sala publicada, só com a chave) tiveram o sim do Pedro.
