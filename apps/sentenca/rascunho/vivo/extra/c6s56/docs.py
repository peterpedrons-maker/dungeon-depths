f='docs/cap6/puzzles.md'; s=open(f,encoding='utf8').read()
s=s.replace("e s4 «A Mais Nova» («Quarto de Hóspedes»)\n",", s4 «A Mais Nova» («Quarto de Hóspedes»), s5 «Retrato» («Natureza-Morta») e s6 «Corrente de Ar» («Horário de Visita»)\n",1).replace("(«Bico Calado») , s4","(«Bico Calado»), s4")
novo='''## 7. s5 · «Retrato» · respiro, sem puzzle · `tools/verify_c6_retrato.mjs`
Entra-se pelo oeste, num terraço 1 m acima do chão que vai até o canto do noroeste. Quatro degraus baixos descem para a sala. A saída, no leste, está aberta.

### 7.1 O que há
- **O mural**, na parede do norte: a mesma pessoa pequena, grande e velha, e o glifo **VIDA** ao lado. É o achado da palavra (graybox: três figuras chatas).
- **A folha p45**, ao pé dele. Lida a folha e fechado o caderno, o pensamento «Foi a primeira coisa que me perguntaram.», uma vez no jogo (marco `vida6`).
- **Duas lâminas** na metade do sul, uma baixa (EU PEQUENO MEMÓRIA) e uma até o teto (ELE GRANDE AGORA). Riscam-se e não fecham nada; ficam a mais de 10 m do mural.
- **A pergunta VIDA (q26)** já está ligada ao corredor 5→6.

### 7.2 O elevador da cidade
No canto do noroeste do terraço, um corredor curto e uma laje de 3 m num poço. Sobe 35 m, de -133 a -98, em 15 s, e dá num corredor de 8,5 m até o corredor do cais (entre a cidade e
a s1 do capítulo 5). A regra é a do elevador da s16 do capítulo 5:
- sai sozinha com quem fica em cima 0,9 s; chegada, só sai de novo depois de ele descer dela;
- vem buscar quem espera à boca do poço, em qualquer dos dois andares;
- o vão do andar em que ela não está não se passa, nem de fora nem de dentro: não há como cair no poço;
- **na primeira subida**, a 5 m do alto, a laje que tapa o vão no corredor do cais sai do caminho, para sempre. É o marco `cidade6`, que se salva;
- salvo no meio da viagem, volta-se em cima da laje, e ela segue.

**O gancho da 4ª história** é esse mesmo marco: `story/conto.ts` ainda não o lê, e nada toca.
**Onde se lê, no lado da cidade, que ali é um elevador:** do vão do corredor do cais, em linha reta, vê-se a boca do poço com luz quente, as duas correntes na vertical e o contrapeso de
ferro, que desce quando a laje sobe. Antes de aberto, o vão é parede lisa.
**No motor:** a ligação `cidade6` é da s5; a ponta de cima e a laje estão em `c4osqueficaram.ts`, só com `?cap6=1` e a s5 na planta. Tudo na mesma metade do mundo.

### 7.3 O que a arte não pode mudar
- O poço, os dois vãos (1,9 m) e a altura das duas pontas; nada sólido em cima da laje.
- A linha de vista do corredor do cais até as correntes e o contrapeso.
- Uma pessoa só no mural, sem sol, lua nem ninguém deitado (`textos.md` §8.1).

## 8. s6 · «Corrente de Ar» · os ecos como peça · faixa 3 · `tools/verify_c6_corrente.mjs`
A regra deles é um arquivo só (`src/scene/visitaRegra.js`), usado pela sala e pelo verificador.

### 8.1 O que se vê
Entra-se pelo oeste, 2 m acima do chão, num corredor comprido. Uma lâmina corre ao longo dele, de ponta a ponta (a **comprida**). Atrás dela, a sala é cortada por quatro lâminas
atravessadas, do fundo para a porta: a **1**, a **2**, a **3** (só no meio e no leste) e a **4** (só no oeste). A porta é no sul: **ABRIR TODOS ENTÃO ABRIR PORTA CONFIRMADO**.

**Seis ecos**, dois por faixa (oeste, meio, leste), cada um parado com a mão numa lâmina. Veem-se também através da pedra, mais fracos.

| faixa | no começo |
|---|---|
| oeste | um ao sul da 1; outro ao sul da 2 |
| meio | um ao sul da 1; outro ao sul da 3 |
| leste | um ao sul da 1; outro ao **norte** da 3 |

### 8.2 A regra deles (toda à vista)
1. Anda em linha reta. Diante de uma lâmina, para e espera.
2. A lâmina deixa de ser: ele passa, e vai até a próxima. Quando ela volta, ficou do outro lado.
3. Diante da parede da sala, dá meia-volta.
4. **Dois que se dão de frente param, e ficam.** Se foi no lugar de uma lâmina, ela não volta mais: há gente nela (`REGRAS_FACES.md` §4.1, regra 4).

Não têm corpo para o jogador: nenhum tapa uma passagem.

### 8.3 As ideias, e as suposições que caem
- **«Só eu atravesso».** Eles também passam, e ficam presos do outro lado.
- **«A parede sempre volta».** As cinco têm de estar abertas ao mesmo tempo, e ele só risca duas. As outras três, quem segura é a gente.
- **O tempo de recolher faz parte da resposta.** Recolher logo prende os três atrás da 1; esperar que todos parem os devolve ao lugar.

### 8.4 A solução
O raciocínio: cinco lâminas, dois riscos: três ficam com a gente, uma por par.
- **O par do oeste só se dá de frente na 1.** O de baixo está virado para o norte e encontra o de cima ali; se passarem juntos, nunca mais se separam. Então a 4, que só tem gente do
  oeste, é de um risco. A comprida, onde ninguém anda, é do outro.
- **O leste fica com a 3 e o meio com a 2.** Ao contrário não dá: para chegar à 2, o do leste teria de dar a volta e passar de novo pela 3, e com ela aberta o do meio também sobe.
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

### 8.5 Os erros prováveis
| o que faz | o que acontece |
|---|---|
| abre a 1 e espera | os três passam, dão a volta e voltam ao lugar: nada mudou |
| começa pela 2 | os dois do oeste ficam lado a lado, do mesmo lado da 1, e andam juntos dali em diante |
| abre a 3 sem pressa | o do leste volta para o norte dela: a faixa do leste fica como estava |
| deixa dois se acharem longe das lâminas | param no meio da sala, e aquele par já não segura nada: só recomeçando |
| tenta a porta com quatro abertas | a Casa recusa, e cada um volta ao seu lugar |

### 8.6 A sorte e a força bruta (medidas)
- **Um fim só** serve: 873.085 situações vistas (o dado, o eco, o jogador de pé dentro de uma lâmina e recolher a qualquer hora). A ordem calma mais curta também é uma só: **1, 2, 1, 3, 2, 3**.
- **Ao acaso:** seis lances quaisquer, com tempos quaisquer, acertam cerca de 1 vez em 1.000 (há 972 ordens de seis).
- **À força, já sabendo todas as regras** e anotando tudo: 438 situações antes da que serve, cerca de **5,8 h**, contra ~25 min de pensar (14 vezes; os tempos por lance são estimativas).
- **As meias-ideias:** quem acha que os ecos são enfeite abre 2 de 5; quem entende tudo e só recolhe depois de todos pararem chega a 4 de 5, e nunca a 5.
- **As janelas:** 5 s no passo 2 e 12 s no passo 5; as outras não têm pressa. A âncora é a própria gente, que se vê andar.

**A régua:** I 3 · O 2 · M 3 · Inf 1 · F 3 = **12**, faixa 3, no alto dela. (O objetivo está escrito na porta, por isso O 2.)

### 8.7 Nunca preso
A comprida dá para todas as celas e risca-se de qualquer uma; as outras também. O corredor da entrada liga tudo. Se um par se perdeu, a porta recusa e a sala recomeça.

### 8.8 A gema 1 (o segredo)
No canto do sudoeste, no fim do corredor da entrada, uma lâmina baixa com a marca: **TODOS IR CONFIRMADO**. O dado quica nela. Atrás, através da pedra, vê-se um sétimo eco, sentado: esse
não vai a lugar nenhum. A frase não é verdade.
1. Entre no canto pelo lado: com a **comprida** riscada, da faixa do oeste, ao sul da 4.
2. No avesso, a mesma frase tem dois lugares lisos: **TODOS ▢ ▢ IR CONFIRMADO**. Escreva a giz **MENOS UM** (também servem MENOS ELE e MENOS ALGUÉM).
3. Ele aponta para o nicho, e o nicho se abre.

A porta não olha para o segredo, nem o segredo para a porta; errar as palavras não recomeça a sala (ele só faz que não com a cabeça). São 174 × 174 pares de palavras para 3 que servem.
A forma já foi vista: na s1 há uma lâmina com MENOS UM.

### 8.9 O orçamento
**Feito:** os ecos como peça, a gema 1, o gancho do sino da 5ª história (marco `visita6`, ao abrir a porta; nada o lê ainda).
**Uma lâmina a mais que em `textos.md` §3.4:** são cinco riscáveis, e o narrador deu quatro frases. A comprida traz uma **provisória**, ELE VIR EU IR.

### 8.10 O que a arte não pode mudar
- O lugar das cinco lâminas, dos dois batentes e das três faixas; as faixas livres de qualquer coisa sólida.
- **Ver os seis, sempre, através das lâminas:** é a informação toda da sala. Com a pedra opaca, o puzzle vira adivinhação.
- Ver para que lado cada um está virado, e a mão na lâmina em que espera.
- Nada que marque uma lâmina «presa» por um par além dos dois nela.
- A lâmina baixa com a mesma cara das que têm a marca; os dois lugares do avesso à altura do braço, sem nada na frente.

## 9. O que foi conferido jogando'''
assert "## 6. O que foi conferido jogando" in s
i=s.index("## 6. O que foi conferido jogando")
resto=s[i+len("## 6. O que foi conferido jogando"):]
s=s[:i]+novo.replace("## 7. s5","## 6. s5").replace("### 7.","### 6.").replace("## 8. s6","## 7. s6").replace("### 8.","### 7.").replace("## 9. O que","## 8. O que")+resto
open(f,'w',encoding='utf8').write(s)
