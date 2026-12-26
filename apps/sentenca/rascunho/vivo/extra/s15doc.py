p='docs/cap6/textos.md'
s=open(p,encoding='utf8').read().rstrip('\n')
def t(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
t("a da sala 15 entra com ela","a da 15 na §17") if "a da sala 15 entra com ela" in s else t("a da sala 15 entra","a da 15 na §17; entra")
t("**Proposta, para quando a s15 for feita:** só frases","**Fechado na §17.3 (as vinte fileiras, por ordem).** Só frases")
s+='''

---

## 17. A sala 15 · «Fim da Linha» (chave «Vinte Passos») · o último altar · 26/12
O puzzle é o de `s15_projeto.md`. **Todas as frases da sala estão num lugar só: `C6_PASSOS`, em `src/story/c6textos.ts`;** o bloco `SALA` copia dali.

**O que a sala tem de deixar:** o altar que sempre deu alguma coisa não dá nada. Depois, a parede dá-lhe um caminho, e o caminho vai para onde ele começou.

### 17.1 A porta: ficam as palavras todas

| | glifos | pt | en | es |
|---|---|---|---|---|
| ao chegar | `escuro ir fogo vir` | O escuro vai, o fogo vem. | Dark goes, fire comes. | La oscuridad se va, el fuego viene. |
| certa | `fogo ir escuro vir` | O fogo vai, o escuro vem. | Fire goes, dark comes. | El fuego se va, la oscuridad viene. |
| a 2ª, sempre | `sino dizer tempo` | O sino diz a hora. | The bell tells the time. | La campana da la hora. |

- **É a frase certa para este ponto.** Ao chegar, a porta diz o que ele fez o jogo inteiro: entrou no escuro e trouxe fogo. A Casa só abre ao contrário.
- **Com o sino embaixo, é uma hora do dia:** a noite cai. Não é ameaça, e não é sobre ele: não tem VOCÊ, CASA, SENTENÇA nem culpa.
- **Não empurra um final.** O fogo que vai pode ser a Casa que se desfaz (Absolver), e o escuro que vem, a pena (Cumprir): lê-se para os dois lados, e nenhum dos dois é o que a porta pede.
- **O que vem atrás dela é luz.** A Casa confirma que o escuro vem, e pouco depois abre-se a porta da luz. Ninguém o comenta.
- **As duas frases ele já as leu,** cada uma numa lâmina onde o dado quicou: a do sino na s2, a do fogo na s10. A parede confirma o que ele pode lembrar.
- **O CONFIRMADO da moldura fica apagado até a porta abrir.** Aceso por cima da frase errada, a Casa confirmava uma coisa falsa. Só acende no julgamento: antes, não diz se está certo.
- **As frases do meio** (todas as arrumações das cinco palavras) não dizem nada proibido. A mais estranha, `sino dizer escuro`, é bonita e não faz mal.

### 17.2 Os arcos e a estela: EM VEZ DE vem primeiro

| onde | glifos | pt | en | es |
|---|---|---|---|---|
| 1º arco | `trocar dizer tempo conf` | Em vez de dizer, o tempo. | Instead of saying, time. | En vez de decir, el tiempo. |
| 2º arco | `trocar tempo sino` | Em vez do tempo, o sino. | Instead of time, the bell. | En vez del tiempo, la campana. |
| 2º arco, depois da Troca | `trocar tempo fogo` | Em vez do tempo, o fogo. | Instead of time, fire. | En vez del tiempo, el fuego. |
| arco entaipado | `trocar tempo escuro conf` | Em vez do tempo, o escuro. | Instead of time, the dark. | En vez del tiempo, la oscuridad. |
| estela | `trocar fogo sino` | Em vez do fogo, o sino. | Instead of fire, the bell. | En vez del fuego, la campana. |
| estela, depois da Troca | `trocar sino sino` | Em vez do sino, o sino. | Instead of the bell, the bell. | En vez de la campana, la campana. |

- **Nenhuma palavra mudou, só o lugar do EM VEZ DE:** à frente, e não no meio. É a regra da língua (`LINGUA.md`) e a forma da linha 4, `trocar alguem voce`, que ele leu no altar do capítulo 4 e na tábua dela.
- **Para o enigmista:** o EM VEZ DE é da moldura, não é casa da Troca. Só as duas palavras depois dele se tocam. A ordem delas não conta para a regra, e por isso a prova fica igual.
- **ESCURO são dois símbolos** (LUZ e O CONTRÁRIO). A pedra dele tem de os levar juntos, para continuar a ser uma pedra só.
- **«Em vez do sino, o sino»** não faz nada, e é verdade. Fica: é a única graça da sala.

### 17.3 A parede do fundo: as vinte fileiras, de baixo para cima

| fileira | glifos | | fileira | glifos |
|---|---|---|---|---|
| 1 | `todos ir conf` | | 11 | `todos ir conf` |
| 2 | `n2 pequeno igual grande conf` | | 12 | `n1 mais n1 igual n2 conf` |
| **3** | **`sino dizer tempo conf`** | | **13** | **`sino dizer tempo conf`** |
| 4 | `n1 mais n1 igual n2 conf` | | 14 | `tempo ir conf` |
| **5** | **`fogo ir escuro vir conf`** | | 15 | `alguem vir depois conf` |
| 6 | `alguem vir depois conf` | | 16 | `dizer igual fazer conf` |
| 7 | `tempo ir conf` | | 17 | `n2 pequeno igual grande conf` |
| 8 | `dizer igual fazer conf` | | 18 | `n1 mais n1 igual n2 conf` |
| 9 | `n2 pequeno igual grande conf` | | 19 | `todos ir conf` |
| **10** | **`fogo ir escuro vir conf`** | | 20 | `tempo ir conf` |

- **São as oito da §3.3,** com a tradução de lá: tudo o que a Casa confirmou pelo capítulo, junto. Nenhuma é nova.
- **Nada aponta para as duas da porta:** vêm duas vezes, e quatro das outras vêm três; nunca estão juntas; a do sino está **embaixo** da do fogo, ao contrário da porta. Nenhuma fileira tem mais luz, outra cor ou letra maior.
- **São as únicas duas que cabem na porta** com as pedras que há. É a dedução da sala, e ninguém a diz.
- **As oito de baixo têm cada uma a sua vez,** para tudo o que é preciso se ler do chão. A 5ª fica a uns 6,4 m: a letra tem de se ler dali, também no celular.
- **Uma frase por fileira,** repetida ao longo dela com um vão largo. Hoje a vista pela fresta, na s1, mistura três frases em cada linha (`c6papelempeArte.ts`, `paredeDoFundo`): quando a s15 existir, tem de ser a mesma parede.

### 17.4 As palavras: todas ensinadas
TEMPO, SINO, DIZER e ESCURO no capítulo 1 ao 4; EM VEZ DE no 3; IR, VIR e FOGO no 5 (s7, s11 e s14). Conferi por programa, pondo-as na conta da última sala: só VIR faltava, e é da lista, não do jogo. **`tools/c6_lingua.mjs` não tem o achado de VIR**
(cap. 5, s11, o biombo de `c5quemvemla.ts`): sem essa linha, o verificador vai acusar a s15.

### 17.5 O que a sala não diz
- **LANÇAR não se forma:** IR está na porta e na parede, mas DADO não está escrito em lugar nenhum da sala. Fica assim: nem num rótulo em glifos, nem no chão.
- **Sem VOCÊ, CASA, NÃO, DE NOVO, BOATO ou PERGUNTA** antes do altar. No altar, só a linha 6.
- **A linha 6 é giz:** o dado quica nela, com qualquer face. Nenhuma linha dele se risca antes da parede lisa.

### 17.6 O nome, a legenda, o título, o pensamento

| | pt | en | es |
|---|---|---|---|
| nome | Fim da Linha | End of the Line | Fin de la Línea |
| legenda | Escrito até o teto. | Written up to the ceiling. | Escrito hasta el techo. |
| pensamento | Voltou igual. | It came back the same. | Volvió igual. |
| cartão de fecho | O Silêncio | The Silence | El Silencio |
| a tela | Continua no capítulo sete | To be continued in chapter seven | Continúa en el capítulo siete |

- **A legenda** vem depois de duas salas sem nada escrito. É o que se nota ao entrar.
- **O título dos autos: PARA (`para`),** a giz, por cima da entrada. Não é palavra da porta, dos arcos nem da parede. Ainda não se lê.
- **Um pensamento só,** o do altar. Nenhum ao ler a linha 6, com a porta, com os degraus, com a luz nem ao chegar à sala 1.
- **Os rótulos** são os de sempre: «Empurrar a pedra», «Pôr o dado». A lousa: «Tocar a porta» / «Touch the door» / «Tocar la puerta»; no 2º arco, «Tocar o arco» / «Touch the arch» / «Tocar el arco»; na estela, «Tocar a pedra» / «Touch the stone» / «Tocar la piedra».

### 17.7 A cena, batida por batida
**Antes de pôr o dado, ele está solto.** A pedra do altar racha quando ele passa da porta (não antes: o altar vê-se do alto da escada). Empurra-a; a linha 6 está a giz no tampo; o dado diz `eu dentro` · `voce esperar`, como nos outros cinco.
**O fundo do nicho é liso.** Nos outros havia uma palavra talhada lá dentro.

| nº | s | o que se vê e o que se ouve |
|---|---|---|
| 1 | 0 a 4,4 | «Pôr o dado». As faixas. O dado entra, com a face que ele tinha na mão |
| 2 | 4,6 a 5,2 | A pedra fecha-se |
| 3 | 5,2 a 8,6 | **Nada.** Sem luz nas frestas, sem tremor, sem sinos. O mesmo tempo dos outros altares, em silêncio |
| 4 | 8,6 a 11,2 | A pedra abre-se. O dado sai **com a mesma face**, sem brilho |
| 5 | 11,7 | De novo na mão. Dá uma volta devagar, a olhar para si, e para. Nenhum balão |
| 6 | 12,7 | **«Voltou igual.»** |
| 7 | 15,0 | Silêncio, 0,9 s |
| 8 | 15,9 | **A 1ª fileira sai da pedra. A música começa com ela, na mesma nota.** O olhar vira-se para a parede, em 0,9 s |
| 9 | 17,1 | Já saíram quatro. O olhar não sobe com elas |
| 10 | **18,3** | **O jogador tem o controle.** As faixas saem |
| 11 | até 23,9 | As outras saem sozinhas, uma a cada 0,4 s, até lá em cima: vinte |
| 12 | 23,9 a 25,5 | Com a última, a fresta alarga, 15 m acima. Ao mesmo tempo a porta do norte abre, e a luz atravessa o chão até o altar |
| 13 | 25,5 | O cartão «UM ZERO · O Silêncio», com a linha 6, assim que ele andar 1 m. Dura 11,2 s, por cima do jogo |

- **18,3 s sem controle.** 11,7 são os do ritual que ele já conhece; só 6,6 são novos.
- **O passo 3 é a cena.** Se for mais curto que nos outros altares, parece defeito; com um som qualquer, parece que aconteceu alguma coisa.
- **O olhar não vai à fresta nem à porta da luz.** Que ele deu a volta, descobre-o ao subir. A luz no chão chama sozinha.
- **Quem sobe logo** não apanha a parede parada: se chegar perto da última fileira que saiu, a seguinte sai já. Nenhuma sai por baixo dos pés dele.
- **O cartão espera a última fileira,** para não ficar por cima da subida. A nota grave do cartão da abertura não toca aqui: já há música.

**A música.** Entra no passo 8 e nunca antes, nem com «Voltou igual.»: a Casa cala-se com ele, e depois responde. Uma nota por fileira, a subir: a do capítulo 5 era uma descida, degrau por degrau, e esta sobe os vinte. Quando a fresta alarga, o tema do jogo, uma
vez. Segue com ele pelos degraus e pelo corredor da luz, e baixa ao voltar à s1, que continua sem música. Sem o cravo do Escrivão. **Ainda não está composta** (`som.md` §6): é do `sonoplasta`, e o Pedro ouve.

### 17.8 O que o caderno guarda
Nas Conversas, no lugar «Fim da Linha», dois trechos:

| quadro | glifos | entra quando |
|---|---|---|
| `silencio-a` | `eu dentro` · `voce esperar` | o dado o diz |
| `silencio-b` | `voce atravessar dizer atravessar boato` (Dizem que você não disse não. / They say you didn't say no. / Dicen que no dijiste que no.) | ele lê a linha no tampo |

**Diferença dos outros altares:** as fichas dos capítulos 2 a 5 guardam só o que o **dado** diz, e acabam na palavra nova; as linhas 1 a 5 não estão nas Conversas. Aqui não há palavra nova, e no lugar dela fica a linha. A linha não é fala: a sala tem de chamar
`diary.hearTalk(C6_PASSOS.linha, 'Vinte Passos')`.

### 17.9 A tela do fim
Atrás da porta da luz, ao entrar no corredor claro: «Continua no capítulo sete», com «Continuar explorando», uma vez (o marco `fim6`). **Só depois de o cartão ter saído:** do altar ao corredor são uns segundos, e os dois ao mesmo tempo tapam-se.
- **Um engano à espera:** embaixo, a tela diz se ele achou todas as gemas do capítulo. O jogo conta três no 6, e a quarta (Arquivo Alto) ainda não existe. Quem tiver as três lê «Você achou todas as gemas escondidas.», e deixa de ser verdade quando ela entrar.

### 17.10 Para o enigmista
1. **O altar não tem o modo sem face.** `makeAltarEco` (`c2altareco.ts`) e a cena do motor (`startAltar`, `scene.ts`) põem sempre uma: o glifo no fundo, a luz, os sinos, o brilho, a alegria do dado, a palavra dita duas vezes, `voce abrir livro`, o botão do caderno a
   pulsar e a placa. Aqui, nada disso. Ficam a pedra, a linha, as duas falas de antes e o tempo.
2. **As fileiras e os degraus não batem certo no esboço.** As vinte fileiras vão de 2,2 a 22 m de altura, mas a fresta começa a 15: só treze ficam abaixo dela. Se cada fileira sair à sua altura, a escada tem treze lances, não vinte. Ou as fileiras ficam mais juntas
   embaixo, ou as de cima descem. Para o texto, o que conta é cada lance levar a frase da sua fileira, inteira, na frente.
3. **Os marcos** `cap6` e `fim6` já estão em `progress.ts`.
4. **Quem carrega o jogo entre o altar e o cartão** encontra tudo aberto, sem o pensamento e sem o cartão. Aceito: são poucos segundos.

### 17.11 A leitura às cegas
Fiz eu; falta a de alguém de fora.

| o que se entende sem ler | o engano possível | o que faço com ele |
|---|---|---|
| pôs o dado e não aconteceu nada | «é defeito» | o pensamento diz que ele também reparou, e logo a seguir a parede mexe-se |
| a parede virou escada | «a saída é só por ali» | a luz no chão mostra a outra |
| o escuro vem, e veio luz | «errei a porta» | a porta abriu, e a marca acendeu |
'''
open(p,'w',encoding='utf8').write(s)
