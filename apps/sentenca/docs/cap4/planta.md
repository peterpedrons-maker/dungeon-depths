# Capítulo 4 · Troca · a planta (PROPOSTA do `cenografo` para o Pedro aprovar)

> **Ainda não aprovada.** Nada do jogo mudou: nenhuma sala, nenhum `planta_cap4.json`, nenhum mapa, nada em `src/`. A planta é desenhada e
> conferida por `tools/planta/planta_cap4.py`, que lê as plantas dos capítulos 1 a 3 como estão (sem regravar nada):
> - `python3 tools/planta/planta_cap4.py --checar`: as conferências, a prova da face 6 e a conta dos 21;
> - `python3 tools/planta/planta_cap4.py docs/cap4/planta_cap4.png`: o desenho sem as faces;
> - `python3 tools/planta/planta_cap4.py docs/cap4/planta_cap4_faces.png faces`: com as faces e o **mapa do caderno** deitado como no jogo.
>
> (Precisa do Pillow. Nesta máquina: `PYTHONPATH=…/scratchpad/pylib python3.13`.)
>
> **As imagens:** `docs/cap4/planta_cap4.png` e `docs/cap4/planta_cap4_faces.png`. Três quadros lado a lado: o mundo visto de cima (os
> capítulos 1 a 3 em pardo, o 4 por baixo, os 21 furos e os dois cruzamentos), **as ruínas altas** (a 1ª metade) e **a cidade e o fundo** (a
> 2ª). Embaixo, o trajeto em corte e um corte norte-sul com os dois cruzamentos e os seis poços. A versão com as faces traz o mapa do caderno.
>
> **Os nomes das salas são provisórios e abstratos** (só o lugar e o clima, nunca o que fazer). Os de verdade são do `narrador`.

## 1. A ideia em uma frase

**A nave, as seis luzes e o cânion.** O templo antigo dos Contáveis ficou embaixo de tudo, engolido pela caverna, 18 m abaixo do ponto mais
fundo do capítulo 3.
- **A 1ª metade anda para o norte pela nave do templo** (-62 a -72 m), por baixo da metade oeste do mundo: as quatro salas de ensinar, uma
  atrás da outra, sem céu nenhum (só o fogo do jogador e o verde-cobre). No fim da nave ouve-se a água antes de vê-la.
- **O noroeste é o único canto do mundo sem nada em cima.** Ali descem do céu seis poços compridos, a 10,5 m um do outro: a face 6. A água cai
  num **abismo** (s5, o 1º furo), o caminho dá a volta por cima das casas até a **pedra mais velha** (s9) e, do balcão dela, o jogador vê a
  **cidade** 20 m abaixo (s10): a praça com a mesa de lance vazia na luz de um furo, e um cânion de fachadas com o canal, que corre 55 m para
  o sul até o elevador, **bem embaixo da Biblioteca**.
- **A 2ª metade passa por baixo da 1ª** (-92 a -100 m), em volta das três luzes que faltam, cada uma mais funda e menor que a anterior. O
  altar devolve o jogador à cidade, que é o centro dos capítulos 4, 5 e 6.

O capítulo 2 passava a 2ª metade por cima da 1ª; o 3, por baixo, ao longo de uma fenda. Este corre o mundo inteiro de sul a norte e enrola
a 2ª metade em volta de um ponto: as seis luzes.

## 2. Os dois cruzamentos da divisa (e só eles)

O mundo tem duas metades (capítulos 1 a 3; 4 a 7) e o jogo monta uma por vez. Só dois caminhos as ligam, e os dois são **verticais**
(`DESIGN.md` §234: a cabine da viagem é do motor; a planta dá o poço).

| cruzamento | onde, no plano | de onde a onde | o poço |
|---|---|---|---|
| **P · a descida 3→4** | no fim do corredor que sai de «Todos Contra Mim» para o oeste: x 45,5 a 49; y 110,25 a 113,75 | de -44 (o capítulo 3) a -62 (a s1): **18 m** | 3,5 × 3,5 m; abaixo de -46 não há nada dos capítulos 1 a 3 |
| **E · o elevador da cidade à Biblioteca** | x 34,75 a 38,25; y 33,75 a 37,25 (a noroeste da Biblioteca, colado nela) | de -92 (o fim da rua do canal, s10) a -1,5 (o chão da Biblioteca): **90,5 m** | 3,5 × 3,5 m, numa coluna de rocha **livre de tudo, de cima a baixo, com 6,8 m de lado** (a ferramenta mede) |

- **O elevador cabe de verdade.** Embaixo da Biblioteca ficam A Lei Pequena (cap. 1) e Sem Resposta e Domingo (cap. 3): não há coluna livre
  dentro dela. A única ao lado é a de (36,5; 35,5), entre os Nichos, a Escadaria e a Ala do Papel. No alto, um patamar e um corredor de
  5,75 m levam a uma **porta nova na parede oeste do Átrio**, embaixo da passarela: o espelho da porta do elevador do capítulo 2, que fica na
  parede leste. A Biblioteca passa a ter um elevador de cada lado, um para cada metade do mundo. **[PEDRO 2]**
- **Nenhum outro caminho, vista ou som cruza a divisa.** A ferramenta confere que nenhuma sala nem corredor do capítulo 4 sobe acima de
  -50 m (fora os dois poços). Os seis poços dos furos sobem até o céu, mas são rocha fechada: de dentro deles não se vê nada dos capítulos
  1 a 3, e nenhum passa por sala ou corredor.
- **A cidade é o centro da metade de baixo** (D4): o elevador num canto dela, a volta do altar na rua do canal, o portão do capítulo 5 no
  cais de baixo. O portão do capítulo 6 fica reservado num terraço alto da praça (a planta do capítulo 6 diz onde).

## 3. O trajeto

| trecho | por onde | altura |
|---|---|---|
| cap. 3, s17 → **P Mais Fundo** | 9 m de corredor para o oeste e a cabine | -44 → -62 |
| P → **1** → **2** → **3** → **4** | a nave: quatro salas para o norte e o oeste, 90 m, descendo 1 m por sala | -62 → -66 |
| 4 → **5 Onde a Água Cai** | 12 m de corredor (a água se ouve daqui); a ponte sobre o abismo, uma coluna tombada | -66 (o rio a -90) |
| 5 → **6** → **7** → **8** | para o leste e o norte, por cima das casas da cidade | -66 → -70 |
| 8 → **9 A Pedra Mais Velha** | entra-se pelo leste: o arco sozinho, a pedra e o braseiro a 14 m | -70 → -72 |
| 9 → **10 Os Que Ficaram** | o balcão no alto da parede norte da praça; desce-se pelos terraços das fachadas | -72 → -92 |
| 10 → **11** → **12 Sem Nome** | pela parede leste da praça; o Arquivo ao norte | -92 → -94 |
| 12 → **13** → **14 Verde** | para o oeste, por baixo da s9 | -94 → -97 |
| 14 → **15** → **16** | para o sul, por baixo do abismo (o rio corre em cima) | -97 → -100 |
| 16 → **17 Quatro Linhas** | o altar no alto de uma escada | -100 → -92 |
| 17 → a cidade | a porta do altar abre na rua do canal, a 20 m do elevador | -92 |
| a cidade → o capítulo 5 | o cais de baixo, onde a água cai para o escuro | -98 |

Os corredores têm de 3,5 a 6,5 m, menos quatro: o 4→5 (12 m, de propósito), o 14→15 (14,1 m), o 15→16 (12,1 m) e a volta do altar (10 m).

## 4. As salas

O **tipo de puzzle** é uma linha de proposta; o projeto é do `enigmista`, sala por sala. Tamanhos em metros (leste-oeste × norte-sul).

| sala | nome provisório | altura · tamanho | tipo (proposta) | o lugar |
|---|---|---|---|---|
| P | Mais Fundo | -44 → -62 · 3,5 × 3,5 | **passagem** (a viagem 3→4) | o poço da cabine; o cartão «QUATRO · O Nome» na descida |
| 1 | Pedra Solta | -62 · 16 × 18 | **dado, descoberta 1**: duas coisas trocam de lugar | a chegada: rocha bruta e o primeiro pedaço do templo (um tablado partido) |
| 2 | A Obra Parada | -63 · 16 × 22 | **dado, descoberta 2**: a suposição a largar (o estado troca junto) | o eco que assenta pedras num muro que nunca sobe |
| 3 | Colunas Deitadas | -64 · 16 × 22 | **só língua**: trocar duas palavras de uma frase talhada | colunas tombadas, uma escadaria que acaba na pedra |
| 4 | A Nave | -66 · 16 × 24, pé-direito 10 | **Troca + Peso + Eco**: já difícil | a colunata inteira, a mais alta da 1ª metade |
| 5 | Onde a Água Cai | -66 (o rio a -90, o teto a -50) · 13,5 × 30 | **respiro 1**, sem puzzle | o abismo, a cachoeira por cima de uma parede quebrada, a ponte, **o 1º furo** |
| 6 | Por Cima das Casas | -67 · 16 × 16 | **os ecos como peça**: a frase muda de dono | uma laje partida no chão mostra a praça 25 m abaixo |
| 7 | O Pátio Partido | -68 · 16 × 18 | **máquina**: as estelas que trocam de marca | um pátio do templo com metade desabada |
| 8 | Entulho | -70 · 16 × 16 | **porta-puzzle**: Troca + Fogo | a abóbada caída; atrás do entulho, o nicho do mural |
| 9 | A Pedra Mais Velha | -72 · 23,5 × 16, pé-direito 12 | **a pedra de origem**: VOCÊ no lugar de ALGUÉM | o arco sozinho, a pedra, o braseiro; **o 2º furo** |
| 10 | Os Que Ficaram | a praça a -92 (o teto a -70) · 19 × 32; a rua do canal 10 × 34; o cais 10 × 10, a -98 | **respiro 2**, sem trava | a cidade dos ecos; **o 3º furo** sobre a mesa de lance; o elevador |
| 11 | Portas Iguais | -93 · 14 × 18 | **conversa com os ecos (giz) + Troca** | casas vazias da borda da cidade |
| 12 | Sem Nome | -94 · 18 × 18, pé-direito 18 | **só língua** (as tábuas) | o Arquivo na rocha; **sem furo, sem eco** |
| 13 | Debaixo do Templo | -96 · 24 × 11 | **máquina**: Troca + Peso | as fundações; **o 4º furo** na ponta oeste |
| 14 | Verde | -97 · 7 × 15 | **respiro 3**, sem puzzle | a gruta dos cristais; **o 5º furo** |
| 15 | Embaixo do Rio | -98 · 7,4 × 16, baixa | **os ecos como peça**: dois ecos trocados | a galeria por baixo do abismo: a água pinga do teto |
| 16 | Céu Pequeno | -100 · 9 × 28 | **máquina**: todas as faces | a última galeria; **o 6º furo**, o menor |
| 17 | Quatro Linhas | -100 → -92 · 16,6 × 22 | **porta-puzzle**, a mais difícil | o altar do Deslizar no alto da escada |

**A curva:** duas salas de descoberta (1 e 2); da 3 em diante, difícil. **A variedade:** nenhum tipo se repete em salas seguidas; o dado
fica de fora da 3 e da 12.

**As salas estreitas (14, 15, 16)** são estreitas por causa do mapa, não por gosto: a coluna oeste da face fica a 1,6 m da borda do mundo, e
os poços vizinhos ficam a 10,5 m.

## 5. Os momentos de parar e olhar (os números amarelos no desenho)

1. **A ponte sobre o abismo** (s5): a cachoeira de um lado, o rio 24 m abaixo, o vapor subindo e o feixe do furo atravessando-o.
2. **A pedra vista pelo arco** (s9): da entrada, a 14 m, o arco sozinho, a pedra gasta e o braseiro.
3. **A cidade vista do balcão** (s9 → s10): a praça 20 m abaixo, a mesa de lance na luz, as janelas acesas, o cânion indo para o sul.
4. **A praça** (s10): a mesa de pedra vazia embaixo do furo, o sino mudo, o Contador no muro.
5. **O Arquivo** (s12): as paredes de nichos subindo 18 m no escuro.
6. **O altar** (s17): as quatro linhas juntas.

## 6. O que se vê de onde, os poços, os atalhos

**Uma sala que vê a outra**
- **o balcão da s9 vê a cidade inteira** (é a janela para o centro do capítulo, antes de descer até ele);
- **a s6 vê a praça por uma laje partida no chão**, 25 m abaixo: o jogador vê as janelas acesas três salas antes de chegar;
- **da praça, pelo arco do rio, vê-se o fundo do abismo** e a luz dele; e, lá no alto da parede norte, o balcão de onde se veio;
- **do elevador, ao chegar, o cânion inteiro**: 55 m de fachadas e, no fim, a praça com o fio de luz.

**Os poços que ligam andares**
- o abismo (de -90 a -50): o rio dele vira o canal da cidade;
- o salão da praça (de -92 a -70), com o balcão a -72;
- os dois cruzamentos (seção 2) e os seis poços dos furos.

**Os atalhos**
- **o elevador** (a divisa): por ele se volta ao Museu dos Nomes, antes do Arquivo;
- **a volta do altar**: a porta da s17 abre na rua do canal (10 m de corredor);
- **a escada das fachadas** (dentro da s10): do balcão à praça; depois de descida, sobe-se por ela (a 1ª metade fica a uma escada da cidade);
- **a cabine da descida 3→4**, nos dois sentidos.

**O caminho da água** (Pedro, 16/12): a fenda alta e a cachoeira (s5) → o rio no fundo do abismo → o arco → o canal da praça e da rua
(s10) → a queda no cais de baixo → o escuro, rumo ao capítulo 5. A s15 passa por baixo do rio.

## 7. O orçamento inteiro, sala por sala

**CUMPRIDO e publicado em 23/12** (a prova: `node tools/verify_orcamento.mjs`; `DESIGN.md` §280).

Fonte: `docs/CAPITULOS_4-7.md` §1 e §5 e `docs/ROTEIRO_CENAS_4-7.md` §0 e §1. **Dono** = quem faz quando a sala for feita.

| sala | o que cai nela | dono |
|---|---|---|
| P | o cartão «QUATRO · O Nome» durante a descida; a viagem (a névoa, a parada no meio) | motor, sonoplasta |
| 1 → 2 (corredor) | **pergunta q19**, MENTIRA | narrador (texto), motor |
| 2 | **eco**: a obra parada (C4.1); pensamento «Ainda está construindo.» | cenógrafo, narrador |
| 3 → 4 (corredor) | **pergunta q20**, EM VEZ DE (a face) | narrador, motor |
| 5 | **respiro 1**; **furo 1** (E); **folha p35** (caminho); o achado opcional de MEDO (o narrador decide se entra; se entrar, é aqui, na ponte) | cenógrafo, narrador |
| 6 | **ecos como peça**; **achado de ESCOLHER / ESCOLHA** | enigmista |
| 6 → 7 (corredor) | **pergunta q21**, ESCOLHER | narrador, motor |
| 7 | **gema 4** (língua): a frase talhada que, trocada, diz uma verdade da sala e abre um nicho | enigmista |
| 8 | **segredo**: o mural da estrela que caiu (D3) e a **folha p39** | cenógrafo (o mural, no traço do Contador), narrador |
| 9 | **momento de história**: a pedra de origem, `alguem acender casa perg`; pensamento «Quase a minha linha.»; **furo 2** (C); **segredo**: a lei perdida `julgar igual lancar conf` (o achado de LANÇAR) e a **folha p36**. Sem gema, sem eco | enigmista (a troca), narrador, cenógrafo |
| 10 | **respiro 2, o centro**; **furo 3** (F) sobre a mesa de lance; **ecos**: ~35, de 8 a 12 perto, a conversa pelo giz; **o Contador** conta os moradores (C4.5); **o sino mudo e a placa de pressão na parede**; **achado de ELE** (a mesa da família); o lema `dizer igual fazer` no muro, como eco (o achado de FAZER é do cap. 2); **gema 3** (eco e giz: o eco leva a um canto escondido); **folhas p37** (o beco atrás do muro do lema) e **p38** (dentro de uma casa); 4 pensamentos; **o elevador**; o portão do cap. 5 | cenógrafo, narrador, enigmista (a gema 3), sonoplasta (o sino) |
| 10 (1ª volta) | **a história 1 do Contador**: o sino toca depois da s11 (um momento calmo, a uma sala da praça) | narrador (legendas), cenógrafo (os quadros; o protótipo `?vitrine=conto`), motor |
| 11 | ecos como peça (a conversa pelo giz) | enigmista |
| 12 | **a cena do capítulo**: o Escrivão apaga a marca com a manga, senta, encara, pede o dado (C4.6); **força 3, o teto**; a chave no cinto; CONDENADO avistado nas tábuas; pensamento «Apaga só a marca.»; o dado calado até a sala seguinte. Sem furo, sem eco, sem risco de cinco | narrador, cenógrafo (a câmera e a chave), enigmista (a cena fica fora do puzzle) |
| 13 | **furo 4** (B), na ponta oeste, longe do puzzle | enigmista |
| 14 | **respiro 3**; **furo 5** (A); **folha p40** (caminho); **gema 1, a constelação C10**, num segredo da sala (os cristais como estrelas, uma «que vaga») | enigmista (C10), narrador |
| 15 | ecos como peça (dois ecos trocados de lugar trocam de frase) | enigmista |
| 16 | **furo 6** (D), o último e o menor; pensamento «O céu, cada vez menor.» | enigmista, narrador |
| 17 | **o altar do Deslizar**: a linha 4, `trocar alguem voce boato`; a virada («Nenhuma linha minha tem a marca.» · «Só dizem.»); a face 5; no caderno, «Agora são cinco.» | narrador, motor |
| 17 → 10 (a volta) | **a história 2 do Contador**: o sino toca depois do altar; entrando na praça pela rua do canal, a cena já começa («a chegada depois do sino») | narrador, cenógrafo, motor |
| a Biblioteca (pelo elevador) | **gema 2, o segredo de volta**: o Museu dos Nomes com a Troca; **a folha p22** (a da chave), no Museu, com o Peso, achável **antes** do Arquivo (o elevador fica na s10, a s12 vem depois); **um eco a mais** na Biblioteca | enigmista, narrador, cenógrafo |
| o mapa do caderno | ao fim do capítulo, as seis faces, os 21 pontos; ninguém diz nada | motor |

**A conta**

| o quê | pedido | na planta |
|---|---|---|
| salas | 17 | 17 (mais a passagem P) |
| respiros | 3 | s5, s10, s14 |
| gemas | 4 | C10 (s14), o Museu (volta), a cidade (s10), a frase trocada (s7) |
| furos | 6 | s5, s9, s10, s13, s14, s16 (seção 8) |
| folhas | 6, duas no caminho | p35 (s5) e p40 (s14) no caminho; p36 (s9), p37 e p38 (s10), p39 (s8) em segredos |
| Escrivão | 1 aparição, força 3 | s12 |
| perguntas do dado | 3 | q19, q20, q21 |
| achados de palavra | LANÇAR, ESCOLHER, ELE; CONDENADO avistado | s9, s6, s10; s12 |
| segredos de volta | o Museu (gema 2) e a p22 | pelo elevador |
| ecos | espalhados | s2, s6, s11, s15, a cidade, a Biblioteca; nenhum na s9 nem na s12 |
| o Contador | 1 cena e 2 histórias | s10 |
| momentos de história | pelo menos 3 | s5, s9, s10, s12, s17 |
| pensamentos | até 9 | s2, s9, s10 (4), s12, s16, s17: o narrador fecha a conta |

**Onde os documentos não fecham entre si, e o que segui**
1. **O furo «sobre a pedra de origem»** (sugestão da história) contra «nenhum furo ilumina puzzle». Segui a regra do mapa: a s9 tem o furo,
   mas a mancha de luz cai no chão do caminho, entre a entrada e o arco; a pedra fica 5 m adiante, acesa pelo braseiro. **[PEDRO 4]**
2. **As histórias do Contador** têm duas listas no `ROTEIRO.md`. Segui a que marca o capítulo («a cidade como livro»): 1, a Casa e a lei
   antiga, no meio; 2, a noite da estrela, no fim. É a que bate com o protótipo e com «as histórias 1 e 2 no capítulo 4». **[PEDRO 5]**
3. **O achado de FAZER** saiu do capítulo 4 (19/12): o lema na praça e a p37 ficam como eco, sem dono de ensino.
4. **A p22 «pela escada da s10 do cap. 3»**: com as duas metades, quem já está no capítulo 4 volta ao Museu pelo elevador da cidade, que
   fica antes do Arquivo. O efeito pedido (a folha antes da chave no cinto) continua valendo.
5. **«Os portões dos caps. 5 e 6 nos terraços altos»**: o do 5 ficou no cais de baixo, porque a água desce para o capítulo 5; o do 6 continua
   num terraço alto.
6. **O centro da face 6** saiu de (15,5; -30), a reserva da planta do capítulo 3, para (15,5; -28): fica à mesma distância dos dois furos
   mais perto da face 4 (28,0 m em vez de 27,4) e dá 2 m a mais às salas do norte.

## 8. A face 6: a prova (duas fileiras de três)

| lugar | sala | furo | aba |
|---|---|---|---|
| norte, oeste | s14 Verde | (5; -38,5) | a cidade e o fundo |
| norte, meio | s13 Debaixo do Templo | (15,5; -38,5) | a cidade e o fundo |
| norte, leste | s9 A Pedra Mais Velha | (26; -38,5) | as ruínas altas |
| sul, oeste | s16 Céu Pequeno | (5; -17,5) | a cidade e o fundo |
| sul, meio | s5 Onde a Água Cai | (15,5; -17,5) | as ruínas altas |
| sul, leste | s10 Os Que Ficaram (a praça) | (26; -17,5) | a cidade e o fundo |

**As medidas:**
- o passo, de um furo ao vizinho da fileira: 10,500 · 10,500 · 10,500 · 10,500 m;
- de uma fileira à outra: 21,000 · 21,000 · 21,000 m (= 2 × o passo, como numa face de dado: a grade de 3 × 3 sem a coluna do meio);
- os quatro cantos: 90,000°; os três de cada fileira em linha: 180,000°; as diagonais: 29,698 e 29,698 m.
A tolerância da ferramenta é 5 cm e 0,1°; o desenho é exato.

**Não se mistura com as outras faces:** nenhum furo das faces 1 a 5 fica dentro da figura (nem a 3 m dela); o mais perto é um canto da face
4, a **28,0 m**, 1,34 vez o tamanho da face 6 (21 m). No caderno, deitado, o 6 fica no canto de cima à direita (o noroeste do mundo), ao lado
do 4.

**Por que ali e desse tamanho:** a ferramenta varreu o mapa inteiro. Só o bolsão do noroeste tem seis colunas livres até o céu; 21 m é a
maior face que cabe sem crescer o mapa (a escala do caderno continua 1,231 px/m). O outro canto livre, no sudoeste, só aceita uma face de
16 m ou menos.

**Cada vez mais fundo** (a despedida do céu, decisão do Pedro de 16/12). Na ordem do caminho:

| furo | sala | o teto de onde o poço sai | o poço até o céu |
|---|---|---|---|
| 1º | s5 | -50 | 66 m |
| 2º | s9 | -60 | 76 m |
| 3º | s10, a praça | -70 | 86 m |
| 4º | s13 | -88 | 104 m |
| 5º | s14 | -89 | 105 m |
| 6º | s16 | -91 | 107 m |

Os do capítulo 3 têm de 32 a 52 m: aqui o mais curto é maior que o mais comprido de lá, e o último tem o dobro. A superfície foi tomada a
+16 m (o chão de fora em volta do Poço); é uma estimativa.

**Nenhum furo ilumina puzzle:** os da s5, da s10 e da s14 ficam em respiros; o da s9, no caminho, antes do arco; o da s13, a 1,6 m da parede
oeste de uma sala de 24 m; o da s16, a 1,6 m da parede oeste de uma galeria de 28 m. Quem projetar a 13 e a 16 deixa o puzzle longe dele.
**Nenhum no Arquivo.**

**O poço de cada furo sobe livre:** a ferramenta confere, em 3D, que nenhum passa por sala ou corredor de capítulo nenhum (as salas da
1ª metade desviam dos três poços da 2ª, que passam ao lado delas).

## 9. A conta dos 21

| face | onde | furos |
|---|---|---|
| 1 | cap. 1 (o Poço) | 1 |
| 2 | cap. 1 (a Lousa e o Fio) | 2 |
| 3 | cap. 1 (a Cisterna, a Biblioteca e os Banhos) | 3 |
| 4 | cap. 2 (s4, s7, s11, s14) | 4 |
| 5 | cap. 3 (s5, s6, s14, s15, s16) | 5 |
| 6 | **cap. 4 (s5, s9, s10, s13, s14, s16)** | **6** |
| **total** | | **21** |

Os capítulos 5, 6 e 7 ficam sem furo. A luz do 7 é a do furo do UM, pelo ralo do Poço (já feito): não é um 22º.

## 10. O mapa do caderno

- **A escala não muda** (1,231 px/m): tudo cabe na caixa de hoje (x de 3,4 a 102,5; y de -46 a 145,5).
- **Duas abas novas, as da metade de baixo:** as ruínas altas (de -50 a -84) e a cidade e o fundo (abaixo de -84). Nada dos capítulos 1 a 3
  muda de aba. Os rótulos, nos três idiomas, e o desenho das duas metades são do motor (§234, peça 7).
- **Nas abas de cima** os seis poços aparecem como anéis: a face 6 inteira fica junto das outras cinco. Nas ruínas altas: dois cheios (s5 e
  s9) e quatro anéis; na aba de baixo: quatro cheios (s10, s13, s14, s16).

## 11. As conferências (todas passam)

`--checar` confere, em 3D: as salas do capítulo 4 contra as dos capítulos 1 a 3 e entre si; os corredores que atravessam sala ou corredor;
os curtos (menos de 3,2 m), os longos (mais de 20 m), os que voltam para trás e os que não são planos; no mapa, salas da mesma aba que
encostam e corredores por cima de sala; cada furo a 1,5 m ou mais das paredes e com o poço livre até o céu; nenhum furo antigo tampado; os
dois cruzamentos (a coluna do elevador livre com folga; nada mais acima de -50); a face 6, a ordem dos furos, a conta dos 21 e a escala.
A planta do capítulo 3 continua sem problema, e nenhum arquivo do jogo foi gravado.

## 12. O que não foi feito ou não foi testado

- **Nada foi montado no jogo.** As salas são caixas estimadas pelo tipo de puzzle; quando o `enigmista` projetar cada uma, a caixa de
  verdade volta para a ferramenta e a face é conferida de novo.
- **A cidade é grande** (a praça de 19 × 32 m com 22 m de altura e a rua de 34 m): o desempenho não foi medido. Antes da sala, a
  sala de estilo `?vitrine=cidade`, como o Pedro já pediu.
- **A porta nova do Átrio** não foi desenhada nem conferida dentro da Biblioteca (só no plano: o corredor passa 30 cm acima do teto da Lei
  Pequena).
- **A moeda de céu a 107 m** pode não se ler de baixo: é preciso ver no jogo.
- **O desenho da cabine e dos dois poços, o som e a cena 3→4** não foram feitos (dependiam desta planta).
- **O portão do capítulo 6** e a planta do capítulo 5 não existem: a saída 4→5 é só o ponto de partida.

## Para o Pedro

Só o que muda a história, um puzzle aprovado ou o rumo. O resto está decidido e registrado acima.

1. **A forma do capítulo:** a nave para o norte, as seis luzes no noroeste e a cidade em cânion até embaixo da Biblioteca. Aprova?
2. **O elevador chega ao lado da Biblioteca, por uma porta nova na parede oeste do Átrio.** É a única mudança numa sala pronta. A alternativa
   é não haver: não existe coluna livre dentro da Biblioteca.
3. **A cidade tem 76 m de ponta a ponta** (a praça ao norte, o elevador ao sul). É o preço de ter as duas coisas que você pediu: a mesa de
   lance embaixo de um furo e o elevador na vertical da Biblioteca, que ficam a 55 m uma da outra no mapa. A alternativa é uma cidade
   compacta embaixo da Biblioteca, **sem furo na praça**, e os seis furos todos na 2ª metade.
4. **O furo da pedra de origem não cai em cima da pedra.** Fica na mesma sala, no caminho, antes do arco, para não iluminar o puzzle. Se você
   prefere a luz em cima da pedra, é uma exceção à regra, como foi a da «Sozinha» no capítulo 3.
5. **As histórias do Contador neste capítulo:** 1, a Casa e a lei antiga (o sino toca depois da s11); 2, a noite da estrela (toca depois do
   altar, e a volta à cidade já é a cena). A outra lista do roteiro punha a estrela no capítulo 5; e o prólogo já mostra a estrela e o
   boato. Qual vale?
6. **Os nomes das salas** são provisórios; os de verdade ficam para o narrador, como no capítulo 3.

## APROVADA pelo Pedro (20/12)

- **A forma geral:** aprovada (o templo em ruínas para o norte, as seis luzes da face 6 no canto noroeste, a cidade em cânion até embaixo
  da Biblioteca).
- **A cidade:** fica a grande, com a praça embaixo do furo (76 m de ponta a ponta).
- **A Biblioteca:** pode ganhar a porta nova na parede oeste do Átrio para o elevador (a única mudança numa sala pronta).
- **As histórias do Contador:** a da ESTRELA vai para o capítulo 5 (longe do prólogo, que já a mostra). No capítulo 4 fica a 1ª, «a Casa e a
  lei antiga» (o julgamento que funcionava), depois da s11; o lugar que a planta deu à estrela (depois do altar) fica para o narrador
  decidir ao escrever as cenas (a cidade no dia a dia na 1ª chegada, sem sino, já está no roteiro).
- **A pedra de origem:** o furo fica na sala, antes do arco, e não em cima da pedra (como propôs o cenógrafo: não ilumina o puzzle).
- **Os nomes:** provisórios; os de verdade são do narrador.
