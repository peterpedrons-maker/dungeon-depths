# Capítulo 2 · Peso · «PENA IGUAL CRIME BOATO» · os textos (FASE 1, proposta do `narrador` para o Pedro aprovar)

> Tudo o que o jogador lê no capítulo 2, nos três idiomas. **Atualização (02/12):** a proposta foi aprovada (§7) e quase tudo daqui já está no
> código, sala por sala (s1 a s15, a cena do giz e a passagem 1→2); onde o jogo e este arquivo diferirem, vale o jogo e a seção da sala no
> `DESIGN.md`. Os textos da s15 (a legenda «Iguais por fora.» e o inglês «The Scale that Speaks»), que esperavam a volta
> das salas pausadas, entraram no jogo em 05/12. Os da s16 (a legenda «Fuligem até o teto.», o nome e o erro confirmados) e a folha p26, no
> segredo da s16, também em 05/12. Os da s17 (o nome «O Ensaio» confirmado, a legenda «Ar frio, lá do fundo.», o título dos autos ANTES, a p27
> conferida e a contagem do banco, dela) também em 05/12 (seção 3, «O Ensaio»). Texto original da proposta: o código vinha quando as salas existissem. As salas são as da ficha `HISTORIA.md` F2 (s1 a s18); os nomes e os títulos dos
> autos ficam para a 2ª rodada, com o `enigmista` (`docs/cap2/puzzles.md`). Onde um texto depende de puzzle, arte ou motor, está marcado
> **[enigmista]**, **[cenógrafo]** ou **[motor]**. Decisões que são do Pedro: **[DECIDIR]**, juntas no fim (seção 7).
>
> Regras seguidas: o mundo só em glifos (ids do léxico, todos já existentes; nenhuma palavra nova); frases de glifos de até 6 símbolos e no
> máximo uma desconhecida; o jogador fala pouco (1 a 3 pensamentos por cena); nenhuma pista da identidade do Escrivão passa de força 1 (é o
> capítulo 2; `HISTORIA.md` E2); nenhuma fala empurra um final; o cinto do Escrivão fora do quadro (K2). As folhas dela foram medidas com a
> mesma quebra de linha do caderno (`src/book/pages.ts`: 16 letras, parágrafos separados por uma linha em branco, máximo 13 linhas).

---

## 1. As 9 folhas dela

Ela escreve menos do que no capítulo 1 (18 → 9), e mais curto. As nove são da **1ª passagem** dela (a que ainda acreditava no talhado); a 2ª
passagem volta no capítulo 3 ("Achei a minha letra numa parede"). Os fios do capítulo: **o peso** (o dado, a placa, os pesos do
tamanho de gente), **o nome** (o museu que pesa nomes, o nome que some da parede, o nome que ela está perdendo) e **a conta** (as tábuas
contadas, o "quanto falta").

**Ids:** seguem a numeração do capítulo 1 (`p1` a `p18`) e a ordem do caminho, que é a ordem do caderno: `p19` a `p27`. Entram em
`HER_PAGES` depois da `p18`, nessa ordem. Os 7 segredos são sugestões de lugar; quem decide o segredo exato (e quais 3 segredos guardam as
gemas) é o `enigmista` **[enigmista]**.

| id | onde (sugestão) | caminho/segredo | força (E2) | linhas pt/en/es |
|---|---|---|---|---|
| p19 | s2 ou s3 (só Peso), um nicho | segredo | 0 | 8 / 10 / 7 |
| p20 | s4, respiro 1 | **caminho** | 0 | 8 / 9 / 8 |
| p21 | s5 a s8 (Fogo + Peso), ao lado de um dado de pedra | segredo | 0 | 8 / 8 / 8 |
| p22 | s9, térreo: a recompensa do Museu que pesa nomes | segredo | **1** | 10 / 11 / 9 |
| p23 | s10, o Arquivo alto: na vaga vazia de uma estante (no jogo) | segredo | 0 | 9 / 11 / 8 |
| p24 | s11, respiro 2, o mirante sobre o salão de pesos | **caminho** | 0 | 9 / 10 / 9 |
| p25 | **s13**, A Lousa de Giz: um segredo de giz (decidido 30/11, abaixo) | segredo | 0 (desorienta) | 8 / 8 / 9 |
| p26 | **s16**, O Fio Pesado: perto da entrada (no jogo, 05/12) | segredo | **1** | 7 / 7 / 7 |
| p27 | **s17**, O Ensaio: no desvio antes da grade (no jogo, 05/12; conferida pelo narrador, fica) | segredo | 0 | 7 / 8 / 7 |

### No formato de `herpages.ts`

```ts
  {
    id: 'p19',
    where: 'cap. 2, s2 ou s3 (só Peso): um nicho (segredo a definir pelo enigmista)',
    // (vale só se, no cap. 2, o jogador em cima de uma placa não a afunda, como hoje no Tribunal: só o dado com o Peso. [enigmista])
    body: [
      T('Pisei na pedra e nada. Pus o dado e ela desceu comigo.', 'I stepped on the stone and nothing. I put the die down and it sank with me.', 'Pisé la piedra y nada. Puse el dado y bajó conmigo.'), // (2ª rodada: no píer da s3, não numa placa; está em herpages.ts)
      T('Ele pesa mais do que eu. E sou eu que carrego.', "It weighs more than me. And I'm the one who carries it.", 'Pesa más que yo. Y soy yo la que lo carga.'),
    ],
  },
  {
    id: 'p20',
    where: 'cap. 2, s4 (respiro 1), no caminho',
    // (o rascunho de F2 + uma linha. "Pesa mais quando eu durmo" é o Peso visto por quem dorme com ele; "a marca dele": os pontos na pele, e a
    // palavra "marca" que o jogo usa para CONFIRMADO/BOATO, de propósito. "its" no inglês: o dado é "it", como na p12)
    body: [
      T('Carrego o dado no bolso do peito. Pesa mais quando eu durmo.', 'I carry the die in my breast pocket. It weighs more when I sleep.', 'Llevo el dado en el bolsillo del pecho. Pesa más cuando duermo.'),
      T('Acordo com a marca dele na pele.', 'I wake up with its mark on my skin.', 'Despierto con su marca en la piel.'),
    ],
  },
  {
    id: 'p21',
    where: 'cap. 2, s5 a s8: ao lado de um dado de pedra (os dados que pousaram, HISTORIA.md B11) [cenógrafo]',
    // ("outro": ela já tinha visto os da Lousa e do Museu. O dado que fica quieto perto do que pousou é o dado querendo pousar, B7; e dá outra
    // explicação ao olhar longo e quieto do cap. 4, que é força 3: ajuda a segurar o palpite)
    body: [
      T('Achei outro dado de pedra. Frio, sem rosto.', 'I found another stone die. Cold, no face.', 'Encontré otro dado de piedra. Frío, sin cara.'),
      T('Pus o meu do lado. Ficou quieto muito tempo.', 'I set mine beside it. It was quiet for a long time.', 'Puse el mío al lado. Se quedó callado mucho rato.'),
    ],
  },
  {
    id: 'p22',
    where: 'cap. 2, s9 (térreo da Biblioteca): a recompensa do Museu que pesa nomes (HISTORIA.md B10) [enigmista]',
    // (A FOLHA DA CHAVE, força 1: a 1ª a sair se nos testes adivinharem, E2. Ajustada aos DOIS pedestais CHAVE (K2): a cheia se equilibra, a
    // vazia pende; "uma das chaves" é a vazia. "Não abre nada" é o que B10 e G2 citam. [DECIDIR] item 10)
    body: [
      T(
        'O museu pesa as coisas com o nome delas. Deu igual em todas, menos numa das chaves.',
        'The museum weighs things with their names. All came out equal, except one of the keys.',
        'El museo pesa las cosas con su nombre. Dio igual en todas, menos en una de las llaves.',
      ),
      T('Essa está comigo. Não abre nada.', "That one's with me. It opens nothing.", 'Esa la tengo yo. No abre nada.'),
    ],
  },
  {
    id: 'p23',
    where: 'cap. 2, s10 (o Arquivo alto): na única vaga vazia de uma estante de tábuas [cenógrafo]',
    // (ela tinha parado de contar na p18; volta a contar, e sabe. "Duzentas e poucas": o Contador chega a 216 no cap. 3, e ninguém diz o que é.
    // "Cabe mais uma": a próxima sentença, a dela ou a dele. Força 0: não aponta para ninguém)
    // (NO JOGO, 30/11, em herpages.ts: "lá de cima" saiu, porque a folha está no próprio Arquivo; "Tem lugar vazio para mais uma" virou duas
    // constatações, a 2ª mais fria; "Room for one more" no inglês. 9 / 11 / 8 linhas)
    body: [
      T('Prometi parar de contar. Contei as tábuas: duzentas e poucas.', 'I promised to stop counting. I counted the tablets: two hundred and something.', 'Prometí dejar de contar. Conté las tablas: doscientas y pico.'),
      T('Tem um lugar vazio. Cabe mais uma.', 'There is one empty space. Room for one more.', 'Hay un hueco. Cabe una más.'),
    ],
  },
  {
    id: 'p24',
    where: 'cap. 2, s11 (respiro 2), no caminho: no mirante, perto do mural da Balança grande (o achado de PENA, seção 4)',
    // (ela não leu o mural: o outro prato é a PENA, e ela não sabe. Erra de leve, como sempre. "pan": o prato da balança; "plate" é a PLACA)
    body: [
      T('Lá embaixo, pesos do tamanho de gente.', 'Down there, weights the size of people.', 'Allá abajo, pesas del tamaño de una persona.'),
      T(
        'Acho que aqui se pesa o que a gente fez. Não sei o que põem no outro prato.',
        "I think this is where they weigh what you did. I don't know what goes on the other pan.",
        'Creo que aquí se pesa lo que uno hizo. No sé qué ponen en el otro platillo.',
      ),
    ],
    // (NO JOGO, 30/11, em herpages.ts: a 1ª linha mudou para o que a sala tem. Não há "pesos do tamanho de gente" lá embaixo; há a Balança
    // Grande, com pratos onde cabe uma pessoa: "Lá embaixo, uma balança. Num prato cabe uma pessoa." / "Down there, a scale. A person fits on a
    // pan." / "Allá abajo, una balanza. En un platillo cabe una persona." A 2ª linha fica. O erro dela fica mais nítido e o mural, a um passo,
    // responde: no prato do vulto curvado, PENA; no outro, CRIME. 10 / 10 / 10 linhas)
  },
  {
    id: 'p25',
    where: 'A Lousa de Giz (cap. 2, s13; ficha 3.5): na parede da entrada, por dentro, ao lado do batente, a frase pequena «PEGAR PEDRA ▢ CONFIRMADO» com a casa manchada de giz velho apagado e, ao lado, o nicho com grade, a pedra sozinha com nome e a folha',
    // (A FOLHA DO GIZ, de F2. Desorienta (força 0): "o de capuz" é o 5º Escrivão, que deu o giz a ela; o jogador acabou de ganhar o dele das
    // mãos de outro, e lê um Escrivão só, antigo. O nome que some: o VOCÊ não leva nomes, B6. Tem de vir DEPOIS da cena do giz.
    // NA s13, NÃO NA s12 (narrador, 30/11): a Lacuna é onde a Casa apaga o giz que não nomeia uma coisa só; a folha vem na sala seguinte, com o
    // pó ainda fresco, e a casa manchada do segredo é o nome dela, que a Casa não achou em pedra nenhuma. Na s14 não: o Móbile ensina o número
    // ANTES da coisa (quantidade), e uma pedra com nome na mesma sala turvaria a armadilha dele. O fio do nome fica espaçado: p22 (s9), p25 (s13),
    // p26 (s16). "ya no estaba" no espanhol: mais falado que "había desaparecido", e cabe em 9 linhas. Medida: 8 / 8 / 9 linhas)
    body: CAP2
      ? [
          T('O de capuz me deu um giz. Escrevi o meu nome na parede.', 'The hooded one gave me chalk. I wrote my name on the wall.', 'El de capucha me dio una tiza. Escribí mi nombre en la pared.'),
          T('No outro dia, só o nome tinha sumido.', 'The next day, only the name was gone.', 'Al otro día, solo el nombre ya no estaba.'),
        ]
      : [],
  },
  // (LIGADA, 30/11: está em herpages.ts depois da p24, e o segredo da s13 dá a folha (PUZZLES.md, Sala 38). No inglês, "gave me chalk" (era
  // "a chalk", que não soa natural). O que segue é a nota de antes de ligar, que valeu. [enigmista] o segredo de 3.5 vai para a
  // s13 como está, com um nome que nenhuma outra pedra da s13 tenha talhado (se a s13 não tiver pedras com nome, UM, o da ficha). [cenógrafo] o
  // lugar: a parede oeste (a da entrada), por dentro, de um lado do batente, na altura dos olhos, a mais de 3 m da grade de placas e do outro lado
  // da sala do mural de JULGAR (ao lado da porta leste); vê-se ao se virar para voltar, como os títulos dos autos. A mancha da casa é giz velho
  // esfregado, um borrão sem glifo legível: nada a ler ali. Sem pensamento ao achar a folha além do de sempre)
  {
    id: 'p26',
    where: 'cap. 2, s15 ou s16: um segredo', // (NO JOGO, 05/12, em herpages.ts: na s16, o segredo da ficha 3.5, texto como está aqui; DESIGN §143.8)
    // (força 1: sozinha, é só o VOCÊ sem nome, como o jogador. Relida depois da nota ("Perco uma letra por"), é o português indo embora. Para no
    // meio da frase, como o relato e a p17. Entra na tabela E3)
    body: [
      T('Digo o meu nome em voz alta quando acordo, para não perder.', "I say my name out loud when I wake, so I won't lose it.", 'Digo mi nombre en voz alta al despertar, para no perderlo.'),
      T('Sei que começava com', 'I know it started with', 'Sé que empezaba con'),
    ],
  },
  {
    id: 'p27',
    where: 'cap. 2, s17: um segredo perto do caminho do altar', // (NO JOGO, 05/12, em herpages.ts: no desvio do canto do fundo da s17, antes da grade do salão; o segredo da ficha 3.5, texto como está aqui; DESIGN §157.3. CONFERIDA no lugar pelo narrador, 05/12: fica; seção 3, «O Ensaio»)
    // (a medida da linha 2, sem dizê-la: se a pena é igual ao crime, quem não sabe o crime não sabe a pena. "A pedra pergunta": a tábua
    // «CONDENADO CRIME ?» da Ala das Pedras, cap. 1 (nem a Casa sabe o crime, B11). "It" para a pedra)
    body: [
      T('Se eu soubesse o que fiz, saberia quanto falta.', "If I knew what I did, I'd know how much is left.", 'Si supiera lo que hice, sabría cuánto falta.'),
      T('Nem a pedra sabe. Ela também pergunta.', 'Not even the stone knows. It asks too.', 'Ni la piedra lo sabe. También pregunta.'),
    ],
  },
```

**[TRAD]**
- p20: em espanhol, "su marca" é a do dado (o sujeito da frase anterior); não há ambiguidade com ela.
- p22: "Esa la tengo yo" e "That one's with me" seguram o mesmo peso seco do "Essa está comigo".
- p25: "gave me chalk", sem artigo: "a chalk" é calque de "um giz". "tiza" é feminino (a pickup da cena do giz diz "Me la dejó", seção 2).
- p26: o inglês e o espanhol param no mesmo lugar que o português ("with" / "con"), como "o que eu" / "everything I" no relato.

### Uma anotação dela no dicionário (opcional, `HER_NOTES`)
| glifo | pt | en | es | por quê |
|---|---|---|---|---|
| `pena` | o que pesa? | what weighs? | ¿lo que pesa? | erra pela metade, como na p24: ela lê PENA como peso. A pergunta do dado (q13, seção 6) põe "peso" entre as opções erradas: o caderno nunca corrige, o dado sim. (≤ 18 letras nos três) |

---

## 2. A cena do giz (s9, 2º andar da Biblioteca)

**Objetivo dramático:** a premissa (A7) por demonstração. Ele vê o Escrivão de perto pela primeira vez; o Escrivão escreve que escreve a
sentença e pergunta se ele a lê; a Casa responde acendendo a frase inteira que ele já atravessou; o Escrivão deixa o giz e diz que espera.
Ninguém explica nada.

**Duração-alvo:** ~40 s do congelar ao soltar (máximo 50). **Pulável** na 1ª vez, do mesmo jeito da abertura (segurar Espaço ou o dedo na
plaquinha, `SkipIntro`, `DESIGN.md` §92) **[DECIDIR]** item 4; pular deixa o estado final (as três frases escritas, o friso aceso, o giz na
mureta), e o "Pegar o giz" continua sendo do jogador, porque é ele que dispara o dado e o último pensamento. Não se repete (marco `escrivao`,
como em `room1.ts`).

### A composição (proposta, **[cenógrafo]** + **[motor]**)
O 2º andar é a galeria em volta do vão do Átrio. Correndo pela parede da galeria, na altura dos olhos, um **friso talhado**, escuro até aqui:
as frases das portas da Casa, uma depois da outra, na ordem do caminho. O Escrivão está **exatamente onde o friso deixa de ter o que ele já
leu**, e escreve a giz ali, num trecho liso do friso. Atrás dele, o friso continua para a escuridão, **sem luz bastante para ler** (o que vem
depois não pode ficar legível: os autos já escritos são a revelação do cap. 5, "Já está escrito").
- Ele escreve de pé atrás de uma **mureta baixa / um atril de pedra** na altura da cintura: o cinto nunca entra no quadro (K2). A câmera
  enquadra do peito para cima; quando ele se curva para deixar o giz, é de três quartos, com a manga por cima. (A chave já está escondida no
  modelo, `setKey(false)`, `DESIGN.md` §114; a regra de quadro vale do mesmo jeito.)
- **O giz é frio** (§111: traço branco falhado, sem sulco e sem brilho). A1/A7 falavam em "cada símbolo brilha"; com a regra nova, quem brilha
  é a **Casa** (o friso talhado, com a luz das frases acendíveis, `burnline.ts`/`makeWordGlow`), e o giz dele não. **[DECIDIR]** item 2.
- **Ele não toca no jogador.** Deixa o giz na mureta entre os dois, não na mão: a única vez que ela o toca é a pergunta proibida, na parede
  lisa (G4). **[DECIDIR]** item 3.

### O roteiro
| # | o que se vê | texto | tempo |
|---|---|---|---|
| 0 | O jogador sai do elevador de contrapeso no 2º andar e anda pela galeria. A uns 5 m, o Escrivão de costas, riscando o friso. `ctx.freeze`, `ctx.lookAt` nele. O dado da mão olha para ele como olha para qualquer coisa (E4, força 1), nada mais. | pensamento (opcional, **[DECIDIR]** item 5): **"Desta vez, perto."** | 2 s |
| 1 | Ele escreve a giz, símbolo a símbolo, **EU ESCREVER SENTENÇA**. A caixa de conversa (orelha do Escrivão) escreve a mesma frase **junto com a mão** (não depois: economiza ~3 s) **[motor]**. | `{ who: 'escrivao', glyphs: ['eu', 'escrever', 'sentenca'] }` | 4 s |
| 2 | Uma linha abaixo, **VOCÊ LER SENTENÇA ?**. No PERGUNTA ele para e **vira o capuz para o jogador** (como em `room1.ts`, fase 5). | `{ who: 'escrivao', glyphs: ['voce', 'ler', 'sentenca', 'perg'] }` | 5 s |
| 3 | **Ele espera.** Dois segundos de nada: o capuz parado, o pano assentando, a galeria em silêncio. | (silêncio) | 2 s |
| 4 | **A Casa responde.** Lá no começo do friso, do outro lado do vão, a primeira frase de porta acende em ouro; depois a seguinte, e a seguinte, cada vez mais depressa, dando a volta na galeria até chegar nele. Só acendem as portas por onde o jogador passou. A câmera acompanha a luz (`lookAt` em etapas) e para na última frase acesa, ao lado do giz dele. Além dele, o friso fica no escuro. O dado da mão empina com a luz, como numa porta que abre (`dieReact('perk')`), e olha o friso, não o Escrivão. | (só o som da escrita que acende, símbolo a símbolo, `DESIGN.md` §60) | 8 s |
| 5 | Câmera de volta ao Escrivão. | pensamento: **"A Casa inteira é uma frase. E eu estou dentro dela."** | 3 s |
| 6 | Ele tira da manga um toco de giz (o mesmo que estava na mesa do escritório, cap. 1, §84; depois desta cena a mesa fica sem ele **[cenógrafo]**) e o **deixa na mureta**, virado para o jogador. | | 3 s |
| 7 | Embaixo das outras duas, menor, **EU ESPERAR VOCÊ**. | `{ who: 'escrivao', glyphs: ['eu', 'esperar', 'voce'] }` | 4 s |
| 8 | Ele vai: anda pela galeria e dobra para o Arquivo alto (s10), no escuro. Não some por mágica (ainda tem corpo, B4). `ctx.freeze(false)`, `ctx.milestone('escrivao')`. O jogador pode segui-lo e não acha ninguém: acha as tábuas (seção 3). | | 4 s |
| 9 | Na mureta, o giz, com o brilhinho de `room1.ts`. Aviso de ação: **Pegar o giz**. | | (livre) |
| 10 | Ao pegar (`ctx.giveChalk()`): | pensamento: **"Deixou para mim."** e, depois, o dado: `ctx.dieTalk([{ glyphs: ['voce', 'escrever'], pic: 'escrever' }], { delay: 0.6 })` | 3 s |

**Total:** ~35 a 40 s de cena travada (passos 0 a 8) + o pegar.

**Os pensamentos (três, um deles cortável):**
| pt | en | es |
|---|---|---|
| Desta vez, perto. | Close, this time. | Esta vez, de cerca. |
| A Casa inteira é uma frase. E eu estou dentro dela. | The whole House is one sentence. And I'm inside it. | La Casa entera es una frase. Y yo estoy dentro de ella. |
| Deixou para mim. | Left it for me. | Me la dejó. |

**[TRAD]** "sentence" em inglês é ao mesmo tempo frase e sentença: a frase ganha um segundo sentido que o português e o espanhol não têm, e
tudo bem (o pt diz "frase" de propósito: ele ainda não diz "sentença" em voz própria). Em espanhol "una frase", não "una sentencia". "Me la
dejó": la tiza.

**O que muda em relação à cena guardada (`room1.ts`, "A Entrada"):**
| antes (`room1.ts`) | depois |
|---|---|
| "Alguém escreve na parede." (l. 311) | "Desta vez, perto." (opcional): ele já o viu quatro vezes; o novo é a distância |
| "Ele espera. A Casa inteira é uma frase… e eu estou dentro dela." (l. 333) | "A Casa inteira é uma frase. E eu estou dentro dela." (o "Ele espera" sai: a pausa do passo 3 mostra; e a frase vem DEPOIS do friso acender, que é o que a prova) |
| "O giz do Escrivão. Ele o deixou cair… ou deixou para mim." / "Escreve na pedra." (l. 234–235) | "Deixou para mim." (ele não deixa cair: põe na mureta; "Escreve na pedra" explicava o objeto, quem mostra é o dado) |
| duas frases do Escrivão | três (falta a `eu esperar voce` da bíblia, A7/E3) |
| sem resposta da Casa | o friso acende (A7, passo 4) |

**Glifos e leitura (a cena é para ser LIDA, não é abertura ilegível):**
| frase | palavras | desconhecida | como se entende |
|---|---|---|---|
| `eu escrever sentenca` | EU · ESCREVER · SENTENÇA | **EU** | ESCREVER e SENTENÇA têm mural com figura na Ala das Pedras (cap. 1); EU é quem está escrevendo (demonstração). O dado já disse EU muitas vezes (avistado). |
| `voce ler sentenca perg` | VOCÊ · LER · SENTENÇA · PERGUNTA | nenhuma | VOCÊ (a laje das pegadas, §113), LER (mural), SENTENÇA, PERGUNTA (o quiz) |
| `eu esperar voce` | EU · ESPERAR · VOCÊ | **ESPERAR** | ele acabou de esperar (passo 3); o dado diz `eu esperar` desde o cap. 1 |
| `voce escrever` (dado) | VOCÊ · ESCREVER | nenhuma | com o desenho da pena (`pic: 'escrever'`, já existe em `sketch.ts`) |

Pedem o léxico em dia (seção 4): EU e ESPERAR passam ao capítulo 2 (o achado delas é esta cena); SENTENÇA e LER já são ensinadas por figura
no cap. 1 e ainda estão marcadas 7 e 3.

**Força (E3):** a cena inteira é **0** (promessa de reencontro), como já está na tabela. O dado não fala durante a cena nem sobre ele; olha para
o friso e para o giz, não para o Escrivão.

**O que o motor precisa [motor]:** (a) a caixa escrevendo junto com a mão na parede (hoje `room1.ts` escreve na parede e depois na caixa);
(b) o friso: inscrições acendíveis numa corrente, na ordem do caminho, acendendo uma a uma com intervalo que encurta, só as das salas visitadas,
e a câmera seguindo em etapas; (c) o pular da abertura reaproveitado para esta cena; (d) a pose de "deixar na mureta" (a mão esquerda numa
borda, `ledgeY`, já existe, §114).

---

## 3. O Arquivo alto (s10, 2º andar)

**Objetivo:** a comparação que planta a virada do cap. 4. A linha 1 dele termina em BOATO (o altar do Tribunal); aqui, nas sentenças dos que
vieram antes, a mesma linha termina em CONFIRMADO. O jogador faz a comparação; o pensamento só constata.

### O que se lê
| o quê | glifos | onde | canal |
|---|---|---|---|
| **As tábuas antigas**, centenas, nas estantes de pedra. Na primeira linha de cada uma: | `voce acender casa conf` | todas iguais (o que importa é que são iguais) | frase; todas as palavras já lidas no cap. 1 |
| Logo abaixo, a segunda linha (ainda não se lê; PENA chega na s11): | `pena igual crime conf` | nas mesmas tábuas | avistada; relida depois da s11 e da s18 |
| **O resto de cada tábua, gasto, liso, ilegível** | (nada) | | **[DECIDIR]** item 6: as linhas 3 a 7 (com `voce condenado conf` no fim) só no Arquivo na rocha do cap. 4 |
| **A tábua mais velha**, separada das outras, rachada, com um relevo em cima (o achado de CRIME, seção 4): | `crime igual mentir conf` | no fundo do Arquivo, num pedestal baixo, de frente para quem entra | figura |
| Uma **vaga vazia** numa estante (onde está a p23) | | **[cenógrafo]** | |

### O pensamento
Só se ele viu a linha 1 no altar do Tribunal (a inscrição da acusação foi avistada); senão, silêncio. Ao olhar a primeira tábua (a mira
parada na frase, como numa leitura), uma vez, sem travar o jogo:

| pt | en | es |
|---|---|---|
| A mesma frase. Aqui, outra marca. | The same sentence. A different mark here. | La misma frase. Aquí, otra marca. |

Nada mais. Nenhum segundo pensamento ao olhar outras tábuas (todas iguais já dizem o que há para dizer).

**Legenda da sala** (se o Arquivo alto for sala própria; se for parte da Biblioteca, não há legenda nova):
| pt | en | es |
|---|---|---|
| Tábuas até o teto. | Tablets to the ceiling. | Tablas hasta el techo. |

**No jogo (30/11, `rooms/c2arquivo.ts`):** o nome «O Arquivo Alto» / «The High Archive» / «El Archivo Alto»; o título dos autos **CRIME** (não bate:
ela nomeou o lugar, os autos o que ele guarda; a sala fica em cima da Balança do cap. 1, cujo título é PENA); as tábuas com
«PENA IGUAL CRIME CONFIRMADO» embaixo, menor (avistada); a tábua mais velha com «CRIME IGUAL MENTIR CONFIRMADO» (item 7). Sem pensamento no ensino do
giz, na tábua mais velha nem na ala escura.

**O puzzle refeito (06/12, «as frases que pesam»; `DESIGN.md` §167 e §167.2, `PUZZLES.md` Sala 35).** Saíram os braseiros pendurados, a lisa
«ACENDER BRASEIRO TRÊS CONFIRMADO», o boato «ACENDER BRASEIRO UM BOATO» e as legendas próprias do erro («A balança pendeu.», «A Casa contou outra
coisa.», «A Casa confirmou outra coisa.»). Agora:
- **a lisa:** `crime igual n2 grande conf` (o peso do CRIME, só o giz lê);
- **as doze tábuas de madeira nas bacias**, todas em BOATO, de dois tipos: as de fogo, `acender n grande|pequeno boato` (valem quando exatamente n
  tábuas daquele tamanho queimaram), e as de peso, `crime igual ... boato` (`n4 grande`, `n3 pequeno`, `n4 pequeno`, `dado`); a lista inteira e a
  posição de cada uma estão no `PUZZLES.md`;
- **a pedra do CRIME** com o rótulo `crime`; **a lei** na moldura, `n2 boato igual verdade conf`; **a cartela**, `igual conf`;
- **o erro** é a recusa de sempre (`story/recusa.ts`, L3, nos três idiomas): «A Casa recusou · Tudo voltou ao lugar.».
Nenhum pensamento novo, nenhuma fala: qualquer frase diante das bacias seria a dica. A legenda «Tábuas até o teto.» fica (só o lugar; não diz que
as tábuas pesam nem que queimam). **Força: 0** (são pesos e fogo de tábuas; nada aponta quem escreve; nenhum final empurrado).

**Força:** 0. As tábuas com CONFIRMADO são da Casa e dos condenados antigos; não falam do Escrivão. (As que terminam em pergunta, força 3,
ficam para o Arquivo na rocha, cap. 4: **nenhuma** aqui.)

### As Gangorras (s6; no jogo, `rooms/c2gangorras.ts`; conferida com a sala refeita em 07/12: DESIGN.md §174 e §174.2)
| o quê | pt | en | es |
|---|---|---|---|
| nome (o apelido dela; fica, §164) | As Gangorras | The Seesaws | Los Balancines |
| legenda | Esse chão eu conheço. | I know this floor. | Este suelo lo conozco. |
| título dos autos | FAZER (`fazer`; não bate; lê-se desde o relevo do alto do elevador, s9, três salas depois: §4) | | |
| erro (a recusa de sempre, L3, `story/recusa.ts`; era «O fogo escreveu outra coisa.») | A Casa recusou · Tudo voltou ao lugar. | The House refused · Everything is back in place. | La Casa lo rechazó · Todo volvió a su lugar. |

- **A legenda fica.** É o chão do Fio de Fogo de novo: ele reconhece, não explica. Não diz calha, óleo, ordem nem gasto; lembra o chão, não a
  lição do Fio («fogo no centro»), que é a suposição que a sala derruba.
- **Sem pensamento nem fala.** Saíram «ACENDER UM» e o soquete; nada entra no lugar. Uma frase sobre a ordem dos fogos ou a calha que se gasta
  seria a dica que a régua proíbe.
- **O título dos autos fica FAZER**, com outro porquê: antes repetia a porta; agora a porta pede DIZER e os autos registram FAZER («dizer era
  fazer», sem ninguém dizer; os dois glifos diferem por uma linha). DIZER já é da s15. Não ajuda no puzzle. **Força: 0.**
- **O achado de FAZER (19/12): o relevo `dizer` · `igual` · `fazer` no alto do elevador da s9** (§4; `docs/PENSAMENTOS_CAP1-3.md` §4). Com a
  porta em DIZER a palavra tinha ficado sem lugar que a ensinasse neste capítulo (`DESIGN.md` §174.2). O relevo fica **depois** desta sala de
  propósito: lido antes, o lema daria um motivo para copiar o FAZER a giz da entrada em vez do DIZER da porta, e mexeria numa armadilha que foi
  conferida como justa sem esse empurrão. Nada muda aqui dentro.

### A Balança Acesa (s7; no jogo, `rooms/c2balancaacesa.ts`; conferida com o puzzle refeito em 06/12: DESIGN.md §169 e §169.2)
| o quê | pt | en | es |
|---|---|---|---|
| nome na tela (§164; a chave continua «A Balança Acesa») | A Balança de Areia | The Sand Scale | La Balanza de Arena |
| legenda | Tudo aqui pende. | Everything here hangs. | Aquí todo pende. |
| título dos autos | ACENDER (`acender`) | | |

- **Saiu a frase da porta** («ACENDER TRÊS BRASEIRO») e com ela o par mínimo porta/moldura. O par nome/quantidade agora mora **na moldura**:
  «DOIS E CINCO», «TRÊS E CINCO», «QUATRO E CINCO» (o número sozinho é nome) ao lado de «ACENDER CINCO BRASEIRO» e «ACENDER TRÊS PEQUENO BRASEIRO»
  (o número antes da coisa é quantidade), todas BOATO; a lei «TRÊS BOATO IGUAL VERDADE CONFIRMADO». Só palavras do cap. 1 mais o E; até 5 símbolos.
- **Sem pensamento nem fala.** A legenda fica: diz o lugar (as coisas penduradas), não corda, fogo nem queda.
- **O E com dois achados antes da s7:** o relevo da s4 e, desde 06/12, a mesma tábua menor na parede da esquerda da lousa 1 da s5 (A Lousa de
  Pedra), sem frase embaixo. **Força: 0** (nada do Escrivão nem dela; nenhum final empurrado).

### As Pontes Levadiças (s8; no jogo, `rooms/c2levadicas.ts`; conferida com o puzzle refeito em 06/12: DESIGN.md §170 e §170.2)
| o quê | pt | en | es |
|---|---|---|---|
| nome na tela (o mesmo da chave) | As Pontes Levadiças | The Drawbridges | Los Puentes Levadizos |
| legenda | A porta, lá no alto. | The door, way up there. | La puerta, allá arriba. |
| título dos autos | VOLTAR (`voltar`; não bate; lê-se no cap. 5) | | |

- **A lei, nova:** «IGUAL TODOS CONFIRMADO» (`igual todos conf`), na parede do fundo, à esquerda da porta; a porta continua com a frase da s1
  («PLACA ABRIR PORTA CONFIRMADO»). Três símbolos, o verbo primeiro, a marca no fim, todos lidos antes (TODOS e CONFIRMADO no cap. 1, IGUAL na s2).
  É a mesma frase da porta do Móbile (s14) e da 2ª linha da porta da Balança Grande (s18), com o mesmo sentido (TODOS são as máquinas, cada uma
  IGUAL), e agora aparece primeiro aqui: as três cartelas IGUAL das rodas dão o que TODOS conta. Não diz passar do ponto, cesto, caixa nem volta.
- **Sem pensamento nem fala.** Saiu «A pedra ficou lá embaixo. Não volta sozinha.» (explicava a mecânica) e não entra nada no lugar.
- **Força: 0** (pesos, fogo e pontes da Casa; nada do Escrivão nem dela; nenhum final empurrado).

### A Lacuna (s12; no jogo, `rooms/c2lacuna.ts`, narrador 30/11)
| o quê | pt | en | es |
|---|---|---|---|
| nome na tela (§164; a chave continua «A Lacuna») | A Torre | The Tower | La Torre |
| legenda (§164; era «Os ganchos esperam.») | O chão, lá embaixo. | The floor, far below. | El suelo, allá abajo. |
| título dos autos | NOME (`nome`; bate) | | |
| erro (o de sempre) | A Casa não aceitou · A balança pendeu. | The House did not accept it · The scale tipped. | La Casa no lo aceptó · La balanza se inclinó. |

- A legenda era «Falta o nome.», que entregava a virada (GRANDE não serve, é preciso o nome). Agora diz o que se vê de cima: o pórtico e os ganchos
  parados sobre as pedras, à espera de uma ordem. "La Laguna" lia lagoa numa sala úmida.
- **Sem pensamento.** O giz que some num pó e os ganchos que estremecem mostram o boato; uma frase ali descreveria a tela. Sem legenda nova no boato
  (não é erro: não há escuro).
- **As frases ficam** (os glifos são do enigmista): «PEGAR PEDRA [PEQUENO] CONFIRMADO» (4 símbolos; PEGAR é a desconhecida, ensinada pela própria
  demonstração) e «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO» (7, um acima do ~6, todas já lidas). O PEDRA repetido fica: cada casa é a sua pedra, a de
  baixo é a demonstração mais «E PEDRA ▢», e sem ele «PEDRA TRÊS E CINCO» admitiria uma pedra só chamada TRÊS-E-CINCO. O número depois de PEDRA é
  nome (LINGUA.md); a qualidade no lugar do nome nomeia quando há uma só (a regra nova anotada no LINGUA.md).
- **A p25 vai para a s13** (A Lousa de Giz), na seção 1.

### A Lousa de Giz (s13; no jogo, `rooms/c2lousagiz.ts`, narrador 30/11)
| o quê | pt | en | es |
|---|---|---|---|
| nome (o apelido dela) | A Lousa de Giz | The Chalk Slate | La Pizarra de Tiza |
| legenda (§164; era «Uma pedra já desceu.», que apontava o centro afundado) | Pó branco em tudo. | White dust on everything. | Polvo blanco en todo. |
| título dos autos | MENOS (`menos`; não bate) | | |
| erro | A Casa não aceitou · O peso e o giz escreveram outra coisa. | The House did not accept it · The weight and the chalk wrote something else. | La Casa no lo aceptó · El peso y la tiza escribieron otra cosa. |

- **O nome fica:** é a 3ª lousa dela (A Lousa, a de Pedra, a de Giz), e ela nomeia pela novidade, como na s5.
- **A legenda** era «Uma pedra já está no chão.» (placeholder). Ficou mais curta e sem "chão" (já é da s6); "desceu" e não "caiu", porque ela está
  na corrente. Constata a anomalia que se vê da galeria sem dizer se aquela pedra é um ponto dado ou um estorvo: serve tanto à isca (a cruz MAIS)
  quanto à saída.
- **O título dos autos: MENOS, não JULGAR.** JULGAR já é o título do Tribunal, e na s13 seria o terceiro JULGAR da sala (o modelo, o relevo, o
  título); pelo mesmo critério da Balança Acesa (CONTAR já era da Lousa) e da Lacuna (PEGAR e PEDRA repetiriam a estela), sai. GIZ só repetiria o
  apelido. MENOS não bate: ela nomeou o instrumento; os autos, o que a sala pede, que é tirar um ponto do glifo (a 1ª vez no jogo). E fica em cima
  da casa com o nome dela esfregado e da p25 ("só o nome tinha sumido"). Lê-se desde a s2 (MENOS acende no prato que sobe). Não ajuda no puzzle: o
  modelo já mostra o centro vazio, e MENOS não diz qual ponto nem como (o IGUAL). Força 0 na escada E2.
- **O erro fica** («O peso e o giz escreveram outra coisa.»): é a família da s5 («O peso escreveu outra coisa.») e da C8 («O peso e o giz
  escreveram alguma coisa.»), e diz só que o desenho não é o do modelo.
- **O relevo de JULGAR** (o achado, à esquerda da porta): o rótulo `julgar` embaixo, uma palavra só, sem marca (é rótulo, não frase de porta),
  como os rótulos do mural de PENA. Confere com a seção 4. O da s18 fica como reforço.
- **Sem pensamento.** A cópia que pisca a cruz com o ponto do meio, ao lado do modelo sem ele, já diz o porquê do erro.
- **As frases ficam** (os glifos são do enigmista): «ACENDER DOIS» no quadro (como o «ACENDER UM/DOIS» das lousas da s5, que também não termina
  em marca: é o orçamento do quadro, não frase de porta) e «PEGAR PEDRA ▢ CONFIRMADO» no segredo da p25.

### O Móbile (s14; no jogo, `rooms/c2movel.ts`, narrador 30/11)
| o quê | pt | en | es |
|---|---|---|---|
| nome (o apelido dela) | O Móbile | The Mobile | El Colgante |
| legenda | Daqui de cima, parece brinquedo. | From up here, it looks like a toy. | Desde aquí arriba, parece un juguete. |
| título dos autos | MAIS (`mais`; não bate) | | |
| erro | A Casa não aceitou · O móbile pendeu. | The House did not accept it · The mobile tipped. | La Casa no lo aceptó · El colgante se inclinó. |
| anotação dela em PENA (`HER_NOTES`, item 14) | o que pesa? | what weighs? | ¿lo que pesa? |

- **O nome fica** em português e inglês: ela vê o brinquedo de berço (é dela, humana, no meio das pedras). **Em espanhol, «El Colgante»**: "El Móvil"
  lê telefone (o próprio jogo diz "Gira el móvil" no aviso de girar a tela), e "El Móvil colgante" continua com o telefone dentro. "Colgante" é a
  coisa que pende, curto como "El Hueco".
- **A legenda** era «Tudo pende de um gancho só.» (placeholder): repetia o «pende» da s7 e os ganchos da s12, e "um gancho só" apontava para a soma
  (a viga de cima carrega tudo). Agora é o que se vê da galeria, onde a sala começa: de 4 m acima, parece brinquedo; lá embaixo são pedras de 2.
  Conversa com o apelido sem explicá-lo e não diz nada da conta.
- **O título dos autos: MAIS, não COLOCAR.** COLOCAR repetiria a estela e a demonstração (o critério da Lacuna e da Lousa de Giz). MAIS não bate:
  ela viu um brinquedo; os autos, o que se pôs nos pratos. Faz par com o MENOS da s13 (tirar um ponto, pôr uma pedra): no mapa do caderno, lado a
  lado, os autos do capítulo da Medida leem como uma conta. Lê-se desde a s2. Não ajuda no puzzle (não diz em que prato nem quanto). Força 0 na
  escada E2. (Na tabela de `puzzles.md`, a linha 14 foi atualizada.)
- **O erro fica** («O móbile pendeu.»): a família de «A balança pendeu.»; vale para qualquer erro (uma viga ou as duas).
- **A frase da porta fica** «IGUAL TODOS CONFIRMADO» (proposta; os glifos são do enigmista): três símbolos, o verbo primeiro (IGUAL = pesar), a
  marca no fim, todas lidas antes. É honesta: TODOS são as duas vigas, e a leitura "todos os pratos iguais" falha à vista (a viga de cima pende),
  o que ensina a soma em vez de enganar. Acende sozinha; não é exigida.
- **Sem pensamento**, também sobre o número antes da coisa: a demonstração e a pilha que cai já explicam (LINGUA.md, a regra anotada).
- **A pergunta q13 (PENA)** no corredor depois da s14: as opções «pena · peso · crime · pedra» ficam (en penalty · weight · crime · stone; es pena ·
  peso · crimen · piedra). "Peso" é o erro dela, e agora a anotação dela em PENA está no caderno (`HER_NOTES`), como o item 14 decidiu.

### A Balança que Fala (s15; no jogo, `rooms/c2cestos.ts`, narrador 30/11; conferido com a máquina nova, as cordas cruzadas, em 06/12: DESIGN.md §166 e §166.2)
| o quê | pt | en | es |
|---|---|---|---|
| nome na tela (§164; a chave continua «A Balança que Fala») | A Balança dos Cestos | The Basket Scale | La Balanza de los Cestos |
| legenda | Iguais por fora. | Alike on the outside. | Iguales por fuera. |
| título dos autos | DIZER (`dizer`; bate; lê no cap. 3) | | |
| erro (a recusa de sempre, L3, `story/recusa.ts`) | A Casa recusou · Tudo voltou ao lugar. | The House refused · Everything is back in place. | La Casa lo rechazó · Todo volvió a su lugar. |

- **O nome fica.** Os cestos não se abrem; quem diz o peso é a balança, pelas frases e pela altura em que a roda deixa cada coisa. Ela pôs a fala na
  máquina, como pôs a escrita na Casa (A Casa Escreve). Faz par com «A Balança Acesa». **Em inglês, «The Scale that Speaks»** (era «The Speaking
  Scale», placeholder): "The Talking Scale" lê a balança de banheiro que fala o peso; a frase relativa segue a dela, como "What the House Confirms".
  (Na tela, desde o §164, o nome é «A Balança dos Cestos»; o «Fala» ficou só na chave.)
- **A legenda fica** (Pedro, 06/12: «não troca»). Constata o que a galeria mostra (cinco cestos com nome, idênticos por fora, ao lado de pedras que
  se distinguem) e deixa a dúvida no "por fora", sem dizer a conta, a roda nem a altura. Com a máquina nova ela ajuda MENOS que antes: a dúvida do
  "por fora" (o que há dentro) qualquer balança de cestos já dá, e não aponta para as cordas; a leitura "pesam igual" as próprias alturas desmentem à
  vista. **Força 1** (registrada em `HISTORIA.md` E3, conferida em 06/12): aparece com o Escrivão na borda, e relida depois da nota ("o mesmo manto com
  outra pessoa dentro", E1) ganha outro sentido; antes dela, fala de cestos. A roda diz o de dentro de cestos, não aponta ninguém.
- **O título dos autos fica DIZER.** Bate: ela ouviu a balança falar; os autos registram o que se diz, e o peso só se sabe dito (nas frases e na
  roda). Avistado agora, lê-se no cap. 3 (a figura já está na estela dos Banhos Secos, «CONTÁVEIS DIZER CONFIRMADO»). No mapa do caderno, ao lado do
  ESCREVER da s16 (que o Escrivão escreve nesta sala): o dito e o escrito. DENTRO, ACIMA e ABAIXO entregariam o puzzle (e só se leem nos caps. 5 e
  6); LER é o tique do Escrivão («VOCÊ LER ?») e puxaria o olho para ele. Não ajuda no puzzle: não diz que a altura fala, nem corda, nem prato.
  Força 0.
- **Sem pensamento**, também diante da roda. Qualquer frase sobre as alturas ("Esse ficou lá em cima.", "Os dois no meio.") seria a dica de
  mecânica que a régua proíbe; uma mais vaga só repetiria a legenda. As alturas já estão à vista desde a galeria, e o segredo do canto da entrada (a
  laje e o cesto aberto, na mesma roda) mostra a regra com o corpo do jogador.
- **Um pensamento no Escrivão (19/12; era «sem pensamento», 30/11):** quando ele termina o título, vira e vai, «Sempre um passo na frente.» ·
  «Always a step ahead.» · «Siempre un paso por delante.» (`c2cestos.ts`, não para o jogo; só com o jogador na sala). É a reação pedida pela
  regra de 16/12 (o jogo não tem voz: o pensamento cria a ligação com o personagem). Fala do caminho, não do que ele escreve nem dos cestos;
  sai uns seis segundos depois da entrada, antes de qualquer gesto. **Força 0, não sobe a cena** (que continua 1, pela legenda). O "O giz ainda
  solta pó." do §6 continua de fora: o pó se vê. Todas as reações dos caps. 1 a 3: `docs/PENSAMENTOS_CAP1-3.md`.
- **As frases ficam** (os glifos e a prova são do enigmista; conferidas contra o LINGUA.md em 06/12): no cesto do CRIME, «CRIME IGUAL DOIS E DOIS
  CONFIRMADO» (6); na moldura, «QUATRO IGUAL PEQUENO E UM CONFIRMADO» (6), «DOIS E UM IGUAL QUATRO GRANDE CONFIRMADO» (7) e «TRÊS E DOIS IGUAL QUATRO
  GRANDE CONFIRMADO» (7). Todas as palavras lidas antes, nenhuma desconhecida; o CINCO aparece só como nome de cesto (não se exige). O número antes da
  coisa é quantidade (QUATRO GRANDE), sozinho é nome (QUATRO IGUAL, DOIS E DOIS): a s15 é onde os dois lados se encontram, como o LINGUA.md prevê, e
  aqui o mesmo QUATRO é nome numa frase e quantidade nas outras duas. PEQUENO sozinho depois de IGUAL é "um pequeno" (a pedra rotulada). As duas de
  7 símbolos passam do teto de ~6 (o mesmo excesso aceito na Lacuna e na s17): a 6ª palavra é o GRANDE da quantidade, sem o qual a frase muda de
  sentido. Nenhuma frase tem história: são pesos de cestos. A tábua da porta tem uma linha só, a de baixo de antes.
- **«PENA IGUAL CRIME CONFIRMADO» na porta não estraga a s18; prepara.** É a forma das sentenças antigas (C: "as mesmas linhas terminam em
  CONFIRMADO"), já avistada nas tábuas da s10, e aqui o jogador a cumpre com as mãos: põe a pena igual ao crime e a Casa confirma. A s17 e a s18
  repetem a porta; no altar da s18, a mesma frase com BOATO, a dele. A virada continua sendo uma comparação que o jogador faz (C), e fica mais nítida
  com três portas iguais antes. Nenhuma das frases dos cestos diz a linha 2 inteira.
- **As frases da s17 e da s18** (a ficha nova, §142.2) também passam: todas as palavras lidas antes, uma desconhecida no máximo (nenhuma). Duas
  observações, sem mudança: «UM E TRÊS IGUAL TRÊS PEQUENO BOATO» tem 7 símbolos (o mesmo excesso aceito na Lacuna) e põe o TRÊS nome e o TRÊS
  quantidade na mesma frase, que é a lição da s15 cobrada; «UM E DOIS IGUAL UM CONFIRMADO» lê bem porque o UM do fim está sozinho (nome). Na s18,
  «QUATRO IGUAL QUATRO PEQUENO BOATO», o boato de que o nome é o peso, e as outras "X IGUAL Y BOATO" treinam, na mesma sala, a forma da linha 2:
  quando o altar disser «PENA IGUAL CRIME BOATO», ele já sabe que um boato pode ser verdade (B9) e não sabe qual.

### O Fio Pesado (s16; no jogo, `rooms/c2fiopesado.ts`, narrador 05/12)
| o quê | pt | en | es |
|---|---|---|---|
| nome na tela (§164; a chave continua «O Fio Pesado») | O Forno | The Furnace | El Horno |
| legenda | Fuligem até o teto. | Soot up to the ceiling. | Hollín hasta el techo. |
| título dos autos | ESCREVER (`escrever`; não bate; o que o Escrivão escreve na s15) | | |
| erro | A Casa não aceitou · O fogo e o giz escreveram outra coisa. | The House did not accept it · The fire and the chalk wrote something else. | La Casa no lo aceptó · El fuego y la tiza escribieron otra cosa. |

- **O nome fica:** ela nomeia pela novidade (o Fio de Fogo com o peso das gangorras), como nas três lousas. "Thread" e "Hilo" como no Fio de Fogo, para
  o par ler no mapa do caderno. ESCREVER não bate: ela viu o fio com peso; os autos registram o que se faz nele.
- **A legenda** era «O fogo da parede não tem pressa.» (placeholder do enigmista, que ele mesmo apontou como dica forte): entregava o relógio, a
  camada mais funda do puzzle. A nova constata o que se vê de quem entra, a fuligem preta em cima das canaletas de parede, das prateleiras e dos nove
  (a arte, DESIGN §143.7): o fogo correu muito ali. As prateleiras de F e G estão à vista de qualquer jeito; ela não diz que o fogo desce, nem
  devagar, nem que dá tempo. Força 0.
- **O erro fica:** a família da s6 de antes («O fogo escreveu outra coisa.»; hoje a s6 usa a recusa comum) e da s13 («O peso e o giz escreveram outra coisa.»); diz só que o desenho não é o
  do modelo, e a cópia que pisca mostra o quê.
- **Sem pensamento e sem fala do dado.** O fogo que desce a parede se mostra sozinho; uma frase ali seria a dica. Nem ao achar a p26 (o pensamento
  de toda folha achada basta).
- **A p26 está aqui** (seção 1): o segredo da ficha 3.5, perto da entrada, no canto da vela dela e dos riscos na parede esquerda. Um nicho fechado à
  vista; uma laje que parece chão; no escuro de um erro, a cal a contorna; o dado de Peso nela abre o nicho. DESIGN §143.8.

### O Ensaio (s17; no jogo, `rooms/c2ensaio.ts`, narrador 05/12)
| o quê | pt | en | es |
|---|---|---|---|
| nome (o apelido dela) | O Ensaio | The Rehearsal | El Ensayo |
| legenda | Ar frio, lá do fundo. | Cold air, from further in. | Aire frío, desde el fondo. |
| título dos autos | ANTES (`antes`; bate; lê desde o cap. 1) | | |
| erro (a recusa da L3, §159; desde a s17 refeita, §165) | a recusa comum (`src/story/recusa.ts`): «Tudo voltou ao lugar.» | «Everything is back in place.» | «Todo volvió a su lugar.» |

> **06/12, a s17 refeita (DESIGN §165; conferido pelo narrador, §165.2).** A máquina dos boatos e da lei saiu; a Casa pesa duas vezes. O que mudou
> aqui: o erro é a recusa comum (nada pende, nada diz por quê); o ANTES continua e continua sem ajudar (não diz qual linha vem antes); o
> «sem pensamento» vale ainda mais (uma frase sobre a ordem seria a dica). As frases novas (as duas da porta, as três da moldura, a do CRIME e a do
> fundo do QUATRO) passam no LINGUA.md e na escada E2: DADO pesando num prato e no outro é força 0 para o Escrivão e não empurra final (as duas
> linhas são simétricas: o dado vai de um lado e do outro, e as duas terminam na marca de toda porta). Nome, legenda e p27 ficam. As notas abaixo
> sobre boatos, lei, «queimar UM e QUATRO» e «a balança pendeu» são da versão antiga.

- **O nome fica** (era o placeholder da ficha, «o ensaio do fim»). Ela nomeia por comparação, como no Fio Pesado: viu a Balança Grande do Mirante
  (p24) e a vê de novo pela grade do desvio; a balança desta sala é a mesma máquina, antes da de verdade. É um palpite humano (palavra de teatro),
  como os dela, e casa com o que a arte fez (a antessala onde a Casa ensaiava a pesagem, §157.5). Em português e espanhol "ensaio/ensayo" também é
  texto escrito, na Casa que escreve; o inglês fica só com o ensaio, e tudo bem. Ponderado e recusado: «A Sala de Espera» (o banco do fundo; mas o
  nome puxaria o olho para um banco sem segredo, longe do puzzle, e encostaria no ESPERAR do Escrivão e do dado).
- **A legenda** era «Quatro cestos fechados.» (placeholder): descrevia a tela, o mesmo defeito do placeholder da s15. A nova é o que se SENTE da
  galeria: a nave é mais fria e mais molhada que a s15, e o ar do salão entra pela grade (a teia balança, a umidade sobe no desvio; a arte já dá a
  causa). "Lá do fundo" é o fundo da sala e o fundo da Casa (o salão fica abaixo); "further in" e "el fondo" guardam o mesmo. Puxa o olho para o fundo,
  onde estão a tábua da porta e o desvio, e não diz nada da conta nem dos boatos. A família de «Fuligem até o teto.»: coisa + lugar. Força 0.
- **O título dos autos: ANTES.** Bate: ela nomeou o ensaio; os autos dizem o que ele é, a sala de antes da Balança Grande. Lê-se na hora (ANTES tem
  figura nos Nichos e na Casa Escreve, e é puzzle no cap. 1). Não ajuda no puzzle: sem número, não diz corda nem prato, e queimar UM e QUATRO não pede
  ordem (precedentes: MENOS e MAIS, palavras de puzzle que não ajudam). **DE NOVO, a sugestão da ficha, fica de fora** por dois motivos: é palavra de
  final (repetir; nenhum texto empurra um final) e é a palavra que ela escreveu na parede lisa na 1ª passagem (`HISTORIA.md` B6): o Escrivão
  escrevendo, a giz, a palavra dela seria um hábito dela repetido por ele, força 2, que os capítulos 1 a 3 não admitem (E2). Sem título também não:
  toda sala de puzzle tem o seu, e uma sala sem título leria como respiro no mapa do caderno ou como a porta sem título do Mirante (que é da s16).
  SABER (lê no cap. 3, rima com a p27) foi a alternativa; ANTES ganha por bater com o nome e por ler já. Relido no cap. 5, quando o jogador vê os autos
  escritos antes do fogo, ANTES pesa outra coisa: sobre a sentença, não sobre quem a escreve. Força 0. Entra no friso da cena do giz como as outras
  (`friso.ts` lê `ROOM_AUTOS`; fica além do Escrivão, no escuro).
- **O erro fica o de sempre** («A balança pendeu.», o padrão de `pesoCestos.ts`): a balança mostra o lado, que é o que o erro tem de ensinar aqui.
- **Sem pensamento e sem fala do dado**, como a s16. O raciocínio da sala (a lei decidindo entre boatos que dizem o mesmo) é do jogador; qualquer frase
  seria dica ou eco da legenda. Nem na grade: hoje atrás dela há só o escuro, e quando a s18 existir a vista fala sozinha (se fizer falta, a s18 decide).
- **A p27 fica como está** (seção 1; conferida no lugar). É o passo seguinte da p24: lá ela não sabia o que vai no outro prato; aqui já sabe que os
  pratos se igualam, e o que falta é o crime ("Se eu soubesse o que fiz, saberia quanto falta"). "Quanto falta" serve também ao erro dela em PENA ("o
  que pesa?"). A pedra que pergunta está à vista, a tábua «CONDENADO CRIME ?» em cima do nicho; a lisa ao lado diz PEDRA, mas "também pergunta" só cabe
  na do «?». Rima com o «Que crime?» do altar da s18 sem adiantá-lo (a folha é segredo). Com a p26 (o nome) ao lado no caderno, as duas coisas que ela
  não sabe de si: o nome e o crime. Medida: 7 / 8 / 7 linhas de 16 letras. Força 0.
- **A contagem do banco do fundo é dela** (item do cenógrafo, §157.5). No diário não há ninguém além dela e do «de capuz» (o 5º Escrivão), e o de capuz
  escreve, não espera; a mania de contar é dela («Conto tudo», p7, p18, p23), e a giz ela tem desde a p25. Nenhum texto diz, e não precisa: é o mesmo
  rastro das salas por onde ela passou (a vela e os riscos da s16). São **nove riscos**, um grupo de cinco fechado e mais quatro: a contagem para antes
  do quinto, como as frases dela param no meio. **[cenógrafo]** tem de continuar VELHA (nenhum risco fresco): o risco fresco é o do Escrivão na
  Galeria, força 1 na tabela E3. Força 0.

### A Balança Grande (s18, o fim do capítulo; no jogo, `rooms/c2balancagrande.ts`, narrador 06/12)
| o quê | pt | en | es |
|---|---|---|---|
| nome (o apelido dela) | A Balança Grande | The Great Scale | La Balanza Grande |
| legenda | Lá de cima, parecia menor. | From up there, it looked smaller. | Desde arriba parecía más pequeña. |
| título dos autos | AGORA (`agora`; não bate; lê desde o cap. 1) | | |
| erro | (o da recusa, do motor: «A Casa recusou · Tudo voltou ao lugar.»; nada da sala) | | |

- **O nome fica**, e o espanhol muda. Ela nomeia pelo tamanho, como «A Lei Pequena», e fecha a família das balanças dela (A Balança, A Balança Acesa,
  A Balança que Fala). É o nome que a p24 ("Num prato cabe uma pessoa") e o mural do Mirante já preparam. **«La Balanza Grande»** (era «La Gran
  Balanza»): com o adjetivo antes, o espanhol fica solene, e ela não é; depois, como «La Ley Pequeña», é o tamanho. **«The Great Scale»** fica:
  "great" de tamanho, como em "great hall"; "The Big Scale" soaria infantil.
- **A legenda** era «Tudo aqui pende de alguma coisa.» (provisório): descrevia a tela e apontava para as cordas (o que pende é o que se queima),
  além de repetir o «pende» da s7. A nova compara com a memória: ele viu esta balança de cima, do Mirante (23 m acima) e pela grade do Ensaio, e de
  perto ela é maior. Constata, sem pergunta; conversa com o nome sem explicá-lo; não diz nada dos pratos, da viga, das cordas nem da conta. Faz
  rima com a do Móbile («Daqui de cima, parece brinquedo.»), agora vista de baixo. Força 0.
- **O título dos autos: AGORA, não SENTENÇA.** SENTENÇA já é o título da Biblioteca (o critério da Lousa de Giz, que deixou JULGAR para o Tribunal);
  IGUAL e PENA esperam a Placa, Os Quatro Pratos e O Contrapeso; GRANDE só repetiria o apelido (o critério das Pontes Levadiças); TODOS repetiria
  a porta («IGUAL TODOS CONFIRMADO»; o critério da Lacuna e do Móbile). AGORA faz par com o ANTES do Ensaio: as duas vêm do mesmo mural dos Nichos
  (cap. 1, ANTES · AGORA · DEPOIS, e o AGORA é a mão acendendo o braseiro), e no mapa do caderno a antessala e a balança leem ANTES · AGORA, o
  ensaio e a vez. Relido no cap. 5 («Já está escrito»), um AGORA escrito antes de ele chegar pesa outra coisa, sobre a sentença e não sobre quem a
  escreve. Não ajuda no puzzle (sem número nem coisa). Força 0. Entra no friso da cena do giz como os outros (`friso.ts` lê `ROOM_AUTOS`; além do
  Escrivão, no escuro).
- **Sem pensamento e sem fala do dado** em toda a sala, também na lisa, no erro e na porta que abre. O momento de história do fim do capítulo é o
  altar do Eco (a etapa seguinte), com o «Que crime?» da seção 5; um pensamento antes dele gastaria a cena. Uma frase na lisa ou na recusa seria
  dica (a régua: nenhuma ajuda além do ensino dos glifos).
- **As frases ficam** (os glifos e a prova são do enigmista; conferidas contra o LINGUA.md): as quatro confirmadas, os três boatos, a lisa «CRIME
  IGUAL QUATRO GRANDE BOATO», a lei «DOIS BOATO IGUAL VERDADE CONFIRMADO» e a porta. Todas as palavras lidas antes, nenhuma desconhecida. Duas com 7
  símbolos («CINCO E CRIME IGUAL QUATRO GRANDE BOATO», como o excesso aceito na Lacuna e na s17). QUATRO GRANDE é quantidade (o número antes da
  coisa); o QUATRO sozinho é o cesto.
- **A lisa verdadeira na história (a conferência pedida, 06/12): não contradiz nada; reforça.** (1) O CRIME é um cesto **fechado**: ninguém vê o
  que tem dentro; o peso dele só se sabe por um **boato**, numa pedra que só o **giz** lê (giz é boato, `HISTORIA.md` C), e o boato é verdade.
  É o B9 em miniatura: o crime existe porque foi dito, e o que se disse se cumpre. (2) O jogador põe a pena igual ao crime com as próprias mãos e
  a porta diz «PENA IGUAL CRIME CONFIRMADO»; logo depois, no altar, a linha dele diz a mesma frase com **BOATO**. A comparação da virada (C) fica
  intacta, e mais aguda: ele acabou de pesar um crime que nunca viu, só conhecido de ouvir dizer. Por isso o **«Que crime?»** do altar continua
  certo: ele sabe quanto o crime pesa, não o que é. (3) **Não empurra final:** na mesma sala, dois dos três boatos da parede mentem e só a lei decide;
  a lição continua «um boato pode ser verdade, e não se sabe qual» (seção 3, «A Balança que Fala»), que é o que a linha 2 pede. O boato que acerta é o
  escondido, o do crime, e isso inclina de leve para «o que dizem do crime é verdade» (Cumprir); fica aceitável porque nenhum texto diz o que fazer
  e Absolver e Repetir também são verdade (B9). (4) **Cutuca um erro plantado dela** (a p4, «O que está talhado não mente.
  O que alguém só disse, às vezes mente.»): aqui o talhado que diz BOATO acerta e o talhado que diz BOATO erra, na mesma parede; o que decide é a
  marca e a lei, não a pedra. Sem ninguém dizer. Nenhuma frase muda.

---

## 4. Os achados das palavras novas (e o léxico)

A regra de K2: cada palavra que a história usa tem um achado de canal forte ANTES de ser lida, sem mudar puzzle. Os três achados formam uma
**série de relevos no mesmo estilo** (o mesmo vulto de condenado, o mesmo traço), para o jogador reconhecer a família: o que alguém fez
(CRIME), o que se paga (PENA), quem pesa um no outro (JULGAR).

| palavra | onde | o que é | a frase | canal | antes de quê |
|---|---|---|---|---|---|
| **CRIME** | s10, o Arquivo alto (caminho principal) | **A tábua mais velha**, de antes de todas as sentenças iguais: um relevo de um vulto falando, com o traço da fala saindo da boca e a marca BOATO em cima dela (o mesmo desenho do mural DIZER/MENTIR dos Banhos Secos, cap. 1), e outros vultos em volta apontando para ele. Embaixo, talhado: | `crime igual mentir conf` | figura (a do MENTIR já é conhecida); CRIME é a única desconhecida | da linha 2 (s18) |
| **PENA** | s11, respiro 2 (caminho), na parede do mirante sobre o salão de pesos | **A Balança grande** (já prevista em F2): um relevo de balança com os pratos nivelados. No prato da esquerda, um vulto curvado carregando uma pedra grande nas costas, com o rótulo PENA; no da direita, o mesmo relevo da tábua do CRIME, pequeno, com o rótulo CRIME; IGUAL talhado no fiel. Lido da esquerda para a direita: | rótulos `pena` · `igual` · `crime` (sem marca) | figura + rótulo; PENA é a única desconhecida (CRIME vem da s10, IGUAL do cap. 1) | da linha 2 (s18) |
| **JULGAR** | s18, na parede acima do altar do Eco | Um relevo: uma balança cuja haste e travessão desenham o próprio glifo JULGAR (o glifo é uma cruz, `[[1,7],[3,5]]`: o poste e o travessão). Num prato, um vulto de pé; no outro, uma tábua de sentença. Atrás, um Contável (o vulto de pontos do mural CONTÁVEIS dos Nichos, cap. 1) com a mão no poste. Embaixo, talhado: | rótulo `julgar` | figura + rótulo (a forma do glifo É a balança) | do título JULGAR do Tribunal, que fica legível no mapa do caderno, e da lei perdida do cap. 4 |
| **FAZER** (19/12; `docs/PENSAMENTOS_CAP1-3.md` §4) | s9, A Volta à Biblioteca (caminho principal): o alto do elevador, na parede leste, em frente à porta da gaiola | Um relevo: **um braseiro aceso no meio e um vulto de cada lado**. O da esquerda fala (os três traços saindo da boca, o desenho da estela dos Banhos Secos e da tábua do CRIME); o da direita estende o braço para o fogo (o gesto do relevo dos Nichos, «CONTÁVEIS ACENDER BRASEIRO»). Um fogo só para os dois. Lido da esquerda para a direita: | rótulos `dizer` · `igual` · `fazer` (sem marca, sem moldura) | figura + rótulo; FAZER é a única desconhecida (DIZER vem dos Banhos Secos e da porta da s6, IGUAL do cap. 1). Reforço: a pergunta `q27`, no corredor depois da s13 | do título FAZER da s6 no mapa do caderno, do lema na praça (cap. 4) e dos autos (cap. 5) |

**[DECIDIR]** item 7 (CRIME = MENTIR é lore: o crime dos Contáveis era dizer sem confirmar; o Juiz e os Escrivães que talham CONFIRMADO falso
cometem o crime da própria lei, um pavio para o cap. 4). **[DECIDIR]** item 8 (o mural de PENA só com rótulos, ou com a frase inteira
`pena igual crime conf`). **[DECIDIR]** item 9 (JULGAR no cap. 2 ou no 3; um dado na mão do Contável do relevo, sem lançar, como semente da
lei perdida). Os três ficam longe de braseiros e placas e não são parte de puzzle nenhum **[enigmista]** confere.

**O de FAZER (19/12)** entra na mesma série, e não numa folha: folha é canal fraco (sem desenho, e ela erra), e as nove do capítulo já têm dono
(oito no jogo e a p22 reservada). Fica **depois da s6** (para não mexer na armadilha DIZER/FAZER de lá) e **fora do Mirante e do Arquivo** (o
Mirante já tem a PENA, a p24 e a C8; no Arquivo, outra tábua «X IGUAL Y» viraria peça do puzzle). No alto do elevador ele é a última coisa lida
antes da cena do giz: o Escrivão diz a giz e a Casa faz; duas salas depois, na Lacuna, é o jogador quem diz e a Casa quem faz. O relevo não tem
balança, pedra, corda nem cesto, e o IGUAL dele não tem moldura nem acende: não lê como pista do caminho sem a manivela **[enigmista]** confere.
Junto, a anotação dela no dicionário, em FAZER: «dizer com a mão?» · «say it by hand?» · «¿decir a mano?» (`HER_NOTES`; meio errada, como «o
que pesa?»).

**O Eco no altar (s18):** como o IGUAL da lei acendeu no altar do Tribunal, um **DE NOVO talhado no fundo do nicho** do altar acende quando o dado
volta com a face nova (canal `efeito`): é o que faz a face mostrar o glifo DE NOVO depois (Pedro, 02/12: a face do Eco mostra DE NOVO, não ECO) (`CLAUDE.md`, faces com o glifo do efeito) **[cenógrafo]**.

### O léxico (`tools/lexicon.mjs`): lista mínima
Nenhuma palavra nova é necessária. Mudanças de capítulo (a do achado), para o `verify_vocabulario` do cap. 2 bater:
| id | hoje | proposto | por quê |
|---|---|---|---|
| `eu` | 3 | **2** | achado: a cena do giz (s9), demonstração |
| `esperar` | 3 | **2** | achado: a cena do giz (s9), demonstração |
| `sentenca` | 7 | **1** | já tem mural com figura na Ala das Pedras (cap. 1) e é o título da Biblioteca ("lê" em D3) |
| `ler` | 3 | **1** | já tem mural com figura no cap. 1 |
| `escrivao` | 2 | **1** | já tem mural com figura no cap. 1 (a conferir; não muda nada no jogo) |
| `mentir` | 7 | **1** | já tem figura nos Banhos Secos (cap. 1); a tábua do CRIME depende dela |
| `denovo` | 3 | **2** | se o DE NOVO acender no altar do fim do cap. 2 (acima) |
| `crime`, `pena`, `julgar` | 2 | 2 (fica) | os achados acima |
| `fazer` | 2 | 2 (fica) | o relevo da s9 (19/12); o roteiro de 16/12 previa 2 → 4 (a praça do cap. 4), que agora é só o eco |
| `nome` | 2 | 2 (fica) | o Museu que pesa nomes; se o `enigmista` puser uma frase na entrada do Museu (sugestão: `nome igual coisa conf`, ensinada pela demonstração dos pedestais), NOME e COISA precisam de ensino antes ou ali **[enigmista]** |
| `pedra` | 2 | 2 (fica) | só se a fala `eu pedra` do dado entrar (seção 6); PEDRA é o título do Pano, "depois (2)": precisa de um rótulo no cap. 2 **[enigmista]** |

Entradas novas sugeridas para o `verify_vocabulario` (o bloco do cap. 2): s9 `demo: eu, esperar` + `frase: escrever, sentenca, ler, voce`;
s10 `figura: crime` + `frase: voce, acender, casa, conf`; s11 `figura: pena` + `rotulo: pena, crime, igual`; s18 `figura: julgar` +
`efeito: eco` + `frase: pena, igual, crime, boato`. (19/12) s9 `figura: fazer, dizer` + `rotulo: dizer, igual, fazer`; `pergunta: fazer`
depois da s13; em `HIST`, o achado de FAZER na s9.

---

## 5. A linha 2 no altar do Eco (s18)

> **No jogo (06/12, enigmista; `DESIGN.md` §161; `rooms/c2altareco.ts`).** Ficou como está aqui, com o §149 (o caderno) por cima: a linha 2 a giz
> no tampo quando a pedra desce; «EU DENTRO» · «VOCÊ ESPERAR» na pedra aberta; «Que crime?» / «What crime?» / «¿Qué crimen?» ao ler a linha, uma
> vez, sem travar (se o jogador puser o dado antes, não vem); na volta, «DE NOVO» (alegre) · «DE NOVO» · **«VOCÊ ABRIR LIVRO»** (o §149: o caderno
> abre nas faces) e, ao guardar, **«PLACA»** (o 3º balão do enigmista, §3.6 item 4: a placa da porta sobe do chão). O 2º «DE NOVO» ainda sai igual
> ao 1º (o balão menor pede motor). O DE NOVO talhado ficou no **chão** do nicho, na metade da frente (na parede de trás, a borda de cima da boca o
> tapava para quem está de pé). O pensamento do caderno na face nova ficou decidido pelo narrador (06/12), abaixo, em «O fecho, revisto».

### O fecho, revisto (narrador, 06/12; `DESIGN.md` §161)

**1. O caderno na face nova** (`book3d.ts`, `FACE_THOUGHT[1]`; era só a 1ª linha, provisória). **Há 2ª linha:**
| pt | en | es |
|---|---|---|
| Agora são três. | Now there are three. | Ahora son tres. |
| O símbolo que acendeu atrás da pedra. | The symbol that lit up behind the stone. | El símbolo que se encendió detrás de la piedra. |

- A 1ª fica: conta, como ela conta («Conto tudo»), e responde ao «Agora são duas.» do Peso.
- A 2ª **repete a forma** da do Peso («O símbolo que acendeu na parede.»): no capítulo do Eco, a própria frase volta, com outro lugar. Quem lembra
  ouve o eco; quem não lembra lê uma constatação. E tem trabalho: o DE NOVO só foi visto uma vez, no chão do nicho que a pedra escondia, e a
  linha amarra o cartão ao achado (o canal `efeito`), como a do Peso amarrava o IGUAL à lei.
- **Recusadas:** «Ele disse duas vezes.» (descreve o balão e aponta o que a face faz: dica de mecânica); qualquer linha com «de novo»,
  «outra vez», «repetir» (seria a tradução do glifo ao lado do cartão); o «altar» (o jogo não usa a palavra; a pedra é «a pedra», como no
  rótulo «Empurrar a pedra»). Sem a 2ª linha também funcionaria, mas o glifo ficaria solto do único lugar onde apareceu.
- 2 linhas, ~37 caracteres no máximo: cabe no ritmo de tela (§30). Força 0.

**2. O «Que crime?» está no lugar certo; fica.** Ao ler a linha 2 no tampo, depois do «EU DENTRO» · «VOCÊ ESPERAR» (o balão do dado termina e
o pensamento vem 0,4 s depois; nada se sobrepõe) e antes de pôr o dado. É o único momento em que a pergunta é nascida da linha: ele acabou de
pesar o crime com as mãos (a porta, CONFIRMADO) e lê a mesma frase com BOATO; sabe quanto pesa, não o que é. Depois da cena seria tarde (o
«DE NOVO» é alegria e o caderno pede a página), e na passagem de fecho a linha está a giz no cartão, fora do mundo (o molde 2→3: nenhum
pensamento, porque o do altar já foi). Quem põe o dado antes de o pensamento sair, ou não pára a mira na linha, fica sem ele, como a linha 1
no Tribunal ficou sem pensamento para todos: o silêncio também narra. **Não** fazer a pergunta voltar depois do «PLACA» (cairia no meio da
saída e estragaria a única pergunta do capítulo).

**3. A tela de fim (o fim da demonstração com o capítulo 2).** O título «Fim da demonstração» fica; nenhuma frase nova de despedida (o cartão
«DOIS · A Medida» por trás já fecha, e «o capítulo 3 ainda não foi escrito» encostaria no «Já está escrito» do cap. 5). Conta as gemas do capítulo
que fechou, como já faz. **O que muda é a regra das duas frases** (hoje: «Você achou uma gema escondida.» com uma gema ou mais, o que mente com
duas ou três, no capítulo 1 também; e «Ainda havia gemas escondidas pelo caminho.» com nenhuma):
| quando | pt | en | es |
|---|---|---|---|
| faltou alguma gema do capítulo (0, 1 ou 2 das 3) | Ainda havia gemas escondidas pelo caminho. | There were still gems hidden along the way. | Aún quedaban gemas escondidas por el camino. |
| achou todas as do capítulo | Você achou todas as gemas escondidas. | You found every hidden gem. | Encontraste todas las gemas escondidas. |

Sem número nas frases (a placa das gemas do caderno já conta); a 1ª é verdade para quem achou duas e ainda empurra a procurar. **[motor]** pede
duas linhas de código, fora do texto: o `gem` do `onComplete` passa a ser «achou todas as gemas do capítulo» (`frame.ts`, `gem: cx.gems > 0`, e
`passage.ts`, o mesmo; o total vem de `GEMS` pelo capítulo), e o `gemFound` do `App.tsx` passa a ser a frase nova. Até lá as frases de hoje
ficam (trocar só o texto deixaria a frase nova mentindo para quem achou uma).

**4. Os outros textos da sala e do fecho: nada provisório sobrando.** Os rótulos «Empurrar a pedra» e «Pôr o dado» são os do Tribunal (o ritual se
repete, de propósito); a legenda da s18 já é a decidida; a passagem de fecho é muda (só o cartão com a linha 2 a giz e o título «A Medida» / «The
Measure» / «La Medida»); a plaquinha de pular é a da 1→2.

**Igual ao altar do Tribunal** (`tribunal.ts`, `DESIGN.md` §77, §111), de propósito: o jogador reconhece o ritual. A ordem certa racha a
pedra; ele empurra; a pedra desce; por dentro, a giz, no tampo do altar:

| linha | glifos | aparece |
|---|---|---|
| 2 · a medida | `pena igual crime boato` | quando a pedra desce, como a linha 1 (`showAccusation`) |

Todas as palavras já se leem aqui (PENA s11, IGUAL cap. 1, CRIME s10, BOATO cap. 1). O jogador viu a mesma frase com CONFIRMADO antes
(as tábuas da s10, avistada; o mural da s11 só com os rótulos) e a leu inteira nas portas da s15, da s17 e da própria s18, onde ele mesmo a cumpre
na balança (narrador, 30/11: isso prepara a virada em vez de estragá-la; ver «A Balança que Fala», §3).

**O dado, na pedra aberta:** repete **as mesmas palavras** do Tribunal (o Eco é repetir; o jogador ouve o ritual se repetindo):
```ts
ctx.dieTalk([{ glyphs: ['eu', 'dentro'] }, { glyphs: ['voce', 'esperar'] }], { delay: 0.3 })
```

**O pensamento** (o único da cena; uma pergunta, a do capítulo), quando a mira para na linha 2, uma vez, sem travar, e sem segundos a mais na
cena do altar **[DECIDIR]** item 13:
| pt | en | es |
|---|---|---|
| Que crime? | What crime? | ¿Qué crimen? |

**O dado volta com a 3ª face** (a cena `ctx.altar`, igual à do Peso: o dado entra, a pedra fecha, o ouro nas frestas e no DE NOVO do fundo do
nicho, ele volta). Em vez de «IGUAL» · «PLACA»:
```ts
ctx.dieTalk([{ glyphs: ['denovo'], joy: true }, { glyphs: ['denovo'] }, { glyphs: [/* a coisa da saída, quando o enigmista disser qual */] }], { delay: 0.4 })
```
O segundo «DE NOVO» é o balão repetindo o primeiro: a face nova demonstrada na própria fala. Se der, o segundo balão sai **menor e mais claro**,
como um eco **[motor]**; se não, dois balões iguais já servem. O terceiro aponta a saída, como o «PLACA» do Tribunal (`ctx.dieLook` no
mecanismo) **[enigmista]**. Nenhum pensamento sobre a face nova.

---

## 6. O dado, as perguntas e a entrada no capítulo

### Ao entrar no capítulo 2 (a 1ª sala depois do Tribunal)
> **Atualização (02/12): o que vale é outro.** Ficou a opção B da passagem (`docs/cap2/cena_entre_capitulos.md` §5; `DESIGN.md` §123.1):
> «Acendi tudo o que encontrei.» saiu da s1 e veio para a passagem 1→2, **sem condição**, no meio da escada, olhando o fogo lá em cima
> (`engine/passage.ts`); a s1 fica em silêncio, e «O dado pesa diferente.» saiu (a mão que afunda no 1º degrau já mostra o Peso). A tabela abaixo
> é a proposta original, guardada como histórico.

Ao entrar na s1, com a legenda da sala já fora da tela (não travar):
| condição | pt | en | es |
|---|---|---|---|
| viu a linha 1 no altar | Acendi tudo o que encontrei. | I lit everything I found. | Encendí todo lo que encontré. |
| não viu (pulou, não olhou) | O dado pesa diferente. | The die weighs differently. | El dado pesa distinto. |

O primeiro liga a linha 1 («VOCÊ ACENDER CASA BOATO») ao que ele fez o capítulo inteiro, sem traduzir a linha e sem dizer se é culpa: é
verdade nos dois sentidos (B9, "Cumprir é verdade"). Não empurra final: é ele constatando. **[DECIDIR]** item 15. O segundo ecoa "Pesa como se
me conhecesse" (Vestíbulo) e só diz o Peso.

### Falas novas do dado (`CHAT` em `scene.ts`; balão, raras, 2 a 4 símbolos)
| chave (nova ou existente) | quando | glifos | o que é | palavras |
|---|---|---|---|---|
| `heavy` (nova) | o dado com a face do Peso na mão, o jogador parado muito tempo | `eu pedra` | humor seco; e o dado querendo ser como os dados de pedra (pousar). Só se PEDRA tiver rótulo no cap. 2; senão, corta | PEDRA (cap. 2) |
| `plate` (existe: `eu pousar conf`) | o dado segurando uma placa | + `eu ficar` | o dado que fica | FICAR (avistada) |
| `chalk` (nova, 1 vez) | a 1ª vez que o jogador risca com o giz | `voce escrever conf` (joy) | comemora, como o `voce acender conf` do 1º fogo | todas conhecidas |
| `chalkIdle` (nova) | o jogador desenhando com o giz muito tempo | `eu ler perg` | quer ler o que ele escreve | todas conhecidas |

(O `idle` de hoje, com `eu querer pousar`, continua como está.)

**O que o dado NÃO diz antes da nota** (para valer em todo o cap. 2; vale também para o cap. 3 e o 4): nada sobre o Escrivão, nem durante as
cenas dele (só olha, E4); nenhuma frase com **LEMBRAR** (fica guardada para «EU LEMBRAR ELE», cap. 5) nem com **ELE**.

### As perguntas do dado (`QUIZ` em `quiz.ts`)
| id | glifo | certa | erradas | onde (`when`) | por quê |
|---|---|---|---|---|---|
| q11 | `eu` | eu | você · nós · alguém | corredor depois do Arquivo alto (s10), `after` | firma o EU da cena do giz |
| q12 | `crime` | crime | mentira · pena · nome | corredor depois da s12, `after` | a tábua do CRIME diz `crime igual mentir`: "mentira" é a armadilha justa |
| q13 | `pena` | pena | peso · crime · pedra | corredor depois da s14 (ou da s16), `after` | "peso" é o erro dela (a anotação "o que pesa?") |
| q14 | `esperar` | esperar | ficar · ver · pousar | corredor depois da s16 (O Fio Pesado), `after` | "ficar" é a metade do composto; "ver" lê `eu esperar voce` como "eu ver você"; "pousar" é o outro murmúrio do dado parado (`eu querer pousar`). No jogo desde 08/12 (DESIGN §181); "voltar" saiu: nenhuma cena deixa confundi-lo com ESPERAR |

`MEAN` novas (o que o jogador lê nas opções):
```ts
  eu: T('eu', 'I', 'yo'),
  'você': T('você', 'you', 'tú'),
  'nós': T('nós', 'we', 'nosotros'),
  'alguém': T('alguém', 'someone', 'alguien'),
  crime: T('crime', 'crime', 'crimen'),
  pena: T('pena', 'penalty', 'pena'),
  nome: T('nome', 'name', 'nombre'),
  peso: T('peso', 'weight', 'peso'),
  pedra: T('pedra', 'stone', 'piedra'),
  esperar: T('esperar', 'wait', 'esperar'),
  ficar: T('ficar', 'stay', 'quedarse'),
  ver: T('ver', 'see', 'ver'),
  pousar: T('pousar', 'land', 'posarse'),
```
(`mentira` já existe. "penalty" é o inglês do léxico; a p1, que usa "pena" no sentido de dó, fica com "pity" e não conversa com esta.)

### Outros momentos do caminho (sem texto novo, só para registro)
- **s15, o Escrivão escreve um título do alto** (E3, força 1): **sem pensamento** e sem fala. Se for preciso um, ao chegar na porta:
  "O giz ainda solta pó." / "The chalk is still shedding dust." / "La tiza todavía suelta polvo." (constata; não diz o que são os títulos).
- **A volta à Biblioteca (s9, térreo):** sem pensamento. O silêncio de um lugar já conhecido basta.

---

## 7. Decisões para o Pedro

**Decidido pelo Pedro (30/11):** o item 1 vira o friso com **os títulos dos autos** (não as frases das portas); 2, 3, 4 e 5 como propostos (a
cena do giz feita assim, DESIGN §135); **6 e 7 aprovados** (só as linhas 1 e 2 legíveis nas tábuas; CRIME ensinado por `crime igual mentir
conf`); **MENTIR passa ao capítulo 1** no léxico (parte do item 16); e a **vaga da p23 fica com a marca clara** no fundo: as duas leituras
convivem ("já houve uma tábua ali" e "cabe mais uma") e nunca se diz quem tirou a tábua.

**E depois (Pedro, 30/11): "todas essas decisões você pode ir pelo recomendado".** Valem as recomendações dos agentes em tudo o que estava
aberto: o item 8 fica **só com os rótulos** (como está no Mirante); os demais itens desta lista seguem a recomendação escrita em cada um (9:
JULGAR no cap. 2, sem o dado no relevo; 10: a folha da chave ajustada; 12: p22 e p26 com força 1; 13: "Que crime?" ao ler a linha 2; 14: a
anotação dela em PENA, "o que pesa?"; 15: "Acendi tudo o que encontrei."; 16: o léxico como proposto; 17 e 18 como propostos); e os nomes,
subtítulos e títulos dos autos provisórios das salas s3 a s11 ficam como estão no jogo.

1. **"As portas já vistas acendem" (A7):** (A, recomendado) um **friso talhado** na galeria do 2º andar com as frases das portas em ordem, que
   acende até onde o Escrivão está e fica escuro além dele; ou (B) uma montagem de cortes para as portas de verdade, sala por sala (mais
   cara: as salas longe não estão desenhadas, §106).
2. **O giz não brilha** (§111): a frase do Escrivão fica fria e quem brilha é a Casa (o friso). Troca o "cada símbolo brilha" de A1/A7.
3. **Ele deixa o giz na mureta**, não na mão do jogador (o único toque dela fica para a pergunta proibida, G4).
4. **A cena do giz é pulável** na 1ª vez, segurando, como a abertura.
5. **"Desta vez, perto."** no começo da cena: fica ou corta (sem ele, a cena tem dois pensamentos).
6. **As tábuas do Arquivo alto só mostram as linhas 1 e 2**; o resto gasto. Senão `voce condenado conf` (legível já no cap. 2) adianta o
   Arquivo na rocha e a parede lisa.
7. **CRIME se ensina como `crime igual mentir conf`** na tábua mais velha (o crime dos Contáveis era mentir). Alternativa: um rótulo CRIME só
   com o relevo, sem frase.
8. **O mural de PENA só com rótulos** (PENA · IGUAL · CRIME) ou com a frase inteira `pena igual crime conf` (a linha 2 com CONFIRMADO, como as
   tábuas).
   **Recomendação do narrador (30/11, com a sala pronta): só rótulos, como está.** (a) Figura + rótulo embaixo de cada parte é o canal mais forte
   (K2), sem gramática para decifrar. (b) Lidos da esquerda para a direita, os rótulos já dizem PENA IGUAL CRIME, **sem marca**: nas tábuas da s10
   a mesma frase tem CONFIRMADO, no altar da s18 tem BOATO, e quem compara é o jogador. Com a frase inteira, seria a 3ª vez com CONFIRMADO e o
   mural viraria lei, adiantando a virada do altar. (c) Nenhum glifo muda.
9. **JULGAR no cap. 2** (relevo acima do altar do Eco, s18) ou no cap. 3; e, no relevo, um dado na mão do Contável (sem lançar), semente da lei
   perdida do cap. 4. Recomendo cap. 2 sem o dado.
10. **A folha da chave ajustada aos dois pedestais:** "Deu igual em todas, menos numa das chaves. / Essa está comigo. Não abre nada." (era
    "Menos na chave. A chave está comigo."). Força 1; é a primeira a sair se os testes adivinharem.
11. **A p23 ("Tem lugar vazio para mais uma")** pede uma vaga vazia numa estante do Arquivo alto (cenógrafo).
12. **Duas folhas novas com força 1** entram na tabela E3: a p22 (a chave) e a p26 ("Sei que começava com"). As outras sete são 0.
13. **"Que crime?"** ao ler a linha 2 (a única pergunta do capítulo nos pensamentos), ou silêncio como na linha 1.
14. **A anotação dela em PENA:** "o que pesa?" (erro pela metade; a pergunta q13 tem "peso" entre as erradas).
15. **Ao entrar no cap. 2:** "Acendi tudo o que encontrei." (liga a linha 1 ao que ele fez, sem dizer se é culpa).
16. **O léxico:** EU e ESPERAR para o cap. 2; SENTENÇA, LER, MENTIR (e ESCRIVÃO) para o 1, onde já têm figura; DE NOVO para o 2 se acender no altar.
17. **O dado no altar do Eco** repete «EU DENTRO» · «VOCÊ ESPERAR» do Tribunal e, com a face nova, «DE NOVO» seguido de um «DE NOVO» menor (pede motor).
18. **A fala `eu pedra`** do dado (pede PEDRA rotulada no cap. 2) e o dado que **não diz LEMBRAR nem ELE** antes da nota (regra para os caps. 2 a 4).
