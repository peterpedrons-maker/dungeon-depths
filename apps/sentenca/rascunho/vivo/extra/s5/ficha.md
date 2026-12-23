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

