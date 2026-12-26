# Capítulo 4 · Troca · os puzzles (projeto do `enigmista`): s1 «Pedra Solta», s2 «A Obra Parada», s3 «Colunas Deitadas», s4 «A Nave», s6 «Por Cima das Casas», s7 «O Pátio Partido», s8 «Entulho», s9 «A Pedra Mais Velha», s10 «Os Que Ficaram», s11 «Portas Iguais», s12 «Sem Nome», s13 «Debaixo do Templo», s14 «Verde», s15 «Embaixo do Rio», s16 «Céu Pequeno», s17 «Quatro Linhas», o segredo de volta «O Museu dos Nomes» (§18) e o motor da Troca

> **22/12, por fim: as salas 15, 16 e 17, projeto e graybox NO JOGO (seções 15 a 17; só com `?cap4=1`): o capítulo 4 tem as 17 salas.** A s15 «Embaixo do Rio» (os ecos
> como peça: a frase passa de um em um, cada um com uma mania; uma ordem em 5.040; nota 12). A s16 «Céu Pequeno» (máquina com todas as faces: as rodas dentadas; uma
> arrumação em 6.370; nota 12), com o 6º e último furo. A s17 «Quatro Linhas» (a porta-puzzle do fim: a porta conta as palavras que ela mesma diz; uma em 43.200; nota
> 14, faixa 4), com o altar do Deslizar (o marco `deslizar`, a face 5) e a volta à rua do canal da s10. O motor ganhou duas opções: `Painel.toque` pode devolver `false`
> (o alvo é do dado) e `makeAltarEco` aceita `antes` (as linhas já lidas).

> **22/12, depois: as salas 13 e 14, projeto e graybox NO JOGO (seções 13 e 14; só com `?cap4=1`).** A s13 «Debaixo do Templo» (máquina, Troca + Peso + Eco: a
> viga num pé só; os apoios e os pesos são as mesmas pedras, e o pilar que tranca a passagem é o último peso da conta), com o 4º furo no vestíbulo;
> `tools/verify_c4_debaixodotemplo.mjs` (OK), uma resposta em 1.280, nota 13, entra como faixa 3. A s14 «Verde» (respiro 3, sem trava), com o 5º furo, o lugar
> da p40 e a **gema 1, a constelação C10** (o cristal que vaga escreve com o caminho dele: TEMPO); `tools/verify_c4_verde.mjs` (OK), 1 em 4.608, nota 9. Nada
> muda na planta nem no motor.

> **22/12, por último: as salas 11 e 12, projeto e graybox NO JOGO (seções 11 e 12; só com `?cap4=1`).** A s11 «Portas Iguais» (a conversa pelo giz +
> a Troca: os ecos leem a palavra talhada e o giz juntos; a pedra anda, o giz fica; para perguntar o nome desmancha-se a única porta pronta);
> `tools/verify_c4_portasiguais.mjs` (OK), uma resposta em 246.546.432, nota 13, entra como faixa 3. A s12 «Sem Nome» (só língua, sem o dado: cada coluna
> do Arquivo guarda o que diz o mesmo; uma guardada está no lugar errado); `tools/verify_c4_semnome.mjs` (OK), uma em 14.091.000, nota 11, faixa 3. O
> lugar da cena do Escrivão está reservado (§12.8). Nada muda na planta; o motor não ganhou nada, fora o marco `portas` (o gancho do sino).

> **21/12, por último: PROJETO das salas 9 e 10 (nada no jogo; seções 9 e 10).** A s9 «A Pedra Mais Velha» (a pedra de origem: a porta do balcão abre
> quando a Casa responde à pergunta, que só se responde com VOCÊ, e quando os quatro registros da porta dizem o que se faz; **a troca é ela mesma um
> fato que os registros contam** e **a peça é você**: o VOCÊ que se perde é o de «VOCÊ ACENDER BRASEIRO», a pedra vira «VOCÊ ACENDER CASA ?»);
> `tools/verify_c4_pedramaisvelha.mjs` (OK): uma leitura em 1.554, o testador que não lê ~5,1 h (21 ×), nota 11; o segredo (a lei perdida e a p36)
> é de achado: o vão atrás da pedra abre com a resposta e o fogo do braseiro, trocado para a lâmpada do nicho, acende a lei. A s10 «Os Que Ficaram»
> (respiro 2, sem trava): o lugar de cada coisa do orçamento e a **gema 3** (eco e giz: o nome da criança são os pontos comuns dos dois mais velhos;
> o nome que falta numa família, escrito na parede dela, leva o mais velho ao canto escondido); `tools/verify_c4_osqueficaram.mjs` (OK): 1 em 1.533,
> ~38 min (5,4 ×), nota 10. O motor: nada novo na s9; na s10, a conversa pelo giz do cap. 3 por casa (§10.8). Nada muda na planta.

> **21/12, por último: PROJETO das salas 7 e 8 (nada no jogo; seções 7 e 8).** A s7 «O Pátio Partido» (máquina: a fechadura de seis estelas de duas
> faces que a Casa lê dos dois lados; de dentro a frase vem de trás para a frente, e só as pedras que são o avesso uma da outra, nos lugares
> espelhados, dizem a ordem dos dois lados) com a **gema 4** (o lintel do nicho tem de dizer a verdade: a laje tem um nome de cada lado, «PEDRA DOIS
> IGUAL PEDRA CINCO»); `tools/verify_c4_patiopartido.mjs` (OK): uma resposta em 13.366.080, quem lê só a frente ~9 h (27 ×), nota 12; a gema, 2 em
> 2.944, nota 10. A s8 «Entulho» (porta-puzzle sem texto: as trancas de pedra não queimam e só saem trocadas pelas escoras de madeira, que a Troca
> troca no mesmo quadro; o fogo do braseiro vai pela Troca à boca fechada do óleo e corre as canaletas; um dique guarda duas escoras) com o **segredo**
> do mural da estrela que caiu e da p39 (a cunha queimada sem cair a abóbada); `tools/verify_c4_entulho.mjs` (OK): uma resposta em 2.380, ~34 h
> (171 ×), nota 12; o segredo, 2 em 2.380, nota 11. O motor: nada novo na s7; na s8, a casa de fogo declarada pela sala (§8.10). Nada muda na planta.

> **21/12, por último: PROJETO da sala 6, «Por Cima das Casas» (nada no jogo; seção 6).** Os ecos como peça e o achado de ESCOLHER e ESCOLHA: seis
> tábuas «EU ...» em ganchos em cima de três ecos que trabalham (quem escolhe, quem conta, quem pega) e de um banco vazio; a Casa abre quando cada
> tábua diz a verdade de quem está embaixo dela. `tools/verify_c4_porcimadascasas.mjs` (OK): uma leitura aceita em 12.960, o testador que não lê
> ~36 h (119 ×), o elo fraco ~2 a 3 min, nota 12, faixa 3. O motor: quase nada (§6.10: um `Eco.gesto` para o gesto mudar com as pedras; a laje
> pelo `Room.views` que já existe). A s5 é respiro (do cenógrafo). Nada muda na planta.

> **20/12, por último: PROJETO das salas 3 e 4 (nada no jogo; seções 3 e 4).** A s3 «Colunas Deitadas» (só língua: a ordem da escada, a pilha
> lida de cima e o nome sem a marca; `tools/verify_c4_colunasdeitadas.mjs`, faixa 3, nota 11, 1 em 869.040) e a s4 «A Nave» (Troca + Peso + Eco:
> as duas balanças, o dado sobre o próprio eco; `tools/verify_c4_nave.mjs`, nota 13, entra como faixa 3, 1 em 2.128). Os dois verificadores dão
> OK e leem os blocos SALA daqui até as salas existirem. O que cada uma pede de motor: §3.10 (a casa de palavra e a lousa-painel nas inscrições) e
> §4.10 (a balança que lê o peso das casas e o eco do Peso). Nada muda na planta.

> **20/12, por último: o ENSINO da lanterna em cima da porta, na s1 (pedido do Pedro, jogando a s2: «difícil de entender» que a lanterna vai em
> cima da porta).** No tablado da Pedra Solta: a porta de saída com a lanterna da obra num gancho em cima e a frase do lintel acesa, e uma porta
> emparedada com o gancho vazio e o lintel no escuro; os dois ganchos são casas de argola (§1.12). Fora do puzzle (o colar o isola), sem nada da s2;
> a solução, a sorte e a régua das duas salas não mudam. `verify_c4_pedrasolta` (seção 6) e `verify_c4_obraparada` (seção 4b) conferem.

| > **20/12, depois: as duas NO JOGO (só com `?cap4=1`; DESIGN.md §243).** `rooms/c4colunasdeitadas.ts` e `rooms/c4nave.ts`, graybox com colisão,
> ligadas à s2 e entre si (a q20 no corredor). Os blocos SALA moram agora nas salas, e os verificadores leem de lá (os dois dão OK). **Uma mudança
> no bloco da s4:** a colunata sem o par da cruz (z -13), onde a balança alta pende (os pratos dela ficavam dentro das colunas; o verificador não
> usa a colunata). Do resto, só desenho (nenhum ponto de casa mudou no bloco; §243.3): na s4, as casas da balança da porta lado a lado (o gancho
> no meio, o berço por fora, o dado por dentro: atrás do gancho, o berço sumia da vista do chão) e o gancho do prato oeste da alta embaixo dele; na
> s3, a escada em três painéis de cinco degraus, com o toque escolhido na tela (as palavras não estão num plano). O motor: `trocaPalavras`
> (inscription.ts), o `naTela` da lousa-painel, a `makeScale` com `carga` e o eco do Peso na bandeja. Testadas no navegador: as duas soluções e o
> erro típico de cada uma.

| | s3 · Colunas Deitadas (-64 · 16 × 22) | s4 · A Nave (-66 · 16 × 24, pé-direito 10) |
|---|---|---|
| a planta pede | só língua: trocar palavras de uma frase talhada | Troca + Peso + Eco, já difícil |
| o tipo | a ordem que a Casa cumpre (casas de palavra) | máquina: duas balanças travadas |
| a hipótese que cai | «o nome é da coisa» (a s2); «o número do boato é quantidade»; a ordem é a da pilha, lida de cima | «a balança alta já está quase»; «o eco é o dado em outro lugar» (o cap. 3): aqui o dado vai sobre o próprio eco |
| julgamento | «Tentar abrir»: a Casa faz a ordem da escada inteira ou nada | «Tentar abrir»: as duas balanças soltas, as duas no meio |
| a sorte | 1 em 869.040; o testador que não lê ~17 h (67 ×); o elo fraco ~3 min | 1 em 2.128; o testador que não lê ~25 h (83 ×); o elo fraco 2,5 × |
| a régua | I 3 · O 2 · M 1 · Inf 2 · F 3 = **11** | I 3 · O 2 · M 3 · Inf 2 · F 3 = **13** |

> **20/12, depois: NO JOGO (só com `?cap4=1`; DESIGN.md §240).** O motor da Troca (`src/scene/engine/troca.ts`, a regra do toque em
> `src/scene/trocaRegra.js`, conferida contra `tools/troca_modelo.mjs` por `tools/verify_troca.mjs`) e as duas salas (`rooms/c4pedrasolta.ts`,
> `rooms/c4obraparada.ts`, graybox) existem. Os blocos SALA moram agora nas salas, e os verificadores leem de lá. **Uma mudança no bloco da s2:** o
> gancho H subiu de 3,0 para 4,4 m (a frase do lintel cabe entre o arco da porta e a lanterna pendurada, que a ilumina de cima sem tapar); o
> verificador rodou de novo: de onde se toca não mudou. O que ficou diferente da seção M está no §240.

> **20/12, por último: a CONFERÊNCIA DO ENIGMISTA NO JOGO** (Chromium, arremessando e andando de verdade, com o teclado). Duas correções, as
> duas fora do raciocínio (a solução, as iscas, a sorte e a régua não mudam; os três verificadores rodam OK):
> 1. **s2, a volta** (o mundo é ligado; o poço da s1 é o caminho de volta ao capítulo 3): em todos os 80 estados em que a porta abre, a grade
>    está em baixo, e quem passava pela porta não voltava ao pátio. **Aceito o julgamento, a porta abre e, depois dela (~1,4 s), a Casa ergue a
>    grade e a trava em cima**, como a porta, que «sobe e fica» (`grade.aceita: "sobe"` no bloco; `travada()` na sala; o `skip()` a deixa em cima).
>    Antes do «sim» nada muda, por isso nada do puzzle muda. Depois dele, mexer nos ganchos do pátio não a fecha nem tranca ninguém. O
>    `verify_c4_obraparada` ganhou o item «a volta». (Por que não uma manivela por dentro ou uma passagem: uma manivela que funcionasse antes do
>    «sim» desfaria o castigo de «a DOIS primeiro»; uma que só funcionasse depois seria a mesma regra, com um objeto a mais e arte nova.)
> 2. **s1, o 1º arremesso da face nova:** do ponto em que a cabine deixa o jogador (x 0,25; z −1,4), o arremesso na pedra da fenda, com a mira
>    grudada nela, batia na quina da boca e voltava (a pedra fica 0,6 m recuada; o dado tem raio 0,22, e nem a linha do olho passa a 0,22 m da
>    quina). **O alvo do encaixe g passou a ser a fenda inteira, de boca a boca (+0,1 m)**: o dado que entra na boca já toca a casa. O ✕
>    continua lido sobre a pedra. Testado de cinco pontos da chegada: todos marcam.
>
> **O que mudou do projeto no motor e nas salas (DESIGN.md §240.4), conferido:** nenhum abre atalho nem muda a dedução. O gancho H a 4,4 m (de
> onde se toca é o mesmo; alcança-se do pé da porta olhando para cima); o alvo do gancho em caixa ±0,42 m (só fica mais fácil acertar o que se
> mira; os ganchos ficam a mais de 3 m uns dos outros); a auto-mira até 6,5 m e o voo para a casa mirada (a auto-mira só gruda no que o olho vê, e
> a fachada inteira esconde o contrapeso do átrio; as casas do átrio ficam a mais de 6,5 m de todo ponto do pátio; o dado continua batendo em
> tudo: não há toque «pela grade»); a casa em que o dado nasce não conta (só tira toques sem querer, nunca dá um); «Tentar abrir» só olhando para a porta (testado: do pé
> da porta, olhando para H o aviso apaga e o clique arremessa; olhando a porta, ele acende); a cabine na parede sul (fora do puzzle). **Um resto,
> para o cenógrafo:** a ponta leste do monte de cantaria (a pedra com capa, topo a 1,74 m, x 2,25 a 2,97) fica na linha de quem arremessa no
> contrapeso do meio do pátio (de x 0,5 a 1,5; z −8 a −8,6): o dado bate nela de verdade e escorrega. Não é colisão errada (a pedra está lá), mas
> é o lugar natural de arremessar; baixar essa ponta para ~1,2 m (o monte é só obstáculo no plano para o verificador: a altura não muda a
> prova). De x 3 ou de x 6,5 pega sempre.
> **Os erros prováveis, no jogo:** s2, a troca «de dentro» (a frase lida; marcar o gancho da porta, sair, tocar o contrapeso): a grade cai na
> frente, a Casa recusa sozinha, tudo volta e o jogador fica na entrada; «a DOIS primeiro»: a grade cai atrás, a frase no escuro, a grade barra a
> volta, «Tentar abrir» recusa e volta tudo. s1, a meia ponte com a pedra do tablado (a única à vista): pisa na 1ª laje, cai no 2º buraco, volta à
> chegada com a sala como estava; daí a ideia (a pedra da chegada) fecha a ponte, e do tablado se volta à chegada.

> **20/12. Projeto, nada no jogo.** Nenhuma sala, nenhuma linha de `src/` mudou: o motor da Troca ainda não existe, e este documento diz o que
> ele precisa (seção M). As duas salas nascem da planta aprovada (`docs/cap4/planta.md`, seções 3, 4 e 7; a caixa, a entrada e a saída de cada
> uma são as de `tools/planta/planta_cap4.py`, e os verificadores conferem). As regras são as de `docs/REGRAS_FACES.md` §2 com as decisões do
> Pedro de 20/12 (sem teletransporte; a marca não tem tempo e não atravessa salas).
>
> **A prova:** `node tools/verify_c4_pedrasolta.mjs` e `node tools/verify_c4_obraparada.mjs` (os dois dão OK). Cada um lê o **bloco SALA** da
> sua sala (o JSON no fim de cada ficha, abaixo; quando a sala for feita, o mesmo bloco é colado nela como `const SALA = { ... }; // fim da SALA`,
> e o verificador passa a ler de lá). A regra do toque e as medidas da régua moram num módulo só, `tools/troca_modelo.mjs` (não é um
> verificador; o `verificar.mjs` não o roda), que o motor tem de espelhar.
>
> **Os nomes** («Pedra Solta», «A Obra Parada») são os provisórios da planta; os de verdade são do `narrador`. As frases em glifos são
> propostas e o `narrador` revisa.

## 0. As duas salas, de relance

| | s1 · Pedra Solta (-62 · 16 × 18) | s2 · A Obra Parada (-63 · 16 × 22) |
|---|---|---|
| a planta pede | dado, descoberta 1: duas coisas trocam de lugar | dado, descoberta 2: a suposição a largar (o estado troca junto) |
| o que se vê funcionar | a pedra que fecha a fenda da chegada vai para um berço vazio: os dois toques, com as duas casas à vista | a lanterna vai do pátio para o gancho do lintel e a frase da porta aparece |
| o que a saída pede | a MESMA pedra, que da passarela não se vê: **a marca espera o jogador atravessar** | a pedra que a frase pede é a que segura a grade: **ela leva o peso junto**, e a troca tem de terminar do lado certo |
| a hipótese que cai | «as duas casas têm de estar à vista»; «trocar pede duas coisas» (a casa vazia vale); o obstáculo da chegada é a pedra que falta | «a coisa é só um volume» (a s1); «a marca espera, tanto faz o lado» (a s1) |
| julgamento | sala de espaço (chegar ao tablado), sem recusa | «Tentar abrir» a porta; recusa e a recusa automática «trancado fora» |
| a sorte (o verificador) | o plano ao acaso de 8 ações: 1 em ~285 mil; o explorador ~15 vezes o pensar | o plano ao acaso de 8 ações: 1 em ~324 mil; o explorador ~61 vezes o pensar |
| a régua | I 2 · O 2 · M 1 · Inf 2 · F 3 = **10** | I 3 · O 2 · M 2 · Inf 2 · F 3 = **12** |

**A curva** (`CLAUDE.md`: no máximo duas descobertas, e já a 2ª sobe): as duas entram como as introduções da Troca, mas nenhuma é trivial; a s1
já pede uma ideia que o 1º toque não mostra (a marca que espera), e a s2 pede duas (o estado vai junto, o lado da troca) e lê a língua. Da s3 em
diante, faixa 3. **A variedade:** a s1 é espaço puro (sem texto); a s2 é máquina (a grade, o contrapeso, a porta) com uma frase curta; a s3
(«Colunas Deitadas») é só língua, sem o dado. Nenhuma das duas troca palavras: a troca de palavras (casas de palavra) é a ideia da s3.

**O que as duas ensinam do motor, em ordem:** o 1º toque marca (o ✕), o 2º troca; a casa vazia vale; o colar diz o que cabe (o quique); a marca
espera enquanto se anda (s1); a casa em que se está em cima não troca (s1, a passarela); a coisa vai com o que é dela, o peso, a luz e o nome
talhado nela (s2); a frase com CONFIRMADO não se mexe (s2, o quique na porta). O eco segurando uma casa, as casas de fogo e as de palavra
ficam para a s3 e a s4.

---

## 1. s1 · «Pedra Solta» · introdução 1 da Troca · `tools/verify_c4_pedrasolta.mjs`

### 1.1 A ideia
A cabine abre num **nicho de rocha** fechado por uma pedra solta: uma pedra de 1,15 m caída num **encaixe** no chão da única fenda que sai dali.
Ao lado, dois **berços** vazios com o mesmo colar quadrado. O 1º gesto com a face nova (arremessar) marca a pedra; o 2º, num berço, a troca: a
pedra vai para o berço e a fenda abre. As duas casas estavam à vista, juntas. **É o uso que se vê.**

Do outro lado da fenda, o chão de rocha acaba num **fosso**; o tablado do templo, partido, fica além. A passarela que o atravessava perdeu as duas
lajes: dois **buracos** com o mesmo colar quadrado. Do chão de rocha se vê **uma** pedra, no berço da beira do tablado. Ela faz meia ponte; a
outra pedra quadrada da sala é a da chegada, que ficou num berço que **do chão de rocha não se vê**, e da chegada não se vê a passarela.

**A saída pede o outro uso:** marcar a pedra na chegada, atravessar a fenda (o ✕ fica lá, aceso), e tocar o buraco da passarela. A marca
espera o jogador. E a pedra que FECHAVA o caminho é a que FAZ a ponte.

### 1.2 O lugar e as casas
Coordenadas da sala (x para o leste, z negativo para o norte; a origem no meio da parede sul; no mundo, x = 47 + x e y = 106 + z). A **cabine**
chega pelo sul (o poço P, a 4,25 m) e abre no meio da parede sul da chegada (x 0,25). A **saída** é a porta da parede oeste do tablado, em z -14
(a y 92 do mundo, para a s2).

- **A chegada** (x -1,6 a 1,6; z 0 a -4,2): o nicho onde a cabine abre. Rocha dos três lados: a **rocha bruta** enche o canto sudoeste (x -8 a
  -1,6, z 0 a -5,8) e um **esporão** fecha o leste (x 1,6 a 4) e o norte (z -4,2 a -5,8).
- **A fenda** (x 1,6 a 4; z -1,7 a -2,9): 2,4 m de comprido, 1,2 de largo, atravessa o esporão leste. No chão dela, o encaixe **g**.
- **O penedo** (x 5 a 8; z -0,6 a -4): na boca leste da fenda, a 1 m dela. Quem sai da fenda vira para o norte. É ele que corta a vista reta
  da fenda (da chegada não se vê nada do chão de rocha; do chão de rocha não se vê dentro da chegada).
- **O chão de rocha** (o leste da fenda e a faixa de z -5,8 a -8,5, de parede a parede).
- **O fosso** (z -8,5 a -11, de parede a parede; ~3 m de fundo). **A passarela**, em x 0: os buracos **h1** (z -8,5 a -9,75) e **h2** (z -9,75
  a -11). Com a pedra, o topo dela fica rente ao chão.
- **O tablado** (z -11 a -18): o pedaço do templo, com a borda partida e o arco sozinho do quadro de arte, se o cenógrafo quiser. A porta de saída
  na parede oeste.

**As casas** (todas de **coisa**; o colar diz o que cabe):

| casa | onde | colar | no começo | de onde se toca (o verificador calcula pela rocha) |
|---|---|---|---|---|
| g | o encaixe no chão da fenda: com a pedra, a fenda fecha | quadrado | **P1** (a pedra solta) | da chegada e do chão de rocha |
| c1 | berço na face norte da chegada (x 0,6) | quadrado | vazio | só da chegada |
| c2 | berço na face leste da chegada, ao sul da fenda (a mesma face da boca) | quadrado | vazio | só da chegada |
| a1 | berço na face norte da rocha do sudoeste (x -5), do lado do chão de rocha | quadrado | vazio | do chão, da passarela, do tablado |
| a2 | berço na parede leste do chão de rocha (z -7) | quadrado | vazio | idem |
| h1, h2 | os dois buracos da passarela | quadrado | vazios | idem (nunca da chegada) |
| t1 | berço na beira do tablado, virado para o fosso (x 3) | quadrado | **P2** | idem |
| t2 | berço na beira do tablado (x -3,2) | quadrado | vazio | idem |
| r1 | encaixe redondo do tablado (a base de uma coluna, x 5,5; z -13) | redondo | **o tambor** | idem |
| r2 | encaixe redondo no chão de rocha (x 4,5; z -7,2) | redondo | vazio | idem |

**O que não é casa:** a rocha, o penedo, os esporões, o fosso, as lajes inteiras do tablado e o arco (não estão num colar), a porta, a cabine.
Nada de braseiro nesta sala (um braseiro fixo seria casa de fogo, e a sala não foi feita para isso); a luz é o brilho mineral e a lanterna da
cabine. Sem texto nenhum.

### 1.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Na chegada, com a face **EM VEZ DE** (a Troca): arremesse na **pedra da fenda** (ela ganha um ✕ de luz; o dado volta sozinho) e depois num
   **berço vazio** da chegada (c1 ou c2): a pedra vai para o berço, a fenda abre.
2. Ainda na chegada, toque **essa pedra** no berço: o ✕ fica nela.
3. Atravesse a fenda, contorne o penedo e vá até a beira do fosso. **O ✕ continua lá atrás**, na pedra.
4. Toque um **buraco da passarela**: a pedra da chegada aparece nele.
5. Toque a **pedra do berço da beira do tablado** (t1) e o **outro buraco**: ela vai para ele. A passarela está inteira.
6. Atravesse para o tablado e saia pela porta do oeste.
(Ou na ordem contrária: marcar o buraco do chão de rocha, voltar à chegada e tocar a pedra. E a pedra do tablado pode ir primeiro. O caminho
mais curto tem 8 ações; os 16 caminhos mínimos têm a mesma ideia.)

### 1.4 Por que é dedução, e o erro
- **A ideia, necessária** (o verificador prova): se a marca sumisse quando o jogador muda de lado, não haveria saída; se a casa vazia não valesse,
  também não (os buracos estão vazios); sem qualquer uma das duas pedras, também não; o tambor faria a ponte com uma pedra se tudo coubesse em
  tudo, mas o colar redondo o recusa (o quique). Em todos os caminhos mínimos há uma troca MARCADA num lado da fenda e TERMINADA no outro, e a
  passarela fica com as duas pedras.
- **O erro é físico e ensina:** o tambor quica no buraco quadrado (o colar); um passo na passarela incompleta é a queda no fosso, e a queda
  volta à chegada com a sala como estava (não é tentativa; o ✕ fica onde estava). Sala de espaço: **não há julgamento nem recusa** (como
  Vertigem); o que volta tudo ao começo é o «Reiniciar a sala».
- **Ninguém fica preso** (dos 3769 estados, todos levam ao tablado). **Isso pediu uma regra nova do motor** (§M.3, regra 5): sem «recolher
  desfaz a marca», quem marca o encaixe redondo, fecha a fenda de novo e cai no fosso volta à chegada com uma marca que nada dali desfaz nem troca
  (o colar não bate): 64 estados ficariam presos.
- **Quem pensa pela metade:** quem não percebe que a marca espera fica preso (não chuta); quem entende a marca e esqueceu a pedra da chegada
  procura uma 3ª pedra que não existe (o tambor quica).

### 1.5 O custo de testar à força (o verificador mede; T pensar estimado ~6 min)
- o plano ao acaso de 8 ações chega ao tablado **1 vez em ~285 mil** (16 ações: 1 em ~5 mil);
- o andarilho cego ~1.800 ações, **~1,5 h** (15 vezes o pensar); o «um por um» ~1.300 ações, ~1,2 h (12 vezes);
- o explorador que mapeia os estados (o melhor testador que não lê) ~1.600 ações, **~1,5 h (15 vezes)**.

### 1.6 Palavras
Nenhuma exigida. O glifo EM VEZ DE da face acende quando a 1ª troca acontece (o ensino de glifo do motor, como o DE NOVO no 1º
eco). As duas frases do ensino (§1.12), fora do puzzle e nunca exigidas: «PORTA ABRIR CONFIRMADO» (a saída) e «PORTA ESCURO» (a emparedada, só
com a lanterna em cima), palavras do capítulo 1. Para o `tools/verify_c4_vocabulario.mjs`, quando o capítulo 4 tiver salas: `{ sala: 's1 Pedra
Solta', mostra: [...m('efeito', 'trocar'), ...m('frase', 'porta', 'abrir', 'conf', 'escuro')], exige: [] }`.

### 1.7 O que se vê de onde
- **Da chegada:** a pedra na fenda, os dois berços vazios (o colar à vista), a cabine atrás. Com a fenda aberta, só o penedo (de propósito).
- **Do chão de rocha:** o fosso de parede a parede, os dois buracos da passarela (o colar quadrado), o tablado, a pedra no berço da beira, o
  tambor na base de coluna, os berços vazios (a1, a2) e o encaixe redondo vazio (r2), a porta do oeste lá no fundo. **Não** a chegada.
- **Da passarela e do tablado:** o mesmo, e o chão de rocha de volta (do tablado se alcançam todas as pedras: quem desfizer a ponte depois de
  passar a refaz dali). **E o ensino (§1.12):** de quem pisa no tablado, à esquerda, a porta de saída com a lanterna em cima e a frase acesa (a
  única luz quente do tablado, que chama para a saída); em frente, a porta emparedada, o mesmo arco, o gancho vazio, o lintel no escuro.

### 1.8 O orçamento (planta §7)
A s1 não tem gema, furo, folha, eco nem pergunta: é a chegada (a viagem e o cartão «QUATRO · O Nome» são da passagem P, do motor). **Força 0**
para o Escrivão. **No corredor s1 → s2** (os 4 m da y 92 do mundo, da porta oeste da s1 à porta leste da s2): **a pergunta q19, MENTIRA**
(`story/quiz.ts`; as opções do roteiro: mentira · boato, verdade, dúvida; o texto é do `narrador`).

### 1.9 A ficha da régua
- **Tipo:** introdução da face (a 1ª da Troca).
- **A ideia (I = 2):** caem «as duas casas têm de estar à vista ao mesmo tempo» e «trocar pede duas coisas»; o uso novo: a pedra que fechava o
  caminho é a que faz a ponte.
- **Obviedade (O = 2):** (a) papel: não (o puzzle não tem texto; as frases do ensino ficam no tablado, depois da ponte, e não falam da sala);
  (b) toda peça como parece: não (o obstáculo da chegada é a pedra que falta); (c) regra escrita: nenhuma; (d) «qual combinação?»: não, é um caminho.
- **Interação (M = 1)** (uma mecânica, um recurso para dois usos) · **Informação (Inf = 2)** (de nenhum ponto se veem juntas a pedra da chegada e
  a passarela).
- **A sorte (L1):** sala de espaço; p1 (o plano de 8) 1 em ~285 mil; T ideal (o explorador) ~1,5 h.
- **L2:** a sala só responde com o mundo (a pedra aparece, o tambor quica, o fosso derruba); **L3:** sem julgamento (sala de espaço).
- **T pensar:** ~6 min · **nota 10** (I 2 · O 2 · M 1 · Inf 2 · F 3): faixa 3 pela conta; entra como a 1ª introdução.

### 1.10 Para os outros
- **Cenógrafo:** o colar tem de se ler de longe (o quadrado dos berços e dos buracos; o redondo das bases), porque o colar é a regra; a pedra solta
  na fenda, 1,15 m, enche a fenda até a altura do peito (ninguém passa nem pula); o fosso com fundo (cair é ver o fundo). As pedras e os buracos são
  alvos grandes (a auto-mira pega cada casa com a face 4 na mão). Os pontos do bloco SALA (as paredes da rocha, a fenda, o penedo) são o que o
  verificador usou para provar «de onde se toca»: se a arte mudar a rocha, o bloco muda junto e o verificador roda de novo. A colisão da sala
  (`verify_colisao`) confere em 3D o que este confere de cima.
- **Narrador:** nada a escrever na sala (nenhum pensamento; a planta não pede). O texto da q19 e os autos da sala.

### 1.11 O bloco SALA
<!-- SALA:c4pedrasolta -->
```json
{
  "sala": "Pedra Solta",
  "planta": {"nivel": -62, "largura": 16, "comprimento": 18},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "fenda": {"x0": 1.6, "x1": 4.0, "z0": -2.9, "z1": -1.7, "comprimento": 2.4},
  "paredes": [
    [[-1.6, 0], [-1.6, -4.2]],
    [[-1.6, -4.2], [1.6, -4.2]],
    [[1.6, 0], [1.6, -1.7]],
    [[1.6, -2.9], [1.6, -4.2]],
    [[1.6, -1.7], [4.0, -1.7]],
    [[1.6, -2.9], [4.0, -2.9]],
    [[4.0, 0], [4.0, -1.7]],
    [[4.0, -2.9], [4.0, -5.8]],
    [[-8, -5.8], [4.0, -5.8]],
    [[5.0, -0.6], [8, -0.6]],
    [[5.0, -0.6], [5.0, -4.0]],
    [[5.0, -4.0], [8, -4.0]]
  ],
  "obstaculos": [
    [5.0, -4.0, 8.0, -0.6]
  ],
  "zonas": {
    "C": {"nome": "a chegada (a boca da cabine)", "rects": [[-1.6, -4.2, 1.6, 0]], "toca": ["g", "c1", "c2"]},
    "A": {"nome": "o chão de rocha", "rects": [[4.0, -5.8, 8, 0], [-8, -8.5, 8, -5.8]], "toca": ["g", "a1", "a2", "h1", "h2", "t1", "t2", "r1", "r2"]},
    "B": {"nome": "em pé na 1ª laje da passarela", "rects": [[-0.6, -9.75, 0.6, -8.5]], "folga": 0.15, "sob": ["h1"], "toca": ["a1", "a2", "h1", "h2", "t1", "t2", "r1", "r2"]},
    "T": {"nome": "o tablado", "rects": [[-8, -18, 8, -11]], "toca": ["a1", "a2", "h1", "h2", "t1", "t2", "r1", "r2"]}
  },
  "casas": [
    {"id": "g", "especie": "coisa", "colar": "quadrado", "p": [2.8, 0.58, -2.3], "faces": [[2.25, -2.3], [3.35, -2.3]], "o_que_e": "o encaixe no chão da fenda: com a pedra, a fenda fecha"},
    {"id": "c1", "especie": "coisa", "colar": "quadrado", "p": [0.6, 0.58, -4.2], "faces": [[0.6, -4.1]], "o_que_e": "berço na face norte da chegada, perto da fenda"},
    {"id": "c2", "especie": "coisa", "colar": "quadrado", "p": [1.6, 0.58, -0.8], "faces": [[1.5, -0.8]], "o_que_e": "berço na face leste da chegada, ao sul da fenda (a mesma face da boca)"},
    {"id": "a1", "especie": "coisa", "colar": "quadrado", "p": [-5.0, 0.58, -5.8], "faces": [[-5.0, -5.9]], "o_que_e": "berço na face norte da rocha do sudoeste, do lado do chão de rocha"},
    {"id": "a2", "especie": "coisa", "colar": "quadrado", "p": [7.9, 0.58, -7.0], "faces": [[7.8, -7.0]], "o_que_e": "berço na parede leste do chão de rocha"},
    {"id": "h1", "especie": "coisa", "colar": "quadrado", "p": [0, -0.58, -9.125], "faces": [[0, -9.125]], "o_que_e": "o 1º buraco da passarela (o topo da pedra fica rente ao chão)"},
    {"id": "h2", "especie": "coisa", "colar": "quadrado", "p": [0, -0.58, -10.375], "faces": [[0, -10.375]], "o_que_e": "o 2º buraco da passarela"},
    {"id": "t1", "especie": "coisa", "colar": "quadrado", "p": [3.0, 0.58, -11.4], "faces": [[3.0, -11.3]], "o_que_e": "berço na beira do tablado, virado para o fosso"},
    {"id": "t2", "especie": "coisa", "colar": "quadrado", "p": [-3.2, 0.58, -11.4], "faces": [[-3.2, -11.3]], "o_que_e": "berço na beira do tablado, vazio"},
    {"id": "r1", "especie": "coisa", "colar": "redondo", "p": [5.5, 0.4, -13.0], "faces": [[5.5, -13.0]], "o_que_e": "encaixe redondo do tablado (a base de uma coluna)"},
    {"id": "r2", "especie": "coisa", "colar": "redondo", "p": [4.5, 0.4, -7.2], "faces": [[4.5, -7.2]], "o_que_e": "encaixe redondo no chão de rocha, vazio"}
  ],
  "coisas": [
    {"id": "P1", "colar": "quadrado", "o_que_e": "a pedra que fecha a fenda (1,15 m de lado)"},
    {"id": "P2", "colar": "quadrado", "o_que_e": "a pedra no berço da beira do tablado (a mesma forma)"},
    {"id": "TAMBOR", "colar": "redondo", "o_que_e": "um tambor de coluna, redondo"}
  ],
  "inicio": {"zona": "C", "em": {"g": "P1", "t1": "P2", "r1": "TAMBOR"}},
  "passagens": [
    {"de": "C", "para": "A", "vazias": ["g"], "s": 6},
    {"de": "A", "para": "C", "vazias": ["g"], "s": 6},
    {"de": "A", "para": "B", "cheias": ["h1"], "s": 2},
    {"de": "B", "para": "A", "s": 2},
    {"de": "B", "para": "T", "cheias": ["h2"], "s": 2},
    {"de": "T", "para": "B", "cheias": ["h1", "h2"], "s": 2},
    {"de": "A", "para": "T", "cheias": ["h1", "h2"], "s": 4},
    {"de": "T", "para": "A", "cheias": ["h1", "h2"], "s": 4}
  ],
  "quedas": [
    {"de": "A", "vazias": ["h1"], "para": "C", "s": 10},
    {"de": "B", "vazias": ["h2"], "para": "C", "s": 10},
    {"de": "T", "vazias": ["h2"], "para": "C", "s": 10}
  ],
  "objetivo": {"zona": "T"},
  "custo": {"toque": 3, "pensar": 6, "julgamento": null},
  "mundo": {"origem": [47.0, 106.0], "nota": "x do mundo = 47 + x; y do mundo = 106 + z (planta_cap4.py: a sala 1 em x 39 a 55, y 88 a 106)", "entrada": {"parede": "S", "x": 0.25, "de": "a cabine (o poço P, 4,25 m ao sul)"}, "saida": {"parede": "W", "z": -14.0, "para": "a s2 (y 92 do mundo)"}},
  "rocha": "a rocha bruta enche o canto sudoeste (x -8 a -1,6, z 0 a -5,8) e os esporões em volta da chegada (até z -5,8); o penedo fica no chão de rocha, na boca leste da fenda"
}
```


### 1.12 O ensino da lanterna em cima da porta (para a s2; fora do puzzle desta sala) · o bloco `ENSINO` da sala
**Por quê** (Pedro, 20/12, jogando a s2): «me pareceu difícil de entender» que a lanterna vai para o gancho em cima da porta; «o jogo tem que exibir
algo que dê essa ideia ao jogador, uma porta anterior com uma luz dessas acima». É ensino do mundo, como os glifos: mostra o arranjo, não a s2.

**Onde e por quê ali:** no tablado da s1, a última coisa antes da s2 e a primeira coisa que se vê depois de resolver a sala (quem chega ao tablado
já resolveu: o ensino não pesa no puzzle dela). Não no corredor (é do motor e tem a q19) nem no pátio da s2 (qualquer 2ª lanterna ou gancho lá
mudaria o puzzle dela).

**As peças (o mínimo):**
- a **porta de saída** (oeste, z -14): o gancho **L1** em cima (4,4 m; o mesmo gancho da s2) com a **lanterna da obra** (a mesma da s2, com a
  mesma luz) e, embaixo dela, a frase do lintel **acesa**: «PORTA ABRIR CONFIRMADO» (a porta está aberta: é verdade);
- a **porta emparedada** (no meio da parede norte do tablado, de frente para quem sai da passarela): o mesmo arco das portas, o vão tapado de pedra
  bruta, a verga, o gancho **L2** vazio em cima, e o lintel **no escuro** (a frase está talhada e não se vê, como a do átrio da s2): «PORTA
  ESCURO», que só aparece com a lanterna em cima.
- Os dois ganchos são **casas de argola** (no capítulo 4, todo gancho é casa): quem troca a lanterna de gancho vê, à vista, a frase da saída
  apagar e a da emparedada aparecer (~0,5 s, como na s2). Não é preciso fazer: a diferença à vista já é a lição (mesma porta, mesma frase talhada;
  com a lanterna, lê-se; sem, não).

**O que ele NÃO faz** (o verificador confere, `verify_c4_pedrasolta` seção 6 e `verify_c4_obraparada` seção 4b): não mexe no puzzle da s1 (nenhuma
casa nem coisa do bloco SALA é de argola: toda troca entre os dois quica, e a marca, se ficar no gancho, desfaz-se tocando-o de novo); a saída fica
aberta com a frase acesa ou não (nenhuma passagem depende dele); não leva nada para a s2 (a marca não atravessa salas); não entrega a s2 (nenhuma
palavra das pedras dela, nem a frase da porta dela; só palavras do capítulo 1). O que ele tira da s2 é só «onde a lanterna vai»; a frase lida, a
DOIS que é o contrapeso, o peso que vai junto, o lado da troca e a luz primeiro continuam sendo da s2.

**Para os outros:** o `cenografo` (a arte fina da emparedada; o gancho vazio tem de se ler no escuro, aqui e no átrio da s2: hoje, do pé do
tablado, ele quase não se vê); o `narrador` (as duas frases são propostas: têm de continuar curtas, verdadeiras, com palavras do capítulo 1 e sem
nada da s2; a da saída não pode prometer que a frase abre a porta, porque a saída fica aberta sempre).

```json
{"casas": [{"id": "L1", "colar": "argola", "p": [-7.8, 4.4, -14.0], "porta": "saida"}, {"id": "L2", "colar": "argola", "p": [0.0, 4.4, -17.55], "porta": "emparedada"}],
 "coisas": [{"id": "LANTERNA", "colar": "argola"}], "inicio": {"L1": "LANTERNA"}, "frases": {"L1": ["porta", "abrir", "conf"], "L2": ["porta", "escuro"]}}
```
(resumo; o bloco que vale é o `const ENSINO` de `src/scene/rooms/c4pedrasolta.ts`)

---

## 2. s2 · «A Obra Parada» · introdução 2 da Troca: o estado vai junto · `tools/verify_c4_obraparada.mjs`

### 2.1 A ideia
O pátio de uma obra que parou, na frente da **fachada** do templo. Na fachada, um vão com uma **grade** de ferro: ela fica em cima enquanto o
**gancho do contrapeso** (no pátio, a corrente subindo à roldana e descendo à grade) segura uma pedra **GRANDE**. A pedra que está lá tem
**DOIS** talhado nela. Atrás da grade, o **átrio** e a porta de saída, com uma frase no lintel que no escuro não se lê, e um gancho vazio em cima
dela. A única luz do lugar é a **lanterna da obra**, pendurada num poste do andaime, no pátio.

O 1º gesto: levar a lanterna ao gancho do lintel (pátio e átrio não se tocam um do outro: a marca espera, o que a s1 ensinou). A lanterna leva a
**luz** junto: a frase aparece, «PEDRA DOIS ABRIR PORTA CONFIRMADO». **O uso que se vê.**

Ler a frase vira a sala: a pedra DOIS é a que **segura a grade**. Ela tem de ir para o **gancho da porta** (no átrio, a corrente correndo pela
parede até a porta), e ela leva o **peso** junto: quando sai do contrapeso, a grade cai. **A saída pede o lado certo:** marcar o contrapeso do
**pátio**, entrar, e terminar a troca **no átrio**: a grade cai atrás do jogador. Feita «de dentro» (marcar o gancho da porta, sair, tocar o
contrapeso), a pedra vai para o lugar certo e a grade cai **na frente** dele: trancado fora. E a luz tem de entrar primeiro: depois que a DOIS
sai, ninguém mais passa.

### 2.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 27 + x e y = 94 + z). A **entrada** é a porta da parede leste, em z -2 (no
pátio; vem da s1 pelo corredor da q19); a **saída**, a porta no meio da parede norte (x 0), no átrio.

- **O pátio** (z 0 a -11,4): o andaime, a obra. O **eco** da obra parada (C4.1) trabalha no canto oeste, junto da fachada (x -7,5 a -4,5;
  z -10,6 a -11,2): assenta pedras num muro baixo que nunca sobe; põe a última, ela some, ele recomeça. O muro dele e as pedras dele **não são
  casas** (não têm argola) e ficam a mais de 2 m de toda casa.
- **O monte de cantaria** (x -3 a 3; z -9,8 a -10,2): pedras de obra empilhadas na frente do vão (não são casas: sem argola). Quem vai à grade
  contorna o monte.
- **A fachada** (z -11,4 a -12,6), inteira até a rocha, com o **vão** (x -1 a 1) e a **grade** de ferro, que sobe e desce por inteiro.
- **O anteparo** (x -3 a 3; z -13,8 a -14,2): uma grade fixa logo atrás do vão, no átrio. O olho passa; o dado não.
- **O átrio** (z -12,6 a -22): a porta de saída na parede norte, a frase no lintel e o gancho em cima.

**As casas** (todas de **coisa**, colar **argola**: ganchos que só seguram coisa de argola; o dado e o eco não se penduram):

| casa | onde | no começo | de onde se toca |
|---|---|---|---|
| **K** | o gancho do contrapeso da grade, na face da fachada do lado do pátio (x 4; 2,3 m) | **DOIS** (GRANDE: a grade em cima) | só do pátio |
| Y1 | gancho num poste do andaime, no meio do pátio (x -4; z -6) | **a lanterna** (acesa) | só do pátio |
| Y2 | gancho na parede oeste do pátio (z -3) | **TRÊS** (PEQUENA) | só do pátio |
| Y3 | gancho na parede leste do pátio (z -7,5) | vazio | só do pátio |
| **H** | o gancho em cima da porta de saída, sobre a frase do lintel (3 m) | vazio | só do átrio |
| **Q** | o gancho do contrapeso da porta, na parede leste do átrio (z -19); a corrente corre pela parede até a porta | **UM** (PEQUENA) | só do átrio |
| C1 | gancho na parede oeste do átrio (z -17) | vazio | só do átrio |

**As coisas:** a **lanterna** (ferro e vidro, PEQUENA, acesa e **fechada**: o dado de Fogo não a acende nem a apaga; ela é a luz), e três pedras
de argola com o nome talhado nelas: **DOIS** (GRANDE), **UM** e **TRÊS** (PEQUENAS). O tamanho é o peso (o capítulo 2: GRANDE pesa 2, PEQUENA
1); a grade pede uma GRANDE. O nome é **da pedra**: vai com ela.

**O que não é casa:** o monte de cantaria, o muro e as pedras do eco, a fachada, a grade, o anteparo, as correntes, a porta. **As palavras da
frase do lintel** têm forma de casa de palavra (a auto-mira as mira), mas a frase tem CONFIRMADO: elas **quicam** (o confirmado não se mexe,
`REGRAS_FACES.md` C4; a 1ª vez que o jogador vê isso, antes da s3). **O nome talhado numa pedra** é da pedra (não é uma casa de palavra à
parte: §M.2). Nada de braseiro nem de fogo aberto nesta sala: um fogo aceso perto da porta leria a frase sem a lanterna.

**A porta e o julgamento:** «Tentar abrir» a porta (no átrio, o gesto do capítulo 3). A Casa só abre a porta cuja frase ela lê: a frase do lintel
tem de estar **acesa** (a lanterna no gancho H) e ser **verdade** (a pedra DOIS no gancho da porta, Q). A corrente de Q fica sempre esticada (o
ferrolho é da Casa): **nada se mexe à vista quando a pedra muda**, para a porta não virar oráculo.

### 2.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. No pátio, com a face **EM VEZ DE**: toque a **lanterna** (no poste do andaime). O ✕ fica nela.
2. Entre no átrio (a grade está em cima: a DOIS a segura). Toque o **gancho em cima da porta**: a lanterna vai para ele e a frase do lintel
   aparece: «PEDRA DOIS ABRIR PORTA CONFIRMADO» (a pedra DOIS abre a porta).
3. A pedra DOIS é a do **contrapeso da grade**. Volte ao pátio e toque o **gancho do contrapeso** (a DOIS): o ✕ fica nela.
4. Entre de novo no átrio e toque o **gancho da porta** (o da parede leste, com a pedra UM): a DOIS vai para ele, a UM vai para o contrapeso, e a
   grade **cai atrás de você**.
5. **Tente abrir** a porta: a frase está acesa e é verdade. Ela abre.
(Também: marcar o gancho do lintel no átrio, sair e tocar a lanterna; o resto igual. São os dois caminhos mínimos, de 8 ações.)

### 2.4 Por que é dedução, e o erro (a recusa)
- **Necessário** (o verificador prova): sem a marca que espera, não há saída; a Casa só aceita a lanterna no lintel e a DOIS no gancho da porta
  (uma configuração entre 21 que ela pode ler); em **todos** os caminhos mínimos a DOIS sai do contrapeso por uma troca marcada no pátio e
  terminada no átrio, com a lanterna já no átrio.
- **As armadilhas, cada uma com o porquê no mundo** (nunca na tela; L2):
  - **a DOIS primeiro** (é a pedra que a porta pede): a grade cai atrás, a lanterna ficou no pátio, a frase não se acende mais; tentar abrir:
    recusa;
  - **a troca «de dentro»** (com a frase lida, de pé no átrio: marcar o gancho da porta, sair, tocar o contrapeso): a pedra vai para o lugar certo
    e a grade cai **na frente**; sem pedra grande no pátio, a Casa recusa (a recusa automática «trancado fora», abaixo);
  - **a luz fora do lintel** (a lanterna noutro gancho do átrio): a frase no escuro; recusa;
  - **a pedra que já estava no gancho da porta** (a UM: «o gancho da porta abre a porta»): a frase diz DOIS; recusa;
  - **a pedra pequena no contrapeso** (UM ou TRÊS): a grade não sobe (o peso vai com a pedra);
  - o verificador mede também o modelo errado «o peso fica no lugar» (a grade nunca cairia): haveria 6 caminhos mínimos, uns terminando a troca
    no pátio e uns com a DOIS antes da luz: **é o peso que vai junto que obriga o lado e a ordem**.
- **A recusa:** «Tentar abrir» errado: o escuro, a sala volta ao começo (as quatro coisas nos ganchos do começo, a marca apagada) e o jogador
  volta ao pátio (`ctx.recusa({ entrada: true })`). **A recusa automática «trancado fora»:** o jogador no pátio, a grade em baixo, nenhuma pedra
  grande num gancho do pátio, nem a marca num gancho do átrio com uma pedra grande (que um toque no contrapeso traria): ninguém entra mais, e a
  Casa recusa sozinha (como «trancado dentro» em Temos Visita). O verificador prova que sem ela 1800 estados seriam becos, e que com ela ninguém
  fica preso (no átrio, «Tentar abrir» sempre está à mão).
- **Quem pensa pela metade:** quem leu a frase e não pensa no lado tem 1 chance em 2 de fazer a troca «de dentro» (recusa, e o caminho de novo:
  ~2 min): é o elo fraco, o mesmo de Temos Visita; quem não pensa na luz primeiro, ou acha que o gancho decide, leva uma recusa e aprende com o
  que viu.

### 2.5 O custo de testar à força (o verificador mede; T pensar estimado ~9 min)
- o plano ao acaso de 8 ações abre a porta **1 vez em ~324 mil** (16 ações: 1 em ~14 mil);
- o andarilho cego ~52 mil ações, **~51 h**; o «um por um» ~47 h;
- o explorador que mapeia os estados ~9.700 ações, **~9 h (61 vezes o pensar)**.
- O que a Casa lê no julgamento são só dois ganchos (21 configurações, uma aceita); quem já sabe a resposta ainda tem de chegar lá sem se trancar
  fora: por isso a sorte se mede como numa sala de espaço, como em Temos Visita.

### 2.6 Palavras
A frase do lintel **exige** PEDRA (cap. 2: rótulo na s5, exigida na s12), DOIS, ABRIR e PORTA (cap. 1) e CONFIRMADO (cap. 1); a forma é a de
«PLACA ABRIR PORTA CONFIRMADO» (a lei que diz quem abre a porta, caps. 1 e 2). Os nomes nas pedras (UM, DOIS, TRÊS, cap. 1) são rótulos. Nenhuma
palavra nova. Para o `tools/verify_c4_vocabulario.mjs`: `{ sala: 's2 A Obra Parada', mostra: [...m('rotulo', 'n1', 'n2', 'n3'), ...m('frase',
'pedra', 'n2', 'abrir', 'porta', 'conf')], exige: ['pedra', 'n2', 'abrir', 'porta', 'conf'] }`. **A frase é proposta; o `narrador` revisa**
(ela tem de continuar dizendo QUAL pedra abre a porta, com o nome depois da coisa).

### 2.7 O que se vê de onde
- **Do pátio:** a grade em cima, a corrente do contrapeso e a pedra DOIS nele (o nome à vista); a lanterna no andaime; o eco na obra; o monte.
  Entre o monte e a fachada, **pelas duas grades**, a porta do átrio, o lintel escuro e o gancho vazio em cima (vê-se, não se alcança: o
  verificador confere as duas coisas).
- **Do átrio:** a porta, o gancho H, o gancho da porta com a corrente correndo pela parede até ela (a pedra UM nele), o gancho C1; pela grade do
  anteparo, o vão e o monte. **Não** o contrapeso (ele fica na face do pátio da fachada).
- **Antes da sala (o ensino, §1.12; 20/12, pedido do Pedro):** no tablado da s1, o jogador já viu o mesmo arranjo do lintel daqui: uma porta com a
  lanterna da obra num gancho em cima e a frase acesa, e outra com o gancho vazio e o lintel no escuro. Daqui do pátio, o lintel escuro e o gancho
  vazio do átrio, com a lanterna no andaime, são o arranjo que ele reconhece.

### 2.8 O orçamento (planta §7)
- **O eco da obra parada (C4.1)**, no pátio, como cenário (força 0; nunca fala do Escrivão). A conversa pelo giz vale: escrever perto dele, ele lê e
  mostra o gesto de assentar; o pensamento **«Ainda está construindo.»** · «Still building.» · «Sigue construyendo.» (já escrito no roteiro C4.1)
  quando ele responde. Fica fora do puzzle (não segura casa nenhuma; a mais de 2 m de todas).
- Sem gema, furo, folha nem pergunta na sala (a q19 é do corredor antes dela). Força 0 para o Escrivão.

### 2.9 A ficha da régua
- **Tipo:** introdução da face (a 2ª da Troca).
- **A ideia (I = 3):** cai «a coisa é só um volume» (a s1): a pedra leva o peso, a lanterna leva a luz, a pedra leva o nome; e cai «a marca
  espera, tanto faz o lado» (a s1): o lado em que se termina a troca decide de que lado a grade cai.
- **Obviedade (O = 2):** (a) papel: não (a frase diz QUAL pedra, não como); (b) toda peça como parece: não (a pedra que a porta pede é a que segura
  a grade); (c) regra escrita: não; (d) «qual combinação?»: não, é uma ordem e um lado.
- **Interação (M = 2)** (a Troca muda o Peso, a grade, e a luz, a frase) · **Informação (Inf = 2)** (a frase só se lê com a lanterna no lintel).
- **Com o ensino da s1 (§1.12):** «onde a lanterna vai» passa a ser ensinado antes (o mundo mostra o arranjo, como um glifo); a nota fica a mesma:
  a ideia que sobra (I 3) é a do peso que vai com a pedra e a do lado da troca, e a ordem (a luz antes da DOIS) continua sendo deduzida aqui.
- **A sorte (L1):** p1 (o plano de 8) 1 em ~324 mil; T ideal (o explorador) ~9 h.
- **L2:** só «sim» ou «não» na porta; o mundo mostra o resto (a grade cai, a frase acende). **L3:** «Tentar abrir»; volta tudo (as quatro coisas
  nos ganchos, a marca), e o jogador volta ao pátio.
- **T pensar:** ~9 min · **nota 12** (I 3 · O 2 · M 2 · Inf 2 · F 3): faixa 3 pela conta; entra como a 2ª introdução.

### 2.10 Para os outros
- **Cenógrafo:** a corrente de K tem de se ler subindo à roldana e descendo à grade (é a pista de que a DOIS segura a grade); a de Q correndo pela
  parede até a porta (a pista de que aquele gancho é «da porta»), **sempre esticada**; GRANDE e PEQUENA bem diferentes de tamanho; os nomes
  talhados nas pedras grandes o bastante para ler de longe (e no escuro: a cal do capítulo); a frase do lintel **invisível** sem a lanterna em H
  (como a escrita da porta de Temos Visita, que só aparece na luz de FE) e lida quando ela chega; a lanterna é a luz quente do lugar (o pátio
  claro no começo; o átrio escuro). Os ganchos a mais de 3 m um do outro (a auto-mira pega cada um com a face 4 na mão). O anteparo de grade
  no átrio e o monte no pátio são o que impede o dado de cruzar pelo vão com a grade em cima: se a arte os mudar, o bloco muda junto e o
  verificador roda de novo.
- **Narrador:** a frase do lintel (a proposta acima); a legenda e o subtítulo da sala; os autos. O pensamento do eco já está no roteiro.

### 2.11 O bloco SALA
<!-- SALA:c4obraparada -->
```json
{
  "sala": "A Obra Parada",
  "planta": {"nivel": -63, "largura": 16, "comprimento": 22},
  "caixa": {"X0": -8, "X1": 8, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [27.0, 94.0], "nota": "x do mundo = 27 + x; y do mundo = 94 + z (planta_cap4.py: a sala 2 em x 19 a 35, y 72 a 94)", "entrada": {"parede": "E", "z": -2.0, "de": "a s1 (o corredor de 4 m na y 92; a pergunta q19 no meio)"}, "saida": {"parede": "N", "x": 0.0, "para": "a s3 (x 27 do mundo)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "fachada": {"z0": -12.6, "z1": -11.4, "vao": [-1.0, 1.0]},
  "eco_c41": {"rect": [-7.5, -11.2, -4.5, -10.6], "o_que_e": "o eco da obra parada (cenário, C4.1): o muro baixo que ele assenta e onde ele anda; não é casa"},
  "paredes": [
    [[-8, -11.4], [-1.0, -11.4]],
    [[1.0, -11.4], [8, -11.4]],
    [[-8, -12.6], [-1.0, -12.6]],
    [[1.0, -12.6], [8, -12.6]],
    [[-1.0, -11.4], [-1.0, -12.6]],
    [[1.0, -11.4], [1.0, -12.6]],
    [[-3.0, -9.8], [3.0, -9.8]],
    [[3.0, -9.8], [3.0, -10.2]],
    [[3.0, -10.2], [-3.0, -10.2]],
    [[-3.0, -10.2], [-3.0, -9.8]]
  ],
  "grades": [
    [[-3.0, -13.8], [3.0, -13.8]],
    [[3.0, -13.8], [3.0, -14.2]],
    [[3.0, -14.2], [-3.0, -14.2]],
    [[-3.0, -14.2], [-3.0, -13.8]]
  ],
  "obstaculos": [
    [-3.0, -10.2, 3.0, -9.8],
    [-3.0, -14.2, 3.0, -13.8]
  ],
  "zonas": {
    "Y": {"nome": "o pátio da obra", "rects": [[-8, -11.4, 8, 0]], "toca": ["K", "Y1", "Y2", "Y3"]},
    "D": {"nome": "o átrio do templo", "rects": [[-8, -22, 8, -12.6]], "toca": ["H", "Q", "C1"]}
  },
  "casas": [
    {"id": "K", "especie": "coisa", "colar": "argola", "p": [4.0, 2.3, -11.4], "faces": [[4.0, -11.25]], "o_que_e": "o gancho do contrapeso da grade, na face da fachada do lado do pátio; a corrente sobe à roldana e desce à grade"},
    {"id": "Y1", "especie": "coisa", "colar": "argola", "p": [-4.0, 2.0, -6.0], "faces": [[-4.0, -5.8], [-4.0, -6.2], [-3.8, -6.0], [-4.2, -6.0]], "o_que_e": "gancho num poste do andaime, no meio do pátio"},
    {"id": "Y2", "especie": "coisa", "colar": "argola", "p": [-7.85, 2.0, -3.0], "faces": [[-7.75, -3.0]], "o_que_e": "gancho na parede oeste do pátio"},
    {"id": "Y3", "especie": "coisa", "colar": "argola", "p": [7.85, 1.9, -7.5], "faces": [[7.75, -7.5]], "o_que_e": "gancho na parede leste do pátio"},
    {"id": "H", "especie": "coisa", "colar": "argola", "p": [0, 4.4, -21.8], "faces": [[0, -21.7]], "o_que_e": "o gancho em cima da porta de saída, sobre a frase do lintel"},
    {"id": "Q", "especie": "coisa", "colar": "argola", "p": [7.85, 1.9, -19.0], "faces": [[7.75, -19.0]], "o_que_e": "o gancho do contrapeso da porta, na parede leste do átrio; a corrente corre pela parede até a porta"},
    {"id": "C1", "especie": "coisa", "colar": "argola", "p": [-7.85, 1.9, -17.0], "faces": [[-7.75, -17.0]], "o_que_e": "gancho na parede oeste do átrio"}
  ],
  "coisas": [
    {"id": "LANTERNA", "colar": "argola", "peso": 1, "acesa": true, "nome": null, "o_que_e": "a lanterna da obra: ferro e vidro, pequena, acesa; fechada (o dado de Fogo não a acende nem a apaga)"},
    {"id": "DOIS", "colar": "argola", "peso": 2, "acesa": false, "nome": "n2", "o_que_e": "uma pedra GRANDE de argola, com DOIS talhado nela"},
    {"id": "UM", "colar": "argola", "peso": 1, "acesa": false, "nome": "n1", "o_que_e": "uma pedra PEQUENA de argola, com UM talhado nela"},
    {"id": "TRES", "colar": "argola", "peso": 1, "acesa": false, "nome": "n3", "o_que_e": "uma pedra PEQUENA de argola, com TRÊS talhado nela"}
  ],
  "grade": {"casa": "K", "pesoMin": 2, "s": 6, "aceita": "sobe"},
  "porta": {"frase": ["pedra", "n2", "abrir", "porta", "conf"], "luz": "H", "gancho": "Q", "nome": "n2"},
  "inicio": {"zona": "Y", "em": {"K": "DOIS", "Y1": "LANTERNA", "Y2": "TRES", "Q": "UM"}},
  "custo": {"toque": 3, "tentar": 5, "recusa": 6, "pensar": 9}
}
```

---

## 3. s3 · «Colunas Deitadas» · só língua: a frase da escada · `tools/verify_c4_colunasdeitadas.mjs`

> **20/12, PROJETO (nada no jogo).** A 1ª sala difícil do capítulo e a 1ª com **casas de palavra**. O dado entra só como a mão da Troca, pela
> lousa-painel: nada de física, peso, fogo ou eco (a planta: «o dado fica de fora da 3»). Prova: `node tools/verify_c4_colunasdeitadas.mjs` (OK).

### 3.1 A ideia
A fileira oeste da colunata caiu. Os quatro fustes ficaram **uns sobre os outros**, num monte junto da porta de saída, e o de baixo, **K**, atravessa
o vão da porta. Cada plinto, ainda no lugar, tem o **nome** da coluna talhado nele, um número. Uma **escadaria** sobe pela parede leste e **acaba na
rocha**; nos espelhos dos 15 degraus está talhada uma ordem, sem marca, de baixo para cima:

> «PEGAR PEDRA TRÊS E PEDRA DOIS E PEDRA UM E PEDRA CINCO E ABRIR PORTA»

É a ordem da porta: quem tenta a porta pede à Casa que a faça (a Casa ergue as pedras nomeadas pelas correntes da colunata, **na ordem da frase,
inteira ou nada**: a regra da Lacuna, cap. 2) e, se der, abre. Do jeito que está talhada, não dá. A sala pede três coisas que a frase não diz:

1. **A ordem é a da pilha, de cima para baixo.** A Casa não ergue um fuste que tem outro deitado em cima. Quem está sobre quem se lê melhor **do alto
   da escada** (uma das cruzes fica no meio do monte, embaixo de outro fuste: do chão não se lê). A escada que acaba na pedra não leva a lugar
   nenhum: leva a **olhar**.
2. **O nome do fuste da porta não serve.** O plinto de K diz DOIS, e o da coluna que caiu para baixo da escada, **S**, também diz DOIS, com a marca:
   «DOIS CONFIRMADO». PEDRA DOIS nomeia duas, a Casa não sabe qual e não faz nada (a Lacuna). O nome de S quica (confirmado); o de K **não tem a
   marca** (o plinto dele é um remendo de pedra crua): **é uma palavra, e se troca**. Cai a hipótese da s2 («o nome é da coisa»): lá, o nome
   talhado na pedra ia com ela; aqui o nome está talhado na arquitetura, e a Troca o leva embora.
3. **As palavras que faltam estão num boato.** Na parede sul, um rabisco antigo: «EU CONTAR CINCO PEDRA E QUATRO PORTA E ZERO SINO BOATO». Ele não
   manda nada (é boato), mas as palavras dele são casas. O QUATRO que a escada precisa e o 2º CINCO estão ali como **quantidade** («cinco pedras»);
   levados para a escada, depois de PEDRA, viram **nome** («a pedra CINCO»). O único nome livre com duas cópias é o CINCO (ZERO há um só): K passa
   a se chamar CINCO.

A frase que a Casa faz: «**PEGAR PEDRA QUATRO E PEDRA UM E PEDRA TRÊS E PEDRA CINCO E ABRIR PORTA**», com o plinto de K dizendo **CINCO**.

### 3.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 22 + x e y = 66 + z). A **entrada** é o arco da parede sul em x 5 (vem da s2;
entra-se a -63, num **patamar** 1 m acima do chão, com degraus); a **saída**, a porta da parede norte em x -2. Teto a 7 m.
- **A fileira oeste** (x -6,6): os plintos de **U** (UM CONFIRMADO, z -4), **Q** (QUATRO CONFIRMADO, z -7,5), **K** (DOIS, sem a marca, z -11; pedra
  crua, remendo) e **T** (TRÊS CONFIRMADO, z -14,5). Os quatro fustes caíram para o nordeste, cada um com a quebra apontando para o seu plinto, e
  formam **a pilha** (x -5,6 a 1,6; z -13 a -21,7): **Q sobre U, U sobre T, T sobre K**; K, o de baixo, atravessa o vão da porta, à altura do peito.
  A cruz **U sobre T** fica no meio do monte, embaixo do fuste de Q: do chão não se lê qual está em cima; do alto da escada, sim.
- **A coluna da escada, S** (plinto em x 4, z -9,5, DOIS CONFIRMADO): o fuste dela caiu para baixo do lance alto da escada e o escora.
- **A escadaria** (x 6 a 8, de z -3,5 a -13,5): 15 degraus até um patamar a 4,5 m (z -13,5 a -15,5), onde ela acaba na rocha (o lance de cima caiu
  e a rocha fechou o resto). Os 15 espelhos têm a frase, uma palavra por degrau, de baixo para cima. Do patamar do alto, a pilha fica a 9 m e
  30° abaixo do olho.
- **O boato** (parede sul, a oeste da entrada, à altura do olho): «EU CONTAR CINCO PEDRA E QUATRO PORTA E ZERO SINO BOATO», a giz velho talhado.
- **A porta** (x -2, parede norte): a única PORTA da sala (a entrada é um arco sem porta: «ABRIR PORTA» só pode ser esta).

**As casas** (todas **de palavra**; a família é a moldura do glifo, `lexicon.json`; o dado vai até elas pela lousa-painel):

| onde | casas | quicam (`nunca`) |
|---|---|---|
| a escada | as 15 palavras: 2 verbos (PEGAR, ABRIR), 5 coisas (PEDRA ×4, PORTA), 4 números (TRÊS, DOIS, UM, CINCO), 4 ligações (E) | nenhuma (a ordem não tem marca) |
| o boato | EU, CONTAR, CINCO, PEDRA, E, QUATRO, PORTA, E, ZERO, SINO | a marca BOATO |
| os plintos | o nome de K (DOIS) | os nomes de U, Q, T e S e a marca deles (CONFIRMADO) |

As trocas que mudam algo: os **números** entre os 4 degraus, o plinto de K e os 3 do boato; as **coisas** (PEDRA, PORTA, SINO); os **verbos**
(PEGAR, ABRIR, CONTAR). EU não tem com quem trocar (o único ser): quica sempre. As E são iguais. **O que não é casa:** os fustes, os plintos (só o
nome de K é casa), a escada, as correntes, a porta.

### 3.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Suba a escada até onde ela acaba e olhe o monte de fustes junto da porta: de cima, **Q está sobre U, U sobre T, T sobre K**, e K atravessa a
   porta. A Casa só ergue o que não tem nada em cima: a ordem é **Q, U, T, K**, isto é, QUATRO, UM, TRÊS e o nome de K.
2. O nome de K é DOIS, e o de S (a coluna caída embaixo da escada) também: DOIS nomeia duas. O de S tem CONFIRMADO (quica); o de K, não. Com a face
   **EM VEZ DE**, toque o **CINCO do boato** da parede sul e o **DOIS do plinto de K**: K passa a se chamar CINCO.
3. Na escada (pela lousa-painel), deixe os números dos degraus em **QUATRO, UM, TRÊS, CINCO**: por exemplo, toque o TRÊS e o DOIS (trocam), o DOIS
   (agora no 1º número) e o QUATRO do boato, e o TRÊS e o UM.
4. Diante da porta, **tente abrir**: a Casa ergue Q, U, T e K, nessa ordem, e a porta abre.
(São 4 trocas no mínimo, 8 toques. A ordem das trocas é livre; o que a Casa lê é a frase e o nome de K na hora de tentar.)

### 3.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): das **869.040** frases que a Troca pode montar (os números, as coisas e os verbos, cada um só com a
  própria família), a Casa faz **uma**.
- **Cada pista é necessária:** sem a pilha, 24 ordens serviriam; sem a irmã confirmada (se S tivesse outro nome), K não precisaria mudar de nome
  (2 respostas); sem o boato, não há resposta (o QUATRO e o 2º CINCO vêm dele); se o plinto de K também tivesse a marca, não haveria saída.
- **As armadilhas fecham, cada uma com o porquê no mundo** (nunca na tela): o fuste da porta primeiro (tem outro em cima); a ordem da fileira dos
  plintos, de um lado ou do outro; a ordem já talhada; a pilha lida do chão (as 5 ordens da leitura errada da cruz escondida); ficar com DOIS em K
  (nomeia duas); chamar a irmã S (a escada desaba); CONTAR no lugar de PEGAR, ou ABRIR e PEGAR trocados; SINO ou PORTA no lugar de uma PEDRA.
- **A recusa:** «Tentar abrir» a porta (olhando para ela). Se a Casa não pode fazer a ordem inteira, **nada se mexe**: o escuro, as palavras voltam
  ao lugar do começo (a escada, o boato e o plinto de K), a marca some, o dado na mão (`ctx.recusa()`). Nenhum fuste sobe antes do «sim» (L2: a
  Casa não mostra até onde conseguiu).
- **Ninguém fica preso:** do começo se alcançam os 10.080 arranjos dos números (toda troca se desfaz com ela mesma), e a recusa volta ao começo.
- **Quem pensa pela metade:** quem entende a ordem e o nome mas não sobe para olhar a pilha fica com as 6 ordens que a vista do chão permite: 1 em 6,
  ~3 min (**o elo mais fraco**, registrado: esse jogador já fez a parte difícil, a do nome); sem a pilha nenhuma, 24 ordens, ~12 min; quem lê a
  pilha e não vê o nome de K, ou vê o nome e não vê que o número do boato vira nome na escada, fica preso (nenhuma frase serve).

### 3.5 O custo de testar à força (o verificador mede; T pensar estimado ~15 min)
- **p1 = 1 em 869.040**; a montagem inteira ~59 s (4 trocas, o julgamento e o escuro). Ao acaso, ~14 mil horas.
- **O testador ideal que não lê** (guarda o desenho talhado, que já está certo, e só permuta os números, sem repetir): ~16,7 h, **67 vezes o pensar**.

### 3.6 Palavras
**Exige** PEGAR (o achado é a Lacuna, cap. 2: a demonstração e o efeito), PEDRA, E, ABRIR, PORTA, UM, DOIS, TRÊS, QUATRO, CINCO e CONFIRMADO (caps. 1
e 2). Do boato só se lê: EU, CONTAR, ZERO, SINO e BOATO (todas ensinadas). O verificador confere que as 16 palavras da sala já foram ensinadas por
um canal forte nos capítulos 1 a 3 (lendo as listas dos verificadores de vocabulário deles). **Nenhuma palavra nova.** A sala firma, sem dizer, que
o número antes da coisa é quantidade e depois é nome (`LINGUA.md`): os do boato mudam de papel ao subir a escada. Para o
`tools/verify_c4_vocabulario.mjs`, quando existir: `{ sala: 's3 Colunas Deitadas', mostra: [...m('frase', 'pegar', 'pedra', 'n3', 'e', 'n2', 'n1',
'n5', 'abrir', 'porta'), ...m('rotulo', 'n1', 'n4', 'n2', 'n3', 'conf'), ...m('frase', 'eu', 'contar', 'n5', 'pedra', 'e', 'n4', 'porta', 'n0',
'sino', 'boato'), ...m('efeito', 'pegar')], exige: ['pegar', 'pedra', 'e', 'abrir', 'porta', 'n1', 'n2', 'n3', 'n4', 'n5', 'conf'] }`.
**As frases são propostas; o `narrador` revisa** (a da escada tem de continuar sendo a lista da Lacuna, «PEGAR PEDRA ▢ E PEDRA ▢ …», terminando em
«E ABRIR PORTA»; o boato tem de ter os números ANTES das coisas, como quantidade, e terminar em BOATO).

### 3.7 O que se vê de onde
- **Do patamar da entrada:** a sala inteira de lado: a escada à direita (as palavras dos degraus), a fileira dos plintos à esquerda, o monte junto da
  porta ao fundo, o fuste de K no vão dela. O boato fica na parede atrás de quem entra (vira-se para lê-lo).
- **Do chão:** os nomes dos cinco plintos (a marca nos quatro, a falta dela no de K), a escada, o monte de perto (as cruzes da borda, Q sobre U e T
  sobre K; a do meio, não).
- **Do alto da escada:** o monte de cima: as três cruzes, quem está sobre quem. E o vazio da rocha onde a escada deveria continuar.

### 3.8 O orçamento (planta §7)
A s3 não tem gema, furo, folha, eco nem Escrivão (força 0). **No corredor s3 → s4** (o da x 20 do mundo): **a pergunta q20, EM VEZ DE (a face)**
(`story/quiz.ts`; as opções do roteiro: em vez de · igual, de novo, depois; o texto é do `narrador`). Ela vem depois da 1ª sala em que a Troca mexe
em palavras: bom lugar para o glifo da face ser perguntado.

### 3.9 A ficha da régua
- **Tipo:** sala de puzzle (só língua; a 1ª difícil do capítulo).
- **A ideia (I = 3):** cai «o nome é da coisa» (a s2): o nome talhado no plinto é palavra da arquitetura e a Troca o leva; e cai «o número do boato
  é quantidade»: depois de PEDRA ele vira nome. E a ordem é a da pilha (lida de cima).
- **Obviedade (O = 2):** (a) papel: não (a ordem depende da pilha e do nome); (b) toda peça como parece: não (o fuste da porta é o último; o número
  que falta está numa frase que não manda nada); (c) regra escrita: não; (d) «qual combinação?»: em parte (uma ordem e um nome).
- **Interação (M = 1)** (uma mecânica, a Troca nas palavras, e a ordem que a Casa cumpre) · **Informação (Inf = 2)** (a pilha só se lê do alto da
  escada; o nome sem a marca se nota comparando os cinco plintos).
- **A sorte (L1):** N = 869.040, p1 = 1 em 869.040, c ~59 s; T acaso ~14 mil h; T ideal ~16,7 h (67 ×); o elo mais fraco ~3 min (sem subir).
- **L2:** só «sim» (os fustes sobem e a porta abre) ou «não» (o escuro); **L3:** «Tentar abrir»; voltam as palavras da escada, do boato e do plinto.
- **T pensar:** ~15 min · **nota 11** (I 3 · O 2 · M 1 · Inf 2 · F 3) → **faixa 3**.

### 3.10 Para os outros
- **O motor (o mínimo):**
  1. **A casa de palavra** (o «[depois]» do §M.2 e do §M.7): uma inscrição sem CONFIRMADO declara cada palavra como `Casa` de espécie `palavra`, com
     a família lida de `lexicon.json` (a regra já a aceita: `trocaRegra.js`, `familia`); as palavras de frase com CONFIRMADO e as marcas são `nunca`.
     Um rótulo de uma palavra só (o nome do plinto de K) é uma inscrição de uma palavra.
  2. **`inscription.ts`:** trocar os glifos de dois painéis (cada palavra já é um painel com textura própria) e avisar a sala; a animação do §M.4
     (afundam na pedra e sobem trocadas); o caderno relê a frase como ela está.
  3. **A lousa-painel nas inscrições** (§184): as palavras de uma frase longa (a escada tem 15; o boato, 11) viram alvos do painel, com o direcional
     andando de palavra em palavra; o toque no painel é o toque da Troca na casa. Palavras juntas: nunca mira fina de longe (CLAUDE.md, 15/12).
  4. Nada mais: a ordem, a pilha, as correntes e a porta são da sala.
- **A sala (quem constrói):** a Casa julga em «Tentar abrir» (olhando a porta): monta a ordem pelas posições (verbo, coisa, número…), ergue os fustes
  na ordem da frase, inteira ou nada, e só então mexe em algo (os fustes sobem pelas correntes, um por um, e a porta abre); recusa sem mostrar nada.
  O `estado()` é o que há em cada casa. O `skip()`: os fustes erguidos e a porta aberta. **Depois do «sim», a volta fica livre** (a porta aberta, os
  fustes em cima), como a s2.
- **Cenógrafo:** as quebras dos fustes apontando para os plintos (é assim que se sabe de quem é cada fuste); a cruz U sobre T **escondida do chão e
  clara do alto**; o fuste de K no vão da porta à altura do peito (ninguém passa); o plinto de K remendado, de pedra crua, e o nome dele **sem a
  marca**, enquanto os outros quatro a têm (a diferença tem de se notar ao comparar, não piscar); as correntes da colunata penduradas sobre o monte
  (de onde a Casa ergue); o fuste de S sob o lance alto da escada, escorando-o; o boato a giz velho, à altura do olho. Sem braseiro (no capítulo 4,
  todo braseiro fixo é casa de fogo).
- **Narrador:** as duas frases (a da escada e o boato), a legenda e o subtítulo da sala, os autos, e o texto da q20.


### 3.11 O bloco SALA
<!-- SALA:c4colunasdeitadas -->
```json
{
  "sala": "Colunas Deitadas",
  "planta": {"nivel": -64, "largura": 16, "comprimento": 22, "teto": 7},
  "caixa": {"X0": -8, "X1": 8, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [22.0, 66.0], "nota": "x do mundo = 22 + x; y do mundo = 66 + z (planta_cap4.py: a sala 3 em x 14 a 30, y 44 a 66)", "entrada": {"parede": "S", "x": 5.0, "de": "a s2 (o corredor da x 27 do mundo); entra-se a -63, 1 m acima do chão: o patamar"}, "saida": {"parede": "N", "x": -2.0, "para": "a s4 (x 20 do mundo); no corredor, a pergunta q20"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [3.0, -1.6, 7.0, 0.0], "y": 1.0},
  "escada": {"rect": [6.0, -13.5, 8.0, -3.5], "degraus": 15, "pe": [7.0, -3.5], "topo": {"rect": [5.0, -15.5, 8.0, -13.5], "y": 4.5}, "acaba": "na rocha: o lance de cima caiu e a rocha fechou o resto"},
  "pilha": {"rect": [-5.6, -21.7, 1.6, -13.0], "nota": "os quatro fustes da fileira oeste caídos uns sobre os outros, junto da porta; o de K atravessa o vão dela"},
  "colunas": [
    {"id": "U", "rotulo": "n1", "confirmado": true, "plinto": [-6.6, -4.0], "sobre": ["T"], "o_que_e": "a 1ª da fileira oeste (do sul): o fuste dela está deitado sobre o de T"},
    {"id": "Q", "rotulo": "n4", "confirmado": true, "plinto": [-6.6, -7.5], "sobre": ["U"], "o_que_e": "a 2ª: o fuste dela é o de cima da pilha, sobre o de U"},
    {"id": "K", "rotulo": "n2", "confirmado": false, "plinto": [-6.6, -11.0], "sobre": [], "na_porta": true, "o_que_e": "a 3ª: o plinto é de pedra crua, remendado, e o nome não tem a marca; o fuste é o de baixo da pilha e atravessa a porta"},
    {"id": "T", "rotulo": "n3", "confirmado": true, "plinto": [-6.6, -14.5], "sobre": ["K"], "o_que_e": "a 4ª: o fuste dela está deitado sobre o de K"},
    {"id": "S", "rotulo": "n2", "confirmado": true, "plinto": [4.0, -9.5], "sobre": [], "escora": "a escada", "o_que_e": "a da fileira leste: o fuste caiu para baixo do lance alto da escada e o segura"}
  ],
  "so_de_cima": [["U", "T"]],
  "frase": {"onde": "nos espelhos dos 15 degraus, de baixo (sul) para cima (norte)", "palavras": ["pegar", "pedra", "n3", "e", "pedra", "n2", "e", "pedra", "n1", "e", "pedra", "n5", "e", "abrir", "porta"]},
  "boato": {"onde": "na parede sul, a oeste da entrada, à altura do olho", "p": [-4.5, 1.7, -0.1], "palavras": ["eu", "contar", "n5", "pedra", "e", "n4", "porta", "e", "n0", "sino", "boato"]},
  "porta": {"x": -2.0, "unica": true, "nota": "a única PORTA da sala é a de saída; a entrada é um arco sem porta"},
  "custo": {"toque": 3, "andar": 6, "tentar": 5, "recusa": 6, "pensar": 15}
}
```

---

## 4. s4 · «A Nave» · Troca + Peso + Eco: as duas balanças · `tools/verify_c4_nave.mjs`

> **20/12, PROJETO (nada no jogo).** As três faces juntas pela 1ª vez, já difícil. Prova: `node tools/verify_c4_nave.mjs` (OK; ~13 s, o grafo
> inteiro tem 345 mil estados).

### 4.1 A ideia
A nave do templo, inteira: duas fileiras de colunas de 10 m e, por cima da nave lateral do leste, uma **galeria**. Duas balanças, as duas
**travadas** (o ferrolho do cap. 2) até alguém tentar a porta:
- **a balança alta**, pendurada da abóbada entre as colunas: o prato do **oeste** pende sobre a nave lateral, a 4,4 m, com **duas GRANDES presas** e
  um **gancho** (que só se toca de baixo); o do **leste** fica rente ao parapeito da galeria, a 5 m, e é pequeno: um **berço** só, que o enche;
- **a balança da porta**, no chão, diante da saída: cada prato com um **gancho** e um **berço**; no leste, uma GRANDE e uma PEQUENA presas (3).

«Tentar abrir» a porta solta as duas: **abre se as duas ficam no meio.** As pedras andam só pela Troca (colares argola e quadrado); o dado de Peso e o
eco dele pesam 2 cada. No começo a balança alta **parece quase pronta**: as duas GRANDES soltas estão nela (6 contra 2), e quem leu o capítulo 3 vê
logo o dado e o eco fechando a diferença. **É a armadilha.** A sala pede três coisas:

1. **Na nave, todo gancho tem pedra** (cinco ganchos de argola, cinco pedras de argola): o gancho alto do oeste nunca se esvazia, e o prato oeste da
   alta pesa sempre 5 ou 6. O prato leste, com um berço só, dá no máximo 2: **ele pede o dado de Peso E o eco dele, juntos, no mesmo prato**. Cai a
   hipótese do capítulo 3 («o eco é o dado em outro lugar»): aqui o dado vai **sobre o próprio eco**, e os dois pesam 4.
2. **A balança da porta manda nas GRANDES.** O leste dela começa em 4 (3 presas e o gancho, que sempre tem pedra); o oeste só chega a 4 com as duas
   GRANDES (a de argola no gancho, a quadrada no berço). As GRANDES **descem**; as PEQUENAS **sobem** (uma ao gancho alto, outra ao berço da galeria).
   A alta fecha com 5 contra 5. As trocas entre as duas balanças mexem nas duas **no mesmo quadro**: ninguém carrega nada, e nenhuma pende no meio.
3. **O eco segura o berço em que está.** O prato alto é tão pequeno que o dado posto nele fica dentro do berço: o dado e o eco ali o **seguram** (a
   Troca quica). Então a PEQUENA tem de chegar ao berço **antes** do dado. Quem faz o eco cedo paga: tem de fazê-lo nascer noutro lugar e voltar.

E a altura: o dado de Peso não sobe (o arco dele vai a ~2 m); o prato alto só se alcança **da galeria**, de onde se põe o dado nele.

### 4.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 16 + x e y = 38 + z). A **entrada** é a porta da parede sul em x 4, num
**patamar** a +2 (entra-se a -64, o chão a -66), com uma escada que desce à nave e outra que sobe à galeria; a **saída**, a porta da parede norte em
x -0,5, no chão (depois dela, o corredor de 12 m para a s5, onde a água já se ouve). Pé-direito 10.
- **A colunata:** duas fileiras de cinco colunas em x ±5 (z -5, -9, -13, -17, -21).
- **A galeria leste** (x 5,4 a 8, z -8 a -20,5, a +4,5), com parapeito; dela se toca o berço do prato alto, o gancho mais alto da nave e um berço no
  parapeito, e se põe o dado de Peso no prato alto. Embaixo dela, a nave lateral do leste (coberta: de lá não se arremessa para cima).
- **A balança alta:** o eixo em (0; 9; -13). Prato **HW** (-4,4; 4,4): fixo 4 (duas GRANDES presas por uma cinta) e o gancho **HW1**. Prato **HE**
  (4,4; 5,0), a 1 m do parapeito: o berço **HE1** e, dentro do alvo dele, a bandeja do dado (**THE**).
- **A balança da porta:** o eixo em (0; 1,7; -20,5), o ferrolho dela e o da alta presos à porta. Prato **LW** (-1,6): o gancho **LW1**, o berço
  **LW2** e a bandeja **TLW**; prato **LE** (1,6): fixo 3 (uma GRANDE e uma PEQUENA presas), o gancho **LE1**, o berço **LE2** e a bandeja **TLE**.

**As casas** (todas de **coisa**; a pedra leva o peso; as presas não são casas):

| casa | colar | onde | no começo | de onde se toca |
|---|---|---|---|---|
| HW1 | argola | o gancho do prato oeste da alta (4,7 m) | GRANDE | só do chão, embaixo dele |
| HE1 | quadrado | o berço do prato leste da alta (5,2 m) | GRANDE | só da galeria |
| LW1 · LE1 | argola | os ganchos da balança da porta | PEQUENA · GRANDE | do chão e da galeria |
| LW2 · LE2 | quadrado | os berços da balança da porta | vazio · PEQUENA | do chão e da galeria |
| A1 | argola | um gancho numa coluna do oeste | PEQUENA | do chão |
| Z1 | argola | o gancho mais alto da nave (7,6 m, parede leste) | PEQUENA | só da galeria |
| Q1 · Q3 | quadrado | berços nas bases de duas colunas | PEQUENA · vazio | do chão e do patamar |
| Q2 | quadrado | um berço no parapeito da galeria | vazio | só da galeria |

**As pedras:** de argola, 2 GRANDES e 3 PEQUENAS (os 5 ganchos, sem nenhum vazio); quadradas, 1 GRANDE e 2 PEQUENAS (6 berços, 3 vazios). GRANDE
pesa 2, PEQUENA 1 (cap. 2). **As bandejas** (onde o dado de Peso pára e o eco nasce): TLW e TLE (do chão) e THE (da galeria; segura HE1).

### 4.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Desça à nave. Com a face **EM VEZ DE**: toque o **gancho alto do oeste** (a GRANDE dele) e o **gancho oeste da balança da porta** (a PEQUENA): a
   GRANDE desce, a PEQUENA sobe.
2. Toque o **berço oeste da balança da porta** (vazio) e o **berço leste** (a PEQUENA): a PEQUENA vai para o oeste. Toque de novo o **berço oeste**
   (agora com a PEQUENA): o ✕ fica nele.
3. Suba à galeria. Toque o **berço do prato alto** (a GRANDE quadrada): ela desce para o berço oeste da porta e a PEQUENA sobe para o prato alto.
4. Ainda da galeria, toque o **gancho mais alto** (uma PEQUENA) e o **gancho leste da balança da porta** (a GRANDE de argola): a GRANDE vai para o
   alto da parede, a PEQUENA para a porta.
5. Com a face de **Peso**, ponha o dado no **prato alto** (da galeria). Mude para **DE NOVO** e recolha: o eco fica ali. Ponha o dado de Peso **de
   novo no mesmo prato**, sobre o eco.
6. Desça à nave e **tente abrir**: a alta, 4 + 1 contra 1 + 2 + 2; a da porta, 2 + 2 contra 3 + 1. As duas ficam no meio e a porta abre.
(17 ações no mínimo. As trocas em qualquer ordem, desde que a do berço alto venha antes do dado nele; os passos 1 e 2 também se fazem da galeria.)

### 4.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): dos **2.128** estados que a Casa pesa (o que há nos 6 pratos, o dado e o eco), **um** fica no meio nas
  duas: HW1 = PEQUENA, HE1 = PEQUENA, LW1 = GRANDE, LW2 = GRANDE, LE1 = PEQUENA, LE2 vazio, o dado e o eco no prato alto.
- **A conta, passo a passo (o que o jogador deduz):** a da porta: o leste ≥ 3 + 1; o oeste ≤ 2 + 2 → os dois em 4, as duas GRANDES no oeste, uma
  PEQUENA no gancho leste e o berço leste vazio. Com a GRANDE quadrada lá embaixo, o berço alto só pode ter uma PEQUENA (ou nada); o gancho alto do
  oeste, com as GRANDES de argola ocupadas, também PEQUENA: a alta pede 5 no leste = 1 + o dado + o eco.
- **Cada pista é necessária:** se o eco e o dado no mesmo prato contassem uma vez só, não haveria saída; sem a galeria (o dado de Peso longe do
  prato alto), não haveria saída; com um gancho de argola vazio na sala, a alta fecharia sem o eco (6 jeitos): é o gancho sempre cheio que obriga
  o dado e o eco juntos. Todos os caminhos mínimos trocam o berço alto antes do dado e cruzam as duas balanças pelo menos uma vez.
- **As armadilhas, cada uma com o porquê no mundo:**
  - **«a alta já está quase»** (as GRANDES em cima, o dado e o eco no prato alto: 6 = 6): a da porta não fecha nunca (o oeste até 3, o leste desde 4);
  - **o dado sozinho, o eco sozinho, ou os dois em pratos diferentes** (o hábito do capítulo 3): nenhuma resposta;
  - **o eco antes da troca:** o berço alto quica (o eco o segura); é preciso refazer o eco noutro lugar e voltar (20 ações em vez de 17);
  - **esvaziar o gancho alto:** não há gancho de argola vazio para onde mandar a pedra.
- **A recusa:** «Tentar abrir» a porta (no chão, olhando para ela). Errado: as balanças **não pendem** (L2); o escuro; as pedras de volta aos
  lugares do começo, o eco desfeito, o dado na mão, o jogador no patamar (`ctx.recusa({ entrada: true })`).
- **Ninguém fica preso:** dos 345.601 estados, todos levam à porta (do chão, «Tentar abrir» está sempre à mão; o dado se recolhe de qualquer lugar e
  o eco se refaz).
- **Quem pensa pela metade:** quem fecha a alta com as GRANDES em cima fica preso (contradição na da porta); quem faz a conta e esquece a ordem paga
  ~1 min; **quem acerta a balança da porta e chuta a alta** tem 64 estados, ~45 min de montagens (**o elo mais fraco, 2,5 vezes o pensar**); quem
  não pensa no eco somando com o dado fica preso.

### 4.5 O custo de testar à força (o verificador mede; T pensar estimado ~18 min)
- **p1 = 1 em 2.128**; a montagem inteira ~84 s (o caminho de 17 ações, com a subida à galeria, e o escuro). O plano ao acaso de 17 ações chega à
  porta 1 vez em ~272 bilhões.
- T acaso ~50 h; **o testador ideal que não lê** (sem repetir estado) ~25 h, **83 vezes o pensar**.

### 4.6 Palavras
**Nenhuma exigida.** Se o cenógrafo quiser, o IGUAL na cartela do poste de cada balança (o desenho do cap. 2, rótulo, não exigido). Para o
`tools/verify_c4_vocabulario.mjs`: `{ sala: 's4 A Nave', mostra: [], exige: [] }` (ou `mostra: [...m('rotulo', 'igual')]` com a cartela).

### 4.7 O que se vê de onde
- **Do patamar da entrada:** a nave inteira de cima (+2): as duas balanças travadas, as GRANDES no alto, a galeria à direita, a porta ao fundo.
- **Do chão:** a balança da porta de perto; o prato oeste da alta e o gancho dele por baixo; o prato leste da alta, de longe, contra o parapeito (vê-se
  que há uma pedra nele, não se alcança). Da nave lateral do leste, embaixo da galeria, não se vê nem se arremessa para cima.
- **Da galeria:** o prato alto ao lado (o berço, a bandeja), o gancho mais alto acima, a balança da porta lá embaixo, ao norte.

### 4.8 O orçamento (planta §7)
A planta não põe nada na s4: sem gema, furo, folha, eco de cenário, pergunta nem Escrivão (força 0). **É o lugar de parar e olhar** da 1ª metade (a
colunata inteira, a mais alta), e a saída leva ao corredor de 12 m com a água se ouvindo antes de se ver (a s5). A q20 é do corredor de antes (s3 → s4).

### 4.9 A ficha da régua
- **Tipo:** sala de puzzle (a 1ª com as três faces; «já difícil»).
- **A ideia (I = 3):** cai «a balança alta já está quase» (as GRANDES descem, as PEQUENAS sobem); cai «o eco é o dado em outro lugar» (o cap. 3):
  aqui o dado vai sobre o próprio eco; e a ordem: o eco segura o berço.
- **Obviedade (O = 2):** (a) papel: não (a conta só fecha com o que a sala não diz: o gancho sempre cheio, o eco somando); (b) toda peça como parece:
  não (a balança que parece certa é a que muda); (c) regra escrita: não; (d) «qual combinação?»: em parte.
- **Interação (M = 3)** (um laço: a Troca muda as duas balanças no mesmo quadro; o Peso e o Eco somam num prato; o eco segura o berço que a Troca
  precisa) · **Informação (Inf = 2)** (o prato alto só se alcança e se vê de perto da galeria; o gancho alto do oeste, só de baixo).
- **A sorte (L1):** N = 2.128, p1 = 1 em 2.128, c ~84 s; T acaso ~50 h; T ideal ~25 h (83 ×); o elo mais fraco 2,5 × (quem acerta a da porta).
- **L2:** só «sim» (a porta abre) ou «não» (o escuro; travadas, as balanças não pendem); **L3:** «Tentar abrir»; voltam as pedras, o eco, o dado.
- **T pensar:** ~18 min · **nota 13** (I 3 · O 2 · M 3 · Inf 2 · F 3): faixa 4 pela conta; entra como faixa 3 (não é fim de capítulo).

### 4.10 Para os outros
- **O motor (o mínimo):** quase nada. A Troca, o Peso e o Eco já existem; a sala é a dona do estado (§M.1).
  1. **A balança de casas:** a `makeScale` de hoje (`pesoFisica.ts`) desenha pedras fixas e soma só o dado de Peso. Para esta sala: as pedras soltas
     ficam nas casas (a sala as desenha e as troca), e a balança precisa ler o peso de fora: um `carga?(lado)` (o peso das casas dela, que a sala
     calcula) e **o eco do Peso numa bandeja** (como a placa já conta, `pesoFisica.ts` linha ~95). As presas continuam como hoje (`left`/`right`).
     Travada até «Tentar abrir»; solta, pende ou fica no meio (como as do cap. 2).
  2. **O dado parado e o eco seguram a casa em cujo alvo estão** (já é a regra 2 do §M.3, `presa` em `troca.ts`): o alvo do berço HE1 é a caixa do
     prato alto inteiro (o dado posto ali fica dentro dela). Conferir no jogo que o dado e o eco na bandeja THE seguram HE1 e não seguram nada mais.
  3. **O dado de Peso pousado sobre o eco** (o eco não é sólido): conferir que o dado posto na mesma bandeja pousa nela (e não em cima do eco) e que a
     balança soma os dois. Nada mais de motor.
- **A sala (quem constrói):** o julgamento é «Tentar abrir» (no chão, olhando para a porta): solta os dois ferrolhos; as duas no meio abrem; senão,
  `ctx.recusa({ entrada: true })`. Antes disso, as balanças não se mexem (L2). O `estado()` é o conteúdo das 11 casas, o dado e o eco. O `skip()`:
  as duas no meio e a porta aberta. **A volta:** depois do «sim», a porta fica aberta e as balanças travadas no meio.
- **Cenógrafo:** a altura é a sala: o prato alto rente ao parapeito da galeria, a 5 m, longe de tudo o que é chão; o gancho alto do oeste visível de
  baixo; as presas com a cinta de ferro (o cap. 2); GRANDE e PEQUENA bem diferentes; os colares (argola e quadrado) legíveis de longe; o prato alto
  **pequeno** (o berço o enche: é por isso que o dado ali o segura); as casas a mais de 2 alvos umas das outras (os ganchos de uma balança ficam a
  ~0,7 m do berço do mesmo prato: alvos de caixa, a auto-mira pega cada um; conferir no jogo). A colunata de 10 m é o momento de olhar da 1ª
  metade.
- **Narrador:** a legenda e o subtítulo da sala, os autos. Nenhum texto no puzzle.

### 4.11 O bloco SALA
<!-- SALA:c4nave -->
```json
{
  "sala": "A Nave",
  "planta": {"nivel": -66, "largura": 16, "comprimento": 24, "teto": 10},
  "caixa": {"X0": -8, "X1": 8, "Z0": -24, "Z1": 0},
  "mundo": {"origem": [16.0, 38.0], "nota": "x do mundo = 16 + x; y do mundo = 38 + z (planta_cap4.py: a sala 4 em x 8 a 24, y 14 a 38)", "entrada": {"parede": "S", "x": 4.0, "de": "a s3 (o corredor da x 20 do mundo, a pergunta q20 no meio); entra-se a -64, 2 m acima do chão: o patamar"}, "saida": {"parede": "N", "x": -0.5, "para": "a s5 (o corredor de 12 m na x 15,5 do mundo: a água já se ouve)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "peso_alcance": {"posicionar": 3.2, "fisica2": {"speed": 6.5, "up": 0.1, "g": 30}, "nota": "o dado de Peso se põe a até 3,2 m do olho; arremessado (PHYS[2] do scene.ts: cai e fica), sobe ~0,7 m acima da mão e vai ~1,4 m"},
  "mao": 1.34,
  "zonas": {
    "L": {"nome": "o patamar da entrada", "rect": [2.0, -2.5, 6.0, 0.0], "y": 2.0, "toca": ["Q1", "Q3"], "poe": []},
    "F": {"nome": "o chão da nave", "rect": [-8.0, -24.0, 8.0, -2.5], "y": 0.0, "toca": ["HW1", "LW1", "LW2", "LE1", "LE2", "A1", "Q1", "Q3"], "poe": ["TLW", "TLE"]},
    "G": {"nome": "a galeria leste (+4,5; pela escada do patamar)", "rect": [5.4, -20.5, 8.0, -8.0], "y": 4.5, "toca": ["HE1", "Z1", "Q2", "LW1", "LW2", "LE1", "LE2", "Q3"], "poe": ["THE"]}
  },
  "andar": [["L", "F"], ["L", "G"]],
  "colunata": {"x": [-5.0, 5.0], "z": [-5.0, -9.0, -13.0, -17.0, -21.0], "nota": "duas fileiras de cinco colunas de 10 m; a galeria leste corre por cima da nave lateral do leste"},
  "balancas": {
    "alta": {"nome": "a balança alta (a do templo)", "eixo": [0.0, 9.0, -13.0], "pratos": {"HW": {"p": [-4.4, 4.4, -13.0], "fixo": 4, "nota": "duas GRANDES presas por uma cinta (4)"}, "HE": {"p": [4.4, 5.0, -13.0], "fixo": 0, "nota": "rente ao parapeito da galeria, a 1 m dele"}}},
    "baixa": {"nome": "a balança da porta", "eixo": [0.0, 1.7, -20.5], "pratos": {"LW": {"p": [-1.6, 0.8, -20.5], "fixo": 0}, "LE": {"p": [1.6, 0.8, -20.5], "fixo": 3, "nota": "uma GRANDE e uma PEQUENA presas (3)"}}}
  },
  "casas": [
    {"id": "HW1", "colar": "argola", "prato": "HW", "p": [-4.4, 4.7, -13.0], "o_que_e": "o gancho do prato oeste da balança alta (pende sobre a nave lateral do oeste: só se toca de baixo)"},
    {"id": "HE1", "colar": "quadrado", "prato": "HE", "p": [4.4, 5.2, -13.0], "o_que_e": "o berço do prato leste da balança alta; o prato é pequeno: o berço o enche, e o dado que se põe nele fica dentro do alvo do berço"},
    {"id": "LW1", "colar": "argola", "prato": "LW", "p": [-1.6, 1.6, -20.5], "o_que_e": "o gancho do prato oeste da balança da porta"},
    {"id": "LW2", "colar": "quadrado", "prato": "LW", "p": [-1.6, 0.9, -20.9], "o_que_e": "o berço do prato oeste da balança da porta (atrás da bandeja do dado)"},
    {"id": "LE1", "colar": "argola", "prato": "LE", "p": [1.6, 1.6, -20.5], "o_que_e": "o gancho do prato leste da balança da porta"},
    {"id": "LE2", "colar": "quadrado", "prato": "LE", "p": [1.6, 0.9, -20.9], "o_que_e": "o berço do prato leste da balança da porta"},
    {"id": "A1", "colar": "argola", "prato": null, "p": [-5.0, 2.0, -9.0], "o_que_e": "um gancho numa coluna do oeste, virado para a nave"},
    {"id": "Z1", "colar": "argola", "prato": null, "p": [7.9, 7.6, -17.0], "o_que_e": "o gancho mais alto da nave, na parede leste, acima da galeria"},
    {"id": "Q1", "colar": "quadrado", "prato": null, "p": [-5.6, 0.6, -5.0], "o_que_e": "um berço na base de uma coluna do oeste"},
    {"id": "Q2", "colar": "quadrado", "prato": null, "p": [7.6, 5.0, -11.0], "o_que_e": "um berço no parapeito da galeria"},
    {"id": "Q3", "colar": "quadrado", "prato": null, "p": [5.0, 0.6, -5.0], "o_que_e": "um berço na base da 1ª coluna do leste, embaixo do patamar"}
  ],
  "bandejas": [
    {"id": "TLW", "prato": "LW", "p": [-1.6, 0.8, -20.2], "segura": []},
    {"id": "TLE", "prato": "LE", "p": [1.6, 0.8, -20.2], "segura": []},
    {"id": "THE", "prato": "HE", "p": [4.4, 5.2, -13.0], "segura": ["HE1"]}
  ],
  "pedras": {"Ga": {"colar": "argola", "peso": 2}, "Pa": {"colar": "argola", "peso": 1}, "Gq": {"colar": "quadrado", "peso": 2}, "Pq": {"colar": "quadrado", "peso": 1}},
  "inicio": {"zona": "L", "em": {"HW1": "Ga", "LW1": "Pa", "LE1": "Ga", "A1": "Pa", "Z1": "Pa", "HE1": "Gq", "LE2": "Pq", "Q1": "Pq"}},
  "porta": {"julgamento": "Tentar abrir (no chão, olhando para a porta): as duas balanças se soltam; abre se as duas ficam no meio"},
  "custo": {"toque": 3, "andar": 8, "dado": 3, "tentar": 5, "recusa": 6, "pensar": 18}
}
```

---

## 6. s6 · «Por Cima das Casas» · os ecos como peça: a frase muda de dono · `tools/verify_c4_porcimadascasas.mjs`

(A s5 «Onde a Água Cai» é o respiro 1, sem puzzle: é do cenógrafo. Desta ficha ela só dá o corredor de chegada, §6.10.)

> **20/12, PROJETO (nada no jogo).** Os ecos como peça (planta.md §4: «a frase muda de dono») e o achado de ESCOLHER e ESCOLHA (§7). Prova:
> `node tools/verify_c4_porcimadascasas.mjs` (OK, ~2 s: os 518.400 estados). Nada muda na planta. O tipo não repete as s1 a s4 (espaço,
> máquina, só língua, balanças): aqui a frase é uma COISA que muda de dono, e os ecos são as peças que dizem o que é verdade.
>
> **21/12, NO JOGO (graybox, `rooms/c4porcimadascasas.ts`; DESIGN.md §250).** O bloco SALA foi colado na sala sem mudança (o verificador o lê de lá)
> e a regra (`faz`, `diz`, `aceita`) passou para `src/scene/porcimaLeitura.js`, que a sala e o verificador importam. O que ficou diferente do
> projeto, o mínimo: (1) até a s10 existir, o fundo pintado da praça fica a 7 m abaixo da laje, não a 25 (a névoa da sala apaga o que passa de
> ~12 m), e o dado que cai pela boca para nele; (2) os degraus do patamar ocupam a largura dele quase toda (ainda para o leste); (3) a tábua de hO
> pende de uma tira de ferro da trave do guincho, virada para o norte; (4) o alvo de um gancho é a caixa da tábua (±0,78 m ao longo da parede);
> (5) a prateleira de quem conta não virou lousa-painel (a auto-mira separou os três nichos no PC e no celular emulado).

### 6.1 A ideia
Por cima das casas da cidade, a oficina onde os Contáveis separavam as pedras das casas e as desciam por uma boca no chão (a **laje partida**:
embaixo, 25 m, a praça da s10 e as janelas acesas). Três **ecos** trabalham, cada um no seu lugar, e o quarto lugar é um **banco vazio** na beira
da laje (quem descia as pedras foi chamado). Em cima de cada lugar, num gancho, uma **tábua** com uma frase talhada: «EU ...». No lintel da porta,
a lei da oficina, «DIZER IGUAL FAZER CONFIRMADO». **A Casa abre a porta quando a tábua de cada lugar diz a verdade de quem está embaixo dela.**

As tábuas são coisas de argola (a frase talhada vai com elas, §M.2); as pedras, coisas quadradas com o nome talhado (UM a CINCO) e um tamanho
(GRANDE ou PEQUENA). Os ecos não se mexem de lugar e não seguram casa nenhuma: **eles fazem, e o que fazem depende das pedras ao alcance deles.**
- **Quem pega** estende a mão para o nicho do bloco dele e ergue o que houver: pega o que está **no lugar**.
- **Quem escolhe** olha as duas pedras da bancada dele (o rótulo ESCOLHA na frente) e pega a **GRANDE**, em vez da pequena: escolhe a **pedra**,
  não o lado. Duas do mesmo tamanho: olha uma, olha a outra, e não pega nenhuma.
- **Quem conta** bate uma vez em cada pedra da prateleira dele: quantas batidas, tantas pedras.

A sala pede quatro coisas que nenhuma parede diz:
1. **A frase muda de dono.** EU é quem está embaixo da tábua: a mesma tábua, noutro gancho, diz outra coisa (de outro). As tábuas começam fora do
   lugar, menos uma.
2. **O lugar vazio também diz.** A tábua de lá é lida, e lá EU é ninguém: só serve uma frase sem dono (NINGUÉM, ALGUÉM). E a do cabide, na parede
   sul, não é lida (é guarda: nenhum lugar embaixo).
3. **Quem escolhe também pega.** ESCOLHER se escreve PEGAR + EM VEZ DE: «EU PEGAR PEDRA TRÊS» é verdade de quem escolhe a TRÊS. Cai «a tábua de
   PEGAR é do que pega».
4. **A tábua que já é verdade tem de sair.** No começo, «EU ESCOLHER PEDRA UM» pende em cima de quem escolhe, e ele escolhe a UM: a demonstração
   de ESCOLHER. Mas o banco vazio diz «NINGUÉM ESCOLHER PEDRA UM», e só ela cabe lá (a outra sem dono, «ALGUÉM ESCOLHER PEDRA DOIS», nunca é
   verdade: a DOIS é pequena). Quem cede é quem escolhe: ele tem de escolher **outra** pedra, a TRÊS, **em vez da** UM. A Troca faz exatamente
   isso, numa troca só: a UM da bancada pela TRÊS do nicho de quem pega.

### 6.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 36 + x e y = -8 + z). A **entrada** é a da parede oeste em z -14 (vem da s5;
entra-se a -66, num **patamar** 1 m acima do chão, no canto noroeste, com degraus para o leste); a **saída**, a porta da parede leste em z -8 (a
argola: é a porta que julga), com o lintel. Teto a 7 m. Sem braseiro nem lamparina (no capítulo 4 seriam casas de fogo); sem furo.
- **Quem escolhe** (parede norte, x -2,5): a bancada (o rótulo ESCOLHA na frente), os nichos **e1** (x -3,4) e **e2** (x -1,6); o eco atrás dela,
  de frente para a sala; o gancho **hE** em cima (3 m).
- **Quem conta** (parede norte, x 4): a prateleira com **k1**, **k2** e **k3** (x 2,8 / 4 / 5,2); o eco atrás; o gancho **hK** em cima.
- **Quem pega** (parede leste, z -11,5): o bloco com o nicho **p1**; o eco de pé entre o bloco e a parede, virado para a sala; o gancho **hP**.
- **O banco vazio** (na beira leste da laje, x -1,3; z -5,75): o banco, a corda enrolada, a trave do guincho com o gancho **hO** em cima.
- **A laje partida** (x -5,5 a -2; z -7,5 a -4): o buraco, com borda de 30 cm e colisão; no mundo, em cima da praça da s10.
- **O cabide das tábuas** (parede sul): os ganchos **r1** (x -4) e **r2** (x 0), a 2,4 m. Guarda: nenhum lugar embaixo, nenhum banco.

| casa | colar | onde | no começo |
|---|---|---|---|
| hE | argola | em cima de quem escolhe | **T1** «EU ESCOLHER PEDRA UM» (verdade: ele escolhe a UM) |
| hK | argola | em cima de quem conta | **T2** «EU PEGAR PEDRA TRÊS» |
| hP | argola | em cima de quem pega | **T3** «EU CONTAR DOIS PEDRA» |
| hO | argola | em cima do banco vazio | **T4** «NINGUÉM ESCOLHER PEDRA UM» |
| r1 · r2 | argola | o cabide | **T5** «EU PEGAR PEDRA UM» · **T6** «ALGUÉM ESCOLHER PEDRA DOIS» |
| e1 · e2 | quadrado | a bancada de quem escolhe | DOIS (pequena) · **UM** (grande) |
| k1 · k2 · k3 | quadrado | a prateleira de quem conta | QUATRO (pequena) · vazio · CINCO (pequena) |
| p1 | quadrado | o nicho de quem pega | **TRÊS** (grande) |

Seis tábuas em seis ganchos (nenhum gancho fica vazio; as tábuas só trocam entre si), cinco pedras em seis nichos (o vazio anda). **O que não é
casa:** os ecos (não seguram casa nenhuma: só alcançam), os bancos, a bancada, a prateleira, o bloco, a laje, a trave, o lintel (tem CONFIRMADO:
quica). **O rótulo ESCOLHA** é casa de palavra (conceito) sem par na sala: quica sempre. As palavras das tábuas e os nomes das pedras são da coisa.

### 6.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Veja o que cada eco faz: quem escolhe pega a UM (a grande) em vez da DOIS; quem conta bate duas vezes; quem pega ergue a TRÊS. Leia as tábuas:
   só a de quem escolhe é verdade.
2. O banco vazio também é lido, e lá só serve uma frase sem EU: «NINGUÉM ESCOLHER PEDRA UM» ou «ALGUÉM ESCOLHER PEDRA DOIS». A segunda nunca é
   verdade (quem escolhe pega sempre a grande, e entre duas pequenas não pega nenhuma; a DOIS é pequena). Então fica a primeira, e **quem escolhe
   não pode escolher a UM**: a tábua dele, verdadeira agora, tem de sair.
3. O que ele pode dizer: ESCOLHER é PEGAR + EM VEZ DE, ele pega o que escolhe. Quem pega só pega uma pedra; as duas tábuas de PEGAR vão uma para
   cada um: «EU PEGAR PEDRA TRÊS» para quem escolhe, «EU PEGAR PEDRA UM» para quem pega. Quem conta fica com «EU CONTAR DOIS PEDRA».
4. Com a face **EM VEZ DE**, toque a **UM** (na bancada de quem escolhe) e a **TRÊS** (no nicho de quem pega): elas trocam. Agora quem escolhe
   escolhe a TRÊS em vez da DOIS, quem pega ergue a UM, e quem conta continua batendo duas vezes.
5. As tábuas: toque a de cima de **quem escolhe** e a de cima de **quem conta** (trocam); a de cima de **quem conta** (agora «EU ESCOLHER PEDRA
   UM») e a de cima de **quem pega**; a de cima de **quem pega** (de novo «EU ESCOLHER PEDRA UM») e «EU PEGAR PEDRA UM», no **cabide**. Fica: quem
   escolhe, «EU PEGAR PEDRA TRÊS»; quem conta, «EU CONTAR DOIS PEDRA»; quem pega, «EU PEGAR PEDRA UM»; o banco vazio, «NINGUÉM ESCOLHER PEDRA UM».
6. Diante da porta, **tente abrir**: as quatro dizem a verdade, e a porta abre.
(São 4 trocas no mínimo, 8 toques, em qualquer ordem. Na bancada, a TRÊS pode ficar de qualquer lado e com qualquer pequena ao lado; na
prateleira, o vazio pode ir para qualquer nicho, desde que fiquem duas pedras: o que a Casa lê é o mesmo.)

### 6.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): dos **518.400** estados (720 arranjos de tábuas × 720 de pedras), a Casa aceita **uma leitura**
  (72 estados físicos dão nela: a ordem do cabide, a da prateleira, qual pequena fica ao lado da TRÊS e de que lado). A mais perto do começo, a 4
  trocas, é uma só.
- **Cada pista é necessária:** sem o banco vazio ser lido, 13 leituras (o começo com as tábuas de quem conta e de quem pega trocadas já seria uma);
  sem o critério de quem escolhe (a grande; entre iguais, nenhuma), 5; sem a conta de quem conta, 3 (quem escolhe poderia pegar a TRÊS sozinha,
  sem escolher). Sem ler ESCOLHER como PEGAR + EM VEZ DE, nenhuma resposta. A borda «uma pedra só na bancada» (ele pega sem escolher), lida de um
  jeito ou de outro, dá a mesma resposta: a solução não passa por ela.
- **As armadilhas, cada uma com o porquê no mundo** (nunca na tela):
  - **o óbvio:** trocar as tábuas de quem conta e de quem pega (uma troca): três lugares certos, e o banco vazio desmente quem escolhe; recusa;
  - **«a tábua que já é verdade fica»:** com ela em cima de quem escolhe, nenhuma resposta (o banco vazio a desmente sempre);
  - **«PEGAR é do que pega»:** nenhuma resposta (as duas tábuas de PEGAR não cabem num eco só);
  - **«o cabide também é lido»:** nenhuma resposta («ALGUÉM ESCOLHER PEDRA DOIS» nunca é verdade);
  - **mexer só nas tábuas, ou só nas pedras:** nenhuma resposta, das duas maneiras (as duas mãos da Troca são necessárias);
  - **«quem escolhe pega do lado direito»:** o começo deixa ler assim (a grande está à direita); quem não testa fica com 5 leituras, e a certa
    entre elas (o elo fraco, abaixo).
- **A recusa:** «Tentar abrir» a porta (olhando para ela). Errado: nenhuma tábua acende, nenhum eco para (L2); o escuro; as tábuas e as pedras
  voltam aos lugares do começo, a marca some, o jogador volta ao patamar (`ctx.recusa({ entrada: true })`).
- **Ninguém fica preso:** as trocas de cada colar geram todos os arranjos (toda troca se desfaz com ela mesma), nenhum eco segura casa, e a recusa
  volta ao começo. O eco do dado (DE NOVO) num nicho o segura, como em toda sala do capítulo; outro eco em qualquer lugar o solta.
- **Quem pensa pela metade:** quem não testou o critério de quem escolhe (acha que é o lado, ou que entre iguais ele pega uma) fica com 5 leituras,
  ~2 a 3 min chutando (**o elo mais fraco**: ele já fez as quatro ideias; pôr duas pequenas na bancada mostra o critério na hora); quem não lê o
  banco vazio, 13 (~5 min, e a 1ª recusa já é a do óbvio); quem lê ESCOLHER sem o PEGAR dentro, ou acha que o cabide conta, fica sem resposta.

### 6.5 O custo de testar à força (o verificador mede; T pensar estimado ~18 min)
- **N = 12.960** leituras que a Casa pode julgar (as tábuas dos quatro lugares × o que os ecos fazem): **p1 = 1 em 12.960**; um estado ao acaso
  passa 1 vez em 7.200.
- c ~55 s para montar a solução (4 trocas, «Tentar abrir» e o escuro); uma leitura qualquer pede 5 trocas em média (~66 s).
- T acaso ~237 h; **o testador ideal que não lê** (cada leitura uma vez, da mais barata para a mais cara) ~2.600 tentativas, **~36 h, 119 vezes o
  pensar**.

### 6.6 Palavras (e o achado de ESCOLHER e ESCOLHA)
- **Exige** EU, PEGAR, PEDRA, CONTAR, NINGUÉM, ALGUÉM, UM, DOIS, TRÊS (as tábuas), DIZER, IGUAL, FAZER e CONFIRMADO (o lintel): todas ensinadas por
  um canal forte nos capítulos 1 a 3 (o verificador confere nas listas deles). Os nomes das pedras (UM a CINCO) são rótulos.
- **ESCOLHER, o achado (demonstração rotulada):** no começo, a única tábua verdadeira da sala é «EU ESCOLHER PEDRA UM», em cima do eco que escolhe,
  e ele faz, a cada laço, o que ela diz: olha as duas, pega a grande em vez da pequena. O glifo é PEGAR + EM VEZ DE, as duas já lidas («pegar em vez
  de»). E a sala **cobra** a palavra: «NINGUÉM ESCOLHER PEDRA UM» e «ALGUÉM ESCOLHER PEDRA DOIS» só se julgam sabendo o que é escolher (a grande, e
  entre iguais nenhuma), e a solução passa por «quem escolhe também pega». Depois da sala, no corredor 6→7, **a pergunta q21** (escolher · pegar,
  trocar, dar).
- **ESCOLHA, o achado (objeto rotulado):** o rótulo talhado na frente da bancada de quem escolhe. O glifo é o desenho de PEGAR dentro da moldura de
  conceito: «o pegar» como coisa pensada. Não é exigida.
- **Nenhuma palavra de história nova; nenhum LANÇAR; nenhum VOCÊ** (pôr VOCÊ no lugar de alguém é da pedra de origem, s9). As frases são
  **propostas; o `narrador` revisa** (as tábuas têm de continuar afirmações com o sujeito primeiro, PEDRA + nome para PEGAR e ESCOLHER e
  quantidade + PEDRA para CONTAR; o lintel tem de dizer o que a Casa pede, não como). **O lintel usa o lema da cidade** (`dizer igual fazer`,
  planta.md §7, s10): aqui ele aparece pela 1ª vez, como a lei da oficina, e na praça volta como eco. Se o narrador preferir guardar o lema para a
  praça, o lintel pode ficar sem frase (o objetivo continua dedutível, mas a sala fica mais escura de ler; o enigmista recomenda o lema).
- Para o `tools/verify_c4_vocabulario.mjs`, quando existir: `{ sala: 's6 Por Cima das Casas', mostra: [...m('demo', 'escolher'), ...m('rotulo',
  'escolha', 'n1', 'n2', 'n3', 'n4', 'n5'), ...m('frase', 'eu', 'escolher', 'pegar', 'pedra', 'contar', 'ninguem', 'alguem', 'n1', 'n2', 'n3',
  'dizer', 'igual', 'fazer', 'conf')], exige: ['eu', 'escolher', 'pegar', 'pedra', 'contar', 'ninguem', 'alguem', 'n1', 'n2', 'n3', 'dizer',
  'igual', 'fazer', 'conf'] }`.
- **A folha p35** (na s5, logo antes; 21/12, o narrador trocou a 1ª linha por «Troquei duas palavras de lugar e a frase não era mais a mesma.»,
  porque «mudou de dono» era a ideia 1 desta sala, `textos.md` §11) **não ensina esta sala:** fala de palavras trocadas
  dentro de uma frase (a s3, e adiante a s9); aqui a frase inteira muda de gancho e as palavras não mudam. Ela prepara o tema, só.

### 6.7 O que se vê de onde
- **Do patamar da entrada (+1 m, canto noroeste):** a sala inteira: à esquerda, na parede norte, a bancada de quem escolhe (o rótulo) e a prateleira
  de quem conta, os ecos trabalhando e as tábuas em cima; em frente, na parede leste, quem pega e, à direita dele, a porta com a argola e o lintel;
  no meio do chão, à direita, a laje partida, o banco vazio, a trave e a tábua dele, e a **luz quente da cidade subindo pelo buraco**; na parede
  sul, o cabide com duas tábuas.
- **Da beira da laje (o momento de parar e olhar, planta.md §6):** 25 m abaixo, a praça da s10: as janelas acesas, os ecos pequenos indo e vindo, e
  de lado a mesa de lance no fio de luz do furo F. **Três salas antes de chegar lá.** Nada do puzzle depende do que se vê embaixo.
- **De perto de cada eco:** o gesto inteiro e as pedras dele (os nomes e os tamanhos). Os ecos se leem melhor a 3 ou 4 m (DIRECAO §10.1).

### 6.8 O orçamento (planta §7)
- **Os ecos como peça:** três (quem escolhe, quem conta, quem pega) e o lugar de um quarto que foi chamado (o banco vazio). Nenhum fala do Escrivão;
  nenhum fica perto dele (força 0). A conversa pelo giz, se o motor a tiver aqui: o eco olha a escrita e volta ao trabalho, sem responder (resposta
  nenhuma pode virar oráculo de qual tábua é dele).
- **O achado de ESCOLHER e de ESCOLHA** (§6.6); **a pergunta q21, ESCOLHER**, no corredor 6→7 (`story/quiz.ts`; as opções do roteiro: escolher ·
  pegar, trocar, dar; o texto é do `narrador`).
- **A vista da praça pela laje** (planta.md §6), três salas antes.
- Sem gema, furo, folha, segredo, pensamento nem Escrivão. Nada de LANÇAR.

### 6.9 A ficha da régua
- **Tipo:** sala de puzzle (os ecos como peça; a frase muda de dono).
- **A ideia (I = 3):** cai «a tábua diz de quem a escreveu» (EU é quem está embaixo dela); cai «PEGAR é do que pega» (ESCOLHER = PEGAR + EM VEZ DE);
  cai «a tábua que já é verdade fica»; e o uso novo: o que pega age no LUGAR, o que escolhe na PEDRA (a Troca muda o que um eco faz sem tocar nele).
- **Obviedade (O = 2):** (a) papel: não (as regras dos ecos se veem, não se leem); (b) toda peça como parece: não (a tábua verdadeira sai; a de PEGAR
  vai para quem escolhe; o banco vazio fala); (c) regra escrita: o lintel diz o quê (DIZER IGUAL FAZER), não como; (d) «qual combinação?»: em parte.
- **Interação (M = 2)** (a troca de pedras muda o que os ecos fazem; a de tábuas muda quem diz; uma muda a verdade da outra) · **Informação (Inf =
  2)** (o critério de quem escolhe só aparece mudando as pedras dele; o banco vazio e o cabide, espalhados pela sala).
- **A sorte (L1):** N = 12.960, p1 = 1 em 12.960, c ~55 s; T acaso ~237 h; T ideal ~36 h (119 ×); o elo mais fraco ~2 a 3 min (quem não testou o
  critério).
- **L2:** só «sim» (a porta abre) ou «não» (o escuro); nenhuma tábua acende; os ecos fazem o que fazem. **L3:** «Tentar abrir»; voltam as tábuas e
  as pedras.
- **T pensar:** ~18 min · **nota 12** (I 3 · O 2 · M 2 · Inf 2 · F 3) → **faixa 3**.

### 6.10 Para os outros
- **O motor (o mínimo; quase nada):**
  1. **Nada novo na Troca.** As tábuas são coisas de argola com a frase talhada dentro do grupo (como os nomes nas pedras da s2: a inscrição anda
     com a coisa, e o caderno a relê onde ela estiver); as pedras, coisas quadradas com o nome e o tamanho. `Room.segurada` não é usado: **os ecos
     mudos não seguram casa** (a sala não os declara).
  2. **O gesto do eco muda com as pedras** (`ecos.ts`): hoje o `Eco` tem um gesto fixo. O mínimo é um `Eco.gesto(keys, period)` que troca as poses no
     fim do laço em que está (sem isso, a sala recria o eco com a dissolução de sempre: funciona, mas pisca). A cópia em pontos da pedra na mão
     (do tamanho dela) a sala faz com `keyPose` + `ecoJoints` (já exportados).
  3. **A laje:** `Room.views` (já existe, §136.1, a grade do Arquivo Alto) com a caixa do buraco e a praça da s10, para a praça acordar e ser
     desenhada quando o buraco está à vista. Até a s10 existir, um fundo pintado embaixo (cenógrafo).
  4. **A q21** no corredor 6→7 (`story/quiz.ts`, `when: { room: 'Por Cima das Casas', at: 'after' }`).
- **A sala (quem constrói):** «Tentar abrir» (olhando a porta, a da argola) lê o gancho dos quatro lugares e o que os ecos fazem (o `faz` e o `diz`
  do verificador são a regra; vale pô-los num módulo, `src/scene/porcimaLeitura.js`, e o verificador passar a importá-lo, como o `nofundoConta.js`);
  aceita: a porta abre e fica aberta (a volta livre; mexer nas tábuas depois não a fecha); senão `ctx.recusa({ entrada: true })`. Nada acende antes
  do «sim». O `estado()`: a tábua de cada gancho e a pedra de cada nicho. O `skip()`: as pedras e as tábuas da solução, a porta aberta. **Os ecos
  reagem às pedras no laço seguinte** (até ~9 s): quem escolhe (olha, pega a grande, ergue, devolve; iguais: olha uma e outra, baixa as mãos; uma
  só: pega direto; nenhuma: parado); quem conta (uma batida e um pó de luz por pedra, a mão passa pela casa vazia); quem pega (ergue o que há; vazio:
  a mão volta vazia). As cópias em pontos não saem dos nichos: as pedras de verdade não se mexem. **O dado e o eco dele não são pedras:** num
  nicho, seguram a casa (a regra de sempre), mas nenhum eco os pega, escolhe ou conta.
- **Cenógrafo:** a oficina por cima das casas: os três lugares e o banco vazio iguais entre si (o banco vazio tem de se ler como LUGAR: banco,
  ferramentas, a corda; o cabide, como GUARDA: dois ganchos numa trave de parede, nada embaixo); GRANDE e PEQUENA bem diferentes (o critério de
  quem escolhe tem de se ver de longe); os nomes nas pedras e as frases nas tábuas legíveis do chão (a cal); o rótulo ESCOLHA na frente da bancada;
  os gestos com `limbs` alto (os braços leem); a laje com borda e colisão, a luz quente das janelas subindo pelo buraco (a única luz quente da sala;
  nada de braseiro nem lamparina: seriam casas de fogo); a luz fria (o líquido e o cristal) nunca acende nada. A prateleira de quem conta é a parte
  mais junta (1,2 m): se a auto-mira confundir os três nichos no celular, ela vira lousa-painel (§184), como a escada da s3.
- **Narrador:** as seis tábuas e o lintel (propostas acima), o rótulo, a legenda e o subtítulo da sala (abstratos), os autos, o texto da q21.
- **Sonoplasta:** as batidas de quem conta, o «escolher» (a pedra erguida em pontos), o murmúrio da cidade subindo pela laje.
- **Da s5:** só o corredor de chegada (na y -22 do mundo, 6,5 m, entrando a -66 no patamar da parede oeste). Nada da s5 entra no puzzle.

### 6.11 O bloco SALA
<!-- SALA:c4porcimadascasas -->
```json
{
  "sala": "Por Cima das Casas",
  "planta": {"nivel": -67, "largura": 16, "comprimento": 16, "teto": 7},
  "caixa": {"X0": -8, "X1": 8, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [36.0, -8.0], "nota": "x do mundo = 36 + x; y do mundo = -8 + z (planta_cap4.py: a sala 6 em x 28 a 44, y -24 a -8)", "entrada": {"parede": "W", "z": -14.0, "de": "a s5 (o corredor de 6,5 m na y -22 do mundo); entra-se a -66, 1 m acima do chão: o patamar"}, "saida": {"parede": "E", "z": -8.0, "para": "a s7 (o corredor de 4 m na y -16 do mundo; a pergunta q21, ESCOLHER, no meio)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "alvo_nicho": 0.5,
  "patamar": {"rect": [-8.0, -15.5, -6.0, -12.5], "y": 1.0, "nota": "os degraus descem para o leste (x -6 a -5)"},
  "laje": {"rect": [-5.5, -7.5, -2.0, -4.0], "borda": 0.3, "o_que_e": "a laje partida: a boca por onde se desciam as pedras para as casas; embaixo, 25 m, a praça da s10 (as janelas acesas). Borda de 30 cm e colisão: ninguém cai; o dado que cai por ela volta à mão"},
  "porta": {"z": -8.0, "lintel": ["dizer", "igual", "fazer", "conf"], "julgamento": "Tentar abrir (olhando a porta, a da argola): abre se a tábua de cada um dos quatro lugares diz a verdade de quem está embaixo dela; senão, ctx.recusa({ entrada: true })"},
  "rotulo": {"palavra": "escolha", "onde": "E", "p": [-2.5, 0.45, -13.95], "o_que_e": "ESCOLHA talhado na frente da bancada de quem escolhe (casa de palavra de conceito sem par na sala: quica sempre)"},
  "lugares": {
    "E": {"nome": "quem escolhe", "eco": "o eco que escolhe", "p": [-2.5, -15.2], "yaw": 0, "casas": ["e1", "e2"], "gancho": "hE", "faz": "olha as duas pedras da bancada e pega a GRANDE (em vez da pequena), erguendo uma cópia dela em pontos; duas do mesmo tamanho: olha uma e outra, e não pega nenhuma; uma só: pega-a direto, sem olhar a casa vazia; nenhuma: fica parado"},
    "K": {"nome": "quem conta", "eco": "o eco que conta", "p": [4.0, -15.2], "yaw": 0, "casas": ["k1", "k2", "k3"], "gancho": "hK", "faz": "bate uma vez em cada pedra da prateleira, da esquerda para a direita (um pó de luz por batida); na casa vazia a mão passa sem bater"},
    "P": {"nome": "quem pega", "eco": "o eco que pega", "p": [7.1, -11.5], "yaw": -1.5708, "casas": ["p1"], "gancho": "hP", "faz": "estende a mão para o nicho do bloco e ergue o que houver (a cópia em pontos); vazio: a mão volta vazia"},
    "O": {"nome": "o banco vazio", "eco": null, "p": [-1.3, -5.75], "casas": [], "gancho": "hO", "faz": "ninguém: o banco de quem descia as pedras pela laje, com a corda e a roldana do guincho"}
  },
  "cabide": ["r1", "r2"],
  "casas": [
    {"id": "hE", "colar": "argola", "p": [-2.5, 3.0, -15.85], "o_que_e": "o gancho em cima de quem escolhe (parede norte)"},
    {"id": "hK", "colar": "argola", "p": [4.0, 3.0, -15.85], "o_que_e": "o gancho em cima de quem conta (parede norte)"},
    {"id": "hP", "colar": "argola", "p": [7.85, 3.0, -11.5], "o_que_e": "o gancho em cima de quem pega (parede leste)"},
    {"id": "hO", "colar": "argola", "p": [-1.0, 3.0, -5.75], "o_que_e": "o gancho na trave do guincho, em cima do banco vazio"},
    {"id": "r1", "colar": "argola", "p": [-4.0, 2.4, -0.15], "o_que_e": "o cabide das tábuas, na parede sul (guarda: nenhum lugar embaixo)"},
    {"id": "r2", "colar": "argola", "p": [0.0, 2.4, -0.15], "o_que_e": "o outro gancho do cabide"},
    {"id": "e1", "colar": "quadrado", "p": [-3.4, 0.9, -14.3], "o_que_e": "o nicho da esquerda (de quem olha) da bancada de quem escolhe"},
    {"id": "e2", "colar": "quadrado", "p": [-1.6, 0.9, -14.3], "o_que_e": "o nicho da direita da bancada de quem escolhe"},
    {"id": "k1", "colar": "quadrado", "p": [2.8, 0.9, -14.3], "o_que_e": "o 1º nicho da prateleira de quem conta"},
    {"id": "k2", "colar": "quadrado", "p": [4.0, 0.9, -14.3], "o_que_e": "o 2º nicho da prateleira"},
    {"id": "k3", "colar": "quadrado", "p": [5.2, 0.9, -14.3], "o_que_e": "o 3º nicho da prateleira"},
    {"id": "p1", "colar": "quadrado", "p": [6.0, 0.9, -11.5], "o_que_e": "o nicho no bloco diante de quem pega"}
  ],
  "pedras": {"UM": {"nome": "n1", "tamanho": "GRANDE"}, "DOIS": {"nome": "n2", "tamanho": "PEQUENA"}, "TRES": {"nome": "n3", "tamanho": "GRANDE"}, "QUATRO": {"nome": "n4", "tamanho": "PEQUENA"}, "CINCO": {"nome": "n5", "tamanho": "PEQUENA"}},
  "tabuas": {
    "T1": {"frase": ["eu", "escolher", "pedra", "n1"]},
    "T2": {"frase": ["eu", "pegar", "pedra", "n3"]},
    "T3": {"frase": ["eu", "contar", "n2", "pedra"]},
    "T4": {"frase": ["ninguem", "escolher", "pedra", "n1"]},
    "T5": {"frase": ["eu", "pegar", "pedra", "n1"]},
    "T6": {"frase": ["alguem", "escolher", "pedra", "n2"]}
  },
  "inicio": {"zona": "L", "ganchos": {"hE": "T1", "hK": "T2", "hP": "T3", "hO": "T4", "r1": "T5", "r2": "T6"}, "nichos": {"e1": "DOIS", "e2": "UM", "k1": "QUATRO", "k2": null, "k3": "CINCO", "p1": "TRES"}},
  "custo": {"toque": 3, "andar": 5, "tentar": 5, "recusa": 6, "pensar": 18}
}
```

---

## 7. s7 · «O Pátio Partido» · máquina: a fechadura que se lê dos dois lados · `tools/verify_c4_patiopartido.mjs`

> **21/12, PROJETO (nada no jogo).** A máquina da planta («as estelas que trocam de marca»; planta.md §4) e a **gema 4** (língua; §7). Prova:
> `node tools/verify_c4_patiopartido.mjs` (OK, ~0,2 s). Nada muda na planta: a caixa, as portas e as alturas são as de `planta_cap4.py`. O tipo não
> repete as s1 a s6 (espaço, a luz e o peso que vão junto, a ordem da Casa nas palavras, as balanças, os ecos como peça): aqui as palavras são
> **coisas de duas faces**, e a mesma estela diz uma coisa para quem está de um lado e outra para quem está do outro.
>
> **21/12, NO JOGO (graybox, só com `?cap4=1`; DESIGN.md §252):** `rooms/c4patiopartido.ts`, a regra em `scene/patioLeitura.js` (a mesma do
> verificador, que agora lê o bloco da sala; a saída dele não mudou). O bloco SALA é este, sem mudança. O que o construtor decidiu (detalhe): os
> umbrais têm 0,36 m de largura e estreitam o arco para 0,84 m (passa-se entre eles); a passagem norte é um vão sempre aberto; a recusa da gema
> volta só as quatro frases (o portão aberto e as estelas da resposta ficam).

### 7.1 A ideia
Um pátio do templo partido ao meio: a metade sul está de pé, lajeada (o pátio de cima); a metade norte caiu 1 m, com as lajes partidas e o
entulho. Na beira, uma **tela**: seis **estelas** de pé numa mureta partida e, no meio delas, um **portão** de grade com argola. Atrás do portão,
de pé, uma **laje** o tranca (DOIS talhado na face que se vê pela grade); a corrente da Casa pende da trave em cima dela. No pátio, mais doze
estelas soltas, de pé nos seus berços (a **guarda**), com caminho em volta de cada uma. **Cada estela tem uma palavra em cada face**: uma virada
para o sul, outra para o norte. Elas são coisas (colar «estela»): trocam de berço pela Troca, e as duas palavras vão com elas.

No começo, a tela diz, para quem olha do pátio: «**PEGAR PEDRA DOIS E ABRIR PORTA**», a ordem da Lacuna (cap. 2) que ergue a laje e abre o
portão. Tentar abrir: **recusa**. A sala pede três coisas que nenhuma parede diz:
1. **A Casa lê a tela dos dois lados.** O portão se abre para os dois lados: quem chega de dentro lê as faces norte. Se as duas leituras não são a
   mesma frase, a Casa não sabe qual fazer e não faz nada (a regra da Lacuna: o que tem dois sentidos não manda). As seis estelas do começo dizem a
   mesma palavra nas duas faces: parecem as mais seguras.
2. **De dentro, a frase vem de trás para a frente.** Quem lê do lado de lá tem a estela do leste à esquerda: o 6º lugar é a 1ª palavra. Então as
   estelas iguais dos dois lados (as do começo) dizem, de dentro, «PORTA ABRIR E DOIS PEDRA PEGAR». Para a frase ser a mesma dos dois lados, a
   estela do 1º lugar tem de ter **no verso a palavra da frente do 6º**, e assim o 2º com o 5º, o 3º com o 4º.
3. **As pedras vêm em pares, uma «em vez da» outra.** Na guarda há seis estelas assim: PEGAR | PORTA e PORTA | PEGAR, PEDRA | ABRIR e ABRIR |
   PEDRA, DOIS | E e E | DOIS. E há seis iscas com a mesma frente e o verso de outro lugar (PEGAR | PEDRA, ABRIR | PORTA…), entre elas o par que
   copia o arco (as duas pedras lado a lado).

**A lei está à vista na entrada.** O arco por onde se chega perdeu o portão, mas ficaram os dois umbrais, cada um uma pedra que atravessa a parede
com uma palavra de cada lado: do corredor se lê «ABRIR PORTA»; do pátio, também; e a pedra que está à esquerda de quem entra é a da direita de
quem sai (o umbral do norte tem ABRIR por fora e PORTA por dentro; o do sul, o contrário). Quem olha o arco com atenção vê a tela resolvida em
dois lugares.

### 7.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 56 + x e y = −8 + z). Teto a 7 m. A **entrada** é o arco da parede oeste em
z −8 (vem da s6 pelo corredor de 4 m, com a pergunta q21; entra-se a −67, no pátio de cima, sem patamar); a **saída**, a passagem da parede norte
em x 0, no chão de baixo (a −68; para a s8 pelo corredor de 4 m). Sem braseiro (no capítulo 4 seria casa de fogo) e sem furo; a luz é a fria das
trincas (verde-cobre) e a lanterna do portão, se o cenógrafo quiser (fechada e fixa: não é casa).
- **O pátio de cima** (z 0 a −10,6, a +1): a guarda, doze berços de estela em três fileiras (z −2,2, −4,8 e −7,4; x −5,2, −1,8, 1,8 e 5,2), a
  2 m ou mais uns dos outros, com caminho em volta de cada um (o verso de toda estela da guarda se lê dando a volta).
- **A tela** (z −10,4): os seis lugares f1 a f6 (x −6,4, −4,4, −2,4 a oeste do portão; 2,4, 4,4 e 6,4 a leste), as estelas de pé na mureta
  partida (1,2 m de alto entre elas: ninguém passa). O **portão** (x −0,9 a 0,9), de grade, com a **argola**: o olho passa, o dado não.
- **A laje** (de pé atrás do portão, z −11,6; 2,4 × 2,4 × 0,4 m): DOIS na face sul, CINCO na face norte. A corrente pende da trave a 5,6 m.
- **A metade que caiu** (z −10,6 a −18, a 0): degraus de entulho do portão para baixo, a passagem da saída, e o **nicho da gema** na parede
  norte (x 5,6), com o lintel e três pedaços caídos de inscrição no entulho (§7.12).
- **O arco** (a entrada): os umbrais UN (z −8,6: ABRIR por fora, PORTA por dentro) e US (z −7,4: PORTA por fora, ABRIR por dentro), colar
  «umbral» (só trocam um com o outro; trocados, o arco passa a dizer PORTA ABRIR dos dois lados e nada mais acontece: é um arco sem portão).

**As casas:** os 18 berços de estela (6 na tela, 12 na guarda), todas de **coisa**, colar «estela»; nenhum vazio (as estelas só trocam entre si).
As palavras das estelas são **das estelas** (coisa solta: §M.2), não casas de palavra. **O que não é casa:** a mureta, o portão, a laje (a Casa a
ergue; ninguém a troca), a corrente, a trave, o entulho. Os umbrais são casas só um do outro.

| estelas (frente, sul · verso, norte) | onde no começo |
|---|---|
| L1 PEGAR · PEGAR, L2 PEDRA · PEDRA, L3 DOIS · DOIS, L4 E · E, L5 ABRIR · ABRIR, L6 PORTA · PORTA | a tela, f1 a f6 (de fora: a ordem certa) |
| A1 PEGAR · PORTA, A2 PEDRA · ABRIR, A3 DOIS · E, A4 E · DOIS, A5 ABRIR · PEDRA, A6 PORTA · PEGAR | a guarda: g5, g10, g4, g7, g12, g2 |
| V1 PEGAR · PEDRA, V2 PEDRA · PEGAR, V3 DOIS · ABRIR, V4 E · PEDRA, V5 ABRIR · PORTA, V6 PORTA · ABRIR | a guarda: g3, g8, g11, g1, g6, g9 |

### 7.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. A tela já diz, do pátio, «PEGAR PEDRA DOIS E ABRIR PORTA». Tente abrir: a Casa recusa (o escuro, tudo volta).
2. Olhe o arco da entrada dos dois lados: diz «ABRIR PORTA» do corredor e do pátio, e cada umbral tem uma palavra de cada lado (a pedra da
   esquerda de quem entra é a da direita de quem sai). O portão se lê **também de dentro**, e de dentro a ordem dos lugares se inverte.
3. Dê a volta nas estelas da guarda e anote as duas faces. As da tela (iguais dos dois lados) diriam, de dentro, «PORTA ABRIR E DOIS PEDRA
   PEGAR». Para a frase ser a mesma dos dois lados, o verso de cada lugar tem de ser a frente do lugar espelhado.
4. Com a face **EM VEZ DE**, troque cada estela da tela pela da guarda que tem a mesma frente e o verso certo: f1 ↔ **PEGAR | PORTA**, f2 ↔
   **PEDRA | ABRIR**, f3 ↔ **DOIS | E**, f4 ↔ **E | DOIS**, f5 ↔ **ABRIR | PEDRA**, f6 ↔ **PORTA | PEGAR** (6 trocas, em qualquer ordem).
5. **Tente abrir** o portão: a frase é a mesma dos dois lados; a corrente ergue a laje (DOIS de um lado, CINCO do outro) e o portão sobe e fica.
   Atravesse a metade que caiu até a saída, ao norte.

### 7.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): das **13.366.080** maneiras de pôr seis das dezoito estelas na tela, **480** se leem igual dos dois
  lados, e a Casa faz **uma**. As outras 479 dizem coisas que não são ordem («PEGAR PEDRA PEGAR PEDRA ABRIR PORTA»…).
- **As armadilhas, cada uma com o porquê no mundo** (nunca na tela):
  - **«a fechadura lê o lado que eu vejo»** (o hábito das s2, s3 e s6): o começo já estaria certo; a Casa o recusa. Lendo só a frente, **729**
    arranjos dizem a ordem (cada palavra está na frente de três estelas): a frente não decide;
  - **«o verso se lê na mesma ordem»**: só as estelas iguais dos dois lados serviriam, e são exatamente as do começo: recusadas;
  - **«o par é o vizinho»** (copiar o arco ao pé da letra: as duas pedras lado a lado): o arranjo V1 V2 A3 A4 V5 V6 diz de fora a ordem e de
    dentro «ABRIR PORTA DOIS E PEGAR PEDRA»: recusado;
  - só «ABRIR PORTA» não abre (a laje tranca o portão); e as 479 frases simétricas que não são ordem.
- **Cada peça é necessária:** sem as seis estelas «em vez de», nenhuma resposta; sem as seis iscas, quem lê só a frente teria 64 arranjos em vez de
  729 (são elas que tiram a sorte de quem não vira a pedra).
- **A recusa:** «Tentar abrir» o portão (a argola, olhando para ele). Errado: nada se mexe (a laje não sobe, L2); o escuro; as dezoito estelas
  voltam aos berços do começo, a marca some, o jogador volta à entrada (`ctx.recusa({ entrada: true })`). Antes do «sim» nada acontece.
- **Ninguém fica preso:** dezoito estelas em dezoito berços do mesmo colar, nenhum com alguém dentro: toda troca se desfaz com ela mesma; a recusa
  volta ao começo. Depois do «sim», o portão fica em cima (trava) e a volta é livre.
- **Quem pensa pela metade:** quem lê o verso na mesma ordem, ou copia o par vizinho do arco, fica preso (tem de pensar de novo); quem entende o
  espelho resolve numa tentativa. O elo mais fraco é quem lê só a frente: 729 arranjos, ~9 h.

### 7.5 O custo de testar à força (o verificador mede; T pensar estimado ~20 min)
- **p1 = 1 em 13.366.080**; a montagem inteira ~89 s (6 trocas, «Tentar abrir» e o escuro). T acaso: centenas de milhares de horas.
- **Quem lê só a frente** e testa os 729 arranjos que dizem a ordem, sem repetir: **~9 h, 27 vezes o pensar**. Quem não lê nada: dezenas de
  milhares de horas.

### 7.6 Palavras
**Exige** PEGAR (a Lacuna, cap. 2), PEDRA, DOIS, E, ABRIR e PORTA: todas ensinadas por um canal forte nos capítulos 1 a 3 (o verificador confere nas
listas deles). A gema: PEDRA, DOIS, IGUAL e CINCO, e as outras palavras dos pedaços (PORTA, TRÊS, UM, QUATRO, ZERO, SINO, MESA, LIVRO, PEGAR, ABRIR,
DIZER), todas dos capítulos 1 a 3. **Nenhuma palavra nova, nenhum VOCÊ nem ALGUÉM (é a s9), nenhum LANÇAR.** As palavras são **propostas; o
`narrador` revisa** (a ordem da tela tem de continuar a da Lacuna e de seis palavras; o arco, duas palavras, uma por umbral, iguais dos dois lados com
as pedras cruzadas; os pedaços da gema, frases falsas). Para o `tools/verify_c4_vocabulario.mjs`, quando existir: `{ sala: 's7 O Pátio Partido',
mostra: [...m('frase', 'pegar', 'pedra', 'n2', 'e', 'abrir', 'porta'), ...m('rotulo', 'n2', 'n5'), ...m('frase', 'porta', 'n3', 'abrir', 'pedra',
'n1', 'n4', 'pegar', 'sino', 'n0', 'mesa', 'n5', 'igual', 'livro', 'dizer')], exige: ['pegar', 'pedra', 'n2', 'e', 'abrir', 'porta'] }` (a gema
exige, à parte, `['pedra', 'n2', 'igual', 'n5']`).

### 7.7 O que se vê de onde
- **Da entrada (o arco):** o pátio inteiro, a floresta de estelas da guarda, a tela ao fundo com a frase de frente, o portão e, pela grade, a laje
  com DOIS. Virando-se, o arco por dentro.
- **Do pátio:** a frente das estelas da tela; o verso e a frente de toda estela da guarda (dando a volta); pela grade, a laje e a corrente. **Não**
  o verso das estelas da tela (vira para o norte, para a metade que caiu, um metro abaixo).
- **De dentro (depois do «sim»):** o momento de parar e olhar da sala: a tela inteira de costas, dizendo a mesma ordem; a laje erguida na corrente,
  com CINCO; o pátio de cima por cima da mureta; o nicho da gema e os pedaços caídos.

### 7.8 O orçamento (planta §7)
- **A gema 4 (língua)**: §7.12, no nicho da metade que caiu (o id proposto: `patio`). É a única coisa da planta nesta sala.
- Sem furo, folha, eco, pergunta nem Escrivão (**força 0**). A q21 é do corredor de antes (6 → 7); o corredor 7 → 8 não tem nada.

### 7.9 A ficha da régua
- **Tipo:** sala de puzzle (máquina: a fechadura de estelas).
- **A ideia (I = 3):** cai «a fechadura lê o lado que eu vejo» (o hábito das s2, s3 e s6); cai «o verso se lê na mesma ordem» (de dentro, a estela do
  1º lugar fala no 6º); e o uso novo da Troca: as pedras vêm em pares, uma «em vez da» outra.
- **Obviedade (O = 2):** (a) papel: não (a frente já diz a ordem certa); (b) toda peça como parece: não (as que parecem mais seguras, iguais dos dois
  lados, são a armadilha); (c) regra escrita: não; (d) «qual combinação?»: em parte.
- **Interação (M = 2)** (cada troca muda as duas frases ao mesmo tempo) · **Informação (Inf = 2)** (o verso das estelas da tela não se vê do pátio:
  na guarda, dando a volta; na tela, tirando-as; a lei, no arco da entrada).
- **A sorte (L1):** N = 13.366.080, p1 = 1 em 13.366.080, c ~89 s; quem lê só a frente ~9 h (27 ×); quem não lê, dezenas de milhares de horas.
- **L2:** só «sim» (a laje sobe e o portão abre) ou «não» (o escuro); **L3:** «Tentar abrir»; voltam as dezoito estelas.
- **T pensar:** ~20 min · **nota 12** (I 3 · O 2 · M 2 · Inf 2 · F 3) → **faixa 3**.

### 7.10 Para os outros
- **O motor (o mínimo): nada novo.** As estelas são casas de coisa do colar «estela» (a Troca já existe); cada uma leva **duas** inscrições de uma
  palavra, costas com costas (a s6 já leva frase na tábua e a s2 nome na pedra: a inscrição anda com a coisa). As casas de palavra da gema, a
  lousa-painel nas frases (a s3) e o nicho (`makeGemNiche`) já existem. A gema entra em `src/story/gems.ts` (proposta: `{ id: 'patio', chapter: 4,
  room: 'O Pátio Partido', … }`).
- **A sala (quem constrói):** a regra num módulo, `src/scene/patioLeitura.js` (a leitura dos dois lados e a ordem da Lacuna, as do verificador), que
  a sala e o verificador importam (como o `porcimaLeitura.js`). «Tentar abrir» o portão: lê f1…f6 pela face sul e f6…f1 pela face norte; iguais, e
  a ordem feita, a corrente ergue a laje e o portão sobe e fica (trava); senão `ctx.recusa({ entrada: true })`. O `estado()`: a estela de cada berço
  e as palavras de dentro. O `skip()`: as seis estelas da resposta na tela, a laje em cima, o portão aberto. O nicho: «Tentar abrir» (a argola) julga
  o lintel (§7.12).
- **Cenógrafo:** o pátio partido (a metade de cima lajeada, a de baixo 1 m abaixo, lajes quebradas, entulho); as estelas da guarda **com caminho em
  volta** (o verso é a informação); as palavras das estelas grandes, uma por face, legíveis a 6 m; a tela de costas para o norte, na beira; a laje de
  pé atrás da grade, DOIS para o sul e CINCO para o norte; a corrente e a trave; o arco com os umbrais atravessando a parede (a palavra de fora e a de
  dentro de cada um à mesma altura). **Gema não é cristal** (B12): o nicho lavrado, longe dos cachos de cristal da metade que caiu.
- **Narrador:** a frase da tela e as faces das estelas, o arco, os nomes da laje e as quatro frases de dentro (propostas acima, com as restrições do
  §7.6); a legenda e o subtítulo da sala (abstratos), os autos.

### 7.11 O bloco SALA
<!-- SALA:c4patiopartido -->
```json
{
  "sala": "O Pátio Partido",
  "planta": {"nivel": -68, "largura": 16, "comprimento": 18, "teto": 7},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [56.0, -8.0], "nota": "x do mundo = 56 + x; y do mundo = -8 + z (planta_cap4.py: a sala 7 em x 48 a 64, y -26 a -8)", "entrada": {"parede": "W", "z": -8.0, "de": "a s6 (o corredor de 4 m na y -16 do mundo, com a pergunta q21); entra-se a -67, no pátio de cima"}, "saida": {"parede": "N", "x": 0.0, "para": "a s8 (o corredor de 4 m na x 56 do mundo); sai-se a -68, do chão que caiu"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patio": {"rect": [-8.0, -10.6, 8.0, 0.0], "y": 1.0, "o_que_e": "a metade de pé: o pátio de cima, lajeado, com as estelas da guarda"},
  "desabado": {"rect": [-8.0, -18.0, 8.0, -10.6], "y": 0.0, "o_que_e": "a metade que caiu 1 m: lajes partidas e entulho; só se entra pelo portão da tela"},
  "arco": {"o_que_e": "o arco da entrada: o portão apodreceu, ficaram os dois umbrais, cada um uma pedra que atravessa a parede com uma palavra de cada lado", "colar": "umbral", "umbrais": {"UN": {"p": [-8.0, 1.0, -8.6], "oeste": "abrir", "leste": "porta"}, "US": {"p": [-8.0, 1.0, -7.4], "oeste": "porta", "leste": "abrir"}}},
  "tela": {"z": -10.4, "altura": 2.2, "colar": "estela", "portao": {"x": [-0.9, 0.9], "argola": true}, "lugares": [{"id": "f1", "x": -6.4}, {"id": "f2", "x": -4.4}, {"id": "f3", "x": -2.4}, {"id": "f4", "x": 2.4}, {"id": "f5", "x": 4.4}, {"id": "f6", "x": 6.4}], "o_que_e": "a fechadura do portão: seis estelas de pé numa mureta partida, na beira da metade que caiu; o portão de grade no meio. Lê-se do pátio (as faces sul, de oeste para leste) e de dentro (as faces norte, de leste para oeste)"},
  "laje": {"p": [0.0, 0.0, -11.6], "tamanho": [2.4, 2.4, 0.4], "sul": "n2", "norte": "n5", "corrente": [0.0, 5.6, -11.6], "o_que_e": "a laje de pé atrás do portão, que o tranca: DOIS talhado na face sul (vê-se pela grade), CINCO na face norte (só se vê do lado de dentro); a corrente da Casa pende da trave em cima dela"},
  "guarda": [{"id": "g1", "p": [-5.2, -2.2]}, {"id": "g2", "p": [-1.8, -2.2]}, {"id": "g3", "p": [1.8, -2.2]}, {"id": "g4", "p": [5.2, -2.2]}, {"id": "g5", "p": [-5.2, -4.8]}, {"id": "g6", "p": [-1.8, -4.8]}, {"id": "g7", "p": [1.8, -4.8]}, {"id": "g8", "p": [5.2, -4.8]}, {"id": "g9", "p": [-5.2, -7.4]}, {"id": "g10", "p": [-1.8, -7.4]}, {"id": "g11", "p": [1.8, -7.4]}, {"id": "g12", "p": [5.2, -7.4]}],
  "estelas": {
    "L1": ["pegar", "pegar"], "L2": ["pedra", "pedra"], "L3": ["n2", "n2"], "L4": ["e", "e"], "L5": ["abrir", "abrir"], "L6": ["porta", "porta"],
    "A1": ["pegar", "porta"], "A2": ["pedra", "abrir"], "A3": ["n2", "e"], "A4": ["e", "n2"], "A5": ["abrir", "pedra"], "A6": ["porta", "pegar"],
    "V1": ["pegar", "pedra"], "V2": ["pedra", "pegar"], "V3": ["n2", "abrir"], "V4": ["e", "pedra"], "V5": ["abrir", "porta"], "V6": ["porta", "abrir"]
  },
  "inicio": {"f1": "L1", "f2": "L2", "f3": "L3", "f4": "L4", "f5": "L5", "f6": "L6", "g1": "V4", "g2": "A6", "g3": "V1", "g4": "A3", "g5": "A1", "g6": "V5", "g7": "A4", "g8": "V2", "g9": "V6", "g10": "A2", "g11": "V3", "g12": "A5"},
  "porta": {"julgamento": "«Tentar abrir» o portão (olhando para ele, o da argola): a Casa lê a tela dos dois lados; se as duas leituras são a mesma frase e ela é uma ordem que a Casa pode fazer inteira (a Lacuna), faz: ergue a laje pela corrente e abre o portão; senão, ctx.recusa({ entrada: true })"},
  "gema": {
    "nicho": {"p": [5.6, 1.0, -17.95], "argola": true, "o_que_e": "o nicho da gema 4, na parede norte da metade que caiu, a leste da saída"},
    "textos": {
      "G": {"p": [5.6, 1.9, -17.95], "palavras": ["porta", "n3", "abrir", "pedra", "n1"], "o_que_e": "o lintel do nicho: a frase que a Casa julga"},
      "F1": {"p": [-5.0, 0.4, -14.0], "palavras": ["pedra", "n4", "pegar", "sino", "n0"], "o_que_e": "um lintel caído no entulho"},
      "F2": {"p": [-2.6, 0.6, -16.6], "palavras": ["mesa", "n5", "igual", "porta", "n2"], "o_que_e": "a base partida de uma estela"},
      "F3": {"p": [3.0, 0.5, -13.0], "palavras": ["livro", "n1", "dizer", "mesa", "n4"], "o_que_e": "um bloco rachado"}
    },
    "julgamento": "«Tentar abrir» o nicho (a argola): a Casa lê o lintel G; abre se ele é verdade; senão, ctx.recusa() (as palavras das quatro frases voltam; o portão, se já se abriu, fica aberto)"
  },
  "custo": {"toque": 3, "andar": 7, "tentar": 5, "recusa": 6, "pensar": 20, "pensar_gema": 6}
}
```

### 7.12 A gema 4: a laje tem um nome de cada lado
**A ideia.** Na metade que caiu, o **nicho** da gema (parede norte, x 5,6), fechado por uma laje com argola. No lintel, cinco palavras talhadas, sem
marca: «**PORTA TRÊS ABRIR PEDRA UM**» (coisa, número, verbo, coisa, número). No entulho, três pedaços caídos de inscrições antigas, com palavras soltas
das mesmas famílias: «PEDRA QUATRO PEGAR SINO ZERO» (um lintel caído), «MESA CINCO IGUAL PORTA DOIS» (a base partida de uma estela), «LIVRO UM DIZER
MESA QUATRO» (um bloco rachado). Todas são casas de palavra (sem CONFIRMADO). **O nicho abre quando o lintel diz uma verdade da sala.** A única que
as palavras de dentro conseguem dizer: a laje que trancava o portão tem **dois nomes**, DOIS na face do pátio e CINCO na face de dentro (só se vê
depois do portão, com a laje erguida): «**PEDRA DOIS IGUAL PEDRA CINCO**».

**A solução, em passos (pronta para o `PUZZLES.md`):**
1. Depois do portão, olhe a laje erguida pelo lado de dentro: CINCO. Pelo pátio ela é DOIS. A mesma pedra.
2. Com a face **EM VEZ DE** (pela lousa-painel de cada frase): troque o **PORTA** do lintel pelo **PEDRA** do lintel caído; o **TRÊS** pelo **DOIS**
   da base partida; o **ABRIR** pelo **IGUAL** da base partida; o **UM** pelo **CINCO** da base partida.
3. O lintel diz «PEDRA DOIS IGUAL PEDRA CINCO». **Tente abrir** o nicho: ele abre, com a gema. («PEDRA CINCO IGUAL PEDRA DOIS» também é verdade.)

**Por que é dedução, e o erro:**
- **Verdade única** (o verificador): das **2.944** frases que a Troca monta no lintel com as palavras de dentro, **2** são verdade (as duas ordens da
  mesma). A Casa só sabe o que tem nome: a laje (DOIS e CINCO); a porta e o resto não têm nome, e nenhum verbo além de IGUAL diz fato que ela conheça.
- **A hipótese que cai: «uma pedra tem um nome só»** (o da frente, o da s2, o do plinto da s3): com ela, nenhuma frase serve («PEDRA DOIS IGUAL PEDRA
  DOIS» não se monta: há um DOIS só nas casas; os números repetidos, UM e QUATRO, não nomeiam nada). Quem acha que a laje «abriu a porta» e escreve
  «PEDRA DOIS ABRIR PORTA …» não acha verdade nenhuma (a porta não tem nome).
- **Peças necessárias:** sem a base partida (o CINCO e o IGUAL), nenhuma verdade.
- **A recusa:** «Tentar abrir» o nicho errado: o escuro; as quatro frases de dentro voltam ao começo; o portão, já aberto, continua aberto.
- **A sorte:** **p1 = 2 em 2.944 (1 em 1.472)**; a verdade mais perto fica a 4 trocas; o testador que não lê, da frase mais barata para a mais cara,
  **~22 h, 224 vezes o pensar** (~6 min). O elo fraco: quem sabe que a laje tem outro nome e não foi ver qual chuta entre cinco números (~3 min).
- **A régua:** segredo · I 2 (a pedra tem um nome de cada lado; IGUAL entre os dois é verdade) · O 2 · M 1 · Inf 2 (o nome de trás só depois do
  portão) · F 3 · **nota 10 → faixa 3**.
- **Leitura:** as quatro frases ficam a 3 m ou mais umas das outras, cada uma com a sua lousa-painel (palavras juntas: nunca mira fina). A gema é
  ciano, lapidada, pisca, sozinha no nicho lavrado (B12: nunca o cristal).


---

## 8. s8 · «Entulho» · porta-puzzle (Troca + Fogo): as trancas de pedra e o fogo pelo chão · `tools/verify_c4_entulho.mjs`

> **21/12, PROJETO (nada no jogo).** A porta-puzzle da planta (Troca + Fogo; a abóbada caída; planta.md §4) e o **segredo** do mural da estrela que
> caiu e da folha p39 (D3; §7). Prova: `node tools/verify_c4_entulho.mjs` (OK, ~0,1 s). Nada muda na planta. **Sem texto nenhum**: depois de três
> salas de frase (s3, s6, s7), uma porta que é só fogo, madeira e pedra. O tipo não repete as s1 a s7 nem as do capítulo 1 com canaleta: lá o fogo
> **escrevia** (acendia o desenho); aqui ele **tira** (queima as trancas), e o que decide por onde ele corre é o material das vigas, que a Troca muda.
>
> **21/12, NO JOGO (graybox, só com `?cap4=1`; DESIGN.md §252):** `rooms/c4entulho.ts`, o fogo em `scene/entulhoFogo.js` (o mesmo do verificador,
> que agora lê o bloco da sala; a saída dele não mudou). O bloco SALA é este, sem mudança. O que o construtor decidiu (detalhe): **com a porta
> aberta, as três trancas que a Casa repõe a cada entrada ficam recolhidas ao longo da parede, ao norte do vão** (senão barrariam a passagem de
> volta; continuam casas de pedra e o segredo sai igual); as travessas e a cunha são obstáculo baixo (não se pisa nelas); o patamar tem peitoril
> de 1 m; o clarão corre a 12 m/s (~1,3 s a rede inteira).

### 8.1 A ideia
A abóbada da sala caiu pela metade. A metade oeste ainda está em cima, rachada, pousada em **escoras** de madeira; a leste caiu em dois **montes**
(o do nordeste e o do sudeste), e um pedaço dela pende sobre o canto do sudeste, pousado em mais duas escoras. A **porta** da saída, na parede oeste,
está trancada por **três trancas de pedra** atravessadas.

No chão, as **canaletas** de óleo do cimbre (a linguagem do capítulo 1: as setas mostram para onde o óleo desce) saem da **boca do óleo**, uma lâmpada
**fechada** no alto do monte do nordeste, e se repartem morro abaixo até a porta: cada ramo acaba na cuba do pé do suporte de uma tranca. Pelo
caminho, **travessas** (vigas deitadas sobre a canaleta) e, ao lado das bifurcações, as **escoras** com o pé na cuba. Tranca, escora, travessa e a
**cunha** baixa que segura o monte do sudeste contra a parede: **a mesma viga**, de madeira ou de pedra, num encaixe só (o colar «viga»). Dezessete
vigas em dezessete encaixes: quatro de pedra (as três trancas e uma travessa alta, `b`), treze de madeira.

**O fogo:** o dado de Fogo só acende o **braseiro aberto** ao pé da escada (que não está em canaleta nenhuma). A boca é fechada: o dado não a acende.
**A Troca leva o fogo**: braseiro aceso com boca apagada, e a boca pega. O óleo corre num clarão: **toda viga de madeira por onde ele passa queima e
some; a de pedra o para.** Escora queimada: a abóbada em cima dela cai. A ignição da boca é a tentativa: no fim, abóbada caída é a recusa; as três
trancas queimadas, a porta abre e fica; sobrou tranca, a recusa.

A sala pede três coisas que nada diz:
1. **A tranca de pedra não queima, e não há encaixe vazio: ela só sai da porta trocada por madeira**, e a madeira que entra é a que o fogo leva. A
   pedra vai para onde a madeira estava. **A pedra que não queima é a que guia o fogo.**
2. **A escora ao lado do caminho do fogo tem de virar pedra, e a Troca a troca no mesmo quadro**: a abóbada nunca fica sem apoio. Cai «tirar a
   escora derruba».
3. **Um dique guarda duas escoras.** No caminho estão cinco escoras e há quatro pedras: as três do caminho viram pedra (E1, E2, E3) e a quarta vira o
   **dique** da travessa do ramo do canto (`e`), que guarda E4, E5 e a cunha de uma vez. O dique que já existe (a travessa `b`, de pedra) está **alto
   demais**: fecha o ramo do sul inteiro, a tranca de baixo junto. A pedra dele tem de descer.

### 8.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 56 + x e y = −30 + z). Pé-direito 8. A **entrada** é a da parede sul em x 0, num
**patamar** 2 m acima do chão (x −3 a 3, z 0 a −2,4; entra-se a −68), com uma escada colada à parede que desce para o norte (x −4,6 a −3); a
**saída**, a porta da parede oeste em z −8, no chão (a −70; para a s9 pelo corredor de 6 m, que se entra pelo leste).
- **O braseiro aberto F0** (x −5,6; z −4,4): ao pé da escada, longe de toda canaleta (2,5 m). O dado de Fogo o acende.
- **A boca O** (x 5,6; z −13,6; a 2,2 m, no alto do monte do nordeste): a lâmpada fechada de onde sai o óleo.
- **As canaletas** (uma árvore; nenhuma cruza outra): O → a; a → b e c; b → d e e; d → TS e E2; e → E4, E5 e K; c → f e g; f → TN e E1; g → h e
  E3; h → TM.
- **A porta** (o vão de z −8,9 a −7,1): TN (a de cima, 2 m), TM (1,3 m) e TS (a de baixo, 0,6 m), as cubas dos suportes em z −8,9, −8,0 e −7,1.

| casa | o quê | onde (x, z) | no começo |
|---|---|---|---|
| a, b, c, d, e, f, g, h | travessas (vigas deitadas sobre a canaleta) | a (4,4; −12,2) · b (3,2; −8,8) · c (1; −12,8) · d (−1,4; −6,6) · e (4,6; −5,8) · f (−3; −12,4) · g (0,4; −10,2) · h (−3,6; −9,6) | **b de pedra**; as outras de madeira |
| E1, E2, E3 | escoras da abóbada de pé | E1 (−3,2; −14,4) · E2 (−1,2; −4,6) · E3 (1,6; −9) | madeira |
| E4, E5 | escoras do pedaço pendurado do sudeste | E4 (6,2; −7) · E5 (6,6; −4,6) | madeira |
| K | a cunha do monte do sudeste (o segredo) | (6,8; −2,2) | madeira |
| TN, TM, TS | as trancas da porta | na porta | **pedra** |

Todas de **coisa**, colar «viga». **As de fogo:** F0 (aberto) e O (fechada), casas de **fogo** (a Troca troca o fogo de uma com a da outra). **O que
não é casa:** as canaletas, os montes, a abóbada, a porta, a escada. Sem texto.

### 8.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Do patamar, siga as canaletas da boca até a porta e veja onde estão as escoras: três ao lado do caminho de cada tranca (E1 no ramo de cima, E3 no
   do meio, E2 no de baixo) e duas no ramo do canto do sudeste (E4 e E5), que não leva a tranca nenhuma.
2. Com a face **EM VEZ DE**, troque cada tranca de pedra por uma escora do caminho: **TN ↔ E1**, **TM ↔ E3**, **TS ↔ E2** (pela lousa-painel da
   porta). As escoras viram pedra (a abóbada não cai: é no mesmo quadro); as trancas viram madeira.
3. Troque a travessa alta, de pedra, pela travessa do ramo do canto: **b ↔ e**. Agora o fogo passa por b até a tranca de baixo, e o dique em e guarda
   E4, E5 e a cunha.
4. Acenda o **braseiro aberto** com o dado de Fogo. Com a face **EM VEZ DE**, troque o fogo dele com a **boca do óleo** (a lâmpada fechada no monte):
   o óleo corre, as três trancas queimam, nenhuma escora, e a porta abre e fica.
(4 trocas de viga, em qualquer ordem e qualquer par de pedra com madeira; depois o fogo.)

### 8.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): das **2.380** maneiras de pôr as quatro pedras nas dezessete casas, **uma** abre a porta sem cair a
  abóbada: pedra em e, E1, E2 e E3.
- **As armadilhas, cada uma com o porquê no mundo** (nunca na tela):
  - **acender logo:** o fogo corre pelo ramo de cima e do meio e queima E1 e E3 (a abóbada cai); o ramo do sul fica intacto atrás da travessa de
    pedra. A 1ª corrida mostra a lei inteira (a madeira queima, a pedra para, a escora queimada derruba) e **não dá o segredo** (a cunha não queima);
  - **«tirar a escora derruba»** (só diques, nenhuma escora tocada): nenhuma resposta;
  - **«cada escora com a sua pedra»** (nenhum dique): nenhuma resposta (seriam cinco pedras);
  - **o dique que já existe** (b): com ele no lugar, nenhuma resposta (a tranca de baixo fica atrás dele);
  - **a tranca de pedra que queima**: não queima, e sem encaixe vazio só sai trocada.
- **Cada peça é necessária:** sem a E5 (o canto com uma escora só), duas maneiras abririam (a E4 de pedra no lugar do dique): é a segunda escora que
  obriga o dique. A cunha não queima na resposta (o dique a guarda): o segredo não sai de graça.
- **A recusa:** a ignição é o julgamento. A corrida é um clarão (~1,5 s); enquanto ela dura, a Troca quica (a Casa está julgando). Escora queimada: o
  pedaço da abóbada cai em poeira, **a Casa desfaz a corrida inteira** (a cunha e o monte voltam também), o escuro, as vigas e o óleo voltam ao
  começo, o fogo do braseiro apaga, o jogador volta ao patamar (`ctx.recusa({ entrada: true })`). Sem queda e com tranca sobrando: a mesma recusa,
  depois do fogo apagar. Não há «Tentar abrir»: a porta não julga, ela está trancada.
- **Ninguém fica preso:** toda troca se desfaz com ela mesma; o braseiro se acende de novo; nenhuma grade fecha; a recusa volta ao começo.
- **Quem pensa pela metade:** quem entende que as escoras do caminho viram pedra e chuta onde pôr a 4ª tem 14 maneiras (~9 min; cada corrida mostra
  por onde o fogo foi, e quem olha acha o dique em duas ou três: o elo mais fraco); quem não troca escora, ou protege cada escora com a sua, fica
  preso.

### 8.5 O custo de testar à força (o verificador mede; T pensar estimado ~12 min)
- **p1 = 1 em 2.380**; a montagem inteira ~74 s (4 trocas, o fogo, a troca dele com a boca, a corrida e o escuro).
- **O testador que não pensa** (da montagem mais barata para a mais cara, sem repetir): **~34 h, 171 vezes o pensar**.
- **A resposta física** (o fogo correndo à vista) é a do mundo (L2: «o fogo corre por onde corre»); ela mostra a rede, não o lugar das quatro pedras.

### 8.6 Palavras
**Nenhuma.** A sala não tem frase (`verify_c4_vocabulario.mjs`, quando existir: `{ sala: 's8 Entulho', mostra: [], exige: [] }`). O que se lê é a forma
das coisas: madeira e pedra, a escora sob a abóbada, a canaleta com as setas (capítulo 1), a lâmpada fechada (s2).

### 8.7 O que se vê de onde
- **Do patamar (+2):** a sala inteira de cima, o lugar de ler o puzzle: as canaletas com as setas da boca até a porta, cada viga (a madeira e a pedra
  bem diferentes), as escoras sob a abóbada rachada, o pedaço pendurado do sudeste, o monte do nordeste com a lâmpada fechada no alto, a porta com as
  três trancas de pedra, o braseiro ao pé da escada.
- **Do chão:** os montes escondem ramos (do pé da escada não se vê o ramo de cima atrás do monte; de perto da porta, o canto do sudeste); as trancas
  pela lousa-painel da porta («Tocar a porta»).
- **O segredo:** por cima do monte do sudeste aparece a ponta de um arco lavrado na parede leste: há alguma coisa atrás do entulho.

### 8.8 O orçamento (planta §7)
- **O segredo do mural da estrela que caiu (D3) e a folha p39** (§8.12): no nicho atrás do monte do sudeste.
- Sem gema, furo, eco, pergunta nem Escrivão (**força 0**). O corredor 8 → 9 não tem nada (a s9 começa no arco sozinho).

### 8.9 A ficha da régua
- **Tipo:** sala de puzzle (porta-puzzle; Troca + Fogo).
- **A ideia (I = 3):** cai «a tranca de pedra não sai» (sai trocada, e vira escora ou dique: a pedra que não queima guia o fogo); cai «tirar a escora
  derruba» (a Troca troca no mesmo quadro); e o uso novo: um dique guarda duas escoras.
- **Obviedade (O = 2):** (a) papel: não há; (b) toda peça como parece: não (as trancas são as que saem, as escoras as que se mexem, e o dique que existe
  está errado); (c) regra escrita: não; (d) «qual combinação?»: em parte.
- **Interação (M = 2)** (o material das vigas decide por onde o fogo corre; o fogo decide quais vigas somem; a Troca muda as duas coisas) ·
  **Informação (Inf = 2)** (a rede inteira só se lê do patamar; do chão os montes escondem ramos).
- **A sorte (L1):** N = 2.380, p1 = 1 em 2.380, c ~74 s; T ideal ~34 h (171 ×); o elo mais fraco ~9 min (quem já fez a parte difícil).
- **L2:** a resposta física (o fogo corre, a abóbada cai, a porta abre); nada pisca, nada diz por quê. **L3:** a ignição; voltam as vigas e o óleo.
- **T pensar:** ~12 min · **nota 12** (I 3 · O 2 · M 2 · Inf 2 · F 3) → **faixa 3**.

### 8.10 Para os outros
- **O motor (o mínimo):**
  1. **A casa de fogo** (o «[depois]» do §M.2 e do §M.7): a sala declara F0 e O como casas de espécie `fogo` (a regra, `trocaRegra.js`, já as aceita:
     fogo com fogo); `trocar` muda quem está aceso. A brasa em arco do §M.4 (o fogo passando de um ao outro) é aparência. A boca fechada não é alvo do
     dado de Fogo (como a lanterna da s2). O dado de Fogo **só acende braseiro**: na viga, na canaleta e na boca, é um dado comum (como no capítulo 1).
  2. **A Troca quica durante a corrida:** `Room.segurada()` verdadeiro para todas as casas enquanto o fogo corre (já existe em `troca.ts`).
  3. Nada mais: a corrida, a queda e a porta são da sala.
- **A sala (quem constrói):** a regra num módulo, `src/scene/entulhoFogo.js` (a árvore das canaletas e o fogo do verificador), que a sala e o
  verificador importam. A corrida: a canaleta acesa (`makeFloorChannel`, cap. 1) e a viga de madeira queimando e sumindo (a calha da Ponte de Madeira).
  O julgamento no fim da corrida (§8.4). O `estado()`: o material de cada encaixe e o fogo das duas casas de fogo. O `skip()`: a porta aberta. **A
  volta:** a porta aberta fica; a cada entrada a Casa repõe o cimbre do começo (as vigas e o óleo), para o segredo continuar lá. As três trancas pela
  lousa-painel da porta.
- **Cenógrafo:** a madeira e a pedra **legíveis de longe** (é a informação inteira); as escoras com a cabeça na abóbada rachada (as do pedaço pendurado
  também), a cunha **baixa**, enfiada sob o monte do sudeste (a queda dela não é a da abóbada: o monte escorrega para um vão do chão); as canaletas
  com setas, em árvore, sem se cruzar; a lâmpada fechada no alto do monte; a ponta do arco do nicho aparecendo por cima do monte; da escada e do chão,
  os montes escondendo parte da rede (o patamar é o lugar de ler). **O mural (D3, `HISTORIA.md` B12, no traço do Contador):** Contáveis olhando para
  cima, uma estrela caindo sobre uma casa; a estrela é **uma lasca de cristal** encravada (a única cor do desenho), nunca na casa, sem raios, sem
  chama; a casa **não aparece acesa**. A p39 ao lado (o texto já existe, `docs/ROTEIRO_CENAS_4-7.md` C4.3).
- **Narrador:** o nome e a legenda da sala (abstratos), os autos; a p39 está escrita. **Sonoplasta:** o clarão do óleo, a madeira queimando, o pedaço da
  abóbada caindo, o monte escorregando.

### 8.11 O bloco SALA
<!-- SALA:c4entulho -->
```json
{
  "sala": "Entulho",
  "planta": {"nivel": -70, "largura": 16, "comprimento": 16, "teto": 8},
  "caixa": {"X0": -8, "X1": 8, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [56.0, -30.0], "nota": "x do mundo = 56 + x; y do mundo = -30 + z (planta_cap4.py: a sala 8 em x 48 a 64, y -46 a -30)", "entrada": {"parede": "S", "x": 0.0, "de": "a s7 (o corredor de 4 m na x 56 do mundo); entra-se a -68, num patamar 2 m acima do chão"}, "saida": {"parede": "W", "z": -8.0, "para": "a s9 (o corredor de 6 m na y -38 do mundo; entra-se nela pelo leste)"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [-3.0, -2.4, 3.0, 0.0], "y": 2.0, "escada": {"rect": [-4.6, -4.2, -3.0, -0.4], "o_que_e": "desce do patamar para o norte, colada à parede oeste do vão"}},
  "abobada": {"de_pe": "a metade oeste da abóbada ainda está em cima, rachada, e pousa nas escoras E1, E2 e E3", "pendurada": "um pedaço dela pende sobre o canto sudeste e pousa nas escoras E4 e E5", "caida": "a metade leste caiu: o monte do nordeste (onde fica a boca do óleo) e o monte do sudeste (contra o nicho do mural)"},
  "fogo": {
    "F0": {"p": [-5.6, 0.6, -4.4], "o_que_e": "um braseiro aberto, ao pé da escada: o dado de Fogo o acende; não está em canaleta nenhuma"},
    "O": {"p": [5.6, 2.2, -13.6], "o_que_e": "a boca do óleo: uma lâmpada FECHADA no alto do monte do nordeste, de onde saem as canaletas; o dado de Fogo não a acende (é fechada); a Troca põe fogo nela (com o do braseiro aberto)"}
  },
  "colar": "viga",
  "casas": [
    {"id": "a", "tipo": "travessa", "p": [4.4, -12.2], "o_que_e": "a viga deitada sobre a canaleta, ao pé do monte"},
    {"id": "b", "tipo": "travessa", "p": [3.2, -8.8], "o_que_e": "travessa do ramo do sul"},
    {"id": "c", "tipo": "travessa", "p": [1.0, -12.8], "o_que_e": "travessa do ramo do norte"},
    {"id": "d", "tipo": "travessa", "p": [-1.4, -6.6], "o_que_e": "travessa antes da tranca de baixo"},
    {"id": "e", "tipo": "travessa", "p": [4.6, -5.8], "o_que_e": "travessa do ramo do canto sudeste"},
    {"id": "f", "tipo": "travessa", "p": [-3.0, -12.4], "o_que_e": "travessa antes da tranca de cima"},
    {"id": "g", "tipo": "travessa", "p": [0.4, -10.2], "o_que_e": "travessa do meio"},
    {"id": "h", "tipo": "travessa", "p": [-3.6, -9.6], "o_que_e": "travessa antes da tranca do meio"},
    {"id": "E1", "tipo": "escora", "p": [-3.2, -14.4], "o_que_e": "escora da abóbada de pé, no norte"},
    {"id": "E2", "tipo": "escora", "p": [-1.2, -4.6], "o_que_e": "escora da abóbada de pé, perto do patamar"},
    {"id": "E3", "tipo": "escora", "p": [1.6, -9.0], "o_que_e": "escora da abóbada de pé, no meio"},
    {"id": "E4", "tipo": "escora", "p": [6.2, -7.0], "o_que_e": "escora do pedaço pendurado do sudeste"},
    {"id": "E5", "tipo": "escora", "p": [6.6, -4.6], "o_que_e": "a outra escora do pedaço pendurado"},
    {"id": "K", "tipo": "cunha", "p": [6.8, -2.2], "o_que_e": "a cunha baixa que segura o monte do sudeste contra a parede (atrás dele, o nicho do mural)"},
    {"id": "TN", "tipo": "tranca", "p": [-7.75, 2.0, -8.0], "cuba": [-7.5, -8.9], "o_que_e": "a tranca de cima da porta (o pé do suporte na cuba do norte)"},
    {"id": "TM", "tipo": "tranca", "p": [-7.75, 1.3, -8.0], "cuba": [-7.5, -8.0], "o_que_e": "a tranca do meio (a cuba do meio)"},
    {"id": "TS", "tipo": "tranca", "p": [-7.75, 0.6, -8.0], "cuba": [-7.5, -7.1], "o_que_e": "a tranca de baixo (a cuba do sul)"}
  ],
  "canaletas": [["O", "a"], ["a", "b"], ["a", "c"], ["b", "d"], ["b", "e"], ["d", "TS"], ["d", "E2"], ["e", "E4"], ["e", "E5"], ["e", "K"], ["c", "f"], ["c", "g"], ["f", "TN"], ["f", "E1"], ["g", "h"], ["g", "E3"], ["h", "TM"]],
  "inicio": {"pedra": ["TN", "TM", "TS", "b"], "nota": "as três trancas e a travessa b (um dique alto demais: fecha o ramo do sul inteiro) são de pedra; as outras treze vigas, de madeira"},
  "segredo": {"cunha": "K", "nicho": {"p": [7.95, 1.0, -1.6]}, "o_que_e": "o nicho do mural da estrela que caiu e a folha p39, atrás do monte do sudeste"},
  "porta": {"z": -8.0, "vao": [-8.9, -7.1], "julgamento": "o fogo (a ignição da boca) é a tentativa: a corrida é um clarão (a rede inteira em ~1,5 s) e, enquanto ela dura, a Troca quica; no fim, se queimou escora, a abóbada cai e a Casa desfaz a corrida inteira (recusa automática; a cunha e o monte voltam também); senão, o que queimou fica (a cunha queimada abre o nicho, que não fecha mais) e, se as três trancas queimaram, a porta abre e fica; se sobrou alguma, recusa. Não há «Tentar abrir»: a porta não julga, ela está trancada"},
  "custo": {"toque": 3, "andar": 6, "acender": 4, "corrida": 4, "recusa": 6, "pensar": 12, "pensar_segredo": 6}
}
```

### 8.12 O segredo: o mural da estrela que caiu e a p39
**A ideia.** O monte do sudeste está encostado na parede leste, segurado pela **cunha** (K), uma viga baixa no fim do ramo do canto, depois do dique.
Por cima do monte aparece a ponta de um arco lavrado. Se a cunha queima, o monte escorrega para um vão do chão e abre o **nicho**: o mural e a folha.
A cunha é a única viga que pode queimar sem castigo. Para o fogo chegar a ela, o caminho a → b → e tem de ser todo de madeira (nem o dique alto,
nem o do canto) e as duas escoras do pedaço pendurado (E4 e E5) têm de ser de pedra; com quatro pedras, não sobra para as escoras do caminho: o ramo
do norte se fecha inteiro (pedra na travessa c) e o do sul se fecha antes da escora E2 (pedra em d) ou a E2 vira pedra.

**A solução, em passos (pronta para o `PUZZLES.md`):**
1. Com a face **EM VEZ DE**: troque as trancas pelas escoras do canto e pela travessa do norte: **TN ↔ c**, **TM ↔ E4**, **TS ↔ E5**; e desça a pedra
   da travessa alta para a de baixo: **b ↔ d**.
2. Acenda o braseiro aberto e troque o fogo dele com a boca. O óleo corre por a, b e e e queima a **cunha**; o monte escorrega e o nicho abre (o
   mural da estrela que caiu e a p39). As trancas não queimaram: a recusa vem, e **o nicho fica aberto**.
(Também: pedra em c, E2, E4 e E5. Depois da porta aberta, quem volta encontra o cimbre do começo e faz o mesmo.)

**Por que é dedução, e o erro:** das 2.380 maneiras, **2** queimam a cunha sem cair a abóbada (c, d, E4, E5 · c, E2, E4, E5); nenhuma delas abre a
porta. **A cunha só conta numa corrida sem queda:** em 713 montagens ela queima junto com uma escora, e então a Casa desfaz a corrida inteira (o monte
volta). Quem vê a cunha e só tira o dique: a E5 queima, a abóbada cai. **A sorte:** **p1 = 2 em 2.380 (1 em 1.190)**; a mais perto muda 4 pedras; o
testador que não pensa **~32 h, 317 vezes o pensar** (~6 min). **A régua:** segredo · I 2 (a viga que pode queimar; o canto inteiro em pedra e o norte
fechado) · O 2 · M 2 · Inf 2 · F 3 · **nota 11 → faixa 3**. **História:** força 0 para o Escrivão; o mural é pista da verdade do crime (B9, B12), e a
p39 lê errado («o incêndio»): nenhum final empurrado.


---

## 9. s9 · «A Pedra Mais Velha» · a pedra de origem: o que se diz de você · `tools/verify_c4_pedramaisvelha.mjs`

> **21/12, PROJETO (nada no jogo).** O momento de história da pedra de origem (`alguem acender casa perg`; `HISTORIA.md` F4 e B0.3; roteiro C4.4)
> e o puzzle da porta (planta.md §4: «VOCÊ no lugar de ALGUÉM»), mais o segredo da lei perdida e da folha p36 (G4). Prova:
> `node tools/verify_c4_pedramaisvelha.mjs` (OK). Nada muda na planta: a caixa (23,5 × 16, pé-direito 12), a entrada a leste num patamar 2 m acima
> do chão e a saída pelo balcão da parede sul são as de `planta_cap4.py`; o 2º furo cai no chão do caminho, entre o patamar e o arco (decisão do
> Pedro de 20/12), longe da pedra e da porta. **O tipo não repete as s1 a s8** (espaço; o estado que vai junto; a ordem que a Casa cumpre; as
> balanças; os ecos como peça; as estelas de duas faces; o fogo pelas canaletas): aqui **a troca é ela mesma um acontecimento que outras frases
> contam**, e **a peça é você** (VOCÊ é verdade onde você fez alguma coisa). É o item 1 de `REGRAS_FACES.md` §2.5 («cada troca muda duas frases, e a
> que doa também conta»; cai «a troca mexe só nas frases que ela toca») junto do item 5 («achar o VOCÊ que se pode perder»).
>
> **21/12, NO JOGO (graybox, só com `?cap4=1`; DESIGN.md §254):** `rooms/c4pedramaisvelha.ts`, a regra em `scene/pedraLeitura.js` (a mesma do
> verificador, que agora lê o bloco da sala; a saída dele não mudou). O bloco SALA é este, sem mudança. O que o construtor decidiu (detalhe): a lei
> da verga a 3,3 m (a pedra-chave do arco da porta vai até 3,0); a lâmpada do nicho pende de um braço com o pé a 1,9 m (a 1,7 m ela batia na cabeça
> de quem entra no vão de 1,35 m); um degrau baixo na frente do estrado; a pergunta com 28 cm por símbolo (cabe na face de 2,4 m); a porta sai pela
> parede da frente da sala (`doorFrame('F')`, novo no kit).

### 9.1 A ideia
A ruína isolada na rocha: o **arco sozinho** no meio do caminho e, depois dele, num estrado baixo, **a pedra mais velha** com a pergunta talhada
«**ALGUÉM ACENDER CASA ?**», acesa por um **braseiro fechado** que já arde quando o jogador chega. Na parede sul, a **porta do balcão** (a argola), com
a lei dos Contáveis na verga, «**DIZER IGUAL FAZER CONFIRMADO**» (a lei da oficina da s6, o lema da cidade lá embaixo), e no batente quatro
**registros**, frases de três palavras sem marca que dizem quem faz o quê ali:

> «VOCÊ ACENDER BRASEIRO» · «NINGUÉM TROCAR PORTA» · «VOCÊ PEGAR PEDRA» · «VOCÊ TROCAR BRASEIRO»

A porta abre quando **a Casa responde à pergunta da pedra** (ela só sabe responder pegando um VOCÊ: B0.3) **e o que a porta diz é o que se faz**
(dizer igual fazer). Os registros são julgados pelo que **é**, na hora de tentar: o braseiro ardia antes de você chegar (quem o acende é ALGUÉM, não
VOCÊ); nada ali foi pego (PEGAR: NINGUÉM); o fogo do braseiro está no lugar dele (TROCAR BRASEIRO: NINGUÉM); a pedra e a porta só estão trocadas por
VOCÊ se as palavras delas não são mais as talhadas. Do começo, só «NINGUÉM TROCAR PORTA» é verdade. A sala pede três coisas que nada diz:

1. **A troca é um fato que as frases contam.** Tocar a pedra faz verdade «VOCÊ TROCAR PEDRA»; tocar **qualquer** palavra da porta faz falsa «NINGUÉM
   TROCAR PORTA», a única frase verdadeira do começo, que ninguém tocou. Cai «a troca só muda as duas frases que toca», e cai «o registro que já é
   verdade fica».
2. **O VOCÊ que se pode perder é o da mentira.** A pedra pede um VOCÊ e devolve ALGUÉM; o único registro que **ganha** com ALGUÉM é «VOCÊ ACENDER
   BRASEIRO» (não foi você: alguém acende). É a linha 4, «TROCAR ALGUÉM VOCÊ», feita com as mãos: o boato da pedra vira a verdade do braseiro, e a
   pergunta vira sua.
3. **Cada palavra tem um lugar só.** VOCÊ só é verdade onde você fez (trocou a pedra, trocou a porta); ALGUÉM onde alguém fez (o braseiro); NINGUÉM
   onde ninguém fez (pegar). São três VOCÊ para dois lugares de VOCÊ: **o terceiro só cabe na pergunta**, que não é julgada como verdade (é
   respondida). As palavras que sobram (dois TROCAR e um PEGAR; BRASEIRO, PEDRA e PORTA) só fecham de um jeito: os dois VOCÊ ficam com TROCAR PEDRA e
   TROCAR PORTA, e o NINGUÉM com PEGAR BRASEIRO.

### 9.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 30,25 + x e y = −30 + z). Pé-direito 12. A **entrada** é a da parede leste em z
−8 (vem da s8 pelo corredor de 6 m, a −70), num **patamar** 2 m acima do chão (x 8,75 a 11,75; z −10 a −6) com degraus para o oeste; a **saída** é a
**porta do balcão**, na parede sul em x 3,75, no chão (a −72; do outro lado, o balcão sobre a praça da s10, 20 m acima dela).
- **O furo** (o 2º da face 6, o C): a mancha fria de 1 m cai em (−4,25; −8,5), no chão do caminho, entre o patamar e o arco: a 4,9 m da face da pedra
  e a 11,6 m da porta. Não ilumina nenhuma palavra (e a luz fria não acende nada: B12).
- **O arco sozinho** (x −6,6; os pilares em z −9,5 e −6,5; a verga a 5,5 m): sem parede, passa-se por ele ou em volta. Do patamar, a pedra aparece
  dentro dele (o momento de parar e olhar 2 da planta).
- **A pedra** (x −9,5; z −8; 2,4 de largura, 2,4 de altura, a face para o leste), num estrado de 0,4 m (x −10,4 a −8,4; z −9,8 a −6,2). A pergunta na
  face, a 1,9 m.
- **O braseiro** (−8,0; −10,4), fechado (com grelha: o dado de Fogo não o acende), aceso: a luz dele é a que lê a pergunta.
- **A porta do balcão** (vão x 2,95 a 4,55, 2,6 m de altura, a argola): a lei na verga (y 3,0); os registros R1 e R2 à esquerda (x 1,9; y 2,0 e 1,3),
  R3 e R4 à direita (x 5,6; y 2,0 e 1,3); uma lanterna fixa e fechada sobre a verga (não é casa) os ilumina.
- **Atrás da pedra** (o segredo, §9.12): o vão entre o estrado e a parede oeste (x −11,75 a −10,4), fechado por entulho até a Casa responder; no fundo,
  o **nicho** na parede oeste (z −8) com a **lâmpada fechada** apagada.

**As casas.** De **palavra** (a família é a moldura, `lexicon.json`): as três palavras da pedra (ALGUÉM, ACENDER, CASA; a marca PERGUNTA é `nunca`)
e as doze dos registros. A verga tem CONFIRMADO (quica inteira). De **fogo**: o braseiro (aceso) e a lâmpada do nicho (apagada), que só se alcança
depois da resposta. **O que não é casa:** o arco, o estrado, a lanterna da porta, a pedra como coisa (é arquitetura: as palavras dela são casas). As
palavras se trocam pela **lousa-painel** da pedra («Tocar a pedra», 3 palavras) e da porta («Tocar a porta», 12 palavras juntas): nunca mira fina.

| onde | as palavras no começo | o que a Casa lê nelas |
|---|---|---|
| a pedra | ALGUÉM ACENDER CASA (?) | a pergunta: só respondida com VOCÊ, e lida só com o braseiro aceso |
| R1 | VOCÊ ACENDER BRASEIRO | falso: o braseiro ardia antes (ALGUÉM acende) |
| R2 | NINGUÉM TROCAR PORTA | verdade, até a primeira troca numa palavra da porta |
| R3 | VOCÊ PEGAR PEDRA | falso: ninguém pegou nada |
| R4 | VOCÊ TROCAR BRASEIRO | falso: o fogo está no lugar |

### 9.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Leia a pedra, «ALGUÉM ACENDER CASA ?», e a porta: a lei «DIZER IGUAL FAZER CONFIRMADO» e os quatro registros. Do começo, só «NINGUÉM TROCAR PORTA»
   é verdade.
2. Com a face **EM VEZ DE**, toque o **ALGUÉM** da pedra (pela lousa-painel dela), vá à porta e toque o **VOCÊ** de «VOCÊ ACENDER BRASEIRO»: a pedra diz
   «VOCÊ ACENDER CASA ?», e o registro, «ALGUÉM ACENDER BRASEIRO».
3. Na porta, troque o **NINGUÉM** de «NINGUÉM TROCAR PORTA» pelo **VOCÊ** de «VOCÊ PEGAR PEDRA»: «VOCÊ TROCAR PORTA» e «NINGUÉM PEGAR PEDRA».
4. Troque a **PEDRA** de «NINGUÉM PEGAR PEDRA» pelo **BRASEIRO** de «VOCÊ TROCAR BRASEIRO»: «NINGUÉM PEGAR BRASEIRO» e «VOCÊ TROCAR PEDRA».
5. **Tente abrir** a porta: a Casa responde; a porta sobe e fica, e o balcão se abre sobre a cidade. (O pensamento do narrador: «Quase a minha linha.»)
(3 trocas, 6 toques, em qualquer ordem; a leitura certa da porta é «ALGUÉM ACENDER BRASEIRO · VOCÊ TROCAR PORTA · NINGUÉM PEGAR BRASEIRO · VOCÊ TROCAR
PEDRA», em qualquer linha do batente.)

### 9.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): das **1.554** leituras que a Troca monta (a pedra e os quatro registros, cada família só com ela mesma),
  a Casa aceita **uma**. Ela não depende de como se lê ACENDER numa coisa que não é fogo (a luz do braseiro «acende» a pedra?): as três leituras
  dessa ambiguidade dão a mesma resposta.
- **A pergunta é forçada pelas palavras, não só pela regra:** mesmo que a Casa não julgasse a pedra, a única leitura em que os quatro registros
  são verdade deixa na pedra VOCÊ, ACENDER e CASA (sobra um VOCÊ, um ACENDER e uma CASA que nenhum registro aceita). A recusa nunca diz nada sobre a
  pergunta em si: «NINGUÉM ACENDER CASA ?» é recusado também pelos registros (falta o NINGUÉM em PEGAR), e nenhum registro pode dizer «… ACENDER CASA»
  (a CASA tem de ficar na pedra): **a Casa nunca julga quem acendeu a Casa** (nenhum final empurrado).
- **As armadilhas, cada uma com o porquê no mundo** (nunca na tela):
  - **o óbvio** (só pôr VOCÊ na pedra): com o VOCÊ de R1, a pedra e R1 ficam certas e R2 cai (a porta foi tocada); com o de R3 ou R4, piora;
  - **«o registro verdadeiro fica»** («NINGUÉM TROCAR PORTA» intocado): nenhuma resposta;
  - **«trocar é mudar a coisa de lugar»** (a pedra e a porta não saíram do lugar; ninguém trocou nada): nenhuma resposta (os VOCÊ não têm onde
    ser verdade);
  - **mexer só nas pessoas** (o talhado das outras palavras como está): nenhuma resposta (a PEDRA e a BRASEIRO de R3 e R4 têm de trocar);
  - **«fazer o registro verdadeiro»** (acender o braseiro, pegar a pedra): não dá (o braseiro é fechado e já arde; nada se pega); muda-se o que se
    diz, não o que se faz.
- **A recusa:** «Tentar abrir» a porta (olhando para ela, a da argola). Errado: nada se mexe (L2); o escuro; as quinze palavras voltam ao talhado, a
  marca some, o jogador volta ao patamar (`ctx.recusa({ entrada: true })`). Com o braseiro apagado a Casa não lê a pergunta e recusa sempre (só
  acontece depois da resposta, §9.12).
- **Ninguém fica preso:** as trocas de cada família geram todos os arranjos (toda troca se desfaz com ela mesma); a recusa volta ao começo. Depois do
  «sim», a porta fica aberta (trava) e as palavras da pedra e da porta ficam como estão (a Casa respondeu: viram `nunca`).
- **Quem pensa pela metade:** quem entende a pedra e o braseiro (a troca do VOCÊ de «VOCÊ ACENDER BRASEIRO») e chuta o resto tem 9 leituras, ~4 min (**o elo mais fraco**: ele já fez a ideia principal); quem acha que «NINGUÉM TROCAR PORTA» fica, que trocar é mudar a coisa de lugar, ou mexe só nas pessoas, fica preso (nenhuma resposta) e tem de pensar de novo.

### 9.5 O custo de testar à força (o verificador mede; T pensar estimado ~15 min)
- **p1 = 1 em 1.554** leituras; a montagem da resposta ~51 s (3 trocas, «Tentar abrir», o escuro e a volta ao patamar). T acaso ~26 h.
- **O testador que não lê** (cada leitura uma vez, da que pede menos trocas para a que pede mais): **~5,1 h, 21 vezes o pensar**. Leituras por número de trocas desde o talhado: 1 a zero, 20 a uma, 144 a duas, 469 a três (a resposta), 660 a quatro, 260 a cinco.

### 9.6 Palavras
**Exige** VOCÊ, ALGUÉM, NINGUÉM, ACENDER, TROCAR, PEGAR, BRASEIRO, PEDRA, PORTA e CASA (a pedra e os registros) e DIZER, IGUAL, FAZER e CONFIRMADO (a
verga): todas ensinadas por um canal forte nos capítulos 1 a 3 (o verificador confere nas listas deles; TROCAR é o efeito do altar da Troca, cap. 3,
s17, o glifo da face, que o caderno anota «em vez de»; PEGAR, a Lacuna). A marca PERGUNTA se mostra (não se exige). **Nenhuma palavra nova; LANÇAR só no segredo** (a lei perdida, §9.12); nenhuma
palavra do Escrivão, e nenhum registro diz quem talhou nada (quem escreveu a pergunta nunca se revela, MUNDO §24). As frases são **propostas; o
`narrador` revisa** (os registros têm de continuar afirmações de três palavras, sujeito, verbo e coisa; a verga, a lei da s6). Para o
`tools/verify_c4_vocabulario.mjs`, quando existir: `{ sala: 's9 A Pedra Mais Velha', mostra: [...m('frase', 'alguem', 'acender', 'casa', 'perg',
'voce', 'brasa', 'ninguem', 'trocar', 'porta', 'pegar', 'pedra', 'dizer', 'igual', 'fazer', 'conf'), ...m('frase', 'julgar', 'lancar'), ...m('figura',
'lancar')], exige: ['voce', 'alguem', 'ninguem', 'acender', 'trocar', 'pegar', 'brasa', 'pedra', 'porta', 'casa', 'dizer', 'igual', 'fazer', 'conf'] }`.

### 9.7 O que se vê de onde
- **Do patamar da entrada (+2):** o momento de parar e olhar: a sala comprida, o furo caindo no chão do caminho, o arco sozinho e, dentro dele, a
  pedra acesa pelo braseiro; à esquerda, na parede sul, a porta do balcão com a lanterna e os registros.
- **Da pedra:** a pergunta de perto (a lousa-painel); a porta lá adiante (15 m), a lanterna.
- **Da porta:** a verga e os quatro registros (a lousa-painel); pela grade da porta, o escuro do balcão. A pedra, de lado, por trás do arco.
- **Depois do «sim»:** a porta sobe; do balcão, a cidade inteira 20 m abaixo (o momento 3 da planta). Atrás da pedra, o entulho caiu: o vão escuro.

### 9.8 O orçamento (planta §7)
- **O momento de história:** a pedra de origem, a pergunta que vira «VOCÊ ACENDER CASA ?» com as mãos do jogador; o pensamento «Quase a minha
  linha.» (do narrador; roteiro C4.4) **quando a porta aceita, nunca na troca** (seria dica). **Força 0** para o Escrivão: nenhum eco, nenhuma
  palavra dele, nada sobre quem escreveu.
- **O furo 2** (C), no chão do caminho.
- **O segredo:** a lei perdida «JULGAR IGUAL LANÇAR CONFIRMADO» (o achado de LANÇAR, a 2ª das três aparições, G4) e a **folha p36** (§9.12).
- Sem gema, sem eco, sem pergunta do dado. O corredor 9 → 10 é o balcão (a s10 começa nele).

### 9.9 A ficha da régua
- **Tipo:** sala de puzzle (só língua; a porta que julga).
- **A ideia (I = 3):** cai «a troca só muda as frases que toca» (a troca é um fato: «VOCÊ TROCAR PEDRA», «NINGUÉM TROCAR PORTA»); cai «o registro
  verdadeiro fica»; e o uso novo: a peça é você (VOCÊ é verdade onde você fez), e o VOCÊ que se perde é o da mentira.
- **Obviedade (O = 2):** (a) papel: não (o que é verdade depende do que você faz na sala, e a troca muda o próprio fato); (b) toda peça como parece:
  não (o registro verdadeiro sai; a pedra que se quer mudar é a que dá a palavra que falta); (c) regra escrita: a verga diz o quê (dizer igual
  fazer), não como; (d) «qual combinação?»: em parte.
- **Interação (M = 2)** (cada troca muda a verdade de uma terceira frase: tocar a porta derruba R2, tocar a pedra levanta «TROCAR PEDRA») ·
  **Informação (Inf = 1)** (tudo à vista: a pedra, a porta e o braseiro aceso; o que é verdade se deduz).
- **A sorte (L1):** N = 1.554 leituras, p1 = 1 em 1.554, c ~51 s; T acaso ~26 h; T ideal ~5,1 h (21 ×); o elo mais fraco ~4 min (quem já fez a ideia da pedra e do braseiro).
- **L2:** só «sim» (a porta sobe) ou «não» (o escuro); nenhum registro acende. **L3:** «Tentar abrir»; voltam as quinze palavras.
- **T pensar:** ~15 min · **nota 11** (I 3 · O 2 · M 2 · Inf 1 · F 3) → **faixa 3**.

### 9.10 Para os outros
- **O motor (o mínimo): nada novo.** Casas de palavra (s3, s7) com a lousa-painel na pedra e na porta; casas de fogo (s8) no braseiro e na lâmpada; o
  `ativa()` da lâmpada só depois da resposta (o vão fechado).
- **A sala (quem constrói):** a regra num módulo, `src/scene/pedraLeitura.js` (o `fato`, o `aceita` e a leitura do verificador), que a sala e o
  verificador importam. «Tentar abrir» (olhando a porta, a da argola): se o braseiro está apagado, recusa; senão lê a pedra e os quatro registros
  **pelo estado** (as palavras da pedra e da porta comparadas com o talhado; o fogo no braseiro ou não) e aceita só a leitura do §9.3. Aceito: a porta
  sobe e fica (trava), as quinze palavras viram `nunca` (a Casa respondeu; quem volta lê «VOCÊ ACENDER CASA ?»), o entulho atrás da pedra cai
  (o vão abre; §9.12) e, depois do «sim», o pensamento. Recusa: `ctx.recusa({ entrada: true })`. O `estado()`: as palavras de cada casa, o fogo, o
  vão. O `skip()`: a leitura certa, a porta aberta, o vão aberto.
- **Cenógrafo:** a ruína isolada na rocha, o arco **sozinho** (nada de parede ligada a ele); a pedra mais gasta do jogo, a pergunta funda e legível
  a 6 m; o braseiro fechado (grelha) colado à pedra, a única luz quente que chega na pergunta; a porta do balcão com a lanterna, os quatro registros
  grandes (a cal), dois de cada lado do vão, e a lei na verga; o furo caindo no chão do caminho (nunca na pedra, nunca na porta); atrás da pedra, o
  entulho que cai quando a Casa responde, e o nicho escuro. Nenhum eco na sala.
- **Narrador:** os quatro registros e a verga (propostos acima), a legenda e o subtítulo da sala (abstratos), o pensamento «Quase a minha linha.» (já
  escrito, C4.4), os autos; a p36 está escrita (G4).

### 9.11 O bloco SALA
<!-- SALA:c4pedramaisvelha -->
```json
{
  "sala": "A Pedra Mais Velha",
  "planta": {"nivel": -72, "largura": 23.5, "comprimento": 16, "teto": 12},
  "caixa": {"X0": -11.75, "X1": 11.75, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [30.25, -30.0], "nota": "x do mundo = 30,25 + x; y do mundo = -30 + z (planta_cap4.py: a sala 9 em x 18,5 a 42, y -46 a -30)", "entrada": {"parede": "E", "z": -8.0, "de": "a s8 (o corredor de 6 m na y -38 do mundo); entra-se a -70, num patamar 2 m acima do chão"}, "saida": {"parede": "S", "x": 3.75, "para": "o balcão sobre a praça da s10 (a -72): a porta que julga"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [8.75, -10.0, 11.75, -6.0], "y": 2.0, "nota": "os degraus descem para o oeste"},
  "furo": {"p": [-4.25, -8.5], "mancha": 1.0, "o_que_e": "o 2º furo da face 6 (C, em (26; -38,5) do mundo): a mancha fria cai no chão do caminho, entre o patamar e o arco"},
  "arco": {"x": -6.6, "pilares": [-9.5, -6.5], "altura": 5.5, "o_que_e": "o arco sozinho: dois pilares e a verga, sem parede; passa-se por ele ou em volta"},
  "pedra": {"p": [-9.5, -8.0], "face": "E", "largura": 2.4, "altura": 2.4, "estrado": {"rect": [-10.4, -9.8, -8.4, -6.2], "y": 0.4}, "frase": ["alguem", "acender", "casa", "perg"], "y_frase": 1.9, "o_que_e": "a pedra mais velha da Casa: a pergunta do Juiz talhada na face leste; a marca PERGUNTA não troca"},
  "braseiro": {"id": "B", "p": [-8.0, -10.4], "fechado": true, "aceso": true, "o_que_e": "o braseiro fechado (com grelha) ao lado da pedra, aceso quando se chega: a luz dele lê a pergunta. Casa de fogo; o dado de Fogo não o acende"},
  "porta": {"x": 3.75, "vao": [2.95, 4.55], "altura": 2.6, "argola": true, "verga": ["dizer", "igual", "fazer", "conf"], "lanterna": "fixa e fechada sobre a verga (não é casa): ilumina os registros",
    "registros": [
      {"id": "R1", "p": [1.9, 2.0, -0.1], "frase": ["voce", "acender", "brasa"]},
      {"id": "R2", "p": [1.9, 1.3, -0.1], "frase": ["ninguem", "trocar", "porta"]},
      {"id": "R3", "p": [5.6, 2.0, -0.1], "frase": ["voce", "pegar", "pedra"]},
      {"id": "R4", "p": [5.6, 1.3, -0.1], "frase": ["voce", "trocar", "brasa"]}
    ]},
  "fatos": {
    "o_que_e": "o que a Casa lê nos registros, pelo ESTADO na hora de tentar (V = VOCÊ, A = ALGUÉM, N = NINGUÉM). 'amb': ACENDER numa coisa que não é fogo (a luz do braseiro acende a pedra?): o verificador roda as três leituras",
    "acender brasa": "A: o braseiro ardia antes de o jogador chegar (o fogo da Casa); VOCÊ não o acendeu e não pode (fechado e aceso); NINGUÉM é falso (ele arde)",
    "trocar pedra": "V e A: as palavras da pedra não são mais as talhadas (só o jogador troca); N: são as talhadas",
    "trocar porta": "V e A: alguma palavra dos registros não é mais a talhada; N: todas como talhadas",
    "trocar brasa": "N: o fogo do braseiro está nele (antes da resposta a lâmpada do nicho não se alcança: o fogo nunca saiu)",
    "pegar": "N: ninguém pegou o braseiro, a pedra nem a porta (nada ali se pega)",
    "casa": "nenhum registro fala da Casa: com a CASA fora da pedra, a pergunta não é mais a dela, e a Casa recusa antes de ler"
  },
  "nicho": {"vao": {"rect": [-11.75, -10.8, -10.4, -5.2]}, "p": [-11.75, 1.0, -8.0], "lampada": {"id": "L", "p": [-11.35, 1.7, -9.0], "fechada": true, "acesa": false}, "lei": ["julgar", "igual", "lancar", "conf"], "desenho": "um risco que sobe e um dado (LANÇAR = IR + DADO), embaixo da lei", "folha": "p36", "o_que_e": "o segredo: atrás da pedra, fechado por entulho até a Casa responder; no fundo do nicho, a lei perdida e o desenho, no escuro; a folha no chão"},
  "julgamento": "«Tentar abrir» a porta (olhando para ela, a da argola): com o braseiro apagado, recusa (a Casa não lê a pergunta no escuro); senão a Casa responde à pedra (só com VOCÊ ACENDER CASA) e lê os quatro registros pelo estado (dizer igual fazer); tudo certo: a porta sobe e fica, as palavras viram nunca e o entulho atrás da pedra cai; senão, ctx.recusa({ entrada: true })",
  "custo": {"toque": 3, "andar": 8, "tentar": 5, "recusa": 6, "volta": 10, "pensar": 15}
}
```

### 9.12 O segredo: a lei perdida e a folha p36
**A ideia.** Quando a Casa responde (a porta aceita), a pedra se assenta um palmo e o **entulho que fechava o vão atrás dela cai**: um corredor estreito
e escuro entre o estrado e a parede oeste, que acaba num **nicho**. No fundo dele, no escuro, uma **lâmpada fechada** apagada; a lei e o desenho estão
ali, mas no escuro não aparecem (a escrita só aparece à luz, cap. 1; a luz fria não acende nada, B12). A única luz quente da sala é o braseiro da
pedra: **a Troca leva o fogo** (casa de fogo com casa de fogo, a s8). Trocado o fogo do braseiro com a lâmpada do nicho, **a pergunta fica no escuro
e a lei aparece**: «**JULGAR IGUAL LANÇAR CONFIRMADO**», com o desenho de um risco que sobe e um dado, e a **folha p36** no chão do nicho («Numa
pedra escondida, um desenho: um risco que sobe e um dado. / Acho que é o dado indo embora.»; G4, já escrita).

**A solução, em passos (pronta para o `PUZZLES.md`):**
1. Depois do «sim», volte da porta e olhe atrás da pedra: o entulho caiu; entre o estrado e a parede, o vão escuro até o nicho.
2. Com a face **EM VEZ DE**: toque o **braseiro** da pedra e a **lâmpada** do fundo do nicho. O fogo passa para a lâmpada: a pedra apaga, e no nicho
   aparecem a lei perdida, o desenho e a folha.
3. (Para a pergunta voltar à luz, a mesma troca de novo. A porta, aberta, não fecha.)

**Por que é assim, e o que se mede.** É um segredo de **achado**, não de chute: não há tentativa julgada (nada a acertar ao acaso), só a vista nova
(o entulho que cai com a resposta) e a ideia de levar o fogo aonde o dado não chega (`REGRAS_FACES.md` §2.2, Fogo). O verificador confere que o vão
**só abre depois da resposta** (antes, o braseiro não tem par: o fogo nunca sai e os registros não mudam de sentido) e que **com o fogo no nicho a
porta recusa sempre** (a pergunta no escuro). **A régua:** segredo de achado · I 1 (o fogo vai aonde o dado não chega) · O 2 · M 2 (Troca + Fogo) ·
Inf 2 (só depois da resposta, atrás da pedra, no escuro) · F — (não há o que chutar) · **sem nota de puzzle** (como os achados de palavra).
**História:** força 0; a lei é a 2ª aparição de LANÇAR (G4), separada das gemas (o secreto pede as duas buscas); nenhuma frase empurra um final.
**[decisão de detalhe, do enigmista]** se o Pedro quiser este segredo também na régua de puzzle (1 em 1000), a variante pensada é a de pôr a folha
num nicho que só abre com os registros refeitos «na outra luz» (o braseiro apagado muda os fatos); ela pede uma regra a mais de tempo verbal
(«alguém acende» é o que arde agora?) e não foi escolhida por isso.

---

## 10. s10 · «Os Que Ficaram» · respiro 2, o centro do capítulo: a gema 3 e onde fica cada coisa · `tools/verify_c4_osqueficaram.mjs`

> **21/12, PROJETO (nada no jogo).** O respiro 2 (planta.md §4 e §7): **sem trava no caminho** (do balcão à saída da s11 nada se resolve). Desta
> ficha são só **o puzzle** (a gema 3, eco e giz) e **o lugar de cada coisa** (para o construtor e o cenógrafo); a cidade, a luz e os ecos são do
> `cenografo`, os textos do `narrador`, o sino do `sonoplasta`, as histórias do Contador do roteiro (C4.5). Prova: `node tools/verify_c4_osqueficaram.mjs`
> (OK). Nada muda na planta: a praça, a rua do canal e o cais são os volumes de `planta_cap4.py` (`CID_PRACA`, `CID_RUA`, `CID_CAIS`), o elevador o
> `ELEV`, a saída do capítulo 5 o `SAIDA_45`, a volta do altar o `VOLTA`.
>
> **21/12, NO JOGO (graybox, só com `?cap4=1`; DESIGN.md §254):** `rooms/c4osqueficaram.ts`, a regra da gema em `scene/cidadeNomes.js` (a mesma do
> verificador, que agora lê o bloco da sala e confere também a tampa). O bloco SALA é este, sem mudança. O que o construtor decidiu (detalhe): a
> escada das fachadas em duas faixas de 3 m com uma parede-espinha entre elas e quatro lances que voltam (o balcão +20 → +15,5 → +9,5 → +3,5 → o
> chão, o pé em (-2; -71,5)); as duas casas de pontos da tampa na parede norte do canto, junto do nicho (no ponto do projeto não cabem o nicho e as
> duas casas: o canto tem 2 m de fundo); a casa da resposta, 0,62 m ao lado da casa de escrever; o arco do rio alinhado ao arco da s5 (z -65,1 a
> -61,3, até +5,6; o rio chega a +2 e cai no canal); um vão no teto em cima do balcão (o arco da entrada sobe até 22,65); o muro do lema com a frase
> na ponta leste (de lá se lê da praça); a saída para a s11 aberta, dando numa luz.

### 10.1 A gema 3: «o nome que falta» (a ideia)
A cidade é dos Contáveis chamados que ficaram (D1). **O nome de um Contável é o padrão de pontos do corpo dele** (MUNDO §4), e **o da criança herda
os pedaços que os dois mais velhos têm** (MUNDO §12): a família se vê no corpo. Na praça, três casas abertas, cada uma com a **mesa da família**, a
**parede da família** (uma casa de pontos para escrever a giz e, ao lado, a casa onde os ecos respondem em pontos de luz, como em Arrepio, cap. 3)
e os nomes da família riscados no tampo da mesa, um ao lado do outro (amar é escrever o padrão do outro ao lado do seu).
- **A conversa pelo giz** (a do capítulo 3: o eco lê só os **pontos**): escrito **NOME** na parede da família, cada eco da casa, um por vez, ergue o
  braço e os pontos dele acendem (o nome), e ele o escreve em pontos de luz na casa ao lado («Respondeu com o braço.», o pensamento do roteiro).
  Escrito **o nome de quem está à mesa**, os outros olham para ele e um aponta. Qualquer outra coisa: abaixam a cabeça.
- **H1 e H2:** os dois mais velhos e uma criança (menor, de poucos pontos) à mesa; três nomes no tampo. Perguntando NOME, vê-se de quem é cada um, e
  que **o da criança é exatamente os pontos que os dois mais velhos têm em comum**.
- **H3:** os dois mais velhos e **uma cadeira vazia**. No tampo, os dois nomes deles e, no lugar do terceiro, a pedra raspada (o VOCÊ não leva
  nomes, B6); ao lado, o glifo **ELE** com a figura de uma mão que aponta para a cadeira vazia (o achado de ELE: roteiro C4.5, MUNDO §12).
- **O nome que falta:** escrito na parede de H3 o padrão da criança (**os pontos comuns aos dois**), um dos mais velhos se levanta, sai pela porta baixa
  dos fundos e vai até **o canto escondido** atrás da casa (o lugar de brincar da criança), e fica lá, de joelhos, olhando para uma tampa baixa na
  rocha. A tampa tem a argola e **duas casas de pontos lado a lado, na altura de uma criança**: escritos ali o nome de quem veio e o da criança, um
  ao lado do outro (amar é escrever o padrão do outro ao lado do seu), **«Tentar abrir»**: a tampa abre, e a gema 3 está lá dentro.

### 10.2 O lugar (praça, rua, cais) e onde fica cada coisa
Coordenadas da sala (a origem no meio da borda sul do conjunto: no mundo, **x = 32,5 + x** e **y = 50 + z**; o chão da praça e da rua a −92 é y 0).
- **A praça** (x −9,5 a 9,5; z −76 a −44; teto a +22). **A rua do canal** (x −2,5 a 7,5; z −44 a −10; teto +12). **O cais** (x −2,5 a 7,5; z −10 a 0;
  chão −6, a −98; teto +8).
- **A entrada:** o **balcão** da s9 no alto da parede norte da praça (x 1,5; +20, a −72). **A escada das fachadas** desce pelos terraços colados à
  parede norte (a faixa z −76 a −70, de x 3,5 para o oeste, em lances que voltam), e chega ao chão da praça em (−1; −69,5). Depois de descida,
  sobe-se por ela (o atalho da planta).
- **A mesa de lance:** (−6,5; −67,5), 2,4 × 1,6 m, 0,9 de altura, **embaixo do 3º furo** (o F, em (26; −17,5) do mundo): a mancha fria cai no tampo
  vazio. Dois ecos de pé em volta, olhando para cima (esperam o lance). **Não é puzzle** (o furo não ilumina puzzle nenhum).
- **O rio e o canal:** o **arco do rio** na parede oeste da praça (z −64; dele se vê o fundo do abismo da s5); o canal entra por ele, corre para o
  leste até x −0,5 e desce a rua colado à parede oeste dela até cair no cais (z −10). Pontes baixas atravessam.
- **O sino grande, mudo** (sem badalo na 1ª visita), numa armação de pedra em (5,5; −57). **A placa de pressão na parede leste** em (9,45; y 1,6;
  −55), redonda, grande (o alvo do dado de Peso arremessado; ligada ao sino: badala uma vez). **O Contador**, o desenho de giz, no muro claro da casa
  virada para a praça, na parede leste, em (9,45; y 1,5 a 3; −50,5): a 4,5 m da placa, para ele «entrar na parede» e subir nela (ROTEIRO, as
  histórias).
- **A saída para a s11:** a porta da parede leste da praça em z −62 (a −92), entre H3 e o sino. **Sem trava.**
- **O lema** `dizer igual fazer` com a figura (uma mão escreve, a outra faz): num **muro solto** no sudoeste da praça (de (−9,5; −47,5) a (−4; −47,5),
  3,2 m, virado para o norte). **O beco** atrás dele (z −47,2 a −44), que se entra pela ponta leste do muro e acaba num canto morto no oeste: a **folha
  p37** no chão, em (−9,0; −45,0). Da praça não se vê.
- **As três casas da conversa:** **H1** (x −9,5 a −5; z −61 a −55; a porta virada para o leste em z −58), **H2** (x −9,5 a −5; z −54 a −48,5; a porta
  em z −51), as duas no lado oeste, ao sul do canal; **H3** (x 4 a 9,5; z −74 a −67,5; a porta virada para o oeste em z −68,8, na ponta sul da parede, a única que dá na praça: o resto encosta no patamar leste da escada; 21/12), no canto nordeste, ao
  norte da saída. Cada uma: a mesa no meio, os ecos sentados, a parede da família ao lado da porta (por dentro) com as duas casas de pontos.
- **A folha p38:** **embaixo da mesa de H1** (a primeira casa da praça para quem desce a escada; «Acho que é o nome.» prepara a conversa), em (−7,5;
  −58).
- **O achado de ELE:** no tampo da mesa de H3, junto da cadeira vazia (§10.1).
- **O canto escondido (a gema 3):** a faixa entre os fundos de H3 e a parede norte (x 4 a 9,5; z −76 a −74), fechada para a praça pelo pé dos
  terraços: só se entra pela **porta baixa dos fundos de H3** (em (8,5; −74)). A tampa na rocha da ponta leste, em (9,45; y 0,6; −75).
- **O elevador para a Biblioteca:** na rua, no lado leste, no poço `ELEV` (x 2,25 a 5,75; z −16,25 a −12,75), a porta virada para o oeste (para a rua).
  De lá, o cânion inteiro até a praça e o fio de luz (o momento da planta).
- **A volta do altar** (a porta da s17): na parede oeste da rua, em z −33, com uma ponte sobre o canal.
- **O cais e o portão do capítulo 5:** o canal cai 6 m no cais (z −10); uma escada desce do lado leste da rua; o **portão** na parede sul do cais em x
  2,5 (a −98; para o sul, `SAIDA_45`), fechado, sem argola (até o capítulo 5 existir), com a água passando por baixo dele para o escuro.

### 10.3 A solução da gema, em passos (pronta para o `PUZZLES.md`)
1. Entre em H1. Escreva **NOME** a giz na parede da família: cada um ergue o braço e mostra o nome. A criança é ·●· / ·●· / ·●· (a coluna do meio), os mais velhos ●●· / ●●· / ·●· e ·●● / ·●● / ·●·: os
   pontos da criança são os que os dois têm.
2. Em H2, o mesmo: a criança ··● / ·●· / ●·●, os mais velhos ··● / ●●● / ●·● e ●·● / ·●· / ●●● (de novo, só os pontos comuns).
3. Em H3, a cadeira vazia, o nome raspado e ELE apontando para ela. Escreva NOME: os dois mais velhos são ●●● / ·●· / ●●· e ●·● / ●·● / ●●·. O nome que falta é o que os
   dois têm em comum: ●·● / ··· / ●●· (os pontos 0, 2, 6 e 7).
4. Escreva esse nome na parede de H3: um dos mais velhos se levanta e vai pela porta dos fundos até o canto escondido. Siga.
5. Na tampa baixa da rocha, escreva nas duas casas, lado a lado, o nome de quem veio (●●● / ·●· / ●●·) e o da criança (em qualquer ordem; o do
   outro mais velho também serve) e **tente abrir**: a gema 3.
(Os pontos se dão pela grade 3 × 3 da casa: 0 1 2 em cima, 3 4 5 no meio, 6 7 8 embaixo.)

### 10.4 Por que é dedução, e o erro
- **A regra é a única** (o verificador): das 52 regras simples de herança (as de conjunto e «um pedaço de cada um» por linha, coluna, diagonal,
  cantos), só «os pontos comuns» serve às duas famílias inteiras; H1 sozinha aceita 9, H2 sozinha 2: **as duas são necessárias**. Quem segue uma
  regra que só uma família mostra chega a outro padrão (10 diferentes), e o eco abaixa a cabeça.
- **O nome que falta** (●·● / ··· / ●●·) não é nome de ninguém à vista nem os pontos de palavra nenhuma (ninguém o escreve por acaso escrevendo uma
  palavra); NOME não é o nome de ninguém (perguntar nunca chama).
- **Só ele faz alguém se levantar:** das 1.533 coisas que se podem escrever nas três paredes (511 padrões × 3 casas), uma.
- **A tampa** pede os dois nomes lado a lado: o de um dos mais velhos de H3 e o da criança, em qualquer ordem (amar é escrever o padrão do outro
  ao lado do seu). **A recusa** (outra coisa na tampa, «Tentar abrir»): o escuro curto, só o giz da tampa sai; nada da cidade volta. A conversa não
  tem recusa: é de graça, o eco só abaixa a cabeça.
- **A hipótese que cai:** «o nome está escrito em algum lugar» (os nomes à vista não chamam ninguém); e o uso novo da conversa pelo giz: a pergunta
  não é «quem é você», é «quem falta», e a resposta é um caminho.

### 10.5 O custo de testar à força
- **p1 = 1 em 1.533** (um padrão ao acaso numa parede ao acaso); a tampa sozinha, sem ter seguido o mais velho, ~1 em 65 mil.
- **O testador que não lê** (os 8 nomes à vista nas três paredes; depois, na parede de H3, todos os padrões dos menores para os maiores): **187
  escritas, ~38 min, 5,4 vezes o pensar** (~7 min). A conversa é de graça (não há escuro): o custo é escrever e esperar o eco (~10 a 15 s cada).
- **Quem pensa pela metade:** escreve os nomes à vista (nada); acha a regra errada e testa as outras regras simples (minutos: o eco responde de
  graça; registrado como o elo mais fraco); escreve só o nome da criança na tampa (recusa).

### 10.6 Palavras
**Exige** NOME (para perguntar; ensinada no cap. 2) e os **pontos** (o jogador escreve padrões, não palavras: a conversa do cap. 3 já ensinou que o eco
lê só os pontos). Mostra **ELE** (o achado, canal forte: o glifo com a figura que aponta; léxico 3 → 4, lido antes do «EU LEMBRAR ELE» do cap. 5), o
lema DIZER IGUAL FAZER (eco; FAZER do cap. 2) e os números do Contador. **Nenhuma palavra nova exigida.** Para o
`tools/verify_c4_vocabulario.mjs`: `{ sala: 's10 Os Que Ficaram', mostra: [...m('figura', 'ele'), ...m('frase', 'dizer', 'igual', 'fazer'),
...m('figura', 'dizer', 'fazer'), ...m('rotulo', 'n5', 'n1', 'n0')], exige: ['nome'] }` (a gema).

### 10.7 O orçamento (planta §7), sala a sala do que cai aqui
- **Respiro 2, sem trava:** do balcão à porta da s11, nada se resolve (o verificador confere o caminho livre).
- **Furo 3** (F) sobre a mesa de lance. **Gema 3** (esta ficha). **Achado de ELE** (H3). **O lema** (eco). **Folhas p37** (o beco) e **p38** (H1).
- **O Contador** (no muro leste), **o sino mudo e a placa de pressão** (§10.2), **o elevador** e **o portão do cap. 5** (lugares; a cabine e a viagem
  são do motor).
- **Ecos: 35** (o Contador conta 35 e, tocando o peito, 36). **Perto, 12** (os que conversam e os da praça): H1 3, H2 3, H3 2, dois na mesa de lance,
  um no canal, um no sino. **Longe, 23** (janelas dos terraços e das fachadas da rua, o cais). **Some no meio do gesto** (o chamado) só entre os 23 de
  longe e os 4 da praça; **nunca os oito das três casas** (a gema depende deles).
- **4 pensamentos** do roteiro (C4.5), nenhum no passo-chave da gema (o «Respondeu com o braço.» vem no 1º NOME, que não é passo-chave).

### 10.8 Para os outros
- **O motor:** a conversa pelo giz do cap. 3 (`gizPontos.js`, `lerPontos`; o eco que vem, lê e responde em pontos de luz, `c3arrepio.ts`) feita
  **por casa**: uma parede da família por casa, os ecos da casa leem nela. A resposta a NOME (cada um ergue o braço e escreve o próprio nome, um
  depois do outro) e ao nome de alguém da casa (olham, um aponta) é nova, mas é o mesmo laço do Arrepio (vem, lê, responde). O eco que se levanta e
  anda até o canto é um `ecoWalker` com um caminho fixo. A tampa: casa de pontos + argola, julgada em «Tentar abrir» (recusa: só o giz da tampa sai, o
  escuro curto; nada da cidade volta). O nome e as famílias num módulo, `src/scene/cidadeNomes.js` (o verificador o lê).
- **Desempenho (proposta; a arte é do cenógrafo):** os 12 de perto como os ecos de hoje (250 pontos, `limbs` nos braços), só animados com o
  jogador a menos de ~14 m; **os 23 de longe** num único `Points` (40 a 60 pontos cada, uma pose parada ou de duas chaves, o balanço no shader, sem
  laço por eco no CPU) e as janelas acesas como quads emissivos; o sumiço é o fade de um ponto do buffer. A praça acorda inteira só quando o jogador
  está nela ou no balcão (`Room.views` da laje da s6 e do balcão da s9); a rua e o cais dormem até ele chegar perto (§227). Medir com `?vitrine=cidade`
  antes da sala.
- **Cenógrafo:** a cidade (C4.5): casas com abertura no teto, paredes claras de escrever, a mesa da família no meio de cada casa; os nomes nos tampos
  **grandes e legíveis** (pontos de 6 cm, a grade visível); as crianças menores que os mais velhos; a cadeira vazia de H3 e o nome raspado; o canto
  escondido que da praça **não se vê** (o pé dos terraços o tapa); a tampa baixa. A mesa de lance vazia na luz do furo. **Gema não é cristal** (B12).
- **Narrador:** a legenda e o subtítulo (abstratos), os 4 pensamentos (C4.5), as legendas das histórias do Contador; p37 e p38 estão escritas.
- **Sonoplasta:** o sino (a badalada única da placa; as muitas do Contador), o murmúrio dos ecos, a água do canal e a queda no cais.

### 10.9 A ficha da régua (a gema 3)
- **Tipo:** segredo de gema (a 3ª do capítulo; num respiro).
- **A ideia (I = 2):** o nome é o corpo, e a criança herda o que os dois têm; quem foi chamado perdeu o nome (o VOCÊ não leva nomes) e o nome volta
  pela família; o uso novo da conversa pelo giz: perguntar quem falta.
- **Obviedade (O = 2):** (a) papel: não (os nomes só aparecem perguntando); (b) peças como parecem: em parte; (c) regra escrita: não; (d) «qual
  combinação?»: não.
- **Interação (M = 1)** (a conversa e a tampa) · **Informação (Inf = 2)** (os nomes só perguntando; o lugar só quando o mais velho vai).
- **A sorte (L1):** p1 = 1 em 1.533; T ideal ~38 min (5,4 ×); o elo mais fraco, minutos (a regra errada, testada de graça).
- **L2:** o eco só faz o gesto (o braço, aponta, abaixa, vai); a tampa, sim ou não. **L3:** a tampa recusa e apaga o giz dela.
- **T pensar:** ~7 min · **nota 10** (I 2 · O 2 · M 1 · Inf 2 · F 3) → **faixa 3**.

### 10.10 O bloco SALA
<!-- SALA:c4osqueficaram -->
```json
{
  "sala": "Os Que Ficaram",
  "planta": {"nivel": -92, "teto": -70, "nota": "o chão da praça e da rua (-92) é y 0; o cais fica 6 m abaixo"},
  "caixa": {"X0": -9.5, "X1": 9.5, "Z0": -76, "Z1": 0},
  "mundo": {"origem": [32.5, 50.0], "nota": "x do mundo = 32,5 + x; y do mundo = 50 + z (planta_cap4.py: a sala 10 em x 23 a 42, y -26 a 50; a praça CID_PRACA, a rua CID_RUA, o cais CID_CAIS)", "entrada": {"parede": "N", "x": 1.5, "y": 20.0, "de": "o balcão da s9 (a -72), 20 m acima da praça"}, "saida": {"parede": "E", "z": -62.0, "para": "a s11 (a -92): sem trava"}},
  "partes": {
    "praca": {"rect": [-9.5, -76.0, 9.5, -44.0], "chao": 0.0, "teto": 22.0},
    "rua": {"rect": [-2.5, -44.0, 7.5, -10.0], "chao": 0.0, "teto": 12.0},
    "cais": {"rect": [-2.5, -10.0, 7.5, 0.0], "chao": -6.0, "teto": 8.0}
  },
  "escada": {"faixa": [-9.5, -76.0, 3.5, -70.0], "topo": [1.5, -76.0], "pe": [-1.0, -69.5], "o_que_e": "a escada das fachadas: terraços colados à parede norte, em lances que voltam, do balcão (+20) ao chão da praça; o atalho de volta à 1ª metade"},
  "furo": {"p": [-6.5, -67.5], "o_que_e": "o 3º furo da face 6 (F, em (26; -17,5) do mundo): a mancha fria cai no tampo da mesa de lance"},
  "mesa_lance": {"p": [-6.5, -67.5], "tamanho": [2.4, 1.6], "altura": 0.9, "o_que_e": "a mesa de lance vazia, embaixo do furo: não é puzzle; dois ecos de pé em volta olham para cima"},
  "canal": [[-9.5, -64.0], [-0.5, -64.0], [-0.5, -10.0]],
  "arco_rio": {"z": -64.0, "o_que_e": "o arco do rio na parede oeste da praça: o canal entra por ele (dele se vê o fundo do abismo da s5)"},
  "sino": {"p": [5.5, -57.0], "mudo": true, "o_que_e": "o sino grande numa armação de pedra, sem badalo na 1ª visita"},
  "placa_parede": {"p": [9.45, 1.6, -55.0], "o_que_e": "a placa de pressão na parede leste, redonda e grande, ligada ao sino (o dado de Peso arremessado: uma badalada)"},
  "contador": {"p": [9.45, 2.2, -50.5], "o_que_e": "o Contador, desenho de giz no muro claro da casa virada para a praça; a 4,5 m da placa (ele anda pela parede até ela)"},
  "lema": {"muro": [[-9.5, -47.5], [-4.0, -47.5]], "altura": 3.2, "frase": ["dizer", "igual", "fazer"], "beco": [-9.5, -47.2, -4.0, -44.0], "p37": [-9.0, -45.0], "o_que_e": "o muro solto do lema, virado para o norte; o beco atrás dele se entra pela ponta leste e acaba num canto morto: a p37"},
  "casas": {
    "H1": {"rect": [-9.5, -61.0, -5.0, -55.0], "porta": [-5.0, -58.0], "mesa": [-7.5, -58.0], "parede": [-5.15, 1.5, -56.3], "ecos": ["P1", "Q1", "C1"], "p38": [-7.5, -58.0]},
    "H2": {"rect": [-9.5, -54.0, -5.0, -48.5], "porta": [-5.0, -51.0], "mesa": [-7.5, -51.2], "parede": [-5.15, 1.5, -49.4], "ecos": ["P2", "Q2", "C2"]},
    "H3": {"rect": [4.0, -74.0, 9.5, -67.5], "porta": [4.0, -71.5], "mesa": [7.0, -70.8], "parede": [4.15, 1.5, -69.0], "ecos": ["P3", "Q3"], "vazia": "C3", "fundos": [8.5, -74.0], "ele": true}
  },
  "nomes": {"P1": [0, 1, 3, 4, 7], "Q1": [1, 2, 4, 5, 7], "C1": [1, 4, 7], "P2": [2, 3, 4, 5, 6, 8], "Q2": [0, 2, 4, 6, 7, 8], "C2": [2, 4, 6, 8], "P3": [0, 1, 2, 4, 6, 7], "Q3": [0, 2, 3, 5, 6, 7], "C3": [0, 2, 6, 7]},
  "familias": {
    "H1": {"velhos": ["P1", "Q1"], "crianca": "C1"},
    "H2": {"velhos": ["P2", "Q2"], "crianca": "C2"},
    "H3": {"velhos": ["P3", "Q3"], "crianca": "C3", "falta": true}
  },
  "conversa": {
    "pergunta": "nome",
    "o_que_e": "a conversa pelo giz do cap. 3, por casa: escrita uma coisa na casa de pontos da parede da família (e o giz parado ~1,4 s), os ecos da casa leem só os PONTOS. NOME: cada um, um por vez, ergue o braço (os pontos acendem) e escreve o próprio nome em pontos de luz na casa ao lado. O nome de quem está à mesa: os outros olham para ele, um aponta. O nome de quem falta à mesa: o mais velho de quem_vai se levanta e anda até o canto escondido, e fica lá de joelhos olhando a tampa. Outra coisa: abaixam a cabeça"
  },
  "esconderijo": {"rect": [4.0, -76.0, 9.5, -74.0], "coberto": true, "entrada": "a porta baixa dos fundos de H3", "quem_vai": "P3", "tampa": {"p": [9.45, 0.6, -75.0], "argola": true, "casas": 2, "o_que_e": "a tampa baixa na rocha, com duas casas de pontos lado a lado na altura de uma criança: abre («Tentar abrir») com o nome de um dos mais velhos de H3 ao lado do nome da criança, em qualquer ordem (amar é escrever o padrão do outro ao lado do seu); errado: o escuro curto e só o giz da tampa sai"}, "gema": "cidade"},
  "elevador": {"rect": [2.25, -16.25, 5.75, -12.75], "porta": "W", "o_que_e": "o poço ELEV da planta: a cabine para a Biblioteca (o 2º cruzamento da divisa)"},
  "volta_altar": {"p": [-2.5, -33.0], "o_que_e": "a porta da s17 na parede oeste da rua, com uma ponte sobre o canal"},
  "portao_cap5": {"p": [2.5, 0.0], "argola": false, "o_que_e": "o portão do capítulo 5 na parede sul do cais (SAIDA_45), fechado; a água passa por baixo para o escuro"},
  "ecos": {"total": 35, "perto": 12, "casas": 8, "praca": 4, "longe": 23, "somem": "só os de longe e os 4 da praça, nunca os 8 das três casas"},
  "custo": {"ponto": 1.5, "parar": 1.4, "eco": 4, "apagar": 2, "tentar": 5, "recusa": 6, "pensar_gema": 7}
}
```


---

## 11. s11 · «Portas Iguais» · a conversa pelo giz + a Troca: o giz fica, a pedra vai · `tools/verify_c4_portasiguais.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4portasiguais.ts`, a regra em `scene/portasLeitura.js` (a mesma do verificador), a
> casa de pontos em `rooms/c4casaPontos.ts`. Jogada no navegador: a pergunta a giz, a troca com o dado (posicionado e arremessado), a recusa e a
> solução. Nada muda na planta. O tipo não repete as s1 a s10: na s6 a frase muda de dono e os ecos fazem; na gema 3 da s10 o nome se deduz da
> família; aqui **a mesma placa tem duas escritas, a pedra e o giz, e só uma delas anda**.

### 11.1 A ideia
Na borda da cidade, uma rua curta com **quatro casas iguais** e, no fim, a porta que julga, com a lei na verga: «**PORTA IGUAL NOME CONFIRMADO**».
Ao lado de cada porta há uma **placa**, uma casa de pontos com uma palavra **talhada** (FOGO, LIVRO, PEDRA, CHÃO). Na rua, o **marco**: a casa de
escrever, onde está talhada PORTA, e a lisa ao lado, onde os ecos respondem. Os quatro moradores estão ali: três na rua, diante das portas fechadas, e
**um em casa**, sentado no batente, com a porta aberta e a luz acesa.

Os ecos leem só os **pontos** (caps. 3 e 4). Numa placa, isso são os pontos da pedra **e** os do giz, juntos. A sala pede quatro coisas que nada diz:
1. **A pedra também é escrita.** O marco diz PORTA sem giz nenhum, e os quatro já apontam, cada um a sua porta. Quem escreve NOME por cima vê os
   ecos abaixarem a cabeça: eles leram PORTA e NOME misturados. Cai «o giz é a escrita, a pedra é o fundo».
2. **O giz só acrescenta.** Para perguntar o NOME é preciso, no marco, uma pedra cujos pontos caibam em NOME. Só **PEDRA** cabe, e falta um ponto.
3. **PEDRA é a da única porta pronta.** A de quem está em casa já diz o nome dele: PEDRA mais três pontos de giz velho. Para perguntar, desmancha-se a
   que estava certa. A Troca leva a pedra; **o giz fica**.
4. **A pedra da pergunta também é pedra de porta.** PORTA não fica no marco: é a que cabe no nome de um deles. Quem sobra é LIVRO, que não cabe em
   nome nenhum.

### 11.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 53 + x e y = -4 + z). Entra-se pela parede **oeste** (z -8, da praça da s10), num
**patamar** 1 m acima da rua; sai-se pela **norte** (x 0, para a s12). A rua vai de x -3,4 a 3,4; as casas ficam dos dois lados, com a porta, a janela, a
placa a 1,5 m do chão e, por dentro, a mesa e o banco vazios.

| placa | onde | talhada no começo | quem mora | o nome |
|---|---|---|---|---|
| **marco** | na rua (1,35; -10,6), virado para o sul | PORTA | (não é porta: a Casa não o lê) | |
| **P1** | noroeste | FOGO | D (na rua, ao sul) | ··● / ●●· / ●·● |
| **P2** | nordeste | LIVRO | A (na rua, a oeste) | ●●· / ●·● / ●·● |
| **P3** | sudeste, a porta aberta | PEDRA e giz velho em 1, 6 e 8 | B (em casa, no batente) | ·●· / ●·● / ●●● |
| **P4** | sudoeste | CHÃO | C (na rua, a leste) | ●●● / ··· / ●·● |

As cinco palavras são casas de palavra da mesma família (as coisas) e trocam entre si. As da verga têm CONFIRMADO: quicam. O giz não é casa. Nenhum dos
três que estão na rua fica diante da própria porta.

**O que os ecos fazem** (o giz parado ~1,4 s, no marco): **PORTA**, cada um aponta a porta dele; **NOME**, um por vez ergue o braço e escreve o nome
em pontos de luz na casa lisa, e o laço recomeça; **o nome de um deles**, os outros o apontam; **outra coisa**, abaixam a cabeça. Eles não olham as
placas das portas.

### 11.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Ao chegar, os quatro apontam (o marco diz PORTA): o do lado oeste da rua aponta a porta do **nordeste** (P2); o do lado leste, a do **sudoeste** (P4);
   o do sul, a do **noroeste** (P1); o que está sentado, a própria (P3, a aberta).
2. Com a face **EM VEZ DE**, troque **PORTA** (no marco) e **PEDRA** (na placa da porta aberta). No marco, a giz, faça o **ponto do meio**: PEDRA e
   esse ponto dão **NOME**. Cada um escreve o nome (a tabela).
3. Veja em que nome cada pedra cabe: CHÃO é a única que cabe no de P1; FOGO, no de P4 (CHÃO já foi usado); PORTA, no de P2; PEDRA volta à P3. Troque as
   placas **P1 e P4**; depois **P3 e P2**; depois **o marco e P3**. LIVRO sobra no marco.
4. A giz, o que falta em cada placa (0 1 2 em cima, 3 4 5 no meio, 6 7 8 embaixo): em **P1**, 2, 3 e 4; em **P2**, 0; em **P4**, 0 e 2; em **P3**, nada.
5. **Tente abrir** a porta do fim da rua: as três portas descem, os três vão para casa, as luzes acendem, e a do fim sobe.
(4 trocas, 8 toques, e 7 pontos de giz; a ordem das três últimas trocas é livre.)

### 11.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova): das 120 arrumações das cinco palavras, só **uma** deixa em cada porta pontos que cabem no nome do dono; e,
  nela, um ponto de giz a mais ou a menos em qualquer placa é recusado.
- **Só PEDRA pergunta o NOME**; PORTA, FOGO ou CHÃO refazem a pergunta PORTA (com giz): ninguém perde a informação.
- **As armadilhas:** NOME escrito por cima de PORTA (os ecos abaixam a cabeça); «cada um mora na porta mais perto» (errado para os três da rua);
  «CHÃO já serve em P4» (serve, mas é a única de P1); «PORTA é do marco» (nenhuma resposta); «a porta pronta não se mexe» (sem ela não se pergunta).
- **A recusa:** «Tentar abrir» a porta do fim (olhando para ela, a da argola). Nada se mexe; o escuro; as cinco palavras voltam, o giz do jogador sai
  das placas, o jogador volta ao patamar (`ctx.recusa({ entrada: true })`). O giz velho do morador fica: não é do jogador.
- **Nenhum oráculo:** nenhuma porta abre nem acende quando a placa fica certa; os ecos só olham o marco.
- **Ninguém fica preso:** do começo se chega às 120 arrumações, e o giz se apaga.

### 11.5 O custo de testar à força (o verificador mede; T pensar estimado ~18 min)
- **p1 = 1 em 246.546.432** (as arrumações com todo giz possível); a montagem inteira ~70 s.
- **Quem não pergunta** e chuta nomes de 4 a 6 pontos: mais de 1 milhão de vezes o pensar.
- **O elo mais fraco:** quem leu os quatro nomes e não reparou quem apontava o quê: 6 maneiras, ~4 min (e basta refazer PORTA no marco para ver).

### 11.6 Palavras
**Exige** PORTA, IGUAL, NOME e CONFIRMADO (caps. 1 e 2). As palavras das placas (PEDRA, FOGO, LIVRO, CHÃO) só se leem pelos pontos: o que dizem não
importa. **Nenhuma palavra nova.** A frase da verga é proposta; o `narrador` revisa (tem de dizer que a porta é igual ao nome, sem dizer de quem). NOME
está na verga: quem não falou com os ecos da s10 copia dali.

### 11.7 O que se vê de onde
- **Do patamar:** a rua de través, os ecos apontando, a única casa acesa à direita (com o dono no batente), o marco à esquerda.
- **Da rua:** as placas dos dois lados; do sul, a porta do fim ao lado do marco, com a lei acesa por uma lanterna.
- **Diante do marco:** a casa de escrever no meio da tela e a de resposta à esquerda (à direita, o dado da mão a tapava).

### 11.8 O orçamento (planta §7)
Ecos como peça (a conversa pelo giz): cumprido. Sem gema, furo, folha nem Escrivão (força 0). **O gancho do sino:** aceita a porta, a sala marca
`ctx.milestone('portas')` (`story/progress.ts`), que se salva; a s10 lê com `ctx.flag('portas')` para tocar o sino e começar a história 1 do Contador na
volta à praça. A cena não está feita.

### 11.9 A ficha da régua
- **Tipo:** sala de puzzle (a conversa pelo giz + a Troca).
- **A ideia (I = 3):** cai «o giz é a escrita, a pedra é o fundo»; cai «o que está pronto não se mexe»; o uso novo: a Troca move uma das duas escritas.
- **Obviedade (O = 2):** (a) papel: não (os nomes não estão em parede nenhuma); (b) toda peça como parece: não (a pedra da pergunta é pedra de porta, a
  pronta se desmancha); (c) regra escrita: diz o quê, não como; (d) «qual combinação?»: em parte.
- **Interação (M = 3)** (a pedra do marco decide o que o giz pode perguntar, e é a mesma pedra das portas) · **Informação (Inf = 2)** (duas respostas no
  mesmo lugar, uma de cada vez).
- **A sorte (L1):** p1 = 1 em 246.546.432; F = 3. **L2:** só «sim» ou «não». **L3:** «Tentar abrir»; voltam as palavras e sai o giz.
- **T pensar:** ~18 min · **nota 13** (I 3 · O 2 · M 3 · Inf 2 · F 3); entra como **faixa 3**, como a s4.

### 11.10 Para os outros
- **Cenógrafo:** as quatro portas e a do fim têm de se ler como iguais (hoje as das casas são retas e a do fim é o arco de sempre); a placa tem de
  parecer da porta; o giz velho em P3 tem de se ler como giz, e não como pedra (é a demonstração); a casa acesa é a única luz quente da rua até o «sim»;
  os braços dos ecos se leem de longe; as casas por dentro, vazias de verdade.
- **Narrador:** a verga; o nome na tela (provisório: «Condomínio»), a legenda (provisória: «Uma janela acesa, só.») e os autos a giz.
- **Sonoplasta:** os três indo para casa e as portas descendo; a escrita dos ecos usa o som da s10.

### 11.11 O bloco SALA
<!-- SALA:c4portasiguais -->
```json
{
  "sala": "Portas Iguais",
  "planta": {"nivel": -93, "largura": 14, "comprimento": 18, "teto": 7},
  "caixa": {"X0": -7, "X1": 7, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [53.0, -4.0], "nota": "x do mundo = 53 + x; y do mundo = -4 + z (planta_cap4.py: a sala 11 em x 46 a 60, y -22 a -4)", "entrada": {"parede": "W", "z": -8.0, "de": "a praça da s10 (o corredor de 4 m na y -12 do mundo); entra-se a -92, 1 m acima do chão: o patamar"}, "saida": {"parede": "N", "x": 0.0, "para": "a s12 (x 53 do mundo): a porta do fim da rua, a que julga"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [-7.0, -9.4, -5.4, -6.6], "y": 1.0, "nota": "os degraus descem para o leste, até a rua"},
  "rua": {"x0": -3.4, "x1": 3.4, "nota": "as casas dos dois lados; as fachadas em x -3,4 e 3,4"},
  "casas": [
    {"porta": "P1", "rect": [-7.0, -18.0, -3.4, -10.4], "lado": "W"},
    {"porta": "P2", "rect": [3.4, -18.0, 7.0, -10.4], "lado": "E"},
    {"porta": "P3", "rect": [3.4, -8.6, 7.0, 0.0], "lado": "E"},
    {"porta": "P4", "rect": [-7.0, -5.2, -3.4, 0.0], "lado": "W"}
  ],
  "portas": [
    {"id": "P1", "z": -13.6, "placa": [-3.4, 1.5, -12.3], "janela": -16.0, "aberta": false, "giz_velho": []},
    {"id": "P2", "z": -13.6, "placa": [3.4, 1.5, -12.3], "janela": -16.0, "aberta": false, "giz_velho": []},
    {"id": "P3", "z": -5.0, "placa": [3.4, 1.5, -3.7], "janela": -7.3, "aberta": true, "giz_velho": [1, 6, 8]},
    {"id": "P4", "z": -2.9, "placa": [-3.4, 1.5, -4.2], "janela": -1.2, "aberta": false, "giz_velho": []}
  ],
  "marco": {"p": [1.35, -10.6], "largura": 1.7, "altura": 2.15, "face": "S", "escreve": [0.36, 1.55], "resposta": [-0.36, 1.55], "o_que_e": "a estela na rua, virada para o sul (um passo a leste do eixo: a porta do fim da rua se vê ao lado dela): à direita, a casa de escrever (com a palavra talhada); à esquerda, a lisa em que os ecos respondem em pontos de luz (à direita, o dado da mão a tapava)"},
  "moradores": {
    "A": {"nome": [0, 1, 3, 5, 6, 8], "porta": "P2", "p": [-1.9, -7.4], "o_que_e": "de pé na rua, do lado oeste; a porta dele é a do nordeste"},
    "B": {"nome": [1, 3, 5, 6, 7, 8], "porta": "P3", "p": [2.95, -6.05], "senta": 0.44, "o_que_e": "em casa: sentado no banco do batente, a porta aberta e a luz acesa; a placa dele já diz o nome dele (PEDRA e três pontos de giz velho)"},
    "C": {"nome": [0, 1, 2, 6, 8], "porta": "P4", "p": [2.75, -8.1], "o_que_e": "de pé na rua, do lado leste; a porta dele é a do sudoeste"},
    "D": {"nome": [2, 3, 4, 6, 8], "porta": "P1", "p": [0.2, -5.4], "o_que_e": "de pé no meio da rua, ao sul; a porta dele é a do noroeste"}
  },
  "perguntas": {"nome": "nome", "porta": "porta"},
  "verga": {"frase": ["porta", "igual", "nome", "conf"], "y": 3.35, "o_que_e": "a lei em cima da porta do fim da rua (CONFIRMADO: quica): diz o que a Casa quer, não como"},
  "inicio": {"marco": "porta", "P1": "fogo", "P2": "livro", "P3": "pedra", "P4": "chao"},
  "julgamento": "«Tentar abrir» a porta do fim da rua (olhando para ela, a da argola): em cada uma das quatro portas lê-se (os pontos da palavra talhada e os do giz, juntos), exatamente, o nome de quem mora nela; o marco não é lido. Aceita: as três portas fechadas descem, os três que estavam na rua entram em casa, as luzes acendem, a porta do fim sobe e fica; senão, ctx.recusa({ entrada: true })",
  "custo": {"toque": 3, "ponto": 1.5, "andar": 5, "eco": 11, "tentar": 5, "recusa": 6, "volta": 6, "pensar": 18}
}
```

---

## 12. s12 · «Sem Nome» · só língua: o que se diz, não como se diz · `tools/verify_c4_semnome.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4semnome.ts`, a regra em `scene/semnomeLeitura.js` (a mesma do verificador). Jogada
> no navegador pela lousa-painel, com o mouse: o erro típico, a recusa e a solução. Nada muda na planta. **O dado não é peça** (nenhuma casa da Troca,
> nenhum eco), sem furo, sem cristal e sem água acesa. O tipo não repete a s3 (trocar palavras de uma ordem), a s7 (a leitura dos dois lados) nem a s9
> (os fatos): aqui **nenhuma palavra muda; muda-se de lugar a frase inteira, pelo que ela quer dizer**.

### 12.1 A ideia
O Arquivo na rocha. As paredes de **nichos** sobem 18 m no escuro, cheias de tábuas iguais: «VOCÊ CONDENADO CONFIRMADO». Ninguém tem nome; todas dizem
VOCÊ. Na parede norte, a **estante** de noventa nichos (cinco colunas de dezoito) guarda outra coisa: o que cada um **fez**. No pé dela, **seis tábuas
fora do lugar**. A porta (a argola) não tem frase nenhuma. A sala pede quatro coisas que nada diz:
1. **Juntas estão as que dizem o mesmo.** «VOCÊ PEGAR TRÊS PEDRA ANTES LIVRO» e «VOCÊ PEGAR LIVRO DEPOIS TRÊS PEDRA» estão na mesma coluna; «ALGUÉM VER VOCÊ
   PEGAR LIVRO» e «VOCÊ PEGAR LIVRO E ALGUÉM VER», noutra. Cai «juntas estão as parecidas». A regra se aprende das que já estão guardadas.
2. **As mais parecidas dizem coisas diferentes.** «UM PEDRA E DOIS PEDRA» são três pedras; «PEDRA UM E PEDRA DOIS» são duas, pelo nome. As mesmas
   palavras, outra ordem.
3. **Uma das guardadas está no lugar errado.** Na 4ª coluna há uma tábua que diz o mesmo que as da 2ª. Cai «o que está guardado está certo». Qual das
   duas colunas é a dela só se sabe pelas fileiras do alto, que se leem da **passarela**: sobem-se as paredes que o jogador admirou da entrada.
4. **O que ninguém mais disse pede uma coluna só sua.** Duas das soltas dizem a mesma coisa, e nenhuma coluna a diz: elas abrem a coluna toda vazia.

É o tema do capítulo («de quem é a sentença»), sem uma palavra sobre ele: alguém estava arquivado pelo que não fez.

### 12.2 O lugar
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 53 + x e y = -28 + z). Entra-se pelo **sul** (x 0, da s11), num **patamar** 1 m acima
do chão; a **saída** é a porta da parede **oeste** (z -13, no chão, para a s13).
- **A estante** (parede norte, x -2,5 a 2,5): cinco colunas, **c1 a c5** da esquerda para a direita. Embaixo, três fileiras ao alcance (1,35, 2,25 e
  3,15 m); as duas seguintes (4,8 e 5,65 m) só se leem da passarela; as treze de cima ficam no escuro (vereditos).
- **O pé da estante:** a soleira com as seis soltas encostadas. **A passarela** (3,9 m, com o parapeito cheio) corre na frente da estante; a escada sobe
  pela parede leste, de z -9,2 a -15,4.
- **O lugar da cena do Escrivão:** a parede leste, de z -8,6 a -0,9 (§12.8).

| coluna | no alto (da passarela) | embaixo, no começo |
|---|---|---|
| **c1** | ALGUÉM VER VOCÊ PEGAR LIVRO | T1 «ALGUÉM VER VOCÊ PEGAR LIVRO» · T2 «VOCÊ PEGAR LIVRO E ALGUÉM VER» |
| **c2** | VOCÊ PEGAR LIVRO DEPOIS TRÊS PEDRA | T3 «VOCÊ PEGAR TRÊS PEDRA ANTES LIVRO» · T4 «VOCÊ PEGAR LIVRO DEPOIS TRÊS PEDRA» |
| **c3** | (vazia) | (vazia) |
| **c4** | VOCÊ PEGAR LIVRO DEPOIS PEDRA UM E PEDRA DOIS · VOCÊ PEGAR PEDRA DOIS E PEDRA UM ANTES LIVRO | **T5** «VOCÊ PEGAR LIVRO DEPOIS UM PEDRA E DOIS PEDRA» (a errada) |
| **c5** | VOCÊ VER ALGUÉM PEGAR LIVRO · ALGUÉM PEGAR LIVRO E VOCÊ VER ALGUÉM | (vazia) |

**As soltas:** T6 «VOCÊ PEGAR LIVRO ANTES TRÊS PEDRA» · T7 «VOCÊ PEGAR LIVRO ANTES DOIS PEDRA E UM PEDRA» · T8 «VOCÊ PEGAR LIVRO DEPOIS PEDRA DOIS E PEDRA
UM» · T9 «VOCÊ PEGAR PEDRA UM E PEDRA DOIS ANTES LIVRO» · T10 «VOCÊ PEGAR LIVRO E ALGUÉM VER VOCÊ» · T11 «ALGUÉM PEGAR LIVRO E VOCÊ VER».

**O gesto:** a lousa-painel da estante («Tocar as tábuas»). Tocar uma tábua a levanta (ela vem para o lado direito da estante,
uma vez e meia maior, ou mais: é assim que se lê no celular); tocar um nicho vazio a guarda; tocar
outra tábua troca as duas; tocar o nicho de onde ela saiu a devolve. Todas as onze de baixo se movem, as guardadas também.

### 12.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Leia as guardadas: em c1 as duas dizem que alguém viu você pegar o livro; em c2, que você pegou três pedras e depois o livro. Cada coluna guarda o que
   **diz o mesmo**. A de c4, UM e DOIS pedras, são três pedras e depois o livro: o mesmo que c2.
2. Suba à passarela (a escada da parede leste) e leia as fileiras de cima: c4 é a das pedras **UM** e **DOIS**, pelo nome; c5, a de quem viu **alguém**
   pegar o livro; c3 está vazia até o alto. Então a errada é a de c4, e ela é de c2.
3. Na estante: **T5** (de c4) para **c2**; **T10** para **c1**; **T8** e **T9** (as pedras UM e DOIS) para **c4**; **T11** (alguém pegou, você viu) para **c5**.
4. Sobram T6 e T7, que dizem a mesma coisa: o livro primeiro, as três pedras depois. Nenhuma coluna diz isso: vão para a coluna vazia, **c3**.
5. **Tente abrir** a porta da parede oeste. (Sete tábuas mudam de lugar; a altura dentro da coluna não importa.)

### 12.4 Por que é dedução, e o erro (a recusa)
- **Resposta única** (o verificador prova, pela regra e por força bruta em 104.784 arrumações): uma.
- **A regra não está escrita, mas se aprende:** 6 pares guardados juntos dizem o mesmo com outras palavras, em 4 coisas diferentes. As outras maneiras de
  arrumar (pela 1ª palavra, pela última, pelo tamanho, pelas mesmas palavras, por ANTES/DEPOIS/E, pela quantidade de pedras escritas) são desmentidas
  pelas próprias tábuas guardadas.
- **Ler a língua errado não fecha:** ANTES igual a DEPOIS, o nome lido como quantidade, a quantidade lida como nome, ou tanto faz quem vê e quem faz:
  nenhuma arrumação serve.
- **As armadilhas:** mexer só nas soltas (nenhuma resposta); juntar T5 com T8 e T9 (as mesmas palavras); pôr T6 e T7 em c2 (as mesmas palavras, a ordem ao
  contrário); deixar as duas que sobram no pé da estante.
- **A recusa:** «Tentar abrir» a porta (a da argola). O escuro, as onze tábuas de volta às vagas do começo (`ctx.recusa()`); nada diz qual coluna errou.

### 12.5 O custo de testar à força (o verificador mede; T pensar estimado ~15 min)
- **p1 = 1 em 14.091.000** (as onze tábuas nas cinco colunas); a montagem ~51 s.
- **O testador que não lê** tenta primeiro só as soltas (4.490 arrumações, todas recusadas) e depois uma guardada a mais: ~850 h, **3.402 vezes o pensar**.
- **O elo mais fraco:** quem entendeu tudo e não subiu à passarela: 6 maneiras, ~3 min.

### 12.6 Palavras
**Exige** VOCÊ, ALGUÉM, VER, PEGAR, LIVRO, PEDRA, UM, DOIS, TRÊS, ANTES, DEPOIS e E (caps. 1 a 3; `verify_c4_vocabulario.mjs` confere). **CONDENADO** é
**avistado** nos vereditos das outras paredes, nunca exigido (o achado é do cap. 6). As frases são propostas; o `narrador` revisa, mas não pode mudar o que
cada uma diz nem a ordem do número (antes conta, depois é nome). **Por que LIVRO e não CHAVE:** no primeiro projeto a coisa era CHAVE; saiu porque só foi
lida uma vez antes e, sobretudo, porque «ALGUÉM VER VOCÊ PEGAR CHAVE», na sala em que o Escrivão aparece com a chave no cinto, seria uma pista nova perto
dele (E2: o teto do capítulo já é da cena).

### 12.7 O que se vê de onde
- **Do patamar** (o momento 5 da planta): a estante inteira subindo no escuro, a passarela, a porta à esquerda, a escada à direita.
- **Do chão:** as tábuas de baixo e as soltas. As do alto não: o parapeito as tapa de perto, e de longe a escrita tem menos de 7 linhas da tela.
- **Da passarela:** as duas fileiras do alto, a um metro.

### 12.8 O orçamento (planta §7) e o lugar da cena do Escrivão
Sem furo, eco, gema nem folha. CONDENADO avistado: feito. **Reservado para a cena C4.6** (força 3; não está montada), no bloco `SALA.cena`, longe da
estante (12 m) e da porta:
- **onde ele apaga as marcas:** (8,05; -6,7), virado para a parede leste. As marcas das quatro tábuas da fileira de baixo são malhas soltas
  (`CENA_MARCAS`, exportada por `rooms/c4semnome.ts`): dá para apagá-las uma a uma;
- **onde ele senta:** o degrau ao pé dos nichos, (8,33; -4,6), a 0,42 m, virado para o oeste, com a tocha do lado sul (a chave no cinto pega a luz dela: o
  roteiro fala na luz verde dos cristais, e esta sala não tem cristal);
- **o dado no degrau:** (8,33; 0,42; -3,7); **a câmera:** (6,1; 1,62; -4,35), olhando para (8,4; 1,05; -4,55); para a 6 m, «Ouvir» a 2 m;
- **as saídas:** se o jogador entrega, pela porta oeste, que a deixa passar e fecha atrás (o roteiro diz «pelo caminho principal, à frente», e a porta
  ainda está por resolver: a confirmar na cena); se não, pela **fresta** escura entre os nichos da parede leste (x 9 a 10,2; z -8,6 a -7,6), já aberta.
- As tábuas com **DE NOVO** e as poucas com **PERGUNTA** no lugar da marca estão nas fileiras altas, como pede o roteiro; nada delas entra no puzzle.

### 12.9 A ficha da régua
- **Tipo:** sala de puzzle (só língua, sem o dado).
- **A ideia (I = 3):** cai «juntas estão as parecidas»; cai «o que está guardado está certo»; o uso novo: a língua como sentido, e não como instrução.
- **Obviedade (O = 2):** (a) papel: em parte (as tábuas, sim; a regra, não); (b) toda peça como parece: não; (c) regra escrita: não; (d) «qual
  combinação?»: em parte.
- **Interação (M = 1)** · **Informação (Inf = 2)** (as do alto só da passarela; a regra só nos exemplos).
- **A sorte (L1):** p1 = 1 em 14.091.000; F = 3. **L2:** só «sim» ou «não». **L3:** «Tentar abrir»; voltam as onze tábuas.
- **T pensar:** ~15 min · **nota 11** (I 3 · O 2 · M 1 · Inf 2 · F 3) → **faixa 3**.

### 12.10 Para os outros
- **Cenógrafo:** o tamanho do escuro (as paredes subindo até onde a luz não chega); as tábuas iguais por fora; as do alto não podem ficar legíveis do chão
  (o parapeito é parte do puzzle); o canto da cena; nada de cristal, água acesa, furo ou eco; **nenhum risco de cinco nem contagem a giz** (P1).
- **Narrador:** as tábuas; o nome na tela (provisório: «Pé-Direito Alto»), a legenda (provisória: «As paredes não acabam.») e os autos.
- **Sonoplasta:** a tábua que sai do nicho e a que entra (hoje, um som emprestado); a sala é a maior do capítulo.
- **A cena:** §12.8. O «dado calado até a sala seguinte» e o pensamento «Apaga só a marca.» são dela.

### 12.11 O bloco SALA
<!-- SALA:c4semnome -->
```json
{
  "sala": "Sem Nome",
  "planta": {"nivel": -94, "largura": 18, "comprimento": 18, "teto": 18},
  "caixa": {"X0": -9, "X1": 9, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [53.0, -28.0], "nota": "x do mundo = 53 + x; y do mundo = -28 + z (planta_cap4.py: a sala 12 em x 44 a 62, y -46 a -28)", "entrada": {"parede": "S", "x": 0.0, "de": "a s11 (o corredor de 6 m na x 53 do mundo); entra-se a -93, 1 m acima do chão: o patamar"}, "saida": {"parede": "W", "z": -13.0, "para": "a s13 (a -94): a porta que julga"}},
  "patamar": {"rect": [-2.0, -2.0, 2.0, 0.0], "y": 1.0, "nota": "os degraus descem para o norte"},
  "estante": {
    "parede": "N", "x0": -2.5, "passo": 1.0, "linhas": 18, "baixo": [3.15, 2.25, 1.35], "alto": [5.65, 4.8],
    "nota": "cinco colunas de dezoito nichos (noventa). `baixo`: as três fileiras ao alcance da mão (o jogador guarda e tira); `alto`: as duas que só se leem da passarela (não se tocam); as treze de cima ficam no escuro",
    "colunas": [
      {"id": "c1", "alto": [["alguem", "ver", "voce", "pegar", "livro"]]},
      {"id": "c2", "alto": [["voce", "pegar", "livro", "depois", "n3", "pedra"]]},
      {"id": "c3", "alto": []},
      {"id": "c4", "alto": [["voce", "pegar", "livro", "depois", "pedra", "n1", "e", "pedra", "n2"], ["voce", "pegar", "pedra", "n2", "e", "pedra", "n1", "antes", "livro"]]},
      {"id": "c5", "alto": [["voce", "ver", "alguem", "pegar", "livro"], ["alguem", "pegar", "livro", "e", "voce", "ver", "alguem"]]}
    ]
  },
  "tabuas": {
    "T1": ["alguem", "ver", "voce", "pegar", "livro"],
    "T2": ["voce", "pegar", "livro", "e", "alguem", "ver"],
    "T3": ["voce", "pegar", "n3", "pedra", "antes", "livro"],
    "T4": ["voce", "pegar", "livro", "depois", "n3", "pedra"],
    "T5": ["voce", "pegar", "livro", "depois", "n1", "pedra", "e", "n2", "pedra"],
    "T6": ["voce", "pegar", "livro", "antes", "n3", "pedra"],
    "T7": ["voce", "pegar", "livro", "antes", "n2", "pedra", "e", "n1", "pedra"],
    "T8": ["voce", "pegar", "livro", "depois", "pedra", "n2", "e", "pedra", "n1"],
    "T9": ["voce", "pegar", "pedra", "n1", "e", "pedra", "n2", "antes", "livro"],
    "T10": ["voce", "pegar", "livro", "e", "alguem", "ver", "voce"],
    "T11": ["alguem", "pegar", "livro", "e", "voce", "ver"]
  },
  "inicio": {"T1": "c1:0", "T2": "c1:1", "T3": "c2:0", "T4": "c2:1", "T5": "c4:0", "T6": "b2", "T7": "b5", "T8": "b1", "T9": "b4", "T10": "b6", "T11": "b3"},
  "pe": {"vagas": ["b1", "b2", "b3", "b4", "b5", "b6"], "x0": -2.375, "passo": 0.95, "y": 0.48, "z": -17.46, "o_que_e": "o pé da estante: a soleira de pedra em que as tábuas fora do lugar ficam encostadas"},
  "passarela": {"y": 3.9, "parapeito": 1.3, "rect": [-3.6, -18.0, 7.6, -16.4], "escada": {"rect": [7.6, -15.4, 9.0, -9.2], "degraus": 16, "nota": "sobe para o norte, colada à parede leste"}, "patamar": [7.6, -18.0, 9.0, -15.4], "o_que_e": "a passarela do arquivista: dela se leem as duas fileiras do alto; do chão, o parapeito e a distância as escondem"},
  "vereditos": {"frase": ["voce", "condenado", "conf"], "outras": [["voce", "condenado", "denovo"], ["voce", "condenado", "perg"]], "o_que_e": "as tábuas de todas as outras paredes (e as treze fileiras do alto da estante): CONDENADO só avistado; nada delas entra no puzzle"},
  "porta": {"z": -13.0, "julgamento": "«Tentar abrir» (olhando para ela, a da argola): nenhuma tábua fora da estante; em cada coluna, todas as tábuas (as do alto também) dizem o mesmo; nenhuma coisa em duas colunas. Senão, ctx.recusa(): as tábuas voltam ao lugar do começo"},
  "cena": {
    "o_que_e": "o lugar RESERVADO da cena do Escrivão (docs/ROTEIRO_CENAS_4-7.md C4.6; força 3), fora do puzzle: a parede leste, perto da entrada. Quem a monta é a cena, depois",
    "gatilho": {"rect": [-2.0, -4.5, 9.0, 0.0], "nota": "do patamar já se vê ele de lado, a ~8 m"},
    "apaga": {"p": [8.05, -6.7], "olha": "E", "nota": "de lado para a entrada, passando a manga nas marcas da fileira de baixo (as quatro tábuas de `marcas`), do norte para o sul"},
    "senta": {"p": [8.33, -4.6], "y": 0.42, "olha": "W", "nota": "no degrau de pedra ao pé dos nichos, de frente para o jogador; a chave no cinto do lado da tocha (o sul)"},
    "marcas": [[-6.4, 1.35], [-5.4, 1.35], [-4.4, 1.35], [-3.4, 1.35]],
    "perto": 2.0, "para_a": 6.0,
    "dado": {"p": [8.33, 0.42, -3.7], "nota": "onde ela põe o dado (no degrau, entre os dois)"},
    "camera": {"p": [6.1, 1.62, -4.35], "olha": [8.4, 1.05, -4.55]},
    "sai_entregou": {"caminho": [[7.0, -5.2], [2.5, -9.5], [-6.0, -12.8], [-8.6, -13.0]], "nota": "pelo caminho principal, à frente: a porta oeste a deixa passar e fecha atrás dela (a sala continua por resolver)"},
    "sai_ficou": {"caminho": [[8.0, -7.4], [8.9, -8.1], [9.9, -8.1]], "nota": "entre os nichos: a fresta escura da parede leste (x 9 a 10,2; z -8,6 a -7,6)"}
  },
  "custo": {"mover": 4, "ler": 6, "andar": 12, "tentar": 5, "recusa": 6, "pensar": 15}
}
```

---

## 13. s13 · «Debaixo do Templo» · máquina: a viga num pé só (Troca + Peso + Eco) · `tools/verify_c4_debaixodotemplo.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4debaixodotemplo.ts`, a regra em `scene/viga.js` (a mesma do verificador). Jogada no
> navegador: uma queda com a recusa, a solução com o dado de verdade e a passagem a pé. Nada muda na planta. Não repete a s4 (duas balanças
> travadas, julgadas por uma porta) nem a s7 (as estelas): aqui não há prato nem porta que se peça; **a viga é a balança, e o pé dela é o peso**.

### 13.1 A ideia
As fundações do templo. Uma viga de pedra de 17 m descansa em dois tambores de coluna: um no **meio**, um na **ponta oeste**, e este está plantado
dentro da única passagem do muro. Em cima da viga há seis colares redondos, dois ocupados por tambores finos; embaixo, quatro ganchos, num deles um
**fardo** (três tambores grossos amarrados). Para passar, o tambor da passagem tem de sair, e a viga tem de ficar de pé sem ele. A sala pede, sem dizer:
1. **O pilar é peso, e o peso é pilar.** São as mesmas pedras, com o mesmo colar. Cai «os apoios são o cenário, os tambores de cima são as peças».
2. **O que conta é peso vezes distância.** Pôr o mesmo peso dos dois lados não tem como fechar com o que há na sala. A lei está parada num canto do
   banco: a romana do pedreiro, uma pedrinha grossa a um corte e uma fina a dois, no meio.
3. **O fardo passa para o outro lado.** No oeste, tudo o que há na sala no leste não o segura. No leste, quem falta é o oeste, e aí serve o eco.
4. **O pilar que tranca é o último peso da conta.** Ele não vai para lugar nenhum vazio: vai para cima da viga, e fecha a conta no mesmo instante em
   que deixa de segurá-la. Por isso, também, é a grossa que tem de ficar no meio.
5. **O dado que troca não pode pesar.** A última troca pede a mão livre; o peso dele tem de ficar no eco.

### 13.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 25,95 + x e y = -35 + z). Entra-se pela parede **leste** (z -6), 2 m acima do chão,
no **banco das fundações**, em L: para o sul e depois para o oeste, ao lado da viga, com a mureta baixa. Os degraus (nordeste) descem ao chão. A viga
corre em z -4,8, de x -7 a 10,1, a 2 m do chão, com um corte fundo na face a cada casa (1,45 m), contado do meio (x 2,3).

| casa | colar | onde | no começo |
|---|---|---|---|
| F1 | redondo | a ponta oeste, no meio da passagem do muro | tambor **grosso** (2) |
| F0 | redondo | o meio da viga | tambor fino (1) |
| A5, A2, A1 | redondo | em cima, a 5, 2 e 1 casas para o oeste | vazias |
| B1 | redondo | em cima, a 1 casa para o leste | vazia |
| B4, B5 | redondo | em cima, a 4 e 5 casas para o leste | um tambor fino em cada |
| G5, G4 | argola | embaixo, a 5 e 4 casas para o oeste | o **fardo** (6) em G5 |
| H2, H3 | argola | embaixo, a 2 e 3 casas para o leste | vazias |

O dado de Peso e o eco dele pesam 2 cada, nos colares de cima vazios (fora dos colares, o dado escorrega da viga). Tudo se alcança do banco.

**A regra** (a do mundo, sem exceção): sem o apoio do meio, a viga cai; com os dois apoios, fica enquanto não pender para o leste; só com o do meio,
fica se os dois lados puxam igual.

### 13.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Com **EM VEZ DE**, troque o tambor da **passagem** e o do **meio**: a grossa vai para o meio, a fina para a passagem.
2. Os dois finos do leste vão para o oeste: um a **2 casas** do meio, o outro a **1 casa**.
3. O dado de **Peso** no colar mais a oeste (**5 casas**). Vire o dado para **DE NOVO** e recolha: o eco fica pesando ali.
4. O **fardo** passa do gancho mais a oeste para o gancho a **2 casas** do lado **leste**.
5. Por último, a fina da **passagem** vai para o colar a **1 casa** do lado **leste**. A viga fica de pé (2×5 + 1×2 + 1×1 = 1×1 + 6×2 = 13), dois ferros
   saem do muro e a prendem, e a passagem está livre.
(5 trocas, 10 toques, e o dado posto uma vez. A ordem dos passos 1 a 3 é quase livre; o 4 só depois de o oeste estar carregado; o 5 é sempre o último.)

### 13.4 Por que é dedução, e o erro (a queda)
- **Resposta única** (o verificador prova): das 1.280 maneiras de deixar a ponta sem apoio, uma fica de pé. No jogo inteiro, 3.017 estados e um fim.
- **As armadilhas:** o mesmo peso dos dois lados (não existe com o que há na sala); pôr peso no leste contra o fardo (não chega); deixar a fina no meio
  (nenhuma resposta); o dado no lugar do eco (falta a mão para a última troca); passar o fardo antes de carregar o oeste (cai).
- **A recusa é a queda:** a viga geme e treme no lugar (não pende: não se vê para que lado), o escuro, tudo volta, o jogador no banco da entrada
  (`ctx.recusa({ entrada: true })`). Vale para cada troca e para cada vez que o dado ou o eco entra ou sai da viga.
- **Nenhum oráculo:** com a conta certa a viga ainda pende para o oeste, em cima da ponta, como no começo; nada diz que está pronta.
- **Ninguém fica preso:** de todo estado de pé se chega ao fim.
- **Se o jogador sai e o eco se desfaz** com a viga dependendo dele, a sala volta ao começo, sem escuro.

### 13.5 O custo de testar à força (o verificador mede; T pensar estimado ~22 min)
- **p1 = 1 em 1.280**; montar uma por uma, ~13 h (35 vezes o pensar). Mexer ao acaso: ~4.000 h.
- **O elo mais fraco:** quem já entendeu que a grossa vai para o meio e o fardo para o leste, e não faz a conta: 160 maneiras, ~1,6 h (4 vezes).

### 13.6 Palavras
**Nenhuma.** Sala sem texto.

### 13.7 O que se vê de onde
- **Da entrada:** a viga de ponta, com os dois tambores finos na frente e, no fim dela, a passagem acesa pela lanterna.
- **Do banco:** a viga de lado, com a régua cortada na face, os colares, o fardo e os dois apoios.
- **Da passagem, já livre:** o vestíbulo, a mancha do furo e a porta da s14, aberta.

### 13.8 O orçamento (planta §7 e §8)
**O 4º furo da face 6 (B)**, em (15,5; -38,5) no mundo, (-10,45; -3,5) na sala: o verificador confere contra `planta_cap4.py`. Fica no vestíbulo, atrás do
muro, a 4,3 m da casa mais perto e a 1,6 m das paredes: não ilumina o puzzle. Raio 0,42 m (o da s10 tem 0,45). Sem gema, folha nem Escrivão (força 0).

### 13.9 A ficha da régua
- **Tipo:** máquina (Troca + Peso + Eco).
- **A ideia (I = 3):** apoio e peso são a mesma coisa; o que tranca é o último peso; o fardo muda de lado.
- **Obviedade (O = 3):** nenhuma frase, nenhum prato, nenhuma porta que se peça; só um pilar no caminho.
- **Interação (M = 3)** (tirar um apoio muda a conta; o dado que troca não pesa; o eco pesa por ele) · **Informação (Inf = 1)** (tudo à vista; a lei, na
  romana do banco).
- **A sorte (L1):** p1 = 1 em 1.280; F = 3. **L2:** a viga só fica ou cai. **L3:** a queda; volta tudo.
- **T pensar:** ~22 min · **nota 13** (a s12 tem 11); entra como **faixa 3**, como a s4 e a s11.

### 13.10 Para os outros
- **Cenógrafo:** a viga tem de se ler inteira e solta (é a única pedra clara da sala); os **cortes da régua** contam-se de longe; o tambor grosso e o fino têm
  a mesma altura e grossuras que não se confundem; o fardo tem de se contar (três grossos, os mesmos do pilar); a romana fica parada e se lê do banco. A
  queda não pode pender. Nenhuma luz do furo na viga. Falta a terra no pé das paredes (`tools/bake_pe.mjs --metade 1`) e a entrada em `velas.ts`.
- **Narrador:** o nome na tela (provisório: «Subsolo 2»), a legenda (provisória: «As paredes aqui são mais grossas.») e os autos. Nada de peso, de pilar
  nem de viga.
- **Sonoplasta:** a queda usa `bridgeBreak` e os ferros `latchShut`, emprestados; pedem o gemido de uma viga de 17 m e o tranco dela presa.

### 13.11 O bloco SALA
<!-- SALA:c4debaixodotemplo -->
```json
{
  "sala": "Debaixo do Templo",
  "planta": {"nivel": -96, "largura": 24.1, "comprimento": 11, "teto": 8},
  "caixa": {"X0": -12.05, "X1": 12.05, "Z0": -11, "Z1": 0},
  "mundo": {"origem": [25.95, -35.0], "nota": "x do mundo = 25,95 + x; y do mundo = -35 + z (planta_cap4.py: a sala 13 em x 13,9 a 38, y -46 a -35)", "entrada": {"parede": "E", "z": -6.0, "de": "a s12 (a porta oeste do Arquivo); entra-se a -94, 2 m acima do chão: o banco das fundações"}, "saida": {"parede": "W", "z": -7.0, "para": "a s14 (o vestíbulo do oeste, no chão, -96); sem folha que julgue: o que tranca é a passagem do muro"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "furo": {"mundo": [15.5, -38.5], "p": [-10.45, -3.5], "r": 0.42, "mancha": 1.5, "letra": "B"},
  "banco": {"y": 2.0, "leste": [10.6, -7.3, 12.05, 0.0], "sul": [-6.0, -2.8, 12.05, 0.0], "escada": {"x0": 10.6, "x1": 12.05, "z0": -10.2, "z1": -7.3, "n": 10}, "nota": "o banco das fundações, em L, 2 m acima do chão: da entrada, para o sul e para o oeste, ao lado da viga; os degraus descem para o norte, até o chão"},
  "muro": {"x0": -6.8, "x1": -6.0, "vao": [-5.5, -4.1], "h": 3.1, "o_que_e": "o muro que separa o vestíbulo do oeste; a única passagem é o vão em que a ponta da viga pousa, e o apoio da ponta está no meio dele"},
  "viga": {"z": -4.8, "x0": -7.0, "x1": 10.1, "y0": 2.0, "y1": 2.5, "larg": 1.2, "meio": 2.3, "casa": 1.45, "nota": "a régua: um corte na face da viga a cada casa (1,45 m), contado do meio"},
  "tambores": {"alto": 2.0, "G": 0.42, "P": 0.29, "nota": "a grossa pesa como duas finas; as duas têm a mesma altura (a altura do vão embaixo da viga)"},
  "pesos": {"G": 2, "P": 1, "dado": 2, "FD": 6},
  "casas": [
    {"id": "F1", "colar": "redondo", "apoio": "ponta", "p": [-6.4, 0.0], "o_que_e": "o apoio da ponta oeste, no meio da passagem do muro"},
    {"id": "F0", "colar": "redondo", "apoio": "meio", "p": [2.3, 0.0], "o_que_e": "o apoio do meio"},
    {"id": "A5", "colar": "redondo", "d": -5, "p": [-4.95, 2.5], "o_que_e": "em cima da viga"},
    {"id": "A2", "colar": "redondo", "d": -2, "p": [-0.6, 2.5], "o_que_e": "em cima da viga"},
    {"id": "A1", "colar": "redondo", "d": -1, "p": [0.85, 2.5], "o_que_e": "em cima da viga"},
    {"id": "B1", "colar": "redondo", "d": 1, "p": [3.75, 2.5], "o_que_e": "em cima da viga"},
    {"id": "B4", "colar": "redondo", "d": 4, "p": [8.1, 2.5], "o_que_e": "em cima da viga"},
    {"id": "B5", "colar": "redondo", "d": 5, "p": [9.55, 2.5], "o_que_e": "em cima da viga"},
    {"id": "G5", "colar": "argola", "d": -5, "p": [-4.95, 2.0], "o_que_e": "um gancho embaixo da viga"},
    {"id": "G4", "colar": "argola", "d": -4, "p": [-3.5, 2.0], "o_que_e": "um gancho embaixo da viga"},
    {"id": "H2", "colar": "argola", "d": 2, "p": [5.2, 2.0], "o_que_e": "um gancho embaixo da viga"},
    {"id": "H3", "colar": "argola", "d": 3, "p": [6.65, 2.0], "o_que_e": "um gancho embaixo da viga"}
  ],
  "inicio": {"F1": "G1", "F0": "P1", "B4": "P2", "B5": "P3", "G5": "FD"},
  "fardo": {"n": 3, "o_que_e": "três das grossas, deitadas e amarradas num fardo, com uma argola: pesa 6"},
  "romana": {"p": [9.2, 2.0, -0.55], "o_que_e": "a romana do pedreiro, no banco, encostada à parede: uma vara com cortes iguais num cutelo, uma pedrinha grossa a 1 corte de um lado e uma fina a 2 do outro, parada no meio (a mesma lei, em miniatura; nada se mexe)"},
  "julgamento": "a cada troca, a cada vez que o dado de Peso ou o eco dele entra ou sai de cima da viga: a viga fica ou cai. Caiu: um gemido, a viga treme (nunca pende para um lado: não se vê qual), ctx.recusa({ entrada: true }). A ponta sem apoio e a viga de pé: dois ferros saem do muro e prendem a viga para sempre; a passagem está livre",
  "custo": {"toque": 4, "dado": 5, "eco": 4, "andar": 3, "queda": 9, "pensar": 22}
}
```

---

## 14. s14 · «Verde» · o respiro 3, e a gema 1: a constelação C10 (a que vaga escreve) · `tools/verify_c4_verde.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4verde.ts`, a regra em `scene/ceuEmbaixo.js` (a mesma do verificador). Jogada no
> navegador: a troca com o dado, a recusa do nicho e a solução. Nada muda na planta.

### 14.1 A ideia
O respiro não tem trava: entra-se num patamar, desce-se, sai-se. **O segredo é a constelação C10, o céu embaixo.** Os que ficaram, sem céu, fizeram um com o
cristal (HISTORIA.md B12). No chão do fundo da gruta há uma **moldura aberta** (a dos conceitos) e **nove colares** em grade. Nos quatro cantos, cristais
miúdos chumbados na borda do colar: **as fixas**. O cristal maior da sala, **a que vaga**, está num colar igual, fora da moldura.
1. **A que vaga não tem lugar: tem caminho.** Quem procura o colar certo para ela não acha nenhum. Mas, da segunda troca em diante, fica no chão o
   **risco** de onde ela veio até onde foi. Ela escreve andando.
2. **As fixas são os pontos; os riscos são as linhas; a moldura diz que tipo de palavra é.** Quatro pontos nos cantos, na moldura dos conceitos: só **TEMPO**.
3. **Ela não atravessa sem riscar:** a palavra tem de sair num caminho só, e o de TEMPO acaba onde começou.

### 14.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 6,9 + x e y = -31 + z). Entra-se pela parede **leste** (z -11), num patamar 1 m acima; os
degraus descem para o sul; sai-se pela mesma parede (z -2), no chão, com a porta sempre aberta.
- **O céu:** a grade tem o centro em (-1,55; -13,05) e passo de 1,15 m; o alto do glifo é o norte e a moldura abre para o sul, para quem chega. As casas são
  E0 a E8 (0 1 2 no norte). As fixas estão em 0, 2, 6 e 8.
- **A que vaga** começa no colar de fora (0,85; -7,6). Só ela cabe nos colares (colar «cristal»): cada troca é com um colar vazio.
- **O nicho** da gema, lavrado, na parede **sul**, a 13 m do céu, com a argola: ele julga.
- **Fora da moldura, o céu se apaga** (levar o cristal de volta ao colar de fora limpa os riscos).

### 14.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Com **EM VEZ DE**, troque o cristal grande com o colar do canto **noroeste** da moldura (qualquer canto serve para começar).
2. Dali, com ele: canto **nordeste**; canto **sudoeste**; canto **sudeste**; e de volta ao **noroeste**. Os riscos fazem uma ampulheta: TEMPO.
3. **Tente abrir** o nicho da parede sul: a gema.
(5 trocas, 10 toques. Errou um risco: leve o cristal para fora da moldura e recomece.)

### 14.4 Por que é dedução, e o erro
- **Palavra única** (o verificador prova): nove palavras têm quatro pontos nos cantos; quatro delas saem num caminho só (DE NOVO, MESA, SALA, TEMPO); na
  moldura dos conceitos, só TEMPO.
- **As armadilhas:** o lugar certo do cristal; a volta em roda (SALA); parar no quarto canto (o Z de DE NOVO); o ✕ da face; TEMPO deitado.
- **A recusa:** «Tentar abrir» o nicho com outra coisa escrita: o escuro, o cristal volta ao colar de fora e o céu se apaga. O jogador fica onde está.
- **Ninguém fica preso.** Os riscos não dizem se estão certos.

### 14.5 O custo de testar à força (T pensar estimado ~9 min)
- **p1 = 1 em 4.608** (caminhos de cinco trocas ao acaso), ~96 h. Quem já anda só entre as quatro fixas e chuta: 1 em 41, ~51 min (6 vezes o pensar).
- **O elo mais fraco:** quem entendeu tudo e não olhou a moldura: 4 palavras, ~3 min.

### 14.6 Palavras
O respiro não exige nenhuma. A C10 pede **TEMPO** (cap. 1, duas vezes por efeito). Nenhuma palavra talhada na sala.

### 14.7 O que se vê de onde
- **Do patamar:** o céu inteiro, à direita e embaixo, e a gruta à esquerda, com o feixe do furo.
- **Do pé dos degraus:** a que vaga, bem perto do caminho; atrás dela, a moldura, em pé para quem olha para o norte.
- **Do caminho para a saída:** a parede lavrada do sul, com o nicho e a argola.

### 14.8 O orçamento (planta §7 e §8)
- **O 5º furo (A)**, em (5; -38,5) no mundo, (-1,9; -7,5) na sala, raio 0,38 m, conferido contra `planta_cap4.py`; a mancha fica a 2,1 m do colar mais perto.
- **A gema 1**, `c10` (`story/gems.ts`). **A constelação do capítulo.** **O respiro 3.**
- **A folha p40**, no caminho, em (1,2; -5,6): aparece sozinha quando o narrador a puser em `story/herpages.ts`.
- **Escrivão:** nada (força 0). **O cristal não acende nada** (B12): só risca. A gema fica num nicho lavrado, sem cristal perto.
- **Nenhum pensamento nesta sala** ligando cristal a estrela, a céu ou ao chão: seria dica.

### 14.9 A ficha da régua
**Tipo:** segredo de respiro (constelação; Troca + língua) · **I 2** (não é onde ela fica, é por onde ela passa) · **O 2** · **M 1** · **Inf 1** · **F 3** (1 em
4.608) · **nota 9** · T pensar ~9 min.

### 14.10 Para os outros
- **Cenógrafo:** a gruta é sua (hoje são paredes retas com cachos); a que vaga é o maior cristal da sala e o único num colar fora da moldura; as fixas são
  miúdas e estão chumbadas; a moldura tem de ficar aberta para o sul e os colares, rasos e limpos (nenhum entulho, nenhum cristal solto dentro do
  céu). A gema não divide a parede com cristal nenhum. A mancha do furo está saindo quente no chão, e devia ser fria.
- **Narrador:** a p40; o nome na tela (provisório: «Jardim de Inverno»), a legenda (provisória: «Faz menos frio aqui.») e os autos.
- **Sonoplasta:** o risco que corre no chão ainda não tem som; o céu que se apaga usa `burnout`, emprestado.

### 14.11 O bloco SALA
<!-- SALA:c4verde -->
```json
{
  "sala": "Verde",
  "planta": {"nivel": -97, "largura": 7, "comprimento": 15, "teto": 8},
  "caixa": {"X0": -3.5, "X1": 3.5, "Z0": -15, "Z1": 0},
  "mundo": {"origem": [6.9, -31.0], "nota": "x do mundo = 6,9 + x; y do mundo = -31 + z (planta_cap4.py: a sala 14 em x 3,4 a 10,4, y -46 a -31)", "entrada": {"parede": "E", "z": -11.0, "de": "a s13 (o vestíbulo do oeste); entra-se a -96, 1 m acima do chão: o patamar"}, "saida": {"parede": "E", "z": -2.0, "para": "a s15, no chão (-97); respiro: a porta fica aberta"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "furo": {"mundo": [5.0, -38.5], "p": [-1.9, -7.5], "r": 0.38, "mancha": 1.3, "letra": "A"},
  "patamar": {"rect": [1.9, -12.1, 3.5, -9.9], "y": 1.0, "nota": "os degraus descem para o sul (z -9,9 a -8,1), rente à parede leste; o peitoril do oeste olha para o céu do chão"},
  "folha": {"id": "p40", "p": [1.2, -5.6], "o_que_e": "a folha p40, no caminho (o texto é do narrador)"},
  "ceu": {
    "centro": [-1.55, -13.05],
    "passo": 1.15,
    "nota": "nove colares no chão, em grade 3×3, o alto do glifo para o norte: 0 1 2 no norte, 6 7 8 no sul; em volta, talhada no chão, a moldura dos conceitos, aberta para o sul (para quem chega)",
    "casas": ["E0", "E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"],
    "moldura": "N",
    "fixas": [0, 2, 6, 8],
    "vaga": "o cristal grande, o maior da sala, num colar igual aos outros mas fora da moldura",
    "fora": {"id": "FORA", "p": [0.85, -7.6]},
    "palavra": "tempo"
  },
  "nicho": {"p": [-1.8, 1.25, 0.0], "gema": "c10", "o_que_e": "o nicho lavrado da parede sul, com a argola: longe dos cristais e do céu (11 m)"},
  "julgamento": "«Tentar abrir» o nicho (a argola): os riscos do céu são, exatamente, as linhas da palavra que cabe na moldura e nas quatro estrelas fixas; aceita: o nicho abre; senão, ctx.recusa() (o cristal volta ao colar de fora, o céu se apaga)",
  "custo": {"toque": 4, "andar": 3, "tentar": 14, "recusa": 6, "pensar": 9}
}
```

---

## 15. s15 · «Embaixo do Rio» · os ecos como peça: a fila que passa a frase adiante (Troca) · `tools/verify_c4_embaixodorio.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4embaixodorio.ts`, a regra em `scene/filaEcos.js` (a mesma do verificador). Jogada no
> navegador: a troca com o dado, a recusa e a solução. Não repete a s6 (lá a frase muda de dono e os ecos fazem coisas) nem a s11 (a conversa pelo giz):
> aqui **a frase atravessa os ecos, e cada um a estraga do seu jeito**.

### 15.1 A ideia
Uma galeria baixa por baixo do rio. Sete ecos sentados em bancos, um atrás do outro. Na ponta norte, uma pedra: «**ALGUÉM DIZER EU VER VOCÊ CONFIRMADO**». Cada
eco repete na laje dele, em pontos de luz, o que ouviu do de antes, com **uma mania**: em vez de uma palavra, diz outra. É um boato andando. Na verga da
porta: «**ANTES IGUAL DEPOIS CONFIRMADO**»: a frase tem de sair como entrou. A Troca leva o banco com quem está sentado nele. O que a sala pede, sem dizer:
1. **A frase não é de ninguém: é da fila.** Mudar um muda o que todos os de depois dizem.
2. **Duas palavras que viram a mesma nunca mais se separam.** Das 5.040 ordens, só em 20 isso não acontece.
3. **Para trocar duas palavras de lugar é preciso uma terceira.** ELE não está na pedra: alguém o traz, alguém o leva.
4. **Quem não ouve a palavra dele repete a frase inteira.** Dois ecos trazem ELE e um só o leva: o lugar de um deles é onde ele não tem o que mudar.

### 15.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 17,7 + x e y = -10 + z). Entra-se pelo **norte** (x -0,2), num patamar 1 m acima, com degraus
para o sul; sai-se pelo **sul** (x -0,2). A fila fica na parede **leste**, do norte (a pedra) para o sul (a porta): L1 a L7, um banco a cada 1,75 m.
Para quem a lê, a frase e a fila correm para o mesmo lado.

| eco | em vez de | diz | no começo |
|---|---|---|---|
| A | EU | ELE | L6 |
| B | ALGUÉM | EU | L1 |
| C | VOCÊ | ALGUÉM | L7 |
| D | VOCÊ | ELE | L5 |
| E | ALGUÉM | VOCÊ | L3 |
| F | EU | ALGUÉM | L4 |
| G | ELE | EU | L2 |

As letras são só deste documento: no banco de cada um há um **nome em pontos**, diferente em todos, para se saber quem é quem depois de uma troca. Os sete
bancos (colar quadrado) trocam entre si; não há banco vazio. As frases talhadas têm CONFIRMADO: quicam. As lajes não são casas.

### 15.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. Compare cada laje com a de antes: a palavra que mudou é a mania daquele eco. No começo, quatro dos sete repetem a frase inteira: troque-os de lugar até
   ouvirem a palavra deles.
2. Ponha a fila nesta ordem, da pedra para a porta: **EU vira ELE · ALGUÉM vira EU · VOCÊ vira ALGUÉM · VOCÊ vira ELE** (não acha VOCÊ: repete) **· ALGUÉM vira
   VOCÊ · EU vira ALGUÉM · ELE vira EU**.
3. A última laje diz «ALGUÉM DIZER EU VER VOCÊ». **Tente abrir.**
(6 trocas no mínimo, 12 toques.)

### 15.4 Por que é dedução, e o erro
- **Resposta única** (o verificador prova): 1 ordem em 5.040. Na resposta, um só eco não muda nada.
- **As armadilhas:** a frase «quase certa» (as três palavras certas, trocadas entre si); pôr cedo os dois que trazem ELE; deixar duas palavras se juntarem.
- **O que se vê é o estado da fila, sempre à vista.** Nada diz se está certo: compara-se com a pedra, a 13 m dali.
- **A recusa:** «Tentar abrir» com outra frase no fim: o escuro, os sete de volta aos lugares, o jogador no patamar.
- **Ninguém fica preso.**

### 15.5 O custo de testar à força (T pensar estimado ~18 min)
- **p1 = 1 em 5.040**; uma ordem nova a cada troca, ~8 h (28 vezes o pensar). Quem vai pelo «cada vez mais parecido»: ~4 h (14 vezes).

### 15.6 Palavras
**Exige** ANTES, IGUAL e DEPOIS (cap. 1), na verga. ALGUÉM, VOCÊ, EU e ELE só se comparam pela forma (o ponto em cima, no meio, embaixo, à direita): o que dizem não
importa para resolver. **Nenhuma nova.**

### 15.7 O que se vê de onde
- **Do patamar:** a fila inteira em perspectiva, à esquerda, e a porta com a lei no fim.
- **Do meio da galeria** (a 4 m da parede): três ou quatro lajes de uma vez, com os ecos embaixo.
- **Da porta:** a última laje, à esquerda.
- De tempos em tempos a frase passa sozinha: cada eco se inclina para o seguinte, do norte para o sul (é assim que se vê para que lado a fila corre).

### 15.8 O orçamento
Ecos como peça: cumprido. Sem gema, furo, folha nem Escrivão (força 0). A frase é a do boato andando (o jogador sabe que VOCÊ é ele); não fala da Casa nem do
crime.

### 15.9 A ficha da régua
**Tipo:** os ecos como peça (+ Troca) · **I 3** · **O 2** · **M 2** · **Inf 2** (quatro manias começam escondidas) · **F 3** · **nota 12 → faixa 3** · T pensar ~18 min.

### 15.10 Para os outros
- **Cenógrafo:** as lajes têm de ficar no mesmo prumo e altura (compara-se uma com a outra); a pedra do começo talhada, as falas em pontos de luz; o nome no
  banco se lê de pé. A água que pinga fica do outro lado da galeria.
- **Narrador:** a frase da pedra e a verga são propostas (mudá-las é possível, mas ALGUÉM, EU e VOCÊ têm de estar na frase, uma vez cada, e ELE não). O nome e a
  legenda são os dele (textos.md §16.2). **OUVIR nos autos encosta no puzzle** (os ecos repetem o que ouvem): não liguei.
- **Sonoplasta:** a frase passando usa `ecoFala`, um toque por eco.

### 15.11 O bloco SALA
<!-- SALA:c4embaixodorio -->
```json
{
  "sala": "Embaixo do Rio",
  "planta": {"nivel": -98, "largura": 7.4, "comprimento": 16, "teto": 5.5},
  "caixa": {"X0": -3.7, "X1": 3.7, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [17.7, -10.0], "nota": "x do mundo = 17,7 + x; y do mundo = -10 + z (planta_cap4.py: a sala 15 em x 14 a 21,4, y -26 a -10)", "entrada": {"parede": "N", "x": -0.2, "de": "a s14; entra-se a -97, 1 m acima do chão: o patamar"}, "saida": {"parede": "S", "x": -0.2, "para": "a s16, no chão (-98): a porta que julga"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [-2.2, -16.0, 1.8, -14.3], "y": 1.0, "degraus": {"z1": -12.8, "n": 6}, "nota": "os degraus descem para o sul"},
  "frase": ["alguem", "dizer", "eu", "ver", "voce"],
  "pedra": {"p": [3.7, 2.15, -14.65], "o_que_e": "a pedra do começo, na parede leste: a frase talhada, com o CONFIRMADO (quica)"},
  "lugares": [
    {"id": "L1", "p": [3.0, -12.4]},
    {"id": "L2", "p": [3.0, -10.65]},
    {"id": "L3", "p": [3.0, -8.9]},
    {"id": "L4", "p": [3.0, -7.15]},
    {"id": "L5", "p": [3.0, -5.4]},
    {"id": "L6", "p": [3.0, -3.65]},
    {"id": "L7", "p": [3.0, -1.9]}
  ],
  "laje": {"y": 2.15, "largura": 1.62, "altura": 0.46, "passo": 0.31, "o_que_e": "a laje lisa em cima de cada lugar, onde o eco diz a frase em pontos de luz"},
  "ecos": [
    {"id": "A", "mania": ["eu", "ele"], "nome": [0, 1, 3, 7]},
    {"id": "B", "mania": ["alguem", "eu"], "nome": [2, 4, 5, 6]},
    {"id": "C", "mania": ["voce", "alguem"], "nome": [1, 5, 6, 8]},
    {"id": "D", "mania": ["voce", "ele"], "nome": [0, 2, 7]},
    {"id": "E", "mania": ["alguem", "voce"], "nome": [3, 4, 8]},
    {"id": "F", "mania": ["eu", "alguem"], "nome": [0, 5, 7, 8]},
    {"id": "G", "mania": ["ele", "eu"], "nome": [1, 2, 3, 6]}
  ],
  "inicio": {"L1": "B", "L2": "G", "L3": "E", "L4": "F", "L5": "D", "L6": "A", "L7": "C"},
  "verga": {"frase": ["antes", "igual", "depois", "conf"], "y": 3.55},
  "julgamento": "«Tentar abrir» a porta da parede sul (olhando para ela, a da argola): o que o último eco diz é, palavra por palavra, o que a pedra do começo diz; aceita: a porta sobe e fica; senão, ctx.recusa({ entrada: true }) e os ecos voltam aos lugares",
  "custo": {"toque": 4, "andar": 4, "tentar": 6, "recusa": 6, "pensar": 18}
}
```

---

## 16. s16 · «Céu Pequeno» · máquina com todas as faces: as rodas dentadas · `tools/verify_c4_ceupequeno.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4ceupequeno.ts`, a regra em `scene/rodas.js` (a mesma do verificador). Jogada no navegador: a
> corda queimada com o prato vazio (a recusa) e a solução inteira com o dado (Fogo, Peso, Eco); a porta aberta e a pé até o corredor.

### 16.1 A ideia
A última galeria. Na parede leste, um quadro de eixos de ferro com rodas dentadas do mesmo tamanho. Quatro são presas: a do **prato** (um prato de peso pendurado
num cabo), a da **porta** (o cabo que a ergue), a da **tranca** (o cabo que tira a barra dela) e a do **grampo** (presa por uma garra). Onze são soltas: oito de
pedra e três de madeira. Uma **corda** segura o prato no alto. A sala pede quatro coisas que nada diz:
1. **Três em roda travam.** Rodas vizinhas viram ao contrário uma da outra; numa volta de três não há como. Ligar por mais lados não ajuda.
2. **O sentido importa.** A tranca só corre para um lado (a seta talhada na roda dela), e a roda que já está entre a do prato e a dela a vira para o outro.
3. **Sobram rodas, e não há onde guardá-las.** Todo eixo vago encosta em alguma coisa que não pode ser encostada. O Fogo aqui não acende: **gasta peças**.
4. **O prato pesa sem o dado.** Quem solta o prato é o Fogo, na corda; o peso, então, tem de ser o do eco.

### 16.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 7,9 + x e y = 2 + z). Entra-se pelo **leste** (z -5), num patamar 2 m acima; os degraus descem
para o oeste. A **saída** (sul, x 0,1) fica logo ali, com a barra atravessada: a galeria corre para o norte e volta. O **quadro** vai de z -17,8 a -9,8 e de 0,3 a
5,2 m de altura; o **prato**, em (2,9; -21,4), mais ao norte, a corda ao lado dele.

As fileiras vão de 0 (em cima) a 4; as colunas, da esquerda (o norte) para a direita; as fileiras ímpares, meio passo para a direita.

```
fileira 0:  [G]  01   .   .   .   .   .
fileira 1:    10   11   12   13   .   .   .
fileira 2:   .  [P]  22  [T]   .   .  [S]
fileira 3:    30   .    .    .   34   35   .
fileira 4:   40   41   42   43   44   .   .
```
G = o grampo (00) · P = o prato (21) · T = a tranca (23) · S = a porta (26). No começo há roda em 01, 10, 11, 13, 30, 40, 42, 44 (pedra) e em 22, 34, 41 (madeira);
vagos: 12, 35, 43. Todas têm o mesmo colar redondo e trocam entre si e com os eixos vagos. O dado de Fogo queima a de madeira que tocar: o eixo fica vago.

### 16.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. **Fogo:** queime a roda de madeira **entre a do prato e a da tranca** (22) e mais **uma** das outras duas (34 ou 41). A terceira fica.
2. **EM VEZ DE:** deixe rodas só nestes nove eixos: **11 e 12** (a ponte por cima, do prato à tranca) e **30, 41, 42, 43, 44, 34, 35** (a volta por baixo, do prato
   à porta). Do começo: 01 para 12; 13 para 35; 40 para 43; 10 para o eixo que o fogo abriu embaixo.
3. **Peso** no prato; vire para **DE NOVO** e recolha: o eco fica pesando.
4. **Fogo** na **corda**: o prato desce, a barra corre, a porta sobe e fica.

### 16.4 Por que é dedução, e o erro
- **Resposta única** (o verificador prova): das 6.370 maneiras de as rodas ficarem nos eixos (com zero a três queimadas), uma serve. Tirar uma roda dela, ou pôr
  uma a mais em qualquer eixo, estraga.
- **As armadilhas:** o caminho mais curto até a tranca; queimar as três de madeira (faltam rodas); guardar a que sobra num canto; ligar tudo; queimar a corda
  com o prato vazio.
- **O julgamento é queimar a corda.** Se algo está errado, a máquina geme e treme inteira, sem mostrar onde; o escuro; as rodas (também as queimadas) e a corda
  voltam, o eco se desfaz, o jogador no patamar.
- **Nenhum oráculo:** nada vira antes da corda. O que se vê é que, numa volta de três, os dentes não casam.
- **Ninguém fica preso:** a corda sempre pode ser queimada, e recomeça a sala.

### 16.5 O custo de testar à força (T pensar estimado ~20 min)
- **p1 = 1 em 6.370**; montar uma por uma, ~76 h (228 vezes o pensar).
- **O elo mais fraco:** quem ligou as três sem travar e não olhou as setas: 5 arrumações, ~4 min.

### 16.6 Palavras
**Nenhuma.** O sentido das rodas é uma seta talhada.

### 16.7 O que se vê de onde
- **Da entrada:** a galeria inteira, a luz do furo no fundo, a porta barrada logo embaixo.
- **Do lado oeste da galeria** (a 8 m): o quadro inteiro, os cabos que sobem e vão à porta.
- **Do norte:** o prato, a corda e a mancha do furo.

### 16.8 O orçamento (planta §7 e §8)
- **O 6º furo da face 6 (D), o último**, em (5; -17,5) no mundo, (-2,9; -19,5) na sala, conferido contra `planta_cap4.py`. **O menor dos seis**: raio 0,33 m (s13 0,42;
  s14 0,38). A mancha fica a 5,6 m do prato e do quadro.
- **O pensamento «O céu, cada vez menor.»** (`C4_CEU`, `story/c4fim.ts`): ligado; uma vez, sem travar, para quem chega a menos de 6 m do furo e olha para a luz dele.
- Sem gema, folha, eco morador nem Escrivão (força 0).

### 16.9 A ficha da régua
**Tipo:** máquina com todas as faces · **I 3** · **O 2** · **M 3** · **Inf 1** · **F 3** · **nota 12 → faixa 3** · T pensar ~20 min.

### 16.10 Para os outros
- **Cenógrafo:** as rodas de madeira não podem se confundir com as de pedra; as três **setas** e a **garra** se leem do outro lado da galeria; os cabos dizem
  qual roda puxa o quê; os eixos vagos têm de se ver no fundo escuro. As rodas estão no tamanho e no passo da regra (0,5 m de raio, 1 m entre eixos).
- **Narrador:** o nome é o dele («Banho de Sol»); usei a **legenda reserva** («Comprida, e sem janela.»), porque o Eco é peça aqui. ÚLTIMO nos autos não encosta.
- **Sonoplasta:** a máquina andando usa `door`, a trava `bridgeBreak`, o prato preso `latchShut`, emprestados.

### 16.11 O bloco SALA
<!-- SALA:c4ceupequeno -->
```json
{
  "sala": "Céu Pequeno",
  "planta": {"nivel": -100, "largura": 9, "comprimento": 28, "teto": 9},
  "caixa": {"X0": -4.5, "X1": 4.5, "Z0": -28, "Z1": 0},
  "mundo": {"origem": [7.9, 2.0], "nota": "x do mundo = 7,9 + x; y do mundo = 2 + z (planta_cap4.py: a sala 16 em x 3,4 a 12,4, y -26 a 2)", "entrada": {"parede": "E", "z": -5.0, "de": "a s15; entra-se a -98, 2 m acima do chão: o patamar"}, "saida": {"parede": "S", "x": 0.1, "para": "a s17, no chão (-100): a porta que a máquina ergue"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "furo": {"mundo": [5.0, -17.5], "p": [-2.9, -19.5], "r": 0.33, "mancha": 1.1, "letra": "D"},
  "pensamento": {"p": [-2.9, -19.5], "r": 2.0, "o_que_e": "o lugar do pensamento «O céu, cada vez menor.» (story/c4fim.ts, C4_CEU): uma vez, sem travar, para quem chega perto e olha a luz do furo"},
  "patamar": {"rect": [2.4, -6.4, 4.5, -3.6], "y": 2.0, "degraus": {"x0": -0.8, "n": 10}, "nota": "os degraus descem para o oeste"},
  "quadro": {"x": 4.5, "z0": -17.0, "y0": 4.45, "passo": 1.0, "nota": "na parede leste; fileiras de cima (0) para baixo (4), colunas do norte (0) para o sul (7); as ímpares, meio passo para o sul"},
  "roda": {"r": 0.5, "dentes": 12, "esp": 0.22},
  "eixos": [
    {"id": "21", "f": 2, "c": 1, "fixa": "prato"},
    {"id": "26", "f": 2, "c": 6, "fixa": "porta"},
    {"id": "23", "f": 2, "c": 3, "fixa": "tranca"},
    {"id": "00", "f": 0, "c": 0, "fixa": "grampo"},
    {"id": "01", "f": 0, "c": 1},
    {"id": "10", "f": 1, "c": 0},
    {"id": "11", "f": 1, "c": 1},
    {"id": "12", "f": 1, "c": 2},
    {"id": "13", "f": 1, "c": 3},
    {"id": "22", "f": 2, "c": 2},
    {"id": "30", "f": 3, "c": 0},
    {"id": "34", "f": 3, "c": 4},
    {"id": "35", "f": 3, "c": 5},
    {"id": "40", "f": 4, "c": 0},
    {"id": "41", "f": 4, "c": 1},
    {"id": "42", "f": 4, "c": 2},
    {"id": "43", "f": 4, "c": 3},
    {"id": "44", "f": 4, "c": 4}
  ],
  "sentido": {"porta": 1, "tranca": -1, "nota": "1 = como a roda do prato; -1 = ao contrário. Cada uma das três tem o sentido talhado no miolo (a seta)"},
  "inicio": {"01": "P1", "10": "P2", "11": "P3", "13": "P4", "22": "M1", "30": "P5", "34": "M2", "40": "P6", "41": "M3", "42": "P7", "44": "P8"},
  "prato": {"p": [2.9, 1.0, -21.4], "larg": 1.1, "desce": 0.8, "o_que_e": "o prato de peso, pendurado num cabo que sobe à polia e vai à roda dele"},
  "corda": {"a": [4.4, 3.3, -21.4], "b": [3.4, 1.05, -21.4], "alvo": [3.85, 2.05, -21.4], "o_que_e": "a corda que amarra o prato à parede: queimada, ele fica solto"},
  "julgamento": "queimar a corda do prato (o dado de Fogo): sem peso nele, o prato vazio sobe de um tranco (a porta pesa mais): recusa. Com peso (o eco do Peso): se a máquina anda (a porta e a tranca puxadas para o lado delas, nada travando), a barra corre, a porta sobe e o prato fica preso embaixo; senão ela geme e trava, sem mostrar onde: ctx.recusa({ entrada: true }). Voltam as rodas (também as queimadas) e a corda",
  "custo": {"toque": 4, "andar": 3, "fogo": 5, "peso": 8, "corda": 6, "recusa": 6, "volta": 12, "pensar": 20}
}
```

---

## 17. s17 · «Quatro Linhas» · a porta-puzzle do fim do capítulo: a porta que conta o que diz; o altar do Deslizar · `tools/verify_c4_quatrolinhas.mjs`

> **22/12, NO JOGO (graybox jogável, só com `?cap4=1`):** `rooms/c4quatrolinhas.ts`, a regra em `scene/portaConta.js` (a mesma do verificador). Jogada no navegador:
> a recusa, a solução, a escada, o altar e a volta a pé até a rua da s10. É a «frase de várias mecânicas» do Pedro (`docs/IDEIAS_PUZZLES.md`, 18/12): uma frase
> que se mexe com a Troca, com blocos que giram e com o giz, julgada de uma vez.

### 17.1 A ideia
Uma laje de pedra tapa a escada. Nela, quatro linhas, todas começando igual: «**PORTA DIZER** _ _». Em cima, a verga: «**PORTA DIZER VERDADE CONFIRMADO**». Nas
ombreiras, no escuro, duas marcas de pedreiro. A sala pede três coisas que nada diz:
1. **A porta não fala da sala: fala do que ela diz.** «PORTA DIZER TRÊS PEDRA» é verdade se a palavra PEDRA está escrita três vezes na porta.
2. **Contar muda a conta.** As próprias linhas são coisas que a porta diz: escrever um TRÊS para contar os QUATROS põe mais um TRÊS na porta. As quatro só
   fecham juntas.
3. **O que está no escuro também é dito, mas só à luz.** As marcas das ombreiras entram na conta quando o braseiro daquele lado as acende (a lei do cap. 1). Sem as
   duas, nenhuma porta diz quatro verdades.

### 17.2 O lugar e as casas
Coordenadas da sala (a origem no meio da parede sul; no mundo, x = 11,7 + x e y = 28 + z). **O y 0 da sala é o alto da escada** (-92); o salão fica a -8. Entra-se
pelo **norte** (x -3,7), embaixo. O muro com a porta fica em z -13; atrás dele, a escada de 24 degraus sobe para o sul. No alto, o **altar** (parede oeste, z -5)
e a **saída** (parede leste, z -11), que dá na rua do canal da s10 por 10 m de corredor.

| linha | o número | a palavra |
|---|---|---|
| 1ª | **T1**, talhado (QUATRO no começo) | **B1**, bloco que gira: BRASEIRO, DIZER, PORTA, CINCO, PEDRA, DOIS |
| 2ª | **G1**, casa lisa (o giz) | **T2**, talhado (CINCO) |
| 3ª | **T3**, talhado (TRÊS) | **G2**, casa lisa (o giz) |
| 4ª | **B2**, bloco que gira: DOIS, CINCO, VERDADE, UM, PEDRA, QUATRO (começa em QUATRO) | **T4**, talhado (QUATRO) |

- **Os talhados** trocam entre si (a mesma família). **Os blocos** giram com um toque na **lousa-painel** («Tocar a porta»); os números também se tocam dali.
  **As lisas** são a casa de pontos da s10 e da s11.
- **As ombreiras:** «PORTA PEDRA QUATRO CONFIRMADO» (leste) e «PORTA PEDRA TRÊS CONFIRMADO» (oeste). A verga e elas têm CONFIRMADO: quicam.
- **Os braseiros**, um de cada lado: casas de fogo; o dado de Fogo os acende.
- As linhas não têm marca nenhuma. Só dizem.

### 17.3 A solução, em passos (pronta para o `PUZZLES.md`)
1. **Fogo** nos dois braseiros: aparecem as marcas das ombreiras.
2. **1ª linha: TRÊS PEDRA** (as duas marcas e ela mesma). **2ª: TRÊS QUATRO. 3ª: QUATRO TRÊS. 4ª: UM CINCO.**
   - **EM VEZ DE:** o talhado da 1ª linha e o da 3ª trocam; o da 2ª e o da 4ª trocam.
   - **Os blocos:** gire o da 1ª até PEDRA e o da 4ª até UM.
   - **O giz:** TRÊS (três pontos na diagonal) na lisa da 2ª e na lisa da 3ª.
3. **Tente abrir** (a argola, à esquerda das linhas). A laje desce.
4. Suba. A pedra do **altar** racha; empurre-a, leia, **ponha o dado**: ele volta com a face **ENTÃO**. A porta do outro lado do alto abre: a rua da cidade.
(A conta: TRÊS está escrito 4 vezes, QUATRO 3, PEDRA 3, CINCO 1.)

### 17.4 Por que é dedução, e o erro
- **Resposta única** (o verificador prova): das 43.200 portas possíveis, uma diz quatro verdades, com os dois braseiros acesos. Sem julgar qualquer uma das linhas,
  sobram de 11 a 37.
- **As armadilhas:** contar as coisas da sala; contar sem as próprias linhas; só as linhas, sem a verga e as marcas; «CINCO DIZER» (há cinco, e ao escrevê-lo a linha
  diz o sexto); resolver a conta no escuro.
- **A recusa:** «Tentar abrir» com qualquer mentira: o escuro, os números e os blocos de volta, o giz apagado, os braseiros apagados, o jogador na entrada. A Casa
  não diz quantas linhas eram verdade.
- **Ninguém fica preso.**

### 17.5 O custo de testar à força (T pensar estimado ~30 min)
- **p1 = 1 em 43.200**; com os braseiros já acesos, uma por uma, ~94 h (188 vezes o pensar; o fim de capítulo pede 8 e mais de 3 h).
- Quem entendeu a regra e chuta metade, contando o resto: 360 portas, ~3 h.

### 17.6 Palavras
**Exige** PORTA, DIZER, VERDADE, PEDRA e os números de UM a CINCO (caps. 1 e 2). BRASEIRO é isca. **Nenhuma nova.** As da linha 4 (EM VEZ DE, ALGUÉM, VOCÊ, BOATO) já se leem; o
glifo do altar, SEGUIR, estava avistado desde o cap. 1.

### 17.7 O que se vê de onde
- **Da entrada:** a porta de frente, as quatro linhas e a verga à luz; os dois braseiros apagados dos lados.
- **Da porta:** tudo ao alcance da mão, de 1,1 a 3 m do chão.
- **Do alto:** o salão lá embaixo, por cima do muro; o altar de um lado do vão da escada, a saída do outro.

### 17.8 O altar, a virada e a volta (planta §7; roteiro C4.8)
- **O ritual é o de sempre** (`c2altareco.ts`), com uma opção nova, `antes`: as linhas 1, 2 e 3 (de `story/chapters.ts`), a giz, em cima da 4ª, `trocar alguem voce
  boato`. A **virada** (`C4_VIRADA`) vem depois de lida a linha 4. O altar só racha quando o jogador chega ao alto.
- **O marco `deslizar`** (`story/progress.ts`) libera a face 5 (`FACES[4]`), com o glifo SEGUIR (`story/faceglyph.ts`). O caderno diz «Agora são cinco.»
  (`book3d.ts`). **A face 5 ainda não faz nada:** arremessada, é um dado comum, até o motor do Deslizar (cap. 5).
- **A volta:** a porta do alto abre depois que o dado diz PORTA; o corredor (`links`, `altar-rua`) dá na parede oeste da rua do canal. Na s10, a laje dessa porta fica
  fechada até o marco, e depois aberta para sempre.
- **Não feito:** o cartão «QUATRO · O Nome». Os cartões de fecho saem hoje das passagens entre capítulos (`engine/passage.ts`), e aqui o jogador segue para a cidade.

### 17.9 A ficha da régua
**Tipo:** porta-puzzle, fim de capítulo (língua + giz + Troca + Fogo) · **I 3** · **O 3** · **M 3** (um laço) · **Inf 2** · **F 3** · **nota 14 → faixa 4** · T pensar ~30 min.

### 17.10 Para os outros
- **Cenógrafo:** a laje é uma peça só e desce inteira; os três jeitos de escrever (talhado, bloco, giz) têm de se distinguir de longe; as marcas das ombreiras somem
  no escuro (não podem ser denunciadas por moldura); nada mais de escrito na porta nem em volta dela: **cada palavra a mais muda a conta**.
- **Narrador:** o nome. **«Letras Miúdas» encosta no puzzle** (as palavras das ombreiras são as letras miúdas); pus, provisório, «Último Andar». A legenda é a dele. ALTAR
  nos autos não encosta. As frases da porta não podem mudar.
- **Sonoplasta:** o bloco que gira usa `latchShut` baixinho.

### 17.11 O bloco SALA
<!-- SALA:c4quatrolinhas -->
```json
{
  "sala": "Quatro Linhas",
  "planta": {"nivel": -100, "largura": 16.6, "comprimento": 22, "teto": 14},
  "caixa": {"X0": -8.3, "X1": 8.3, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [11.7, 28.0], "alto": -92, "nota": "x do mundo = 11,7 + x; y do mundo = 28 + z (planta_cap4.py: a sala 17 em x 3,4 a 20, y 6 a 28); o y 0 da sala é o alto da escada (-92)", "entrada": {"parede": "N", "x": -3.7, "de": "a s16, no salão de baixo (-100)"}, "saida": {"parede": "E", "z": -11.0, "para": "a rua do canal da s10 (z -33 dela), no alto (-92)"}},
  "chao": -8,
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "muro": {"z0": -13.0, "z1": -12.4, "o_que_e": "o muro que separa o salão da escada; o vão dele é a porta"},
  "porta": {"x0": -2.2, "x1": 2.2, "h": 3.6, "argola": [1.86, 1.2]},
  "escada": {"x0": -2.2, "x1": 2.2, "z0": -12.4, "z1": -2.6, "n": 24},
  "altar": {"z": -5.0, "w": 1.6, "d": 0.95, "h": 0.95},
  "pontos": {"n1": [4], "n2": [0, 8], "n3": [0, 4, 8], "n4": [0, 2, 6, 8], "n5": [0, 2, 4, 6, 8]},
  "verga": ["porta", "dizer", "verdade", "conf"],
  "comeco": ["porta", "dizer"],
  "linhas": [
    {"y": 2.95, "n": {"tipo": "troca", "id": "T1"}, "x": {"tipo": "gira", "id": "B1"}},
    {"y": 2.33, "n": {"tipo": "giz", "id": "G1"}, "x": {"tipo": "troca", "id": "T2"}},
    {"y": 1.71, "n": {"tipo": "troca", "id": "T3"}, "x": {"tipo": "giz", "id": "G2"}},
    {"y": 1.09, "n": {"tipo": "gira", "id": "B2"}, "x": {"tipo": "troca", "id": "T4"}}
  ],
  "colunas": {"x": 0.35, "passo": 0.62, "nota": "quem lê olha para o sul: a 1ª palavra é a do leste"},
  "blocos": {
    "B1": ["brasa", "dizer", "porta", "n5", "pedra", "n2"],
    "B2": ["n2", "n5", "verdade", "n1", "pedra", "n4"]
  },
  "ombreiras": [
    {"lado": "E", "x": 3.5, "y": 1.95, "frase": ["porta", "pedra", "n4", "conf"], "braseiro": [4.6, -14.3]},
    {"lado": "W", "x": -3.5, "y": 1.95, "frase": ["porta", "pedra", "n3", "conf"], "braseiro": [-4.6, -14.3]}
  ],
  "inicio": {"t": {"T1": "n4", "T2": "n5", "T3": "n3", "T4": "n4"}, "gira": {"B1": 0, "B2": 5}, "luz": [false, false]},
  "julgamento": "«Tentar abrir» a porta (a argola): as quatro linhas são verdade ao mesmo tempo sobre tudo o que a porta diz e se lê; aceita: a laje desce no chão e fica; senão, ctx.recusa({ entrada: true }): os números, os blocos, o giz e os braseiros voltam ao começo",
  "custo": {"toque": 3, "giro": 1.2, "giz": 6, "fogo": 6, "tentar": 5, "recusa": 6, "volta": 6, "pensar": 30}
}
```

## 18. O segredo de volta · «O Museu dos Nomes» (na Biblioteca) · a folha p22 (Peso) e a gema 2 (Troca) · `tools/verify_c4_museu.mjs`

> **22/12, NO JOGO (só com `?cap4=1`).** `rooms/bibMuseu.ts`, chamado pela Biblioteca só com `CAP4` (sem ele os pedestais são o código de antes); a
> regra em `scene/museuNomes.js`, a mesma do verificador. Teste: `?cap4=1&ir=museu` (com a Troca) e `?cap4=1&ir=museupeso` (antes dela). Jogado no
> navegador: a folha, os dois CHAVE quicando, um erro (recusa, só o Museu volta), a solução com arremessos de verdade e a gema.

### 18.1 A ideia
**Com o Peso (a folha, uma descoberta).** Cada pedestal é uma balança entre a coisa (o prato, em cima) e o nome (a lápide, pendurada num vão da frente).
O nome pesa o que pesa a coisa dele. Antes do marco `peso`, tudo travado no meio: o Museu de sempre. Com ele, sete ficam no meio e a CHAVE que falta
**pende para o nome**: o prato sobe, a lápide desce até o pé. O dado de Peso no prato vazio (ele pesa 2, a chave 1) desce o prato, a lápide sobe, e no
vão que ela tapava está a **p22**. Nem o dado equilibra aquele pedestal: pende para o outro lado (HISTORIA.md B10).

**Com a Troca (a gema): «um nome sem dono desequilibra tudo».** Na parede do leste há duas **contas** talhadas, na gramática da quantidade: a do Museu
como ele é, «UM NOME · ZERO COISA · SETE IGUAL» (um pende para o nome, nenhum para a coisa, sete iguais; sete = `n1 n1`), e, em cima do nicho da gema,
outra: «**SETE NOME · ZERO COISA · UM IGUAL**». A primeira ensina a ler a segunda, e a p22 diz o mesmo em palavras. O Museu tem de ficar inteiro como o
pedestal que ela deixou: só a chave que tem dono continua igual. Duas coisas que nada diz:
1. **Dentro do Museu a conta não fecha.** Trocar não muda o peso total: se uma coisa vai para um nome mais pesado, outra vai para um mais leve. Alguém sempre
   pende para a coisa. É preciso **tirar uma** (como ela fez), e o lugar é o **plinto** do Átrio: o mesmo prato, sem nome.
2. **É uma cadeia.** Só há um jeito: a coisa **mais pesada** sai, e cada nome fica com a **logo mais leve** que a dele; o nome mais leve de todos fica vazio.
   A ordem dos pesos não está escrita: sai das próprias balanças (e não é a do tamanho: o sino de bronze pesa mais que a mesa).
**A hipótese que cai:** «balança se equilibra» (o hábito do capítulo 2 inteiro). Aqui o equilíbrio é o começo.

### 18.2 O lugar e as casas
Ala do Museu, coordenadas da Biblioteca. Pesos: giz 1, livro 2, mesa 3, sino 4, dado de pedra 5, porta 6; chave 1; o dado do jogador (e o eco dele) 2.

| casa | onde | nome | no começo | troca? |
|---|---|---|---|---|
| m0, m2, m3 | fileira do norte (z -9,8), x 7,4 · 9,8 · 11,0 | PORTA, LIVRO, MESA | a coisa do nome | sim (colar «prato») |
| m1 | fileira do norte, x 8,6 | CHAVE | a chave | **nunca** (quica) |
| m4, m5, m6 | fileira do sul (z -4,2), x 7,4 · 8,6 · 9,8 | SINO, GIZ, DADO | a coisa do nome | sim |
| m7 | fileira do sul, x 11,0 | CHAVE | vazio, sempre | **nunca** (quica) |
| plinto | no Átrio, ao lado da passagem do Museu (5,35; -4,35) | nenhum | vazio | sim |

- **Os nomes nunca saem do lugar** (só as coisas se movem). O **nicho** com a argola: parede do leste, z -5,2; a conta dele em cima. A conta do Museu: z -8,8.
  A lei «NOME IGUAL COISA CONFIRMADO»: parede do norte, sobre a fileira.
- **O que aparece quando:** com `CAP4` e o marco `peso`, as balanças soltas, a lei, a 1ª conta e a folha; com o marco `troca`, o plinto, o nicho e a 2ª conta.
- **A volta ao começo:** a recusa, sair da Biblioteca, «Reiniciar a sala» e carregar o jogo põem cada coisa no nome dela. Só a folha e a gema se salvam.

### 18.3 A solução, em passos
Está no `PUZZLES.md`, Sala 79 (p22: 2 passos; a gema: 6 trocas e «Tentar abrir»).

### 18.4 Por que é dedução, e o erro
- **Um arranjo só** entre os 5.040 (seis coisas em sete lugares), e com o dado de Peso ou o eco dele em qualquer pedestal também (403.200 casos: nenhum a mais).
- **Os erros:** arrumar só lá dentro (o melhor é 6 nomes e uma coisa pendendo); tirar outra coisa que não a porta; a ordem pelo tamanho que se vê; «nenhuma coisa
  no nome dela» (2.119 arranjos, só o certo passa: a conta diz ZERO COISA); só tirar uma, como ela fez (2 · 0 · 6).
- **A recusa** («Tentar abrir» o nicho): o escuro; **só as coisas do Museu voltam**; o jogador fica onde está; a constelação, os livros e as lousas não mudam.
- **O que o mundo mostra** é só para onde cada pedestal pende (a resposta física); a conta do nicho não acende nem conta sozinha.

### 18.5 O custo de testar à força (T pensar estimado ~12 min)
p1 = **1 em 5.040**; a resposta fica a 6 trocas do começo, o mais longe que há. Ao acaso, ~68 h; quem não lê e testa do mais barato ao mais caro, ~62 h (~310
vezes o pensar). **O elo fraco** é quem já leu a conta e achou o plinto: às cegas, ~171 trocas (~20 min); levando o buraco de nome em nome sem pensar em
qual, 1 caminho em 32. É quem já entendeu quase tudo; aceito num segredo.

### 18.6 Palavras
Exige NOME, COISA, IGUAL, ZERO e UM (e o sete de dois algarismos, do Contador). COISA se aprende ali: a lei com os pedestais no meio e a conta que é verdade.
O `verify_c2_vocabulario` já contava com o rótulo de COISA neste Museu, que só passa a existir agora.

### 18.7 A ficha da régua
Segredo de volta (língua + Troca sobre o Peso) · **I 2** · **O 2** · **M 2** · **Inf 2** · **F 3** · **nota 11 → faixa 3**. A p22 é descoberta: fora da régua.

### 18.8 O eco a mais (planta §7), e para os outros
- **Um eco dos Contáveis atrás do pedestal vazio** estende a mão para o prato e a recolhe (11 s), desde o marco `eco`. Sem função no puzzle, sem passo nem colisão;
  não parece ninguém (força 0).
- **Narrador:** revisar a lei e as duas contas; um pensamento ao pegar a folha, se quiser. O texto da p22 é o de `HISTORIA.md` F2, sem mudança.
- **Cenógrafo:** o plinto é liso e simples (tem de dizer «o mesmo prato, sem nome»); as tábuas das contas são lisas; o zero e o um das contas só se distinguem de perto.
- **Sonoplasta:** cada pedestal que assenta usa `scaleSettle`; numa troca são dois juntos.

---

## M. O motor da Troca: a especificação (a menor que serve, pensando no capítulo)

O que as duas salas pedem já é quase tudo o que o capítulo pede das casas de **coisa**; as de **palavra** (s3, s7, s9) e de **fogo** entram no
mesmo contrato, e o que só elas usam está marcado **[depois]**. A regra é a de `REGRAS_FACES.md` §2; aqui ela vira interface. O modelo de
referência é `tools/troca_modelo.mjs` (a função `toque`): o motor e ele têm de dizer o mesmo (o `tools/verify_troca.mjs`, quando o motor existir,
roda os dois numa bateria de seqüências, no molde do `verify_eco.mjs`).

### M.1 O que a sala declara (`types.ts`)
```ts
export type EspecieCasa = 'coisa' | 'palavra' | 'fogo';
export interface Casa {
  id: string;
  especie: EspecieCasa;
  colar?: string;               // 'coisa': o encaixe ('quadrado', 'redondo', 'argola'...): só troca com casa do mesmo colar
  // [depois] 'palavra': a casa é uma palavra de uma inscrição; o motor lê o id, a família (a moldura, src/story/lexicon.json) e se a frase tem
  // CONFIRMADO. A casa é a palavra; a frase continua inteira (nunca há casa de palavra vazia)
  palavra?: { insc: Inscription; i: number };
  ponto: THREE.Vector3;         // o meio do alvo (local da sala): onde fica o ✕ e para onde a auto-mira puxa
  raio?: number;                // o alvo em esfera (os ganchos: 0,45 m)
  caixa?: [number, number, number, number, number, number]; // ou em caixa (as pedras, os buracos do chão: a pedra + 0,1 m)
  conteudo(): string | null;    // o que há agora (um id da sala; null = vazia). Só informação: quem troca é a sala
  sob?(pes: THREE.Vector3): boolean; // o jogador está em cima ou dentro (os buracos da passarela, a fenda): não troca
  nunca?: boolean;              // tem forma de casa e nunca troca (as palavras de frase com CONFIRMADO, a marca da frase): quica
  ativa?(): boolean;            // false = agora não é casa (a coisa dela em movimento, uma frase escondida); sem isto, true
}
// Room:
troca?: boolean;                                       // a sala foi feita para a Troca (C1); sem isto, o dado da face 4 é um dado comum
casas?(): Casa[];                                      // as casas da sala (a lista pode ser fixa; o conteúdo, não)
trocar?(a: string, b: string): { a?: THREE.Object3D[]; b?: THREE.Object3D[] } | void; // a sala troca o estado (já, no mesmo quadro) e devolve
                                                       // o que vai aparecer em cada casa, para a animação
segurada?(id: string): boolean;                        // [depois] o que mais segura uma casa na sala (um eco mudo que a sala quiser, o NÃO)
// Ctx:
troca: { readonly marca: string | null; readonly n: number; ultima(): { a: string; b: string; t: number } | null; limpar(): void };
```
**A sala é a dona do estado** (o que há em cada casa, o peso, a luz, a frase): o motor valida, chama `trocar` e anima. Assim o Peso (as placas
e os contrapesos que a sala já calcula), a luz e as ordens da Casa (o Móbile, a Lacuna) leem o estado novo no mesmo quadro, sem caminho novo.

### M.2 O que é casa (o contrato com o mundo)
- **Casa de coisa:** um encaixe à vista com um colar que diz o que cabe (berço, buraco de laje, base redonda, gancho de argola, nicho). A coisa
  vai com tudo o que é dela: o peso, a luz (acesa ou não), **o nome talhado nela**. O nome talhado **na casa** fica. Casa vazia vale.
- **Um nome talhado numa coisa solta é da coisa:** não é uma casa de palavra à parte (decisão do enigmista, de `REGRAS_FACES.md` 2.5 item 2:
  «uns nomes estão NA coisa: vão com ela»). Casa de palavra é palavra talhada na arquitetura (parede, estela fixa, marco, pedestal).
- **[depois] Casa de palavra** (s3 em diante): família igual; nunca a marca da frase, nunca palavra de frase com CONFIRMADO (essas são
  `nunca`: quicam, para o «não» se ver); nunca o giz (o giz não é alvo de face nenhuma: nem mira, nem quique). Palavras juntas numa frase usam a
  **lousa-painel** (§184): os alvos do painel são as casas, e o toque no painel é o toque na casa (o dado vai até ela).
- **[depois] Casa de fogo** (braseiro fixo, lamparina): o conteúdo é o fogo, com o tempo que falta. **Do capítulo 4 em diante, todo braseiro fixo
  é casa de fogo** (o kit declara sozinho), menos o de vigília (o fogo dele é do dado). Por isso a s1 e a s2 não têm braseiro.
- O dado e o eco **não** estão em casa; o jogador também não. A rocha, as paredes, as grades, as correntes, as portas, as pedras soltas sem colar
  (o monte de cantaria) **não** são casas: o dado da face 4 nelas é um dado comum.

### M.3 O gesto e a regra do toque
**O gesto** é o de sempre: arremessar ou posicionar, com a face EM VEZ DE em cima. Nenhum botão novo.
- **Arremesso:** a cada passo da física do voo (`stepDie`), o motor testa o dado (a esfera de raio R) contra as casas ativas da sala dele; a
  **primeira** em que ele entra recebe o toque (no mesmo quadro, a mais perto do centro). O dado **volta sozinho** dali para a mão (o `recall`,
  ~0,6 s, com o som da face em vez do de recolher): esta face não para em lugar nenhum e nunca deixa eco.
- **Posicionar:** se o alvo do posicionar (a auto-mira ou o raio, até `PLACE_RANGE`) é uma casa, o dado vai até ela e o toque acontece lá.
- **Fora de casa:** o dado é um dado comum (quica, para, recolhe-se como sempre); a marca fica.
- **`PHYS[4]` (proposta):** `{ speed: 10, up: 0.1, g: 14, e: 0.35, fr: 3 }`: leve e direto, alcança um gancho a 3 m de altura a ~5 m (hoje as
  faces 4 a 6 caem na física do Eco, saltitante demais para mirar ganchos). Os verificadores usam esses números; se o motor escolher outros, o
  `fisica4` dos blocos muda e eles rodam de novo.

**A regra do toque** (nesta ordem; é a função `toque` de `tools/troca_modelo.mjs`):
1. A casa é `nunca`: **quica** (a marca, se houver, fica).
2. O jogador está em cima ou dentro dela (`sob`), ou o eco está nela (o eco do dado, na mesma sala, dentro do alvo), ou o dado parado está nela,
   ou a sala a segura (`segurada`): **quica**.
3. Não há marca: **marca** esta (o ✕ aparece).
4. A marca é esta: **desmarca**.
5. Há marca noutra: a marcada ainda é casa (ativa, sem ninguém em cima, sem eco), as duas são da mesma espécie e do mesmo colar (palavras: da
   mesma família): **troca** (a sala aplica; o ✕ some). Senão, **quica**, e a marca fica.
6. **Recolher com o dado na mão desfaz a marca** (E, AGIR ou o botão de recolher, sem dado lá fora e sem nada a usar na frente; o ✕ se desfaz
   com um som curto). É o «cancelar» de longe, sem nenhum botão novo, e é **necessário**: sem ele, uma marca numa casa de outro colar que não se
   alcança mais trava todas as trocas do lugar (o verificador da s1 acha 64 estados presos). **Decisão do enigmista** (detalhe de regra: o Pedro
   confirmou em 20/12 que a marca vive «até ser desfeita»; isto diz COMO, além de tocá-la de novo). Com o dado lá fora, recolher é o de sempre e
   a marca fica.

**Quanto a marca dura:** até a troca, até ser desfeita (tocá-la de novo, ou recolher com o dado na mão), até a recusa, até a sala recomeçar
(`recomecar`/`reset`) ou até o jogador **sair da sala** (o `roomAt` dele deixa de ser a sala da marca). **Não** acaba com o tempo, andando,
caindo (a volta à entrada da mesma sala), mudando de face ou arremessando outra face. **Uma marca por vez** no mundo. Não é salva.

### M.4 O ✕, a troca à vista e os sons
- **O ✕ de luz** na casa marcada: dois traços em dois tons do verde-cobre do capítulo (não depende só da cor), sobre a face da coisa (ou o fundo
  do buraco, ou o gancho vazio). **Nada na tela** (como o eco: o estado da sala se vê na sala). O ✕ é o glifo EM VEZ DE acontecendo; a forma não
  pode ser usada em ícone nenhum (`INTERFACE.md` §6).
- **A troca (0,5 s):** o estado muda **no quadro do toque** (a lógica é instantânea: os dois lados no mesmo quadro, o que importa para o Peso); a
  animação é só aparência: as duas coisas se desfazem em pontos na casa delas e se refazem na outra (nada voa pelo ar, nada atravessa parede à
  vista). **[depois]** Palavras: afundam na pedra e sobem trocadas (o painel troca a textura no meio). Fogo: uma brasa em arco de um ao outro.
- **O quique:** o dado bate na casa, uma faísca fraca no tom da face, e volta. Sempre o mesmo «não», nunca dizendo por quê.
- **O glifo EM VEZ DE da face do dado acende** quando uma troca acontece (o ensino de glifo, como o DE NOVO quando o eco nasce).
- **Sons novos (sonoplasta):** `trocaMarca`, `trocaDesfaz`, `troca`, `trocaQuica` e a volta do dado.

### M.5 O que a sala recebe
- `room.trocar(a, b)`: a sala troca o estado dela e devolve os objetos para a animação. É o canal principal.
- `ctx.troca.marca` (a casa marcada, ou null), `n` (quantas trocas desde que a sala começou), `ultima()` (a última troca e quando), `limpar()` (a
  sala apaga a marca: o `recomecar()` chama, como o `ctx.eco.clear()`).
- A recusa (`ctx.recusa`) apaga a marca e ignora toques durante o escuro. `__mdd.troca()` para os testes: a marca, `n` e o conteúdo de cada casa.

### M.6 Os casos de borda (cada um entra no `verify_troca.mjs`)
1. **O eco segurando a casa:** o eco do dado na mesma sala, dentro do alvo da casa: ela quica (nos dois toques). Se a coisa embaixo do eco muda por
   uma troca AO LADO, o eco continua no ponto dele (§192, regra 3). O dado **parado** numa casa também a segura (a pedra não aparece em cima dele).
2. **O jogador em cima ou dentro** (`sob`): quica, no 1º e no 2º toque (a Casa não tira o chão de ninguém e não põe pedra em cima de ninguém).
3. **A frase com CONFIRMADO:** as palavras dela e a marca quicam; a frase nunca muda (C4).
4. **A marca da frase** (CONFIRMADO, BOATO, PERGUNTA, MEMÓRIA): `nunca`; o giz: não é alvo.
5. **Casa vazia com casa vazia:** troca (nada muda à vista; vale). **Duas coisas iguais:** troca (idem). **Palavra com vazio:** não existe.
6. **Colar diferente, espécie diferente, família diferente:** quica; a marca fica.
7. **A casa marcada deixa de ser casa** (`ativa()` falsa: a coisa dela começou a cair, a frase se escondeu): a marca some.
8. **A troca no escuro da recusa:** não acontece. **A troca e o julgamento no mesmo quadro:** a troca primeiro (o julgamento lê o estado novo).
   **[cap. 5]** A troca e um disparo do ENTÃO no mesmo quadro: a troca primeiro.
9. **O dado passa raspando por outra casa** no caminho da mirada: o toque é da primeira em que ele entra. Por isso as casas ficam a mais de 2 alvos
   uma da outra (os ganchos da s2 a mais de 3 m) e a auto-mira puxa o arco para o meio da casa mirada.
10. **As salas dos capítulos 1 a 3:** sem `troca`, o dado da face 4 é um dado comum (C1); nada se desfaz. Os segredos de volta (o Museu) declaram
    as casas deles, só para eles.
11. **O jogador sai da sala com a marca:** ela some; **a queda** (a volta à entrada da mesma sala) não a apaga.
12. **Recolher com o dado na mão e algo para usar na frente** (a porta, uma folha): o «usar» tem a vez; a marca fica.

### M.7 O que muda em cada arquivo, e o custo
| arquivo | o quê |
|---|---|
| `engine/troca.ts` (novo, ~300 linhas) | a marca, a regra do toque (a mesma de `troca_modelo.mjs`), a chamada a `room.trocar`, o ✕, as animações de coisa, o quique, `ctx.troca`, `__mdd.troca()` |
| `engine/die.ts` | o teste do dado contra as casas no voo da face 4; o posicionar numa casa; a volta sozinha depois do toque |
| `scene.ts` | `PHYS[4]`; apagar a marca na recusa, no `recomecar` e quando o jogador muda de sala |
| `engine/input.ts` | recolher com o dado na mão e a marca pendente: desfaz (depois do «usar») |
| `types.ts` | `Casa`, `Room.troca`, `Room.casas`, `Room.trocar`, `Room.segurada`, `Ctx.troca` |
| `engine/painel.ts` (auto-mira) | as casas como alvos com a face 4 na mão (todas as que têm forma, inclusive as `nunca`) |
| [depois] `inscription.ts` | trocar a textura de dois painéis (a s3); [depois] os kits de braseiro como casa de fogo |
| `tools/verify_troca.mjs` (novo) | as regras 1 a 6 e os casos de borda, contra o modelo |
Os sons e o desenho do ✕ ficam com o sonoplasta e o cenógrafo. **O tutorial guiado** (como o do Eco, §219) não é preciso: a chegada da s1 já é
um tutorial forçado (a fenda só se abre trocando), sem aviso nenhum.

### M.8 As decisões tomadas aqui (detalhe, do enigmista; o Pedro pode trocar qualquer uma)
1. **Recolher com o dado na mão desfaz a marca** (regra 5): necessária para ninguém ficar preso.
2. **O nome talhado numa coisa solta é da coisa** (não é casa de palavra); casa de palavra é palavra talhada na arquitetura.
3. **Do capítulo 4 em diante, todo braseiro fixo é casa de fogo** (menos o de vigília); uma sala que não quer fogo não tem braseiro.
4. **O dado parado numa casa a segura**, como o eco.
5. **`PHYS[4]` leve e direto** (`speed` 10, `g` 14).
6. **A recusa automática «trancado fora»** na s2 (o par de «trancado dentro» de Temos Visita).

**Para o Pedro:** nada muda história, planta nem puzzle aprovado. A única coisa que ele talvez queira ver é a regra 5 (recolher desfaz a marca),
que completa o «até ser desfeita» que ele confirmou.

## V. O que foi conferido e o que falta
- **Conferido** (os dois verificadores, OK): a caixa e as portas de cada sala contra `tools/planta/planta_cap4.py`; de onde se toca cada casa
  (vista de cima, pela rocha, com o alcance da face 4; todo «não se toca» é a rocha, nunca o alcance); a solução mais curta e todos os caminhos
  mínimos; as pistas necessárias e as armadilhas; ninguém preso; a sorte e o custo de testar (o plano ao acaso, o andarilho, o «um por um», o
  explorador).
- **Não conferido** (as salas não existem): o 3D (a colisão, a altura das grades e dos ganchos, o arco de verdade do arremesso), a leitura no PC e
  no celular, a frase e a luz. Quando cada sala for feita: o bloco colado nela, o verificador dela, `verify_colisao --sala`, o `tsc` e o build,
  e o jogo no navegador (a solução e os erros principais).
