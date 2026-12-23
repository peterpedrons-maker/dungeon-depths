p='/home/user/dungeon-depths/apps/sentenca/docs/cap4/historias_contador.md'
s=open(p).read()
def corta(a,b,novo):
    global s
    i=s.index(a); j=s.index(b,i+1); s=s[:i]+novo+s[j:]
def troca(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)

troca('72 s em 13 planos, mais 6 s de parede','73 s em 14 planos, mais 6 s de parede')
troca('75 s em 15 planos, mais 5 s de parede','75 s em 16 planos, mais 5 s de parede')
troca('> Substitui os quatro quadros parados de `src/ui/conto/historia1.ts` (o protótipo `?vitrine=conto`).','> **2ª versão (23/12), depois da leitura às cegas de alguém de fora** (seção 6): os planos mudaram de número. Vale o que está aqui.')
troca('a cabra; o dado de mão sendo jogado; a palavra\nLANÇAR;','a cabra; a palavra\nLANÇAR;')

corta('**A Casa** é a do prólogo','**A cidade** é a do prólogo','''**Cada plano é UMA ideia**, que se lê em 4 segundos num desenho a giz de 210 linhas de altura. O que não couber nisso sai.

**O dado e a Casa param do mesmo jeito.** O dado de mão rola uma vez (história 1, plano 4) e a Casa rola uma vez (história 2, planos 9 a 12): os dois **balançam numa quina,
hesitam um segundo e caem**, com o mesmo ritmo. É a rima que explica a Casa. Nas duas vezes ele para com o UM em cima e **a briga acaba**: ninguém ganha, ninguém paga, e todos
consertam juntos o que se quebrou. O UM não quer dizer nada além disto: parou.

**Para o SEIS nunca aparecer:** a câmera fica sempre do lado direito, um pouco acima (vê a frente, o lado direito e o topo).
- *Parado:* DOIS na frente, TRÊS à direita, UM em cima.
- *A Casa sai* tombando **para a direita**: o UM desce para o lado direito, o QUATRO sobe, o SEIS fica à esquerda, escondido.
- *A Casa e o dado de mão param* tombando **para a esquerda**: é o inverso, e o UM vem da direita para cima.
- O meio da rolagem fica atrás da poeira, ou é visto por dentro.

**O lugar da Casa.** Ela não substitui o morro nem se equilibra nele: **o morro é cortado** e vira a pedra dela. Sobra uma base baixa e larga, com uma **cova redonda e rasa, como uma tigela**,
no alto. A Casa fica no meio da cova, sem o buraco no canto (`casaDado3d`, sem dano). Quando rola, sobe a parede da tigela, volta e assenta no meio. **Nunca sai da cova, nunca desce para a cidade.**
A beira da cova tem a mesma barra de dentes da mesa de lance. Da rua não se vê a cova: só a Casa.

''')
corta('| **a velha** |','| **o vizinho** |','| **a velha** | coque, saia comprida, três listras. Só ela tem coque na história 1; na 2, nenhuma velha em destaque | 1 |\n')
troca('É quem aponta primeiro e quem mais ajuda. Nunca bruto','É quem aponta primeiro e quem conserta a comporta com ele. Nunca bruto')

corta('## 2. História 1 · a Casa','## 4. A narração','''## 2. História 1 · a Casa

**Em uma frase:** brigas pequenas acabavam num dado pequeno; veio uma grande, que partiu a cidade ao meio, e eles fizeram um dado do tamanho dela.

**A emoção:** sossego → susto → a cidade rachada → uma ideia de criança → todos na mesma corda → orgulho → um frio.

**As âncoras:** (A) a cidade dividida, com o dado minúsculo no meio; (B) o dado que o menino segura contra o morro, do tamanho exato dele; (C) a sombra que cobre o dado pequeno.

### A parede, abrindo · 3 s
A praça de verdade, os ecos reunidos. O Contador, no muro dele, ergue o braço e risca ao lado quatro traços e um arco: uma casinha. O giz continua sem ele; em
volta dela nasce uma rua. O desenho cresce até tomar a tela (como no prólogo). **Som:** o giz.

### Os planos

| nº | s | enquadramento | o que se vê e o que se mexe | balão / linha | som |
|---|---|---|---|---|---|
| 1 | 5,5 | **o mesmo do prólogo na praça** (`naPraca`), agora de dia; a câmera anda devagar | Manhã. Baldes numa vara, um tear à porta, o pão que sai do forno. No fim da rua, onde o prólogo mostrou a Casa, **só um morro liso**. Quem não notar não perde nada | **linha 1.1** | rua viva, passos, água |
| 2 | 4,0 | corpo inteiro, perto de uma casa pequena quase pronta | O **menino da faixa**, nos ombros do pai, põe o último tijolo em cima da porta | a linha 1.1 fica | o tijolo encaixa |
| 3 | 4,0 | corpo inteiro, na praça, a mesa de lance entre os dois | Um jarro cai e se parte. Os dois que se esbarraram **apontam um para o outro** | | o jarro |
| 4 | 5,0 | close da laje, um pouco acima dela, à direita. **Outro ângulo** que o do prólogo (lá é de frente, com o dado enorme) | O dado entra rolando pela direita, perde força, **sobe numa quina e balança** (1,2 a 2,2 s), e cai para a esquerda: UM em cima. Atrás, desfocados, os dois dedos que ainda apontavam **baixam no instante em que ele para** (2,4 s). Na beira da laje, a testa com a faixa e os olhos do menino. Nenhuma mão jogando | **linha 1.2**, depois que ele para | pedra na pedra; na quina, nada; o toque final |
| 5 | 4,0 | corpo inteiro, os dois de joelhos no chão | Os dois montam o jarro juntos: um segura, o outro encaixa o último caco. Riem, e um passa o braço no ombro do outro | a linha 1.2 fica | o caco encaixa |
| 6 | 4,5 | de dentro do escuro para a porta aberta | O **celeiro da cidade**: potes mais altos que uma pessoa, todos partidos, o grão pelo chão. No pó claro do grão, **uma fileira de pegadas** sai de perto de nós para a porta, onde a cidade está parada, olhando para elas. Nenhuma água, nenhuma lama: **foi alguém** | | a porta; nada |
| 7 | 5,5 | **de cima, a prumo sobre a praça** · **âncora A** | A praça cheia, partida em duas metades com uma faixa de chão vazio no meio. Todos de um lado apontam para os do outro, como os dois do plano 3. Na faixa vazia, a mesa e, em cima, o dado: um pontinho. A câmera desce um pouco e as metades recuam: a faixa se alarga | `ele`, do lado esquerdo (0,8 s); `ele`, do direito (1,7 s) | os dois balões; um murmúrio que cresce e para |
| 8 | 4,5 | perto da mesa de lance | Um caco de pote **do tamanho de uma porta** está deitado na mesa e sobra dos dois lados. A velha põe o dado ao lado dele: some, de tão pequeno. Ela olha um, olha o outro, e balança a cabeça | | o caco pesado na laje; o toque miúdo do dado |
| 9 | 7,0 | por cima do ombro do menino, e depois **o olho dele** · **âncora B** | Ele estica o braço, pega o dado, vira-se para o fim da rua. Fecha um olho. No fundo, o morro; na frente, os dedinhos e o dado, que se ajeita, sobe um pouco e **cobre o morro exatamente**. Um segundo e meio parado: um dado do tamanho de um morro (UM em cima, DOIS na frente, TRÊS no lado). Ele abaixa a mão, e **o contorno do dado fica lá**, pontilhado, no lugar do morro. Dos dois lados do quadro, os braços que apontavam vão baixando, e as cabeças se viram para lá | | tudo se cala quando o dado se ajeita |
| 10 | 5,5 | de lado, corpo inteiro | Um bloco de pedra enorme sobre troncos. Uma corda só, comprida, e gente das **duas metades** puxando junta, o corpo jogado para trás. A velha põe o tronco da frente. O menino, no fim da corda, puxa também e escorrega; alguém o levanta pela túnica e ele volta à corda. **Só o fundo muda:** o morro já está cortado em degraus, e é dele que o bloco vem | | a corda estala, a pedra anda, todos no mesmo passo |
| 11 | 7,0 | parado, em três tempos que se fundem | Na frente, à esquerda, quem olha, de costas, **ao lado de uma árvore**. No fundo, o contorno pontilhado. *1:* o menino e um broto da altura dele; o morro virou uma base baixa, com a cova. *2:* um rapaz, a árvore com o dobro dele; meia Casa, saindo da cova. *3:* um homem, debaixo da copa larga; a Casa inteira, enchendo o contorno. A mesma faixa nos três | **linha 1.3** | marteladas em compasso, cada vez mais longe |
| 12 | 5,5 | dentro da Casa, de baixo para cima | Escuro. Uma batida no alto, outra: a última pedra do teto sai. A luz **redonda** entra de uma vez e cai no chão, cheia de pó. Duas crianças correm para dentro dela e giram de braços abertos. Na parede, uma escada sobe até a boca | | as duas batidas; a pedra cai; as crianças |
| 13 | 5,0 | começa no caco, bem de perto, e **recua** até o quadro todo | O mesmo caco do plano 8, posto no chão por mãos das duas metades. A câmera recua, e ele diminui: é um pontinho ao pé da Casa. **O plano 8 ao contrário:** lá o dado era pequeno demais para o caco | **linha 1.4** | o caco na pedra; o vento |
| 14 | 6,0 | de cima, a rua e a praça · **âncora C** | O sol desce atrás da Casa. A **sombra** dela, quadrada, vem pela rua: cobre um telhado, outro, o canal. As crianças correm na frente dela, brincando. Ela entra na praça e sobe na mesa de lance. O dado pequeno é o último ponto claro da cidade. A sombra o cobre | | as crianças; quando a sombra cobre o dado, nenhum som |

**Total:** 73 s.

### A parede, fechando · 3 s
Do escuro, o desenho encolhe para o muro da praça. Fica riscada nele a cidade com a Casa atrás. O Contador abaixa o braço. Os ecos voltam ao que faziam, um por um.

**Para a ligação:** a praça do plano 14 e a praça de verdade são a mesma, com a mesma mesa. Se a câmera volta com a mesa no mesmo lugar da tela, o jogador entende
onde está sem ninguém dizer.

---

## 3. História 2 · a noite em claro

**Em uma frase:** a água da cidade secou, apontaram um homem, a Casa rolou com ele dentro; a cidade inteira esperou a noite toda, e o tirou de lá com uma corda.

**A emoção:** sossego → susto → ninguém o escuta → medo → solidão → espera → alívio → paz, e uma colher erguida.

**As âncoras:** (A) a Casa parada na quina; (B) a filha, a única de pé; (C) a boca redonda de luz, de baixo, cheia de cabeças, e uma corda que desce; (D) a colher que cobre a Casa.

**O incômodo, para os autores (ninguém comenta, em lugar nenhum):**

| | ele | o jogador |
|---|---|---|
| o crime | todos viram o que se quebrou | «Que crime?» |
| quem o acusa | gente que o conhece | uma parede |
| lá em cima, na boca | a cidade inteira | um vulto, que solta um dado |
| quem espera | todos | ninguém |
| a Casa | para, de manhã | não para |
| no fim | uma corda | nada |

E um incômodo dentro da própria história: ele quer explicar, e os dedos chegam antes. O desenho **nunca mostra se foi ele**, nem o que a Casa respondeu. Para
eles, basta que ela tenha pousado.

### A parede, abrindo · 2,5 s
O primeiro desenho ainda está no muro. O Contador anda um passo na parede e risca, ao lado dele, uma linha ondulada: água. Ela corre, e a tela entra nela.

### Os planos

| nº | s | enquadramento | o que se vê e o que se mexe | balão / linha | som |
|---|---|---|---|---|---|
| 1 | 4,5 | rente à água, a câmera segue o canal | Dia. A água corre entre as lajes, passa por pés, jarros, uma horta, e chega à **comporta**: uma tábua grossa entre dois pilares. O **homem da faixa** a ergue. A filha, sentada na beira, bate os pés na água | | água |
| 2 | 4,0 | **o mesmo percurso, igual** | O canal seco. A lama rachada, um peixe parado, um jarro de boca para baixo, a horta murcha. Os pés, agora parados na beira | | nenhuma água. É o silêncio que assusta |
| 3 | 4,5 | corpo inteiro, um pouco de cima | A comporta arrebentada, e o homem **dentro do canal seco**, com metade da tábua nas mãos. No alto da beira, a cidade para em fila | **linha 2.1** | passos que param |
| 4 | 4,0 | corpo inteiro, do alto da beira para ele | Ele quer explicar: **ergue a tábua para eles**, encosta-a no pilar onde ela se partiu, abre as palmas. Nunca a mão no peito. Ninguém responde | `eu` (0,8 s), até o fim | só a tábua no pilar |
| 5 | 4,0 | o contrário: de baixo, do lugar dele | A fila na beira, contra o céu. O vizinho baixa a cabeça e **aponta**. Depois outro, depois todos. O balão EU, embaixo, na nossa frente, racha e vira pó. Acaba aí: ninguém encosta nele | `ele` (0,6 s); `ele` `ele` (1,4 s); o `eu` se desfaz (2,2 s) | o balão que vira pó |
| 6 | 3,5 | de muito longe, em silhueta | Fim de tarde. A cidade inteira sobe para a Casa, que ocupa meio quadro. Ele vai na frente, solto, de mão dada com a filha. Atrás, uma escada comprida e **uma corda comprida**, nos ombros de muitos | | passos, só |
| 7 | 4,0 | close das mãos, ao pé da escada | Ele desamarra a faixa da testa e a amarra no pulso da filha, com dois nós. A mão dela segura um dedo dele. O dedo escorrega | | o pano |
| 8 | 5,5 | de lado, no alto da Casa, simples como um recorte | A boca do UM, preta. **Uma tábua deitada na beira**, metade para fora, por cima do buraco. Na ponta de fora, ele, de pé, sozinho, de braços abertos. Na de dentro, o vizinho e outros três fazem peso com as **mãos espalmadas**. Ninguém o toca. Os quatro se olham, **acenam juntos com a cabeça, uma vez** (3,3 s), e **levantam as mãos ao mesmo tempo** (3,8 s). A tábua vira, e ele vai. As palmas ficam no ar, abertas | **linha 2.2** | a tábua; ao levantar das mãos, nenhum som |
| 9 | 5,5 | da beira da cova, um pouco acima: **o enquadramento do dado na laje (1.4), em grande** · **âncora A** | A cova inteira, a Casa no meio. A escada já não está. Na beira, de um lado só, a cidade em fila, de pé, com **a mesma corda** da história 1, presa a **uma trava só**, de pedra, no pé direito da Casa. Os corpos vão para trás juntos, voltam, vão outra vez (0 a 2 s): um compasso, não uma pressa. A trava sai. A Casa se inclina para a direita, **para na quina** (3 a 4 s) e cai, dentro da cova. A poeira enche a tigela | | a corda; os pés no mesmo compasso; na quina, nada; a queda |
| 10 | 5,5 | dentro. A câmera fica presa à sala: **o quadro inteiro gira** | Ele, sentado na roda de luz, onde as crianças giraram. O quadro tomba: ele **escorrega do chão para a parede**, da parede para o teto, e o pó cai «para cima». A boca passa por ele e mostra **estrelas**; depois o **chão, com luzinhas**; depois **estrelas**. No fim, preto | | a Casa rolando, ouvida de dentro, grave |
| 11 | 5,5 | ao pé do morro, à altura de quem está sentado · **âncora B** | Noite. O povo todo sentado no chão, de costas para nós, com candeias pequenas. No alto, por cima da beira da cova, a metade de cima da Casa, escura, vira devagar atrás da poeira. **Só a filha está de pé**, com a faixa no pulso | **linha 2.3** | o mesmo som grave, de fora, longe |
| 12 | 5,5 | **o mesmo do plano 9**, um pouco mais alto que o topo da Casa | Amanhece, a poeira baixa. A Casa, de volta ao meio da cova, está na quina e **balança com o ritmo do dado de mão** (0,6 a 1,8 s). Cai para a esquerda e **assenta** (2,3 s): vê-se a **boca do UM virar para cima**. Pássaros. Na beira, todos se levantam | **linha 2.4**, depois que ela assenta | na quina, nada; o baque; os pássaros |
| 13 | 5,5 | dentro, dos olhos dele para cima · **âncora C** | A boca de luz, redonda, pequena, parada. Nada. A mão dele entra no quadro e tapa a claridade. Então uma cabeça aparece na beira. Outra. Muitas, em toda a volta, cabelos soltos, coques, uma criança que alguém segura pela túnica. Um braço acena. **Uma corda desce**, se desenrolando, até perto de nós | a linha 2.4 fica até 1,4 s; as cabeças, a partir de 1,8 s | a corda batendo na pedra |
| 14 | 4,0 | corpo inteiro, no canal, como no plano 3 | Ele e o vizinho encaixam **juntos** a tábua nova, como os dois do jarro (1.5). A água volta. A faixa está de novo na testa dele | | a água de volta |
| 15 | 6,0 | **o enquadramento do menino (1.9)**: por cima do ombro dele, a faixa com as duas pontas; depois, o olho dele · **âncora D** | Uma mesa comprida na rua. Em volta, todos comem e conversam, **virados uns para os outros**. Só ele olha para o fim da rua. Fecha um olho e **ergue a colher até ela cobrir a Casa**. Segura (1,5 s). Abaixa a colher. A Casa continua lá | | a festa; quando a colher cobre a Casa, ela fica longe |
| 16 | 3,5 | do lugar da colher, em frente, até a Casa | A câmera vai pela rua, passa por cima dos telhados e da beira da cova, e chega ao alto. A boca do UM: aberta, redonda, preta. Chega perto até o preto ser a tela | | as vozes somem |

**Total:** 75 s.

### A parede, fechando · 2,5 s
O preto encolhe e vira a boca do UM na Casa riscada no muro, ao lado do primeiro desenho. O Contador fica com a mão encostada nela um instante. Os ecos ficam parados um
pouco mais do que da primeira vez, e só depois voltam ao que faziam.

---

''')

# 4
corta('| linha | glifos (ids) |','- **A história 1 são dois pares.**','''**Os tempos** são em segundos, contados do começo de cada plano: quando a linha entra (o primeiro glifo) e quando some.

| linha | glifos (ids) | leitura pretendida (só para os autores) | planos (entra → sai) |
|---|---|---|---|
| 1.1 | `contaveis fazer pequeno casa mem` | os Contáveis faziam casas pequenas | 1 (1,2 → fim) e 2 (0 → 2,2) |
| 1.2 | `dado julgar pequeno crime mem` | o dado julgava os crimes pequenos | 4 (2,8 → fim) e 5 (0 → 2,4) |
| 1.3 | `contaveis fazer n1 grande casa mem` | os Contáveis fizeram uma casa grande | 11 (1,0 → 6,4) |
| 1.4 | `casa julgar grande crime mem` | a Casa julgava os crimes grandes | 13 (0,8 → fim) |
| 2.1 | `alguem fazer grande crime mem` | alguém fez um crime grande | 3 (0,5 → fim) |
| 2.2 | `casa julgar ele mem` | a Casa o julgou | 8 (0,3 → 3,1) |
| 2.3 | `todos esperar ele mem` | todos esperaram por ele | 11 (0,8 → 5,0) |
| 2.4 | `casa dizer verdade conf` | a Casa diz a verdade | 12 (2,8 → fim) e 13 (0 → 1,4) |

**Balões:** história 1, `ele` · `ele` (plano 7); história 2, `eu` (plano 4, e ainda no 5 até virar pó) · `ele` · `ele` · `ele` (plano 5).

''')
troca('a mão no peito, o dedo apontado.','quem fala de si, quem aponta o outro.')
troca('quem não a viu aprende no plano 6, com os dedos apontados','quem não a viu aprende no plano 7 da história 1, com os dedos apontados')
troca('as mãos que se abrem, a Casa que tomba.','as mãos que se levantam, a Casa que tomba.')

corta('## 6. A leitura às cegas','## 7. Decisões e o que falta','''## 6. A leitura às cegas

**A leitura de verdade (23/12):** alguém de fora leu a 1ª versão, só com o que se vê e se ouve. **O contexto geral passou nas duas.** Ele sentiu «orgulho e depois um frio» na 1 e
«alívio e mal-estar» na 2. Da boca com as cabeças e a corda, disse que é «o auge»: «é exatamente a minha vista: alguém deveria aparecer, e ninguém aparece». Mas houve
leituras erradas sérias, que a minha simulação não tinha visto.

**Funcionou, e não se mexe** (números de hoje): 1.7 a cidade partida; 1.9 o dado do tamanho do morro; 1.10 a corda; 1.14 a sombra; 2.2 o percurso seco; 2.7 a faixa; 2.11 a filha de
pé; 2.13 as cabeças e a corda.

| o que ele leu errado (o plano da 1ª versão) | o que mudou |
|---|---|
| 1.4: o dado pousado é um peso, ou um objeto sagrado. Daí a Casa ser «um celeiro novo» até quase o fim | o dado rola, hesita na quina e para; os dedos que apontavam baixam no mesmo instante (4) |
| 1.5: lama no grão é enchente, sem culpado; a briga fica absurda | sem lama: potes partidos e pegadas que saem (6) |
| 1.7: «pequeno para tanta gente», e não para um crime tão grande | o dado ao lado de um caco do tamanho de uma porta (8) |
| 1.10: três sóis são três dias, contra décadas no rosto dele | uma árvore que cresce com ele (11) |
| 1.8, 1.10, 1.12: a Casa substitui o morro, ou fica em cima? | o morro é cortado, vira a pedra dela, e sobra a cova (10 e 11) |
| 1.11: ninguém nota as paredes lisas | saíram |
| 2.4: cinco ações; EU com a mão no peito é confissão; abaixar a mão dele é consolo, ou prisão | dois planos, um para cada palavra: ele mostra a tábua (4), eles apontam (5). A mão no peito e a mão abaixada saíram |
| 2.7: mãos agarradas em pulsos são gente tentando **salvá-lo** | a tábua, as mãos espalmadas, o aceno, todas soltam: uma decisão (8) |
| 2.8: marretas são uma revolta contra a Casa | uma trava, a corda da história 1, um compasso (9); e o dado de mão já ensinou a quina (1.4) |
| 2.9: a luz na parede é o pôr do sol; os riscos não se decifram | o quadro gira, ele escorrega, a boca mostra estrelas, chão, estrelas (10) |
| 2.11: de baixo não se vê a face de cima | a câmera acima do topo (12) |
| 2.8, 2.10, 2.15: ela cai para o nosso lado e termina no alto; como voltou? | ela rola dentro da cova, e a cova a devolve ao meio (9, 11 e 12) |
| 2.10: a velha do pão parece a do dado | saiu |
| 2.14: não se percebe para onde ele olha | ele cobre a Casa com a colher, como o menino fez com o dado (15; ideia do leitor) |
| entre as duas: numa, com o UM em cima, alguém paga; na outra, alguém é solto | ninguém paga nada: o dado para, a briga acaba, e consertam juntos o jarro (1.5) e a comporta (2.14) |

**Continua sem resposta, de propósito:** quem quebrou os potes; se foi ele; o que a Casa respondeu.

**Esta 2ª versão ainda não foi lida por ninguém de fora.** Os planos a testar primeiro, já em desenho: 1.4 (o dado decide), 2.8 (é uma decisão) e 2.10 (a sala gira).

---

''')

# 7
troca('- os dois crimes grandes são o celeiro','- ele repete com a colher, no fim, o gesto do menino (2.15): é a única hora em que as duas histórias se tocam à vista;\n- a Casa é feita com a pedra do próprio morro e fica numa cova redonda, de onde nunca sai;\n- os dois crimes grandes são o celeiro')
i=s.index('**No caderno (Conversas):**'); s=s[:i]+'''**No caderno (Conversas):** cinco folhas por história, na ordem do filme. Cada linha é uma folha, com a gravura do plano dela, e os balões ganham a sua. Quem pula recebe as folhas do
mesmo jeito.

| folha | história 1 | história 2 |
|---|---|---|
| a | linha 1.1, plano 2 | linha 2.1, plano 3 |
| b | linha 1.2, plano 4 | os balões `eu` · `ele`, plano 5 |
| c | os balões `ele` · `ele`, plano 7 | linha 2.2, plano 8 |
| d | linha 1.3, plano 11 | linha 2.3, plano 11 |
| e | linha 1.4, plano 13 | linha 2.4, plano 12 |

**Falta:**
- uma 2ª leitura por alguém de fora, com os planos já desenhados (seção 6);
- desenhos novos: a faixa; o dia; o celeiro com as pegadas; o caco grande; a corda com o bloco; o morro cortado, a cova e a Casa em construção; a comporta e o canal seco; a tábua na boca;
  a Casa na quina; a sala que gira; a colher;
- MEMÓRIA só se ensina aqui, e as histórias são opcionais: precisa de outro achado, no caminho, antes de `eu escrivao mem` (cap. 6). Já estava pendente;
- os números de plano nos comentários de `src/story/c4contador.ts` são os da 1ª versão (as linhas não mudaram).
'''
open(p,'w').write(s)
