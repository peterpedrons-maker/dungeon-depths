# Capítulo 6 · Atravessar · os puzzles (projeto do `enigmista`): o motor, s1 «Papel em Pé» («Folha de Rosto»), s2 «Por um Triz» («Loja de Louça»), s3 «Boca Fechada» («Bico Calado»), s4 «A Mais Nova» («Quarto de Hóspedes»), s5 «Retrato» («Natureza-Morta»), s6 «Corrente de Ar» («Horário de Visita»), s7 «Letra Miúda», s8 «Lá no Fundo» («Roupa no Varal»), s9 «Vista Cansada» («Dor de Cabeça») e s10 «Mal Contado» («Cemitério de Elefantes»)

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
- **O NÃO no rastro do ENTÃO** (25/12): numa sala com `entao` e `nao`, cada trecho entre duas paradas é uma coisa riscável (`entaoCortes`, em `engine/entao.ts`), com 0,6 m de largura. Riscado, a luz não passa dele e dele se veem só os
  pontos. `Room.rastrosDaCasa` dá os rastros que são da Casa: estão lá desde o começo, e o jogador não os refaz.
- **O braseiro que se risca** (25/12): `rooms/c6fogo.ts` (`fogo6`). Riscado, apaga; enquanto riscado não acende por nada; solto, volta como estava.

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

## 6. s5 · «Retrato» · respiro, sem puzzle · `tools/verify_c6_retrato.mjs`
Entra-se pelo oeste, num terraço 1 m acima do chão que vai até o canto do noroeste. Quatro degraus baixos descem para a sala. A saída, no leste, está aberta.

### 6.1 O que há
- **O mural**, na parede do norte: a mesma pessoa pequena, grande e velha, e o glifo **VIDA** ao lado. É o achado da palavra (graybox: três figuras chatas).
- **A folha p45**, ao pé dele. Lida a folha e fechado o caderno, o pensamento «Foi a primeira coisa que me perguntaram.», uma vez no jogo (marco `vida6`).
- **Duas lâminas** na metade do sul, uma baixa (EU PEQUENO MEMÓRIA) e uma até o teto (ELE GRANDE AGORA). Riscam-se e não fecham nada; ficam a mais de 10 m do mural.
- **A pergunta VIDA (q26)** já está ligada ao corredor 5→6.

### 6.2 O elevador da cidade
No canto do noroeste do terraço, um corredor curto e uma laje de 3 m num poço. Sobe 35 m, de -133 a -98, em 15 s, e dá num corredor de 8,5 m até o corredor do cais (entre a cidade e
a s1 do capítulo 5). A regra é a do elevador da s16 do capítulo 5:
- sai sozinha com quem fica em cima 0,9 s; chegada, só sai de novo depois de ele descer dela;
- vem buscar quem espera à boca do poço, em qualquer dos dois andares;
- o vão do andar em que ela não está não se passa, nem de fora nem de dentro: não há como cair no poço;
- **na primeira subida**, a 5 m do alto, a laje que tapa o vão no corredor do cais sai do caminho, para sempre. É o marco `cidade6`, que se salva;
- salvo no meio da viagem, volta-se em cima da laje, e ela segue.

**O gancho da 4ª história** é esse mesmo marco: `story/conto.ts` ainda não o lê, e nada toca.
**Onde se lê, no lado da cidade, que ali é um elevador:** do vão do corredor do cais, em linha reta, vê-se a boca do poço com luz quente, as duas correntes na vertical e a pedra clara do
contrapeso, parada na altura dos olhos, que desce quando a laje sobe. Antes de aberto, o vão é parede lisa.
**No motor:** a ligação `cidade6` é da s5; a ponta de cima e a laje estão em `c4osqueficaram.ts`, só com `?cap6=1` e a s5 na planta. Tudo na mesma metade do mundo.

### 6.3 O que a arte não pode mudar
- O poço, os dois vãos (1,9 m) e a altura das duas pontas; nada sólido em cima da laje.
- A linha de vista do corredor do cais até as correntes e o contrapeso.
- Uma pessoa só no mural, sem sol, lua nem ninguém deitado (`textos.md` §8.1).

## 7. s6 · «Corrente de Ar» · os ecos como peça · faixa 3 · `tools/verify_c6_corrente.mjs`
A regra deles é um arquivo só (`src/scene/visitaRegra.js`), usado pela sala e pelo verificador.

### 7.1 O que se vê
Entra-se pelo oeste, 2 m acima do chão, num corredor comprido. Uma lâmina corre ao longo dele, de ponta a ponta (a **comprida**). Atrás dela, a sala é cortada por quatro lâminas
atravessadas, do fundo para a porta: a **1**, a **2**, a **3** (só no meio e no leste) e a **4** (só no oeste). A porta é no sul: **ABRIR CINCO ENTÃO ABRIR PORTA CONFIRMADO**.
CINCO, e não TODOS: a lâmina baixa do canto (a do segredo) tem a marca, não se risca e não conta. As que se riscam são cinco, e nada mais na sala é cinco (seis ecos, três faixas, dois riscos).

**Seis ecos**, dois por faixa (oeste, meio, leste), cada um parado com a mão numa lâmina. Veem-se também através da pedra, mais fracos.

| faixa | no começo |
|---|---|
| oeste | um ao sul da 1; outro ao sul da 2 |
| meio | um ao sul da 1; outro ao sul da 3 |
| leste | um ao sul da 1; outro ao **norte** da 3 |

### 7.2 A regra deles (toda à vista)
1. Anda em linha reta. Diante de uma lâmina, para e espera.
2. A lâmina deixa de ser: ele passa, e vai até a próxima. Quando ela volta, ficou do outro lado.
3. Diante da parede da sala, dá meia-volta.
4. **Dois que se dão de frente param, e ficam.** Se foi no lugar de uma lâmina, ela não volta mais: há gente nela (`REGRAS_FACES.md` §4.1, regra 4).

Não têm corpo para o jogador: nenhum tapa uma passagem.

### 7.3 As ideias, e as suposições que caem
- **«Só eu atravesso».** Eles também passam, e ficam presos do outro lado.
- **«A parede sempre volta».** As cinco têm de estar abertas ao mesmo tempo, e ele só risca duas. As outras três, quem segura é a gente.
- **O tempo de recolher faz parte da resposta.** Recolher logo prende os três atrás da 1; esperar que todos parem os devolve ao lugar.

### 7.4 A solução
O raciocínio: cinco lâminas, dois riscos: três ficam com a gente, uma por par.
- **O par do oeste nunca se dá de frente na 4:** um deles teria de passar pelo outro. Então a 4, que só tem gente do oeste, é de um risco. A comprida, onde ninguém anda, é do outro.
- **A 1, a 2 e a 3 são dos três pares.** Cada uma que se abre para um par mexe também com os outros. Só uma repartição sobra, em escada: o oeste na 1, o meio na 2, o leste na 3.
- **Para se darem de frente, um de cada par vem do norte:** os três que esperam na 1 têm de passar e ficar presos lá atrás.

1. Do patamar, **NÃO (6)** na comprida; passe por ela para entre a 1 e a 2, e recolha.
2. Risque a **1** e recolha **logo** (antes de os três voltarem da parede do fundo: 5 s). Ficam presos atrás dela, virados para cá.
3. Risque a **2** e espere todos pararem: o do oeste sobe até a 1. Recolha.
4. Risque a **1**: o par do oeste se acha no lugar dela, e ela não volta mais. Os outros dois descem até a 2. Recolha.
5. Saia pela comprida, siga pelo corredor e entre de novo entre a 2 e a 3. Risque a **3** e recolha antes de o do leste voltar da parede da porta (12 s): o do meio sobe até a 2, e o do
   leste fica ao sul da 3.
6. Risque a **2**: o par do meio se acha nela, e o do leste desce até a 3. Recolha.
7. Risque a **3**: o par do leste se acha nela.
8. Risque a **4** e recolha com o **DE NOVO (1)**: o eco a segura.
9. Risque a **comprida** com o dado e deixe-o lá. **Tente abrir.**

### 7.5 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| abre a 1 e espera | os três passam, dão a volta e voltam ao lugar: nada mudou |
| começa pela 2 | os dois do oeste ficam lado a lado, do mesmo lado da 1, e andam juntos dali em diante |
| abre a 3 sem pressa | o do leste volta para o norte dela: a faixa do leste fica como estava |
| deixa dois se acharem longe das lâminas | param no meio da sala, e aquele par já não segura nada: só recomeçando |
| tenta a porta com quatro abertas | a Casa recusa, e cada um volta ao seu lugar |

### 7.6 A sorte e a força bruta (medidas)
- **Um fim só** serve: 873.085 situações vistas (o dado, o eco, o jogador de pé dentro de uma lâmina e recolher a qualquer hora). A ordem calma mais curta também é uma só: **1, 2, 1, 3, 2, 3**.
- **Ao acaso:** seis lances quaisquer, com tempos quaisquer, acertam cerca de 1 vez em 1.000 (há 972 ordens de seis).
- **À força, já sabendo todas as regras** e anotando tudo: 438 situações antes da que serve, cerca de **5,8 h**, contra ~25 min de pensar (14 vezes; os tempos por lance são estimativas).
- **As meias-ideias:** quem acha que os ecos são enfeite abre 2 de 5; quem entende tudo e só recolhe depois de todos pararem chega a 4 de 5, e nunca a 5.
- **As janelas:** 5 s no passo 2 e 12 s no passo 5; as outras não têm pressa. A âncora é a própria gente, que se vê andar.

**A régua:** I 3 · O 2 · M 3 · Inf 1 · F 3 = **12**, faixa 3, no alto dela. (O objetivo está escrito na porta, por isso O 2.)

### 7.7 Nunca preso
A comprida dá para todas as celas e risca-se de qualquer uma; as outras também. O corredor da entrada liga tudo. Se um par se perdeu, a porta recusa e a sala recomeça.

### 7.8 A gema 1 (o segredo)
No canto do sudoeste, no fim do corredor da entrada, uma lâmina baixa com a marca: **TODOS IR CONFIRMADO**. O dado quica nela. Atrás, através da pedra, vê-se um sétimo eco, sentado: esse
não vai a lugar nenhum. A frase não é verdade.
1. Entre no canto pelo lado: com a **comprida** riscada, da faixa do oeste, ao sul da 4.
2. No avesso, a mesma frase tem dois lugares lisos: **TODOS ▢ ▢ IR CONFIRMADO**. Escreva a giz **MENOS UM** (também servem MENOS ELE e MENOS ALGUÉM).
3. Ele aponta para o nicho, e o nicho se abre.

A porta não olha para o segredo, nem o segredo para a porta; errar as palavras não recomeça a sala (ele só faz que não com a cabeça). São 174 × 174 pares de palavras para 3 que servem.
A forma já foi vista: na s1 há uma lâmina com MENOS UM.

### 7.9 O orçamento
**Feito:** os ecos como peça, a gema 1, o gancho do sino da 5ª história (marco `visita6`, ao abrir a porta; nada o lê ainda).
**Uma lâmina a mais que em `textos.md` §3.4:** são cinco riscáveis, e o narrador deu quatro frases. A quinta frase, a da comprida, já é dele: EU LEMBRAR MESA.

### 7.10 O que a arte não pode mudar
- O lugar das cinco lâminas, dos dois batentes e das três faixas; as faixas livres de qualquer coisa sólida.
- **Ver os seis, sempre, através das lâminas:** é a informação toda da sala. Com a pedra opaca, o puzzle vira adivinhação.
- Ver para que lado cada um está virado, e a mão na lâmina em que espera.
- Nada que marque uma lâmina «presa» por um par além dos dois nela.
- A lâmina baixa com a mesma cara das que têm a marca; os dois lugares do avesso à altura do braço, sem nada na frente.

## 8. s7 · «Letra Miúda» · a máquina de leis · faixa 4 · `tools/verify_c6_letramiuda.mjs`
A regra é um arquivo só (`src/scene/leisRegra.js`), usado pela sala e pelo verificador.

### 8.1 O que se vê
Entra-se pelo norte, 2 m acima do chão. Na parede do oeste, um quadro com cinco leis e, ao lado, uma máquina de três poços atrás de uma grade. Cada poço tem uma portinhola de duas folhas a meia
altura, uma tigela por baixo dela e uma placa no fundo; no do meio a tigela tem fogo. O quadro também tem uma portinhola, por cima da terceira lei. No leste, quatro lâminas com conversas, que não são leis.
Uma alavanca no chão. A porta é no sul: **TODOS PLACA COM PEDRA ENTÃO ABRIR PORTA CONFIRMADO**.

| | a lei | o que faz |
|---|---|---|
| 1 | ABRIR PORTA SEM FOGO | abre as portinholas que não têm fogo: o 1º e o 3º poço, e a do quadro. O que está em cima cai na placa |
| 2 | QUEBRAR TODOS PEDRA | racha toda pedra que não esteja atrás de uma portinhola fechada |
| 3 | QUEBRAR PEDRA COM FOGO | racha a pedra pousada no poço do fogo |
| 4 | FECHAR TODOS PORTA | fecha tudo o que está aberto |
| 5 | COLOCAR PEDRA ACIMA PORTA SEM FOGO | solta uma pedra em cima das portas sem fogo; com a portinhola aberta, a pedra cai direto na placa |

### 8.2 A regra (toda à vista)
1. Puxa-se a alavanca, e a Casa lê o quadro **de cima para baixo**. A linha clareia, e só então a coisa acontece.
2. Uma lei riscada inteira não se lê. Riscado só o **NÃO de dentro de SEM**, a lei se lê ao contrário: COM.
3. **Uma lei debaixo da portinhola fechada não se risca.** Também não se lê a olho, mas a Casa a cumpre do mesmo jeito.
4. **Enquanto a Casa lê, o quadro está parado:** o dado quica nele, e o que estava riscado só volta quando a leitura acaba.
5. O que a máquina fez fica feito de uma leitura para a outra.

### 8.3 FECHAR e QUEBRAR
A primeira leitura a Casa faz sozinha, quando ele chega ao chão, antes de riscar seja o que for. As portinholas abrem e a FECHAR as fecha; as pedras caem nas placas e a QUEBRAR as racha em degrau; a última
lei põe outras no lugar, e **tudo acaba como começou**. A máquina gira em falso, e ele pode vê-la quantas vezes quiser. Isso ensina as duas palavras e não mostra nada da resposta: nenhum estado novo aparece.

### 8.4 As ideias, e as suposições que caem
- **«Riscar a lei que me atrapalha».** As que quebram são as que atrapalham. Riscá-las desde o começo enche duas placas, e a do fogo nunca: a única lei que trabalha para ela está escrita ao contrário.
- **«A resposta é um par».** Nenhum par, por mais que se puxe, serve. São três leituras diferentes, e o mundo guarda o que cada uma fez.
- **«A lei que fecha é minha inimiga».** Primeiro ela se cala, para o poço do fogo ficar aberto; depois é preciso que ela fale, ou não há onde pousar as pedras da última leitura.
- **Quem fala por último ganha.** A de COLOCAR vem depois das que quebram: a pedra que ela põe no fogo já não ouve ninguém naquela leitura.

### 8.5 A solução
O raciocínio, da frente para trás: a pedra do fogo é a difícil. Para ela chegar lá, a portinhola do fogo tem de estar aberta e a lei de COLOCAR tem de dizer COM FOGO. Uma portinhola só fica aberta se a de FECHAR
estiver calada. E, para a pedra ficar lá na leitura seguinte, as **duas** de QUEBRAR têm de estar caladas; a terceira só se alcança com a portinhola do quadro aberta.

1. Na de FECHAR, o **NÃO (6)**; recolha com o **DE NOVO (1)**. Outra vez o **NÃO (6)**, no NÃO de dentro do SEM da **primeira** lei. **Puxe.** A do fogo abre, e fica aberta.
2. Recolha o dado (a de FECHAR continua com o eco) e risque o NÃO de dentro do SEM da **última**. **Puxe.** A pedra cai na placa do fogo, depois de as de QUEBRAR já terem falado. A portinhola do quadro fica aberta.
3. Recolha os dois. Risque a de **QUEBRAR TODOS** com um e a de **QUEBRAR COM FOGO** com o outro, pela portinhola aberta. **Puxe.** Tudo se fecha, a pedra do fogo fica, e há uma pedra em cima de cada um dos outros dois.
4. Não mexa em nada. **Puxe.** As duas caem nas placas, e ninguém as quebra.
5. **Tente abrir.**

### 8.6 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| cala a de QUEBRAR TODOS e puxa | duas placas cheias; a do fogo, vazia, por mais que puxe |
| cala as que quebram logo | não consegue: a terceira está debaixo da portinhola fechada |
| vira a de ABRIR, sem calar a de FECHAR | a do fogo abre e bate outra vez |
| vira as duas (a de ABRIR e a de COLOCAR) | a pedra pousa em cima da portinhola do fogo, já fechada: ali não serve |
| puxa outra vez depois do passo 2, sem trocar os riscos | a pedra do fogo racha, e cai outra no lugar: tudo igual |
| tenta a porta com duas placas | a Casa recusa, e a máquina volta ao começo |

### 8.7 A sorte e a força bruta (medidas)
- **23 situações** da máquina e 27 jeitos de riscar. A resposta mais curta tem **4 leituras e é uma só**; toda resposta, curta ou comprida, acaba na mesma situação.
- **Ao acaso:** 1 em 291.600 em quatro leituras; 1 em 29.356 em doze. Muito abaixo do limite da régua (1 em 1.000), e da s6.
- **À força, já sabendo as regras** e anotando tudo: 506 provas em média, cerca de **5,9 h**, contra ~25 min de pensar (**14 vezes**; os tempos por prova são estimativas).
- **As meias-ideias não chegam** (cada uma provada): só leis inteiras; um risco só; sem virar a primeira; sem virar a última; a de FECHAR sempre calada, ou nunca; qualquer das que quebram sempre calada; um par fixo.

**A régua:** I 3 · O 2 · M 3 · Inf 2 · F 3 = **13**, faixa 4, no pé dela. (O objetivo está escrito na porta, por isso O 2.)

### 8.8 Nunca preso
De todas as 23 situações se chega ao fim, sem recusa. A pé, tudo se alcança sem riscar nada. O dado cravado na terceira lei continua a voltar à mão com a portinhola fechada por cima.

### 8.9 O que a arte não pode mudar
- **O quadro das leis e a máquina têm de se ler como uma peça só, longe da saída:** nas leis, PORTA são as portinholas; na frase da porta, é a saída (narrador, 24/12).
- As cinco linhas do quadro inteiras à vista a partir da alavanca, na mesma ordem e na mesma parede; a terceira escondida só pela portinhola.
- Ver, da alavanca, os três poços: a portinhola aberta ou fechada, a pedra em cima dela, a pedra na placa, a pedra rachada, e qual tem fogo. **Um fogo só.**
- A linha clareia **antes** de a coisa acontecer, uma lei de cada vez.
- As duas folhas da portinhola, encostadas e afastadas: é o desenho de FECHAR e de ABRIR. A racha em degrau: é o de QUEBRAR.
- A portinhola do quadro com a mesma cara das outras: a lei de ABRIR PORTA SEM FOGO abre-a também, e é por isso que ele pode contar com ela.
- Nada mais na sala que se pareça com portinhola, placa ou fogo.

### 8.10 O orçamento
**Feito:** os achados de FECHAR e de QUEBRAR (pagam as grades do capítulo 3 e o título de Dominó). A sala não tem gema, folha nem furo na planta.

## 9. s8 · «Lá no Fundo» («Roupa no Varal») · cena, sem puzzle · `tools/verify_c6_fundo.mjs`
A cena de `docs/cap6/textos.md` §10, inteira. O código: `rooms/c6fundo.ts` (o lugar), `rooms/varalCena.ts` (os dois roteiros) e `src/scene/varalRegra.js` (o que ela entende do giz: a leitura do Sofá, sem mudar a de lá, com
duas respostas a mais).

### 9.1 O lugar
- **Da porta não se vê ninguém no fundo** (1.254 olhares do patamar e dos degraus medidos, nenhum). Vê-se o Contador, à esquerda.
- **Do lugar do Contador, um vão de 16,7 m vai até ela.** Quem está diante dele já a tem no canto da tela.
- A lâmina dele e a dela são lisas: o dado quica nos dois. Das outras quatro, três se riscam e uma tem a marca; nada na cena depende delas.
- **A saída está aberta desde o começo,** e chega-se a ela sem passar a menos de 3 m dela.

### 9.2 Os roteiros
Os dois não esperam um pelo outro. O dele tem três pedaços (a frase, a conta, o gesto), 18,6 s da cabeça que vira ao braço esticado; cada pedaço acabado fica salvo. Quem se afasta mais de 10 m, ou não o vê por 3 s, encontra-o
parado no fim do pedaço. O dela: escreve; para com ele a 3 m; conversa; e, uma vez no jogo, quando ele se afasta, faz o ponto.

| escreve-se | ela |
|---|---|
| VOCÊ e ESCRIVÃO, ou VOCÊ e QUEM | VOCÊ LER |
| VOCÊ e LEMBRAR ou ESQUECER | EU ESQUECER, sem hesitar |
| VOCÊ e VIVER ou VIDA | devolve a pergunta |
| VOCÊ e NOME | a mão fica no ar, e desce |
| CONDENADO | apaga |
| AJUDAR | pousa o giz, e fica |
| qualquer outra coisa | lê, olha, e nada |

UM ZERO, LANÇAR, CASA com DADO, ELE, NÃO, BOATO e CONFIRMADO caem todos em «qualquer outra coisa», com o mesmo tempo: nenhuma reação empurra um final.

### 9.3 Os marcos
`conta6frase`, `conta6dedos` (a conta acabou; não estava no pedido, e guarda o segundo pedaço), `conta6`, `varal6`, `varal6ponto`, `varal6fim`; e os dos pensamentos: `conta6numero`, `varal6fundo`, `varal6soponto`.
**Para a s13:** quem passou direto deixa os dois à espera. Ao entrar nela, basta `ctx.milestone('varal6fim')`: a s8 lê o marco e os tira.

### 9.4 O que a arte não pode mudar
- O lugar das seis lâminas, e o vão entre a do meio e a do oeste.
- O corpo dela, sentada no chão, e a parede dela a seu lado. As casas à altura do braço, sem nada na frente, e nada que as aponte.
- Ele na pedra lisa, com a frase ao lado; a mão aberta do lado de fora do corpo, à altura da cabeça.
- Nenhuma luz mais forte nela: quem a mostra é o dedo dele.

## 10. s9 · «Vista Cansada» («Dor de Cabeça») · luz e escuro · faixa 4 · `tools/verify_c6_vistacansada.mjs`
### 10.0 Antes dela: o achado de SEMPRE, no corredor da s8 para a s9
A porta pede NUNCA = NÃO + SEMPRE, e SEMPRE nunca tinha sido ensinada (o `narrador`, 25/12). Agora há um friso em relevo, igual nas duas paredes do corredor (`rooms/c6sempre.ts`), com a palavra **SEMPRE** por cima.
- **A figura:** cinco quadros inteiros. Em todos, a mesma pessoa bate o mesmo pilão, sem mudar em nada; atrás dela, a mesma árvore, rasa e apagada, passa de nua a brotos, a cheia, a perder as folhas, e a nua outra vez.
- **Por que esta:** só quadros iguais também poderiam dizer IGUAL ou MUITOS; com a árvore, vê-se que o ano dá a volta e que aquilo não muda. É a segunda figura: a primeira (alguém a andar ao pé de uma pedra que se gasta) lia-se às cegas CRESCER, ATRÁS ou MAIS. Esta passou em esboço, com SEMPRE em 1º (55%).
- **Vê-se sempre:** o corredor é o único caminho, tem 1,9 m de largura, e o friso está dos dois lados, à altura dos olhos, para quem vem e para quem volta.
- **Não mostra** o NÃO, nem NUNCA, nem luz, nem fogo. Que NUNCA é o avesso, ele deduz, como fez com SEM e FORA na s3. O dado quica nele, como no mural da s5.
- **O que a arte não pode mudar:** a pessoa e o pilão, iguais nos cinco quadros e bem mais claros e altos do que a árvore; a árvore, por esta ordem (nua, brotos, cheia, a perder as folhas, nua), sem nada que pareça flor ou fruto; os cinco quadros inteiros; uma palavra só; a laje a sair 6 cm da parede, por cima do revestimento do corredor da s8 (com menos, a palavra some de frente). A pessoa é qualquer um: nada nela lembra o Escrivão.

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
Na parede do **leste**, outra faixa lisa, também em cal: três linhas brancas, partidas em alguns lugares, em dois grupos. Na parede do sul, uma lousa com duas palavras de nove furos, todos tapados de branco, e por cima **NINGUÉM DIZER
NOME CONFIRMADO**. **O que não está escrito são os pontos:** onde a linha branca falta, o furo fica sem tampão.
- O **1º grupo** (o do norte) lê-se com o 2º biombo na 2ª parada (o 3º, em qualquer uma), e riscados o braseiro do meio (−2; −6,5) e o do leste (3,5; −4). Tire os tampões: em cima, **o da direita**; no meio, **o da esquerda**; embaixo, **o da esquerda**.
- O **2º grupo** lê-se com o 2º biombo na 1ª parada, e riscados o do sul (−1; −3) e o do leste. Tire os tampões: em cima, **o da direita**; no meio, **o do centro e o da direita**; embaixo, **o da direita**.
- **A frase da lousa** era ESCURO DIZER NOME CONFIRMADO, e dizia onde se lê (o `narrador`, 25/12). Sem ela, a gema acha-se pelo que se vê: a faixa do leste é irmã da outra; quem vai da escada direto à lousa descobre com a própria sombra
  até 71 % de um dos grupos; as falhas caem em três linhas e três colunas, como os furos; há dois grupos e duas palavras. E NINGUÉM DIZER NOME diz a coisa certa: o nome é o que não está escrito.
- **Sem fio de luz (25/12).** O fogo do norte (f1) estava rente à ponta da lâmina do norte: entre a sombra dela e a do 3º biombo sobravam 9 cm de luz, a pique sobre o 1º grupo, que parecia mais uma falha. A regra não o via, porque
  mede sete pontos por símbolo. A lâmina passou a ter mais 10 cm para o norte (de −13 para −13,1), e as duas sombras cruzam-se com folga. Os dois grupos andaram uns centímetros para o meio do escuro (−12,5 → −12,6; −6,2 → −6,5; ao 2º
  faltavam 2 mm de escuro numa ponta). O 1º grupo tem pelo menos 0,37 m de escuro de cada lado, e o 2º, 0,30 m.
- **A prova, no verificador:** a luz na parede é medida exata, em pedaços seguidos. Em nenhum dos 4.080 arranjos há risca de luz entre dois escuros dentro das linhas, nem luz sobre um símbolo da porta que a regra dê por escuro. O fio
  mais fino que se vê tem 5 mm (um ponto da imagem, no modo fino, a 1,5 m); não se aceita nenhum, e as leituras e a resposta da porta aguentam cada sombra 3 cm mais curta em cada ponta.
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
- A lâmina do norte passa 10 cm para lá do fogo que está ao lado dela: rente a ele, volta o fio de luz sobre a constelação (§10.5).
- As duas faixas (a do oeste e a do leste) com a mesma cara: é por serem irmãs que ele procura letra na segunda.
- As faixas lisas, sem nada escrito nem desenhado; os biombos lisos (com escrita seriam riscáveis).
- Os trilhos à vista de ponta a ponta. O frio lê-se como braseiro apagado, não como enfeite.

### 10.10 O orçamento
**Feito:** o achado de SEMPRE, no corredor da s8; a gema 2 (C12); a frase que só se lê onde o fogo não está; o braseiro que se risca (`rooms/c6fogo.ts`), pronto para outras salas. A planta não lhe dá folha, furo nem pensamento.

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

## 12. s11 · «Pescoço Duro» («Arranha-Céu») · labirinto em pé · faixa 4 · `tools/verify_c6_pescoco.mjs`
A regra é `src/scene/cartasRegra.js` (a sala e o verificador usam a mesma); as contas, `tools/cartas_modelo.mjs`; a boca do lado do abismo, `src/scene/rooms/c6boca.ts`.

### 12.1 O que se vê
Entra-se pelo leste, num patamar, no fundo de um poço de 26 m. Contra a parede do norte, atrás de uma grade, está um castelo de cartas de pedra: cinco andares de lâminas em pé, com lajes deitadas em cima delas. Vê-se
inteiro de baixo. Uma escada de pedra leva ao único vão da grade, no primeiro andar. Na parede do sul, a porta, com a argola, e por cima dela: **ACIMA ABRIR PORTA CONFIRMADO**. Uma corrente sobe da porta, corre pelo teto e
desce no alto do castelo.

O corte, visto de frente (`l<andar><apoio>`; `|` lâmina com frase, `#` rocha, `n` arco, `ESC` degraus da rocha):

```
          oeste                        leste
alto  +######+------+      +######+
4     #      |      |             #      l41  l42
      +      +------+------+######+
3     #      n      |      |      #      l32  l33
      +      +------+      +######+
2     #      |      |        ESC  #      l21  l22
      +      +------+      +######+
1     #      |      #      | ESC  #      l11  l13
      +######+      +------+######+
0     # ESC  |      n      |      #      l01  l03
      +######+######+######+######+
                       entra-se aqui
```

### 12.2 A regra (toda à vista)
1. Uma laje fica deitada enquanto tem as duas pontas em cima de alguma coisa.
2. Perdida **uma**, essa ponta desce ao chão do andar de baixo, e a laje fica uma **escada**. A lâmina que a segurava já não volta: há pedra no lugar dela.
3. Perdidas as duas, ou sem chão onde a ponta pousar, ela **parte-se**, e fica o buraco.
4. O que tombou fica tombado (a regra 5 do NÃO). Uma laje nunca esmaga ninguém: empurra quem está debaixo para o lado que ficou alto.

### 12.3 As ideias, e a suposição que cai
**A suposição que cai:** abrir um lado é de graça. Cada parede é também um pé, e o que se derruba é a única escada que há.
- **De que lado se bate.** Bater na lâmina de debaixo da laje fecha-lhe o caminho na cara; do outro lado, dá-lhe um degrau.
- **Uma escada tapa outra.** A laje de cima, meio caída, fecha o alto da de baixo: tem de cair inteira, e para isso tem de se lhe tirar o chão antes.
- **Descer também é caminho.** A meio da subida é preciso deixar-se cair um andar.

### 12.4 A solução
1. Do vão da entrada, por baixo do arco, risque a lâmina do oeste (**l01**). Passe, recolha, e suba os degraus da rocha ao 1º andar.
2. Risque **l11**, à sua frente. A laje de cima desce a ponta para os seus pés. Recolha e suba por ela até quase ao fim.
3. Vire-se para trás e risque **l21**. A laje de cima, sem pé e sem chão onde pousar, parte-se. Recolha.
4. Risque **l22**, ao seu lado, e passe: do outro lado não há chão, e cai-se **um andar**, em cima da laje do leste. Recolha.
5. Risque **l13** e passe para a coluna do leste. Recolha. Suba os dois lances da rocha, ao 3º andar.
6. Risque **l33**: a laje do leste desce a ponta para si. Recolha e suba.
7. No alto dela, risque **l42**: a última laje desce a ponta. Recolha e suba ao alto.
8. **Puxe a corrente.** A porta cá de baixo abre. Desce-se de um salto pela beira da frente, ou pela boca do abismo (§12.6).

### 12.5 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| risca a da direita da entrada (l03), que é a que está à mão | a laje do leste cai para esse lado, e a passagem do passo 4 já não tem onde pousar |
| risca l22 antes de l21 | a laje de cima fica meio caída, e tapa o alto da escada em que ele está, até lhe tirar também a outra ponta |
| risca sempre o que o leva mais alto agora | nunca chega ao alto |
| não quer derrubar nada | fica no 1º andar |
| nunca se deixa cair | não há caminho |

### 12.6 O alto: a boca, DENTRO, a mesa dela
- **A galeria.** No alto, atrás do castelo, um corredor de rocha leva à boca. Na parede dele está o lugar do **achado de DENTRO** (as silhuetas para ler às cegas: `docs/cap6/esbocos/e.png` e `f.png`; prefiro a `e`, três coisas abertas ao
  meio, cada uma com o que guarda: o que têm em comum é só estar dentro). Todos os que vão à boca passam por ela.
  **Leitura às cegas dos esboços (25/12):** `e` 76% «dentro», `f` 20% (perdeu para «casa» e «abrigo»). Fica a `e`; no pote, em vez de três bolas (puxam para número), algo que não se conte. **Na parede (25/12):** 85% no PC, 84% no celular.
- **A boca** está tapada por uma lâmina com frase. Riscada, a pedra que ela segurava desce em degraus até à laje rasa do abismo, e **fica** (marco `boca6`). Desce-se ao lago, e volta-se por ali. Não se acerta nela de baixo, com o castelo de maneira nenhuma.
- **A escada da boca:** sobe-se e desce-se do lago ao alto. Dos lados não se cai (a borda é a de tudo o que se pisa no abismo, cap. 5), passa-se por baixo onde é alta, e o pé é sólido. Colisão medida do lago e do alto, com ela caída: sem buraco, e do lago chega-se sempre ao alto
  (`node tools/verify_colisao.mjs --cap6 --sala 91 --marco boca6 --de "-3,0,-4.4"`). A água funda não se pisa, como no cap. 5.
- **A mesa dela** (segredo, só arte): do alto, uma cornija estreita vai pela parede do oeste até ao canto do sul, por cima do poço. A mesa está no canto. Vê-se da beira do alto, a 12 m, por quem olha para o outro lado do poço; nada a aponta.

### 12.7 Quem cai, e quem fica sem caminho
- Cair não castiga: aterra-se, e tudo o que se derrubou fica como está. Dentro do castelo cai-se um ou poucos andares; do alto, 22 m, para o poço. **Nenhuma queda leva ao alto** (provado).
- Na coluna do leste há duas aberturas na grade, sem escada por fora (a do chão e a do 1º andar): salta-se para o poço, e não se volta por elas. **De todas as 8.735 situações se desce à argola** (provado).
- A argola recusa enquanto a corrente não se puxou, e a recusa levanta o castelo inteiro.

### 12.8 A sorte e a força bruta (medidas)
- **8.735 situações**, 87 maneiras de ficar o castelo. **Uma só** deixa chegar ao alto; só 411 situações ainda têm saída.
- Sete riscadas, em 4 ordens (só troca o que não se toca). As outras três lâminas servem para se enganar.
- **Ao acaso**, de um castelo inteiro até não haver mais caminho: 1 em **1.235**. **À força**, a jogar ao acaso e a recomeçar: ~1.500 h, contra ~20 min de pensar. (Os tempos por gesto são estimativas.)
- O eco não é preciso; ajuda a deixar uma lâmina aberta atrás de si.

**A régua:** I 3 · O 3 · M 2 · Inf 2 · F 3 = **13**, faixa 4, no pé dela.

### 12.9 A mira
**Não é preciso mirar para cima.** Cada lâmina da solução acerta-se do andar dela ou do de baixo, a 7,3 m no máximo e com a mira inclinada 21° no máximo (medido nas caixas da sala); o alvo é a pedra inteira, 4,3 × 3,4 m. Atirar do poço para cima não abre outro caminho.

### 12.10 O que a arte não pode mudar
- O corte: os apoios, os andares, os vãos, as medidas do bloco `SALA`. Nenhuma laje pode parecer rocha, nem rocha laje: hoje são três tons de cinza.
- Do poço vê-se o castelo inteiro pela grade: que lâmina segura que laje, e o que já tombou.
- Os três lances da rocha (`lances`): 48,9°, 12 degraus de 30,6 × 26,7 cm, 0,55 m de patamar em cima. O buraco do andar de cima só está sobre a parte alta; por baixo da outra passa a cabeça (1,94 m). Os dois do leste correm um por cima do outro, os dois para o fundo: chega-se em cima, volta-se à frente pelo corredor, e sobe-se o outro.
- Os buracos por onde passam os lances, os arcos (2 m de vão) e as duas aberturas da grade: por eles passa o dado, e a prova conta com isso.
- A parede entre a galeria e o castelo, inteira até ao teto: é ela que não deixa acertar na boca de baixo.

### 12.11 O orçamento
**Feito:** o lugar do achado de DENTRO, a boca que abre por dentro com a volta, o lugar da mesa dela. Sem gema, folha, eco nem furo na planta. **Falta:** a figura do achado (a leitura às cegas) e a arte da mesa.

### 12.12 As escadas, andadas (`tools/verify_c6_escadas.mjs`)
Pede servidor. Repete o andar do motor nos chãos, muros e bordas da sala, a 60, 30 e 20 quadros, a passo e a correr: os três lances, a subida da frente, o patamar, as seis lajes tombadas para os dois lados, o caminho inteiro da solução com as esquinas, as beiras dos três buracos (rente, e um passo a mais), e a escada da boca do abismo com o lago.
Falha se alguém fica preso, se cai ao descer andando, se dá um pulo ao subir, ou se a pedra que se vê foge do que se pisa mais do que um degrau. Com `--so lances|lajes1|lajes2|frente|solucao|buracos|boca` corre uma parte.

## 13. s12 · «Papel de Seda» («Última Chamada») · frente e verso · faixa 4 · `tools/verify_c6_papeldeseda.mjs`
A regra é `src/scene/sedaRegra.js` (a sala e o verificador usam a mesma): a soma sai dos traços do léxico, não de uma lista.

### 13.1 O que se vê
Entra-se pelo norte, num patamar, por trás de uma folha baixa. Ao meio da sala, cinco folhas de pedra muito finas, em fila, com uma palavra talhada de cada lado. Dá-se a volta à fila pelas duas pontas. De cada lado
há um braseiro; só o da entrada arde. Por cima da fila, uma viga com uma figura de cada lado: na da entrada, **uma sala com cinco livros**; na do fundo, **um dado entre duas mesas**. No oeste, a porta: **DIZER DOIS VERDADE ENTÃO ABRIR PORTA CONFIRMADO** (diga duas verdades: uma de cada lado).

| folha (da esquerda de quem entra) | 1ª | 2ª | 3ª | 4ª | 5ª |
|---|---|---|---|---|---|
| lado da entrada | dado | dois | quatro | mesa | um |
| lado do fundo | livro | sala | três | pedra | um |

### 13.2 A regra (toda à vista)
1. Onde está talhada, a folha é tão fina que a luz passa. **Com fogo atrás dela**, vê-se também o talho do outro lado, ao contrário, e os dois juntos leem-se como **uma palavra só**: ou uma palavra nova, ou a de cá, quando a de lá cabe dentro dela, ou riscos que não são palavra. Sem fogo atrás, lê-se só o de cá.
2. No começo, quem dá a volta lê CINCO na folha do meio, que de um lado diz QUATRO e do outro TRÊS. Nenhum cinco está escrito. E na primeira lê LIVRO, com um DADO atrás que não se nota.
3. A Troca passa palavras de folha para folha e de lado para lado (a família de sempre: coisa com coisa, número com número), e passa o fogo de um braseiro para o outro.
4. O NÃO risca a folha **inteira**: os dois lados calam-se. Com o eco, duas folhas.

### 13.3 As ideias, e a suposição que cai
**A suposição que cai:** o que risquei é o que estou lendo. A folha tem dois lados e um risco só; e o que se lê nela pode não estar escrito em nenhum dos dois.
- **CINCO não existe na sala.** Só se diz somando, e para somar é preciso fogo atrás da fila inteira.
- **Com fogo atrás, o resto da frase também soma.** SALA e LIVRO só se leem se a palavra de trás couber nelas: MESA cabe em SALA, DADO em LIVRO, PEDRA nas duas; ao contrário, não.
- **O outro lado precisa de não somar.** DADO e MESA têm de ser tinta. Logo, só um fogo, e do lado do fundo.
- **Do outro lado lê-se ao contrário:** a primeira folha de cá é a última de lá.
- **Antes de riscar, juntar o que sobra.** São quatro palavras a mais, e só dois riscos: têm de acabar nas mesmas duas folhas.

### 13.4 A solução
O raciocínio: de cá, SALA CINCO LIVRO. Atrás da SALA cabe a MESA sem a mudar, e atrás do LIVRO cabe o DADO; CINCO, com DOIS atrás, é TRÊS. Lido do fundo, dá DADO DOIS MESA. As duas frases cabem nas mesmas três folhas, e só de uma maneira.
1. Do patamar, risque a folha baixa, passe e recolha.
2. Com o **EM VEZ DE (4)**, troque LIVRO (1ª, fundo) com MESA (4ª, entrada).
3. Troque DADO (1ª, entrada) com SALA (2ª, fundo).
4. Troque DADO (agora na 2ª, fundo) com PEDRA (4ª, fundo).
5. Troque TRÊS (3ª, fundo) com DOIS (2ª, entrada).
6. Troque QUATRO (3ª, entrada) com TRÊS (2ª, entrada).
7. Troque o **fogo** da entrada com o braseiro apagado do fundo.
8. Com o **NÃO (6)**, risque a **2ª** folha; passe-a para o eco com o **DE NOVO (1)**; com o dado, risque a **5ª**.
9. De cá lê-se SALA CINCO LIVRO; de lá, DADO DOIS MESA. **Tente abrir.**

Fica assim (entrada | fundo): sala | mesa · × · três | dois · livro | dado · ×. A ordem das trocas é livre.

### 13.5 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| acende o segundo braseiro com o Fogo | o fundo também soma, e lê LIVRO CINCO SALA |
| apaga o da entrada com o NÃO | gasta um dos dois riscos, e sobra uma folha a falar |
| põe o DADO na 1ª folha, para o fundo começar por ele | do fundo, a 1ª é a última |
| arruma um lado e depois o outro | cada troca de um lado muda o que se lê do outro |
| risca as folhas que lhe sobram de cá | leva com elas uma palavra de que o outro lado precisa |

### 13.6 A gema 3, de sala
No nicho do sul: **TODOS VER IGUAL CONFIRMADO**. É preciso que a fila diga **o mesmo** lida de cá e de lá. Como de lá se lê ao contrário, a primeira e a última têm de ser iguais; e só o CINCO se faz de duas maneiras.
1. Troque TRÊS (3ª, fundo) com UM (5ª, fundo); depois DOIS (2ª, entrada) com UM (5ª, entrada). Ficam quatro | um e dois | três.
2. Troque MESA (4ª, entrada) com SALA (2ª, fundo): fica sala | pedra, que dos dois lados se lê SALA.
3. **Acenda também** o braseiro do fundo, com o **Fogo (3)**.
4. Risque a 1ª e a 2ª (o eco e o dado). Dos dois lados lê-se CINCO SALA CINCO, e o nicho abre.

A gema pede os dois fogos, e a porta pede um. Faça-se a gema primeiro ou depois: com a porta aberta, a sala continua a mexer; se for antes, a argola põe tudo no começo.

### 13.7 A sorte e a força bruta (medidas)
- **345.600** maneiras de deixar a sala. Abrem **3**, que são uma só: o que sobra nas folhas riscadas não se lê.
- **Ao acaso:** 1 em **115.200**. Quem já percebeu a luz e os dois riscos, e arruma as palavras ao acaso: 1 em **24.000**.
- **À força:** ~1.500 h, contra ~25 min de pensar (os tempos são estimativas).
- Acertar um lado não dá o outro: 576 maneiras acertam o da entrada, 144 o do fundo.
- Nenhuma outra frase verdadeira diante das figuras cabe nos dois lados: a Casa não recusa quem disse a verdade.
- A gema, ao acaso: 1 em 900.

**A régua:** I 3 · O 3 · M 3 · Inf 2 · F 3 = **14**, faixa 4.

### 13.8 Nunca preso
**O corpo não é um terceiro risco.** Quem fica dentro de uma folha não a deixa voltar (a regra 4 do NÃO), e com o dado e o eco calava três; as duas que sobravam podiam dizer CINCO CINCO, e abriam o nicho (2.880 maneiras).
A regra fecha-o: com uma folha à espera de voltar, a Casa não julga. O nicho e a porta esperam que a fila esteja acabada (provado, e jogado).

A argola alcança-se dos dois lados da fila sem riscar nada. A recusa devolve as palavras e os fogos.

### 13.9 O que a arte não pode mudar
- As palavras à mesma altura e ao mesmo tamanho nos dois lados, e o centro de uma atrás do centro da outra: é o que faz os traços coincidirem.
- A folha acesa por trás tem de se ver acesa, e o talho de lá tem de se ver tanto como o de cá. Onde se sobrepõem, a luz **não** se soma: senão a palavra incha e não se lê.
- As figuras: cinco livros dentro de uma sala; um dado e duas mesas. Contam-se de longe. O dado da figura não mostra cinco pontos.
- Os braseiros atrás da fila, no vão entre duas folhas.
- **Os desenhos** (medidos no quadro do celular, com a s11 à vista pela porta): eram 104 a 261, são **72 a 179**. O pior é o canto sudeste, a olhar a sala toda: 98 da s12 (as folhas 20, as frases uns 18, o nicho 5, os ecos 4; o resto, uns 50, são a porta com as cinco lâmpadas do aro, os braseiros, a entrada e as paredes), 44 da s11 pela porta, e 37 do dado, da mão e da imagem. Da fila, de perto, são 72 a 139.
  Para ficar abaixo de 200, a arte pode acrescentar **até 20 desenhos** que se vejam desse canto. Trocar a pedra lisa por pedra trabalhada não conta, se ficar um desenho por material (`Batch`, `kit.bake`). De uma folha só se desenha o lado de onde se olha.

### 13.10 O orçamento
**Feito:** a gema 3; os últimos ecos do jogo (quatro, dois de cada lado, a olhar as folhas). Sem folha, pensamento nem furo na planta.

**As palavras das folhas** já têm todas achado (`verify_c6_vocabulario.mjs` lê as dez). A versão de 25/12 tinha CHÃO, que nunca foi ensinada. O que se mediu: das palavras de coisa, só CHÃO faz com outra uma terceira (com MESA, SALA; com COISA, PLACA; com CAMINHO, FOGO). Entre
as ensinadas, os 12 pares que dão palavra devolvem sempre a de cá (SALA com MESA ou PEDRA; LIVRO com DADO, PEDRA ou COISA; PLACA, DADO, GIZ, CHAVE e SINO com COISA; SINO com PLACA; BRASA com PEDRA). A sala passou a usar isso: a palavra de trás tem de caber na da frente. Só os números fazem ainda uma palavra que não está lá.

## 14. s13 · «Nem Ninguém» («Deu Branco») · respiro 3, sem puzzle · `tools/verify_c6_limiar.mjs`

O roteiro é o do narrador (`docs/cap6/textos.md` §15). O código: `src/scene/rooms/c6nemninguem.ts`.

- **O lugar:** 12 × 12 m, teto 6, tudo no mesmo nível. Entra-se pelo leste, sai-se pelo oeste. Não há mais nada além da folha p46, em pé, encostada na porta de saída.
- **A passagem:** pega-se a folha; 0,6 s depois o caderno abre nela; fecha-se; 0,8 s; a laje desce para dentro do chão em 1,4 s.
- **Nunca preso:** a única conta é «folha no caderno = porta aberta». Vale para quem volta e para um jogo guardado com o caderno por fechar. Antes de a folha entrar no caderno, ela continua no chão.
- **O marco `varal6fim`** é posto ao entrar: quem passou direto pela s8 deixou lá os dois, e eles vão-se agora.
- **Muda de verdade:** sem legenda, sem pergunta do dado, sem o pensamento que as outras folhas trazem (`src/App.tsx`, uma exceção para a p46).
- **Da s13 não se vê ninguém na s14,** nem com a porta aberta. O corredor é reto, de 4 m, e a planta não dá para uma dobra: por isso foi ELE que mudou de lugar (§15). Provado com as duas bocas do corredor: a
  reta que passa mais perto dele fica a 0,19 m de um corpo de 0,5 m de raio.
- **A laje:** tirei nas duas salas o emblema redondo que toda porta do jogo tem; o encaixe dele ainda está pintado na textura (fica para a arte).
- **O que a arte não pode mudar:** a porta fechada e a folha encostada nela; nenhuma marca, linha, eco, nem pó no chão (no ar, só uns grãos parados dentro da luz); a largura das duas bocas do corredor (0,95 m para cada lado).

## 15. s14 · «Passo Curto» («Depois de Você») · cena, sem puzzle · `tools/verify_c6_limiar.mjs`

O roteiro é o do narrador (`docs/cap6/textos.md` §16). A sala: `src/scene/rooms/c6passocurto.ts`; a cena: `src/scene/rooms/limiarCena.ts`, com os tempos numa tabela só (`TEMPO`).

- **O lugar:** 14,6 × 15,5 m, teto 10, tudo no mesmo nível. Entra-se pelo leste (z -9,5), sai-se pelo norte (x 0,3).
- **Ele está em (3,5; -13,0),** na reta da entrada à saída, a 5,2 m de quem entra, e passa-se por ele dos dois lados. O primeiro lugar pensado, (0,3; -12,7), via-se da s13.
- **A cena:** a 3,4 m, o pensamento; o dado recua; a mão ergue-se; a frase; 1,8 s de espera; ele dá 1,9 m até à parede, ao lado da porta.
- **Quem não para:** ao pisar na soleira da saída, a cena salta para a mão que se ergue, e o jogador vira-se para ele. Só aí, e enquanto a frase está na tela, o jogador para.
- **Os marcos:** `limiar6viu` (o pensamento), `limiar6` (a frase acabou), `limiar6foi` (já não está). Sair antes da frase deixa tudo à espera. Depois dela, ele some fora da vista do jogador, e fica o pó onde esteve.
- **Ninguém atravessa ninguém:** ele para a 1,05 m do jogador e a 0,95 m do dado e do eco do dado; barrado 2,5 s, vai para a outra parede. Se as duas estiverem tapadas, espera parado.
- **O jogo guardado** salta toda sala «resolvida», e esta diz sempre que está: por isso o `skip()` dela não toca na cena. Quem manda são os marcos. **Quando a s15 existir,** o `?ir=` para ela tem de pôr `limiar6` e `limiar6foi`
  (`engine/ir.ts`), ou ele ainda estará lá para quem voltar atrás.
- **A passagem para a s15:** aberta desde o começo assim que ela entrar na planta (a chave `Vinte Passos`). Até lá a laje fica fechada, e a soleira é a mesma.
- **O tema dele:** desligado. `?tema14=1` liga-o: entra uma vez, quando a mão desce, e sai com o jogador.
- **O que a arte não pode mudar:** o lugar dele e os dois lugares na parede; a boca das portas; o chão livre entre eles; nada que se leia como letra.
- **O quadro das Conversas:** o código espera `public/conversas/limiar-a.png` (e, da s8, `varal-a.png`, `varal-b.png`, `varal-c.png` e `varal-d.png`, que também faltam). 100 × 50, em tinta do caderno.

## 16. s15 · «Vinte Passos» («Fim da Linha») · a porta com as seis faces, e o último altar · faixa 5 · `tools/verify_c6_vintepassos.mjs`

O projeto e o porquê: `docs/cap6/s15_projeto.md`. O modelo inteiro: `tools/vintepassos_modelo.mjs`. Os textos: `docs/cap6/textos.md` §17 e `C6_PASSOS`. A sala: `src/scene/rooms/c6vintepassos.ts`; a regra pura:
`src/scene/vintepassosRegra.js`; a parede: `c6parede.ts` (a mesma que se vê da s1); os lances e o corredor de volta: `c6vintepassosFim.ts`.

### 16.1 A regra
Cada arco diz «EM VEZ DE x, y». Passar por baixo dele, a subir ou a descer, troca de lugar as pedras x e y da porta. Às escuras ou riscado, não diz nada. Uma pedra com o Peso (ou o eco dele) em cima não sai do lugar, mas o arco falou na
mesma, e o pulso do ENTÃO parte. Voltar à laje é o julgamento: igual ao começo, nada; certa, abre; outra coisa, a recusa. A suposição a largar: que a subida e a descida se anulam sempre.

### 16.2 As três garantias (sem elas o puzzle fura; cada uma tem o seu teste)
1. **A Casa ouve uma frase de cada vez.** Fila: arco (0,55 s), o pulso dele até chegar, a laje (0,75 s), o julgamento. Sem ela, quem corre abre a porta em 10 gestos, sem Peso, Eco nem NÃO.
2. **O Peso só se pousa na porta de perto.** Arremessado, bate no plano das pedras e cai; a mira não gruda nelas; da escada são 6,7 m, e pousa-se até 3,2 m. Sem isto, o NÃO sobra.
3. **Não se sai da escada sem passar pelos arcos.** Uma guarda de 0,8 m, vazada mas sem falha (a barreira é inteira), conferida a andar em `verify_c6_escadas.mjs --so passos`.

### 16.3 As medidas
| | |
|---|---|
| estados do modelo; portas diferentes que se podem levar ao julgamento | 48 024; 57 |
| solução mais curta | 14 gestos (16 com a espera dos pulsos); 252 ordens, 4 conjuntos de preparos |
| faces necessárias | as seis: sem qualquer uma, não abre |
| a sorte | 1 em 2 380 654 |
| quem testa tudo, na melhor ordem | 57,8 h |
| quem já percebeu o esqueleto e chuta o resto | 1 em 144 |
| arrumações da porta escritas na parede | 1 de 120 |

### 16.4 O momento do julgamento
A laje desce 3,5 cm, com som e um tremor leve, e só depois a porta responde. Cede também na primeira entrada e a quem volta dos degraus. Quem desce a escada ouve primeiro o arco, depois o pulso, e só então a laje.

### 16.5 As mãos
Só a porta tem a lousa-painel («Tocar a porta»): uma pedra, um toque. Com o Peso assente, a lousa fecha-se sozinha, e o mesmo botão recolhe. A estela, o 2º arco e a lamparina vão pela auto-mira. O passo 9 faz-se através do 1º arco, a 1 m dele.

### 16.6 A parede e os lances
As fileiras têm 0,75 m, e as vinte viram vinte lances de 0,75 m: 15 m, da pedra do chão à soleira da fresta, a 38°. Acima da vigésima, a parede repete-as até o teto. As duas da porta leem-se do chão, a 1,9 e a 3,4 m.

### 16.6b Os desenhos
Medidos no PC, a 960 × 540: 113 da entrada, 114 na pior vista da escada, 77 com os lances de fora. A parede escrita é um desenho só; os vinte lances, dois; as sete pedras, catorze.

### 16.7 Depois da porta
O altar racha quando ele passa a porta. O dado volta com a mesma face. Os tempos são os de `textos.md` §17.7. As deixas da música: `ctx.musicaDoAltar('fileira', i, 20)` e `('abre')` (`docs/cap6/som.md` §17). Os marcos: `cap6`, gravado
quando o dado volta à mão (quem carregar depois encontra tudo aberto), e `fim6`, quando a tela «continua» já apareceu.

### 16.8 A volta à s1
Com `cap6`, e só com ele, a fresta da s1 alarga para 1,9 × 7 m a partir do chão, e um corredor de 3 m liga as duas. Antes, a s1 é a que o Pedro aprovou, peça por peça. No mapa do caderno a ligação só aparece com o marco.

### 16.9 O que a arte não pode mudar
- As vergas dos arcos e as letras delas, dos dois lados; o vão entre a laje e os arcos.
- **A guarda da escada é vazada, e os pés dos arcos são finos.** Cheia, a guarda tapava a porta do 2º lance inteiro, e sem ver a troca não há puzzle. O verificador mede-o: das 54 posições na escada, em 50 veem-se seis ou sete pedras; na pior, quatro.
- As pedras da porta soltas e claras contra o ferro: é a troca delas, vista da escada, que ensina a sala.
- O CONFIRMADO da moldura às escuras até a porta abrir. Nenhuma fileira da parede mais clara, maior ou mais gasta que as outras.
- O altar à vista do alto da escada, por cima do muro, sem rachas antes de ele passar.

## 17. O que foi conferido jogando
- **A caixa do pensamento da s4** (refeita com a linha gasta), medida em 844 × 390 e 740 × 360 (toque) e em 960 × 540: a última linha acaba a 71% da altura da tela, e a caixa começa a 80%.
- **O caminho inteiro da entrada** (`verify_c6_jogo.mjs --sala altar`): a frase da s16, o altar, o NÃO no dado, o elevador sem a tela «continua», e, da porta da s14, a pé pelo lago até o
  portão, que sobe sem recarregar o jogo. **De um salto, sem andar:** o trecho entre o alto do elevador e a porta da s14.
- **O toque e o controle** (`verify_c6_maos.mjs`, simulados): mirando 7,5° ao lado no toque e 5° no controle, o dado chega aos alvos pequenos da s1, da s2 e da s3; a lousa
  abre, move e fecha. Um lado do desvio basta para passar no teste: do outro lado pode haver outro alvo mais perto. Falta a mão de verdade num aparelho.
- **As duas salas novas** (`--sala bocafechada`, `--sala amaisnova`): a solução, o erro do dado que fica cravado, a recusa que devolve tudo, o pensamento e a saída.
- **A s5** (`--sala retrato`): a folha, o caderno e o pensamento; as duas lâminas; **o elevador a pé**, para cima, pelos dois corredores até o cais da cidade, de volta e para baixo; a laje que
  vem buscar, em cima e embaixo; o poço que não se entra com ela longe; e o jogo salvo no meio da viagem e no alto.
- **A s6** (`--sala corrente`): o erro de abrir a 1 sem pressa, a recusa que devolve os seis, a solução inteira com arremessos de verdade, a gema, e a sala salva já resolvida. No toque e
  no controle (simulados), a comprida e a 3. A colisão das duas, sem buraco, com a s6 também resolvida.
- **A s7** (`--sala letramiuda`): a leitura que a Casa faz sozinha, o risco que não pega na lei tapada, o par óbvio, a recusa, o dado recolhido no meio de uma leitura, a solução inteira com arremessos de verdade, a saída a pé, e a sala
  salva já resolvida. **Diante da alavanca, o botão do dado puxa** (é a regra do jogo todo: o que está à mão vem primeiro); para recolher o dado, um passo para o lado.
- **A s8** (`--sala fundo`): a cena dele com quem se afasta no meio e com quem não olha; o dado que quica nela; três frases a giz escritas ponto a ponto (VIVER, LEMBRAR, NOME); o ponto; a saída; a volta à sala vazia; e o jogo salvo depois
  da frase.
- **A s9** (`--sala vistacansada`): a parede vazia à luz, a recusa que devolve os biombos, a solução inteira (três biombos empurrados, o frio aceso com o Fogo, duas riscadas com arremessos de verdade), a saída a pé; depois, a constelação e a
  lousa furo a furo, a gema; e a sala salva já resolvida. A colisão, também resolvida, sem buraco.
- **A s10** (`--sala malcontado`): a máquina sozinha, a recusa, as cinco batidas da solução com os cortes por arremesso e pelo eco, a máquina que para com a porta aberta, a saída a pé, e a sala salva já resolvida. A colisão, também resolvida.
- **A s11** (`--sala pescoco`): um engano e a recusa que levanta o castelo, a subida inteira com o teclado e com arremessos de verdade, a corrente, a boca do abismo, a descida ao lago e a volta, o salto do alto para o poço, e a porta.
  A colisão, também resolvida, sem buraco. No toque e no controle (simulados), duas lâminas.
- **A s12** (`--sala papeldeseda`): a tinta de cá e a soma de lá, a recusa que devolve as palavras, a gema inteira, o corpo dentro de uma terceira folha (CINCO CINCO, e o nicho fechado), a solução inteira (as trocas e os riscos com arremessos de verdade), a saída a pé, e a sala salva já resolvida. No toque
  e no controle (simulados): dois riscos, uma troca de palavra e a dos fogos. A colisão, sem buraco.
- **A s13** (`--sala nemninguem`): sem a folha não se passa; o caderno que abre sozinho; a porta que espera e desce; a volta; a ida a pé à s12 e à s14; a s8 vazia depois dela; e o jogo guardado com a folha já no caderno.
- **A s14** (`--sala passocurto`): a chegada a passo, a correr e com o dado longe; quem recua, quem sai da sala, quem corre por fora até à saída, quem está no lugar dele na parede (o jogador, e o eco do dado com o jogador no outro lado: ele espera parado); o jogo guardado antes
  da frase, depois dela e depois de ele ir. O mais perto que os dois corpos ficam: 0,58 m. **As duas, no toque e no controle** (`verify_c6_maos.mjs --sala 'Passo Curto'`, simulados), de ponta a ponta; no toque, o caderno
  fechou-se pelo gancho do teste, e não com o dedo. A colisão das duas, sem buraco.
- **O motor do ENTÃO e o do NÃO**, depois de aprenderem o corte: `verify_entao_jogo.mjs`, `verify_nao_jogo.mjs` e uma sala do capítulo 5 (`verify_c5_jogo.mjs --sala ferrugem`).

## 18. Gema 4 · o segredo de volta em «O Arquivo Alto» (cap. 2, s10) · faixa 4 · `tools/verify_c6_gema4.mjs`

O projeto e o porquê: `docs/cap6/gema4.md`. A regra pura: `src/scene/arquivoVoltaRegra.js`; as peças: `src/scene/rooms/c2arquivoVolta.ts`; a sala: `c2arquivo.ts` (só os encaixes). Link: `?cap6=1&ir=arquivo6`.

### 18.1 Quando acorda
Com `?cap6=1` e o NÃO no dado, a volta é construída; só acorda com a s10 resolvida e ele fora da sala. Sem a chave, ou sem o NÃO, a sala é a publicada: `verify_c6_gema4_jogo.mjs --so igual` compara peça por peça (malhas, cores, caixas,
retângulos, interações), por resolver e resolvida. `verify_c2_arquivo.mjs` passa sem mudar uma linha.

### 18.2 A regra
- Um **descanso** é o dado parado na balança: o de Peso num prato, ou o de NÃO cravado numa tábua (que então não pesa nem conta, e não é cinza).
- Só conta com **cinza nova** desde o último que contou. Cada um desce a laje um de quatro entalhes, certo ou errado.
- No quarto, a Casa julga os quatro: em cada um, os pratos iguais e exatamente duas verdades de pé. O CRIME riscado nunca vale: a lisa confirma quanto ele pesa.
- Errado: a recusa, as doze de pé, a laje em cima. Sair a meio: o mesmo, sem recusa. **A porta da s10 e a s10 resolvida nunca se desfazem.**
- Certo: a janela da laje fica à frente do nicho, e nele há uma tábua de BOATO, que se risca ou se queima. Atrás, a gema.
- O dado do NÃO quica na lei, na lisa, na tábua mais velha e nos rótulos das estantes.

### 18.3 As medidas
| | |
|---|---|
| forma da solução | uma só; 9 filas de cinza, com tábuas equivalentes |
| sem o NÃO | um descanso certo em toda a sala: faltam três |
| equilibra os quatro e não lê a lei | 1 em 377 041; queimando sempre o mínimo, 496 800 filas antes da primeira certa |
| lê a lei e não prevê | 1 em 480; queimando sempre o mínimo, 1 em 17 |
| já sabe que o fim é a resposta velha, e só equilibra | 1 em 10, uns 10 min (**fora da L1; aceite pelo Pedro**) |
| a armadilha | 240 descansos certos com três em cinza; só 12 deixam chegar ao quarto |

### 18.4 O que liga a balança à laje
A laje está nas costas da estela, mas a **cabeça dela passa por cima**: da balança vêem-se 99 cm no alto, depois 75, 51, 27 e 3. Cada entalhe tem o baque da pedra e um tremor curto.

### 18.5 Quem só passa
Logo à entrada, a porta da s10 está aberta e clara, à esquerda, com as lamparinas acesas. As doze de pé leem-se com ela à vista.

### 18.6 Salvar
O marco `arquivo6` guarda a aceitação: quem salvar antes de apanhar a gema encontra a laje em baixo. A tábua do nicho volta a estar lá, e tira-se outra vez. Com a gema apanhada ficam as seis cinzas da resposta velha e o nicho vazio.
Os descansos a meio não se guardam.

### 18.7 O que a arte não pode mudar
- A cabeça da laje acima da estela, clara contra a viga do teto: é o que se vê da balança.
- A janela da laje e o nicho a 1,4 m do chão; os quatro entalhes nos trilhos.
- Nenhuma luz no nicho enquanto a tábua o tapa: a gema só brilha depois.
- A porta aberta à vista da entrada. A vaga vazia e a folha p23 ficam como estão.

### 18.8 O caminho de volta
Andado com a tecla W, a passo (`verify_c6_gema4_jogo.mjs --so caminho`; tempo do jogo, sem se enganar no caminho; a correr é menos):

| trecho | tempo |
|---|---|
| da s12 à s5, para trás: as sete portas passam-se, os degraus também | 37 s |
| da s5 à cabine da Biblioteca (o elevador da cidade incluído) | 32 s |
| a viagem na cabine | 10 a 18 s |
| da Biblioteca ao Arquivo, pela porta nova e pela gaiola da s9 | 33 s |
| **desde a s5; desde a s12** | **1 min 20 s; 2 min** |

**Pendente: a porta nova do Átrio está fechada para quem chega pela cabine.** Só abre a quem vem do lado da s9, e não se guarda; a cabine monta a metade de novo. O último trecho mediu-se abrindo-a com `__bibNova`.
Com ela fechada, vai-se a pé pelo capítulo 1 e pelo 2: 23 salas, 708 m em linha reta, 2,8 min no mínimo, por conta e não andado. O conserto é na Biblioteca, sala publicada, e espera autorização.

**Também pendente, e já no jogo publicado:** as paredes das alas da Biblioteca (`biblioteca.ts`, a linha dos `[x0, z1, x1, z1 + 2]`) não têm altura e barram a passarela de cima. Da passarela não se volta à s9, e a porta alta do Arquivo
só se passa pelo lado do fundo. Quem apanhou a gema não volta por onde veio. Na mesma passarela, a estante do giz deixa 66 cm para um corpo de 60. (26/12: alargado para 89 cm, a ponta da mureta partida, `bibGiz.ts`.)

## 19. A volta ao capítulo 3 · os dois portões de FECHAR · atalho · faixa 2 · `tools/verify_c6_portoes.mjs`

> 26/12. A última volta do orçamento (`planta.md`, «Um retoque no capítulo 3»; `docs/REGRAS_FACES.md` §7). Só com `?cap6=1`. Links: `ir=escada3` (diante do portão do pé) e `ir=ponte3` (na ponte,
> diante do do alto). No navegador: `tools/verify_c6_portoes_jogo.mjs`.

### 19.1 O lugar
A escada de serviço sobe a parede do poço numa volta inteira, 66 degraus, do patamar da porta de «Sempre Embaixo da Luz» (y 2) ao patamar da ponte 5→6 (y 18). Já lá estava, desenhada e fechada nas duas pontas.
Agora anda-se. As medidas e a regra: `src/scene/escadaRegra.js`; os portões: `src/scene/rooms/c3portoes.ts`.

### 19.2 A regra
- FECHAR, sem marca, no pilar ao lado de cada portão, nas duas faces. No do alto, o pilar é o pedestal da balaustrada que já lá estava; no do pé, é um pilar novo, com o mesmo desenho.
- Riscada pelo dado ou pelo eco, o portão corre para dentro da parede. Solta, volta a fechar, a não ser que haja alguém no vão: aí espera (§0).
- **O trinco** está do lado da escada e só se oferece com o portão aberto. Prende-o para sempre (marcos `escada3pe` e `escada3alto`; com os dois, `escada3`).

### 19.3 O que o jogador tem de perceber
Um verbo sem marca numa coisa é o que essa coisa faz: este portão **fecha**. O NÃO nega-o. A palavra vê-se no capítulo 3 e só se lê no 6 (o achado é o da s7). É um atalho e não uma sala: por isso a faixa 2, sem julgamento nem recusa.

### 19.4 Provado
- **A escada:** subida e descida por cinco raios, ponto a ponto: nenhum buraco, nenhum degrau acima de 0,24 m (desce-se a andar até 0,34 m), e cada ponto é de uma sala só.
- **O alcance:** de todos os lugares medidos a até 3 m, dos dois lados de cada portão, a primeira coisa que o dado toca é a palavra.
- **Nunca preso:** todas as situações possíveis (onde ele está, o dado, o eco, os dois portões): 56 sem o eco e 152 com ele. De todas se chega às duas pontas e aos dois portões presos. Em nenhuma o portão fecha com alguém dentro.
- **A ordem do capítulo 3 não se fura:** sem o NÃO, nada se abre. Quem o tem já passou pelos capítulos 3, 4 e 5. As outras cinco faces, arremessadas na palavra, não fazem nada.
- **Sorte:** não há o que adivinhar. Quem arremessa o NÃO na única palavra à vista acerta; é o que se quer de um atalho.

### 19.5 Decisões
- **A escada é de «Sempre Embaixo da Luz» e o patamar do alto é da Varanda** (`Room.minha`, novo no motor). Mudar de sala traz o dado à mão, como sempre: quem risca o do alto ainda na escada e sobe com ele cravado
  vê-o fechar, e risca-o do patamar. Dos últimos degraus o trinco já se alcança.
- **Quem está na escada não cai:** não há parapeito do lado do poço; os pés param a 12 cm da beira.
- **O Escrivão já não atravessa a ponte para quem volta com o NÃO.** Ele leva mais de 20 s a passar e a escada sobe-se em cerca de 10: o jogador podia encontrá-lo a meio da ponte, mais perto do que a tabela de aparições deixa.
- **Posicionar o dado (G) na ponte:** o motor não deixava posicionar nada num corredor. Agora deixa, só com o NÃO na mão e só em cima de uma palavra riscável.
- **O mapa:** o caminho aparece nos dois andares quando os dois portões estão presos. O mapa guardado da outra metade (`mapa_metades.json`) só o terá depois de se correr o `bake_mapa.mjs`.

### 19.6 O que a arte não pode mudar
A palavra nas duas faces de cada pilar, à altura em que está; o vão livre de 1 m; o trinco à vista de quem entra na escada; os 66 degraus e o patamar.
