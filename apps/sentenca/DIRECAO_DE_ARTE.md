# Direção de arte — Masmorra do Dado

> Para a sessão principal (motor e arte). Objetivo: um visual com **identidade e intenção**, que não pareça gerado.
> A "cara de IA" quase nunca vem da técnica. Vem da **falta de decisões**: tudo feito do mesmo jeito, com a mesma intensidade, em todo lugar.
> Este documento troca isso por regras. Capturas de como o jogo está hoje: `docs/arte/antes-sala1.png`, `antes-sala6.png`, `antes-sala8.png`.

---

## 1. O diagnóstico (capturas de 10 salas, versão do site)

**O que já funciona e deve ficar:**
- A paleta fixa com o pontilhado e o contorno: o "pixel crocante" tem personalidade.
- **O dado** é a melhor peça do jogo: corpo escuro, filetes de ouro, cantoneiras, o rosto. Parece desenhado por alguém. **Ele é a régua de qualidade.**
- A luz quente das tochas contra a pedra fria.

**O que denuncia "gerado":**
1. **Uma textura para tudo.** Parede, teto e piso com o mesmo tijolo procedural, repetido sem variação.
2. **Salas-caixa.** Paredes retas, sem rodapé, cornija, arco, nicho, batente grosso, degrau. Nada diz que alguém construiu aquilo.
3. **Objetos da mão enormes e flutuando.** O dado e o giz ocupam quase metade da tela, sem mão nem braço, e com **muito mais detalhe** que a parede ao lado.
4. **Luz plana.** Quase nada projeta sombra; colunas e braseiros não "pousam" no chão; pouco contraste entre claro e escuro.
5. **Poeira uniforme.** Pontinhos brancos iguais flutuando na tela inteira, em todas as salas.
6. **Nada conta história.** Sem objetos de quem passou por ali, sem marcas de uso, sem fuligem, sem desgaste.
7. **Interface com fonte padrão** do navegador (o texto de controles), diferente da fonte do diário.

---

## 2. Os pilares (as decisões que guiam todo o resto)

1. **A Casa é velha, foi construída e foi usada.** Toda superfície mostra **quem fez** (pedra cortada, encaixe, arco) e **quem passou** (desgaste, fuligem, riscos).
2. **A luz conta para onde ir.** O olho vai primeiro para o que importa: a escrita, o braseiro, a porta. O resto pode ficar no escuro.
3. **Pouca coisa, bem escolhida.** Melhor três objetos com motivo do que trinta espalhados. Nada aparece "porque sim".
4. **O dado é a régua.** Nenhum objeto do mundo tem mais ou menos detalhe que o dado. Mesmo cuidado, mesma escala de pixel.
5. **Escrita é sagrada.** Os glifos são a coisa mais legível da tela, sempre: contraste, nitidez e luz neles em primeiro lugar.

---

## 3. Referências (para clima e regras, nunca para copiar)

| Jogo | O que olhar |
|---|---|
| **Lunacid** | 3D em pixel com paleta curta; salas com marco próprio; escuro de verdade |
| **Dusk** | texturas de baixa resolução com densidade constante; arquitetura simples mas "construída" |
| **Signalis** | luz e cor com intenção (uma cor forte por ambiente); interface integrada ao mundo |
| **The Witness** | composição: cada lugar tem um ponto de interesse claro e linhas que levam o olho |
| **Return of the Obra Dinn** | o quanto uma paleta mínima aguenta quando a forma e a luz são bem decididas |

**Tarefa 1:** montar um painel com 10 a 15 capturas desses jogos (só para uso interno) e escrever embaixo de cada uma **uma frase** do que se quer tirar dela.

---

## 4. Regras por elemento

### 4.1 Cor (roteiro por capítulo)
- **Uma cor forte por ambiente, o resto neutro.** No capítulo 1 (Fogo), a cor forte é o **laranja da chama e da escrita acesa**; a pedra fica entre cinza frio e marrom dessaturado.
- **Quente = vida e escrita; frio = vazio e passado.** Salas resolvidas ficam um pouco mais quentes (já existe o "estágio" da Casa).
- **Roteiro de cor do capítulo 1:** o Poço e o Vestíbulo frios e cinzentos; as salas das lousas em pedra mais quente; os respiros com uma segunda cor de apoio (o verde da água no pátio da cisterna, o azul-escuro do céu no claustro); a Biblioteca com o ocre do papel.
- **A LUT pode mudar por capítulo**, mas não por sala. Dentro do capítulo, varia a luz, não a paleta.

### 4.2 Luz e sombra
- **Toda chama acende o seu pedaço da sala e faz sombra** (`DESIGN.md` §64 e §66): as chamas mais perto do jogador ganham luz com sombra de verdade; a luz principal da sala (a fresta da lua, a chama do nicho) também. A oclusão de ambiente escurece cantos, o pé dos objetos e o vão embaixo de mesas e camas.
- **Sombra de contato em tudo que toca o chão**: braseiros, colunas, pedras, o dado pousado. Pode ser um disco escuro pontilhado embaixo do objeto. Sem isso, as coisas flutuam.
- **Escuro de verdade.** Entre as poças de luz, o fundo cai quase no preto da paleta. A névoa serve para **profundidade**, não para clarear tudo.
- **Poça de luz no chão** embaixo de cada tocha e braseiro (decalque aditivo suave), mais forte perto e sumindo rápido.
- **A escrita recebe luz.** Toda frase de puzzle tem uma fonte de luz que a ilumina de leve, mesmo quando a sala é escura.

### 4.2b A luz do capítulo 4 em diante (o céu some, a luz fria é LÍQUIDO + CRISTAL; `DESIGN.md` §239.2 e §248)
A mudança acontece na descida 3→4 (a cabine do poço) e vale para toda sala do capítulo 4 em diante:
- **O céu dos furos deixa de ser a luz do lugar.** No capítulo 4 só os seis furos da face 6 trazem céu, e cada um é um poço comprido com uma
  mancha pequena embaixo (nunca a luz principal de uma sala de puzzle); do capítulo 5 em diante não há furo nenhum. Nada de luz de fora
  «de enfeite» (frestas, janelas para fora, pátios): lá embaixo não há fora.
- **A luz fria é o LÍQUIDO QUE BRILHA e o CRISTAL** (pedido do Pedro, 20/12; a verdade de autor em `HISTORIA.md` B12, que o jogo nunca diz: é a
  luz da estrela que caiu, que desce com a água). **Líquido embaixo, cristal em cima:** o líquido sai das rachas e ESCORRE de verdade pela pedra
  (o fio que corre devagar, os bolos de luz descendo nele, as contas paradas onde ele junta), pinga das pontas e JUNTA em poças (a poça respira
  devagar, a beirada mais clara); onde ele pinga do alto ou secou, cresce o CRISTAL: cachos de cristal bruto nas rachas do teto, nos capitéis,
  nas cornijas, na boca de uma racha alta, e uma crosta miúda na linha d'água que baixou. Sempre em LUGARES com motivo (de onde a água vem, onde
  ela para), nunca pontos soltos espalhados. Uma sala tem no máximo UMA luz fria de verdade (uma `kit.light` verde-cobre junto do cacho maior ou
  da poça, alcance 6 a 8 m); o resto é brilho próprio (opaco, sem luz) e o banho frio do capítulo.
- **O cristal não é gema** (`docs/cap4/textos.md` §10): VERDE-COBRE (os quatro tons do verde da paleta do capítulo, chapados: misturado, ele
  cai nos cinzas da água), BRUTO (prismas de cinco ou seis faces tortas, a ponta fora do eixo, uns quebrados; nunca lapidado), em CACHOS (um
  maior e os menores em volta, nunca um sozinho), nasce da rocha, não se pega, NUNCA pisca (no máximo um pulso muito lento e fraco). A gema é
  ciano, lapidada, pisca, sozinha num nicho. O maior cristal do capítulo fica para a s14 («a que vaga»); nenhum cristal no Arquivo (s12).
- **O fogo é a ÚNICA luz quente.** Braseiros, tochas, o fogo do dado e a lanterna de quem passa. A pedra perto do fogo vai para os mornos da
  paleta; longe dele, tudo é cinza-terra e verde-frio. Por isso o fogo que o jogador acende pesa mais aqui do que em cima: uma sala do
  capítulo 4 começa escura e fria, e esquenta só onde ele acendeu.
- **Gramática intacta:** a brasa nos soquetes, o dourado da escrita acesa, o marfim das frases apagadas e a cal verde-limão não mudam. A luz fria
  NUNCA ACENDE NADA (nem fogo, nem frase, nem soquete); fica a 1,3 a 1,5 m ou mais de toda casa (o ✕ da Troca é verde), escrita, lousa ou soquete,
  nunca no caminho dos arremessos nem acompanhando o caminho do puzzle, nunca tapando o que se vê de onde; o verde dela (frio, chapado em degraus)
  não se confunde com o verde-limão da cal: se uma sala precisar de cal, ela sai de perto. No ESCURO da Casa ela apaga junto.
- **Desgaste com causa:** líquido e cristal só onde há água (o líquido nunca na pedra seca do alto; o cristal no alto só onde a água pinga ou
  secou), mais denso quanto mais fundo; a cantaria do templo é molhada e gasta; a umidade sobe do chão.
- **O desenho** (`src/scene/luzfria.ts`, `DESIGN.md` §248): `cacho` (o cacho de cristal numa superfície), `crosta` (a fileira miúda de onde
  ele secou), `fio` e `fioColuna` (o líquido que escorre, na parede ou seguindo a pedra curva de um fuste), `poca` (a poça pequena); as poças
  grandes são a `superficie` da água (`agua.ts`) com as cores dele (`pocaQueBrilha`), e as gotas o `gotejo` com a cor dele (`corLiquido.gota`).
  Dois desenhos por sala, pixel art no shader (a grade de 64 px por metro no líquido; os tons chapados no cristal).

### 4.2c A rocha do capítulo 4 (paredes e tetos; `DESIGN.md` §248)
- **A rocha é sedimentar, em ESTRATOS** (`rochaEstratos`, `rocha.ts`): camadas de espessuras diferentes, cada uma o seu tom e o seu grão; as duras
  saem e fazem saliência (a beirada clara em cima, a sombra embaixo), as moles recuam; as JUNTAS em pé partem cada camada em blocos (desencontradas
  de uma camada para a outra, tortas, às vezes só até a metade), as quinas lascadas, umas fraturas longas, a umidade que escorre das juntas com o
  sal claro em cima. 256 px por 4,8 m (a régua de sempre, ~53 px/m) e a VARIAÇÃO GRANDE no shader (`rochaMacro`): a repetição não se vê.
- **O teto não é plano** (`tetoRocha`, `c4kit.ts`): a rocha sobe do teto da sala em saliências em degrau (os planos de acamamento vistos de
  baixo), presa rente às paredes, aos blocos que vão até o teto e aos pontos onde algo pende; NUNCA desce abaixo do teto da sala (a colisão, a
  mira e o que se vê de onde não mudam). Lá em cima a luz da sala não chega: a malha leva a luz pintada (a face pela inclinação, o fundo das
  cavidades mais escuro) e o «rebate» fraco (a luz que volta do chão), que apaga no escuro da Casa. Na nave, o teto do TEMPLO (a laje de
  cantaria em cima dos arcos) acaba quebrado em dente, e dali a abóbada caiu: a rocha em cima dos arcos, que ficam de pé como nervuras.

### 4.3 Texturas e escala de pixel
- **Densidade constante:** um mesmo número de pixels de textura por metro em tudo: **107 px por metro no PC, metade no celular** (`DESIGN.md` §266). Parede, braseiro, porta, dado e mão, todos na mesma régua. Medir e corrigir o que destoa.
- **Toda textura nasce com ALTURA** (§266): quem pinta a cor pinta a fundura junto (`pedra.ts`, `coisas.ts`); o relevo e a luz fazem o resto. Nada de sombra forte pintada
  por cima. Peça lisa não existe: a cor sozinha vira madeira, ferro ou pedra no shader (`materia.ts`); se a matéria sair errada, diga em `userData.materia`.
- **Parede nenhuma encontra o chão numa linha limpa** (§267): sala nova roda `node tools/bake_pe.mjs` depois de pronta, e a terra e o cascalho entram onde não há peça de puzzle.
- **Escuro não é preto** (§268): na foto da entrada, a sala se lê inteira (a forma dos blocos, os cantos), e a chama e a escrita continuam o mais claro do quadro. Canto morto ganha uma luz com dono:
  velas no chão (capítulo 3), um broto de cristal (capítulo 4; lá fogo só o do dado, fora a cidade). `velas.ts` escolhe o lugar. Toda água tem fundo (`leito.ts`).
- **Pelo menos 3 materiais de pedra por sala**: o bloco da parede, a pedra lisa do chão e a pedra trabalhada (batentes, colunas, molduras da escrita). Nunca o mesmo tijolo em parede, teto e chão.
- **Teto próprio:** abóbada, vigas ou pedra grossa irregular, mais escuro que a parede.
- **Variação por bloco:** cada bloco com leve variação de tom e de borda (gasta, lascada). A repetição a cada metro é o que mais denuncia o procedural.
- **Objetos soltos na mesma régua** (`DESIGN.md` §247): pedras, lascas, blocos caídos, tambores, fustes e colunas têm o UV em METROS como as
  paredes (`caixaM`, `uvMetros`, `uvCilindro` no `c4kit.ts`), nunca o ladrilho inteiro numa face de 20 cm nem esticado num cilindro de 7 m. As
  coisas que se pegam e se trocam são BLOCOS com as arestas chanfradas e uma quina lascada (`blocoGeo`), na textura própria delas (sem junta), nunca
  uma caixa lisa; a madeira tem veio e o veio segue a peça (deitada ou em pé).
- **Nada se atravessa** (§247): corda, corrente ou vara nunca passa por dentro de uma pedra; o que pende de um gancho pende de uma argola presa num
  grampo, embaixo do gancho, num vão livre (num prato de balança com coisa pendurada no meio, o ESTRIBO, não as quatro varas); pedra assenta no
  berço ou no prato, peça encosta na parede sem entrar nela; corrente que sobe com uma coisa CORRE (não estica). Antes de entregar uma sala, uma
  captura de perto de cada balança, de cada gancho e de cada casa com a coisa dentro, nos estados de começo e resolvido.

### 4.4 Decalques à mão (a camada que tira a cara de gerado)
Por cima do procedural, **colocados à mão, sala por sala**, com motivo:
- **fuligem** acima de cada tocha e braseiro (mancha escura para cima);
- **umidade e limo** nos cantos de baixo e onde haveria água;
- **rachaduras** perto de portas e de pontos de peso;
- **desgaste** no chão, no caminho entre a entrada e a porta (pedra mais lisa e clara);
- **riscos de giz** dos condenados: contagens, desenhos tortos, um nome riscado (nunca parecido com glifo);
- **entulho pequeno** nos cantos, não no caminho.
Regra: **cada decalque tem um porquê.** Se não dá para dizer por que está ali, sai.

### 4.4b Os murais e os relevos com figura (o traço do Contador)
Todo desenho de parede com figura (o que ensina uma palavra, o que conta uma história) usa **o traço do mural do Contador** (`DESIGN.md` §229;
`src/scene/muralgiz.ts`, `src/scene/murais.ts`, `src/scene/achados.ts`), o mesmo da tela de carregamento:
- **gente de verdade** (`DESIGN.md` §324, `src/scene/muralgente.ts`): a mesma dos filmes do Contador, corpo inteiro num bloco só, com roupa, cabelo
  e rosto, em tons lisos (nunca o grão pontilhado, que na parede chuvisca) e com contorno; nunca mais o boneco de linha;
- **as coisas da Casa com o desenho delas**: o braseiro (o pé, a haste com o nó, a bacia com a faixa riscada, as três línguas de fogo; apagado,
  só os carvões), o livro, a chave, o sino, a porta, a tábua de escrita;
- **a faixa de dente de serra** em cima e embaixo do painel (nunca uma moldura em volta de uma palavra: essa é a marca de CONFIRMADO);
- **o giz feito à mão** (quadradinhos, tremor, ponta que afina), numa laje lisa e escura; os relevos continuam talhados (o sulco embaixo do traço);
- **o tom**: 0,74 nas paredes (perto de uma tocha a cal inteira lê como escrita acesa); **o tamanho**: 120 px por metro, o traço comum com
  3 px; uma figura de pé tem 0,6 m ou mais; o que fica alto ou longe ganha um painel maior, não um traço mais fino.
O que cada desenho MOSTRA (as figuras, as contagens, a ordem, as posições que a sala usa para os rótulos) é do puzzle e do narrador: muda o
desenho, não o conteúdo. Mural novo (capítulo 4 em diante) já nasce aqui.

### 4.5 Arquitetura (um kit de peças)
Montar as salas com um kit modular, para todas parecerem **construídas**:
- rodapé e cornija em toda parede;
- **batentes grossos** nas portas (a parede tem espessura) e um degrau de soleira;
- **colunas com base e capitel**, nunca um paralelepípedo;
- **arcos** nas passagens e nos nichos;
- **nichos** nas paredes (vazios ou com um objeto);
- **abóbada ou vigas** no teto;
- **desníveis**: degraus, plataformas, rampas.
E quebrar a caixa: alcovas, salas em L, rotunda, fosso, claustro (as formas já combinadas em `PUZZLES_PROPOSTAS.md` §2).

### 4.5b A argola = a porta que JULGA (Pedro, 20/12; `DESIGN.md` §245)
- **Toda porta em que a Casa julga** (o jogador tem de «Tentar abrir»; se errou, a Casa recusa e a sala volta ao começo) leva **a argola**: a
  aldrava de ferro (roseta pregada, argola pendurada, batedor embaixo), uma peça só e igual em todas (`src/scene/argola.ts`). **Porta que abre
  sozinha** quando o puzzle está resolvido **nunca** leva argola, e a argola nunca vira enfeite em outra parede, grade ou móvel.
- O arco de baixo da argola e o ponto do batedor são **ferro polido pela mão** (muitos bateram ali antes): um claro frio e fosco, com um fio de
  luz própria para ler na penumbra (o escuro do capítulo 4 e o escuro da Casa). Não é o dourado da escrita acesa nem a brasa do acendível.
- Nas portas do `buildDoor`, ela pende do pé do medalhão de ferro da laje (a runa vermelha fica onde está); numa folha clara (a laje de pedra
  lavrada de um muro) vai com a **chapa** escura atrás; numa porta-painel, fora do painel (embaixo e do lado da fechadura), para não ler como
  peça dele. Ela se move com a folha (sobe, desce, gira).

### 4.6 Marco e composição
- **Cada sala tem um marco**: uma coisa única que a identifica de longe e na lembrança (a tela de pedra furada da sala 12, a cisterna, a viga do claustro, as nove colunas da sala 5).
- **Ao entrar, o olho vai primeiro para o puzzle.** Linhas da arquitetura e a luz levam à escrita ou ao elemento principal.
- **Fugir da simetria perfeita.** Uma coluna rachada, um nicho vazio de um lado só, uma tocha apagada. Simetria total é outro sinal de gerado.

### 4.7 Objetos que contam história
Poucos, com motivo, ligados à história dos condenados:
- uma tigela e um toco de vela num canto;
- um cobertor dobrado num nicho;
- correntes presas na parede;
- um caderno fechado (dos que não se pegam);
- um par de sapatos gastos;
- uma pilha de dados de pedra quebrados.
Nada de esqueletos nem sangue (o tom é melancólico, não de terror).
**Nada de RPG**: o jogo não tem inventário nem combate. Sem armas, escudos, poções, equipamento, moedas, tesouro, chaves soltas, boneco de treino
ou ferramentas de ofício. Só objetos do dia a dia de quem esperou na Casa (ver `DESIGN.md` §63).

### 4.8 Partículas
- **Só com motivo:**
  - **brasas** subindo das chamas;
  - **poeira só dentro de feixes de luz** (o poço, frestas);
  - **pó de giz** onde há escrita de condenados;
  - **gotas** onde há umidade.
- **Tirar a poeira uniforme** da tela inteira.
- **Como ficou** (`DESIGN.md` §100): a poeira é **fina** (um pixel da imagem do jogo por grão, muitos, cada um cintilando no seu tempo; não
  bolinhas de 2 × 2) e o feixe de luz **se vê no ar**, fraco, desfeito em degraus pelo pontilhado. Entraram também, sempre com motivo: a
  **fumaça** de toda tocha, a **poeira da pancada** do dado, as **brasas** do arremesso de Fogo e as **fagulhas** de quando o fogo pega, o
  **pó que cai do teto** quando uma sala se resolve, e a **névoa** só nos lugares abertos, sempre acima da cabeça.
- **Regra dos feixes e da vida**: nenhuma luz cai em cima de UMA coisa de puzzle (viraria pista falsa); nenhum feixe passa na frente do que se
  lê; os bichos (rato, morcego) ficam sempre longe, sem som, e aparecem de vez em quando, nunca em laço.

### 4.9 Objetos da mão (viewmodel)
- **Diminuir ~40%** e **descer** na tela: o dado no canto de baixo à direita, ocupando no máximo ~15% da altura.
- **Uma mão em pixel** segurando, com manga de tecido, no mesmo estilo e densidade do resto. Um leve balanço ao andar e um "peso" ao parar.
- O **giz não aparece no capítulo 1** (o jogador ainda não o tem). Quando aparecer, na mão esquerda, menor ainda.
- O dado continua sendo o protagonista: a mão é simples, escura, para ele brilhar.

### 4.10 Personagens e cenas
- O **Escrivão** segue a folha de referência já aprovada. Regra geral: **silhueta legível primeiro**, detalhe depois.
- Nas cenas, **enquadrar como um pintor**: um ponto de luz, o resto em penumbra.

### 4.11 Interface e tipografia
- **Uma fonte só**, a fonte em pixel do diário, em **todo** texto: controles, legendas, avisos, créditos. Nenhuma fonte padrão do navegador.
- **Ícones desenhados à mão** no mesmo estilo (nota musical, reiniciar, informação, tela cheia), com moldura de pedra ou couro, nunca o quadradinho padrão.
- **Dica de controles** só no começo, curta e em duas linhas no máximo, sumindo sozinha (já existe; trocar a fonte e diminuir).

### 4.12 Movimento e câmera
- Balanço da cabeça discreto; um **pequeno pó** no pé ao pousar de um degrau.
- **Portas com peso**: pedra que arrasta, um tranco no fim, poeira caindo.
- O **dado vivo** (já existe) é a referência de animação: tudo que se mexe deve ter essa intenção.

---

## 5. Lista do que evitar (a "cara de IA")
- [ ] a mesma textura em parede, teto e chão
- [ ] repetição visível da textura a cada metro
- [ ] sala-caixa sem rodapé, arco, batente ou desnível
- [ ] simetria perfeita
- [ ] objeto flutuando (sem sombra de contato)
- [ ] tudo igualmente iluminado; nenhum preto de verdade
- [ ] tudo brilhando (bloom em excesso)
- [ ] partículas uniformes sem motivo
- [ ] objetos com detalhe diferente do resto (mais nítidos ou mais borrados)
- [ ] decoração espalhada sem razão
- [ ] fonte ou ícone padrão do navegador

Toda sala nova passa por esta lista antes de entrar no jogo.

---

## 6. O quadro de estilo: uma sala acabada primeiro

Em vez de melhorar tudo um pouco, **levar UMA sala ao acabamento final** e tirar dela as regras para as outras.

**Sala escolhida: a 3 (A Lousa).** É pequena, tem escrita, lousas, braseiros e o dado de pedra: cobre quase todo o vocabulário visual do capítulo.

**Passos:**
1. **Referência:** o painel da Tarefa 1 e uma frase do clima da sala ("um corredor baixo onde alguém ensinava a contar").
2. **Arquitetura:** abóbada baixa, rodapé, batentes grossos, as duas colunas com base e capitel, um nicho.
3. **Materiais:** três pedras diferentes (parede, chão, pedra trabalhada das lousas), na régua de 32 px por metro.
4. **Luz:** o braseiro do nicho alto como luz com sombra (é ele que joga a sombra do jogador para a frente: a pista do puzzle); os outros três sem sombra; poças de luz no chão; o resto no escuro.
5. **Decalques:** fuligem acima dos quatro braseiros, desgaste do caminho até a porta, riscos de giz de um condenado contando dias perto da lousa 1.
6. **Objetos:** uma tigela e um toco de vela no nicho; o dado de pedra meio enterrado, com sombra de contato.
7. **Partículas:** brasas nos braseiros e poeira só no feixe do braseiro alto.
8. **Mão e dado** no tamanho novo; interface na fonte do diário.

**Como saber que ficou bom (critérios de aceitação):**
- capturas lado a lado com as referências, sem que a sala destoe delas;
- a lista da §5 inteira sem nenhum item marcado;
- alguém que não conhece o jogo consegue dizer, em 5 segundos, **para onde ir** e **o que é importante** na sala;
- mostrar a duas ou três pessoas de fora e perguntar só: "isto parece feito por uma pessoa?".

Depois que a sala 3 passar, as regras que saírem dela entram aqui (atualizando este documento) e valem para as outras salas.

---

## 7. Ordem de trabalho sugerida
1. Painel de referências (Tarefa 1).
2. **Viewmodel** (mão, tamanho) e **interface** (fonte, ícones): é o que aparece em toda tela e muda a impressão na hora.
3. **Tirar a poeira uniforme** e pôr **sombra de contato** em tudo: barato e com efeito imediato.
4. **Quadro de estilo da sala 3** (§6).
5. Kit de arquitetura e de materiais a partir dela.
6. Passar as salas 1 a 11 pelo kit, uma por uma, com a lista da §5.
7. Salas novas já nascem no padrão.

---

## 8. Notas técnicas (para o motor atual: Three.js, LUT, contorno, pontilhado)
- **Sombra:** (atualizado, `DESIGN.md` §64 e §66) toda tocha e braseiro pode ter sombra; as mais perto ganham luz com sombra de verdade, quantas e com que nitidez a opção **Sombras** decide (Altas: 4 chamas, mapa 512, borda suave; Médias: 2; Baixas: 1, borda dura; Desligadas). A luz principal de algumas salas (a fresta da lua, a chama do nicho) também faz sombra. Mais a **oclusão de ambiente** no pós-processo.
- **Sombra de contato:** um plano com textura de disco pontilhado embaixo de cada objeto (barato, sem custo de luz).
- **Decalques:** planos finos encostados na superfície com `polygonOffset`, ou uma segunda camada de textura por parede (`decals` por sala, posições à mão no módulo da sala).
- **Densidade de texel:** calcular o `repeat` das texturas pelo tamanho real da superfície (`metros × 32 px`), em vez de um repeat fixo.
- **Variação por bloco:** no gerador procedural, sortear tom e desgaste **por bloco** com uma semente por sala; nunca a mesma semente em todas.
- **Kit de arquitetura:** funções no `Kit` (`kit.rodape`, `kit.arco`, `kit.batente`, `kit.coluna({base, capitel})`, `kit.nicho`, `kit.abobada`), usadas por todas as salas e pelo construtor `fire.ts`.
- **LUT por capítulo**, a luz e a névoa por sala.
- **Desempenho:** tudo isso cabe no celular se a sombra for de uma luz só, os decalques forem poucos e as partículas, locais.

---

## 9. Da borda ao centro do dado: o caminho visual dos capítulos
**Decidido pelo Pedro:** a Casa fica DENTRO do dado. No capítulo 1 o jogador está na **borda**, perto da superfície: por isso há
catacumbas construídas e **buracos que dão para fora** (os furos das faces, os pontos do dado: o Poço do começo é um deles). A cada
capítulo ele desce **rumo ao centro**, e o lugar fica **mais cru, com cara de caverna**, menos catacumba. (A história e os nomes ficam com o
`narrador`; aqui é só o que se VÊ.)

A regra que atravessa todos: **quanto mais fundo, menos mão humana e menos luz de fora.** A borda foi construída e usada; o centro nunca foi.

| Capítulo (face) | Onde, no dado | Arquitetura | Materiais e cor | Luz | Objetos e sinais de gente |
|---|---|---|---|---|---|
| **1 · Fogo** (hoje) | a borda, logo abaixo da face | catacumba construída: cantaria, abóbadas de aresta, arcos, colunas, nichos, portas com batente | pedra cinza fria e marrom dessaturado; o laranja da chama e da escrita | tochas e braseiros; **luz de fora** caindo pelos furos (o Poço, frestas, o pátio da cisterna, o claustro) | muitos: bancos, mesas, camas, marcas de giz, os que esperaram |
| **2 · Peso** | ainda perto da borda | construída, mais pesada e mais baixa: pilares grossos, vigas de pedra, rampas e plataformas (o peso desce) | pedra mais escura e úmida; segunda cor: o cinza-azulado do ferro e das correntes | ainda há furos, mais estreitos e raros; mais tochas | menos móveis; ferragens, contrapesos, correntes |
| **3 · Eco** | meio caminho | a construção começa a ceder: paredes **meio talhadas na rocha**, galerias longas e altas (para o eco), escadas escavadas | metade cantaria, metade rocha bruta; o azul-escuro do vazio | quase nenhuma luz de fora: os furos viram poços compridos e estreitos, com um céu pequeno lá em cima | poucos; o que ficou está quebrado ou caído |
| **4 · Troca** | abaixo do meio | **cavernas** com trechos construídos isolados (um arco, um piso de lajes no meio da rocha) | rocha bruta, veios minerais; uma cor estranha de apoio (o verde-cobre das trocas) | só fogo que o jogador acende e brilhos minerais | quase nada: só o que alguém trouxe de muito longe |
| **5 · Deslizar** | perto do centro | caverna lisa, gasta por algo que escorrega: rampas naturais, poços, lâminas de pedra polida | pedra polida e escura, quase espelho; reflexos frios | muito escura; a luz desliza junto (poças, reflexos) | nenhum móvel; só marcas de giz e as folhas dela |
| **6 · Atravessar** | a casca do centro | fendas, paredes finas que se atravessam, formas que não foram feitas por mão nenhuma | rocha quase sem textura, poucas cores; o branco da escrita volta a mandar | quase nenhuma; a escrita é a luz | nenhum |
| **7 · O veredito** | o centro | a sala do Juiz: **parede lisa, sem ajuda**, nada construído e nada escavado; de lá o jogador sobe pela **mesma luz do poço** do começo | liso, sem paleta de pedra | uma luz só, a do poço | nenhum |

Como aplicar (para todo capítulo novo):
- **A LUT muda por capítulo** (§4.1): a paleta fica mais curta e mais escura conforme se desce; o laranja do fogo continua o mesmo em todas (é a
  chama que o jogador carrega).
- **O kit de arquitetura vai trocando de peças**: cantaria e abóbada (cap. 1 e 2) → cantaria que se mistura com rocha (3) → rocha com trechos
  construídos (4) → rocha polida e fendas (5 e 6) → liso (7). Para isso, `arch.ts` ganha, quando o capítulo 3 chegar, um gerador de **rocha bruta**
  (paredes irregulares, teto de caverna, chão com desnível) no mesmo pixel e com o mesmo relevo das peças de hoje.
- **A luz de fora some aos poucos**: no capítulo 1 os furos são a luz principal de várias salas; do 2 ao 4 eles ficam mais raros, mais
  estreitos e mais compridos (um céu cada vez menor lá em cima); do 5 em diante (o centro), não há furo nenhum.
- **Os 21 furos (decidido pelo Pedro, `HISTORIA.md` e `DESIGN.md` §69):** em todo o jogo há **exatamente 21 furos REDONDOS de luz nos tetos**, os
  pontos do dado (1+2+3+4+5+6), e o **Poço** do começo é o do UM. Só os redondos contam: frestas, pátios, janelas e o claustro não. Todos com a mesma
  cara (um buraco redondo no teto, com luz lá em cima), para o jogador saber o que contar. Divisão (decidida com o Pedro, `DESIGN.md` §73):
  capítulo 1 = faces 1, 2 e 3 (6 furos); capítulo 2 = face 4; capítulo 3 = face 5; capítulo 4 = face 6; do 5 em diante, nenhum.
  Quem mexer numa sala com furo redondo atualiza a contagem.
  **Como ficam** (`DESIGN.md` §73): um furo por sala, solto no teto, e as faces só aparecem no MAPA, juntando as salas de cada grupo (no teto
  de uma sala só, o desenho entregava fácil demais o dado). Todos com o mesmo aro de pedra lavrada (`src/scene/skyhole.ts`); nenhum ilumina o
  que é de puzzle. O capítulo 1 está feito (`DESIGN.md` §73, passo 4): o Poço; a Lousa e o Fio; a Cisterna, a Biblioteca e os Banhos.
- **Os objetos rareiam** (§4.7 continua valendo: só o dia a dia, nada de RPG): a borda foi habitada; o centro, nunca.
- **Packs de modelos para os capítulos fundos: adiado** (decisão do Pedro: primeiro fechar o capítulo 1). Já foram vistos, todos CC0, no
  OpenGameArt, e nenhum agradou: Masmorra modular 2 (Fertile Soil, sem textura), Ruínas e Caverna Pro (3TD), Minas e caverna (loafbrr),
  estalactites sem textura (agdg), a mina do rubberduck (com baú e moedas), os kits da Kenney e a masmorra da Quaternius (cor chapada, estilo
  desenho animado) e um esgoto de concreto. Ficaram sem olhar, porque a rede da sessão não abria os sites: as rochas escaneadas do Poly Haven
  (CC0) e os packs estilo PS1 do itch.io (a maioria pede crédito).
- O que é **gramática de puzzle** (frases, braseiros, lousas, soquetes, tochas das constelações) mantém a mesma cara em todos os capítulos, para o
  jogador nunca ter de reaprender a ler.

**Visual aprovado dos capítulos 2 a 6** (mockups mostrados ao Pedro, aprovados como direção; a LUT de cada capítulo sai daqui):

| Capítulo | Cara | Cores que mandam | Paleta |
|---|---|---|---|
| **2 · Peso** | pedra molhada, pilares grossos, vigas, o poço de contrapeso | verde-cinza da pedra úmida, ferro azulado, ferrugem | ~42 cores |
| **3 · Eco** | metade cantaria, metade rocha | o azul-escuro do vazio | ~33 cores |
| **4 · Troca** | caverna com pedaços construídos soltos (um arco no meio do nada) | cristais verde-cobre | ~30 cores |
| **5 · Deslizar** | rocha polida, **poças-espelho de verdade** | violeta frio | ~25 cores |
| **6 · Atravessar** | lâminas finas de rocha | quase sem cor: **a escrita branca é a luz** | ~22 cores |

- **O laranja do fogo é o mesmo em todos** (e o dourado da escrita acesa também): são as entradas da LUT que nunca saem.
- **Rocha bruta por código**: uma caixa deformada por ruído, com faces chapadas (normal por face, sem suavizar), na mesma textura em metros e no
  mesmo relevo das peças de `arch.ts`. Isso dispensa os packs de modelos da linha acima: modelo novo só para personagem novo, e a escada das
  formas (§10) dispensa até isso.

---

## 10. Os personagens: a escada das formas
**Decidido pelo Pedro** (a história é do `narrador`, em `HISTORIA.md`; aqui é só o que se VÊ). Quem fica na Casa perde a língua em camadas
(português → só glifos → só números → só as marcas → silêncio) e, junto com a língua, **perde a forma**: o que sobra de cada um vira **escrita**
(pontos, linhas e molduras, a língua dos Contáveis). **Quanto mais antigo, menos corpo e mais escrita.** É a mesma regra do §9 (quanto mais fundo,
menos mão humana) aplicada às pessoas: o Contador mora no meio do caminho (cap. 3), o Juiz no centro (cap. 7).

| Degrau | Quem | Fala | Forma | Feito de | Onde |
|---|---|---|---|---|---|
| 0 | o jogador (condenado) | a própria língua | humano; **nunca se vê** (só a sombra, §6) | | todo o jogo |
| 1 | **ela, o Escrivão** (6ª) | só glifos | corpo ainda humano (manto, mãos, o andar); o **rosto já foi**: escuro no capuz, dois olhos quadrados acesos, já um glifo | o modelo de hoje (`public/models/escrivao.glb`, `src/scene/scribeRig.ts`) | caps. 1 a 7 |
| 2 | os **ecos mudos** (2º a 4º) | nada | vultos de gente feitos de **pontos de luz** (poeira acesa) repetindo um gesto antigo; mal se vê que foram gente | pontos | cap. 3 (o coro de ecos) |
| 3 | o **Contador** (5º) | só números | uma figura de **riscos de contagem** (grupos de cinco) e **pontos de dado**, sempre incompleta, que se refaz quando conta | giz | caps. 3 e 6 |
| 4 | o **Juiz** (1º) | só CONFIRMADO e BOATO | **nenhum corpo**: só as duas marcas, enormes, na parede do centro; a voz dele é a marca que acende | a luz das frases acesas | cap. 7 |
| 5 | depois | silêncio | nada | | |

**Nenhum modelo 3D novo.** Tudo, menos ela, é feito por código no pixel do jogo, com o que já existe: pontos em `THREE.Points` com shader (como a
poeira dos feixes e as brasas, `src/scene/fx.ts`, um desenho por grupo), o giz feito à mão de `src/scene/chalkdraw.ts`, o traço a traço de
`src/story/writing.ts` e a luz dourada das frases acesas (`src/scene/burnline.ts`, `src/scene/firefx.ts`, o pulso do `DESIGN.md` §59).

### 10.1 Como cada um se desenha
**Ela, o Escrivão.** Segue a folha de referência aprovada (§4.10): silhueta primeiro, o capuz pontudo, a capa em V, as mangas em sino. Mantém as
cores próprias (roxo, debrum de ouro, estola vermelha) em todos os capítulos: quando a paleta encolhe (§9: 22 cores no cap. 6), **o roxo, o ouro
do debrum e o vermelho dela ficam na LUT**, como o laranja do fogo. Nos capítulos fundos ela vira, sem fazer nada, a coisa de mais cor do quadro.
Tamanho de gente (1,8 m); enquadrada como pintor (§4.10): um ponto de luz, o resto em penumbra. Os **olhos quadrados acesos são só dela**: nenhum
eco, figura ou objeto do cenário tem dois quadrados acesos lado a lado.
- **A mão (Pedro, 26/12; `DESIGN.md` §307):** quatro dedos e um polegar que se leem separados, cheios como o resto do corpo, até 3/4 da cabeça, num cinza neutro que clareia no escuro e não passa por giz na luz. Cada
  uso tem a sua forma (pousar, segurar o dado, escrever, apontar, soltar) e o dedo para onde toca. O pulso não passa do que um pulso de gente faz: se a mão não chega, roda-se o cotovelo ou muda-se a
  pose do corpo. Gesto novo entra em `tools/escrivao_cenas.mjs` e passa em `tools/verify_escrivao_mao.mjs`.
- **Decidido (Pedro, 12/12): nos caps. 1–4 ela fica como o modelo de hoje; as fases de desenho que se desfaz (`?vitrine=escrivao&fase=2..4`)
  ficam guardadas para os caps. 5–7.** O estudo, ela DESENHADA (`?vitrine=escrivao&fase=0..4`, `src/scene/rooms/escrivaodesenho.ts`; a vitrine
  antiga do Escrivão de código ao lado do animado foi para `?vitrine=escrivao0`). O problema: a textura meio realista do modelo é a «cara de IA»
  que mais denuncia. A proposta não troca a geometria, o esqueleto nem a animação, só o jeito de desenhar: (1) **cor chapada por região**: cada
  triângulo vota com 7 pontos da textura e vira uma de 7 cores fixas (roxo, roxo fundo, forro, ouro opaco do debrum, couro, estola vermelha, o
  preto do rosto); da textura só sobra o OURO (o debrum e os sinais bordados na estola), as dobras e sombras pintadas somem; (2) **luz em
  faixas** (meio-tom de ilustração, sem degradê) e um brilho próprio de ~22% para a silhueta não sumir no escuro; (3) **o traço**: um casco
  invertido empurrado na TELA (largura fixa de ~1,5 px do alvo pequeno do jogo, como o pixel art pede), mais a tinta onde o pano vira para longe
  do olho (a beira da manga, a dobra do capuz, a barra), de largura variável, como mão. O ARCO (a escada das formas, §10/§10.2): **fase 1**
  (caps. 1–4) cor cheia + traço de tinta; **fase 2** (cap. 5, depois da nota) a cor falha em manchas de giz gasto (ruído preso ao corpo, não à
  tela: não escorrega quando ela anda), o traço inteiro; **fase 3** (cap. 6) mais linha que cor: o traço vira giz branco, a cor fica em
  retalhos, o debrum de ouro inteiro, hachura de giz rala no lado da sombra; **fase 4** (cap. 7) quase só o traço de giz: o recorte, o capuz
  pontudo, as mangas em sino, pedaços do debrum e o escuro do rosto com os dois olhos (o glifo dela) continuam; nunca vira o Contador (giz
  dela branco e fresco, com capuz e olhos; o dele, cinza-amarelado, de riscos de contagem e sem capuz). Riscos: na fase 4 o que está atrás dela
  aparece entre os traços (é desenho no ar, não translúcido, mas fica perto do «fantasma» do §10.4); a hachura densa demais vira pijama (por
  isso só na fase 3 e rala). Para entrar nos caps. 5–7 falta: escolher a fase por capítulo/cena e o mesmo desenho no Escrivão de código (o
  substituto enquanto o modelo carrega). Nos caps. 1–4 a «cara de IA» se resolve pela direção, não pelo desenho: nada de close nela (a abertura
  é vista toda de baixo, do fundo do poço, com ela em contraluz, `DESIGN.md` §187).

- **A feitura, a animação e o pano de hoje (22/12, pedidos do Pedro: «mais suave, mais bem feito» e «as roupas atravessam o próprio corpo;
  gostaria que agisse como tecido real»).** A silhueta, as cores e quem ele é não mudam; mudou o jeito de fazer.
  - **O modelo** (`public/models/escrivao.glb`) é gerado por `python3 tools/escrivao_feitura.py` a partir de `tools/escrivao_pano.glb` (o modelo de
    antes, a entrada; não vai para o jogo). Cada peça é um molde numa folha de 512×256 com paleta curta (roxo, roxo fundo, ouro gasto,
    vermelho, luva, corda): dobras desenhadas que nascem onde o pano prende, costuras, debrum gasto na quina, barra puída (furos de verdade) e
    com pó. A transparência da folha guarda a INCLINAÇÃO da dobra: a luz da sala a acende. Nenhuma marca nem glifo novo.
  - **O corpo** (`scribeRig.ts`, `scribeMotion.ts`): nada para seco. O tronco e a cabeça são molas que chegam depois do pé; os pés ficam presos no
    chão e o passo é do tamanho da velocidade; ao parar, ele junta o pé e assenta; parado, respira e troca o peso com ruído que não se repete. A
    cabeça vai na frente do olhar e o tronco segue. A mão que ofereceria vira a palma (`pose.palma`). Quem chama as poses não muda nada.
  - **A roupa é tecido** (`scribePano.ts`): a túnica, o casaco, a capa e as mangas são folhas de pontos com peso, que não esticam (de pé, 5 a 8% no
    pior fio; sentado, muito mais nas dobras do quadril, onde não se vê), caem sobre o corpo, umas sobre as outras, no degrau (`pose.banco`: a altura
    do assento e a beira dele; só de costas para ele, porque a beira gira com quem senta) e na mureta (`pose.press`). O casaco é ABERTO na frente e cai dos lados da perna quando ele senta. Só o bico do
    capuz e a chave continuam ossos com mola (`scribeCloth.ts`).
  - **Regras para quem mexer:** o passo do pano é fixo (1/240 s), com interpolação: 30, 60 e 144 quadros dão a mesma roupa; toda decisão «de que
    lado fica este ponto» é em RAMPA, nunca em corte (o corte vira tremor parado: foi assim que a manga e a mão esquerda tremiam); cada prega da
    saia fica do seu lado de cada perna (ao levantar depressa, a perna atravessava a saia e a barra andava presa entre as duas), menos encostado
    no parapeito; a manga tem trela (26 cm: lã grossa não voa nem sobe acima do braço quando ele volta depressa); a capa passa
    por CIMA do braço, e um ponto que escorregou para baixo dele volta para o lado dele. A prova é `node tools/verify_escrivao_pano.mjs --tudo`, que passa
    por todos os movimentos das cenas a 30, 60 e 144 e conta, na imagem, onde uma peça de dentro aparece na frente da de fora (limite: 5 em 10
    mil pontos; dentro da pedra, zero).
  - **Parado, o pano para (22/12, o Pedro viu a roupa tremer com ele sentado e apoiado):** eram regras puxando o mesmo ponto para lados opostos, sem
    fim (a gola para baixo e o braço para cima, na capa; a coxa e o banco, na saia). Por isso: uma regra só TIRA movimento, nunca vira impulso;
    o ponto que inverte o sentido anda meio passo, até achar o meio; a gola não puxa para dentro de um braço erguido; sentado, a parte de trás
    da saia fica embaixo dele e não desliza na pedra; com ele quieto, a capa agarra no ombro (em movimento, cai como antes). A prova é o tremor
    do mesmo verificador (`--tremor`: onze poses paradas): a ida e volta de quadro a quadro, o quanto cada ponto anda com ele quieto (de pé, uns
    20 mm/s; a capa que escorregava do ombro e voltava, 740) e os pontos da tela que trocam de peça. Pose nova dele entra em `PARADAS`.

**Os ecos mudos.** Um vulto do tamanho de uma pessoa feito de **120 a 250 pontos de um pixel** (como a poeira, `DESIGN.md` §100), mais densos na
borda (a silhueta é o que lê) e quase vazios no meio. Cor: um **branco-palha frio**, a cor da poeira num feixe, que no azul-escuro do cap. 3 lê como
luz velha. **Nunca dourado** (é a escrita acesa) **nem verde-limão** (é a cal). Cintilam como a poeira e tremem um pixel. Repetem **um gesto só**
(sentar, escrever no ar, olhar para cima, estender a mão), num laço longo (6 a 10 s) com uma pausa e um atraso diferente por eco, para não
parecer GIF. Entram e saem por **dissolução pontilhada** (a mesma do rabisco do dado, `src/scene/sketch.ts`). Sem rosto, sem mãos com dedos,
sem roupa: de longe, gente; de perto, poeira.
- As silhuetas que a face do Eco repete (cap. 3, os acontecimentos antigos de uma sala) usam a **mesma linguagem** de pontos. Não acrescentam
  nada que ligue alguém ao Escrivão: sem capuz, sem a capa em V, sem roxo. Um objeto na mão (um caderno) vira um retângulo de pontos; o que ele
  significa é do texto, não do desenho.

**O Contador.** Uma figura de **giz**: o corpo montado de grupos de cinco (quatro riscos e o que corta), os braços e as pernas em riscos soltos.
**Onde seria a cabeça, um grupo de pontos de dado** (o número que ele está dizendo naquela hora), nunca dois pontos lado a lado que leiam como
olhos, nunca boca. **Sempre incompleta**: falta sempre um risco (o último do grupo, a perna de um lado). **Quando conta, se refaz**: os riscos novos
se desenham um a um (rápido, ~0,15 s por risco, no ritmo de quem conta) e os mais velhos somem por dissolução; parado, ele é um desenho na
pedra. Vive **nas superfícies** (parede, chão, a face de um pilar) e anda redesenhando-se na superfície seguinte, para não virar um sprite
flutuando; só no ar se a sala não tiver parede perto. O giz dele é **velho**: cinza-amarelado e meio apagado, diferente do giz fresco e branco
dela. Tamanho: um pouco menor que uma pessoa, com o grupo de pontos da cabeça à altura dos olhos do jogador (é com quem ele fala). **Sem capuz**
nunca (o de capuz da p14 é ele; o desenho não confirma antes do cap. 6). O "conta nos dedos" do cap. 6 é uma mão de cinco riscos que se desenha
um dedo por vez.
- **Aprovado (Pedro, 10/12): anda também pelo chão, passando de uma superfície a outra; solto no ar só em um momento forte do cap. 6.** (A passagem
  é a "dobra" na quina, como uma sombra: o chão e a parede são uma folha só; `docs/cap3/arte.md`.)

**O Juiz.** (Atualizado em 10/12, aprovado pelo Pedro: as marcas ficam nos braços de uma **cátedra vazia** de pedra lisa, alta demais para gente, com a estela do encosto subindo até o escuro; ela respira em marfim, fala por uma boca em losango no encosto, e os ecos e o Escrivão reagem a ele. O quadro: `?vitrine=juiz`, `docs/cap7/arte.md`. O texto abaixo é a 1ª versão.) Só as marcas **CONFIRMADO e BOATO**, enormes (de 3 a 4 m), talhadas na parede lisa do centro. Apagadas, são o sulco marfim fosco das
frases acendíveis; quando ele "fala", a marca acende com a **mesma luz dourada** das frases (o clarão que anda e assenta, §59), porque ele é a
origem dessa escrita. Silêncio = as duas apagadas. No final secreto ele se cala para sempre: as marcas apagam, a fuligem sobe e a parede fica
lisa. Nenhum movimento além da luz: o Juiz não se mexe, não tem olhos, não tem rosto, não tem silhueta.

### 10.2 O manto dela se desfaz (só depois da nota)
- **Caps. 1 a 4 e o cap. 5 até a nota (s6):** o modelo como é hoje, intacto. Nenhuma mudança na forma.
- **Depois da nota (cap. 5):** a barra da capa e a ponta das mangas começam a perder pixels por dissolução pontilhada, e um pó de giz cai de vez em
  quando quando ela anda (poucos pontos, um desenho só, só perto da barra).
- **Cap. 6:** um pouco mais, e **pedaços de traço** aparecem no tecido no **ouro opaco do debrum** (sem brilho; o dourado luminoso é da escrita
  acesa): pontos e ligações soltos, como o começo de um glifo, **nunca um glifo inteiro legível** (seria texto, e é do `narrador`).
- **Cap. 7, na mureta:** a silhueta do Poço, igual (é o espelho da abertura); o desgaste continua, mas de longe quase não se vê.
- **Discreto sempre**: ela nunca vira um eco na frente do jogador. O desgaste diz "está indo", não "vai virar aquilo".

### 10.3 O dado diante dela
O dado (o Boato) era dela. A reação dele segue o `DESIGN.md` §51 (rosto sempre de afeição neutra: a boca não muda; só olhar, pálpebras e o corpo). Mudou com o §190 (o dado
ganhou caras, ligadas aos momentos do jogo em `src/scene/dieexpr.ts`): diante dela, até a nota do cap. 5, a cara mais forte continua sendo a
`curioso`; nenhuma cara nova aponta para ela.
- **Antes da nota:** só reações pequenas que pareçam **curiosidade**: olha para ela um pouco mais do que olharia para um braseiro, pisca, inclina
  um pouco. A exceção é a prevista no cap. 4 (s12, o Arquivo na rocha): olha **muito tempo** e, quando ela vai, as pálpebras descem e o olhar cai
  (o "abatido" que ele já tem nas perguntas).
- **Depois da nota (a animação de perto, para o motor, `src/scene/dielife.ts`):** **olhar fixo** nela (para de vaguear), um **recuo** lento (como
  ao acender, mas devagar) e **fica quieto**: não cochila, não fala, não treme, até ela sair de vista. Uma vez com a fala `eu lembrar ele` (cap. 5,
  s8, texto do `narrador`); nas outras, só o silêncio.
- Aos ecos, ao Contador e ao Juiz o dado reage como a qualquer coisa nova (olha). **Nunca como reage a ela.**

### 10.4 O que NÃO fazer
- **Nada de fantasma genérico**: figura humana translúcida azul, borda brilhante (fresnel), véu, névoa verde, olhos vermelhos. Os ecos são
  pontos e os antigos são escrita; nada é "transparente".
- **Nada de rosto** no Contador nem no Juiz (nem dois pontos que leiam como olhos, nem uma curva que leia como boca).
- **Nenhuma dica visual da identidade dela antes da nota do cap. 5** que seja mais forte que o previsto na escada de dicas (`HISTORIA.md`):
  a **chave no cinto no cap. 4 é a mais forte**. Até lá a chave nunca aparece em close nem pega luz (nos caps. 1 a 3 ela está sempre longe).
  Nada que ligue os ecos ou o Contador a ela (capuz, capa em V, roxo, os olhos quadrados), nem o manto se desfazendo antes da hora.
- Nada de modelo 3D novo para os ecos, o Contador ou o Juiz; nada de partícula no ar inteiro para "dar clima" a eles (pontos só no vulto,
  pó de giz só na barra dela).
- Nada de dourado luminoso nos ecos nem no Contador: dourado aceso é a voz do Juiz e a escrita da Casa (a gramática visual de `.claude/agents/cenografo.md`).

## Os quadros de estilo dos capítulos 3 a 7: aprovados como base (Pedro, 10/12)

Os quadros `?vitrine=cap3` a `cap7` e `?vitrine=casafrase` (`docs/cap3/arte.md` a `docs/cap7/arte.md`, `docs/casa_frase.md`) são a BASE VISUAL de cada
capítulo: quanto mais fundo, mais perto do centro da Casa, mais abstrato (obra quente → obra pesada → obra que cede para a rocha → caverna → polido →
lâminas de escrita → o centro liso). As salas de cada capítulo nascem do quadro dele (depois da planta, que continua vindo antes de tudo). O Juiz
(cap. 7) ainda precisa de um jeito de ler como PERSONAGEM, não como voz que vem do nada: em estudo.
