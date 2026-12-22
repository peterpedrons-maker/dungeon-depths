# Os nomes das salas, na voz dela (capítulos 1, 2 e 3) · PROPOSTA do `narrador` para o Pedro aprovar

> **Aprovado pelo Pedro em 12/12; aplicado** (inteira, como está; no cap. 3 fica «Todos Contra Mim», e a legenda do Vestíbulo não muda). Os caps. 1
> e 2 estão na tela (`src/story/roomnames.ts`); `HISTORIA.md` D3 e `src/story/autos.ts` em dia; os do cap. 3 são os nomes (e as chaves) da planta
> (`docs/cap3/planta.md`, `tools/planta/planta_cap3.py`) e entram em `roomnames.ts` com as salas. `DESIGN.md` §186.

> **Nada do jogo mudou.** Esta é só a lista para aprovar. Depois de aprovada, muda só o `Tx` da tela em `src/story/roomnames.ts` (as CHAVES em
> português ficam: planta, salvos, gemas, perguntas e autos continuam procurando a sala por elas), e se põem em dia `HISTORIA.md` D3 e o
> comentário de `src/story/autos.ts` (o «bate / não bate»). Conferido: nenhum outro texto de tela cita nome de sala (`grep` nos `T(...)`).

**O critério, em 3 linhas:**
1. Quem dá o nome é ela, presa, escrevendo no diário: um apelido, uma impressão do corpo (poeira, frio, vertigem), uma piada contra o medo, um
   pedaço do que ela escreveu ali. Nunca o que a sala pede, nem a peça da virada, nem nada do Escrivão, do dado ou dos furos.
2. Variado de propósito: substantivos curtos, frases de diário, uma pergunta só. Quanto mais fundo, mais curtos (ela escreve menos, como as folhas
   rareiam: F0). Nenhum começa por «Sala» (o cartão já diz «Sala 12 ·»), e nenhum repete a legenda que vem embaixo dele: os dois conversam.
3. Nos três idiomas, a voz e não a palavra: onde há trocadilho ou expressão, o inglês e o espanhol acham o deles (Pesar / Heavy Heart / Pesar;
   No Fundo / Deep Down / En el Fondo). Onde ela já escreveu a frase numa folha, o nome usa a mesma tradução da folha.

**Os fios que amarram a lista (sem ninguém dizer):** ela trata a Casa como uma casa (Na Fila, O Porão, Mesa para Quatro, Onde Dormi, A Cozinha;
no cap. 3, uma dona de casa recebendo fantasmas: Temos Visita, Ninguém em Casa, Fique à Vontade); brinquedos e escola no capítulo das balanças (O
Parquinho, O Móbile, Lição de Casa, Gaiola de Passarinho); teatro em volta do salão de pesos (A Plateia, O Ensaio, A Estreia); e as frases das
folhas dela (Embaixo da Luz, Gosto de Poeira, Lembrei de Cair, Duzentas e Poucas, Sempre Embaixo da Luz).

---

## Capítulo 1 · Fogo (24 salas)

| chave atual | nome atual na tela | nome novo pt | en | es | por quê |
|---|---|---|---|---|---|
| 1 · O Poço | O Poço | **Embaixo da Luz** | Under the Light | Debajo de la Luz | é a 1ª coisa que ele lê; minutos depois o relato diz «Acordei embaixo da luz» e o nome vira dela, sem ninguém dizer (mesma tradução do relato) |
| 2 · O Vestíbulo | O Vestíbulo | **Na Fila** | Waiting in Line | En la Fila | vestíbulo é onde se espera ser recebido; humor de quem espera a vez de ser julgada, e planta que veio gente antes (força 0) |
| 3 · A Lousa | A Lousa | **Acho Que Entendi** | I Think I Get It | Creo que Entendí | o «acho que» dela (p3, p17), escrito depois da 1ª lousa; lido na entrada, é uma piada antes do puzzle, e não diz o quê |
| 4 · O Fio de Fogo | O Balcão | **Contra Mim** | Against Me | Contra Mí | da p9 do segredo («Espero que não tenha sido contra mim»); medo, nada da mecânica; o Tribunal paga no fim (ele acendeu a Casa) |
| 5 · Os Nichos e a Cisterna | Os Nichos e a Cisterna | **Onde Dá para Respirar** | Room to Breathe | Donde Se Respira | o 1º respiro, com «Nada trancado.» embaixo; o inglês ganha o trocadilho com «room» |
| 6 · A Casa Escreve | O Relógio | **Tique-Taque** | Tick-Tock | Tic-Tac | a mesma impressão do Relógio (uma luz por vez, em laço), na boca dela; não diz que a lousa é mapa |
| 7 · A Chama Curta | O Portão | **Atrás das Grades** | Behind Bars | Tras las Rejas | o portão de grade da entrada lido como ela se sente: presa (a expressão existe nos três idiomas) |
| 8 · O Que a Casa Confirma | A Câmara Dupla | **As Gêmeas** | The Twins | Las Gemelas | apelido das duas câmaras; «Duas Vezes» (da p3) ficou de fora por apontar a comparação das frases, que é a aula da sala |
| 9 · Os Banhos Secos | Os Banhos Secos | **fica** | | | já é imagem dela, e «A água se foi. As palavras ficaram.» completa |
| 10 · O Pano | O Pano | **Gosto de Poeira** | A Taste of Dust | Sabor a Polvo | da p13 (dormiu ali, acordou «com gosto de poeira»); tira o pano, que é a peça da virada, do cartão |
| 11 · A Biblioteca | A Biblioteca | **Livros que Não Sei Ler** | Books I Can't Read | Libros que No Sé Leer | o centro do mundo pelo olhar de quem não lê; a legenda era «O Arquivo das Sentenças.» e dizia o que é; desde a revisão de 15/12 (DESIGN.md §220) é «Mais livros do que paredes.», e os autos (SENTENÇA) também |
| 12 · A Balança | A Balança | **Pesar** | Heavy Heart | Pesar | pesar é pesar e é luto (pt e es); o inglês leva o mesmo duplo em «heavy»; quase bate com os autos PENA (pena e pesar, dó e castigo, como na p1) |
| 13 · A Ponte de Madeira | O Fosso | **Lembrei de Cair** | I Remembered Falling | Recordé que Caía | da p16 (na beira do fosso ela lembrou da queda); passa a bater com os autos CAIR; é memória, não a ponte |
| 14 · A Ponte de Frases | A Ponte | **Não Olhe para Baixo** | Don't Look Down | No Mires Abajo | medo e humor; com a legenda «Embaixo, nada.» embaixo, vira piada sem dizer como a ponte se aguenta |
| 15 · A Galeria dos Condenados | A Galeria dos Condenados | **Aqui Morou Gente** | People Lived Here | Aquí Vivió Gente | camas, mesas e «Marcas de giz. Centenas.»: o alívio de achar gente, e ninguém lá; não diz «condenados» antes da hora |
| 16 · A Sombra | A Sombra | **Quem Está Aí?** | Who's There? | ¿Quién Anda Ahí? | a única pergunta da lista: no escuro, uma coisa de pé; a legenda responde «Uma pedra de pé.» |
| 17 · O Escuro | A Alcova | **A Toca** | The Burrow | La Madriguera | pequena, baixa, «Quente e pequena.»: um bicho entocado; nada do escuro (a virada) |
| 18 · A Lei Pequena | A Lei Pequena | **fica** | | | é o erro dela, pago pela p6, pela p17 e pelo título UM (`HISTORIA.md` D3) |
| 19 · A Escadaria | A Escadaria | **Janelas de Mentira** | Pretend Windows | Ventanas de Mentira | as janelas pintadas do poço da escada; «de mentira» é de brincadeira e é mentira; «Muitos degraus.» fica embaixo |
| 20 · O Fogo que Corre | Os Terraços | **Jardim de Pedra** | Stone Garden | Jardín de Piedra | as nove plataformas em degraus vistas como canteiros sem planta; nada do fogo nem do tempo |
| 21 · O Claustro do Vento | O Claustro | **Quase Lá Fora** | Almost Outside | Casi Afuera | o céu aberto, e embaixo «O céu, longe demais.»: esperança e desânimo; nada do vento |
| 22 · A Antecâmara Fria | A Antecâmara Fria | **fica** | | | decidida (`DESIGN.md` §164); «fria» é o lugar, depois do Claustro |
| 23 · A Memória da Casa | A Encruzilhada | **Trevo sem Sorte** | Unlucky Clover | Trébol sin Suerte | o salão com três câmaras em volta é um trevo de três folhas, o que não dá sorte; humor de quem se perde |
| 24 · O Tribunal dos Rumores | O Tribunal dos Boatos | **fica** | | | decidido pelo Pedro; «boato» é a palavra dela em todas as folhas |

## Capítulo 2 · Peso (18 salas e o Poço de Carga)

| chave atual | nome atual na tela | nome novo pt | en | es | por quê |
|---|---|---|---|---|---|
| C · O Poço de Carga | O Poço de Carga | **Descendo** | Going Down | Bajando | o que se diz num elevador; com «Agora a carga sou eu.» embaixo |
| s1 · A Placa | A Placa | **O Porão** | The Cellar | El Sótano | a 1ª sala embaixo do capítulo 1 (a casa tem porão); em pt, porão também é onde vai a carga do navio |
| s2 · Os Quatro Pratos | Os Quatro Pratos | **Mesa para Quatro** | Table for Four | Mesa para Cuatro | prato de balança lido como prato de comer: a mesa posta para ninguém; o que se vê, sem dizer o que se faz |
| s3 · O Contrapeso | As Rodas | **O Moinho** | The Mill | El Molino | as rodas e os poços pela impressão dela; não diz contrapeso nem elevador |
| s4 · A Casa das Máquinas | A Casa das Máquinas | **Onde Dormi** | Where I Slept | Donde Dormí | a coberta e a vela no descanso estão à vista, e a p20 do caminho diz «Pesa mais quando eu durmo» |
| s5 · A Lousa de Pedra | A Lousa de Pedra | **Dezesseis Casas** | Sixteen Squares | Dieciséis Casillas | ela conta: a lousa 4×4 à vista; em pt «casas» são as casinhas e a Casa (o espanhol guarda metade em «casillas») |
| s6 · As Gangorras | As Gangorras | **O Parquinho** | The Playground | El Patio de Juegos | as gangorras eram dela; o parquinho é a piada inteira, e conversa com «Esse chão eu conheço.» |
| s7 · A Balança Acesa | A Balança de Areia | **O Lustre** | The Chandelier | El Candelabro | os sete braseiros pendurados vistos como lustre de sala; «Tudo aqui pende.» embaixo; não diz cair nem pesar |
| s8 · As Pontes Levadiças | As Pontes Levadiças | **O Castelo** | The Castle | El Castillo | pontes levadiças e fossos são castelo de história de criança; não diz qual ponte nem para onde |
| s9 · A Volta à Biblioteca | A Gaiola | **Gaiola de Passarinho** | The Birdcage | Jaula de Pájaro | a gaiola que ela viu, com o medo de estar dentro dela |
| s10 · O Arquivo Alto | O Arquivo Alto | **Duzentas e Poucas** | Two Hundred and Something | Doscientas y Pico | a conta da p23 (mesma tradução); o Contador dirá 216 no cap. 3, e ninguém liga uma coisa à outra |
| s11 · O Mirante dos Pesos | O Mirante dos Pesos | **A Plateia** | The Audience | La Platea | «Bancos virados para o vazio.»: o lugar de assistir às pesagens; abre o teatro do salão |
| s12 · A Lacuna | A Torre | **O Caracol** | The Corkscrew | El Caracol | entra-se no alto e desce-se a espiral por dentro; caracol é a escada e o bicho |
| s13 · A Lousa de Giz | A Lousa de Giz | **Lição de Casa** | Homework | Tarea para la Casa | a lousa e o giz novo; em pt e es, a lição é «de Casa»; nada do ponto que sai |
| s14 · O Móbile | O Móbile | **fica** | | | já é impressão dela, e «Daqui de cima, parece brinquedo.» completa |
| s15 · A Balança que Fala | A Balança dos Cestos | **Dia de Feira** | Market Day | Día de Mercado | cestos numa balança são feira; «Iguais por fora.» fica embaixo como está (a força 1 da E3 não muda) |
| s16 · O Fio Pesado | O Forno | **A Cozinha** | The Kitchen | La Cocina | «Fuligem até o teto.»; ironia de quem não sente fome (p11) |
| s17 · O Ensaio | O Ensaio | **fica** | | | já é a palavra de teatro dela; agora tem par |
| s18 · A Balança Grande | A Balança Grande | **A Estreia** | Opening Night | El Estreno | depois do Ensaio, a estreia; «Lá de cima, parecia menor.» é o que se diz da plateia; quase bate com os autos AGORA |

## Capítulo 3 · Eco (os nomes provisórios da planta, `docs/cap3/planta.md` §4)

A planta ainda espera o Pedro; os nomes servem a ela como está, e mudam se a sala mudar. A s10 tem um cuidado: o Contador só virou eco quando ela
virou Escrivão (B5), então ela não pode ter dado à sala o nome dele.

| chave atual (provisória) | nome atual na tela | nome novo pt | en | es | por quê |
|---|---|---|---|---|---|
| D · A Escada Escavada | (nenhum) | **Até a Rocha** | Down to the Rock | Hasta la Roca | onde a cantaria acaba e a pedra começa |
| s1 · A Boca da Fenda | (nenhum) | **Vertigem** | Vertigo | Vértigo | a 1ª vista da fenda, de um balcão sobre o vazio; o corpo, não o puzzle |
| s2 · Os Bancos | (nenhum) | **Temos Visita** | We Have Company | Tenemos Visita | os ecos mudos sentados, recebidos como visitas: medo com boa educação |
| s3 · Os Que Olham | (nenhum) | **Sem Resposta** | No Answer | Sin Respuesta | a ideia do Pedro («a sala que não me respondeu»), curta; «Os Que Olham» mandava olhar o gesto deles, que é a peça |
| s4 · Os Sinos | (nenhum) | **Domingo** | Sunday | Domingo | sino é domingo lá fora: uma lembrança dela; nada da nota atrasada |
| s5 · A Galeria Longa | (nenhum) | **A Varanda** | The Veranda | La Veranda | o respiro à beira da fenda, como uma varanda de casa; nada do Escrivão do outro lado (a cena fica na força 1 da E3) |
| s6 · A Outra Margem | (nenhum) | **Do Lado de Lá** | The Far Side | Del Otro Lado | a margem que se via da Varanda, no jeito de falar dela |
| s7 · O Banco Vazio | (nenhum) | **Arrepio** | A Chill | Escalofrío | a folha do caminho (a letra dela numa parede) pede um nome que sinta, sem citar a letra: citar subiria a pista |
| s8 · O Umbral | (nenhum) | **Ninguém em Casa** | Nobody Home | No Hay Nadie en Casa | a porta que não abre, como quem bate e ninguém atende; em pt e es, também «ninguém na Casa» |
| s9 · O Vão | (nenhum) | **Pela Metade** | Halfway | A Medio Camino | a ponte quebrada no meio da fenda, e o meio do capítulo |
| s10 · A Sala do Contador | (nenhum) | **Fique à Vontade** | Make Yourself at Home | Como en Casa | o 2º respiro, com a hospitalidade dela; ironia que só o jogador vê (hoje alguém mora ali) |
| s11 · A Descida pela Parede | (nenhum) | **Pendurada** | Dangling | Colgada | a cabine rente à rocha sentida no corpo dela; nada do painel |
| s12 · O Braseiro Frio | (nenhum) | **Cinzas** | Ashes | Cenizas | o fogo que já foi; «Acendi Aqui» ficou de fora: ligaria o eco a ela e, com a mentira do dado, o dado a ela (força acima da E2) |
| s13 · O Fundo da Fenda | (nenhum) | **No Fundo** | Deep Down | En el Fondo | o chão da fenda e o «no fundo» do peito, nos três idiomas; nada de quem mente |
| s14 · O Poço do Eco | (nenhum) | **Sempre Embaixo da Luz** | Always Under the Light | Siempre Debajo de la Luz | a 2ª frase do relato, embaixo do furo do meio; rima com o nome do Poço do começo (mesma tradução do relato) |
| s15 · A Moeda de Céu | (nenhum) | **Sozinha** | Alone | Sola | vem logo depois da folha «Eu estava sozinha quando disse.»; «Moeda de Céu» apontava a luz, que é a peça (serve também se a sala virar o projetor, [DECIDIR 5]) |
| s16 · As Comportas | (nenhum) | **Encharcada** | Soaked | Empapada | a água do fundo no corpo dela; nada das comportas nem do nível |
| s17 · O Coro | (nenhum) | **Todos Contra Mim** | All Against Me | Todos Contra Mí | as testemunhas sentadas; responde ao «Contra Mim» do cap. 1 (o fogo dela, agora testemunhado); se o Pedro preferir, «O Coro» também serve |

## Capítulo 4 · Troca (as chaves da planta, `docs/cap4/planta.md`)

Os nomes do capítulo 4 ficam em `docs/cap4/textos.md` §1, sala por sala, com o mesmo critério. Até aqui (20/12): s1 Pedra Solta → **Emparedada**
(Walled In · Emparedada); s2 A Obra Parada → **Desculpe o Transtorno** (Pardon Our Dust · Disculpen las Molestias).

---

## O que muda nos autos (`HISTORIA.md` D3, depois da aprovação)
A regra continua: ela nomeia o que viu e sentiu, os autos dizem o que a sala é. Com os nomes novos:
- **passam a bater:** Lembrei de Cair (CAIR), O Ensaio (ANTES, como já era);
- **quase:** Pesar (PENA), Tique-Taque (ORDEM), A Estreia (AGORA);
- **deixam de bater:** Livros que Não Sei Ler (SENTENÇA: era o único «sim» do cap. 1; agora ela nem lia, e os autos dizem o que eram) e Dezesseis
  Casas (PEDRA). Acho Que Entendi (CONTAR) deixa de ser «quase».

## Ficaram de fora (para o Pedro saber)
- **«Onde a Escrita Mudou»** (a ideia dele) para o Vestíbulo: repetiria a legenda da sala, «A escrita mudou.». Se ele preferir esse nome, a
  legenda tem de mudar junto.
- **Nomes que entregavam a peça ou a história:** Duas Vezes (s8 do cap. 1), Cabe Mais Uma (o Arquivo: apontava a vaga do segredo), Minha Letra
  (cap. 3 s7) e Acendi Aqui (cap. 3 s12), as duas por subirem a pista de quem é o Escrivão; A Mão Fechada (o sonho da p13: a Casa sacudida,
  perto demais do segredo da Casa ser um dado); Cara ou Coroa (cap. 3 s15: daria a ideia do acaso antes do LANÇAR).
- **Força na escada E2:** nenhum nome fala do Escrivão, do dado ou dos furos; os dois com «luz» (o Poço e o Poço do Eco) repetem o relato, que já
  está no caminho, e não mandam contar nada. Nenhum empurra um final.

## Quando aplicar (fica para depois do sim do Pedro)
- `src/story/roomnames.ts`: só o `T(...)` da direita de cada linha (as chaves não mudam); as salas do cap. 3 ganham a linha quando existirem.
- `HISTORIA.md` D3 (colunas «ajuste» e «bate?») e o comentário do topo de `src/story/autos.ts`; registrar a decisão no `DESIGN.md`.
- Conferir: `npx tsc --noEmit -p .`, `node tools/verify_i18n.mjs` e `npm run verificar` (ajuste pequeno: sem `--tudo`).
