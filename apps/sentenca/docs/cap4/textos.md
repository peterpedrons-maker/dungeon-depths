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
