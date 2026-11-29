# As passagens que esperam · os textos (proposta do `narrador`, para o Pedro aprovar)

> **Nada daqui está no jogo** e nada mudou em `HISTORIA.md`, `LINGUA.md`, no léxico ou em `src/`. As regras, os lugares e a prova são do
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
