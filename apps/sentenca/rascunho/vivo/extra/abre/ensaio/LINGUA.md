# A Língua dos Contáveis (v0.2)

Fonte única: **`tools/lexicon.mjs`** (vocabulário + desenho de cada símbolo). Ele gera `src/story/lexicon.json`
(que o jogo vai ler) e `docs/lingua/LEXICON.md` (tabela completa). Para ver as folhas visuais:
`node tools/lexicon.mjs --sheet <pasta>` (precisa do playwright). **Para mudar uma palavra, edite o script.**

## Decisão: escrita por palavra, não por letras
- Cada símbolo é **uma palavra** (logográfico), com composição: palavras novas nascem de combinar outras.
- A língua é **independente de idioma**: não é uma cifra de português nem de inglês. O jogo todo (cenário, NPCs,
  entalhes) é igual em qualquer idioma; só o caderno, os pensamentos do jogador e a interface são traduzidos, em
  **português, inglês e espanhol** (`DESIGN.md` §98; o vocabulário guarda `pt` e `en` de cada palavra, só para os autores).
- Por que não letras: viraria decifrar um código (e o jogador já saberia as palavras), amarraria o jogo a um idioma,
  e escrever "acender" letra por letra no giz, principalmente no celular, seria cansativo.

## O som da língua (decidido pelo Pedro, 02/12)
- Os Contáveis **falavam com pontos**: o sentido está no ponto escrito, talhado, aceso ou mostrado pelo dado, nunca no som. Não há palavras
  faladas, nem pronúncia, nem fala com palavras em nenhuma cena.
- Escrever faz barulho, e **esse barulho é a "voz" deles**: o raspar do giz na parede, a pedra sendo talhada, o estalo da marca que acende.
  Quando alguém "fala" na língua, o que se ouve é o som da escrita. Quem lê em voz alta só murmura junto do traço, um som sem palavras.
- Por isso: a "voz comprida" que o jogador lembra é o Escrivão escrevendo e lendo a sentença (o raspar e o murmúrio); a voz do Juiz é a marca que
  acende; os ecos mudos só repetem o gesto; e o poço de eco do cap. 3 devolve o som da escrita, não uma palavra. **Para o `sonoplasta`:** a fala
  do Escrivão e dos Contáveis soa como giz e pedra, nunca como voz cantada ou palavras.

## O alfabeto
- Todo símbolo cabe numa grade **3×3** (no máximo 9 pontos), assimétrico, com um lado "de baixo" claro.
- A **moldura** diz a família antes de o jogador saber o significado:

| Moldura | Família |
|---|---|
| sem moldura, só pontos | números e quantidades |
| sem moldura, pontos ligados por linhas | **verbos** |
| moldura fechada (□) | **coisas** |
| aberta em cima (⊔) | **seres** |
| aberta embaixo (⊓) | **conceitos** |
| aberta à direita (⊏) | **ligações** (esperam continuação) |
| aberta à esquerda (⊐) | **posição e tempo** |
| só as duas laterais (⏐ ⏐) | **qualidades** (grande, novo, bom...) |
| uma barra com o dado em cima/embaixo | **marcas do dado** (fecham a frase) |
| símbolo pequeno | **modificadores** |

## Como as palavras crescem
- **Compostas:** uma sequência de símbolos. Ex.: ESCRIVÃO = ESCREVER + AGENTE; LER = ESCREVER + O CONTRÁRIO;
  SABER = VER + CONFIRMADO; CONDENADO = JULGAR + PRENDER + FEITO; O BOATO (o dado) = DADO + BOATO.
- **Perguntas** = a marca PERGUNTA junto de outra palavra (QUEM = ALGUÉM + PERGUNTA, ONDE = LUGAR + PERGUNTA).
- **Sentimentos** são compostos (SAUDADE = MEMÓRIA + QUERER, ESPERANÇA = QUERER + DEPOIS, ALEGRIA = VIDA + MAIS).
- **Modificadores** (5): AGENTE (quem faz), FEITO, O CONTRÁRIO, MUITOS, LUGAR DE.
- **A negação** é o verbo ATRAVESSAR antes de outra palavra (NUNCA = NÃO + SEMPRE, FORA = NÃO + DENTRO, SEM = NÃO + COM).
- **ELE serve para ele e para ela** (o glifo é um ser sem gênero; no léxico, "ele / ela"). As traduções escolhem o pronome pelo contexto, e onde a
  história pede ambiguidade (o Escrivão, «EU LEMBRAR ELE»), os textos evitam pronome, fora das falas escolhidas (`HISTORIA.md` E4 e E5).
- **Os conceitos VERDADE, MENTIRA, DÚVIDA e MEMÓRIA** repetem o desenho das marcas do dado dentro da moldura ⊓.
  É o dado "em abstrato".
- **Números em base 6:** o seis se escreve "10" (UM + ZERO).

## Gramática
Ordem: **verbo, número, coisa, marca.** SE (frase) ENTÃO (frase). IGUAL liga uma coisa a um número ou a outra coisa.
EM VEZ DE + duas coisas. Marca MEMÓRIA para o passado, PERGUNTA para perguntas, BOATO para o que foi dito
e não lançado.
**O número antes da coisa é quantidade** (ACENDER TRÊS BRASEIRO, UM BOATO); **sozinho ou depois da coisa, é nome** (BRASEIRO UM; UM E
GRANDE; UM DEPOIS QUATRO). Apresentado na Balança Acesa (cap. 2, s7), num par mínimo na própria moldura («DOIS E CINCO», o nome, ao lado de
«ACENDER CINCO BRASEIRO», a quantidade; a porta não diz mais quantos, DESIGN.md §169); a s12 o firma (narrador, 30/11; 06/12).
O Móbile (s14) paga o lado da **quantidade**: na casa de «COLOCAR ▢ PEQUENO CONFIRMADO» o número vem antes da coisa, os pequenos do funil são
lisos (nenhum tem nome) e a Casa põe tantos quantos o número diz; a demonstração ao pé da escada mostra UM e qualquer outro de graça. Sem
pensamento nem legenda sobre isso: a pilha que cai é a explicação. A s15 junta os dois lados numa frase («DOIS IGUAL TRÊS PEQUENO»).
**Uma qualidade no lugar do nome também nomeia** («PEGAR PEDRA PEQUENO»: a pequena; como GRANDE sozinho no cap. 1, «GRANDE DEPOIS TRÊS»), mas só
quando há uma só: com duas, a Casa não sabe qual. Descrevendo, a qualidade vem antes da coisa («ACENDER DOIS PEQUENO BRASEIRO»). É a lição da
Lacuna (cap. 2, s12; narrador, 30/11).

## Frases e pontuação (proposta; **[DECIDIR]**)
- **Mesma ordem para todo tipo de frase.** O que muda o "tom" é a **marca final**, não a ordem das palavras. Assim o jogador
  aprende uma regra só.
- **A pontuação são as marcas do dado** (símbolos próprios, já criados): PERGUNTA (o nosso "?"), CONFIRMADO (verdade),
  BOATO (dizem que...) e MEMÓRIA (passado). Não há vírgula, ponto nem exclamação: o espaço largo separa as palavras e a
  marca fecha a frase.
- **Uma PERGUNTA só, para todas as perguntas** (QUEM = ALGUÉM + PERGUNTA; ONDE = LUGAR + PERGUNTA). Nada de vários pontos de
  interrogação.
- **Sem exclamação:** ordens do mundo já são "verbo primeiro" (ACENDER UM BRASEIRO) e a ênfase vem de MUITOS/MAIS.
- Dentro do mundo o "?" latino não aparece; só o símbolo PERGUNTA. No diário, o jogador escreve em português normal.

## Um verbo no lugar da marca (decidido em 29/11; a parede lisa)
- **Um verbo no lugar da marca final vale para a frase inteira.** «VOCÊ CONDENADO NÃO» é a frase riscada (atravessada), não "você não condenado";
  «VOCÊ CONDENADO DE NOVO» é a frase outra vez. Com a marca (CONFIRMADO, BOATO, PERGUNTA), a frase só ganha o tom; com o verbo, a frase sofre a
  ação dele.
- É a gramática dos finais (`HISTORIA.md` C e G): na parede lisa, o quadro vazio da linha 7 («VOCÊ CONDENADO ▢») aceita CONFIRMADO, NÃO ou DE NOVO,
  e aceitaria uma PERGUNTA (o Escrivão não deixa: a mão dela segura o giz). A linha 6 da acusação usa as duas leituras de NÃO:
  «VOCÊ NÃO DIZER NÃO BOATO» (`voce atravessar dizer atravessar boato`): o primeiro NÃO nega o verbo; o segundo é a palavra que ele não disse.
- **NÃO não atravessa o confirmado:** uma frase que termina em CONFIRMADO não pode ser riscada. Só uma sentença sem a marca pode ser negada.
  **No capítulo 6, a frase de uma porta pode vir sem marca nenhuma** (24/12): essa o dado risca, e riscada a porta não abre. A que leva CONFIRMADO, como em
  todas desde a sala 8 do capítulo 1, faz o dado quicar. Nenhum texto do jogo chama a atenção para a marca que falta.
- **«LANÇAR CASA»** não entra no quadro: é uma **frase nova**, embaixo, com o verbo primeiro, como as ordens do mundo (o final secreto).
- Antes de virar puzzle, esta regra passa pelo `enigmista` (o capítulo 7 ainda não existe).

## Tamanho
**174 palavras** (121 símbolos próprios e 53 compostas; 97 de puzzle e 77 de história). Cada palavra tem um **capítulo** provisório de introdução
(1 a 7, ligados às faces do dado: 1 Fogo, 2 Peso, 3 Eco, 4 Troca, 5 Deslizar, 6 Atravessar, 7 o veredito).
O vocabulário completo, com português, inglês e capítulo, está em `docs/lingua/LEXICON.md`.

## Dois tipos de palavra
- **Palavra de puzzle** (97): obrigatória. Ensinada pelos próprios puzzles (demonstração, repetição, uso sozinho).
- **Palavra de história** (77): opcional. Nenhum puzzle depende dela; quem aprende entende melhor a lore. Aprendida
  por **diários achados** e **conversas com NPCs** (e por inscrições no cenário).
- O jogador **não precisa aprender as 174**. Está marcado em cada palavra (`uso` no vocabulário).

## Como as pessoas falam (regras de fala; servem de dica)
- **Ordens** (o que manda fazer: portas, frases acendíveis, pedidos do dado): o **verbo vem primeiro** ("ACENDER QUATRO BRASEIRO",
  «PEGAR PEDRA PEQUENO»).
- **Afirmações** (o que diz que algo é ou foi: murais, tábuas, leis, as linhas da acusação): o **sujeito vem primeiro**, depois o verbo
  («VOCÊ ACENDER CASA BOATO», «O ESCRIVÃO ESCREVER SENTENÇA CONFIRMADO», «CRIME IGUAL MENTIR CONFIRMADO», «PLACA ABRIR PORTA
  CONFIRMADO»: a placa abre a porta). Uma frase do mundo que começa por um verbo é sempre uma ordem; por isso «LANÇAR CASA», no fim, é uma
  ordem à Casa (`HISTORIA.md` G4).
  (Narrador, 02/12: é o que o jogo já fazia; nenhuma frase mudou.)
- **Fala de gente (NPCs):** o sujeito vem primeiro. Quem fala de si **sempre começa com EU**; falando com o jogador,
  começa com VOCÊ; pergunta termina com a marca PERGUNTA.
- Cada NPC tem uma **abertura fixa** (um "tique"), que o jogador aprende a reconhecer.
- Frases curtas (até ~6 símbolos) e **no máximo uma palavra desconhecida por frase**, para dar para deduzir pelo contexto.

## A abertura é ilegível de propósito (decidido)
As falas do capítulo 1 que vêm antes de o jogador ter como entender (a abertura do Escrivão e do dado: EU, CAIR, CONDENADO, DAR, VIVER...)
usam palavras de capítulos posteriores **de propósito**: o jogador ouve a sentença sem entender, como ouviu a voz comprida que leu para ele.
Elas vão para o caderno como "avistadas" e só se leem bem mais tarde: «VOCÊ VIVER ?» no capítulo 6, quando se aprende VIDA (VIVER = IGUAL +
VIDA); a abertura inteira, relida no fim (no final "Repetir", ela se lê na tela). As regras de "uma palavra desconhecida por frase" valem para as
frases que o jogo **espera** que o jogador leia (puzzles, portas, pistas), não para essas.

## Palavras que a história adianta (decidido em 29/11; **feito** no léxico)
O capítulo de cada palavra no `tools/lexicon.mjs` é o do **achado** que a ensina (`HISTORIA.md` K2). Feito:
- **PENA** e **CRIME** no capítulo 2 (o mural da PENA no Mirante, s11; a tábua mais velha do Arquivo Alto, s10); **JULGAR** no 2 (o relevo da Lousa
  de Giz, s13). Conferidos por `tools/verify_c2_vocabulario.mjs`.
- **CASA** e **SALA** no capítulo 1 (os relevos da Escadaria, antes da linha 1 no Tribunal).
- **LANÇAR** no capítulo 3 (a primeira das três demonstrações nos segredos, `HISTORIA.md` G4).
- **FOGO** no capítulo 5 (24/12; o patamar da s14). Antes disso é só avistado: nenhum puzzle pede que se leia.
- **VIDA** fica no 6 (o achado do caminho principal do cap. 6); com ela, «VOCÊ VIVER ?» do poço se lê.
- (02/12) As palavras que o capítulo 1 já ensina por canal forte passaram para o 1: QUATRO, CINCO, TODOS, MAIS, MENOS, IGUAL, DIZER, ESCREVER,
  DADO, GIZ, MESA, CHAVE, SINO, OS CONTÁVEIS, VERDADE, ORDEM, TEMPO, ANTES e DEPOIS (VER fica no 3: no cap. 1 só aparece em fala).
Nenhuma palavra nova foi necessária para a história. Do capítulo 3 em diante, os capítulos do léxico são provisórios.

## Palavras que, viradas na água, viram outras (24/12)
Conferido por programa nas 174 palavras, de cabeça para baixo: BOATO ↔ MEMÓRIA (as marcas) · MENTIRA ↔ MEMÓRIA (as palavras) · EU ↔ ALGUÉM · IR ↔ VIR · ACIMA ↔ ABAIXO · PRIMEIRO ↔ ÚLTIMO · NOVO ↔ VELHO · ESCOLHA ↔ LIBERDADE.
CONFIRMADO, VERDADE, VOCÊ, VER e DIZER ficam iguais. PERGUNTA não vira nada. **Não mexer nesses desenhos, e nenhum texto do jogo aponta para isto** (`docs/cap5/textos.md` §17.5).

## Próximos passos da língua
1. Revisar os símbolos (alguns são parecidos entre si e precisam ser testados com jogadores).
2. Escrever as frases de cada região e checar que só usam palavras já introduzidas.
3. Planilha de ensino: onde cada palavra aparece pela primeira vez (ver `DESIGN.md` §4).
