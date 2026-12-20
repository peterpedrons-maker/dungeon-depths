# Capítulo 4 · Troca · os puzzles (projeto do `enigmista`): s1 «Pedra Solta», s2 «A Obra Parada» e o motor da Troca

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
Nenhuma exigida, nenhuma frase. O glifo EM VEZ DE da face acende quando a 1ª troca acontece (o ensino de glifo do motor, como o DE NOVO no 1º
eco). Para o `tools/verify_c4_vocabulario.mjs`, quando o capítulo 4 tiver salas: `{ sala: 's1 Pedra Solta', mostra: [...m('efeito', 'trocar')],
exige: [] }`.

### 1.7 O que se vê de onde
- **Da chegada:** a pedra na fenda, os dois berços vazios (o colar à vista), a cabine atrás. Com a fenda aberta, só o penedo (de propósito).
- **Do chão de rocha:** o fosso de parede a parede, os dois buracos da passarela (o colar quadrado), o tablado, a pedra no berço da beira, o
  tambor na base de coluna, os berços vazios (a1, a2) e o encaixe redondo vazio (r2), a porta do oeste lá no fundo. **Não** a chegada.
- **Da passarela e do tablado:** o mesmo, e o chão de rocha de volta (do tablado se alcançam todas as pedras: quem desfizer a ponte depois de
  passar a refaz dali).

### 1.8 O orçamento (planta §7)
A s1 não tem gema, furo, folha, eco nem pergunta: é a chegada (a viagem e o cartão «QUATRO · O Nome» são da passagem P, do motor). **Força 0**
para o Escrivão. **No corredor s1 → s2** (os 4 m da y 92 do mundo, da porta oeste da s1 à porta leste da s2): **a pergunta q19, MENTIRA**
(`story/quiz.ts`; as opções do roteiro: mentira · boato, verdade, dúvida; o texto é do `narrador`).

### 1.9 A ficha da régua
- **Tipo:** introdução da face (a 1ª da Troca).
- **A ideia (I = 2):** caem «as duas casas têm de estar à vista ao mesmo tempo» e «trocar pede duas coisas»; o uso novo: a pedra que fechava o
  caminho é a que faz a ponte.
- **Obviedade (O = 2):** (a) papel: não (não há texto); (b) toda peça como parece: não (o obstáculo da chegada é a pedra que falta); (c) regra
  escrita: nenhuma; (d) «qual combinação?»: não, é um caminho.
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
