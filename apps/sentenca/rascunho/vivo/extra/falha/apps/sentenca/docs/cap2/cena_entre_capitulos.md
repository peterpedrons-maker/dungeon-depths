# A passagem entre capítulos · do 1 para o 2 (proposta do `narrador` para o Pedro aprovar)

> Pedido do Pedro: "acho que entre capítulo pode ter algum tipo de cutscene, sabe? Seria legal isso." **Nada daqui está no código.** Nada mudou em
> `HISTORIA.md`, `DESIGN.md` nem nos arquivos do jogo. Esta é a passagem do capítulo 1 para o 2, pensada como **molde** para as próximas (2→3,
> 3→4…). Onde algo depende de outro está marcado **[cenógrafo]**, **[sonoplasta]**, **[motor]** ou **[música]** (a música é do Pedro). As
> decisões do Pedro estão juntas no fim, na seção 10, marcadas **[DECIDIR n]**.
>
> Regras seguidas: o mundo só em glifos, com ids que já existem e palavras já ensinadas no capítulo 1. O jogador fala pouco: no máximo um
> pensamento na passagem. Nenhuma pista nova sobre o Escrivão (cap. 1 e 2: força 1 no máximo, `HISTORIA.md` E2). Nenhuma fala empurra um final.
> A linha 2 da acusação não aparece antes da s18. Nada mostra que a Casa é um dado (é a ideia do final secreto, que ninguém dá, G3).

---

## 0. Resumo

| | Opção A · «A Casa pende» | Opção B · «O que ficou aceso» |
|---|---|---|
| duração | ~35 s | ~50 s |
| o coração | a Casa se mexe inteira (as correntes do poço de carga balançam e voltam ao prumo); o cartão de fecho com a linha 1; a descida; o cartão de abertura | tudo da A, e no meio da descida ele olha para cima e vê, lá no alto, o fogo de todas as salas que acendeu: «Acendi tudo o que encontrei.» |
| pensamentos | nenhum (o da s1 continua na s1) | um (o da s1 vem para cá) |
| Escrivão | não aparece | não aparece |
| dado | só gesto: recua no tremor, a mão afunda com o peso | o mesmo, e olha para cima com ele |
| custo | quase tudo já existe no motor | mais um cenário pintado (as aberturas acesas lá no alto) e os cartões desenhados na parede |

**Recomendo a B, sem o plano de fora (B.2), feita em duas etapas.** A 1ª etapa (o tremor e o cartão de fecho) dá para ligar já, no fim da
demonstração de hoje. A 2ª (a descida, o olhar para cima e o cartão de abertura) entra junto com a s1.

---

## 1. O que a passagem tem de fazer

1. **Fechar o ato.** O capítulo 1 inteiro foi acender, e a linha 1 diz que é disso que o acusam («VOCÊ ACENDER CASA BOATO»). A passagem deixa as
   duas coisas uma diante da outra e não diz se ele é culpado (B9: "Cumprir é verdade").
2. **Virar a página.** A Casa se mexe inteira, como já acontece hoje no som (`fanfare`). Agora isso também se vê.
3. **Descer.** Mais fundo, mais frio, menos luz de fora (`DIRECAO_DE_ARTE.md` §9). E o Peso, que ele acabou de ganhar, se sente na mão.
4. **Abrir o capítulo novo sem contar nada dele.** Só o nome e o primeiro quadro.
5. **Não roubar nada das cenas do capítulo 2.** A s9 ("Desta vez, perto.") depende de ele não ter visto o Escrivão desde a Galeria. A s15 é a 1ª
   vez que ele vê os autos sendo escritos (D2.4). A s18 é onde a linha 2 se lê.

---

## 2. O molde (as peças fixas de toda passagem)

Toda passagem tem as mesmas sete peças, sempre nesta ordem. Muda o conteúdo de cada uma (seção 9).

| # | peça | o que é | no 1→2 |
|---|---|---|---|
| 1 | **o gatilho** | onde hoje está o `exitReached`: o jogador passa a última porta do capítulo | o patamar no fim do corredor do Tribunal |
| 2 | **a Casa pende** | o tremor e **uma coisa pendurada** que deita e volta ao prumo: mostra que o chão inteiro se inclinou, sem dizer nada | as correntes do poço de carga |
| 3 | **o cartão de fecho** | o número e o nome do capítulo que acaba, e a linha da acusação dele a giz | UM · O Ato · «VOCÊ ACENDER CASA BOATO» |
| 4 | **o que ficou** (só na B) | um olhar para trás, para o que o capítulo deixou | o fogo lá em cima |
| 5 | **a descida** | o caminho até o capítulo novo; a paleta muda no meio, com a dissolução pontilhada | a escada de carga, do arco à verga |
| 6 | **o cartão de abertura** | só o número e o nome do capítulo novo, nunca a linha dele | DOIS · A Medida |
| 7 | **a chegada** | abre do preto na 1ª sala; depois a legenda dela e, se houver, o pensamento | a grade da Placa |

Mais três peças, de presença variável:
- **o dado:** reage à face nova com o corpo, não com balão;
- **o pensamento:** zero ou um, nunca mais;
- **o Escrivão:** só onde a tabela E3 deixar. No 1→2 ele não aparece (seção 6).

---

## 3. Opção A · «A Casa pende» (~35 s)

Trava de cena (`ctx.freeze`), faixas de cinema, a mira some. Na 1ª vez dá para pular segurando, como a abertura (§92).

| # | tempo | câmera e lugar | o que se vê | o que se ouve |
|---|---|---|---|---|
| 1 | 0 a 1,5 s | O jogador passa a porta do Tribunal. O corredor não termina mais na luz creme: termina num **patamar** na beira do poço de carga. Ele anda sozinho até a beira (`autoWalk`, como embaixo do poço) e olha para baixo. Se tinha deixado o dado na placa, o dado volta para a mão, já na face do Peso. | O poço de carga, quadrado e fundo. A escada desce rente às paredes, em lances, com uma rampa lisa ao lado dos degraus, por onde desciam as cargas. Três ou quatro correntes saem de uma roda no alto e somem no escuro. Em cima ainda há arco e cantaria; lá embaixo, vigas retas. | os passos param; o ar do cap. 1 |
| 2 | 1,5 a 7 s | Visão dele, parado. **A Casa pende**: a imagem inclina ~3° para um lado, segura meio segundo e volta, com um tremor curto. | O pó cai do teto do corredor e da boca do poço. As correntes deitam juntas para o mesmo lado e voltam devagar, como pêndulos. A chama da tocha do corredor deita e volta. O dado recua na mão, fecha os olhos e treme. | a `fanfare` de hoje (o estrondo, o arrasto enorme, a laje correndo, a pedra assentando, o pedrisco, a laje longe); por cima, as correntes rangendo na roda |
| 3 | 7 a 9 s | visão dele, quieto | As correntes ainda oscilam, cada vez menos, até ficarem no prumo. O dado abre os olhos e olha para o jogador. | quase silêncio; uma gota grande lá no fundo, a 1ª coisa do capítulo 2 que se ouve |
| 4 | 9 a 16 s | a imagem escurece devagar (um fade, não o escuro da Casa) | **Cartão de fecho** (seção 5): UM · O Ato. Embaixo, a linha 1 a giz, escrevendo-se traço a traço. | o giz riscando; **«O Poço» entra** [música] |
| 5 | 16 a 28 s | A imagem volta ao patamar. Ele desce sozinho, em três cortes curtos (elipses com um fade rápido). | **1º degrau:** a mão afunda um palmo com o dado e volta devagar (o Peso). O IGUAL da face de cima é o único ouro do quadro. **Meio da escada:** a paleta passa do capítulo 1 para o 2 com a dissolução pontilhada; a pedra fica verde-cinza e o ouro do IGUAL não muda. **Últimos degraus:** pedra molhada, e a corrente entrando na água do fundo. | os passos de pedra viram os molhados; o ar do cap. 2 sobe (o rio atrás da pedra); a reverberação abafa; «O Poço» por baixo |
| 6 | 28 a 33 s | ao pé da escada, escurece | **Cartão de abertura:** DOIS · A Medida | «O Poço» some na coda; silêncio |
| 7 | 33 a 35 s | abre do preto na entrada da s1, de frente para a grade | A grade de ferro, a placa no chão e a corrente subindo até a roda. As faixas saem e o controle volta. | o quarto do cap. 2 (gotas, água escorrendo) |

Depois da chegada, na ordem e sem sobrepor (§30): a legenda da sala na letra dela e, quando ela sai, o pensamento da s1 (seção 7).

**Na A não há pensamento na passagem.** O tremor, o peso e o frio estão na tela; dizer qualquer um deles seria repetir o que se vê.

---

## 4. Opção B · «O que ficou aceso» (~50 s)

É a A com mais uma peça (o que ficou), uma descida mais longa e os cartões desenhados na parede. O plano de fora (B.2) é opcional.

| # | tempo | câmera e lugar | o que se vê | o que se ouve |
|---|---|---|---|---|
| 1 | 0 a 1,5 s | igual à A | | |
| 2 | 1,5 a 7 s | igual à A | | |
| *2b* | *4 a 7 s* | ***(B.2, opcional)*** *CORTE para fora: o pátio do poço da abertura, na neblina. Plano baixo, na trave e na corda do sarilho.* | *A corda deita e balança, a cinza que cai muda de rumo, umas pedrinhas rolam da mureta e caem no poço. Corte de volta.* | *o vento lá fora, a trave rangendo, as pedrinhas caindo no poço, longe e com eco* |
| 3 | 7 a 9 s | igual à A | | |
| 4 | 9 a 16 s | O cartão de fecho é desenhado na **parede no escuro**, com a mesma arte da tela de carregamento (§82: a fresta fria, os desenhos a giz dos condenados), em vez do preto. | UM · O Ato, e a linha 1 a giz | o giz riscando; «O Poço» entra [música] |
| 5 | 16 a 22 s | A descida começa: 1º degrau, a mão afunda (como na A). Ainda na paleta do capítulo 1. | | passos de pedra |
| 6 | 22 a 30 s | **O que ficou.** No meio da escada ele para e o olhar sobe devagar. Primeiro sem zoom, depois um zoom leve já lá em cima, como no poço (§33). | O poço de carga sobe muito além do patamar. Nas paredes lá no alto, em andares, há aberturas estreitas (frestas, seteiras, bocas de canaleta), cada uma com luz de fogo tremendo: as salas do capítulo 1, acesas por ele. Nenhuma luz fria, nenhum furo redondo, e aberturas demais e irregulares demais para contar. O dado olha para cima junto com ele. | o fogo crepitando lá no alto, longe; o resto quieto |
| | | | pensamento: **«Acendi tudo o que encontrei.»** | |
| 7 | 30 a 40 s | O olhar volta para baixo. Ao virar, a paleta passa para a do capítulo 2 (a dissolução). Corte 2: **a sombra dele** na parede, projetada pela tocha do patamar, descendo os degraus com o dado na mão. Corte 3: os últimos degraus, molhados. | O quente fica lá em cima. Ele nunca se vê: só a sombra (§6 da direção de arte). | os passos molhados; o ar do cap. 2; a reverberação abafa |
| 8 | 40 a 46 s | ao pé da escada, escurece | **Cartão de abertura** na parede no escuro, já com a paleta verde: DOIS · A Medida | «O Poço» some na coda |
| 9 | 46 a 48 s | abre do preto na s1 | igual à A | o quarto do cap. 2 |

**Por que o olhar para cima vem depois do cartão, e não antes.** Se o fogo lá em cima e o pensamento viessem colados na linha 1, o pensamento
viraria a tradução dela («acendi» ao lado de ACENDER CASA), e isso quebra a regra de não traduzir glifo. Com dez segundos e uma escada no meio,
fica o que deve ser: ele vendo, de longe, o que fez. Quem leu a linha liga as duas coisas sozinho.

**O plano de fora (B.2) é opcional por um motivo:** o pátio do poço é o cenário da abertura e também o do final secreto, com a boca vazia (G3). O
plano enquadra só a trave e a corda, nunca a mureta vazia de frente nem a luz do furo. Mesmo assim, ele gasta um pouco a imagem do final. A rima
é bonita (a corda lá fora balança como as correntes aqui dentro: a Casa inteira se mexeu), mas a B funciona sem ele. E custa caro ao motor
(seção 8).

---

## 5. Os textos (nos três idiomas)

### 5.1 Os títulos dos capítulos (o que aparece nos cartões)
Proposta: cada capítulo leva o nome da **parte da acusação** que ele conta, os nomes que a bíblia já dá às sete linhas (parte C). O número vem em
glifo, com os pontos da língua: UM, DOIS… e, na base 6, UM ZERO no capítulo 6 e UM UM no 7 **[DECIDIR 2 e 3]**.

```ts
// src/story/chapters.ts (novo; serve também aos espaços de jogo e à pausa, se o Pedro quiser o capítulo ali)
export const CHAPTERS = [
  { n: 1, num: ['n1'], title: T('O Ato', 'The Act', 'El Acto'), line: ['voce', 'acender', 'casa', 'boato'] },
  { n: 2, num: ['n2'], title: T('A Medida', 'The Measure', 'La Medida'), line: ['pena', 'igual', 'crime', 'boato'] },
  { n: 3, num: ['n3'], title: T('As Testemunhas', 'The Witnesses', 'Los Testigos'), line: ['voce', 'acender', 'denovo', 'boato'] },
  { n: 4, num: ['n4'], title: T('O Nome', 'The Name', 'El Nombre'), line: ['trocar', 'alguem', 'voce', 'boato'] },
  { n: 5, num: ['n5'], title: T('A Ordem', 'The Order', 'El Orden'), line: ['sentenca', 'seguir', 'fogo', 'boato'] },
  { n: 6, num: ['n1', 'n0'], title: T('O Silêncio', 'The Silence', 'El Silencio'), line: ['voce', 'atravessar', 'dizer', 'atravessar', 'boato'] },
  { n: 7, num: ['n1', 'n1'], title: T('O Veredito', 'The Verdict', 'El Veredicto'), line: ['voce', 'condenado'] }, // (+ o quadro vazio: só na parede lisa)
];
```

- **No 1→2:** fecho = `n1` · **O Ato / The Act / El Acto** + a linha 1; abertura = `n2` · **A Medida / The Measure / La Medida**.
- **O capítulo 1 não ganha cartão no começo do jogo.** O jogo começa acordando, e um cartão ali quebraria o acordar. O capítulo 1 só ganha nome
  quando termina, como a linha dele, que só se lê no fim. Do 2 em diante, cada capítulo é nomeado na entrada e fechado com a sua linha na saída.
- **[TRAD]** "El Orden", e não "La Orden": a linha 5 é sequência, não comando. Em inglês, "The Order" guarda os dois sentidos, e tudo bem.
  "The Measure" e "La Medida" são a medida da pena, não um tamanho.
- **A alternativa** [DECIDIR 2] são os nomes das faces (O Fogo, O Peso…). É mais simples, mas já está no HUD («2 · Peso»), não acrescenta nada e
  tira do cartão o sentido de processo.
- **Por que não pôr o glifo da face (IGUAL) no cartão:** ao lado do nome, ele leria como tradução. Uma tradução errada, aliás: IGUAL não é "peso",
  e a pergunta q13 do capítulo usa justamente "peso" como armadilha.

### 5.2 O cartão de fecho: a linha a giz
- `voce acender casa boato`, a giz de verdade: o traço frio, tremido e falhado do `chalk` (§111), sem sulco e sem brilho. O giz é boato. Escreve-se
  traço a traço (`writing.ts`), sem mão nenhuma à vista.
- **Embaixo de cada símbolo, a anotação dele a lápis**, como na Cópia do caderno (§101), se ele tiver anotado. É o capítulo lido do jeito que ele
  lê, certo ou errado. O caderno nunca corrige, e o cartão também não **[DECIDIR 4]**.
- O cartão está fora do mundo. Ele **não manda nada ao caderno**, e "viu a linha 1" continua valendo só para quem a viu no altar.

### 5.3 O pensamento (só na B)
| onde | pt | en | es |
|---|---|---|---|
| no meio da escada, olhando o fogo lá em cima | Acendi tudo o que encontrei. | I lit everything I found. | Encendí todo lo que encontré. |

É a mesma frase da decisão 15 (`textos.md` §6), que **sai da s1 e vem para cá, sem condição**. A imagem faz o trabalho que a condição fazia: quem
não leu a linha 1 também vê que acendeu tudo.

### 5.4 O que sai
| onde | antes | depois | por quê |
|---|---|---|---|
| s1, entrada, se não viu a linha 1 (`textos.md` §6) | O dado pesa diferente. / The die weighs differently. / El dado pesa distinto. | (silêncio) | a passagem mostra o peso: a mão afunda no 1º degrau. Dizer seria repetir o que se vê. |
| s1, entrada, se viu a linha 1 | Acendi tudo o que encontrei. | **A:** fica na s1, como está. **B:** vem para a passagem (5.3), e a s1 fica em silêncio. | |

### 5.5 A plaquinha de pular
| pt | en | es |
|---|---|---|
| Segure para pular | Hold to skip | Mantén pulsado para saltar |

É a mesma de §92 (`SkipIntro.tsx`) com outro texto: a de hoje diz "a introdução".

### 5.6 Os glifos
Só a linha 1 e os números `n1` e `n2`. Todos já existem e já foram ensinados por canal forte no capítulo 1: os números na figura da Lousa; VOCÊ
na laje das pegadas (§113); ACENDER pelo efeito; CASA pela figura da Escadaria; BOATO pelo efeito do Confirma. **Nenhuma palavra nova.** O dado não
fala nesta passagem (seção 6).

---

## 6. O que a passagem revela e o que ela não pode revelar

**Revela:**
- que a linha do altar fecha o capítulo, e que o capítulo inteiro foi o ato;
- que a Casa se mexe inteira. É verdade dos autores (B1: ela nunca parou de rolar; o sonho da mão que sacode, p13), mostrada como tremor e prumo;
- que ele desce: mais fundo, mais frio, o quente ficando em cima;
- (B) que tudo o que ele acendeu continua aceso.

**Não revela** (conferido com a bíblia):

| o que se protege | regra | como a passagem respeita |
|---|---|---|
| quem é o Escrivão | E2: cap. 1 a 3, força 1 no máximo; F0: o cap. 2 tem 2 aparições | **ele não aparece.** A tabela E3 não muda. Isso protege a s9 ("Desta vez, perto.": a última vez foi a Galeria, de longe) e a s15 (D2.4: a 1ª vez que ele vê os autos sendo feitos). O giz que se escreve no cartão está fora do mundo e sem mão, e o Escrivão já foi visto escrevendo no cap. 1 (o escritório, a Galeria): força 0. |
| a chave | K2: nada antes do cap. 4 | sem Escrivão, sem chave |
| a linha 2 | o altar da s18; a comparação das tábuas da s10; e o "Já está escrito" do cap. 5 (os autos escritos antes) | o cartão de abertura **nunca** mostra a linha do capítulo novo. Só o número e o nome. |
| que o dado era dela | B7, E4: nada de LEMBRAR nem ELE antes da nota | o dado não fala; reage só com o corpo, como a qualquer coisa |
| que a Casa é um dado (o final secreto) | G3: "a ideia, que ninguém dá" | sem pontos, faces, furos, mapa nem a cruz das gemas. A inclinação é pequena (3°) e volta. **Nenhum furo redondo no poço de carga** (a conta dos 21 não muda). Fica como uma pista fraca do eixo do final secreto, ao lado da p13: registrar em `HISTORIA.md` se aprovada. |
| os finais | nenhuma fala empurra um final | não há fala. "O Ato" não diz se ele é culpado. "Acendi tudo o que encontrei." constata (B9). |
| a boca vazia (só a B.2) | G3: a imagem do final secreto | a B.2 enquadra a trave e a corda, nunca a mureta vazia de frente; e é cortável |
| o mapa | as faces só aparecem no mapa (§73), para quem procurar | **o caderno não abre na passagem.** Um plano do mapa do capítulo 1 mostraria as três faces a todo mundo, e o mapa ganha o andar novo sozinho, quando ele abrir o caderno. |

**Por que o dado fica calado.** Ele acabou de falar no altar («IGUAL» · «PLACA»). Um balão aqui cobriria a imagem e pediria uma frase nova, e
as frases boas para este momento (pousar, a Casa, ir) ou empurram a ideia do dado-Casa, ou são do capítulo 5. O lado carente dele aparece no
gesto: fecha os olhos no tremor e, quando passa, olha para o jogador.

---

## 7. Como encaixa

### Com o fim do capítulo 1 que já existe
| hoje (`scene.ts` ~5456, `App.tsx` ~314) | com a passagem |
|---|---|
| `exitReached` no fim do corredor | o mesmo lugar vira o gatilho (o patamar) |
| o plano de luz creme no fim do corredor (`kit.ts` ~926, `connected: false`) | sai: o corredor desemboca no patamar do poço de carga |
| `sfx.play('fanfare')`, a Casa inteira se mexendo | fica, e agora é o som do tremor que se vê (peça 2) |
| «O Poço» 6 s depois (`sfx.scene('title', { wait: 6 })`) | o mesmo tempo cai no cartão de fecho (~7 s) |
| `progress.set('cap1')`, `stats.event('fim-capitulo-1')`, `players.done()` | iguais, no gatilho |
| a tela «Fim da demonstração» | **enquanto o capítulo 2 não está no jogo:** a passagem vai até o cartão de fecho, e a tela de fim aparece por cima dele, com as gemas e os créditos. **Com o capítulo 2:** a tela some e a passagem segue. |

É por isso que a passagem se faz em duas etapas: a 1ª (peças 1 a 3) melhora o fim da demonstração de hoje, e a 2ª chega com a s1.

### Com o pensamento de entrada da s1 (`textos.md` §6, decisão 15)
- **A:** a s1 fica como está, com «Acendi tudo o que encontrei.» só para quem viu a linha 1. O "O dado pesa diferente." sai (5.4).
- **B:** o pensamento vem para a passagem, sem condição, e a entrada da s1 fica em silêncio. Só aparece a legenda dela.
- **Se o Pedro recusar a decisão 15:** a A não perde nada (a s1 fica em silêncio). Na B, o olhar para cima continua, mudo, e também funciona.
- **A ordem na tela, na chegada:** o cartão de abertura, a imagem, o controle de volta. ~1,5 s depois, a legenda da Placa na letra dela; quando ela
  sai (só na A), o pensamento. Dois títulos seguidos (o capítulo e a sala) não se sobrepõem: o cartão já saiu quando a legenda entra.

### Salvar, pular e voltar
- O jogo salva no gatilho (antes) e na chegada à s1 (depois). Um marco novo, `passagem1`, diz que a passagem já foi vista. Quem fecha o jogo no
  meio volta na s1, com a passagem dada.
- **Pular** (segurar, §92) leva ao fim: a s1, o dado na mão na face do Peso, os marcos e o salvamento.
- **Uma vez só.** O mundo tem volta livre: subir a escada de carga depois é só subir, e a paleta muda por sala como o cenógrafo já fez.
- A passagem anda pela **escada de verdade** (a geometria que fica no mundo), e não por um palco à parte.

---

## 8. O que a passagem pede

### Ao cenógrafo **[cenógrafo]**
- **O poço de carga:** quadrado, largo (~7 m), fundo, com a escada rente às paredes em três lances com patamares e a rampa de carga ao lado dos
  degraus. Três ou quatro correntes de uma roda no alto até a água do fundo. Pó solto nas bordas, para o tremor ter o que derrubar.
- **A arquitetura muda descendo:** arco e cantaria do capítulo 1 no alto, verga, pilar e viga do capítulo 2 embaixo (`arte.md` §1). O poço é onde
  uma vira a outra.
- **A luz:** uma fonte quente só, a tocha do patamar. Embaixo, frio e um brilho de água. **Nada de furo redondo** em cima do poço de carga.
- **O fundo:** a grade da s1 à vista do último degrau, para a chegada não precisar de corte.
- **(B) As aberturas acesas lá no alto:** um fundo pintado com chamas tremendo (as salas do capítulo 1 não são desenhadas, §106). Aberturas
  irregulares e numerosas, sem formar figura nem número contável (nunca 21, 24 nem 6). Só luz de fogo, nunca fria.
- **(B) A sombra dele** descendo pela parede, com o dado: conferir o ângulo da tocha.
- **(B.2) O pátio do poço** de fora: a trave e a corda, sem a mureta vazia de frente.
- Conferir o enquadramento de cada plano no PC e no celular (as correntes balançando precisam ler no pixel).

### Ao sonoplasta **[sonoplasta]**
- **O tremor é a `fanfare` de hoje.** Talvez estender o arrasto até a inclinação de 3° (o ponto mais inclinado no arrasto mais forte).
- **As correntes:** o ranger na roda ao deitar e o balanço voltando (`chainRun`, `c2_chain_far`, já gravados), cada vez menor até parar.
- **A chama da tocha deitando:** um sopro curto de fogo.
- **Depois do tremor, o quase silêncio e uma gota grande lá embaixo** (`drip2`): é a 1ª coisa do capítulo 2 que se ouve.
- **Descendo:** o passo de pedra vira o molhado (`'wet'`) no degrau certo, o ar do capítulo 2 (`c2_air`) sobe e a reverberação abafa. Tudo já
  existe em `som.md` §1; falta amarrar ao relógio da passagem.
- **Nos cartões:** o giz riscando (`scribble`, o mesmo das falas). Nada de "mágico".
- **(B) O fogo crepitando lá no alto,** longe, vindo de cima, enquanto ele olha.
- **(B.2) Lá fora:** o vento, a trave rangendo e as pedrinhas caindo no poço, com eco.

### À música (do Pedro) **[música]**
Só os pontos de entrada, para o Pedro decidir:
- «O Poço» entra no cartão de fecho. Hoje ela já entra 6 s depois da fanfarra, e é ali que o cartão cai.
- Ela segue por baixo da descida e entra na coda no cartão de abertura.
- Na chegada à s1, silêncio: o quarto do capítulo 2 (o rio, as gotas) é a primeira coisa.
- «O Contrapeso» vem depois, pelas regras de §116 (10 a 16 s de silêncio, depois a 1ª frase).

### Ao motor **[motor]**
O que já existe: `ctx.freeze`, `lookAt`, `say`, `pin`, `autoWalk`, `fovCine`, `cineCam`, `ui.setBars`/`onCine`, `SkipIntro`/`skipIntro`,
`puffs.fall`, a dissolução pontilhada (`uDis`/`rtSnap`), `sfx.scene`, `dieReact`/`dieLook`, e a cena do altar como modelo (`startAltar`/`altarTick`,
`AltarPhase`, `AL`).

O que é preciso construir:
1. **`startPassage`/`passageTick`**, com fases (`PassagePhase`) e tempos numa tabela, como o altar. Uma vez só (`passagem1`), com salvamento antes
   e depois.
2. **O pular** de §92 generalizado: a plaquinha com outro texto (5.5) e um `skipPassage` que deixa o estado final.
3. **A inclinação da câmera** (~3°, ida e volta) e um tremor curto da câmera.
4. **As correntes que balançam**, pêndulos simples no relógio da passagem (as correntes de `peso.ts`).
5. **O dado:** volta para a mão no gatilho e vira para a face 2. Ganha um "afundar" na mão (um deslocamento do dado do HUD, que volta devagar) e o
   gesto de fechar os olhos e tremer (`dielife.ts`).
6. **A paleta trocada no meio da descida:** a foto do quadro na paleta do capítulo 1 se dissolve, em pontilhado, na do capítulo 2, no momento em que
   a sala muda de capítulo. É a mesma técnica do Continuar.
7. **`ChapterCard`** (React, ou o modo `load` do pós-processo na B): o número em glifo e o título em `Tx` na fonte do jogo; a linha escrita traço a
   traço com o giz (branco frio e falhado); as anotações dele embaixo, lidas de `reading.ts` (se o Pedro quiser, 5.2). Nada vai ao caderno.
8. **`src/story/chapters.ts`** (5.1).
9. **Enquanto não há capítulo 2:** parar depois do cartão de fecho e chamar o `onComplete` de hoje.
10. **(B)** o olhar para cima com `lookAt` e `fovCine`, e o fundo pintado (do cenógrafo).
11. **(B.2)** desenhar o cenário de fora (`wellTop`, da sala 1) a partir do Tribunal, que fica longe e hoje não é desenhado (§106). É o item mais
    caro. Se custar, corta-se a B.2.

---

## 9. O molde nas próximas passagens (rascunho; cada uma se projeta com o seu capítulo)

| passagem | a Casa pende (o que balança) | o que ficou (B) | a descida | cartões | Escrivão (pela E3) | dado | pensamento |
|---|---|---|---|---|---|---|---|
| **1→2** | as correntes do poço de carga | o fogo das salas, lá em cima | a escada de carga, do arco à verga | UM · O Ato + linha 1 / DOIS · A Medida | não aparece | a mão afunda (o Peso) | «Acendi tudo o que encontrei.» (B) |
| **2→3** | os pratos das balanças do salão de pesos oscilam e voltam ao IGUAL | as balanças lá em cima, todas no meio | uma escada escavada, da cantaria à rocha | DOIS · A Medida + linha 2 / TRÊS · As Testemunhas | não aparece (o cap. 3 tem as dele) | a face nova mostrada no som: os passos voltam atrasados, o 1º eco | nenhum ("Que crime?" já foi no altar) |
| **3→4** | os vultos de pontos dos ecos mudos se desmancham e se refazem | | uma galeria que desce até virar caverna | TRÊS · As Testemunhas + linha 3 / QUATRO · O Nome | não aparece (força 1 no máximo) | | nenhum |
| **4→5** | a água das poças inclina e volta a ficar lisa | | uma rampa natural, lisa | QUATRO · O Nome + linha 4 / CINCO · A Ordem | não aparece (a nota é no cap. 5) | | nenhum (a virada já foi na s17 do cap. 4) |
| **5→6** | as poças-espelho inclinam: o reflexo dele escorrega e volta | | uma fenda | CINCO · A Ordem + linha 5 / UM ZERO · O Silêncio. **Variação possível:** depois do "Já está escrito" (cap. 5, s4), o cartão de abertura já mostra a linha 6 escrita, ainda sem ler **[DECIDIR 10]** | **aparece** (depois da nota): espera no alto da descida e deixa ele chegar perto; o dado a olha fixo e fica quieto (E4) | | |
| **6→7** | nada pende: só o som | | não há escada: é a queda, até chegar "por cima, sob a luz" (F7) | UM ZERO · O Silêncio + linha 6 / UM UM · O Veredito | não aparece: ela está na mureta na s1 do cap. 7, e a passagem não rouba o espelho | o dado volta igual do último altar: nenhuma face nova | |

**A 2→3 no jogo, por enquanto (06/12, `DESIGN.md` §161):** só a metade de fecho, na porta da Balança Grande: o olhar volta para a balança, a Casa
pende e os pratos oscilam e voltam ao IGUAL, o dado vira para a face do Eco, o cartão «DOIS · A Medida» com a linha 2 e, por cima dele, a tela de fim
(como a 1→2 fazia sem o capítulo 2: item 9 do §8). A descida, o som do 1º eco e o cartão «TRÊS · As Testemunhas» esperam a planta do capítulo 3.

**Sem tela preta desde 13/12 (`DESIGN.md` §191, pedido do Pedro):** os cartões viram títulos POR CIMA DA IMAGEM e a caminhada é a transição. No
1→2, o fecho aparece quando ele olha para trás (a entrada do Tribunal), depois do tremor; a cor passa do capítulo 1 para o 2 aos poucos descendo;
«DOIS · A Medida» aparece no meio da escada, ao virar para baixo depois do olhar para o fogo, e some; o controle volta no pé, sem corte. No 2→3,
com `?cap3=1`, a descida existe: «Até a Rocha» (a escada escavada, da cantaria à rocha), com «TRÊS · As Testemunhas» perto do pé; sem a chave, a
tela de fim vem por cima da imagem. As peças 6 e 7 do molde (o cartão de abertura e «abre do preto») passam a ser: o título do capítulo novo no
fim da descida, por cima da imagem, e a chegada andando.

O que vale para todas: o cartão de abertura nunca mostra a linha do capítulo novo (a não ser a variação do 5→6, que é justamente o "Já está
escrito"); o Escrivão só entra onde a E3 deixa; a inclinação nunca passa de alguns graus nem vira uma volta inteira; nunca aparece o mapa.

---

## 10. Decisões para o Pedro

1. **Opção A ou B.** Recomendo a **B sem a B.2**, em duas etapas: o tremor e o cartão de fecho já no fim da demonstração de hoje; a descida, o olhar
   para cima e o cartão de abertura junto com a s1.
2. **Os títulos:** as partes da acusação (O Ato, A Medida, As Testemunhas, O Nome, A Ordem, O Silêncio, O Veredito), recomendado; ou os nomes das
   faces (O Fogo, O Peso…). E o capítulo 1 sem cartão no começo do jogo: o nome dele só aparece no fim.
3. **O número em glifo** no cartão (UM, DOIS… UM ZERO no 6, UM UM no 7), ou sem número.
4. **A linha 1 no cartão de fecho com as anotações dele a lápis** embaixo (como a Cópia), ou só a linha.
5. **O pensamento:** na B, «Acendi tudo o que encontrei.» sai da s1 e vem para a passagem, sem condição. Nas duas opções, "O dado pesa diferente."
   sai. (Isso depende da decisão 15 de `textos.md`.)
6. **O plano de fora (B.2):** fica ou sai. Recomendo sair: gasta a imagem do final secreto e é o item mais caro.
7. **O Escrivão fora da passagem 1→2**, para a s9 e a s15 continuarem sendo o que são. O lugar dele no molde começa no 5→6.
8. **O dado calado** na passagem, só com gestos.
9. **Sem o capítulo 2 no jogo:** a passagem vai até o cartão de fecho e a tela de fim aparece por cima dele.
10. **A variação do 5→6** (a linha 6 já escrita no cartão de abertura), para quando o capítulo 5 for projetado.
11. **Registrar na bíblia, se aprovado:** o tremor com o prumo como pista fraca do eixo do final secreto (ao lado da p13, em G3); o marco
    `passagem1`; e `chapters.ts` em "Para quando formos ao código".
