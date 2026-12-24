# Capítulo 6 · Atravessar · os puzzles (projeto do `enigmista`): o motor, s1 «Papel em Pé» («Folha de Rosto») e s2 «Por um Triz» («Loja de Louça»)

> 24/12. As duas primeiras salas da face 6 (NÃO), em graybox, atrás de `?cap6=1`. A regra: `docs/REGRAS_FACES.md` §4; a planta: `docs/cap6/planta.md`; a
> régua: `docs/DIFICULDADE.md`; os textos: `docs/cap6/textos.md` (do `narrador`). As provas: `node tools/verify_nao.mjs` (a regra),
> `verify_c6_papelempe.mjs`, `verify_c6_porumtriz.mjs`; no navegador, `verify_nao_jogo.mjs` e `verify_c6_jogo.mjs`.
> O bloco SALA que vale é o da sala (`src/scene/rooms/c6papelempe.ts`, `c6porumtriz.ts`): os verificadores leem de lá.

## 0. O motor do NÃO

- **A regra pura:** `src/scene/naoRegra.js` (o jogo e os verificadores usam a mesma): o primeiro toque do voo, os três estados de uma coisa (é, não é,
  espera) e quem está dentro dela. **O motor:** `src/scene/engine/nao.ts`. **As salas** pedem `nao: true` e dão `riscaveis()`; leem `ctx.nao`.
- **O que uma sala declara de cada coisa** (`Riscavel` em `types.ts`): a caixa que se toca; se é CONFIRMADA; o corpo sólido, se tiver; `ocupado` (uma coisa
  da sala está dentro dela); `alvo` (só as de tamanho de alvo, para a auto-mira); `riscar(on)`, o que muda na sala.
- **O dado voa quase reto** (15 m/s, queda leve) e a auto-mira gruda nas coisas pequenas (a pedra, a prateleira, o nome, a frase da porta). As confirmadas
  também são alvo: nada na mira diz qual vai quicar. Uma lâmina é alvo do tamanho dela: dispensa mira.
- **Cravado, fica**: não volta sozinho em 1,8 s como as outras faces.
- **Voltar:** a coisa volta no quadro em que o dado sai, se não há ninguém (nem pedra) dentro; se há, espera.
- **O eco é riscável em toda sala destas** (regra 7): riscado, não faz, sem se desfazer.
- **Nada disto se salva**, como o dado e o eco. O que CAIU é da sala e se salva com ela (a s2 resolvida volta com a pedra no vão).
- **No capítulo 6 o dado não puxa conversa** (`textos.md` §2.3): as frases soltas de quem fica parado estão desligadas nele.
- **Fora ainda:** cortar o rastro do ENTÃO num ponto e o braseiro do `fire.ts` como coisa riscável pronta (a sala de teste já apaga um, à mão). São das salas
  9 e 10.

## 1. O que é igual nas duas

- **O julgamento é um gesto:** «Tentar abrir», na argola da porta. Se não está como a porta diz, a recusa de sempre: escuro, tudo volta ao lugar, nada mais
  está riscado. Nunca diz por quê.
- **Ninguém fica preso:** de qualquer situação se chega à porta (e, dela, à recusa que recomeça).
- **Uma coisa riscada vê-se:** um risco de luz a corta onde está o dado (ou o eco); dela fica quase nada e um contorno de pontos.

## 2. s1 · «Papel em Pé» · a descoberta do Atravessar · faixa 2 · `tools/verify_c6_papelempe.mjs`

### 2.1 O que se vê
Entra-se pelo leste, num patamar a 2 m do chão, com a água do lago, que some numa trinca. Diante dele, uma folha de pedra de parede a parede e do chão ao
teto, com uma frase (EU COLOCAR MESA). Não há porta nem fresta. São cinco lâminas assim, em seis celas; a sexta, na parede do oeste, não tem frase, e tem a
fresta. No norte, a porta: **PLACA ACIMA**, sem marca nenhuma. A placa está numa mísula da cela do sudoeste, a 4 m do chão, com uma pedra em cima.

### 2.2 A ideia, e as hipóteses que caem
- **Cai:** «a porta diz não; risco a porta e ela abre» (a frase riscada não abre nada: a Casa recusa) e «o que é pedra se atravessa» (na lisa o dado quica).
- **A descoberta:** o NÃO nega o que foi dito, seja uma parede ou o PESO de uma pedra; e um dado só não chega para os dois.
- **O que se pensa:** a placa só se alcança da cela dela, e a porta é longe. A riscada tem de ficar lá sem ele.

### 2.3 A solução (a mais natural)
1. Com **NÃO (6)** na mão, arremesse na lâmina em frente (EU COLOCAR MESA), desça e atravesse. Recolha o dado.
2. Da cela do meio, risque a do oeste (NINGUÉM LER LIVRO), atravesse e recolha. É a cela da pedra (e da fresta).
3. Arremesse o NÃO na **pedra** do alto: ela não pesa, e a placa sobe.
4. Com o **DE NOVO (1)** na mão, recolha: o eco segura a pedra riscada.
5. Com o dado de volta, risque as lâminas do caminho (a do oeste, depois a do norte, ELE DIZER EU FAZER) e recolha a cada uma.
6. Na porta, **Tentar abrir**.

Há atalhos de quem entendeu mais (a resposta mais curta tem 8 gestos): parado **dentro** de uma lâmina, ela não volta, e o dado já pode ir para outra. Todos acabam igual:
a pedra riscada, ele na cela da porta.

### 2.4 Os erros prováveis

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| arremessa na lisa, ou na rocha | quica | não é tudo que se atravessa: falta a frase |
| risca a frase da porta e tenta abrir | a Casa recusa | porta sem frase não é porta aberta |
| risca a pedra, recolhe, e vai | a placa desce de novo atrás dele | o NÃO só vale enquanto está lá |
| fica sem dado na cela da pedra | as lâminas em volta, fechadas | precisa de duas mãos: o eco |

### 2.5 A sorte (medida)
1.177 situações possíveis. Um plano ao acaso do tamanho da resposta: **1 em 122.000**. Quem faz qualquer coisa ao acaso: **13 h** em média, 99 vezes o pensar
(~8 min). Quem já sabe que é a pedra e só não sabe voltar: 1,7 h. **A régua:** I 2 · O 2 · M 1 · Inf 1 · F 3 = **9**, faixa 2.

### 2.6 O orçamento
O cartão «UM ZERO · O Silêncio» (uma vez, ~6 s depois de entrar, e nunca por cima da fresta); a água que some; a fresta. **Falta** (cenógrafo): os ecos ralos
que atravessam as lâminas.

### 2.7 O que a arte não pode mudar
As posições das lâminas e das frases; a frase no lugar em que se lê do patamar (3,3 m); a pedra visível do chão da cela dela, e só dela; a placa com o nome na
frente da mísula; a lâmina lisa sem escrita, risco ou marca nenhuma; a fresta (0,5 m, y 112,5 da planta), com o peitoril a 0,9 m; nenhum fogo à vista.

## 3. s2 · «Por um Triz» · o dado e o Peso · faixa 4 · `tools/verify_c6_porumtriz.mjs`

### 3.1 O que se vê
Entra-se pelo sul, 2 m acima do chão. Uma parede de rocha corta a sala; o único **vão** dela está fechado por uma lâmina (VIR AGORA). Ao lado do vão, uma torre
aberta com duas prateleiras, cada uma com a frase **PEDRA ACIMA** e uma pedra: a pequena na de baixo, a grande na de cima. Embaixo delas, uma **calha** que
balança: pende para um poço gradeado, com a placa **DOIS** no fundo; com peso na placa **UM**, pende para cima da lâmina do vão. Numa alcova gradeada do leste,
a placa **UM**, vazia, e a **TRÊS**, com uma pedra em cima. Do outro lado do vão, a porta, em três linhas confirmadas:
**PLACA UM ABAIXO · PLACA DOIS ABAIXO · PLACA TRÊS ACIMA**.

### 3.2 A ideia, e a suposição a largar
- **A largar:** «recolhido o dado, tudo volta». A riscada se desfaz; **a queda fica**. E uma coisa não volta a ser com outra dentro.
- **A conta que aperta:** a placa UM só tem o Peso para afundar; a TRÊS só sobe com o NÃO na pedra; o vão precisa de um NÃO para se passar. São três mãos, e ele
  tem duas (o dado e o eco). Uma das três tem de se segurar sozinha.
- **O segundo uso:** as pedras parecem ser, as duas, para a placa DOIS. A pequena não a afunda: ela é a cunha do vão. E a placa UM serve duas vezes: primeiro
  como manobra da calha, no fim como o que a porta pede.

### 3.3 A solução
1. **Peso (2)** na placa UM. Recolha com o **DE NOVO (1)** na mão: o eco do Peso fica nela, e a calha pende para o vão.
2. **NÃO (6)** na prateleira de **baixo**: a pedra pequena corre pela calha e para em cima da lâmina do vão.
3. Recolha com o **DE NOVO**: agora o eco segura a prateleira de baixo riscada, a placa UM sobe e a calha pende para a DOIS.
4. **NÃO** na lâmina do vão: a pequena cai dentro dele. Recolha: a lâmina **não volta**, porque a pedra está no lugar dela.
5. **NÃO** na prateleira de **cima**: a pedra grande passa pelas duas (a de baixo o eco segura) e cai na placa DOIS, que afunda. Recolha.
6. Entre na alcova: **NÃO** na pedra da placa TRÊS, e recolha com o **DE NOVO**: o eco a segura, e a TRÊS sobe.
7. **Peso** na placa UM, com o dado. Deixe-o lá.
8. Passe pelo vão, ao lado da pedra, e **Tente abrir**.

No fim, tanto faz qual das duas mãos é o dado e qual é o eco.

### 3.4 Os erros prováveis

| o que ele faz | o que vê | o que aprende |
|---|---|---|
| risca a prateleira de baixo, sem peso na UM | a pequena vai para a DOIS, que não afunda | uma pedra pequena não basta; e a calha tem outro lado |
| solta as duas com peso na UM | as duas em cima da lâmina | a grande tinha outro lugar |
| põe tudo certo, com o eco na lâmina do vão | falta uma mão para a TRÊS | alguma coisa tem de segurar o vão por ele |
| vai para o norte e olha para trás | não vê a UM nem a TRÊS | as duas se fazem do lado de cá |

### 3.5 A sorte (medida)
4.755 situações; uma configuração final (duas, trocando o dado e o eco); a resposta mais curta tem **14 gestos**. Um plano ao acaso desse tamanho: **1 em 720
milhões**. Fazer qualquer coisa ao acaso: milhares de horas. Quem só mexe no que importa: 128 h. Quem lê a porta e sabe quando ela está certa, mas solta as
pedras ao acaso: **55 h**, contra ~15 min de pensar. Se a lâmina voltasse em cima da pedra, não haveria resposta: a suposição é mesmo a chave.
**A régua:** I 3 · O 3 · M 3 · Inf 2 · F 3 = **14**, faixa 4.

### 3.6 Os arremessos de mestre (fechados)
Se de dentro do vão se acertasse a pedra da TRÊS, haveria uma resposta de 12 gestos sem a cunha. O verificador simula 24 mil arremessos com a física do dado; no
primeiro desenho da sala, 400 chegavam lá batendo nas paredes. Por isso a alcova tem teto, grade e a passagem só no canto do leste: agora, **nenhum**.

### 3.7 O orçamento
Nem gema, nem folha. **Falta** (cenógrafo): os mesmos ecos ralos da s1.

### 3.8 O que a arte não pode mudar
As caixas de pedra, as grades e o teto da alcova; as frases das duas prateleiras visíveis e livres do chão do sul; a calha que se vê pender; o vão largo (3,4 m: a
pedra não o fecha); as três linhas da porta; a passagem entre as duas lâminas do oeste (1,2 m: a legenda).
