# As passagens que esperam · os textos (proposta do `narrador`, para o Pedro aprovar)

> **O Pedro aprovou as passagens (29/11). A decisão final está na seção 6, "Decidido para o jogo"**; as seções 0 a 5 ficam como registro da
> proposta. As quatro folhas já estão no código (`src/story/herpages.ts`): a p28 no caderno (`HER_PAGES`, depois da p18, porque a P1 já abre no
> fim do cap. 1) e a p29, a p30 e a p31 em `HER_PASSAGENS`, fora do caderno até as passagens delas abrirem. As regras, os lugares e a prova são do
> `enigmista` (`regras.md`); a cara, a planta e a parede que abre são do `cenógrafo` (`arte.md`). Aqui: as palavras das câmaras e os desenhos
> pedidos, as folhas dela a mais (nos três idiomas) e as frases talhadas que as passagens precisam. Onde depende de outro agente:
> **[enigmista]**, **[cenógrafo]**, **[motor]**. Decisões do Pedro: **[DECIDIR]**, juntas no fim.
>
> Regras seguidas: o mundo só em glifos (ids que já existem; nenhuma palavra nova); inscrições com o verbo primeiro e terminando na marca;
> no máximo uma palavra desconhecida por frase no momento em que se espera a leitura; nenhuma pista sobre quem é o Escrivão (força 0 em
> tudo daqui, `HISTORIA.md` E2); nenhuma frase empurra um final; o jogador não fala nas passagens (o silêncio narra).

---

## 0. Por que estas palavras

`node tools/verify_vocabulario.mjs`: o capítulo 1 **mostra 50 palavras e exige 16**. Cruzando os canais de cada uma, as que o jogador vê
o capítulo inteiro **só por canal fraco** (fala, frase solta), sem nada que as ensine:

| palavra | onde o jogador a vê no cap. 1 | onde a história PRECISA dela |
|---|---|---|
| **EU** (`eu`) | o dado diz EU o tempo todo: `eu esperar`, `eu querer pousar`, `eu ver voce`, `eu sentir frio`, `eu cair`, `eu dentro`; o Escrivão, `eu dar dado` | a cena do giz (cap. 2, s9): `eu escrever sentenca`, `eu esperar voce` |
| **VER** (`ver`) | o dado: `eu ver voce` (porta, sala); título do Escuro (D3) | **a primeira mentira do dado** (cap. 3, s12): `eu ver voce acender conf`. Sem VER, a mentira não se lê |
| **CONDENADO** (`condenado`) | a 1ª frase do dado; as tábuas da Ala das Pedras (`condenado ler sentenca conf`, `condenado crime perg`); a Galeria | o Arquivo na rocha (cap. 4), a linha 7 da parede lisa |
| **PERGUNTA** (`perg`) | o tique do Escrivão; o quiz | o ciclo inteiro (fica de fora: ver 1.6) |
| DAR, AJUDAR, VIVER, ONDE, JULGAR | falas da abertura e do dado | VIVER é do cap. 6 (VIDA); JULGAR já tem achado no cap. 2 |

E as palavras dos **títulos a giz** que ficam "depois" sem achado previsto (`HISTORIA.md` D3): **CONTAR** (A Lousa, o primeiro título que se
vê), FOGO, LUZ, CAIR. CONTAR é a mania dela ("Conto tudo") e é a palavra do Contador (cap. 3).

**Escolha: EU, VER, CONTAR e CONDENADO** (FOGO de reserva). As três primeiras pagam algo nos capítulos 2 e 3: EU e VER tornam legível
metade do que o dado diz desde o Poço (e a mentira dele no cap. 3); CONTAR lê o título da Lousa e prepara o Contador. CONDENADO é a mais
forte e a mais delicada (ver 1.4).

---

## 1. As câmaras de significado

### 1.0 O que vale para todas
- **O pedido do Pedro, ao pé da letra:** o glifo talhado em cima e, **logo abaixo**, o desenho. (Atenção, cenógrafo: os relevos de CASA e SALA
  da Escadaria e os murais da Ala das Pedras têm a figura em cima e a palavra embaixo; nas câmaras é o contrário, de propósito: a câmara se
  lê como um verbete, a palavra e depois o que ela é.) **[cenógrafo]**
- **O glifo:** uma palavra só, talhada com a moldura dos rótulos (`kit.inscribe({ words: [id], frame: true })`, como na Escadaria). É da Casa,
  então é talhado, não giz.
- **O desenho:** o estilo de `reliefTex` (`respiro4.ts`) e de `relief` (`biblioteca.ts`): 96×96, traço creme `#e9e1cc` com a sombra escura
  `#15110f` deslocada 1 px, sem preenchimento. O vulto é **o mesmo dos Banhos Secos** (`person` em `respiro2.ts`: cabeça quadrada pequena,
  corpo de um traço, duas pernas, um braço). O braseiro é **o do mural de encaixe** da Sala de Aula (tigela, pé e a chama, que é a única cor,
  `#ff9a40`). Uma linha de chão embaixo, de (8, 84) a (88, 84).
- **Nunca no desenho:** escrita de nenhum tipo; pontos soltos em fileira ou em grade (parecem números); molduras ou quadrados em volta de
  coisas (parecem a família das coisas); vulto de capuz (é o mural do ESCRIVÃO); riscos de contagem de cinco (são o fio da Galeria, força 1).
- **Ninguém fala.** Sem pensamento ao entrar nem ao olhar. Opcional **[motor]**: na 1ª vez que a mira para no glifo, o dado da mão diz a
  palavra num balão, como o VOCÊ das pegadas do Museu (`DESIGN.md` §113). Para EU isso é um presente: o dado dizendo EU de si mesmo.
- **Sem anotação dela** (`HER_NOTES`) nestas quatro palavras: a anotação aparece no caderno assim que o símbolo é avistado, e ensinaria a
  palavra antes da câmara.
- **Força:** 0 em todas. Entram assim na tabela E3.
- **Ensino opcional não substitui o achado do caminho** (K2): a câmara é um atalho para quem volta. Ver as pendências (seção 5).

### 1.1 EU (`eu`)
**Por quê:** é a palavra que mais se ouve no jogo e nunca se ensina. Quem a abre passa a ler o dado (`eu esperar`, `eu querer pousar`,
`eu ver voce`) e chega à cena do giz sabendo quem diz `eu escrever sentenca`. Melhor aberta **cedo no capítulo 2** (com o Peso), antes da
cena do giz.

**O desenho** (dois vultos, de perfil, um de frente para o outro):
- **À esquerda, quem fala** (eixo x = 34): cabeça quadrada de 10 px (29 a 39, 22 a 32); corpo de (34, 32) a (34, 62); pernas até (28, 84) e
  (40, 84). **O braço dobra e volta para o próprio corpo:** ombro (34, 40), cotovelo (42, 46), **a mão espalmada no peito** em (35, 48).
  **Da boca saem três traços curtos** em leque para a direita, os mesmos da estela DIZER dos Banhos: (41, 26)→(48, 23), (41, 28)→(49, 28),
  (41, 30)→(48, 33).
- **À direita, quem ouve** (x = 68): o mesmo vulto, espelhado, de frente para o primeiro, o braço caído ao lado do corpo; nenhum traço na boca.
- **Como se lê:** o glifo é da família dos **seres** (a moldura aberta em cima), então não é DIZER (que o jogador já conhece pela estela); é
  quem diz, falando de si. A mão no peito é o que separa EU de VOCÊ (as pegadas: quem pisa ali).

### 1.2 VER (`ver`)
**Por quê:** a primeira mentira do dado (cap. 3, s12) é `eu ver voce acender conf`, "eu vi você acender, confirmado", diante da silhueta de
outra pessoa. Quem lê VER lê a mentira inteira; quem não lê fica só com o pensamento "Ele não estava lá." Também lê o `eu ver voce` que o
dado diz nas portas desde o cap. 1. Aberta **no capítulo 2** (com o giz), antes do cap. 3.

**O desenho:**
- **Um vulto de perfil**, virado para a direita (x = 30): cabeça (25 a 35, 22 a 32) com **o olho**, um traço horizontal curto (32, 26)→(34, 26)
  na borda da frente.
- **Do olho saem três traços retos que se abrem em leque** até um braseiro aceso à direita: de (35, 26) até (66, 56), (70, 60) e (66, 66). Os
  traços **nascem juntos no olho** e se abrem no braseiro.
- **O braseiro da frente** em x = 72: tigela de 66 a 78 na altura 62, pé até o chão, chama laranja em cima.
- **Atrás das costas do vulto**, à esquerda (x = 12), **um segundo braseiro igual, também aceso, sem traço nenhum chegando nele.**
- **Como se lê:** os dois braseiros estão acesos; só um tem os traços. Se os traços fossem luz, sairiam dos dois. Então é o olhar: ele vê o da
  frente e não vê o de trás. (Isto separa VER de LUZ, que pode ganhar uma câmara um dia.)

### 1.3 CONTAR (`contar`)
**Por quê:** é o título da Lousa, o primeiro título a giz que o jogador vê numa sala de puzzle, e fica ilegível (D3, "depois"). É a mania dela
("Conto tudo", p7, p15, p18, p23) e a palavra do Contador, que conta os passos e os erros do jogador no cap. 3. Aberta **no capítulo 2**.

**O desenho** (três momentos lado a lado, da esquerda para a direita, sem divisória entre eles):
- Em cada momento, **uma mão erguida, de palma para quem vê**, e **embaixo dela, no chão, pedras soltas**:
  - em x = 18: a mão com **um** dedo erguido; embaixo, **uma** pedra;
  - em x = 48: a mão com **dois** dedos; embaixo, **duas** pedras;
  - em x = 78: a mão com **três** dedos; embaixo, **três** pedras.
- **A mão:** a palma como um contorno arredondado de uns 10×10 px (topo em y = 40), os dedos erguidos como traços de 8 px saindo do topo, o
  polegar dobrado como um traço curto de lado; os dedos baixados não aparecem.
- **As pedras:** contornos irregulares de 5 a 7 pontos, de **tamanhos diferentes** (6 a 10 px), **encostadas na linha do chão e umas nas
  outras**, nunca alinhadas como pontos de dado, nunca quadradas.
- **Como se lê:** cada número sozinho o jogador já lê; o que ele não tem é **a passagem de um para o outro**. A fila que cresce é o contar.
  (A p15, "Contei nos dedos, como criança", passa a ter um desenho; ninguém diz.)

### 1.4 CONDENADO (`condenado`) **[DECIDIR]**
**Por quê:** é a palavra que o jogador mais vê sem ler (a 1ª frase do dado, as tábuas da Ala das Pedras, a Galeria) e a que a história mais
precisa no fim (o Arquivo na rocha do cap. 4, a linha 7 `voce condenado ▢`). Aberta **no capítulo 3** (com o Eco), ela torna legível
`VOCÊ CONDENADO BOATO`, a primeira frase do dado.

**O cuidado:** a bíblia diz que a frase do dado "se relê no fim" (A6). Ler as palavras cedo não estraga o fim: o relato dela já diz "Dizem
que estou condenada", a linha 1 do Tribunal já termina em BOATO, e o que só o fim dá é o peso disso (nenhuma linha confirmada, a virada do
cap. 4). Mas é o Pedro quem decide se a primeira frase do jogo pode ficar legível no cap. 3, num segredo. Se não, a 4ª câmara é FOGO (1.5).

**O desenho:**
- **No alto**, pequeno (de 30 a 66 em x, de 8 a 34 em y), **o pergaminho do mural SENTENÇA** da Ala das Pedras, igual, para ser
  reconhecido: o retângulo, as três linhas, o quadradinho do lugar da marca. (É a figura que já existe, não uma moldura nova.)
- **Embaixo dele**, sem nada no meio, **um vulto de joelhos**, de perfil, virado para a direita, **a cabeça baixa** (a cabeça 2 px mais à frente
  e mais baixa que o normal): quadril (50, 70), o joelho no chão (52, 84), o pé para trás (38, 84).
- **Os dois braços juntos para a frente**, os pulsos em (60, 64), e deles **uma corrente de três elos** (ovais de 4×3 px) descendo até **uma
  argola no chão** (círculo de 5 px em (62, 82)).
- **Ninguém em volta.** (Os vultos que apontam são o relevo do CRIME no cap. 2; aqui ele está sozinho com a frase em cima.)
- **Como se lê:** o glifo é um **ser**; a figura é alguém preso embaixo de uma sentença. CONDENADO é JULGAR + PRENDER + FEITO no léxico: o
  desenho mostra o PRENDER e a SENTENÇA, que o jogador já conhece de figura.

### 1.5 Reserva: FOGO (`fogo`)
Se CONDENADO não entrar. FOGO é o título do Fio de Fogo (sala 4) e é a palavra da linha 5 (`sentenca seguir fogo boato`, cap. 5), e hoje não
tem achado nenhum. **O desenho:** uma chama grande, solta no chão de pedra, **sem braseiro embaixo** (três línguas de fogo laranja, a maior no
meio, de uns 40 px de altura), e ao lado, à direita, **um vulto pequeno de pé**, para dar o tamanho, de mãos abertas para a chama (aquecendo).
Nada aceso por ele: ACENDER (o verbo) o jogador já tem pelo efeito; aqui é a coisa.

### 1.6 Por que não PERGUNTA
Ela é a mais usada das que não se ensinam, mas o quiz já a demonstra toda vez («VOCÊ SABER ?» e o jogador responde) e ela não tem figura
honesta: um vulto "perguntando" se confunde com DIZER e com PEDIR. Fica como está.

---

## 2. As folhas dela a mais

### 2.1 Numeração e lugar no caderno
- **Ids:** `p28`, `p29`, `p30`. As folhas que um nicho entrega precisam ter a forma `p` + número (`isPage`, `src/scene/firegrid.ts`), então não
  dá para usar letras. `p1` a `p27` não mudam; as folhas do capítulo 3 passam a começar em `p31`.
- **A ordem do caderno não é a dos ids** (é a ordem de `HER_PAGES`). **Proposta:** cada uma entra em `HER_PAGES` **no lugar da parede onde está**,
  entre as folhas do capítulo 1 das salas vizinhas ("ela escrevia por onde passava"). O efeito: o buraco dela aparece no meio das folhas do
  capítulo 1 desde o começo e não se enche no capítulo 1. O caderno vira mais uma promessa, sem dizer nada. **[DECIDIR]** item 5 (a
  alternativa é pô-las no fim do grupo do capítulo em que se abrem).
- **A contagem:** a do índice é global (`n/total`, `pages.ts`), então nada "fecha" num capítulo. As três são **a mais** do orçamento da bíblia
  (46 → 49) ou saem de dentro dele (duas das 7 folhas de segredo do cap. 2 e uma das 5 do cap. 3 passam a estar atrás de passagens, e as
  minhas p19 a p27 continuam com os textos, mudando só o lugar). **[DECIDIR]** item 4.
- **Quando ela as escreveu:** na 1ª passagem, quando voltou com o Peso ou com o giz a uma parede por onde já tinha passado (como o jogador
  faz). Nada disso é dito; as folhas só soam a volta.

### 2.2 As três folhas (no formato de `herpages.ts`)

```ts
  {
    id: 'p28',
    where: 'passagem (cap. 1, aberta no cap. 2 ou 3): qualquer parede que espera; sugestão: atrás de uma placa que só o Peso afunda [enigmista]',
    // (ela conta tudo, e conta isto também. Acha que a diferença estava nela; quem lê sabe que estava no dado. Força 0)
    body: [
      T('Passei por aqui onze vezes. Contei.', 'I came past here eleven times. I counted.', 'Pasé por aquí once veces. Las conté.'),
      T(
        'Na décima segunda, a parede deixou. Não sei o que eu tinha de diferente.',
        "On the twelfth, the wall let me in. I don't know what was different about me.",
        'A la duodécima, la pared me dejó. No sé qué tenía yo de distinto.',
      ),
    ],
  },
  {
    id: 'p29',
    where: 'passagem (cap. 1, aberta com o giz no cap. 2): atrás da lacuna «ABRIR ▢ CONFIRMADO» (seção 3, L1) [enigmista]',
    // (tem de vir DEPOIS da cena do giz e de a lacuna ter sido preenchida: ela fez o mesmo. "A minha": a palavra, a pedra ou a sentença dela;
    // fica aberto nos três idiomas, e "la mía" serve a palabra, piedra e sentencia. É a premissa do jogo (escrever a palavra que falta) vista
    // como vontade, não como regra. Não empurra final nenhum. Força 0)
    body: [
      T(
        'Faltava uma palavra na pedra. Escrevi a que eu achava, e a parede abriu.',
        'A word was missing from the stone. I wrote the one I thought, and the wall opened.',
        'Faltaba una palabra en la piedra. Escribí la que creía, y la pared se abrió.',
      ),
      T('Queria que a minha fosse assim.', 'I wish mine were like that.', 'Ojalá la mía fuera así.'),
    ],
  },
  {
    id: 'p30',
    where: 'passagem (cap. 1, aberta no cap. 2 ou 3): atrás de uma frase que só se entende depois (seção 3, B1 ou B2) [enigmista]',
    // (o jogador acabou de fazer o mesmo: ler tarde. "Reler as outras" ecoa "não acredite em tudo o que eu" e a p4, sem corrigir nada. Força 0)
    body: [
      T('Li esta frase no primeiro dia e não entendi nada.', 'I read this sentence on the first day and understood nothing.', 'Leí esta frase el primer día y no entendí nada.'),
      T('Hoje entendi. Agora tenho medo de reler as outras.', "Today I understood. Now I'm afraid to reread the others.", 'Hoy la entendí. Ahora me da miedo releer las otras.'),
    ],
  },
```

**Medida** (a mesma quebra de `src/book/font.ts`, 16 letras, parágrafos com uma linha em branco, máximo 13):

| id | pt | en | es |
|---|---|---|---|
| p28 | 10 | 10 | 9 |
| p29 | 9 | 9 | 9 |
| p30 | 9 | 11 | 8 |

**[TRAD]**
- p28: "let me in" no inglês (o português e o espanhol dizem só "deixou / me dejó"; "the wall let me" sozinho soa cortado). "Duodécima" é o
  ordinal certo e soa como ela, que conta com cuidado.
- p29: "the one I thought" é a economia dela ("a que eu achava"); não "the one I thought was right".
- p30: "sentence" em inglês é também sentença: o segundo sentido fica, como na cena do giz.
- Nenhuma das três tem pronome para o dado ou para o Escrivão.

**Força:** as três são 0. Nenhuma fala de capuz, de quem escreve, de chave ou de pergunta. A p29 é a que mais se relê depois (a parede
lisa), e isso é sobre a sentença, não sobre quem a escreveu.

---

## 3. As frases talhadas das passagens (**o `enigmista` confere a regra de cada uma**)

### 3.0 Uma regra que proponho para todas as lacunas
**A lacuna nunca fica no lugar da marca.** Escrever CONFIRMADO (ou qualquer marca) a giz para abrir uma parede ensaiaria a parede lisa e
ensinaria que "pôr CONFIRMADO abre", o que empurra o final Cumprir; e giz é boato (D1): a marca a giz não confirmaria nada. A marca é sempre
talhada; a lacuna é sempre uma palavra do meio.

### 3.1 Lacunas com o giz (abrem do meio do capítulo 2 em diante)

| | frase (ids) | falta | por que esta |
|---|---|---|---|
| **L1** | `abrir` · ▢ · `conf` | **PORTA** (`porta`) | Numa parede lisa, sem porta. Dizer é fazer: ele escreve PORTA e a parede vira porta, porque ele disse. É o que o Escrivão acabou de mostrar na cena do giz (A5: escreve e a sala obedece). Todas as palavras já se leem no cap. 1 (ABRIR pelo rabisco do dado no Vestíbulo, PORTA pelos rótulos, CONFIRMADO na sala 8), e a cal da Antecâmara Fria mostra a frase inteira, «ABRIR PORTA CONFIRMADO». **No cap. 1 o jogador já sabe a resposta e não tem com que escrever**: é a promessa mais forte possível. Guarda a p29. |
| **L2** | `acender` · ▢ · `brasa` · `conf` | **um número** (sugestão: TRÊS, `n3`) | Do lado de fora da passagem, três braseiros que já estão acesos e não se apagam. A frase só fica verdadeira com o número certo, a regra da porta da Lousa (sala 3), agora à mão. A diferença de cara que o jogador aprende: a lousa de lampiões aceita fogo; a pedra polida da lacuna não tem o que queimar. **[enigmista]**: o número tem de sair de contar, nunca de adivinhar; e nada ali pode ser aceso ou apagado pelo jogador, senão vira puzzle. |

### 3.2 Frases que só se entendem depois (vistas no cap. 1)

| | frase (ids) | a palavra que falta saber | quando se lê | por que esta |
|---|---|---|---|---|
| **B1** | `acender` · `pedra` · `conf` | **PEDRA** (`pedra`, cap. 2) | cap. 2 (PEDRA ganha rótulo, `docs/cap2/textos.md` §4) | No cap. 1 a única coisa que se acende são braseiros e frases; uma ordem de acender uma PEDRA parece não ter sentido. Quem lê PEDRA tenta o absurdo, e a pedra, que tem sulcos, acende. Lê junto o título a giz do Pano (PEDRA, "depois (2)"). **Risco para o `enigmista`:** se a pedra receber a mira do Fogo no cap. 1, quem joga fogo em tudo abre sem ler. A pedra não pode realçar com a face de Fogo até ser a coisa certa a acender, ou o custo de tentar tem de ser alto. |
| **B2** | `acender` · `denovo` · `brasa` · `conf` | **DE NOVO** (`denovo`, cap. 3) | cap. 3, com o Eco | A palavra e a face chegam juntas: o Eco é repetir, DE NOVO é a linha 3 da acusação (`voce acender denovo boato`). Ao lado, um braseiro que se apaga logo depois de aceso. No cap. 1 ele acende uma vez e nada; no cap. 3, quem lê "acender de novo" e tem o Eco faz a Casa ver o mesmo fogo duas vezes. A mesma ordem de palavras da linha 3 (o verbo, depois DE NOVO). **[enigmista]**: no cap. 1, acender duas vezes à mão não pode valer (a janela entre as duas tem de ser mais curta do que pegar o dado e jogar de novo). |

Todas: o verbo primeiro, até 5 símbolos, terminam em CONFIRMADO (estão depois da sala 8), uma palavra desconhecida só (a que se aprende) no
momento em que se espera a leitura.

### 3.3 Sugestão de pares (promessa → o que guarda) **[enigmista]** decide

| promessa (cap. 1) | abre com | guarda | por quê |
|---|---|---|---|
| placa que o Fogo não afunda | Peso (início do cap. 2) | **câmara EU** | EU antes da cena do giz |
| L1 `abrir ▢ conf` | giz (meio do cap. 2) | **p29** | a folha fala da lacuna |
| L2 `acender ▢ brasa conf` | giz (meio do cap. 2) | **câmara VER** | VER antes da mentira do cap. 3 |
| B1 `acender pedra conf` | PEDRA (cap. 2) | **p30** | a folha fala de ler tarde |
| B2 `acender denovo brasa conf` | DE NOVO + Eco (cap. 3) | **câmara CONDENADO** (ou FOGO) | o Eco abre a palavra que o Arquivo do cap. 4 pede |
| (uma promessa do cap. 2) | qualquer | **câmara CONTAR** e **p28** | CONTAR antes do Contador (cap. 3, s10); a p28 serve atrás de qualquer chave |

Se forem só **4 promessas** no capítulo 1, a prioridade é: câmara EU (placa), p29 (L1), câmara VER (L2), e B2 com CONDENADO ou FOGO. CONTAR e
a p28 passam para uma promessa vista no capítulo 2, que abre no 3.

---

## 4. Para a tabela E3 (força das pistas)

| cap. | onde | o quê | força |
|---|---|---|---|
| 1 a 3 | as câmaras EU, VER, CONTAR, CONDENADO (ou FOGO) | um glifo e um desenho; nenhum vulto de capuz, nenhum risco de cinco | 0 |
| 2 a 3 | as folhas p28, p29, p30 | ela voltando, escrevendo a palavra que falta, relendo | 0 |

---

## 5. Pendências (o que isto pede de outros)

- **Léxico** (`tools/lexicon.mjs`): nenhuma palavra nova. As câmaras são opcionais, então **não mudam o capítulo** de palavra nenhuma (K2 fala
  do achado no caminho). Se o `verify_vocabulario` ganhar os blocos dos caps. 2 e 3, cada câmara entra como `figura` no capítulo em que abre.
- **Achados no caminho que faltam** (fora deste pedido, mas a regra K2 do Pedro pede; a câmara não basta, porque é opcional):
  **VER** antes da cap. 3 s12 (a mentira); **CONDENADO** antes do Arquivo na rocha (cap. 4); **CONTAR** (título da Lousa; o Contador);
  **FOGO** (título do Fio de Fogo; linha 5); LUZ e CAIR (só títulos). Proponho que entrem na tabela de K2 em `HISTORIA.md` quando o Pedro
  aprovar.
- **PEDRA** precisa do rótulo no cap. 2 (já pendente em `docs/cap2/textos.md` §4) para a B1 existir.
- **[cenógrafo]:** o glifo em cima e o desenho embaixo, ao contrário dos relevos de hoje; a mesma linha de chão e o mesmo vulto dos Banhos.
- **[motor], opcional:** o balão do dado dizendo a palavra na 1ª vez que a mira para no glifo da câmara (o mesmo gancho do VOCÊ das pegadas).

---

## [DECIDIR] (o que é do Pedro)

1. **As quatro palavras: EU, VER, CONTAR e CONDENADO**, ou trocar CONDENADO por **FOGO**.
2. **CONDENADO numa câmara do cap. 3** deixa a primeira frase do dado (`VOCÊ CONDENADO BOATO`) legível no cap. 3, para quem achar o segredo. A
   bíblia guarda a releitura para o fim (A6); minha leitura é que o sentido do fim continua guardado (a virada é o conjunto das linhas sem marca),
   mas a escolha é sua.
3. **O glifo em cima e o desenho embaixo** nas câmaras (como você pediu), diferente dos relevos de hoje.
4. **As três folhas a mais** (p28, p29, p30): somam ao orçamento (46 → 49) ou saem de dentro dele (duas do cap. 2, uma do cap. 3, e as
   minhas p19 a p27 continuam iguais, mudando só de lugar).
5. **Onde elas ficam no caderno:** no meio das folhas do cap. 1 (o buraco aparece cedo e não se enche no cap. 1: mais uma promessa) ou no fim do
   grupo do capítulo em que se abrem (mais calmo para quem quer completar o capítulo).
6. **A regra "a lacuna nunca fica no lugar da marca"** (3.0), para as passagens não ensaiarem a parede lisa.
7. **L1 `ABRIR ▢ CONFIRMADO` com PORTA**: o jogador já sabe a resposta no cap. 1 e não tem com que escrever. Fica, ou prefere uma lacuna que
   ele ainda não saiba responder no cap. 1?
8. **Silêncio total nas passagens**: nenhum pensamento ao achar a parede, ao abri-la ou ao entrar na câmara.

---

## 6. Decidido para o jogo (narrador, 29/11, depois do "pode pôr" do Pedro)

> O Pedro: "A gente só tem que pensar o que vai colocar atrás das portas. Se você quiser adicionar mais folhas, mais textos, qualquer outra
> coisa. Tem que ter um sentido." As regras de cada porta são as do `regras.md` (P1 a P4), sem mudança nenhuma. Aqui: o que fica atrás delas
> e por quê.

### 6.1 O sentido (só dos autores; o jogo nunca diz)
**As quatro câmaras são as palavras de quem conta o que viu: EU, VER, CONTAR, ALGUÉM.**
- **Quem as fez:** a Casa mais antiga, do tempo em que os Contáveis ainda julgavam lançando (por isso a pedra lavrada sem argamassa, "outra mão,
  outra época", `arte.md` §2). No tribunal deles uma testemunha dizia o que viu («EU VER ALGUÉM ...»), contava, e o dado confirmava ou não
  (`HISTORIA.md` B1: dizer era fazer; a frase só valia confirmada pelo dado). As câmaras guardavam, ao lado do caminho do acusado, as palavras da
  testemunha.
- **Por que esperam:** o boato de origem, «ALGUÉM ACENDER CASA», não tinha testemunha: tinha ALGUÉM e não tinha EU VER. O Juiz perguntou em vez de
  lançar, a Casa trocou ALGUÉM por VOCÊ (B2) e desde então nenhuma testemunha veio. As câmaras ficaram esperando uma testemunha que nunca chegou.
  Ninguém as trancou: abrem, como tudo na Casa, com o que se aprende depois.
- **Ela passou por todas** (nas duas passagens) e deixou uma folha em cada, num banco de pedra: ela escrevia por onde passava. As quatro folhas
  fazem um arco pequeno: passa onze vezes sem entender por que a parede não deixa (p28); escreve a palavra que faltava e queria que a sentença
  dela também tivesse uma (p29); entende tarde uma frase e tem medo de reler as outras (p30); junta as palavras das câmaras e quase consegue
  contar o que aconteceu, só falta lembrar (p31). Ela acerta e erra ao mesmo tempo: as palavras servem para contar; o que falta não é a memória
  dela, é que houvesse o que lembrar (B9: ninguém acendeu a Casa antes do boato). Isso fica sem dizer.
- **O que paga na história:** o capítulo 3 é o das testemunhas ("quem viu só repete", F3) e a primeira mentira do dado é um testemunho falso,
  «EU VER VOCÊ ACENDER CONFIRMADO», feito justamente com estas palavras (o boato querendo virar verdade, B7). Quem abriu as câmaras lê a mentira
  inteira. ALGUÉM, aberta na porta que ensina o ZERO, dá NINGUÉM (`alguem` + `n0`) e QUEM (`alguem` + `perg`), e prepara a linha 4 e a pedra de
  origem do capítulo 4. Nenhuma câmara ensina marca nem verbo de final (§3.0).

### 6.2 A 4ª palavra: ALGUÉM
Fica **ALGUÉM**, com o enigmista. Três razões: (1) com o ZERO que a P4 acabou de pedir, o jogador lê NINGUÉM e QUEM, duas palavras de história
de uma vez; (2) é a palavra do boato de origem e da linha 4, e fecha o sentido das quatro (a testemunha precisa dizer de quem); (3) CONDENADO
abriria cedo a primeira frase do dado, que a bíblia guarda para o fim (A6), e FOGO não tem lugar no sentido (FOGO continua precisando de um achado
no caminho, ver 6.6).

### 6.3 A tabela

| passagem | abre | palavra da câmara | o desenho (160 × 100, o vulto e o talho de `achados.ts`) | folha (no banco) | o sentido |
|---|---|---|---|---|---|
| **P1** A Laje Pesada (Biblioteca, Átrio) | Peso na placa: já no fim do cap. 1, depois do altar do Tribunal; pela volta natural, cap. 2 s9 | **EU** (`eu`) | dois vultos frente a frente; o da esquerda fala com a mão no próprio peito, o da direita ouve | **p28** "Passei por aqui onze vezes." | quem conta: alguém falando de si |
| **P2** O Mural sem Nome (Ala das Pedras) | cap. 2, s9 (GIZ a giz) | **VER** (`ver`) | o vulto olha um braseiro aceso; o outro, também aceso, atrás dele, não recebe o olhar (já feito em `passagemEstilo.ts`) | **p29** "Faltava uma palavra na pedra." | o que se viu |
| **P3** O Funil Parado (o corredor de entrada da Biblioteca, vindo do Pano) | cap. 2, depois da s14 (COLOCAR DOIS) | **CONTAR** (`contar`) | quatro mãos erguidas, com um, dois, três e quatro dedos, e embaixo de cada uma tantas pedras soltas | **p30** "Esta frase estava aqui no primeiro dia." | contar (e, em pt e es, narrar) |
| **P4** A Porta dos Seis (Escadaria, na galeria do patamar alto) | cap. 3, depois do Contador (UM ZERO) | **ALGUÉM** (`alguem`) | uma pequena multidão apagada (só o sulco) e um só vulto dela talhado com cal, igual aos outros | **p31** "Juntei as palavras destas salas escondidas." | de quem: um qualquer, sem rosto e sem nome |

### 6.4 Os desenhos, para o cenógrafo (o que vale para todos e cada um)
**Para todos:** a laje lisa de pedra lavrada no fundo da câmara; **o glifo em cima, sem moldura** (corrijo o §1.0: moldura talhada é a marca de
CONFIRMADO; vale a regra de `achados.ts` e do `arte.md` §4); **o desenho logo abaixo**, 160 × 100, o mesmo `vulto` (escala 1 = 38 px) e o mesmo
`carve` (sulco escuro deslocado 1 px, cal marfim mais apagada que a escrita); uma linha de chão de (10, 92) a (150, 92). Nunca no desenho:
escrita (nem glifo, ao contrário do CRIME, que tem o BOATO: aqui o glifo já está em cima), pontos soltos em fileira ou grade, molduras em volta
de coisas, vulto de capuz, caderno, chave, rosto, riscos de cinco, e nenhum conjunto de exatamente seis de qualquer coisa. Ao lado do desenho, um
banco de pedra baixo com a folha dela em cima (o nicho de segredo de sempre, `makeGemNiche` com o id da folha, ou o banco do `arte.md` §4).

**EU** (P1). Dois vultos de escala 1,6, os pés na linha do chão: um em x = 56, outro em x = 108, de frente um para o outro.
- O da esquerda **fala de si**: o braço sai do ombro, dobra no cotovelo (uns 8 px para a frente e 7 para baixo, na escala) e volta, **a mão
  espalmada no próprio peito** (um traço curto deitado logo abaixo do ombro, colado no corpo). Da boca, **a fala** (`fala(...)` de `achados.ts`,
  os três traços em leque) **para a direita**, para o outro.
- O da direita **ouve**: o mesmo vulto, de frente para o primeiro, os braços caídos ao lado do corpo, sem fala.
- Como se lê: o glifo é da família dos seres; a figura é quem diz, falando de si (a mão no peito). Separa EU de DIZER (a estela dos Banhos, sem a
  mão no peito) e de VOCÊ (as pegadas do Museu).

**VER** (P2). Confirmo o que está em `passagemEstilo.ts` (`camaraVer`): o vulto de perfil com o olho, os três traços que nascem juntos no olho e se
abrem no braseiro aceso da frente; atrás das costas dele, outro braseiro aceso, sem traço nenhum. Os dois acesos, um só olhado: é o olhar, não a
luz.

**CONTAR** (P3). **Quatro momentos**, da esquerda para a direita, centrados em x = 24, 62, 100 e 138, sem divisória:
- em cada um, **uma mão erguida, de palma para quem vê**: a palma como um contorno arredondado de uns 12 × 12 px (topo em y = 34), os dedos
  erguidos como traços de 10 px saindo do topo (**um, dois, três, quatro**), o polegar dobrado como um traço curto de lado; dedo baixado não
  aparece. Nunca um punho (a mão fechada é o sonho da p13).
- **embaixo de cada mão, no chão, tantas pedras quantos dedos** (1, 2, 3, 4): contornos irregulares de 5 a 7 pontos, de tamanhos diferentes
  (7 a 11 px), encostados na linha do chão e uns nos outros, nunca em fila reta, nunca redondos como pontos de dado, nunca quadrados.
- Por que quatro e não três: um, dois e três somam seis pedras, e nenhum conjunto de seis entra num desenho (o seis é o número dela, B5); com
  quatro, dez.
- Como se lê: cada número sozinho o jogador já lê; o que ele não tem é a passagem de um para o outro. A fila que cresce é o contar.

**ALGUÉM** (P4). **Uma pequena multidão e, dentro dela, um.**
- Três fileiras desencontradas de vultos, todos de braços caídos, iguais: **a de trás** em escala 0,8 com os pés em y = 72, **a do meio** em
  escala 1 com os pés em y = 82, **a da frente** em escala 1,25 com os pés na linha do chão; espaçamentos irregulares, os de trás meio
  encobertos pelos da frente (só cabeça e ombros), umas dez a doze figuras no todo, de modo que **não dê para contar** e que nenhuma fileira tenha
  cinco ou seis figuras inteiras.
- **Todos só no sulco, sem cal** (como a rachadura da tábua mais velha em `achados.ts`), apagados; se o sulco sozinho não se ler no jogo, todos
  com traço de 1 px.
- **Um só**, na fileira do meio, fora do centro do desenho (em x ≈ 100), nem o maior nem o da frente, **talhado com a cal** como todo vulto da
  série (ou com traço de 2 px). **Nada o distingue além disso**: sem rosto, sem capuz, sem caderno, sem chave, sem fala, sem apontar, sem
  ninguém apontando para ele.
- Como se lê: o glifo é um ser com um ponto (um ser, um); a figura é um, qualquer um, entre muitos. Separa ALGUÉM de VOCÊ (as pegadas) e de EU
  (a mão no peito). Que esse "um qualquer" seja exatamente o que a Casa troca por VOCÊ é coisa dos autores.

### 6.5 As folhas (no código: `src/story/herpages.ts`; a p28 em `HER_PAGES`, as outras em `HER_PASSAGENS`)
Ids `p28`, `p29`, `p30`, `p31` (a forma `p` + número de `isPage`). As do capítulo 3 passam a começar em `p32`.

| id | pt | en | es | linhas pt / en / es (máx. 13) |
|---|---|---|---|---|
| p28 | Passei por aqui onze vezes. Contei. / Na décima segunda, a parede deixou. Não sei o que eu tinha de diferente. | I came past here eleven times. I counted. / On the twelfth, the wall let me in. I don't know what was different about me. | Pasé por aquí once veces. Las conté. / A la duodécima, la pared me dejó. No sé qué tenía yo de distinto. | 10 / 10 / 9 |
| p29 | Faltava uma palavra na pedra. Escrevi a que eu achava, e a parede abriu. / Queria que a minha fosse assim. | A word was missing from the stone. I wrote the one I thought, and the wall opened. / I wish mine were like that. | Faltaba una palabra en la piedra. Escribí la que creía, y la pared se abrió. / Ojalá la mía fuera así. | 9 / 9 / 9 |
| p30 | Esta frase estava aqui no primeiro dia. Faltavam duas palavras. Uma eu não conhecia. / Hoje conheço. Agora tenho medo de reler as outras. | This sentence was here on my first day. Two words were missing. One I didn't know. / Today I do. Now I'm afraid to reread the others. | Esta frase estaba aquí el primer día. Faltaban dos palabras. Una no la conocía. / Hoy la conozco. Ahora me da miedo releer las otras. | 11 / 11 / 11 |
| p31 | Juntei as palavras destas salas escondidas. / Quase dá para contar o que aconteceu. / Só falta eu lembrar. | I put together the words from these hidden rooms. / I can almost tell what happened. / I just need to remember. | Junté las palabras de estas salas escondidas. / Casi puedo contar lo que pasó. / Solo me falta acordarme. | 11 / 11 / 11 |

- **p30 mudou** em relação ao §2.2: a frase da P3 tem duas casas, uma é um número (que ela sabia) e a outra é COLOCAR (que não sabia), e a folha diz
  exatamente isso. A folha está dentro da câmara, então só se lê depois de abrir: não ensina a resposta.
- **p31 é nova:** é a folha que dá às quatro o sentido, na voz dela, como palpite. "Contar" é contar e narrar em português e espanhol; "tell" em
  inglês também já foi contar.
- **[TRAD]** como no §2.2; na p30 em inglês "Today I do" responde ao "One I didn't know" sem repetir o verbo.

**O caderno e a contagem.** Uma folha em `HER_PAGES` vira um buraco no caderno e entra no "n / total" do índice (`pages.ts`), então cada uma
entra **quando a passagem dela já puder abrir, no lugar do caminho em que abre** (ela as escreveu ao abrir). **A p28 já está:** a P1 abre com o
Peso, que chega no altar do Tribunal, e a volta à Biblioteca fica livre; ela entrou depois da p18, e o índice do cap. 1 conta **19 + a nota**. Quem
não volta no fim do cap. 1 deixa o buraco, que a s9 do cap. 2 enche. As outras esperam em `HER_PASSAGENS`: a p29 depois da p22 (cap. 2, s9, o
Museu), a p30 entre a p25 e a p26, a p31 entre as folhas do cap. 3, depois do Contador. **Atenção [motor]/[cenógrafo]:** nenhum nicho pode
entregar estes ids antes de eles estarem em `HER_PAGES` (o índice contaria uma folha a mais que o total, e o caderno não acharia a folha nova
para abrir nela). **Decidido (Pedro, 29/11, pela recomendação):** quando as folhas do cap. 2 entrarem, a p28 **fica depois da p18** (não vai para depois da p22): para quem a
achou no cap. 1, a folha não muda de lugar no caderno; e a Laje é do cap. 1.

**A p28 lida no fim do cap. 1 (conferido):** continua força 0 e coerente. "Não sei o que eu tinha de diferente" agora se paga na hora: o
jogador acabou de ganhar a face que pesa, e a diferença é o dado, não ela. Não fala de capuz, de quem escreve, de chave nem de pergunta; que o
dado fosse o mesmo dela (B5) ninguém lê ali. "Onze vezes" cabe no Átrio, que é o centro da espiral do cap. 1. Logo depois do "Parei de contar."
da p18, o "Contei." soa como recaída, e é: o relato mostra que ela voltou a contar. O texto não muda.

**O orçamento.** p28, p29 e p30 são **a mais**; a p31 é **uma das 5 em segredo do cap. 3** (como no `regras.md`). Total: **49** folhas, mais o
relato e a nota. Por capítulo em que se acham, pela volta natural (a P1 na s9 do cap. 2): 18, 12, 7, 6, 4, 2; pelo mais cedo: 19, 11, 7, 6, 4,
2. Continuam rareando.

**Silêncio nas passagens:** nenhum pensamento ao achar, abrir ou entrar (o [DECIDIR] 8 acima fica como proposto). Só o que o motor já faz com
toda folha achada. Opcional **[motor]**: o dado diz a palavra num balão na 1ª vez que a mira para no glifo (o gancho do VOCÊ das pegadas); na
câmara de EU, o dado dizendo EU de si mesmo.

### 6.6 A força (para a tabela E3 do `HISTORIA.md`, já registrada lá)

| cap. | onde | o quê | força |
|---|---|---|---|
| 1 (fim) a 3 | as quatro câmaras (a da P1 já no fim do cap. 1) | um glifo e um desenho; nenhum capuz, caderno, chave, rosto, risco de cinco nem conjunto de seis | 0 |
| 1 (fim) ou 2 | p28 | ela passando; a diferença é o dado, que pesa | 0 |
| 2 | p30 | ela relendo | 0 |
| 2 | p29 | "Queria que a minha fosse assim.": relida depois da nota, a sentença do jogador é que ficou com a palavra faltando. Antes, não aponta para ninguém | 1 |
| 3 | p31 (o texto) | ela junta as palavras e não lembra | 0 |
| 3 | p31 (o lugar) | a folha dela atrás da porta que abre com UM ZERO: só pesa depois do Contador do cap. 6 (`n1 n0` apontando para ela) | 1 |

Se nos testes alguém ligar a p29 ao Escrivão antes da nota, a 2ª linha troca por **"Queria que tudo aqui fosse assim." / "I wish everything here
were like that." / "Ojalá todo aquí fuera así."** (força 0; perde o vão da sentença, fica a vontade).

### 6.7 O que fica em aberto
- **[enigmista]** `tools/verify_passagens.mjs` ainda descreve a folha da P4 como "uma das 5 em segredo do cap. 3" sem id e imprime o total
  "46 → 49": dar a ela o id `p31` e conferir o total 49 (é do enigmista; eu não mexo no verificador).
- **[cenógrafo]** os desenhos de EU, CONTAR e ALGUÉM (6.4) e o banco com a folha em cada câmara; conferir no jogo se a multidão "só no sulco" se
  lê (senão, traço de 1 px).
- **Achados no caminho (K2), que as câmaras não substituem por serem opcionais:** VER antes da cap. 3 s12; ALGUÉM antes da linha 4 (cap. 4);
  CONTAR antes do Contador, se alguma linha ou título precisar; FOGO (título do Fio de Fogo e linha 5) continua sem achado nenhum.
- **[DECIDIR] do Pedro, se quiser mudar:** a ordem no caderno (6.5, recomendação acima) e a troca da p29 (6.6).
