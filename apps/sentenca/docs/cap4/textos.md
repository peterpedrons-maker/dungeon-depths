# Capítulo 4 · Troca · os textos (narrador)

> O que o narrador escreveu e decidiu para o capítulo 4, sala por sala. Fontes: `HISTORIA.md`, `LINGUA.md`, o léxico,
> `docs/ROTEIRO_CENAS_4-7.md` (C4.0 a C4.9, §5), `docs/cap4/planta.md` §7 e `docs/cap4/puzzles.md`. Só texto: nada de puzzle, arte, som ou tempo.

## 1. Os nomes e as legendas (s1, s2) · 20/12

As chaves continuam as da planta (`Pedra Solta`, `A Obra Parada`): planta, salvos, perguntas e verificadores procuram a sala por elas. Na tela
vale o nome na voz dela (`src/story/roomnames.ts`), pelo critério de `docs/NOMES_SALAS.md`: quem dá o nome é ela, presa, no diário (uma impressão
do corpo, uma piada contra o medo), nunca o que a sala pede nem a peça da virada. A legenda, embaixo, é a voz dele: o lugar e o clima.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Pedra Solta (s1) | **Emparedada** | Walled In | Emparedada | Tudo aqui é mais antigo. | Everything here is older. | Aquí todo es más antiguo. |
| A Obra Parada (s2) | **Desculpe o Transtorno** | Pardon Our Dust | Disculpen las Molestias | Cheiro de cal fresca. | A smell of fresh mortar. | Olor a cal fresca. |

- **Emparedada:** a cabine abre num nicho fechado por uma pedra, rocha dos três lados. É o corpo dela (o medo de ficar fechada), como Vertigem
  abriu o capítulo 3. Lê o obstáculo como obstáculo, que é justamente a suposição que a sala derruba (a pedra que fecha é a que faz a ponte): não
  ajuda, e paga depois de resolvida. «Pedra Solta» apontava a peça. Força 0.
- **Tudo aqui é mais antigo.** É a chegada ao mundo de baixo e faz as vezes do pensamento de chegada (seção 5). Conversa com o nome: fechada dentro
  de uma coisa mais velha que tudo.
- **Desculpe o Transtorno:** a placa de obra, o fio da casa que ela trata como casa (Na Fila, O Porão, Temos Visita, Fique à Vontade). Cada idioma
  usa a placa dele (no Brasil, «Desculpe o transtorno, estamos em obras»; na Espanha, «Disculpen las molestias»; nos EUA, «Pardon our dust»):
  traduz a voz, não as palavras. «Em Obras» ficou de fora porque, em inglês, «Under Construction» lê como piada de jogo inacabado.
- **Cheiro de cal fresca.** O clima. A obra parou há séculos e a cal ainda está fresca; o eco, que continua assentando, explica sem ninguém dizer.
  Nada da lanterna, da grade nem da porta.

**Autos a giz:** aplicados com os das s3 e s4 (seção 9).

## 2. A frase do lintel da s2 · conferida, sem mudança

`pedra n2 abrir porta conf` · «PEDRA DOIS ABRIR PORTA CONFIRMADO» (a pedra DOIS abre a porta).
- **Forma:** afirmação, então o sujeito vem primeiro, como «PLACA ABRIR PORTA CONFIRMADO» (caps. 1 e 2), a lei que diz quem abre a porta. O número
  **depois** da coisa é nome (LINGUA.md, a Balança Acesa); é o que a sala precisa: QUAL pedra, não quantas.
- **Palavras:** PEDRA (cap. 2: rótulo na s5, exigida na s12), DOIS, ABRIR, PORTA e CONFIRMADO (cap. 1). Nenhuma nova, nenhuma desconhecida.
  Cinco símbolos. Termina na marca (porta depois da sala 8).
- **O sentido do enigmista não muda.** O CONFIRMADO ainda faz o papel dele: as palavras quicam na Troca (a 1ª vez que o jogador vê isso).

## 3. A conversa pelo giz com o eco da obra (C4.1) · texto pronto, falta o gancho do motor

**O pensamento** (`ECO_OBRA_PENSA` em `src/scene/rooms/c4obraparada.ts`):

| pt | en | es |
|---|---|---|
| Ainda está construindo. | Still building. | Sigue construyendo. |

**O roteiro da conversa** (para quem ligar: motor e cenógrafo; nada aqui é puzzle):
1. **Onde se escreve:** na face da fachada do lado do pátio, em cima do muro baixo dele (x -8 a -3, de 0,5 a 2,2 m), ou no próprio muro. Fica a
   mais de 5 m de toda casa (K, Y1), fora do puzzle. A fachada tem de estar nas `surfaces` do giz.
2. **O gatilho:** qualquer escrita perto dele, com o giz parado ~1 s (como em Arrepio). O que se escreve não importa: ele não lê palavra, lê que
   alguém escreveu.
3. **O gesto (~6 s):** ele para no meio do laço; ergue-se e vira a cabeça para a escrita; inclina-se (lê, ~1,2 s); vira-se para o jogador com a
   pedra nas duas mãos e a mostra (~1 s), como quem diz «é isto que eu faço»; volta ao muro e assenta a pedra; ela some; ele recomeça. **Sem pontos
   de luz, sem glifo:** a resposta dele é o trabalho (os ecos da cidade, na s10, é que respondem com pontos).
4. **O pensamento:** quando a pedra some, **uma vez** (`ctx.say([{ who: 'thought', text: ECO_OBRA_PENSA }], { block: false })`, só com
   `ctx.here()`). Escrever de novo repete o gesto, sem pensamento.
5. **O giz fica** na parede (a Casa não apaga). A recusa da sala não mexe no eco.
6. **O dado:** nada (nenhuma fala; um eco não é o Escrivão).
7. **Som** (`sonoplasta`): o raspar e o assentar dele, como o resto dos ecos.

**Força 0** (`HISTORIA.md` E2): nada do Escrivão, nada dela. Prepara a cidade da s10 (os ecos que repetem o dia) e «a obra que ia nascer e parou».

## 4. A pergunta q19 (MENTIRA) · as opções do roteiro, agora definitivas

Corredor s1 → s2. O glifo `mentira`; certa **mentira** · falsehood · mentira; erradas **boato, verdade, dúvida** · rumor, truth, doubt · rumor,
verdad, duda. O achado é a parede do altar da Troca (cap. 3, s17): «CONFIRMADO VERDADE» em cima de «BOATO MENTIRA».
- **boato:** a marca que o glifo repete dentro da moldura ⊓; é o par da parede (a armadilha forte e justa).
- **verdade:** o vizinho de cima na mesma parede.
- **dúvida:** o outro conceito feito de marca (PERGUNTA dentro da ⊓).
- **mentir** (o verbo, q17) fica de fora: em inglês seria «lie» contra «falsehood» de novo.

A pergunta só sai se o jogador já viu MENTIRA (`quiz.due`, `seen`). Quem entra direto por `?cap4=1&ir=...` sem ter passado pelo altar não a vê ali;
ela espera o próximo lugar calmo, como as outras.

## 5. Pensamentos de chegada (s1, s2) · nenhum

O roteiro (C4.0) e a ficha da s1 (`puzzles.md` §1.10) não pedem: as salas 1 a 4 ensinam a Troca sem história (F0), e o cartão «QUATRO · O Nome»
já abre o capítulo na viagem. O «mundo novo e mais antigo» vai na legenda da s1 (seção 1), que some sozinha. O único pensamento das duas salas é o
do eco (seção 3). **A conta:** 1 pensamento escrito, de até 9 no capítulo.

## 6. Os nomes e as legendas (s3, s4) · 20/12

Mesmo critério da seção 1. As chaves (`Colunas Deitadas`, `A Nave`) não mudam.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Colunas Deitadas (s3) | **Dominó** | Dominoes | Dominó | Ninguém varreu. | Nobody swept up. | Nadie barrió. |
| A Nave (s4) | **Torcicolo** | Stiff Neck | Tortícolis | O teto some no escuro. | The ceiling fades into the dark. | El techo se pierde en la oscuridad. |

- **Dominó:** a fileira que caiu, vista por ela como brinquedo (o fio da casa e dos brinquedos: O Parquinho, O Móbile). Lê a queda **em fila**, que
  é uma das armadilhas da sala (a ordem da fileira dos plintos); a pilha é que manda. Como «Emparedada», o nome não ajuda e paga depois de
  resolvida. Nada da escada, do alto, da pilha nem do nome de K. «Pega-Varetas» ficou de fora: diria a regra (tira-se o de cima primeiro). «Escada
  para Nada» também: apontaria a escada, que é a peça.
- **Ninguém varreu.** A voz dele, seca: o entulho deixado como caiu. Conversa com «Desculpe o Transtorno» (a obra largada). A legenda provisória
  («Pó de pedra, ainda no ar.») repetia a ideia de coisa fresca da s2 («Cheiro de cal fresca.»).
- **Torcicolo:** o corpo dela, de tanto olhar para cima na colunata de 10 m, o lugar de parar e olhar da 1ª metade. Não diz galeria, prato alto
  nem eco: olhar para cima ali é inevitável.
- **O teto some no escuro.** A provisória fica: embaixo de «Torcicolo», a causa debaixo do efeito, sem repetir.

## 7. As duas frases da s3 · conferidas, sem mudança

**A escada** (os 15 espelhos, de baixo para cima): `pegar pedra n3 e pedra n2 e pedra n1 e pedra n5 e abrir porta`
· «PEGAR PEDRA TRÊS E PEDRA DOIS E PEDRA UM E PEDRA CINCO E ABRIR PORTA».
- **Forma:** ordem, então o verbo primeiro. É a lista da Lacuna (cap. 2, «PEGAR PEDRA ▢ E PEDRA ▢ …») com «E ABRIR PORTA» no fim. Os números vêm
  **depois** de PEDRA: são **nomes** (qual pedra), como no lintel da s2.
- **Sem marca, de propósito** (a exceção à regra «frase de porta depois da sala 8 termina numa marca»): no capítulo da Troca, a falta da marca é a
  mecânica (o que tem CONFIRMADO quica; o que não tem se troca), e a sala ensina isso comparando os plintos. Prepara, sem dizer, a virada do
  altar (s17: «Nenhuma linha minha tem a marca.»). Força 0: fala de frases, não de quem escreve. Fica registrado para as próximas salas: uma ordem
  sem marca no capítulo 4 é uma ordem que se pode trocar.
- **Comprimento:** 15 símbolos, acima dos ~6; é a lista (uma palavra por degrau), como a da Lacuna. Nenhuma palavra desconhecida.

**O boato** (parede sul): `eu contar n5 pedra e n4 porta e n0 sino boato` · «EU CONTAR CINCO PEDRA E QUATRO PORTA E ZERO SINO BOATO» (eu contei
cinco pedras, quatro portas e nenhum sino; dizem).
- **Forma:** fala de gente, então o sujeito primeiro (EU); os números **antes** da coisa são **quantidade**; termina na marca BOATO (não manda
  nada). Levados para a escada, depois de PEDRA, os mesmos números viram nome: a lição de `LINGUA.md` paga sem ninguém dizer.
- **A voz:** alguém que passou e contou tudo, a mania de contar dos condenados (as contas dela nas folhas). E erra, como boato: a sala tem uma porta
  só, não quatro. O ZERO SINO prepara o sino mudo da cidade (s10) sem explicar.
- **Força 0** na escada E2: um EU anônimo, velho, talhado (não a giz fresco, não na letra dela). **Para o cenógrafo:** que não pareça o giz do
  Escrivão nem a sépia dela (se for giz, giz velho e gasto; o melhor é talhado e raso, como está).
- **Palavras** (as duas frases e os plintos): PEGAR, PEDRA, E, ABRIR, PORTA, UM a CINCO, ZERO, CONFIRMADO, EU, CONTAR, SINO, BOATO; todas ensinadas por
  canal forte nos caps. 1 a 3 (o verificador confere). Nenhuma nova.

## 8. A pergunta q20 (EM VEZ DE, a face) · as opções do roteiro, agora definitivas

Corredor s3 → s4. O glifo `trocar`; certa **em vez de** · instead of · en vez de; erradas **igual, de novo, depois** · equal, again, after · igual,
otra vez, después (o `MEAN` já tinha as quatro).
- **igual** e **de novo:** os glifos das faces de antes, no mesmo dado; a pergunta vira «qual face é esta?».
- **depois:** o erro de quem viu palavras mudando de lugar numa fila e leu sequência em vez de substituição. Faz par com a q22 (SEGUIR, cap. 5),
  onde «em vez de» é a errada.
- De fora: **acender** (a q1, fácil de descartar) e **trocar / swap** (é o id do glifo: a armadilha seria injusta).

## 9. Os autos a giz (s1 a s4) · aplicados

`src/story/autos.ts`, `AUTOS_CAP4` (fora do friso da Biblioteca, como os do cap. 3: `src/story/friso.ts`). O motor desenha o título no alto da
entrada, por dentro (`engine/world.ts`, `autosDa`).

| sala | nome dela | autos | id | bate? | lê-se |
|---|---|---|---|---|---|
| s1 Pedra Solta | Emparedada | PRENDER | `prender` | bate | cap. 7 |
| s2 A Obra Parada | Desculpe o Transtorno | NOVO | `novo` | quase (a obra nova que não nasce) | cap. 3 |
| s3 Colunas Deitadas | Dominó | QUEBRAR | `quebrar` | não (ela viu um brinquedo; os autos, o que se quebrou) | cap. 6 |
| s4 A Nave | Torcicolo | OS CONTÁVEIS | `contaveis` | não (ela sentiu o pescoço; os autos dizem de quem era o templo) | cap. 1 |

Nenhum repete título do jogo (conferido contra os caps. 1 a 3), nenhum é palavra de final (NÃO, CONFIRMADO, DE NOVO, LANÇAR, PERGUNTA) nem NÓS ou
ESQUECER, nenhum diz o que a sala pede, todos força 0. **De fora:** ÚLTIMO e PRIMEIRO (s3: entregariam a pilha, o fuste da porta é o último),
PALAVRA (s3: diria que as peças são as palavras), GRANDE e IGUAL (s4: as pedras e as balanças), ALTAR (é da s17). Os títulos das salas 6 a 17
entram com elas, sem repetir estes quatro.

**A conta de pensamentos do capítulo:** continua 1 (o do eco da s2). As s3 e s4 não têm pensamento.

## 10. A luz fria e a estrela · **APROVADA** pelo Pedro, 20/12

A verdade inteira está em `HISTORIA.md` B12: o líquido que brilha frio é **a luz da estrela que caiu**, que não queimou nada e desceu com a água
por dentro da pedra; junta embaixo e seca em cristal no alto; é fria porque é do céu (o fogo é a luz que alguém acende; esta, ninguém acendeu).
Aparece do capítulo 4 em diante porque desce: o céu que some dos furos é o céu que caiu. **Nenhum texto novo no jogo**, nenhuma sala ganha
obrigação, nenhum pensamento a mais (a conta continua 1). O que cada sala recebe, pelo orçamento da planta §7:

| sala | o que entra | dono | quanto diz |
|---|---|---|---|
| P, a descida | os primeiros fios de luz fria nas trincas do poço, quando a luz muda | cenógrafo | ambiente |
| s5 Onde a Água Cai (respiro 1) | a cachoeira acesa ao lado do feixe do 1º furo, no mesmo tom frio; a p35 não muda | cenógrafo | coincidência |
| s8, o segredo do mural (D3) | a estrela do mural é uma lasca de cristal encravada (a única cor do desenho; nunca na casa, sem raios, sem chama); a p39 não muda e continua lendo «incêndio» | cenógrafo | a ligação, mostrada |
| s10, a cidade | sugestão, força 0: os ecos contornam a água acesa e nunca pisam nela (para eles, uma estrela é alguém) | cenógrafo, motor | nada dito |
| s12, o Arquivo | **sem cristal e sem água acesa**: só o fogo e o Escrivão (nada concorre com a força 3) | cenógrafo | - |
| s14 Verde (respiro 3) | a C10 feita de cristais como estrelas, com «a que vaga» (o maior cristal, fora do lugar): o céu que os que ficaram refizeram embaixo. A gema num nicho lavrado, longe dos cachos. **Nenhum pensamento** (diria a constelação). A p40 não muda | enigmista (a C10), cenógrafo | a ligação, para quem resolve |
| cap. 5, a história 3 do Contador | o último quadro: de manhã, nenhum fogo, a luz descendo em pontilhado pela parede da Casa até a água; legenda candidata `frio luz ficar abaixo mem` | narrador (quando escrever a história), cenógrafo | a confirmação |

**Regras que valem para o capítulo inteiro** (do B12):
- A luz fria nunca acende nada (braseiro, escrita, soquete): se acendesse, a estrela («alguém») teria acendido a Casa ao pé da letra.
- **Gema não é cristal.** Gema: ciano, lapidada, pisca, sozinha, num nicho lavrado, se pega. Cristal: verde-cobre, bruto, nunca pisca, em
  cachos, nasce da rocha, não se pega. Nenhum na cor, no corte ou no lugar do outro. Nenhum texto chama o cristal de «pedra que brilha» (as
  palavras da p10 são da gema).
- O Escrivão não toca nem olha o cristal; nenhuma pista nova perto dele (o teto do capítulo continua só no Arquivo).
- Nenhum pensamento, folha ou legenda de sala diz «estrela» ou liga as duas luzes frias. Os nomes que ainda faltam (s5 a s17) podem falar do
  frio, da água e do brilho como clima (ex.: a s14 se chama «Verde» na planta), nunca da origem.

**Para o Pedro:** a verdade (B12, itens 1 a 5); a lasca no mural da s8; a C10 como céu refeito, com «a que vaga» (o `enigmista` decide se cabe no
puzzle; se não couber, o maior cristal fica na s14 do mesmo jeito, fora da figura); o último quadro da história 3; o nome de autor «o sereno»;
gemas e cristal separados (recomendado); a palavra ESTRELA (ALGUÉM + LUZ) fora do jogo (recomendado).

## 11. A s5 «Onde a Água Cai» (o respiro 1): o nome, a legenda, a p35 e o MEDO · 21/12, aplicados

**O nome e a legenda.** A chave continua `Onde a Água Cai`.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Onde a Água Cai (s5) | **Corda Bamba** | Tightrope | Cuerda Floja | Até o ar está molhado. | Even the air is wet. | Hasta el aire está mojado. |

- **Corda Bamba:** ela atravessando a coluna tombada de 8 m sobre o abismo como quem anda no arame do circo. É a piada contra o medo (o fio de
  Desculpe o Transtorno e Dominó) e, nos três idiomas, também quer dizer estar por um fio («estar na corda bamba», «walk a tightrope», «estar en la
  cuerda floja»). Não repete Vertigem (cap. 3): ali o corpo, aqui o número de circo. Respiro, então não há puzzle a entregar. Não fala da água
  acesa, do feixe nem do céu (B12). Ficaram de fora: «Não Olhe para Baixo» (repetiria Vertigem e é ordem), «Banho Frio» (repetiria Encharcada).
- **Até o ar está molhado.** A voz dele: o borrifo e o vapor, o que a tela não mostra. Vale desde a entrada. A provisória («Daqui se ouve a água.»)
  é do corredor, não da sala. «O ar tem gosto de chuva» ficou de fora: chuva é água que vem do céu, e perto da cachoeira acesa encostaria na
  origem da luz fria (B12: nenhum texto liga a água ao céu).

**A p35** (`src/story/herpages.ts`, só com `?cap4=1`; no chão do pórtico, no caminho):

| pt | en | es |
|---|---|---|
| Troquei duas palavras de lugar e a frase não era mais a mesma. / Ninguém aqui tem nome. Nem eu. | I swapped two words and the sentence wasn't the same anymore. / No one here has a name. Not even me. | Cambié dos palabras de lugar y la frase ya no era la misma. / Aquí nadie tiene nombre. Ni yo. |

- **A 1ª linha mudou** (a de F4 era «a frase mudou de dono»). Desde que a s6 foi projetada (`puzzles.md` §6.1), «a frase muda de dono» é a ideia 1
  dela, palavra por palavra: a tábua noutro gancho fala de outro eco. A folha fica no caminho, logo antes da porta da s6: plantaria a ideia. «Não
  era mais a mesma» guarda o que ela viveu nas s1 a s4 (palavras trocadas mudam a frase, o que o jogador já sabe) sem dizer de quem é a frase, sem
  falar de mudar de ideia nem de escolher (a ideia 4 da s6). Quem pagaria o «muda de dono» é a s9 (VOCÊ no lugar de ALGUÉM), e ela se paga sozinha.
- **A 2ª linha fica:** o fio do nome (p25, p26), agora perdido de vez, e o tema do capítulo (de quem é a sentença). Força 0.
- **Medida:** 8 / 9 / 8 linhas de 16 letras (cabe nas 13).

**O achado de MEDO: entra.** Por quê: MEDO já está no jogo sem achado forte (o título dos autos da Vertigem, cap. 3, «lê-se no cap. 4»; o dado que
queima diz EU TER MEDO desde o cap. 1) e RAIVA (cap. 6) se escreve FOGO + MEDO: sem ler MEDO, a RAIVA não se lê. O respiro da ponte é o lugar
natural, e não muda puzzle nenhum.
- **A palavra:** `medo` talhada sozinha na face sul do marco oeste da cabeceira norte (`LUGAR_MEDO`), de frente para quem atravessa, a 1,45 m, gasta
  como a ponte (`age` 0,55), sem moldura (moldura é rótulo de pedestal ou marca) e sem frase. A luz fria da sala já a deixa legível.
- **A demonstração:** uma vez, quando o jogador passa do meio da coluna (z < -11,8, de pé nela), o dado diz `medo` (uma palavra, como LIVRO,
  PLACA e IGUAL nos caps. 1 e 2); a cara de medo (grau 2) vem da própria palavra (`dieexpr.ts`, `FALA`). Logo à frente, o marco diz o mesmo. Canal:
  `demo` (o dado com medo, em cima do abismo) mais o glifo no lugar. Ninguém traduz; o caderno recebe a palavra quando ela é lida.
- **Para o `tools/verify_c4_vocabulario.mjs`, quando existir:** `{ sala: 's5 Onde a Água Cai', mostra: [...m('demo', 'medo'), ...m('frase',
  'medo')], exige: [] }`. O léxico já tem MEDO no capítulo 4 (`tools/lexicon.mjs`): nada muda nele.
- **A conta de falas do dado no capítulo:** esta é a 1ª (as s1 a s4 não têm). **A conta de pensamentos:** continua 1 (o do eco da s2); a s5 não tem
  pensamento.

**Os autos da s5: nenhum.** Os respiros não têm título a giz (caps. 1 a 3: A Varanda, Fique à Vontade, Sempre Embaixo da Luz; `autos.ts`,
`AUTOS_CAP4` já diz que s5, s10 e s14 ficam sem). Nada a pôr.

## 12. A s6 «Por Cima das Casas»: o nome, a legenda, as tábuas, o lintel, a q21 e os autos · 21/12, aplicados

**O nome e a legenda.** A chave continua `Por Cima das Casas` (planta, salvos, q21, verificador).

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Por Cima das Casas (s6) | **Cobertura** | Penthouse | Ático | A luz vem de baixo. | The light comes from below. | La luz viene de abajo. |

- **Cobertura:** a oficina no alto, por cima da cidade, com um buraco no chão por vista, lida por ela como anúncio de imóvel. É o fio da casa
  (Desculpe o Transtorno, Fique à Vontade) e a piada contra o medo de quem está pendurada em cima de 25 m. Uma palavra, como Dominó e Torcicolo.
  Só o lugar: nada das tábuas, dos ecos, do banco vazio, de escolher nem da porta. Cada idioma usa o andar de cima dele («penthouse»; na Espanha,
  «ático»). De fora: «Quarto com Vista» (bom, mas aponta a vista como coisa a fazer e é longo), «Hora Extra» (os ecos trabalhando: chega perto das
  peças do puzzle).
- **A luz vem de baixo.** Fica a do construtor: constata, é o estranho da sala (a única luz quente sobe pelo buraco) e, embaixo de «Cobertura»,
  é a causa debaixo do efeito, como em Torcicolo. Não diz cidade, janela nem casa: a praça se descobre olhando. Nada do céu nem da luz fria (B12).

**As seis tábuas e o lintel: conferidos, sem mudança** (o sentido que `porcimaLeitura.js` e o verificador leem fica igual; o verificador passa).

| onde | glifos | lê-se |
|---|---|---|
| T1 (hE, quem escolhe) | `eu escolher pedra n1` | EU ESCOLHER PEDRA UM |
| T2 (hK, quem conta) | `eu pegar pedra n3` | EU PEGAR PEDRA TRÊS |
| T3 (hP, quem pega) | `eu contar n2 pedra` | EU CONTAR DOIS PEDRA |
| T4 (hO, o banco vazio) | `ninguem escolher pedra n1` | NINGUÉM ESCOLHER PEDRA UM |
| T5 (r1, o cabide) | `eu pegar pedra n1` | EU PEGAR PEDRA UM |
| T6 (r2, o cabide) | `alguem escolher pedra n2` | ALGUÉM ESCOLHER PEDRA DOIS |
| o lintel | `dizer igual fazer conf` | DIZER IGUAL FAZER CONFIRMADO |
| o rótulo da bancada | `escolha` | ESCOLHA |

- **As tábuas são afirmações:** o sujeito primeiro (EU, NINGUÉM, ALGUÉM), como «PLACA ABRIR PORTA CONFIRMADO». PEGAR e ESCOLHER levam **PEDRA +
  número** (o nome: QUAL pedra), CONTAR leva **número + PEDRA** (a quantidade), como o boato da s3 («EU CONTAR CINCO PEDRA»): a lição da Balança
  Acesa trabalha sem ninguém dizer. Quatro símbolos cada. A única palavra desconhecida é ESCOLHER (T1, T4, T6), e a T1 é a demonstração: o eco
  embaixo dela faz o que ela diz, e o glifo é PEGAR + EM VEZ DE, as duas metades já lidas.
- **Sem marca, de propósito** (segue o §7): no capítulo da Troca, a frase sem marca é a que muda de lugar, e as tábuas mudam de gancho. Quem tem
  a marca é o lintel, a lei que não se mexe. É também a 1ª vez que o jogador vê coisa talhada dizendo o falso (as tábuas fora do lugar), o que
  responde, sem ninguém dizer, à folha errada «O que está talhado não mente.». Força 0.
- **O lintel começa por um verbo, e está certo assim.** Pela regra de fala, frase do mundo que começa por verbo é ordem: lida como lei, «dizer é
  igual a fazer»; lida como ordem, «diga igual ao que se faz». As duas leituras pedem a mesma coisa, que é o que a porta julga (a tábua de cada
  lugar diz o que quem está embaixo faz), e nenhuma diz como. Precedente de IGUAL ligando verbos: «CRIME IGUAL MENTIR CONFIRMADO» (cap. 2). É o
  lema da cidade (s10, `dizer igual fazer`): aparece aqui primeiro, como a lei da oficina, e na praça volta como eco. Termina na marca (porta
  depois da sala 8).
- **Palavras:** EU, PEGAR, PEDRA, CONTAR, NINGUÉM, ALGUÉM, UM, DOIS, TRÊS, DIZER, IGUAL, FAZER, CONFIRMADO (caps. 1 a 3, canal forte); ESCOLHER e
  ESCOLHA, os achados desta sala (demonstração; rótulo). Nenhuma de história nova, nenhum VOCÊ, nenhum LANÇAR.

**A q21 (ESCOLHER), definitiva.** Corredor 6→7. O glifo `escolher`; certa **escolher** · choose · elegir; erradas **pegar, trocar, dar** · take,
swap, give · tomar, cambiar, dar (o `MEAN` já tinha as quatro).
- **pegar:** a metade de cima do glifo e o que se vê o eco fazer: a armadilha forte e justa (quem leu a sala sabe que ele pega *em vez de*).
- **trocar:** a outra metade, o verbo da face. Aqui pode entrar (na q20 não podia, porque lá era o próprio glifo).
- **dar:** o contrário de pegar, e o fim do gesto (ele ergue a pedra e a devolve).
- De fora: **ver** (ele olha uma e outra, mas o glifo VER é lido desde o cap. 3: fácil de descartar), **contar** (a tábua do vizinho).

**Os autos: MUNDO** (`src/story/autos.ts`, `AUTOS_CAP4`). Quase bate com «Cobertura» (o que se vê lá de cima); lê-se no cap. 5; força 0; não
repete título nenhum do jogo. De fora: LUGAR, VAZIO e OUTRO (diriam as ideias da sala: o lugar diz quem é EU, o lugar vazio também fala, escolher
outra pedra), DAR (opção da q21, logo depois), CASA (a do final secreto), DIA (já é de Domingo).

**A conta do capítulo:** nenhum pensamento novo (continua 1, o do eco da s2); nenhuma fala do dado (continua 1, o MEDO da s5).

## 13. A s7 «O Pátio Partido» e a s8 «Entulho»: os nomes, as legendas, os autos e a p39 · 21/12, aplicados

**Os nomes e as legendas.** As chaves continuam as da planta (`O Pátio Partido`, `Entulho`): planta, salvos, gema `patio`, verificadores.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| O Pátio Partido (s7) | **Tropeço** | Stumble | Tropezón | Metade ficou de pé. | Half of it is still standing. | La mitad sigue en pie. |
| Entulho (s8) | **Capacete** | Hard Hat | Casco | Algo range lá em cima. | Something creaks up above. | Algo cruje allá arriba. |

- **Tropeço:** o pátio desceu um metro de um lado, e ela sentiu no pé. Uma palavra do corpo, como Torcicolo. Nada da leitura dos dois lados, das
  estelas, do arco, do portão nem da laje. De fora: «Meio a Meio» (aponta a simetria, que é a ideia da sala), «Pela Metade» (já é do cap. 3),
  «Cuidado com o Degrau» (bom, mas é a 2ª placa seguida depois de Desculpe o Transtorno).
- **Metade ficou de pé.** A do construtor fica: constata o lugar e conversa com o nome (o que caiu, o que não caiu). Não diz lado, frente nem
  verso.
- **Capacete:** a abóbada pela metade em cima da cabeça, lida por ela como obra (o fio de Desculpe o Transtorno); a piada contra o medo. Diz o
  perigo que a tela já mostra, não o que fazer: nada das vigas, da madeira e da pedra, do óleo, das trancas nem do nicho.
- **Algo range lá em cima.** O clima pelo ouvido, o que a tela não mostra. A provisória («Ninguém tirou nada daqui.») repetia o «Ninguém varreu.» da
  s3. «Cheiro de óleo» e «o teto está escorado» ficaram de fora: apontam as peças. **Para o `sonoplasta`:** um rangido de madeira, raro, vindo da
  abóbada, ajudaria a legenda (não é obrigação; a legenda vale sem ele).

**Os autos** (`src/story/autos.ts`, `AUTOS_CAP4`):

| sala | nome dela | autos | id | bate? | lê-se |
|---|---|---|---|---|---|
| s7 O Pátio Partido | Tropeço | CHÃO | `chao` | bate (o chão que desceu) | cap. 1 |
| s8 Entulho | Capacete | SOM | `som` | bate com a legenda (o rangido); faz par com o SILÊNCIO de Sem Resposta | cap. 3 |

Força 0, nenhum repete título do jogo, nenhum é palavra de final. **De fora na s7:** ESPELHO, OPOSTO, OUTRO, IGUAL, DENTRO e FORA (entregariam a
leitura dos dois lados; IGUAL é também a gema), DOIS, PEDRA, PORTA e ABRIR (as frases da sala). **Na s8:** FOGO, ACENDER e QUENTE (a mecânica), FORTE
e FRACO (a pedra e a madeira), CAMINHO (o óleo), SEGREDO (o nicho), CASA e ALGUÉM (o mural e o boato), MORTE (pesada demais sem história). **Para o
`cenografo`:** na s7 o título a giz fica no alto do arco da entrada, por dentro, acima das palavras dos umbrais; que não pareça uma 3ª palavra da
frase do arco (giz, mais alto e menor que as palavras talhadas; se encostar, `AUTOS_SIDE` o leva para o lado).

**A p39** (`src/story/herpages.ts`, só com `?cap4=1`; no chão do nicho do mural; a sala já tinha o lugar, `PAGE` em `c4entulho.ts`): o texto do
roteiro (C4.3), sem mudança. «Um desenho antigo: gente olhando para cima, uma estrela caindo em cima de uma casa. / Acho que foi assim que começou
o incêndio.» Medida: 12 / 9 / 10 linhas de 16 letras. Erro plantado (ninguém acendeu nada); ela não fala da luz fria nem da água (B12). Força 0.
O «estrela» dela fica: a regra do §10 vale para os pensamentos e legendas dele; a folha é de quem viu o desenho, e o B12 a aprova como está.

**Pensamentos e falas do dado: nenhum.** O orçamento não pede (s7: a gema; s8: o segredo, força 0) e o B12 proíbe pensamento sobre a estrela.
**A conta do capítulo:** pensamentos, continua 1 (o eco da s2); falas do dado, continua 1 (o MEDO da s5); folhas no jogo, p35 e p39.

## 14. A s9 «A Pedra Mais Velha» e a s10 «Os Que Ficaram»: os nomes, as legendas, os autos, a p36 a p38, os pensamentos e as frases · 21/12, aplicados

**Os nomes e as legendas.** As chaves continuam as da planta (`A Pedra Mais Velha`, `Os Que Ficaram`): planta, salvos, gema `cidade`, verificadores.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| A Pedra Mais Velha (s9) | **Arco do Triunfo** | Arc de Triomphe | Arco de Triunfo | A rocha engoliu o resto. | The rock swallowed the rest. | La roca se tragó el resto. |
| Os Que Ficaram (s10) | **Vizinhos** | Neighbors | Vecinos | Tem luz nas janelas. | There are lights in the windows. | Hay luz en las ventanas. |

- **Arco do Triunfo:** o arco sozinho no meio da ruína, sem parede nenhuma, lido por ela como monumento de cartão-postal. A piada contra o medo
  (o fio de Cobertura, o anúncio de imóvel) e a ironia que só paga depois: nada ali é triunfo, é onde tudo começou a dar errado. O arco não é
  peça (não é casa, passa-se por ele ou em volta). Nada da pedra, da pergunta, do braseiro, dos registros nem do nicho. Cada idioma usa o nome
  do monumento dele (em inglês o de Paris se diz em francês). De fora: «Cartão-Postal» (bom, mas aponta a vista pelo arco como coisa a fazer),
  «Ruína» (só descreve), qualquer coisa com «pedra» ou «pergunta» (a peça da história).
- **A rocha engoliu o resto.** A voz dele: por que o arco está sozinho, sem dizer arco (a provisória «O arco ficou sozinho.» repetiria o nome).
  **Cuidado registrado para as próximas legendas da sala:** nada de quem acendeu o braseiro («Alguém deixou o fogo aceso» seria o fato do R1, a
  solução) nem de ALGUÉM / NINGUÉM / VOCÊ em frase nenhuma dele aqui.
- **Vizinhos:** a cidade lida por ela como vizinhança. O fio da casa e das visitas (Temos Visita, Fique à Vontade, o «Dei bom dia» da p28) e,
  depois de Pendurada («As luzes lá de baixo pareciam uma cidade de noite»), uma cidade de verdade. Humor seco: os vizinhos não respondem bom dia
  (respondem com o braço). Nada das famílias, dos nomes, da mesa, do canto nem do Contador. De fora: «Cidade Fantasma» (diz o que os ecos são),
  «Saudade» (bonito, mas destoa do capítulo e SAUDADE é palavra do léxico), qualquer coisa com mesa (Mesa para Quatro, cap. 2).
- **Tem luz nas janelas.** O que se vê do balcão (as 56 janelas acesas), na voz dele. O som fica para o pensamento logo depois, sem repetir. A
  provisória («Ainda moram aqui.») repetiria o nome.

**Os autos** (`src/story/autos.ts`, `AUTOS_CAP4`):

| sala | nome dela | autos | id | bate? | lê-se |
|---|---|---|---|---|---|
| s9 A Pedra Mais Velha | Arco do Triunfo | PRIMEIRO | `primeiro` | quase (a pedra de antes de todas; ela viu o monumento) | cap. 2 |
| s10 Os Que Ficaram | Vizinhos | (nenhum: respiro, como s5 e s14) | | | |

Força 0 (relido depois da nota, «o primeiro» é também o 1º Escrivão; antes, só a pedra mais velha). Não repete título do jogo, não é palavra de
final, não diz o que a sala pede (a solução não tem ordem: 3 trocas em qualquer ordem). **De fora:** DÚVIDA (a PERGUNTA dentro da moldura: a marca
proibida), ACASO e JULGAR (a lei perdida do segredo; ACASO puxaria LANÇAR), CULPA (empurraria o Cumprir), QUEM (já é de Temos Visita), ALGUÉM,
VOCÊ e NINGUÉM (as pessoas dos registros), FOGO e ACENDER (o braseiro), VELHO (já é de Cinzas).

**As folhas** (`src/story/herpages.ts`, só com `?cap4=1`; os ids que as salas procuram: `p36` em `c4pedramaisvelha.ts`, `PAGE37` e `PAGE38` em
`c4osqueficaram.ts`). Os textos de G4 e do roteiro (C4.4, C4.5), medidos de novo com a quebra do caderno:

| folha | onde | medida | o que muda |
|---|---|---|---|
| p36 | o chão do nicho atrás da pedra (aparece com o fogo na lâmpada) | 9 / 8 / 8 | nada (G4) |
| p37 | o canto morto do beco atrás do muro do lema | 13 / 12 / 13 | só o fim da 1ª linha: «the other does it», «la otra lo hace» (o «does» sozinho e o «hace» sem objeto soavam traduzidos) |
| p38 | embaixo da mesa de H1 | 12 / 12 / 12 | nada |

A p37 cabe justa (13 linhas em pt e es). As três são força 0. A p37 conta «três símbolos»: o lema do muro tem de continuar sem marca (abaixo).

**Os pensamentos.**

| sala | quando | antes | depois (pt · en · es) |
|---|---|---|---|
| s9 | a porta aceita (2,4 s depois) | Quase a minha linha. | **fica** · Almost my line. · Casi mi línea. |
| s10 | o 1º olhar, no balcão | Uma cidade inteira, sem um barulho. | **Uma cidade inteira, e ninguém fala.** · A whole town, and nobody's talking. · Una ciudad entera, y nadie habla. |
| s10 | a 1ª casa que responde a NOME | Respondeu com o braço. | **Responderam com o braço.** · They answered with their arms. · Contestaron con el brazo. |

- **Quase a minha linha.** Fica: constata a linha 1 sem a marca, só depois do «sim» (nunca na troca).
- **e ninguém fala:** a cidade não está muda (o canal, a queda no cais, o rio da s5 pelo arco, o som da escrita); quem não faz barulho são eles.
  «Sem um barulho» ia brigar com o som da sala. É também o povo que «fica em silêncio» (MUNDO §23), sem dizer.
- **Responderam:** no jogo o pensamento vem depois de a casa inteira erguer o braço, um por um; o singular contava um só.
- **A conta da s10 (4, planta §7):** 2 aqui (o balcão e o braço); **os outros 2 ficam para a tarefa do Contador**, quando a cena dele existir:
  «O que conta. Aqui também.» (ao vê-lo) e «Esqueceu de contar a si mesmo.» (quando ele toca o peito), os do roteiro C4.5, a revisar com a cena (o primeiro saiu em 22/12: §15).
  Nenhum pensamento quando um eco some, nenhum no passo-chave da gema (seguir o mais velho, a tampa), nenhum sobre ELE, o lema ou as folhas.
- **A conta do capítulo:** pensamentos, 4 no jogo (o eco da s2, a s9, os 2 da s10) e 2 reservados (o Contador): 6 de até 9 (faltam s12, s16,
  s17). Falas do dado: continua 1 (o MEDO da s5). Folhas no jogo: p35 a p39.

**As frases em glifos (revistas; nenhuma palavra mudou).**
- **s9, os quatro registros** (`voce acender brasa`, `ninguem trocar porta`, `voce pegar pedra`, `voce trocar brasa`): afirmações, então o sujeito
  primeiro; três símbolos; **sem marca, de propósito** (a regra do §7: no capítulo da Troca, o que não tem marca se troca). TROCAR é da família dos
  verbos no léxico: «VOCÊ TROCAR PEDRA» se lê como verbo, como os do §12. Nenhuma desconhecida. **Ficam.**
- **s9, a verga** (`dizer igual fazer conf`): a lei da oficina da s6, a mesma leitura do §12 (lei ou ordem, pedem a mesma coisa); termina na marca.
  **Fica.**
- **s9, a pedra** (`alguem acender casa perg`) e **a lei perdida** (`julgar igual lancar conf`): da bíblia (B0.2, G4), não se mexe. A lei segue o
  precedente da verga (IGUAL ligando verbos).
- **s10, o lema** (`dizer igual fazer`): **fica sem marca.** É o eco da lei da s6 escrito no muro como dito do dia a dia, não como lei talhada; e a
  p37 conta «três símbolos». Se um dia ganhar CONFIRMADO, a p37 tem de mudar junto.
- **s10, ELE** na tabuinha de H3: uma palavra com a figura da mão que aponta (o achado). **Fica.**
- **Nada que mexa em solução:** não há proposta pendente para o `enigmista`.

## 15. A s11 «Portas Iguais» e a s12 «Sem Nome»: os nomes, as legendas, os autos, as frases e os textos da cena do Escrivão · 22/12

**Os nomes e as legendas.** As chaves continuam as da planta (`Portas Iguais`, `Sem Nome`): planta, salvos, o marco `portas`, verificadores.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Portas Iguais (s11) | **Rua sem Saída** | Cul-de-Sac | Calle sin Salida | Onde a cidade acaba. | Where the town runs out. | Donde se acaba la ciudad. |
| Sem Nome (s12) | **Arquivo Morto** | Dead Files | Archivo Muerto | Dá para ouvir as tochas. | You can hear the torches. | Se oyen las antorchas. |

- **Rua sem Saída:** a rua curta na borda da cidade, lida por ela como endereço, logo depois de Vizinhos. Como «Emparedada», lê o obstáculo como
  obstáculo (a rua tem saída) e não ajuda. Em inglês, «Cul-de-Sac» (a rua de bairro calmo) e não «Dead End», que encostaria no «Dead Files» da sala
  seguinte. De fora: «Condomínio» (o provisório: aponta as casas iguais, e seria o 3º anúncio de imóvel do capítulo), qualquer coisa com porta,
  placa ou nome.
- **Onde a cidade acaba.** Só o lugar. A provisória («Uma janela acesa, só.») apontava a casa de quem está em casa, a única porta pronta, que é a
  peça da pergunta; e repetia as janelas da legenda da s10.
- **Arquivo Morto:** o nome que as repartições dão ao que ninguém mais consulta, em cima de centenas de condenados que cumpriram. Humor seco.
  Nada das seis tábuas soltas, das colunas nem de dizer o mesmo. De fora: a chave, «Sem Nome», na tela (a p35 diz «Ninguém aqui tem nome. Nem eu.»;
  o título apareceria na sala em que o Escrivão encara o jogador: uma pista a mais na cena que já é o teto), «Pé-Direito Alto» (o provisório:
  repete Torcicolo e o anúncio de Cobertura), «Achados e Perdidos» (as tábuas fora do lugar).
- **Dá para ouvir as tochas.** O silêncio da maior sala do capítulo, pelo ouvido. A provisória («As paredes não acabam.») dizia o que a tela mostra
  e repetia «O teto some no escuro.» (s4). Vale com o crepitar que as tochas já têm; **para o `cenografo`:** a luz da sala continua de tochas.

**Os autos** (`src/story/autos.ts`, `AUTOS_CAP4`):

| sala | nome dela | autos | id | bate? | lê-se |
|---|---|---|---|---|---|
| s11 Portas Iguais | Rua sem Saída | CAMINHO | `caminho` | não (ela viu uma rua sem saída; os autos, um caminho) | cap. 5 |
| s12 Sem Nome | Arquivo Morto | PALAVRA | `palavra` | não (ela viu o arquivo; os autos, o que ele guarda) | cap. 3 |

Força 0, nenhum repete título do jogo, nenhum é palavra de final. PALAVRA não ajuda: reforça a suposição que a sala derruba (juntam-se as tábuas
pelo que dizem, não pelas palavras). **De fora na s11:** PORTA, IGUAL e NOME (a verga; NOME já é da Lacuna), PEDRA, FOGO, LIVRO e CHÃO (as
placas), PERTO (a armadilha), OUTRO e VAZIO (as casas). **Na s12:** CONDENADO (só avistado; o achado é do cap. 6), MORTE, CULPA (empurraria o
Cumprir), SEGREDO, QUEM e ESCOLHA (perto da cena).

**As frases em glifos: revistas, nenhuma mudou.**
- **s11, a verga** (`porta igual nome conf`): afirmação, a coisa primeiro; IGUAL liga duas coisas, como em «PENA IGUAL CRIME»; diz o que a Casa quer
  e não de quem é o nome. Quatro símbolos, termina na marca, nenhuma desconhecida.
- **s12, as onze tábuas e as seis do alto:** afirmações, o sujeito primeiro (VOCÊ, ALGUÉM). Os números seguem a regra (antes da coisa contam, depois
  dela são nome), e trocar a forma de qualquer uma mudaria o que ela diz ou desfaria um par. Passam dos ~6 símbolos (até nove) porque
  a frase inteira é a peça, como a lista da s3; nenhuma desconhecida. **Sem marca, de propósito** (a regra do §7): o que muda de lugar não tem marca;
  quem a tem são os vereditos, que não se mexem.
- **s12, os vereditos** (`voce condenado conf`, `denovo`, `perg`): da bíblia, não se mexem.

**Os rótulos e avisos.** «Tentar abrir» (as duas) e «Tocar as tábuas» ficam. Em espanhol, «tablillas» virou **«tablas»**, como na p23 e na legenda do
Arquivo Alto: «Tocar las tablas»; «Haz clic en una tabla y en un nicho» · «Toca una tabla y un nicho».

**A cena do Escrivão (C4.6): os textos prontos em `src/story/c4cena.ts`** (só constantes; a cena ainda não está montada). Tudo palavra por palavra
como no roteiro: os pensamentos (`C4_PENSA`), a ação e a escolha (`C4_OUVIR`, `C4_ESCOLHA`), as quatro falas (`C4_FALA`), a palavra que escapa
(`C4_ESCAPA`). A ordem de cada ramo está no comentário do arquivo. **Para quem montar:**
- **A palavra que escapa** pede um item novo na fala (`story/dialogue.ts`, `Line`: hoje só `glyphs` ou `text`), e não vai para o caderno (8.1, item 6).
- **O caderno, «Conversas»** (`story/conversas.ts`): a cena entra lá, com os quadros. `eu esperar` já é dito em outros lugares: a parte precisa de `sala`.
- **O verificador de palavras:** a entrada da cena é `mostra: [...m('demo', 'dar'), ...m('fala', 'voce', 'dado', 'perg', 'eu', 'escrever', 'antes',
  'esperar', 'depois')], exige: []`. DAR é o achado (o gesto); as outras já se leem.
- **Dois pontos em que a sala e o roteiro diferem** (o `enigmista` já os anotou, `puzzles.md` §12.8): a chave pega a luz da tocha, não a dos cristais;
  e ela sai pela porta oeste, ainda por resolver, que se fecha atrás dela. Nenhum texto depende disso.

**A conta do capítulo: 11, e não 9.** Contando um momento como um pensamento:

| onde | quantos | estado |
|---|---|---|
| s2 (o eco), s9, s10 (o balcão, o braço) | 4 | no jogo |
| s10, o Contador | 1 (eram 2) | reservado, a cena não existe |
| s12, a cena | 4 em cada ramo | escritos |
| s16, o último furo | 1 | pedido pela planta |
| s17, a virada (duas linhas, uma fala só) | 1 | aprovado (F4) |
| **total** | **11** (eram 12) | |

A planta (§7) contou a s12 como 1, e o roteiro aprova quatro. **Decidido (detalhe, 22/12; `DESIGN.md` §270):** saiu o primeiro do Contador («O que
conta. Aqui também.»: a cabeça dele já diz isso) e a conta do capítulo fica em **11**, porque a regra de 16/12 (roteiro 0.6) quer mais reação nas
cenas de personagem, e a s12 é a cena do capítulo. Falas do dado: continua 1 (o MEDO da s5).

## 16. A s13 «Debaixo do Templo» e a s14 «Verde», aplicadas; a s15 a s17, propostas · 22/12

**Os nomes e as legendas da s13 e da s14.** As chaves continuam as da planta.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Debaixo do Templo (s13) | **Subsolo 2** | Sub-Basement | Segundo Sótano | O frio sobe pela sola. | The cold comes up through my soles. | El frío sube por las suelas. |
| Verde (s14) | **Estufa** | Greenhouse | Invernadero | Tudo verde. Nenhuma planta. | All green. Not one plant. | Todo verde. Ni una planta. |

- **Subsolo 2:** fica o do enigmista. É o andar de garagem de um prédio, embaixo d'O Porão (cap. 2, s1): a Casa como casa, cada vez mais funda. O inglês e o
  espanhol mudaram para falar do mesmo prédio (The Cellar, El Sótano). Nada da viga, dos pilares nem do peso.
- **O frio sobe pela sola.** O clima, no corpo. A provisória («As paredes aqui são mais grossas.») só descrevia. De fora: «O templo inteiro, em cima de
  mim.» (diz peso), «Aqui embaixo, nada de enfeite.» (dizer que nada é enfeite aponta os apoios como peças).
- **Estufa:** os cachos de cristal vistos como coisa que cresce. Uma palavra, como Dominó e Torcicolo. O provisório («Jardim de Inverno») repetia o
  Jardim de Pedra do cap. 1.
- **Tudo verde. Nenhuma planta.** Conversa com o nome e constata o estranho. A provisória («Faz menos frio aqui.») brigava com a luz, que é fria (B12).
  Nada do chão, da moldura, do cristal grande, do céu nem de estrela.

**Os autos.** s13: **PAREDE** (`parede`), lê-se no cap. 2; não bate (ela viu uma garagem; os autos, a cantaria); força 0; não repete título. De fora:
PEDRA, IGUAL, FORTE, FRACO, CAIR, LONGE e ÚLTIMO (a viga e a conta dela). **A s14 não tem:** é respiro, como a s5 e a s10.

**A p40** (`src/story/herpages.ts`, só com `?cap4=1`): o texto do roteiro (C4.7), sem mudança; 12 / 13 / 13 linhas. A sala a procura pelo id e a mostra no
caminho, com a ação «Pegar a folha». Força 0. Com ela, as seis folhas do capítulo estão no jogo (p35 a p40).

**Os glifos: nada a mudar.** A s13 não tem nenhum. A s14 não tem palavra talhada: TEMPO sai dos riscos (a moldura ⊓, a dos conceitos, com a abertura
para baixo de quem lê) e se lê desde o cap. 1. Os rótulos «Tentar abrir» e «Pegar a folha» são os de sempre. **Nenhum pensamento nas duas salas.**

### 16.1 A s16 e a s17: os textos prontos (`src/story/c4fim.ts`)

| o quê | onde | pt | en | es |
|---|---|---|---|---|
| `C4_CEU` | s16, ao olhar o último furo, uma vez, sem travar | O céu, cada vez menor. | The sky, smaller every time. | El cielo, cada vez más pequeño. |
| `C4_LINHA4` | s17, a giz, embaixo das três já lidas | `trocar alguem voce boato` | | |
| `C4_VIRADA` | s17, depois de lida a linha 4, na mesma fala | Nenhuma linha minha tem a marca. / Só dizem. | None of my lines has the mark. / They only say it. | Ninguna de mis líneas tiene la marca. / Solo lo dicen. |
| `FACE_THOUGHT[5]` (`src/book/book3d.ts`, já ligado) | o caderno, ao abrir na face 5 | Agora são cinco. / Esse eu já tinha visto. | Now there are five. / I'd seen this one before. | Ahora son cinco. / Este ya lo había visto. |

- **Para quem montar a s17:** a opção `pensa` de `c2altareco.ts` aceita **um** pensamento; a virada tem **dois**. O altar precisa aceitar uma lista
  (`ctx.say` já aceita várias linhas).
- **Os da face 5** só saem quando o dado ganha a face; antes disso, nada muda no jogo.
- **TROCAR, ALGUÉM, VOCÊ e BOATO** já se leem: a linha 4 não tem desconhecida.

### 16.2 A s15, a s16 e a s17: nome, legenda e autos · PROPOSTA (nada ligado)

> **Substituído pelo §17** (as salas existem): valem os nomes, as legendas e os autos de lá.

Escritos só com a planta (§4): os puzzles ainda não existem. **O `enigmista` confere se algum encosta na mecânica antes de ligar.**

| chave | nome pt | en | es | legenda pt | en | es | autos |
|---|---|---|---|---|---|---|---|
| Embaixo do Rio (s15) | **Goteira** | The Leak | Gotera | O rio passa por cima. | The river runs overhead. | El río pasa por encima. | OUVIR (`ouvir`, cap. 3) |
| Céu Pequeno (s16) | **Banho de Sol** | Yard Time | Hora de Patio | Meus passos demoram a voltar. | My footsteps take a while to come back. | Mis pasos tardan en volver. | ÚLTIMO (`ultimo`, cap. 7) |
| Quatro Linhas (s17) | **Letras Miúdas** | The Fine Print | Letra Pequeña | Subindo, para variar. | Up, for a change. | Subiendo, para variar. | ALTAR (`altar`, cap. 4) |

- **Goteira:** um rio inteiro em cima da cabeça, tratado como defeito da casa. A legenda é a causa debaixo do efeito. OUVIR: o pingo.
- **Banho de Sol:** a hora de pátio do preso, com uma moeda de luz por sol. Humor seco, e conversa com o pensamento da sala sem dizê-lo. Fala da luz, como
  Embaixo da Luz, nunca do furo nem do desenho deles. Reserva: «Prova Final» · Final Exam · Examen Final. A legenda é a galeria de 28 m pelo ouvido; se
  a sala tiver eco ou som como peça, trocar por «Comprida, e sem janela.» · Long, and no windows. · Larga, y sin ventanas.
- **ÚLTIMO** faz par com o PRIMEIRO da s9. Se a s16 tiver ordem ou fila, fica de fora (como na s3) e entra ESCURO (`escuro`, cap. 1).
- **Letras Miúdas:** a parte do contrato que ninguém lê. Prepara a virada (a marca no fim das linhas) sem dizê-la, e não empurra final. De fora: «Nada
  Consta» (diria que ele é inocente: empurraria o Absolver).
- **Subindo, para variar.** O capítulo inteiro desce; a s17 sobe 8 m.
- **ALTAR** já estava guardado para a s17 (§9).

**A conta do capítulo:** pensamentos, 11 (s16 e s17 já estavam contados; s13 a s15, nenhum; os do caderno ficam fora, como nos outros capítulos). Falas do
dado: 1. Folhas no jogo: p35 a p40 (6 de 6).

## 17. A s15, a s16 e a s17 fechadas; o cartão do capítulo; o Contador e a história 1 · 22/12

**As três salas, com os puzzles à vista** (substitui o §16.2):

| chave | nome pt | en | es | legenda pt | en | es | autos |
|---|---|---|---|---|---|---|---|
| Embaixo do Rio (s15) | **Goteira** | The Leak | Gotera | O rio passa por cima. | The river runs overhead. | El río pasa por encima. | **ESCURO** (`escuro`, cap. 1) |
| Céu Pequeno (s16) | **Banho de Sol** | Yard Time | Hora de Patio | Comprida, e sem janela. | Long, and no windows. | Larga, y sin ventanas. | ÚLTIMO (`ultimo`, cap. 7) |
| Quatro Linhas (s17) | **Sem Fôlego** | Out of Breath | Sin Aliento | Daqui, só para cima. | Nowhere to go but up. | De aquí, solo hacia arriba. | ALTAR (`altar`, cap. 4) |

- **s15:** nome e legenda ficam: falam da água, que está do outro lado da galeria; nada da fila, da frase nem da ordem. O auto OUVIR saiu (os ecos repetem o
  que ouvem). ESCURO não bate (ela viu a goteira; os autos, a galeria). De fora também: DIZER, SOM, ECO, BOATO, MENTIR, SEGUIR, LEMBRAR e OUTRO (a fila),
  ANTES, IGUAL e DEPOIS (a verga), QUEM e as pessoas (a frase), ÁGUA (já é de Encharcada).
- **s15, as frases: nenhuma mudou.** `alguem dizer eu ver voce conf`: o sujeito primeiro, a fala dentro da fala, a marca no fim. A Casa confirma que
  **alguém disse**, não que viu: prepara o «Só dizem.» da s17, duas salas depois, sem ninguém dizer. A verga (`antes igual depois conf`) é a lei, com a marca.
- **s16:** nome e auto ficam; a legenda é a reserva (a outra falava do som que volta, e o Eco é peça). Nada das rodas, da corda nem do prato.
- **s17, o nome:** «Letras Miúdas» apontava as marcas das ombreiras. «Último Andar», o provisório, também não fica: repete o ÚLTIMO dos autos da s16 e a ideia de
  Cobertura. **Sem Fôlego** é o corpo dela, como Torcicolo e Tropeço, e serve à escada e ao que se lê no alto. Nada de contar, dizer, verdade, linha ou número.
- **s17, a legenda** mudou: «Subindo, para variar.» aparecia com ele ainda no chão, diante da porta fechada. A nova vale desde a entrada (é o ponto mais fundo
  do capítulo).
- **s17, nenhum texto novo perto da porta.** O auto ALTAR fica em cima da entrada, na parede oposta, a 9 m; e ALTAR não está em linha nem em bloco nenhum:
  a conta não muda.

**O altar da s17, conferido no código:** a linha 4 (`C4_LINHA4`) embaixo das três de `chapters.ts`; a virada (`C4_VIRADA`) como lista; SEGUIR no fundo; a face 5; «Agora
são cinco.» no caderno. Os textos estão certos. **Um risco, para o motor:** em `c2altareco.ts`, quem põe o dado antes de o pensamento sair o perde (`pensar =
false`). No altar do Eco era um «Que crime?»; aqui é **a virada do capítulo**. Neste altar, «Pôr o dado» deveria esperar a virada terminar.

**O cartão «QUATRO · O Nome»: pronto**, em `src/story/chapters.ts` (o capítulo 4 de `CHAPTERS`), que é de onde a tela (`ui/ChapterCard.tsx`) e as passagens leem.
Nada a escrever.

| número | título pt | en | es | a linha a giz (só no fecho) |
|---|---|---|---|---|
| `n4` | O Nome | The Name | El Nombre | `trocar alguem voce boato` |

- **Não há subtítulo:** o cartão é o número, o nome e, no fecho, a linha com a anotação do jogador embaixo de cada glifo. Não acrescentar nenhum.
- **Quando:** `showCard(4, 'close')`, depois de o caderno ser guardado, quando ele sai para o corredor do alto. Nunca por cima da virada nem da fala do dado.
- **Uma vez só:** o plano antigo (`docs/cap2/cena_entre_capitulos.md`) punha este fecho na passagem 4→5. Saindo na s17, a passagem 4→5 abre só «CINCO · A Ordem».

### 17.1 As histórias do Contador: quais são deste capítulo

**Uma só: a história 1, «a Casa e a lei antiga», e ela é a do julgamento que funcionava.** O sino toca depois da s11.
- **O que está decidido** (Pedro, 20/12, `planta.md`, «APROVADA»): a da estrela foi para o capítulo 5; no 4 fica «a Casa e a lei antiga».
- **A confusão vem de duas listas** no `ROTEIRO.md`. Numa, a 1ª é o julgamento. Na outra, a 1ª é a cidade no dia a dia (sem sino) e a 2ª, o julgamento. O
  protótipo junta as duas em quatro quadros: a cidade, a Casa, o julgamento, a Casa pousando. Não falta uma segunda para escrever.
- **O lugar depois do altar** (a planta o deixou para o narrador): **fica vazio, sem sino.** A virada precisa do silêncio, e a cidade já responde sozinha: ele
  volta e o Contador continua contando. As próximas (a estrela e o boato) são do capítulo 5.

**O que existe de texto, em `src/story/c4contador.ts`:**

| quadro (`ui/conto/historia1.ts`) | glifos | lê-se |
|---|---|---|
| 1, a cidade | `contaveis fazer pequeno casa mem` | os Contáveis faziam casas pequenas |
| 2, a Casa | `contaveis fazer n1 grande casa mem` | os Contáveis fizeram uma casa grande |
| 3, o julgamento | `casa julgar alguem mem` | a Casa julgava alguém |
| 4, a Casa pousa | `casa dizer verdade conf` | a Casa diz a verdade |

- **Só a 1ª mudou.** Era `viver todos contaveis mem`: começava pelo verbo (seria ordem) e VIVER só se lê no cap. 6 (é o que faz «VOCÊ VIVER ?», do Poço, pagar lá). A
  nova faz par com a 2ª: a mesma frase, PEQUENO e depois UM GRANDE, e o desenho mostra as duas. O protótipo já lê do módulo.
- **MEMÓRIA é a única desconhecida:** é a 1ª vez que a marca aparece no jogo. Fecha três frases seguidas, com o passado desenhado, e a 4ª termina em CONFIRMADO: o
  contraste a ensina. O léxico diz capítulo 3; o achado é aqui. **Pendência:** a história é opcional e o Contador usa a marca no cap. 6 (`eu escrivao mem`); ela
  precisa de um 2º achado, no caminho, antes disso.
- **Falta a leitura às cegas** (a regra do Pedro, 16/12) antes de a história entrar no jogo.
- **No caderno** («Conversas», `conversas.ts`): o lugar é `Os Que Ficaram`; o nome, `HISTORIA1_TITULO`: **O Que Ele Contou** · What He Recounted · Lo Que Contó
  (contar números e contar histórias).

**A cena da conta (C4.5) e o sino:** os números da cabeça (`CONTA_QUASE` `n5 n5`, `CONTA_CAIU` `n5 n4`, `CONTA_FECHA` `n1 n0 n0`; os ecos da sala são 35) e os pensamentos
(`CONTADOR_PENSA`), uma vez cada:

| quando | pt | en | es |
|---|---|---|---|
| ele toca o próprio peito e fica contente | Esqueceu de contar a si mesmo. | He forgot to count himself. | Se olvidó de contarse. |
| a 1ª vez que o sino toca, de longe | O sino não tinha badalo. | That bell had no clapper. | La campana no tenía badajo. |
| de volta à praça, os ecos reunidos | Estão todos aqui. | They're all here. | Están todos aquí. |

- As duas últimas são novas, nos dois momentos em que o Pedro pediu um pensamento (16/12). Os exemplos dele eram «Um sino? Aqui embaixo?» e «Parece que está
  acontecendo alguma coisa.». Troquei porque ele já ouviu sinos no cap. 3 (Domingo) e já viu este, mudo, na praça: constata o que não bate. Os dele são a reserva.
- **A conta do capítulo:** 11 até aqui. Com o sino e a volta à praça, **13**, e os dois só existem para quem os vê. **Se for para ficar em 12**, sai «Estão todos
  aqui.» (os ecos reunidos já dizem).

## 18. O Museu dos Nomes de volta (na Biblioteca): a lei, as duas contas, a p22 e a gema 2 · 22/12

**Os glifos: nenhum mudou.**
- **A lei** (`nome igual coisa conf`): a mesma forma de «PENA IGUAL CRIME»; termina na marca. É o que o Museu ensina, e o pedestal vazio a desmente (B10).
- **As duas contas** (`n1 nome` · `n0 coisa` · `n1 n1 igual`; `n1 n1 nome` · `n0 coisa` · `n1 igual`): o número antes, então quantidade (LINGUA.md); sete em base 6. São
  inventários, três rótulos cada, e ficam **sem CONFIRMADO**: a 1ª deixa de ser verdade assim que o jogador mexe no Museu, e a 2ª ainda não é.
- **As palavras, até o jogador ter a Troca:** todas se leem. IGUAL e UM são do cap. 1; ZERO e os números de dois algarismos, do cap. 3. NOME e COISA se aprendem ali: a
  lei em cima dos pedestais no meio, e a 1ª conta, que só fecha de um jeito (um pende para a lápide, sete no meio).

**A p22** (só com `?cap4=1`, entre a p21 e a p23): o texto de `HISTORIA.md` F2. Uma palavra mudou no inglês: «weighs things **against** their names» (com «with», lia-se «as
coisas junto com os nomes»). Medida: 8 / 9 / 8. Força 1. **Nenhum pensamento ao pegar a folha:** ela fecha sozinha em «A chave está comigo.».

**Os rótulos** («Pegar a folha», «Tentar abrir») são os de sempre. **A gema `museu`:** o campo `where` é nota de autor, não aparece na tela; está certo. **Os créditos:** «Vehicle»
faltava na lista do celular; entrou.

**Pendências (não são de texto):**
1. **NOME é exigido no caminho e só tem achado num lugar opcional.** A s11 pede NOME (na verga e na pergunta a giz), e o único canal forte da palavra é este Museu. Quem
   não volta à Biblioteca só a viu nos autos da Lacuna. Recomendo uma pergunta do dado entre a s10 e a s11 (**q28**, `nome`; certa **nome** · name · nombre; erradas
   **palavra, quem, coisa** · word, who, thing · palabra, quién, cosa). Seria a 4ª do capítulo (a planta prevê 3).
2. **O eco atrás do pedestal vazio** estende a mão para o prato e a recolhe: lê-se como quem pegou a chave, ao lado da folha em que **ela** diz que a pegou. Ligaria a figura
   dela a um eco antes da hora. Recomendo que ele só leia a lápide, de cabeça baixa, com as mãos paradas (a planta pede um eco que lê).
