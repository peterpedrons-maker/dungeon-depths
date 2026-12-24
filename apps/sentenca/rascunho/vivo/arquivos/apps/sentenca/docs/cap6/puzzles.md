# Capítulo 6 · Atravessar · os puzzles (projeto do `enigmista`): o motor, s1 «Papel em Pé» («Folha de Rosto»), s2 «Por um Triz» («Loja de Louça»), s3 «Boca Fechada» («Bico Calado») e s4 «A Mais Nova» («Quarto de Hóspedes»)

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

## 1. O que é igual nas salas de puzzle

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

## 4. s3 · «Boca Fechada» · só língua · faixa 3 · `tools/verify_c6_bocafechada.mjs`

### 4.1 A regra nova: o NÃO de dentro da palavra
SEM é NÃO + COM; FORA é NÃO + DENTRO; NUNCA é NÃO + SEMPRE. **O NÃO de dentro de uma palavra é uma coisa riscável por conta própria.**
- **O dado cravado no NÃO** tira só ele, e a frase continua dita, com a palavra que sobra: MESA SEM CHAVE passa a dizer MESA COM CHAVE. O dado é um NÃO, e um
  NÃO em cima de outro os desfaz.
- **O dado cravado em qualquer outro lugar da frase** risca a frase inteira, como sempre (`REGRAS_FACES.md` §4.1): ela não diz nada, nem verdade.
- **Com CONFIRMADO no fim, quica nos dois casos:** a marca é da frase toda.
- **De uma frase que não diz nada não há NÃO que tirar.** Recolhido o dado (e o eco), o NÃO volta na hora.

Não contradiz a §4 nem a §10: a primeira coisa que ele toca é que manda, e o NÃO está um dedo para fora da frase. A linha 6 da acusação tem dois NÃOs, mas é a
giz, e o giz não se risca (C3).

### 4.2 O que se vê
Entra-se pelo sul, 1 m acima do chão. Dentro da sala há **três salas** menores, com o nome a giz por cima do vão (SALA UM, DOIS, TRÊS) e três frases no fundo:

| SALA UM (sudoeste) | SALA DOIS (noroeste) | SALA TRÊS (nordeste) |
|---|---|---|
| GIZ SEM DADO **CONFIRMADO** | CHAVE SEM SINO | MESA SEM CHAVE |
| GIZ FORA | CHAVE COM DADO **CONFIRMADO** | MESA FORA **CONFIRMADO** |
| MESA COM DADO **CONFIRMADO** | SINO FORA | SINO FORA |

Na parede do leste, a mais de 11 m de qualquer uma delas, a **lousa**: MESA, CHAVE, GIZ e SINO, cada um num trilho de três paradas, uma por sala. A porta, ao
lado: **TRÊS SALA DIZER VERDADE CONFIRMADO**. Na parede do fundo, dois relevos com figura: **SEM** (duas pessoas longe uma da outra) e **FORA** (alguém do lado de
fora de uma casa). Eles também se riscam: sem o NÃO, as duas se juntam, e a outra entra na casa.

### 4.3 As ideias, e as suposições que caem
- **«NÃO é uma palavra separada».** Está dentro de SEM e de FORA, e sai de lá.
- **«O dado só serve para riscar» (a que segura a sala).** A lousa tem quatro coisas, e as frases falam de cinco: o DADO é o dele. Ele conta na sala em que está, mesmo
  **largado no chão, sem riscar nada**. É assim que ele entra na resposta.
  Por isso, **dentro das três salas o dado parado não volta sozinho para a mão** (no resto da sala, volta em 1,8 s, como no jogo todo): é a resposta física do lugar, e quem
  repara nela tem por onde pensar.
- **O eco não é o dado.** Ele segura o NÃO numa sala enquanto o dado está noutra.
- **FORA é fora DESTA sala.**

### 4.4 A solução
O raciocínio:
- MESA COM DADO e CHAVE COM DADO, confirmadas: a mesa, a chave e o dado estão juntos;
- então MESA SEM CHAVE (na TRÊS) não pode ficar como está: esse NÃO sai;
- a mesa não está na TRÊS (confirmado), e o dado está com ela: **não é ele que segura esse NÃO, é o eco**;
- o dado, a mesa e a chave estão na UM ou na DOIS. O sino está FORA da DOIS e FORA da TRÊS: está na UM. A CHAVE está SEM SINO: os três estão na **DOIS**. (Nenhum outro
  NÃO pode sair: seria o dado a segurá-lo, na sala em que está, e outra frase dela cairia.)
- o GIZ está SEM DADO e FORA da UM: está na TRÊS.

Os passos:
1. Sala TRÊS: **NÃO (6)** no primeiro símbolo de **SEM**, em MESA SEM CHAVE. Fica MESA COM CHAVE.
2. Recolha com o **DE NOVO (1)** na mão: o eco o segura.
3. Sala DOIS: **ponha o dado no chão** (posicionar, com qualquer face), sem riscar nada, e deixe-o lá.
4. Na lousa: **MESA e CHAVE na DOIS; GIZ na TRÊS; SINO na UM**.
5. **Tentar abrir.**

### 4.5 As meias-compreensões (medidas)
Quem tem todas as ideias menos uma: quantas respostas lhe parecem boas, e se a certa está entre as que ele tentaria.

| o que lhe falta | respostas | o que acontece |
|---|---|---|
| o DADO não é nada deste lugar (não está em sala nenhuma) | **0** | não há arrumação: vê que supôs errado |
| salta as frases que falam do DADO | **44** | nenhuma abre, porque o dado está na mão dele ou cravado |
| acha que é outro dado, escondido numa das salas | **9** | nenhuma abre, pela mesma razão |
| o DADO é o dele, mas só conta cravado | **0** | não há arrumação |
| o eco também conta como DADO | **2** | as duas erradas |
| o eco conta no lugar do dado | **0** | não há arrumação |
| FORA é «em sala nenhuma» | **0** | não há arrumação |
| COM e SEM falam só desta sala | **0** | não há arrumação |
| não tira NÃO nenhum | **0** | não há arrumação, com o dado onde for |
| risca a frase inteira e crê que ela já não conta | **5** | nenhuma abre: a riscada não diz verdade |

Quem salta o DADO e, sem saber por quê, também muda o dado de lugar (mão, cravado, o chão de cada sala): 220 tentativas, **1,6 h** em média (a versão de antes: ~4 min).
**O que fica:** quem já deduziu que o DADO está com a mesa, mas procura outro dado, tem 9 respostas; se largar o seu na sala DOIS por acaso, uma delas abre.

### 4.6 A sorte e os arremessos (medidos)
- **11.664** situações que a porta pode julgar; **uma** abre. As nove frases são necessárias. Ao acaso: 1 em 11.664 (1 em 3.969 para quem não risca frases inteiras).
- Quem descobriu os NÃOs e testa em ordem, sem ler: **29 h** em média, contra ~15 min de pensar (117 vezes; os tempos são estimativas).
- **Arremessos tortos** (45 mil, com a física e a auto-mira do motor, copiadas no verificador): mirando um NÃO, o dado vai a ele em 100% com o mouse (1° de erro da mão), 99,8% com o controle
  (2,5°) e 98,9% no toque (3°). O erro que resta é riscar a frase inteira dele (0,7%); noutra frase, 0,0%; de rebote, 0,1%. Quicar numa confirmada nunca cravou noutra. **A folga
  das letras fica como está.** Jogando à toa, sem mirar, 16% se cravam de rebote: vê-se, e recolhe-se.

**A régua:** I 3 · O 2 · M 2 · Inf 2 · F 3 = **12**, faixa 3 (a s2 tem 14).

### 4.7 PENSAR ou ACHAR, no título
**Fica PENSAR.** Ele mostra DENTRO sozinho, que é a metade de FORA: ajuda a ler o que sobra quando o NÃO sai. Não diz que o NÃO sai, nem de que frase. DENTRO não está
escrito em nenhuma frase da sala.

### 4.8 O orçamento
**Feito:** os achados de SEM e de FORA (relevos com figura) e o de CONDENADO (um desenho a giz, alguém atrás de grades e um dedo que aponta, ao lado da porta: passa-se por
ele antes da s4). A pergunta **NÃO** (q25) no corredor 3→4. COM, que nunca teve achado, aprende-se aqui: é o que SEM diz sem o NÃO.
As frases dos estratos 12, 13, 14 e C3 estão nas quatro lâminas. **A 11 (EU CONTAR CINCO SINO) ficou de fora:** SINO é uma das coisas da lousa, e ela pareceria pista.

### 4.9 O que a arte não pode mudar
- GIZ SEM DADO CONFIRMADO só cabe na sala UM (4,7 m de escrita).
- As três salas com teto, paredes e um vão só; as três frases no fundo de cada uma; nenhuma se lê da lousa.
- O tamanho das letras (0,6 m) e a distância entre as frases (0,95 m): são o alvo da mira.
- O NÃO e o resto da palavra na mesma peça: nada pode destacar o NÃO, nem pela luz, nem pelo relevo.
- SEM e FORA com figura, e a figura que muda; CONDENADO a giz (talhado, seria riscável).
- A lousa sem marca nenhuma de certo ou errado.

## 5. s4 · «A Mais Nova» · cena, sem puzzle · `tools/verify_c6_amaisnova.mjs`

- **O que se vê:** uma câmara lisa. No meio, de frente para a entrada, uma tábua sozinha. Dá-se a volta nela, e a saída está aberta desde o começo.
- **A tábua:** seis linhas talhadas, todas com CONFIRMADO, e uma a giz. Cinco se leem: VOCÊ ACENDER CASA · PENA IGUAL CRIME · VOCÊ ACENDER DE NOVO · EM VEZ DE ALGUÉM VOCÊ ·
  SENTENÇA ENTÃO FOGO. **A sexta está gasta:** no lugar das palavras há uma mancha corrida, sem símbolo nenhum por baixo, e só o CONFIRMADO do fim está inteiro. A última, **VOCÊ
  CONDENADO PERGUNTA**, está **a giz**.
- **Por que a linha gasta** (`docs/cap6/textos.md` §7.3): as sentenças antigas têm as mesmas linhas que a dele. Com cinco, a tábua pareceria completa, e na s15 a linha 6 pareceria uma
  acusação só dele. O dado quica nela como nas outras; ao caderno só vai o CONFIRMADO.
- **Por que a giz:** a regra aprovada risca toda frase talhada sem CONFIRMADO, e PERGUNTA não é CONFIRMADO. Talhada, a última linha dela seria a única que ele
  conseguiria riscar. A giz, o dado quica nela também, sem exceção nenhuma na regra.
- **O pensamento** «A dela tem a marca.», uma vez no jogo (o marco `dela6`, que se salva). **O gatilho:** 1,2 s depois de o dado do NÃO quicar numa linha dela. Para quem não
  arremessa: 9 s olhando de perto, ao todo; ou ao ir para a saída, se olhou por 1,5 s.
- **A caixa do texto não cobre a última linha:** as linhas subiram (a última, a 1,3 m do chão; a tábua tem 4,5 m) e ficaram mais juntas, e nos dois primeiros gatilhos o pensamento **espera a
  última linha estar à vista, acima de onde a caixa aparece**. Quem está com os olhos nas linhas de cima só o ouve quando desce para a última.
- **O que a arte não pode mudar:** a câmara sem uma palavra fora da tábua; a mancha da linha gasta sem nada que se conte nem se
  reconheça, em distância nenhuma, com a marca inteira; a última linha a giz; o caminho em volta; nada que aponte para a marca.
- **Falta** (outros agentes): a cena, o dado que olha muito tempo, a luz, o som.

## 6. O que foi conferido jogando
- **A caixa do pensamento da s4** (refeita com a linha gasta), medida em 844 × 390 e 740 × 360 (toque) e em 960 × 540: a última linha acaba a 71% da altura da tela, e a caixa começa a 80%.
- **O caminho inteiro da entrada** (`verify_c6_jogo.mjs --sala altar`): a frase da s16, o altar, o NÃO no dado, o elevador sem a tela «continua», e, da porta da s14, a pé pelo lago até o
  portão, que sobe sem recarregar o jogo. **De um salto, sem andar:** o trecho entre o alto do elevador e a porta da s14.
- **O toque e o controle** (`verify_c6_maos.mjs`, simulados): mirando 7,5° ao lado no toque e 5° no controle, o dado chega aos alvos pequenos da s1, da s2 e da s3; a lousa
  abre, move e fecha. Um lado do desvio basta para passar no teste: do outro lado pode haver outro alvo mais perto. Falta a mão de verdade num aparelho.
- **As duas salas novas** (`--sala bocafechada`, `--sala amaisnova`): a solução, o erro do dado que fica cravado, a recusa que devolve tudo, o pensamento e a saída.
