# Capítulo 2 · Peso · «PENA IGUAL CRIME BOATO» · os puzzles (FASE 1, projeto do `enigmista` para o Pedro aprovar)

> **Nada daqui está no jogo.** É o projeto das 18 salas, dos segredos e do que o motor precisa ganhar. Toda sala de puzzle tem verificador em
> `tools/verify_c2_*.mjs` (Node puro, termina com OK ou FALHOU). Os textos são do `narrador` (`docs/cap2/textos.md`); o som, do `sonoplasta`
> (`docs/cap2/som.md`); a arte e a planta, do `cenógrafo` (`src/scene/peso.ts`, `rooms/cap2estilo.ts`). Onde algo depende de outro, está marcado
> **[narrador]**, **[cenógrafo]**, **[motor]**; as decisões do Pedro estão juntas na seção 6, marcadas **[DECIDIR n]**.
> Regras seguidas: a régua (`DESIGN.md` §17, que vale por conjunto de ferramentas, §91) só sobe da s3 em diante; s1 a s3 só Peso; s5 a s8 Fogo e
> Peso; o giz chega na s9; s12 a s18 as três; o Eco no altar da s18 (`DESIGN.md` §84); o escuro é a punição (§49); nenhum puzzle empurra um final
> nem diz quem é o Escrivão (`HISTORIA.md` E2).

---

## 0. As 18 salas, de relance

| s | nome provisório | nível | ferramentas | a ideia em uma frase | verificador |
|---|---|---|---|---|---|
| 1 | A Placa | 1 | Peso | o dado de Peso segura a grade aberta; o jogador em cima da placa não pesa nada | `verify_c2_placa` |
| 2 | Os Quatro Pratos | 2 | Peso | o dado pesa como um GRANDE: iguale dois pequenos (e o grande, que também iguala, é a armadilha) | `verify_c2_pratos` |
| 3 | O Contrapeso | 3 | Peso | duas lajes em correntes: a IGUAL fica onde o dado a deixou, a que pende cai; a ordem se deduz das pedras | `verify_c2_contrapeso` |
| 4 | A Casa das Máquinas | respiro 1 | (Fogo, Peso) | a sala-quadro do cenógrafo como área livre; a folha p20; o achado de E; a constelação C7 (gema) | `verify_c2_constelacoes` (C7) |
| 5 | A Lousa de Pedra | 4 | Fogo + Peso | escrever com peso: a corda queimada derruba pedras nas placas; o dado é o último ponto | `verify_c2_lousa_pedra` |
| 6 | As Gangorras | 5 | Fogo + Peso | o Fio de Fogo com calhas que viram: a IGUAL fica, a que pende volta; o fogo precisa do dado na mão | `verify_c2_gangorras` |
| 7 | A Placa que Julga | 5 | Fogo + Peso | seis braseiros, frases e a lei; o Peso na placa manda a Casa julgar, e o erro mostra a conta | `verify_c2_placa_julga` |
| 8 | As Pontes Levadiças | 6 | Fogo + Peso | três pontes em contrapeso; uma corda certa (debaixo da laje), outra que mata a sala; volta-se à entrada | `verify_c2_levadicas` |
| 9 | A Volta à Biblioteca | 6 | Fogo + Peso (+ giz no fim) | o elevador de contrapeso até o 2º andar (o PEQUENO, não o GRANDE); a cena do giz; o Museu que pesa nomes | `verify_c2_elevador` |
| 10 | O Arquivo Alto | 6 | Fogo + Peso + giz | a 1ª sala com giz: o giz LÊ a confirmada lisa; o PEQUENO é o QUATRO | `verify_c2_arquivo` |
| 11 | O Mirante dos Pesos | respiro 2 | (as três) | de cima, o salão de pesos; a Balança grande (o achado de PENA); a folha p24; a constelação C8 (gema) | `verify_c2_constelacoes` (C8) |
| 12 | A Lacuna | 7 | Fogo + Peso + giz | o giz escreve o NOME na ordem «PEGAR PEDRA ▢ E PEDRA ▢»; o nome não é o peso | `verify_c2_lacuna` |
| 13 | A Lousa de Giz | 7 | Fogo + Peso + giz | pedras e dado põem os pontos, o giz risca as linhas: JULGAR (e a cruz MAIS é a armadilha) | `verify_c2_lousa_giz` |
| 14 | O Móbile | 8 | Fogo + Peso + giz | uma balança pendurada em outra; «COLOCAR ▢ PEQUENO»: o número antes da coisa é quantidade | `verify_c2_movel` |
| 15 | A Balança que Fala | 8 | Fogo + Peso + giz | cestos fechados; só as frases dizem quanto pesam; «PENA IGUAL CRIME»; o Escrivão escreve um título lá no alto | `verify_c2_cestos` |
| 16 | O Fio Pesado | 9 | Fogo + Peso + giz | escrever ESCREVER: o fogo põe os pontos, o peso fecha as saídas, o giz risca a linha que fogo nenhum faz | `verify_c2_fio_pesado` |
| 17 | O Ensaio | 9 | Fogo + Peso + giz | os cestos fechados com boatos e a lei «UM BOATO IGUAL VERDADE»: o ensaio do fim (como a Memória antes do Tribunal) | `verify_c2_cestos` |
| 18 | A Balança Grande | 10 | Fogo + Peso + giz | cinco cestos, o CRIME fechado com a frase lisa, quatro boatos e a lei DOIS; o altar do Eco; a linha 2 | `verify_c2_cestos` |

A régua, sala a sala: 1, 2, 3, (R), 4, 5, 5, 6, 6, 6, (R), 7, 7, 8, 8, 9, 9, 10. A ordem dos tipos alterna espaço e lógica, para não repetir o fim
do capítulo 1 (§91, item 1, ainda em aberto): espaço (1, 3, 8, 9, 16), escrever na grade (5, 6, 13), contas de peso (2, 12, 14), frases e lei
(7, 10, 15, 17, 18). E o vocabulário inteiro do capítulo confere: `node tools/verify_c2_vocabulario.mjs` (seção 5).

---

## 1. A gramática do Peso

### 1.1 O que o dado de Peso faz
O dado com a face 2 (o glifo IGUAL) **pesa como uma pedra GRANDE** (2). Não empurra, não levanta, não aperta botão: **pesa enquanto descansa**.
Recolhido, o peso some. Com outra face, não pesa nada que a Casa conte («Leve demais», a legenda que já existe em `fire.ts`). Um dado só: enquanto
ele pesa em algum lugar, o Fogo não existe (é preciso o dado na mão para acender). **Toda sala do capítulo vive dessa restrição.**

### 1.2 As quatro máquinas (cada uma tem uma regra só, e ela não muda no capítulo)
| máquina | onde | regra | o que se vê |
|---|---|---|---|
| **placa** | s1, s3, s5, s7, s8, s10, s13, C8, p21, p26 | afunda com **pedra ou o dado de Peso** parados nela; sobe quando saem. **Gente não afunda placa.** | a laje desce 7 cm; a corrente da coisa ligada a ela corre (`plateDown`/`plateUp`) |
| **balança** (dois pratos num travessão com o eixo em cima) | s2, s12, s14, s15, s17, s18, o Museu | o lado mais pesado desce; **IGUAL assenta no meio** (é estável, volta ao meio); MAIS acende no prato que desce, MENOS no que sobe, IGUAL no fiel | o travessão balança e assenta (`scaleSettle`) |
| **corrente na roda** (laje ou gaiola de um lado, cesto do outro) | s3, s8, s9, s15 (o mirante do Escrivão), C7 | o lado mais pesado desce; **IGUAL fica onde está** (a catraca da roda segura; a roda tem IGUAL talhado, que acende) | a corrente corre na roda, o peso bate no fundo (`weightDown`/`weightUp`, `chainRun`, `liftStart`/`liftStop`) |
| **gangorra** (calha de pedra sobre um eixo) | s6, s16 | a ponta mais pesada desce e o óleo corre para ela; **vazia ou IGUAL, fica como está**; a que tem uma pedrinha presa numa ponta **pende** e volta quando o dado sai | a calha vira com um baque (`heavyDrag` curto) |

A diferença entre a balança (IGUAL volta ao meio) e a corrente (IGUAL fica) é física de verdade e se ensina cedo, cada uma na sua sala, sem
punição: a balança na s2, a corrente na s3. Nenhuma sala mistura as duas leituras na mesma peça.

### 1.3 O que o jogador lê
- **O tamanho é o peso.** Só dois tamanhos de pedra no capítulo: PEQUENO = 1, GRANDE = 2 (o «médio» da Balança do capítulo 1 não volta: as contas
  ficam inteiras e o olho não precisa medir). O dado = 2.
- **O número talhado numa pedra, num cesto ou num braseiro é o NOME, nunca o peso** (a armadilha da Balança do cap. 1, de Os Apelidos, da Lacuna e
  dos cestos; o verificador de cada sala prova que ler o número como peso dá errado à vista).
- **A gramática dos números** (`LINGUA.md`: verbo, número, coisa): o número **antes** da coisa é **quantidade** («COLOCAR DOIS PEQUENO», «DOIS
  IGUAL TRÊS PEQUENO»); o número **sozinho** ou **depois** da coisa é **nome** («PEGAR PEDRA DOIS», «UM E TRÊS IGUAL DOIS»). A s12 ensina o nome, a
  s14 a quantidade, a s15 junta as duas numa frase.
- **«a IGUAL b»** liga pesos: «a IGUAL GRANDE», «a IGUAL TRÊS PEQUENO», «a IGUAL b E PEQUENO» (um pequeno a mais), «a E b IGUAL c» (juntos). E é a
  palavra do «e»: ensinada por figura na s4 e por efeito na s7.
- **CONFIRMADO, BOATO e a lei da contagem** valem como no capítulo 1 (o Tribunal).

### 1.4 O que é proibido (vale para todas as salas e segredos do capítulo)
1. **A Casa não pesa gente.** Nem placa, nem laje, nem prato, nem gangorra. Quem pisa não muda nada; quem está em cima de uma laje ou gaiola que se
   mexe vai junto (é assim que se sobe e se desce). Resposta à pendência do narrador: **a folha p19 vale** (seção 3.5).
2. **Nada de peso que não se lê.** Um peso escondido (o cesto fechado da s15 em diante) só existe com frases que o determinam; o verificador exige
   isso para todo peso de 1 a 9.
3. **Nenhuma balança que mede de graça num julgamento.** Onde a Casa julga um conjunto (s7, s10, s14, s15, s17, s18), as peças ficam **travadas**
   (pinos de ferro, a catraca) até o dado de Peso descansar: ele é o «enviar» (a regra `commit` da sala de teste). Balança solta, que responde na
   hora, só nas salas que ensinam (s2, s12) e onde medir É o puzzle (o Museu). Motivo: a balança solta vira o oráculo que dispensa ler (medido na
   s18: seção 2, ficha 18).
4. **O erro mostra o porquê**, nunca só o «não»: a balança pende para o lado mais pesado antes do escuro (MAIS/MENOS acendem), o fogo que vaza se vê
   correndo no chão, a laje que pende cai na frente do jogador, a Casa conta os boatos (s7, s10).
5. **O escuro é a punição** (§49): 2,5 s, e a Casa repõe (as pedras sobem, as cordas esfriam, os cestos voltam). Cair num poço: escuro e a volta à
   entrada da sala (`ctx.toEntrance`, como na Ponte de Frases). **Nada irreversível sai da sala**: o que queimou ou caiu volta quando ele sai.
6. **Pedras penduradas sempre com corda e olhal à vista** (a regra do cenógrafo na Balança, §96): nada flutua, nada cai de lugar nenhum.

### 1.5 O que o motor precisa ganhar **[motor]**
Proposta de um módulo novo, **`src/scene/pesoFisica.ts`**, usado pelas salas do capítulo (o `fire.ts` fica para o que é fogo e frase). Nada disso
existe hoje, a não ser o que está marcado.
| peça | o que faz | existe? |
|---|---|---|
| `massas` | cada coisa pesável tem massa (PEQUENO 1, GRANDE 2, o dado 2 só com `ctx.die.face === 2` e `state === 'rest'`), nome talhado opcional, e onde está (prato, cesto, laje, placa, chão, poço) | não |
| `Balanca` | travessão com dois pratos; alvo = sinal da diferença; assenta no meio no IGUAL; `travada` até o julgamento; acende MAIS/MENOS/IGUAL (rótulos `p.fire`) | só a mola da Balança do cap. 1 (`balanca.ts`) |
| `Corrente` | laje/gaiola × cesto numa roda; desce o mais pesado, IGUAL fica (catraca); velocidade e batentes; **leva o jogador junto** (plataforma que se mexe: o `groundY` da sala passa a ler a altura da peça e o motor soma o deslocamento ao jogador parado nela) | `groundY` existe; carregar o jogador, não |
| `Gangorra` | calha de 2 estados; IGUAL fica, PENDE volta; muda o sentido da canaleta do `firegrid.ts` | as canaletas existem (`firegrid.ts`); virar, não |
| `Placa` (generalizar a de `fire.ts`) | afunda com pedra **ou** o dado de Peso; `holdsDie` verdadeiro enquanto o dado está nela | existe para o dado (`onPlate`, `holdsDie`) |
| `holdsDie` geral | o dado parado em QUALQUER lugar de peso (prato, cesto, laje, gangorra, placa) não volta sozinho para a mão (hoje volta em 1,8 s fora da placa: `restReturn` em `scene.ts`) | parcial |
| `Corda` | o Fogo queima a corda (mira e ajuda de mira como na Balança, `fireAim`/`fireNear`); a pedra cai no prato, no cesto, no chão ou no poço | existe na Balança (`balanca.ts`) |
| `Funil` + frase COLOCAR | frase acendível com uma casa lisa; o giz escreve um número (o glifo desenhado na grade 3×3 da casa); acesa, caem N pequenos; N maior que o funil: não faz nada e o giz desbota (é boato) | a frase acendível existe (`burnline.ts`); a casa lisa lida pelo giz, não |
| frase PEGAR PEDRA ▢ | a mesma casa lisa, mas o que se escreve é um NOME; acesa, a Casa ergue a pedra que tem esse nome (só se for exatamente uma) | não (a Lacuna guardada lia três pontos: `room2.ts`) |
| leitura do glifo a giz | reconhecer, numa casa lisa, o glifo desenhado (pontos e linhas na grade 3×3), com folga de traço | parcial na reserva (A Lacuna antiga) |
| linha de giz no chão | um risco de giz no chão de um braseiro (ou placa) a outro conta como linha do glifo; a Casa lê pontos + canaletas queimadas + riscos (s13, s16, C8) | não |
| giz que LÊ | esfregar uma tábua lisa mostra a frase (s10, s15, s18, p27) | existe (`rub` em `fire.ts`) |
| julgamento pelo dado | o dado de Peso descansando num prato (ou placa) dispara o julgamento: destrava, mostra o lado, abre ou apaga | existe como regra `commit` na placa (`fire.ts`) |
| erro que repõe | o escuro (`ctx.blackout`), e então tudo volta: pedras sobem, cestos sobem, cordas refeitas e frias por 4 s, funis cheios, giz das casas apagado | o escuro existe |
| canaleta longa com tempo | o fogo leva ~5 s para descer uma canaleta de parede (s16); **o relógio só começa quando a cena do dado queimando termina** (a 1ª vez de cada braseiro dura 1,5 s) | canaletas com tempo existem (O Fogo que Corre) |
| constelação com poste que sobe | a tocha só conta na altura da viga; viga com canaleta (o friso do cap. 1, agora numa viga reta) | a constelação e o friso existem |
| o altar do Eco | `ctx.altar` reaproveitado com o marco do Eco e a face nova; o ECO talhado no fundo do nicho acende (`textos.md` §4) | existe (`ctx.altar`, §77) |
| sons | `plateDown`, `plateUp`, `weightDown`, `weightUp`, `chainRun`, `liftStart`, `liftStop`, `scaleSettle`, `heavyDrag` | gravados (`docs/cap2/som.md`), sem sala |

---

## 2. As 18 salas

Cada ficha: o que é, a forma, o que se lê, a **solução em passos** (pronta para o `PUZZLES.md`), por que é dedução, o custo de testar à força, o que
o erro ensina, as palavras exigidas e onde foram ensinadas, e o que o cenógrafo precisa construir. As frases em glifos são propostas: o `narrador`
revisa a forma final. **Os títulos dos autos** (uma palavra a giz no alto da entrada, `HISTORIA.md` D1) estão no fim da seção, como sugestão.

### s1 · A Placa · nível 1 · só Peso · `verify_c2_placa.mjs`
- **A ideia.** A primeira coisa que o Peso faz no capítulo: segurar. Ensina as três regras de toda placa: só o dado de Peso afunda (o jogador não);
  ela só fica embaixo enquanto o dado está nela; o dado que fica para trás segura a porta e volta para a mão na sala seguinte.
- **A forma.** Sala curta e baixa, a primeira com a cara do capítulo (pilar quadrado, viga reta, pedra molhada). A porta é uma **grade de ferro**
  ligada à placa por uma corrente que sobe pela parede, passa por uma roda e desce até o contrapeso da grade, num nicho à vista.
- **O que se lê.** Sobre o arco, «PLACA ABRIR PORTA CONFIRMADO»: PLACA acende quando a placa afunda, ABRIR quando a grade sobe, PORTA quando ela chega
  em cima.
- **Solução.** 1) Trocar para o Peso (face 2). 2) Posicionar o dado na placa: ela afunda e a grade sobe. 3) Atravessar sem recolher o dado (ele
  volta para a mão na sala seguinte).
- **Dedução?** Nível 1: uma regra, a resposta à vista. Quem pisa na placa primeiro (quase todos) vê que nada acontece; o dado de Fogo nela dá
  «Leve demais». Recolher com o jogador do outro lado não acontece (o dado volta sozinho na sala seguinte); recolher antes de passar mostra a grade
  descendo.
- **Testar à força.** Não há o que testar. Sem punição.
- **Palavras exigidas.** Nenhuma (PLACA, ABRIR, PORTA acendem pelo efeito).
- **Cenógrafo.** A corrente da placa à grade inteira à vista (é ela que diz «segura»); o contrapeso da grade num nicho iluminado; a placa no chão
  na frente da grade, a 2 m dela (o jogador vê a grade subir de onde pôs o dado).

### s2 · Os Quatro Pratos · nível 2 · só Peso · `verify_c2_pratos.mjs`
- **A ideia.** Quanto o dado pesa: como um GRANDE (ou dois PEQUENOS). Ensina a balança (IGUAL volta ao meio) e MAIS/MENOS.
- **A forma.** Quatro balancinhas em fila. No prato da esquerda de cada uma, pedras presas: A um pequeno, B dois pequenos, C um grande, D um grande e
  um pequeno. O da direita, vazio, com o encaixe do dado. Plaquinhas nos pratos: MAIS acende no que desce, MENOS no que sobe; IGUAL no poste.
- **O que se lê.** A porta: «IGUAL DOIS PEQUENO CONFIRMADO».
- **Solução.** Pôr o dado de Peso no prato vazio da balança **B** (dois pequenos): fica no meio, IGUAL acende no poste e DOIS e PEQUENO na porta.
- **Dedução?** Nível 2: dá para vencer tentando (8 lugares). A armadilha: a balança C (um grande) também fica no meio com o dado; acende IGUAL, mas
  DOIS e PEQUENO ficam apagados: o erro mostra qual palavra não é verdade.
- **Testar à força.** 8 lugares, média 4,5; sem punição.
- **Palavras.** IGUAL, DOIS, PEQUENO: acendem pelo efeito na própria sala (e IGUAL veio do altar do Tribunal).
- **Cenógrafo.** As quatro em fila na mesma altura, legíveis de uma vez; as pedras com o tamanho bem diferente (o grande é o dobro do pequeno);
  MAIS e MENOS nos pratos grandes o bastante para ler a 4 m.

### s3 · O Contrapeso · nível 3 · só Peso · `verify_c2_contrapeso.mjs`
- **A ideia.** A corrente na roda: IGUAL fica onde o dado deixou; o mais leve não segura o mais pesado. Duas regras juntas e a ordem se deduz.
- **A forma.** Dois poços cortam a sala: entre a ENTRADA e a ILHA, o poço A; entre a ILHA e o PATAMAR da porta, o poço B. Sobre cada poço, uma
  laje numa corrente que passa por uma roda no teto e desce até um cesto. Laje A: um GRANDE; cesto A: dois PEQUENOS (IGUAL). Laje B: um GRANDE;
  cesto B: um PEQUENO (pende). As duas lajes começam no fundo. O cesto B fica num nicho que **só se vê da entrada** (a corrente dele passa por cima
  do poço A). A porta, no patamar, com a placa («PLACA ABRIR PORTA CONFIRMADO»).
- **Solução.** 1) Da entrada, o dado de Peso no cesto A: a laje A sobe. 2) Recolher: ela fica (IGUAL; o IGUAL da roda A acende). 3) Ainda da
  entrada, o dado no cesto B: a laje B sobe. 4) Atravessar A e B. 5) Recolher (a laje B cai atrás). 6) O dado na placa: a porta abre.
- **Dedução?** As pedras estão à vista: 2 contra 2 e 2 contra 1. Sem notar o IGUAL do A, o jogador fica preso no «um de cada vez» (o verificador
  prova que, sem o IGUAL, não há saída; e que o nicho só visível da entrada é parte da pista).
- **Testar à força.** 18 estados; testar custa pouco, mas quem faz o B primeiro vê, ao tirar o dado para fazer o A, a laje B cair (o pequeno não
  segura o grande): o erro mostra o porquê.
- **Palavras.** Nenhuma nova (IGUAL na roda pelo efeito).
- **Cenógrafo.** Poços fundos (cair é escuro e volta à entrada); cada cesto com as pedras visíveis por cima (cesto aberto); a corrente do B
  atravessando por cima do poço A até o nicho; a **escadinha de serviço** em cada poço (seção 3.5, folha p19).

### s4 · A Casa das Máquinas · respiro 1 · área livre
- **O que é.** A sala-quadro do cenógrafo (`rooms/cap2estilo.ts`: o patamar alto com parapeito, a rampa de carga, os pilares grossos, a roda e o
  poço do contrapeso, o furo estreito, a poça) virada área livre, sem trava. **No caminho:** a folha **p20** («Carrego o dado no bolso do peito»).
- **O achado de E** (pedido do vocabulário: E é exigida na s7 e não existe no cap. 1): um relevo na parede do patamar, com dois braseiros acesos e
  o glifo E entre eles; embaixo, um aceso e um apagado, sem o E. **[narrador]** confere a figura; **[cenógrafo]** o relevo.
- **Segredo:** a constelação **C7** (gema 1 do capítulo), seção 3.2. **Furo** de luz: o furo estreito da sala-quadro é um dos 4 da face 4 (3.3).
- **Cenógrafo.** Os nove postes da C7 em grade no salão de baixo, vistos do patamar; as duas vigas com canaleta por cima das fileiras do fundo e da
  frente; os postes 0 e 8 afundados, com corrente e cesto à vista.

### s5 · A Lousa de Pedra · nível 4 · Fogo + Peso · `verify_c2_lousa_pedra.mjs`
- **A ideia.** Escrever com peso. No chão, placas numa grade 3×3 (afundada = ponto). Numa viga, pedras penduradas por cordas, sozinhas ou numa
  BARRA de ferro com uma pedra em cada ponta. O Fogo queima a corda e as pedras caem nas placas e ficam; o dado de Peso afunda uma placa. A frase
  «ACENDER N» diz quantas cordas. Quando as queimas acabaram e o dado descansa numa placa, a Casa lê a grade (a casa lisa da frase copia ao vivo,
  como na Lousa do cap. 1). Fileira de três lousas: regra, torção, porta.
- **O que se lê.** As pedras têm **PEDRA** talhado (o achado de PEDRA, pedido pelo narrador para a s12 e para a fala «eu pedra» do dado). Lousa 1:
  copiar DOIS, «ACENDER UM»; lousa 2: copiar TRÊS, «ACENDER UM»; porta: o glifo CINCO grande e «ACENDER DOIS».
- **Solução.** Lousa 1: queimar a corda da pedra do canto (0) e o dado no canto oposto (8). Lousa 2: queimar a barra dos dois cantos (0 e 8) e o
  dado no centro (4). Porta: queimar a barra 4-6 e a barra 0-2 e o dado no canto da frente à direita (8).
- **Dedução?** O dado é sempre um ponto e entra por último (só com pedras não dá, nas três). Na lousa 2 a pedra sozinha do centro é a isca; na porta
  o hábito da lousa 2 («o dado é o centro») não fecha, e as duas pedras sozinhas são iscas: a do canto é o lugar do DADO.
- **Testar à força.** Porta: 150 combinações; ao acaso, mais de 10 min, cada uma com escuro e as pedras subindo (~10 s).
- **O erro ensina.** A casa lisa mostra o desenho que ele fez; o escuro devolve as pedras.
- **Palavras.** ACENDER, UM, DOIS (cap. 1); PEDRA (rótulo, aqui).
- **Cenógrafo.** As barras de ferro com olhal no meio (lê-se «uma corda, duas pedras»); a viga não pode tapar a frase.
- **Segredo:** nenhum (p21 foi para a s7, para não repetir o «ponha o seu dado onde estava o de pedra» do Museu).

### s6 · As Gangorras · nível 5 · Fogo + Peso · `verify_c2_gangorras.mjs`
- **A ideia.** O chão do Fio de Fogo (cap. 1) de novo, mas quatro trechos são gangorras: o óleo corre para a ponta mais baixa e o dado numa ponta a
  faz descer. A gangorra IGUAL (eixo com IGUAL talhado) fica virada; a que PENDE (uma pedrinha presa numa ponta) volta quando o dado sai. E o fogo
  precisa do dado na mão.
- **O que se lê.** «ACENDER UM» e o glifo FAZER grande sobre o arco (a Casa lê pontos e linhas queimadas).
- **Solução.** 1) Virar a gangorra 0-4 (dado na ponta do 0, recolher) e a 2-4 (dado na ponta do 2, recolher). 2) Pôr fogo no canto da frente à
  direita (8): o fogo desce pela gangorra que pende (8 → 4) e o centro o manda ao 0 e ao 2. A 1-2 fica como está (isca).
- **Dedução?** A lição do Fio («fogo no centro») também escreveria FAZER, mas só com a gangorra que pende virada para o 8: o dado teria de estar nela
  e na mão ao mesmo tempo. Como a sala começa, nenhuma ignição escreve FAZER.
- **Testar à força.** 72 combinações; cada erro: escuro, 4 s de frio, e virar de novo custa 2 a 3 idas.
- **Palavras.** ACENDER, UM (cap. 1); IGUAL (rótulo no eixo).
- **Cenógrafo.** Gangorra legível de longe: a calha inclinada, com a ponta baixa escura de óleo; a pedrinha presa da que pende bem visível.

### s7 · A Placa que Julga · nível 5 · Fogo + Peso · `verify_c2_placa_julga.mjs`
- **A ideia.** A regra `commit` da sala de teste, sem o giz: o Fogo monta o conjunto, o Peso na placa manda a Casa julgar.
- **O que se lê.** Seis braseiros: UM a CINCO no pedestal e um GRANDE sem número. Porta: «ACENDER TRÊS BRASEIRO PLACA CONFIRMADO». Confirmada:
  «ACENDER GRANDE». Boatos: «DOIS E GRANDE» · «ACENDER TRÊS» · «DOIS E TRÊS» · «UM E DOIS». Lei: «DOIS BOATO IGUAL VERDADE».
- **Solução.** Acender **UM, DOIS e o GRANDE** e pôr o dado de Peso na placa.
- **Dedução.** O GRANDE está aceso (confirmada). Sem o DOIS, no máximo um boato é verdade: a lei descarta; com o DOIS: com o TRÊS seriam três
  verdadeiros, com o UM dois (a resposta), com o QUATRO ou o CINCO um só.
- **Testar à força.** 20 conjuntos; cada erro ~15 s. **O erro mostra a conta:** os boatos que eram verdade para aquele conjunto acendem um por um e
  o DOIS da lei pulsa (é o efeito que ensina E e a lei; não diz a resposta).
- **Palavras.** E (figura na s4, efeito aqui), as do Tribunal (cap. 1), PLACA (s1).
- **Segredo:** a folha **p21** (3.5).

### s8 · As Pontes Levadiças · nível 6 · Fogo + Peso · `verify_c2_levadicas.mjs`
- **A ideia.** A s3 com três poços e o Fogo. Algumas pedras pendem de uma corda (debaixo da laje ou dentro do cesto): queimada, cai no poço e aquele
  lado fica mais leve até a Casa repor (cair no poço: escuro e volta à entrada). A forma de O Mirante guardado: dois níveis.
- **A forma.** ENTRADA, ILHA 1, ILHA 2, PATAMAR. Ponte X: laje GRANDE; cesto PEQUENO preso + PEQUENO na corda rx (IGUAL). Ponte Y: laje GRANDE + PEQUENO
  na corda ry debaixo dela; cesto GRANDE (pende; queimando ry fica IGUAL). Ponte Z: laje GRANDE; cesto PEQUENO (pende; só o dado a segura). O cesto
  Z num nicho que só se vê da entrada. Porta com placa.
- **Solução.** 1) Dado no cesto X, recolher (fica). 2) Atravessar X. 3) Da ilha 1, queimar ry. 4) Dado no cesto Y, recolher (fica). 5) Voltar pela X
  à entrada. 6) Dado no cesto Z. 7) Atravessar X, Y e Z. 8) Recolher (a Z cai atrás). 9) Dado na placa.
- **Dedução?** Toda saída queima exatamente ry; sem ela, a Y pende e o dado não segura Y e Z ao mesmo tempo. O cesto Z só visível da entrada pede a
  volta (sem o nicho, a sala sairia sem fogo).
- **Testar à força.** O chute que custa é o fogo: queimar rx (o «queimar tudo») mata a sala: a X deixa de ser IGUAL e cai quando o dado sai; nenhum
  dos 38 estados com rx queimada sai. A saída é cair no poço (o escuro repõe).
- **Palavras.** Nenhuma nova.
- **Cenógrafo.** Os dois níveis (o patamar alto); a corda ry à vista por baixo da laje Y, vista da ilha 1.

### s9 · A Volta à Biblioteca · nível 6 (o elevador) · `verify_c2_elevador.mjs`
- **O que é.** O centro do mundo, de novo, como área livre, com uma coisa obrigatória (o elevador) e duas cenas: a do giz (2º andar) e o Museu que
  pesa nomes (térreo, opcional).
- **O elevador.** No canto do Átrio, uma gaiola pendurada numa roda lá no alto (no 2º andar); a corrente desce do outro lado até um cesto. A gaiola
  tem um GRANDE e um PEQUENO presos no fundo (3). O cesto tem um GRANDE pendurado embaixo dele numa corda (k1) e um PEQUENO noutra (k2): 3. IGUAL:
  a gaiola está lá em cima e não se mexe. A Casa não pesa gente.
- **Solução.** 1) Queimar a corda do **PEQUENO** do cesto (k2): o cesto fica com 2 e a gaiola (3) desce. 2) Entrar. 3) De dentro, o dado de Peso no
  cesto (à vista pela grade do teto da gaiola): 4 contra 3, ela sobe.
- **Dedução?** Queimar o GRANDE (o «tirar o peso grande») também traz a gaiola, mas o dado dá 1 + 2 = 3 contra 3: IGUAL, ela não sobe, e o IGUAL da
  roda acende: o erro mostra o porquê. Uma **manivela** ao pé do poço (E/AGIR, só com a gaiola embaixo) sobe as pedras caídas: área livre, sem
  escuro.
- **Testar à força.** 4 jeitos de queimar; o errado custa uma volta de manivela (~6 s).
- **A cena do giz** (2º andar): `textos.md` §2. Ela não tem puzzle e não trava nada depois do «Pegar o giz».
- **O Museu que pesa nomes** (térreo, opcional): seção 3.4.
- **Cenógrafo.** A gaiola, a roda e o cesto (o cesto a ~3 m, à vista e ao alcance do arremesso pela grade do teto da gaiola com ela embaixo); o
  2º andar acessível só pelo elevador (as escadas seguem desabadas, como no cap. 1); a mesa do escritório **sem o toco de giz** depois da cena.

### s10 · O Arquivo Alto · nível 6 · Fogo + Peso + giz · `verify_c2_arquivo.mjs`
- **A ideia.** A 1ª sala com o giz, e o giz que LÊ (esfregar uma tábua lisa mostra a frase). Seis braseiros: UM a CINCO e um GRANDE sem número; o
  **QUATRO é o menor da sala** (o PEQUENO: dois nomes para o mesmo braseiro, como no Tribunal).
- **O que se lê.** Porta: «ACENDER TRÊS BRASEIRO PLACA CONFIRMADO». Confirmada, numa tábua LISA (só aparece esfregando o giz): «ACENDER QUATRO».
  Boatos: «UM E GRANDE» · «QUATRO E GRANDE» · «UM E PEQUENO» · «TRÊS E GRANDE». Lei: «DOIS BOATO IGUAL VERDADE».
- **Solução.** 1) Esfregar o giz na tábua lisa: «ACENDER QUATRO». 2) Acender **TRÊS, QUATRO e o GRANDE**. 3) O dado de Peso na placa.
- **Dedução.** Sem o GRANDE, no máximo um boato é verdade: o GRANDE está aceso. Com o QUATRO e o GRANDE, o terceiro: UM daria três verdadeiros
  («UM E GRANDE», «QUATRO E GRANDE», «UM E PEQUENO»), TRÊS dá dois, DOIS ou CINCO dariam um.
- **Armadilhas.** Sem esfregar a lisa sobram 2 conjuntos (o giz é necessário). Ler PEQUENO pelo desenho (o ponto do meio) como UM não fecha numa
  resposta errada: deixa em dúvida.
- **Testar à força.** 20 conjuntos; cada erro ~15 s e a conta dos boatos daquele conjunto (como na s7).
- **A história** (`textos.md` §3): as tábuas da linha 1 com CONFIRMADO, a tábua mais velha (o achado de CRIME), a vaga vazia (folha p23). **As
  frases do puzzle ficam em tábuas de outra forma** (molduras talhadas perto dos braseiros), longe das estantes: a tábua de história nunca é pista.
- **Cenógrafo.** O QUATRO visivelmente o menor dos seis; a tábua lisa reconhecível como lisa (a moldura sem nada dentro).

### s11 · O Mirante dos Pesos · respiro 2 · área livre
- **O que é.** Uma galeria alta que dá para o **salão de pesos** lá embaixo, por onde passam as salas 12 a 16 (de cima se veem as portas delas; uma
  ainda sem título, a da s16, que o Escrivão escreve na s15, `HISTORIA.md` F2). **No caminho:** a **Balança grande** (o achado de PENA, `textos.md`
  §4) e a folha **p24**, perto dela.
- **Segredo:** a constelação **C8** (gema 2), camada 2: volta-se depois da s13 (3.2). **Furo:** um dos 4 da face 4.
- **Cenógrafo.** O mural da Balança grande longe de qualquer coisa de puzzle; a lousa de placas velha da C8 no salão de baixo, vista inteira do
  parapeito; os riscos de contagem a giz no parapeito (a pista da C8).

### s12 · A Lacuna · nível 7 · Fogo + Peso + giz · `verify_c2_lacuna.mjs`
- **A ideia.** A 1ª ORDEM que o jogador completa: uma frase talhada, CONFIRMADA, com duas casas lisas, «PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO». O giz
  escreve nas casas; o Fogo acende a frase (soquete); acesa, a Casa FAZ o que ela diz: ergue do prato as pedras com esses NOMES. Casa que não nomeia
  exatamente uma pedra não faz nada e o giz dela desbota (é boato).
- **A forma.** Uma balança: no prato da ESQUERDA cinco pedras com o número talhado (o nome): um GRANDE «UM», um GRANDE «QUATRO», e três pequenos
  «DOIS», «TRÊS», «CINCO». O prato da DIREITA tem o encaixe do dado e, em cima, um PEQUENO numa corda («ACENDER UM»). IGUAL talhado no poste.
- **Solução.** 1) Escrever **UM** e **QUATRO** nas casas. 2) Acender a frase: a Casa ergue os dois grandes. 3) Queimar a corda do pequeno de cima da
  direita: ele cai no prato. 4) O dado de Peso no prato da direita: 1 + 1 + 1 = 1 + 2, IGUAL.
- **Dedução?** Escrever GRANDE não serve (há dois). Quem quer tirar «os de peso dois» escreve DOIS e vê subir uma pedra **pequena** (a que se
  chama dois). Sem a corda não dá: o Fogo entra duas vezes.
- **Testar à força.** 168 combinações; cada erro ~25 s (reescrever, acender, queimar, pesar), escuro, as pedras voltam e o giz é apagado.
- **Palavras.** PEGAR (cap. 1, o dado no Vestíbulo e a C-Bib), PEDRA (s5), E (s4, s7), os números e GRANDE/PEQUENO (cap. 1).
- **Segredo:** a folha **p25** (3.5).

### s13 · A Lousa de Giz · nível 7 · Fogo + Peso + giz · `verify_c2_lousa_giz.mjs`
- **A ideia.** A grade de placas da s5 de novo; agora as LINHAS: o giz risca no chão de uma placa a outra, e a Casa lê o risco como a canaleta
  queimada do Fio de Fogo (verbo = pontos e linhas; número = só pontos).
- **O que se lê.** «ACENDER DOIS» e, sobre o arco, o glifo **JULGAR** (o poste e o travessão de uma balança: as linhas 1-7 e 3-5, o centro vazio).
  Ao lado, um mural: uma balança com um dado num prato, e o glifo JULGAR embaixo: **o achado de JULGAR** (o `textos.md` §4 o punha na s18; ver a
  seção 3.6, item 5).
- **Solução.** 1) Queimar a barra 3-7 e a barra 1-7 (as duas põem pedra no 7). 2) O dado de Peso na placa 5. 3) Com o giz, riscar no chão 1-7 e
  3-5 (passando por cima da placa do meio, que fica em cima).
- **Dedução?** A cruz de PONTOS (1, 3, 4, 5, 7) é MAIS, a da Ponte de Madeira; a de LINHAS, com o centro vazio, é JULGAR: 7 jeitos de queimar dão os
  pontos de MAIS (a trinca do meio é a isca), e com as linhas por cima a Casa não lê nada.
- **Testar à força.** 150 combinações de cordas e dado, e as linhas por cima; cada erro: escuro, as pedras sobem, o giz do chão é apagado.

### s14 · O Móbile · nível 8 · Fogo + Peso + giz · `verify_c2_movel.mjs` (novo)
- **A ideia.** Uma balança pendurada em outra, e a palavra nova COLOCAR. A viga de cima tem, na ponta esquerda, a viga de baixo (pratos P e Q) e, na
  direita, o prato R. Fica tudo nivelado quando P = Q e P + Q = R.
- **A forma.** P: dois GRANDE presos, e um GRANDE numa corda em cima. Q: um GRANDE preso, e um GRANDE numa corda em cima. R: um GRANDE preso, um GRANDE
  numa corda em cima, um GRANDE pendurado **embaixo** do prato numa corda (queimar = ele cai no chão), e um **funil** com três PEQUENOS à vista sobre
  ele, com «COLOCAR ▢ PEQUENO CONFIRMADO». Na entrada, a **demonstração**: um funil sobre um prato vazio, com «COLOCAR UM PEQUENO CONFIRMADO» já escrito
  e brasa no soquete: acesa, cai um pequeno (ensina COLOCAR e a quantidade, sem custo). As vigas ficam travadas até o dado de Peso descansar num prato.
- **O que se lê.** A porta: «IGUAL TODOS CONFIRMADO» (proposta; **[narrador]** confere). Um IGUAL talhado em cada eixo.
- **Solução.** 1) Queimar a corda de CIMA do Q (Q fica com 4). 2) Queimar a corda de CIMA do R (R fica com 4). 3) Escrever **DOIS** na casa do funil
  e acender a frase: caem dois pequenos no R (6). 4) O dado de Peso no prato **R**: 8. P = Q = 4, P + Q = R = 8; os pinos saem, as vigas assentam, os
  dois IGUAL acendem.
- **Dedução.** O P não se mexe com nada útil (4); então o Q tem de chegar a 4 e o R a 8. O Q só sobe com a corda de cima (+2) ou com o dado (+2). Com o
  dado no Q, o R precisa de 8 e, com o funil inteiro, só chega a 7: então a corda do Q, e o dado vai no R: 2 + 2 + 2 + DOIS = 8.
- **Armadilhas.** A corda de cima do P (o único prato que já está certo); a corda de baixo do R («queimar tudo»); o dado no Q (o mais leve: a 1ª
  impressão); escrever TRÊS («tudo o que o funil tem»). Quem chega da s12 com «número = nome» procura o pequeno chamado DOIS e não acha número
  nenhum nos pequenos do funil: a frase só tem uma leitura (e a demonstração da entrada já a mostrou).
- **Testar à força.** 192 combinações; ao acaso, ~96 tentativas de ~21 s (mais de 30 min). **O erro mostra qual viga e para que lado**: os pinos saem,
  as vigas pendem (MAIS/MENOS nos pratos), e só então o escuro (de 191 erros, 47 acertam só a de baixo e 4 só a de cima).
- **Palavras.** COLOCAR (demonstração, aqui), PEQUENO e os números (cap. 1), IGUAL, TODOS (cap. 1).
- **Cenógrafo.** As duas vigas e o prato R legíveis de um ponto só (o jogador precisa ver as três cargas juntas); cordas de cima e de baixo bem
  diferentes; o funil com as três pedras à vista; a demonstração perto da entrada e longe do móbile.

### s15 · A Balança que Fala · nível 8 · Fogo + Peso + giz · `verify_c2_cestos.mjs` (novo)
- **A ideia.** Pesos que não se veem: quatro cestos de ferro **fechados**, iguais por fora, cada um com o número talhado (o nome), pendurados em
  cordas sobre o prato PENA de uma balança grande. No prato CRIME, um cesto grande fechado, o próprio CRIME. **Só as frases dizem quanto pesam.** É a
  regra da fileira que fecha o capítulo (s15 regra, s17 torção, s18 reprise). E o momento de história: o Escrivão escreve, do alto, o título da
  porta da s16 (`HISTORIA.md` E3, força 1 prevista; sem fala).
- **O que se lê.** Porta: «ACENDER DOIS» (duas cordas) e «PENA IGUAL CRIME CONFIRMADO». Talhado no cesto do CRIME: «CRIME IGUAL DOIS GRANDE». Nas
  paredes (confirmadas): «DOIS IGUAL TRÊS PEQUENO» (numa tábua **lisa**: o giz lê) · «UM IGUAL QUATRO E PEQUENO» · «UM E TRÊS IGUAL DOIS». O
  travessão fica travado até o dado de Peso descansar num prato.
- **Solução.** 1) Esfregar o giz na tábua lisa. 2) Queimar as cordas dos cestos **TRÊS** e **QUATRO** (caem no prato da PENA). 3) O dado de Peso no
  prato da **PENA**: 1 + 1 + 2 = 4 = o CRIME.
- **Dedução.** DOIS pesa 3 (três pequenos). UM + TRÊS = DOIS = 3, e UM = QUATRO + 1 ≥ 2: UM = 2, TRÊS = 1, QUATRO = 1. Duas cordas + o dado = 4: só
  TRÊS e QUATRO com o dado na PENA. (Pesos únicos, para qualquer peso de 1 a 9.)
- **Armadilhas.** O número como peso (TRÊS = 3, QUATRO = 4) leva a «DOIS e QUATRO com o dado no CRIME»: a PENA sobe à vista. Ler «DOIS IGUAL TRÊS
  PEQUENO» como «o cesto TRÊS e mais um» dá contradição (a gramática da s14 se paga aqui).
- **Testar à força.** 12 combinações; ao acaso ~6,5 tentativas de ~21 s (~2 min). Quem não lê nada e usa o lado que a balança pende como uma
  balança de medir precisa de 3 julgamentos aqui (é a sala-regra: o atalho é barato de propósito e encarece nas próximas; ver s18).
- **O erro ensina.** O travessão destrava e pende (MAIS no prato que desce, MENOS no que sobe), e só então o escuro; os cestos sobem.
- **Palavras.** PENA (s11), CRIME (s10), IGUAL, E (s4, s7), GRANDE, PEQUENO e os números.
- **Segredo:** a gema 3, no alto de onde o Escrivão escreveu (3.1).

### s16 · O Fio Pesado · nível 9 · Fogo + Peso + giz · `verify_c2_fio_pesado.mjs` (novo)
- **A ideia.** Sala de ESPAÇO (não de frases), a reprise do Fio de Fogo, das Gangorras e da Lousa de Giz juntos. Escrever **ESCREVER** (o verbo do
  giz, os pontos 2, 3 e 6 e uma linha só, 2-6, que passa por cima do braseiro do meio sem tocá-lo).
- **A forma.** Nove braseiros em grade, canaletas que descem num sentido só e gangorras (2-1, 2-5 e 3-4, IGUAL; 6-7, que PENDE para o 7). Mais dois
  braseiros de PAREDE, fora da grade: F à esquerda, com uma canaleta LONGA rente à parede até o 3 e uma **bica** IGUAL que manda o óleo para o 0 ou
  para o 6; G à direita, que alimenta o 5 e o 8 (a isca). As canaletas da grade levam ~1 s; as de parede, ~5 s. A Casa lê a grade quando o fogo para
  de correr; o que fica fora dela (F, G) não é lido.
- **O que se lê.** «ACENDER DOIS» e o glifo ESCREVER grande sobre o arco (o título que o Escrivão acabou de escrever na s15 é o mesmo glifo,
  ver os títulos).
- **Solução.** 1) Virar a gangorra 2-1 (para o óleo entrar no 2), a 3-4 (para entrar no 3) e a bica de F (para o 6), cada uma com o dado na ponta
  certa e recolhendo. A 2-5 fica como está. 2) Acender o braseiro **2**. 3) Acender o braseiro de parede **F**: o fogo começa a descer pelas duas
  canaletas longas. 4) Enquanto ele desce (~5 s, a chama correndo rente à parede é o relógio que se vê), pôr o dado de Peso na ponta do 6 da
  gangorra 6-7: o 6 acende e não vaza para o 7. 5) Com o giz, riscar 2-6 no chão (antes ou depois). A Casa lê ESCREVER.
- **Dedução.** (1) A linha de ESCREVER é longa e passa pelo 4, que fica apagado: fogo nenhum a risca, é do giz; então **nenhuma canaleta da grade
  pode queimar**. (2) Três pontos com duas ignições: um braseiro de parede acende dois por fora da grade. (3) Toda saída de óleo dos três pontos tem
  de estar virada para eles. (4) A gangorra que pende não se segura ANTES de acender (o dado é preciso na mão), mas se segura DEPOIS: o fogo de F
  leva 5 s para chegar ao 6.
- **Armadilhas.** «Fogo no centro» (a lição do Fio) acende metade da grade; «virar tudo» (a 2-5 também) faz o 2 vazar para o 5; acender dois dos
  três pontos deixa o terceiro apagado; sem o dado na 6-7, o fogo de F chega ao 6 e escorre para o 7 e o 8, à vista.
- **Testar à força.** 1760 combinações (pares de ignição, quatro gangorras, segurar ou não); cada erro: escuro, 4 s de frio, e virar as gangorras de
  novo (3 idas). Testar uma gangorra por vez não responde nada sozinho.
- **Tempo justo.** A janela é a canaleta longa, que se vê acesa o tempo todo; o erro de execução (chegar tarde à 6-7) se vê como o fogo
  escorrendo para o 7, não como «ideia errada». **[motor]** O relógio só começa quando a cena do dado queimando termina. **[cenógrafo]** a gangorra
  6-7 a no máximo 3 m do F.
- **Palavras.** ACENDER, DOIS (cap. 1).
- **Segredo:** a folha **p26** (3.5). Sem furo de luz (o segredo pede o escuro inteiro).

### s17 · O Ensaio · nível 9 · Fogo + Peso + giz · `verify_c2_cestos.mjs` (novo)
- **A ideia.** A s15 com boatos e a lei da Lei Pequena: o ensaio do fim (o Pedro aprovou o ensaio Memória → Tribunal, §91). Quatro cestos fechados,
  o CRIME fechado.
- **O que se lê.** Porta: «ACENDER DOIS» e «PENA IGUAL CRIME CONFIRMADO». No CRIME: «CRIME IGUAL CINCO PEQUENO». Confirmadas: «UM E TRÊS IGUAL DOIS»
  · «DOIS IGUAL TRÊS PEQUENO». Boatos: «QUATRO IGUAL UM E PEQUENO» · «UM IGUAL PEQUENO» · «TRÊS IGUAL GRANDE». Lei: «UM BOATO IGUAL VERDADE».
- **Solução.** Queimar os cestos **UM** e **TRÊS** e o dado de Peso no prato da **PENA**: 2 + 1 + 2 = 5.
- **Dedução.** DOIS = 3, então UM + TRÊS = 3. Com isso, «UM IGUAL PEQUENO» e «TRÊS IGUAL GRANDE» dizem a mesma coisa (como os dois boatos do
  Tribunal): os dois verdadeiros ou os dois falsos. A lei (um só) os derruba: UM ≠ 1, então UM = 2, TRÊS = 1, e o verdadeiro é «QUATRO IGUAL UM E
  PEQUENO»: QUATRO = 3. Duas cordas e o dado = 5: UM e TRÊS com o dado na PENA, e só.
- **Armadilhas.** «Boato é mentira» e «boato é verdade» não decidem; o número como peso dá duas respostas erradas, que a balança desmente (uma
  desce, outra sobe).
- **Testar à força.** 12 combinações (~2 min ao acaso). Quem não lê e pesa com os erros: 5 julgamentos aqui (~2 min); 8 se a Casa não mostrasse o
  lado. Quem lê só as confirmadas e pesa: 1.
- **O que se vê.** De uma grade no fundo da s17, a Balança grande da s18 lá embaixo, inteira (o objetivo à vista antes de chegar; a frase lisa do
  CRIME não se lê dali).
- **Segredo:** a folha **p27** (3.5).

### s18 · A Balança Grande · nível 10 · Fogo + Peso + giz · `verify_c2_cestos.mjs` (novo) · o altar do Eco
- **A ideia.** O fim do capítulo: cinco cestos fechados, o CRIME fechado com a frase **lisa** (o peso do crime, só o giz lê), três confirmadas, quatro
  boatos e a lei DOIS. A balança grande do mural da s11, em pedra e bronze.
- **O que se lê.** Porta: «ACENDER DOIS» e «PENA IGUAL CRIME CONFIRMADO». No CRIME, liso: «CRIME IGUAL QUATRO GRANDE». Confirmadas: «DOIS E CINCO
  IGUAL UM» · «UM IGUAL CINCO E PEQUENO» · «TRÊS IGUAL CINCO». Boatos: «CINCO IGUAL DOIS E PEQUENO» · «DOIS E CINCO IGUAL QUATRO» · «CINCO IGUAL
  QUATRO E PEQUENO» · «DOIS IGUAL QUATRO». Lei: «DOIS BOATO IGUAL VERDADE».
- **Solução.** 1) Esfregar o giz no cesto do CRIME: ele pesa 8. 2) Queimar as cordas dos cestos **UM** e **QUATRO**. 3) O dado de Peso no prato da
  **PENA**: 3 + 3 + 2 = 8. O travessão assenta, o IGUAL do fiel acende e, em vez de abrir a porta, **a pedra do altar racha** (o ritual do Tribunal,
  `DESIGN.md` §77; `textos.md` §5). Empurrar, pôr o dado, a cena do Eco, a linha 2 a giz no tampo.
- **Dedução.** As duas primeiras confirmadas dão DOIS = 1 (UM = DOIS + CINCO = CINCO + 1). Os boatos, com isso: «CINCO = 2», «QUATRO = UM», «CINCO =
  QUATRO + 1», «QUATRO = 1». O 2º e o 3º não podem ser verdade juntos; o 4º com o 2º daria CINCO = 0; o 4º com o 3º ou com o 1º arrasta um terceiro
  verdadeiro. Sobra: CINCO = 2 e QUATRO = UM = 3 (e TRÊS = CINCO = 2). Duas cordas e o dado = 8: UM e QUATRO com o dado na PENA.
- **Armadilhas.** Sem esfregar a lisa, nenhuma decisão segura; «boato é mentira» e «boato é verdade» não decidem; o número como peso dá «DOIS e
  QUATRO» ou «UM e CINCO» (as duas fazem a PENA subir à vista).
- **Testar à força.** 20 combinações; ao acaso ~10,5 tentativas de ~21 s (~4 min). **O atalho de quem não lê** (pesar com o lado que a balança
  pende a cada erro, o melhor jogador possível, supondo cestos de 1 a 3): 8 julgamentos nesta sala (~3 min); 15 se a Casa não mostrasse o lado.
  **[DECIDIR 3].**
- **Por que o CRIME é fechado** (correção desta rodada): na 1ª versão o CRIME tinha quatro GRANDE à vista; o verificador mostrou que o tamanho
  entregava a resposta a quem não lê (8 só se faz com dois cestos «cheios»; o atalho saía em ~4 julgamentos). Fechado, o peso do crime também só se
  lê, e a frase lisa amarra o giz ao fim do capítulo.
- **A saída** (a pendência do narrador): ver 3.6, item 4.
- **Palavras.** Todas já ensinadas; a linha 2 («PENA IGUAL CRIME BOATO») se lê inteira aqui.

### Os títulos dos autos (sugestão; o `narrador` decide; os respiros não têm)
| s | título | lê? | por quê |
|---|---|---|---|
| 1 | PLACA | lê (a frase da porta acende) | a 1ª coisa que o Peso faz |
| 2 | IGUAL | lê | (F2: títulos com IGUAL e PENA nas s1 a s3) |
| 3 | PENA | depois (s11) | a laje que pende, sem dizer de quê |
| 5 | PEDRA | lê (rótulo na sala) | |
| 6 | FAZER | depois | o glifo que a sala escreve |
| 7 | CONTAR | depois | a Casa conta os boatos no erro; a mania dela |
| 8 | PONTE | depois (cap. 5) | |
| 10 | CRIME | lê (a tábua mais velha) | |
| 12 | NOME | lê se viu o Museu | o nome não é o peso |
| 13 | JULGAR | lê (o mural ao lado) | |
| 14 | COLOCAR | lê (a demonstração) | |
| 15 | DIZER | lê (cap. 1) | a balança que fala |
| 16 | ESCREVER | lê | é o que o Escrivão escreve, do alto, na s15 |
| 17 | DE NOVO | depois (cap. 3) | o ensaio; e o Eco que chega na sala seguinte |
| 18 | SENTENÇA | lê (cap. 1) | |

---

## 3. Segredos

Dez segredos, como no capítulo 1 em proporção: **7 folhas dela** (p19, p21, p22, p23, p25, p26, p27) e **3 gemas**. Toda anomalia está à vista;
nenhum segredo trava nada; os dois no caminho (p20 na s4, p24 na s11) não são segredo.

### 3.1 As gemas (3; `gems.ts` ganha três ids do capítulo 2, as 4ª a 6ª do jogo, que fecham a face 3 do dado do caderno)
| gema | onde | camada | como | ferramentas |
|---|---|---|---|---|
| **c7** | s4, A Casa das Máquinas | 1 (notar) | a constelação C7 (3.2) | Fogo + Peso |
| **c8** | s11, O Mirante dos Pesos | 2 (voltar depois da s13) | a constelação C8 (3.2) | as três |
| **esc** | s15, a borda alta de onde o Escrivão escreveu o título | 2 (a lição de subir da s3 e da s9) | uma laje em contrapeso sobe até a borda: laje GRANDE + PEQUENO contra cesto GRANDE (pende). O jogador PISA na laje, posiciona o dado no cesto, que fica ao lado, ao alcance (4 contra 3: ela sobe com ele). Lá em cima, a gema no nicho da parede, onde o giz dele ainda solta pó. Recolhido o dado, a laje cai; desce-se pulando (a borda tem 3 m: altura de queda sem punição, como a beirada do Mirante guardado) | Peso |
A gema na borda do Escrivão não junta nada dela com ele (a gema não é dela): força 0. A folha p26 fica longe dali de propósito (3.5).

### 3.2 As constelações do capítulo 2 · `verify_c2_constelacoes.mjs` (novo)
A regra de sempre (rachaduras frias, o braseiro que sobe e fica, acendê-lo abre o nicho) e a evolução do `PUZZLES_PROPOSTAS.md` §3c: no capítulo 2 a
constelação pede o Peso e, depois do meio, o giz. O C7 do §3 («as colunas do Vestíbulo, com o Peso») muda de lugar: pôr postes com contrapeso no
Vestíbulo do cap. 1 mexeria na arte e na planta de uma sala pronta, e a máquina de peso é da arquitetura do cap. 2 **[DECIDIR 7]**.
- **C7 · s4 · IGUAL.** Nove postes de tocha em grade no salão de baixo, vistos do patamar; duas VIGAS com canaleta cruzam por cima da fileira do fundo
  (0-2) e da frente (6-8). Uma tocha só conta na altura das vigas. Os postes 0 e 8 estão afundados, cada um numa corrente com cesto: o do 0 é IGUAL
  (o dado no cesto o sobe e ele fica), o do 8 PENDE. A pista: as duas vigas paralelas são as duas barras do IGUAL, o glifo que o jogador vê na face
  do dado desde o altar; os dois postes afundados são a anomalia. **Solução:** dado no cesto do 0, recolher (fica em cima); acender as tochas 0, 2 e
  6; acender a do 8 lá embaixo; o dado no cesto do 8: o poste sobe com a chama, a viga da frente pega fogo, o braseiro sobe das rachaduras frias;
  recolher (o 8 desce, o braseiro fica) e acender o braseiro: o nicho abre com a gema. **Prova:** com as quatro tochas dos cantos, só os dois postes
  em cima escrevem; as vigas só desenham as linhas de uma palavra; o QUATRO (a resposta-hábito do cap. 1, os mesmos cantos) não se escreve aqui,
  porque a viga risca a linha.
- **C8 · s11 · CONTAR** (camada 2). No salão de baixo, uma lousa de placas 3×3 velha, com pesos em cordas (a regra da s5) e o risco de giz como
  linha (a regra da s13). A pista: no parapeito, riscos de giz de alguém que contava, duas barras e um ponto, na disposição do glifo (o PENA do mural
  não serve: tem moldura, e placa não faz moldura). **Solução:** queimar a barra 0-1 e a barra 6-7, o dado na placa 5, riscar com o giz 0-6 e 1-7
  (por cima das placas 3 e 4, que ficam em cima). **Prova:** um jeito só; o dado é o ponto sozinho; as pedras do 3, do 4 e a barra 3-4 são iscas;
  com esses cinco pontos, uma palavra só.
- A C-Bib (PEGAR, cap. 1) continua na Biblioteca como está.

### 3.3 Os furos de luz da face 4 (4)
Quatro furos redondos, um por sala, nas salas **s4, s7, s11 e s14**. **Pedido para a planta [cenógrafo]:** no mapa do caderno do capítulo 2, as
quatro têm de cair nos **quatro cantos de um quadrado** (a face 4), de preferência em volta da Biblioteca. Nenhum ilumina coisa de puzzle (na s7,
longe dos braseiros e da placa; na s14, longe do móbile). Fora da conta: a s16 (o segredo pede o escuro inteiro) e a s18. Os «furos estreitos» de
`peso.ts` (`narrowHole`) contam como furo redondo: só essas quatro salas os usam.

### 3.4 O Museu que pesa nomes (s9, térreo, opcional) · `verify_c2_elevador.mjs`
- **A regra.** Com o marco `peso`, cada pedestal do Museu ganha em cima uma balancinha (a balança, 1.2: IGUAL volta ao meio): num prato o objeto, no
  outro uma plaquinha com o nome talhado. **O nome pesa igual à coisa**: todos ficam no meio. Nos pratos, pequeno, o rótulo **COISA** (o do objeto)
  e **NOME** (o da plaquinha); no lintel da entrada, «**NOME IGUAL COISA CONFIRMADO**», com os pedestais em equilíbrio logo embaixo (a resposta à
  pendência do narrador: NOME e COISA se ensinam ali mesmo, por rótulo, e IGUAL por demonstração).
- **As duas exceções que se veem.** O pedestal **CHAVE vazio** (o dela) pende para o nome, sempre: nada o equilibra (o dado também não: pende para o
  outro lado). E o pedestal **DADO** está sem o dado de pedra: ele rolou e se partiu no chão, ao pé do pedestal, quando a Casa tremeu no altar do
  Tribunal **[cenógrafo]**: o prato do objeto vazio, o do nome pende.
- **Solução.** Pôr o SEU dado (Peso) no prato vazio do DADO: pesa como o dado de pedra, fica no meio; o Museu inteiro está no meio, menos a chave
  vazia, e o nicho da folha **p22** abre (a folha da chave, força 1). O puzzle não depende da chave vazia (é a exceção que se vê), como pede B10.
- **A laje das pegadas (VOCÊ, §113)** fica como está: não é pedestal e não pesa (a Casa não pesa gente).

### 3.5 As folhas dela em segredo (onde e como; os textos são do `textos.md` §1)
| id | onde | camada | a anomalia e o gesto |
|---|---|---|---|
| **p19** | s3, fundo do poço A | 1 a 2 | do alto, o reflexo de uma luz na água do fundo, embaixo da borda da entrada. Com a laje A em cima (o IGUAL), o jogador **pisa nela** (nada acontece: a Casa não pesa gente) e posiciona o dado aos pés: ela desce com ele até o fundo. Lá, o nicho com a folha («Pisei numa placa e nada. Pus o dado e ela desceu.») e uma escadinha de serviço que sobe até uma grade na parede da entrada, que só abre por dentro. O poço B também tem escadinha (ninguém fica preso), sem nicho. Verificado em `verify_c2_contrapeso.mjs`. |
| **p21** | s7, num canto | 1 | duas placas lado a lado embaixo de um nicho fechado; numa delas, um **dado de pedra**, frio, sem rosto, afundando-a; a outra vazia. O dado de Peso na placa vazia, **do lado do de pedra**: o nicho abre (as duas placas juntas). As duas são menores que a placa do julgamento e ficam longe dela **[cenógrafo]**, para ninguém confundir. «Pus o meu do lado. Ficou quieto muito tempo.» Ensina, de graça, que duas placas juntas pedem dois pesos (semente para o Eco do cap. 3). |
| **p22** | s9, o Museu | 1 | 3.4. |
| **p23** | s10, a vaga vazia de uma estante | 1 | uma ala do Arquivo escura demais para ver, com um **soquete frio** na ponta da estante (a gramática do cap. 1: soquete frio = acendível, a Casa não anuncia). Aceso, a ala clareia e mostra a única vaga vazia entre as tábuas, com a folha nela. |
| **p25** | s12, num canto | 1 (depois de resolver a sala) | uma frase talhada pequena, «PEGAR PEDRA ▢ CONFIRMADO», com a casa lisa manchada de um giz velho apagado (o nome que sumiu). Num nicho com grade, uma pedra pequena sozinha, com UM talhado, sobre uma placa. Escrever UM (ou PEQUENO: é a única) e acender: a Casa ergue a pedra, a placa sobe e a grade abre. |
| **p26** | s16, perto da entrada | 2 (errar de propósito, O Escuro do cap. 1) | no escuro de uma punição, a **cal** no chão contorna uma laje que parece chão: é uma placa. O dado de Peso nela: ela afunda e um nicho abre na parede ao lado. Longe da borda do Escrivão (3.1), para a folha de força 1 não ficar ao lado dele. |
| **p27** | s17, num desvio antes da grade que dá para a s18 | 1 a 2 | uma tábua lisa com soquete frio; esfregada com o giz, mostra «ABRIR PEDRA CONFIRMADO» (a lição da Antecâmara Fria: a moldura mostra a frase, a Casa obedece); acesa com o Fogo, a pedra do nicho corre. Ao lado, talhada, a tábua «CONDENADO CRIME ?» (como a da Ala das Pedras): «Nem a pedra sabe. Ela também pergunta.» |

### 3.6 As respostas às pendências do narrador (`textos.md`)
1. **O lugar dos segredos e das gemas:** 3.1 e 3.5. Mudanças nas sugestões dele: p19 na s3 (ele sugeriu s2 ou s3); p21 na s7 (ele sugeriu s5 a s8);
   p25 na s12; p26 na s16; p27 na s17. As gemas: C7 (s4), C8 (s11), a borda do Escrivão (s15).
2. **O jogador em cima de uma placa não a afunda:** confirmado e virou regra do capítulo (1.4, item 1). Hoje já é assim no código (`onPlate` em
   `fire.ts` só olha o dado); `verify_c2_placa.mjs` prova a regra. A p19 vale.
3. **A frase do Museu:** «NOME IGUAL COISA CONFIRMADO», no lintel; NOME e COISA rotulados nos dois pratos de cada pedestal (3.4).
4. **A saída da s18 (o 3º balão do dado):** proponho **«PLACA»**, como no Tribunal: depois do altar, a porta da s18 é a placa de sempre e o dado
   olha para ela. Motivo: o Eco é «repetir a última ação» (`HISTORIA.md` F3) e a regra dele ainda não está projetada; uma demonstração inventada agora
   amarraria o capítulo 3. Quando a gramática do Eco existir, a saída pode virar a demonstração de um passo dele (por exemplo, duas placas juntas, a
   p21 já planta a ideia) **[DECIDIR 8]**.
5. **JULGAR** foi para a **s13** (o mural ao lado da porta da Lousa de Giz, que já pedia uma figura da balança com o dado para o glifo copiado). O
   relevo da s18 que o narrador escreveu continua, como reforço, sem ser o achado **[narrador]**.
6. **PEDRA** tem rótulo no cap. 2 (as pedras da s5): a fala «eu pedra» do dado pode entrar.
7. **E** precisava de achado (não existe no cap. 1 e a s7 o exige): o relevo da s4 **[narrador]**.
8. **ECO** acende no fundo do nicho do altar da s18 (efeito), como o narrador propôs: no vocabulário, ECO passa ao cap. 2.

### 3.7 A régua de adivinhar cedo (E2)
Nenhum puzzle nem segredo deste projeto mostra algo dela junto do Escrivão. Entram na tabela E3, com a força: p22 (1, já prevista), p26 (1, já
prevista, e longe da borda dele de propósito), a cena da s15 (1, prevista). Nenhuma frase de puzzle diz quem é alguém, e nenhuma empurra um final
(nem NÃO, nem DE NOVO como verbo de frase, nem LANÇAR).

---

## 4. A ordem no mundo (rascunho para a planta do capítulo 2 **[cenógrafo]**)

- **Entrada.** A saída do Tribunal (sala 24, no térreo, x ≈ 40, z ≈ 118) hoje termina na luz do fim do capítulo. O capítulo 2 começa depois dela:
  uma escada de carga desce (o peso desce, §9 da direção de arte) a um **subsolo fundo**, abaixo do subsolo do cap. 1. A 1ª sala, A Placa, é a
  primeira com a cara do capítulo.
- **A 1ª metade (s1 a s8)** dá a volta por baixo do capítulo 1, de sul para leste: s1 a s3 em fila descendo; a s4, A Casa das Máquinas, é o meio da
  volta (é dela que saem as correntes que se ouvem longe, `som.md`); s5 a s8 sobem de novo para o norte. A s8 (as Pontes Levadiças) termina num
  poço que sobe.
- **A volta à Biblioteca (s9).** O poço da s8 sai no térreo da Biblioteca por uma porta que no cap. 1 estava fechada (a sugerir pelo cenógrafo,
  sem mexer nas alas que existem). O elevador no canto do Átrio leva ao 2º andar (a galeria em volta do vão, a cena do giz). A Biblioteca é o
  centro do mapa do cap. 2 como foi do cap. 1.
- **O 2º andar (s10, s11).** Do 2º andar sai o Arquivo Alto (sala própria, colada na galeria) e dele o Mirante dos Pesos, uma galeria alta sobre o
  **salão de pesos**: um poço largo ao lado da Biblioteca, de onde se veem as portas das salas 12 a 16, uma delas sem título.
- **A 2ª metade (s12 a s18)** desce pelo salão de pesos: s12, s13 e s14 em volta dele; a s15 tem a galeria alta de onde o Escrivão escreve o título
  da porta da s16, e essa porta é a mesma que se via sem título do Mirante; s16 e s17 descem; a s17 tem uma grade de onde se vê a Balança grande da
  s18 lá embaixo; a s18 é o fundo do capítulo.
- **O que se vê de onde (Outer Wilds: o objetivo à vista):** da s1, por uma grade, a roda grande da s4; do 2º andar, o vão do Átrio (cap. 1); do
  Mirante, o salão de pesos e a porta sem título; do chão da s15, a borda alta (a gema); da s17, a Balança grande.
- **Atalhos de volta** (área livre): o elevador da Biblioteca fica funcionando nos dois sentidos depois de usado (a manivela); da s18, uma escada de
  serviço volta ao salão de pesos.
- **A face 4 no mapa:** s4, s7, s11 e s14 nos cantos de um quadrado (3.3).

---

## 5. Os verificadores (rodados nesta rodada)

**Novos:** `verify_c2_placa` (s1), `verify_c2_movel` (s14), `verify_c2_cestos` (s15, s17, s18), `verify_c2_fio_pesado` (s16),
`verify_c2_constelacoes` (C7, C8), `verify_c2_vocabulario` (o ensino da língua do capítulo inteiro, lendo o capítulo 1 do `verify_vocabulario.mjs`).
**Ampliado:** `verify_c2_contrapeso` (o segredo da p19). **Os outros nove** da rodada anterior não mudaram.

Resultado (`for f in tools/verify_*.mjs; do node $f; done`): **todos os 38 terminam em OK** (os 16 do capítulo 2 e os 22 de antes, inclusive o
`verify_i18n` e o `verify_vocabulario`). Nenhum arquivo do jogo foi tocado.

Os números que importam, de cada verificador:
| sala | combinações | testar à força | quem lê |
|---|---|---|---|
| s5 porta | 150 | mais de 10 min ao acaso | 1 |
| s6 | 72 | escuro + revirar a cada erro | 1 |
| s7, s10 | 20 conjuntos | ~15 s cada, e o erro mostra a conta | 1 |
| s8 | 38 estados mortos com rx | queimar a corda errada mata a sala | 1 |
| s12 | 168 | ~25 s cada | 1 |
| s13 | 150 | escuro e giz apagado | 1 |
| s14 | 192 | ~96 tentativas de ~21 s ao acaso | 1 |
| s15 | 12 | ~2 min ao acaso; pesar às cegas 3 | 1 |
| s16 | 1760 | escuro + 3 idas por erro | 1 |
| s17 | 12 | ~2 min ao acaso; pesar às cegas 5 (8 sem o lado) | 1 |
| s18 | 20 | ~4 min ao acaso; pesar às cegas 8 (15 sem o lado) | 1 |

---

## 6. Decisões para o Pedro

1. **As 18 salas** (seção 0), com a régua 1-2-3-R-4-5-5-6-6-6-R-7-7-8-8-9-9-10 e o fim em três salas de cestos fechados (regra, ensaio, final).
2. **A gramática do Peso** (1.2 e 1.4): o dado pesa como um GRANDE; a balança assenta no meio no IGUAL e a corrente fica onde está; a Casa não pesa
   gente; julgamento só com as peças travadas.
3. **O erro mostra o lado** na balança (s14, s15, s17, s18): recomendado (ensina quem leu e errou uma conta). Custo: quem não lê e usa a balança como
   medidor sai da s18 em ~8 julgamentos (~3 min); sem mostrar o lado, ~15. Alternativa: só o escuro, sem o lado.
4. **O CRIME fechado** nas s15, s17 e s18, com o peso dele dito por frase (na s18, lisa: o giz lê o crime). Correção desta rodada (ficha 18).
5. **COLOCAR** como a palavra nova da s14 e a regra «número antes da coisa = quantidade» (s14 e s15).
6. **ESCREVER** como o glifo da s16, e o título dela, o que o Escrivão escreve na s15.
7. **A C7 sai do Vestíbulo** (era o plano do §3 do `PUZZLES_PROPOSTAS.md`) e vai para a s4; a C8 escreve CONTAR, não PENA (PENA tem moldura).
8. **A saída da s18**: a placa de sempre («PLACA»), deixando a demonstração do Eco para quando a regra dele for projetada.
9. **JULGAR na s13** (o mural da Lousa de Giz), não na s18; **E** com achado na s4; **PEDRA** com rótulo na s5.
10. **O Museu no cap. 2:** a balancinha sobre cada pedestal, NOME e COISA nos pratos, a frase no lintel e o dado de pedra caído do pedestal DADO.
11. **Os furos da face 4** nas s4, s7, s11 e s14, e o pedido à planta de pô-las num quadrado.

---

## 7. O que fica para os outros
- **[cenógrafo]** As formas de cada ficha; o subsolo fundo e o salão de pesos; a escadinha de serviço dos poços da s3; a borda alta da s15; a grade
  da s17 para a s18; o Museu (balancinhas, dado de pedra caído); a mesa do escritório sem giz; a planta do capítulo e o quadrado dos furos; a
  leitura no PC e no celular de: as pedras da s2 (tamanho), o móbile inteiro de um ponto (s14), a canaleta longa da s16 (o relógio), as tábuas lisas.
- **[narrador]** A forma final das frases das portas e paredes (todas aqui são propostas de glifos já do léxico: PLACA, ABRIR, PORTA, IGUAL, DOIS,
  PEQUENO, ACENDER, PEDRA, COLOCAR, PEGAR, E, CRIME, PENA, TODOS, os números, CONFIRMADO, BOATO, NOME, COISA); a porta da s14 («IGUAL TODOS»); o relevo
  de E (s4); os riscos de contagem da C8; os títulos (2, fim); o 3º balão do altar da s18.
- **[motor]** 1.5. A ordem sugerida: `pesoFisica.ts` com balança, corrente e placa (s1 a s3); gangorra e canaleta que vira (s6); a casa lisa lida
  pelo giz (s12, s14); a linha de giz no chão (s13, s16).
- **[enigmista]** Quando as salas existirem: jogar a solução e os erros principais no navegador, medir os tempos (o 5 s da s16, os ~21 s por tentativa
  das salas de cestos) e passar o bloco do `verify_c2_vocabulario.mjs` para o `verify_vocabulario.mjs`.
