# Auto-mira e lousas-painel: a auditoria sala por sala (enigmista, 08/12)

> Pedido do Pedro (06/12, `ROTEIRO.md`, «Depois das salas do cap. 2»): de perto, a mira gruda no alvo à vista; as lousas viram painéis como no
> The Witness. Antes de o motor mudar, o enigmista confere sala por sala (cap. 1 duro e cap. 2, as versões do jogo hoje) que nada fica mais fácil do
> que deve nem quebra. O motor está sendo feito ao mesmo tempo atrás de `?painel=1` (`src/scene/engine/painel.ts`, `DESIGN.md` §184); esta tabela
> diz o que ele tem de respeitar e o que cada sala desliga.

## 0. O resumo

- **Nenhuma solução muda.** As duas ajudas são de EXECUÇÃO (a L2 deixa: «a mira, o fantasma, Longe demais»), desde que cumpram as regras da seção 1.
  Nenhuma lousa operável fica numa sala com relógio; o relógio das salas com tempo só ganha (a mão chega mais depressa e a pressa erra mais).
- **Auto-mira:** raio **3,2 m** (o alcance do posicionar), cone **6°** no PC e **9°** no celular, solta a 1,25 × o cone. **Ligada** em braseiros
  e soquetes à vista, soquetes de frase, casas de lousa, pratos e placas que são a ferramenta óbvia da sala. **Desligada** em tudo o que é segredo ou
  gema, no que é preciso NOTAR (o braseiro do nicho da Lousa, os frios da Ponte de Frases), nas placas das lousas de chão (o dado em cima é o
  julgamento e «o dado embaixo da pedra» é ideia), na placa do vão do Contrapeso e nas placas que ficam atrás de grade sem a regra estrita.
  As cordas, as frases e as tábuas continuam só na mira de Fogo exata de hoje (`fireAim`): **não entram na auto-mira** em sala nenhuma.
- **Painel:** sim nas lousas de fogo de parede do capítulo 1 (Lousa, Fio de Fogo, O Que a Casa Confirma, O Escuro, a Sala de Aula, os Nichos);
  **não** na lousa da Casa Escreve (é a Casa que escreve), na S1 fria, na (c) da Sala de Aula enquanto fria, e em nenhuma lousa de CHÃO (Lousa de
  Pedra, Lousa de Giz, C8, Fio Pesado, o chão do Fio, Ponte de Madeira, Fogo que Corre, Gangorras): nelas o lado de onde se lê é a ideia e uma
  câmera de frente ou de cima resolveria por quem olha. Lousas de giz de parede (as casas da Lacuna e do Móbile): painel **depois**, com a regra
  da câmera alcançável (1.6); as lisas (esfregar) e a p25, nunca.
- **Cinco correções obrigatórias no rascunho do motor** (seção 5.1), três delas de risco alto: a auto-mira tem de **filtrar pela face** (o Fogo
  grudando num prato arremessa o dado de Fogo através das cordas e tábuas: queima o que o jogador não mirou), o painel tem de **sair no escuro**
  (O Escuro: o teto em cal só se lê olhando para cima no escuro da recusa) e as **placas escondidas** (C8 debaixo da lona, p21, p25) e a placa do
  vão do Contrapeso estão ligadas por padrão e têm de levar `autoAim: false`.

## 1. As regras (valem para todas as salas)

**A auto-mira**
1. **Só no que a mira crua já alcançaria.** O ponto grudado é um ponto que o jogador acertaria mirando ali sem ajuda: o mesmo alcance (3,2 m do
   olho), o mesmo teste de corredor, porta e saída do `aimPoint`, o mesmo arco do Fogo (`arcTo`, a velocidade e a gravidade da face), e a linha do
   olho até ele livre. Assim nenhum verificador de alcance muda (seção 4): a ajuda nunca cria um alcance novo nem tira um que existia; se o ponto
   grudado não passa nos testes, vale o raio cru.
2. **Pela face.** Com o Fogo, só alvos de Fogo (braseiros, soquetes de frase, casas de lousa de fogo); com o Peso, só alvos de Peso (pratos, bacias,
   cestos, placas). Nunca o dado de Fogo grudado num prato, nem o de Peso num braseiro.
3. **A mira exata ganha.** Se a mira crua está sobre um alvo da mira de Fogo de hoje (corda, frase, tábua, cesta de parede) ou sobre outro objeto
   da sala que está mais perto do olho que o alvo, não gruda. A auto-mira nunca «pula» de uma corda, de uma isca ou de uma peça que não é alvo para
   o alvo vizinho.
4. **Nada novo na tela.** Grudada, a mira mostra só o que já mostra hoje (o contorno da mira de Fogo, o fantasma do posicionar). Não gruda a câmera
   (nada de virar o olhar sozinho): só o ponto da ação. Varrer a sala com o olhar não pode virar um detector: por isso o que é preciso NOTAR fica de
   fora (regra 5).
5. **Fora:** segredos e gemas (o soquete frio, a placa, o braseiro que sobe da constelação, as tochas, os nichos), tudo o que está escondido
   (debaixo da lona, dentro da caixa, embaixo do chão, atrás da coluna do elevador), e o que a sala quer que se NOTE sozinho. Os braseiros que só
   dão luz e os frios que não acendem também ficam fora (grudar neles diria «isto se usa»).
6. **Desligada por inteiro** durante a pergunta do dado que pede para apontar (`pointask`, «BRASEIRO ONDE?», «DADO ONDE?»: é ensino de glifo, a
   mira grudando seria a resposta), no escuro da Casa, nas cenas e com o caderno aberto.

**O painel**
7. **O toque é o posicionar de hoje** na casa tocada (o caminho lógico igual: a sala vê o dado chegar na casa como vê hoje); um toque, uma casa;
   sem arrastar acendendo várias; com outra face na mão, o toque faz o que aquela face faz ali hoje (nada).
8. **Sai sozinho** quando: a luz apaga (`dark() > 0`, a recusa ou o escuro de uma sala), a sala leva o jogador (a recusa com volta à entrada), uma
   cena começa, a lousa some ou trava. **Não entra** no escuro. O relógio da sala não para (o painel não entra no `busy`).
9. **A câmera do painel fica onde o jogador poderia estar** (dentro da sala, fora de sólidos, do lado de cá do parapeito e da grade). Se o ponto
   de enquadrar cai fora disso, a câmera fica no olho do jogador, vira para a lousa e fecha o campo de visão (zoom): a mesma linha de visada, nada
   de vista nova.
10. **Enquadra a lousa e o que é dela** (o glifo ao lado, a frase em cima): a resposta da sala ao que se escreveu tem de se ver de dentro do painel.

## 2. A tabela: capítulo 1 (o duro, o padrão do jogo)

Legenda: **AM** = auto-mira (sim: parâmetros padrão, 3,2 m, 6°/9°); **P** = painel; risco = o que acontece se a regra falhar.

| sala | alvo / lousa | AM | P | por quê | risco |
|---|---|---|---|---|---|
| 1 O Poço | o braseiro | sim | – | o 1º alvo do jogo; a respiração (§183) continua sendo a única dica | baixo |
| 2 O Vestíbulo | os três braseiros | sim | – | quaisquer dois; nada a notar | baixo |
| 3 A Lousa | lousa 1 (DOIS), lousa 2 (TRÊS) | sim (casas) | **sim** | demonstrações; o toque é o posicionar de hoje | baixo |
| | a porta-lousa (bronze) | sim, só acordada | **sim**, só acordada | o `ativo()` já segue o acordar (dim); a frase da porta e o BOATO ficam fora do quadro: aceito, porque a contagem se faz antes, andando | baixo |
| | os quatro braseiros acesos da contagem (3 no fundo + 1 no nicho sobre a entrada) | **não** | – | o do nicho é a ideia da sala (contar todos); a mira grudando nele ao varrer o olhar seria o detector da regra 4. Ficam fora os quatro (não se distingue o do nicho) | **alto** sem isso |
| | S1 (lousa fria atrás da coluna) | não | **não** | segredo (`cold`: já fica fora no rascunho) | – |
| 4 O Fio de Fogo | as três lousas do balcão | sim (casas) | **sim** | uma ignição por lousa: o toque é a ignição; o fogo corre na própria lousa, à vista no painel | baixo |
| | os 9 braseiros do chão (ACENDER DOIS) | sim | não (lousa de chão) | do balcão, só os de baixo ficam a 3,2 m; o resto é o arremesso de longe de sempre. Errar o braseiro gasta ignição: a AM só ajuda | médio (regra 3) |
| | S10 (o soquete frio do parapeito) | não | – | segredo (não é encaixe da sala: já fica fora) | – |
| 5 Os Nichos e a Cisterna | a lousa dos nichos (QUATRO) | **não** | **sim** | à vista no corredor: tocar não revela nada; mas é segredo de folha, então a mira não gruda | baixo |
| | os 4 braseiros do pátio (o reflexo, a gema; e a pergunta «BRASEIRO ONDE?») | **não** | – | gema, e são os alvos da pergunta do dado (regra 6) | **alto** sem isso |
| 6 A Casa Escreve | os 4 braseiros das colunas | sim | – | colunas a 3 m: o cone nunca alcança a vizinha; mirar uma coluna vazia (a leitura errada) não acende nada | baixo |
| | a lousa da Casa (sobre a porta, 3,95 m) | não | **não** | é a Casa que escreve (o laço); virar painel diria «escreva aqui» | **alto** (hoje o rascunho registra toda lousa de parede) |
| | tochas (C1) e o braseiro que sobe | não | – | constelação (segredo) | – |
| 7 A Chama Curta | os 4 braseiros e os dois da grade | sim | – | o tempo: provado abaixo (seção 3) que acender os dois mínimos à mão continua impossível | baixo |
| 8 O Que a Casa Confirma | a lousa da 1ª câmara | sim (casas) | **sim** | o quadro do painel inclui as duas frases de cima (o BOATO que pisca em TRÊS) | baixo |
| | as 5 frases (soquetes-prateleira) | sim | – | as prateleiras ficam a ≥ 0,35 m umas das outras; a mira exata de frase ganha (regra 3) | médio |
| | os 4 pilares (UM a QUATRO) | sim, depois de subirem | – | antes de subir, o encaixe tem r = 0 (já é assim) | baixo |
| 9 Os Banhos Secos | piscina funda (p11), estandarte (p12) | não | – | segredos; e «DADO ONDE?» (regra 6) | médio |
| 10 O Pano | os 4 braseiros | sim | – | | baixo |
| | os panos | não | – | a ideia da sala é que o pano queima; nunca alvo da AM (não são encaixe: continua assim) | **alto** se alguém os registrar |
| | tochas (C2) e o braseiro que sobe | não | – | constelação | – |
| 11 A Biblioteca | Sala de Aula (a) e (b) | sim (casas) | **sim** | puzzles opcionais à vista; o mural fica ao lado, no quadro | baixo |
| | Sala de Aula (c) | não | **não enquanto fria** | só acorda depois do IGUAL; o rascunho a deixa sempre fora (`cold`): aceito, é só conforto | baixo |
| | livros (gema), lamparinas (C-Bib), o braseiro que sobe | não | – | segredo e gema | – |
| 12 A Balança | o braseirinho do poste (o julgamento) | sim | – | sozinho no meio da rotunda | baixo |
| | as cordas (a curta e a de cima) | não | – | qual corda é a decisão: fica a mira exata de hoje | **alto** se entrarem |
| 13 A Ponte de Madeira | os 9 braseiros do fundo | sim | não | duas ignições: a AM só ajuda; a madeira não é alvo (regra 3: mirar a madeira não pula para o braseiro do lado) | médio |
| | tochas do gradil (C3), iscas, o braseiro do patamar | não | – | constelação | – |
| 14 A Ponte de Frases | os soquetes dos números e os pares GRANDE/PEQUENO | sim | – | trocar é de graça (acender outro troca); o julgamento é pisar | baixo |
| | os da Casa (o aceso e os dois frios) | **não** | – | contá-los é a ideia; os frios não acendem | médio |
| 15 A Galeria | a câmara lateral (p17) | não | – | segredo de folha | – |
| 16 A Sombra | os 5 braseiros | sim | – | a ideia é a luz projetada, não a mão; o AE alto fica mais fácil de acertar, sem mudar nada | baixo |
| 17 O Escuro | as três lousas | sim (casas) | **sim, com saída no escuro** | errar de propósito e **olhar para o teto no escuro** é a sala inteira: o painel tem de soltar a câmera assim que a luz apaga (regra 8) | **alto** sem a saída |
| | os 4 braseiros dos cantos (só luz) | não | – | não são alvo de nada | baixo |
| 18 A Lei Pequena | os 4 braseiros do mezanino | sim | – | | baixo |
| 20 O Fogo que Corre | os 9 braseiros das plataformas | sim | não | o tempo: provado abaixo que a pressa continua errando sempre e as âncoras ficam com folga | médio (provado) |
| | os postes (C5) e o braseiro que sobe | não | – | constelação | – |
| 21 O Claustro (duro) | os 6 braseiros e os 3 fogaréus | sim | – | a janela do vento (~6 s) é ancorada no cata-vento; a AM só tira o tempo de mirar | baixo |
| | os estandartes nas gaiolas | não | – | o dado não chega neles (não são encaixe) | – |
| | as tochas (C6) e o braseiro que sobe | não | – | constelação (gema) | – |
| 22 A Antecâmara Fria | o soquete frio | sim | – | é a única coisa da sala e o caminho; à vista | baixo |
| 23 A Memória (dura) | os 7 braseiros e o soquete frio do anexo C | sim | – | o soquete foi ensinado na sala 22 | baixo |
| 24 O Tribunal (duro) | os 5 braseiros e as 7 frases que se acendem (prateleiras) | sim | – | as frases acendem e apagam de graça; a mira exata de frase ganha | médio |
| | a placa do Peso (depois do altar) | sim (Peso) | – | demonstração de um passo | baixo |

## 3. A tabela: capítulo 2

| sala | alvo / lousa | AM | P | por quê | risco |
|---|---|---|---|---|---|
| 26 (s1) A Placa | as placas pC, Pa, Pb, Pc, Pd | sim, **com a linha estrita** | – | só pelo postigo: a linha do olho ao meio da placa tem de estar livre de ponta a ponta (sem a folga de 0,6 m do rascunho: Pc fica **rente** à janela, e a folga deixaria grudar através das barras e redirecionar um posicionar que passava pelo postigo). «Pc de A: longe demais (falta ~0,17 m)» continua: o meio da placa fica mais longe que a borda | **alto** com a folga |
| 27 (s2) Os Quatro Pratos | os pratos (as 4 balancinhas e as 4 grandes) | sim | – | os pratos estão longe uns dos outros; o prato debaixo dos pés não entra (a menos de 0,3 m do olho já sai; olhar para baixo é o raio cru de hoje) | baixo |
| 28 (s3) O Contrapeso | **a placa do vão** | **não** | – | pedido do Pedro: mirar no vão, de dentro do elevador parado no meio, é o puzzle. Hoje o rascunho a liga (é `makePlate`) | **alto** |
| | o cesto, o elevador, a laje B | (sem alvo) | – | não são encaixe nem placa: ficam fora. Podem entrar depois, com a regra 1 | – |
| 29 (s4) A Casa das Máquinas | cestos e tochas da C7 | não | – | gema; os cestos da C7 não estão nos encaixes da sala (continua assim) | – |
| 30 (s5) A Lousa de Pedra | as 16 placas do 4×4 | **não** | **não** | o dado na placa É o julgamento, e «o dado embaixo da pedra que ainda pende» é ideia (a casa 6 no TRÊS): a mira grudando na placa debaixo da pedra diria que pode. O painel não serve: os pontos vêm das pedras que caem, e cada quadro se lê de frente para a SUA parede | **alto** (hoje ligadas) |
| | as cordas do X (o elo e a de cima), as pedras sozinhas, a barra | não | – | qual corda é a decisão; fica a mira exata («de pé a até ~1,8 m da corda de cima») | alto se entrarem |
| 31 (s6) As Gangorras | os 9 braseiros | sim (Fogo) | não | a ordem dos fogos é a ideia, não a mão | médio |
| | a placa do julgamento | sim (Peso) | – | uma só, embaixo da cópia | baixo |
| | as pontas das calhas | (sem alvo) | – | não registradas; com o filtro de face o Peso não gruda nos braseiros do lado (sem o filtro, gruda: o dado vai para o braseiro em vez da ponta) | **alto** sem o filtro |
| 32 (s7) A Balança Acesa | as duas bacias | sim (Peso) | – | o lado do dado é decisão, mas as bacias ficam a metros uma da outra | baixo |
| | os 7 braseirinhos pendurados (brasa × corda) | não | – | **o jeito de derrubar é a ideia** (aceso pela brasa, apagado pela corda): nenhuma ajuda pode escolher entre os dois; fica a mira exata de hoje | **alto** se entrarem |
| | as duas placas da p21 | **não** | – | segredo; hoje ligadas (`makePlate`) | **alto** |
| 33 (s8) As Pontes Levadiças | a placa do patamar (o julgamento) | sim (Peso) | – | uma só | baixo |
| | as 15 cordas das cadeias | não | – | de cima, do meio ou de baixo é a conta inteira | alto se entrarem |
| | as lajes, o cesto Z | (sem alvo) | – | a laje NUNCA pode ser alvo («medir» a ponte a leva ao fundo para sempre); o cesto Z pode entrar depois, com a regra 1 | – |
| 34 (s9) A Volta à Biblioteca | k1 e k2, o cesto | não / (sem alvo) | – | qual corda é o caminho sem a manivela; a manivela é o E | – |
| 35 (s10) O Arquivo Alto | as duas bacias | sim (Peso) | – | | médio (filtro de face) |
| | as 12 tábuas | não | – | **as frases são objetos** é a ideia, e as tábuas ficam coladas: fica a mira exata de hoje | alto se entrarem |
| | a lisa | – | **não** | esfregar é ler; achar a lisa é informação | – |
| | o soquete frio da p23 | **não** | – | segredo; hoje ligado (está nos encaixes da sala) | **alto** |
| 36 (s11) O Mirante | as placas da C8 (debaixo da lona) | **não** | **não** | **segredo escondido**: a folga de 0,6 m do rascunho ignora a lona por cima e a mira grudaria nas placas cobertas, mostrando a lousa | **alto** (hoje ligadas) |
| | o polido, a lona, o braseiro que sobe | não | não | segredo | – |
| 37 (s12) A Lacuna | as duas bacias | sim (Peso) | – | | médio (filtro de face: as cordas pendem em cima do prato da direita) |
| | a cuba da ordem e a da demonstração | sim (Fogo) | – | | baixo |
| | as cordas da GRANDE e da PEQUENA | não | – | lado a lado; qual é a decisão (cai uma, fica a outra) | alto se entrarem |
| | as casas de giz da estela | – | **depois, com a regra 9** | escrever é execução; a câmera tem de ficar do lado de cá da balança | médio |
| 38 (s13) A Lousa de Giz | o cesto A e o cesto Q | sim (Peso) | – | empurrar é montar; a roda parada mostra o resultado | médio (filtro de face) |
| | as 9 placas | **não** | **não** | o dado na placa é o julgamento; a placa 1 embaixo do GRANDE erguido é a ideia («o ponto certo tem de sair para o dado entrar»); a vista de frente/de cima resolveria a orientação | **alto** (hoje ligadas) |
| | as cordas, a barra | não | – | | – |
| | a p25 (a cuba, a plaquinha, a casa) | **não** | **não** | segredo; hoje a cuba e a plaquinha ficam ligadas | **alto** |
| 39 (s14) O Móbile | os pratos P, Q, R | sim (Peso) | – | | médio (filtro de face: as cordas de baixo pendem na frente dos pratos) |
| | a cuba da estela | sim (Fogo) | – | | baixo |
| | as 5 cordas, a frase da laje | não | – | qual corda; a frase da laje fica na mira exata (de 87% dos lugares até 4,5 m) | – |
| | as casas de giz (laje e estela) | – | **depois, com a regra 9** | a casa da laje fica entre as correntes, sobre o funil: a câmera de enquadrar cairia dentro do móbile; só zoom do olho | médio |
| 40 (s15) A Balança que Fala | os pratos do CRIME e da PENA | sim (Peso) | – | | médio (filtro de face: tudo pende em cima dos pratos) |
| | as cordas (as 12 pontas) | não | – | qual ponta é a conta inteira | alto se entrarem |
| | a laje e o cesto do segredo (gema) | não | – | gema (não são encaixe: continua assim) | – |
| 41 (s16) O Fio Pesado | os 9 braseiros, F e G | sim (Fogo) | não | F e G já têm a mira de cesta de hoje; a AM só gruda de perto | baixo |
| | as pontas das calhas (a 3-4 na janela de 6,5 s) | (sem alvo) | – | **com o filtro de face**: o Peso não gruda no braseiro 3 ou 4 ao lado da ponta (seria erro de mão que parece de ideia, na janela). Registrar as pontas como alvos de Peso é opcional e só alarga a janela do lento | **alto** sem o filtro |
| | a laje da p26 | não | – | segredo (não é placa nem encaixe: continua fora) | – |
| 42 (s17) O Ensaio | os pratos do CRIME e da PENA | sim (Peso) | – | o prato anota a linha; ficam a 1,9 m | médio (filtro de face) |
| | as pernas dos V, as cordas dos braços | não | – | qual perna | alto se entrarem |
| | o soquete frio da p27, a lisa | **não** | não | segredo; o soquete hoje ligado | **alto** |
| 43 (s18) A Balança Grande | os três pratos | sim (Peso) | – | | médio (filtro de face) |
| | as pernas, o CINCO, o GRANDE, o PEQUENO | não | – | | alto se entrarem |
| | a lisa do CRIME | – | **não** | achar a lisa é o passo 1 (o 4º boato) | – |
| | a placa da porta (depois do altar) | sim (Peso) | – | | baixo |

## 4. As provas (o que se rodou e o que se calculou)

Todos os verificadores sem servidor passam hoje (08/12), antes da mudança: os 43 terminam com `OK` (o `verify_c2_contrapeso` leva ~9 min); `verify_recusa` e
`verify_relatorios` pedem o servidor (não rodados aqui).

**O tempo, com a auto-mira** (a ajuda só encurta «mirar»; o voo de 1 a 3,2 m a 8,5 m/s leva 0,12 a 0,38 s):
- **O Fogo que Corre** (`verify_fogo_corre`, modelo: reação 0,25 a 1,0 s + mirar e voar 0,3 a 0,9 s). Com a AM, mirar e voar fica entre ~0,15 e
  ~0,45 s. A **pressa** (o 6 assim que o dado volta) toca o 6 até ~1,65 s (antes, 2,10 s): erra sempre, agora com ~1,15 s de sobra (antes 0,70).
  A **âncora «o fogo chega ao último canto»** (3,00 s): toca entre ~3,40 e ~4,45 s, folga ~0,60 s (a lei pede 0,5; antes 0,75). As outras duas
  âncoras ficam com 1,85 e 1,25 s (antes 2,00 e 0,80). E o aviso do celular («quem leva 1,8 s para mirar com pressa acerta sem esperar») some: a AM tira justamente essa
  sorte. **A sala fica mais justa, não mais fácil.**
- **A Chama Curta** (`verify_chama_curta`): de um mínimo ao outro, correndo e arremessando de 5 m, 3,2 s contra 2,5 s de chama. A AM não alcança
  além de 3,2 m e não muda a física: mesmo com a ação a 0,2 s, ~2,8 s. Continua impossível.
- **O Claustro duro** (`verify_vento`, `verify_duro_claustro`): as janelas são das fagulhas (6 s a cada 24 s; 3,0 a 7,6 s por estandarte) e não
  dependem da mira. A AM no fogaréu só tira o tempo de mirar.
- **O Fio Pesado** (`verify_c2_fio_pesado`): a janela é do Peso na ponta da 3-4 (as pontas não são alvo): nada muda; com o filtro de face, nada
  piora. Se as pontas um dia forem alvos, só o lento ganha folga (2,9 s hoje); a janela continua 6,5 s («janela, não espera»).
- **O Contrapeso:** recolher no meio da subida é tirar o dado, não mirar. A placa do vão fica fora.

**O painel e a força bruta** (só as lousas do cap. 1; nenhum verificador de lousa mede tempo: `verify_lousa`, `verify_confirma`, `verify_escuro`
e `verify_fio` contam desenhos e continuam valendo). O toque custa ~1,1 s por casa (o posicionar de 0,36 s, a cena do dado queimando, o recolher de
0,4 s) contra ~2,5 s do arremesso; a montagem de uma lousa cai uns 30 a 50%, mas em todas as salas com lousa o custo de errar é dominado pela recusa
(o escuro, a volta à entrada) e pela leitura da Casa (6 s na Lousa, 3 s no Escuro). Na Lousa, quem testa às cegas «quatro pontos quaisquer» (126
desenhos) passa de ~27 para ~22 min; no Escuro a ideia é errar de propósito, e a força bruta não muda nada. **Nenhuma lousa muda de faixa por causa
do painel.** E o painel ajuda o Escuro num ponto: escrever mais depressa reduz o risco antigo de um desenho intermediário que é número (DOIS, QUATRO)
ficar 3 s parado e a Casa julgar antes da hora.

## 5. A especificação para o motor

### 5.1 O que o rascunho de `painel.ts` (§184) tem de mudar
1. **Filtro de face** (alto). Cada alvo diz a face: os encaixes de braseiro, de soquete e de cuba = Fogo (3); os de prato, bacia e cesto (`pesoMovel`,
   `pesoRoberval`, `pesoCestos`, os pratos da s2, os cestos da s13) = Peso (2); as casas de lousa de fogo = Fogo; as placas (`makePlate`) = Peso.
   Proposta: `Socket.face?: 2 | 3` (padrão 3 para `makeBrazier` e as prateleiras de `fire.ts`; os módulos de peso marcam 2) e o mesmo no
   `userData.alvos`. A auto-mira só olha os alvos da face na mão.
2. **Saída no escuro** (alto). `exit()` quando `dark() > 0` (a recusa, o escuro do Escuro, o soquete frio); `candidate()` devolve null no escuro.
   A volta da câmera em ≤ 0,35 s (hoje 0,35: ok).
3. **A folga** (alto). Os 0,6 m de `AUTOMIRA.folga` deixam a mira passar por cima do que está logo à frente do alvo: a lona da C8, as barras da janela
   da s2-1 (Pc), o peitoril do vão do Contrapeso. Proposta: a folga é do próprio objeto do alvo (o raio cru pode bater na borda do cesto ou do
   braseiro dele), não de qualquer coisa: `visible()` ignora só o acerto cujo objeto é o do alvo (o `userData.socket`/`userData.alvos` dele), e
   qualquer outro objeto na frente esconde. Com isso a C8 e a p21 ficam escondidas mesmo sem marcar; marcar continua obrigatório (seção 5.2).
4. **O encaixe grudado passa pelos testes do `aimPoint`** (médio). Hoje `magnetSocket()` devolve o ponto sem o teste de corredor, porta e saída nem a
   distância do posicionar medida até a superfície. Fazer o mesmo teste no ponto grudado (regra 1); se falhar, vale o raio cru.
5. **A mira exata ganha, inclusive quando a mira crua está numa coisa que não é alvo** (médio). Se o raio cru acerta, mais perto que o alvo, um objeto
   que não é o do alvo (a corda, a tábua, a madeira da Ponte, a ponta de calha), não gruda.

### 5.2 Por sala: o que levar `autoAim: false` (e o que já fica fora sozinho)
Raio padrão **3,2 m**, cone **6° (PC) / 9° (celular)**, solta 1,25. Nenhuma sala dos capítulos 1 a 3 muda o raio ou o cone; no capítulo 4 as
salas da Troca aumentam o raio (`Room.autoAim.raio`) e levam `chega`: ver a seção 8.
- **Sala 3 A Lousa** (`lousa.ts`): os encaixes dos quatro braseiros acesos (`bz`) → `autoAim: false`. A S1 (`cold`) já fica fora.
- **Sala 5 Os Nichos** (`respiro1.ts`): os encaixes dos 4 braseiros do pátio → false; a lousa dos nichos → `autoAim: false` (painel fica).
- **Sala 6 A Casa Escreve** (`chapter1.ts`, a lousa `casa`) → `painel: false, autoAim: false`.
- **Sala 9 Os Banhos Secos** (`respiro2.ts`): os braseiros da piscina funda → false.
- **Sala 14 A Ponte de Frases** (`chapter1c.ts`): os braseiros da Casa (o aceso e os frios) → false (se estiverem nos encaixes da sala).
- **Sala 15 A Galeria** (`respiro3.ts`): os braseiros da câmara → false.
- **Sala 17 O Escuro**: os 4 braseiros dos cantos → false.
- **Todas as constelações** (C1, C2, C3, C5, C6, C-Bib, C7, C8): o braseiro que sobe (`makeRiser`) → false também depois de subir (o r = 0 de antes
  já o esconde enquanto está no chão); as tochas não são encaixe (ficam fora).
- **Sala 28 O Contrapeso** (`c2contrapeso.ts`): a placa do vão (`makePlate`) → `autoAim: false`.
- **Sala 30 A Lousa de Pedra** (`c2lousapedra.ts`): as 16 placas → false.
- **Sala 32 A Balança Acesa** (`c2balancaacesa.ts`): as duas placas da p21 → false.
- **Sala 35 O Arquivo Alto** (`c2arquivo.ts`): o encaixe P23 → false.
- **Sala 36 O Mirante** (`c8.ts`): as 9 placas da C8 → false.
- **Sala 38 A Lousa de Giz** (`c2lousagiz.ts`): as 9 placas e a `plate25` → false; o encaixe `sock25` → false.
- **Sala 42 O Ensaio** (`c2ensaio.ts`): o encaixe da p27 → false.
- **Fora sozinhos** (não são encaixe nem placa, e devem continuar assim): S10, as tochas, os panos, o estandarte, as cordas, as frases e tábuas (mira
  exata), os braseirinhos pendurados da s32, os cestos da C7, a laje da p26, a laje e o cesto do segredo da s40, as lajes das Levadiças.
- **Sala 26 A Placa**: as placas ficam ligadas só com a correção 3 (a linha livre de ponta a ponta). Sem ela → `Room.autoAim = false`.

### 5.3 As lousas com `painel: false`
A lousa da Casa Escreve (`casa`); a S1 (`cold`, já fora); a (c) da Sala de Aula (`cold`, já fora; pode passar a sim quando acordar, se quiserem).
As lousas de chão não são `makeWallBoard` e não entram (continua assim). As casas de giz da Lacuna e do Móbile: só quando o painel de giz existir,
e com a regra 9.

### 5.4 O que precisa ficar igual para os verificadores continuarem valendo
- O **posicionar**: o alcance de 3,2 m, os testes de corredor, porta e saída, o encaixe pelo `s.r` e a tolerância de 0,6 m na vertical
  (`verify_c2_placa`, `verify_c2_pratos`, `verify_c2_contrapeso`, `verify_c2_lousa_giz`, `verify_c2_movel`, `verify_c2_fio_pesado`).
- A **física do dado** (`PHYS`: velocidade, impulso para cima e gravidade de cada face), o `arcTo`, o `fireNear` (0,5 m; 0,75 m no celular) e os
  `fireAim` das salas, com as condições deles («a corda só clareia quando o arco a alcança»; as cestas de parede da s16:
  `verify_c2_fio_pesado` confere que a velocidade e a gravidade são as do motor).
- A **cena do dado queimando** (0,3 s; 1,5 s na 1ª vez) e a volta à mão (~0,2 s depois: o `VOLTA` do `verify_fogo_corre`), parando o relógio da
  sala como hoje. O toque do painel passa pelo mesmo caminho (é o posicionar): nada a mais, nada a menos.
- As **lousas**: `FireGrid`, `writes()`, os tempos de cada sala (5 s sem lampião novo na Lousa; 3 s de julgamento e 7 s do desenho que não é
  número no Escuro; ~3 s no Fio), as casas de cada lousa, a ignição única das lousas do Fio.
- Os **relógios** (a chama que encolhe, o vento, o fogo descendo a parede): o painel e a auto-mira não pausam nada.
- A **L3**: a recusa reseta a sala e solta o painel antes do escuro (correção 2).

### 5.5 O teste que o motor deve ganhar (sugestão, com o servidor)
Um `verify_automira.mjs` no navegador com `?painel=1`: (a) em cada sala da lista 5.2, nenhum alvo `autoAim: false` gruda de nenhum lugar a 3,2 m;
(b) na C8 coberta, varrendo o pátio do parapeito, nada gruda; (c) com o Fogo na mão diante de um prato (s10, s12, s14, s15, s17, s18) nada gruda;
(d) no Escuro, errar de propósito com o painel aberto solta a câmera antes de 0,4 s de escuro; (e) a câmera de cada painel fica dentro da sala e
fora de sólidos (a sala 4: o balcão; a sala 5: o corredor dos nichos); (f) a solução de cada sala com lousa, feita pelo painel, abre a porta.

## 6. Os riscos, em ordem

1. **O Fogo grudando num prato** (cap. 2 inteiro do s7 ao s18): o arco do dado de Fogo até a bacia passa pelas tábuas (s10), pelas cordas de baixo
   (s14), pelas pontas (s15), pelas pernas (s17, s18): queima o que ninguém mirou, sem volta dentro da tentativa. Correção 1.
2. **O painel no escuro do Escuro** (sala 17): quem está no painel quando a Casa recusa não olha para o teto, e a sala é olhar para o teto. Correção 2.
3. **As placas escondidas ou de segredo ligadas por padrão** (C8 debaixo da lona, p21, p25) e a placa do vão do Contrapeso: a mira gruda e mostra.
   Seção 5.2 e correção 3.
4. **As placas das lousas de chão** (s30, s38): grudar na placa debaixo da pedra pendurada (s30, casa 6) ou do GRANDE erguido (s38, placa 1) ensina
   a ideia da sala. Seção 5.2.
5. **O Peso grudando num braseiro** nas salas de calhas (s6, s16): na janela de 6,5 s do Fio Pesado, o dado iria para o braseiro do lado da ponta.
   Correção 1.
6. **O braseiro do nicho da Lousa** (sala 3) e **as perguntas do dado que pedem para apontar** (salas 5 e 9): a mira grudando ao varrer o olhar
   aponta a resposta. Seção 5.2 e regra 6.
7. **A lousa da Casa Escreve** virando painel diria «escreva aqui». Seção 5.3.
8. **A câmera do painel fora do alcance do corpo** (as casas de giz do Móbile, se um dia virarem painel; conferir o balcão do Fio e o corredor dos
   Nichos): vista nova. Regra 9.

## 7. O que fica para os outros
- **Pedro:** o capítulo 1 só vira padrão depois de ele ver (capturas e texto, sem vídeo). Decisão em aberto: a lousa dos Nichos com painel (o
  enigmista recomenda sim, sem auto-mira).
- **Narrador:** o aviso «Tocar a lousa» nos três idiomas (`T('Tocar a lousa', 'Touch the board', 'Tocar la pizarra')`, proposta) e o do botão de
  voltar, se houver texto.
- **Cenógrafo:** nada obrigatório; conferir que a moldura e a frase de cada lousa cabem no quadro do painel (regra 10), sobretudo a da sala 8.
- **`PUZZLES.md`:** nenhuma solução muda. Quando o painel virar padrão, uma linha nos controles do começo («com a mira numa lousa, E / AGIR:
  tocar a lousa; Esc sai») e, na sala 17, «o painel solta no escuro».

## 8. Capítulo 4: a mira grudada tem de ACERTAR (a Troca; enigmista, 22/12)
O defeito: a mira grudava num alvo e o dado não chegava nele. Três causas, três consertos no motor (nenhuma solução muda):
1. **A força da face não dava** (alvo alto ou longe) → `Room.autoAim.chega`: o dado sai com a que falta. Só onde o alcance NÃO faz parte do puzzle:
   s1, s2, s6, s7, s8, s13, s15, s16, s17. Na **s4 (A Nave) o alcance é parte da ideia**: `chega` é uma função e só vale para as casas e as bandejas
   que a zona do jogador já toca (`SALA.zonas`, as mesmas que o verificador confere).
2. **A mira grudava através de uma pedra que não é superfície** (as peças que trocam de lugar) → o corpo das outras casas também esconde
   (`painel.ts`, `outros`); na s13, a viga, os tambores e o fardo entraram nas superfícies da mira; na s8, o monte do sudeste (a mira grudava na cunha K
   através dele e a denunciava; pela fresta, do oeste, continua).
3. **O arco raspava numa quina** → `trocaLivre` (`troca.ts`) simula o voo antes; se bate, vai o arco alto; se nenhum para o meio da casa passa, vai para
   outro ponto da mesma casa (`trocaPontos`: o pé, o alto, a face do lado do jogador, as laterais). E, se nenhum sai da MÃO (0,3 m à direita e 0,6 m à
   frente do olho: rente a uma coluna o olho vê a casa e a mão não), o dado sai da linha do olho (`die.ts`, `saidas`). No espaço aberto nada muda.

**A caixa do toque tem de ser maior que a de colisão do corpo.** Na s13 a do fardo era 2 cm menor de lado: o dado batia nele e voltava sem tocar.
A um braço da pedra, o dado já nasce encostado nela: com a mira grudada, isso conta como toque (`trocaVoo`). E a regra da s13 que não deixa o dado
parar no dorso da viga só vale, na face 4, para o dado já lento: jogava para fora o que ainda ia para a pedra.

**Como se mede:** arremessos de verdade (Espaço), de pontos de pé ao acaso entre 1,2 e 7 m, com 2,5 graus de erro de mira. «Antes» = o jogo sem os
três consertos (em desenvolvimento, `globalThis.__miraAntiga = true` volta a ele). Face 4.

| Sala | Antes (certos / tiros) | Depois (certos / tiros) | O que sobra |
|---|---|---|---|
| s7 O Pátio Partido | 62 / 80 | **77 / 80** | 1 com a mão encostada numa estela; 2 em que o alvo do teste estava atrás de outra estela (a mira foi, certa, para a da frente) |
| s13 Debaixo do Templo | 18 / 48 | **42 / 44** | nenhum defeito: 1 quique certo (o jogador embaixo do gancho: é a regra); 1 em que o fardo estava mesmo na frente |
| s8 Entulho | 66 / 71 | **69 / 71** | 2 a conferir (E5, K) |
| s6 Por Cima das Casas | 41 / 48 | **45 / 48** | nenhum defeito: 2 na tábua vizinha (de lado e de longe, as duas ficam a uns 5 graus); 1 na plaquinha do rótulo, que está na frente e quica |
| s1 Pedra Solta | 40 / 46 | **44 / 46** | nenhum defeito: 1 em que outra pedra estava na frente; 1 quique certo (o jogador em cima do lugar: é a regra) |
| s4 A Nave | 35 / 42 | **42 / 43** | Q1 rente a uma quina, a 6,6 m (raro: ali a mira quase nunca gruda) |
| s2 A Obra Parada | 25 / 28 | **27 / 28** | 1 em que outra pedra estava na frente |
| s14 Verde (sem `chega`: no chão tudo se alcança) | 32 / 40 | **33 / 40** | 7 no lugar vizinho: as casas são rasas no chão, a 1,1 m uma da outra; de 5 a 7 m, a fila de trás fica a uns 3 graus da da frente, menos que o erro da mão. Não é defeito da mira: de mais perto (até uns 4,5 m) acerta |

**Rejogadas do começo ao fim depois destes consertos** (um erro de propósito, a recusa, a solução; 2,5 graus de erro): s15, 12 arremessos, 0 erros;
s16, 12, 0 erros; s17, 14 arremessos e toques, 0 erros. Na s17 o raio foi de 6 para 7 m: de frente para a porta, um braseiro fica a 6,1 m e o tiro
saía sem ajuda.

**Não medido:** faces 2 e 3 nas salas 1 a 14; s3, s9 e s11 (as palavras se tocam pela lousa-painel); o celular (toque) nestas contagens.
