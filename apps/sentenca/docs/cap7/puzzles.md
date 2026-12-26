# Capítulo 7 · O Veredito · a Parede Lisa (projeto do `enigmista`)

> 26/12, atrás de `?cap7=1` (`?cap7=1&ir=paredelisa`). Os textos: `docs/cap7/textos.md` §4 e §5 (do `narrador`); a planta: `docs/cap7/planta.md`. As provas: `node tools/verify_c7_parede.mjs` (a regra, a sorte e a
> legibilidade) e, no navegador, `tools/verify_c7_jogo.mjs --so <caso>`. As salas 1 e 2 (a Descida, o Juiz) não têm puzzle.

> **26/12, pedido do Pedro («esse monte de passo é muita coisa»):** o final secreto passou de quatro símbolos (LANÇAR CASA) para dois (LANÇAR), e com as 21 gemas duas casas já esperam embaixo da frase, vazias; sem
> as 21 a pedra continua lisa. Onde este documento diz LANÇAR CASA, leia-se LANÇAR, com CASA ou sem ela. O teste: `verify_c7_jogo --so lousa|lancar|rato`. Links que vão direto ao filme: `?cap7=1&ir=paredelisa&fim=conf|nao|denovo|lancar`.

## 1. A sala 3 · «De Cara para a Parede»
Não é um puzzle: é a pergunta do jogo. Não há resposta certa nem errada entre as três da casa de cima, e nada na sala diz que há uma quarta embaixo.

### 1.1 As quatro respostas
Em cima: VOCÊ CONDENADO e uma casa vazia. Escreve-se com o giz e grava-se.

| escreve-se | onde | final |
|---|---|---|
| CONFIRMADO | na casa vazia | Cumprir (`conf`) |
| NÃO | na casa vazia | Absolver (`nao`) |
| DE NOVO | na casa vazia | Repetir (`denovo`) |
| LANÇAR (IR, DADO), com ou sem CONFIRMADO no fim; LANÇAR CASA também vale | embaixo, com a casa de cima vazia e as 21 gemas | o secreto (`lancar`) |
| PERGUNTA, sozinha ou dentro de outra palavra | em qualquer casa | nenhum: a mão dela desce antes de a parede ler |
| qualquer outra coisa | | desbota |

### 1.2 A gramática (`src/scene/paredeRegra.js`), e o que se decidiu
- A casa de cima responde primeiro. Se ela responde, o que está embaixo não conta.
- FICAR escreve-se igual a CONFIRMADO, e a frase diz o mesmo: Cumprir.
- Copiar embaixo a sentença inteira, com resposta, é outra frase: a de cima continua sem marca. Desbota.
- LANÇAR CASA é uma ordem, com o verbo primeiro. CASA LANÇAR e VOCÊ LANÇAR CASA são afirmações: desbotam.
- CONFIRMADO no fim da ordem é o hábito de todas as portas: a marca cai sozinha e a ordem vale. BOATO, NÃO e DE NOVO mudam o que ela diz: desbotam.
- A ordem pede a casa de cima vazia: é lá que o dado entra.
- Uma casa que não se lê pára a leitura.
- Sem as 21 gemas, LANÇAR CASA desbota como qualquer outra, no mesmo tempo. Nada diz a ninguém que esteve perto.

### 1.3 Escrever sem mira fina
- À mão livre (rato, dedo, controle), ou na lousa-painel («Escrever»): toca-se numa covinha e noutra e nasce a linha; duas vezes na mesma, o ponto cheio; num lado, o lado. Repetir tira.
- **«Gravar» (Pedro, 26/12):** é o que faz a parede ler. Na lousa, um botão (Enter no PC, X no controle); fora dela, a tecla de agir, perto da parede, quando há
  alguma coisa escrita e a mira não está numa casa por fazer. **Nada mais grava:** guardar o giz, recuar para ler e sair da lousa deixam a frase à espera. Só sair da sala a apaga. Prova: `verify_c7_jogo --so conf|nao|denovo|lousa`.
- **Sem querer (26/12):** ao fechar a lousa, «Gravar» só aparece 0,9 s depois: E fecha e grava, e dois toques seguidos davam um final. O clique, o Espaço e o
  botão de arremessar atiram o dado, nunca gravam; com o dado lá fora, a tecla de agir recolhe-o. No celular, «Gravar» fica longe do sítio de «Voltar», dentro e fora da lousa; com o dado na mão, é o próprio aviso. Se a mão dela apaga uma
  PERGUNTA, o «Gravar» de antes deixa de valer para o que sobrou.
- **Corrigir (26/12):** a borracha; e, no toque, o dedo numa casa já feita reabre-a (a mira não: com ela a ação é «Gravar»). Um símbolo torto, reaberto, entra direito.
- **Um cisco** (até quatro grãos juntos) não é escrita: a casa conta como vazia. O símbolo mais pequeno tem dezoito.
- As duas casas das 21 gemas põem-se a cada entrada na sala, e não só na primeira: quem sobe para buscar a última encontra-as.
- Embaixo, onde o giz encosta nasce uma casa e o risco pára ali; há sempre mais uma à frente da última escrita, até 12.
- A parede só lê quando ele grava. O aro fraco de uma casa diz que ali se lê um símbolo, qualquer um.
- `src/scene/paredeMedidas.js`: a casa é maior que a do capítulo 4 (passo de 0,17 m), e há dois leitores, o de sempre e um tolerante, que ajeita o desenho inteiro e o compara com cada símbolo.

### 1.4 O que foi medido
| | |
|---|---|
| os 121 símbolos na casa | 3 respondem, 1 é a PERGUNTA, 117 desbotam |
| as 5 298 474 frases de 1 a 3 palavras embaixo, com as 21 | só as que se escrevem LANÇAR ou LANÇAR CASA, com ou sem CONFIRMADO |
| LANÇAR ao acaso, com as 21 (contado, não calculado) | 1 em 14 641 (dois símbolos); 1 em 174 (uma palavra do caderno); 1 em 1 771 561 com três símbolos; nunca com algo em cima |
| quem percebe que as duas casas são uma palavra de dois símbolos, e tenta todas | 47 no caderno: uns 10 min |
| com 20 gemas, falte qual faltar | desbota, no mesmo tempo |
| traço torto de 1,5 cm em cada ponta | os dez símbolos que contam leem-se em 98% ou mais |
| CONFIRMADO lido como BOATO, ou ao contrário | nunca, até 3 cm |
| ler, com o segundo de nada; cair | 3,4 s; 2,5 s, igual para tudo |

### 1.5 Salvar
Ao entrar, o marco `parede7`. O que está escrito não se guarda: quem sai ou recarrega encontra a casa vazia. Um final só fica visto (`fimconf`, `fimnao`, `fimdenovo`, `fimlancar`) no começo do último plano. «Continuar» volta
à parede, com um montinho de pó por final visto.

### 1.6 O que a arte e o som não podem mudar
- Até ao fim do segundo de nada, tudo o que se escreve é tratado igual: luz, som, ela e o dado.
- Desbotar não é recusar: sem mensagem, sem som de erro, sem escuro.
- As casas ficam onde estão e do tamanho que têm (`CASA7`); a pedra lisa, livre até 1,26 m do chão. O alto da parede é a mureta, a 2,1 m (`SALA.mureta.y`); a frase está a 1,62 m (`SALA.frase.y`), e lê-se dali.
- A mão dela não entra na pedra: nem a que apaga, nem a que se apoia na mureta (`maoDela.ts`). A correr para a casa, a que se apoia vai a rasar por cima.

### 1.7 O que foi jogado (`tools/verify_c7_jogo.mjs --so <caso>`)
Um caso por corrida, com um navegador de cada vez: cada um leva de 2 a 15 minutos e pede uns 4 GB.

| caso | o que joga |
|---|---|
| `conf`, `nao`, `denovo` | cada final da casa de cima: à mão livre, na lousa-painel com o rato, com o controle e com o dedo |
| `conf`, a mais | guardar o giz, recuar quatro metros, atirar o dado com o Espaço e recolhê-lo: a frase espera |
| `lancar` | LANÇAR CASA com 20 gemas (desbota) e com as 21 e CONFIRMADO por hábito (o final) |
| `rato` | o rato preso a arrastar o giz: DE NOVO em cima; LANÇAR CASA com as 21 e sem CONFIRMADO |
| `pergunta`, `desbota`, `dedo` | a mão dela, também com «Gravar» à vista (o que sobra não se grava sozinho); o que desbota, sempre no mesmo tempo, e o dado que quica; o giz contínuo com o dedo |
| `volta` (`--finais nao,denovo`) | um jogo salvo: escreve, vê o final começar, pula, os créditos, «Continuar»; a casa vazia, os montinhos certos, só o marco daquele final a mais; e o final seguinte |
| `semquerer` | E, E, E a fechar a lousa não grava; o caderno a meio da frase; quem volta com a 21ª encontra as duas casas; um toque na casa de cima não estraga LANÇAR |
| `semquererdedo` | dois toques em «Voltar» não gravam; o dedo num símbolo feito reabre a casa, e troca-se NÃO por DE NOVO |
| `recarrega` | recarregar com a frase a meio e com um final a meio: a casa vazia, sem giz, nenhum final visto |

O teste imita o rato preso. Com ele preso de verdade, o Chromium sem janela manda a si próprio movimentos de zero sem parar, e a página, ocupada, acumula-os até morrer (3 GB em 20 s, numa página vazia).
