# Revisão de continuidade da história: capítulos 1, 2 e 3 (narrador, 15/12)

Pedido do Pedro, antes do capítulo 4. Lido só o texto, na ordem em que o jogador o encontra: a abertura (`scene.ts`, `engine/opening.ts`), o relato
e as folhas p1 a p34 e a nota (`herpages.ts`), os pensamentos e as falas do dado e do Escrivão nas salas, na ordem de `engine/constants.ts`, as
legendas e os nomes (`roomnames.ts`), os textos de parede, os autos (`autos.ts`), os cartões (`chapters.ts`), as perguntas (`quiz.ts`), o caderno
(`book3d.ts`, `pages.ts`) e os avisos do `App.tsx`. Comparado com `HISTORIA.md`, `LINGUA.md` e o léxico. Registro no `DESIGN.md` §220.

O resultado geral é bom: os fatos batem (as duas passagens dela, o de capuz, o dado, a contagem, a luz), os glifos de todas as frases que o jogo
espera que se leiam estão no léxico e já foram ensinados (`verify_vocabulario`, `verify_c2_vocabulario`, `verify_c3_vocabulario`: OK), e nenhuma
fala empurra um final. O que achei está abaixo.

## 1. O que corrigi (só texto, nos três idiomas; nada de puzzle, tempo ou layout)

| onde | antes | depois | por quê |
|---|---|---|---|
| `App.tsx`, o pensamento da folha achada (es) | «Una hoja arrancada. Su letra.» · «Otra hoja suya.» · «Su letra otra vez.» | «… La letra de ella.» · «Otra hoja de ella.» · «La letra de ella otra vez.» | «su/suya» é ambíguo (dela, dele, seu); a regra [TRAD] de E5 proíbe «Su letra», e o Escrivão é «él» |
| `book3d.ts`, o caderno guiado (es) | «Ella también despertó bajo la luz.» | «Ella también despertó **debajo de** la luz.» | o fio «embaixo da luz» tem uma forma só em espanhol: o relato, o nome do Poço, a s14, a folha do final secreto |
| `c3cinzas.ts`, «Ele não estava lá.» (es) | «No estaba ahí.» | «**Él** no estaba ahí.» | sem o pronome, em espanhol se lê «eu não estava lá», outra frase; pt e en falam do dado |
| `quiz.ts`, a opção MENTIRA (en) | «lie» | «falsehood» (como no léxico) | em pt e es «mentira» e «mentir» são palavras diferentes; em inglês as duas eram «lie», e a armadilha da q12 (CRIME) virava a resposta certa da q17 (MENTIR) |
| `c3sozinha.ts`, legenda da s15 | «Ninguém em casa.» · «Nobody home.» · «No hay nadie en casa.» | «Saíram todos.» · «Everyone's gone out.» · «Salieron todos.» | era o NOME da s8 na tela, igual nos três idiomas; a nova guarda o fio da casa e conversa com «Sozinha» |
| `c3descida.ts`, legenda de «Até a Rocha» | «O calor ficou lá em cima.» | «Mais frio a cada degrau.» · «Colder with every step.» · «Más frío en cada escalón.» | a mesma forma do pensamento da s11, «O estômago ficou lá em cima.», no mesmo capítulo |
| `roomnames.ts` (comentário) | «o capítulo 3 ainda não existe no jogo» | (saiu) | desatualizado |
| `HISTORIA.md` | B6 «deixou o caderno no Vestíbulo»; B11 o Tribunal duro «com `?duro=1`»; A6 sem as falas do dado caído; F2 «gave me a chalk»; F3 a tabela de Cinzas, a legenda da s15, sem «Ficou uma cópia.» | o Poço (§183); o duro é o padrão (§182); `EU CAIR` · `VOCÊ AJUDAR EU ?` antes da 1ª frase na mão; «gave me chalk» (o que está no jogo); as linhas novas | o documento dizia uma coisa e o jogo outra |

Conferido: `npm run verificar` (sem `--tudo`: tudo certo) e `node tools/verify_i18n.mjs` (OK, 694 textos).

## 1b. Aplicado depois, pela regra das decisões de detalhe (15/12)

Seguindo a regra do Pedro (detalhe: vale a recomendação do agente, registrada), as propostas abaixo foram aplicadas assim:
- **P1:** registrado em `HISTORIA.md` E2 («A soma»): os riscos de cinco são a única força 2 acumulada; nenhum risco de cinco perto do Escrivão no
  cap. 4, e nenhuma força 1 nova perto dele.
- **P2:** registrado em B6 e H3: ela arrancou folhas em branco antes de deixar o caderno; nelas, as da 2ª passagem e a nota.
- **P3:** mantido. **P9:** mantido.
- **P4:** saiu «Nem parou.» (`c3sempreembaixo.ts`, com o estado que só servia a ele); a s14 fica sem pensamento.
  **Depois (19/12):** a s14 voltou a ter um, «Não esperou.» · «Didn't wait.» · «No esperó.», no mesmo ponto (quando ele some no portal, só se
  o jogador olhou para a ponte). O motivo é a regra de 16/12, que veio depois desta revisão: o jogo não tem voz, e é o pensamento que cria a
  ligação com o personagem, então as cenas do Escrivão dos caps. 1 a 3 ganharam reação (`docs/PENSAMENTOS_CAP1-3.md`). A linha nova não tem o
  tique «Nem…», não descreve a tela (cobra o `eu esperar voce` do giz) e não fala de voz, para não encostar na p33. O resto da P4 continua
  valendo fora das cenas de personagem: cerca de um pensamento a cada duas salas.
- **P5:** a legenda da Biblioteca é «Mais livros do que paredes.» · «More books than walls.» · «Más libros que paredes.» (`biblioteca.ts`).
- **P6:** o tutorial da Vertigem diz «Gire o dado até o Eco» · «Turn the die to Echo» · «Gira el dado hasta el Eco» (`App.tsx`, só a string).
- **P8:** a anotação dela em LANÇAR já está no caderno: «o dado vai embora?» · «the die leaves?» · «¿el dado se va?» (`herpages.ts`, `HER_NOTES`).
- **P7:** os autos completos (`autos.ts`; lista em `HISTORIA.md` D3). Cap. 2: ABAIXO (A Placa), COISA (Os Quatro Pratos), ACIMA (O Contrapeso);
  PEDRA duas vezes fica como a única repetição, registrada. Cap. 3: MEDO, QUEM, SILÊNCIO, DIA, LONGE, FRIO, SEMPRE, PONTE, NOITE, VELHO, ESPERANÇA,
  NINGUÉM, ÁGUA, LEI (os respiros e a descida sem título). Todos força 0, nenhum repete outro, nenhum é palavra de final, nenhum diz o que a sala
  pede; de fora ficaram NÓS e ESQUECER, que subiriam a pista. Os do cap. 3 ficam fora do friso da Biblioteca (`friso.ts`), que continua com os
  caps. 1 e 2; os três novos do cap. 2 entram no friso no lugar deles. **Para o `cenografo`:** os títulos são postos sozinhos no alto da entrada
  (`engine/world.ts`); conferir no navegador que nenhum caiu em cima de outra escrita (o friso da cena do giz também ficou com três palavras a mais).

Conferido de novo: `npm run verificar` (sem `--tudo`: tudo certo), `verify_i18n` (OK), `verify_c2_vocabulario` e `verify_c3_vocabulario` (OK).

## 2. Propostas (o texto original; ver 1b para o que foi aplicado)

**P1. Os riscos de cinco: duas pistas iguais, e juntas passam da força 1.** A Galeria (cap. 1: o Escrivão deixa o 5º risco fresco) e a Varanda
(cap. 3: a parede repete os riscos de cinco dele) são a mesma pista, cada uma de força 1. E o jogo também mostra as contagens DELA (o banco do
Ensaio, que para antes do 5º risco; os riscos ao lado da vela no Fio Pesado; «Conto tudo», p18, p23). Somadas, viram «um hábito dela repetido
pelo Escrivão», que é a definição da força 2 (E2), acima do teto dos caps. 1 a 3. Soma-se a isso que os caps. 1 a 3 já têm seis pistas de força 1
(Galeria, a s15 do cap. 2, p26, Varanda, p30, p33).
*Recomendação:* deixar como está (contar em riscos de cinco é coisa de todo preso: é a explicação fácil), registrar na tabela E3 a soma como a
única «força 2 acumulada» antes da nota, e **nenhum risco de cinco perto do Escrivão no cap. 4** (o teto dele já é gasto pela cena do Arquivo).
Alternativa, se nos testes adivinharem: na Varanda, a parede repete outro traço dele (um glifo dos autos) em vez dos riscos.

**P2. Como as folhas da 2ª passagem chegam ao caderno.** A bíblia diz que o relato é «a última coisa que ela escreveu no caderno» e que ela o deixou
no começo da 2ª passagem. Mas a p30 (cap. 3, «Achei a minha letra numa parede. Não lembro de ter escrito.») só pode ser da 2ª passagem, e é uma
folha arrancada do caderno; a nota também (ela «continuou a frase do relato na folha seguinte»).
*Recomendação:* registrar em B6 e H3 que, antes de deixar o caderno, ela arrancou folhas em branco e as levou (a nota é uma delas). Nenhum texto
do jogo muda. (A outra saída, a p30 ser da 1ª passagem, não funciona: na 1ª ela não teria do que não lembrar.)

**P3. «Nem lembro da primeira vez.» depois de «Acendi tudo o que encontrei.»** No fim do cap. 1 (a descida para o 2) ele pensa que acendeu tudo;
no altar do cap. 3, lendo VOCÊ ACENDER DE NOVO, pensa que não lembra da primeira vez. É de propósito (a leitura dele erra: para ele o crime é algo
de antes, não os braseiros), mas pode soar como contradição de voz.
*Recomendação:* manter; a virada do cap. 4 («Nenhuma linha minha tem a marca. Só dizem.») é quem paga. Só para o Pedro saber que é intencional.

**P4. O jogador fala bem mais no cap. 3.** São ~19 pensamentos em 17 salas, contra ~6 nas 18 do cap. 2; e o tique «Nem…» aparece quatro vezes
(«Nem me olham.», «Nem sei onde eu moro.», «Nem parou.», «Nem lembro da primeira vez.», mais a legenda «Nem cá, nem lá.»). Cada um, sozinho, segue
as regras; juntos, a voz ficou mais falante e mais espirituosa que a dos caps. 1 e 2.
*Recomendação:* cortar «Nem parou.» (s14; o Escrivão sumindo já se vê, e é o «Nem» mais fraco) e, no cap. 4, voltar a ~1 pensamento a cada duas
salas. O resto fica (os pares «Nem me olham» / «Agora me olham» e «Sem Resposta» / «Uma resposta» / «Pelo menos alguém responde» têm fio).

**P5. A legenda da Biblioteca, «O Arquivo das Sentenças.»,** diz o que o lugar é, na voz de quem não sabe ler (contra o «ler sem entender» e contra
a D3: «ela nem lia; os autos dizem o que eram»). Foi decidida assim em `docs/NOMES_SALAS.md`.
*Recomendação:* trocar por uma do lugar: «Mais livros do que paredes.» · «More books than walls.» · «Más libros que paredes.». O título dos
autos (SENTENÇA) continua dizendo o que era, para quem lê.

**P6. O tutorial do Eco traduz um glifo na tela** (`App.tsx`, §219, de hoje): «Gire o dado até o DE NOVO» · «Turn the die to AGAIN». As outras
falas da interface dão o nome da mecânica («o dado de Peso», «deixa o eco»), e a regra é nunca pôr o português de um glifo na tela.
*Recomendação:* «Gire o dado até o Eco» · «Turn the die to Echo» · «Gira el dado hasta el Eco». (Pedido recente do Pedro: por isso não mexi.)

**P7. Os títulos dos autos.** PEDRA está em duas salas (O Pano, cap. 1; A Lousa de Pedra, cap. 2), contra o critério de todas as outras («já é o
título de…»); o comentário diz que é de propósito (ali a palavra passa a se ler). A Placa, Os Quatro Pratos e O Contrapeso estão sem título, e o
plano de F2 («títulos com IGUAL e PENA») repetiria PENA, que já é da Balança do cap. 1. O cap. 3 não tem nenhum título.
*Recomendação:* aceitar PEDRA duas vezes como a única exceção (registrada); para as três do cap. 2, nada de PENA; e fazer os títulos do cap. 3
antes do cap. 5 (é lá que «Já está escrito.» pede os autos de tudo).

**P8. A anotação dela em LANÇAR** («o dado vai embora?», aprovada em G4) está prevista para o cap. 4, mas o glifo já aparece no cap. 3 (s16). As
anotações dela são de antes do jogador; se ela entrar só no cap. 4, «aparece» depois. *Recomendação:* pôr agora em `HER_NOTES` (o texto já está
aprovado). É o caminho do final secreto, por isso pergunto.

**P9. Pequenas (recomendação: manter, só registrar).**
- «EU POUSAR CONFIRMADO» (o dado numa placa, desde o cap. 2): é literal e é o desejo dele; não conta como mentira antes de Cinzas.
- «Um caderno de alguém» (a Ala do Papel, cap. 1) usa «caderno» para outro objeto; se nos testes confundirem com o dela, trocar por «Um livro de
  alguém».
- Repetições de forma leves, de família: «Nove lampiões.» / «Nove plataformas.» (cap. 1), «Tábuas até o teto.» / «Fuligem até o teto.» (cap. 2),
  «Agora a carga sou eu.» / «Agora o lado de lá sou eu.» (caps. 2 e 3), «Alto demais» / «longe demais» (o fio da luz: abertura, Claustro, s1).
  Não usar essas formas de novo no cap. 4.

## 3. Pontas que os capítulos 4 a 7 precisam pegar

1. **A p22 (a chave) e o Museu que pesa nomes não existem.** O cap. 2 tem 8 folhas, não 9 (F0). A regra E2 («se adivinharem, sai primeiro a
   folha da chave») e a cena do Arquivo do cap. 4 (a chave no cinto, força 3) contam com ela. Decidir onde o Museu entra (a volta à Biblioteca?) ou
   tirar a folha do plano.
2. **A lembrança dele da voz que leu algo comprido** (A3, B8) nunca aparece na tela; só o relato dela diz «Leram algo comprido para mim». O cap. 7
   (F7, «o algo comprido da lembrança dele, legível») depende dela: plantar um pensamento curto antes, ou aceitar o relato como o canal.
3. **A mentira do dado (Cinzas)** e a leitura errada «Ele não estava lá.» pagam-se depois da nota (o dado estava na mão dela, B7), junto com a p12.
4. **«Nem lembro da primeira vez.» e «Que crime?»** pagam-se na virada do cap. 4.
5. **O fio do nome:** p25 (o nome que some), p26 («Sei que começava com») → a nota («Perco uma letra por»), cap. 5.
6. **A conta:** p23 («duzentas e poucas»), o Contador (216), a contagem de quem esperou na s10 → «EU ESCRIVÃO MEMÓRIA» e UM ZERO, cap. 6.
7. **«VOCÊ VIVER ?»** → VIDA, cap. 6.
8. **O caderno:** os pensamentos da face nova para 5 e 6 (`FACE_THOUGHT`, a forma «Agora são…»); a folha «Autos» depois da nota.
9. **As perguntas do dado:** o cap. 4 precisa das dele; MENTIRA (o conceito) ganhou achado na s17 e ainda não tem pergunta.
10. **O pronome do Escrivão:** até aqui «Ele de novo.» e «Nem parou.» (antes da nota, desorienta). Do cap. 5 em diante, sem pronome (E5).
11. **O orçamento de pistas:** com P1, o cap. 4 só soma a cena do Arquivo (força 3); nenhuma força 1 nova perto do Escrivão.
12. **Os finais:** o domingo escolhido (p29, ela escolhe o dia e não a sentença) e «alguém vem me buscar» (p32, quem vem é quem lê) ecoam no fim;
    a frase do relato que a nota completa («o que eu / escrevi.») não pode mudar.
13. **Os ecos mudos são três** (Escrivães 2 a 4; a s2 mantém três): a decisão L1 (eles e o Juiz na escada das formas) continua aberta.
14. **O fim do cap. 3 publicado:** hoje o capítulo 3 só existe com `?cap3=1`; quando publicar, conferir o fecho («TRÊS · As Testemunhas») e a tela
    de fim.
