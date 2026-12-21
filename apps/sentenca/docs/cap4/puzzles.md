# Capítulo 4 · Troca · os puzzles (projeto do `enigmista`): s1 «Pedra Solta», s2 «A Obra Parada», s3 «Colunas Deitadas», s4 «A Nave», s6 «Por Cima das Casas» e o motor da Troca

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
