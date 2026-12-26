# Capítulo 5 · Deslizar · os puzzles (projeto do `enigmista`): s1 «Pedra Molhada», s2 «Escorregão», s3 «Frio nos Pés», s5 «Ferro-Velho» (e a pista da s12)

> 23/12. As duas primeiras salas da face 5 (ENTÃO). A regra: `docs/REGRAS_FACES.md` §3; a planta: `docs/cap5/planta.md` §3, §4 e §7; a régua:
> `docs/DIFICULDADE.md`. As provas: `node tools/verify_entao.mjs` (a regra), `verify_c5_pedramolhada.mjs`, `verify_c5_escorregao.mjs`.
> O bloco SALA que vale é o da sala (`src/scene/rooms/c5pedramolhada.ts`, `c5escorregao.ts`): os verificadores leem de lá. A cópia daqui é a do projeto.

## 0. O que é igual nas duas primeiras

- **Uma alavanca, uma vez só.** Ela desce e trava. É a única causa da sala: quem quer duas coisas em ordem tem de pôr a ordem no CHÃO, não nas mãos.
- **Metros inteiros.** Toda parada fica a um número inteiro de metros da outra, e a luz corre a 2,5 m/s (o passo do dado). Quem quer saber quem chega
  antes conta metros; os sulcos atravessados nas faixas, um por metro, são a régua (a mesma pedra em toda parte: não são dica, são o chão).
- **A luz reparte.** Um marco (ou a alavanca) que aparece duas vezes no rastro solta luz pelos dois lados ao mesmo tempo. É regra do motor, não da sala.
- **O julgamento é um gesto:** «Tentar abrir», no portão ou na porta. Se a história que a luz contou não é a que a Casa pede, a recusa de sempre
  (escuro, tudo volta ao começo, a alavanca sobe). Nunca diz por quê.
- **O que conta é a história toda:** as peças que acenderam, na ordem, e só elas. Uma a mais, ou duas juntas (menos de 0,15 s), não serve. As duas
  soluções têm folga de 0,8 s ou mais: nenhum empate decide nada.
- **Mão fácil:** paradas a 2 m ou mais, nenhum tempo de reação. A luz corre sozinha; o jogador só olha.

## 1. s1 · «Pedra Molhada» · 1ª introdução do Deslizar · faixa 2 · `tools/verify_c5_pedramolhada.mjs`

### 1.1 O que se vê
Entra-se pelo norte, num patamar 1 m acima do chão. Uma **grade** corta a sala de parede a parede; deixa **60 cm de fresta** embaixo: o dado passa, a
pessoa não. Do lado de cá, só a alavanca. Do lado de lá, faixas de pedra polida e molhada entre braseiros com número (UM a CINCO, ZERO) e **um que já
arde, sem nome**. No portão: **BRASA TRÊS ENTÃO BRASA CINCO ENTÃO BRASA UM, CONFIRMADO**.

### 1.2 A ideia, e a hipótese que cai
- **Cai:** «acendo eu, na ordem» (não se chega lá) e «o caminho mais curto serve». O rastro não é um fio que liga coisas: é um **caminho com
  tempo**, e o que está nele **manda**.
- **A descoberta:** o dado anda aonde o jogador não anda, e o que ele desenhou acontece depois, sozinho.
- **O que se pensa:** por onde passar do TRÊS ao CINCO sem pisar no que já arde (a luz morre nele) nem no UM; e por onde ir do CINCO ao UM sem
  passar de novo pelo mesmo cruzamento (a luz se repartiria nele, e os dois acenderiam juntos).

### 1.3 A solução
Os nomes são os do bloco SALA; «cruzamento» = um marco (parada sem nada).
1. Com **ENTÃO** na mão, ponha o dado no pé da **alavanca** (L).
2. Empurre-o, sempre mirando a parada seguinte: o canto leste, ainda do lado de cá (N); por baixo da grade até o **TRÊS** (B3).
3. Do TRÊS, **não** siga em frente (é o que já arde): vá para o oeste até o cruzamento do meio (m2), ao sul (m6), ao oeste (m5), ao norte (m3) e ao
   oeste, ao **CINCO** (B5).
4. Do CINCO, ao norte (m1) e ao leste, ao **UM** (B1). São 9 empurrões e 24 m.
5. Deixe o dado ali (ele segura o rastro) e **puxe a alavanca**. A luz acende TRÊS (3,2 s), CINCO (8,0 s) e UM (9,6 s).
6. **Tente abrir** o portão. A saída é a porta do leste.

### 1.4 Os erros prováveis, e o que cada um mostra (olhando a luz correr, antes de tentar abrir)

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| L → UM, em frente | o UM acende primeiro | o mais perto é o último da frase |
| L, N, TRÊS, o que já arde, m3, CINCO... | a luz para no que já arde | o que já aconteceu não acontece de novo |
| volta pelo mesmo cruzamento (CINCO, m3, UM) | CINCO e UM acendem juntos | o cruzamento manda para os dois lados |
| TRÊS, m2, UM, m1, CINCO | tudo acende, fora da ordem | a ordem é a dos metros |
| recolhe o dado antes de puxar | nada corre | o rastro vive enquanto há dado na ponta |

### 1.5 A sorte (medida)
- respostas **diferentes** que a Casa pode ver: **112**; p1 = 1 em 112 (a introdução pede 1 em 100). Empurrando ao acaso: 1 em 7.776;
- o melhor testador que não lê: ~56 tentativas, **~43 min**, 6 vezes o pensar (~7 min; a introdução pede 3);
- quem lê a frase e não entende a luz: 32 rastros curtos passam por TRÊS, CINCO e UM nesta ordem e **um** serve: ~14 min, 2 vezes o pensar.
- **A régua:** I 2 · O 2 · M 1 · Inf 1 · F 2 = **8**, faixa 2.

### 1.6 As palavras
BRASA, UM, TRÊS, CINCO e CONFIRMADO: ensinadas nos capítulos 1 a 4. **ENTÃO** (`seguir`) foi visto no altar da s17 do capítulo 4, sem ser exigido, e
está na face do dado; aqui a 1ª luz que corre o ensina pelo efeito. Quem não o souber lê três nomes em ordem: a frase não o prende.

### 1.7 O lugar (x para o leste, z negativo para o norte; mundo: x = 37,5 + x, y = 70 + z)
A caixa: 15 × 16 m, 7 de alto, chão a -99. Patamar da entrada a +1 com 4 degraus. Grade em z -9; o portão no oeste (x -6,45 a -4,85). A saída no
leste, z -4. A escada do **atalho da beira** (s4), no sul (x 0,6 a 6,8), desce 2,5 m e fica fechada até a s4 existir. O sulco d'água, no oeste e no sul.

### 1.8 O que a arte não pode mudar
As posições das paradas e das faixas; a fresta de 60 cm e a grade que se atravessa **com os olhos** do lado norte; todas as paradas e os seis números
visíveis dali; o que já arde aceso desde a entrada; faixa polida e pedra áspera distinguíveis de relance; um sulco por metro nas faixas; nenhuma peça a menos de
45 cm do meio das faixas; nenhuma outra chama no nível dos braseiros.

### 1.9 O orçamento (planta §7)
O cartão «CINCO · A Ordem» (motor) e os **ecos que escorregam em ordem** (do outro lado da grade, fora das faixas: ainda por fazer). Nem gema, nem folha.

<!-- SALA:c5pedramolhada -->
```json
{
  "sala": "Pedra Molhada",
  "planta": {"nivel": -99, "largura": 15, "comprimento": 16, "teto": 7},
  "caixa": {"X0": -7.5, "X1": 7.5, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [37.5, 70.0], "nota": "x do mundo = 37,5 + x; y do mundo = 70 + z (planta_cap5.py: a sala 1 em x 30 a 45, y 54 a 70)", "entrada": {"parede": "N", "x": -2.5, "de": "o cais da cidade; entra-se a -98, num patamar 1 m acima do chão"}, "saida": {"parede": "E", "z": -4.0, "para": "a s2 (a -99)"}, "atalho": {"parede": "S", "x": 5.5, "y": -2.5, "de": "a beira, s4 (a -101,5): reservado, fechado até a s4 existir"}},
  "larg": 0.9,
  "R": 0.22,
  "grade": {"z": -9.0, "fresta": 0.6, "alto": 3.1, "portao": [-6.45, -4.85]},
  "patamar": {"rect": [-4.0, -16.0, -1.0, -14.5], "y": 1.0, "degraus": {"zLow": -13.3, "n": 4}},
  "sulco": [[-7.3, -16.0, -6.8, -0.8], [-7.3, -1.3, -1.0, -0.8]],
  "poco": {"rect": [0.6, -1.5, 6.8, 0.0], "y": -2.5, "degraus": {"xLow": 4.1, "xHigh": 0.6, "n": 9}, "nota": "a escada do atalho, para o leste; fechada em volta até a s4 existir"},
  "fonte": "L",
  "alavanca": [-2.85, -11.0],
  "acesas": ["X"],
  "ordem": ["B3", "B5", "B1"],
  "frase": ["brasa", "n3", "seguir", "brasa", "n5", "seguir", "brasa", "n1", "conf"],
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [-2, -11], "o_que_e": "o pé da alavanca (uma vez só: ela desce e trava)"},
    {"id": "N", "tipo": "marco", "p": [2, -11]},
    {"id": "B1", "tipo": "estado", "p": [-2, -7], "n": "n1", "braseiro": [-1.2, -7.8]},
    {"id": "B3", "tipo": "estado", "p": [2, -7], "n": "n3", "braseiro": [2.8, -7.8]},
    {"id": "X", "tipo": "estado", "p": [2, -5], "braseiro": [2.8, -5.8], "o_que_e": "o braseiro que já arde (sem nome)"},
    {"id": "B5", "tipo": "estado", "p": [-4, -5], "n": "n5", "braseiro": [-3.2, -5.8]},
    {"id": "B4", "tipo": "estado", "p": [-4, -3], "n": "n4", "braseiro": [-3.2, -2.2]},
    {"id": "B2", "tipo": "estado", "p": [2, -3], "n": "n2", "braseiro": [2.8, -2.2]},
    {"id": "m1", "tipo": "marco", "p": [-4, -7]},
    {"id": "m2", "tipo": "marco", "p": [0, -7]},
    {"id": "m3", "tipo": "marco", "p": [-2, -5]},
    {"id": "m4", "tipo": "marco", "p": [4, -5]},
    {"id": "m5", "tipo": "marco", "p": [-2, -3]},
    {"id": "m6", "tipo": "marco", "p": [0, -3]},
    {"id": "B0", "tipo": "estado", "p": [4, -3], "n": "n0", "braseiro": [4.8, -2.2]}
  ],
  "faixas": [["L", "N"], ["L", "B1"], ["N", "B3"], ["m1", "B1"], ["m1", "B5"], ["B1", "m3"], ["B5", "m3"], ["m3", "X"], ["m3", "m5"], ["B4", "m5"], ["m5", "m6"], ["m2", "B3"], ["m2", "m6"], ["B3", "X"], ["X", "m4"], ["m4", "B0"], ["B2", "B0"], ["m6", "B2"], ["m2", "B1"], ["B5", "B4"]],
  "solidos": [[-7.5, 0.6, -9.08, 7.5, 7, -8.92], [-3.05, 0, -11.2, -2.65, 1.2, -10.8]],
  "solucao": [["L", "N", "B3", "m2", "m6", "m5", "m3", "B5", "m1", "B1"]],
  "custo": {"empurrao": 3.5, "montar": 10, "julgar": 12, "pensar": 7}
}
```

## 2. s2 · «Escorregão» · a corrida · faixa 3 · `tools/verify_c5_escorregao.mjs`

### 2.1 O que se vê
Entra-se pelo oeste, 2 m acima do chão: dali se vê o desenho todo. A alavanca no meio e dois **braços** de faixa polida, um para o norte, outro para
o sul, que **só se tocam na alavanca**. Nas paradas, lajes com uma palavra: ao norte **PEGAR, E, DOIS, LIVRO**; ao sul **PEDRA, ABRIR, PORTA, SINO**. A
porta fica no leste, com uma **pedra** na frente. A verga em cima dela está lisa.

### 2.2 A ideia, e a hipótese que cai
- **Cai:** «um rastro, uma ordem» (o que a s1 ensinou). A frase tem palavras nos dois braços, e nenhuma linha passa pelos dois sem voltar à alavanca.
- **O que se escreve não está escrito em lugar nenhum:** é o que a Casa precisa fazer para a porta abrir. Há uma pedra na frente dela.
- **A descoberta:** a mesma alavanca solta a luz pelos dois braços, e a frase se escreve **entre** eles. O caminho comprido deixa de ser defeito: é o
  jeito de uma palavra **esperar** a outra.

### 2.3 A solução
A frase: **PEGAR PEDRA E ABRIR PORTA**.
1. O braço do norte: dado no pé da **alavanca** (L); norte (a1), oeste (a2), norte ao **PEGAR**. Dali o E está a 2 m, mas cedo demais: vá ao norte
   (a5), ao leste (a6) e ao sul, ao **E**. São 13 m.
2. Recolha o dado com **DE NOVO** na mão: o **eco** fica e segura esse rastro.
3. O braço do sul, com ENTÃO outra vez na mão: do pé da alavanca ao sul (b1), leste (b2), sul (b3), oeste à **PEDRA**. Dali a volta comprida: oeste (b4), oeste (b5), sul (b6), leste ao
   **ABRIR** e leste à **PORTA**. São 19 m.
4. **Puxe a alavanca.** As palavras acendem PEGAR (7 m), PEDRA (9), E (13), ABRIR (17), PORTA (19), e a verga as escreve nessa ordem.
5. **Tente abrir** a porta: a pedra sobe na corrente e a porta abre.

São 15 empurrões. Também serve começar pelo sul. E serve **sem eco**: levar o dado do E de volta à alavanca pelas mesmas paradas e descer pelo outro braço
(21 empurrões; cabe no rastro). É a mesma ideia, dois braços e um tempo, e o verificador prova que a luz só tem um caminho certo.

### 2.4 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que a verga mostra | o que aprende |
|---|---|---|
| ABRIR PORTA, só | as duas palavras; a Casa recusa | a pedra está na frente: falta mandá-la sair |
| os dois braços pelos caminhos curtos | PEGAR, depois PEDRA e E **uma por cima da outra** | os braços correm ao mesmo tempo |
| demora só o E | E e ABRIR uma por cima da outra | demorar um empurra o outro |
| PORTA antes de ABRIR (o caminho curto) | ...PORTA ABRIR | a volta do sul não é enfeite |

**Duas palavras que chegam juntas se escrevem uma por cima da outra** (`JUNTAS`, 0,15 s). Sem isso, quem demora só o E veria na verga a frase certa, e a
Casa a recusaria: seria um erro que parece injustiça.

### 2.5 A sorte (medida)
- respostas **diferentes** que a Casa pode ver: **1.718**; uma serve: p1 = 1 em 1.718 (a régua pede 1 em 1000);
- o melhor testador que não lê: ~859 tentativas, ~16 h, contra ~12 min de pensar;
- **onde ela é macia:** quem já achou a frase e a ordem dentro de cada braço fica com **4** combinações de demora, uma certa (~3 min). A dificuldade
  está em achar a frase e em perceber que os braços correm juntos; acertar o tempo é ver a luz correr e contar metros.
- **A régua:** I 3 · O 2 · M 2 · Inf 2 · F 3 = **12**, faixa 3.

### 2.6 As palavras
PEGAR, PEDRA, E, ABRIR, PORTA, DOIS, SINO, LIVRO: todas ensinadas. A construção «PEGAR PEDRA ... E ABRIR PORTA» já foi lida no capítulo 4 (s3 e s7):
por isso o E é exigido. **Um detalhe da regra:** ENTÃO não liga palavras soltas (`REGRAS_FACES.md` §3.1). Aqui cada laje é uma **peça inteira**, que
acende e se escreve na verga; o rastro liga peças, não monta frase no chão.

### 2.7 O lugar (mundo: x = 56 + x, y = 72 + z)
A caixa: 14 × 18 m, 8 de alto, chão a -101. Patamar a +2 no oeste (z -4,6 a -7,4), com 7 degraus para o norte. A porta no leste, z -14; a pedra (1,1 × 2 ×
1,5 m) na frente dela.

### 2.8 O que a arte não pode mudar
As posições das paradas e das faixas; os dois braços só se tocarem na alavanca; as oito palavras legíveis de pé, junto delas, e contáveis do patamar; um
sulco por metro; a pedra lida como **pedra**, na frente da porta, e pendurada numa corrente que se vê; a verga visível da alavanca; nenhuma face acende as lajes.

### 2.9 O orçamento (planta §7)
Os mesmos **ecos que escorregam em ordem** (por fazer, fora das faixas). Nem gema, nem folha.

<!-- SALA:c5escorregao -->
```json
{
  "sala": "Escorregão",
  "planta": {"nivel": -101, "largura": 14, "comprimento": 18, "teto": 8},
  "caixa": {"X0": -7, "X1": 7, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [56.0, 72.0], "nota": "x do mundo = 56 + x; y do mundo = 72 + z (planta_cap5.py: a sala 2 em x 49 a 63, y 54 a 72)", "entrada": {"parede": "W", "z": -6.0, "de": "a s1; entra-se a -99, num patamar 2 m acima do chão"}, "saida": {"parede": "E", "z": -14.0, "para": "a s3 (a -101)"}},
  "larg": 0.9,
  "R": 0.22,
  "patamar": {"rect": [-7.0, -7.4, -5.4, -4.6], "y": 2.0, "degraus": {"zLow": -10.2, "n": 7}},
  "fonte": "L",
  "alavanca": [0.85, -9.0],
  "acesas": [],
  "ordem": ["PEGAR", "PEDRA", "E", "ABRIR", "PORTA"],
  "pedra": [5.35, -15.0, 6.45, -13.0, 1.5],
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [0, -9], "o_que_e": "o pé da alavanca (uma vez só: ela desce e trava)"},
    {"id": "PEGAR", "tipo": "estado", "p": [-2, -14], "palavra": "pegar"},
    {"id": "E", "tipo": "estado", "p": [0, -14], "palavra": "e"},
    {"id": "DOIS", "tipo": "estado", "p": [4, -14], "palavra": "n2"},
    {"id": "PEDRA", "tipo": "estado", "p": [0, -4], "palavra": "pedra"},
    {"id": "ABRIR", "tipo": "estado", "p": [-2, -2], "palavra": "abrir"},
    {"id": "PORTA", "tipo": "estado", "p": [0, -2], "palavra": "porta"},
    {"id": "SINO", "tipo": "estado", "p": [2, -2], "palavra": "sino"},
    {"id": "a1", "tipo": "marco", "p": [0, -12]},
    {"id": "a2", "tipo": "marco", "p": [-2, -12]},
    {"id": "LIVRO", "tipo": "estado", "p": [2, -12], "palavra": "livro"},
    {"id": "a4", "tipo": "marco", "p": [2, -14]},
    {"id": "a5", "tipo": "marco", "p": [-2, -16]},
    {"id": "a6", "tipo": "marco", "p": [0, -16]},
    {"id": "b1", "tipo": "marco", "p": [0, -6]},
    {"id": "b2", "tipo": "marco", "p": [2, -6]},
    {"id": "b3", "tipo": "marco", "p": [2, -4]},
    {"id": "b4", "tipo": "marco", "p": [-2, -4]},
    {"id": "b5", "tipo": "marco", "p": [-4, -4]},
    {"id": "b6", "tipo": "marco", "p": [-4, -2]}
  ],
  "faixas": [["L", "a1"], ["a1", "a2"], ["a1", "LIVRO"], ["a1", "E"], ["a2", "PEGAR"], ["PEGAR", "E"], ["PEGAR", "a5"], ["a5", "a6"], ["a6", "E"], ["LIVRO", "a4"], ["E", "a4"], ["a4", "DOIS"], ["L", "b1"], ["b1", "b2"], ["b2", "b3"], ["b3", "PEDRA"], ["b3", "SINO"], ["PEDRA", "b4"], ["PEDRA", "PORTA"], ["SINO", "PORTA"], ["PORTA", "ABRIR"], ["ABRIR", "b4"], ["ABRIR", "b6"], ["b4", "b5"], ["b5", "b6"]],
  "solidos": [[0.65, 0, -9.2, 1.05, 1.2, -8.8]],
  "solucao": [["L", "a1", "a2", "PEGAR", "a5", "a6", "E"], ["L", "b1", "b2", "b3", "PEDRA", "b4", "b5", "b6", "ABRIR", "PORTA"]],
  "custo": {"empurrao": 3.5, "montar": 14, "julgar": 12, "pensar": 12}
}
```

## 3. s3 · «Frio nos Pés» · duas coisas ao mesmo tempo · faixa 3 · gema 1 · `tools/verify_c5_frionospes.mjs`

> 23/12. O bloco SALA é o da sala (`src/scene/rooms/c5frionospes.ts`): o verificador lê de lá, e aqui não há cópia. Graybox jogável: `?cap5=1&ir=frionospes`.

### 3.1 O que se vê
Entra-se pelo oeste, 3 m acima do chão. No fundo, em cima da porta do sul, uma **balança grande**, um prato de cada lado: **CRIME** (leste) e **PENA** (oeste).
Sobre os pratos pendem seis **cachos** de pedras iguais, em rosário, que se contam: CRIME 5, 2, 1; PENA 3, 2, 1. No chão, a faixa polida com os anéis e seis **pinos**, cada um
com o nome do cacho dele deitado na pedra (CRIME CINCO, PENA TRÊS...). No meio, uma **corrente** com argola. Não há frase nenhuma.

### 3.2 As regras da sala (todas se veem acontecer)
- A luz chega no pino, o pino afunda, o cacho cai. **Pino que caiu não passa luz** (o que já aconteceu não acontece de novo).
- Diferença de 1: o prato pende. **De 2: ele encosta no chão, e a Casa recusa.** Esse é o julgamento, junto com o «Tentar abrir» da porta (as seis embaixo e a balança nivelada).
- O dado de Peso, ou o eco dele, pesa **2** no prato (capítulo 2). Outra face não pesa.
- A corrente se puxa quantas vezes for preciso; fica embaixo enquanto durar o rastro que ela acendeu, e sobe quando o dado (ou o eco) sai de lá.

### 3.3 A ideia, e a hipótese que cai
- **Cai:** «o peso ajuda sempre». A PENA tem 2 a menos, e o dado pesa 2: a primeira coisa que se faz é pô-lo lá, e o prato encosta. Ele só cabe **num** momento.
- **Cai também:** «uma coisa de cada vez». A janela inteira vai de -1 a +1, e CRIME CINCO é um salto de 5. Nenhum contrapeso muda o tamanho de um salto: a única saída é que outras pedras caiam
  **no mesmo instante**. A luz leva o mesmo tempo em caminhos do mesmo comprimento: é para isso que serve agora o metro contado das duas primeiras salas.
- **O chão manda na conta:** a PENA TRÊS só se alcança por cima do pino da PENA DOIS. Quem derruba o DOIS numa corrida perde o TRÊS para sempre.
- **Por que troquei a ideia da planta** («o peso segura a cadeia», uma placa que trava a luz): pôr o peso para parar a luz era um interruptor, e se descobria tentando. Aqui o peso continua sendo
  o que atrapalha, mas por uma conta que se faz de cabeça, e «dois lugares ao mesmo tempo» virou a única resposta possível. A placa que o peso faz acontecer ficou para o segredo.
- **Por que não repete a s1 e a s2:** lá a ordem estava escrita (ou era uma frase) e o trabalho era o caminho. Aqui ninguém dá ordem: ela sai da balança, e o que se procura são **empates**.

### 3.4 A solução
1. **CRIME UM sozinho.** ENTÃO no pé da corrente; leste, sul, sul, oeste, ao pino. Puxe. A balança pende 1 para o CRIME.
2. **Agora o peso cabe.** Recolha o dado e ponha-o, com o PESO, no prato da **PENA**: a balança passa a pender 1 para lá. Recolha-o com **DE NOVO** na mão: o eco fica pesando.
3. **Um traço só, para as cinco que faltam.** Do pé da corrente: oeste, norte ao **CRIME CINCO**; volte (sul, leste) ao pé da corrente; leste, sul; leste à **PENA DOIS**; sul à **PENA TRÊS**;
   volte (norte, oeste); sul; leste à **PENA UM**; sul; oeste ao **CRIME DOIS**. São 14 empurrões, e cabe no rastro.
4. **Puxe.** Aos 8 m caem juntas CRIME CINCO, PENA DOIS e PENA UM (de -1 a +1); aos 12 m, CRIME DOIS e PENA TRÊS (de +1 a 0).
5. **Tente abrir** a porta.

Serve também fazer o traço comprido antes, deixá-lo com o eco e pôr o dado de Peso no prato. A ordem das quedas é a mesma, e é a única.

### 3.5 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| o peso na PENA, logo de cara | o prato encosta | 2 é demais: a janela é estreita |
| CRIME CINCO sozinho | cinco pedras e o prato no chão | uma pedra grande não cai sozinha |
| CINCO contra DOIS e TRÊS (a soma dá certo) | o DOIS cai com o CINCO, o TRÊS 1,6 s depois, tarde | a luz passa pelo DOIS antes de chegar ao TRÊS |
| derruba a PENA DOIS cedo | depois a luz morre nela | o pino caído fecha o caminho |

### 3.6 A sorte (medida)
- **593** histórias de quedas diferentes que o chão permite; com o momento e o prato do peso, **6.169**; uma serve: p1 = 1 em 6.169 (a régua pede 1 em 1000);
- empurrando ao acaso, com o número certo de empurrões, a corrida das cinco sai 4 vezes em 100.000, e só com o peso já no lugar;
- quem testa sem fazer a conta, guardando o que não encostou: 191 maus fins, ~96 tentativas, **~2,8 h**, contra ~15 min de pensar (11 vezes);
- **onde ela é macia:** a recusa vem na hora, então cada passo certo se confirma. Só a conta, esquecendo o chão, deixa 72 ordens; o chão deixa uma.
- **A régua:** I 3 · O 2 · M 2 · Inf 2 · F 3 = **12**, faixa 3.
- O verificador prova mais do que o jogador pode fazer: qualquer conjunto de trechos, quantos rastros forem, e o peso posto ou tirado entre duas quedas quaisquer.

### 3.7 O segredo: a gema 1 (`contrapeso`)
- **O que o lugar diz:** são seis pinos e **sete** cachos. O sétimo, de duas pedras, está no escuro do teto, em cima da PENA. Pesa o que o dado pesou: aquele lugar era dele.
- **Onde:** atrás do patamar da entrada, no canto que ninguém cruza, há um pedaço de faixa polida que não se liga ao resto: uma **placa** e, num vão de 60 cm no pé do patamar, um **pino**. Só se vê
  de lá (de 90 dos 3.441 lugares do chão medidos). Não há corrente ali.
- **O que falta pensar:** o que faz uma coisa acontecer sem corrente? A placa, quando afunda. ENTÃO na placa, empurrado para dentro do vão; recolhido com **DE NOVO** (o eco segura o rastro); o dado
  de **Peso** na placa. Ela afunda, a luz corre, o sétimo cacho cai.
- **Quando:** com as sete embaixo e a balança nivelada **sem dado nem eco** nos pratos, abre o **nicho** da parede do oeste, ao lado do prato da PENA. Dá para fazer depois de abrir a porta (tirando
  o dado do prato) ou no lugar do passo 2, em vez do peso. Solto primeiro, ele encosta o prato: é recusa.
- **Por acaso não sai:** nenhum rastro da sala chega lá, e a placa sozinha não faz nada. A sala se resolve sem ele.

### 3.8 As palavras
CRIME, PENA e os números de UM a CINCO: ensinadas nos capítulos 1 e 2. Servem de rótulo; o puzzle se resolve contando pedras. Nenhuma frase, nada para o `narrador` além da legenda que já existe.

### 3.9 O lugar (mundo: x = 75 + x, y = 72 + z)
A caixa da planta: 16 × 18 m, 9 de alto, chão a -104. Patamar a +3 no oeste, com 11 degraus para o sul. A porta no sul, x -1, embaixo do eixo da balança. Pratos em x -5,2 (PENA) e 3,2 (CRIME).

### 3.10 O que a arte não pode mudar
1. As posições das paradas, das faixas e dos rótulos; um sulco por metro; faixa e pedra áspera distinguíveis de relance.
2. **As pedras se contam** da entrada (15 m) e do pé da corrente: iguais, separadas, claras; os cachos de um prato não se sobrepõem. O **vão embaixo de cada prato** se vê: é ele que diz quanto falta.
3. O travessão, os pratos e a porta leem como **uma coisa só**. As duas palavras andam com os pratos. Meio prato, o da frente, livre para o dado.
4. O sétimo cacho **se acha olhando para cima**, sem luz própria e sem nada que aponte para ele. O canto atrás do patamar não chama; o vão continua com 60 cm e aberto para o norte.
5. Uma queda vista da corrente: o olho tem de poder perceber que três caíram **juntas**. Os cachos levam o mesmo tempo (0,45 s) para cair.
6. Nenhuma marca de qual é a janela, nenhuma cor de «certo».

### 3.11 O orçamento (planta §7)
A **gema 1**, feita. Os **ecos que escorregam em ordem**: feitos (`calhaDosEcos`, na parede do leste). A pergunta ENTÃO, no corredor 3→4, é do motor.
Os sons são os que já existiam: pino, queda, argola e prato encostando pedem os seus (`sonoplasta`).

## 5. s5 · «Ferro-Velho» (chave «Ferrugem») · a máquina que obedece a frases · faixa 3 · folha p41 · `tools/verify_c5_ferrovelho.mjs`

> 23/12. A sala: `src/scene/rooms/c5ferrovelho.ts` (o bloco SALA que vale). A regra da máquina: `src/scene/torreRegra.js`, a mesma no jogo e no verificador.

### 5.1 O que se vê
Do patamar da entrada, 2 m acima do chão, a máquina inteira: uma torre com **sete calhas** penduradas uma embaixo da outra. No alto, três bolas de ferro (**pequena, média, grande**); embaixo, três
**taças vazadas**, cada uma do tamanho de uma bola, presas às trancas da porta. Na frente, a bancada: teclas de **ZERO a CINCO**, **ACIMA**, **ABAIXO** e uma manivela, com três vãos para a frase. À
direita da torre, um **contrapeso** com quatro dentes embaixo dele. Ao lado da bancada, uma alavanca.

### 5.2 As regras da máquina (todas se veem acontecer)
- **A frase:** número, palavra, número. «TRÊS ACIMA ZERO» tira a calha TRÊS do lugar e a põe **logo acima** da ZERO; as outras se ajeitam. A frase fica acesa enquanto acontece.
- **Quem anda é a primeira palavra.** «UM ACIMA DOIS» e «DOIS ABAIXO UM» dizem a mesma coisa e mexem calhas diferentes.
- **Quatro dentes:** cada frase cumprida baixa um. Com o contrapeso no chão, a manivela não gira. Uma frase que não mudaria nada não gasta.
- **A calha sem nome** (a ferrugem comeu a placa) não tem tecla. Só muda de lugar porque as outras andam em volta.
- **As calhas:** a **chapa** leva qualquer bola até a ponta baixa; a **grade estreita** deixa cair a pequena; a **larga**, a pequena e a média. A bola só entra numa calha se cair em cima dela; na coluna
  da ponta baixa, já é queda.

### 5.3 A ideia, e as hipóteses que caem
- **Cai «está arrumada, então está certa»:** a torre começa de ZERO a CINCO.
- **Cai «é uma máquina, um caminho»:** são três máquinas no mesmo ferro, uma para cada tamanho de bola, e uma ordem só tem de servir às três.
- **Cai «o caminho mais curto»:** nenhuma bola vai por ele (1, 1 e 2 calhas; os certos têm 3, 4 e 4).
- **Cai «no que não tem nome não se mexe»:** a sem nome se põe no lugar arrumando as vizinhas.
- **O que se pensa:** para cada bola, que calhas a levam da coluna dela à taça, e o que não pode estar no meio. Cada bola dá um pedaço da ordem; as três juntas dão a torre. Depois, **como dizer** essa
  torre em quatro frases.

### 5.4 A solução
As colunas contam da esquerda, de 0 a 6. De cima para baixo: **QUATRO, TRÊS, ZERO, (sem nome), CINCO, UM, DOIS**. Quatro frases que chegam lá:
1. **TRÊS ACIMA ZERO** 2. **QUATRO ACIMA TRÊS** 3. **DOIS ABAIXO CINCO** 4. **UM ABAIXO CINCO** 5. a alavanca.

| bola | cai na coluna | caminho | taça |
|---|---|---|---|
| pequena | 2 | QUATRO → 3; passa pelas grades; CINCO → 2; DOIS → 5 | 5 |
| média | 4 | TRÊS → 6; ZERO → 5; CINCO → 2; UM → 0 | 0 |
| grande | 1 | QUATRO → 3; TRÊS → 6; ZERO → 5; a sem nome → 6 | 6 |

A torre final é uma só; há 54 maneiras de dizê-la em quatro frases.

### 5.5 Como se aprendem ACIMA e ABAIXO
Pelo efeito, sem risco: uma frase custa só um dente, e a alavanca (o julgamento) é outro gesto. As duas têm a mesma moldura, com o ponto no alto ou embaixo. Das 60 frases, 52 mexem a torre do começo, e em
44 a palavra trocada daria outra torre. **As duas são obrigatórias:** só com ACIMA são 5 frases, só com ABAIXO também 5, e há 4 dentes. Quem as troca vê a calha ir para o outro lado. Resolvida a sala, a
máquina continua obedecendo sem gastar dentes: quem voltar da s12 sem lembrar das palavras as vê acontecer de novo.

### 5.6 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| puxa a alavanca sem mexer | uma bola acerta, duas caem na sucata | a ordem arrumada não serve; o que cada calha faz com cada bola |
| trata toda calha igual | no papel, nenhuma ordem serve | as grades não são enfeite |
| resolve uma bola de cada vez, na máquina | consertar uma estraga a outra | as três têm de ser pensadas juntas |
| gasta frases indo aos poucos | o contrapeso no chão antes da hora | primeiro a torre, depois as frases |

### 5.7 A sorte (medida)
- **5.040** ordens, uma serve; quatro frases ao acaso acertam 1 vez em **135 mil**;
- com até 4 frases alcançam-se 4.116 ordens; cada tentativa custa ~47 s; testar uma por uma: **~27 h**, contra ~20 min de pensar;
- quem se guia pelo número de bolas certas, sem repetir torre: mediana de **1.265** tentativas (~16 h). É macia na ponta: os 5% com mais sorte levam 112 (~1,5 h);
- quase tudo parece perto: 1.730 ordens acertam duas bolas ou mais;
- **quem resolve no papel só a média e a grande** fica com 51 ordens (~20 min de testes). Já é a maior parte da dedução;
- **sem palpite:** a ordem inteira sai no papel. A grade da TRÊS não muda a resposta, mas é a pista que evita o palpite (sem ela a dedução para em 3 das 21 relações).
- **A régua:** I 2 · O 2 · M 2 · Inf 1 · F 3 = **10**, faixa 3. Os tempos de pensar e de cada tentativa são estimados.

### 5.8 O segredo: a folha p41
O contrapeso, ao descer, puxa pela corrente a **portinhola** de um vão baixo na parede do sul, a oeste da máquina. Com os quatro dentes gastos (certos ou errados), ela está aberta e a folha se pega. A recusa a fecha;
depois de resolvida, fica aberta. Nada aponta para ela. A folha só aparece quando o texto existir em `src/story/herpages.ts`.

### 5.9 As palavras, e FORTE
ZERO a CINCO já foram ensinadas. ACIMA e ABAIXO são daqui. **FORTE fica fora do painel:** é o título dos autos, em cima da entrada, e a máquina não tem o que ele diga. Lugar sugerido para ensiná-la: a s9
(«Bem Encerado»), com um par rotulado FORTE / FRACO (uma corrente que aguenta, uma que partiu).

### 5.10 O que a arte não pode mudar
1. As colunas, a ordem e a inclinação das calhas; para que lado cada uma desce; a cabeceira fechada na ponta alta.
2. **Chapa, grade estreita e grade larga** distinguíveis de relance, no celular, no painel; os vãos (0,20 e 0,35 m) contra as bolas (0,15, 0,28 e 0,40 m).
3. As placas lidas do painel. **ZERO é um anel:** com o buraco fechado, lê-se UM. A placa da sem nome claramente comida, não apagada.
4. Os prumos das colunas, as bocas e as taças (uma de cada tamanho) à vista; nada na frente da torre.
5. As teclas a 0,85 m, os três vãos da frase, o contrapeso e os dentes no mesmo quadro do painel.
6. Nada que mostre qual ordem é a certa, nem que aponte para a portinhola.

### 5.11 O lugar e o orçamento (mundo: x = 28 + x, y = 94 + z)
A caixa da planta: 16 × 18 m, 8 de alto, chão a -106. Entra-se pelo leste, num patamar a +2, vindo da beira; sai-se pelo leste, no chão. **Feitos:** os achados ACIMA e ABAIXO e o esconderijo da p41. **Falta:** o texto
da p41 (`narrador`), a arte (`cenografo`) e os sons próprios (`sonoplasta`): tecla de ferro, manivela, calha que anda, bola na chapa, bola na grade, bola na taça, bola na sucata, dente do contrapeso,
tranca, portinhola.

## 7. s7 · «Boca Seca» · as pedras são as frases (só giz) · faixa 3 · o achado de IR · `tools/verify_c5_bocaseca.mjs`

> 23/12. A sala: `src/scene/rooms/c5bocaseca.ts` (o bloco SALA que vale), em forma simples. A regra: `src/scene/bocaRegra.js`, a mesma no jogo e no verificador.

### 7.1 O que se vê
Do patamar da entrada, 2 m acima do chão, a parede do leste inteira: a **porta** à esquerda e, à direita dela, **seis pedras** penduradas em fila. Cada uma tem um nome no alto (a ordem não é a da conta:
**TRÊS, UM, CINCO, ZERO, DOIS, QUATRO**) e duas linhas: **«PEGAR PEDRA _ / ENTÃO IR _»**. Umas partes estão talhadas, as outras são casas de giz. Na frente delas corre um trilho com uma **lamparina**,
parada diante da ZERO. A verga da porta: **«PORTA IGUAL CINCO PEDRA CONFIRMADO»**.

| pedra | PEGAR PEDRA | ENTÃO IR |
|---|---|---|
| TRÊS (ao lado da porta) | CINCO | casa |
| UM | casa | DOIS |
| CINCO | casa | DEPOIS |
| ZERO (a lamparina) | casa | casa |
| DOIS | casa | casa |
| QUATRO (no fundo) | ZERO | casa |

### 7.2 As regras da sala (todas se veem acontecer)
- **Bater na porta** (a argola) solta a lamparina. A pedra diante dela é lida palavra por palavra, e só então a Casa cumpre.
- **PEGAR:** a pedra com aquele nome sobe e sai da fila. **A frase dela sobe junto: deixa de existir.** Pode ser a própria pedra que acabou de ser lida.
- **IR:** a lamparina vai até a pedra com aquele nome; **ANTES** e **DEPOIS** são a vizinha **que ficou** daquele lado; **PORTA** é a porta (também se chega a ela por ANTES, da primeira pedra).
- Se a pedra ou o lugar não existe, a luz morre ali. Uma pedra lida duas vezes morre sempre: a que ela manda pegar já subiu. Por isso não há volta sem fim (essa é da s9).
- **A porta** pesa cinco pedras: com a luz diante dela e cinco no alto, abre.
- **O aro de uma casa** acende fraco quando a Casa lê ali **uma palavra qualquer**. Diz que o risco se lê, nunca se serve.
- **O julgamento:** a luz que morre, ou que chega à porta sem o peso certo. A Casa recusa, as pedras voltam e o giz some.

### 7.3 A ideia, e as hipóteses que caem
- **Cai «cada frase vale sozinha»:** cumprir uma frase apaga outra e muda o que DEPOIS quer dizer nas que sobram.
- **Cai «as pedras são coisas, as frases são texto»:** as pedras a pegar são as próprias frases.
- **Cai «uma frase não mexe em si mesma»:** a que já foi lida pode subir.
- **Cai «tudo o que está escrito será lido»:** uma das seis nunca é.
- **O que se pensa:** cinco pedras no alto são cinco frases lidas, cada uma antes de subir. Quem pode ir embora, e quando? É um caminho com prazo em cada parada.

### 7.4 A solução

| ordem | pedra | PEGAR PEDRA | ENTÃO IR | o que se vê |
|---|---|---|---|---|
| 1 | ZERO | **UM** | **QUATRO** | sobe a que nunca será lida |
| 2 | QUATRO | ZERO | **CINCO** | |
| 3 | CINCO | **QUATRO** | DEPOIS | a ZERO já não está: DEPOIS é a DOIS |
| 4 | DOIS | **DOIS** | **TRÊS** | ela pega a si mesma |
| 5 | TRÊS | CINCO | **PORTA** | sobe a quinta |

Em negrito, o que se escreve: **sete casas**. A da pedra UM pode ficar em branco. Na última, ANTES também serve.

### 7.5 Como se aprende IR
No patamar, à direita da escada, uma placa diz **«IR _»**. Ao lado dela, à mão de quem lê, uma lamparina pequena num trilho que **se afasta** para o fundo da sala, com três placas penduradas: **UM, DOIS,
TRÊS**, a 5, 8 e 12 m. Quem escreve um número vê a luz ir embora até ele e se apagar lá; a chama nova acende no lugar dela (**nunca se vê a luz voltar**: VIR e VOLTAR continuam erradas na pergunta). Não se
erra ali, e pode-se repetir. **Ninguém sai da sala sem IR:** a solução pede completar quatro frases com ele.

### 7.6 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| bate na porta sem escrever | a luz lê duas palavras e morre na casa vazia | quem começa é a ZERO |
| manda a luz direto para a porta | uma pedra no alto, a luz diante da porta, a recusa | a verga conta as pedras que sobem |
| manda pegar uma pedra e depois ir a ela | a luz morre: o lugar está vazio | a frase vai embora com a pedra |
| lê DEPOIS como «a do lado» na CINCO | a luz passa pelo vazio e para na DOIS | DEPOIS é a que ficou |
| nunca deixa uma pedra pegar a si mesma | falta sempre uma pedra (no papel, nenhuma resposta) | a frase já lida também é uma pedra |
| tenta usar as seis | nenhuma resposta | alguma não será lida |

### 7.7 A sorte (medida)
- **503** histórias diferentes se podem escrever; **uma** abre a porta. 268 chegam a ela com o peso errado, 90 delas com quatro pedras.
- Quem conhece a regra inteira e escreve ao acaso só o que não apaga a luz: 1 em **3.870**. Quem só escreve ao acaso: 1 em ~700 mil.
- Testar as 503 uma por uma: **~3,6 h** em média, contra ~20 min de pensar.
- **Quem pensa pela metade** (conta as cinco, mas lê cada frase com a fila inteira de pé) acha 336 respostas que «fecham», e só uma abre: ~2,4 h de tentativas.
- Cada parte talhada é necessária: sem uma delas, 31 a 60 respostas. As leituras erradas (a que não se pega, o DEPOIS vazio, o DEPOIS da conta, ler todas) não têm nenhuma.
- **A régua:** I 3 · O 2 · M 1 · Inf 2 · F 3 = **11**, faixa 3. Os tempos de pensar e de cada tentativa são estimados.

### 7.8 As palavras
PEGAR, PEDRA, PORTA, IGUAL, ZERO a CINCO, ANTES, DEPOIS e CONFIRMADO já foram ensinadas; ENTÃO é a face 5. IR é daqui. OUVIR (o título dos autos) não aparece, e nenhuma pista é um som.

### 7.9 O que a arte não pode mudar
1. A ordem das pedras, os nomes e o que está talhado; a porta como a primeira da fila, na mesma parede.
2. **ZERO é um anel:** com o buraco fechado, lê-se UM. O desta sala é maior que o do léxico (`anelLargo`), e a lamparina fica alta para não o tapar.
3. As seis pedras, a lamparina e a verga no mesmo olhar, do meio da sala; a pedra que sobe **continua à vista**, com o giz dela.
4. Os lugares vazios se veem vazios (a parede atrás é lisa e escura).
5. As casas a 1,22 e 1,94 m, com 1,5 m livre na frente.
6. No achado, a luz só se afasta, e as três placas se leem do patamar.
7. Nada que mostre qual pedra não será lida.

### 7.10 O lugar e o orçamento (mundo: x = 26 + x, y = 138 + z)
A caixa da planta: 16 × 18 m, 8 de alto, chão a -110. Entra-se pelo norte, num patamar a +2, vindo da s6; sai-se pelo leste, no chão, para a s8. **Feitos:** o achado de IR, a pergunta q23 e o título dos autos
(OUVIR). Nada mais do orçamento mora aqui. **Falta:** a arte (`cenografo`) e os sons próprios (`sonoplasta`): lamparina que solta, roda no trilho, palavra que acende, pedra que sobe na corrente, luz que morre.

## 8. s8 · «Com Licença» · a porta é uma pedra (sem dado, sem giz) · faixa 3 · `tools/verify_c5_comlicenca.mjs`

> 23/12. A sala: `src/scene/rooms/c5comlicenca.ts` (o bloco SALA que vale), em forma simples. A regra: `src/scene/licencaRegra.js`, a mesma no jogo e no verificador.

### 8.1 O que se vê
Um chão polido de 7 × 8 lajes, com um caminho de pedra em volta. No chão, pedras **claras** soltas: duas baixas (A e B) e duas grandes (G e H); e seis **pilares** escuros, da rocha da parede. No vão da saída, em
vez de porta, uma pedra clara e alta com a argola. A verga: **«PORTA IGUAL PEDRA CONFIRMADO»**.

```
            norte (a janela)
fileira 7   . G . . . A .
        6   . H . . . B .
        5   . . . . . . .
        4   . . . . . # .
        3   . . . # . . .
        2   | . # . . . .      | = o patamar tapa a beira
        1   | . . . . . #
        0   # . . . P . #      P = a pedra da porta, no vão
coluna      0 1 2 3 4 5 6      (leste à direita; o sul embaixo)
```

### 8.2 As regras da sala (todas se veem acontecer)
- **Empurrar** (encostado num lado da pedra): ela escorrega em linha até bater, ou até a beira do chão polido.
- **O baque passa:** se bate noutra pedra, ela para e **a outra segue**, no mesmo sentido. Duas encostadas: empurra-se a primeira, sai a segunda.
- **A grande não sai com a mão.** Treme e fica. Só um baque a move. A da porta também.
- **A porta** só tem para onde ir **de lado**: batida pelo oeste, corre uma laje para o leste e deixa o vão livre.
- **O julgamento:** «Tentar abrir», na argola. Com a pedra no vão, a Casa recusa e tudo volta ao lugar. É também o jeito de recomeçar, e nunca fica tapado.

### 8.3 A ideia, e as hipóteses que caem
«A, ENTÃO B» deixa de ser frase e vira matéria.
- **Cai «anda o que eu empurro»:** na metade dos empurrões, quem anda (também) é a outra pedra.
- **Cai «a porta se abre»:** ela se empurra, como as outras, e só por um lado.
- **Cai «a grande está ali para atrapalhar»:** sem mover as duas, não há saída: uma sai da linha, a outra vira o batente que faz B parar na laje certa.
- **O que se pensa:** de trás para a frente. Para bater na porta de lado, uma pedra tem de parar encostada nela, na fileira da parede; o que a faz parar ali? E o que faz parar a que a faz parar?

### 8.4 A solução: dez empurrões

| nº | empurra-se | o que se vê |
|---|---|---|
| 1 | A para o oeste | A para ao bater na grande G, e G segue até a parede do oeste do chão |
| 2 | B para o norte | sobe para a fileira do fundo |
| 3 | A para o leste | A para, e B anda uma laje |
| 4 | A para o sul | desce até parar diante da porta |
| 5 | B para o oeste | atravessa a fileira do fundo e para junto de G, atrás da grande H |
| 6 | B para o sul | B não sai do lugar: H desce até a parede da porta |
| 7 | B para o sul | desce até parar em H |
| 8 | B para o leste | bate em A, que sai da frente; B fica no lugar certo |
| 9 | B para o sul | encosta na porta, pelo oeste |
| 10 | B para o leste | B não sai do lugar: a pedra da porta corre, e o vão fica livre |

### 8.5 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| puxa a argola | a recusa | a porta não abre: ela é pedra (a verga) |
| empurra a grande | treme | a mão não basta |
| joga uma pedra na porta de frente | bate e para | ela está encostada na parede; falta o lado |
| manda uma pedra pela fileira da parede sem batente | ela passa do lugar, ou nem chega lá | o que importa é onde ela para |
| empurra a primeira de duas encostadas | ela fica, a segunda sai | o baque passa |

### 8.6 A sorte (medida)
- **4.025** posições a que se chega empurrando. A solução mais curta tem **10** empurrões e é **uma só**; toda solução, mesmo a mais comprida, chega à porta com as pedras nos mesmos lugares.
- Dez empurrões ao acaso: 1 em **1,5 milhão**. O andarilho cego acerta uma vez a cada ~545 mil empurrões (centenas de horas).
- Quem nunca repete uma posição, com um caderno perfeito: **~2,8 h**, contra ~20 min de pensar.
- Só 89 das 4.025 posições ainda se resolvem. Das outras, bate-se na porta e recomeça-se: em todas ela se alcança.
- Sem qualquer uma das quatro pedras, ou se o baque não passasse, não há saída. Correr na frente de uma pedra em movimento não dá atalho.
- **A régua:** I 3 · O 2 · M 1 · Inf 1 · F 3 = **10**, faixa 3. Os 20 min de pensar e os 5 s por empurrão são estimados.

### 8.7 As palavras
PORTA, IGUAL, PEDRA e CONFIRMADO, todas já ensinadas. A sala não ensina palavra. ESPERAR (o título dos autos) não aparece, a solução não é esperar, e não há 14, 22 nem DOIS DOIS.

### 8.8 O lugar do Escrivão (`SALA.escrivao`; a cena: `docs/cap5/textos.md` §8)
Coordenadas da sala: x para o leste, z negativo para o norte; a porta em (0,5; 0).
- **Ele espera em (4,95; -1,0)**, a leste da porta, a 3,5 m do batente. O texto pedia uns 2,5: a pedra da porta, ao abrir, chega a 2,1 m dele, e mais perto feriria os 2 m.
- **A parede do Contador** é a do leste (x 7,5), livre de z -0,6 a -7,9.
- **A laje por onde ele sai** é nessa parede, em z **-8,6**, com 1,1 m: a 11 m da porta. Ainda não está desenhada.
- **O caminho:** (4,95; -1,0), (6,2; -2,0), (6,2; -8,6), (7,0; -8,6). Nenhuma pedra, em posição nenhuma, chega a menos de 2,05 m dele.
- **O puzzle não sabe que ele existe**, e resolve-se antes, durante ou depois. A recusa só mexe nas pedras.

### 8.9 O que a arte não pode mudar
1. Os lugares das pedras e dos pilares, e as lajes de 1,5 m, com as **juntas à vista**: é por elas que se conta onde a pedra para.
2. **O que anda é claro, a porta também; o que não anda é da cor da parede.** A grande se distingue pela altura (1,5 m contra 0,86).
3. Os pilares baixos (1,05 m): do caminho em volta vê-se o chão inteiro.
4. A pedra da porta à vista da entrada, com a verga e a argola.
5. Nada no chão que mostre por onde empurrar: o gasto do chão que a cena pede fica **fora** das lajes, a leste.

### 8.10 O lugar e o orçamento (mundo: x = 45,5 + x, y = 124 + z)
A caixa da planta: 15 × 14 m, 8 de alto, chão a -111. Entra-se pelo oeste, num patamar a +1, vindo da s7; sai-se pelo sul para a s9 (por ora, uma luz). **Feito:** o título dos autos (ESPERAR) e o lugar da cena.
**Falta:** a cena (o Escrivão pela segunda vez, o Contador), a arte, a janela do norte (hoje um retângulo) e os sons próprios. Sem gema, sem folha e sem pergunta: LEMBRAR é do corredor 9→10.

## 9. s9 · «Bem Encerado» · o relógio · faixa 3 · folha p42 · o achado de MEMÓRIA · `tools/verify_c5_bemencerado.mjs`

> 23/12. A sala: `src/scene/rooms/c5bemencerado.ts` (o bloco SALA que vale), em forma simples. A regra dos tambores: `src/scene/relogioRegra.js`; a da luz: `src/scene/entaoRegra.js`. As duas são as do jogo.

### 9.1 O que se vê
Do patamar, vê-se a máquina de cima: um chão polido com faixas, uma alavanca (L), três anéis (a, b, c), quatro **tambores** de seis dentes (A, B, C, D), cada um com um número talhado na face da frente, e o fecho (S).
Atrás dela, uma pedra alta com o título **MEMÓRIA** e o desenho da máquina, com um número em cada tambor. A verga da porta: **«TODOS IGUAL MEMÓRIA ENTÃO ABRIR CONFIRMADO»**.

```
        N               norte (o patamar, com o nicho no pé)
        |
    L - a ------- b - D
        |         |   |
        A ------- B - C
                  |   |
                  c - S        1 traço = 2 m = 0,8 s de luz; a-b e A-B têm 4 m
```

| tambor | A | B | C | D |
|---|---|---|---|---|
| mostra no começo | CINCO | TRÊS | QUATRO | TRÊS |
| a estela pede | TRÊS | CINCO | ZERO | ZERO |

### 9.2 As regras da sala (todas se veem acontecer)
- **A luz corre por onde o dado correu**, no mesmo sentido, como sempre no Deslizar.
- **O anel** passa a luz toda vez que ela chega.
- **O tambor** vira um dente a cada luz que chega, e **a segura**. Só quando cai de CINCO em ZERO ele bate, e a luz segue.
- **Uma luz que volta a um anel sai dele outra vez.** Um rastro que volta sobre si roda para sempre.
- **Com a alavanca puxada, o dado está preso:** recolhe-se, mas não se empurra.
- **O julgamento:** a luz chega ao fecho, ou se apaga, ou «Tentar abrir». Se os tambores não estão como a estela, a Casa recusa e tudo volta.
- **O que a estela é:** ao entrar, e a cada recusa, os tambores mostram o que ela guarda, e rolam até o começo.

### 9.3 A ideia, e as hipóteses que caem
- **Cai «cada coisa acontece uma vez»:** sem volta, a luz nem chega ao fecho. O tambor A vira dez dentes; D, nove.
- **Cai «o dado passa por onde a luz vai passar»:** para ligar os dois anéis e os dois lados da máquina num rastro só, o dado passa pelo tambor B e sai por um trecho que a luz nunca vai usar, porque B não chega a bater.
- **O que se pensa:** quantos dentes cada tambor tem de virar (A, 4 ou 10; B, 2 ou 8; C, 2 ou 8; D, 3 ou 9), quem alimenta quem, e que volta conta para todos ao mesmo tempo.

### 9.4 A solução: nove empurrões
O rastro **L, a, A, B, b, a, b, D, C, S**, e a alavanca. (Também serve a mesma volta ligada noutra ordem.)

| a luz | o que acontece |
|---|---|
| entre os anéis a e b | vai e volta, sem parar: a cada volta, um dente em A e um em D |
| A | vira 10 vezes, bate 2; cada batida manda uma luz a B |
| B | vira 2 vezes e para em CINCO; não bate |
| D | vira 9 vezes, bate 2; cada batida manda uma luz a C |
| C | vira 2 vezes: na segunda cai em ZERO, bate, e a luz vai ao fecho |
| no fecho | A TRÊS, B CINCO, C ZERO, D ZERO: a porta abre |

São 31 s de luz no passo normal, uns 14 s na sala: depois de 7 s o relógio se apressa.

### 9.5 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| liga o caminho curto ao fecho | a luz para no primeiro tambor e se apaga | o tambor segura a luz |
| liga uma volta sem saída | os tambores rodam sem fim | a luz que volta não acaba; é preciso uma saída |
| chega ao fecho cedo ou tarde | os números não são os da estela; a recusa | quando ela chega depende de quem a segura |
| conta o CINCO como a batida | erra por um | a batida é a queda em ZERO |

### 9.6 A sorte (medida)
- **8.045** relógios diferentes se podem montar: em 3.792 a luz chega ao fecho, em 4.227 roda sem fim, em 26 se apaga. **Um só** serve, esperando o tempo que for, e sem empate.
- Empurrar ao acaso e puxar: 1 em **15 mil**. Escolher ao acaso entre os que chegam ao fecho: 1 em **2.421**.
- Testar só esses, um por um e sem repetir: **~22 h**, contra ~25 min de pensar.
- A estela diz mais do que o necessário: sem o número de A ou o de C a resposta ainda seria uma só; sem o de D serviriam 4 relógios; sem o de B, 83.
- **A régua:** I 3 · O 3 · M 1 · Inf 2 · F 3 = **12**, faixa 3. Os 25 min, os 3,5 s por empurrão e os 66 s por tentativa são estimados.

### 9.7 O segredo: a folha p42
No pé do patamar, um anel e uma laje polida: **«TODOS IGUAL QUATRO ENTÃO ABRIR CONFIRMADO»**. A laje desce se a luz chega ao nicho com os quatro tambores em QUATRO. São 32 em 14.997 relógios (1 em 469). O mais rápido:
**L, a, N, a, b, D, b, B, A, B, b, a** (11 empurrões, 56 s de luz, bem menos com a pressa). Dentro está a folha, que só aparece depois da nota (`nota5`). Se a laje abriu, o fim dessa volta não é recusa. Também se faz com a porta já aberta.

### 9.8 As palavras
TODOS, IGUAL, QUATRO, ABRIR e PORTA já ensinadas; ENTÃO é a face 5. **MEMÓRIA se ensina aqui**, por dois relevos (o vulto no banco, «ALGUÉM» confirmado; o banco vazio com o vulto em pontos, «ALGUÉM» com a marca da memória) e
pelos tambores, que mostram e perdem o que a estela guarda. Os relevos ficam na parede entre a escada e a porta: ninguém sai sem passar por eles.
BOM (o título dos autos), FORTE e FRACO (as correntes) **não** são da máquina nem da resposta. O seis não se escreve em lugar nenhum: de CINCO se cai em ZERO. Não há número de dois algarismos.

### 9.9 O que a arte não pode mudar
1. Os lugares das paradas, das faixas (0,9 m) e dos corpos dos tambores; nada sobre as faixas.
2. **Cada tambor mostra uma face só**, com o número grande, legível do patamar e da alavanca. O ZERO é um anel aberto: pequeno, se lê UM.
3. A estela à vista do patamar, com o desenho **visto de quem olha para ela** (o leste à esquerda). O nicho não está no desenho.
4. O tambor vira um dente de cada vez, e a queda em ZERO se distingue (hoje, por outro som). Nenhuma luz ou cor diz se um número está certo.
5. Os dois relevos lado a lado, à altura dos olhos, entre a escada e a porta, sem número, seta nem relógio.
6. As correntes longe da máquina. Nenhum eco e nenhum reflexo de vulto junto do nicho.

### 9.10 O lugar e o orçamento (mundo: x = 46 + x, y = 145 + z)
A caixa da planta: 16 × 17 m, 8 de alto, chão a -113. Entra-se pelo norte, a -111, vindo da s8; sai-se pelo leste, em z -8, para a s10.
**Feito:** a folha p42, o achado de MEMÓRIA, as correntes FORTE e FRACO, dois ecos parados, a pergunta LEMBRAR (no corredor 9→10) e o título dos autos (BOM). Sem gema. **Falta:** a arte e os sons próprios.

## 11. s11 · «Quem Vem Lá» (na tela, «Casa Cheia») · a gente que anda · faixa 4 · o achado de VIR · `tools/verify_c5_quemvemla.mjs`

> 23/12. Forma simples, atrás de `?cap5=1`. A sala: `src/scene/rooms/c5quemvemla.ts` (o bloco SALA é o que vale). A regra: `src/scene/casacheiaRegra.js`, a mesma no jogo e no verificador.

### 11.1 O que se vê
- **Cinco ecos, cada um no seu lugar e com o seu gesto.** Cada lugar tem uma pedra: em cima, um disco com o nome (UM a CINCO); embaixo, duas palavras, **IR n** ou **VIR n**.
- **O chão polido** passa ao lado dos lugares **2, 4 e 5**. O **1**, o **3** e o da **porta** ficam na pedra bruta: ali a luz não chega.
- **Duas pedras têm CONFIRMADO** e não trocam: a da porta, «VIR DOIS», e a do 3, «IR PORTA». Diante da porta não há ninguém.
- **A verga:** «TODOS VIR ENTÃO ABRIR CONFIRMADO».

### 11.2 As regras da sala (todas se veem acontecer)
- **Uma pedra se lê uma vez só**, quando a luz chega ao lugar **ou quando alguém chega a ele a pé**. Lida, acende uma chama pequena.
- **IR n:** quem está neste lugar vai para o n. **VIR n:** quem está no n vem para cá. Quem está a caminho não está em lugar nenhum.
- A gente anda em linha reta, por qualquer chão, a 1,25 m/s: **metade do passo da luz**.
- **Com a face Trocar**, as palavras das pedras sem CONFIRMADO trocam entre si: verbo com verbo, número com número. São quatro pedras, com três VIR e um IR.
- **O julgamento:** a alavanca desceu e nada mais se move (nem luz, nem gente). Os cinco diante da porta: ela sobe. Senão a Casa recusa, cada um volta ao seu lugar e as palavras voltam ao começo.
- Com a alavanca embaixo, nem o dado nem as palavras se mexem.

### 11.3 A ideia, e as hipóteses que caem
- **Cai «a luz só vai aonde o dado passou».** A gente leva a leitura aonde ele não chega: é um eco que acende a pedra do 3, e outro a da porta.
- **Cai «quem está aceso é quem anda».** Quem chama fica. Quem chamou alguém ainda precisa que alguém o chame.
- **Cai «acender logo é melhor».** Uma pedra lida cedo leva só quem já chegou, e não se lê de novo.
- **O que se pensa:** a porta só chama o 2, e só fala quando alguém chega a ela. Só o 3 manda gente à porta. Então há dois grupos: um espera inteiro no 2; o outro passa pelo 3, e vai tarde.

### 11.4 A solução
As pedras: **1 VIR 5 · 2 VIR 4 · 4 VIR 1 · 5 IR 3**. O rastro: **L P L M U N T S R A O Q** (L a alavanca; P, A e Q as paradas do 4, do 2 e do 5).

| quando | o que acontece |
|---|---|
| 0,8 s | a luz chega ao 4, que chama o 1 |
| 9 s | o 1 chega ao 4 |
| 11,2 s | a luz chega ao 2, que chama os dois do 4: **os três esperam ali** |
| 16 s | a luz chega ao 5, que vai para o 3 |
| 20 s | ele chega: a pedra do 3 se lê, e os dois vão para a porta |
| 24,6 s | eles chegam: a pedra da porta se lê e chama os três do 2 |
| 39 s | os cinco estão ali: ela abre |

**As palavras do começo** (1 VIR 3 · 2 IR 1 · 4 VIR 5 · 5 VIR 4) pedem quatro trocas.

### 11.5 Como se aprende VIR
Na frente da escada, um **biombo** com duas casas fundas. Em cada uma, uma palavra talhada e um vulto pequeno de poeira, que anda sem parar: na de cima (**VIR**) ele **chega** à palavra; na de baixo (**IR**, que ele já
sabe) ele **sai** dela. As duas setas são a mesma, virada. Vê-se do patamar, e quem desce tem de dar a volta no biombo. É uma figura, não uma sexta pessoa: não tem lugar nem número.

### 11.6 Os erros prováveis, e o que cada um mostra

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| só desenha, sem trocar palavra | ninguém chega à porta | as palavras têm de mudar |
| manda todos IR | só há um IR | quem não anda tem de ser chamado |
| palavras certas, caminho curto (sem a volta por M, U, N) | o 1 ainda anda quando o 2 chama: fica um para trás | a gente é mais lenta que a luz |
| o 5 antes do 2 | os dois do 3 chegam cedo à porta, e ela chama um lugar que ainda não encheu | a porta fala uma vez |
| a frase-espelho (1 VIR 4 · 2 VIR 5 · 4 IR 3 · 5 VIR 1), que no papel também junta os cinco | no máximo quatro na porta, por qualquer traço | os metros contam |

### 11.7 A sorte (medida)
- **96** maneiras de pôr as palavras × todos os conjuntos de trechos: **134.508** corridas, 1.080 finais diferentes. **Uma** maneira e **um** conjunto de trechos abrem.
- Ao acaso (as palavras e 3 a 16 empurrões): 1 em **~2,6 milhões**.
- Testar os 1.080 finais um por um, a ~104 s cada: **~15 h** em média, contra ~20 min de pensar.
- **Quem já achou as palavras** e só erra o tempo tem 15 finais diferentes: ~13 min. É o ponto mais barato da sala.
- As duas esperas têm folga: o 1 chega 2,2 s antes; os três do 2 estão juntos 6,6 s antes. Com cada lugar deslocado até 30 cm, a resposta é a mesma (24 de 24 sorteios).
- **A régua:** I 3 · O 3 · M 3 · Inf 1 · F 3 = **13**, faixa 4. Os tempos de pensar e de cada tentativa são estimados.

### 11.8 As palavras
TODOS, ABRIR, PORTA, UM a CINCO e CONFIRMADO já foram ensinadas; IR é da s7; ENTÃO é a face 5. VIR é daqui. Não aparecem ZERO (de longe lê-se UM), ALGUÉM (o título da s12) nem nada da Casa, do dado ou do Juiz.

### 11.9 O que a arte não pode mudar
1. **As posições** dos lugares, das paradas e das faixas: o tempo é a distância.
2. O chão do 1, do 3 e da porta **se vê bruto**, sem brilho nenhum até a faixa polida mais perto.
3. **O nome separado das duas palavras** (o disco em cima): juntos, leem-se «DOIS VIR QUATRO».
4. As palavras a 1 m do chão, com 1,7 m livre na frente; a chama que diz «já se leu», à vista de longe.
5. A gente à vista do meio da sala, de pé ou sentada, parada ou andando; quem fica, fica à espera, sem cair nem sumir. **Os ecos são gente.**
6. O biombo: só a figura e a palavra em cada casa, à altura de quem está no patamar.
7. **Nada diz quem falta**, nem que pedra está errada.

### 11.10 Ela, ao fundo
No canto do nordeste, atrás de um muro baixo, a 4,7 m da peça mais perto: o eco dela, com o caderno e o dado na mão. **Nunca é peça:** nenhuma pedra a nomeia, nenhum rastro chega ali, e ela não vem quando a porta abre. Só
existe depois da nota. O código deixa o marco pronto (`dela.saiu`: foi vista de perto e saiu da vista) para o pensamento nº 9, que é do narrador.

### 11.11 O lugar e o orçamento (mundo: x = 89 + x, y = 130 + z)
A caixa da planta: 18 × 22 m, 9 de alto, chão a -116. Entra-se pelo oeste, no sul, num patamar a +2, vindo da s10; sai-se pela mesma parede, no norte, no chão, para a s12. **Feitos:** os ecos como peça, o eco dela com o dado, o
achado de VIR. **Falta:** o pensamento e o título dos autos (`narrador`), a arte (`cenografo`), os sons próprios (`sonoplasta`).

## 12. A pista da s12, vista da beira (s4) · para o `cenografo` · `tools/verify_c5_pista12.mjs`

> 23/12. A pista (as calhas e os braseiros do abismo), publicada. A sala que a cobra está nas seções 12.9 a 12.17, atrás de `?cap5=1`. O desenho desenrolado das duas paredes: `docs/cap5/pista12.png`.
> Os números que valem são os do bloco CALHAS, no fim: o verificador os lê. `node tools/verify_c5_pista12.mjs --tabela` já os dá em `V(x, y, z)` do `abismo.ts`.

### 12.1 A ideia
**A parede que não se vê do parapeito é a do próprio parapeito.** O dado sai da s12 por uma fresta e corre para o oeste, colado na parede do sul, dobra o canto e
desce a parede do oeste até o tobogã. Do parapeito se veem o oeste e os quatro braseiros. O sul, onde as calhas mais se embaralham, só se vê **de frente**: da beira, oito salas antes.
- **O que ele faz na s12** (o esboço que a pista serve): escreve a descida antes de soltar o dado, uma palavra por bifurcação, **ACIMA** ou **ABAIXO** (ensinadas no painel da s5).
  São 11. As quatro últimas ele lê dali; as sete primeiras ele viu e não sabia que eram uma pergunta.
- **Por que ACIMA e ABAIXO, e não esquerda e direita:** a parede vista de frente e vista de dentro são espelhadas; o alto e o baixo não mudam.

### 12.2 O que existe nas paredes
- **Uma fresta** na parede do sul, à direita da janela para quem olha da beira (o ponto L), 6 m acima do chão do parapeito: por dentro, um **púlpito** a que se sobe pela galeria (os pés a -111,4; a calha a 35 cm deles). É de
  lá que o dado sai. A fresta tem 50 cm e faz um cotovelo: por ela não se olha.
- **Parede do sul e canto:** sete bifurcações (F1 a F7) e três pontas **partidas** (Q1, Q2, Q3), onde a calha acaba no ar.
- **Parede do oeste:** quatro bifurcações (G1 a G4) e os **quatro braseiros**, nesta ordem de descida: **A** (z -3,6), **B** (z -6,9), **C** (z -18), **D** (z -10,9, na volta). Todos
  apagados, em nichos pequenos (1,3 × 1,05 m), com a calha passando no pé.
- **O fim:** a calha do dado cai no tobogã no **DESVIO** (41,5; 91; -124,6), e os dois acabam juntos no lago. Quem escorregar na s13 vê ali a calha por onde só o dado passou: subir por ela é
  o caminho da gema 2.
- **Os quatro braseiros mudam de lugar:** os NICHOS de hoje (dois no leste, dois no oeste) saem. O tobogã fica aceso pelo clarão; se o leste ou o norte ficarem escuros demais, é o clarão que sobe.

### 12.3 O que engana
- **No sul, quem erra não cai logo.** Toda saída errada entra numa de duas calhas compridas e lisas, a de cima ou a de baixo, que correm junto da certa até quase o canto e acabam no ar.
  A queda se ouve sempre entre 4,0 e 4,4 s: nem o som nem o tempo dizem **onde** foi o erro.
- **No oeste, nada está partido:** toda saída chega ao lago. A errada só passa longe de um braseiro.

### 12.4 A resposta
**ACIMA ABAIXO ACIMA ACIMA ABAIXO ACIMA ABAIXO** (o sul) **ABAIXO ACIMA ABAIXO ACIMA** (o oeste). O dado passa por A, B, C e D: 49 m, 20 s.

### 12.5 O que se vê de onde (medido)

| de onde | o que se vê | no PC | no celular |
|---|---|---|---|
| **a beira** (s4), de qualquer lugar da borda | a parede do sul inteira, a 28 m; o melhor lugar é do meio para o oeste (x -6,5) | calha 4 px, saídas 7,6 px, passo 9,8 px | 2,9 · 5,4 · 7,0 px |
| **a varanda 5→6** | só F1, F2 e F3, a 20 m, da ponta norte; o resto fica embaixo do peitoril | | saídas 7,3 px, passo 9,1 px |
| **o parapeito** (s12) | do sul, nada depois da primeira bifurcação (544 lugares, até pulando), nem o dado caindo; do oeste, tudo, e os quatro braseiros | calha 4,7 px, saídas 12 px | 3,3 · 8,6 px |

«Saídas»: quanto as duas pontas de uma bifurcação se separam na tela; «passo»: de uma bifurcação à outra. **O celular, da beira, está no limite:** a calha não pode ser mais fina nem mais escura.

### 12.6 Como se volta para olhar
Pelas salas já abertas: até a varanda ~160 m, ~45 s; até a beira ~190 m, ~55 s. Nada pode se desfazer no caminho: **o que ele escreveu na s12 fica escrito** quando ele sai.

### 12.7 A sorte
Ao acaso, 1 em 2.048. Quem lê o oeste e adivinha o sul: 128 combinações, ~65 tentativas de ~53 s, ~57 min, contra ~10 min de pensar e voltar (5,7 vezes).

### 12.8 O que a arte não pode mudar
1. **As posições** do bloco CALHAS (30 cm para fora do plano da rocha) e a largura de 60 cm. No sul, nada delas sai mais de 50 cm da parede: mais que isso aparece do parapeito.
2. **A calha se lê a 30 m, no escuro, com tudo apagado:** borda clara e contínua, mais clara que os sulcos da rosca; nenhum sulco da rocha imita uma calha nessas duas paredes. A névoa da s4 já come metade do contraste a 29 m.
3. **As pontas partidas se leem partidas:** 50 cm de pedra lisa ou mais em volta de cada uma; nada embaixo que pareça a continuação.
4. **Nenhuma marca** diz qual é a certa: nem desgaste, nem cor, nem brilho, nem eco escorregando por elas.
5. **A boca do tobogã (s13) fica fechada**, com a pedra rente à face de dentro da galeria, até a s12 se resolver: de pé dentro dela se veria o sul. O peitoril da janela não se sobe, e ninguém chega a menos de 85 cm da face da rocha.
6. **Os títulos ficam onde estão** (as calhas já desviam deles, das bocas e do tobogã). A galeria do parapeito precisa de teto mais alto na ponta oeste, para o púlpito (16,6 no resto; 19,2 ali: feito na sala, `SALA.galeria`; o `abismolab.ts`, que é só de teste, ficou com 16,6).
7. Os braseiros continuam quatro (o shader do abismo tem quatro) e se veem apagados, os quatro, da beira.

### 12.9 A SALA (s12 «Parapeito»; na tela, «Lugar na Janela») · faixa 3 · folha p43 · `tools/verify_c5_parapeito.mjs`

> 23/12. Forma simples. A sala: `src/scene/rooms/c5parapeito.ts` (o bloco SALA é o que vale; a galeria vai nas coordenadas do abismo). A regra e a descida no tempo: `src/scene/parapeitoRegra.js`,
> a mesma na sala, no abismo (que desenha as calhas destes pontos) e no verificador, que a confere contra o bloco CALHAS.

**O que se vê.** Uma sala e, atrás de um arco com barras, a galeria: a janela larga, a boca do tobogã fechada por uma pedra, e uma escada que sobe a um púlpito.
- **A calha pequena,** na parede da sala: duas bifurcações, dois caminhos partidos, um braseiro no fim; ao lado do começo dela, uma lousa de **duas** casas. No arco: «ACENDER UM BRASEIRO ENTÃO ABRIR CONFIRMADO».
- **A lousa de onze casas,** na parede do sul, sem nada em volta.
- **O púlpito:** a fresta, tapada por uma portinhola enquanto falta palavra. Por ela não se olha.
- **Na galeria,** na boca do tobogã: «ACENDER QUATRO BRASEIRO ENTÃO ABRIR CONFIRMADO». No pé do púlpito, pequeno: «ACENDER UM BRASEIRO ENTÃO ABRIR CONFIRMADO».

### 12.10 As regras (todas se veem na calha pequena)
1. O dado desce sozinho. Em cada bifurcação **a que chega**, gasta a palavra seguinte: ACIMA, a saída de cima; ABAIXO, a de baixo. A bifurcação por onde não passa não gasta palavra.
2. Numa ponta partida, cai. Com o **Fogo** virado para fora, acende todo braseiro por onde passa; com outra face, nenhum.
3. **O julgamento:** quando o dado para lá embaixo, sempre aos 21,5 s. Quatro acesos: a boca se abre. Um só: abre-se o vão pequeno, e o fogo se apaga. Qualquer outra coisa: a Casa recusa e a lousa volta vazia.
4. O que ele escreveu **fica escrito** quando ele sai da sala. Quem sai com o dado na calha perde o que escreveu, como no erro (senão seria um jeito de tentar de graça).

### 12.11 A ideia, e as hipóteses que caem
1. «A resposta está nesta sala.» Quatro das onze palavras estão. As outras sete são da parede **debaixo da janela**, a única que dali não se vê.
2. «Aquilo que vi da beira era paisagem.» Era a pergunta, vista de frente, oito salas antes.
3. «Vou escutar onde ele cai.» A queda se ouve sempre à mesma hora, e o dado, apagado, passa na água sempre pelo mesmo caminho.

### 12.12 A solução
A calha pequena: **ACIMA ABAIXO**. A lousa: **ACIMA ABAIXO ACIMA ACIMA ABAIXO ACIMA ABAIXO · ABAIXO ACIMA ABAIXO ACIMA** (o ponto separa o sul do oeste; na sala nada o marca).
**O segredo (p43):** a mesma descida com a **oitava** palavra trocada para ACIMA. O dado passa por cima do B, do C e do D e só acende o A. Dá antes ou depois de resolver a sala; depois, os quatro voltam a arder.

### 12.13 Os erros prováveis, e o que cada um mostra
| o erro | o que acontece |
|---|---|
| tudo ACIMA, para ver no que dá | a água, longe, e nada nos braseiros: ele caiu antes de chegar à parede que se vê |
| só o oeste, a partir da primeira casa | o mesmo: a primeira palavra já se gastou onde não se vê |
| o sul certo, o oeste errado | o dado aparece, acende alguns e passa por cima dos outros: vê-se em qual bifurcação foi |
| outra face para fora | ele passa pelos braseiros e nenhum pega |
| a oitava trocada | um braseiro só: não é o que a boca pede, mas é o que o vão pequeno pede |

### 12.14 A sorte (medida)
1 em **2.048** (a porta), 1 em **1.024** (o segredo). Uma tentativa custa **48 s**: 13 de escrever, 5 até o púlpito, 23 de soltar e ver, 3 da recusa, 4 de volta. Quem lê o oeste e adivinha o sul: 128 filas, ~65 tentativas, **51 min**
contra ~10 de pensar, voltar à beira e copiar: **5,1 vezes, no limite da régua (5)**. O julgamento aos 21,5 s é parte da conta: recusar logo depois da queda baixaria isso para 3,5. Nota: I 3 · O 2 · M 1 · Inf 3 · F 3 = **12, faixa 3**.

### 12.15 As palavras
Só já ensinadas: ACENDER, UM, QUATRO, BRASEIRO, ABRIR, CONFIRMADO, ENTÃO (a face 5), ACIMA e ABAIXO (s5). ALGUÉM, o título, não está em frase nenhuma.

### 12.16 O que a arte não pode mudar (além de 12.8)
1. **Nada na lousa separa sete de quatro,** nem conta as casas; nada liga a lousa à beira.
2. **A calha pequena se vê inteira** do chão da sala e do patamar, com as pontas partidas à vista.
3. **O limite de 85 cm** até a face da rocha, em toda a galeria, e a altura do teto (16,6; 19,2 no lado do púlpito, nas coordenadas do abismo).
4. **O caminho do dado caído** na água (`BOIA`, na regra) e a hora dele: iguais para todo erro do sul.
5. As frases do arco, da boca e do vão se leem de onde se está; a do vão, só da galeria.

### 12.17 O lugar e o orçamento (mundo: x = 65,5 + x, y = 122 + z)
A caixa da planta: 17 × 12 m, 8 de alto, chão a -117. Entra-se pelo leste, num patamar a +1, vindo da s11; sai-se pelo norte, pela boca do tobogã. A galeria cabe nos 4 m de rocha entre a sala e o abismo. **Feitos:** o dado que desce, a
folha p43. **Falta:** a s13 (a boca se abre, mas por ela ainda não se passa; da beira, a boca segue desenhada fechada); a arte (`cenografo`); a queda longe, a calha e a portinhola (`sonoplasta`); a revisão da p43 e dos rótulos (`narrador`).

<!-- CALHAS:s12 -->
```json
{
  "_":"pontos = [x, y, altura] da planta, na BORDA da calha; abismo.ts: daPlanta(x, y, altura)",
  "larg":0.6,"saliente":0.3,"nicho":[1.3,1.05],
  "comeco":"L","ordem":["A","B","C","D"],
  "resposta":["acima","abaixo","acima","acima","abaixo","acima","abaixo","abaixo","acima","abaixo","acima"],
  "janela":{"x":[1.05,9.35],"zMin":0.85,"parede":0.5},
  "custo":{"escrever":1,"lancar":14,"recusa":8,"pensar":10},
  "pontos": [
    {"id":"L","p":[51.65,105.7,-111.05],"sul":true},
    {"id":"F1","p":[50.8,105.7,-111.15],"sul":true,"fork":true},
    {"id":"F2","p":[49.4,105.7,-111.25],"sul":true,"fork":true},
    {"id":"F3","p":[48,105.7,-112.4],"sul":true,"fork":true},
    {"id":"F4","p":[46.6,105.7,-112.5],"sul":true,"fork":true},
    {"id":"F5","p":[45.2,105.7,-112.6],"sul":true,"fork":true},
    {"id":"F6","p":[43.82,105.7,-113.75],"sul":true,"fork":true},
    {"id":"F7","p":[42.56,105.41,-113.85],"sul":true,"fork":true},
    {"id":"b1","p":[49.4,105.7,-112.7],"sul":true},
    {"id":"b2","p":[48,105.7,-113.7],"sul":true},
    {"id":"b3","p":[46.6,105.7,-113.85],"sul":true},
    {"id":"b4","p":[45.2,105.7,-114.1],"sul":true},
    {"id":"Q1","p":[42.95,105.55,-115.2],"sul":true,"quebrada":true},
    {"id":"a1","p":[44.85,105.7,-111.58],"sul":true},
    {"id":"a2","p":[43.31,105.64,-112.7],"sul":true},
    {"id":"Q2","p":[41.76,104.95,-112.8],"sul":true,"quebrada":true},
    {"id":"Q3","p":[41.69,104.89,-113.92],"sul":true,"quebrada":true},
    {"id":"e1","p":[41.69,104.89,-115.1]},
    {"id":"A","p":[40.36,102.67,-115.35],"braseiro":true},
    {"id":"G1","p":[40.3,101.3,-115.48],"fork":true},
    {"id":"B","p":[40.3,99.1,-117],"braseiro":true},
    {"id":"G2","p":[40.3,97.6,-117.12],"fork":true},
    {"id":"c1","p":[40.3,95.9,-115.8]},
    {"id":"c2","p":[40.3,94.2,-117.3]},
    {"id":"G3","p":[40.3,91.8,-117.45],"fork":true},
    {"id":"C","p":[40.3,88,-119.02],"braseiro":true},
    {"id":"c3","p":[40.3,86.2,-117.7]},
    {"id":"c4","p":[40.3,84.8,-119.2]},
    {"id":"c5","p":[40.3,86,-120.15]},
    {"id":"c6","p":[40.3,91,-120.4]},
    {"id":"G4","p":[40.3,93,-120.8],"fork":true},
    {"id":"D","p":[40.3,95.1,-121.4],"braseiro":true},
    {"id":"c7","p":[40.3,94.1,-122.5]},
    {"id":"c8","p":[40.3,92.1,-123.3]},
    {"id":"d1","p":[40.3,95.9,-118.5]},
    {"id":"d2","p":[40.3,93.2,-119.65]},
    {"id":"FIM","p":[41.5,91,-124.6],"solto":true}
  ],
  "calhas": [
    ["L","F1"], ["F1","F2","acima"], ["F1","b1","abaixo"], ["F2","a1","acima"], ["F2","F3","abaixo"], ["F3","F4","acima"], 
    ["F3","b3","abaixo"], ["F4","F5","acima"], ["F4","b4","abaixo"], ["F5","a2","acima"], ["F5","F6","abaixo"], ["F6","F7","acima"], 
    ["F6","Q1","abaixo"], ["F7","Q3","acima"], ["F7","e1","abaixo"], ["e1","A"], ["b1","b2"], ["b2","b3"], 
    ["b3","b4"], ["b4","Q1"], ["a1","a2"], ["a2","Q2"], ["A","G1"], ["G1","c1","acima"], 
    ["G1","B","abaixo"], ["B","G2"], ["G2","c2","acima"], ["G2","d1","abaixo"], ["c1","c2"], ["c2","G3"], 
    ["G3","c3","acima"], ["G3","C","abaixo"], ["c3","c4"], ["C","c4"], ["c4","c5"], ["c5","c6"], 
    ["d1","d2"], ["d2","c6"], ["c6","G4"], ["G4","D","acima"], ["G4","c8","abaixo"], ["D","c7"], 
    ["c7","c8"], ["c8","FIM"]
  ]
}
```

## 13. s13 · «O Abismo» (na tela, «Frio na Barriga») · cena jogável · a gema 2 · `tools/verify_c5_abismo.mjs`

### 13.1 A cena
Entra-se pela boca do tobogã. O **fundo da calha leva** quem pisa nele (a partir de 3,4 m da boca); a **beirada** de pedra, do lado da parede, anda-se nos dois sentidos. 66 m, 23 s sem tocar em nada (18 s para a frente, 36 s freando).
O jogador vai sentado (o olho baixa 50 cm), a vista acompanha a calha e o resto do olhar é dele. A regra é `src/scene/escorregaRegra.js`; o motor ganhou `Room.leva` (`types.ts`, `engine/movement.ts`): a sala diz onde o jogador está, quadro a quadro.
- **Não enjoa:** a vista gira no máximo 62° por segundo, a calha freia nas curvas, sem tremor nem giro de lado. Com «reduzir movimento»: 2,4 m/s sempre, 34° por segundo, sem se deitar.
- **Não trava:** a velocidade nunca é zero; 300 mãos ao acaso, a 20, 60 e 144 quadros por segundo, chegam ao lago. **Não se cai:** fora da calha, da beirada e da margem não há chão que se pise, e a beira segura quem anda.
- **Teclado, toque e controle** entram pelo mesmo lugar do andar: para a frente apressa, para trás freia, para os lados se deita; para trás e para a direita, 0,55 s, sobe-se na beirada.
- **A volta:** pela beirada, do lago à boca, a pé. Pelo fundo da calha, de baixo, não se sobe. Na beirada, só escorrega quem se vira para dentro.
- **Salvo no meio:** a posição salva é a da calha; ao carregar, ele continua a descer dali. O Escrivão, se já tinha partido, não volta.
- **De outra sala nada disto se vê:** as palavras, a tranca, o nicho e a passagem aberta das duas bocas só existem com o jogador aqui dentro. A pista da s12 fica como estava.

### 13.2 O Escrivão (4ª vez) e o Contador
Uma vez no jogo (marco `abismo5`), só depois da nota. Ele está de pé na primeira curva, de costas; vira o capuz para o jogador uma vez, senta-se e vai, sempre à frente; some atrás da queda d'água. Quem escorrega antes de ele se sentar, apressa-o: ele nunca é alcançado (o mais perto, medido: 2,9 m). Na parede ao lado, o Contador: a cabeça de três pontos é
cortada e vira ZERO, e, quando ele passa, o corpo se deita num risco comprido que o segue e se desfaz. Sem texto nenhum (`textos.md` §3).

### 13.3 A gema 2, o desvio
**A ideia:** ler só acontece em movimento. Três palavras estão pintadas no fundo da calha, esticadas no comprido: da beirada são riscos, do olho de quem escorrega fecham-se. **DADO, ACIMA, ABAIXO**: quem passou por aqui foi o dado, e a tranca do desvio, com
duas linhas de duas casas sem rótulo, pede quantas vezes ele foi para cada lado na descida que o jogador escreveu na s12: 6 e 5. E seis, para os Contáveis, é **UM ZERO**.
**As hipóteses que caem:** que os riscos são desgaste; que se lê parado; que a resposta está nesta sala; que seis cabe num algarismo.
**A sorte:** 36² = 1.296 pares; 1 em 1.296. Testar um por um: 15 s cada, 2,7 h em média, contra uns 10 min de pensar. **O ponto fraco:** quem já entendeu que são as palavras e que somam onze, e não quer contar, tem 12 pares a testar.
**Uma mudança na s12:** com a sala resolvida, a lousa volta à descida certa depois do segredo da p43 (senão a conta daria 7 e 4).

### 13.4 O que a arte não pode mudar
- A linha da calha, a largura do fundo e da beirada (1,04 a 1,62 m do meio, do lado da parede), e a beirada livre de coisas.
- As três palavras: o lugar (12,0; 34,0; 50,6 m da boca), o comprimento e a cor firme (a luz da mão não a estoura). Devem ler-se do fundo e não chamar da beirada.
- A tranca: quatro casas em duas linhas, sem rótulo; o punho ao lado, debaixo do nicho.
- As duas bocas (s13 e s14): de fora, o fundo escuro de sempre (`tampas`); de dentro, passagem.
- A passagem s12→s13 não tem corredor: a s12 pede ao motor só o caminho (`dressCorridor`, `bare`), senão a moldura de tijolo cobre a porta de pedra da boca.

## 14. s14 · «Cinza Fria» (na tela, «Terra Firme») · o fogo que já passou · faixa 4 · o achado de FOGO · folha p44 · `tools/verify_c5_cinzafria.mjs`

### 14.1 O que se vê
Seis fogueiras de pedra, frias, com o nome em cada face. Vigas de ferro ligam as fogueiras duas a duas: de um lado, a corda (ou o toco queimado dela); do outro, a corrente da pedra que ela segurava, com o nome de quem a segurava. Cinza inteira, achas pretas, lenha crua, pedras caídas.
A verga: **FOGO IGUAL ANTES ENTÃO ABRIR CONFIRMADO**. Na parede do sul, uma frase a escrever: «ACENDER _ ENTÃO _ ENTÃO _ / ENTÃO _ ENTÃO _ ENTÃO _».

### 14.2 As regras (`src/scene/cinzaRegra.js`; todas se veem acontecer)
1. A frase acende uma fogueira por **tempo** (2,2 s), na ordem escrita. As casas vazias do fim não contam; vazia no meio, repetida ou tapada, a frase morre ali.
2. A fogueira arde um tempo por **acha**: duas ou três, contadas nos cavaletes de ferro, que ficam mesmo depois do fogo.
3. Meio tempo depois de pegar, a corda de cima se parte e a pedra cai: na lenha crua, **tapa**; no fogo, **apaga** (achas pretas); na cinza, pousa. Duas se empilham.
4. A frase arde com o dado de **Fogo** na tigela. A luz vai do anel SENTENÇA ao anel FOGO por um rastro de ENTÃO; como o dado é um só, quem segura o rastro é o **eco**. Sem rastro, a frase arde e se apaga: nada acontece e nada se julga.
5. Antes de o fogo correr, a Casa desfaz tudo: as pedras sobem, a lenha volta. No fim, compara as marcas.

### 14.3 A ideia, e as hipóteses que caem
Não se pergunta o que fazer: pergunta-se **o que foi feito**. O estado do começo não é o problema, é a resposta, escrita em cinza. Caem: que todas arderam; que a cinza é cenário; que se acende fogueira com o dado (a mão só acende a frase); que uma pedra em cima quer dizer o mesmo em toda parte.

### 14.4 A solução
**TRÊS · ZERO · QUATRO · UM · CINCO.** DOIS nunca ardeu. A pedra de UM pousou em cinza: UM vem três ou mais lugares depois de TRÊS. A de CINCO apagou UM: vem logo depois. Com cinco lugares, isso fixa TRÊS 1º, UM 4º, CINCO 5º. A pilha em DOIS diz ZERO antes de QUATRO.

### 14.5 Os erros prováveis, e o que cada um mostra
O fogo errado acontece inteiro diante do jogador, e é aí que a regra se aprende: vê-se quanto dura cada fogueira, que a corda se parte logo, e o que a pedra faz em cada chão. Depois a Casa recusa, sem dizer o que ficou diferente, e tudo volta (as marcas de antes, o giz e o rastro apagados).
Ler a pilha de cima para baixo dá TRÊS QUATRO ZERO UM CINCO: recusa. A ordem dos números morre na segunda ou na terceira palavra.

### 14.6 A sorte (medida)
1.956 ordens sem repetir nome, **1** abre: 1 em 1.956. Testar uma por uma: 64 s cada, 17 h em média, contra uns 13 min de pensar. **Quem testa e compara** fogueira por fogueira, mudando uma coisa por vez: 183 tentativas em média (3,3 h); os 5% com mais sorte, 20 (21 min).
Cada pista é necessária: sem a cinza sobram 16 ordens; sem as pedras, 2; sem distinguir a cinza das achas pretas, 10; sem a ordem da pilha, 2. **O ponto fraco:** os cavaletes só são necessários para quem supõe dois tempos (3 ordens); quem supõe três em todas acha a certa sem os contar.
**Nota:** I 3 · O 3 · M 2 · Inf 2 · F 3 = 13, faixa 4.

### 14.7 A folha p44
O vão baixo da parede do sul: **ACENDER TODOS BRASEIRO ENTÃO ABRIR CONFIRMADO**. Só duas ordens acendem as seis (TRÊS UM CINCO DOIS, e ZERO e QUATRO em qualquer ordem): 1 em 978. Dá antes ou depois da porta; não há recusa, e a cinza de antes volta.

### 14.8 O achado de FOGO
No patamar da entrada, de frente para quem chega: uma pedra com a palavra e uma tigela em cima. De perto, a palavra acende **primeiro**; um segundo depois, o fogo pega. É a sala inteira em miniatura: a frase vem primeiro e o fogo obedece. O anel junto da pira repete a palavra.

### 14.9 O que a arte não pode mudar
- As posições das fogueiras, das vigas e das pedras (nenhuma viga passa por cima de fogueira que não é dela), e o caminho à volta inteira de cada uma.
- As três marcas distintas a 3 m: cinza **clara** e cheia; achas **pretas** com pouca cinza; lenha **castanha**. Nas pedras caídas, qual está por baixo.
- Os cavaletes, um por acha, visíveis nos três estados; o toco queimado e a corda inteira de DOIS; o nome em cada fogueira e em cada pedra (o ZERO com o anel largo).
- As seis casas de giz, a tigela, os dois anéis e o chão polido entre eles.

### 14.10 O lugar e o orçamento (mundo: x = 76 + x, y = 104 + z)
16 × 18 m, chão -129, teto -120. Entra-se pelo oeste, a -128, num patamar; sai-se pelo leste, no chão. Cumpre: o achado de FOGO e a folha p44. A porta acaba numa luz enquanto a s15 («Quase Sem Som») não existe.

## 15. s15 · «Quase Sem Som» (na tela, «Pé Ante Pé») · o que só o chão mostra · faixa 3 · gema 3 (C11) · `tools/verify_c5_quasesemsom.mjs`

### 15.1 O que se vê
O chão é água parada, e a sala se vê inteira nele. Na parede do leste, uma linha de números: «_ ACIMA _ ACIMA _ ACIMA _ ACIMA _ CONFIRMADO», com um nicho em cada ponta. Diante dela, lanternas com número, cada uma a uma altura. A verga: **ACIMA E ABAIXO DIZER VERDADE ENTÃO ABRIR CONFIRMADO**.
No reflexo há coisas que em cima não há: as lanternas estão noutras alturas, a primeira pedra tem outro número, o nicho do sul tem uma pedra (em cima está vazio), quatro ecos parados e cinco estrelas.

### 15.2 As regras (`src/scene/espelhoRegra.js`; todas se veem acontecer)
1. A **Troca** muda duas casas de lugar nos dois mundos ao mesmo tempo.
2. Uma pedra não troca com um lugar vazio (a regra aprovada da Troca), e isso vale **em cada mundo**. O nicho do norte (x) só tem pedra em cima: trocar com ele muda só em cima. O do sul (y) só tem pedra no reflexo: muda só no reflexo.
3. O julgamento é na porta do norte, «Tentar abrir»: a linha de cima tem de dizer a verdade sobre as lanternas de cima, e a do reflexo sobre as do reflexo.

### 15.3 A ideia, e as hipóteses que caem
Cai «o que se vê é o que há»: o reflexo não copia a sala, é outro lugar, e a porta quer os dois. Cai também que o nicho vazio não serve. E a leitura: a pedra ACIMA, virada no chão, é ABAIXO, risco por risco; a linha do reflexo continua verdadeira lida do jeito dela.

### 15.4 A solução
Em cima, do alto para baixo, **4 1 5 2 0**; no reflexo, **0 5 3 1 4**. Primeiro a de cima, com o nicho x; depois a do reflexo, só pelo nicho y. Mínimo: 7 trocas.

### 15.5 Os erros prováveis, e o que cada um mostra
Só a parede arrumada: recusa. Quem depois arruma o reflexo trocando casa com casa desarruma a parede, e vê: é daí que se descobre para que servem os nichos. Entre os dois nichos o dado quica. A recusa devolve os dois mundos ao começo.

### 15.6 A sorte (medida)
518.400 arranjos, **1** abre. Quem acerta em cima e chuta o reflexo: 1 em 720, 2,5 h em média, 10 vezes os 15 min de pensar. Sem o nicho x ou sem o y, a resposta não se alcança. **O ponto fraco:** quem já viu as duas linhas e só hesita no sentido em que se lê a do reflexo tem duas respostas a testar.
**Nota:** I 3 · O 2 · M 2 · Inf 2 · F 3 = 12, faixa 3.

### 15.7 A gema 3: a constelação C11
No chão, nove anéis (3 × 3). Do anel do meio, cada estrela do reflexo cai dentro de um anel: quatro pontas e uma sozinha no centro. São os cinco pontos de VER. Com o Deslizar, o rastro liga as quatro pontas em losango (1-3-7-5-1, em qualquer sentido, de qualquer ponta). O nicho do sul, sob ESCREVER ENTÃO ABRIR CONFIRMADO, abre-se sozinho. Não há recusa.

### 15.8 O custo do espelho
Não usa a `Sonda` nem uma segunda imagem: o reflexo é a mesma malha virada, sob um chão meio transparente. Funciona igual no PC e no celular, porque a sala depende dele. O preço são os triângulos da sala desenhados duas vezes; **o desempenho não foi medido**.

### 15.9 O que a arte não pode mudar
- O chão transparente o bastante para se ler um número do reflexo, a ordem de desenho (`renderOrder`) e a cópia por malha. Peça nova que se mexe tem de ser copiada também.
- As posições da linha, dos nichos, das lanternas (0,9 m ou mais entre alturas) e dos nove anéis; as estrelas a 4 m por baixo do chão, a do meio diferente.
- As diferenças entre os mundos são **só** as da ficha: qualquer outra vira pista falsa. Ondas no chão, só se não tremerem as palavras.
- Os quatro ecos do reflexo ficam parados e não se tocam.

### 15.10 O lugar e o orçamento (mundo: x = 95,2 + x, y = 104 + z)
14,4 × 22 m, chão -130, teto -120. Entra-se pelo oeste, a -129; sai-se pelo norte. Cumpre: a gema 3 e a C11.

## 16. s16 · «Cinco Linhas» (na tela, «Nó na Garganta») · o dado é a palavra · faixa 4 · o altar do Atravessar · `tools/verify_c5_cincolinhas.mjs`

### 16.1 O que se vê
Um salão, com o altar no alto, atrás de um parapeito. No chão, **oito placas lisas** em fila, ligadas por um sulco até a porta; o sulco começa numa alavanca, no meio do salão. Na porta, cinco linhas: cinco copos de chama e, ao lado, IGUAL e um número: **1 3 3 2 2**. A verga: **TODOS DIZER VERDADE ENTÃO ABRIR CONFIRMADO**.

### 16.2 As regras (`src/scene/cincoRegra.js`; todas se veem acontecer)
1. O dado pousado numa placa deixa nela a palavra da face que ficou para cima. Outra face por cima a substitui.
2. A alavanca solta a luz, que lê as placas na ordem. Uma barra acesa na porta mostra a linha da vez (começa na primeira).
3. **ACENDER**: mais uma chama na linha (depois da quinta, volta a nenhuma). **IGUAL**: a linha fica com tantas chamas quantas a de cima. **EM VEZ DE**: troca as chamas com a de cima. **ENTÃO**: passa à linha seguinte. **DE NOVO**: tudo o que veio antes, desde a primeira placa, acontece outra vez, a partir de onde a luz está.
4. Placa lisa, ou uma sexta linha: a luz morre.
5. O julgamento é o fim da leitura. Errado: a Casa recusa, as placas ficam lisas e as chamas se apagam.

### 16.3 A ideia, e as hipóteses que caem
As faces deixam de ser ferramentas e viram **palavras de uma frase**. Nas outras salas o dado faz; aqui ele diz, e quem faz é a porta. Cai que há uma placa para cada coisa: chama por chama são 15 palavras, e há oito placas. Cai que DE NOVO repete só a palavra de antes. E um segundo DE NOVO repete também o primeiro.

### 16.4 A solução
**ACENDER · ENTÃO · ACENDER · ACENDER · DE NOVO · DE NOVO · EM VEZ DE · IGUAL.** São 21 passos. Depois do segundo DE NOVO a porta diz 1 3 3 3 2; EM VEZ DE faz 1 3 3 2 3; IGUAL faz 1 3 3 2 2.

### 16.5 Os erros prováveis, e o que cada um mostra
A frase errada se lê inteira, placa a placa, com a porta obedecendo: é aí que se aprende cada palavra. Só no fim a Casa recusa, sem dizer onde. IGUAL antes de EM VEZ DE, a troca mais provável das duas últimas, recusa.

### 16.6 A sorte (medida)
390.625 frases, **1** abre. Tirando qualquer uma das cinco faces, nenhuma abre. A tentativa custa 58 s (estimativa), e pensar, uns 35 min (estimativa).
- Quem já sabe as oito palavras e não a ordem: 3.360 ordens, 27 h em média.
- Quem já entendeu a dobra (um ENTÃO e dois DE NOVO) e testa o resto: 40.824 frases, 14 dias.
- Quem muda uma ou duas placas e fica com a melhor: 10.442 corridas, 7 dias em média; os 5% com mais sorte, 13 h.
**Nota:** I 3 · O 3 · M 3 · Inf 2 · F 3 = 14, faixa 4, a mais alta do capítulo.

### 16.7 O altar, o fecho e o elevador
A laje desce e uma escada atrás dela sobe ao altar. O ritual é o de sempre (`c2altareco.ts`): a linha 5, SENTENÇA ENTÃO FOGO BOATO, sob as quatro já lidas; o ATRAVESSAR; a **face 6** (marco `atravessar`). A porta do oeste se abre; ao sair vem o cartão «CINCO · A Ordem» (marco `cap5`). O elevador de pedra sobe 24 m com quem pisa nele, sai no corredor entre a s3 e a beira, por uma parede que só se abre com a face 6, e ali a tela «continua» aparece uma vez (marco `fim5`). Dali o jogo segue.

### 16.8 O que a arte não pode mudar
- As oito placas (posição, 0,92 m, lisas e iguais), a alavanca, o sulco e a ordem de leitura; a palavra na placa legível de pé, do lado do sul.
- As cinco linhas inteiras à vista de onde se puxa a alavanca; a chama acesa distinta do copo vazio; a barra da linha da vez.
- O tempo da luz (0,5 s por placa) e a porta que desce inteira.
- O poço, os dois vãos dele, a laje que sobe e o vão do corredor em cima, no corredor da s3 (`c5frionospes.ts`): até a face 6, uma laje o fecha.
- A alavanca no meio, diante da porta: quem a puxa tem a frase e as cinco linhas à frente.
- Nada que lembre o Juiz, LANÇAR, ou a Casa como dado.

### 16.9 O lugar e o orçamento (mundo: x = 94,2 + x, y = 78 + z; o 0 da sala é -128)
16,4 × 22 m, chão -132, teto -117. Entra-se pelo sul, a -130; sai-se pelo oeste, a -128. Cumpre: o altar, a linha 5, a face 6, o cartão e o elevador.

### 16.10 O jogo salvo e recarregado (s15, s16, o elevador e o corredor da beira) · `tools/verify_c5_salvo.mjs`
O teste planta um jogo salvo, carrega, joga, salva pelo jogo, recarrega e compara. Casos: a s15 no meio (com a gema 3 já pega) e resolvida; a s16 no meio, resolvida antes do altar, no meio do ritual e já com a face 6; o elevador embaixo, no meio, quase no alto e no alto; a soleira de cima; o corredor da beira.
- **O que quebrava:** salvo no meio da viagem do elevador, o jogo voltava com a laje embaixo, sem chão nos pés do jogador, e a Casa o punha no começo da sala. Agora a laje nasce na altura salva e segue para cima (`c5cincolinhas.ts`, `acordou`).
- **Como as outras salas:** no meio de um puzzle a sala volta ao começo, com o jogador onde estava; a gema, a face e a porta aberta ficam; o ritual do altar, interrompido, recomeça da pedra rachada.

## 17. A gema 4 · o segredo de volta em «O Fogo que Corre» (cap. 1, s20) · faixa 4 · `tools/verify_c5_gema4.mjs` (e `verify_c5_gema4_jogo.mjs`, no navegador)

### 17.1 O que se vê
Nada, sem a face 5 (e sem `?cap5=1`): a sala é a do capítulo 1. Com ela, e com a sala já resolvida, a Casa reabasteceu os nove braseiros, e o título a giz que sempre esteve no alto da entrada, por dentro, SEGUIR (o mesmo glifo de ENTÃO), aparece no meio de uma frase inteira: «ACENDER UM **ENTÃO** ACENDER TODOS TEMPO CONFIRMADO». Ao lado da entrada, um nicho fechado. A porta fica aberta o tempo todo.
**O motivo para voltar já existe hoje:** SEGUIR naquela parede, nos autos e no mapa do caderno, e o pensamento da face 5 («Esse eu já tinha visto.»). Nenhum aviso novo.

### 17.2 As regras (`src/scene/calhasRegra.js`; todas se veem acontecer)
1. As doze canaletas servem de calha ao dado de ENTÃO. **O empurrão o leva para baixo ou para cima**, só entre plataformas ligadas por uma canaleta. O dado para diante do braseiro.
2. A luz do rastro anda na mesma velocidade e acende cada braseiro a que chega; num que já arde ela para, como em toda sala do Deslizar.
3. O resto é o da sala: o fogo corre pelas canaletas só para baixo (1, 2 ou 3 s), cada braseiro queima 6,5 s (o do centro, 5,75 s) e uma vez só.
4. Os nove ardendo no mesmo instante, com **um só** aceso pela mão: o nicho se abre. Se tudo se apaga antes disso, escuro: os braseiros se reabastecem e o rastro some. A porta não se fecha.

**Detalhe meu, a confirmar:** a regra 3.1.2 de `REGRAS_FACES.md` fala do dado que desce a calha; aqui ele também sobe, porque quem o move é o empurrão, e não o peso. A §3 de lá, nos segredos de volta, já previa «as canaletas como calhas».

### 17.3 A ideia, e as hipóteses que caem
**Nesta sala o fogo só desce. Era a lei dela, dita pelo desenho e aprendida jogando.** O rastro do dado não é fogo: leva a luz canaleta acima.
- «Acendo o mais alto e deixo correr»: nenhuma canaleta chega ao 3, ao 5 nem ao 6 (os três mais altos que ninguém alimenta). Quem começa num deles nunca acende os outros dois.
- «Começo pelo centro», a resposta do capítulo 1: o centro é o que menos dura.
- «O rastro refaz o caminho do fogo»: descer não acrescenta nada. O rastro só serve para subir.

### 17.4 A solução
As casas contam-se de 0 a 8, do fundo para a frente e da esquerda para a direita, para quem entra. Com ENTÃO: pousar o dado no 7 (o do meio da frente) e empurrá-lo **7→6→7→3→7→8→5**. Com DE NOVO na mão, recolher: o eco segura o rastro. Fogo no **7**. Tudo está aceso aos 6,0 s, e o primeiro só se apaga aos 6,5 s.
A mesma ideia fecha com outras ordens: há cinco rastros de sete paradas, todos com o fogo no 7 e as mesmas três subidas (7→3, 7→6, 8→5).

### 17.5 Os erros prováveis, e o que cada um mostra
- **Fogo num dos altos (6, 3 ou 5):** os outros dois altos ficam apagados, ou pegam quando o primeiro já morreu.
- **O rastro ao contrário, do 5 para o 8:** a luz entra pelo meio dele e o 5 não pega: o rastro tem sentido.
- **Subir ao 6 pelo centro (4→6):** pega tudo, mas o 7 se apaga 0,42 s antes.
- **Dois acesos com a mão:** a frase diz UM; o nicho não se mexe.

### 17.6 A sorte (medida)
| Estratégia | Custo |
|---|---|
| ao acaso, no tamanho de rastro mais feliz (9 paradas) | 1 em 2.380 (com 7 paradas, 1 em 12.470) |
| as nove ignições sem rastro | nenhuma abre |
| comparar e mudar (fica com o que mais acende junto) | 1.591 tentativas de 65 s, 28,7 h: 86 vezes o tempo de pensar (20 min, estimado); os 5% com mais sorte, 2 h |
Das 887.076 tentativas possíveis (todo rastro de até 9 paradas × as nove ignições), abrem 297, e todas dizem a mesma ideia.
**Ponto fraco:** quem já desenhou o rastro das três subidas e só não sabe onde pôr o fogo tem nove braseiros a testar, uns 10 min. E a folga é de 0,50 s: não depende da mão, mas pede que ninguém mude os tempos da sala.

### 17.7 O que a arte não pode mudar
- As medidas da sala do capítulo 1 (o verificador as compara com `calhasRegra.js`); `PESA` 1,15, que deixa claro o erro de subir pelo centro.
- A frente de cada braseiro livre até 1,1 m do centro dele (a parada do dado), e a vista da entrada para as nove plataformas.
- A frase talhada em volta do título a giz (x de -3 a 2, y 3,25; só o SEGUIR é giz: `textos.md` §18.3) e o nicho (x 3,6, y 1,35), na parede da entrada, por dentro.

### 17.8 O que o motor ganhou
- `Room.calha(a, b)` (`types.ts`, `engine/entao.ts`): paradas em alturas diferentes ligadas por um sulco; o dado, a fita de luz e o pulso seguem o caminho dele. Uma sala sem `calha` fica como era.
- `FireExtra.volta` (`fire.ts`): uma sala de braseiros já resolvida que volta a servir. A recusa refaz só as peças, e a porta fica aberta.
- Quem resolve a sala tendo já a face 5 vê os quatro cantos acesos, como sempre: a Casa só reabastece com o jogador fora dela, ou no jogo que volta.

- **O link de teste:** `?cap5=1&ir=seguir` abre a sala já resolvida, com a face 5 na mão (`engine/ir.ts`).

### 17.9 O orçamento
Cumpre a gema 4 da planta (`gems.ts`, id `seguir`). A C5, a folha p18 e a solução do capítulo 1 não mudaram.
