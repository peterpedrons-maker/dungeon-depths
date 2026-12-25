p='docs/cap6/puzzles.md';s=open(p).read()
novo='''## 10. s9 · «Vista Cansada» («Dor de Cabeça») · luz e escuro · faixa 4 · `tools/verify_c6_vistacansada.mjs`
A conta da sombra é um arquivo só (`src/scene/sombraRegra.js`), usado pela sala e pelo verificador; `src/scene/sombraLuz.ts` faz a mesma conta na placa de vídeo, para desenhar a sombra e a cal.

### 10.1 O que se vê
Entra-se pelo norte, num patamar 2 m acima do chão. Quatro braseiros acesos e um frio; três folhas lisas de pedra em trilhos (os biombos), que se empurram uma parada de cada vez; duas lâminas com conversas. A porta é no
oeste, e **não tem frase nenhuma**: dos dois lados dela, uma faixa lisa. Andando, a sombra do próprio corpo passa pela faixa, e dentro dela aparecem pedaços de letra, em cal.

A faixa diz, da esquerda para a direita: **ACENDER FOGO ENTÃO NUNCA** | porta | **ABRIR PORTA CONFIRMADO**.

### 10.2 A regra (toda à vista)
1. A cal só se vê onde **nenhum** fogo aceso chega. O que se vê é o que a parede diz: uma palavra vale quando está inteira no escuro.
2. Tapam a luz: os biombos, as lâminas de pé, o patamar e o corpo dele. Uma lâmina riscada deixa a luz passar. Um fogo riscado não arde, e volta quando o dado sai.
3. O braseiro frio acende com o Fogo, e fica aceso até a sala recomeçar.
4. NUNCA são duas metades, NÃO e SEMPRE (a s3): cada metade pode estar à luz ou no escuro por si.
5. A argola julga a parede **como ela está naquela hora**, com ele ali.

### 10.3 As ideias, e as suposições que caem
- **«A luz mostra»** (o capítulo 1). Aqui a luz cala.
- **«Então é apagar tudo».** No escuro, a parede diz NUNCA ABRIR PORTA CONFIRMADO. Ler tudo é ler a proibição.
- **O que se quer é luz em cima de meia palavra:** o NÃO de dentro de NUNCA calado, o SEMPRE no escuro.
- **«Para calar, apago».** Com todo o resto no lugar e o frio apagado, a parede diz ainda NUNCA ABRIR PORTA CONFIRMADO. O que falta é **acender**.

### 10.4 A solução
Paradas dos biombos, a contar da ponta do norte (o 1º e o 3º, que correm de norte a sul) ou da ponta do oeste (o 2º).
1. O biombo **perto da porta** (1º) vai para a **3ª** parada: tapa a parede da direita e a porta. O **do meio da sala** (2º), para a **1ª**, a ponta do oeste. O **do leste** (3º), para a **1ª**, a ponta do norte.
2. Com o **FOGO (3)**, acenda o braseiro frio, no canto do nordeste.
3. Com o **NÃO (6)**, risque a lâmina **EU VER TODOS MEMÓRIA** (a do norte); recolha com o **DE NOVO (1)**. A luz do frio passa por ela e cai no NÃO de NUNCA.
4. Com o **NÃO (6)**, risque o fogo do braseiro **do norte**, o que está logo atrás dessa lâmina.
5. A parede diz **SEMPRE ABRIR PORTA CONFIRMADO**. **Tente abrir.**

### 10.5 A gema 2: a constelação C12
Na parede do **leste**, outra faixa lisa, também em cal: três linhas brancas, partidas em alguns lugares, em dois grupos. Na parede do sul, uma lousa com duas palavras de nove furos, todos tapados de branco, e por cima **ESCURO DIZER
NOME CONFIRMADO**. **O que não está escrito são os pontos:** onde a linha branca falta, o furo fica sem tampão.
- O **1º grupo** (o do norte) lê-se com o 2º biombo na 2ª parada, o 3º na 1ª, e riscados o braseiro do meio (−2; −6,5) e o do leste (3,5; −4). Os furos: em cima, o da direita; no meio, o da esquerda e o da direita... (ver o bloco `c12` da sala)
- O **2º grupo** lê-se com o 2º biombo na 1ª parada, e riscados o do sul (−1; −3) e o do leste.
- Os dois certos, o nicho ao lado abre-se sozinho. A lousa abre em painel (toque, mouse, direcional).
- **Uma coisa não dá a outra:** com a porta resolvida nenhum dos grupos se vê inteiro, nem no começo. Aberta a porta, o braseiro frio torna a apagar-se: quem resolve a porta antes não perde a gema.

### 10.6 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| risca dois fogos, para escurecer | nunca abre: nenhum arranjo só com fogos serve |
| junta toda a sombra na parede | NUNCA ABRIR PORTA CONFIRMADO: a Casa recusa |
| tudo certo, menos o frio | a mesma frase: falta acender |
| acende o frio cedo, sem pensar | a luz dele tira quase toda a leitura; só a recusa o esfria |

### 10.7 A sorte e a força bruta (medidas)
- **4.080 arranjos × 221 lugares** diante da porta. **Um só** abre, e abre de todos os 221: a execução não falha a ideia.
- Nunca se chega a ABRIR PORTA CONFIRMADO sozinho, nem ao SEMPRE com outra palavra antes: o que pareceria certo e seria recusado não existe.
- **Ao acaso:** 1 em 4.080. **À força:** ~2.040 tentativas, cerca de **24 h**, contra ~25 min de pensar (**58 vezes**; os tempos são estimativas).
- Quem segue sempre o que melhora para no meio (4 de 8 símbolos), e não chega partindo de nenhum dos 80 arranjos dos biombos.
- **Provado necessário:** os três biombos saem do lugar, e nenhum serve noutra parada; as duas riscadas; o frio aceso.
- A lousa: 1 em 262.144; com dois glifos quaisquer do léxico, 1 em ~9.900.

**A régua:** I 3 · O 3 · M 2 · Inf 3 · F 3 = **14**, faixa 4.

### 10.8 Nunca preso
Nos 80 arranjos dos biombos, com as lâminas de pé, vai-se à porta, a cada braseiro, a cada biombo e à lousa. O que não tem volta (o frio aceso) a recusa desfaz.

### 10.9 O que a arte não pode mudar
- O lugar e a largura de tudo o que tapa a luz, dos braseiros e da faixa: a resposta é geometria. Nada novo entre um fogo e a parede do oeste ou do leste acima de 1,45 m.
- **Nenhuma outra luz forte:** o jogador tem de ver de que fogo vem cada sombra, no chão e nas faixas.
- As faixas lisas, sem nada escrito nem desenhado; os biombos lisos (com escrita seriam riscáveis).
- Os trilhos à vista de ponta a ponta. O frio lê-se como braseiro apagado, não como enfeite.

### 10.10 O orçamento
**Feito:** a gema 2 (C12); a frase que só se lê onde o fogo não está; o braseiro que se risca (`rooms/c6fogo.ts`), pronto para outras salas. A planta não lhe dá folha, furo nem pensamento.

## 11. s10 · «Mal Contado» («Cemitério de Elefantes») · a corrente da Casa · faixa 4 · `tools/verify_c6_malcontado.mjs`
A conta é `src/scene/contaRegra.js`; a luz que corre é a do ENTÃO (`entaoRegra.js`), com o corte do §0.

### 11.1 O que se vê
Entra-se pelo leste, numa passarela 1 m acima do chão. Ao norte dela, os dados de pedra, enormes, meio enterrados, e três ecos parados que os olham. Ao sul, o pátio: quatro cochos de pedra em fila, cada um da sua altura, com
pedras dentro. Do oeste para o leste: o 1º (o mais alto), o 4º, o 3º e o 2º. No chão, um peso desce por uma coluna e bate num sino a cada 12 s; dele saem dois rastros de pontos, um para o leste e outro para o oeste, com três placas cada. A luz chega a uma placa, e um braço leva **uma** pedra.
Na face de cada cocho virada para a passarela está quantas pedras ele diz ter. A porta: **QUATRO DIZER VERDADE ENTÃO ABRIR PORTA CONFIRMADO**.

| | 1º (o mais alto) | 2º | 3º | 4º (o mais baixo) |
|---|---|---|---|---|
| tem | 4 | 1 | 3 | 0 |
| diz | 1 | 1 | 2 | 3 |

| o rastro | 1ª placa | 2ª placa | 3ª placa |
|---|---|---|---|
| do **leste** | do 3º para o 4º | do 2º para o campo | do 2º para o 3º |
| do **oeste** | do 4º para o campo | do 1º para o 2º | do 1º para o 3º |

### 11.2 A regra (toda à vista)
1. A corrente é da Casa: não se refaz nem se acrescenta nada. O ENTÃO do jogador aqui treme e não corre (o chão não é polido).
2. Riscado um trecho, a luz não passa dele **naquele rastro**. O outro não sente. Riscado o sino, nada corre.
3. De um cocho vazio o braço não leva nada, e a luz segue do mesmo jeito.
4. O que cai no campo não volta. Quando não sobra pedra nenhuma, a Casa torna a encher.
5. Riscar o que um cocho diz não o faz dizer a verdade: ele cala.

### 11.3 As ideias, e as suposições que caem
- **«Acrescentar resolve».** Falta pedra no 4º cocho, e não há como pôr. Só se escolhe até onde a corrente vai.
- **«Aquela placa eu não posso deixar passar».** A que esvazia o 4º cocho é a primeira do oeste, e o oeste é preciso. Ela não faz mal **enquanto o 4º está vazio**: por isso o oeste vem todo antes.
- **«Um corte bom serve até o fim».** Nenhum par de cortes fixo chega.

### 11.4 A solução
O raciocínio, de trás para a frente: o 4º tem de receber três, e só recebe do 3º, pela 1ª placa do leste. Depois da primeira pedra nele, o oeste já não pode correr. O oeste, portanto, faz primeiro tudo o que tem a fazer.
1. Se a máquina já andou, puxe a argola: a recusa enche os cochos. Risque logo o **sino** com o **NÃO (6)**, e recolha com o **DE NOVO (1)**: tudo para, e há tempo.
2. **O oeste.** Risque o primeiro trecho do **leste**, junto do sino, e passe-o para o eco. Com o dado, risque o trecho do oeste **entre a 2ª e a 3ª placa**. Uma batida: 3 · 2 · 3 · 0.
3. Recolha o dado (o eco fica). Uma batida com o oeste **inteiro**: 1 · 3 · 4 · 0. (A ordem do 2 e do 3 pode trocar.)
4. **O leste.** Risque o primeiro trecho do **oeste** e passe-o para o eco. Com o dado, risque o do leste **entre a 1ª e a 2ª placa**. Duas batidas: 1 · 3 · 2 · 2.
5. Recolha o dado. Uma batida com o leste **inteiro**: **1 · 1 · 2 · 3**. (A inteira pode vir em qualquer das três.)
6. Antes da batida seguinte, risque o sino ou vá direto à argola. **Tente abrir.**

### 11.5 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| deixa correr e espera | os cochos se esvaziam em 7 batidas, e a Casa enche outra vez |
| começa pelo leste, porque é o que enche o 4º | a próxima batida do oeste joga fora o que ele pôs |
| protege o 4º cortando sempre a 1ª placa do oeste | o 1º cocho nunca se esvazia |
| escolhe sempre o que mais aproxima os números | para em 2 · 1 · 2 · 1 |
| risca o que o cocho diz | ele cala, e a porta quer quatro que falem |

### 11.6 A sorte e a força bruta (medidas)
- 46 jeitos de pôr até dois cortes fazem 16 coisas diferentes; a máquina pode chegar a **310 contas**. Só **9** ainda têm saída.
- A resposta tem **5 batidas, sempre as mesmas**; só muda a ordem em que não se tocam (6 ordens).
- **Ao acaso:** uma rodada inteira acerta 1 vez em 102.900. **À força,** já sabendo o que cada placa faz e anotando: ~1.770 provas, cerca de **44 h**, contra ~25 min de pensar (**107 vezes**; os tempos são estimativas).
- **As meias-ideias não chegam** (cada uma provada): sem cortar; um corte só; nunca deixar um braço mexer num cocho vazio; nunca deixar cair pedra no campo; os mesmos cortes do começo ao fim; só o leste.

**A régua:** I 3 · O 2 · M 3 · Inf 2 · F 3 = **13**, faixa 4, no pé dela.

### 11.7 Nunca preso
Das contas sem saída, a argola faz recomeçar, e fica no mesmo pátio. Entre a última placa e a batida seguinte há 8 s, e o sino riscado dá todo o tempo que se quiser.

### 11.8 O que a arte não pode mudar
- Contar as pedras de cada cocho de qualquer lugar do pátio e da passarela (até 7; duas fileiras de três, e a sétima em cima).
- Seguir com os olhos cada rastro até as três placas, e cada braço da placa até o cocho de onde tira e o lugar aonde leva.
- O peso que desce: é o relógio, e tem de se ver do pátio inteiro.
- O que cada cocho diz, na face de trás, lido da passarela. A calha que vai ao campo sai pelo lado, sem o tapar.
- Os dados do campo: só pedra. Nada na sala os compara com coisa nenhuma.

### 11.9 O orçamento
**Feito:** a máquina que só se corta; os três ecos parados; o lugar e o volume do campo dos dados de pedra. Sem gema, folha, furo nem pensamento na planta.

'''
i=s.index("## 10. O que foi conferido jogando")
s=s[:i]+novo+s[i:].replace("## 10. O que foi","## 12. O que foi",1)
s=s.replace("s7 «Letra Miúda» e s8 «Lá no Fundo» («Roupa no Varal»)\n","s7 «Letra Miúda», s8 «Lá no Fundo» («Roupa no Varal»), s9 «Vista Cansada» («Dor de Cabeça») e s10 «Mal Contado» («Cemitério de Elefantes»)\n",1)
a=s.index("- **Fora ainda:** cortar o rastro"); b=s.index("\n\n",a)
s=s[:a]+"""- **O NÃO no rastro do ENTÃO** (25/12): numa sala com `entao` e `nao`, cada trecho entre duas paradas é uma coisa riscável (`entaoCortes`, em `engine/entao.ts`), com 0,6 m de largura. Riscado, a luz não passa dele e dele se veem só os
  pontos. `Room.rastrosDaCasa` dá os rastros que são da Casa: estão lá desde o começo, e o jogador não os refaz.
- **O braseiro que se risca** (25/12): `rooms/c6fogo.ts` (`fogo6`). Riscado, apaga; enquanto riscado não acende por nada; solto, volta como estava."""+s[b:]
# os furos, ditos por extenso
s=s.replace(" Os furos: em cima, o da direita; no meio, o da esquerda e o da direita... (ver o bloco `c12` da sala)"," Tire os tampões: em cima, **o da direita**; no meio, **o da esquerda**; embaixo, **o da esquerda**.")
s=s.replace("e riscados o do sul (−1; −3) e o do leste.\n","e riscados o do sul (−1; −3) e o do leste. Tire os tampões: em cima, **o da direita**; no meio, **o do centro e o da direita**; embaixo, **o da direita**.\n")
open(p,'w').write(s)
