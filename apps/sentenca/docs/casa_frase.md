# A Casa que vira frase (proposta do `cenografo`, teste de arte)

> Ideia do Pedro: «quando estiver chegando no último capítulo, ou no penúltimo, fazer como se toda a casa estivesse se transformando nos textos;
> como se a casa estivesse quebrando a própria realidade e se transformasse na frase, na sentença».
> Teste: `?vitrine=casafrase` (o começo) e `?vitrine=casafrase&fase=2` (avançada), `src/scene/rooms/casafrase.ts`. Fora do jogo.
> Capturas: `capitulos/casa_frase_1.png` e `capitulos/casa_frase_2.png` na pasta de rascunho da sessão (1600×900).

## O que o teste mostra

Uma galeria de cantaria do jeito do capítulo 1 (abóbada de berço de aduelas, arcos de pedra lavrada sobre pilastras, lajes no chão, um braseiro
aceso), montada **bloco por bloco**, e cada bloco tem um "quanto já se desfez":
- **inteiro**; perto da frente da dissolução, as **juntas acordam**: um símbolo raso aparece na face da pedra, ainda preso nela;
- **soltando**: o bloco sai da parede para dentro, gira um pouco, escurece, com o símbolo na face;
- **só o símbolo**: a pedra some e fica o glifo, solto no ar, indo para o meio da galeria e para o fundo, respirando devagar (no shader).
- **Atrás da pedra não há terra nem rocha: há linhas da sentença**, fileira sobre fileira, nas paredes, na abóbada e embaixo do chão. A parede
  era escrita o tempo todo. As linhas seguem retas para o fundo e a perspectiva as junta num ponto de luz branca: o centro.
- **O fogo fica.** O braseiro continua aceso numa ilha de lajes (é a chama que o jogador carrega; o laranja nunca sai da paleta).
- No 2º momento, **uma linha só, dourada e inteira**, atravessada no meio do redemoinho: a Casa lendo em voz alta a frase que vai para o centro.

**1º momento** (paleta do 6 com sete tons da pedra do capítulo 1 que ainda resistem): perto de quem olha, a galeria está inteira; no meio, as
juntas e os primeiros blocos; no fundo, a abóbada já aberta em escrita. **2º momento** (paleta do 7, a pedra já cinza): quase tudo é glifo no ar; o
que sobra de pedra é a moldura perto de quem olha (blocos que já são "dados" com um símbolo na face), a ilha do braseiro, um arco e dois tocos de
pilastra.

**A gramática não se confunde:** a escrita que a Casa vira é a **cal branca** das escritas comuns (nada ali se acende: não é o marfim das
frases acendíveis); o **dourado** aparece uma vez só, longe da mão, como "a Casa falando"; nenhuma brasa, nenhum soquete. As palavras são as sete
linhas da acusação (Parte C, do narrador), só como desenho.

## Onde entraria (recomendação)

**No começo do capítulo 7, na sala 1, «A descida»**, com um prenúncio no 6:
1. **Capítulo 6, só nos estratos:** as lâminas de rocha já têm linhas de escrita correndo como camadas (o quadro do cap. 6). Nada se mexe; a
   rocha só "é" escrita. **Menos** na s13 (a folha dela: "aqui não tem desenho, nem marca, nem ninguém") e na s14 (o limiar liso): ali tudo liso
   e mudo, para a folha ser verdade e para a calma antes de cair.
2. **Capítulo 7, s1, A descida:** o caminho para o centro se abre (F6 s15) e, enquanto ele desce, a Casa **lembra a si mesma** (a cantaria da
   borda, os arcos, um braseiro: as formas dos capítulos que ele atravessou, em ordem, mais pobres de cor a cada lance) e **se desfaz em frase**
   na frente dele, como no teste: primeiro as juntas, depois os blocos, depois tudo. Ela está lá em cima na mureta (F7), olhando para baixo.
3. **Capítulo 7, s2, O Juiz:** tudo o que se desfez chegou ao centro como as **sete linhas** que "passam diante dele, uma a uma" (F7). A sala é
   lisa de novo (o quadro do cap. 7): a frase foi lida; só sobraram as duas marcas.

Por que não espalhar pelo capítulo 6 inteiro: o 6 é de puzzle (Atravessar) e a arte precisa **enquadrar e silenciar**; paredes se desfazendo em
glifos em sala de puzzle virariam ruído e pista falsa (o jogador tentaria ler cada símbolo solto). No 7 não há puzzle até a parede lisa: a
transformação pode ser o espetáculo.

## Como se liga à história

- **É a escada das formas (B4) aplicada à Casa.** Quem fica na Casa perde a forma e vira escrita: ela vira glifo, o Contador vira riscos, o Juiz
  vira só as duas marcas. **A Casa é a mais antiga de todas**: é uma pergunta desde o Juiz («ALGUÉM ACENDER CASA ?»). No centro ela mostra o que
  é: só a sentença.
- **A arte já anda para lá** (§9): construído → escavado → polido → liso, "quanto mais fundo, menos mão humana". A casa-frase é o último degrau:
  sem pedra, só escrita, e depois a parede lisa.
- **A Casa nunca parou de rolar** (B1: o sonho da mão que sacode): a realidade dela "quebrando" é o lance que nunca terminou, chegando ao fim.
- **Ninguém explica** (a economia da história, A9): nenhum texto novo é necessário; o jogador que leu a Parte C reconhece as linhas.
- **Cuidado:** a imagem não pode dizer "a Casa é um dado" (G3: essa ideia o jogador tem de ter sozinho para o final secreto). Por isso os
  blocos viram **glifos**, nunca pontos de dado arrumados em faces, e o ponto de luz do fundo é um, sem número.

## O que falta para virar sala

- O **tempo**: no teste os dois momentos são estados parados; na sala, a dissolução anda com o jogador (o `dissolve` por bloco já é uma função
  do lugar; basta somar o tempo ou a distância percorrida). Os blocos são duas malhas instanciadas por textura e os glifos uma malha só: dá para
  animar milhares no shader, como a poeira (§100).
- O **som** (para o `sonoplasta`): a pedra que se solta sem cair, a cal que risca sozinha.
- O **chão**: no teste o jogador não anda (o chão do fundo some); numa sala, as lajes dissolvem por último e só onde ele já passou, ou ele anda
  em cima das linhas de baixo (a frase como chão).
- **Desempenho no celular não medido** (o teste tem ~1.600 blocos e algumas centenas de glifos; parecido com uma sala grande de hoje).
- [DECIDIR] (do Pedro): a recomendação acima (prenúncio no 6, transformação na descida do 7) ou a transformação já no fim do 6.
